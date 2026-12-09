"""Tile 10-fps transition frames <prefix>_NNN.jpg with time labels.
usage: python tile_tr.py <dir> <out.png> <cols> prefix:start_s [prefix:start_s ...]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

d, out, cols = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
items = []
for spec in sys.argv[4:]:
    p, s = spec.split(":")
    for f in sorted(d.glob(f"{p}_*.jpg")):
        n = int(f.stem.split("_")[1])
        items.append((float(s) + (n - 1) * 0.1, f))
tw, th = 150, 267
rows = (len(items) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "black")
font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 18)
for k, (t, f) in enumerate(items):
    im = Image.open(f).resize((tw, th))
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, 52, 22], fill="black")
    dr.text((3, 1), f"{t:.1f}", fill="yellow", font=font)
    sheet.paste(im, ((k % cols) * tw, (k // cols) * th))
sheet.save(out)
print(out, len(items))
