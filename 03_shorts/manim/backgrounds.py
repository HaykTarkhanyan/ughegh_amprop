"""Background presets for the Shorts' Manim pictures: the paper the drawings sit on (Hayk, 2026-12-10: "id like some
more background options, not just this paper look").

A preset is a base colour (it becomes paper.BG, so masks and colour mixes in the scenes follow it), a few palette
changes where the base colour needs them (darker FAINT and DIM on kraft), and a picture drawn once per render: paper
texture, a dot grid, a squared school notebook, watercolour washes. The picture is the camera's background
(paper.BoilCamera.init_background), fixed to the screen: it costs nothing per frame, a camera push-in zooms the
drawings but not the paper, and the hand-drawn wobble leaves it still.

Choose one per render with SHORTS_BG=<name>, or fix it for a Short in its scene file, above `from paper import *`:

    import os
    os.environ.setdefault("SHORTS_BG", "notebook")  # this Short's background (backgrounds.py); SHORTS_BG=... overrides

The default is "flat", the plain cream of every Short so far, so scenes that say nothing render exactly as before.
The render box gets SHORTS_* variables (remote/remote_render.py), so a command-line choice reaches it too.

Rules every preset keeps, so any existing scene works on any light preset:
  - Lines, dots and washes are calmer in the caption band (40% from y 1186 down, a smooth ramp from y 1090), and
    so is the texture, so the captions stay easy to read.
  - KitScene's guard and its cut sheets are paper.PaperSheet objects on a preset with a picture: the camera fills
    them with the background's own pixels, so a cut does not blink the dots away.
  - The texture's average is the base colour, so a BG-filled mask in a scene is close to invisible on "paper".
    On a gradient (dusk, sky) BG is the colour in the middle of the drawing zone: masks near the top or bottom show.
    On line patterns it is not: a BG mask hides the dots under it. New scenes on a patterned preset should use
    paper.sheet() / PANEL cards / z-order instead of BG-filled masks.

Preview every preset as a still: `uv run python backgrounds.py --out <folder>` (about 10 s for all, 1080x1920 PNGs).
"""
from __future__ import annotations

import argparse
import logging
import time
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

log = logging.getLogger("shorts_bg")

W_REF, H_REF = 1080, 1920      # Remotion pixels; patterns are laid out in these and scaled to the render size
BAND_TOP = 1186                # KitScene.guard() covers y >= 1186; captions start at 1210
FADE_FROM = 1090               # lines and dots start calming down here ...
BAND_KEEP = 0.4                # ... and keep this much of their strength from BAND_TOP down


@dataclass(frozen=True)
class Preset:
    name: str
    base: str                                   # the paper colour; becomes paper.BG
    about: str                                  # one line for the options page
    texture: float = 0.0                        # strength of the paper texture (0 = flat), ~1 = clearly paper
    fibres: int = 0                             # short fibres in the paper (kraft)
    pattern: str | None = None                  # "dots", "grid", "lines"
    pattern_color: str = "#E2D6CA"
    pattern_alpha: float = 1.0
    spacing: float = 54.0                       # px between dots / lines
    weight: float = 2.0                         # line width or dot radius, px
    margin: str | None = None                   # colour of a vertical margin line (school notebook)
    margin_x: float = 92.0
    wash: tuple = ()                            # ((x, y, radius, colour, alpha), ...) watercolour blobs, px
    gradient: tuple = ()                        # (top colour, bottom colour): a soft vertical gradient; base = middle
    palette: dict = field(default_factory=dict)  # paper.py colour names to replace, e.g. {"FAINT": "#C9B392"}


CREAM = "#FFF7EE"  # paper.py's BG since the paper look (DECISIONS #38)

PRESETS: dict[str, Preset] = {p.name: p for p in [
    Preset("flat", CREAM, "plain cream, every Short so far (default)"),
    Preset("paper", CREAM, "cream with a soft paper texture", texture=1.0),
    Preset("dots", CREAM, "dot grid, like a bullet journal", texture=0.7, pattern="dots", pattern_color="#DCCFC2",
           spacing=54, weight=3.2),
    Preset("grid", CREAM, "graph paper, thin teal-grey squares", texture=0.6, pattern="grid",
           pattern_color="#CFE0DE", spacing=60, weight=2.0),
    Preset("notebook", "#FBFAF6", "squared school notebook with a red margin", texture=0.5, pattern="grid",
           pattern_color="#C9D9E6", spacing=45, weight=1.8, margin="#E58A8A", margin_x=92,
           palette={"FAINT": "#D3D3D0"}),
    Preset("lined", "#FBFAF6", "ruled notebook lines with a red margin", texture=0.5, pattern="lines",
           pattern_color="#BFD3E4", spacing=72, weight=2.2, margin="#E58A8A", margin_x=92,
           palette={"FAINT": "#D3D3D0"}),
    Preset("wash", CREAM, "cream with soft watercolour washes in the logo's colours", texture=0.8,
           wash=((150, 280, 320, "#B3E3D4", 0.55), (960, 600, 250, "#FFE7A3", 0.50),
                 (140, 990, 175, "#F9C9DA", 0.45))),
    Preset("kraft", "#E9D7B9", "brown kraft paper; white cards stand out", texture=1.3, fibres=420,
           palette={"FAINT": "#C8B292", "DIM": "#6C5F55"}),
    Preset("cool", "#EEF3F5", "cool blue-grey paper, calmer, for physics and tech", texture=0.8,
           palette={"FAINT": "#CBD5DB", "DIM": "#6B7380"}),
    Preset("mint", "#EAF6F0", "pale mint paper, the logo's green", texture=0.8,
           palette={"FAINT": "#C9DDD3", "DIM": "#6C7A74"}),
    Preset("dusk", "#F4E6EC", "soft gradient, lavender at the top to peach, a modern explainer feel", texture=0.5,
           gradient=("#E6E1F7", "#FFEBDD"), palette={"FAINT": "#D6CCD6", "DIM": "#706878"}),
    Preset("sky", "#EAF3F7", "soft gradient, light sky blue at the top to cream, for outdoor and physics", texture=0.5,
           gradient=("#D6EBF8", "#FFF7EE"), palette={"FAINT": "#CBD8DE", "DIM": "#68737D"}),
]}


def preset(name: str) -> Preset:
    if name not in PRESETS:
        raise ValueError(f"unknown background {name!r}; one of {', '.join(PRESETS)}")
    return PRESETS[name]


# ---------------------------------------------------------------- drawing
def _rgb(hex_: str) -> np.ndarray:
    h = hex_.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def _smooth_noise(rng: np.random.Generator, w: int, h: int, cell_px: float) -> np.ndarray:
    """Value noise in -1..1 with features about cell_px (render px) across: a small random grid, upscaled bicubic."""
    gw, gh = max(2, int(w / cell_px) + 3), max(2, int(h / cell_px) + 3)
    small = rng.uniform(-1, 1, (gh, gw)).astype(np.float32)
    big = Image.fromarray(small, mode="F").resize((int(gw * cell_px), int(gh * cell_px)), Image.BICUBIC)
    arr = np.asarray(big, dtype=np.float32)
    oy, ox = int(cell_px), int(cell_px)
    return arr[oy:oy + h, ox:ox + w]


def _band_fade(h: int, s: float) -> np.ndarray:
    """1 above FADE_FROM, smoothly 0 at BAND_TOP and below (one value per row); patterns use BAND_KEEP + the rest."""
    y = (np.arange(h, dtype=np.float32) + 0.5) / s
    t = np.clip((BAND_TOP - y) / (BAND_TOP - FADE_FROM), 0, 1)
    return t * t * (3 - 2 * t)


def _aa(dist: np.ndarray, half: float) -> np.ndarray:
    """Anti-aliased coverage of a shape whose edge is `half` px from its centre line (dist in px)."""
    return np.clip(half + 0.5 - dist, 0, 1)


def render(name: str, width: int, height: int, seed: int = 509) -> np.ndarray:
    """The preset's picture as an RGBA uint8 array (height, width, 4), as manim's Camera.background wants."""
    p = preset(name)
    s = width / W_REF                       # render px per Remotion px
    rng = np.random.default_rng(seed)
    img = np.broadcast_to(_rgb(p.base), (height, width, 3)).astype(np.float32)
    if p.gradient:
        # top colour at y 0, bottom colour from the caption band down (smoothstep), so the band is one calm colour
        y = (np.arange(height, dtype=np.float32) + 0.5) / s
        t = np.clip(y / BAND_TOP, 0, 1)[:, None, None]
        t = t * t * (3 - 2 * t)
        img = _rgb(p.gradient[0]) * (1 - t) + _rgb(p.gradient[1]) * t
        img = np.broadcast_to(img, (height, width, 3)).astype(np.float32)
    fade = _band_fade(height, s)[:, None]
    calm = BAND_KEEP + (1 - BAND_KEEP) * fade      # 1 above the caption band, BAND_KEEP in it

    if p.wash:
        yy, xx = np.mgrid[0:height, 0:width].astype(np.float32) / s
        # A watercolour patch: a wobbly outline (two noise octaves bend the circle), a fairly flat inside with some
        # granulation, and a darker rim where the pigment pooled as it dried.
        edge = _smooth_noise(rng, width, height, 120 * s) * 0.6 + _smooth_noise(rng, width, height, 40 * s) * 0.15
        grain = _smooth_noise(rng, width, height, 18 * s)
        for x, y, r, col, a in p.wash:
            d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2) / r + edge * 0.22
            inside = np.clip((1.0 - d) / 0.035, 0, 1)                 # a soft but defined edge
            rim = np.exp(-((d - 0.97) / 0.035) ** 2) * (d < 1.0)
            cov = (inside * (0.78 + 0.10 * grain) + 0.28 * rim) * a * calm
            img = img * (1 - cov[..., None]) + _rgb(col) * cov[..., None]

    if p.pattern:
        y = (np.arange(height, dtype=np.float32) + 0.5) / s
        x = (np.arange(width, dtype=np.float32) + 0.5) / s
        sp = p.spacing
        ox = (W_REF % sp) / 2               # centre the pattern horizontally
        # distance from the nearest cell centre (dots sit on centres; grid lines on cell edges, sp / 2 away)
        dx = np.abs(((x - ox) % sp) - sp / 2)[None, :]
        dy = np.abs(((y - 24) % sp) - sp / 2)[:, None]
        if p.pattern == "dots":
            dist = np.sqrt(dx ** 2 + dy ** 2) * s
            cov = _aa(dist, p.weight * s)
        elif p.pattern == "grid":
            lx = (sp / 2 - dx) * s           # distance to the nearest vertical line
            ly = (sp / 2 - dy) * s
            cov = np.maximum(_aa(np.broadcast_to(lx, (height, width)), p.weight * s / 2),
                             _aa(np.broadcast_to(ly, (height, width)), p.weight * s / 2))
        elif p.pattern == "lines":
            ly = (sp / 2 - dy) * s
            cov = np.broadcast_to(_aa(ly, p.weight * s / 2), (height, width))
        else:
            raise ValueError(f"unknown pattern {p.pattern!r}")
        cov = cov * p.pattern_alpha * calm
        img = img * (1 - cov[..., None]) + _rgb(p.pattern_color) * cov[..., None]

    if p.margin:
        x = (np.arange(width, dtype=np.float32) + 0.5) / s
        cov = _aa(np.abs(x - p.margin_x) * s, 1.4 * s)[None, :] * calm
        img = img * (1 - cov[..., None]) + _rgb(p.margin) * cov[..., None]

    if p.fibres:
        # Short curly fibres, half a little darker and half a little lighter than the paper, at most 6%.
        dark, light = Image.new("L", (width, height), 0), Image.new("L", (width, height), 0)
        dd, dl = ImageDraw.Draw(dark), ImageDraw.Draw(light)
        for i in range(p.fibres):
            x0, y0 = rng.uniform(0, width), rng.uniform(0, height)
            ang, ln = rng.uniform(0, np.pi), rng.uniform(10, 34) * s
            bend = rng.uniform(-0.6, 0.6)
            pts = [(x0 + np.cos(ang + bend * t) * ln * t, y0 + np.sin(ang + bend * t) * ln * t) for t in
                   np.linspace(0, 1, 6)]
            (dd if i % 2 else dl).line(pts, fill=int(rng.uniform(90, 255)), width=max(1, int(round(1.2 * s))))
        fd = np.asarray(dark, dtype=np.float32)[..., None] / 255.0
        fl = np.asarray(light, dtype=np.float32)[..., None] / 255.0
        img = img * (1 - 0.06 * fd) + (255 - img) * 0.10 * fl

    if p.texture:
        # Two soft octaves of mottling (about 230 and 60 px) and a fine tooth (about 3 px), luminance only.
        # Fine grain alone would be smoothed away by the video encoders; the mottling survives them.
        m = (_smooth_noise(rng, width, height, 230 * s) * 0.55 + _smooth_noise(rng, width, height, 60 * s) * 0.30
             + _smooth_noise(rng, width, height, max(1.5, 3 * s)) * 0.30)
        m -= m.mean()
        img = img * (1 + (0.022 * p.texture) * (m * (0.6 + 0.4 * fade))[..., None])  # 60% in the band

    if p.gradient:
        img = img + rng.uniform(-0.5, 0.5, img.shape[:2])[..., None]  # dither: no 8-bit bands in the gradient
    out = np.empty((height, width, 4), dtype=np.uint8)
    out[..., :3] = np.clip(np.round(img), 0, 255).astype(np.uint8)
    out[..., 3] = 255
    return out


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    ap = argparse.ArgumentParser(description="Write every background preset as a PNG (1080x1920 by default).")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--only", nargs="*", default=None, help="preset names (default: all)")
    ap.add_argument("--width", type=int, default=1080)
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    w = a.width
    h = w * 16 // 9
    for name in a.only or PRESETS:
        t0 = time.time()
        arr = render(name, w, h)
        Image.fromarray(arr, "RGBA").convert("RGB").save(a.out / f"bg_{name}.png")
        log.info("%s: %dx%d in %.2f s", name, w, h, time.time() - t0)


if __name__ == "__main__":
    main()
