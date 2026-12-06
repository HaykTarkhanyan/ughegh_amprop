"""Shared pieces for the Shorts' Manim pictures (DECISIONS #42): the paper look (#38), a portrait 1080x1920 frame laid
out in the same pixel coordinates as the Remotion compositions, the build timeline (beat and word times from
tools/build_timeline.py), and a scene base class that starts each animation on those times.

Manim draws the picture only; Remotion lays the captions (CaptionsV2, y 1210-1394), the end card and the sounds over
it, so nothing here may sit in the caption band. Coordinates: P(x, y) takes Remotion pixels (x 0-1080 left to right,
y 0-1920 top to bottom) and returns Manim units (9 x 16 frame, 120 px per unit).

Environment variables read at import time:
  SHORTS_FINAL=1   full size 1080x1920 at 30 fps (default: a 540x960 preview at 30 fps)
  SHORTS_AUDIO=0   no narration track in the MP4 (default: the narration is muxed in, for checking the sync)
"""
import json
import logging
import os
from pathlib import Path

import numpy as np
import svgelements as se
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from manim.mobject.svg.svg_mobject import VMobjectFromSVGPath
from manim import (DOWN, LEFT, ORIGIN, PI, RIGHT, TAU, UP, Circle, FadeIn, Line, LineJointType, MovingCameraScene,
                   Polygon, RoundedRectangle, ValueTracker, VGroup, VMobject, config, rate_functions)

log = logging.getLogger("shorts_manim")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

SHORTS = Path(__file__).resolve().parents[1]
REPO = SHORTS.parent
NOTO_FILE = SHORTS / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf"
GLAZZ_FILE = REPO / "01_idiot_brain" / "banner" / "assets" / "fonts" / "GlazzArm-Regular.ttf"
WEIGHTS = (500, 650, 750, 850, 900)  # the weights the scenes use; any value 100-900 works
TITLE_FONT = "glazz"
for f in (NOTO_FILE, GLAZZ_FILE):
    if not f.exists():
        raise FileNotFoundError(f)
GLAZZ_MISSING = "՝։«»%?՞՛՜–;()!"  # checked with fontTools on 2026-12-06

# The paper look, copied from render/src/series/looks.ts (LOOKS.paper).
BG = "#FFF7EE"
INK = "#2E2933"
DIM = "#7D7482"
FAINT = "#D8CEC4"
PANEL = "#FFFFFF"
TEAL = "#1E9C8C"
PINK = "#EC5A92"
MINT = "#B3E3D4"
YELLOW = "#FFD43B"
HEAD = "#C4EBDD"
SKIN = "#F7CBA6"
LINE_W = 6  # outline width of the drawings in Remotion px; Manim's stroke_width is close to px at 1080 wide

FINAL = os.environ.get("SHORTS_FINAL", "0") == "1"
config.pixel_width, config.pixel_height = (1080, 1920) if FINAL else (540, 960)
config.frame_rate = int(os.environ.get("SHORTS_FPS", "30"))
config.frame_height = 16.0
config.frame_width = 9.0
config.background_color = BG
PX = 120.0  # Remotion pixels per Manim unit



def sw(px_: float) -> float:
    """Manim stroke_width for a line px_ Remotion pixels wide (Cairo draws stroke_width * 0.01 units)."""
    return px_ / (0.01 * PX)


SW = sw(LINE_W)


def P(x: float, y: float) -> np.ndarray:
    """Remotion pixel position (x right, y down, frame 1080 x 1920) -> Manim point."""
    return np.array([(x - 540) / PX, (960 - y) / PX, 0.0])


def px(n: float) -> float:
    """A length in Remotion pixels -> Manim units."""
    return n / PX


class _Face:
    """One font at one weight: HarfBuzz shapes the text (advances, kerning), fontTools draws each glyph's outline.

    Why not manim's Text: it lays text out with Pango, and on this laptop every font registered for the process adds
    about 1.8 s to every Text (measured 2026-12-06 on fresh strings: no registered font 0.1 s, one 1.8 s, five 9 s),
    so a counting number (a new string each frame) took minutes. Shaping here takes milliseconds and reads the font
    files directly, so the output is the same on any machine."""

    def __init__(self, path: Path, weight: int | None):
        self.name = path.name
        self.tt = TTFont(path)
        self.upem = self.tt["head"].unitsPerEm
        self.order = self.tt.getGlyphOrder()
        loc = {"wght": weight, "wdth": 100} if weight is not None else None
        self.glyphs = self.tt.getGlyphSet(location=loc) if loc else self.tt.getGlyphSet()
        self.hb_font = hb.Font(hb.Face(path.read_bytes()))
        if loc:
            self.hb_font.set_variations(loc)
        self.cache: dict[str, VMobject | None] = {}

    def glyph(self, name: str) -> VMobject | None:
        if name not in self.cache:
            pen = SVGPathPen(self.glyphs)
            self.glyphs[name].draw(pen)
            d = pen.getCommands()
            self.cache[name] = VMobjectFromSVGPath(se.Path(d), stroke_width=0, fill_opacity=1) if d else None
        g = self.cache[name]
        return g.copy() if g is not None else None

    def shape(self, text: str) -> VGroup:
        """Glyph outlines in font units, baseline at y 0, y up (font coordinates match manim's)."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb_font, buf, {"kern": True, "liga": True})
        out, x = VGroup(), 0
        missing = [text[i.cluster] for i in buf.glyph_infos if i.codepoint == 0]
        if missing:
            raise ValueError(f"{self.name} has no glyph for {missing} in {text!r}")
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            g = self.glyph(self.order[info.codepoint])
            if g is not None:
                g.shift(np.array([x + pos.x_offset, pos.y_offset, 0.0]))
                out.add(g)
            x += pos.x_advance
        out.advance = x
        return out


_FACES: dict[tuple[str, int | None], _Face] = {}


def _face(font: str, weight: int) -> _Face:
    key = ("glazz", None) if font == TITLE_FONT else ("noto", weight)
    if key not in _FACES:
        _FACES[key] = _Face(GLAZZ_FILE, None) if key[0] == "glazz" else _Face(NOTO_FILE, weight)
    return _FACES[key]


def label(text: str, size: float = 48, color: str = INK, weight: int = 750, font: str | None = None) -> VGroup:
    """One line of text, `size` = CSS fontSize in Remotion px (1 em = size px), centred on ORIGIN. Each glyph is
    a submobject, so Write() draws it letter by letter. font=TITLE_FONT for Glazz; otherwise Noto Sans Armenian."""
    face = _face(font or "noto", weight)
    g = face.shape(text)
    if len(g) == 0:
        raise ValueError(f"nothing to draw for {text!r}")
    g.scale(size / PX / face.upem, about_point=ORIGIN)
    g.set_fill(color, opacity=1).set_stroke(width=0)
    g.move_to(ORIGIN)
    return g


def title(text: str, size: float = 84, color: str = INK, brush: str | None = MINT) -> VGroup:
    """A title in the brand font (Glazz) on a brush stroke, like the paper look's titles. Glazz has no «՝»."""
    bad = [c for c in text if c in GLAZZ_MISSING]
    if bad:
        raise ValueError(f"Glazz has no glyph for {bad} in {text!r}")
    t = label(text, size=size, color=color, font=TITLE_FONT)
    if brush is None:
        return VGroup(t)
    stroke = brush_stroke(t.width + px(60), t.height * 0.75, brush).move_to(t.get_bottom() + UP * t.height * 0.32)
    stroke.set_z_index(t.z_index - 1)
    return VGroup(stroke, t)


def brush_stroke(width: float, height: float, color: str = MINT, seed: int = 509) -> VMobject:
    """A soft, slightly uneven marker stroke (filled shape) of the given size, centred on ORIGIN."""
    rng = np.random.default_rng(seed)
    n = 14
    xs = np.linspace(-width / 2, width / 2, n)
    top = [np.array([x, height / 2 + rng.uniform(-0.12, 0.12) * height, 0]) for x in xs]
    bot = [np.array([x, -height / 2 + rng.uniform(-0.12, 0.12) * height, 0]) for x in xs[::-1]]
    shape = VMobject(fill_color=color, fill_opacity=1, stroke_width=0)
    shape.set_points_smoothly([*top, *bot, top[0]])
    return shape


def card(width_px: float, height_px: float, color: str = INK, fill: str = PANEL, radius_px: float = 26,
         stroke_px: float = LINE_W) -> RoundedRectangle:
    return RoundedRectangle(width=px(width_px), height=px(height_px), corner_radius=px(radius_px),
                            stroke_color=color, stroke_width=stroke_px, fill_color=fill, fill_opacity=1)


def check_mark(size_px: float = 60, color: str = TEAL, stroke_px: float = 12) -> VMobject:
    m = VMobject(stroke_color=color, stroke_width=stroke_px)
    s = px(size_px)
    m.set_points_as_corners([np.array([-0.45 * s, 0.0, 0]), np.array([-0.12 * s, -0.33 * s, 0]),
                             np.array([0.5 * s, 0.38 * s, 0])])
    m.joint_type = LineJointType.ROUND
    return m


def cross_mark(size_px: float = 50, color: str = PINK, stroke_px: float = 12) -> VGroup:
    s = px(size_px) / 2
    return VGroup(Line(np.array([-s, -s, 0]), np.array([s, s, 0]), stroke_color=color, stroke_width=stroke_px),
                  Line(np.array([-s, s, 0]), np.array([s, -s, 0]), stroke_color=color, stroke_width=stroke_px))


def dot(radius_px: float, color: str, stroke: str | None = None, stroke_px: float = 0) -> Circle:
    return Circle(radius=px(radius_px), fill_color=color, fill_opacity=1,
                  stroke_color=stroke or color, stroke_width=stroke_px)


def grid_positions(n: int, cols: int, cell_px: float, top_left_px: tuple[float, float]) -> list[np.ndarray]:
    """Row-major centres of n cells, `cols` per row, starting at the top-left cell's corner (Remotion px)."""
    x0, y0 = top_left_px
    return [P(x0 + cell_px * (i % cols + 0.5), y0 + cell_px * (i // cols + 0.5)) for i in range(n)]


class Timeline:
    """Beat and word times of one Short, read from <short>/build/timeline.json (tools/build_timeline.py)."""

    def __init__(self, short: str):
        path = SHORTS / short / "build" / "timeline.json"
        self.data = json.loads(path.read_text(encoding="utf-8"))
        self.beats = {b["key"]: b for b in self.data["beats"]}
        self.order = [b["key"] for b in self.data["beats"]]
        self.duration = float(self.data["duration"])
        # The Remotion composition ends END_CARD_S after the end card starts (kit.tsx endCardTiming, END_CARD_S 3.8).
        self.end_card = float(self.data["beats"][-1]["words"][-1]["end"]) + 0.6
        self.total = self.end_card + 3.8
        self.audio = SHORTS / short / "build" / "narration.wav"

    def start(self, key: str) -> float:
        return float(self.beats[key]["start"])

    def end(self, key: str) -> float:
        return float(self.beats[key]["end"])

    def speech_end(self, key: str) -> float:
        return float(self.beats[key]["words"][-1]["end"])

    def word(self, key: str, prefix: str, nth: int = 0, end: bool = False) -> float:
        """Start (or end) time of the nth word in beat `key` that starts with `prefix` (punctuation ignored)."""
        hits = [w for w in self.beats[key]["words"] if w["w"].lstrip("«(").startswith(prefix)]
        if len(hits) <= nth:
            words = " ".join(w["w"] for w in self.beats[key]["words"])
            raise KeyError(f"beat {key!r} has no word #{nth} starting with {prefix!r}: {words}")
        return float(hits[nth]["end" if end else "start"])


class ShortScene(MovingCameraScene):
    """Base class: set SHORT; build the video in construct() with self.at(time) / self.play_at(time, ...)."""

    SHORT: str = ""

    def setup(self):
        super().setup()
        if not self.SHORT:
            raise ValueError("set SHORT on the scene class")
        self.T = Timeline(self.SHORT)
        self.late: list[tuple[str, float]] = []
        if os.environ.get("SHORTS_AUDIO", "1") == "1":
            self.add_sound(str(self.T.audio))

    @property
    def now(self) -> float:
        return self.renderer.time

    def at(self, t: float, what: str = ""):
        """Wait until absolute time t (seconds on the narration). Records it when the scene is already past t."""
        dt = t - self.now
        if dt > 0.5 / config.frame_rate:
            self.wait(dt)
        elif dt < -0.12:
            self.late.append((what or f"{t:.2f}", -dt))

    def play_at(self, t: float, *anims, what: str = "", **kw):
        self.at(t, what)
        self.play(*anims, **kw)

    def run_beats(self, names: list[str]):
        """Call the scene's beat methods in order. SHORTS_FROM=<method> skips (builds without drawing) the ones
        before it, SHORTS_UNTIL=<method> stops after that one: for rendering a stretch of the video quickly."""
        frm, until = os.environ.get("SHORTS_FROM"), os.environ.get("SHORTS_UNTIL")
        for n in (frm, until):
            if n and n not in names:
                raise ValueError(f"{n!r} is not one of {names}")
        skipping = bool(frm)
        for name in names:
            if name == frm:
                skipping = False
            self.next_section(name, skip_animations=skipping)
            getattr(self, name)()
            if name == until:
                log.info("stopped after %s at %.2f s", name, self.now)
                return
        self.finish()

    def finish(self, extra_tail: float = 0.0):
        """Hold the last frame to the end of the timeline (Remotion plays the end card over it), report lateness."""
        self.at(self.T.total + extra_tail, "end")
        for what, by in self.late:
            log.warning("late by %.2f s: %s", by, what)
        log.info("scene time %.2f s, composition %.2f s, %d late cues", self.now, self.T.total, len(self.late))


def icon(path: Path, height_px: float, line_px: float = 4.5) -> VMobject:
    """An OpenMoji SVG icon: black outlines become the paper look's ink at a fixed line width."""
    from manim import SVGMobject
    m = SVGMobject(str(path), height=px(height_px))
    for sub in m.family_members_with_points():
        if sub.get_stroke_width() > 0 and sub.get_stroke_opacity() > 0:
            sub.set_stroke(INK, width=sw(line_px))
        if sub.get_fill_opacity() > 0 and str(sub.get_fill_color()).lower() in ("#000000", "#000"):
            sub.set_fill(INK)
    return m


class Clock(VGroup):
    """A clock face whose hands follow a ValueTracker of minutes (minute hand one turn per 60)."""

    def __init__(self, radius_px: float = 80, minutes: float = 0.0, ring: str = INK, face: str = PANEL):
        super().__init__()
        r = px(radius_px)
        self.minutes = ValueTracker(minutes)
        self.r = r
        self.face = Circle(radius=r, fill_color=face, fill_opacity=1, stroke_color=ring, stroke_width=SW)
        ticks = VGroup(*[Line(UP * r * 0.82, UP * r * (0.68 if k % 3 == 0 else 0.75), stroke_color=INK,
                              stroke_width=sw(5 if k % 3 == 0 else 3)).rotate(-k * TAU / 12, about_point=ORIGIN)
                         for k in range(12)])
        self.hub = Circle(radius=r * 0.07, fill_color=INK, fill_opacity=1, stroke_width=0)
        self.big = Line(ORIGIN, UP * r * 0.72, stroke_color=INK, stroke_width=sw(7))
        self.small = Line(ORIGIN, UP * r * 0.45, stroke_color=PINK, stroke_width=sw(8))
        self.ticks = ticks
        self.dial = VGroup(self.face, ticks)  # stretch or scale this; the hands follow the face's size
        self.add(self.face, ticks, self.big, self.small, self.hub)
        self.big.add_updater(lambda m: self._hand(m, 0.72, self.minutes.get_value() / 60))
        self.small.add_updater(lambda m: self._hand(m, 0.45, self.minutes.get_value() / 720))

    def _hand(self, m: Line, length: float, turns: float):
        c = self.face.get_center()
        # the face may be stretched (felt time): follow its current width and height
        w, h = self.face.width / 2, self.face.height / 2
        ang = PI / 2 - turns * TAU
        m.put_start_and_end_on(c, c + np.array([np.cos(ang) * w * length, np.sin(ang) * h * length, 0.0]))
