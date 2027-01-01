"""Offline tests for the 03_shorts tools: no network, no paid calls, temp folders only. Runtime: about 2 s.

Run (from 03_shorts/):  python -m unittest discover -s tests -v
Each test reproduces one failure the Codex review (CODEX_REVIEW.md, 2026-11-26) found.
"""
import argparse
import base64
import json
import math
import sys
import tempfile
import unittest
import wave
from array import array
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import build_timeline  # noqa: E402
import check_sync  # noqa: E402
import hy_numbers  # noqa: E402
import tts_gemini  # noqa: E402
import validate_episode  # noqa: E402


def tone(path: Path, seconds=0.5, sr=24000, amp=8000):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(array("h", [int(amp * math.sin(i / 8)) for i in range(int(seconds * sr))]).tobytes())


class TtsCache(unittest.TestCase):
    """X1: an interrupted run must keep the cache entries of beats it has not reached yet."""

    def run_beats(self, folder: Path, texts: dict, fail_on=None):
        (folder / "beats.hy.json").write_text(json.dumps([{"key": k, "text": t} for k, t in texts.items()]), encoding="utf-8")
        made = []

        def fake_say(a):
            key = Path(a.out).stem
            if key == fail_on:
                raise RuntimeError("network down")
            tone(Path(a.out))
            made.append(key)

        args = argparse.Namespace(beats_file=str(folder / "beats.hy.json"), out_dir=str(folder / "audio"),
                                  voice="Sadaltager", model="m", style="", key_name="X")
        with mock.patch.object(tts_gemini, "say", fake_say):
            tts_gemini.beats_now(args)
        return made

    def test_interrupted_run_keeps_unvisited_entries(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            self.assertEqual(self.run_beats(d, {"a": "one", "b": "two", "c": "three"}), ["a", "b", "c"])
            with self.assertRaises(RuntimeError):
                self.run_beats(d, {"a": "one!", "b": "two!", "c": "three"}, fail_on="b")
            man = json.loads((d / "audio" / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(sorted(man["beats"]), ["a", "b", "c"])  # c's entry survived the failure
            # the retry makes only b again: a was redone before the failure, c never changed
            self.assertEqual(self.run_beats(d, {"a": "one!", "b": "two!", "c": "three"}), ["b"])

    def test_removed_beat_moves_to_unused_and_comes_back(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            self.run_beats(d, {"a": "one", "b": "two"})
            self.run_beats(d, {"a": "one"})
            man = json.loads((d / "audio" / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(list(man["beats"]), ["a"])
            self.assertEqual(list(man["unused"]), ["b"])
            self.assertEqual(self.run_beats(d, {"a": "one", "b": "two"}), [])  # b is reused, no call

    def test_bad_script_stops_before_any_call(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            (d / "beats.hy.json").write_text(json.dumps([{"key": "a", "text": "x"}, {"key": "a", "text": "y"}]), encoding="utf-8")
            args = argparse.Namespace(beats_file=str(d / "beats.hy.json"), out_dir=str(d / "audio"),
                                      voice="v", model="m", style="", key_name="X")
            with mock.patch.object(tts_gemini, "say", side_effect=AssertionError("paid call made")):
                with self.assertRaises(SystemExit):
                    tts_gemini.beats_now(args)

    def test_a_recorded_clip_is_never_voiced_again(self):
        """batman_metro: the metro's own announcer is a beat; another voice setting must not replace the recording."""
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            tone(d / "station.wav")
            entry = {"text": "one", "file": "station.wav", "seconds": 0.5, "recorded": "the metro"}
            want = {"voice": "v", "model": "m", "style": ""}
            self.assertTrue(tts_gemini.is_current(entry, "one", want, d / "station.wav"))
            with self.assertRaises(SystemExit):
                tts_gemini.is_current(entry, "two", want, d / "station.wav")
            with self.assertRaises(SystemExit):
                tts_gemini.is_current(entry, "one", want, d / "gone.wav")

    def test_only_the_first_beat_may_have_a_lead(self):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "beats.hy.json"
            f.write_text(json.dumps([{"key": "a", "text": "one", "lead": 0.8}, {"key": "b", "text": "two"}]), encoding="utf-8")
            self.assertEqual(validate_episode.check_script_file(f)[1], [])
            f.write_text(json.dumps([{"key": "a", "text": "one"}, {"key": "b", "text": "two", "lead": 0.8}]), encoding="utf-8")
            self.assertEqual(len(validate_episode.check_script_file(f)[1]), 1)

    def test_a_clip_may_ring_on_under_the_next_one(self):
        joined = array("h", [100, 100, 32000, 100])
        build_timeline.ring_on(joined, array("h", [5, 1000]), 1)
        self.assertEqual(list(joined), [100, 105, 32767, 100])
        with self.assertRaises(SystemExit):
            build_timeline.ring_on(joined, array("h", [1, 1]), 3)

    def test_default_style_is_empty(self):
        self.assertEqual(tts_gemini.DEFAULT_STYLE, "")  # X7


class TtsBatch(unittest.TestCase):
    """batch-submit sends only the beats without a current clip; batch-fetch writes them like `beats` does
    (DECISIONS #67). Network, key and ledger are mocked."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.d = Path(self.tmp.name)
        for p in (mock.patch.object(tts_gemini, "LEDGER", self.d / "ledger.csv"),
                  mock.patch.object(tts_gemini, "api_key", lambda name: "X")):
            p.start()
            self.addCleanup(p.stop)
        self.addCleanup(self.tmp.cleanup)

    def write_beats(self, texts):
        (self.d / "beats.hy.json").write_text(json.dumps([{"key": k, "text": t} for k, t in texts.items()]),
                                              encoding="utf-8")

    def args(self):
        return argparse.Namespace(beats_file=str(self.d / "beats.hy.json"), out_dir=str(self.d / "audio"),
                                  voice="Sadaltager", model="m", style="", key_name="X", force=[], wait=False)

    def voice_with_beats(self, texts):
        self.write_beats(texts)
        with mock.patch.object(tts_gemini, "say", lambda a: tone(Path(a.out))):
            tts_gemini.beats_now(self.args())

    def submit(self, texts):
        self.write_beats(texts)
        sent = []

        def fake_request(method, url, key, body=None):
            sent.append(body)
            return {"name": "batches/abc"}
        with mock.patch.object(tts_gemini, "request", fake_request):
            tts_gemini.batch_submit(self.args())
        return [r["metadata"]["key"] for r in sent[0]["batch"]["input_config"]["requests"]["requests"]] if sent else []

    def fetch(self, keys, fail=()):
        wav = self.d / "src.wav"
        tone(wav)
        data = base64.b64encode(wav.read_bytes()).decode()
        items = [{"metadata": {"key": k}, "error": {"code": 500}} if k in fail else
                 {"metadata": {"key": k}, "response": {
                     "candidates": [{"content": {"parts": [{"inlineData": {"data": data, "mimeType": "audio/wav"}}]}}],
                     "usageMetadata": {"promptTokenCount": 10, "candidatesTokenCount": 50}}} for k in keys]
        status = {"done": True, "metadata": {"state": "BATCH_STATE_SUCCEEDED"},
                  "response": {"inlinedResponses": {"inlinedResponses": items}}}
        with mock.patch.object(tts_gemini, "request", lambda *a, **k: status):
            tts_gemini.batch_fetch(self.args())

    def test_submit_sends_only_changed_and_new_beats(self):
        self.voice_with_beats({"a": "one", "b": "two"})
        self.assertEqual(self.submit({"a": "one", "b": "two!", "c": "three"}), ["b", "c"])
        pend = json.loads((self.d / "audio" / "batch.json").read_text(encoding="utf-8"))
        self.assertEqual(pend["order"], ["a", "b", "c"])
        self.assertEqual(pend["beats"], {"b": "two!", "c": "three"})

    def test_submit_with_nothing_to_do_makes_no_call(self):
        self.voice_with_beats({"a": "one"})
        self.assertEqual(self.submit({"a": "one"}), [])
        self.assertFalse((self.d / "audio" / "batch.json").exists())

    def test_force_resubmits_an_unchanged_beat(self):
        self.voice_with_beats({"a": "one", "b": "two"})
        self.write_beats({"a": "one", "b": "two"})
        with mock.patch.object(tts_gemini, "request", lambda *a, **k: {"name": "batches/abc"}):
            tts_gemini.batch_submit(argparse.Namespace(**{**vars(self.args()), "force": ["a"]}))
        pend = json.loads((self.d / "audio" / "batch.json").read_text(encoding="utf-8"))
        self.assertEqual(list(pend["beats"]), ["a"])

    def test_the_normal_way_is_the_batch(self):
        """Aik, 2 January 2027: always batch. `beats` without --now must never make a call at full price."""
        args = argparse.Namespace(beats_file="b.json", out_dir=str(self.d / "audio"), now=False)
        with mock.patch.object(tts_gemini, "batch_submit") as sub, mock.patch.object(tts_gemini, "batch_fetch") as fetch, mock.patch.object(tts_gemini, "beats_now") as full:
            sub.side_effect = lambda a: ((self.d / "audio").mkdir(exist_ok=True), (self.d / "audio" / "batch.json").write_text("{}", encoding="utf-8"))
            tts_gemini.beats(args)
            self.assertEqual((sub.call_count, fetch.call_count, full.call_count), (1, 1, 0))
        with self.assertRaises(SystemExit):
            tts_gemini.say(argparse.Namespace(now=False))

    def test_open_batch_blocks_a_second_submit(self):
        self.submit({"a": "one"})
        with self.assertRaises(SystemExit):
            self.submit({"a": "one"})

    def test_fetch_writes_clips_manifest_and_ledger(self):
        self.voice_with_beats({"a": "one", "b": "two", "old": "gone"})
        self.submit({"a": "one", "b": "two!", "c": "three"})
        self.fetch(["b", "c"])
        man = json.loads((self.d / "audio" / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(list(man["beats"]), ["a", "b", "c"])
        self.assertEqual(man["beats"]["b"]["text"], "two!")
        self.assertEqual(list(man["unused"]), ["old"])
        rows = (self.d / "ledger.csv").read_text(encoding="utf-8").splitlines()
        self.assertEqual(len(rows), 3)  # header + b + c
        self.assertIn("m (batch)", rows[1])
        self.assertFalse((self.d / "audio" / "batch.json").exists())
        # everything is current now: a second submit finds nothing to do
        self.assertEqual(self.submit({"a": "one", "b": "two!", "c": "three"}), [])

    def test_fetch_with_a_failed_beat_keeps_batch_json(self):
        self.write_beats({"a": "one", "b": "two"})
        self.submit({"a": "one", "b": "two"})
        with self.assertRaises(SystemExit):
            self.fetch(["a", "b"], fail=("b",))
        self.assertTrue((self.d / "audio" / "batch.json").exists())
        man = json.loads((self.d / "audio" / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(list(man["beats"]), ["a"])


class ScriptValidation(unittest.TestCase):
    """X9: problems in a script are found before any work starts."""

    def check(self, beats):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "beats.hy.json").write_text(json.dumps(beats), encoding="utf-8")
            return validate_episode.check_script(Path(d))[1]

    def test_duplicate_key(self):
        self.assertTrue(any("duplicate" in e for e in self.check([{"key": "a", "text": "x"}, {"key": "a", "text": "y"}])))

    def test_bad_pause(self):
        for p in (-1, "2", float("nan")):
            self.assertTrue(self.check([{"key": "a", "text": "x", "pause_after": p}]), p)

    def test_empty_text(self):
        self.assertTrue(self.check([{"key": "a", "text": "  "}]))

    def test_good_script(self):
        self.assertEqual(self.check([{"key": "a", "text": "x", "pause_after": 1.5}]), [])


class Audio(unittest.TestCase):
    """X5: silent or empty clips fail with a clear message instead of a bare StopIteration / ValueError."""

    def test_trim_silence(self):
        with self.assertRaises(SystemExit):
            build_timeline.trim(array("h", [0] * 2400), 24000, "silent_beat")
        with self.assertRaises(SystemExit):
            build_timeline.trim(array("h"), 24000, "empty_beat")

    def test_audible(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "x.wav"
            tone(p, amp=0)
            self.assertFalse(validate_episode.audible(p)[0])
            tone(p)
            self.assertTrue(validate_episode.audible(p)[0])


class Captions(unittest.TestCase):
    """X2: a word wider than the caption box must not pass as fitting."""

    def test_oversized_word_does_not_fit(self):
        w = [{"w": "բաժանորդագրություններում։"}]
        self.assertFalse(build_timeline.fits(w))
        with self.assertRaises(build_timeline.CaptionError):
            build_timeline.page_size(w)

    def test_normal_page_fits(self):
        w = [{"w": "Նույն"}, {"w": "սկզբունքը"}]
        self.assertTrue(build_timeline.fits(w))
        self.assertEqual(build_timeline.page_size(w), build_timeline.P["px"])


class Snap(unittest.TestCase):
    """A pause that would squeeze words into an impossible time is not used as an anchor (2026-11-27)."""

    def test_squeezing_anchor_is_dropped(self):
        words = build_timeline.word_times("մեկ երկու, և էֆեկտը չգտավ։ Այս փորձերում", 0.0, 6.0)
        # a real pause after «երկու,» and a fake dip 0.15 s later, right after «չգտավ։»
        out, n = build_timeline.snap(words, [(1.0, 1.6), (1.75, 1.8)])
        squeezed = [w for w in out if w["w"] in ("և", "էֆեկտը", "չգտավ։")]
        self.assertGreater(squeezed[-1]["end"] - squeezed[0]["start"], 0.5)

    def test_good_anchors_kept(self):
        words = build_timeline.word_times("մեկ երկու, երեք չորս։", 0.0, 3.0)
        out, n = build_timeline.snap(words, [(1.2, 1.5)])
        self.assertEqual(n, 1)


class Numbers(unittest.TestCase):
    """X6: decimals keep their places."""

    def test_decimal_places_differ(self):
        self.assertNotEqual(hy_numbers.spoken("0,05"), hy_numbers.spoken("0,005"))
        self.assertNotEqual(hy_numbers.spoken("0,5"), hy_numbers.spoken("0,05"))

    def test_plain_numbers_unchanged(self):
        self.assertEqual(hy_numbers.spoken("1983"), "հազար ինը հարյուր ութսուներեք")


class Loudness(unittest.TestCase):
    """2026-11-27: clips are levelled with gain + a look-ahead limiter; length must not change, peaks stay under the limit."""

    def test_level_keeps_length_and_limits_peaks(self):
        sr = 24000
        tone = array("h", (int(29000 * math.sin(2 * math.pi * 220 * i / sr)) for i in range(sr)))  # ~ -1 dBFS peak
        out = build_timeline.level(tone, sr, 6.0, "test")  # +6 dB would clip without the limiter
        self.assertEqual(len(out), len(tone))
        limit = 32768 * 10 ** (build_timeline.LIMIT_DBFS / 20)
        self.assertLessEqual(max(abs(s) for s in out[sr // 10:]), limit * 1.02)

    def test_level_turns_down(self):
        sr = 24000
        tone = array("h", (int(20000 * math.sin(2 * math.pi * 220 * i / sr)) for i in range(sr)))
        out = build_timeline.level(tone, sr, -6.0, "test")
        ratio = max(abs(s) for s in out[sr // 10:]) / 20000
        self.assertAlmostEqual(ratio, 10 ** (-6 / 20), delta=0.03)


class SyncCheck(unittest.TestCase):
    """X4: an unmatched comma is logged without a logging traceback."""

    def test_unmatched_row_logs_cleanly(self):
        row = {"beat": "b1", "kind": "comma", "after": "բառ,", "predicted": 1.0, "pause_start": None, "pause_len": None, "error": None}
        with self.assertLogs("check_sync", level="INFO") as cm:
            check_sync.log_row(row)
        self.assertIn("no matching pause", cm.output[0])


if __name__ == "__main__":
    unittest.main()
