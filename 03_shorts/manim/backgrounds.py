"""Background presets for the Shorts' Manim pictures: the paper the drawings sit on (Hayk, 2026-12-10: "id like some
more background options, not just this paper look").

A preset is a base colour (it becomes paper.BG, so masks and colour mixes in the scenes follow it), a few palette
changes where the base colour needs them (darker FAINT and DIM on kraft), and a picture drawn once per render: paper
texture, a dot grid, a squared school notebook, watercolour washes, doodles, confetti, halftone, rays, a scrapbook
sheet, flat blobs, a chalkboard. The picture is the camera's background
(paper.BoilCamera.init_background), fixed to the screen: it costs nothing per frame, a camera push-in zooms the
drawings but not the paper, and the hand-drawn wobble leaves it still.

Choose one per render with SHORTS_BG=<name>, or fix it for a Short in its scene file, above `from paper import *`:

    import os
    os.environ.setdefault("SHORTS_BG", "notebook")  # this Short's background (backgrounds.py); SHORTS_BG=... overrides

The default is "flat", the plain cream of every Short so far, so scenes that say nothing render exactly as before.
The render box gets SHORTS_* variables (remote/remote_render.py), so a command-line choice reaches it too.

Dark presets (chalk, a test since 2026-12-10) replace the whole palette (INK turns chalk white, PANEL dark, YELLOW a
gold that white text reads on) and name a Remotion look (`look`): the scene writes it into build/manim_sfx.json,
manim/publish.py into render/src/data/manim_looks.json, and ManimShort.tsx draws the captions and end card in it.
On a dark board characters.py draws people in the paper colours (paper.PAPER_PALETTE: dark lines, eyes and hair),
and the Remotion chalk look puts a light sticker edge around the end card's mascot (DECISIONS #60).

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
from PIL import Image, ImageDraw, ImageFilter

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
    decor: str | None = None                    # a drawn layer: doodles, confetti, halftone, sunburst, scrapbook,
                                                # blobs, chalk (see _DECOR)
    look: str = "paper"                         # the Remotion look (captions, end card) a Short on this paper needs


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
    Preset("warm", "#F8EAD3", "warm cream #F8EAD3 (Hayk's pick to try), plain", palette={"FAINT": "#DDCDB4"}),
    Preset("parchment", "#F8EAD3", "warm cream #F8EAD3 with a paper texture and a few fibres", texture=1.1,
           fibres=160, palette={"FAINT": "#DDCDB4"}),
    Preset("doodles", CREAM, "faint hand-drawn doodles all over (stars, spirals, squiggles, bulbs, brains)",
           texture=0.5, decor="doodles"),
    Preset("confetti", CREAM, "pastel confetti near the edges, calm in the middle", texture=0.4, decor="confetti"),
    Preset("halftone", CREAM, "comic-print halftone dots growing into two corners", texture=0.4, decor="halftone"),
    Preset("sunburst", CREAM, "soft retro rays from the middle of the drawing zone", texture=0.5, decor="sunburst"),
    Preset("scrapbook", CREAM, "a torn cream sheet taped onto kraft board", texture=0.6, decor="scrapbook"),
    Preset("blobs", CREAM, "big flat pastel shapes at the edges, modern-illustration style", texture=0.3,
           decor="blobs"),
    Preset("chalk", "#2E3D38", "dark chalkboard: light chalk lines, its own colours and caption look (test)",
           decor="chalk", look="chalk",
           palette={"INK": "#F3F1E7", "DIM": "#AEB9B3", "FAINT": "#55665F", "PANEL": "#3A4A44",
                    "TEAL": "#5BCDBB", "PINK": "#FF8DB4", "MINT": "#3F7D6C", "YELLOW": "#E2B54A"}),
    # YELLOW was #B8891E until 2026-12-11: white text on it measured 2.6-2.9:1 (non_essential/contrast_check.py, under
    # WCAG's 3:1); now light gold, and brain_kit puts dark text on light fills on a dark board (DECISIONS #61)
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


SS = 2  # decor layers are drawn at 2x and scaled down: anti-aliased lines from PIL's plain ImageDraw


class _Layer:
    """An RGBA drawing layer at SS x the render size, in Remotion px coordinates (x 0-1080, y 0-1920)."""

    def __init__(self, width: int, height: int):
        self.k = width / W_REF * SS
        self.im = Image.new("RGBA", (width * SS, height * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.size = (width, height)

    def pt(self, x, y):
        return (x * self.k, y * self.k)

    def line(self, pts, rgba, w):
        self.d.line([self.pt(*q) for q in pts], fill=rgba, width=max(1, round(w * self.k)), joint="curve")

    def poly(self, pts, rgba, outline=None, w=0):
        self.d.polygon([self.pt(*q) for q in pts], fill=rgba, outline=outline, width=max(0, round(w * self.k)))

    def circle(self, x, y, r, rgba, outline=None, w=0):
        self.d.ellipse([*self.pt(x - r, y - r), *self.pt(x + r, y + r)], fill=rgba, outline=outline,
                       width=max(0, round(w * self.k)))

    def array(self, blur_px: float = 0.0) -> np.ndarray:
        """Float RGBA at the render size, 0-1 (straight alpha). blur_px: a Gaussian blur first (Remotion px)."""
        im = self.im
        if blur_px:
            im = im.filter(ImageFilter.GaussianBlur(blur_px * self.k))
        return np.asarray(im.resize(self.size, Image.LANCZOS), dtype=np.float32) / 255.0


def _over(img: np.ndarray, layer: np.ndarray, calm: np.ndarray | None = None) -> np.ndarray:
    a = layer[..., 3:4] * (calm[..., None] if calm is not None else 1.0)
    return img * (1 - a) + layer[..., :3] * 255.0 * a


def _rgba(hex_: str, a: float) -> tuple:
    c = _rgb(hex_)
    return (int(c[0]), int(c[1]), int(c[2]), int(round(255 * a)))


def _spread(rng, n: int, min_d: float, box=(30, 60, 1050, 1880), tries: int = 4000) -> list:
    """Up to n points at least min_d apart (dart throwing), Remotion px."""
    pts = []
    for _ in range(tries):
        if len(pts) >= n:
            break
        q = (rng.uniform(box[0], box[2]), rng.uniform(box[1], box[3]))
        if all((q[0] - a) ** 2 + (q[1] - b) ** 2 >= min_d ** 2 for a, b in pts):
            pts.append(q)
    return pts


def _edge_weight(x: float, y: float) -> float:
    """0 in the middle of the drawing zone (540, 680), 1 near the frame edges: where decoration may go."""
    dx, dy = abs(x - 540) / 540, abs(y - 680) / 760
    return float(np.clip((max(dx, dy) - 0.45) / 0.4, 0, 1))


def _doodles(img, p, rng, width, height, calm):
    L = _Layer(width, height)
    ink = _rgba(_mix_hex(p.base, "#7D7482", 0.32), 1.0)
    for i, (x, y) in enumerate(_spread(rng, 90, 150)):
        kind = i % 8
        r = rng.uniform(22, 34)
        ang = rng.uniform(0, 2 * np.pi)
        rot = lambda u, v: (x + u * np.cos(ang) - v * np.sin(ang), y + u * np.sin(ang) + v * np.cos(ang))  # noqa
        if kind == 0:   # star
            pts = [rot(r * (1 if j % 2 == 0 else 0.45) * np.sin(j * np.pi / 5), -r * (1 if j % 2 == 0 else 0.45)
                       * np.cos(j * np.pi / 5)) for j in range(11)]
            L.line(pts, ink, 3)
        elif kind == 1:  # spiral
            ts = np.linspace(0, 4.2 * np.pi, 60)
            L.line([rot(r * t / 13 * np.cos(t), r * t / 13 * np.sin(t)) for t in ts], ink, 3)
        elif kind == 2:  # plus
            L.line([rot(-r * 0.6, 0), rot(r * 0.6, 0)], ink, 4)
            L.line([rot(0, -r * 0.6), rot(0, r * 0.6)], ink, 4)
        elif kind == 3:  # squiggle
            L.line([rot(u, 8 * np.sin(u / 6)) for u in np.linspace(-r * 1.3, r * 1.3, 30)], ink, 3)
        elif kind == 4:  # circle
            ts = np.linspace(0, 2.1 * np.pi, 40)
            L.line([rot(r * 0.55 * np.cos(t), r * 0.55 * np.sin(t)) for t in ts], ink, 3)
        elif kind == 5:  # zigzag bolt
            L.line([rot(-r * 0.3, -r), rot(r * 0.25, -r * 0.1), rot(-r * 0.2, r * 0.05), rot(r * 0.3, r)], ink, 3)
        elif kind == 6:  # bulb: a circle, a neck, two base lines
            ts = np.linspace(0.65 * np.pi, 2.35 * np.pi, 40)
            L.line([rot(r * 0.6 * np.cos(t), -r * 0.2 + r * 0.6 * np.sin(t)) for t in ts], ink, 3)
            L.line([rot(-r * 0.25, r * 0.45), rot(r * 0.25, r * 0.45)], ink, 3)
            L.line([rot(-r * 0.2, r * 0.62), rot(r * 0.2, r * 0.62)], ink, 3)
        else:            # brain: two lobes and a squiggle
            for sx in (-1, 1):
                ts = np.linspace(-0.5 * np.pi, 0.5 * np.pi, 24) if sx > 0 else np.linspace(0.5 * np.pi, 1.5 * np.pi, 24)
                L.line([rot(sx * 2 + r * 0.6 * np.cos(t), r * 0.5 * np.sin(t)) for t in ts], ink, 3)
            L.line([rot(0, -r * 0.5), rot(0, r * 0.5)], ink, 2)
            L.line([rot(-r * 0.35 + u * 0.1, 6 * np.sin(u / 4)) for u in np.linspace(0, 20, 12)], ink, 2)
    return _over(img, L.array(), calm * 0.9)


def _confetti(img, p, rng, width, height, calm):
    L = _Layer(width, height)
    colours = ["#EC5A92", "#1E9C8C", "#FFD43B", "#B3E3D4", "#C9B8F0", "#F9A87C"]
    for i, (x, y) in enumerate(_spread(rng, 260, 52)):
        w = _edge_weight(x, y)
        if rng.uniform() > w:
            continue
        c = _rgba(colours[i % len(colours)], 0.55 + 0.25 * w)
        k = i % 4
        r = rng.uniform(7, 14)
        ang = rng.uniform(0, 2 * np.pi)
        if k == 0:
            L.circle(x, y, r * 0.7, c)
        elif k == 1:  # a short rounded strip
            dx, dy = np.cos(ang) * r, np.sin(ang) * r
            L.line([(x - dx, y - dy), (x + dx, y + dy)], c, 7)
        elif k == 2:  # triangle
            L.poly([(x + r * np.cos(ang + j * 2.094), y + r * np.sin(ang + j * 2.094)) for j in range(3)], c)
        else:         # squiggle
            L.line([(x + u * np.cos(ang) - 4 * np.sin(u / 3) * np.sin(ang),
                     y + u * np.sin(ang) + 4 * np.sin(u / 3) * np.cos(ang)) for u in np.linspace(-r * 1.4, r * 1.4, 14)],
                   c, 4)
    return _over(img, L.array(), calm)


def _halftone(img, p, rng, width, height, calm):
    s = width / W_REF
    y = (np.arange(height, dtype=np.float32) + 0.5) / s
    x = (np.arange(width, dtype=np.float32) + 0.5) / s
    X, Y = np.meshgrid(x, y)
    sp = 26.0
    # a 45-degree dot screen
    u, v = (X + Y) / np.sqrt(2), (X - Y) / np.sqrt(2)
    du, dv = np.abs((u % sp) - sp / 2), np.abs((v % sp) - sp / 2)
    dist = np.sqrt(du ** 2 + dv ** 2)
    # dot radius grows into the top-right and bottom-left corners
    g1 = np.clip(1 - np.hypot((X - 1080) / 620, Y / 700), 0, 1)
    g2 = np.clip(1 - np.hypot(X / 600, (Y - 1180) / 520), 0, 1)
    rad = sp * 0.42 * np.maximum(g1, g2) ** 0.8
    cov = np.clip(rad + 0.5 / s - dist, 0, 1) * 0.9
    col = _rgb("#F7C9CF")
    a = (cov * calm)[..., None]
    return img * (1 - a) + col * a


def _sunburst(img, p, rng, width, height, calm):
    s = width / W_REF
    y = (np.arange(height, dtype=np.float32) + 0.5) / s
    x = (np.arange(width, dtype=np.float32) + 0.5) / s
    X, Y = np.meshgrid(x, y)
    ang = np.arctan2(Y - 700, X - 540)
    rays = 18
    band = (np.floor((ang + np.pi) / (2 * np.pi) * rays * 2) % 2)  # alternate rays
    # soften the ray edges (anti-alias) and fade the rays in from the centre
    r = np.hypot(X - 540, Y - 700)
    fade = np.clip((r - 140) / 520, 0, 1)
    dark = _rgb(_mix_hex(p.base, "#F2A800", 0.10))
    a = (band * fade * 0.85 * calm)[..., None]
    return img * (1 - a) + dark * a


def _scrapbook(img, p, rng, width, height, calm):
    s = width / W_REF
    kraft = _rgb("#D9BF98")
    out = np.broadcast_to(kraft, img.shape).astype(np.float32).copy()
    # board texture: the kraft gets its own mottling
    m = _smooth_noise(rng, width, height, 90 * s) * 0.5 + _smooth_noise(rng, width, height, 20 * s) * 0.3
    out *= (1 + 0.035 * m[..., None])
    # the sheet: a torn edge all round (noise on the outline), a soft shadow under it
    x0, y0, x1, y1 = 34, 104, 1046, 1452
    y = (np.arange(height, dtype=np.float32) + 0.5) / s
    x = (np.arange(width, dtype=np.float32) + 0.5) / s
    X, Y = np.meshgrid(x, y)
    tear = _smooth_noise(rng, width, height, 7 * s) * 3.5 + _smooth_noise(rng, width, height, 30 * s) * 5
    inside = np.minimum.reduce([X - x0, x1 - X, Y - y0, y1 - Y]) + tear
    sheet = np.clip(inside * s + 0.5, 0, 1)
    shadow = np.clip((np.minimum.reduce([X - x0 - 6, x1 + 6 - X, Y - y0 + 2, y1 + 10 - Y]) + 14) / 22, 0, 1)
    out *= (1 - 0.22 * (shadow - sheet).clip(0, 1)[..., None])
    out = out * (1 - sheet[..., None]) + img * sheet[..., None]
    # two strips of washi tape over the top corners, translucent, with fine stripes
    L = _Layer(width, height)
    for cx, cy, a_, col in ((120, 118, -0.6, "#F4A6C0"), (960, 118, 0.6, "#9ED8C6")):
        w, h = 190, 52
        ca, sa = np.cos(a_), np.sin(a_)
        corners = [(cx + u * ca - v * sa, cy + u * sa + v * ca) for u, v in ((-w / 2, -h / 2), (w / 2, -h / 2),
                                                                           (w / 2, h / 2), (-w / 2, h / 2))]
        L.poly(corners, _rgba(col, 0.72))
        for k in range(-4, 5):
            u = k * 20
            L.line([(cx + u * ca - (-h / 2) * sa, cy + u * sa + (-h / 2) * ca),
                    (cx + u * ca - (h / 2) * sa, cy + u * sa + (h / 2) * ca)], _rgba("#FFFFFF", 0.28), 5)
    return _over(out, L.array())


def _blobs(img, p, rng, width, height, calm):
    L = _Layer(width, height)

    def blob(cx, cy, r, col, a, k=7, wob=0.18):
        ph = rng.uniform(0, 2 * np.pi, 3)
        ts = np.linspace(0, 2 * np.pi, 120, endpoint=False)
        rr = r * (1 + wob * (np.sin(2 * ts + ph[0]) * 0.6 + np.sin(3 * ts + ph[1]) * 0.3 + np.sin(5 * ts + ph[2]) * 0.1))
        L.poly([(cx + q * np.cos(t), cy + q * np.sin(t)) for q, t in zip(rr, ts)], _rgba(col, a))

    blob(60, 180, 330, "#CDEDE2", 1.0)
    blob(1060, 980, 260, "#FFE0CC", 1.0)
    blob(980, 120, 120, "#E3DAF6", 1.0)
    blob(70, 1130, 110, "#FFF0B8", 1.0)
    return _over(img, L.array(), calm)


def _chalk(img, p, rng, width, height, calm):
    s = width / W_REF
    # chalk dust: soft lighter clouds where the board was wiped, and a few broad eraser strokes
    m = np.clip(_smooth_noise(rng, width, height, 260 * s) * 0.6 + _smooth_noise(rng, width, height, 70 * s) * 0.4,
                -1, 1)
    out = img * (1 + 0.05 * m[..., None])
    L = _Layer(width, height)
    for _ in range(6):  # wide eraser wipes, blurred into smudges
        x, y = rng.uniform(80, 1000), rng.uniform(150, 1700)
        ang, ln = rng.uniform(-0.4, 0.4), rng.uniform(260, 520)
        pts = [(x + u * np.cos(ang), y + u * np.sin(ang) + 18 * np.sin(u / 90)) for u in np.linspace(0, ln, 30)]
        L.line(pts, _rgba("#FFFFFF", 0.035), rng.uniform(70, 120))
    dust = L.array(blur_px=28)
    out = _over(out, dust)
    # fine chalk grain
    g = rng.normal(0, 1, (height, width)).astype(np.float32)
    return out * (1 + 0.012 * g[..., None])


def _mix_hex(a: str, b: str, t: float) -> str:
    c = _rgb(a) * (1 - t) + _rgb(b) * t
    return "#" + "".join(f"{int(round(v)):02X}" for v in c)


_DECOR = {"doodles": _doodles, "confetti": _confetti, "halftone": _halftone, "sunburst": _sunburst,
          "scrapbook": _scrapbook, "blobs": _blobs, "chalk": _chalk}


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

    if p.decor:
        if p.decor not in _DECOR:
            raise ValueError(f"unknown decor {p.decor!r}")
        img = _DECOR[p.decor](img, p, rng, width, height, calm[:, 0][:, None] * np.ones((1, width), np.float32))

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
