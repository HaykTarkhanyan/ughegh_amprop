"""Frame sheets of a Manim render, laid out by beat: the review step of AUTHORING.md ("pull frames at the key moments
of every beat and look at the sheet") as one command instead of hand-written ffmpeg calls.

For every beat of the Short's timeline it takes frames at fixed fractions of the beat (default 0.35 and 0.9, so the
first build and the finished picture), labels each with the beat key and time, outlines the caption band (red: nothing
else may be drawn there; its height comes from the scene's last run, layout.caption_band) and tiles them into sheets of 18. It also runs ffmpeg's freezedetect and lists every
hold longer than --hold seconds with the beat it falls in (a frozen stretch is either reading time or a bug such as
learning 2026-12-09-1956: new submobjects freezing in waits).

Usage (from 03_shorts/manim/):
  python beat_sheet.py <short> <video.mp4> [--at 0.35 0.9] [--hold 2.5] [--cols 6] [--out <folder>]
  e.g. python beat_sheet.py noise_cancelling media/videos/noise_cancelling/960p15/noise_cancelling_try.mp4
Then Read the PNGs it lists. Works on a SHORTS_FROM/UNTIL stretch too (frames outside the video are skipped); the
times are on the narration, so pass --offset <seconds> when the video starts later (the start of SHORTS_FROM's beat).
Runtime: about 1 s per 10 frames plus the freezedetect pass (a few seconds for a 540x960 preview).
Output: <out>/<video stem>_sheet_N.png (default out: render/out/drafts/<short>/sheets/).
"""
import argparse
import json
import logging
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from layout import OLD_CAP_TOP, caption_band  # noqa: E402

SHORTS = HERE.parent
REPO = SHORTS.parent
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "manim_beat_sheet.log", encoding="utf-8")])
log = logging.getLogger("beat_sheet")

TILE_W = 240          # tile width in the sheet; height follows 9:16
PER_SHEET = 18


def band_of(short: str) -> tuple[int, int]:
    """The caption band this scene used (its cue file), or the old one for a cue file from before 2026-12-22."""
    cues = SHORTS / short / "build" / "manim_sfx.json"
    top = json.loads(cues.read_text(encoding="utf-8")).get("cap_top", OLD_CAP_TOP) if cues.exists() else OLD_CAP_TOP
    return caption_band(top)


def probe(video: Path) -> tuple[float, int, int]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height:format=duration", "-of", "json", str(video)],
                         capture_output=True, text=True, check=True)
    j = json.loads(out.stdout)
    return float(j["format"]["duration"]), int(j["streams"][0]["width"]), int(j["streams"][0]["height"])


def grab(video: Path, t: float, dest: Path) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
                    "-vf", f"scale={TILE_W}:-2", str(dest)], check=True)


def holds(video: Path, min_s: float) -> list[tuple[float, float]]:
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", str(video), "-vf", f"freezedetect=n=0.0015:d={min_s}",
                        "-map", "0:v:0", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    starts = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", r.stderr)]
    dur, _, _ = probe(video)
    ends += [dur] * (len(starts) - len(ends))  # a hold that lasts to the end has no freeze_end
    return list(zip(starts, ends))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("video", type=Path)
    ap.add_argument("--at", type=float, nargs="+", default=[0.35, 0.9], help="fractions of each beat")
    ap.add_argument("--hold", type=float, default=2.5, help="report frozen stretches longer than this (s)")
    ap.add_argument("--offset", type=float, default=0.0, help="narration time of the video's first frame")
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()
    t0 = time.time()
    tl = json.loads((SHORTS / a.short / "build" / "timeline.json").read_text(encoding="utf-8"))
    band = band_of(a.short)
    dur, vw, vh = probe(a.video)
    out = a.out or SHORTS / "render" / "out" / "drafts" / a.short / "sheets"
    out.mkdir(parents=True, exist_ok=True)

    shots = []  # (narration time, label)
    for b in tl["beats"]:
        for f in a.at:
            t = b["start"] + f * (b["end"] - b["start"])
            if 0 <= t - a.offset < dur - 0.05:
                shots.append((t, f"{b['key']} {t:.1f}s"))
    if not shots:
        raise SystemExit(f"no beat moment falls inside the video ({dur:.1f} s from {a.offset:.1f} s)")

    th = TILE_W * vh // vw
    font = ImageFont.truetype("arial.ttf", 15) if Path("C:/Windows/Fonts/arial.ttf").exists() else None
    tiles = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, (t, lab) in enumerate(shots):
            p = Path(tmp) / f"f{i:03d}.png"
            grab(a.video, t - a.offset, p)
            im = Image.open(p).convert("RGB").resize((TILE_W, th))
            d = ImageDraw.Draw(im)
            y0, y1 = band[0] * th / 1920, band[1] * th / 1920
            d.rectangle([1, y0, TILE_W - 2, y1], outline=(217, 0, 18), width=1)
            d.rectangle([0, 0, TILE_W, 20], fill=(30, 30, 30))
            d.text((5, 2), lab, fill=(255, 255, 255), font=font)
            tiles.append(im)
    pad = 6
    sheets = []
    for k in range(0, len(tiles), PER_SHEET):
        chunk = tiles[k:k + PER_SHEET]
        rows = (len(chunk) + a.cols - 1) // a.cols
        sheet = Image.new("RGB", (a.cols * (TILE_W + pad) + pad, rows * (th + pad) + pad), (255, 255, 255))
        for j, im in enumerate(chunk):
            sheet.paste(im, (pad + (j % a.cols) * (TILE_W + pad), pad + (j // a.cols) * (th + pad)))
        path = out / f"{a.video.stem}_sheet_{k // PER_SHEET + 1}.png"
        sheet.save(path)
        sheets.append(path)

    frozen = holds(a.video, a.hold)
    for st, en in frozen:
        mid = (st + en) / 2 + a.offset
        beat = next((b["key"] for b in tl["beats"] if b["start"] <= mid < b["end"]), "after the last beat")
        log.info("hold %.1f s at %.1f-%.1f s (narration time), in %s", en - st, st + a.offset, en + a.offset, beat)
    log.info("%d frames from %d beats, %d holds over %.1f s, %.1f s in all", len(tiles), len(tl["beats"]),
             len(frozen), a.hold, time.time() - t0)
    for p in sheets:
        log.info("sheet: %s", p)


if __name__ == "__main__":
    main()
