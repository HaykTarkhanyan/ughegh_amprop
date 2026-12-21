"""Write a planned (silent) timeline for a short that has a script but no narration yet, so its picture can be built
and rendered before the voice exists.

Each beat lasts as long as plan_script.py estimates its speech (the midpoint of the text as written and with numbers
spelled out, at CHARS_PER_MIN), beats are joined with build_timeline.py's GAP_S plus the beat's pause_after, the words
are spread over their beat with build_timeline.word_times, and the caption pages are grouped with build_timeline.pages
for the episode's layout, exactly as a real build would group them. The result goes straight to
render/src/data/<short>.json with "narrator": "planned" and an audio name of narration_planned-<script hash>.wav. No WAV
is written: the three.js compositions (render/src/three/ThreeShort.tsx) play no narration for a planned timeline, so the
draft renders silent. Once the voice exists, tools/build_timeline.py and render/sync_short.py overwrite this file with
the real timeline; nothing else changes. The words keep their times relative to their beat, so scenes keyed on beat
and word times (S.beat, S.at) move with the real voice without edits.

--manim writes it where a Manim scene reads it instead: <short>/build/timeline.json plus a silent build/narration.wav
of the same length, so new_scene.py, a preview and manim/publish.py work before the voice exists (the four silent
drafts of 2026-12-21 each needed a workaround for this). build_timeline.py overwrites both.

Usage (from 03_shorts/):  python tools/plan_timeline.py depth_two_eyes
                          python tools/plan_timeline.py tickle_self --manim
Runtime: under 1 s. No network, no paid calls. Needs Pillow (caption widths, as build_timeline.py).
"""
import argparse
import json
import logging
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_timeline as bt  # noqa: E402
from hy_numbers import spoken  # noqa: E402
from plan_script import CHARS_PER_MIN  # noqa: E402
from runlog import setup as setup_logging  # noqa: E402
from validate_episode import check_script, sha256  # noqa: E402

log = logging.getLogger("plan_timeline")
SHORTS = Path(__file__).resolve().parents[1]


def beat_seconds(text: str) -> float:
    """plan_script.py's estimate for one beat: the midpoint of the text as written and with numbers spelled out."""
    return (len(text) + len(spoken(text))) / 2 / CHARS_PER_MIN * 60


def plan(short: Path) -> dict:
    beats, errs = check_script(short)
    if errs:
        raise SystemExit(f"{short.name}: " + "; ".join(errs))
    ep_path = short / "episode.json"
    layout = json.loads(ep_path.read_text(encoding="utf-8")).get("layout", "portrait") if ep_path.exists() else "portrait"
    bt.use_profile(layout)
    script_sha = sha256(short / "beats.hy.json")
    tl = {"fps": bt.FPS, "width": bt.P["width"], "height": bt.P["height"], "layout": layout, "narrator": "planned",
          "voice": None, "model": None, "audio": f"narration_planned-{script_sha[:8]}.wav", "beats": []}
    t, short_pages = 0.0, []
    for b in beats:
        start, end = t, t + beat_seconds(b["text"])
        gap_s = bt.GAP_S + b.get("pause_after", 0)
        words = bt.word_times(b["text"], start, end)
        pg, short = bt.pages(words, tail_hold=min(bt.HOLD_S, gap_s), key=b["key"])
        short_pages += short
        entry = {k: b[k] for k in ("key", "text", "screen", "screen_small", "visual", "pause_after") if k in b}
        entry.update({"start": round(start, 3), "end": round(end, 3), "words": words, "pages": pg})
        tl["beats"].append(entry)
        t = end + gap_s
    tl["duration"] = round(t, 3)
    tl["warnings"] = {"short_pages": short_pages}
    tl["build"] = {"id": f"planned-{script_sha[:8]}", "script_sha": script_sha, "planned": True}
    return tl


def write_silence(path: Path, seconds: float, rate: int = 24000) -> None:
    """A silent 16-bit mono WAV, the format of the real narration."""
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(bytes(2 * round(seconds * rate)))


def main():
    setup_logging("plan_timeline")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short", help="folder of the short, e.g. depth_two_eyes")
    ap.add_argument("--manim", action="store_true", help="for a Manim scene: write <short>/build/ with a silent narration")
    args = ap.parse_args()
    short = SHORTS / args.short
    tl = plan(short)
    out = short / "build" / "timeline.json" if args.manim else SHORTS / "render" / "src" / "data" / f"{args.short}.json"
    real = out.exists() and json.loads(out.read_text(encoding="utf-8")).get("narrator") != "planned"
    if real:
        raise SystemExit(f"{out} holds a voiced timeline; delete it first if you really want a planned one")
    out.parent.mkdir(parents=True, exist_ok=True)
    if args.manim:
        tl["audio"] = "narration.wav"
        write_silence(out.parent / "narration.wav", tl["duration"])
    out.write_text(json.dumps(tl, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for s in tl["warnings"]["short_pages"]:
        log.warning("caption page on screen only %.2f s: %s «%s»", s["shown_s"], s["beat"], s["text"])
    log.info("%s: %d beats, %.1f s planned, %d caption pages, written to %s (silent; replace with build_timeline.py "
             "once the voice exists)", args.short, len(tl["beats"]), tl["duration"],
             sum(len(b["pages"]) for b in tl["beats"]), out.relative_to(SHORTS))


if __name__ == "__main__":
    main()
