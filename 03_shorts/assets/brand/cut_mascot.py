"""Cut the logo mascot out of its white background: flood-fill the near-white area connected to the image border
to transparent, soften the edge, crop to the drawing. White inside the drawing (not touching the border) stays.

Usage (from 03_shorts/): python assets/brand/cut_mascot.py   ->  assets/brand/mascot_cutout.png (~1 s)
"""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
im = np.array(Image.open(HERE / "profile_picture.jpg").convert("RGB")).astype(int)
h, w, _ = im.shape
near_white = (im.min(axis=2) > 225)  # JPEG noise around pure white
bg = np.zeros((h, w), bool)
q = deque([(y, x) for x in range(w) for y in (0, h - 1)] + [(y, x) for y in range(h) for x in (0, w - 1)])
while q:
    y, x = q.popleft()
    if 0 <= y < h and 0 <= x < w and not bg[y, x] and near_white[y, x]:
        bg[y, x] = True
        q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
rgba = Image.fromarray(im.astype(np.uint8)).convert("RGBA")
rgba.putalpha(alpha)
box = Image.fromarray((~bg).astype(np.uint8) * 255).getbbox()
pad = 6
box = (max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad))
out = HERE / "mascot_cutout.png"
rgba.crop(box).save(out)
print(f"{out.name}: {box[2] - box[0]} x {box[3] - box[1]}, background pixels {bg.mean():.0%}")
