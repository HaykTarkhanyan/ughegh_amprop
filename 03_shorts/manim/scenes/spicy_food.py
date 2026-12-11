"""Why we like spicy food (03_shorts/spicy_food): the burn is pain, and liking it is learned. The picture, timed from
spicy_food/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: spicy_food/FACTS.md.

A big chili and a burning face carry the frame-0 picture; a crowd for the 2 billion; the camera goes onto the tongue
(a nerve with a heat receptor, a thermometer: 43 °C opens it, capsaicin opens it at 37 °C); out to a chili bush (a mouse
backs off, a bird eats and plants a seed); a face learning to like chili, a rat that never does (11 months), two pet
chimpanzees that did; benign masochism (the body's alarm against the calm brain, a roller coaster, a ghost film); the
cracker experiment (liking peaks just before the unpleasant level, a schematic); twins and the genes band (18-58%);
and a Yerevan shawarma counter.

Colours (one meaning each): red (PEPPER, the series' red from the README brief) = the chili and the burn; orange =
capsaicin molecules; teal = nerves and signals; green = stems, sprouts, "safe"; yellow = the highlighter, hearts, the
favourite level; ink = people and outlines; grey = cages, axes, scales.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py spicy-try -- uv run manim --disable_caching -o spicy_food_try scenes/spicy_food.py SpicyFood
  python lock.py spicy-preview -- uv run manim --disable_caching -o spicy_food_preview scenes/spicy_food.py SpicyFood
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import POSES, Brain, Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (voice, beat fields, PLAN.md; linted)
W_T1, W_T2 = "կծուն համ չէ,", "այն ցավ է"
W_BILLION = "2 մլրդ+ մարդ"
W_EST = "գնահատական"
SRC_ROZIN13 = "Rozin et al., 2013 (գնահատական)"
W_CAPS = "կապսաիցին"
W_RECEPTOR = "ընկալիչ (TRPV1)"
W_BURNING = "Այրվում է"
SRC_NOBEL = "David Julius, Նոբելյան մրցանակ, 2021"
W_NOBEL = "Նոբելյան մրցանակ"
LOGO = SHORTS / "spicy_food" / "assets" / "yerevan_shawarma_logo_crop.png"  # Hayk gave it for the counter sign
W_RODENT, W_BIRD = "կրծող", "թռչուն"
W_BIRD_REC = "թռչնի ընկալիչ"
SRC_SEEDS = "Tewksbury & Nabhan, 2001; Jordt & Julius, 2002"
W_MONTH = "ամիս"
SRC_ANIMALS = "Rozin et al., 1979; Rozin & Kennel, 1983"
W_MASO = "անվնաս մազոխիզմ"
W_BODY, W_MIND = "մարմին՝ վտանգ", "ուղեղ՝ վտանգ չկա"
W_FAKE = "կեղծ ահազանգ"
SRC_ROZIN80 = "Rozin & Schiller, 1980"
W_LIKE = "որքան եմ սիրում"
W_BAD = "տհաճ"
W_SCHEMA = "սխեմա"
W_MEX, W_USA = "Մեքսիկա", "ԱՄՆ"
SRC_EVID = "Rozin & Schiller, 1980; Rozin et al., 2013"
W_GENES = "գեներ՝ 18-58%"
W_SEEK = "նոր զգացողություններ"
W_CAN, W_WHO = "ինչո՞ւ կարող ենք սիրել", "ո՞վ կսիրի"
W_G, W_P = "գեներ", "բնավորություն"
SRC_DOUBT = "Rozin (WHYY, 2016); Törnwall et al., 2012; Byrnes & Hayes, 2013"
W_ENDO = "էնդորֆիններ՝ ուղեղի ցավազրկողներ"
W_THRILL = "հուզմունք առանց վտանգի"
W_ORDER = "Կծուն շատ էլի"
W_END = ("պղպեղի զենքը,", "որ մարդը դարձրել է հաճույք")

# ---------------------------------------------------------------- colours of this video (paper.py, plus the series' red)
PEPPER = ManimColor("#E8383D")      # README brief: red for "failed"; here the chili and the burn
PEPPER_HI = mix(PEPPER, PANEL, 0.45)
GREEN = mix(TEAL, YELLOW, 0.35)
LEAF = mix(GREEN, INK, 0.12)
ORANGE = mix(YELLOW, PEPPER, 0.45)
WATER = mix(TEAL, PANEL, 0.55)
RED_SKIN = mix(SKIN, PEPPER, 0.42)
WARM_SKIN = mix(SKIN, PEPPER, 0.2)
TONGUE = mix(PINK, SKIN, 0.45)
TONGUE_D = mix(TONGUE, INK, 0.18)
FUR = mix(DIM, PANEL, 0.3)
FUR_D = mix(INK, DIM, 0.45)
CRACKER = mix(YELLOW, PANEL, 0.5)
NERVE = mix(TEAL, PANEL, 0.15)
GATE = mix(TEAL, PANEL, 0.35)
HAIR = mix(INK, PINK, 0.15)
MEAT = mix(ORANGE, INK, 0.25)
LAVASH = mix(YELLOW, PANEL, 0.62)


# ---------------------------------------------------------------- small helpers
def smooth01(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


def sync_parts(group: VGroup, parts: list, z: float):
    """Redraw a group from freshly built parts while keeping its submobjects (become() on each): new submobjects added
    by an updater are not drawn during a long wait (learning 2026-12-09-1956). Parts keep their count and structure."""
    if len(group.submobjects) != len(parts):
        group.submobjects = list(parts)
    else:
        for old, new in zip(group.submobjects, parts):
            old.become(new)
    group.set_z_index(z)


def blob(pts, s: float, cx: float, cy: float, fill, line=INK, line_px: float = 5.0, opacity: float = 1.0) -> VMobject:
    """A smooth closed shape through unit points (x right, y down) scaled by s around (cx, cy), Remotion px."""
    m = VMobject(fill_color=fill, fill_opacity=opacity, stroke_color=line or fill, stroke_width=sw(line_px) if line else 0)
    q = [P(cx + s * x, cy + s * y) for x, y in pts]
    m.set_points_smoothly(q + q[:1])
    return m


TEAR = [(0, -1.0), (0.3, -0.42), (0.42, 0.08), (0.3, 0.42), (0, 0.52), (-0.3, 0.42), (-0.42, 0.08), (-0.3, -0.42)]


def flame_m(cx: float, cy: float, h: float) -> VGroup:
    """A small flame, tip up (h px tall)."""
    return VGroup(blob(TEAR, h * 0.66, cx, cy, ORANGE, INK, max(2.5, h * 0.05)),
                  blob(TEAR, h * 0.36, cx, cy + h * 0.12, YELLOW, None))


def drop_m(cx: float, cy: float, h: float) -> VMobject:
    """A drop of sweat or a tear, tip up."""
    return blob(TEAR, h * 0.66, cx, cy, WATER, INK, max(2.5, h * 0.06))


def heart_m(cx: float, cy: float, h: float, color=YELLOW) -> VMobject:
    pts = [(0, -0.18), (0.22, -0.48), (0.5, -0.42), (0.55, -0.1), (0.3, 0.22), (0, 0.5), (-0.3, 0.22), (-0.55, -0.1),
           (-0.5, -0.42), (-0.22, -0.48)]
    return blob(pts, h, cx, cy, color, INK, max(3.0, h * 0.05))


def chili_m(x0: float, y0: float, x1: float, y1: float, bend: float, width: float, color=PEPPER,
            line_px: float = 6.0) -> VGroup:
    """A chili pepper from its shoulder (x0, y0) to its tip (x1, y1), bent sideways by `bend` (a fraction of its
    length), `width` px at the shoulder; a green cap and stalk at the shoulder. Remotion px."""
    a, b = np.array([x0, y0], float), np.array([x1, y1], float)
    d = b - a
    L = float(np.linalg.norm(d))
    n = np.array([-d[1], d[0]]) / L
    c = (a + b) / 2 + n * bend * L

    def pt(s):
        return (1 - s) ** 2 * a + 2 * (1 - s) * s * c + s ** 2 * b

    def tan(s):
        v = 2 * (1 - s) * (c - a) + 2 * s * (b - c)
        return v / np.linalg.norm(v)

    ss = np.linspace(0.0, 1.0, 24)
    left, right = [], []
    for s in ss:
        w = width * 0.5 * np.sqrt(max(0.0, 1 - s)) * (0.78 + 0.22 * smooth01(s / 0.14))
        t = tan(s)
        nn = np.array([-t[1], t[0]])
        p = pt(s)
        left.append(p + nn * w)
        right.append(p - nn * w)
    t0 = tan(0.0)
    back = a - t0 * width * 0.16
    outline = left + [pt(1.0) + tan(1.0) * 3] + right[::-1] + [back]
    body = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(line_px))
    q = [P(*p) for p in outline]
    body.set_points_smoothly(q + q[:1])
    hl = VMobject(stroke_color=PEPPER_HI, stroke_width=sw(width * 0.12), stroke_opacity=0.9)
    hl.set_points_smoothly([P(*(pt(s) + np.array([-tan(s)[1], tan(s)[0]]) * width * 0.2)) for s in np.linspace(0.12, 0.55, 8)])
    hl.cap_style = CapStyleType.ROUND
    nn0 = np.array([-t0[1], t0[0]])
    cap = VMobject(fill_color=GREEN, fill_opacity=1, stroke_color=INK, stroke_width=sw(line_px * 0.8))
    cp = [a + nn0 * width * 0.46, a - t0 * width * 0.28 + nn0 * width * 0.2, a - t0 * width * 0.3 - nn0 * width * 0.2,
          a - nn0 * width * 0.46, a + t0 * width * 0.12]
    cq = [P(*p) for p in cp]
    cap.set_points_smoothly(cq + cq[:1])
    s0 = a - t0 * width * 0.28
    stalk = curve([tuple(s0), tuple(s0 - t0 * width * 0.45 + nn0 * width * 0.12),
                   tuple(s0 - t0 * width * 0.7 + nn0 * width * 0.4)], GREEN, max(5.0, width * 0.14))
    stalk_o = stalk.copy().set_stroke(INK, width=sw(max(5.0, width * 0.14) + 5))
    return VGroup(body, hl, stalk_o, stalk, cap)


def mouse_m(cx: float, gy: float, s: float = 1.0, facing: int = 1, color=FUR, tail: float = 1.0) -> VGroup:
    """A side-view mouse standing on the ground line gy, nose toward `facing` (+1 = right). s = 1: ~170 px long."""
    f = facing

    def X(x):
        return cx + f * s * x

    body = Ellipse(width=px(130 * s), height=px(74 * s), fill_color=color, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5)).move_to(P(cx, gy - 40 * s))
    head = blob([(-0.5, -0.45), (0.2, -0.4), (0.75, 0.0), (0.2, 0.38), (-0.5, 0.42)], 60 * s, X(70), gy - 48 * s, color)
    if f < 0:
        head.flip(UP, about_point=P(X(70), gy - 48 * s))
    ear = Circle(radius=px(19 * s), fill_color=mix(color, PINK, 0.35), fill_opacity=1, stroke_color=INK,
                 stroke_width=sw(4.5)).move_to(P(X(58), gy - 82 * s))
    eye = dot(5.5 * s, INK).move_to(P(X(86), gy - 56 * s))
    nose = dot(6 * s, PINK, INK, 2.5).move_to(P(X(116), gy - 48 * s))
    tl = curve([(X(-62), gy - 34 * s), (X(-100), gy - 22 * s * tail), (X(-130), gy - 44 * s * tail),
                (X(-160), gy - 30 * s * tail)], mix(color, PINK, 0.3), 6 * s)
    feet = VGroup(*[Line(P(X(x), gy - 10 * s), P(X(x + 8), gy), stroke_color=INK, stroke_width=sw(5 * s))
                    for x in (-30, 30)])
    return VGroup(tl, feet, body, ear, head, eye, nose)


def bird_m(cx: float, cy: float, s: float = 1.0, flap: float = 0.0, facing: int = -1, peck: float = 0.0) -> VGroup:
    """A side-view bird (s = 1: ~150 px long), facing -1 = left. flap -1..1 moves the wing; peck tips the head down."""
    f = facing

    def Q(x, y):
        return P(cx + f * s * x, cy + s * y)

    col, dark = mix(TEAL, PANEL, 0.25), mix(TEAL, INK, 0.25)
    tail = Polygon(Q(-58, -6), Q(-112, -26), Q(-108, 14), fill_color=dark, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4.5))
    body = Ellipse(width=px(124 * s), height=px(76 * s), fill_color=col, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5)).move_to(Q(0, 0))
    hx, hy = 52 + 10 * peck, -34 + 24 * peck
    head = Circle(radius=px(30 * s), fill_color=col, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(Q(hx, hy))
    beak = Polygon(Q(hx + 24, hy - 8 + 6 * peck), Q(hx + 66, hy + 4 + 18 * peck), Q(hx + 24, hy + 10 + 6 * peck),
                   fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    eye = dot(5.5 * s, INK).move_to(Q(hx + 10, hy - 6))
    wy = -6 - 34 * flap
    wing = Polygon(Q(-34, -4), Q(30, -10), Q(-6, wy - 26 * (1 if flap > 0 else 0.3)), Q(-50, wy),
                   fill_color=dark, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    wing.round_corners(radius=px(10 * s))
    legs = VGroup(*[Line(Q(x, 34), Q(x + 4, 62), stroke_color=INK, stroke_width=sw(4.5)) for x in (-6, 14)])
    return VGroup(tail, legs, body, head, beak, eye, wing)


class Bird(VGroup):
    """A bird redrawn every frame from its state (x, y, flap speed, peck, facing), so it can fly and flap."""

    def __init__(self, st: dict, x: float, y: float, s: float = 1.0, facing: int = -1, z: float = 3):
        super().__init__()
        self.st, self.x, self.y, self.s, self.facing, self.z = st, x, y, s, facing, z
        self.flapping, self.peck, self.alpha = 0.0, 0.0, 1.0
        self.rebuild()
        self.add_updater(lambda m: m.rebuild())

    def rebuild(self):
        fl = self.flapping * np.sin(self.st["t"] * 22)
        b = bird_m(self.x, self.y, self.s, fl, self.facing, self.peck)
        b.set_opacity(self.alpha) if self.alpha < 1 else None
        sync_parts(self, list(b.submobjects), self.z)
        return self


def thermo_m(cx: float, y_top: float, y_bot: float, temp: float) -> VGroup:
    """A thermometer: a tube from y_top to y_bot with a bulb; the red column shows temp on a 30-50 °C scale."""
    tube = rrect(cx - 26, y_top, cx + 26, y_bot, PANEL, INK, radius_px=26)
    bulb = Circle(radius=px(44), fill_color=PEPPER, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(cx, y_bot + 22))
    lvl = np.clip((temp - 30.0) / 20.0, 0.02, 1.0)
    top = y_bot - (y_bot - y_top - 30) * lvl
    col = Rectangle(width=px(26), height=px(y_bot + 10 - top), fill_color=PEPPER, fill_opacity=1, stroke_width=0
                    ).move_to(P(cx, (top + y_bot + 10) / 2))
    ticks = VGroup(*[Line(P(cx + 26, y_bot - (y_bot - y_top - 30) * (v - 30) / 20), P(cx + 44, y_bot - (y_bot - y_top - 30) * (v - 30) / 20),
                          stroke_color=DIM, stroke_width=sw(4)) for v in (30, 35, 40, 45, 50)])
    return VGroup(tube, col, bulb, ticks)


def molecule_m(cx: float, cy: float, r: float = 26, ang: float = 0.0) -> VGroup:
    """Capsaicin, drawn as a ring with a long zigzag tail (a schematic, not the real structure)."""
    ring = RegularPolygon(6, radius=px(r), fill_color=ORANGE, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)
                          ).move_to(P(cx, cy))
    pts = [(cx + r * 0.9 + i * r * 0.62, cy + (r * 0.3 if i % 2 else -r * 0.3)) for i in range(6)]
    tl = curve(pts, INK, 5, smooth=False)
    tl2 = curve(pts, ORANGE, 2.5, smooth=False)
    g = VGroup(tl, tl2, ring)
    return g.rotate(ang, about_point=P(cx, cy))


def gate_m(cx: float, cy: float, open_: float, s: float = 1.0) -> VGroup:
    """A receptor in a membrane: two halves that slide apart as open_ goes 0 -> 1 (cx, cy = the channel's centre)."""
    gap = 4 + 40 * open_
    halves = VGroup(*[rrect(cx + sx * (gap / 2 + 26 * s) - 26 * s, cy - 52 * s, cx + sx * (gap / 2 + 26 * s) + 26 * s,
                            cy + 52 * s, GATE, INK, line_px=5, radius_px=20 * s) for sx in (-1, 1)])
    return halves


def siren_m(cx: float, cy: float, s: float = 1.0, glow: float = 0.0) -> VGroup:
    """An alarm light: a red dome on a grey base, with rays when glow > 0."""
    base = rrect(cx - 62 * s, cy + 20 * s, cx + 62 * s, cy + 48 * s, mix(DIM, PANEL, 0.3), INK, radius_px=8)
    dome = VMobject(fill_color=interpolate_color(PEPPER, ManimColor(YELLOW), 0.25 * glow), fill_opacity=1,
                    stroke_color=INK, stroke_width=SW)
    pts = [P(cx - 48 * s, cy + 22 * s), P(cx - 46 * s, cy - 18 * s), P(cx - 20 * s, cy - 46 * s), P(cx + 20 * s, cy - 46 * s),
           P(cx + 46 * s, cy - 18 * s), P(cx + 48 * s, cy + 22 * s)]
    dome.set_points_smoothly(pts)
    dome.add_line_to(pts[0])
    shine = curve([(cx - 26 * s, cy + 4 * s), (cx - 24 * s, cy - 18 * s), (cx - 8 * s, cy - 32 * s)], PEPPER_HI, 7 * s)
    rays = VGroup()
    for a in (-2.6, -2.1, -1.57, -1.04, -0.54):
        u = np.array([np.cos(a), -np.sin(a)])
        r0, r1 = 66 * s, (66 + 34 * glow) * s
        rays.add(Line(P(cx + u[0] * r0, cy - 6 * s - u[1] * r0), P(cx + u[0] * r1, cy - 6 * s - u[1] * r1),
                      stroke_color=PEPPER, stroke_width=sw(8 * s), stroke_opacity=glow))
    return VGroup(rays, base, dome, shine)


def chimp_m(cx: float, cy: float, s: float = 1.0) -> VGroup:
    """A chimpanzee's head (s = 1: ~220 px wide), smiling."""
    ears = VGroup(*[Circle(radius=px(34 * s), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)
                           ).move_to(P(cx + sx * 96 * s, cy - 6 * s)) for sx in (-1, 1)])
    skull = Circle(radius=px(92 * s), fill_color=FUR_D, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(cx, cy))
    brow = blob([(-0.95, 0.1), (-0.6, -0.45), (0, -0.25), (0.6, -0.45), (0.95, 0.1), (0.5, 0.25), (0, 0.15), (-0.5, 0.25)],
                62 * s, cx, cy - 12 * s, SKIN)
    muzzle = Ellipse(width=px(124 * s), height=px(92 * s), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(5)).move_to(P(cx, cy + 44 * s))
    eyes = VGroup(*[dot(8 * s, INK).move_to(P(cx + sx * 28 * s, cy - 14 * s)) for sx in (-1, 1)])
    nose = VGroup(*[dot(5 * s, INK).move_to(P(cx + sx * 10 * s, cy + 26 * s)) for sx in (-1, 1)])
    mouth = curve([(cx - 36 * s, cy + 52 * s), (cx, cy + 68 * s), (cx + 36 * s, cy + 52 * s)], INK, 5 * s)
    return VGroup(ears, skull, brow, muzzle, eyes, nose, mouth)


def cracker_m(cx: float, cy: float, n: int, size: float = 104) -> VGroup:
    """A square cracker with n red chili flakes on it (more flakes = hotter)."""
    h = size / 2
    body = rrect(cx - h, cy - h, cx + h, cy + h, CRACKER, INK, line_px=5, radius_px=14)
    holes = VGroup(*[dot(3.5, mix(CRACKER, INK, 0.35)).move_to(P(cx + dx, cy + dy)) for dx in (-26, 0, 26)
                     for dy in (-26, 0, 26)])
    rng = np.random.default_rng(509 + n)
    flakes = VGroup()
    spots = [(-30, -14), (18, -30), (30, 16), (-12, 26), (4, -4), (-30, 30), (32, -36)]
    for i in range(n):
        dx, dy = spots[i]
        flakes.add(Ellipse(width=px(16), height=px(10), fill_color=PEPPER, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(2.5)).rotate(rng.uniform(0, PI)).move_to(P(cx + dx, cy + dy)))
    return VGroup(body, holes, flakes)


def coaster_track(points: list, color=DIM) -> VGroup:
    rail = curve(points, INK, 12)
    rail2 = curve(points, mix(color, PANEL, 0.35), 6)
    return VGroup(rail, rail2)


def cart_m(c: np.ndarray, ang: float, s: float = 1.0) -> VGroup:
    """A roller-coaster car with two riders, arms up, centred at Manim point c, tilted by ang."""
    body = RoundedRectangle(width=px(150 * s), height=px(56 * s), corner_radius=px(16 * s), fill_color=PEPPER,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(c + UP * px(30 * s))
    wheels = VGroup(*[Circle(radius=px(13 * s), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        c + RIGHT * px(sx * 46 * s) + DOWN * px(2 * s)) for sx in (-1, 1)])
    riders = VGroup()
    for sx, hair in ((-1, HAIR), (1, mix(YELLOW, INK, 0.3))):
        hc = c + RIGHT * px(sx * 36 * s) + UP * px(92 * s)
        riders.add(*[Line(hc + RIGHT * px(sx * 6 * s + ax * 16 * s), hc + RIGHT * px(sx * 6 * s + ax * 34 * s) + UP * px(56 * s),
                          stroke_color=INK, stroke_width=sw(6 * s)) for ax in (-1, 1)])
        riders.add(Circle(radius=px(24 * s), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5)).move_to(hc))
        riders.add(*[Circle(radius=px(3.6 * s), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            hc + RIGHT * px(ex * 8 * s) + UP * px(5 * s)) for ex in (-1, 1)])  # Hayk, v4: the riders had no eyes
        riders.add(Arc(radius=px(12 * s), start_angle=PI * 1.15, angle=PI * 0.7, arc_center=hc + DOWN * px(2 * s),
                       stroke_color=INK, stroke_width=sw(4)))
        riders.add(Arc(radius=px(25 * s), start_angle=0.1, angle=PI - 0.2, arc_center=hc, stroke_color=hair,
                       stroke_width=sw(9 * s)))
    g = VGroup(riders, body, wheels)
    return g.rotate(ang, about_point=c)


def ghost_screen(cx: float, cy: float, s: float = 1.0) -> VGroup:
    frame_ = rrect(cx - 150 * s, cy - 100 * s, cx + 150 * s, cy + 100 * s, INK, INK, radius_px=16)
    scr = rrect(cx - 132 * s, cy - 84 * s, cx + 132 * s, cy + 84 * s, mix(INK, TEAL, 0.25), None, radius_px=10)
    ghost = blob([(0, -0.85), (0.5, -0.6), (0.6, 0.1), (0.62, 0.7), (0.32, 0.5), (0.1, 0.75), (-0.12, 0.5), (-0.35, 0.75),
                  (-0.62, 0.7), (-0.6, 0.1), (-0.5, -0.6)], 80 * s, cx, cy + 6 * s, PANEL, INK, 4)
    eyes = VGroup(*[Ellipse(width=px(12 * s), height=px(20 * s), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        P(cx + sx * 18 * s, cy - 20 * s)) for sx in (-1, 1)])
    mouth = Ellipse(width=px(18 * s), height=px(24 * s), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(cx, cy + 14 * s))
    stand = poly([(cx - 40 * s, cy + 100 * s), (cx + 40 * s, cy + 100 * s), (cx + 60 * s, cy + 124 * s),
                  (cx - 60 * s, cy + 124 * s)], DIM, INK, line_px=4)
    return VGroup(stand, frame_, scr, ghost, eyes, mouth)


def sparkle_m(cx: float, cy: float, r: float, color=YELLOW) -> VMobject:
    """A four-pointed sparkle (an endorphin, drawn as a symbol)."""
    pts = []
    for i in range(8):
        a = i * PI / 4 - PI / 2
        rr = r if i % 2 == 0 else r * 0.38
        pts.append(P(cx + rr * np.cos(a), cy + rr * np.sin(a)))
    return Polygon(*pts, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))


def medal_m(cx: float, cy: float, r: float = 60) -> VGroup:
    """A gold medal on a red ribbon (the Nobel prize, drawn: no likeness)."""
    ribbon = VGroup(poly([(cx - r * 0.75, cy - r * 2.1), (cx - r * 0.15, cy - r * 2.1), (cx + r * 0.25, cy - r * 0.6),
                          (cx - r * 0.35, cy - r * 0.6)], PEPPER, INK, line_px=4),
                    poly([(cx + r * 0.75, cy - r * 2.1), (cx + r * 0.15, cy - r * 2.1), (cx - r * 0.25, cy - r * 0.6),
                          (cx + r * 0.35, cy - r * 0.6)], mix(PEPPER, INK, 0.15), INK, line_px=4))
    disc = Circle(radius=px(r), fill_color=mix(YELLOW, ORANGE, 0.35), fill_opacity=1, stroke_color=INK,
                  stroke_width=SW).move_to(P(cx, cy))
    inner = Circle(radius=px(r * 0.72), fill_color=YELLOW, fill_opacity=1, stroke_color=mix(ORANGE, INK, 0.2),
                   stroke_width=sw(4)).move_to(P(cx, cy))
    laurel = VGroup(*[Arc(radius=px(r * 0.5), start_angle=a, angle=1.0, arc_center=P(cx, cy),
                          stroke_color=mix(ORANGE, INK, 0.3), stroke_width=sw(5)) for a in (3.4, -1.25)])
    shine = curve([(cx - r * 0.45, cy - r * 0.1), (cx - r * 0.3, cy - r * 0.42)], PANEL, 6)
    return VGroup(ribbon, disc, inner, laurel, shine)


def src_pill(text: str, y: float = SRC_Y, kind: str = "paper") -> VGroup:
    """The source line as a small card with an icon (a paper, or a medal for the Nobel prize), not bare grey text
    (Hayk, v1 review: "its now just a boring text")."""
    t = label(text, size=26, color=INK, weight=750)
    h = px(30)
    if kind == "medal":
        ic = VGroup(poly([(-9, -18), (-2, -18), (4, -4), (-3, -4)], PEPPER, INK, line_px=2),
                    poly([(9, -18), (2, -18), (-4, -4), (3, -4)], PEPPER, INK, line_px=2),
                    Circle(radius=px(10), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5)).move_to(P(0, 4)))
    else:
        sheet_ = poly([(-11, -15), (5, -15), (11, -9), (11, 15), (-11, 15)], PANEL, TEAL, line_px=3)
        fold = poly([(5, -15), (5, -9), (11, -9)], mix(TEAL, PANEL, 0.5), TEAL, line_px=2)
        lines = VGroup(*[Line(P(-6, -3 + 6 * i), P(6, -3 + 6 * i), stroke_color=TEAL, stroke_width=sw(2.5)) for i in range(3)])
        ic = VGroup(sheet_, fold, lines)
    ic.set(height=h)
    content = VGroup(ic, t).arrange(RIGHT, buff=px(12))
    box = RoundedRectangle(width=content.width + px(40), height=max(content.height, h) + px(18), corner_radius=px(22),
                           fill_color=PANEL, fill_opacity=1, stroke_color=mix(TEAL, PANEL, 0.25), stroke_width=sw(3.5))
    content.move_to(box)
    tab = RoundedRectangle(width=px(10), height=box.height - px(10), corner_radius=px(5), fill_color=TEAL,
                           fill_opacity=1, stroke_width=0).move_to(box.get_left() + RIGHT * px(9))
    return VGroup(box, tab, content).move_to(P(540, y)).set_z_index(Z_TEXT)


def dna_m(x: float, y0: float, y1: float, phase: float = 0.0, amp: float = 34) -> VGroup:
    """A short vertical double helix between y0 and y1 at x (two strands and rungs)."""
    ys = np.linspace(y0, y1, 60)
    a = [P(x + amp * np.sin((y - y0) / 38 + phase), y) for y in ys]
    b = [P(x - amp * np.sin((y - y0) / 38 + phase), y) for y in ys]
    s1 = VMobject(stroke_color=TEAL, stroke_width=sw(7)).set_points_smoothly(a)
    s2 = VMobject(stroke_color=PINK, stroke_width=sw(7)).set_points_smoothly(b)
    rungs = VGroup(*[Line(a[i], b[i], stroke_color=DIM, stroke_width=sw(4)) for i in range(3, 60, 6)])
    return VGroup(rungs, s1, s2)


# ---------------------------------------------------------------- the channel's logo on the T-shirts
# Hayk, v4 review: "you could have just used the proper logo of the channel that we have": assets/brand/profile_logo.png
# («ՈՒՂԵՂ ԱՄՊՐՈՊ» above the brain), cut off its cream background into the Short's own assets (the render box sees those).
LOGO_SHIRT = SHORTS / "spicy_food" / "assets" / "channel_logo_shirt.png"


class ShirtPerson(Person):
    """A Person with the channel's logo printed on the upper chest. An image cannot sit inside a VGroup, so the logo is
    its own ImageMobject that follows the chest every frame; the scene adds and removes it with the person
    (SpicyFood.add / remove / drop). It sits just above the person, high on the chest where the arms do not cross."""

    def __init__(self, *args, **kwargs):
        kwargs.setdefault("logo", False)  # this Short's own logo, higher on the chest (the default came later, DECISIONS #63)
        super().__init__(*args, **kwargs)
        self.logo = ImageMobject(str(LOGO_SHIRT))
        self.logo.set(width=px(58 * self.k))
        self.logo.set_z_index(self.z + 0.5)

        def follow(m):
            m.move_to(self.body_point(0, 0.64))
            m.set_opacity(self.alpha)

        follow(self.logo)
        self.logo.add_updater(follow)


def shirt_logos(mobs) -> list:
    """The logos of every ShirtPerson inside these mobjects."""
    out = []
    for mob in mobs:
        if isinstance(mob, Mobject):
            for m in mob.get_family():
                if isinstance(m, ShirtPerson):
                    out.append(m.logo)
    return out


# ---------------------------------------------------------------- the frame-0 picture
HEAD_C, HEAD_S = (770, 820), 330


def hook_head(red: bool = True) -> Head:
    h = Head(HEAD_S, hair=HAIR, style="messy", face="ouch", skin=RED_SKIN if red else SKIN)
    return h.move_to(P(*HEAD_C))


def head_extras(c=HEAD_C, s=HEAD_S) -> dict:
    """Flames from the mouth, sweat and tears around a head of size s at c (Remotion px)."""
    k = s / 80.0
    mx, my = c[0], c[1] + 16 * k + 12
    d = {}
    lx_ = mx - 46 * k / 4.125 - 26  # just left of the mouth's left corner
    d["flames"] = VGroup(flame_m(lx_ - 66, my - 46, 76).rotate(PI / 2 + 0.38),
                         flame_m(lx_ - 42, my + 50, 76).rotate(PI / 2 - 0.38),
                         flame_m(lx_ - 48, my - 10, 118).rotate(PI / 2))
    d["flames"].set_z_index(6)
    d["sweat"] = VGroup(drop_m(c[0] - 44 * k, c[1] - 30 * k, 40), drop_m(c[0] + 46 * k, c[1] - 24 * k, 34),
                        drop_m(c[0] - 50 * k, c[1] + 2 * k, 28)).set_z_index(6)
    d["tears"] = VGroup(drop_m(c[0] - 15 * k, c[1] + 6 * k, 30), drop_m(c[0] + 15 * k, c[1] + 6 * k, 30)).set_z_index(6)
    return d


def hook_pepper() -> VGroup:
    return chili_m(130, 560, 420, 1100, 0.18, 150).set_z_index(2)


# ---------------------------------------------------------------- the scene
class SpicyFood(KitScene):
    SHORT = "spicy_food"
    BEATS = ["hook", "receptor", "weapon", "humans", "masochism", "evidence", "doubt", "closing"]

    # render/src/series/sfx.tsx GAIN (the shared defaults) times SFX_BOOST, passed as each cue's own gain, so other
    # Shorts are unchanged. Hayk, v1 review: "pls do audio effects with bigger volume" (2.0 in v2 and v3); v3 review:
    # "pls make sound effects like 50% quiter" (1.0: half of v3, which is the shared default level again).
    SFX_GAIN = dict(pop=0.18, pluck=0.2, pluck1=0.2, pluck2=0.2, pluck3=0.2, pluck4=0.22, tick=0.15, click=0.2, ding=0.3,
                    chime=0.3, swish=0.12, thud=0.2, whoosh=0.1)
    SFX_BOOST = 1.0

    def sfx(self, name: str, at: float | None = None, gain: float | None = None):
        if gain is None:
            gain = round(min(1.0, self.SFX_GAIN[name] * self.SFX_BOOST), 3)
        super().sfx(name, at=at, gain=gain)

    def add(self, *mobs):
        super().add(*mobs)
        logos = [lg for lg in shirt_logos(mobs) if lg not in self.mobjects]
        if logos:
            super().add(*logos)
        return self

    def remove(self, *mobs):
        super().remove(*mobs, *shirt_logos(mobs))
        return self

    def drop(self, *things):
        for lg in shirt_logos([t for t in things if isinstance(t, Mobject)]):
            lg.clear_updaters()
            super().remove(lg)
        super().drop(*things)

    def construct(self):
        self.st = dict(t=0.0)
        self._dummy = Mobject()
        clock = Mobject()

        def tick(m, dt):
            self.st["t"] += dt

        clock.add_updater(tick)
        self.add(self._dummy, clock)
        self.src = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def tween(self, t: float, fn, run_time: float = 0.6, rate_func=rate_functions.ease_in_out_sine, what: str = "",
              extra: tuple = (), sfx: str | None = None, sfx_when: str = "start"):
        self.play_at(t, UpdateFromAlphaFunc(self._dummy, lambda m, a: fn(a), rate_func=rate_func), *extra,
                     run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def ramp(self, t: float, **targets):
        run_time = targets.pop("run_time", 0.6)
        what = targets.pop("what", "ramp")
        sfx = targets.pop("sfx", None)
        sfx_when = targets.pop("sfx_when", "end")
        extra = targets.pop("extra", ())
        rate = targets.pop("rate_func", rate_functions.ease_in_out_sine)
        start = {k: self.st[k] for k in targets}

        def fn(a):
            for k, v in targets.items():
                self.st[k] = start[k] + (v - start[k]) * a

        self.tween(t, fn, run_time, rate, what, extra, sfx, sfx_when)

    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, sfx=None, sfx_when="end"):
        anims = [FadeIn(m, shift=shift) if shift is not None else FadeIn(m) for m in mobs]
        self.play_at(t, *anims, run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def set_src(self, t: float, text: str | None, y: float = SRC_Y, kind: str = "paper"):
        """Swap the source pill (under the title zone unless y is given); the new one slides in from the left."""
        new = src_pill(text, y=y, kind=kind) if text else None
        if self.src is not None:  # the old line leaves first: two lines crossfading in one place read as a smudge
            self.play_at(t, FadeOut(self.src), run_time=0.2, what="source out")
            self.drop(self.src)
        if new is not None:
            self.play_at(t if self.src is None else self.now, FadeIn(new, shift=RIGHT * px(40),
                         rate_func=rate_functions.ease_out_back), run_time=0.4, what="source")
        self.src = new

    def hook_title(self) -> VGroup:
        return two_lines(W_T1, W_T2, size1=96, size2=112, y1=222, y2=332, bar=PEPPER_HI)

    def add_frame0(self):
        """Frame 0 (the thumbnail and the loop target): the burning customer at the shawarma counter, his order, the
        title."""
        self.ct = self.counter_set(burning=True)
        for key in self.COUNTER_ORDER:
            if key in self.ct and key != "drops":  # the sweat comes on «ցավ»
                self.add(self.ct[key])
        self.title = self.hook_title()
        self.add(self.title)

    def drop_counter(self):
        self.drop(*[self.ct[key] for key in self.COUNTER_ORDER if key in self.ct])

    def drop_frame0(self):
        """Remove the hook's last picture (the chili close-up) and the title."""
        self.drop(self.pep, self.head, *self.hx.values(), self.title)

    # ---- 1. hook: the order at the shawarma counter; the burn is pain; 2 billion like it; why?
    def hook(self):
        T, k = self.T, "hook"
        self.add_frame0()
        self.wait(1 / config.frame_rate)
        cook = self.ct["cook"]
        self.play_at(T.word(k, "Այսպես"), cook.pose_to(dict(POSES["stand"], la=1.3, le=0.3, lean=-0.08)), run_time=0.4,
                     what="cook reaches")
        flakes = self.flakes()
        self.add(flakes)
        self.play(*[f_.animate.shift(DOWN * px(150 + 8 * i)) for i, f_ in enumerate(flakes)], run_time=0.6,
                  rate_func=rate_functions.ease_in_quad)
        # the cook hands the wrap over: only now is it in the customer's hand
        hold = dict(POSES["stand"], ra=0.55, re=-1.9)
        hp = ShirtPerson(height_px=620, pose=hold, hair=HAIR).place(P(230, 1180)).hand_point("r")
        food = VGroup(self.ct["wrap"], flakes).set_z_index(-1)
        self.play(food.animate.scale(0.8).rotate(0.35).move_to(hp), self.ct["cust"].pose_to(hold),
                  cook.pose_to("stand"), run_time=0.55)
        jolts = VGroup(zigzag((60, 600), (20, 700), n=4, amp=14), zigzag((420, 620), (480, 560), n=4, amp=14),
                       zigzag((60, 900), (10, 980), n=4, amp=14)).set_z_index(Z_TEXT - 1)
        self.play_at(T.word(k, "Բայց"), LaggedStart(*[Create(j) for j in jolts], lag_ratio=0.2), run_time=0.6,
                     what="jolts")
        self.play_at(T.word(k, "ցավ"), self.ct["cust"].skin_to(RED_SKIN), self.ct["cust"].face_to("ouch"),
                     FadeIn(self.ct["drops"], shift=DOWN * px(8)), run_time=0.45, what="it hurts")
        # «2 միլիարդ»: a crowd, centred (8 columns of 118 px: 944 px, so the first corner is at x 68)
        styles = ("messy", "slick", "bob", "bun", "short")
        hairs = (HAIR, INK, mix(YELLOW, INK, 0.3), mix(DIM, INK, 0.3), mix(PINK, INK, 0.4))
        crowd = VGroup()
        for i, p_ in enumerate(grid_positions(32, 8, 118, (68, 560))):
            crowd.add(Head(84, hair=hairs[(i * 3) % 5], style=styles[(i * 7) % 5], face="smile",
                           skin=mix(SKIN, INK, [0.0, 0.12, 0.3, 0.05, 0.2][(i * 2) % 5])).move_to(p_))
        crowd.set_z_index(3)
        cnt = chip(W_BILLION, PANEL, INK, size=54).move_to(P(540, 1020))

        def to_crowd():
            self.drop_counter()
            self.drop(jolts, food)

        self.soft_cut(T.word(k, "2") - 0.25, to_crowd, y0=380, what="to the crowd")
        self.play(LaggedStart(*[FadeIn(h, scale=0.6) for h in crowd], lag_ratio=0.02), FadeIn(cnt), run_time=0.7)
        self.set_src(self.now, SRC_ROZIN13, y=1100)
        self.play_at(T.word(k, "ցավը"), LaggedStart(*[h.skin_to(WARM_SKIN, face="yum") for h in crowd], lag_ratio=0.02),
                     run_time=0.5, what="crowd yum")
        # «Ինչո՞ւ»: a close-up, the chili and the burning face, a question mark
        self.pep, self.head, self.hx = hook_pepper(), hook_head(red=True), head_extras()

        def to_close():
            self.drop(crowd, cnt, self.src)
            self.src = None
            self.add(self.pep, self.head, *self.hx.values())

        self.soft_cut(T.word(k, "Ինչո՞ւ") - 0.3, to_close, y0=380, what="to the close-up")
        q = lab("?", 150, INK, 900).move_to(P(980, 600))
        self.play(FadeIn(q, scale=0.4, rate_func=rate_functions.ease_out_back), run_time=0.45)
        self.q = q

    # ---- 2. receptor: a nerve in the tongue; heat opens its receptor at 43 °C, capsaicin opens it at 37 °C
    def tongue_set(self):
        st = self.st
        st.update(temp=37.0, gate=0.0, pulse=0.0, burn=0.0)
        g = {}
        tongue = VMobject(fill_color=TONGUE, fill_opacity=1, stroke_color=INK, stroke_width=SW)
        tp = [P(-40, 1010), P(200, 975), P(520, 990), P(820, 1060), P(1000, 1140), P(1120, 1180), P(1120, 1200),
              P(-40, 1200)]
        tongue.set_points_smoothly(tp[:6])
        tongue.add_line_to(tp[6])
        tongue.add_line_to(tp[7])
        tongue.add_line_to(tp[0])
        bumps = VGroup(*[dot(7, TONGUE_D).move_to(P(x, y)) for x, y in
                         ((90, 1050), (170, 1090), (260, 1040), (380, 1070), (470, 1110), (600, 1060), (700, 1120),
                          (330, 1140), (110, 1140), (560, 1150))])
        g["tongue"] = VGroup(tongue, bumps).set_z_index(-5)
        path = [(360, 960), (380, 860), (470, 770), (640, 720), (780, 650), (850, 590)]
        g["path"] = path
        nerve_o = curve(path, INK, 26)
        nerve = curve(path, NERVE, 16)
        g["nerve"] = VGroup(nerve_o, nerve).set_z_index(-2)
        burn_nerve = curve(path, PEPPER, 16).set_z_index(-1)
        burn_nerve.add_updater(lambda m: m.set_stroke(opacity=st["burn"]))
        g["burn_nerve"] = burn_nerve
        brain = Brain(width_px=230, pose="stand", face="smile", legs=False).place(P(900, 660))
        brain.set_z_index(1)
        g["brain"] = brain
        mem = Line(P(150, 975), P(570, 975), stroke_color=TONGUE_D, stroke_width=sw(10)).set_z_index(-3)
        gate = VGroup()

        def place_gate(m):
            sync_parts(m, list(gate_m(360, 975, st["gate"], 0.85).submobjects), 2)

        place_gate(gate)
        gate.add_updater(place_gate)
        g["gate"] = VGroup(mem, gate)
        th = VGroup()

        def place_th(m):
            sync_parts(m, list(thermo_m(130, 470, 830, st["temp"]).submobjects), 2)

        place_th(th)
        th.add_updater(place_th)
        g["thermo"] = th
        num = lab("37°C", 54, INK, 900).move_to(P(130, 940))
        last = [37]

        def place_num(m):
            v = int(round(st["temp"]))
            if v != last[0]:
                last[0] = v
                m.become(lab(f"{v}°C", 54, PEPPER if v >= 43 else INK, 900).move_to(P(130, 940)))

        num.add_updater(place_num)
        g["num"] = num
        return g

    TONGUE_ORDER = ["tongue", "nerve", "burn_nerve", "gate", "brain", "thermo", "num"]

    def pulse(self, t: float, run_time: float = 0.8, what: str = "pulse", sfx: str | None = None):
        path = self.tg["path"]
        runner = VGroup(Circle(radius=px(20), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)))
        runner.move_to(P(*path[0])).set_z_index(4)
        guide = curve(path, NERVE, 1)
        self.play_at(t, MoveAlongPath(runner, guide, rate_func=rate_functions.ease_in_sine), run_time=run_time, what=what,
                     sfx=sfx, sfx_when="end")
        self.play(FadeOut(runner, scale=1.6), pop(self.tg["brain"], 1.08), run_time=0.3)
        self.drop(runner)

    def receptor(self):
        T, k = self.T, "receptor"
        st = self.st

        def swap():
            self.drop_frame0()
            self.drop(self.q)
            self.tg = self.tongue_set()
            for key in self.TONGUE_ORDER:
                if key != "path":
                    self.add(self.tg[key])

        mouth = P(HEAD_C[0], HEAD_C[1] + 80)
        self.cut(T.start(k), swap, focus=mouth, zoom=3.0, settle=1.25, run_out=0.4, run_in=0.45, what="into the mouth")
        caps = chip(W_CAPS, PANEL, ORANGE, size=46, line=ORANGE).move_to(P(540, 262))
        mol0 = molecule_m(0, 0, 22).move_to(caps.get_left() + LEFT * px(70))
        self.show(T.word(k, "կապսաիցին"), caps, mol0, what="capsaicin")
        self.play_at(T.word(k, "նյարդեր"), ShowPassingFlash(curve(self.tg["path"], YELLOW, 22).set_z_index(3),
                                                              time_width=0.5), run_time=0.9, what="the nerve")
        rec = VGroup(lab(W_RECEPTOR, 40, INK, 850).move_to(P(360, 1110)),
                     Line(P(360, 1082), P(360, 1036), stroke_color=INK, stroke_width=sw(5))).set_z_index(Z_TEXT)
        self.show(T.word(k, "ընկալիչները"), rec, what="receptor label")
        # heat: 43 °C opens it
        self.ramp(T.word(k, "տաքությունը"), temp=43.0, run_time=1.2, what="heat to 43")
        self.ramp(self.now, gate=1.0, run_time=0.35, what="gate opens", sfx="ding", sfx_when="end")
        self.pulse(self.now, run_time=0.45, what="pulse heat")
        self.ramp(self.now, gate=0.0, temp=37.0, run_time=0.35, what="reset")
        # «Նոբելյան մրցանակ»: a medal by the receptor, the source pill with a medal
        med = VGroup(medal_m(470, 560, 58), lab(W_NOBEL, 36, INK, 850).move_to(P(470, 655))).set_z_index(Z_TEXT - 2)
        self.play_at(T.word(k, "Նոբելյան"), FadeIn(med, scale=0.5, rate_func=rate_functions.ease_out_back), run_time=0.45,
                     what="Nobel medal", sfx="chime", sfx_when="end")
        self.set_src(self.now, SRC_NOBEL, kind="medal")
        # capsaicin: opens it at 37 °C
        mols = VGroup(*[molecule_m(x, y, 22, a) for x, y, a in ((-60, 760, 0.3), (-80, 860, -0.2), (-40, 930, 0.1))])
        mols.set_z_index(3)
        self.add(mols)
        self.play_at(T.word(k, "Կապսաիցինը"), mols[0].animate.move_to(P(360, 900)), mols[1].animate.move_to(P(250, 870)),
                     mols[2].animate.move_to(P(470, 880)), FadeOut(med), run_time=0.9, what="molecules drift in")
        self.drop(med)
        self.ramp(T.word(k, "բացում"), gate=1.0, run_time=0.4, what="gate opens cold",
                  extra=(mols[0].animate.move_to(P(360, 975)).scale(0.8),), sfx="ding", sfx_when="end")
        self.ramp(T.word(k, "ուղեղը") - 0.3, burn=1.0, run_time=0.4, what="nerve burns")
        self.pulse(T.word(k, "ստանում"), run_time=0.6, what="pulse capsaicin")
        b = self.tg["brain"]
        bub = VGroup(speech_bubble(380, 400, 780, 476, (760, 530)), lab(W_BURNING, 48, PEPPER, 900).move_to(P(580, 438)))
        bub.set_z_index(Z_TEXT)
        fl = VGroup(flame_m(830, 420, 60), flame_m(900, 396, 80), flame_m(970, 420, 56)).set_z_index(5)
        self.play_at(T.word(k, "Այրվում"), FadeIn(bub, shift=UP * px(10)), FadeIn(fl, scale=0.5),
                     b.face_to("ouch"), run_time=0.45, what="burning!")
        self.rec_extra = (caps, mol0, rec, mols, bub, fl)
        # «Մարմինն արձագանքում է»: back to the face; sweat, tears; the thermometer stays at 37 °C
        def back():
            self.drop(*[self.tg[k_] for k_ in self.TONGUE_ORDER if k_ != "path"], *self.rec_extra)
            self.head = hook_head(red=True).move_to(P(560, 820))
            self.hx = head_extras((560, 820), HEAD_S)
            self.add(self.head, self.hx["sweat"], self.hx["tears"])
            self.th2 = VGroup(*thermo_m(150, 560, 900, 37.0)).set_z_index(2)
            self.add(self.th2)

        self.cut(T.word(k, "Մարմինն") - 0.2, back, zoom=0.6, settle=0.85, run_out=0.35, run_in=0.4, what="out to the face")
        drips = VGroup(*[m.copy() for m in self.hx["sweat"]] + [m.copy() for m in self.hx["tears"]])
        self.play_at(T.word(k, "քրտնում"), *[d.animate.shift(DOWN * px(70)).set_opacity(0) for d in drips],
                     run_time=1.2, what="drips", rate_func=rate_functions.ease_in_quad)
        self.drop(drips)
        t37 = lab("37°C", 54, INK, 900).move_to(P(150, 1010))
        ok = check_mark(70, GREEN, 13).move_to(P(250, 1010)).set_z_index(Z_TEXT)
        self.show(T.word(k, "ոչինչ"), t37, run_time=0.3, what="37")
        self.play_at(T.word(k, "այրվում"), Create(ok), run_time=0.4, what="nothing burns", sfx="ding", sfx_when="end")
        self.face_extra = (self.th2, t37, ok)

    # ---- 3. weapon: capsaicin keeps mammals away; birds spread the seeds and do not feel it
    def bush_set(self):
        g = {}
        g["ground"] = VGroup(rrect(-40, 1100, 1120, 1190, mix(GREEN, PANEL, 0.55), None, radius_px=0),
                             Line(P(-40, 1100), P(1120, 1100), stroke_color=INK, stroke_width=sw(5))).set_z_index(-10)
        stem = VGroup(curve([(540, 1100), (536, 960), (548, 820)], LEAF, 18), curve([(538, 990), (460, 900)], LEAF, 12),
                      curve([(542, 940), (630, 860)], LEAF, 12))
        stem_o = VGroup(*[s.copy().set_stroke(INK, width=s.get_stroke_width() + sw(6)) for s in stem])
        leaves = VGroup(*[blob([(0, -0.5), (0.35, -0.1), (0.2, 0.35), (-0.2, 0.35), (-0.35, -0.1)], s, x, y, GREEN)
                          for x, y, s in ((548, 800, 120), (450, 880, 110), (640, 840, 110), (500, 780, 90),
                                          (600, 770, 90), (420, 820, 80), (680, 900, 80))])
        g["bush"] = VGroup(stem_o, stem, leaves).set_z_index(-6)
        peps = VGroup(chili_m(470, 900, 500, 1010, -0.15, 42, line_px=4.5),
                      chili_m(600, 880, 590, 990, 0.15, 42, line_px=4.5),
                      chili_m(520, 830, 520, 940, 0.12, 38, line_px=4.5),
                      chili_m(660, 940, 680, 1040, -0.1, 38, line_px=4.5),
                      chili_m(420, 860, 400, 960, 0.15, 36, line_px=4.5))
        g["peppers"] = peps.set_z_index(-4)
        for key in ("bush", "peppers"):
            g[key].scale(1.35, about_point=P(540, 1100))
        return g

    def weapon(self):
        T, k = self.T, "weapon"
        st = self.st

        def swap():
            self.drop(self.head, *self.hx.values(), *self.face_extra)
            self.bush = self.bush_set()
            for key in ("ground", "bush", "peppers"):
                self.add(self.bush[key])

        self.soft_cut(T.start(k), swap, y0=380, what="to the bush")
        self.set_src(T.word(k, "Որ"), SRC_SEEDS)
        # «թռչունները»: the bird flies in and lands on the right; «կաթնասունները»: the mouse comes and backs off
        bird = Bird(st, 1200, 640, 1.3, -1)
        self.add(bird)
        l_b = lab(W_BIRD, 42, INK, 850).move_to(P(930, 1150))
        bird.flapping = 1.0
        self.tween(T.word(k, "թռչունները") - 0.3, lambda a: setattr(bird, "x", 1200 - 260 * a) or setattr(bird, "y", 640 + 380 * a),
                   run_time=0.8, what="bird flies in", extra=(FadeIn(l_b),))
        bird.flapping = 0.0
        mouse = mouse_m(120, 1100, 1.3, 1).set_z_index(2)
        l_m = lab(W_RODENT, 42, INK, 850).move_to(P(150, 1150))
        self.add(mouse.shift(LEFT * px(300)))
        self.play_at(T.word(k, "կաթնասունները") - 0.5, mouse.animate.shift(RIGHT * px(500)), FadeIn(l_m),
                     run_time=0.8, what="mouse comes")
        jolt = zigzag((420, 1000), (360, 940), n=4, amp=12).set_z_index(5)
        self.play(Create(jolt), mouse.animate.shift(LEFT * px(170)), run_time=0.35,
                  rate_func=rate_functions.ease_out_back)
        self.sfx("swish", at=self.now - 0.35)
        self.play(FadeOut(jolt), run_time=0.25)
        self.drop(jolt)
        # seeds through a rodent: no sprout
        seeds = VGroup(*[blob(TEAR, 28, x, 560, CRACKER, INK, 3.5).rotate(0.6 * i) for i, x in enumerate((95, 150, 205))])
        box = rrect(40, 470, 300, 640, PANEL, INK, radius_px=24)
        xm = cross_mark(64, PEPPER, 13).move_to(P(250, 515))
        inset = VGroup(box, seeds, xm).set_z_index(Z_TEXT - 2)
        self.play_at(T.word(k, "սերմերը", nth=1), FadeIn(VGroup(box, seeds)), run_time=0.35, what="seed inset")
        self.play_at(T.word(k, "ծլում"), Create(xm), run_time=0.3, what="no sprout")
        # «սերմերն»: the bird hops to a pepper and eats it; «տանում»: flies off, a seed falls far away and sprouts
        target = self.bush["peppers"][3]
        self.tween(T.word(k, "սերմերն"), lambda a: setattr(bird, "x", 940 - 72 * a) or
                   setattr(bird, "y", 1020 - 66 * a - 40 * np.sin(a * PI)), run_time=0.4, what="bird hops")
        self.tween(self.now, lambda a: setattr(bird, "peck", np.sin(a * PI)), run_time=0.45, what="peck",
                   extra=(FadeOut(target, scale=0.4),))
        self.drop(target)
        bird.flapping = 1.0
        bird.facing = 1
        self.tween(T.word(k, "տանում"), lambda a: setattr(bird, "x", 868 + 192 * a) or setattr(bird, "y", 954 - 404 * a),
                   run_time=0.9, what="bird flies off")
        seed = blob(TEAR, 18, 960, 640, CRACKER, INK, 3).set_z_index(3)
        self.add(seed)
        sprout = VGroup(curve([(960, 1100), (958, 1050), (962, 1010)], LEAF, 9),
                        blob([(0, -0.5), (0.4, -0.1), (0.1, 0.3), (-0.1, 0.1)], 46, 990, 1000, GREEN, INK, 4),
                        blob([(0, -0.5), (-0.4, -0.1), (-0.1, 0.3), (0.1, 0.1)], 46, 932, 1004, GREEN, INK, 4)).set_z_index(1)
        self.play_at(self.now, seed.animate.move_to(P(960, 1094)), run_time=0.4, rate_func=rate_functions.ease_in_quad,
                     what="seed falls")
        self.play(GrowFromPoint(sprout, P(960, 1100)), FadeOut(seed), run_time=0.4)
        self.sfx("chime", at=self.now - 0.2)
        self.drop(seed)
        bird.flapping = 0.0
        bird.facing = -1
        # «Եվ»: the bird lands on the bush; its receptor ignores capsaicin
        panel = rrect(620, 400, 1040, 600, PANEL, INK, radius_px=26).set_z_index(Z_TEXT - 3)
        pl = lab(W_BIRD_REC, 36, INK, 850).move_to(P(830, 436))
        bgate = VGroup(*gate_m(830, 528, 0.0, 0.62)).set_z_index(Z_TEXT - 2)
        bmem = Line(P(680, 528), P(980, 528), stroke_color=TONGUE_D, stroke_width=sw(8)).set_z_index(Z_TEXT - 2.5)
        self.tween(T.word(k, "Եվ"), lambda a: setattr(bird, "x", 1060 - 293 * a) or setattr(bird, "y", 550 + 329 * a),
                   run_time=0.7, what="bird lands, its receptor",
                   extra=(FadeIn(panel), FadeIn(pl), FadeIn(bmem), FadeIn(bgate), FadeOut(inset)))
        self.drop(inset)
        m1 = molecule_m(700, 480, 16, 0.4).set_z_index(Z_TEXT - 1)
        self.add(m1)
        self.play_at(T.word(k, "կապսաիցինը"), m1.animate.move_to(P(815, 515)), run_time=0.45, what="molecule in")
        self.play(m1.animate.move_to(P(700, 470)).set_opacity(0), run_time=0.45, rate_func=rate_functions.ease_out_quad)
        self.drop(m1)
        shut = VGroup(check_mark(56, GREEN, 11).move_to(P(980, 470))).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "զգում"), Create(shut[0]), pop(bgate, 1.12), run_time=0.4, what="it stays shut",
                     sfx="ding", sfx_when="end")
        # «ամենակծու պղպեղն ուտում են հանգիստ»: the bird eats another one
        tgt = self.bush["peppers"][1]
        self.tween(T.word(k, "ուտում"), lambda a: setattr(bird, "peck", np.sin(a * PI)), run_time=0.5, what="peck 2",
                   extra=(FadeOut(tgt, scale=0.4),))
        self.drop(tgt)
        self.wpn_extra = (mouse, l_m, bird, l_b, sprout, panel, pl, bgate, bmem, shut)

    # ---- 4. humans: we learn to like it; rats fed chili for 11 months never did; two pet chimpanzees did
    def humans(self):
        T, k = self.T, "humans"
        st = self.st

        def swap():
            self.drop(*[self.bush[key] for key in ("ground", "bush", "peppers")], *self.wpn_extra)
            self.h2 = Head(360, hair=HAIR, style="messy", face="flat").move_to(P(700, 780))
            self.add(self.h2)
            self.steps = VGroup(chili_m(130, 520, 200, 620, 0.1, 44, line_px=5),
                                chili_m(130, 700, 220, 840, 0.12, 62, line_px=5.5),
                                chili_m(130, 900, 250, 1100, 0.14, 84, line_px=6)).set_z_index(2)
            self.add(self.steps)

        self.soft_cut(T.start(k), swap, y0=380, what="to the learner")
        self.set_src(self.now, None)
        h = self.h2
        mouth = P(700, 852)
        faces = (("ouch", RED_SKIN), ("worried", WARM_SKIN), ("yum", WARM_SKIN))
        cues = (T.word(k, "առաջին"), T.word(k, "սովորում"), T.word(k, "քիչ-քիչ"))
        hrt = heart_m(900, 600, 90).set_z_index(5)
        for i, (t, (face, skin)) in enumerate(zip(cues, faces)):
            pep = self.steps[i]
            self.play_at(t, pep.animate.move_to(mouth).scale(0.5).set_opacity(0), run_time=0.4, what=f"taste {i}")
            extra = [FadeIn(hrt, scale=0.4, rate_func=rate_functions.ease_out_back)] if i == 2 else []
            self.play(h.skin_to(skin, face=face), *extra, run_time=0.4)

        # the rat in its cage
        def to_cage():
            self.drop(h, self.steps, hrt)
            g = VGroup()
            g.add(rrect(160, 520, 920, 1120, mix(FAINT, PANEL, 0.6), INK, radius_px=20))
            g.add(*[Line(P(x, 528), P(x, 1112), stroke_color=DIM, stroke_width=sw(5)) for x in range(220, 900, 60)])
            g.add(rrect(160, 1060, 920, 1120, mix(FAINT, DIM, 0.3), INK, radius_px=12))
            self.cage = g.set_z_index(-4)
            bowl = VGroup(poly([(560, 1000), (760, 1000), (735, 1060), (585, 1060)], PANEL, INK, line_px=5),
                          chili_m(615, 985, 705, 975, -0.25, 34, line_px=4)).set_z_index(1)
            self.bowl = bowl
            self.rat = mouse_m(360, 1060, 1.25, -1, FUR_D, tail=1.3).set_z_index(2)
            self.add(self.cage, self.bowl, self.rat)

        self.soft_cut(T.word(k, "Մի") - 0.3, to_cage, y0=380, what="to the cage")
        self.set_src(self.now, SRC_ANIMALS)

        def month(v):
            return chip(f"{v} {W_MONTH}", PANEL, INK, size=50).move_to(P(540, 455))

        mchip = month(1).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "ծնվելուց"), FadeIn(mchip), run_time=0.3, what="month chip")
        last = [1]

        def tick_month(a):
            v = 1 + int(round(10 * a))
            if v != last[0]:
                last[0] = v
                mchip.become(month(v).set_z_index(Z_TEXT))
                self.rat.become(mouse_m(360 + (40 if v % 2 else 0), 1060, 1.25, -1 if v % 2 else 1, FUR_D,
                                        tail=1.3).set_z_index(2))

        self.tween(T.word(k, "11") - 0.6, tick_month, run_time=2.4, rate_func=linear, what="11 months")
        self.rat.become(mouse_m(330, 1060, 1.25, -1, FUR_D, tail=1.3).set_z_index(2))
        xm = cross_mark(80, PEPPER, 14).move_to(P(660, 900)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "չսիրեցին"), Create(xm), pop(self.bowl, 1.1), run_time=0.45, what="never liked it",
                     sfx="thud", sfx_when="end")

        # two pet chimpanzees and their caretaker
        def to_chimps():
            self.drop(self.cage, self.bowl, self.rat, xm, mchip)
            self.chimps = VGroup(chimp_m(250, 800, 1.15), chimp_m(520, 870, 1.0)).set_z_index(1)
            self.keeper = ShirtPerson(height_px=620, pose=dict(POSES["stand"], la=1.25, le=0.2, lean=-0.06), outfit="casual",
                                 face="smile", hair=HAIR).place(P(870, 1170))
            self.keeper.set_z_index(0)
            hp_ = self.keeper.hand_point("l")
            self.crk = cracker_m(hp_[0] * PX + 540 - 30, 960 - hp_[1] * PX, 3, 76).set_z_index(3)
            self.add(self.chimps, self.keeper, self.crk)
            self.keeper.idle()

        self.soft_cut(T.word(k, "Կծուն") - 0.2, to_chimps, y0=430, what="to the chimpanzees")
        hearts = VGroup(heart_m(250, 620, 80), heart_m(520, 710, 70)).set_z_index(5)
        self.play_at(T.word(k, "ընտանի"), LaggedStart(*[FadeIn(hh, scale=0.4, rate_func=rate_functions.ease_out_back)
                                                         for hh in hearts], lag_ratio=0.3),
                     run_time=0.6, what="hearts", sfx="ding", sfx_when="end")
        self.hum_extra = (self.chimps, self.keeper, self.crk, hearts)

    # ---- 5. masochism: the roller coaster (the body's alarm, the calm brain: excitement without danger); chili is the same
    def masochism(self):
        T, k = self.T, "masochism"
        st = self.st
        st.update(alarm=0.0, beat=0.0)

        def swap():
            self.drop(*self.hum_extra)
            self.prs = ShirtPerson(height_px=560, pose="stand", outfit="casual", face="ouch", hair=HAIR, skin=RED_SKIN
                              ).place(P(300, 1170))
            self.prs.idle(blink=True)
            self.mind = Brain(width_px=340, pose="think", face="think").place(P(790, 1150))
            self.mind.idle()
            self.add(self.prs, self.mind)

        self.soft_cut(T.start(k), swap, y0=380, what="to the question")
        self.set_src(self.now, None)
        tt = lab(W_MASO, 84, INK, 900).move_to(P(540, 255))
        ttl = VGroup(hilite(tt, MINT), tt)  # the hook's title style (Noto 900 on a highlighter), not Glazz
        self.play_at(T.word(k, "անվնաս"), FadeIn(ttl, shift=UP * px(12)), run_time=0.5, what="title")
        self.set_src(T.word(k, "մազոխիզմ"), SRC_ROZIN80)

        # «Ամերիկյան ատրակցիոնում»: the coaster; the alarm on the left, the calm brain on the right
        pts = [(30, 830), (180, 730), (300, 770), (450, 1120), (620, 1160), (1100, 1160)]
        track = coaster_track(pts).set_z_index(-2)
        path = curve(pts, INK, 1)
        cart = cart_m(path.point_from_proportion(0.18), -0.5, 0.85).set_z_index(2)

        def to_coaster():
            self.drop(self.prs, self.mind)
            self.add(track, cart)

        self.soft_cut(T.word(k, "Ամերիկյան") - 0.3, to_coaster, y0=380, what="to the coaster")

        def ride(m, a):
            s_ = 0.18 + 0.5 * a
            pt = path.point_from_proportion(s_)
            pt2 = path.point_from_proportion(min(1.0, s_ + 0.01))
            m.become(cart_m(pt, np.arctan2(pt2[1] - pt[1], pt2[0] - pt[0]), 0.85).set_z_index(2))

        self.play_at(T.word(k, "ատրակցիոնում"), UpdateFromAlphaFunc(cart, ride, rate_func=rate_functions.ease_in_quad),
                     run_time=0.85, what="the drop", sfx="whoosh", sfx_when="mid")
        sir = VGroup()

        def place_sir(m):  # the updater redraws it every frame, so its fade-in lives here too
            g = st["alarm"] * (0.5 + 0.5 * np.sin(st["t"] * 12))
            new = siren_m(220, 520, 0.8, g)
            if st["alarm"] < 0.999:
                new.set_opacity(st["alarm"])
            sync_parts(m, list(new.submobjects), 4)

        place_sir(sir)
        sir.add_updater(place_sir)
        self.add(sir)
        hrt = VGroup()

        def place_hrt(m):
            k_ = 1 + 0.18 * max(0.0, np.sin(st["t"] * 11))
            new = heart_m(380, 520, 70 * k_, PEPPER)
            if st["beat"] < 0.999:
                new.set_opacity(st["beat"])
            sync_parts(m, [new], 4)

        place_hrt(hrt)
        hrt.add_updater(place_hrt)
        self.add(hrt)
        l_body = lab(W_BODY, 40, PEPPER, 850).move_to(P(300, 620))
        self.ramp(T.word(k, "ահազանգում"), alarm=1.0, run_time=0.4, what="alarm", extra=(FadeIn(l_body),))
        self.ramp(T.word(k, "սիրտն"), beat=1.0, run_time=0.3, what="heart")
        mind = Brain(width_px=230, pose="hips", face="smile", legs=False).place(P(830, 700))
        mind.idle()
        l_mind = lab(W_MIND, 40, GREEN, 850).move_to(P(830, 735))
        self.play_at(T.word(k, "ուղեղը"), FadeIn(mind), FadeIn(l_mind), run_time=0.4, what="calm brain")
        ok = check_mark(70, GREEN, 13).move_to(P(985, 470)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "չկա"), Create(ok), run_time=0.35, what="no danger", sfx="ding", sfx_when="end")
        thrill = chip(W_THRILL, mix(YELLOW, PANEL, 0.5), INK, size=44).move_to(P(700, 900))
        self.play_at(T.word(k, "հուզմունք"), FadeIn(thrill, scale=0.8, rate_func=rate_functions.ease_out_back),
                     run_time=0.45, what="excitement without danger")

        # «Կծուն նույնն է»: the chili eater, red and happy; the alarm is a fake
        def to_chili():
            self.drop(track, cart, hrt, l_body, mind, l_mind, ok, thrill)
            st["alarm"] = 1.0
            self.prs = ShirtPerson(height_px=600, pose="belly", outfit="casual", face="yum", hair=HAIR, skin=RED_SKIN
                              ).place(P(620, 1170))
            self.prs.idle(blink=True)
            self.pep3 = chili_m(820, 640, 920, 860, 0.15, 80).set_z_index(1)
            self.add(self.prs, self.pep3)

        self.soft_cut(T.word(k, "Կծուն") - 0.25, to_chili, y0=380, what="chili is the same")
        fake = chip(W_FAKE, PANEL, PEPPER, size=36, line=PEPPER).move_to(P(220, 470)).rotate(0.12)
        self.play_at(T.word(k, "այրվում", nth=1), FadeIn(fake, scale=1.3), run_time=0.35, what="fake alarm",
                     sfx="thud", sfx_when="end")
        self.maso_extra = (ttl, sir, fake, self.prs, self.pep3)

    # ---- 6. evidence: likers still feel the burn; the crackers: the favourite is just below the unpleasant one
    def evidence(self):
        T, k = self.T, "evidence"

        def swap():
            self.drop(*self.maso_extra)
            self.prs = ShirtPerson(height_px=620, pose="belly", outfit="casual", face="yum", hair=HAIR, skin=RED_SKIN
                              ).place(P(540, 1170))
            self.prs.idle(blink=True)
            self.hx = head_extras_person(self.prs)
            self.add(self.prs, self.hx)

        self.soft_cut(T.start(k), swap, y0=150, what="to the liker")
        self.set_src(self.now, SRC_EVID)
        hrt = heart_m(760, 520, 100).set_z_index(5)
        drips = VGroup(*[m.copy() for m in self.hx])
        self.play_at(T.word(k, "անզգա"), *[d.animate.shift(DOWN * px(80)).set_opacity(0) for d in drips],
                     self.prs.face_to("ouch"), run_time=1.0, what="still burns", rate_func=rate_functions.ease_in_quad)
        self.drop(drips)
        self.play_at(T.word(k, "զգում"), FadeIn(hrt, shift=UP * px(10)), self.prs.face_to("yum"), run_time=0.4,
                     what="feels it and likes it")
        self.play_at(T.word(k, "սիրում"), pop(hrt, 1.25), run_time=0.45, what="likes")

        # the crackers
        xs = [120 + 140 * i for i in range(7)]
        crk = VGroup(*[cracker_m(x, 1080, i + 1) for i, x in enumerate(xs)]).set_z_index(2)

        def to_crackers():
            self.drop(self.prs, self.hx, hrt)

        self.soft_cut(T.word(k, "Իսկ") - 0.35, to_crackers, y0=420, what="to the crackers")
        flags = VGroup(chip(W_MEX, PANEL, INK, size=38).move_to(P(380, 470)),
                       chip(W_USA, PANEL, INK, size=38).move_to(P(700, 470)))
        self.show(T.word(k, "Մեքսիկայում"), flags[0], what="Mexico")
        self.show(T.word(k, "Նահանգներում"), flags[1], what="USA")
        self.play_at(T.word(k, "ավելի"), LaggedStart(*[FadeIn(c, shift=UP * px(20)) for c in crk], lag_ratio=0.25),
                     run_time=1.4, what="crackers")
        # the axis and the curve (a schematic)
        X0, X1, YB, YT = 60, 1020, 960, 560
        axis = VGroup(Line(P(X0, YB), P(X1, YB), stroke_color=DIM, stroke_width=sw(5)),
                      Arrow(P(X0, YB + 10), P(X0, YT - 40), buff=0, stroke_color=DIM, stroke_width=sw(5),
                            max_tip_length_to_length_ratio=0.08)).set_z_index(0)
        ylab = lab(W_LIKE, 34, DIM, 750).rotate(PI / 2).move_to(P(X0 - 0, (YB + YT) / 2)).shift(LEFT * px(26))
        sch = tag(W_SCHEMA).move_to(P(900, 590))
        peak_i = 4

        def yv(x):
            u = (x - xs[0]) / (xs[peak_i] - xs[0])
            if x <= xs[peak_i] + 30:
                return YB - 60 - 300 * np.sin(min(1.0, max(0.0, u)) * PI / 2) ** 1.3
            v = (x - xs[peak_i] - 30) / 60
            return YB - 360 + 400 * smooth01(v)

        pts = [(x, yv(x)) for x in np.linspace(xs[0] - 40, xs[-1] + 30, 80)]
        good = [(x, y) for x, y in pts if x <= xs[peak_i] + 30]
        bad = [(x, y) for x, y in pts if x >= xs[peak_i] + 24]
        cg = curve(good, INK, 9).set_z_index(3)
        cb = curve(bad, PEPPER, 9).set_z_index(3)
        cb_clip = cb
        self.play_at(T.word(k, "Շատերի") - 0.3, FadeIn(axis), FadeIn(ylab), FadeIn(sch), FadeOut(flags), run_time=0.35,
                     what="axis")
        self.drop(flags)
        self.play_at(T.word(k, "ամենասիրելին"), Create(cg), run_time=0.75, rate_func=linear, what="curve rises")
        ring = Circle(radius=px(78), stroke_color=YELLOW, stroke_width=sw(14)).move_to(P(xs[peak_i], 1080)).set_z_index(1)
        hrt2 = heart_m(xs[peak_i], YB - 440, 80).set_z_index(5)
        self.play_at(T.word(k, "այն", nth=1), Create(ring), FadeIn(hrt2, scale=0.4, rate_func=rate_functions.ease_out_back),
                     run_time=0.45, what="favourite", sfx="ding", sfx_when="end")
        bad_l = lab(W_BAD, 44, PEPPER, 900).move_to(P(xs[-1] - 40, YB - 40))
        cover = VGroup(*[rrect(x - 56, 1024, x + 56, 1136, PEPPER, None, radius_px=14, opacity=0.25) for x in xs[5:]]).set_z_index(3)
        self.play_at(T.word(k, "տհաճից"), Create(cb_clip), FadeIn(bad_l), FadeIn(cover), run_time=0.6, what="the cliff")
        self.ev_extra = (crk, axis, ylab, sch, cg, cb, ring, hrt2, bad_l, cover)

    # ---- 7. doubt: genes and the taste for intense sensations; who will like it
    def doubt(self):
        T, k = self.T, "doubt"
        st = self.st
        st.update(dna=0.0)

        # endorphins: the brain's own painkillers; not measured well, and the rats never came to like chili
        def swap():
            self.drop(*self.ev_extra)
            self.endo = Brain(width_px=300, pose="cheer", face="yum").place(P(330, 1120))
            self.endo.idle()
            sp = VGroup()

            def place_sp(m):
                parts = []
                for i in range(9):
                    pr = (st["t"] * 0.32 + i / 9) % 1.0
                    ang = -PI / 2 + (i - 4) * 0.33
                    r = 150 + 260 * pr
                    a = st["endo"] * smooth01(pr / 0.15) * (1 - smooth01((pr - 0.7) / 0.3))
                    parts.append(sparkle_m(330 + r * np.cos(ang) * 1.2, 900 + r * np.sin(ang) * 0.9, 26).set_opacity(a))
                sync_parts(m, parts, 3)

            st["endo"] = 0.0
            place_sp(sp)
            sp.add_updater(place_sp)
            self.sp = sp
            self.add(self.endo, sp)

        self.soft_cut(T.start(k) - 0.3, swap, y0=420, what="to the endorphins")
        self.set_src(self.now, SRC_DOUBT)
        endo_l = chip(W_ENDO, mix(YELLOW, PANEL, 0.5), INK, size=40).move_to(P(540, 470))
        self.ramp(T.word(k, "էնդորֆիններ"), endo=1.0, run_time=0.6, what="endorphins", extra=(FadeIn(endo_l),))
        qm = lab("?", 120, INK, 900).move_to(P(560, 720))
        self.play_at(T.word(k, "Միգուցե"), FadeIn(qm, scale=0.4, rate_func=rate_functions.ease_out_back), run_time=0.4,
                     what="maybe")
        card_ = rrect(600, 640, 1040, 960, PANEL, INK, radius_px=26).set_z_index(Z_TEXT - 3)
        rat = mouse_m(720, 920, 0.95, -1, FUR_D, tail=1.2).set_z_index(Z_TEXT - 2)
        bowl = VGroup(poly([(840, 870), (980, 870), (962, 916), (858, 916)], PANEL, INK, line_px=4),
                      chili_m(870, 860, 940, 852, -0.25, 26, line_px=3.5)).set_z_index(Z_TEXT - 2)
        xr = cross_mark(70, PEPPER, 13).move_to(P(910, 760)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "առնետներն"), FadeIn(VGroup(card_, rat, bowl), shift=LEFT * px(20)), run_time=0.4,
                     what="the rats")
        self.play(Create(xr), run_time=0.3)
        self.sfx("thud", at=self.now)
        endo_set = (self.endo, self.sp, endo_l, qm, card_, rat, bowl, xr)

        def to_question():
            self.drop(*endo_set)

        self.soft_cut(T.word(k, "Իսկ") - 0.3, to_question, y0=420, what="to the question")
        q = lab("?", 220, INK, 900).move_to(P(540, 780))
        self.play_at(T.word(k, "արդյո՞ք"), FadeIn(q, scale=0.4, rate_func=rate_functions.ease_out_back), run_time=0.45,
                     what="question")
        no = cross_mark(110, PEPPER, 18).move_to(P(700, 700)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "Ոչ"), Create(no), run_time=0.3, what="no", sfx="thud", sfx_when="end")

        def to_twins():
            self.drop(q, no)
            self.tw = VGroup(ShirtPerson(height_px=470, pose="stand", outfit="casual", face="smile", hair=HAIR).place(P(250, 1000)),
                             ShirtPerson(height_px=470, pose="stand", outfit="casual", face="smile", hair=HAIR).place(P(830, 1000)))
            for p_ in self.tw:
                p_.idle(blink=True)
            hel = VGroup()

            def place_hel(m):
                sync_parts(m, list(dna_m(540, 560, 960, st["t"] * 2.0).submobjects), 1)

            place_hel(hel)
            hel.add_updater(place_hel)
            self.hel = hel
            self.add(*self.tw, hel)

        self.soft_cut(T.word(k, "Երկվորյակների") - 0.2, to_twins, y0=420, what="to the twins")
        # the genes band 18-58% on a 0-100 scale
        BX0, BX1, BY = 120, 960, 1090
        track = rrect(BX0, BY - 26, BX1, BY + 26, PANEL, INK, radius_px=26).set_z_index(2)

        def bx(v):
            return BX0 + (BX1 - BX0) * v / 100

        band = rrect(bx(18), BY - 22, bx(58), BY + 22, TEAL, None, radius_px=10).set_z_index(3)
        ticks = VGroup(*[lab(t_, 30, DIM, 750).move_to(P(bx(v), BY + 54)) for v, t_ in ((0, "0"), (50, "50"), (100, "100%"))])
        gl = lab(W_GENES, 44, TEAL, 900).move_to(P(540, 1010))
        self.play_at(T.word(k, "տարբերությունների"), FadeIn(track), FadeIn(ticks), run_time=0.35, what="scale")
        self.play_at(T.word(k, "զգալի"), GrowFromEdge(band, LEFT), FadeIn(gl), run_time=0.7, what="genes band",
                     sfx="ding", sfx_when="end")

        # sensation seekers
        def to_seek():
            self.drop(*self.tw, self.hel, track, band, ticks, gl)
            pts = [(80, 760), (260, 620), (400, 660), (560, 1020), (760, 1060)]
            self.track2 = coaster_track(pts).set_z_index(-2)
            self.cart2 = cart_m(P(400, 660), -0.9, 0.95).set_z_index(2)
            self.pep2 = chili_m(800, 640, 900, 900, 0.15, 90).set_z_index(1)
            self.plus = lab("+", 120, INK, 900).move_to(P(730, 620))
            self.seek = chip(W_SEEK, PANEL, INK, size=44).move_to(P(540, 470))
            self.add(self.track2, self.cart2, self.pep2)

        self.soft_cut(T.word(k, "Եվ") - 0.2, to_seek, y0=420, what="to the seekers")
        self.show(T.word(k, "զգացողություններ"), self.seek, what="seekers")
        self.play_at(T.word(k, "ավելի"), FadeIn(self.plus, scale=0.4, rate_func=rate_functions.ease_out_back),
                     pop(self.pep2, 1.12), run_time=0.45, what="more chili")

        # what each explains: why we can like it / who will
        def to_cards():
            self.drop(self.track2, self.cart2, self.pep2, self.plus, self.seek)
            self.c1 = VGroup(rrect(40, 520, 530, 1000, PANEL, INK, radius_px=30),
                             lab(W_CAN, 34, INK, 900).move_to(P(285, 585))).set_z_index(1)
            self.c2 = VGroup(rrect(550, 520, 1040, 1000, PANEL, INK, radius_px=30),
                             lab(W_WHO, 34, INK, 900).move_to(P(795, 585))).set_z_index(1)
            self.add(self.c1, self.c2)

        self.soft_cut(T.word(k, "Անվնաս") - 0.2, to_cards, y0=420, what="to the two cards")
        m_chip = chip(W_MASO, mix(PINK, PANEL, 0.7), INK, size=40).move_to(P(285, 760))
        g_chip = chip(W_G, mix(TEAL, PANEL, 0.6), INK, size=46).move_to(P(795, 730))
        p_chip = chip(W_P, mix(YELLOW, PANEL, 0.4), INK, size=46).move_to(P(795, 860))
        self.play_at(T.word(k, "մազոխիզմը"), FadeIn(m_chip, shift=DOWN * px(16)), run_time=0.4, what="maso chip",
                     sfx="pop", sfx_when="end")
        self.play_at(T.word(k, "գեներից"), FadeIn(g_chip, shift=DOWN * px(16)), run_time=0.4, what="genes chip",
                     sfx="pop", sfx_when="end")
        self.play_at(T.word(k, "բնավորությունից"), FadeIn(p_chip, shift=DOWN * px(16)), run_time=0.4,
                     what="personality chip", sfx="pop", sfx_when="end")
        self.dbt_extra = (self.c1, self.c2, m_chip, g_chip, p_chip)

    # ---- the shawarma counter: frame 0 (burning=True) and the closing
    def counter_set(self, burning: bool = False) -> dict:
        g = {}
        g["wall"] = VGroup(rrect(-40, 400, 1120, 1190, mix(YELLOW, PANEL, 0.82), None, radius_px=0),
                           rrect(-40, 400, 1120, 470, mix(TEAL, PANEL, 0.45), INK, radius_px=0)).set_z_index(-20)
        logo = ImageMobject(str(LOGO))
        logo.set(width=px(330))
        board = rrect(455, 484, 815, 484 + 330 * logo.height / logo.width + 34, PANEL, INK, radius_px=18)
        logo.move_to(board.get_center())
        g["sign"] = Group(board, logo).set_z_index(-16)
        spit = VGroup(Line(P(1000, 520), P(1000, 960), stroke_color=INK, stroke_width=sw(9)),
                      poly([(940, 560), (1060, 560), (1040, 900), (960, 900)], MEAT, INK, line_px=5, radius_px=12),
                      *[curve([(950 + i * 4, 610 + 70 * i), (1050 - i * 4, 620 + 70 * i)], mix(MEAT, INK, 0.3), 4)
                        for i in range(4)]).set_z_index(-12)
        g["spit"] = spit
        cook = ShirtPerson(height_px=520, pose="stand", outfit="casual", face="smile", hair=INK, torso=PANEL, legs=False,
                      z=-10).place(P(790, 1150))
        cook.idle(blink=True)
        g["cook"] = cook
        g["counter"] = VGroup(rrect(380, 950, 1120, 1190, PANEL, INK, radius_px=0),
                              rrect(380, 950, 1120, 990, mix(PEPPER, PANEL, 0.2), INK, radius_px=0)).set_z_index(-5)
        g["wrap"] = VGroup(rrect(460, 900, 650, 950, LAVASH, INK, radius_px=24),
                           *[Line(P(490 + 40 * i, 905), P(480 + 40 * i, 945), stroke_color=mix(LAVASH, INK, 0.25),
                                  stroke_width=sw(3)) for i in range(4)]).set_z_index(-4)
        if burning:  # the hook's customer: pointing at the spit while he orders (the wrap comes on «Բայց»)
            cust = ShirtPerson(height_px=620, pose="point", outfit="casual", face="talk", hair=HAIR, z=-2).place(P(230, 1180))
        else:
            cust = ShirtPerson(height_px=620, pose="stand", outfit="casual", face="talk", hair=HAIR, z=-2).place(P(230, 1180))
        cust.idle(blink=True)
        g["cust"] = cust
        bub = VGroup(speech_bubble(50, 392, 430, 478, (230, 546)),
                     lab(W_ORDER, 42, INK, 900).move_to(P(240, 435))).set_z_index(Z_TEXT)
        g["bubble"] = bub
        if burning:
            k_ = cust.k
            c = cust.head_point(0, 0)
            cx, cy = c[0] * PX + 540, 960 - c[1] * PX
            g["drops"] = VGroup(drop_m(cx - 54 * k_, cy - 30 * k_, 30), drop_m(cx + 56 * k_, cy - 26 * k_, 26),
                                drop_m(cx - 14 * k_, cy + 2 * k_, 22), drop_m(cx + 14 * k_, cy + 2 * k_, 22)).set_z_index(6)
        return g

    COUNTER_ORDER = ["wall", "sign", "spit", "cook", "counter", "wrap", "cust", "drops", "bubble"]

    def flakes(self) -> VGroup:
        return VGroup(*[Ellipse(width=px(22), height=px(14), fill_color=PEPPER, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(2.5)).move_to(P(580 + dx, 740 + dy))
                        for dx, dy in ((-20, 0), (10, -14), (30, 10), (-4, 24), (22, 36), (-30, 40))]).set_z_index(4)

    # ---- 8. closing: back at the counter (the end loops into the start); the order is a false alarm
    def closing(self):
        T, k = self.T, "closing"

        def swap():
            self.drop(*self.dbt_extra)
            self.set_src_now(None)
            self.ct = self.counter_set(burning=False)
            for key in self.COUNTER_ORDER:
                if key in self.ct and key != "bubble":
                    self.add(self.ct[key])

        self.soft_cut(T.start(k), swap, y0=150, what="to the shawarma counter")
        bub = self.ct["bubble"]
        self.play_at(T.word(k, "Կծու"), FadeIn(bub, shift=UP * px(10)), run_time=0.35, what="order")
        cook = self.ct["cook"]
        self.play_at(T.word(k, "իմացիր"), cook.pose_to(dict(POSES["stand"], la=1.3, le=0.3, lean=-0.08)), run_time=0.4,
                     what="cook reaches")
        flakes = self.flakes()
        self.add(flakes)
        self.play_at(T.word(k, "պատվիրում"), *[f_.animate.shift(DOWN * px(150 + 8 * i)) for i, f_ in enumerate(flakes)],
                     run_time=0.6, rate_func=rate_functions.ease_in_quad, what="chili on the wrap")
        sir = siren_m(555, 836, 0.7, 1.0).set_z_index(5)
        fake = chip(W_FAKE, PANEL, PEPPER, size=36, line=PEPPER).move_to(P(555, 735))
        self.play_at(T.word(k, "կեղծ"), FadeIn(sir, scale=0.5, rate_func=rate_functions.ease_out_back), FadeIn(fake),
                     FadeOut(bub), run_time=0.45, what="fake alarm", sfx="ding", sfx_when="end")
        self.drop(bub)
        end = two_lines(*W_END, size1=62, size2=58, y1=226, y2=316, bar=PEPPER_HI)
        self.play_at(T.word(k, "Պղպեղի"), FadeIn(end[0], shift=UP * px(12)), run_time=0.4, what="end 1")
        self.play_at(T.word(k, "որ"), FadeIn(end[1]), FadeIn(end[2]), self.ct["cust"].face_to("yum"),
                     run_time=0.45, what="end 2")

        def to_frame0():
            self.drop_counter()
            self.drop(flakes, sir, fake, end)
            self.add_frame0()

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6)

    def set_src_now(self, text):
        if self.src is not None:
            self.drop(self.src)
        self.src = src_pill(text) if text else None
        if self.src is not None:
            self.add(self.src)


def head_extras_person(p: Person) -> VGroup:
    """Sweat and two tears on a standing Person's face (a liker who still feels the burn)."""
    c = p.head_point(0, 0)
    cx, cy = c[0] * PX + 540, 960 - c[1] * PX
    k = p.k
    return VGroup(drop_m(cx - 58 * k, cy - 34 * k, 34), drop_m(cx + 60 * k, cy - 28 * k, 28),
                  drop_m(cx - 15 * k, cy + 4 * k, 24), drop_m(cx + 15 * k, cy + 4 * k, 24)).set_z_index(6)
