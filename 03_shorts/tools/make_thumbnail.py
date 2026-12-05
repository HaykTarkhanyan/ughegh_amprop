"""A YouTube thumbnail (1280 x 720) from a frame of the finished video plus a big Armenian title in Glazz, the font of
the channel's Facebook cover (assets/brand/cover.html), outlined the same way.

Usage (from 03_shorts/):
    python tools/make_thumbnail.py <video.mp4> --at 96.0 --text "Գտա, բայց|չեմ ասի որտեղ" --out <file.jpg>
           [--pos top|bottom] [--dim 0.55]
'|' starts a new line; line 1 is warm white, the rest flag orange. The text is sized to fit 1180 px. The dark band
behind it runs to the frame's edge, so the video's burned-in captions vanish under it. Glazz has no ՝ (and PIL draws
missing glyphs as boxes), so text with a character the font lacks is refused. JPEG at quality 90 stays far under
YouTube's 2 MB limit. Runtime: about 1 s.
"""
import argparse
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

SHORTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

FONT = SHORTS.parent / "01_idiot_brain" / "banner" / "assets" / "fonts" / "GlazzArm-Regular.ttf"
W, H = 1280, 720
INK, ORANGE, OUTLINE = (244, 241, 234), (242, 168, 0), (24, 16, 28)
MAX_W, MAX_PX, MIN_PX = 1180, 150, 60


def frame(video, at):
    with tempfile.TemporaryDirectory() as d:
        png = Path(d) / "f.png"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(at), "-i", str(video), "-frames:v", "1", str(png)],
                       check=True)
        return Image.open(png).convert("RGB").resize((W, H), Image.LANCZOS)


def fit(lines):
    """The largest font size (step 2 px) at which every line fits MAX_W; fails if even MIN_PX does not."""
    for px in range(MAX_PX, MIN_PX - 1, -2):
        f = ImageFont.truetype(str(FONT), px)
        if all(f.getlength(t) + px * 0.16 <= MAX_W for t in lines):
            return f, px
    raise SystemExit(f"text does not fit {MAX_W} px even at {MIN_PX} px: {lines}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("video")
    ap.add_argument("--at", type=float, required=True, help="seconds into the video")
    ap.add_argument("--text", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--pos", choices=["top", "bottom"], default="bottom")
    ap.add_argument("--dim", type=float, default=0.55, help="darkness of the band behind the text, 0-1")
    a = ap.parse_args()
    log = setup("make_thumbnail")
    t0 = time.time()
    if not FONT.exists():
        raise SystemExit(f"font missing: {FONT}")
    img = frame(a.video, a.at)
    lines = [t.strip() for t in a.text.split("|") if t.strip()]
    cmap = set(TTFont(str(FONT)).getBestCmap())
    missing = sorted({c for c in "".join(lines) if c != " " and ord(c) not in cmap})
    if missing:
        raise SystemExit(f"Glazz has no glyph for {' '.join(missing)}: rephrase without it")
    font, px = fit(lines)
    lh = int(px * 1.12)
    block = lh * len(lines)
    y0 = 40 if a.pos == "top" else H - block - 52
    # a soft dark band behind the text so it reads on any frame
    band = Image.new("L", (W, H), 0)
    bd = ImageDraw.Draw(band)
    # fade in over 70 px towards the text, then stay dark to the frame's edge (darker still at the very edge)
    rows = range(max(0, y0 - 70), H) if a.pos == "bottom" else range(0, min(H, y0 + block + 70))
    for y in rows:
        into = (y - (y0 - 70)) / 70 if a.pos == "bottom" else ((y0 + block + 70) - y) / 70
        edge = (y - y0 - block) / max(1, H - y0 - block) if a.pos == "bottom" else (y0 - y) / max(1, y0)
        strength = a.dim * min(1.0, into) + (0.9 - a.dim) * max(0.0, min(1.0, edge))
        bd.line([(0, y), (W, y)], fill=int(255 * max(0.0, min(0.95, strength))))
    # the video's burned-in captions sit in the bottom strip: fade it to black whatever the title position
    for y in range(H - 120, H):
        k = min(1.0, (y - (H - 120)) / 50)
        cur = band.getpixel((0, y))
        bd.line([(0, y), (W, y)], fill=max(cur, int(255 * k)))
    img = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), img, band)
    d = ImageDraw.Draw(img)
    stroke = max(4, px // 16)
    for i, t in enumerate(lines):
        x = (W - font.getlength(t)) / 2
        d.text((x, y0 + i * lh), t, font=font, fill=INK if i == 0 else ORANGE, stroke_width=stroke, stroke_fill=OUTLINE)
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=90) if out.suffix.lower() in (".jpg", ".jpeg") else img.save(out)
    kb = out.stat().st_size / 1024
    if kb > 2000:
        raise SystemExit(f"{out} is {kb:.0f} KB, over YouTube's 2 MB thumbnail limit")
    log.info(f"{out}: {W}x{H}, {px} px text, {kb:.0f} KB, {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
