"""A rendered still turned into an oil painting for the films' walls: brush dabs (a Kuwahara filter), canvas weave, a warm varnish.

    python non_essential/paint.py out/portrait/raw.png public/brand/painting.jpg        about 5 s
"""
import sys
import time

import cv2
import numpy as np


def kuwahara(im: np.ndarray, r: int) -> np.ndarray:
    """Every pixel takes the mean of the calmest of the four squares it is a corner of: flat dabs with sharp edges."""
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    k = (r + 1, r + 1)
    means, var = [], []
    for ax in (0, r):
        for ay in (0, r):
            m = cv2.blur(im, k, anchor=(ax, ay))
            a = cv2.blur(g, k, anchor=(ax, ay))
            var.append(cv2.blur(g * g, k, anchor=(ax, ay)) - a * a)
            means.append(m)
    best = np.argmin(np.stack(var), axis=0)
    return np.take_along_axis(np.stack(means), best[None, :, :, None], axis=0)[0]


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    t0 = time.time()
    src = cv2.imread(sys.argv[1])
    if src is None:
        raise SystemExit(f"cannot read {sys.argv[1]}")
    im = src[:, :, :3].astype(np.float32) / 255
    h, w = im.shape[:2]
    out = kuwahara(kuwahara(im, 6), 4)
    # the face, the towel and the hands with a finer brush, as a painter would
    mask = np.zeros((h, w), np.float32)
    for cx, cy, rx, ry in ((0.47, 0.24, 0.27, 0.19), (0.42, 0.71, 0.13, 0.09), (0.9, 0.7, 0.11, 0.1)):
        cv2.ellipse(mask, (int(cx * w), int(cy * h)), (int(rx * w), int(ry * h)), 0, 0, 360, 1, -1)
    mask = cv2.GaussianBlur(mask, (0, 0), 18)[:, :, None]
    out = out * (1 - mask) + (0.65 * kuwahara(im, 2) + 0.35 * im) * mask
    rng = np.random.default_rng(509)
    # bristle marks: noise smeared along two directions, felt as light and dark in the paint
    n = rng.normal(size=(h, w)).astype(np.float32)
    marks = sum(cv2.filter2D(n, -1, np.float32(cv2.warpAffine(np.eye(1, 25, dtype=np.float32).repeat(25, 0) * 0 + np.pad(np.ones((1, 25), np.float32), ((12, 12), (0, 0))), cv2.getRotationMatrix2D((12, 12), a, 1), (25, 25))) / 25) for a in (35, -50))
    out *= 1 + 0.05 * (marks / marks.std())[:, :, None] * 0.6
    yy, xx = np.mgrid[0:h, 0:w]
    out *= 1 + 0.012 * (np.sin(xx * 2 * np.pi / 5) + np.sin(yy * 2 * np.pi / 5))[:, :, None]  # the weave
    out = out * np.float32([0.93, 0.99, 1.03])  # varnish (BGR)
    d = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    out *= (1 - 0.22 * np.clip(d - 0.55, 0, 1) ** 1.4)[:, :, None]
    out = cv2.resize(np.clip(out, 0, 1), (800, 1000), interpolation=cv2.INTER_AREA)
    if not cv2.imwrite(sys.argv[2], (out * 255).round().astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90]):
        raise SystemExit(f"cannot write {sys.argv[2]}")
    print(f"{sys.argv[2]}: 800 x 1000, {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
