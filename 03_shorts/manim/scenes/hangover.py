"""Hangover Short (03_shorts/hangover): do hangover cures work? Frame 0: a person with a splitting head behind the New Year
table, on which three contestants stand: water, a beer, khash. No remedy is proven, so each gets its test, khash (under a
cloche) last. A hangover peaks when the alcohol is almost gone (two curves) and the brain mascot sweeps up after the
party; a Japanese trial with and without a litre of water (two equal bars); the morning beer that dents the curve and
then stretches it; 21 trials on 21 cards and a quality gauge that falls to the bottom; khash, never tested, and the trial
we imagine for it; time, the order of drinks, the amount; one glass less the evening before.
Timed from hangover/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: hangover/FACTS.md, PLAN.md.

Colours (one meaning each): yellow = alcohol (beer, the alcohol curve; also the title's highlighter), pink = the hangover
(pain, its curve and bars), teal = water and "yes", mint = title brushes. The curves and bars are schematic (tag «սխեմա»).

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py hangover-try -- uv run manim --disable_caching -o hangover_try scenes/hangover.py Hangover
  python lock.py hangover-preview -- uv run manim --disable_caching -o hangover_preview scenes/hangover.py Hangover
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py hangover --preview
"""
import math
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402
from layout import CX, SOURCE_Y  # noqa: E402  (picture inside x 140-940, centred on CX)
from props import crowd, magnifier  # noqa: E402

# ---------------------------------------------------------------- words on screen (from the beats; all linted)
W_T1, W_T2 = "Խումհար.", "ի՞նչն է օգնում"
SRC_NIAAA = "NIAAA (ԱՄՆ)"
SRC_WATER = "Imai et al., 2026"
SRC_WATER2 = "Mackus et al., 2024"
SRC_PILLS = "Roberts et al., Addiction, 2022"
SRC_ORDER = "Köchling et al., 2019"
W_ALC, W_HANG = "ալկոհոլ", "խումհար"
W_EVE, W_MORN = "երեկո", "առավոտ"
W_BAGS = ("բորբոքում", "կիսատ քուն", "գրգռված ստամոքս")
W_WATER, W_BEER, W_KHASH = "ջուր", "գարեջուր", "խաշ"
W_NOWATER, W_WITHWATER = "առանց ջրի", "1 լիտր ջրի հետ"
W_HEADACHE = "գլխացավ"
W_THIRST, W_HANG_NO = "ծարավը՝ այո", "խումհարը՝ ոչ"
W_STRETCH = "ձգում է"
W_21, W_386 = "21 փորձ", "386 մասնակից"
W_QUALITY, W_VLOW = "ապացույցների որակը", "շատ ցածր"
W_PARA = "պարացետամոլ + ալկոհոլ"
W_LIVER = "լյարդ"
W_ZERO = "0 փորձ"
W_HELPS, W_HELPS_NOT = "օգնում է", "չի օգնում"
W_FAKE = "կեղծ խաշ"
W_WHO = "Կամավորներ կա՞ն"
W_TIME = "ժամանակը"
W_90 = "90 մասնակից"
W_SAME = "տարբերություն չկա"
W_AMOUNT = "կարևորը քանակն է"
W_C1, W_C2 = "Միակ հուսալի դեղը՝", "մի բաժակ պակաս"
W_SCHEME = "սխեմա"

CLAY = "#B9754A"    # the khash bowl, an object colour
BROTH = "#F3DDB0"   # the broth
WOOD = "#D9B48A"    # the table
LIVER = "#B4574E"
WINE = "#8E3B57"
WATER = mix(TEAL, PANEL, 0.45)
SOFTP = mix(PINK, PANEL, 0.45)
BACK = rate_functions.ease_out_back
IO = rate_functions.ease_in_out_sine
HEADACHE = dict(la=2.10, le=2.06, ra=2.10, re=2.06, tilt=0.06)  # both hands on the temples


def O(pts: list) -> list:
    """Points around ORIGIN (px, y down) for brain_kit's poly / curve."""
    return [(540 + x, 960 + y) for x, y in pts]


def box(x0, y0, x1, y1, fill, line=INK, w=5.0, r=12.0) -> RoundedRectangle:
    return rrect(540 + x0, 960 + y0, 540 + x1, 960 + y1, fill, line, w, r)


# ---------------------------------------------------------------- drawings (h = height in px, centred on ORIGIN)
def glass(h: float = 190, level: float = 0.72, fill=WATER) -> VGroup:
    """A tumbler filled to `level` (0-1)."""
    a, b = 0.32 * h, 0.23 * h
    y = 0.5 * h - level * h
    xa = b + (a - b) * level
    liquid = poly(O([(-xa, y), (xa, y), (b, 0.5 * h), (-b, 0.5 * h)]), fill, None, 0)
    body = poly(O([(-a, -0.5 * h), (a, -0.5 * h), (b, 0.5 * h), (-b, 0.5 * h)]), PANEL, INK, 5)
    rim = poly(O([(-a, -0.5 * h), (a, -0.5 * h), (b, 0.5 * h), (-b, 0.5 * h)]), None, INK, 5)
    shine = curve(O([(-a * 0.62, -0.3 * h), (-b * 0.7, 0.28 * h)]), PANEL, 5, smooth=False)
    g = VGroup(body, liquid, shine, rim)
    g.liquid = liquid
    return g


def mug(h: float = 190) -> VGroup:
    """A beer mug with foam."""
    ear = Arc(radius=px(0.2 * h), start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(9)).move_to(
        P(540 + 0.38 * h, 960 + 0.1 * h))
    body = box(-0.3 * h, -0.34 * h, 0.3 * h, 0.5 * h, YELLOW, INK, 5, 14)
    ribs = VGroup(*[curve(O([(x * h, -0.12 * h), (x * h, 0.36 * h)]), mix(YELLOW, INK, 0.35), 4, smooth=False)
                    for x in (-0.14, 0.02, 0.17)])
    foam = VGroup(*[Circle(radius=px(r * h), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(
        P(540 + x * h, 960 + y * h)) for x, y, r in ((-0.23, -0.36, 0.11), (0.0, -0.4, 0.13), (0.22, -0.36, 0.11))])
    cover = box(-0.27 * h, -0.36 * h, 0.27 * h, -0.24 * h, PANEL, None, 0, 6)
    return VGroup(ear, body, ribs, foam, cover)


def khash(h: float = 190, ghost: bool = False) -> VGroup:
    """A bowl of khash: clay bowl, broth, a bone and two cloves of garlic; .steam. ghost: the placebo, dashed."""
    w = 0.62 * h
    pts = [(-w, -0.04 * h)] + [(-w * math.cos(t), -0.04 * h + 0.5 * h * math.sin(t)) for t in np.linspace(0.15, PI - 0.15, 14)] \
        + [(w, -0.04 * h)]
    bowl = VMobject(fill_color=PANEL if ghost else CLAY, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    bowl.set_points_smoothly([P(*q) for q in O(pts)])
    bowl.add_line_to(P(*O([(-w, -0.04 * h)])[0]))
    rim = Ellipse(width=px(2 * w), height=px(0.3 * h), fill_color=PANEL if ghost else BROTH, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(5)).move_to(P(540, 960 - 0.04 * h))
    foot = box(-0.24 * h, 0.42 * h, 0.24 * h, 0.5 * h, PANEL if ghost else CLAY, INK, 5, 6)
    inside = VGroup()
    if ghost:
        parts = VGroup(foot, bowl, rim)
        for m in parts:
            m.set_stroke(DIM)
        inside.add(lab("?", 0.42 * h, DIM, 900, z=0).move_to(P(540, 960 + 0.2 * h)))
    else:
        bone = VGroup(curve(O([(-0.26 * h, -0.03 * h), (0.05 * h, -0.08 * h)]), INK, 0.085 * h + 6),
                      curve(O([(-0.26 * h, -0.03 * h), (0.05 * h, -0.08 * h)]), PANEL, 0.085 * h))
        cloves = VGroup(*[Ellipse(width=px(0.12 * h), height=px(0.08 * h), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                  stroke_width=sw(3)).rotate(a).move_to(P(540 + x * h, 960 + y * h))
                          for x, y, a in ((0.24, -0.05, 0.4), (0.36, -0.01, -0.3))])
        inside.add(bone, cloves)
    steam = VGroup()
    if not ghost:
        for i in (-1, 0, 1):
            steam.add(curve(O([(i * 0.26 * h + 0.05 * h * math.sin(k * 1.6), -0.26 * h - k * 0.075 * h) for k in range(5)]), DIM, 5))
    g = VGroup(foot, bowl, rim, inside, steam)
    g.steam = steam
    return g


def cloche(h: float = 190) -> VGroup:
    """A serving dome that hides the dish."""
    r = 0.68 * h
    dome = VMobject(fill_color=mix(DIM, PANEL, 0.6), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    dome.set_points_smoothly([P(*q) for q in O([(-r * math.cos(t), 0.36 * h - 0.92 * h * math.sin(t)) for t in np.linspace(0, PI, 15)])])
    dome.add_line_to(P(*O([(-r, 0.36 * h)])[0]))
    shine = curve(O([(-0.44 * h, 0.1 * h), (-0.36 * h, -0.18 * h), (-0.2 * h, -0.38 * h)]), PANEL, 9)
    plate = box(-0.78 * h, 0.36 * h, 0.78 * h, 0.5 * h, mix(DIM, PANEL, 0.35), INK, 5, 10)
    knob = dot(0.08 * h, mix(DIM, PANEL, 0.35), INK, 5).move_to(P(540, 960 - 0.63 * h))
    return VGroup(knob, dome, shine, plate)


def sake(h: float = 200) -> VGroup:
    """A sake flask and a cup (the same amount on both evenings)."""
    body = poly(O([(-0.2 * h, 0.5 * h), (-0.2 * h, 0.0), (-0.07 * h, -0.24 * h), (-0.12 * h, -0.5 * h), (0.12 * h, -0.5 * h),
                   (0.07 * h, -0.24 * h), (0.2 * h, 0.0), (0.2 * h, 0.5 * h)]), PANEL, INK, 5, 6)
    band = box(-0.2 * h, 0.12 * h, 0.2 * h, 0.3 * h, YELLOW, INK, 4, 2)
    cup_ = poly(O([(0.32 * h, 0.22 * h), (0.62 * h, 0.22 * h), (0.56 * h, 0.5 * h), (0.38 * h, 0.5 * h)]), YELLOW, INK, 5, 4)
    return VGroup(body, band, cup_).move_to(ORIGIN)


def jug(h: float = 200) -> VGroup:
    """A one-litre jug of water."""
    ear = Arc(radius=px(0.2 * h), start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(8)).move_to(P(540 + 0.38 * h, 960 + 0.06 * h))
    body = poly(O([(-0.34 * h, -0.5 * h), (0.24 * h, -0.5 * h), (0.3 * h, 0.5 * h), (-0.3 * h, 0.5 * h)]), PANEL, INK, 5, 8)
    fill = poly(O([(-0.285 * h, -0.28 * h), (0.225 * h, -0.28 * h), (0.27 * h, 0.47 * h), (-0.27 * h, 0.47 * h)]), WATER, None, 0)
    return VGroup(ear, body, fill, lab("1 լ", 0.24 * h, INK, 900, z=0).move_to(P(540 - 0.01 * h, 960 + 0.12 * h)))


def pill(w: float = 60, c1=PINK, c2=PANEL) -> VGroup:
    h = w * 0.42
    a = box(-w / 2, -h / 2, w / 2, h / 2, c2, INK, 4, h / 2)
    b = box(-w / 2, -h / 2, 2, h / 2, c1, INK, 4, h / 2)
    return VGroup(a, b).rotate(0.6)


def leaf(h: float = 56, fill=mix(TEAL, PANEL, 0.35)) -> VGroup:
    m = VMobject(fill_color=fill, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    m.set_points_smoothly([P(*q) for q in O([(0, h / 2), (-h * 0.36, 0), (0, -h / 2), (h * 0.36, 0), (0, h / 2)])])
    return VGroup(m, curve(O([(0, h / 2), (0, -h * 0.25)]), INK, 3)).rotate(-0.5)


def powder(h: float = 56, fill=YELLOW) -> VGroup:
    return VGroup(poly(O([(-h * 0.34, -h / 2), (h * 0.34, -h / 2), (h * 0.34, h / 2), (-h * 0.34, h / 2)]), fill, INK, 4, 4),
                  curve(O([(-h * 0.34, -h * 0.26), (h * 0.34, -h * 0.26)]), INK, 3, smooth=False))


def liver(h: float = 190) -> VGroup:
    m = VMobject(fill_color=LIVER, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
    p = [(-0.85, 0.1), (-0.72, -0.36), (-0.2, -0.5), (0.4, -0.42), (0.88, -0.18), (0.62, 0.08), (0.16, 0.2), (-0.2, 0.46), (-0.62, 0.48), (-0.85, 0.1)]
    m.set_points_smoothly([P(*q) for q in O([(x * h, y * h) for x, y in p])])
    return VGroup(m, curve(O([(0.1 * h, -0.42 * h), (0.02 * h, -0.05 * h), (0.1 * h, 0.16 * h)]), mix(LIVER, INK, 0.5), 5))


def warn(h: float = 120) -> VGroup:
    t = poly(O([(0, -h / 2), (h * 0.58, h / 2), (-h * 0.58, h / 2)]), YELLOW, INK, 7, 12)
    return VGroup(t, lab("!", h * 0.62, INK, 900, z=0).move_to(P(540, 960 + h * 0.14)))


def medal(r: float = 62, empty: bool = False) -> VGroup:
    if empty:
        return VGroup(DashedVMobject(Circle(radius=px(r), stroke_color=DIM, stroke_width=sw(6)), num_dashes=22), lab("?", r * 1.1, DIM, 900, z=0))
    rib = VGroup(poly(O([(-r * 0.7, r * 0.4), (-r * 0.1, r * 0.6), (-r * 0.35, r * 1.75), (-r * 0.6, r * 1.4), (-r * 0.95, r * 1.6)]), TEAL, INK, 5),
                 poly(O([(r * 0.7, r * 0.4), (r * 0.1, r * 0.6), (r * 0.35, r * 1.75), (r * 0.6, r * 1.4), (r * 0.95, r * 1.6)]), TEAL, INK, 5))
    return VGroup(rib, dot(r, PANEL, INK, 6), check_mark(r * 1.05, TEAL, r * 0.24))


def confetti(n: int, x0: float, y0: float, x1: float, y1: float, seed: int = 509) -> VGroup:
    rng = np.random.default_rng(seed)
    cols = [PINK, TEAL, YELLOW, MINT]
    return VGroup(*[Rectangle(width=px(18), height=px(9), fill_color=cols[i % 4], fill_opacity=1, stroke_width=0).rotate(rng.uniform(0, PI)).move_to(
        P(rng.uniform(x0, x1), rng.uniform(y0, y1))) for i in range(n)])


def party_hat(p: Person, _j) -> VGroup:
    a, b, c = p.head_point(-30, 30), p.head_point(26, 36), p.head_point(-12, 104)
    cone = Polygon(a, b, c, fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    return VGroup(cone, Circle(radius=px(11), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(c))


def throbs(p: Person) -> VGroup:
    """Three jolts of pain around the head."""
    c = p.head_point(0, 0)
    cx, cy = 540 + c[0] * PX, 960 - c[1] * PX
    r0, r1 = 40 * p.k + 58, 40 * p.k + 118
    out = VGroup()
    for a in (-0.25, 0.32, PI - 0.32, PI + 0.25):
        out.add(zigzag((cx + r0 * math.cos(a), cy - r0 * math.sin(a)), (cx + r1 * math.cos(a), cy - r1 * math.sin(a)), n=4, amp=11, color=PINK, width_px=9))
    return out.set_z_index(3)


# ---------------------------------------------------------------- the two curves (schematic): x 170-910, baseline y 900
BASE = 900


def alcohol_y(x: float) -> float:
    if x < 330:
        return BASE - 400 * math.sin((x - 170) / 160 * PI / 2) ** 1.4
    return BASE - 400 * max(0.0, (690 - x) / 360) if x < 690 else BASE


def hang_y(x: float, tail: float = 1.0) -> float:
    if x < 500:
        return BASE
    if x < 690:
        return BASE - 380 * math.sin((x - 500) / 190 * PI / 2) ** 2
    return BASE - 380 * math.exp(-(((x - 690) / (150 * tail)) ** 2))


def graph(fn, color, x0=170, x1=910, step=10, w=13) -> VMobject:
    return curve([(x, fn(x)) for x in np.arange(x0, x1 + 1, step)], color, w)


def axis() -> VGroup:
    line = curve([(150, BASE + 6), (930, BASE + 6)], INK, 6, smooth=False)
    moon = VGroup(dot(30, YELLOW, INK, 5), dot(26, BG).shift(RIGHT * px(14) + UP * px(8))).move_to(P(230, BASE + 62))
    sun_ = VGroup(*[Line(ORIGIN, RIGHT * px(42), stroke_color=INK, stroke_width=sw(5)).rotate(k * TAU / 8, about_point=ORIGIN) for k in range(8)],
                  dot(25, YELLOW, INK, 5)).move_to(P(690, BASE + 62))
    return VGroup(line, moon, sun_, lab(W_EVE, 38, DIM, 750).move_to(P(340, BASE + 62)), lab(W_MORN, 38, DIM, 750).move_to(P(838, BASE + 62)))


class Hangover(KitScene):
    SHORT = "hangover"
    ALL_MANIM = True
    HOUSE_LAYOUT = True
    BEATS = ["hook", "zero", "water", "beer", "pills", "khash", "time", "closing"]

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    # ---- shared bits
    def cite(self, text: str | None) -> list:
        """Animations that swap the source card under the picture."""
        out = [FadeOut(self.src)] if self.src is not None else []
        self.src = src_pill(text, y=SOURCE_Y) if text else None
        return out + ([FadeIn(self.src)] if self.src is not None else [])

    def table(self) -> dict:
        """The opening picture: the person, the table, the three contestants, the title."""
        s = {}
        s["title"] = two_lines(W_T1, W_T2, 84, 84, 212, 312, fit=780)
        s["person"] = Person(height_px=640, pose=HEADACHE, face="sick", torso=mix(TEAL, INK, 0.25), legs=False, logo=False).place(P(CX, 1090))
        s["person"].over.append(party_hat)
        s["person"].refresh()
        s["throb"] = throbs(s["person"])
        s["top"] = VGroup(rrect(140, 866, 940, 1090, WOOD, INK, 6, 18), rrect(140, 866, 940, 906, mix(WOOD, INK, 0.12), INK, 6, 14)).set_z_index(4)
        s["conf"] = confetti(26, 150, 930, 930, 1076).set_z_index(5)
        s["items"] = VGroup(glass(200).move_to(P(255, 786)), mug(200).move_to(P(CX - 8, 786)), khash(192).move_to(P(800, 790))).set_z_index(6)
        s["nums"] = VGroup(*[chip(str(i + 1), PANEL, INK, 40, 900, pad=(18, 8)).move_to(P(x, 985)) for i, x in enumerate((255, CX, 800))]).set_z_index(7)
        return s

    def table_parts(self, s: dict) -> list:
        return [s["person"], s["throb"], s["top"], s["conf"], s["items"], s["nums"]]

    # ---------------------------------------------------------------- hook
    def hook(self):
        T, k = self.T, "hook"
        s = self.table()
        self.add(s["title"], *self.table_parts(s))
        self.wait(1 / config.frame_rate)
        s["person"].idle(amp=1.6)
        self.play(pop(s["throb"], 1.16), run_time=0.5)
        self.play_at(T.word(k, "գլուխդ"), pop(s["throb"], 1.25), s["person"].face_to("ouch", run_time=0.4), run_time=0.45)
        for i, w in enumerate(("Ջո՞ւր", "գարեջո՞ւր", "խաշ")):
            m = s["items"][i]
            self.play_at(T.word(k, w), m.animate(rate_func=there_and_back).shift(UP * px(46)).scale(1.08), pop(s["nums"][i], 1.2), run_time=0.45,
                         sfx=f"pluck{i + 1}")
        slot = medal(60, empty=True).move_to(P(800, 560)).set_z_index(6)
        self.play_at(T.word(k, "ոչ"), FadeIn(slot, scale=0.5), s["person"].face_to("sick", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "ապացուցել"), *self.cite(SRC_NIAAA), pop(slot, 1.25), run_time=0.5)
        self.play_at(T.word(k, "երեքն"), LaggedStart(*[pop(n, 1.25) for n in s["nums"]], lag_ratio=0.25), run_time=0.7)
        lid = cloche(178).move_to(P(800, 790)).set_z_index(8)
        lid.shift(UP * px(330))
        self.play_at(T.word(k, "խաշը") - 0.05, FadeOut(slot), lid.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(330)), run_time=0.4, sfx="thud",
                     sfx_when="end")
        self.s, self.lid = s, lid

    # ---------------------------------------------------------------- zero: worst when the alcohol is gone
    def zero(self):
        T, k = self.T, "zero"
        s = self.s
        ax = axis()
        tg = tag(W_SCHEME).move_to(P(875, 210))
        self.cut(T.start(k) - 0.1, lambda: (self.drop(s["title"], *self.table_parts(s), self.lid), self.add(ax, tg)), focus=P(CX, 520), zoom=1.8)
        a, h = graph(alcohol_y, YELLOW), graph(hang_y, PINK)
        a_ink = graph(alcohol_y, INK, w=20)
        la = chip(W_ALC, YELLOW, INK, 42, 900).move_to(P(330, 440))
        lh = chip(W_HANG, PINK, PANEL, 42, 900).move_to(P(690, 440))
        self.play_at(T.word(k, "տարօրինակից") + 0.05, FadeIn(la, scale=0.6), run_time=0.3)
        t0 = self.now
        t1 = T.word(k, "մնացել") + 0.35
        stops = [(0.0, 0.0), ((T.word(k, "հարբած") - t0) / (t1 - t0), 0.216), ((t1 - 0.3 - t0) / (t1 - t0), 0.703), (1.0, 1.0)]
        pace = lambda u: float(np.interp(u, [q[0] for q in stops], [q[1] for q in stops]))  # noqa: E731
        self.play(Create(a_ink), Create(a), Create(h), run_time=t1 - t0, rate_func=pace)
        zero_ = VGroup(Circle(radius=px(26), stroke_color=INK, stroke_width=sw(7)).move_to(P(690, BASE)),
                       DashedLine(P(690, BASE - 30), P(690, 540), stroke_color=INK, stroke_width=sw(5), dash_length=px(16)))
        self.play(FadeIn(lh, scale=0.6), Create(zero_), run_time=0.35)
        self.sfx("ding")
        # the clean-up after the party
        b = Brain(width_px=330, pose="hold_r", face="worried").place(P(400, 1040))
        floor = curve([(150, 1046), (930, 1046)], INK, 6, smooth=False)
        broom = VGroup(curve([(520, 700), (640, 960)], CLAY, 14, smooth=False), poly([(606, 950), (676, 922), (738, 1030), (640, 1040)], YELLOW, INK, 5, 6)).set_z_index(3)
        b.hold["r"] = lambda: broom[0].point_from_proportion(0.42)
        b.refresh()
        mess = confetti(30, 700, 985, 900, 1034)
        party = lab("Խնջույքն ավարտվել է", 62, INK, 900).move_to(P(CX, 236))
        self.soft_cut(T.word(k, "Խնջույքն") - 0.2, lambda: (self.drop(ax, tg, a, a_ink, h, la, lh, zero_), self.add(floor, b, broom, mess, party)), y0=150, y1=1118)
        b.idle()
        chips = [chip(w, PANEL, INK, 44, 850).move_to(P(x, y)) for w, x, y in zip(W_BAGS, (330, 720, CX), (380, 480, 580))]
        sweep = lambda sgn: broom.animate(rate_func=IO).rotate(sgn * 0.22, about_point=P(520, 700))  # noqa: E731
        t = T.word(k, "մաքրում") - 0.5
        self.play_at(t, sweep(1), run_time=0.4)
        self.play(sweep(-1), mess.animate.shift(RIGHT * px(14)), run_time=0.35)
        for w, c in zip(("բորբոքում", "կիսատ", "գրգռված"), chips):
            self.play_at(T.word(k, w), FadeIn(c, scale=0.5), sweep(1), run_time=0.35)
            self.play(sweep(-1), run_time=0.3)
        self.old = [floor, b, broom, mess, party, *chips]

    # ---------------------------------------------------------------- water: a trial with and without a litre of it
    def header(self, num: str, word: str, art: Mobject) -> VGroup:
        t = VGroup(chip(num, INK, PANEL, 50, 900, pad=(22, 10)), lab(word, 84, INK, 900)).arrange(RIGHT, buff=px(24))
        art.set(height=px(118))
        return VGroup(t, art).arrange(RIGHT, buff=px(34)).move_to(P(CX, 250)).set_z_index(Z_TEXT)

    def water(self):
        T, k = self.T, "water"
        hd = self.header("1", W_WATER, glass(118))
        hurt = Head(230, face="sick").move_to(P(350, 690))
        dry = glass(330, 0.78).move_to(P(730, 690))
        low = glass(330, 0.12).move_to(P(730, 690))
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old, *([self.src] if self.src else [])), setattr(self, "src", None), self.add(hd)), y0=150, y1=1190)
        self.play_at(T.word(k, "գլուխդ") - 0.1, FadeIn(hurt, scale=0.7), FadeIn(dry, scale=0.7), run_time=0.4)
        jolts = VGroup(zigzag((178, 640), (118 + 30, 600), 4, 11, PINK, 9), zigzag((520, 640), (566, 600), 4, 11, PINK, 9))
        self.play(FadeIn(jolts), run_time=0.25)
        self.play_at(T.word(k, "ջրազրկվել") - 0.1, Transform(dry.liquid, low.liquid), run_time=0.8, rate_func=IO)
        # two evenings, the same 13 men, the same sake
        left, right = rrect(140, 360, 530, 1090, PANEL, FAINT, 5, 30).set_z_index(-2), rrect(550, 360, 940, 1090, PANEL, FAINT, 5, 30).set_z_index(-2)
        n1 = chip(W_NOWATER, PANEL, INK, 38, 850).move_to(P(335, 420))
        n2 = chip(W_WITHWATER, WATER, INK, 38, 850).move_to(P(745, 420))
        s1, s2, j = sake(200).move_to(P(335, 580)), sake(200).move_to(P(665, 580)), jug(200).move_to(P(850, 580))
        men = crowd(13, 5, 84, INK).move_to(P(335, 880))
        jp = VGroup(rrect(CX - 105, 805, CX + 105, 945, PANEL, INK, 6, 10), dot(42, "#C8324B").move_to(P(CX, 875))).set_z_index(3)
        self.soft_cut(T.word(k, "Ճապոնիայում") - 0.1, lambda: (self.drop(hurt, dry, jolts), self.add(left, right, s1, s2, jp)), y0=340, y1=1118)
        self.play(*self.cite(SRC_WATER), run_time=0.3)
        self.play_at(T.word(k, "13") - 0.1, FadeOut(jp, scale=0.6), LaggedStart(*[FadeIn(m, scale=0.5) for m in men], lag_ratio=0.06), run_time=0.7)
        self.play_at(T.word(k, "սակե") - 0.1, pop(s1, 1.12), pop(s2, 1.12), run_time=0.5)
        self.play_at(T.word(k, "առանց"), FadeIn(n1, scale=0.6), run_time=0.35)
        self.play_at(T.word(k, "մյուսը"), men.animate(rate_func=IO).move_to(P(745, 880)), FadeIn(n2, scale=0.6), run_time=0.8)
        self.play_at(T.word(k, "լիտր") - 0.1, FadeIn(j, scale=0.5), run_time=0.35)
        # the morning after: the same headache
        b1, b2 = rrect(165, 880, 505, 970, PINK, INK, 5, 18), rrect(575, 880, 915, 970, PINK, INK, 5, 18)
        t1, t2 = lab(W_HEADACHE, 44, PANEL, 900).move_to(b1), lab(W_HEADACHE, 44, PANEL, 900).move_to(b2)
        self.play_at(T.word(k, "Գլխացավի") - 0.2, FadeOut(men), GrowFromEdge(b1, LEFT), GrowFromEdge(b2, LEFT), run_time=0.6)
        eq = VGroup(dot(52, PANEL, INK, 6), lab("=", 80, INK, 900)).move_to(P(CX, 925)).set_z_index(Z_TEXT)
        sc = tag(W_SCHEME).move_to(P(CX, 1040))
        self.play(FadeIn(t1), FadeIn(t2), FadeIn(sc), run_time=0.25)
        self.play_at(T.word(k, "տարբերություն"), FadeIn(eq, scale=1.8), run_time=0.35, sfx="thud", sfx_when="end")
        self.play_at(T.word(k, "փոքր"), pop(VGroup(n1, n2), 1.06), run_time=0.5)
        self.play_at(T.word(k, "հարցումներն"), *self.cite(SRC_WATER2), run_time=0.4)
        yes = VGroup(check_mark(70, TEAL, 16), lab(W_THIRST, 62, INK, 900)).arrange(RIGHT, buff=px(26)).move_to(P(CX, 600))
        no = VGroup(cross_mark(62, PINK, 16), lab(W_HANG_NO, 62, INK, 900)).arrange(RIGHT, buff=px(26)).move_to(P(CX, 780))
        cards = VGroup(rrect(180, 520, 900, 680, PANEL, TEAL, 7, 30), rrect(180, 700, 900, 860, PANEL, PINK, 7, 30)).set_z_index(-1)
        self.soft_cut(T.word(k, "ջուրը") - 0.3, lambda: self.drop(left, right, n1, n2, s1, s2, j, b1, b2, t1, t2, eq, sc, men), y0=340, y1=1118)
        self.play_at(T.word(k, "ծարավդ") - 0.1, FadeIn(cards[0]), FadeIn(yes, shift=UP * px(14)), run_time=0.35)
        self.play_at(T.word(k, "խումհարը"), FadeIn(cards[1]), FadeIn(no, shift=UP * px(14)), run_time=0.35, sfx="ding", sfx_when="end")
        self.old = [hd, yes, no, cards]

    # ---------------------------------------------------------------- beer: a dent, then a longer tail
    def beer(self):
        T, k = self.T, "beer"
        hd = self.header("2", W_BEER, mug(118))
        ax = curve([(150, BASE + 6), (930, BASE + 6)], INK, 6, smooth=False)

        def shape(x, dip=0.0, tail=1.0):  # the falling side of the hangover, from the peak at x 180
            y = 420 * math.exp(-(((x - 180) / (230 * tail)) ** 2))
            return BASE - max(0.0, y - dip * 210 * math.exp(-(((x - 330) / 70) ** 2)))

        g0, g1, g2 = (graph(lambda x, d=d, t=t: shape(x, d, t), PINK, 180, 910, w=15) for d, t in ((0, 1.0), (1, 1.0), (0.55, 2.6)))
        ghost = DashedVMobject(graph(shape, DIM, 180, 910, w=6), num_dashes=40)
        lh = chip(W_HANG, PINK, PANEL, 42, 900).move_to(P(300, 440))
        sc = tag(W_SCHEME).move_to(P(875, 960))
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old, self.src), setattr(self, "src", None), self.add(hd, ax, g0, lh, sc)), y0=150, y1=1190)
        m = mug(180).move_to(P(330, 360)).set_z_index(4)
        self.play_at(T.word(k, "մի"), FadeIn(m, shift=DOWN * px(60)), FadeOut(lh), *self.cite(SRC_NIAAA), run_time=0.4)
        self.play_at(T.word(k, "թեթևանաս") - 0.2, m.animate.move_to(P(330, 560)), Transform(g0, g1), run_time=0.6, rate_func=IO)
        self.play_at(T.word(k, "Նոր"), FadeIn(ghost), FadeOut(m), run_time=0.35)
        self.play_at(T.word(k, "խումհարը") - 0.1, Transform(g0, g2), run_time=0.8, rate_func=IO)
        st = chip(W_STRETCH, YELLOW, INK, 64, 900, pad=(30, 18)).move_to(P(660, 500)).rotate(0.08)
        self.play_at(T.word(k, "ձգել"), FadeIn(st, scale=1.8), run_time=0.3, sfx="thud", sfx_when="end")
        self.old = [hd, ax, g0, ghost, st, sc]

    # ---------------------------------------------------------------- pills: 21 trials, each remedy once, weak evidence
    def pills(self):
        T, k = self.T, "pills"
        # 21 different remedies: three shapes, 21 colours (no two trials tested the same one)
        arts = [lambda c: pill(62, c), lambda c: leaf(60, c), lambda c: powder(56, c)]
        hues = [ManimColor.from_hsv((((i * 8) % 21) / 21, 0.5, 0.92)) for i in range(21)]
        cards = VGroup()
        for i in range(21):
            x, y = 188 + (i % 7) * 117.3, 430 + (i // 7) * 146
            c = rrect(x - 48, y - 62, x + 48, y + 62, PANEL, INK, 5, 16)
            cards.add(VGroup(c, arts[(i * 2 + i // 7) % 3](hues[i]).move_to(P(x, y - 6))))
        c21 = chip(W_21, YELLOW, INK, 54, 900, pad=(24, 14)).move_to(P(306, 250))
        c386 = chip(W_386, PANEL, INK, 46, 900, pad=(22, 14)).move_to(P(725, 250))
        three = VGroup(pill(230), leaf(230), powder(200)).arrange(RIGHT, buff=px(80)).move_to(P(CX, 640))
        self.soft_cut(T.start(k) - 0.25, lambda: (self.drop(*self.old, self.src), setattr(self, "src", None)), y0=150, y1=1190)
        self.play_at(T.word(k, "դեղե՞րը"), FadeIn(three[0], scale=0.5), run_time=0.3)
        self.play_at(T.word(k, "հրաշք"), FadeIn(three[1], scale=0.5), FadeIn(three[2], scale=0.5), run_time=0.35)
        self.play_at(T.word(k, "հավաքեցին") - 0.6, FadeOut(three, scale=0.3), LaggedStart(*[FadeIn(c, shift=UP * px(30)) for c in cards], lag_ratio=0.05), run_time=1.0)
        self.play_at(T.word(k, "21"), FadeIn(c21, scale=1.5), *self.cite(SRC_PILLS), run_time=0.35)
        self.play_at(T.word(k, "386"), FadeIn(c386, scale=1.5), run_time=0.35)
        once = VGroup(*[lab("×1", 34, PINK, 900).move_to(c[0].get_corner(DR) + LEFT * px(30) + UP * px(24)) for c in cards])
        self.play_at(T.word(k, "երկու"), LaggedStart(*[FadeIn(m, scale=1.6) for m in once], lag_ratio=0.03), run_time=0.8)
        # the quality scale, four steps, the marker falls to the lowest
        y = 985
        steps = VGroup(*[rrect(150 + i * 196, y - 26, 150 + i * 196 + 188, y + 26, c, INK, 5, 12) for i, c in enumerate((PINK, SOFTP, mix(TEAL, PANEL, 0.6), TEAL))])
        ql = lab(W_QUALITY, 46, INK, 850).move_to(P(CX, 890))
        mk = Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).scale(px(26)).rotate(PI).move_to(P(150 + 3 * 196 + 94, y - 48))
        self.play_at(T.word(k, "ապացույցների") - 0.1, FadeIn(ql), FadeIn(steps), FadeIn(mk), run_time=0.35)
        self.play_at(T.word(k, "շատ") - 0.45, mk.animate.move_to(P(244, y - 48)), run_time=0.6, rate_func=IO)
        vl = lab(W_VLOW, 46, PINK, 900).move_to(P(150, y + 66), aligned_edge=LEFT)
        self.play(FadeIn(vl, scale=1.5), run_time=0.3)
        self.sfx("thud")
        # the warning
        lv = liver(250).move_to(P(CX, 850))
        pl, ml = pill(190).move_to(P(330, 500)), mug(210).move_to(P(750, 500))
        plus = lab("+", 120, INK, 900).move_to(P(CX, 500))
        cap = lab(W_PARA, 58, INK, 900).move_to(P(CX, 250))
        w = warn(150).move_to(P(CX, 850)).set_z_index(4)
        self.soft_cut(T.word(k, "զգուշացում") - 0.2, lambda: (self.drop(cards, c21, c386, once, steps, ql, mk, vl), self.add(lv)),
                      y0=150, y1=1118)
        self.play_at(T.word(k, "պարացետամոլն"), FadeIn(pl, shift=RIGHT * px(30)), FadeIn(cap), *self.cite(SRC_NIAAA), run_time=0.4)
        self.play_at(T.word(k, "ալկոհոլի"), FadeIn(ml, shift=LEFT * px(30)), FadeIn(plus), run_time=0.35)
        name = lab(W_LIVER, 50, INK, 900).move_to(P(CX, 1050))
        self.play_at(T.word(k, "վնասել"), FadeIn(w, scale=1.8), lv.animate(rate_func=there_and_back).scale(1.06), FadeIn(name), run_time=0.45, sfx="thud", sfx_when="end")
        self.old = [lv, pl, ml, plus, cap, w, name]

    # ---------------------------------------------------------------- khash: nobody has tested it
    def khash(self):
        T, k = self.T, "khash"
        hd = self.header("3", W_KHASH, khash(118))
        bowl = khash(330).move_to(P(CX, 760))
        lid = cloche(330).move_to(P(CX, 745)).set_z_index(3)
        tab = rrect(180, 925, 900, 965, WOOD, INK, 6, 14)
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old, self.src), setattr(self, "src", None), self.add(tab, bowl, lid)), y0=150, y1=1190)
        self.play_at(T.word(k, "խաշը") - 0.1, lid.animate(rate_func=IO).shift(UP * px(340)).set_opacity(0), FadeIn(hd), run_time=0.6, sfx="ding")
        self.drop(lid)
        mg = magnifier(250).move_to(P(250, 560)).set_z_index(5)
        self.play_at(T.word(k, "Փնտրեցինք"), FadeIn(mg, scale=0.7), run_time=0.3)
        self.play(mg.animate(rate_func=IO, path_arc=-1.2).move_to(P(800, 620)), run_time=max(0.5, T.word(k, "ոչ") - self.now))
        z = chip(W_ZERO, PANEL, INK, 92, 900, pad=(36, 20)).move_to(P(CX, 480)).set_z_index(6)
        self.play_at(T.word(k, "փորձ") - 0.1, FadeOut(mg), FadeIn(z, scale=1.8), run_time=0.35, sfx="thud", sfx_when="end")
        a = chip(W_HELPS, PANEL, INK, 50, 900, pad=(26, 16)).move_to(P(320, 1078))
        b = chip(W_HELPS_NOT, PANEL, INK, 50, 900, pad=(26, 16)).move_to(P(752, 1078))
        q = lab("?", 100, PINK, 900).move_to((a.get_right() + b.get_left()) / 2)
        self.play_at(T.word(k, "օգնում"), FadeIn(a, scale=0.6), run_time=0.35)
        self.play_at(T.word(k, "օգնում", 1), FadeIn(b, scale=0.6), FadeIn(q, scale=1.6), run_time=0.35)
        # the trial we imagine
        left, right = rrect(140, 330, 530, 1090, PANEL, FAINT, 5, 30).set_z_index(-2), rrect(550, 330, 940, 1090, PANEL, FAINT, 5, 30).set_z_index(-2)
        real, fake = khash(200).move_to(P(335, 560)), khash(200, ghost=True).move_to(P(745, 570))
        n1, n2 = chip(W_KHASH, CLAY, PANEL, 46, 900).move_to(P(335, 400)), chip(W_FAKE, PANEL, DIM, 46, 900, line=DIM).move_to(P(745, 400))
        ppl = [Person(height_px=330, torso=c, hair=h, logo=False).place(P(x, 1068)) for x, c, h in
               ((245, MINT, INK), (425, YELLOW, CLAY), (655, WATER, DIM), (835, SOFTP, INK))]
        self.soft_cut(T.word(k, "Պատկերացրու") - 0.1, lambda: (self.drop(tab, bowl, hd, z, a, b, q), self.add(left, right, *ppl)), y0=150, y1=1118)
        for p in ppl:
            p.idle()
        self.play_at(T.word(k, "կեսին"), FadeIn(real, shift=DOWN * px(24)), FadeIn(n1, scale=0.6),
                     *[p.face_to("yum", run_time=0.4) for p in ppl[:2]], run_time=0.4)
        self.play_at(T.word(k, "կեղծ") - 0.05, FadeIn(fake, shift=DOWN * px(24)), FadeIn(n2, scale=0.6), *[p.face_to("worried", run_time=0.4) for p in ppl[2:]],
                     run_time=0.4)
        who = lab(W_WHO, 74, INK, 900).move_to(P(CX, 236))
        who_bar = hilite(who)
        self.play_at(T.word(k, "Կամավորներ"), FadeIn(who, shift=DOWN * px(16)), GrowFromEdge(who_bar, LEFT),
                     *[p.pose_to("wave", face="grin", run_time=0.45) for p in ppl[:2]], *[p.pose_to("think", face="flat", run_time=0.45) for p in ppl[2:]],
                     run_time=0.45)
        self.old = [left, right, real, fake, n1, n2, who, who_bar, *ppl]

    # ---------------------------------------------------------------- time, order, amount
    def time(self):
        T, k = self.T, "time"
        slot = medal(110, empty=True).move_to(P(CX, 640))
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old), self.add(slot)), y0=150, y1=1118)
        self.play_at(T.word(k, "օգնում") - 0.1, pop(slot, 1.15), run_time=0.4)
        ck = Clock(190).move_to(P(CX, 660))
        ttl = lab(W_TIME, 96, INK, 900).move_to(P(CX, 260))
        bar_ = hilite(ttl)
        self.play_at(T.word(k, "Ժամանակը") - 0.05, FadeOut(slot), FadeIn(ck, scale=0.6), FadeIn(ttl), FadeIn(bar_), run_time=0.35, sfx="ding")
        md = medal(64).move_to(P(760, 850)).set_z_index(5)
        self.play(FadeIn(md, scale=1.8), ck.minutes.animate.set_value(120), run_time=0.45)
        self.play_at(T.word(k, "Խումհարը") - 0.1, ck.minutes.animate.set_value(1440), *self.cite(SRC_NIAAA), run_time=max(1.2, T.word(k, "անցնում") - T.word(k, "Խումհարը")),
                     rate_func=IO)
        # the order of the drinks changes nothing
        wine = lambda: glass(150, 0.55, WINE)  # noqa: E731
        r1 = VGroup(mug(150), arc_arrow(P(0, 0), P(90, 0), INK, angle=0.001, width_px=8), wine()).arrange(RIGHT, buff=px(24)).move_to(P(320, 520))
        r2 = VGroup(wine(), arc_arrow(P(0, 0), P(90, 0), INK, angle=0.001, width_px=8), mug(150)).arrange(RIGHT, buff=px(24)).move_to(P(320, 820))
        b1, b2 = rrect(560, 475, 910, 565, PINK, INK, 5, 18), rrect(560, 775, 910, 865, PINK, INK, 5, 18)
        c90 = chip(W_90, PANEL, INK, 50, 900).move_to(P(CX, 260))
        self.soft_cut(T.word(k, "Խմիչքների") - 0.45, lambda: self.drop(ck, ttl, bar_, md), y0=150, y1=1118)
        self.play(FadeIn(r1, shift=RIGHT * px(30)), run_time=0.35)
        self.play_at(T.word(k, "հերթականությունն"), FadeIn(r2, shift=RIGHT * px(30)), run_time=0.35)
        self.play_at(T.word(k, "90"), FadeIn(c90, scale=1.4), *self.cite(SRC_ORDER), run_time=0.35)
        self.play_at(T.word(k, "կապ") - 0.1, GrowFromEdge(b1, LEFT), GrowFromEdge(b2, LEFT), run_time=0.5)
        same = chip(W_SAME, YELLOW, INK, 46, 900).move_to(P(CX, 1010))
        sc = tag(W_SCHEME).move_to(P(735, 670))
        self.play_at(T.word(k, "սկզբում"), FadeIn(same, scale=1.5), FadeIn(sc), run_time=0.35)
        # the amount does
        rows, bars_ = VGroup(), VGroup()
        for i, n in enumerate((1, 3, 6)):
            y = 440 + i * 230
            rows.add(VGroup(*[glass(110, 0.7, YELLOW).move_to(P(185 + 62 * j, y)) for j in range(n)]))
            bars_.add(rrect(580, y - 42, 580 + (60, 180, 340)[i], y + 42, PINK, INK, 5, 16))
        am = lab(W_AMOUNT, 70, INK, 900).move_to(P(CX, 240))
        self.soft_cut(T.word(k, "Կարևորը") - 0.35, lambda: (self.drop(r1, r2, b1, b2, c90, same, sc), self.add(am)), y0=150, y1=1118)
        self.play(*self.cite(SRC_NIAAA), LaggedStart(*[AnimationGroup(FadeIn(r), GrowFromEdge(b, LEFT)) for r, b in zip(rows, bars_)], lag_ratio=0.35), run_time=0.9)
        self.old = [rows, bars_, am]

    # ---------------------------------------------------------------- closing and loop
    def closing(self):
        T, k = self.T, "closing"
        eater = Person(height_px=640, pose="stand", face="yum", torso=mix(TEAL, INK, 0.25), legs=False, logo=False).place(P(CX, 1090))
        top = VGroup(rrect(140, 866, 940, 1090, WOOD, INK, 6, 18), rrect(140, 866, 940, 906, mix(WOOD, INK, 0.12), INK, 6, 14)).set_z_index(4)
        bowl = khash(260).move_to(P(CX, 770)).set_z_index(6)
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old, self.src), setattr(self, "src", None), self.add(eater, top, bowl)), y0=150, y1=1190)
        eater.idle()
        self.play_at(T.word(k, "համեղ") - 0.1, eater.face_to("grin", run_time=0.4), pop(bowl, 1.1), run_time=0.45)
        # back to last night: a row of glasses, one is taken away
        ck = Clock(120, minutes=600).move_to(P(CX, 560))
        glasses = VGroup(*[mug(190).move_to(P(x, 790)) for x in (235, 440, 645, 850)]).set_z_index(6)
        self.soft_cut(T.word(k, "Իսկ") - 0.4, lambda: (self.drop(eater, bowl), self.add(ck, glasses)), y0=150, y1=864)
        ttl = two_lines(W_C1, W_C2, 68, 88, 205, 312, fit=780)
        self.play_at(T.word(k, "միակ"), FadeIn(ttl[0]), ck.minutes.animate.set_value(-90), run_time=0.9, rate_func=IO)
        gone = glasses[3]
        self.play_at(T.word(k, "մի", 1) - 0.05, GrowFromEdge(ttl[1], LEFT), FadeIn(ttl[2]), gone.animate(rate_func=rate_functions.ease_in_back).shift(UP * px(170)).set_opacity(0),
                     run_time=0.7, sfx="chime")
        # back to the first frame for the loop, under the end card
        s = self.table()
        parts = self.table_parts(s)
        self.play_at(T.end_card + 0.2, FadeOut(ttl), FadeOut(ck), FadeOut(VGroup(*glasses[:3])), FadeOut(top), *[FadeIn(m) for m in (s["title"], *parts)], run_time=0.8)
