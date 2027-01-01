"""The mascot's bare body for the subscribe card (render/src/three/parts/subscribe.tsx): no face, arms, legs, bulb or stars.

Reads render/public/brand/mascot.png, writes render/public/brand/brain_body.png (about 2 s). The scene draws the face and the limbs
itself, so the brain can blink, wave and swing its legs. Run again only when the mascot changes:

    python tools/non_essential/brain_body.py
"""
import logging
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SHORTS = Path(__file__).resolve().parents[2]
BRAND = SHORTS / "render" / "public" / "brand"
LOGS = SHORTS / "logs"

log = logging.getLogger("brain_body")


def main() -> None:
    LOGS.mkdir(exist_ok=True)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                        handlers=[logging.StreamHandler(), logging.FileHandler(LOGS / "brain_body.log", encoding="utf-8")])
    im = np.array(Image.open(BRAND / "mascot.png").convert("RGBA")).astype(float)
    r, g, b, a = (im[..., i] for i in range(4))
    pink = (a > 60) & (r > 190) & (g < 205) & (b > 110) & (b + 25 > g)  # the yellow stars have little blue, the limbs are black
    parts, n = ndimage.label(pink)
    if n == 0:
        raise SystemExit("no pink in mascot.png")
    body = parts == 1 + int(np.argmax(ndimage.sum(pink, parts, range(1, n + 1))))
    body = ndimage.binary_fill_holes(body)
    body = ndimage.binary_opening(body, iterations=3)  # the stumps of the arms and legs
    dark = body & (r + g + b < 380)  # eyes and mouth; the wrinkles are a darker pink (about 500) and stay
    dark = ndimage.binary_dilation(dark, iterations=5) & body
    plain = np.median(im[body & ~dark][:, :3], axis=0)
    out = np.zeros_like(im)
    out[body] = im[body]
    out[dark, :3] = plain
    edge = ndimage.gaussian_filter(body.astype(float), 0.7)
    out[..., :3][~body] = plain  # no dark fringe when the edge is softened
    out[..., 3] = 255 * np.clip(edge * 1.6 - 0.3, 0, 1)
    ys, xs = np.nonzero(body)
    box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)
    Image.fromarray(out.clip(0, 255).astype("uint8")).crop(box).save(BRAND / "brain_body.png")
    log.info("brain_body.png: box %s of mascot.png, pink %s, %d dark pixels painted over", box, plain.astype(int).tolist(), int(dark.sum()))


if __name__ == "__main__":
    main()
