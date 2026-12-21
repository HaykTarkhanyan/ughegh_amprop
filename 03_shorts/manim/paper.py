"""Shared pieces for the Shorts' Manim pictures (DECISIONS #42): the paper look (#38), a portrait 1080x1920 frame laid
out in the same pixel coordinates as the Remotion compositions, the build timeline (beat and word times from
tools/build_timeline.py), and a scene base class that starts each animation on those times.

Manim draws the picture; Remotion lays the captions (CaptionsV2, y 1210-1394), the end card and the sounds over it, or,
in an all-Manim scene (ALL_MANIM, overlay.py, DECISIONS #64), overlay.py draws them in the same places. Either way
nothing here may sit in the caption band. Coordinates: P(x, y) takes Remotion pixels (x 0-1080 left to right,
y 0-1920 top to bottom) and returns Manim units (9 x 16 frame, 120 px per unit).

Environment variables read at import time:
  SHORTS_FINAL=1   full size 1080x1920 at 30 fps (default: a 540x960 preview at 30 fps)
  SHORTS_AUDIO=0   no narration track in the MP4 (default: the narration is muxed in, for checking the sync)
  SHORTS_FPS=15    a faster first look (default 30)
  SHORTS_BOIL=1    hand-drawn wobble: outlines re-jitter every 8 frames, like the Remotion paper look's Rough
                   filter (default off; overrides the scene class's BOIL)
  SHORTS_CUES_ONLY=1  draw nothing, only collect the sound cues and write <short>/build/manim_sfx.json (seconds)
  SHORTS_BG=paper  the paper under the drawings, one of backgrounds.PRESETS (default "flat": plain cream, as before)
  SHORTS_ALL_MANIM=1/0  captions, end card and the sound mix drawn here too (overlay.py, DECISIONS #64), or only the
                   picture for Remotion; overrides the scene class's ALL_MANIM (new scenes set it True)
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
from manim.utils.family import extract_mobject_family_members
from manim.utils.iterables import list_update
from manim import (DOWN, LEFT, ORIGIN, PI, RIGHT, TAU, UP, Circle, FadeIn, Line, LineJointType, Mobject, MovingCamera,
                   MovingCameraScene,
                   Polygon, Rectangle, RoundedRectangle, ValueTracker, VGroup, VMobject, config, rate_functions)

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

# The paper under the drawings (backgrounds.py, 2026-12-10): SHORTS_BG=<preset> picks one, or a scene file sets
# os.environ.setdefault("SHORTS_BG", "<preset>") above `from paper import *`. The default "flat" is the plain cream
# above, so a scene that says nothing renders exactly as before. A preset's base colour becomes BG (masks and colour
# mixes follow it) and may darken FAINT / DIM so they still read on it.
from backgrounds import preset as _bg_preset, render as _bg_render  # noqa: E402

BACKGROUND = os.environ.get("SHORTS_BG", "flat")
_BG_PRESET = _bg_preset(BACKGROUND)
# the paper look's own colours, kept whatever the preset changes (characters.py draws people in them on a dark board)
PAPER_PALETTE = dict(INK=INK, DIM=DIM, FAINT=FAINT, PANEL=PANEL, TEAL=TEAL, PINK=PINK, MINT=MINT, YELLOW=YELLOW,
                     HEAD=HEAD, SKIN=SKIN)
BG_DARK = sum(int(_BG_PRESET.base[i:i + 2], 16) for i in (1, 3, 5)) / 3 < 110  # a dark board such as chalk
BG_PICTURE = BACKGROUND != "flat"  # True: the camera draws the preset's picture behind everything
if BG_PICTURE:
    BG = _BG_PRESET.base
    _PALETTE = {"INK", "DIM", "FAINT", "PANEL", "TEAL", "PINK", "MINT", "YELLOW", "HEAD", "SKIN"}
    for _name, _colour in _BG_PRESET.palette.items():
        if _name not in _PALETTE:
            raise ValueError(f"background {BACKGROUND!r} changes {_name!r}, which is not a paper colour")
        globals()[_name] = _colour
    log.info("background %s (%s): BG %s, palette changes %s", BACKGROUND, _BG_PRESET.about, BG,
             _BG_PRESET.palette or "none")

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
            g = VMobjectFromSVGPath(se.Path(d), stroke_width=0, fill_opacity=1) if d else None
            if g is not None:
                g.no_boil = True
            self.cache[name] = g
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


# Sound effects (render/src/series/sfx.tsx plays them; files in render/public/sfx). Use them like the reference Short:
# few, on reveals only: whoosh on a change of scale or world, ding when one result lands, chime on the key reveal,
# pluck1..pluck4 for a rising escalation, thud for a stamp, swish for a quick swipe, pop rarely.
SFX_NAMES = {"pop", "pluck", "pluck1", "pluck2", "pluck3", "pluck4", "tick", "click", "ding", "chime", "swish", "thud",
             "whoosh", "moo"}  # moo: a cow, for bulls_cows' ending (Hayk, 2026-12-11)
WHOOSH_PEAK = 0.35  # the whoosh file swells to its peak 0.35 s in (sfx.tsx whooshAt)

# The hand-drawn wobble: a smooth displacement field (two octaves, ~29 and ~14 px wavelength, about +-1.5 px), one of
# four fields chosen every 8 frames, as kit.tsx's Rough does with feTurbulence baseFrequency 0.035 and seed frame/8 % 4.
_BOIL_RNG = np.random.default_rng(509)
_BOIL_FIELDS = [[(_BOIL_RNG.uniform(0, TAU, 2), lam, amp) for lam, amp in ((29.0, 1.0), (14.0, 0.5))] for _ in range(4)]
_BOIL_DIRS = [[_BOIL_RNG.uniform(0, TAU, 4) for _ in range(2)] for _ in range(4)]


def _boil_offsets(points: np.ndarray, seed: int) -> np.ndarray:
    x, y = points[:, 0] * PX, points[:, 1] * PX
    out = np.zeros_like(points)
    for axis in (0, 1):
        for (ph, lam, amp), ang in zip(_BOIL_FIELDS[seed], _BOIL_DIRS[seed][axis][:2]):
            k = TAU / lam
            out[:, axis] += amp * np.sin(k * (np.cos(ang) * x + np.sin(ang) * y) + ph[axis])
    return out / PX


class PaperSheet(Rectangle):
    """A rectangle that shows the paper itself: the camera fills its on-screen box with the background picture
    (screen-aligned, opacity = its fill opacity), so a sheet that covers drawings during a cut, or the caption-band
    guard, matches a dotted or textured background exactly. Make it with sheet(); keep it unrotated (the box is
    axis-aligned on screen)."""

    no_boil = True

    def __init__(self, **kw):
        kw.setdefault("stroke_width", 0)
        super().__init__(fill_color=BG, fill_opacity=kw.pop("fill_opacity", 1), **kw)


def sheet(width: float = 60, height: float = 60, opacity: float = 1.0, **kw) -> Rectangle:
    """A sheet of the paper (width, height in Manim units): on a background with a picture a PaperSheet, on "flat" a
    plain BG-coloured Rectangle, exactly what the scenes drew before backgrounds existed."""
    if BG_PICTURE:
        return PaperSheet(width=width, height=height, fill_opacity=opacity, **kw)
    return Rectangle(width=width, height=height, fill_color=BG, fill_opacity=opacity, stroke_width=0, **kw)


def sheet_box(x0: float, y0: float, x1: float, y1: float, opacity: float = 1.0) -> Rectangle:
    """sheet() over a box given in Remotion px (x0, y0 top-left; x1, y1 bottom-right)."""
    return sheet(px(x1 - x0), px(y1 - y0), opacity).move_to(P((x0 + x1) / 2, (y0 + y1) / 2))


class BoilCamera(MovingCamera):
    """Draws every VMobject with the wobble field of the current 8-frame bucket (None: no wobble). Mobjects are not
    changed; only what is drawn moves. Text glyphs carry no_boil and stay still.

    Also draws the background preset's picture (backgrounds.py) as the camera background, and PaperSheets."""

    boil_bucket: int | None = None
    _pictures: dict = {}  # (preset, width, height) -> RGBA array, drawn once per process

    def init_background(self) -> None:
        super().init_background()
        if BG_PICTURE:
            key = (BACKGROUND, self.pixel_width, self.pixel_height)
            if key not in BoilCamera._pictures:
                arr = _bg_render(BACKGROUND, self.pixel_width, self.pixel_height)
                arr.setflags(write=False)  # shared between resets: manim copies it into its pixel array
                BoilCamera._pictures[key] = arr
            self.background = BoilCamera._pictures[key]

    def type_or_raise(self, mobject):
        kind = super().type_or_raise(mobject)  # also (re)builds self.display_funcs
        if isinstance(mobject, PaperSheet):
            self.display_funcs[PaperSheet] = self.display_paper_sheets
            return PaperSheet
        return kind

    def display_paper_sheets(self, sheets, pixel_array) -> None:
        h, w = pixel_array.shape[:2]
        for m in sheets:
            a = float(m.get_fill_opacity())
            if a <= 0 or len(m.points) == 0:
                continue
            xy = self.points_to_subpixel_coords(m, m.points)
            x0, y0 = np.clip(np.floor(xy.min(axis=0)).astype(int), 0, [w, h])
            x1, y1 = np.clip(np.ceil(xy.max(axis=0)).astype(int), 0, [w, h])
            if x1 <= x0 or y1 <= y0:
                continue
            bg = self.background[y0:y1, x0:x1]
            if a >= 0.999:
                pixel_array[y0:y1, x0:x1] = bg
            else:
                region = pixel_array[y0:y1, x0:x1].astype(np.float32)
                pixel_array[y0:y1, x0:x1] = np.round(region + (bg - region) * a).astype(np.uint8)

    def transform_points_pre_display(self, mobject, points):
        points = super().transform_points_pre_display(mobject, points)
        if self.boil_bucket is None or len(points) == 0 or getattr(mobject, "no_boil", False):
            return points
        return points + _boil_offsets(points, self.boil_bucket % 4)


class ShortScene(MovingCameraScene):
    """Base class: set SHORT; build the video in construct() with self.at(time) / self.play_at(time, ...).

    Sound: self.sfx("ding") at the current time, or play_at(t, ..., sfx="chime", sfx_when="end"); a full run writes the
    cues to <short>/build/manim_sfx.json, and manim/publish.py hands them to Remotion.

    ALL_MANIM (DECISIONS #64): the render is the whole Short. overlay.py draws the captions and the subscribe end card
    over the picture, and the narration and every cue (the end card's too) are mixed into the render's sound track, so
    no Remotion step follows; a final is encoded as Remotion's finals were (crf 16, x264 slow). SHORTS_ALL_MANIM=0
    renders the same scene as a picture for Remotion, as before."""

    SHORT: str = ""
    BOIL: bool = False  # the hand-drawn wobble; SHORTS_BOIL=0/1 overrides
    ALL_MANIM: bool = False  # captions, end card and sound in this render (overlay.py); SHORTS_ALL_MANIM=0/1 overrides
    HOUSE_LAYOUT: bool = False  # the shared layout of new Shorts (layout.py, DECISIONS #73); older scenes keep theirs

    def __init__(self, **kwargs):
        env = os.environ.get("SHORTS_ALL_MANIM")
        self.all_manim = (env == "1") if env in ("0", "1") else self.ALL_MANIM
        if self.all_manim and FINAL:
            config.video_encoder_options = {"crf": "16", "preset": "slow"}  # Remotion's finals (DECISIONS #30)
        super().__init__(camera_class=BoilCamera, **kwargs)
        env = os.environ.get("SHORTS_BOIL")
        self.boil = (env == "1") if env in ("0", "1") else self.BOIL

    def setup(self):
        super().setup()
        if not self.SHORT:
            raise ValueError("set SHORT on the scene class")
        self.T = Timeline(self.SHORT)
        self.late: list[tuple[str, float]] = []
        self.cues: list[dict] = []
        self.cues_only = os.environ.get("SHORTS_CUES_ONLY") == "1"
        audio = os.environ.get("SHORTS_AUDIO", "1") == "1" and not self.cues_only
        self.video_t0 = 0.0  # scene time of the video's first frame (a SHORTS_FROM stretch starts later)
        self.mix_audio = self.all_manim and audio  # all-Manim: the whole mix is laid at the end (overlay.mix_sound)
        import overlay
        if self.HOUSE_LAYOUT:
            import layout
            overlay.CAP_TOP = layout.CAP_TOP
        self.cap_top = overlay.CAP_TOP
        if self.all_manim and not self.cues_only:
            from overlay import Overlay
            self.overlay = Overlay(self, _BG_PRESET.look)
        if audio and not self.all_manim:
            self.add_sound(str(self.T.audio))

    # ---- the hand-drawn wobble: redraw everything every frame, with the field of the current 8-frame bucket
    def update_to_time(self, t: float) -> None:
        super().update_to_time(t)
        if self.boil:
            self.renderer.camera.boil_bucket = int(round(self.renderer.time * config.frame_rate)) // 8

    def get_moving_and_static_mobjects(self, animations):
        if not self.boil:
            return super().get_moving_and_static_mobjects(animations)
        everything = extract_mobject_family_members(list_update(self.mobjects, self.foreground_mobjects),
                                                    use_z_index=self.renderer.camera.use_z_index,
                                                    only_those_with_points=True)
        return everything, []

    def wait(self, duration: float = 1.0, stop_condition=None, frozen_frame: bool | None = None):
        if self.boil and frozen_frame is None:
            frozen_frame = False  # a frozen frame would stop the wobble
        super().wait(duration, stop_condition=stop_condition, frozen_frame=frozen_frame)

    # ---- companions: mobjects that live beside another one and come and go with it (a Person's shirt logo, an image that
    # cannot sit inside its VGroup; DECISIONS #63). Added 2026-12-11; scenes without companions are unchanged.
    @staticmethod
    def _companions(mobs) -> list:
        out = []
        for mob in mobs:
            if isinstance(mob, Mobject):
                for m in mob.get_family():
                    out += getattr(m, "companions", [])
        return out

    def add(self, *mobs):
        super().add(*mobs)
        extra = [c for c in self._companions(mobs) if c not in self.mobjects]
        if extra:
            super().add(*extra)
        return self

    def remove(self, *mobs):
        super().remove(*mobs, *self._companions(mobs))
        return self

    # ---- sound cues
    def sfx(self, name: str, at: float | None = None, gain: float | None = None):
        """A sound effect at time `at` (default: now). A whoosh is shifted so its swell peaks at that time."""
        if name not in SFX_NAMES:
            raise ValueError(f"unknown sound {name!r}; one of {sorted(SFX_NAMES)}")
        t = self.now if at is None else at
        if name == "whoosh":
            t -= WHOOSH_PEAK
        cue = {"t": round(max(0.0, t), 3), "name": name}
        if gain is not None:
            cue["gain"] = gain
        self.cues.append(cue)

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

    def play_at(self, t: float, *anims, what: str = "", sfx: str | None = None, sfx_when: str = "start",
                sfx_gain: float | None = None, **kw):
        """Start the animations at time t. sfx: a sound at the animation's start, middle (a whoosh on a camera move)
        or end (a ding when a number lands)."""
        self.at(t, what)
        start = self.now
        self.play(*anims, **kw)
        if sfx:
            when = {"start": start, "mid": (start + self.now) / 2, "end": self.now}[sfx_when]
            self.sfx(sfx, at=when, gain=sfx_gain)

    def run_beats(self, names: list[str]):
        """Call the scene's beat methods in order. SHORTS_FROM=<method> skips (builds without drawing) the ones
        before it, SHORTS_UNTIL=<method> stops after that one: for rendering a stretch of the video quickly."""
        frm, until = os.environ.get("SHORTS_FROM"), os.environ.get("SHORTS_UNTIL")
        for n in (frm, until):
            if n and n not in names:
                raise ValueError(f"{n!r} is not one of {names}")
        self.partial = bool(frm or until)
        skipping = bool(frm) or self.cues_only
        for name in names:
            if name == frm and not self.cues_only:
                skipping = False
                self.video_t0 = self.now
            self.next_section(name, skip_animations=skipping)
            # a beat key that is a Python keyword ("try") has its method under name + "_" (new_scene.py writes it so)
            (getattr(self, name, None) or getattr(self, name + "_"))()
            if name == until:
                log.info("stopped after %s at %.2f s", name, self.now)
                self._mix()
                return
        self.finish()
        self._mix()

    def _mix(self):
        """All-Manim: the narration and the cues (the end card's when the render reaches it) on the sound track."""
        if not self.mix_audio:
            return
        from overlay import end_card_cues, mix_sound
        cues = self.cues + (end_card_cues(self.T.end_card) if self.now >= self.T.end_card else [])
        r = mix_sound(self, cues, self.T.audio, self.video_t0, self.now)
        log.info("sound: narration + %d cues, %.3f s, sample peak %.2f dBFS", r["cues"], r["seconds"], r["peak_dbfs"])
        if r["peak_dbfs"] > -0.1:
            log.error("the mix reaches full scale (%.2f dBFS): lower the cue that lands on a loud word", r["peak_dbfs"])

    def finish(self, extra_tail: float = 0.0):
        """Hold the last frame to the end of the timeline (Remotion plays the end card over it), report lateness."""
        self.at(self.T.total + extra_tail, "end")
        for what, by in self.late:
            log.warning("late by %.2f s: %s", by, what)
        log.info("scene time %.2f s, composition %.2f s, %d late cues", self.now, self.T.total, len(self.late))
        if not getattr(self, "partial", False):
            out = SHORTS / self.SHORT / "build" / "manim_sfx.json"
            out.write_text(json.dumps({"short": self.SHORT, "total": round(self.T.total, 3),
                                       "background": BACKGROUND, "look": _BG_PRESET.look,  # publish.py: the caption look
                                       "all_manim": self.all_manim,  # publish.py: a whole Short, not a picture
                                       "cap_top": self.cap_top,  # beat_sheet.py, house_check.py: the caption band
                                       "late": [[what, round(by, 2)] for what, by in self.late],  # house_check.py
                                       "cues": sorted(self.cues, key=lambda c: c["t"])}, indent=1), encoding="utf-8")
            log.info("%d sound cues -> %s", len(self.cues), out)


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
