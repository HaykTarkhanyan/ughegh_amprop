"""Split a doodle PNG with several drawings side by side into one cropped PNG per drawing (empty columns between).

Usage (from 03_shorts/): python assets/brand/split_doodles.py assets/brand/doodles/ughegh_doodle_1.png triangle square
Runtime: under 1 s.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

src = Path(sys.argv[1])
names = sys.argv[2:]
im = Image.open(src).convert("RGBA")
alpha = np.array(im)[:, :, 3] > 8
cols = alpha.any(axis=0)
runs, start = [], None
for x, on in enumerate(list(cols) + [False]):
    if on and start is None:
        start = x
    elif not on and start is not None:
        runs.append((start, x))
        start = None
# merge runs separated by gaps under 40 px (pieces of one drawing)
merged = []
for r in runs:
    if merged and r[0] - merged[-1][1] < 40:
        merged[-1] = (merged[-1][0], r[1])
    else:
        merged.append(r)
if len(merged) != len(names):
    sys.exit(f"found {len(merged)} drawings, expected {len(names)} names: {merged}")
for (x0, x1), name in zip(merged, names):
    rows = alpha[:, x0:x1].any(axis=1)
    y0, y1 = int(np.argmax(rows)), len(rows) - int(np.argmax(rows[::-1]))
    pad = 12
    box = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad))
    out = src.with_name(f"doodle_{name}.png")
    im.crop(box).save(out)
    print(f"{out.name}: {box[2] - box[0]} x {box[3] - box[1]}")
