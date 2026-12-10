"""Flag low-contrast drawings and text in a rendered Short (Hayk, 2026-12-11, glasses_lenses v1 review: "maybe do
some automatic check for bad contrasts").

Samples frames of a video, finds every element that stands out from its surroundings (text, lines, shapes), and
measures its WCAG contrast ratio against the local background: the median colour around it. Elements whose best
contrast is under --min-ratio (default 3.0, WCAG's level for large text and graphics; small text should reach 4.5)
are listed and boxed in red on a sheet. Only the drawing zone (Remotion y 170-1180) is checked; captions and the end
card are Remotion's.

What it catches: dark on dark (a dark pupil on the chalk board), light text on a gold highlighter, faint lines.
What it also reports, by design: things in the middle of a fade (check the time), and intentionally faint parts
(ghost copies of a blurred drawing, dashed guides). Read the sheet, don't fix blindly.

Usage (from 03_shorts/manim/):
  uv run python non_essential/contrast_check.py <video.mp4> [--every 1.0] [--min-ratio 3.0] [--out <dir>]
Writes <out>/contrast_report.json, <out>/contrast_sheet_<n>.png and logs to logs/contrast_check.log.
Runtime: about 0.2 s per sampled frame at 540x960 (a 164 s video at --every 1: ~40 s).
"""
import argparse
import json
import logging
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

REPO = Path(__file__).resolve().parents[3]
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "contrast_check.log", encoding="utf-8")])
log = logging.getLogger("contrast_check")

ZONE = (170, 1180)        # Remotion px rows that the scene draws in
FEATURE_CR = 1.18         # a pixel this different from its surroundings counts as part of an element
MIN_AREA = 0.00004        # elements smaller than this share of the frame are noise (about 21 px at 540x960)


def luminance(rgb: np.ndarray) -> np.ndarray:
    """WCAG relative luminance of an sRGB image (H, W, 3) uint8."""
    c = rgb.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


def background(L: np.ndarray, k: int = 6, win: int = 9) -> np.ndarray:
    """The local background: a median over a wide window, computed on a k-times smaller image and scaled back."""
    h, w = L.shape
    small = L[: h - h % k, : w - w % k].reshape(h // k, k, w // k, k).mean(axis=(1, 3))
    med = ndimage.median_filter(small, size=win, mode="nearest")
    big = np.kron(med, np.ones((k, k)))
    out = np.empty_like(L)
    out[: big.shape[0], : big.shape[1]] = big
    out[big.shape[0]:, :] = out[big.shape[0] - 1: big.shape[0], :]
    out[:, big.shape[1]:] = out[:, big.shape[1] - 1: big.shape[1]]
    return out


def ratio(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    hi, lo = np.maximum(a, b), np.minimum(a, b)
    return (hi + 0.05) / (lo + 0.05)


def check_frame(rgb: np.ndarray, min_ratio: float) -> list[dict]:
    h, w = rgb.shape[:2]
    L = luminance(rgb)
    B = background(L)
    cr = ratio(L, B)
    y0, y1 = int(ZONE[0] / 1920 * h), int(ZONE[1] / 1920 * h)
    mask = np.zeros_like(cr, dtype=bool)
    mask[y0:y1] = cr[y0:y1] > FEATURE_CR
    lab_, n = ndimage.label(mask, structure=np.ones((3, 3)))
    if n == 0:
        return []
    idx = np.arange(1, n + 1)
    area = ndimage.sum(np.ones_like(cr), lab_, idx)
    best = ndimage.maximum(cr, lab_, idx)
    p90 = np.array(ndimage.labeled_comprehension(cr, lab_, idx, lambda v: np.percentile(v, 90), float, 0))
    boxes = ndimage.find_objects(lab_)
    flags = []
    min_px = MIN_AREA * h * w
    for i in range(n):
        if area[i] < min_px or p90[i] >= min_ratio:
            continue
        sl = boxes[i]
        comp = lab_[sl] == i + 1
        fg = rgb[sl][comp].mean(axis=0)
        bgL = float(np.median(B[sl][comp]))
        sy = 1920 / h
        flags.append(dict(box=[int(sl[1].start * sy), int(sl[0].start * sy), int(sl[1].stop * sy), int(sl[0].stop * sy)],
                          ratio=round(float(p90[i]), 2), best=round(float(best[i]), 2), area_px=int(area[i]),
                          fg="#%02x%02x%02x" % tuple(int(v) for v in fg), bg_luminance=round(bgL, 3)))
    return flags


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("video")
    ap.add_argument("--every", type=float, default=1.0, help="seconds between sampled frames")
    ap.add_argument("--min-ratio", type=float, default=3.0)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    t0 = time.time()
    video = Path(a.video)
    out = Path(a.out) if a.out else video.parent / f"{video.stem}_contrast"
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), "-vf", f"fps=1/{a.every}",
               str(Path(td) / "f%05d.png")]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0:
            log.error("ffmpeg failed: %s", r.stderr[-500:])
            raise SystemExit(1)
        frames = sorted(Path(td).glob("f*.png"))
        log.info("%d frames sampled every %.2f s from %s", len(frames), a.every, video.name)
        report, flagged_imgs = [], []
        for i, f in enumerate(frames):
            t = i * a.every
            rgb = np.asarray(Image.open(f).convert("RGB"))
            flags = check_frame(rgb, a.min_ratio)
            if flags:
                report.append(dict(t=round(t, 2), flags=flags))
                im = Image.fromarray(rgb).copy()
                d = ImageDraw.Draw(im)
                s = rgb.shape[0] / 1920
                for fl in flags:
                    x0, y0, x1, y1 = [v * s for v in fl["box"]]
                    d.rectangle([x0 - 3, y0 - 3, x1 + 3, y1 + 3], outline=(255, 40, 40), width=2)
                    d.text((x0, max(0, y0 - 12)), f"{fl['ratio']}", fill=(255, 80, 80))
                d.text((6, 6), f"{t:.1f}s", fill=(255, 255, 0))
                flagged_imgs.append(im)
            if (i + 1) % 20 == 0:
                el = time.time() - t0
                log.info("%d/%d frames, %.0f s elapsed, ~%.0f s left", i + 1, len(frames), el,
                         el / (i + 1) * (len(frames) - i - 1))
    (out / "contrast_report.json").write_text(json.dumps(dict(video=str(video), every=a.every, min_ratio=a.min_ratio,
                                                              frames=report), indent=1), encoding="utf-8")
    # sheets of the flagged frames, 8 per row, 16 per sheet
    for si in range(0, len(flagged_imgs), 16):
        chunk = flagged_imgs[si:si + 16]
        tw, th = 270, 480
        cols = 8
        rows = (len(chunk) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * tw, rows * th), (20, 20, 20))
        for j, im in enumerate(chunk):
            sheet.paste(im.resize((tw, th)), ((j % cols) * tw, (j // cols) * th))
        sheet.save(out / f"contrast_sheet_{si // 16 + 1}.png")
    n_flags = sum(len(r["flags"]) for r in report)
    log.info("%d elements under %.1f:1 in %d of %d frames -> %s (%.1f s)", n_flags, a.min_ratio, len(report),
             len(frames), out, time.time() - t0)


if __name__ == "__main__":
    main()
