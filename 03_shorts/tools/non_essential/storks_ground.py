"""The ground of the stork film: a glossy red gingerbread surface, render/public/storks/ground.jpg (1080 x 1920). Own drawing, no photograph; ~2 s, from 03_shorts/. Rerun for another red or another film in icing."""
from pathlib import Path

import cv2
import numpy as np

W, H = 1080, 1920
rng = np.random.default_rng(509)


def cloud(size: int) -> np.ndarray:
    n = rng.normal(0, 1, (H // size + 3, W // size + 3)).astype(np.float32)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
    return n / (np.abs(n).max() + 1e-6)


y, x = np.mgrid[0:H, 0:W].astype(np.float32)
edge = np.clip(1 - ((x / W - 0.5) ** 2 * 1.5 + (y / H - 0.42) ** 2 * 1.25), 0, 1)          # lighter in the middle of the picture
body = 0.62 + 0.46 * edge ** 2.2 + 0.05 * cloud(260) + 0.028 * cloud(70) + 0.014 * cloud(14)   # the dough under the glaze is never quite even
hole = np.clip(cloud(22) - 0.72, 0, 1) * 0.5                                                  # a few small bubbles
gloss = np.exp(-(((x - 210) / 420) ** 2 + ((y - 250) / 300) ** 2)) * 0.10 + np.exp(-(((x - 900) / 300) ** 2 + ((y - 1500) / 520) ** 2)) * 0.035   # light from the upper left
red = np.array([176, 24, 34], np.float32)[None, None]
img = red * (body - hole)[..., None] + 255 * (gloss * (1 + 0.25 * cloud(90)))[..., None] + rng.normal(0, 1.3, (H, W, 1))
out = Path(__file__).resolve().parents[2] / "render" / "public" / "storks" / "ground.jpg"
out.parent.mkdir(parents=True, exist_ok=True)
cv2.imencode(".jpg", np.clip(img, 0, 255).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92])[1].tofile(str(out))
print(out, out.stat().st_size // 1024, "KB")
