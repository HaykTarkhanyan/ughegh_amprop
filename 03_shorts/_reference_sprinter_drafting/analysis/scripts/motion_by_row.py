"""Where on the screen does the picture change? Mean absolute frame difference per row band, for two videos.
Usage: python motion_by_row.py <a.mp4> <label a> <b.mp4> <label b> <out.png>"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

W, H, FPS = 108, 192, 6


def frames(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    return a


def profile(path):
    f = frames(path)
    d = np.abs(np.diff(f, axis=0))            # change between frames
    rows = d.mean(axis=(0, 2))                # mean change per row
    bands = rows.reshape(12, -1).mean(axis=1)  # 12 bands of 160 px (of 1920)
    return bands / bands.sum() * 100, d.mean(axis=0)


def main():
    a, la, b, lb, out = sys.argv[1:6]
    pa, ha = profile(a)
    pb, hb = profile(b)
    print("band (px of 1920) | " + la + " % | " + lb + " %")
    for i in range(12):
        print(f"{i * 160:4d}-{(i + 1) * 160:4d} | {pa[i]:5.1f} | {pb[i]:5.1f}")
    for lab, p in ((la, pa), (lb, pb)):
        print(f"{lab}: share of change below y 1180: {p[7.375 <= np.arange(12)].sum():.0f}% "
              f"(bands 8-11 = y 1280-1920: {p[8:].sum():.0f}%), top half y 0-960: {p[:6].sum():.0f}%")
    # an image: each video's change heat map side by side, plus bars
    def heat(h):
        h = h / np.percentile(h, 99.5)
        return Image.fromarray((np.clip(h, 0, 1) * 255).astype(np.uint8)).resize((216, 384), Image.NEAREST)
    img = Image.new("RGB", (216 * 2 + 30 + 420, 420), "white")
    d = ImageDraw.Draw(img)
    img.paste(heat(ha).convert("RGB"), (0, 30))
    img.paste(heat(hb).convert("RGB"), (226, 30))
    d.text((4, 8), la, fill="black")
    d.text((230, 8), lb, fill="black")
    x0 = 470
    for i in range(12):
        y = 30 + i * 32
        d.text((x0 - 20, y + 6), f"{i * 160}", fill="black")
        d.rectangle([x0 + 20, y + 2, x0 + 20 + pa[i] * 8, y + 13], fill="#D90012")
        d.rectangle([x0 + 20, y + 15, x0 + 20 + pb[i] * 8, y + 26], fill="#0033A0")
        d.text((x0 + 24 + pa[i] * 8, y + 1), f"{pa[i]:.0f}%", fill="black")
        d.text((x0 + 24 + pb[i] * 8, y + 14), f"{pb[i]:.0f}%", fill="black")
    d.text((x0 + 20, 8), f"red: {la}  blue: {lb}  (share of all change per 160 px band)", fill="black")
    img.save(out)


main()
