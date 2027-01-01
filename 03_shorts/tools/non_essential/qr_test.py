"""The states of the code in qr_code, read by two readers (zxing-cpp and OpenCV): whole, bitten, with a logo, without an eye, under a finger. ~5 s.

The squares come from render/src/three/QrCode3D.tsx, so a change there is tested as it is. The packages are not in requirements.txt:
    uv run --no-project --python 3.14 --with zxing-cpp --with numpy --with opencv-python-headless python tools/non_essential/qr_test.py
    ... qr_test.py <film.mp4>      reads every fifth frame of a rendered film: nothing may be found (TikTok does not recommend videos with a QR code)
"""
import re
import sys
from pathlib import Path

import cv2
import numpy as np
import zxingcpp

N = 21
SCENE = Path(__file__).resolve().parents[2] / "render/src/three/QrCode3D.tsx"


def read(im: np.ndarray) -> tuple[str, str]:
    z = zxingcpp.read_barcodes(im)
    return (z[0].text if z else "-", cv2.QRCodeDetector().detectAndDecode(im)[0] or "-")


def groups() -> np.ndarray:
    """The group (codeword) of every data square in the order of the standard, -1 elsewhere."""
    w, k, up, c = np.full((N, N), -1), 0, True, N - 1
    fixed = lambda r, c: (r < 9 and c < 9) or (r < 9 and c >= N - 8) or (r >= N - 8 and c < 9) or r == 6 or c == 6
    while c > 0:
        c -= c == 6
        for r in (range(N - 1, -1, -1) if up else range(N)):
            for q in (c, c - 1):
                if not fixed(r, q):
                    w[r, q] = k // 8
                    k += 1
        up, c = not up, c - 2
    return w


def states() -> None:
    m = np.array([[x == "1" for x in r] for r in re.findall(r'"([01]{21})"', SCENE.read_text(encoding="utf-8"))])
    assert m.shape == (N, N), m.shape
    w, (y, x) = groups(), np.mgrid[0:N, 0:N]
    todo = {"whole": np.zeros((N, N), bool), "the bite": np.hypot(y - 20.5, x - 20.5) < 8.5, "a bite too big": np.hypot(y - 20.5, x - 20.5) < 8.8,
            "the logo": np.hypot(y - 10, x - 10) < 2.9, "an eye eaten": np.hypot(y - 2.2, x - 18.8) < 6.1, "a finger": (y > 14) & (x > 15)}
    for name, gone in todo.items():
        out = []
        for fill in (255, 140, 0):
            a = np.full((N + 8, N + 8), 255, np.uint8)
            a[4:-4, 4:-4] = np.where(gone, fill, np.where(m, 0, 255))
            out.append(read(np.kron(a, np.ones((14, 14), np.uint8))))
        print(f"{name:16}{int(gone.sum()):4} squares{len({int(v) for v in w[gone] if v >= 0}):4} groups  (zxing, OpenCV) under white, grey, black: {out}")


def film(path: str) -> None:
    v, i, hits = cv2.VideoCapture(path), 0, []
    while v.grab():
        if i % 5 == 0:
            r = read(v.retrieve()[1])
            if r != ("-", "-"):
                hits.append((round(i / 30, 2), r))
        i += 1
    print(f"{i} frames, every fifth read: {len(hits)} with a readable code {hits[:10]}")
    sys.exit(1 if hits or not i else 0)


if __name__ == "__main__":
    film(sys.argv[1]) if len(sys.argv) > 1 else states()
