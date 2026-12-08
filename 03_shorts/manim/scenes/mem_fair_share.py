"""Fair share Short (03_shorts/mem_fair_share): the picture, timed from mem_fair_share/build/timeline.json
(DECISIONS #42, #44). Fourth of five Shorts from chapter 2 (memory) of "The Idiot Brain": everyone's shares often add up
to more than 100%.

Three places: the students' table (hook, the end of `fix`, takeaway), a museum hall where teams squeeze hand grips
(`students`, `fix`) and a kitchen with a couple (`couples`, `not_bragging`); once the camera goes into the wife's head
(`why`), where the brain mascot runs two film strips. Facts and their checks: mem_fair_share/FACTS.md and PLAN.md.

Colours (one meaning each): teal = the real whole and the other person (the outlined 100% bar, the husband's mark, the
strip of his work); yellow = "mine" (blocks, the wife's mark, the strip of my work) and the highlighter; pink = what is
counted twice (what passes the 100% mark, the stretch between two marks); mint = furniture.

Render from 03_shorts/manim/, always through lock.py:
  python lock.py mem_fair_share-preview -- uv run manim --disable_caching -o mem_fair_share_preview scenes/mem_fair_share.py MemFairShare
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py mem_fair_share-final -- uv run manim --disable_caching -o mem_fair_share scenes/mem_fair_share.py MemFairShare
Runtime: see RUNTIME below (measured on the render box).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403  (KitScene, lab, chip, tag, two_lines, src_line, rrect, poly, curve, mix, pop ...)
from characters import FACES, HEAD_R, L_FORE, L_UPPER, NEUTRAL, POSES, Brain, Head, Person, _lerp  # noqa: E402

RUNTIME = "540x960 preview at 30 fps with the voice: about 14 min on the laptop (9.4 min on the 16-vCPU render box); a 15 fps try: about 5 min on the box (2026-12-07)"
ASSETS = SHORTS / "mem_fair_share" / "assets"
ICONS = ASSETS / "openmoji"
SRC_Y = 352

BROWN = mix(SKIN, INK, 0.55)
BLOND = mix(YELLOW, SKIN, 0.45)
TAN = mix(FAINT, BROWN, 0.45)
DARK = mix(INK, DIM, 0.45)
GREY = mix(FAINT, DIM, 0.45)
SILVER = mix(FAINT, PANEL, 0.3)
FILM = mix(INK, DIM, 0.25)

# ---------------------------------------------------------------- words on screen (linted: see the report)
W_TITLE = ("Բոլորի բաժինները միասին", "հաճախ 100%-ից շատ են")
W_WHOLE = "ամբողջ աշխատանքը"
W_339 = "339 մարդ"
W_T3, W_T6 = "3 հոգի", "6 հոգի"
W_MIN = "1 րոպե"
W_SUM = ("թիմի պատասխանների գումարը՝", "միջինում")
W_WIFE, W_HUSB = ("հիմնականում", "կինը"), ("հիմնականում", "ամուսինը")
W_37 = "37 ամուսնական զույգ"
W_Q = ("Ո՞վ է նախաճաշ սարքում", "Ո՞վ է աման լվանում", "Ո՞վ է աղբը թափում", "Ո՞վ է վեճերը սկսում")
W_27 = "27-ը 37-ից"
W_AVG = "բոլոր զույգերի միջինը"
W_16 = "միջինում՝ 16-ը 20-ից"
W_AVG_W, W_AVG_H = "կանանց միջինը", "ամուսինների միջինը"
W_ONLY = "միայն"
W_MINE, W_HIS = "իմ արածը", "նրա արածը"
W_MAYBE = "հնարավոր բացատրություն"
W_TERM = ("եսակենտրոն շեղում", "(egocentric bias)")
W_CTRL, W_OTHER = "հարցրին միայն իր բաժինը", "նախ՝ մյուսների բաժինը"
W_MEANS = "միջին թվեր"
W_STUDY = "այլ հետազոտություն"
W_DRAWN = "նկարազարդում"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "#2 Հիշողություն · «Ապուշ ուղեղը»"
W_END = ("Մարդիկ կարող են անկեղծորեն", "գերագնահատել իրենց բաժինը։", "Գուցե նաև դու")
SRC = {
    "museum": "Schroeder, Caruso & Epley, 2016 · փորձ 2՝ 339 մարդ",
    "couples": "Ross & Sicoly, 1979 · 37 զույգ, 20 գործ",
    "ross": "Ross & Sicoly, 1979",
    "recall": "Ross & Sicoly, 1979՝ 10,9 և 8,1",
    "book": "Դին Բըրնեթ, «Ապուշ ուղեղը»",
    "fix": "Schroeder, Caruso & Epley, 2016՝ 114,8% և 102,6%",
    "caruso": "Caruso, Epley & Bazerman, 2006",
    "schroeder": "Schroeder, Caruso & Epley, 2016",
}


# ---------------------------------------------------------------- people: a Person with a bigger head and hands that hold
HAIR_PTS = {
    "slick": [(-1.0, 0.05), (-1.02, 0.45), (-0.7, 0.92), (0.0, 1.12), (0.7, 0.95), (1.02, 0.5), (1.0, 0.1), (0.82, 0.42),
              (0.35, 0.62), (-0.2, 0.55), (-0.62, 0.42), (-0.9, 0.2)],
    "bob": [(-1.12, -0.55), (-1.15, 0.3), (-0.8, 0.95), (0.0, 1.15), (0.8, 0.95), (1.15, 0.3), (1.12, -0.55), (0.88, -0.5),
            (0.86, 0.3), (0.4, 0.55), (-0.4, 0.55), (-0.86, 0.3), (-0.88, -0.5)],
    "bun": [(-1.0, 0.1), (-0.95, 0.6), (-0.5, 0.98), (-0.25, 1.05), (-0.3, 1.35), (0.0, 1.5), (0.3, 1.35), (0.25, 1.05),
            (0.5, 0.98), (0.95, 0.6), (1.0, 0.1), (0.7, 0.5), (0.0, 0.62), (-0.7, 0.5)],
    "short": [(-0.98, 0.25), (-0.85, 0.72), (-0.4, 1.0), (0.4, 1.0), (0.85, 0.72), (0.98, 0.25), (0.6, 0.6), (0.0, 0.7),
              (-0.6, 0.6)],
    "messy": [(-1.02, 0.1), (-1.1, 0.55), (-0.85, 0.75), (-0.8, 1.05), (-0.45, 0.95), (-0.25, 1.22), (0.05, 1.0),
              (0.35, 1.2), (0.5, 0.95), (0.85, 1.05), (0.85, 0.72), (1.1, 0.5), (1.02, 0.1), (0.8, 0.45), (0.3, 0.55),
              (-0.3, 0.52), (-0.8, 0.42)],
}
KEEP = object()  # Guy.act(): leave this hand as it is


class Guy(Person):
    """characters.Person with a head `hs` times bigger (the face reads on a phone), five hair styles, and hands that can
    hold a point: hold["l"] / hold["r"] = a Manim point, a function that returns one, or ("body", dx, up) (a point on the
    own torso); the arm then bends to reach it (two-link IK) whatever the pose says. The big head and any prop are drawn
    through Person's `over` hook. `extra` holds numbers that props read (how far a hand grip is squeezed, ...)."""

    def __init__(self, hs: float = 1.5, hair_style: str = "messy", **kw):
        self.hs = hs
        self.hair_style = hair_style
        self.hold = {"l": None, "r": None}
        self.extra: dict = {}
        super().__init__(**kw)
        self.over.insert(0, Guy._big_head)
        self.refresh()

    def refresh(self) -> "Person":
        """Swap the drawing in (no become(): it keeps caps, joints and layers, and is quicker)."""
        g = self._build()
        if self.z:
            g.set_z_index(self.z)
        self.submobjects = list(g.submobjects)
        return self

    # ---- geometry
    def _target(self, spec, j: dict) -> np.ndarray:
        if callable(spec):
            return np.array(spec(), dtype=float)
        if isinstance(spec, tuple) and len(spec) == 3 and spec[0] == "body":
            hip, neck = j["hip"], j["neck"]
            axis = (neck - hip) / np.linalg.norm(neck - hip)
            perp = np.array([axis[1], -axis[0]])
            return self._P(hip + (neck - hip) * spec[2] + perp * spec[1])
        return np.array(spec, dtype=float)

    def _joints(self) -> dict:
        j = Person._joints(self)
        for side, sx in (("l", -1), ("r", 1)):
            spec = self.hold[side]
            if spec is None:
                continue
            t = (self._target(spec, j) - self.anchor)[:2] / px(1) / self.k  # model px (the figure is not turned)
            s = j[side + "_sh"]
            v = t - s
            d = float(np.linalg.norm(v)) or 1.0
            d2 = min(max(d, 14.0), L_UPPER + L_FORE - 0.5)
            v = v / d * d2
            u, w = sx * v[0], -v[1]
            phi = np.arctan2(u, w)
            alpha = np.arccos(np.clip((L_UPPER ** 2 + d2 ** 2 - L_FORE ** 2) / (2 * L_UPPER * d2), -1.0, 1.0))
            a = phi + alpha * (1.0 if phi < 1.6 else -1.0)  # the elbow points out and down
            j[side + "_el"] = s + L_UPPER * np.array([sx * np.sin(a), -np.cos(a)])
            j[side + "_hand"] = s + v
        return j

    def top(self, above: float = 0.0) -> np.ndarray:
        """The top of the big head (Manim point), `above` model px higher."""
        j = Person._joints(self)
        return self._P(j["neck"] + j["head_axis"] * (HEAD_R * self.hs * 2 + 6.0 + above))

    def head_c(self) -> np.ndarray:
        j = Person._joints(self)
        return self._P(j["neck"] + j["head_axis"] * (HEAD_R * self.hs + 6.0))

    def chest(self, dx: float = 0.0, up: float = 0.6) -> np.ndarray:
        return self._target(("body", dx, up), Person._joints(self))

    # ---- one animation for pose, face, eyes, hands and prop numbers (several on one person would fight)
    def act(self, pose=None, face=None, look=None, l=KEEP, r=KEEP, extra: dict | None = None, **kw) -> UpdateFromAlphaFunc:
        """Blend to a pose (a POSES name or a dict of joint angles over the neutral pose), a face, a look; move a hand
        to a hold target (None: back to the pose's own arm). The start state is read when the animation starts."""
        st: dict = {}
        want = {"l": l, "r": r}

        def upd(m, t):
            if t <= 0:
                return
            if not st:
                st["pose"], st["face"], st["look"] = dict(m.pose), dict(m.face), m.look.copy()
                st["hand"] = {s: m.hand_point(s) for s in "lr"}
                st["extra"] = {k_: m.extra.get(k_, 0.0) for k_ in (extra or {})}
                st["b_pose"] = st["pose"] if pose is None else (dict(POSES[pose]) if isinstance(pose, str)
                                                                 else dict(NEUTRAL, **pose))
                st["b_face"] = st["face"] if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
                st["b_look"] = st["look"] if look is None else np.array(look, dtype=float)
            m.pose = _lerp(st["pose"], st["b_pose"], t)
            m.face = _lerp(st["face"], st["b_face"], t)
            m.look = st["look"] + (st["b_look"] - st["look"]) * t
            for k_, v in (extra or {}).items():
                m.extra[k_] = st["extra"][k_] + (v - st["extra"][k_]) * t
            for s in "lr":
                spec = want[s]
                if spec is KEEP:
                    continue
                a = st["hand"][s]
                if spec is None:
                    m.hold[s] = None
                    if t < 1:
                        m.hold[s] = a + (m.hand_point(s) - a) * t
                else:
                    b = m._target(spec, Person._joints(m))
                    m.hold[s] = spec if t >= 1 else a + (b - a) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    # ---- drawing
    def _hair(self, hc, ha, hp) -> VMobject:
        r = HEAD_R + 3
        pts = [self._P(hc + hp * x * r + ha * y * r) for x, y in HAIR_PTS[self.hair_style]]
        hair = VMobject(fill_color=self.hair_color, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(self.line_px * 0.8 * self.k))
        hair.set_points_smoothly(pts + pts[:1])
        return hair

    def _big_head(self, j: dict) -> VGroup:
        k0, hs = self.k, self.hs
        ha = j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        hc = (j["neck"] + ha * (HEAD_R * hs + 6.0)) / hs  # in the enlarged model's units
        self.k = k0 * hs
        try:
            head = Circle(radius=px(HEAD_R * self.k), fill_color=self.skin, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(self.line_px * k0)).move_to(self._P(hc))
            ears = VGroup(*[Circle(radius=px(8 * self.k), fill_color=self.skin, fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(self.line_px * 0.8 * k0)).move_to(self._P(hc + hp * sx * (HEAD_R - 2)))
                            for sx in (-1, 1)])
            big = VGroup(ears, head, self._hair(hc, ha, hp), self._face(hc, ha, hp))
        finally:
            self.k = k0
        return big


# ---------------------------------------------------------------- small drawing helpers
def ln(a: tuple, b: tuple, color=INK, width: float = LINE_W) -> Line:
    m = Line(P(*a), P(*b), stroke_color=color, stroke_width=sw(width))
    m.cap_style = CapStyleType.ROUND
    return m


def circ(x: float, y: float, r: float, fill=PANEL, line=INK, width: float = 5, opacity: float = 1.0) -> Circle:
    return Circle(radius=px(r), fill_color=fill or PANEL, fill_opacity=opacity if fill else 0, stroke_color=line or INK,
                  stroke_width=sw(width) if line else 0).move_to(P(x, y))


def room_card(floor_y: float, wall=PANEL, floor=FAINT, x0: float = 30, y0: float = 396, x1: float = 1050,
              y1: float = 1172) -> VGroup:
    """A room as a rounded card with a floor band."""
    g = VGroup(rrect(x0, y0, x1, y1, wall, INK, radius_px=30))
    pts = [(x0 + 3, floor_y), (x1 - 3, floor_y)]
    pts += [(x1 - 30 + 27 * np.cos(a), y1 - 30 + 27 * np.sin(a)) for a in np.linspace(0, PI / 2, 7)]
    pts += [(x0 + 30 + 27 * np.cos(a), y1 - 30 + 27 * np.sin(a)) for a in np.linspace(PI / 2, PI, 7)]
    g.add(Polygon(*[P(x, y) for x, y in pts], fill_color=floor, fill_opacity=1, stroke_width=0))
    g.add(ln((x0 + 3, floor_y), (x1 - 3, floor_y), INK, 4))
    return g


def pct(v: int, color=INK, approx: bool = False, size: float = 72) -> VGroup:
    return lab(("մոտ " if approx else "") + f"{v}%", size=size, color=color, weight=900)


# ---------------------------------------------------------------- the whole and the blocks
BLOCK_H = 62


def block_m(w: float, h: float = BLOCK_H, color=YELLOW, dot=None) -> VGroup:
    """A share: a yellow block w px long; dot: its owner's colour."""
    g = VGroup(RoundedRectangle(width=px(w), height=px(h), corner_radius=px(min(9, h / 3)), fill_color=color,
                                fill_opacity=1, stroke_color=INK, stroke_width=sw(5)))
    if dot is not None:
        g.add(Circle(radius=px(13), fill_color=dot, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)))
    return g


class Whole:
    """The whole as an outlined bar from x0 to x100 (Remotion px) at height y: shares lie in it end to end, and what
    passes the 100% mark is pink. Layers: outline z, blocks z + 2, pink z + 3, the mark z + 4."""

    def __init__(self, x0: float, x100: float, y: float, h: float = 84, z: float = 4):
        self.x0, self.x100, self.y, self.h, self.z = x0, x100, y, h, z
        self.w = x100 - x0
        self.outline = rrect(x0 - 8, y - h / 2, x100, y + h / 2, PANEL, TEAL, line_px=8, radius_px=14).set_z_index(z)
        self.mark = ln((x100, y - h / 2 - 12), (x100, y + h / 2 + 12), TEAL, 8).set_z_index(z + 4)
        self.bh = h - 22

    def slot(self, fracs, i: int) -> tuple:
        """Centre (Manim point) and length (px) of share i."""
        a = self.x0 + self.w * sum(fracs[:i])
        w = self.w * fracs[i]
        return P(a + w / 2, self.y), w

    def blocks(self, fracs, dots=None) -> list:
        out = []
        for i in range(len(fracs)):
            c, w = self.slot(fracs, i)
            out.append(block_m(w, self.bh, dot=dots[i] if dots else None).move_to(c).set_z_index(self.z + 2))
        return out

    def over(self, total: float) -> VMobject:
        """The part past the mark, pink."""
        end = self.x0 + self.w * total
        m = rrect(self.x100, self.y - self.bh / 2, end, self.y + self.bh / 2, PINK, INK, line_px=5, radius_px=8)
        return m.set_z_index(self.z + 3)


# ---------------------------------------------------------------- the students' table
SX = (180, 420, 660, 900)          # the four students
ST_K = 1.2                         # height 480
ST_Y = 1010 + 150 * ST_K           # anchors: the hips sit at y 1010, behind the table top
ST_TOPS = (MINT, PANEL, DIM, TAN)
ST_HAIR = (("messy", INK), ("bob", BROWN), ("short", BLOND), ("bun", INK))
FR = (0.30, 0.26, 0.28, 0.24)      # schematic shares: together 1.08
HOLD_S, HOLD_Y = 0.7, 930          # a block in the hands: its scale and height
POSE_AWE = dict(la=0.5, le=0.45, ra=0.5, re=0.45)


def student(i: int) -> Guy:
    style, hair = ST_HAIR[i]
    g = Guy(height_px=400 * ST_K, hs=1.5, hair_style=style, hair=hair, torso=ST_TOPS[i], legs=False, face="smile")
    return g.place(P(SX[i], ST_Y))


def cup_m(x: float, y: float = 1002) -> VGroup:
    body = rrect(x - 17, y - 40, x + 17, y, PANEL, INK, line_px=4.5, radius_px=7)
    handle = Arc(radius=px(11), start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(4.5)).move_to(P(x + 22, y - 21))
    steam = VGroup(*[curve([(x + dx, y - 48), (x + dx + 6, y - 58), (x + dx - 4, y - 68), (x + dx + 3, y - 78)], DIM, 3.5)
                     for dx in (-7, 7)])
    return VGroup(handle, body, steam)


def table_m() -> VGroup:
    """The table from the front: a top, a front panel, and what a group project leaves on it."""
    front = rrect(64, 1040, 1016, 1164, MINT, INK, radius_px=12)
    top = rrect(36, 1000, 1044, 1046, mix(MINT, PANEL, 0.45), INK, radius_px=14)
    lap = VGroup(rrect(246, 922, 354, 1000, DIM, INK, line_px=5, radius_px=9), circ(300, 960, 9, PANEL, None),
                 rrect(232, 996, 368, 1008, FAINT, INK, line_px=4, radius_px=5))
    tube = VGroup(rrect(712, 974, 852, 1002, PANEL, INK, line_px=4.5, radius_px=13),
                  rrect(700, 972, 722, 1004, TEAL, INK, line_px=4.5, radius_px=7), ln((760, 978), (760, 998), FAINT, 3))
    return VGroup(front, top, lap, cup_m(548), cup_m(1000), tube)


def mic_m(r: float = 42) -> VGroup:
    """A microphone on a round card."""
    disc = circ(540, 960, r, PANEL, INK, 5)
    head = RoundedRectangle(width=px(r * 0.5), height=px(r * 0.8), corner_radius=px(r * 0.25), fill_color=DIM,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).shift(UP * px(r * 0.18))
    yoke = Arc(radius=px(r * 0.4), start_angle=PI, angle=PI, stroke_color=INK, stroke_width=sw(4)).shift(UP * px(r * 0.08))
    stem = Line(DOWN * px(r * 0.32), DOWN * px(r * 0.58), stroke_color=INK, stroke_width=sw(4))
    base = Line(DOWN * px(r * 0.58) + LEFT * px(r * 0.22), DOWN * px(r * 0.58) + RIGHT * px(r * 0.22), stroke_color=INK,
                stroke_width=sw(4))
    disc.move_to(ORIGIN)
    return VGroup(disc, yoke, head, stem, base)


# ---------------------------------------------------------------- the museum hall
FLOOR = 1140                       # the visitors' feet
T3X = (105, 200, 295)              # the team of three
T6X = (520, 608, 696, 784, 872, 960)
VIS = [  # height px, top, hair style, hair colour (nine visitors of different ages)
    (268, MINT, "messy", INK), (250, TAN, "bob", BROWN), (282, DIM, "short", SILVER),
    (262, PANEL, "bun", INK), (206, mix(MINT, PANEL, 0.5), "messy", BLOND), (278, DARK, "slick", BROWN),
    (256, mix(FAINT, PANEL, 0.3), "bob", INK), (270, TAN, "short", INK), (246, MINT, "bun", SILVER),
]
VIS_X0 = (640, 150, 860, 262, 424, 752, 536, 962, 344)  # the loose crowd before the teams
CH_X0, CH_X100 = 100, 640          # the two team bars share one scale and one 100% line
ROW_A, ROW_B = 512, 684            # the bars' heights


def gear_m(r: float) -> VGroup:
    pts = []
    n = 8
    for i in range(n * 4):
        a = TAU * (i - 0.5) / (n * 4)
        rr = r if i % 4 in (0, 1) else r * 0.76
        pts.append(np.array([px(rr * np.cos(a)), px(rr * np.sin(a)), 0.0]))
    return VGroup(Polygon(*pts, fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)),
                  Circle(radius=px(r * 0.3), fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)))


def atom_m(r: float) -> VGroup:
    g = VGroup(*[Ellipse(width=px(2 * r), height=px(0.76 * r), stroke_color=INK, stroke_width=sw(4)).rotate(a)
                 for a in (0, PI / 3, -PI / 3)])
    g.add(Circle(radius=px(r * 0.17), fill_color=INK, fill_opacity=1, stroke_width=0))
    return g


def hall_m() -> dict:
    """The museum hall: the room, two columns, and a banner with a gear and an atom."""
    cols = VGroup()
    for x in (72, 1008):
        cols.add(rrect(x - 22, 452, x + 22, 1088, mix(FAINT, PANEL, 0.55), INK, line_px=5, radius_px=5),
                 ln((x - 8, 470), (x - 8, 1070), FAINT, 3), ln((x + 8, 470), (x + 8, 1070), FAINT, 3),
                 rrect(x - 34, 426, x + 34, 456, FAINT, INK, line_px=5, radius_px=7),
                 rrect(x - 34, 1066, x + 34, 1092, FAINT, INK, line_px=5, radius_px=7))
    cloth = poly([(356, 436), (724, 436), (724, 566), (540, 600), (356, 566)], MINT, INK, radius_px=8)
    banner = VGroup(ln((336, 436), (744, 436), INK, 7), cloth, gear_m(40).move_to(P(462, 506)), atom_m(44).move_to(P(622, 506)))
    return {"room": room_card(1088).set_z_index(-10), "cols": cols.set_z_index(-9), "banner": banner.set_z_index(-8)}


def grip_m(k: float = 1.0, q: float = 0.0) -> VGroup:
    """A hand grip: two handles on a spring coil; q: 0 open, 1 squeezed. The coil sits on ORIGIN, handles hang down."""
    half = 0.5 - 0.34 * q
    g = VGroup()
    for sx in (-1, 1):
        d = np.array([sx * np.sin(half), -np.cos(half), 0.0])
        for col, w in ((INK, 15), (DARK, 8)):
            h = Line(d * px(8 * k), d * px(58 * k), stroke_color=col, stroke_width=sw(w * k))
            h.cap_style = CapStyleType.ROUND
            g.add(h)
    g.add(Circle(radius=px(11 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5 * k)),
          Circle(radius=px(4 * k), fill_color=INK, fill_opacity=1, stroke_width=0))
    return g


def grip_prop(p: Guy, j: dict) -> VGroup:
    """The grip in the viewer's-right fist (p.extra: grip_a shown 0..1, grip squeezed 0..1)."""
    a = p.extra.get("grip_a", 0.0)
    if a < 0.02:
        return VGroup()
    g = grip_m(p.k * 1.25 * a, p.extra.get("grip", 0.0))
    g.shift(p._P(j["r_hand"] + np.array([0.0, 34.0])))
    fist = Circle(radius=px(13 * p.k), fill_color=p.skin, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(p.line_px * 0.8 * p.k)).move_to(p._P(j["r_hand"]))
    return VGroup(g, fist)


def timer_m(frac: float, r: float = 78) -> VGroup:
    """One minute: a disc that fills clockwise (centred on ORIGIN), the words under it."""
    disc = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
    g = VGroup(disc)
    if frac > 0.004:
        g.add(Sector(radius=px(r - 9), start_angle=PI / 2, angle=-TAU * min(frac, 0.999), fill_color=MINT, fill_opacity=1,
                     stroke_color=INK, stroke_width=sw(3)))
    g.add(Line(ORIGIN, UP * px(r - 9), stroke_color=INK, stroke_width=sw(5)).rotate(-TAU * frac, about_point=ORIGIN),
          Circle(radius=px(7), fill_color=INK, fill_opacity=1, stroke_width=0),
          label(W_MIN, size=34, weight=850).move_to(DOWN * px(r + 34)))
    return g


def token_m(w: float = 76, h: float = 40) -> VGroup:
    return block_m(w, h)


# ---------------------------------------------------------------- the kitchen, the couple, the questionnaire
WIFE_X, HUSB_X = 118, 962
LINE_X0, LINE_X1, LINE_Y = 190, 890, 690   # the questionnaire's answer line
CARD_AT, CARD_D = (540, 534), 170                       # the chore that is being asked about
CHORES = ["1F373", "1F37D", "1F5D1", "1F6D2", "bad1", "1F455", "1F9F9", "1F37C", "1F4B0", "bad2",
          "1F3E0", "1F4DE", "2764", "arg", "1F39F", "1F465", "1F9FC", "bad3", "1F6CF", "1FAB4"]
BAD = {"bad1": "1F9E6", "bad2": "23F0", "bad3": "1F620", "arg": "arg"}  # mess, waiting, irritating, arguments
NO_BAR = (3, 8, 15, 17)                    # the four of twenty without a surplus on average (which ones: schematic)
_ICONS: dict = {}


def pic(code: str, size: float) -> VMobject:
    """An OpenMoji icon `size` px high (parsed once, then copied)."""
    if code not in _ICONS:
        _ICONS[code] = icon(ICONS / f"{code}.svg", 100)
    m = _ICONS[code].copy()
    return m.scale(px(size) / m.height)


def argue_icon(size: float) -> VGroup:
    """Two speech bubbles that collide, a jolt between them."""
    s = size / 100.0

    def q(x, y):
        return np.array([px(x * s), px(y * s), 0.0])

    def bubble(sx, fill):
        body = RoundedRectangle(width=px(46 * s), height=px(36 * s), corner_radius=px(11 * s), fill_color=fill, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(4 * s)).move_to(q(sx * 25, 8))
        tail = Polygon(q(sx * 34, -8), q(sx * 20, -8), q(sx * 38, -26), fill_color=fill, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(4 * s))
        patch = Rectangle(width=px(12 * s), height=px(6 * s), fill_color=fill, fill_opacity=1, stroke_width=0).move_to(q(sx * 27, -7))
        return VGroup(tail, body, patch)

    bolt = Polygon(q(4, 44), q(-10, 6), q(0, 6), q(-6, -30), q(11, 12), q(1, 12), fill_color=YELLOW, fill_opacity=1,
                   stroke_color=INK, stroke_width=sw(3.5 * s))
    return VGroup(bubble(-1, PANEL), bubble(1, FAINT), bolt)


def chore_card(code: str, d: float = 84, up: bool = True) -> VGroup:
    """A round card of the list of twenty. A bad one is dark; face down (up=False) it shows a question mark."""
    bad = code in BAD
    disc = Circle(radius=px(d / 2), fill_color=DARK if bad else PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    if bad and not up:
        inner = label("?", size=d * 0.5, color=FAINT, weight=900)
    elif code == "arg":
        inner = argue_icon(d * 0.72)
    else:
        inner = pic(BAD.get(code, code), d * 0.6)
    return VGroup(disc, inner.move_to(disc))


def strip_at(i: int, mini: bool = False) -> np.ndarray:
    """Where card i of twenty sits: two rows of ten (or the small strip at the top)."""
    if mini:
        return P(540 + (i % 10 - 4.5) * 52, 444 + 52 * (i // 10))
    return P(108 + 96 * (i % 10), 486 + 134 * (i // 10))


def slash_m(color, h: float = 96) -> VGroup:
    """A slash through the answer line, as on the paper questionnaire."""
    a, b = np.array([-px(12), -px(h / 2), 0.0]), np.array([px(12), px(h / 2), 0.0])
    g = VGroup()
    for col, w in ((INK, 22), (color, 12)):
        m = Line(a, b, stroke_color=col, stroke_width=sw(w))
        m.cap_style = CapStyleType.ROUND
        g.add(m)
    return g


def medal_m(k: float = 1.0) -> VGroup:
    """A small golden medal on two ribbons (the disc on ORIGIN)."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    rib = VGroup(*[Polygon(q(sx * 12, 30), q(sx * 2, 30), q(sx * 0, 6), q(sx * 8, 8), fill_color=TEAL if sx < 0 else PINK,
                           fill_opacity=1, stroke_color=INK, stroke_width=sw(3 * k)) for sx in (-1, 1)])
    disc = Circle(radius=px(14 * k), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
    star = Circle(radius=px(5 * k), fill_color=PANEL, fill_opacity=1, stroke_width=0)
    return VGroup(rib, disc, star)


def clipboard_prop(p: Guy, j: dict) -> VGroup:
    """A clipboard held in front of the body; the medal (p.extra['medal'] 0..1) hangs above it on the chest."""
    hip, neck = j["hip"], j["neck"]
    c = hip + (neck - hip) * 0.36
    k = p.k

    def Q(x, y):
        return p._P(c + np.array([x, y]))

    g = VGroup()
    if p.extra.get("clip", 1.0) > 0.5:
        board = Polygon(Q(-34, -38), Q(34, -38), Q(34, 38), Q(-34, 38), fill_color=TAN, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(4.5 * k))
        board.round_corners(radius=px(6 * k))
        sheet = Polygon(Q(-27, -32), Q(27, -32), Q(27, 26), Q(-27, 26), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(3 * k))
        clip = Polygon(Q(-13, 28), Q(13, 28), Q(13, 42), Q(-13, 42), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(3 * k))
        rows = VGroup(*[Line(Q(-19, y), Q(19 - 8 * (i % 2), y), stroke_color=FAINT, stroke_width=sw(3.5 * k))
                        for i, y in enumerate((12, 0, -12, -24))])
        g.add(board, sheet, rows, clip)
        for side in ("l", "r"):
            g.add(Circle(radius=px(11 * k), fill_color=p.skin, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(p.line_px * 0.8 * k)).move_to(p._P(j[side + "_hand"])))
    m = p.extra.get("medal", 0.0)
    if m > 0.02:
        g.add(medal_m(k * 1.25 * m).shift(p._P(hip + (neck - hip) * 0.84 + np.array([-22.0, 0.0]))))
    return g


def spouse(wife: bool) -> Guy:
    g = Guy(height_px=380, hs=1.4, hair_style="bob" if wife else "short", hair=BROWN if wife else INK,
            torso=mix(YELLOW, PANEL, 0.4) if wife else mix(TEAL, PANEL, 0.45), face="flat",
            look=(-0.5, -0.8) if wife else (0.5, -0.8))
    g.over.append(clipboard_prop)
    g.hold["l"] = ("body", -30.0, 0.36)
    g.hold["r"] = ("body", 30.0, 0.36)
    return g.place(P(WIFE_X if wife else HUSB_X, 1150))


def kitchen_m() -> dict:
    """The kitchen: a window with curtains, a counter with a sink and a stove, a bin."""
    room = room_card(1090)
    glass = mix(HEAD, PANEL, 0.35)
    win = VGroup(rrect(424, 452, 656, 692, glass, INK, radius_px=8), ln((540, 452), (540, 692), INK, 5),
                 ln((424, 572), (656, 572), INK, 5))
    for sx in (-1, 1):
        x = 540 + sx * 150
        win.add(poly([(x - 36, 440), (x + 36, 440), (x + 30 - sx * 10, 560), (x + 38, 706), (x - 38, 706), (x - 30 - sx * 10, 560)],
                     MINT, INK, line_px=5, radius_px=9))
    win.add(ln((380, 440), (700, 440), INK, 7))
    cab = VGroup(rrect(206, 940, 874, 1090, MINT, INK, radius_px=8))
    for x in (372, 540):
        cab.add(ln((x, 954), (x, 1080), INK, 3.5))
    for x in (348, 396, 516):
        cab.add(circ(x, 1010, 6, PANEL, INK, 3))
    oven = VGroup(rrect(566, 946, 746, 1090, mix(FAINT, PANEL, 0.4), INK, radius_px=8),
                  rrect(592, 994, 720, 1066, DARK, INK, line_px=4, radius_px=8), ln((596, 974), (716, 974), INK, 6))
    top = rrect(194, 918, 886, 946, PANEL, INK, radius_px=8)
    tap = VGroup(curve([(332, 918), (332, 872), (346, 858), (366, 858), (376, 870)], INK, 8),
                 rrect(292, 908, 430, 924, FAINT, INK, line_px=4, radius_px=6))
    burners = VGroup(*[Ellipse(width=px(66), height=px(14), fill_color=DARK, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(3.5)).move_to(P(x, 916)) for x in (612, 700)])
    pot = VGroup(rrect(672, 872, 730, 912, DIM, INK, line_px=4.5, radius_px=6), ln((662, 884), (672, 884), INK, 5),
                 ln((730, 884), (740, 884), INK, 5), ln((668, 868), (734, 868), INK, 6))
    bin_ = VGroup(poly([(796, 1010), (862, 1010), (854, 1090), (804, 1090)], FAINT, INK, line_px=5, radius_px=6),
                  rrect(788, 996, 870, 1014, DIM, INK, line_px=4.5, radius_px=6))
    return {"room": room.set_z_index(-10), "win": win.set_z_index(-9),
            "counter": VGroup(cab, oven, top, tap, burners, pot, bin_).set_z_index(-8)}


def pair_m(x: float, y: float, rng, surplus: float) -> dict:
    """One couple of the thirty-seven: two small heads, the whole under them, and (surplus > 0) what passes it."""
    w_style, h_style = rng.choice(["bob", "bun"]), rng.choice(["short", "slick", "messy"])
    cols = [INK, BROWN, BLOND, DARK, SILVER]
    heads = VGroup(Head(42, hair=cols[rng.integers(0, 4)], style=str(w_style)).move_to(P(x - 23, y)),
                   Head(42, hair=cols[rng.integers(0, 5)], style=str(h_style)).move_to(P(x + 23, y)))
    whole = rrect(x - 44, y + 26, x + 24, y + 41, PANEL, TEAL, line_px=3.5, radius_px=6)
    nub = rrect(x + 24, y + 26, x + 24 + surplus, y + 41, PINK, INK, line_px=2.5, radius_px=4) if surplus > 0 else None
    return {"heads": heads, "whole": whole, "nub": nub}


# ---------------------------------------------------------------- inside the head: two film strips
MINE_Y, HIS_Y = 556, 742
# a week of work, as it comes to mind: a picture, or None (a blank frame: it does not come to mind). In the strip of
# his work a frame also says how she knows it: "eye" (she saw it) or "say" (she was told).
SEQ_MINE = [("1F37D", None), ("1F373", None), None, ("1F6D2", None), ("1F5D1", None), ("1F9F9", None), ("1F455", None),
            ("1F37D", None), ("1F37C", None), None, ("1F373", None), ("1F9FC", None)]
SEQ_HIS = [("1F5D1", "eye"), None, ("1F6D2", "say"), None, ("1F37D", "eye"), ("1F4DE", "say"), None, ("1F373", "eye"), None,
           ("1F4B0", "say"), None, ("1F9F9", "eye")]
BLANK = mix(FILM, DIM, 0.4)


def cell_m(item, w: float = 100, h: float = 78, edge=YELLOW) -> VGroup:
    """One frame of a film strip, centred on ORIGIN, with its sprocket holes."""
    g = VGroup(RoundedRectangle(width=px(w), height=px(h), corner_radius=px(8), fill_color=PANEL if item else BLANK,
                                fill_opacity=1, stroke_color=INK, stroke_width=sw(3)))
    for sy in (-1, 1):
        for dx in (-w * 0.25, w * 0.25):
            g.add(RoundedRectangle(width=px(13), height=px(8), corner_radius=px(3), fill_color=edge, fill_opacity=1,
                                   stroke_width=0).move_to(np.array([px(dx), sy * px(h / 2 + 11), 0.0])))
    if item:
        code, how = item
        g.add(pic(code, h * 0.7))
        if how:
            badge = VGroup(Circle(radius=px(17), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)),
                           pic("1F441" if how == "eye" else "1F4AC", 26))
            g.add(badge.move_to(np.array([px(w / 2 - 10), px(h / 2 - 8), 0.0])))
    return g


def thin_cell(filled: bool, w: float = 46, h: float = 26) -> VGroup:
    g = VGroup(RoundedRectangle(width=px(w), height=px(h), corner_radius=px(5), fill_color=PANEL if filled else BLANK,
                                fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5)))
    if filled:
        g.add(Circle(radius=px(6), fill_color=TEAL, fill_opacity=1, stroke_width=0))
    return g


class Strip:
    """A film strip between two reels. Its frames slide to the left (speed px/s times `drive`) and come back in at
    the right reel with the next picture of the sequence.

        st = Strip(556, [cell, cell, ...], YELLOW); scene.add(*st.parts); st.attach(scene); st.drive = 1.0"""

    def __init__(self, y: float, protos: list, edge, x0: float = 150, x1: float = 930, h: float = 116, pitch: float = 130,
                 speed: float = 92, reel: float = 72, z: float = 0, start: int = 0):
        self.y, self.x0, self.x1, self.pitch, self.speed, self.z = y, x0, x1, pitch, speed, z
        self.protos, self.drive, self.off = protos, 0.0, 0.0
        self.n = int(round((x1 - x0) / pitch))
        self.pitch = (x1 - x0) / self.n
        self.base = rrect(x0, y - h / 2, x1, y + h / 2, FILM, INK, line_px=5, radius_px=10).set_z_index(z)
        self.cells, self.idx = [], []
        for i in range(self.n):
            k = (start + i) % len(protos)
            self.cells.append(protos[k].copy().set_z_index(z + 1))
            self.idx.append(k)
        self.next = (start + self.n) % len(protos)
        self.reels = VGroup()
        for x in (x0, x1):
            r = VGroup(Circle(radius=px(reel), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                       *[Circle(radius=px(reel * 0.2), fill_color=BG, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).shift(
                           px(reel * 0.52) * np.array([np.cos(a), np.sin(a), 0.0])) for a in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3)],
                       Circle(radius=px(reel * 0.13), fill_color=edge, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)))
            self.reels.add(r.move_to(P(x, y)))
        self.reels.set_z_index(z + 3)
        self.parts = [self.base, *self.cells, self.reels]
        self.grp = VGroup(*self.parts)  # one group for fading the strip in and out
        self.driver = Mobject()
        self.driver.add_updater(lambda m, dt: self.step(dt))
        self.put()

    def put(self):
        span = self.x1 - self.x0
        for i, c in enumerate(self.cells):
            c.move_to(P(self.x0 + (i * self.pitch + self.pitch / 2 - self.off) % span, self.y))

    def step(self, dt: float):
        dt = min(dt, 0.2)  # (a skipped stretch steps once with a large dt)
        span = self.x1 - self.x0
        before = [(i * self.pitch + self.pitch / 2 - self.off) % span for i in range(self.n)]
        self.off += self.speed * self.drive * dt
        for i, c in enumerate(self.cells):
            x = (i * self.pitch + self.pitch / 2 - self.off) % span
            if x > before[i] + 1e-6:  # it went behind the left reel and comes back at the right one: the next picture
                new = self.protos[self.next].copy().set_z_index(self.z + 1)
                c.submobjects = list(new.submobjects)
                self.next = (self.next + 1) % len(self.protos)
            c.move_to(P(self.x0 + x, self.y))
        for r in self.reels:
            r.rotate(self.speed * self.drive * dt / 72.0, about_point=r[0].get_center())

    def attach(self, scene: Scene) -> "Strip":
        scene.add(self.driver)
        return self

    def detach(self, scene: Scene) -> "Strip":
        scene.remove(self.driver)
        return self


def strip_piece(items: list, edge, w: float = 64, h: float = 50) -> VGroup:
    """A short piece of film (centred on ORIGIN): what the brain holds up at the end."""
    n = len(items)
    base = RoundedRectangle(width=px(n * (w + 14) + 14), height=px(h + 40), corner_radius=px(8), fill_color=FILM,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    g = VGroup(base)
    for i, it in enumerate(items):
        c = cell_m(it, w, h, edge)
        g.add(c.move_to(np.array([px((i - (n - 1) / 2) * (w + 14)), 0.0, 0.0])))
    return g


def sheet_m(x: float, y: float, edge, w: float = 190, h: float = 236) -> VGroup:
    """A sheet of paper with a coloured head band (its centre at x, y)."""
    return VGroup(rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, PANEL, INK, line_px=5, radius_px=10),
                  rrect(x - w / 2, y - h / 2, x + w / 2, y - h / 2 + 30, edge, INK, line_px=5, radius_px=10))


def sheet_lines(x: float, y: float, n: int, w: float = 190, h: float = 236) -> list:
    """n written lines on that sheet."""
    out = []
    top, step = y - h / 2 + 50, (h - 66) / 11.0
    for i in range(n):
        yy = top + step * i
        out.append(ln((x - w / 2 + 20, yy), (x + w / 2 - 20 - 26 * ((i * 7) % 3), yy), INK, 4.5))
    return out


def mini_bar(x0: float, y: float, total: float, w100: float = 250) -> VGroup:
    """A small copy of a museum bar: the whole, the answers in it, what passes the mark."""
    whole = rrect(x0 - 5, y - 17, x0 + w100, y + 17, PANEL, TEAL, line_px=5, radius_px=8)
    fill = rrect(x0, y - 11, x0 + w100 - 3, y + 11, YELLOW, INK, line_px=3, radius_px=5)
    over = rrect(x0 + w100, y - 11, x0 + w100 * total, y + 11, PINK, INK, line_px=3, radius_px=4)
    return VGroup(whole, fill, over)


# ---------------------------------------------------------------- the two cards of the pointer
def tape_m() -> VGroup:
    """A reel-to-reel tape recorder: VGroup(body, the two reels, tape and buttons)."""
    body = rrect(590, 716, 880, 912, mix(FAINT, PANEL, 0.4), INK, radius_px=16)
    reels = VGroup()
    for x in (668, 802):
        reels.add(VGroup(circ(x, 788, 50, DARK, INK, 5),
                         *[circ(x + 27 * np.cos(a), 788 - 27 * np.sin(a), 9, PANEL, None) for a in (0.4, 0.4 + TAU / 3, 0.4 + 2 * TAU / 3)],
                         circ(x, 788, 8, PANEL, INK, 3)))
    rest = VGroup(ln((668, 840), (802, 840), DARK, 5),
                  *[rrect(644 + 46 * i, 864, 676 + 46 * i, 890, PINK if i == 0 else DIM, INK, line_px=3.5, radius_px=6)
                    for i in range(4)])
    return VGroup(body, reels, rest)


def fish_m(w: float) -> VGroup:
    """A long fish w px from nose to tail, facing left, centred on ORIGIN."""
    s = px(w)

    def q(x, y):
        return np.array([x * s, y * s, 0.0])

    tail = Polygon(q(0.3, 0.0), q(0.5, 0.13), q(0.44, 0.0), q(0.5, -0.13), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5))
    fin = Polygon(q(-0.08, 0.1), q(0.1, 0.2), q(0.16, 0.09), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    body = Ellipse(width=s * 0.84, height=s * 0.25, fill_color=SILVER, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).shift(
        q(-0.08, 0.0))
    gill = Arc(radius=s * 0.09, start_angle=-0.9, angle=1.8, stroke_color=INK, stroke_width=sw(4)).shift(q(-0.38, 0.0))
    eye = Circle(radius=s * 0.018, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(-0.4, 0.03))
    belly = Arc(radius=s * 0.5, start_angle=-PI / 2 - 0.35, angle=0.7, stroke_color=DIM, stroke_width=sw(3.5)).shift(q(-0.06, 0.44))
    g = VGroup(tail, fin, body, belly, gill, eye)
    return g.move_to(ORIGIN)


def hat_prop(p: Guy, j: dict) -> VGroup:
    """A fisherman's bucket hat on the big head."""
    ha = j["head_axis"]
    hp = np.array([ha[1], -ha[0]])
    c = j["neck"] + ha * (HEAD_R * p.hs + 6.0)
    r = HEAD_R * p.hs
    crown = Polygon(*[p._P(c + ha * r * a + hp * r * b) for a, b in ((0.5, -0.8), (1.2, -0.58), (1.2, 0.58), (0.5, 0.8))],
                    fill_color=TAN, fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * p.k))
    crown.round_corners(radius=px(10 * p.k))
    brim = Polygon(*[p._P(c + ha * r * a + hp * r * b) for a, b in ((0.4, -1.3), (0.62, -1.3), (0.62, 1.3), (0.4, 1.3))],
                   fill_color=TAN, fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * p.k))
    brim.round_corners(radius=px(7 * p.k))
    return VGroup(crown, brim)


# ---------------------------------------------------------------- the scene
class MemFairShare(KitScene):
    SHORT = "mem_fair_share"

    def get_moving_and_static_mobjects(self, animations):
        """Draw everything in every frame from the scene's own list: the people here swap their parts in on every
        redraw, so a list of parts taken at the start of an animation would show the old parts until it ends."""
        return list_update(self.mobjects, self.foreground_mobjects), []

    # ---------------------------------------------------------------- camera and small tools
    def cam_to(self, s: float, world: tuple, screen: tuple = (540, 960), **kw):
        """Frame scale s, with the Remotion-px point `world` shown at screen position `screen`."""
        c = P(world[0] + s * (540 - screen[0]), world[1] + s * (960 - screen[1]))
        return self.camera.frame.animate(**kw).set(width=config.frame_width * s).move_to(c)

    def cam_home(self, **kw):
        return self.camera.frame.animate(**kw).set(width=config.frame_width).move_to(ORIGIN)

    def hud(self, m: Mobject) -> Mobject:
        """A group laid out in screen pixels -> where the camera shows it now."""
        cam = self.camera.frame
        return m.scale(cam.width / config.frame_width, about_point=ORIGIN).shift(cam.get_center())

    def look_at(self, g: Guy, at: tuple) -> tuple:
        d = (P(*at) - g.head_c())[:2]
        n = float(np.linalg.norm(d)) or 1.0
        return (d[0] / n, d[1] / n)

    def new_src(self, key: str) -> list:
        """Animations that change the source line."""
        old = getattr(self, "src", None)
        self.src = src_line(SRC[key], y=SRC_Y)
        out = [FadeIn(self.src)]
        if old is not None and old in self.mobjects:
            out.append(FadeOut(old))
        return out

    # ---------------------------------------------------------------- the students' table (frame 0, fix, takeaway)
    def table_scene(self) -> dict:
        """The frame-0 picture: the title, the whole with four shares in it (the fourth past the mark, pink), the table
        and four students looking up at it."""
        ttl = two_lines(*W_TITLE, size1=68, size2=76, y1=214, y2=300, fit=1000)
        bar = Whole(130, 880, 474, h=104)
        blocks = bar.blocks(FR, dots=ST_TOPS)
        pink = bar.over(sum(FR))
        l_whole = lab(W_WHOLE, 36, TEAL, 850)
        l_whole.move_to(P(122 + l_whole.width * PX / 2, 558))
        l_100 = lab("100%", 50, TEAL, 900).move_to(P(880, 562))
        studs = [student(i) for i in range(4)]
        for g in studs:
            g.pose = dict(NEUTRAL, **POSE_AWE)
            g.face = dict(FACES["surprised"])
            g.look = np.array(self.look_at(g, (900, 470)))
            g.refresh()
        table = table_m().set_z_index(3)
        return {"ttl": ttl, "bar": bar, "blocks": blocks, "pink": pink, "l_whole": l_whole, "l_100": l_100,
                "studs": studs, "table": table}

    def table_all(self, s: dict) -> list:
        return [s["ttl"], s["bar"].outline, *s["blocks"], s["pink"], s["bar"].mark, s["l_whole"], s["l_100"], *s["studs"],
                s["table"]]

    # ---------------------------------------------------------------- hook
    def hook(self):
        T = self.T
        s = self.table_scene()
        self.ts = s
        studs, blocks, bar = s["studs"], s["blocks"], s["bar"]
        self.add(*self.table_all(s))
        self.wait(1 / config.frame_rate)

        # after the group work every share goes back into the hands that made it
        def take(i):
            b, g = blocks[i], studs[i]
            return AnimationGroup(b.animate(path_arc=0.5 if i < 2 else -0.5).scale(HOLD_S).move_to(P(SX[i], HOLD_Y)),
                                  g.act(pose="stand", face="smile", look=(0, -0.4),
                                        l=lambda b=b: b.get_left() + RIGHT * px(6), r=lambda b=b: b.get_right() + LEFT * px(6)))

        self.play(LaggedStart(*[take(i) for i in range(4)], lag_ratio=0.14), FadeOut(s["pink"]), run_time=1.05)
        for g in studs:
            g.idle(blink=True)
        # ask each of them: a microphone passes along the row, each lifts the share and answers
        mic = mic_m(38).move_to(P(-70, 852)).set_z_index(8)
        dur = 1.5

        def answer(i):
            b, g = blocks[i], studs[i]
            w0 = dur * (SX[i] + 10) / 1220.0 - 0.1
            return Succession(Wait(w0),
                              AnimationGroup(b.animate.shift(UP * px(16)), g.act(face="talk", look=(-0.5, -0.1)), run_time=0.2),
                              AnimationGroup(b.animate.shift(DOWN * px(16)), g.act(face="smile", look=(0, -0.4)), run_time=0.26),
                              Wait(max(0.01, dur - w0 - 0.46)))

        self.add(mic)
        self.play_at(T.word("hook", "հարցրու") - 0.12, mic.animate(rate_func=linear).move_to(P(1150, 852)),
                     *[answer(i) for i in range(4)], run_time=dur)
        self.drop(mic)
        # what percent did you do: the shares fly up into the whole, one by one
        t_q = T.word("hook", "քանի՞")
        for i in range(3):
            c, _ = bar.slot(FR, i)
            self.play_at(t_q + 0.54 * i - 0.05, blocks[i].animate(path_arc=-0.6).scale(1 / HOLD_S).move_to(c),
                         studs[i].act(pose=POSE_AWE, look=self.look_at(studs[i], (540, 470)), l=None, r=None), run_time=0.5)
        # the sum: the fourth lands and pushes past the end
        c3, _ = bar.slot(FR, 3)
        self.play_at(T.word("hook", "գումարը") - 0.2,
                     blocks[3].animate(path_arc=-0.6, rate_func=rate_functions.ease_in_quad).scale(1 / HOLD_S).move_to(
                         c3 + LEFT * px(64)),
                     studs[3].act(pose=POSE_AWE, look=self.look_at(studs[3], (900, 470)), l=None, r=None), run_time=0.42)
        self.play(blocks[3].animate(rate_func=rate_functions.ease_out_back).move_to(c3),
                  bar.outline.animate(rate_func=there_and_back).shift(RIGHT * px(8)), run_time=0.32)
        # more than 100: what sticks out turns pink, the mark blinks, four faces
        pink = bar.over(sum(FR))
        s["pink"] = pink
        self.play_at(T.word("hook", "100-ից") - 0.05, FadeIn(pink), pop(s["l_100"], 1.3),
                     *[g.act(face="surprised", look=self.look_at(g, (900, 470))) for g in studs], run_time=0.45)
        self.play(pop(s["l_100"], 1.2), pop(pink, 1.15), run_time=0.35)
        self.play_at(T.word("hook", "ստացվում") - 0.1, *[g.act(look=(1.0 if i % 2 == 0 else -1.0, 0.0)) for i, g in enumerate(studs)],
                     run_time=0.3)

    # ---------------------------------------------------------------- students: the museum teams, sums that were added up
    def students(self):
        T = self.T
        s = self.ts
        hall = hall_m()
        self.hall = hall
        vis = []
        for i, (h, top, style, hair) in enumerate(VIS):
            g = Guy(height_px=h, hs=1.6 if h < 220 else 1.45, hair_style=style, hair=hair, torso=top, face="smile")
            g.over.append(grip_prop)
            g.place(P(VIS_X0[i], FLOOR - (26 if i % 2 else 0)))
            vis.append(g)
        self.vis = vis
        n339 = chip(W_339, PANEL, INK, size=38).move_to(P(214, 512))
        src = src_line(SRC["museum"], y=SRC_Y)
        self.src = src

        def swap():
            self.drop(*self.table_all(s))
            self.add(hall["room"], hall["cols"], hall["banner"], *[vis[i] for i in (1, 3, 5, 7, 0, 2, 4, 6, 8)], n339, src)
            for g in vis:
                g.idle(blink=True)

        self.cut(T.start("students") + 0.02, swap, zoom=0.6, settle=0.88, what="to the museum")
        # ... were split into teams of three or six
        slots = T3X + T6X
        self.play_at(T.word("students", "բաժանեցին") - 0.5,
                     *[vis[i].walk_to(P(x, FLOOR), steps=3, run_time=0.85 + 0.04 * i) for i, x in enumerate(slots)])
        c3 = chip(W_T3, PANEL, INK, size=34).move_to(P(200, 792))
        c6 = chip(W_T6, PANEL, INK, size=34).move_to(P(740, 792))
        self.play_at(T.word("students", "3") - 0.05, FadeIn(c3, scale=0.5), run_time=0.3, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("students", "6") - 0.05, FadeIn(c6, scale=0.5), run_time=0.3, rate_func=rate_functions.ease_out_back)
        # one minute of squeezing: closer, team by team; a count runs over every head at its own speed
        t_sq = T.word("students", "Թիմերը") - 0.1
        t_back = T.word("students", "Հետո") - 0.45
        self.guard(True)
        self.play_at(t_sq, *[g.act(r=("body", 20.0, 0.62), extra={"grip_a": 1.0}, face="grin") for g in vis],
                     FadeOut(n339), run_time=0.4)
        rates = (2.2, 2.9, 1.8, 2.5, 3.3, 2.0, 2.7, 1.6, 2.4)
        for g, f in zip(vis, rates):
            def sq(m, dt, f=f):
                m.extra["t"] = m.extra.get("t", 0.0) + dt
                m.extra["grip"] = 0.5 - 0.5 * np.cos(TAU * f * m.extra["t"])
                m.extra["n"] = int(f * m.extra["t"])

            g.add_updater(sq)

        def count_m(g):
            box = RoundedRectangle(width=px(62), height=px(40), corner_radius=px(14), fill_color=PANEL, fill_opacity=1,
                                   stroke_color=INK, stroke_width=sw(3.5))
            return VGroup(box, label(str(int(g.extra.get("n", 0))), size=30, weight=850)).move_to(g.top(22)).set_z_index(12)

        counters = [always_redraw(lambda g=g: count_m(g)) for g in vis]
        clk = ValueTracker(0.0)
        clk.add_updater(lambda m, dt: m.increment_value(dt))
        total = max(1.0, t_back - (t_sq + 0.4))
        timer = always_redraw(lambda: self.hud(timer_m(min(1.0, clk.get_value() / total)).move_to(P(884, 330))).set_z_index(40))
        self.add(clk, *counters, timer)
        # (the team of three alone, then the team of six alone: nobody is cut by the frame's edge at either end)
        self.play(self.cam_to(0.5, (200, 1055)), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        t_pan = T.word("students", "ով") - 0.2
        self.play_at(t_pan, self.cam_to(0.56, (740, 1045)), run_time=max(0.6, t_back - t_pan - 0.2),
                     rate_func=rate_functions.ease_in_out_sine)
        # then everyone was asked separately: the grips drop, the camera pulls back
        self.at(t_back, "grips drop")
        timer.clear_updaters()
        clk.clear_updaters()
        self.drop(clk, *counters)
        for g in vis:
            g.idle(blink=True)  # (clears the squeezing too)
        self.play(self.cam_home(), FadeOut(timer),
                  *[g.act(pose="stand", face="smile", r=None, extra={"grip_a": 0.0}) for g in vis], run_time=0.5)
        self.guard(False)
        mids = [(a + b) / 2 for a, b in zip(T3X[:-1], T3X[1:])] + [(a + b) / 2 for a, b in zip(T6X[:-1], T6X[1:])]
        div = VGroup(*[DashedLine(P(x, 872), P(x, 1150), dash_length=px(12), stroke_color=DIM, stroke_width=sw(4))
                       for x in mids]).set_z_index(1)
        self.play_at(T.word("students", "առանձին") - 0.1, LaggedStart(*[Create(d) for d in div], lag_ratio=0.1),
                     *[g.act(face="think", look=(0.0, 0.7)) for g in vis], run_time=0.6)
        # what percent of the team's result is yours: a yellow share over every head
        toks = [token_m().move_to(g.top(36)).set_z_index(6) for g in vis]
        self.play_at(T.word("students", "քանի՞") - 0.1, LaggedStart(*[FadeIn(t_, scale=0.3) for t_ in toks], lag_ratio=0.08),
                     *[g.act(face="talk", look=(0.0, 1.0)) for g in vis], run_time=0.7)
        self.play(*[g.act(face="smile") for g in vis], run_time=0.3)
        # the team of three: its answers in the whole, to scale
        bar_a, bar_b = Whole(CH_X0, CH_X100, ROW_A, h=74), Whole(CH_X0, CH_X100, ROW_B, h=74)
        head_ = VGroup(lab(W_SUM[0], 50, weight=900).move_to(P(540, 218)), lab(W_SUM[1], 50, weight=900).move_to(P(540, 286)))
        dash = DashedLine(P(CH_X100, ROW_A - 58), P(CH_X100, ROW_B + 58), dash_length=px(12), stroke_color=TEAL,
                          stroke_width=sw(6)).set_z_index(9)
        l100 = lab("100%", 38, TEAL, 900).move_to(P(CH_X100, ROW_A - 84))
        self.play_at(T.word("students", "Երեք") - 0.25, FadeOut(hall["banner"]), FadeOut(div),
                     c3.animate.move_to(P(CH_X0 - 8 + c3.width * PX / 2, ROW_A - 74)), Create(bar_a.outline),
                     FadeIn(head_, shift=UP * px(14)), Create(dash), FadeIn(l100), run_time=0.7)
        fr_a, fr_b = (1.04 / 3,) * 3, (1.14 / 6,) * 6
        bl_a, bl_b = bar_a.blocks(fr_a), bar_b.blocks(fr_b)
        self.play_at(T.word("students", "պատասխանների") - 0.1,
                     LaggedStart(*[ReplacementTransform(toks[i], bl_a[i]) for i in range(3)], lag_ratio=0.3),
                     *[vis[i].act(look=(0.4, 1.0)) for i in range(3)], run_time=1.2)
        self.at(T.word("students", "104") - 0.15, "104")
        n_a = self.count_to(lambda v: pct(v), 80, 104, at=P(846, ROW_A), run_time=0.45)
        self.sfx("ding")
        over_a = bar_a.over(1.04)
        self.play(FadeIn(over_a), run_time=0.25)
        # the team of six: six smaller shares, clearly past the mark
        self.play_at(T.word("students", "վեց") - 0.15, c6.animate.move_to(P(CH_X0 - 8 + c6.width * PX / 2, ROW_B - 74)),
                     Create(bar_b.outline), run_time=0.4)
        self.at(T.word("students", "հոգանոցներում") - 0.05, "six shares")
        t0 = self.now
        self.play(LaggedStart(*[ReplacementTransform(toks[3 + i], bl_b[i]) for i in range(6)], lag_ratio=0.5),
                  *[vis[3 + i].act(look=(-0.4, 1.0)) for i in range(6)], run_time=1.26)
        for i, name in ((3, "pluck1"), (4, "pluck2"), (5, "pluck3")):
            self.sfx(name, at=t0 + 0.36 * (0.5 * i + 1))
        self.at(T.word("students", "114") - 0.05, "114")
        about = lab("մոտ", 38, PINK, 850).move_to(P(790, ROW_B - 56))
        self.add(about)
        n_b = self.count_to(lambda v: pct(v, PINK), 100, 114, at=P(846, ROW_B), run_time=0.45)
        self.sfx("chime")
        over_b = bar_b.over(1.14)
        self.play(FadeIn(over_b), run_time=0.25)
        # the pause: two teams, two bars, two overhangs to compare
        self.play_at(T.end("students") + 0.05, pop(over_a, 1.3), pop(over_b, 1.3), run_time=0.7)
        self.museum = [hall["room"], hall["cols"], *vis, c3, c6, bar_a.outline, bar_b.outline, *bl_a, *bl_b,
                       over_a, over_b, n_a, n_b, about, dash, l100]
        self.museum_top = [head_, src]

    # ---------------------------------------------------------------- moving sideways to the next place
    def slide(self, t: float, old: list, plain: list, people: list, side: int = 1, run_time: float = 0.7, what: str = "slide"):
        """The camera slides to a place built beside this one (side 1: to the right); then the old place is dropped
        and the new one is put where the old one was, so every later coordinate is an ordinary one."""
        off = RIGHT * side * px(1120)
        for m in plain:
            m.shift(off)
        for p in people:
            p.place(p.anchor + off)
        self.add(*plain, *people)
        self.play_at(t, self.camera.frame.animate.shift(off), run_time=run_time, rate_func=rate_functions.ease_in_out_sine,
                     what=what)
        self.drop(*old)
        for m in plain:
            m.shift(-off)
        for p in people:
            p.place(p.anchor - off)
        self.camera.frame.shift(-off)

    # ---------------------------------------------------------------- couples: 37 couples, 20 shared activities
    def x_of(self, p: float) -> float:
        return LINE_X0 + (LINE_X1 - LINE_X0) * p

    def answer_line(self) -> dict:
        line = ln((LINE_X0, LINE_Y), (LINE_X1, LINE_Y), INK, 9).set_z_index(10)
        ticks = VGroup(*[ln((x, LINE_Y - 22), (x, LINE_Y + 22), INK, 9) for x in (LINE_X0, LINE_X1)]).set_z_index(10)

        def end(words, right):
            g = VGroup(lab(words[0], 34, INK, 750), lab(words[1], 38, INK, 900)).arrange(DOWN, buff=px(7),
                                                                                         aligned_edge=RIGHT if right else LEFT)
            x = LINE_X1 - 12 - g.width * PX / 2 if right else LINE_X0 + 12 + g.width * PX / 2
            return g.move_to(P(x, LINE_Y + 104))  # (its top is under the marks' lower ends, which reach LINE_Y + 48)

        return {"line": line, "ticks": ticks, "lw": end(W_WIFE, False), "lh": end(W_HUSB, True)}

    def stretch_m(self, her: Mobject, his: Mobject, grow: ValueTracker) -> Mobject:
        """What both count as their own: the pink stretch of the line between the two marks."""
        def build():
            a, b = her.get_center()[0], his.get_center()[0]
            b = a + (b - a) * grow.get_value()
            y = P(0, LINE_Y)[1]
            m = Line(np.array([a, y, 0.0]), np.array([max(b, a + 0.001), y, 0.0]), stroke_color=PINK, stroke_width=sw(30))
            return m.set_z_index(11)

        return always_redraw(build)

    def couples(self):
        T = self.T
        k = kitchen_m()
        self.kitchen = k
        wife, husb = spouse(True), spouse(False)
        self.wife, self.husb = wife, husb
        self.slide(T.start("couples") + 0.02, self.museum + self.museum_top, [k["room"], k["win"], k["counter"]], [wife, husb],
                   what="to the kitchen")
        for g in (wife, husb):
            g.idle(blink=True)
        self.src = None
        # each fills in the questionnaire alone: the pen hand moves over the clipboard
        ph = ValueTracker(0.0)
        ph.add_updater(lambda m, dt: m.increment_value(dt))
        self.add(ph)
        for g, f in ((wife, 7.0), (husb, 5.6)):
            g.hold["r"] = lambda g=g, f=f: g.chest(0, 0.36) + px(g.k) * np.array(
                [30.0 + 9.0 * np.sin(f * ph.get_value()), 6.0 * np.sin(2.3 * f * ph.get_value()), 0.0])
        n37 = lab(W_37, 60, INK, 900).move_to(P(540, 250))
        self.play_at(T.word("couples", "37") - 0.1, FadeIn(n37, shift=UP * px(14)), *self.new_src("couples"), wife.act(look=(-0.3, -0.8)),
                     husb.act(look=(0.3, -0.8)), run_time=0.35)
        # twenty shared activities: a screen rolls down over the wall, the cards of the list
        board = rrect(50, 414, 1030, 850, PANEL, FAINT, line_px=5, radius_px=22).set_z_index(-5)
        cards = [chore_card(c, 84, up=False).move_to(strip_at(i)).set_z_index(12) for i, c in enumerate(CHORES)]
        self.cards = cards
        self.play_at(T.word("couples", "20") - 0.15, FadeIn(board, shift=DOWN * px(60)), run_time=0.35)
        self.play(LaggedStart(*[FadeIn(c, scale=0.3) for c in cards], lag_ratio=0.05), run_time=1.0,
                  rate_func=rate_functions.ease_out_cubic)
        # the questionnaire's own answer line: from "mostly the wife" to "mostly the husband"
        al = self.answer_line()
        self.play_at(T.word("couples", "մասին՝") + 0.15, FadeOut(VGroup(*cards), shift=UP * px(40)), FadeOut(n37),
                     Create(al["line"]), FadeIn(al["ticks"]), run_time=0.45)
        self.play(FadeIn(al["lw"], shift=UP * px(10)), FadeIn(al["lh"], shift=UP * px(10)), run_time=0.3)
        her, his = slash_m(YELLOW).set_z_index(13), slash_m(TEAL).set_z_index(13)
        grow = ValueTracker(0.0)
        stretch = self.stretch_m(her, his, grow)
        big, q = None, None
        for n, (i, pw, phh, word) in enumerate(((0, 0.31, 0.63, "նախաճաշ"), (1, 0.41, 0.56, "աման"), (2, 0.495, 0.53, "աղբը"))):
            t = T.word("couples", word) - 0.3
            new = chore_card(CHORES[i], CARD_D).scale(0.2).move_to(P(CARD_AT[0], CARD_AT[1] - 70)).set_z_index(14)
            grow_new = new.animate(rate_func=rate_functions.ease_out_back).scale(5).move_to(P(*CARD_AT))
            new_q = lab(W_Q[n], 60, INK, 900).move_to(P(540, 250))
            if n == 0:
                # who makes breakfast: her mark nearer her end, his nearer his; what lies between is counted twice
                self.play_at(t, grow_new, FadeIn(new_q, shift=UP * px(14)), run_time=0.32)
                her.move_to(P(self.x_of(pw), LINE_Y))
                his.move_to(P(self.x_of(phh), LINE_Y))
                self.play(FadeIn(her, target_position=wife.chest(0, 0.36), scale=0.3), wife.act(face="talk", look=(0.9, 0.5)),
                          run_time=0.3)
                self.play(FadeIn(his, target_position=husb.chest(0, 0.36), scale=0.3), husb.act(face="talk", look=(-0.9, 0.5)),
                          run_time=0.3)
                self.add(stretch)
                self.play(grow.animate.set_value(1.0), run_time=0.3)
            else:
                self.play_at(t, FadeOut(big, scale=0.3), grow_new, FadeOut(q, shift=UP * px(14)), FadeIn(new_q, shift=UP * px(14)),
                             her.animate.move_to(P(self.x_of(pw), LINE_Y)), his.animate.move_to(P(self.x_of(phh), LINE_Y)),
                             run_time=0.4)
            big, q = new, new_q
        # 27 of the 37 couples: together more than there was to do
        rng = np.random.default_rng(509)
        over_idx = set(int(v) for v in rng.choice(37, 27, replace=False))
        pairs = []
        for n in range(37):
            r_, c_ = divmod(n, 8)
            x = 110 + 122.86 * c_ if r_ < 4 else 110 + 122.86 * (c_ + 1.5)
            pairs.append(pair_m(x, 466 + 68 * r_, rng, float(rng.uniform(8, 19)) if n in over_idx else 0.0))
        for p_ in pairs:
            p_["heads"].set_z_index(12)
            p_["whole"].set_z_index(12)
            if p_["nub"] is not None:
                p_["nub"].set_z_index(13)
        t37 = T.word("couples", "37", 1) - 0.25
        self.at(t37, "37 couples")
        stretch.clear_updaters()
        self.drop(stretch, grow)
        self.play(FadeOut(VGroup(big, q, her, his, *al.values())), wife.act(face="flat", look=(-0.5, -0.8)),
                  husb.act(face="flat", look=(0.5, -0.8)), run_time=0.3)
        self.play(LaggedStart(*[AnimationGroup(FadeIn(p_["heads"], scale=0.4), FadeIn(p_["whole"], scale=0.4)) for p_ in pairs],
                              lag_ratio=0.03), run_time=0.85)
        nubs = [p_["nub"] for p_ in pairs if p_["nub"] is not None]
        n27 = lab(W_27, 72, PINK, 900).move_to(P(540, 258))
        self.play_at(T.word("couples", "27-ը") - 0.1, LaggedStart(*[GrowFromEdge(m, LEFT) for m in nubs], lag_ratio=0.05),
                     run_time=0.8)
        self.play_at(self.now, FadeIn(n27, scale=1.5), run_time=0.25, sfx="ding", sfx_when="end")
        self.play_at(T.word("couples", "ավելին") - 0.05, LaggedStart(*[pop(m, 1.6) for m in nubs], lag_ratio=0.03), run_time=0.9)
        self.play_at(T.word("couples", "քան") - 0.05,
                     LaggedStart(*[p_["whole"].animate(rate_func=there_and_back).set_stroke(width=sw(7)) for p_ in pairs],
                                 lag_ratio=0.02), run_time=0.9)
        # the surplus was not large: one couple's bar, big
        zc = VGroup(card(640, 318, radius_px=30).move_to(P(540, 600)),
                    Head(128, hair=BROWN, style="bob").move_to(P(452, 552)), Head(128, hair=INK, style="short").move_to(P(628, 552)),
                    rrect(330, 672, 716, 712, PANEL, TEAL, line_px=7, radius_px=12),
                    rrect(716, 672, 750, 712, PINK, INK, line_px=5, radius_px=8)).set_z_index(20)
        self.play_at(T.word("couples", "Ավելցուկը") - 0.15, FadeIn(zc, scale=0.25, target_position=pairs[18]["heads"]),
                     run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play(pop(zc[4], 1.35), run_time=0.5)
        self.play_at(T.word("couples", "բայց") - 0.05, FadeOut(zc, scale=0.3), run_time=0.25)
        # on the average estimates it showed on 16 of the 20 activities
        head_ = lab(W_AVG, 44, INK, 850).move_to(P(540, 214))
        wholes, bars = [], []
        for i, c in enumerate(cards):
            x, y = 108 + 96 * (i % 10), 486 + 134 * (i // 10)
            wholes.append(rrect(x - 40, y + 52, x + 20, y + 70, PANEL, TEAL, line_px=4, radius_px=7).set_z_index(12))
            if i not in NO_BAR:
                bars.append(rrect(x + 20, y + 52, x + 20 + float(rng.uniform(7, 20)), y + 70, PINK, INK, line_px=3,
                                  radius_px=4).set_z_index(13))
        self.play_at(T.word("couples", "միջին") - 0.2,
                     FadeOut(VGroup(*[p_["heads"] for p_ in pairs], *[p_["whole"] for p_ in pairs], *nubs)), FadeOut(n27),
                     run_time=0.3)
        self.play(LaggedStart(*[AnimationGroup(FadeIn(c, scale=0.4), FadeIn(w_, scale=0.4)) for c, w_ in zip(cards, wholes)],
                              lag_ratio=0.04), FadeIn(head_, shift=UP * px(12)), run_time=0.9)
        n16 = lab(W_16, 60, PINK, 900).move_to(P(540, 290))
        self.play_at(T.word("couples", "20", 1) - 0.15, LaggedStart(*[GrowFromEdge(b, LEFT) for b in bars], lag_ratio=0.06),
                     run_time=0.8)
        self.play_at(T.word("couples", "16-ում") - 0.05, FadeIn(n16, scale=1.4), run_time=0.3)
        self.grid = {"board": board, "wholes": wholes, "bars": bars, "head": head_, "n16": n16, "ph": ph}

    # ---------------------------------------------------------------- not_bragging: the list also had bad things
    def not_bragging(self):
        T = self.T
        wife, husb, cards, gr, k = self.wife, self.husb, self.cards, self.grid, self.kitchen
        both = (wife, husb)
        self.play_at(T.start("not_bragging") + 0.05, FadeOut(gr["head"]), FadeOut(gr["n16"]), *self.new_src("ross"), run_time=0.3)
        # it looks like plain self-praise: a medal on each chest, polished with a sleeve
        self.play_at(T.word("not_bragging", "իրենց") - 0.25,
                     *[g.act(face="grin", look=(0.0, 0.0), extra={"medal": 1.0}, rate_func=rate_functions.ease_out_back) for g in both],
                     run_time=0.35)
        for n in range(4):
            self.play(*[g.act(r=("body", -34.0 if n % 2 == 0 else -10.0, 0.84)) for g in both], run_time=0.2)
        self.play(*[g.act(r=("body", 30.0, 0.36), face="smile") for g in both], run_time=0.3)
        # but the list also had bad things: four cards turn over
        bad_i = [i for i, c in enumerate(CHORES) if c in BAD]
        t_bad = T.word("not_bragging", "նաև") - 0.3
        for n, i in enumerate(bad_i):
            down = cards[i]
            up = chore_card(CHORES[i], 84).move_to(strip_at(i)).set_z_index(12)
            up.stretch(0.06, 0)
            self.play_at(t_bad + 0.36 * n, down.animate(rate_func=rate_functions.ease_in_quad).stretch(0.06, 0), run_time=0.13)
            self.drop(down)
            self.add(up)
            self.play(up.animate(rate_func=rate_functions.ease_out_quad).stretch(1 / 0.06, 0), run_time=0.15)
            cards[i] = up
        # for example, who starts the arguments: the same answer line
        arg_i = CHORES.index("arg")
        big = chore_card("arg", CARD_D).scale(84 / CARD_D).move_to(strip_at(arg_i)).set_z_index(14)
        al = self.answer_line()
        q = lab(W_Q[3], 60, INK, 900).move_to(P(540, 250))
        self.play_at(T.word("not_bragging", "ով") - 0.3,
                     big.animate(rate_func=rate_functions.ease_out_back).scale(CARD_D / 84).move_to(P(*CARD_AT)),
                     FadeOut(VGroup(*cards), shift=UP * px(40)), FadeIn(q, shift=UP * px(14)),
                     FadeOut(VGroup(*gr["wholes"], *gr["bars"])), Create(al["line"]), FadeIn(al["ticks"]), run_time=0.5)
        self.play(FadeIn(al["lw"], shift=UP * px(10)), FadeIn(al["lh"], shift=UP * px(10)), run_time=0.25)
        # this time the two marks are averages; every single answer is a dot around them
        rng = np.random.default_rng(509)
        xw, xh = self.x_of(0.37), self.x_of(0.61)

        def cloud(xc, color):
            return VGroup(*[Circle(radius=px(6.5), fill_color=color, fill_opacity=0.6, stroke_color=INK, stroke_width=sw(1.5),
                                   stroke_opacity=0.45).move_to(P(xc + float(rng.normal(0, 60)), LINE_Y + float(rng.uniform(-14, 14))))
                            for _ in range(15)]).set_z_index(11)

        dots_w, dots_h = cloud(xw, YELLOW), cloud(xh, TEAL)
        hover = LINE_Y - 44
        her, his = slash_m(YELLOW).move_to(P(xw, hover)).set_z_index(13), slash_m(TEAL).move_to(P(xh, hover)).set_z_index(13)
        la_w, la_h = lab(W_AVG_W, 30, INK, 850), lab(W_AVG_H, 30, INK, 850)
        la_w.move_to(P(xw - 30 - la_w.width * PX / 2, LINE_Y - 104))
        la_h.move_to(P(xh + 30 + la_h.width * PX / 2, LINE_Y - 104))
        self.play_at(T.word("not_bragging", "սկսում") - 0.1,
                     LaggedStart(*[FadeIn(d, scale=0.3) for d in [*dots_w, *dots_h]], lag_ratio=0.04), run_time=0.6)
        self.play(FadeIn(her, shift=DOWN * px(30)), FadeIn(his, shift=DOWN * px(30)), FadeIn(la_w), FadeIn(la_h), run_time=0.3)
        t_land = T.word("not_bragging", "Այստեղ")
        wait = t_land - 0.15 - self.now
        if wait > 0.3:  # a beat of suspense: both marks hover over the line
            self.play(her.animate(rate_func=there_and_back).shift(UP * px(14)), his.animate(rate_func=there_and_back).shift(UP * px(14)),
                      run_time=wait)
        # here too: hers nearer her end, his nearer his; the stretch between them turns pink
        self.play_at(t_land - 0.12, her.animate(rate_func=rate_functions.ease_in_quad).move_to(P(xw, LINE_Y)),
                     his.animate(rate_func=rate_functions.ease_in_quad).move_to(P(xh, LINE_Y)), run_time=0.22, sfx="thud",
                     sfx_when="end")
        grow = ValueTracker(0.0)
        stretch = self.stretch_m(her, his, grow)
        self.add(stretch)
        self.play(grow.animate.set_value(1.0), run_time=0.35)
        # for the first time the two look at each other over their clipboards
        self.play_at(T.word("not_bragging", "իրենց", 1) - 0.1, wife.act(face="surprised", look=(1.0, 0.1), pose={"tilt": 0.09}),
                     husb.act(face="surprised", look=(-1.0, 0.1), pose={"tilt": -0.09}), run_time=0.4)
        # so the wish to look good alone does not explain it: a cross on "only"; the medals stay
        only = chip(W_ONLY, PANEL, INK, size=50, weight=900, icon=medal_m(1.5), pad=(30, 18)).move_to(P(540, 252))
        word = only[1][1]
        cross = cross_mark(86, PINK, 13).move_to(word).set_z_index(Z_TEXT + 2)
        self.play_at(T.word("not_bragging", "Ուրեմն") - 0.1, FadeOut(q, shift=UP * px(14)), run_time=0.25)
        self.play_at(T.word("not_bragging", "միայն") - 0.12, FadeIn(only, scale=0.5), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("not_bragging", "չես") - 0.05, FadeIn(cross, scale=2.4), run_time=0.22)
        self.play(Wiggle(only, scale_value=1.06, rotation_angle=0.012 * TAU, n_wiggles=3), run_time=0.45)
        self.kit_all = [k["room"], k["win"], k["counter"], wife, husb, gr["ph"], gr["board"], big, *al.values(), dots_w,
                        dots_h, her, his, la_w, la_h, stretch, only, cross, self.src]

    # ---------------------------------------------------------------- why: memory, as one possible reason
    def why(self):
        T = self.T
        room = rrect(56, 400, 1024, 1172, PANEL, FAINT, line_px=12, radius_px=150).set_z_index(-10)
        tag_ = chip(W_MAYBE, MINT, INK, size=36, weight=850).move_to(P(540, 258))
        brain = Brain(width_px=210, pose="stand", face="smile", z=2.0).place(P(540, 1150))
        mine = Strip(MINE_Y, [cell_m(it, edge=YELLOW) for it in SEQ_MINE], YELLOW)
        his = Strip(HIS_Y, [cell_m(it, edge=TEAL) for it in SEQ_HIS], TEAL, start=3)
        teal_soft = mix(TEAL, PANEL, 0.45)
        c_mine = chip(W_MINE, YELLOW, INK, size=36).move_to(P(540, MINE_Y - 92))
        c_his = chip(W_HIS, teal_soft, INK, size=36).move_to(P(540, HIS_Y - 92))

        def swap():
            self.drop(*self.kit_all)
            self.src = src_line(SRC["ross"], y=SRC_Y)
            self.add(room, tag_, brain, mine.grp, his.grp, self.src)
            brain.idle()
            mine.attach(self)
            his.attach(self)

        self.cut(T.start("why") + 0.02, swap, focus=self.wife.head_c(), zoom=2.6, what="into the head")
        # the cutting room of memory: two films lie ready, the brain comes to its place
        self.play(brain.pose_to("cheer", face="grin", look=(0.0, 0.6)), run_time=0.3)
        self.play_at(T.word("why", "մեկը") - 0.1, brain.walk_to(P(262, 1150), steps=4), run_time=0.9)
        # your own work comes to mind more easily: her strip is fuller (but has blanks too) ...
        self.play_at(T.word("why", "Քո") - 0.25, FadeIn(c_mine, scale=0.6), brain.pose_to("hold_r", face="smile", look=(0.5, 1.0)),
                     run_time=0.35)
        mine.drive = 1.0
        # ... than someone else's: fewer frames, some seen, some only heard about
        self.play_at(T.word("why", "քան") - 0.2, FadeIn(c_his, scale=0.6), brain.pose_to("think", face="think", look=(0.5, 0.7)),
                     run_time=0.35)
        his.drive = 1.0
        # asked to write down examples: about 11 of their own, about 8 of the partner's
        sx1, sx2, sy = 612, 846, 958
        sh1, sh2 = sheet_m(sx1, sy, YELLOW), sheet_m(sx2, sy, teal_soft)
        self.play_at(T.word("why", "օրինակներ") - 0.15, FadeIn(sh1, shift=UP * px(60)), FadeIn(sh2, shift=UP * px(60)),
                     *self.new_src("recall"), brain.pose_to("point_r", face="smile", look=(1.0, -0.2)), run_time=0.4)

        def tally(x, n, color, t0, t1, sfx=None):
            lines = sheet_lines(x, sy, n)
            v = ValueTracker(0.0)
            live = always_redraw(lambda: chip(str(int(v.get_value() + 0.5)), color, INK, size=46, weight=900).move_to(P(x, 1124)))
            self.at(t0, f"examples {n}")
            self.add(live)
            self.play(LaggedStart(*[Create(l_) for l_ in lines], lag_ratio=0.7), v.animate(rate_func=linear).set_value(n),
                      run_time=max(0.5, t1 - self.now))
            self.drop(live)
            done = chip(f"մոտ {n}", color, INK, size=46, weight=900).move_to(P(x, 1124))
            self.add(done)
            self.play(pop(done, 1.2), run_time=0.3)
            if sfx:
                self.sfx(sfx, at=self.now - 0.3)
            return lines, done

        l1, n1 = tally(sx1, 11, YELLOW, T.word("why", "ամեն"), T.word("why", "11") + 0.1)
        l2, n2 = tally(sx2, 8, teal_soft, T.word("why", "իսկ"), T.word("why", "8") + 0.1, sfx="ding")
        # the researchers' explanation for bigger teams: more teammates, more that can slip by
        self.play_at(T.word("why", "Հետազոտողների") - 0.1, FadeOut(VGroup(sh1, sh2, *l1, *l2, n1, n2)), *self.new_src("schroeder"),
                     brain.pose_to("think", face="think", look=(0.4, 0.8)), run_time=0.4)
        seqs = ["1011010", "0110101", "1101001", "0101101", "1010110"]
        thin = []
        for i, sq in enumerate(seqs):
            st = Strip(700 + 47 * i, [thin_cell(ch == "1") for ch in sq], TEAL, x0=190, x1=890, h=38, pitch=58, speed=64,
                       reel=25, start=i)
            st.drive = 1.0
            thin.append(st)
        his.detach(self)
        self.play_at(T.word("why", "մեծ") - 0.15, FadeOut(his.grp),
                     *[FadeIn(st.grp, shift=DOWN * px(30)) for st in thin[:2]], run_time=0.45)
        for st in thin[:2]:
            st.attach(self)
        rows = VGroup()
        for n, (name, total, val, col) in enumerate(((W_T3, 1.04, "104%", INK), (W_T6, 1.14, "մոտ 114%", PINK))):
            y = 1010 + 84 * n
            rows.add(VGroup(lab(name, 34, INK, 850).move_to(P(462, y)), mini_bar(538, y, total, w100=186),
                            lab(val, 42, col, 900).move_to(P(866, y))))
        self.play_at(T.word("why", "ավելցուկն") - 0.1, LaggedStart(*[FadeIn(r_, shift=LEFT * px(30)) for r_ in rows], lag_ratio=0.4),
                     run_time=0.7)
        self.play_at(T.word("why", "ավելի", 2) - 0.1, LaggedStart(*[FadeIn(st.grp, shift=DOWN * px(30)) for st in thin[2:]],
                                                              lag_ratio=0.3),
                     brain.pose_to("panic", face="worried", look=(0.6, 0.8)), run_time=0.8)
        for st in thin[2:]:
            st.attach(self)
        self.play_at(T.word("why", "աչքիցդ") - 0.1, brain.pose_to("shrug", face="worried", look=(0.0, 0.0)), run_time=0.4)
        # the book's name for it
        term = VGroup(lab(W_TERM[0], 76, INK, 900).move_to(P(540, 226)), lab(W_TERM[1], 40, DIM, 750).move_to(P(540, 298)))
        self.play_at(T.word("why", "Դին") - 0.1, *self.new_src("book"), FadeOut(tag_), brain.pose_to("stand", face="smile"),
                     run_time=0.35)
        self.play_at(T.word("why", "եսակենտրոն") - 0.1, Write(term[0]), run_time=0.8)
        self.play(FadeIn(term[1], shift=UP * px(10)), run_time=0.3)
        # and, in the book's words, it is not a lie: the brain only has the film it has
        for st in thin:
            st.detach(self)
        self.play_at(T.word("why", "գրքի") - 0.3, *[FadeOut(st.grp) for st in thin], FadeOut(rows),
                     FadeIn(his.grp), brain.move_to_size(P(540, 1150), 280), run_time=0.5)
        his.attach(self)
        p_y = strip_piece([("1F37D", None), ("1F373", None)], YELLOW).set_z_index(6)
        p_t = strip_piece([("1F5D1", "eye"), None], TEAL).set_z_index(6)
        p_y.add_updater(lambda m: m.move_to(brain.hand_point("l") + UP * px(40)))
        p_t.add_updater(lambda m: m.move_to(brain.hand_point("r") + UP * px(40)))
        up = dict(lx=-205.0, ly=70.0, rx=205.0, ry=70.0)
        self.play(brain.pose_to(up, face="smile", look=(0.0, 0.6)), run_time=0.35)
        p_y.update()
        p_t.update()
        self.add(p_y, p_t)
        self.play_at(T.word("why", "սուտ") - 0.15, brain.pose_to(dict(lx=-212.0, ly=36.0, rx=212.0, ry=36.0, tilt=0.05, bob=5.0),
                                                              face="smile", look=(0.0, 0.0)), run_time=0.45)
        self.play_at(T.word("why", "անկեղծորեն") - 0.1, brain.pose_to(dict(lx=-212.0, ly=60.0, rx=212.0, ry=60.0, tilt=-0.04, bob=9.0),
                                                                    face="grin"), run_time=0.4)
        self.play(brain.pose_to(dict(lx=-212.0, ly=36.0, rx=212.0, ry=36.0), face="smile"), run_time=0.4)
        self.strips = [mine, his]
        self.head_all = [room, brain, mine.grp, his.grp, c_mine, c_his, p_y, p_t, term, self.src]

    # ---------------------------------------------------------------- fix: first rate the teammates' shares
    def fix(self):
        T = self.T
        hall = hall_m()
        lx, rx = (140, 252, 364), (716, 828, 940)
        team_l = [Guy(height_px=VIS[i][0] * 1.12, hs=1.45, hair_style=VIS[i][2], hair=VIS[i][3], torso=VIS[i][1], face="smile").place(
            P(x, FLOOR)) for i, x in zip((0, 1, 2), lx)]
        team_r = [Guy(height_px=VIS[i][0] * 1.12, hs=1.45, hair_style=VIS[i][2], hair=VIS[i][3], torso=VIS[i][1], face="smile").place(
            P(x, FLOOR)) for i, x in zip((3, 5, 6), rx)]
        bar_a, bar_b = Whole(CH_X0, CH_X100, ROW_A, h=74), Whole(CH_X0, CH_X100, ROW_B, h=74)
        head_ = VGroup(lab(W_SUM[0], 50, weight=900).move_to(P(540, 218)), lab(W_SUM[1], 50, weight=900).move_to(P(540, 286)))
        dash = DashedLine(P(CH_X100, ROW_A - 58), P(CH_X100, ROW_B + 58), dash_length=px(12), stroke_color=TEAL,
                          stroke_width=sw(6)).set_z_index(9)
        l100 = lab("100%", 38, TEAL, 900).move_to(P(CH_X100, ROW_A - 84))
        ca, cb = chip(W_CTRL, PANEL, INK, size=30), chip(W_OTHER, PANEL, INK, size=30)
        ca.move_to(P(CH_X0 - 8 + ca.width * PX / 2, ROW_A - 74))
        cb.move_to(P(CH_X0 - 8 + cb.width * PX / 2, ROW_B - 74))
        src = src_line(SRC["fix"], y=SRC_Y)

        def swap():
            for st in self.strips:
                st.detach(self)
            self.drop(*self.head_all)
            self.src = src
            self.add(hall["room"], hall["cols"], *team_l, *team_r, bar_a.outline, bar_b.outline, dash, l100, ca, cb, head_, src)
            for g in team_l + team_r:
                g.idle(blink=True)

        self.cut(T.word("fix", "Նույն") - 0.75, swap, zoom=0.5, settle=0.86, what="back to the museum")
        # the left team is asked only for its own share
        tok_l = [token_m().move_to(g.top(36)).set_z_index(6) for g in team_l]
        self.play_at(T.word("fix", "երբ") - 0.25, LaggedStart(*[FadeIn(t_, scale=0.3) for t_ in tok_l], lag_ratio=0.15),
                     *[g.act(face="smile", look=(0.0, 1.0)) for g in team_l], pop(ca, 1.08), run_time=0.5)
        # the right team first rates the teammates: each looks at the others, and a grey share appears for each of them
        grey = []
        t_first = T.word("fix", "նախ") - 0.05
        t_own = T.word("fix", "բաժինը,") - 0.1
        step = (t_own - t_first - 0.3) / 3
        self.play_at(t_first, pop(cb, 1.08), run_time=0.25)
        dirs = ((1, 1), (-1, 1), (-1, -1))  # where each one's two teammates stand
        for i, g in enumerate(team_r):
            pair = [block_m(34, 26, color=GREY).move_to(g.top(30) + RIGHT * px(dx)).set_z_index(6) for dx in (-20, 20)]
            grey += pair
            for n, d in enumerate(dirs[i]):
                self.play_at(t_first + 0.3 + step * i + 0.27 * n,
                             g.act(pose="point" if d > 0 else "point_left", face="talk", look=(float(d), 0.0)),
                             FadeIn(pair[n], scale=0.3), run_time=0.22)
            self.play(g.act(pose="stand", face="smile", look=(0.0, 0.8)), run_time=0.16)
        tok_r = [token_m().move_to(g.top(74)).set_z_index(6) for g in team_r]
        self.play_at(t_own, LaggedStart(*[FadeIn(t_, scale=0.3) for t_ in tok_r], lag_ratio=0.15), run_time=0.45)
        # 115% without it ...
        fr_a, fr_b = (1.15 / 3,) * 3, (1.03 / 3,) * 3
        bl_a, bl_b = bar_a.blocks(fr_a), bar_b.blocks(fr_b)
        self.play_at(T.word("fix", "115") - 0.75, LaggedStart(*[ReplacementTransform(tok_l[i], bl_a[i]) for i in range(3)], lag_ratio=0.3),
                     run_time=0.8)
        n_a = self.count_to(lambda v: pct(v, PINK), 100, 115, at=P(846, ROW_A), run_time=0.4)
        over_a = bar_a.over(1.15)
        self.play(FadeIn(over_a), run_time=0.25)
        # ... 103% with it: less, not none
        self.play_at(T.word("fix", "իջնում") - 0.55, LaggedStart(*[ReplacementTransform(tok_r[i], bl_b[i]) for i in range(3)], lag_ratio=0.3),
                     FadeOut(VGroup(*grey)), run_time=0.75)
        self.at(T.word("fix", "103-ի") - 0.1, "103")
        n_b = self.count_to(lambda v: pct(v), 115, 103, at=P(846, ROW_B), run_time=0.45)
        self.sfx("ding")
        over_b = bar_b.over(1.03)
        means = tag(W_MEANS, size=30).move_to(P(846, ROW_B + 80))
        self.play(FadeIn(over_b), FadeIn(means, shift=UP * px(10)), run_time=0.3)
        # but in another study: the students' table again, shares in hand, one clearly the longest
        s = self.table_scene()
        studs = s["studs"]
        widths = (214, 100, 116, 96)
        blocks = [block_m(w, 58, dot=ST_TOPS[i]).move_to(P(SX[i], HOLD_Y)).set_z_index(6) for i, w in enumerate(widths)]
        for g, b in zip(studs, blocks):
            g.pose, g.face, g.look = dict(NEUTRAL), dict(FACES["smile"]), np.array([0.0, -0.3])
            g.hold["l"] = lambda b=b: b.get_left() + RIGHT * px(6)
            g.hold["r"] = lambda b=b: b.get_right() + LEFT * px(6)
            g.refresh()
        study = tag(W_STUDY, size=36).move_to(P(540, 262))
        old = [hall["room"], hall["cols"], *team_l, *team_r, bar_a.outline, bar_b.outline, dash, l100, ca, cb, head_, src,
               *bl_a, *bl_b, n_a, n_b, over_a, over_b, means]
        self.slide(T.word("fix", "Բայց") - 0.2, old, [s["table"], *blocks], studs, side=-1, run_time=0.6, what="back to the table")
        for g in studs:
            g.idle(blink=True)
        self.src = None
        self.play(*self.new_src("caruso"), FadeIn(study, scale=0.6), run_time=0.3)
        me = studs[0]
        # those who felt they had done a lot: in the student's own eyes, a long share (and a heart for the group) ...
        bub = thought_bubble(250, 420, 1016, 694, tail=[(238, 708, 15), (226, 736, 9)], radius_px=60).set_z_index(7)
        rows = []
        for i, w in enumerate((470, 150, 190, 130)):
            y = 472 + 57 * i
            rows.append(VGroup(circ(310, y, 17, ST_TOPS[i], INK, 4), block_m(w, 40).move_to(P(346 + w / 2, y))).set_z_index(8))
        heart = pic("2764", 96).move_to(P(926, 556)).set_z_index(8)
        grey_heart = pic("2764", 54).move_to(P(926, 556)).set_z_index(8)
        for sub in grey_heart.family_members_with_points():
            if sub.get_fill_opacity() > 0:
                sub.set_fill(GREY)
        self.play_at(T.word("fix", "ովքեր") - 0.15, FadeIn(VGroup(bub, rows[0], heart), scale=0.3, target_position=me.top()),
                     blocks[0].animate(rate_func=there_and_back).shift(UP * px(30)), me.act(face="grin", look=(0.3, 0.8)),
                     run_time=0.5)
        self.play_at(T.word("fix", "շատ") - 0.05, pop(rows[0], 1.08), pop(heart, 1.15), run_time=0.5)
        # ... after looking at the others' shares ...
        self.play_at(T.word("fix", "դրանից") - 0.3, me.act(face="smile", look=(1.0, -0.2)),
                     LaggedStart(*[AnimationGroup(FadeIn(r_, shift=RIGHT * px(30)), pop(b, 1.25)) for r_, b in zip(rows[1:], blocks[1:])],
                                 lag_ratio=0.3), run_time=0.75)
        # ... were less happy with their group: the heart shrinks, the block goes down, the arms cross
        self.play_at(T.word("fix", "պակաս") - 0.1, FadeOut(heart, scale=0.5), FadeIn(grey_heart, scale=1.8),
                     blocks[0].animate.move_to(P(SX[0], 986)),
                     me.act(pose="arms_crossed", face="sad", look=(0.6, -0.4), l=None, r=None), run_time=0.5)
        self.table2 = [s["table"], *blocks, *studs, study, bub, *rows, grey_heart]

    # ---------------------------------------------------------------- long_pointer: what only the long video has
    def long_pointer(self):
        T = self.T
        veil_ = rrect(-20, 150, 1100, 1184, BG, None, radius_px=0).set_z_index(20)
        # card 1: the adviser's memory against the secret tapes (an illustration)
        c1 = card(900, 540, radius_px=30).move_to(P(540, 700)).set_z_index(21)
        man = Guy(height_px=340, hs=1.4, outfit="suit", hair_style="slick", hair=DIM, legs=False, face="talk", z=22.0)
        man.hold["r"] = P(342, 692)  # a raised hand: the oath
        man.place(P(250, 968))
        stand = VGroup(rrect(132, 806, 386, 968, TAN, INK, radius_px=10), rrect(118, 790, 400, 818, mix(TAN, INK, 0.25), INK, radius_px=8),
                       ln((188, 790), (176, 742), INK, 6), circ(174, 730, 15, DIM, INK, 4.5)).set_z_index(23)
        tape = tape_m().set_z_index(23)
        reels = tape[1]
        tag_ = tag(W_DRAWN, size=30).move_to(P(222, 472)).set_z_index(24)
        g1 = Group(c1, man, stand, tape, tag_)
        self.play_at(T.start("long_pointer") + 0.05, FadeIn(veil_), FadeIn(g1, shift=LEFT * px(200)), run_time=0.45,
                     rate_func=rate_functions.ease_out_cubic)
        # v2 (Hayk, 2026-12-08: "remove this"): the fix beat is gone, so the pointer follows `why` and clears its picture
        for st in self.strips:
            st.detach(self)
        self.drop(*self.head_all)
        self.src = None
        bub = thought_bubble(410, 458, 704, 640, tail=[(330, 632, 9), (366, 604, 13)], radius_px=50).set_z_index(23)
        tidy = VGroup(Head(58, hair=DIM, style="slick").move_to(P(500, 528)), Head(58, hair=INK, style="short").move_to(P(614, 528)),
                      rrect(452, 572, 662, 590, TAN, INK, line_px=4, radius_px=6), check_mark(34, TEAL, 8).move_to(P(557, 610))).set_z_index(24)
        self.play_at(T.word("long_pointer", "հիշողությունը") - 0.1, FadeIn(VGroup(bub, tidy), scale=0.4), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        for r_ in reels:
            r_.add_updater(lambda m, dt: m.rotate(-3.2 * min(dt, 0.1), about_point=m[0].get_center()))
        zz = zigzag((640, 650), (736, 716), n=4, amp=15, color=PINK, width_px=9).set_z_index(25)
        self.play_at(T.word("long_pointer", "ձայնագրություններով") - 0.1, Create(zz[0]), Create(zz[1]), run_time=0.45)
        self.play(man.act(face="worried", look=(1.0, -0.2)), run_time=0.35)
        g1.add(bub, tidy, zz)
        # card 2: the fish you caught grows from year to year
        c2 = card(900, 540, radius_px=30).move_to(P(540, 700)).set_z_index(26)
        fish = fish_m(170).move_to(P(540, 770)).set_z_index(28)
        guy = Guy(height_px=450, hs=1.4, hair_style="short", hair=BROWN, torso=MINT, face="smile", z=27.0)
        guy.over.append(hat_prop)
        guy.hold["l"] = lambda: fish.get_left() + RIGHT * px(10)
        guy.hold["r"] = lambda: fish.get_right() + LEFT * px(10)
        guy.place(P(540, 960))
        g2 = Group(c2, guy, fish)
        self.play_at(T.word("long_pointer", "ինչու") - 0.15, FadeIn(g2, shift=LEFT * px(200)), run_time=0.4,
                     rate_func=rate_functions.ease_out_cubic)
        for r_ in reels:
            r_.clear_updaters()
        t_year = T.word("long_pointer", "տարեցտարի") - 0.05
        for n, (w, face) in enumerate(((290, "smile"), (500, "grin"), (1030, "grin"))):
            page = card(900, 540, radius_px=30).move_to(c2).set_z_index(30)  # a calendar page: the next year
            self.at(t_year + 0.42 * n, "a year")
            self.add(page)
            fish.scale(px(w) / fish.width).move_to(P(540, 770 + 20 * n))
            guy.face = dict(FACES[face])
            guy.refresh()
            self.play(page.animate(rate_func=rate_functions.ease_in_quad).stretch(0.02, 1, about_edge=UP), run_time=0.24)
            self.drop(page)
        # see the long video
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 740))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, g1.animate.scale(0.36).move_to(P(300, 492)),
                     g2.animate.scale(0.36).move_to(P(780, 492)), run_time=0.45, rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeIn(pill[0], scale=0.5), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(pill[1], shift=UP * px(14)), run_time=0.3)
        hold = T.start("takeaway") - 0.1 - self.now
        if hold > 0.6:
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.04), run_time=hold / 2)
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.04), run_time=hold / 2)
        self.pointer = Group(g1, g2, pill)
        self.veil2 = veil_

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        s = self.table_scene()
        self.ts = s
        studs = s["studs"]
        for g in studs:
            g.pose, g.face = dict(NEUTRAL), dict(FACES["smile"])
            g.refresh()
        late = (s["ttl"], s["l_whole"], s["l_100"])  # text lies over the veil: it comes in with the picture
        self.add(*[m for m in self.table_all(s) if not any(m is x for x in late)])
        self.play_at(T.start("takeaway") + 0.02, FadeOut(self.pointer, shift=UP * px(140) + RIGHT * px(160)), FadeOut(self.veil2),
                     FadeIn(s["l_whole"]), FadeIn(s["l_100"]), run_time=0.45)
        for g in studs:
            g.idle(blink=True)

        def bubble(i, items):
            x = SX[i]
            tb = thought_bubble(x - 116, 600, x + 116, 696, tail=[(x + 30, 706, 6)], radius_px=40).set_z_index(9)
            return VGroup(tb, strip_piece(items, YELLOW, w=52, h=38).move_to(P(x, 648)).set_z_index(10))

        # when it seems you did everything: the fuller strip of your own work
        b0 = bubble(0, [("1F37D", None), ("1F373", None), ("1F6D2", None)])
        self.play_at(T.word("takeaway", "ամեն") - 0.1, FadeIn(b0, scale=0.4), studs[0].act(face="grin", look=(0.0, 0.7)),
                     run_time=0.4, rate_func=rate_functions.ease_out_back)
        l1 = lab(W_END[0], 50, INK, 900).move_to(P(540, 200))
        l2 = lab(W_END[1], 50, INK, 900).move_to(P(540, 260))
        l3 = lab(W_END[2], 58, INK, 900).move_to(P(540, 324))
        hl = hilite(l3)
        self.play_at(T.word("takeaway", "մարդիկ") - 0.15, Write(l1), run_time=0.5)
        # people can sincerely overestimate their share: the same over two of the other three, not over everyone
        b2 = bubble(2, [("1F5D1", None), None, ("1F9F9", None)])
        b3 = bubble(3, [("1F455", None), ("1F9FC", None), None])
        self.play(LaggedStart(FadeIn(b2, scale=0.4), FadeIn(b3, scale=0.4), lag_ratio=0.4), pop(s["pink"], 1.35),
                  studs[2].act(look=(0.0, 0.7)), studs[3].act(look=(0.0, 0.7)), run_time=0.6)
        self.play_at(T.word("takeaway", "գերագնահատել") - 0.1, Write(l2), run_time=0.6)
        # maybe you too
        qm = lab("?", 96, PINK, 900).move_to(P(SX[1] - 6, 650))
        self.play_at(T.word("takeaway", "Գուցե") - 0.1, FadeIn(hl, scale=0.7), Write(l3),
                     studs[0].act(face=dict(FACES["smile"], r=7.0), look=(0.0, 0.0)), FadeIn(qm, scale=0.3), run_time=0.45)
        # back to the first frame for the loop, under the end card
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(b0, b2, b3, qm, l1, l2, l3, hl)), FadeIn(s["ttl"]),
                     *[g.act(pose=POSE_AWE, face="surprised", look=self.look_at(g, (900, 470))) for g in studs], run_time=0.7)

    BEATS = ["hook", "students", "couples", "not_bragging", "why", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
        if getattr(self, "partial", False):  # a stretch does not reach finish(): say what was late here
            for what, by in self.late:
                log.warning("late by %.2f s: %s", by, what)
