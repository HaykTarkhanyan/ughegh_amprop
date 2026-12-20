"""Offline tests for tools/plan_timeline.py (the silent planned timeline for three.js Shorts, DECISIONS #71).

Run (from 03_shorts/):  python -m unittest discover -s tests -v
"""
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import plan_timeline  # noqa: E402

BEATS = [
    {"key": "hook", "text": "Քո երկու աչքերը երկու տարբեր նկար են տեսնում։ Ստուգիր։", "screen": "2 աչք", "pause_after": 2.0},
    {"key": "angle", "text": "Աչքերդ իրարից մոտ 6 սանտիմետր հեռու են։", "screen_small": "աղբյուր"},
]


class PlannedTimeline(unittest.TestCase):
    def make(self, beats=BEATS) -> dict:
        with tempfile.TemporaryDirectory() as d:
            short = Path(d) / "demo"
            short.mkdir()
            (short / "beats.hy.json").write_text(json.dumps(beats, ensure_ascii=False), encoding="utf-8")
            (short / "episode.json").write_text('{"layout": "portrait_v2"}', encoding="utf-8")
            return plan_timeline.plan(short)

    def test_shape_matches_what_the_renderer_loads(self):
        tl = self.make()
        self.assertEqual(tl["layout"], "portrait_v2")
        self.assertEqual(tl["narrator"], "planned")
        # render/src/zk/timeline.ts accepts only audio names of this form
        self.assertRegex(tl["audio"], r"^narration_[\w-]+\.wav$")
        self.assertEqual([b["key"] for b in tl["beats"]], ["hook", "angle"])
        self.assertEqual(tl["beats"][0]["screen"], "2 աչք")
        self.assertEqual(tl["beats"][1]["screen_small"], "աղբյուր")

    def test_times_are_ordered_and_words_stay_in_their_beat(self):
        tl = self.make()
        prev = 0.0
        for b in tl["beats"]:
            self.assertGreaterEqual(b["start"], prev)
            self.assertLess(b["start"], b["end"])
            for w in b["words"]:
                self.assertGreaterEqual(w["start"], b["start"] - 1e-6)
                self.assertLessEqual(w["end"], b["end"] + 1e-6)
            self.assertTrue(all(p["size"] > 0 for p in b["pages"]))
            prev = b["end"]
        self.assertGreater(tl["duration"], tl["beats"][-1]["end"])

    def test_pause_after_adds_silence_before_the_next_beat(self):
        tl = self.make()
        gap = tl["beats"][1]["start"] - tl["beats"][0]["end"]
        self.assertAlmostEqual(gap, 2.0 + plan_timeline.bt.GAP_S, places=2)

    def test_length_matches_plan_script_estimate(self):
        text = BEATS[1]["text"]
        tl = self.make()
        b = tl["beats"][1]
        self.assertAlmostEqual(b["end"] - b["start"], plan_timeline.beat_seconds(text), places=2)

    def test_bad_script_stops(self):
        with self.assertRaises(SystemExit):
            self.make([{"key": "Bad Key", "text": ""}])

    def test_build_id_follows_the_script(self):
        a = self.make()["build"]["id"]
        b = self.make(BEATS[:1])["build"]["id"]
        self.assertTrue(re.match(r"^planned-[0-9a-f]{8}$", a))
        self.assertNotEqual(a, b)


if __name__ == "__main__":
    unittest.main()
