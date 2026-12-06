"""Copy a rendered Manim picture into the Remotion project as render/public/<short>/manim.mp4 (DECISIONS #42).

Checks first that the video is 9:16 and as long as the composition (the timeline's last word + 0.6 s + the 3.8 s end
card, as kit.tsx endCardTiming computes it), so captions and picture cannot drift apart. A 540x960 preview is fine
for half-resolution review drafts; the final render needs the 1080x1920 file.

Usage (from 03_shorts/manim/):
  uv run python publish.py simpson --preview     media/videos/simpson/960p30/simpson_preview.mp4
  uv run python publish.py simpson               media/videos/simpson/1920p30/simpson.mp4
Runtime: under 2 s.
"""
import argparse
import json
import logging
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHORTS = HERE.parent
REPO = SHORTS.parent
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "manim_publish.log", encoding="utf-8")])
log = logging.getLogger("manim_publish")


def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True)
    j = json.loads(out.stdout)
    st = j["streams"][0]
    return {"w": st["width"], "h": st["height"], "fps": st["r_frame_rate"], "dur": float(j["format"]["duration"])}


def main():
    t0 = time.time()
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("--preview", action="store_true", help="publish the 540x960 preview instead of the final")
    args = ap.parse_args()
    folder, name = ("960p30", f"{args.short}_preview.mp4") if args.preview else ("1920p30", f"{args.short}.mp4")
    src = HERE / "media" / "videos" / args.short / folder / name
    if not src.exists():
        raise SystemExit(f"no render at {src}; render it first (see the scene file's docstring)")
    tl = json.loads((SHORTS / args.short / "build" / "timeline.json").read_text(encoding="utf-8"))
    total = tl["beats"][-1]["words"][-1]["end"] + 0.6 + 3.8
    v = probe(src)
    log.info("%s: %dx%d, %s fps, %.3f s (composition %.3f s)", src.name, v["w"], v["h"], v["fps"], v["dur"], total)
    if v["w"] * 16 != v["h"] * 9:
        raise SystemExit(f"not 9:16: {v['w']}x{v['h']}")
    if not args.preview and v["w"] != 1080:
        raise SystemExit(f"a final picture must be 1080 wide, got {v['w']}")
    if abs(v["dur"] - total) > 0.1:
        raise SystemExit(f"length {v['dur']:.3f} s differs from the composition's {total:.3f} s by more than 0.1 s: "
                         "the timeline changed after the render, render again")
    dst = SHORTS / "render" / "public" / args.short / "manim.mp4"
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
    log.info("copied to %s in %.1f s", dst, time.time() - t0)


if __name__ == "__main__":
    main()
