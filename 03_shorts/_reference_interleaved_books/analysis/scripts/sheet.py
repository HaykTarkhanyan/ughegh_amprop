"""Tile 2-fps frames into a labelled contact sheet.
usage: python sheet.py <frame_dir> <out.png> <t_start> <t_end> <step_s> [cols] [tile_w]
Frame f_%04d.jpg index i (1-based) is time (i-1)*0.5 s.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

fdir, out = Path(sys.argv[1]), sys.argv[2]
t0, t1, step = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
cols = int(sys.argv[6]) if len(sys.argv) > 6 else 7
tw = int(sys.argv[7]) if len(sys.argv) > 7 else 200
th = int(tw * 16 / 9)

times = []
t = t0
while t <= t1 + 1e-6:
    times.append(round(t, 2))
    t += step
rows = (len(times) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "black")
try:
    font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 22)
except OSError:
    font = ImageFont.load_default()
for k, t in enumerate(times):
    idx = int(round(t / 0.5)) + 1
    p = fdir / f"f_{idx:04d}.jpg"
    if not p.exists():
        continue
    im = Image.open(p).resize((tw, th))
    d = ImageDraw.Draw(im)
    label = f"{t:.1f}"
    d.rectangle([0, 0, 62, 28], fill="black")
    d.text((4, 2), label, fill="yellow", font=font)
    sheet.paste(im, ((k % cols) * tw, (k // cols) * th))
sheet.save(out)
print(out, len(times), "tiles")
