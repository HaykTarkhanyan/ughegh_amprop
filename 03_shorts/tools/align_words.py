# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "torch==2.7.1",
#   "torchaudio==2.7.1",
#   "uroman==1.3.1.1",
#   "soundfile==0.13.1",
#   "pillow==13.0.0",
#   "num2words==0.5.14",
# ]
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# torchaudio = { index = "pytorch-cpu" }
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
"""Measure when every word of a Short is spoken (MMS forced aligner) and regroup its caption pages on those times.

The word times build_timeline.py writes are estimates: each word gets a share of its phrase by letter count and only
the real pauses are measured. On decoy (2026-12-06) one word in ten was more than 0.7 s off the aligner, which Hayk saw
as captions out of sync. This step loads <short>/build/timeline.json and build/narration.wav, aligns each beat's words
to that beat's audio with torchaudio's MMS_FA pipeline (numbers spelled out in the language of the film, tools/lang.py, and romanized
with uroman; one beat at a time, since a 2-min file in one pass needs GBs of RAM), replaces the words'
start/end, regroups the caption pages with build_timeline.pages() on the measured times and writes the timeline back.
The script, manifest and audio hashes in its "build" block do not change, so sync_short.py accepts it; the block gets
"aligned". DECISIONS #41 (MMS chosen over the estimate and over snapping to dips; the model is CC-BY-NC, and Hayk:
"were not making money this isnt commercial were fine").

Runs in its own environment (Python 3.12, CPU torch 2.7.1; torchaudio removed these APIs in 2.9), made by uv from the
header above. build_timeline.py runs it at the end unless --no-align.
Usage (from 03_shorts/):  uv run tools/align_words.py <short>
Runtime: the first run downloads the model (~1.2 GB, torch hub cache) and the environment (~250 MB), about 15 min;
after that about 1-2 min for 2 min of speech on this laptop's CPU.
"""
import json
import re
import sys
import time
from pathlib import Path

import torch
import torchaudio
import uroman as ur
from torchaudio.pipelines import MMS_FA as bundle

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))
import build_timeline as bt  # noqa: E402  (pages(), profiles, HOLD_S: the same page rules as the build)
import lang  # noqa: E402
from runlog import setup  # noqa: E402

log = setup("align_words")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    short = Path(sys.argv[1])
    t_start = time.time()
    tl_path, wav_path = short / "build" / "timeline.json", short / "build" / "narration.wav"
    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    bt.use_profile(tl["layout"])
    tongue = lang.language(short)
    bt.use_language(tongue.code)
    torch.set_num_threads(4)
    wave, sr = torchaudio.load(str(wav_path))
    wave = torchaudio.functional.resample(wave.mean(0, keepdim=True), sr, bundle.sample_rate)
    SR = bundle.sample_rate
    model = bundle.get_model(with_star=False)
    tokenizer, aligner = bundle.get_tokenizer(), bundle.get_aligner()
    # "-" is the aligner's blank token: it must never be a target («ՄԻԱՎ-ի» romanizes to "miav-i", 2026-12-06)
    alphabet = set(bundle.get_dict(star=None)) - {"-", "*"}
    roman = ur.Uroman()
    log.info(f"{short}: model ready in {time.time() - t_start:.0f} s")

    def norm(word: str) -> list[str]:
        """The word as the aligner's letters: digits spelled out, romanized, lower case; a number can be several."""
        r = roman.romanize_string(tongue.spoken(word), lcode=tongue.uroman).lower().replace("’", "'")
        r = "".join(ch if (ch in alphabet or ch == " ") else " " for ch in r)
        return [p for p in re.sub(" +", " ", r).split(" ") if p]

    beats = tl["beats"]
    moved = []
    for bi, beat in enumerate(beats):
        a, b = beat["start"], beat["end"]
        seg = wave[:, int(a * SR):int(b * SR)]
        parts, owner = [], []
        for k, w in enumerate(beat["words"]):
            pieces = norm(w["w"])
            if not pieces:
                raise SystemExit(f"beat {beat['key']}: «{w['w']}» has no letters the aligner knows")
            parts += pieces
            owner += [k] * len(pieces)
        with torch.inference_mode():
            emission, _ = model(seg)
            spans = aligner(emission[0], tokenizer(parts))
        ratio = seg.size(1) / emission.size(1) / SR
        times: dict[int, tuple[float, float]] = {}
        for piece_spans, k in zip(spans, owner):
            s0, s1 = a + piece_spans[0].start * ratio, a + piece_spans[-1].end * ratio
            lo, hi = times.get(k, (s0, s1))
            times[k] = (min(lo, s0), max(hi, s1))
        new = [{"w": w["w"], "start": round(times[k][0], 3), "end": round(times[k][1], 3)} for k, w in enumerate(beat["words"])]
        for x, y in zip(new, new[1:]):
            if y["start"] < x["start"] or x["end"] <= x["start"]:
                raise SystemExit(f"beat {beat['key']}: aligned times out of order at «{x['w']}» / «{y['w']}»")
        moved += [abs(n["start"] - o["start"]) for n, o in zip(new, beat["words"])]
        beat["words"] = new
        done = bi + 1
        el = time.time() - t_start
        log.info(f"beat {done}/{len(beats)} {beat['key']}: {len(parts)} pieces, {el:.0f} s elapsed, ~{el / done * (len(beats) - done):.0f} s left")

    # caption pages again, on the measured times (the same rules as build_timeline.py)
    short_pages = []
    for bi, beat in enumerate(beats):
        nxt = beats[bi + 1]["start"] if bi + 1 < len(beats) else tl["duration"]
        tail = min(bt.HOLD_S, nxt - beat["words"][-1]["end"])
        beat["pages"], sp = bt.pages(beat["words"], tail_hold=tail, key=beat["key"])
        short_pages += sp
    tl["warnings"]["short_pages"] = short_pages
    tl["build"]["aligned"] = {"method": f"torchaudio 2.7.1 MMS_FA (uroman {tongue.uroman})", "at": time.strftime("%Y-%m-%dT%H:%M:%S")}
    tl_path.write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    moved.sort()
    for s in short_pages:
        log.warning("caption page on screen only %.2f s: %s «%s»", s["shown_s"], s["beat"], s["text"])
    log.info(f"{short}: {len(moved)} words aligned; estimate was off by median {moved[len(moved) // 2] * 1000:.0f} ms, "
             f"90% within {moved[int(0.9 * len(moved))] * 1000:.0f} ms, worst {moved[-1] * 1000:.0f} ms; "
             f"{sum(len(b['pages']) for b in beats)} pages, {len(short_pages)} short; {time.time() - t_start:.0f} s")


if __name__ == "__main__":
    main()
