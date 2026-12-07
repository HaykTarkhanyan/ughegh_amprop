"""Doorway Short (03_shorts/mem_doorway): the picture, timed from mem_doorway/build/timeline.json (DECISIONS #42,
#44). First of the Shorts from chapter 2 (memory) of Dean Burnett's "The Idiot Brain".

Home base is a flat cut open from the side: a living room, a teal doorway, a kitchen. One person walks the same
route three times (the hook's last step, the whole walk, the walk with the cure). The picture leaves the flat for
the room inside the head (a short open shelf and the channel's mascot), for the laboratory of Radvansky et al., 2011
(a floor plan, the test as it was run, two bars to scale), for a film strip (the event-boundary hypothesis) and for
the 2021 replication (four cards, one of them opened). Facts and their checks: mem_doorway/FACTS.md; what the
fact-check changed: PLAN.md.

Colours: yellow = the thing to remember (the scissors, the objects in the box) and the highlighter, pink = what
pushes it out or goes wrong (the phone's chat bubble, question marks, the extra length of the 28% bar, the wrong
"yes"), teal = the door as a boundary (door frames, the strip's boundary) and the same-room bar, mint = floors,
grey dashed = forgotten.

Shared pieces: brain_kit.py, characters.py (Person, Brain).

Render from 03_shorts/manim/ (a preview is 540x960, see paper.py), always through lock.py:
  python lock.py mem_doorway-preview -- uv run manim --disable_caching -o mem_doorway_preview scenes/mem_doorway.py MemDoorway
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py mem_doorway-final -- uv run manim --disable_caching -o mem_doorway scenes/mem_doorway.py MemDoorway
Runtime: see the log line "scene time"; the 30 fps preview took about 3 min on the render box.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, POSES, Brain, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (all in PLAN.md, linted)
W_TITLE = ("Ինչի՞ համար", "էի եկել")
W_SCISSORS = "մկրատ"
W_STM = "կարճաժամկետ հիշողություն"
W_ABOUT = "մոտ 3-5 բան"
W_DEPENDS = "նայած ինչ ու ում համար"
W_FROM_BOOK = "համեմատությունը՝ գրքից"
W_POSSIBLE = "հնարավոր բացատրություն"
W_SCHEMA = "սխեմա"
W_60 = "60 ուսանող"
W_SAME_ROOM, W_BY_DOOR = "նույն սենյակ", "դռնով"
W_2MIN = "2 րոպե"
W_RED_CUBE = "կարմիր խորանարդ"
W_YES, W_NO = "այո", "ոչ"
W_ERRORS = "սխալներ"
W_BAR1, W_BAR2 = "նույն սենյակ՝ 23%", "դռնից հետո՝ 28%"
W_HYP = "վարկած"
W_EP1, W_EP2 = "դրվագ 1", "դրվագ 2"
W_PREV = "նախորդ դրվագ"
W_EP_LINE = "վարկած՝ դուռը դրվագի սահման է"
W_EXPS = ("փորձ 1", "փորձ 2", "փորձ 3", "փորձ 4")
W_OTHER = "այլ փորձեր, նույն հարցը"
W_NO_DIFF = "տարբերություն չգտան"
W_COUNT_BACK = "հետ է հաշվում"
W_MORE_YES = "ավելի շատ սխալ «այո»"
W_UNCLEAR = "դեռ պարզ չէ"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "#2 Հիշողություն · «Ապուշ ուղեղը»"
W_END = ("Մեկ-մեկ այդպես մոռանալը սովորական բան է։", "Կարճաժամկետ հիշողության մեջ", "միանգամից քիչ բան է տեղավորվում")
SRC_HOOK = "վարկած · Radvansky & Copeland, 2006"
SRC_SHELF = "Դին Բըրնեթ, «Ապուշ ուղեղը» · Cowan, 2010՝ 3-5 միավոր, երիտասարդներ"
SRC_DOOR = "Radvansky, Krawietz & Tamplin, 2011 · փորձ 2՝ 60 մարդ"
SRC_EPISODES = "Radvansky et al., 2011՝ event boundary · վարկած"
SRC_DOUBT = "McFadyen et al., BMC Psychology, 2021 · 4 փորձ"
SRC_ADVICE = "Դին Բըրնեթ, «Ապուշ ուղեղը»՝ կրկնությունը"

WOOD = mix(SKIN, FAINT, 0.5)
SOFA = mix(MINT, DIM, 0.3)
WALL = mix(BG, FAINT, 0.5)
SKY = mix(MINT, PANEL, 0.62)
STEEL = mix(DIM, PANEL, 0.55)
WATER = mix(TEAL, PANEL, 0.72)
SAND = mix(SKIN, PANEL, 0.45)
FOAM = mix(SKIN, PANEL, 0.72)
COFFEE = mix(SKIN, INK, 0.45)

FLOOR_Y = 1120
MAN_H = 420
SOFA_X, DOOR_X, KITCHEN_X, DRAWER_X = 215, 545, 724, 800   # where the person sits, crosses, stops, opens the drawer
BUB_W, BUB_H, BUB_Y = 400, 226, 526


def setz(m: Mobject, z: float) -> Mobject:
    m.set_z_index(z)
    return m


# ---------------------------------------------------------------- the scissors, the phone's chat bubble, small things
def scissors_m(size: float = 150, open_: float = 0.5, dashed: bool = False, handle: str = YELLOW) -> VGroup:
    """A pair of scissors about its pivot (the origin), the blades to the right. open_: the angle between the blades.
    dashed: only a grey dashed outline (a thing that has slipped the mind)."""
    s = px(size)
    g = VGroup()
    for sign in (1, -1):
        a = sign * open_ / 2
        d = np.array([np.cos(a), np.sin(a), 0.0])
        n = np.array([-d[1], d[0], 0.0])
        blade = Polygon(n * s * 0.05 - d * s * 0.06, d * s * 0.56, -n * s * 0.05 - d * s * 0.06, fill_color=STEEL,
                        fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        blade.joint_type = LineJointType.ROUND
        shank = Line(-d * s * 0.02, -d * s * 0.26, stroke_color=INK, stroke_width=sw(size * 0.085))
        ring = Circle(radius=s * 0.125, stroke_color=handle, stroke_width=sw(size * 0.075), fill_opacity=0).move_to(
            -d * s * 0.37 + n * s * 0.02 * sign)
        ring_edge = VGroup(Circle(radius=s * 0.125 + px(size * 0.05), stroke_color=INK, stroke_width=sw(3), fill_opacity=0),
                           Circle(radius=s * 0.125 - px(size * 0.05), stroke_color=INK, stroke_width=sw(3),
                                  fill_opacity=0)).move_to(ring)
        if dashed:
            for m in (blade, ring_edge[0]):
                g.add(DashedVMobject(m.copy().set_fill(opacity=0).set_stroke(DIM, width=sw(6)), num_dashes=11,
                                     dashed_ratio=0.6))
        else:
            g.add(shank, ring, ring_edge, blade)
    if not dashed:
        g.add(Circle(radius=s * 0.03, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)))
    return g


class Snips(VGroup):
    """Scissors with a state: where they are (at), how far open, how solid (1 the real yellow pair, 0 the dashed
    grey outline) and how visible. rebuild() draws them; live() rebuilds every frame."""

    def __init__(self, size: float = 150, z: float = 9.0, solid: float = 1.0, alpha: float = 1.0, rot: float = 0.35):
        super().__init__()
        self.size, self.z, self.rot = size, z, rot
        self.open, self.solid, self.vis = ValueTracker(0.5), ValueTracker(solid), ValueTracker(alpha)
        self.at = ORIGIN.copy()
        self.add(*self._draw().submobjects)
        self.set_z_index(z)

    def _draw(self) -> VGroup:
        o, s, a = self.open.get_value(), self.solid.get_value(), self.vis.get_value()
        g = VGroup(soften(scissors_m(self.size, o, dashed=True), (1 - s) * a), soften(scissors_m(self.size, o), s * a))
        return g.rotate(self.rot, about_point=ORIGIN).shift(self.at)

    def rebuild(self) -> "Snips":
        self.become(self._draw())
        self.set_z_index(self.z)
        return self

    def put(self, point: np.ndarray) -> "Snips":
        self.at = np.array(point, dtype=float)
        return self.rebuild()

    def live(self) -> "Snips":
        self.clear_updaters()
        self.add_updater(lambda m: m.rebuild())
        return self

    def snip(self, times: int = 2, **kw):
        """The blades close and open."""
        o = self.open.get_value()

        def upd(m, t):
            m.open.set_value(o * (0.15 + 0.85 * abs(np.cos(np.pi * times * t))))
            m.rebuild()

        return UpdateFromAlphaFunc(self, upd, **kw)


def chat_m(w: float = 90, alpha: float = 1.0) -> VGroup:
    """The phone's chat bubble: pink, three white dots, a small tail."""
    s = px(w)
    body = RoundedRectangle(width=s, height=s * 0.7, corner_radius=s * 0.24, fill_color=PINK, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    tail = Polygon(LEFT * s * 0.3 + DOWN * s * 0.3, LEFT * s * 0.08 + DOWN * s * 0.3, LEFT * s * 0.34 + DOWN * s * 0.56,
                   fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    tail.joint_type = LineJointType.ROUND
    patch = Rectangle(width=s * 0.2, height=s * 0.08, fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(
        LEFT * s * 0.19 + DOWN * s * 0.31)
    dots_ = VGroup(*[Circle(radius=s * 0.07, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(RIGHT * s * 0.22 * i)
                     for i in (-1, 0, 1)])
    g = VGroup(tail, body, patch, dots_)
    return soften(g, alpha) if alpha < 1 else g


def note_m(h: float = 100) -> VGroup:
    """A music note (a tune stuck in the head)."""
    s = px(h)
    head = Ellipse(width=s * 0.42, height=s * 0.3, fill_color=INK, fill_opacity=1, stroke_width=0).rotate(0.35).shift(
        LEFT * s * 0.1 + DOWN * s * 0.34)
    stem = Line(RIGHT * s * 0.085 + DOWN * s * 0.3, RIGHT * s * 0.085 + UP * s * 0.46, stroke_color=INK, stroke_width=sw(h * 0.07))
    flag = VMobject(stroke_color=INK, stroke_width=sw(h * 0.08))
    flag.set_points_smoothly([RIGHT * s * 0.085 + UP * s * 0.46, RIGHT * s * 0.3 + UP * s * 0.3, RIGHT * s * 0.3 + UP * s * 0.08])
    flag.cap_style = CapStyleType.ROUND
    return VGroup(head, stem, flag)


def loaf_m(w: float = 110) -> VGroup:
    """A loaf of bread with three cuts."""
    s = px(w)
    body = RoundedRectangle(width=s, height=s * 0.56, corner_radius=s * 0.26, fill_color=mix(SKIN, YELLOW, 0.2),
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    cuts = VGroup(*[Line(LEFT * s * 0.07 + UP * s * 0.14, RIGHT * s * 0.07 + DOWN * s * 0.06, stroke_color=mix(SKIN, INK, 0.5),
                         stroke_width=sw(5)).shift(RIGHT * s * 0.26 * i) for i in (-1, 0, 1)])
    return VGroup(body, cuts)


def calendar_m(w: float = 90) -> VGroup:
    """A calendar leaf: a grey header with two rings, a few day marks."""
    s = px(w)
    page = RoundedRectangle(width=s, height=s * 1.08, corner_radius=s * 0.12, fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5))
    head = RoundedRectangle(width=s, height=s * 0.3, corner_radius=s * 0.12, fill_color=DIM, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5)).shift(UP * s * 0.39)
    rings = VGroup(*[Line(UP * s * 0.62, UP * s * 0.44, stroke_color=INK, stroke_width=sw(6)).shift(RIGHT * s * 0.24 * i)
                     for i in (-1, 1)])
    marks = VGroup(*[Circle(radius=s * 0.055, fill_color=FAINT if (i, j) != (1, 1) else PINK, fill_opacity=1, stroke_width=0).shift(
        RIGHT * s * 0.25 * (i - 1) + DOWN * s * (0.02 + 0.25 * j)) for i in range(3) for j in range(2)])
    return VGroup(page, head, rings, marks)


def sock_m(h: float = 100) -> VGroup:
    """One sock."""
    s = px(h)
    pts = [(-0.18, 0.5), (0.18, 0.5), (0.18, -0.12), (0.44, -0.3), (0.44, -0.5), (0.02, -0.5), (-0.18, -0.26)]
    body = Polygon(*[np.array([x * s, y * s, 0.0]) for x, y in pts], fill_color=MINT, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5))
    body.round_corners(radius=s * 0.1)
    cuff = Line(LEFT * s * 0.18 + UP * s * 0.32, RIGHT * s * 0.18 + UP * s * 0.32, stroke_color=INK, stroke_width=sw(4))
    return VGroup(body, cuff)


def key_m(w: float = 100) -> VGroup:
    """A door key."""
    s = px(w)
    bow = Circle(radius=s * 0.2, stroke_color=INK, stroke_width=sw(w * 0.11), fill_opacity=0).shift(LEFT * s * 0.3)
    stem = Line(LEFT * s * 0.1, RIGHT * s * 0.5, stroke_color=INK, stroke_width=sw(w * 0.1))
    teeth = VGroup(*[Line(RIGHT * s * x, RIGHT * s * x + DOWN * s * 0.16, stroke_color=INK, stroke_width=sw(w * 0.09))
                     for x in (0.3, 0.45)])
    return VGroup(bow, stem, teeth)


def cup_m(w: float = 100) -> VGroup:
    """A cup with a handle (side view)."""
    s = px(w)
    body = RoundedRectangle(width=s * 0.66, height=s * 0.62, corner_radius=s * 0.14, fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5))
    ear = Arc(radius=s * 0.17, start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(5)).shift(RIGHT * s * 0.33)
    return VGroup(ear, body)


def plug_m(w: float = 100) -> VGroup:
    """A phone charger: a block with two pins and a cable."""
    s = px(w)
    block = RoundedRectangle(width=s * 0.46, height=s * 0.46, corner_radius=s * 0.08, fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5)).shift(LEFT * s * 0.1)
    pins = VGroup(*[Line(LEFT * s * 0.33, LEFT * s * 0.5, stroke_color=INK, stroke_width=sw(5)).shift(UP * s * 0.11 * i)
                    for i in (-1, 1)])
    cable = VMobject(stroke_color=INK, stroke_width=sw(5))
    cable.set_points_smoothly([RIGHT * s * 0.13, RIGHT * s * 0.34 + DOWN * s * 0.1, RIGHT * s * 0.3 + DOWN * s * 0.36,
                               RIGHT * s * 0.5 + DOWN * s * 0.4])
    return VGroup(pins, cable, block)


def dashed_of(m: Mobject, dashes: int = 16) -> VGroup:
    """The grey dashed outline of a drawing (every part that has an outline or a fill)."""
    g = VGroup()
    for sub in m.family_members_with_points():
        g.add(DashedVMobject(sub.copy().set_fill(opacity=0).set_stroke(DIM, width=sw(4), opacity=1), num_dashes=dashes,
                             dashed_ratio=0.55))
    return g


def magnifier_m(r: float = 76) -> VGroup:
    """A magnifying glass: a ring, a pale lens, a handle to the lower right."""
    R = px(r)
    lens = Circle(radius=R, fill_color=PANEL, fill_opacity=0.35, stroke_color=INK, stroke_width=sw(11))
    shine = Arc(radius=R * 0.66, start_angle=2.0, angle=0.9, stroke_color=PANEL, stroke_width=sw(7))
    d = np.array([np.cos(-0.8), np.sin(-0.8), 0.0])
    handle = Line(d * R * 1.05, d * R * 2.1, stroke_color=INK, stroke_width=sw(20))
    handle.cap_style = CapStyleType.ROUND
    return VGroup(handle, lens, shine)


# ---------------------------------------------------------------- the flat (home base)
def flat_set() -> dict:
    """The flat cut open from the side: a living room (sofa, lamp, a window with the house across the street), the
    wall with the teal doorway, the kitchen (counter with a drawer, a jazzve on the stove, a fridge)."""
    wall = rrect(60, 430, 1020, FLOOR_Y, PANEL, INK, radius_px=30).set_z_index(-12)
    floor = VGroup(rrect(40, FLOOR_Y - 4, 1040, FLOOR_Y + 34, MINT, INK, radius_px=12)).set_z_index(-11)
    # the window of the living room, the house across the street in it
    win = VGroup(rrect(112, 500, 400, 716, SKY, INK, radius_px=14),
                 rrect(150, 566, 362, 714, WALL, INK, line_px=4, radius_px=6),
                 *[rrect(x - 22, 606, x + 22, 668, PANEL, INK, line_px=4, radius_px=5) for x in (194, 256, 318)],
                 curve([(256, 502), (256, 564)], INK, 4, smooth=False),
                 rrect(100, 712, 412, 730, PANEL, INK, line_px=5, radius_px=6)).set_z_index(-11)
    sofa = VGroup(rrect(84, 880, 346, 1070, SOFA, INK, radius_px=30),
                  rrect(70, 986, 126, 1096, SOFA, INK, radius_px=22), rrect(304, 986, 360, 1096, SOFA, INK, radius_px=22),
                  rrect(112, 1010, 318, 1090, mix(SOFA, PANEL, 0.25), INK, radius_px=18),
                  rrect(96, 1090, 116, FLOOR_Y, INK, None, radius_px=4), rrect(314, 1090, 334, FLOOR_Y, INK, None, radius_px=4))
    lamp = VGroup(curve([(430, 800), (430, FLOOR_Y)], INK, 7, smooth=False),
                  rrect(402, FLOOR_Y - 12, 458, FLOOR_Y, INK, None, radius_px=5),
                  poly([(404, 716), (456, 716), (476, 804), (384, 804)], FAINT, INK, radius_px=8))
    left = VGroup(sofa, lamp).set_z_index(-9)
    # the wall between the rooms: its upper part, and the doorway under it, seen a little from the side
    above = poly([(500, 430), (590, 430), (590, 640), (500, 668)], WALL, INK).set_z_index(-8)
    far = curve([(500, 668), (500, 1110)], TEAL, 14, smooth=False).set_z_index(-8)
    lintel = curve([(500, 668), (590, 640)], TEAL, 14, smooth=False).set_z_index(2)
    near = curve([(590, 640), (590, 1132)], TEAL, 14, smooth=False).set_z_index(2)
    leaf = VGroup(poly([(596, 646), (636, 658), (636, 1138), (596, 1130)], WOOD, INK, radius_px=4),
                  Circle(radius=px(7), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(625, 900))).set_z_index(2.2)
    # the kitchen
    counter = VGroup(rrect(752, 936, 928, FLOOR_Y, WOOD, INK, radius_px=10),
                     rrect(742, 920, 938, 944, PANEL, INK, radius_px=8),
                     rrect(770, 1040, 910, 1100, mix(WOOD, PANEL, 0.3), INK, line_px=4, radius_px=8))
    drawer = VGroup(rrect(770, 962, 910, 1024, mix(WOOD, PANEL, 0.3), INK, line_px=5, radius_px=8),
                    Circle(radius=px(9), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(840, 993)))
    stove = VGroup(rrect(840, 904, 924, 922, DIM, INK, line_px=4, radius_px=5))
    jazzve = VGroup(poly([(862, 860), (902, 860), (910, 904), (854, 904)], STEEL, INK, line_px=4, radius_px=5),
                    curve([(860, 868), (818, 852)], INK, 7, smooth=False))
    fridge = VGroup(rrect(938, 716, 1012, FLOOR_Y, PANEL, INK, radius_px=12),
                    curve([(938, 880), (1012, 880)], INK, 5, smooth=False),
                    curve([(952, 800), (952, 850)], INK, 6, smooth=False), curve([(952, 910), (952, 980)], INK, 6, smooth=False))
    right = VGroup(counter, stove, jazzve, fridge).set_z_index(-9)
    drawer.set_z_index(-8.8)
    return {"wall": wall, "floor": floor, "win": win, "left": left, "above": above, "far": far, "lintel": lintel,
            "near": near, "leaf": leaf, "right": right, "drawer": drawer, "jazzve": jazzve}


FLAT_KEYS = ("wall", "floor", "win", "left", "above", "far", "lintel", "near", "leaf", "right", "drawer")


def flat_parts(f: dict) -> list:
    return [f[k] for k in FLAT_KEYS]


def steam_m(at: tuple = (882, 842)) -> VGroup:
    """Two wisps over the jazzve."""
    x, y = at
    return VGroup(*[curve([(x + dx, y), (x + dx - 8, y - 16), (x + dx + 8, y - 32), (x + dx, y - 48)], FAINT, 5)
                    for dx in (-12, 12)]).set_z_index(-8.9)


def walker() -> Person:
    return Person(height_px=MAN_H, outfit="casual", pose="stand", face="smile")


POSE_SIT_PAPER = dict(POSES["sit"], la=0.32, le=-1.85, ra=0.32, re=-1.85, nod=0.6)
POSE_SIT = dict(POSES["sit"])
POSE_PHONE = dict(POSES["phone"])
POSE_HOLD_UP = dict(POSES["stand"], ra=2.6, re=0.2, bob=8.0, la=0.5, le=0.6)
POSE_DRAWER = dict(POSES["stand"], ra=1.0, re=-0.9, lean=0.14)
POSE_POCKET = dict(POSES["stand"], tilt=0.16, nod=0.8)


def paper_fn(p: Person, j: dict) -> VGroup:
    """A sheet of paper in both hands, a dashed cut line across it."""
    c = (j["l_hand"] + j["r_hand"]) / 2 + np.array([0.0, 22.0])
    k = p.k
    sheet = RoundedRectangle(width=px(96 * k), height=px(118 * k), corner_radius=px(6 * k), fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(4 * k)).move_to(p._P(c))
    cut = DashedLine(sheet.get_left() + RIGHT * px(8 * k), sheet.get_right() + LEFT * px(8 * k), dash_length=px(9 * k),
                     stroke_color=DIM, stroke_width=sw(4 * k)).shift(UP * px(8 * k))
    return VGroup(sheet, cut)


def paper_m() -> VGroup:
    """The same sheet, left lying on the sofa."""
    sheet = RoundedRectangle(width=px(100), height=px(124), corner_radius=px(6), fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(4))
    cut = DashedLine(sheet.get_left() + RIGHT * px(8), sheet.get_right() + LEFT * px(8), dash_length=px(9), stroke_color=DIM,
                     stroke_width=sw(4)).shift(UP * px(8))
    return VGroup(sheet, cut).rotate(-0.5).move_to(P(160, 1000)).set_z_index(-8.5)


def phone_fn(lit) -> callable:
    """The phone in both hands; lit() -> 0..1 makes its screen pink."""
    def fn(p: Person, j: dict) -> VGroup:
        c = (j["l_hand"] + j["r_hand"]) / 2 + np.array([0.0, 14.0])
        k = p.k
        body = RoundedRectangle(width=px(46 * k), height=px(78 * k), corner_radius=px(8 * k), fill_color=INK, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(3 * k)).move_to(p._P(c))
        screen = RoundedRectangle(width=px(36 * k), height=px(62 * k), corner_radius=px(5 * k),
                                  fill_color=mix(PANEL, PINK, 0.75 * lit()), fill_opacity=1, stroke_width=0).move_to(body)
        return VGroup(body, screen)
    return fn


def pocket_fn(glow) -> callable:
    """The trouser pocket lights pink when the phone pings; glow() -> 0..1."""
    def fn(p: Person, j: dict) -> VGroup:
        a = glow()
        c = j["r_hip"] + np.array([14.0, -22.0])
        k = p.k
        m = RoundedRectangle(width=px(30 * k), height=px(46 * k), corner_radius=px(8 * k), fill_color=PINK, fill_opacity=a,
                             stroke_color=PINK, stroke_width=sw(3 * k), stroke_opacity=a).move_to(p._P(c))
        halo = Circle(radius=px(40 * k), fill_color=PINK, fill_opacity=0.25 * a, stroke_width=0).move_to(m)
        return VGroup(halo, m)
    return fn


def held_scissors_fn(p: Person, j: dict) -> VGroup:
    """The real scissors in the raised hand."""
    return scissors_m(150 * p.k / 1.05, 0.55).rotate(PI / 2 + 0.2).move_to(p._P(j["r_hand"] + np.array([4.0, 30.0])))


class Bubble:
    """The thought bubble: a white card that trails the thinker's head like a balloon, small circles between them,
    and things inside it that travel with it.

        b = Bubble(scene, person); b.add(snips, (0, 0), put=snips.put); b.show(); b.follow()

    The card's centre stays at y BUB_Y and inside the frame; w (a ValueTracker, px) widens it."""

    def __init__(self, scene, person: Person, z: float = 8.0, x: float | None = None):
        self.scene, self.person, self.z = scene, person, z
        self.w = ValueTracker(BUB_W)
        self.items: list = []
        self.c = np.array(P(self.target_x() if x is None else x, BUB_Y))
        self.card = VGroup()
        self.tail = VGroup()
        self.driver = Mobject()
        self.lag = 5.0
        self.place()

    def target_x(self) -> float:
        hx = self.person.head_point(0, 0)[0] * PX + 540
        half = self.w.get_value() / 2
        return float(np.clip(hx + 36, 70 + half, 1010 - half))

    def add(self, mob: Mobject, off: tuple = (0, 0), put=None) -> Mobject:
        self.items.append([mob, off, put])
        self.place()
        return mob

    def drop_item(self, mob: Mobject):
        self.items = [it for it in self.items if it[0] is not mob]

    def spot(self, off: tuple = (0, 0)) -> np.ndarray:
        return self.c + np.array([px(off[0]), -px(off[1]), 0.0])

    def place(self):
        w = self.w.get_value()
        cx, cy = self.c[0] * PX + 540, 960 - self.c[1] * PX
        new = rrect(cx - w / 2, cy - BUB_H / 2, cx + w / 2, cy + BUB_H / 2, PANEL, INK, radius_px=60)
        if len(self.card.submobjects) == 0:
            self.card.add(new)
        else:
            self.card[0].become(new)
        self.card.set_z_index(self.z)
        head = self.person.head_point(0, 50)
        foot = np.array([np.clip(head[0], self.c[0] - px(w / 2 - 70), self.c[0] + px(w / 2 - 70)), self.c[1] - px(BUB_H / 2), 0.0])
        circles = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(
            foot + (head - foot) * t) for t, r in ((0.2, 17), (0.52, 12), (0.82, 8))])
        if len(self.tail.submobjects) == 0:
            self.tail.add(*circles)
        else:
            for old, c in zip(self.tail, circles):
                old.become(c)
        self.tail.set_z_index(self.z - 0.1)
        for mob, off, put in self.items:
            pt = self.spot(off)
            if put is not None:
                put(pt)
            else:
                mob.move_to(pt)

    def step(self, dt: float):
        tx = px(self.target_x() - 540)
        self.c = self.c + np.array([(tx - self.c[0]) * min(1.0, dt * self.lag), 0.0, 0.0])
        self.place()

    def follow(self, on: bool = True) -> "Bubble":
        self.driver.clear_updaters()
        if on:
            self.driver.add_updater(lambda m, dt: self.step(dt))
            self.scene.add(self.driver)
        else:
            self.scene.remove(self.driver)
        return self

    def snap(self) -> "Bubble":
        self.c = np.array(P(self.target_x(), BUB_Y))
        self.place()
        return self

    def mobjects(self) -> list:
        return [self.tail, self.card] + [it[0] for it in self.items]


# ---------------------------------------------------------------- the room inside the head
ROOM = (90, 400, 990, 1150)
SHELF = (420, 560, 950, 700)            # the open shelf: x from, y from, x to (at rest), y of the board
SLOT_X = (504, 604, 704, 806, 902)      # where things stand on it
BRAIN_AT = (255, 1104)
CUP_AT = (650, 930)


def head_room() -> VGroup:
    """The round room inside the head: a cream-pink porthole card with a floor line."""
    card_ = rrect(*ROOM, mix(BG, PINK, 0.07), INK, radius_px=150)
    floor = curve([(190, 1104), (890, 1104)], mix(DIM, PANEL, 0.4), 6, smooth=False)
    return VGroup(card_, floor).set_z_index(-12)


def shelf_m(x1: float = SHELF[2], x0: float = SHELF[0], y0: float = SHELF[1], y1: float = SHELF[3]) -> VGroup:
    """A short open wall shelf without partitions: a white back, a wooden board, two brackets."""
    back = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=14)
    board = rrect(x0 - 18, y1 - 8, x1 + 18, y1 + 16, WOOD, INK, radius_px=8)
    brackets = VGroup(*[poly([(x, y1 + 16), (x + 34, y1 + 16), (x, y1 + 50)], WOOD, INK, line_px=4, radius_px=3)
                        for x in (x0 + 26, x1 - 60)])
    return VGroup(back, brackets, board)


def rest_on(m: Mobject, x: float, y: float = SHELF[3] - 10) -> Mobject:
    """Stand a thing on the shelf board at x."""
    return m.move_to(P(x, y), aligned_edge=DOWN)


def bracket_m(x0: float, x1: float, y: float, drop: float = 26, color: str = INK) -> VMobject:
    """A square bracket under a row: down, along, up."""
    return curve([(x0, y - drop), (x0, y), (x1, y), (x1, y - drop)], color, 6, smooth=False)


def cappuccino_m(center: tuple = CUP_AT, r: float = 158) -> dict:
    """A cappuccino seen from above: saucer, cup, foam, a handle."""
    c = P(*center)
    saucer = Circle(radius=px(r * 1.24), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(c)
    ring = Circle(radius=px(r * 1.02), stroke_color=FAINT, stroke_width=sw(5), fill_opacity=0).move_to(c)
    handle = rrect(center[0] + r * 0.86, center[1] - 30, center[0] + r * 1.42, center[1] + 30, PANEL, INK, radius_px=26)
    cup = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(c)
    foam = Circle(radius=px(r * 0.86), fill_color=FOAM, fill_opacity=1, stroke_color=COFFEE, stroke_width=sw(9)).move_to(c)
    swirl = VGroup(*[Arc(radius=px(r * k), start_angle=a, angle=1.5, stroke_color=mix(COFFEE, FOAM, 0.55), stroke_width=sw(7)).move_arc_center_to(c)
                     for k, a in ((0.7, 0.3), (0.66, 3.3), (0.5, 1.9), (0.46, 4.9))])
    for m in swirl:
        m.cap_style = CapStyleType.ROUND
    return {"dish": VGroup(saucer, ring, handle, cup, foam).set_z_index(-6), "swirl": swirl.set_z_index(-5.5), "c": c, "r": r}


# ---------------------------------------------------------------- the laboratory of 2011 (a floor plan from above)
PLAN = (100, 440, 980, 760)
WALL_X = (650, 690)
GAP_Y = (650, 750)
T1, T2, T3 = (510, 566), (185, 566), (835, 566)
WALK_Y = 700
BAR_X0, BAR_PX = 120, 30.0   # the bars start here; px per percentage point


def table_m(c: tuple) -> VMobject:
    return rrect(c[0] - 62, c[1] - 40, c[0] + 62, c[1] + 40, WOOD, INK, radius_px=10)


def lab_plan() -> dict:
    """One long room with two tables, a wall with a doorway (teal jambs), a second room with one table."""
    x0, y0, x1, y1 = PLAN
    ground = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=16)
    wall = VGroup(rrect(WALL_X[0], y0 + 3, WALL_X[1], GAP_Y[0], DIM, INK, line_px=4, radius_px=3),
                  rrect(WALL_X[0], GAP_Y[1], WALL_X[1], y1 - 3, DIM, INK, line_px=4, radius_px=3))
    jambs = VGroup(*[curve([(WALL_X[0] - 6, y), (WALL_X[1] + 6, y)], TEAL, 14, smooth=False) for y in GAP_Y])
    swing = DashedVMobject(Arc(radius=px(GAP_Y[1] - GAP_Y[0]), start_angle=0, angle=-PI / 2, stroke_color=DIM,
                               stroke_width=sw(4)).move_arc_center_to(P(WALL_X[1], GAP_Y[0])), num_dashes=9)
    tables = VGroup(*[table_m(t) for t in (T1, T2, T3)])
    tag_ = tag(W_SCHEMA, size=26).move_to(P(x0 + 74, y0 + 32))
    return {"ground": ground.set_z_index(-10), "wall": wall.set_z_index(-9), "jambs": jambs.set_z_index(-8.5),
            "swing": swing.set_z_index(-9), "tables": tables.set_z_index(-9), "tag": tag_}


def top_head(c: np.ndarray, facing: float = PI / 2, r: float = 28) -> VGroup:
    """A head from above: ears, the face (skin), a cap of dark hair over the back three quarters."""
    d = np.array([np.cos(facing), np.sin(facing), 0.0])
    n = np.array([-d[1], d[0], 0.0])
    ears = VGroup(*[Circle(radius=px(r * 0.26), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(
        c + n * px(r) * s) for s in (-1, 1)])
    face = Circle(radius=px(r), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(c)
    hair = AnnularSector(inner_radius=0, outer_radius=px(r), angle=4.5, start_angle=facing + PI - 2.25, fill_color=INK,
                         fill_opacity=1, stroke_width=0).shift(c)
    return VGroup(ears, face, hair)


def top_person(at: tuple, facing: float = PI / 2, box: bool = False, z: float = -5) -> VGroup:
    """A participant seen from above: shoulders, a head of dark hair with the nose showing which way they face
    (facing: radians, 0 = to the right), and the box carried in front."""
    d = np.array([np.cos(facing), np.sin(facing), 0.0])
    n = np.array([-d[1], d[0], 0.0])
    c = np.array(P(*at))
    sh = RoundedRectangle(width=px(112), height=px(46), corner_radius=px(20), fill_color=MINT, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(5)).rotate(facing + PI / 2).move_to(c - d * px(6))
    nose = Circle(radius=px(7), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(c + d * px(28))
    head = top_head(c, facing)
    hands = VGroup(*[Line(c + n * px(40) * s + d * px(8), c + n * px(20) * s + d * px(46), stroke_color=INK,
                          stroke_width=sw(16)) for s in (-1, 1)])
    skin = VGroup(*[Line(c + n * px(40) * s + d * px(8), c + n * px(20) * s + d * px(46), stroke_color=MINT,
                         stroke_width=sw(8)) for s in (-1, 1)])
    for m in (*hands, *skin):
        m.cap_style = CapStyleType.ROUND
    bx = RoundedRectangle(width=px(52), height=px(40), corner_radius=px(6), fill_color=WOOD, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(5)).rotate(facing + PI / 2).move_to(c + d * px(58))
    carry = VGroup(hands, skin, bx)
    if not box:
        soften(carry, 0.0)   # the same parts every time, so one figure can become another
    return VGroup(sh, carry, nose, head).set_z_index(z)


BLOCK_KINDS = ("cube", "ball", "disc", "wedge", "cross", "cylinder")
BLOCK_TINT = {"cube": PINK, "ball": YELLOW, "disc": TEAL, "wedge": MINT, "cross": DIM, "cylinder": PANEL}


def block_m(kind: str, size: float = 80, tint: str | None = None) -> VGroup:
    """One of the six objects of the experiment (the paper's shapes), in its own tint."""
    s = px(size)
    col = tint or BLOCK_TINT[kind]
    kw = dict(fill_color=col, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    if kind == "cube":
        f = s * 0.72
        front = Square(side_length=f, **kw).shift(LEFT * s * 0.1 + DOWN * s * 0.1)
        top = Polygon(front.get_corner(UL), front.get_corner(UR), front.get_corner(UR) + (RIGHT + UP) * s * 0.2,
                      front.get_corner(UL) + (RIGHT + UP) * s * 0.2, **dict(kw, fill_color=mix(col, PANEL, 0.35)))
        side = Polygon(front.get_corner(UR), front.get_corner(DR), front.get_corner(DR) + (RIGHT + UP) * s * 0.2,
                       front.get_corner(UR) + (RIGHT + UP) * s * 0.2, **dict(kw, fill_color=mix(col, INK, 0.18)))
        g = VGroup(top, side, front)
        for m in g:
            m.joint_type = LineJointType.ROUND
    elif kind == "ball":
        g = VGroup(Circle(radius=s * 0.46, **kw),
                   Arc(radius=s * 0.3, start_angle=2.0, angle=0.8, stroke_color=PANEL, stroke_width=sw(6)))
    elif kind == "disc":
        g = VGroup(Ellipse(width=s, height=s * 0.46, **kw).shift(DOWN * s * 0.1),
                   Rectangle(width=s, height=s * 0.2, fill_color=col, fill_opacity=1, stroke_width=0),
                   Line(LEFT * s * 0.5 + DOWN * s * 0.1, LEFT * s * 0.5 + UP * s * 0.1, stroke_color=INK, stroke_width=sw(5)),
                   Line(RIGHT * s * 0.5 + DOWN * s * 0.1, RIGHT * s * 0.5 + UP * s * 0.1, stroke_color=INK, stroke_width=sw(5)),
                   Ellipse(width=s, height=s * 0.46, **dict(kw, fill_color=mix(col, PANEL, 0.35))).shift(UP * s * 0.1))
    elif kind == "wedge":
        g = VGroup(Polygon(LEFT * s * 0.5 + DOWN * s * 0.36, RIGHT * s * 0.5 + DOWN * s * 0.36, RIGHT * s * 0.5 + UP * s * 0.36, **kw))
        g[0].joint_type = LineJointType.ROUND
    elif kind == "cross":
        a, b = s * 0.5, s * 0.17
        pts = [(-b, a), (b, a), (b, b), (a, b), (a, -b), (b, -b), (b, -a), (-b, -a), (-b, -b), (-a, -b), (-a, b), (-b, b)]
        g = VGroup(Polygon(*[np.array([x, y, 0.0]) for x, y in pts], **kw))
        g[0].joint_type = LineJointType.ROUND
    else:  # cylinder
        g = VGroup(Ellipse(width=s * 0.7, height=s * 0.3, **kw).shift(DOWN * s * 0.3),
                   Rectangle(width=s * 0.7, height=s * 0.6, fill_color=col, fill_opacity=1, stroke_width=0),
                   Line(LEFT * s * 0.35 + DOWN * s * 0.3, LEFT * s * 0.35 + UP * s * 0.3, stroke_color=INK, stroke_width=sw(5)),
                   Line(RIGHT * s * 0.35 + DOWN * s * 0.3, RIGHT * s * 0.35 + UP * s * 0.3, stroke_color=INK, stroke_width=sw(5)),
                   Ellipse(width=s * 0.7, height=s * 0.3, **dict(kw, fill_color=mix(col, FAINT, 0.4))).shift(UP * s * 0.3))
    return g


def cone_m(size: float = 80, tint: str = YELLOW) -> VGroup:
    """A cone: the object that was not in the box."""
    s = px(size)
    body = Polygon(LEFT * s * 0.4 + DOWN * s * 0.32, RIGHT * s * 0.4 + DOWN * s * 0.32, UP * s * 0.5, fill_color=tint,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    body.joint_type = LineJointType.ROUND
    base = Ellipse(width=s * 0.8, height=s * 0.24, fill_color=mix(tint, INK, 0.15), fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5)).shift(DOWN * s * 0.32)
    return VGroup(base, body)


def box_m(center: tuple, w: float = 220, h: float = 120) -> dict:
    """An open box seen from the front: the back wall, the front wall (drawn over what drops in), a lid."""
    x, y = center
    back = poly([(x - w / 2 + 14, y - h / 2 - 22), (x + w / 2 - 14, y - h / 2 - 22), (x + w / 2, y - h / 2), (x - w / 2, y - h / 2)],
                mix(WOOD, INK, 0.25), INK, line_px=5, radius_px=3)
    front = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, WOOD, INK, radius_px=8)
    lid = rrect(x - w / 2 - 10, y - h / 2 - 30, x + w / 2 + 10, y - h / 2 + 4, mix(WOOD, PANEL, 0.25), INK, radius_px=8)
    return {"back": back.set_z_index(-7), "front": front.set_z_index(-4), "lid": lid.set_z_index(-3.5)}


def laptop_m(center: tuple = (330, 950)) -> dict:
    """A laptop: an ink lid with a white screen, a grey base."""
    x, y = center
    lid = rrect(x - 150, y - 118, x + 150, y + 70, INK, INK, radius_px=16)
    screen = rrect(x - 134, y - 102, x + 134, y + 54, PANEL, None, radius_px=8)
    base = poly([(x - 172, y + 76), (x + 172, y + 76), (x + 196, y + 108), (x - 196, y + 108)], STEEL, INK, radius_px=8)
    return {"all": VGroup(lid, screen, base).set_z_index(-6), "screen": (x, y - 24)}


def timer_m(center: tuple, r: float = 86) -> dict:
    """A timer ring that fills (v: 0..1) around a label."""
    c = P(*center)
    v = ValueTracker(0.0)
    ring = Circle(radius=px(r), stroke_color=FAINT, stroke_width=sw(18), fill_color=PANEL, fill_opacity=1).move_to(c)
    arc = VMobject()

    def upd(m):
        a = max(0.001, v.get_value()) * TAU
        redraw(m, Arc(radius=px(r), start_angle=PI / 2, angle=-a, stroke_color=TEAL, stroke_width=sw(18)).move_arc_center_to(c))

    arc.set_z_index(-5)
    upd(arc)
    arc.add_updater(upd)
    words = lab(W_2MIN, size=40, weight=900, z=-4).move_to(c)
    ring.set_z_index(-6)
    return {"ring": ring, "arc": arc, "words": words, "v": v}


def qcard_m(x0: float = 560, y0: float = 806, x1: float = 990, y1: float = 1146) -> dict:
    """A question card: a place for the object, a line for its name, the two answer buttons."""
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=30).set_z_index(-6)
    cx = (x0 + x1) / 2
    yes = chip(W_YES, PANEL, INK, size=40, weight=900, line=INK, pad=(30, 12), z=-4).move_to(P(cx - 96, y1 - 62))
    no = chip(W_NO, PANEL, INK, size=40, weight=900, line=INK, pad=(30, 12), z=-4).move_to(P(cx + 96, y1 - 62))
    return {"card": card_, "yes": yes, "no": no, "icon_at": (cx, y0 + 84), "name_at": (cx, y0 + 180)}


def bar_m(pct: float, y: float, h: float = 62, extra_from: float | None = None) -> VGroup:
    """A horizontal bar to scale from zero; from extra_from percent on it is pink (the difference)."""
    x1 = BAR_X0 + pct * BAR_PX
    if extra_from is None:
        return VGroup(rrect(BAR_X0, y, x1, y + h, TEAL, INK, radius_px=10))
    xm = BAR_X0 + extra_from * BAR_PX
    return VGroup(rrect(BAR_X0, y, x1, y + h, PINK, INK, radius_px=10),
                  rrect(BAR_X0 + 3, y + 3, xm, y + h - 3, TEAL, None, radius_px=8),
                  curve([(xm, y + 3), (xm, y + h - 3)], INK, 4, smooth=False))


# ---------------------------------------------------------------- the film strip (the hypothesis)
STRIP_Y = (450, 910)
FRAME1, FRAME2 = (70, 505, 520, 855), (560, 505, 1010, 855)


def strip_band() -> VGroup:
    """The strip itself: an ink band with sprocket holes along both edges."""
    y0, y1 = STRIP_Y
    band = rrect(-40, y0, 1120, y1, INK, None, radius_px=0)
    holes = VGroup(*[rrect(x, y, x + 28, y + 20, BG, None, radius_px=5) for y in (y0 + 14, y1 - 34) for x in range(-20, 1100, 62)])
    return VGroup(band, holes).set_z_index(-10)


def frame_living(fr: tuple = FRAME1) -> VGroup:
    """Frame 1: the living room in small (sofa, lamp) and the scissors in a thought bubble."""
    x0, y0, x1, y1 = fr
    card_ = rrect(x0, y0, x1, y1, PANEL, None, radius_px=10)
    floor = rrect(x0, y1 - 26, x1, y1, MINT, None, radius_px=6)
    f = flat_set()
    furn = f["left"].copy().scale(0.66).move_to(P(x0 + 142, y1 - 26), aligned_edge=DOWN)
    bub = VGroup(rrect(x0 + 286, y0 + 18, x0 + 438, y0 + 138, PANEL, INK, line_px=5, radius_px=34),
                 Circle(radius=px(9), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x0 + 302, y0 + 156)),
                 Circle(radius=px(6), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x0 + 290, y0 + 174)))
    sc = scissors_m(112, 0.5).rotate(0.3).move_to(P(x0 + 362, y0 + 78))
    return VGroup(card_, floor, furn, bub, sc)


def frame_kitchen(fr: tuple = FRAME2) -> VGroup:
    """Frame 2: the kitchen in small (counter, jazzve, fridge)."""
    x0, y0, x1, y1 = fr
    card_ = rrect(x0, y0, x1, y1, PANEL, None, radius_px=10)
    floor = rrect(x0, y1 - 26, x1, y1, MINT, None, radius_px=6)
    f = flat_set()
    furn = VGroup(f["right"].copy(), f["drawer"].copy()).scale(0.66).move_to(P(x1 - 106, y1 - 26), aligned_edge=DOWN)
    return VGroup(card_, floor, furn)


def clapper_m(open_: float = 0.5) -> VGroup:
    """A clapperboard: the slate and the striped arm, open_ radians apart (0 = shut)."""
    w, h = px(170), px(110)
    slate = RoundedRectangle(width=w, height=h, corner_radius=px(10), fill_color=INK, fill_opacity=1, stroke_color=INK,
                             stroke_width=sw(5))
    lines = VGroup(*[Line(LEFT * w * 0.38, RIGHT * w * 0.38, stroke_color=DIM, stroke_width=sw(4)).shift(DOWN * h * (0.26 * i - 0.08))
                     for i in range(2)])
    def arm_():
        bar = RoundedRectangle(width=w, height=px(30), corner_radius=px(6), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(5))
        stripes = VGroup(*[Polygon(LEFT * px(10) + DOWN * px(13), RIGHT * px(8) + DOWN * px(13), RIGHT * px(22) + UP * px(13),
                                   RIGHT * px(4) + UP * px(13), fill_color=INK, fill_opacity=1, stroke_width=0).shift(
            RIGHT * (w * (-0.36 + 0.18 * i))) for i in range(5)])
        return VGroup(bar, stripes)
    low = arm_().shift(UP * (h / 2 + px(15)))
    top = arm_().shift(UP * (h / 2 + px(45)))
    top.rotate(open_, about_point=slate.get_corner(UL) + UP * px(30))
    return VGroup(slate, lines, low, top)


def cabinet_m() -> dict:
    """A low cabinet whose top drawer is half open: the dark inside of the drawer, its front with a knob."""
    body = VGroup(rrect(340, 1000, 740, 1172, WOOD, INK, radius_px=16),
                  rrect(362, 1086, 718, 1156, mix(WOOD, PANEL, 0.3), INK, line_px=5, radius_px=10),
                  Circle(radius=px(9), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(540, 1121))).set_z_index(-9)
    inside = rrect(362, 956, 718, 1004, INK, INK, radius_px=8).set_z_index(-8.5)
    front = VGroup(rrect(350, 990, 730, 1072, mix(WOOD, PANEL, 0.3), INK, radius_px=12),
                   Circle(radius=px(10), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(694, 1031))).set_z_index(-6)
    words = lab(W_PREV, size=34, weight=900, z=-5).move_to(P(520, 1031))
    return {"body": body, "inside": inside, "front": front, "words": words}


# ---------------------------------------------------------------- the 2021 experiments
CARD_X = (440, 1030)
CARD_TOPS = (440, 595, 750, 905)
CARD_H = 140
BIG2 = (450, 430, 1030, 850)


def mini_plan(center: tuple, w: float = 150, h: float = 96) -> VGroup:
    """A tiny floor plan: two rooms and a teal doorway between them."""
    x, y = center
    ground = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, PANEL, INK, line_px=4, radius_px=8)
    wall = VGroup(curve([(x, y - h / 2), (x, y - h * 0.16)], DIM, 7, smooth=False),
                  curve([(x, y + h * 0.22), (x, y + h / 2)], DIM, 7, smooth=False))
    door = VGroup(*[curve([(x - 8, yy), (x + 8, yy)], TEAL, 8, smooth=False) for yy in (y - h * 0.16, y + h * 0.22)])
    return VGroup(ground, wall, door)


def exp_card(i: int) -> dict:
    """One of the four 2021 experiments: a card with a tiny plan and its number; a place for the result."""
    x0, x1 = CARD_X
    y0 = CARD_TOPS[i]
    card_ = rrect(x0, y0, x1, y0 + CARD_H, PANEL, INK, radius_px=24).set_z_index(-8)
    plan = mini_plan((x0 + 86, y0 + CARD_H / 2), w=124, h=88).set_z_index(-7)
    name = lab(W_EXPS[i], size=38, weight=900, z=-6).move_to(P(x0 + 172, y0 + 44), aligned_edge=LEFT)
    res = lab(W_NO_DIFF, size=31, color=DIM, weight=850, z=-6).move_to(P(x0 + 172, y0 + 100), aligned_edge=LEFT)
    return {"card": card_, "plan": plan, "name": name, "res": res, "all": VGroup(card_, plan, name)}


def headset_fn(drop) -> callable:
    """A virtual-reality headset on the face; drop() -> 0 (still above the head) .. 1 (on the eyes)."""
    def fn(p: Person, j: dict) -> VGroup:
        k = p.k
        ha = j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        c = j["head"] + ha * (4.0 + (1 - drop()) * 190.0)
        strap = VMobject(stroke_color=INK, stroke_width=sw(9 * k))
        strap.set_points_as_corners([p._P(c - hp * 41), p._P(c + hp * 41)])
        box = RoundedRectangle(width=px(74 * k), height=px(34 * k), corner_radius=px(9 * k), fill_color=INK, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(4 * k)).move_to(p._P(c))
        shine = RoundedRectangle(width=px(52 * k), height=px(9 * k), corner_radius=px(4 * k), fill_color=DIM, fill_opacity=1,
                                 stroke_width=0).move_to(p._P(c + ha * 6.0))
        g = VGroup(strap, box, shine)
        return soften(g, min(1.0, drop() * 3 + 0.0)) if drop() < 0.33 else g
    return fn


LENS = (120, 420, 960, 1130)


def lens_view() -> dict:
    """What the participant sees: a grey room in one-point perspective, a table, a doorway ahead (teal frame)."""
    x0, y0, x1, y1 = LENS
    grey = mix(FAINT, PANEL, 0.4)
    room = rrect(x0, y0, x1, y1, grey, None, radius_px=0)
    bx0, by0, bx1, by1 = 370, 610, 710, 900
    back = rrect(bx0, by0, bx1, by1, mix(FAINT, PANEL, 0.7), DIM, line_px=5, radius_px=0)
    edges = VGroup(*[curve([a, b], DIM, 5, smooth=False) for a, b in (((x0, y0), (bx0, by0)), ((x1, y0), (bx1, by0)),
                                                                      ((x0, y1), (bx0, by1)), ((x1, y1), (bx1, by1)))])
    floor = poly([(x0, y1), (bx0, by1), (bx1, by1), (x1, y1)], mix(FAINT, DIM, 0.12), None)
    hole = rrect(488, 690, 592, 900, mix(DIM, INK, 0.3), None, radius_px=0)
    frame = curve([(486, 900), (486, 688), (594, 688), (594, 900)], TEAL, 12, smooth=False)
    tbl = VGroup(poly([(150, 990), (330, 930), (400, 950), (230, 1020)], WOOD, INK, line_px=5, radius_px=4),
                 curve([(160, 996), (160, 1090)], INK, 6, smooth=False), curve([(232, 1022), (232, 1120)], INK, 6, smooth=False),
                 curve([(396, 954), (396, 1010)], INK, 6, smooth=False))
    pic = VGroup(room, floor, edges, back, hole, frame, tbl).set_z_index(-10)
    # cream masks around the window, so the picture can grow behind them; the window's edge on top
    masks = VGroup(rrect(-900, -600, x0, 2600, BG, None, radius_px=0), rrect(x1, -600, 2000, 2600, BG, None, radius_px=0),
                   rrect(x0 - 4, -600, x1 + 4, y0, BG, None, radius_px=0), rrect(x0 - 4, y1, x1 + 4, 2600, BG, None, radius_px=0)
                   ).set_z_index(18)
    edge = rrect(x0, y0, x1, y1, None, INK, line_px=10, radius_px=0).set_z_index(19)
    return {"pic": pic, "masks": masks, "edge": edge, "door": P(540, 800)}


def dots_chip(alpha: float = 1.0) -> VGroup:
    """A spoken number without the number: a grey speech pill with three dots."""
    body = RoundedRectangle(width=px(92), height=px(52), corner_radius=px(24), fill_color=PANEL, fill_opacity=1, stroke_color=DIM,
                            stroke_width=sw(5))
    dots_ = VGroup(*[Circle(radius=px(6), fill_color=DIM, fill_opacity=1, stroke_width=0).shift(RIGHT * px(22) * i) for i in (-1, 0, 1)])
    return VGroup(body, dots_).set_z_index(Z_TEXT - 2)


def door_question(x: float, y_floor: float, h: float = 310) -> VGroup:
    """The question itself: a teal door frame and a pink question mark beside it. VGroup(frame, mark)."""
    frame = portal_m(x, y_floor, h=h, w=h * 0.3).set_z_index(-6)
    mark = lab("?", size=h * 0.56, color=PINK, weight=900, z=-5).move_to(P(x + h * 0.3 + h * 0.42, y_floor - h * 0.5))
    return VGroup(frame, mark)


def portal_m(x: float, y_floor: float, h: float = 470, w: float = 96) -> VGroup:
    """A teal door frame standing alone, seen a little from the side."""
    return VGroup(curve([(x, y_floor - 18), (x, y_floor - h + 26), (x + w, y_floor - h), (x + w, y_floor)], TEAL, 16, smooth=False))


# ---------------------------------------------------------------- what the long video has
PCARD = (110, 404, 970, 900)


def diver(height: float = 300) -> Person:
    """The diver: a dark suit, a mask over the eyes, an air tank behind the shoulders, a slate in both hands."""
    p = Person(height_px=height, outfit="casual", pose=dict(POSES["phone"], nod=0.4), face="flat", torso=INK, z=14)
    p.style["legs"] = INK

    def tank(pp, j):
        c = (j["hip"] + j["neck"]) / 2 + np.array([-34.0, 8.0])
        return RoundedRectangle(width=px(30 * pp.k), height=px(96 * pp.k), corner_radius=px(13 * pp.k), fill_color=YELLOW,
                                fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * pp.k)).move_to(pp._P(c))

    def mask(pp, j):
        ha = j["head_axis"]
        c = j["head"] + ha * 6.0
        glass = RoundedRectangle(width=px(62 * pp.k), height=px(30 * pp.k), corner_radius=px(11 * pp.k), fill_color=SKY,
                                 fill_opacity=0.85, stroke_color=INK, stroke_width=sw(5 * pp.k)).move_to(pp._P(c))
        return VGroup(glass)

    def slate(pp, j):
        c = (j["l_hand"] + j["r_hand"]) / 2 + np.array([0.0, 20.0])
        k = pp.k
        board = RoundedRectangle(width=px(96 * k), height=px(76 * k), corner_radius=px(8 * k), fill_color=PANEL, fill_opacity=1,
                                 stroke_color=INK, stroke_width=sw(4 * k)).move_to(pp._P(c))
        lines = VGroup(*[Line(LEFT * px(30 * k), RIGHT * px((30 if i < 2 else 8) * k), stroke_color=DIM, stroke_width=sw(5 * k)).move_to(
            board.get_center() + UP * px((18 - 18 * i) * k) + (LEFT * px(11 * k) if i == 2 else ORIGIN)) for i in range(3)])
        return VGroup(board, lines)

    p.under.append(tank)
    p.over.append(mask)
    p.over.append(slate)
    p.refresh()
    return p


def cab_m(w: float = 300) -> VGroup:
    """A black cab from the side."""
    s = px(w)
    pts = [(-0.5, -0.16), (-0.5, 0.02), (-0.34, 0.06), (-0.22, 0.24), (0.2, 0.24), (0.3, 0.06), (0.48, 0.02), (0.5, -0.16)]
    body = Polygon(*[np.array([x * s, y * s, 0.0]) for x, y in pts], fill_color=INK, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5))
    body.round_corners(radius=s * 0.04)
    wins = VGroup(*[Polygon(*[np.array([x * s, y * s, 0.0]) for x, y in q], fill_color=SKY, fill_opacity=1, stroke_width=0)
                    for q in ([(-0.28, 0.07), (-0.19, 0.2), (-0.03, 0.2), (-0.03, 0.07)],
                              [(0.02, 0.07), (0.02, 0.2), (0.17, 0.2), (0.25, 0.07)])])
    sign = RoundedRectangle(width=s * 0.16, height=s * 0.06, corner_radius=s * 0.02, fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)).shift(UP * s * 0.275)
    wheels = VGroup(*[VGroup(Circle(radius=s * 0.085, fill_color=INK, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(4)),
                             Circle(radius=s * 0.035, fill_color=STEEL, fill_opacity=1, stroke_width=0)).shift(
        RIGHT * s * x + DOWN * s * 0.17) for x in (-0.3, 0.3)])
    return VGroup(sign, body, wins, wheels)


def brain_outline(w: float = 230) -> VGroup:
    """A brain from the side as an outline; the small curved part at its back (toward the left) is yellow."""
    s = px(w)
    body = Ellipse(width=s, height=s * 0.72, fill_color=mix(PANEL, PINK, 0.3), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    folds = VGroup(*[Arc(radius=s * r, start_angle=a, angle=1.2, stroke_color=mix(PINK, INK, 0.25), stroke_width=sw(4)).shift(
        np.array([x * s, y * s, 0.0])) for x, y, r, a in ((-0.16, 0.1, 0.14, 0.6), (0.14, 0.12, 0.16, 1.4), (0.2, -0.1, 0.12, 3.6),
                                                           (-0.02, -0.02, 0.1, 4.6))])
    part = VMobject(stroke_color=INK, stroke_width=sw(15))
    inner = VMobject(stroke_color=YELLOW, stroke_width=sw(9))
    for m in (part, inner):
        m.set_points_smoothly([np.array([x * s, y * s, 0.0]) for x, y in ((-0.3, -0.1), (-0.24, -0.2), (-0.12, -0.22))])
        m.cap_style = CapStyleType.ROUND
    stem = RoundedRectangle(width=s * 0.1, height=s * 0.2, corner_radius=s * 0.04, fill_color=mix(PANEL, PINK, 0.3), fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5)).shift(DOWN * s * 0.4 + RIGHT * s * 0.08)
    return VGroup(stem, body, folds, part, inner)


def flash(m: Mobject, times: int = 2, peak: float = 1.0, **kw) -> UpdateFromAlphaFunc:
    """A halo that lights and goes out `times` times (it must have been through remember() and set_alpha(m, 0))."""
    return UpdateFromAlphaFunc(m, lambda mm, a: set_alpha(mm, peak * abs(np.sin(np.pi * times * a))), **kw)


def door_halo(f: dict) -> VGroup:
    """A pale teal glow around the flat's door frame (one layer under each part of the frame)."""
    col = mix(TEAL, PANEL, 0.5)
    g = VGroup(f["far"].copy().set_stroke(col, width=sw(38)).set_z_index(-8.1),
               f["lintel"].copy().set_stroke(col, width=sw(38)).set_z_index(1.9),
               f["near"].copy().set_stroke(col, width=sw(38)).set_z_index(1.9))
    remember(g)
    return set_alpha(g, 0.0)


class MemDoorway(KitScene):
    SHORT = "mem_doorway"

    # ---------------------------------------------------------------- hook: frozen in the kitchen; the door is suspected
    def hook_frame(self) -> dict:
        ttl = two_lines(*W_TITLE, size1=84, size2=84, y1=204, y2=288)
        src = src_line(SRC_HOOK, size=26)
        f = flat_set()
        man = walker()
        man.pose, man.face, man.look = dict(POSES["think"]), dict(FACES["surprised"]), np.array([0.2, 0.7])
        man.place(P(KITCHEN_X, FLOOR_Y))
        bub = Bubble(self, man)
        sn = Snips(150, solid=0.0)
        bub.add(sn, (-60, 4), put=sn.put)
        q = lab("?", size=124, color=PINK, weight=900, z=9)
        bub.add(q, (112, 0))
        return {"ttl": ttl, "src": src, "flat": f, "man": man, "bub": bub, "sn": sn, "q": q}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h0 = h
        f, man, bub, sn, q = h["flat"], h["man"], h["bub"], h["sn"], h["q"]
        self.flat, self.man, self.bub, self.sn = f, man, bub, sn
        halo = door_halo(f)
        self.halo = halo
        self.add(h["ttl"], h["src"], *flat_parts(f), halo, man, *bub.mobjects())
        self.wait(1 / config.frame_rate)
        man.idle(blink=True)
        bub.follow()
        sn.live()
        # you walk into the kitchen: the last step of the walk, once more
        self.play(man.fade_to(0.0, run_time=0.14), sn.vis.animate.set_value(0.0), FadeOut(q), run_time=0.14)
        bub.drop_item(q)
        man.pose, man.face, man.look = dict(POSES["stand"]), dict(FACES["smile"]), np.array([1.0, 0.0])
        man.place(P(560, FLOOR_Y))
        self.play(man.fade_to(1.0, run_time=0.14), run_time=0.14)
        self.play(man.walk_to(P(KITCHEN_X, FLOOR_Y), steps=2, run_time=0.9), run_time=0.9)
        # and freeze: the foot lands, the body rocks, the thing is only an outline
        self.play_at(T.word("hook", "քարանում") - 0.06, man.pose_to(dict(POSES["think"], lean=0.08), face="surprised",
                                                                    look=(0.2, 0.7), run_time=0.22), run_time=0.22)
        self.play(man.pose_to("think", run_time=0.26), sn.vis.animate.set_value(1.0), run_time=0.26)
        # what did I come for?
        bub.add(q, (112, 0))
        self.play_at(T.word("hook", "ինչի՞") - 0.05, FadeIn(q, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(UpdateFromAlphaFunc(sn, lambda m, a: m.vis.set_value(1 - 0.75 * np.sin(np.pi * a))), run_time=0.45)
        # psychologists suspect the door: a look back, a magnifier over the frame, the frame lights twice, the leaf flinches
        self.play_at(T.word("hook", "Հոգեբանները") - 0.05, man.face_to("worried", look=(-1, 0.1), run_time=0.4), run_time=0.4)
        mag = magnifier_m(84).flip(UP).move_to(P(250, 470)).set_z_index(6)
        self.play_at(T.word("hook", "կասկածում") - 0.1, mag.animate(rate_func=rate_functions.ease_out_cubic).move_to(P(520, 800)),
                     run_time=0.5)
        self.play(flash(halo, 2), run_time=0.44)
        self.play_at(T.word("hook", "դռանը") - 0.1, f["leaf"].animate(rate_func=there_and_back).stretch(0.7, 0, about_edge=LEFT),
                     mag.animate(rate_func=there_and_back).shift(UP * px(14)), run_time=0.45)
        self.mag, self.q0 = mag, q

    # ---------------------------------------------------------------- walk: the route once, in full
    def walk(self):
        T = self.T
        h, f, man, bub, sn, halo = self.h0, self.flat, self.man, self.bub, self.sn, self.halo

        def swap():
            self.drop(h["ttl"], h["src"], self.mag, self.q0)
            bub.drop_item(self.q0)
            man.pose, man.face, man.look = dict(POSE_SIT_PAPER), dict(FACES["flat"]), np.array([0.0, -0.7])
            man.over.append(paper_fn)
            man.place(P(SOFA_X, FLOOR_Y))
            sn.vis.set_value(0.0)
            sn.solid.set_value(1.0)
            bub.snap()

        self.soft_cut(T.start("walk") + 0.02, swap, y0=150, what="back to the sofa")
        # you need the scissors: they pop into the bubble and snip twice
        self.play_at(T.word("walk", "մկրատ") - 0.12, sn.vis.animate.set_value(1.0),
                     man.face_to("smile", look=(0.4, 0.9), run_time=0.25), run_time=0.25)
        self.play(sn.snip(2, run_time=0.55), run_time=0.55)
        # you get up (the paper stays on the sofa) and go to the kitchen; the bubble trails like a balloon
        self.at(T.word("walk", "Վեր") - 0.05)
        man.over.remove(paper_fn)
        paper = paper_m()
        self.add(paper)
        self.paper = paper
        self.play(man.pose_to("stand", face="smile", look=(1, 0), run_time=0.5), run_time=0.5)
        self.play_at(T.word("walk", "գնում") - 0.05, man.walk_to(P(462, FLOOR_Y), steps=4, run_time=1.9), run_time=1.9)
        # on the way the phone pings: the pocket lights, a chat bubble shoots up and bumps into the thought
        glow, lit = ValueTracker(0.0), ValueTracker(1.0)
        pocket = pocket_fn(glow.get_value)
        man.over.append(pocket)
        self.play_at(T.word("walk", "ծլնգում") - 0.22, glow.animate.set_value(1.0),
                     man.pose_to(POSE_POCKET, face="surprised", look=(0.7, -1), run_time=0.16), run_time=0.16)
        chat = chat_m(92).move_to(man.body_point(34, -0.1)).set_z_index(10)
        self.play(chat.animate(rate_func=rate_functions.ease_out_cubic).move_to(bub.spot((118, 4))), run_time=0.3)
        self.sfx("pop")
        bub.add(chat, (118, 4))
        self.play(UpdateFromAlphaFunc(sn, lambda m, a: setattr(m, "rot", 0.35 + 0.5 * np.sin(TAU * a) * (1 - a))),
                  pop(chat, 1.15), run_time=0.25)
        # you pull the phone out and walk on looking at it, through the doorway; the scissors stay behind
        phone = phone_fn(lit.get_value)
        man.over.append(phone)
        self.play(man.pose_to(POSE_PHONE, face="flat", look=(0, -1), run_time=0.25), glow.animate.set_value(0.0), run_time=0.25)
        man.over.remove(pocket)
        bub.drop_item(sn)
        a0, a1 = sn.at.copy(), np.array(P(424, 1062))

        def slip(m, a):
            m.solid.set_value(1 - min(1.0, a * 1.5))
            m.at = a0 + (a1 - a0) * np.array([a, rate_functions.ease_in_quad(a), 0.0])
            m.rot = 0.35 - 1.3 * a

        self.play_at(T.word("walk", "Հասար") - 0.5, man.walk_to(P(KITCHEN_X, FLOOR_Y), steps=3, run_time=0.95),
                     UpdateFromAlphaFunc(sn, slip), flash(halo, 1), run_time=0.95)
        # in the kitchen: the phone goes back, the bubble holds only the chat
        self.play(man.pose_to("stand", face="flat", look=(0, 0), run_time=0.3), sn.vis.animate.set_value(0.55), run_time=0.3)
        man.over.remove(phone)
        self.play_at(T.word("walk", "գլխումդ") - 0.05, man.face_to("worried", look=(0.2, 1), run_time=0.3), pop(chat, 1.12),
                     run_time=0.3)
        q2 = lab("?", size=104, color=PINK, weight=900, z=9)
        bub.add(q2, (-76, 0))
        self.play_at(T.word("walk", "մկրատ", 1) - 0.1, man.pose_to("shrug", face="worried", look=(0, 0.4), run_time=0.35),
                     FadeIn(q2, scale=0.3), run_time=0.35)
        self.walk_bits = [paper, q2, chat]

    # ---------------------------------------------------------------- shelf: short-term memory holds a few things
    def shelf(self):
        T = self.T
        f, man, bub, sn = self.flat, self.man, self.bub, self.sn
        room = head_room()
        x1 = ValueTracker(SHELF[2])
        sh = setz(shelf_m(), -8)
        br = Brain(width_px=280, pose="stand", face="smile", look=(1, 0.5), z=-3).place(P(*BRAIN_AT))

        def swap():
            bub.follow(False)
            self.drop(*flat_parts(f), self.halo, man, *bub.mobjects(), sn, self.paper)
            self.add(room, sh, br)

        self.cut(T.word("shelf", "Բըրնեթի") - 0.12, swap, focus=man.head_point(0, 0), zoom=3.0, what="into the head")
        br.idle()
        # short-term memory: the name, the source
        stm = lab(W_STM, size=54, weight=900).move_to(P(540, 248))
        brush = brush_stroke(stm.width + px(70), stm.height * 0.8, MINT).move_to(stm.get_center() + DOWN * px(8))
        brush.set_z_index(Z_TEXT - 1)
        src = src_line(SRC_SHELF, size=24)
        self.play_at(T.word("shelf", "կարճաժամկետ") - 0.1, FadeIn(brush, scale=0.6), Write(stm), FadeIn(src),
                     br.pose_to("point_r", look=(1, 0.6), run_time=0.5), run_time=0.6)
        # what you are thinking about right now: four things hop onto the shelf
        sc = setz(rest_on(scissors_m(104, 0.5).rotate(0.5), SLOT_X[0]), -6)
        sc_dash = setz(rest_on(scissors_m(104, 0.5, dashed=True).rotate(0.5), SLOT_X[0]), -6)
        note = setz(rest_on(note_m(104), SLOT_X[1]), -6)
        loaf = setz(rest_on(loaf_m(100), SLOT_X[2]), -6)
        cal = setz(rest_on(calendar_m(84), SLOT_X[3]), -6)
        things = [sc, note, loaf, cal]
        t0 = T.word("shelf", "հենց") - 0.1
        for i, m in enumerate(things):
            self.play_at(t0 + 0.34 * i, FadeIn(m, shift=DOWN * px(210)), run_time=0.3, rate_func=rate_functions.ease_out_bounce,
                         sfx=f"pluck{i + 1}", sfx_when="mid")
        self.play(br.pose_to("stand", face="smile", look=(1, 0.5), run_time=0.3), run_time=0.3)
        # little fits: the shelf's end slides, now three things wide, now five
        sh.add_updater(lambda m: redraw(m, shelf_m(x1.get_value())))
        self.play_at(T.word("shelf", "քիչ") - 0.1, x1.animate.set_value(846), cal.animate.shift(UP * px(40)).rotate(0.25),
                     br.face_to("worried", look=(1, 0.5), run_time=0.5), run_time=0.5)
        self.play(x1.animate.set_value(1000), cal.animate.shift(DOWN * px(40)).rotate(-0.25), run_time=0.6)
        self.play(x1.animate.set_value(SHELF[2]), br.face_to("smile", look=(1, 0.5), run_time=0.4), run_time=0.4)
        sh.clear_updaters()
        self.play_at(T.word("shelf", "միաժամանակ") - 0.1, LaggedStart(*[pop(m, 1.18) for m in things], lag_ratio=0.5), run_time=1.0)
        # about three to five: the bracket, the words, the reservation
        brk = setz(bracket_m(SHELF[0] + 4, SHELF[2] - 4, 792), -6)
        about = lab(W_ABOUT, size=72, weight=900).move_to(P(685, 858))
        bar = hilite(about)
        dep = tag(W_DEPENDS, size=30).move_to(P(685, 946))
        self.play_at(T.word("shelf", "մոտ") - 0.1, Create(brk), FadeIn(bar, scale=0.7), FadeIn(about, scale=0.7), run_time=0.45)
        # the brain tries two more: a sock that teeters at the end, a key that knocks both off
        sock = setz(sock_m(92), -5.5)
        key = setz(key_m(96), -5.5)
        hand = br.body_point(176, 132)
        end5, end6 = np.array(P(SLOT_X[4], SHELF[3] - 56)), np.array(P(SHELF[2] + 4, SHELF[3] - 34))
        sock.move_to(hand)
        self.play_at(T.word("shelf", "5") - 0.1, br.pose_to("hold_r", face="grin", look=(1, 0.8), run_time=0.25),
                     FadeIn(sock, scale=0.3), run_time=0.25)
        self.play(MoveAlongPath(sock, ArcBetweenPoints(hand, end5, angle=-1.2)), FadeIn(dep, shift=UP * px(12)), run_time=0.45)
        key.move_to(hand)
        self.play(sock.animate(rate_func=there_and_back).rotate(0.3), FadeIn(key, scale=0.3), run_time=0.3)
        self.play(MoveAlongPath(key, ArcBetweenPoints(hand, end6, angle=-1.2)), run_time=0.4)
        self.play(key.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(330) + RIGHT * px(6)).rotate(-2.0).set_opacity(0),
                  sock.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(350) + RIGHT * px(56)).rotate(-2.4).set_opacity(0),
                  br.pose_to("shrug", face="worried", look=(1, 0), run_time=0.5), run_time=0.5)
        self.drop(sock, key)
        # the cappuccino: the list written in the foam is there for a moment, then gone
        cup = cappuccino_m()
        c = cup["c"]
        tip = ValueTracker(0.0)
        self.play_at(T.word("shelf", "Բըրնեթն") - 0.1, FadeOut(VGroup(brk, bar, about, dep)), br.pose_to("stand", face="smile", look=(1, -0.3), run_time=0.35),
                     run_time=0.35)
        self.play_at(T.word("shelf", "կապուչինոյի") - 0.2, FadeIn(cup["dish"], shift=UP * px(70)), FadeIn(cup["swirl"], shift=UP * px(70)),
                     run_time=0.45)
        word = lab(W_SCISSORS, size=70, color=COFFEE, weight=900, z=-5).move_to(c)
        grip = np.array(P(432, 912))
        br.hold["r"] = grip

        def pen() -> np.ndarray:
            return word.get_left() + RIGHT * word.width * tip.get_value() + DOWN * px(54)

        stick = always_redraw(lambda: Line(grip, pen(), stroke_color=INK, stroke_width=sw(7)).set_z_index(-4.5))
        self.play_at(T.word("shelf", "գրած") - 0.3, FadeIn(stick), br.face_to("smile", look=(1, -0.5), run_time=0.25), run_time=0.25)
        self.play(LaggedStart(*[FadeIn(g, scale=0.5) for g in word], lag_ratio=0.6), tip.animate.set_value(1.0), run_time=0.9)
        book = tag(W_FROM_BOOK, size=28).move_to(P(306, 770))
        self.play(FadeIn(book, shift=UP * px(12)), FadeOut(stick), run_time=0.3)
        self.drop(stick)
        br.hold["r"] = None
        self.play(br.pose_to("stand", face="smile", look=(1, -0.5), run_time=0.3), run_time=0.3)
        w0 = word.copy()

        def melt(m, a):
            m.become(soften(w0.copy().rotate(-PI / 2 * a, about_point=c).scale(1 + 0.45 * a, about_point=c), 1 - a))
            m.set_z_index(-5)

        self.play_at(T.word("shelf", "հետո") - 0.05, UpdateFromAlphaFunc(word, melt), Rotate(cup["swirl"], -PI / 2, about_point=c),
                     br.face_to("surprised", look=(1, -0.5), run_time=0.5), run_time=1.2,
                     rate_func=rate_functions.ease_in_out_sine)
        self.drop(word)
        # a possible explanation: the ping brought a new thought, attention moved, the scissors thinned out
        maybe = tag(W_POSSIBLE, size=30).move_to(P(685, 790))
        self.play_at(T.word("shelf", "Հնարավոր") - 0.25, FadeOut(VGroup(cup["dish"], cup["swirl"], book), shift=DOWN * px(60)),
                     br.face_to("smile", look=(1, 0.5), run_time=0.35), run_time=0.35)
        self.play(FadeIn(maybe, shift=UP * px(12)), run_time=0.3)
        chat = setz(rest_on(chat_m(100), SLOT_X[4], SHELF[3] - 6), -6).shift(RIGHT * px(380) + UP * px(160))
        self.play_at(T.word("shelf", "ծլնգոցը") - 0.1, chat.animate(rate_func=rate_functions.ease_out_cubic).shift(
            LEFT * px(380) + DOWN * px(160)), br.face_to("surprised", look=(1, 0.75), run_time=0.45), run_time=0.45)
        self.play_at(T.word("shelf", "միտք") - 0.05, pop(chat, 1.2), run_time=0.4)
        self.play_at(T.word("shelf", "մկրատը") - 0.5, FadeOut(sc), FadeIn(sc_dash), run_time=0.7)
        self.play_at(T.word("shelf", "դուրս") - 0.05, br.face_to("surprised", look=(0.75, 0.8), run_time=0.3),
                     sc_dash.animate.set_stroke(opacity=0.45), run_time=0.3)
        self.shelf_bits = [room, sh, br, stm, brush, src, sc_dash, note, loaf, cal, chat, maybe]

    # ---------------------------------------------------------------- door: the experiment as it was run
    def door(self):
        T = self.T
        lp = lab_plan()
        who = top_person((T1[0], WALK_Y), PI / 2)

        def who_to(a: tuple, b: tuple, facing: float, box: bool = True, **kw):
            def upd(m, t):
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                redraw(m, top_person((x, y), facing + 0.1 * np.sin(t * 5 * PI) * np.sin(PI * t), box))
            return UpdateFromAlphaFunc(who, upd, **kw)

        def swap():
            self.drop(*self.shelf_bits)
            self.add(lp["ground"], lp["wall"], lp["jambs"], lp["swing"], lp["tables"], lp["tag"], who)

        self.cut(T.word("door", "դո՞ւռն") - 0.05, swap, zoom=0.4, settle=0.84, what="out to the laboratory")
        # what has the door to do with it? a door frame and a question mark, until the students come
        ask0 = door_question(410, 1136, 310)
        self.play(FadeIn(ask0[0], shift=UP * px(30)), FadeIn(ask0[1], scale=0.3), run_time=0.35)
        crowd = VGroup(*[VGroup(RoundedRectangle(width=px(56), height=px(24), corner_radius=px(11), fill_color=MINT, fill_opacity=1,
                                                 stroke_color=INK, stroke_width=sw(4)).move_to(P(122 + 76 * i, 862 + 62 * j)),
                                top_head(np.array(P(122 + 76 * i, 858 + 62 * j)), PI / 2, 15))
                         for j in range(5) for i in range(12)]).set_z_index(-6)
        src = src_line(SRC_DOOR, size=26)
        count = chip(W_60, PANEL, INK, size=56, weight=900, line=INK, pad=(30, 16)).move_to(P(540, 250))
        self.play_at(T.word("door", "Ամերիկացի") - 0.1, FadeIn(src), run_time=0.3)
        self.play_at(T.word("door", "60") - 0.1, FadeIn(count, scale=0.6), FadeOut(ask0), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)
        self.play(LaggedStart(*[FadeIn(m, scale=0.3) for m in crowd], lag_ratio=0.03), run_time=0.7)
        # six coloured objects, into a box
        blocks = VGroup(*[setz(block_m(k, 84), -5).move_to(P(190 + 140 * i, 884)) for i, k in enumerate(BLOCK_KINDS)])
        self.play_at(T.word("door", "6", 1) - 0.3, FadeOut(crowd), run_time=0.2)
        self.play(LaggedStart(*[FadeIn(b, scale=0.3) for b in blocks], lag_ratio=0.3), run_time=0.8,
                  rate_func=rate_functions.ease_out_back)
        bx = box_m((540, 1068))
        self.play_at(T.word("door", "դնել") - 0.25, FadeIn(bx["back"]), FadeIn(bx["front"]), run_time=0.25)
        self.play(LaggedStart(*[b.animate(rate_func=rate_functions.ease_in_quad).move_to(P(540 + (i - 2.5) * 26, 1064)).scale(0.72)
                                for i, b in enumerate(blocks)], lag_ratio=0.3), run_time=0.9)
        self.play(FadeIn(bx["lid"], shift=DOWN * px(46)), run_time=0.2)
        # and carry it to the next table: once within the same room
        # (the closed box stays below with the outlines of what is in it: the things to keep in mind)
        carried = VGroup(bx["back"], blocks, bx["front"], bx["lid"])
        mem = VGroup(*[dashed_of(block_m(k, 76), dashes=9).move_to(P(190 + 140 * i, 884)) for i, k in enumerate(BLOCK_KINDS)]).set_z_index(-5)
        small = VGroup(bx["back"].copy(), bx["front"].copy(), bx["lid"].copy())
        self.play_at(T.word("door", "տանել") - 0.1, small.animate.scale(0.2).move_to(P(T1[0], WALK_Y - 58)),
                     LaggedStart(*[FadeIn(m, shift=UP * px(40)) for m in mem], lag_ratio=0.15), run_time=0.45)
        self.drop(small)
        redraw(who, top_person((T1[0], WALK_Y), PI / 2, True))
        path1 = setz(DashedLine(P(T1[0] - 56, WALK_Y), P(T2[0] + 20, WALK_Y), dash_length=px(14), stroke_color=DIM, stroke_width=sw(6)), -7)
        l_same = lab(W_SAME_ROOM, size=36, weight=900, z=-4).move_to(P(390, 486))
        self.play_at(T.word("door", "մեկ") - 0.05, who_to((T1[0], WALK_Y), (T2[0], WALK_Y), PI, run_time=0.95), Create(path1),
                     FadeIn(l_same), run_time=0.95)
        box2 = setz(rrect(T2[0] - 28, T2[1] - 22, T2[0] + 28, T2[1] + 22, mix(WOOD, PANEL, 0.25), INK, line_px=5, radius_px=6), -8)
        redraw(who, top_person((T2[0], WALK_Y), PI / 2, False))
        self.play(FadeIn(box2, scale=0.5), run_time=0.2)
        # and once through the doorway into the next room (the same people, a new set of objects)
        ghost = who.copy()
        soften(ghost, 0.35)
        self.add(ghost)
        redraw(who, top_person((T1[0], WALK_Y), PI / 2, True))
        self.play_at(T.word("door", "մեկ", 1) - 0.05, FadeIn(who, scale=0.6), pop(bx["lid"], 1.06),
                     LaggedStart(*[pop(m, 1.25) for m in mem], lag_ratio=0.15), run_time=0.3)
        halo = VGroup(*[m.copy().set_stroke(mix(TEAL, PANEL, 0.5), width=sw(36)) for m in lp["jambs"]]).set_z_index(-8.6)
        remember(halo)
        set_alpha(halo, 0.0)
        self.add(halo)
        path2 = setz(DashedLine(P(T1[0] + 56, WALK_Y), P(T3[0] - 20, WALK_Y), dash_length=px(14), stroke_color=DIM, stroke_width=sw(6)), -7)
        l_door = lab(W_BY_DOOR, size=36, weight=900, z=-4).move_to(P(836, 486))
        self.play_at(T.word("door", "դռնով՝") - 0.05, who_to((T1[0], WALK_Y), (T3[0], WALK_Y), 0.0, run_time=0.95), Create(path2),
                     FadeIn(l_door), flash(halo, 1), run_time=0.95)
        box3 = setz(rrect(T3[0] - 28, T3[1] - 22, T3[0] + 28, T3[1] + 22, mix(WOOD, PANEL, 0.25), INK, line_px=5, radius_px=6), -8)
        redraw(who, top_person((T3[0], WALK_Y), PI / 2, False))
        self.play(FadeIn(box3, scale=0.5), run_time=0.2)
        self.drop(halo)
        # there: two minutes of arithmetic
        lt = laptop_m((330, 956))
        sx, sy = lt["screen"]
        sums = [VGroup(lab(s, size=46, weight=900, z=-5).move_to(P(sx, sy - 22)),
                       lab("= ?", size=46, color=PINK, weight=900, z=-5).move_to(P(sx, sy + 40))) for s in ("487 + 365", "256 + 589")]
        tm = timer_m((770, 952))
        self.play_at(T.word("door", "Այնտեղ") - 0.4, FadeOut(VGroup(carried, mem), shift=DOWN * px(40)), run_time=0.3)
        self.drop(carried, mem)
        self.play(FadeIn(lt["all"], shift=UP * px(40)), run_time=0.4)
        self.play_at(T.word("door", "2") - 0.15, FadeIn(VGroup(tm["ring"], tm["words"]), scale=0.6), FadeIn(sums[0]), run_time=0.3)
        self.add(tm["arc"])
        self.play(tm["v"].animate.set_value(0.5), run_time=1.0, rate_func=linear)
        self.play(FadeOut(sums[0], shift=UP * px(30)), FadeIn(sums[1], shift=UP * px(30)), tm["v"].animate.set_value(0.62),
                  run_time=0.25, rate_func=linear)
        self.play(tm["v"].animate.set_value(1.0), run_time=0.75, rate_func=linear)
        # then the questions: was the red cube in the box?
        qc = qcard_m()
        cube = setz(block_m("cube", 118), -4).move_to(P(*qc["icon_at"]))
        name = lab(W_RED_CUBE, size=34, weight=900, z=-4).move_to(P(*qc["name_at"]))
        tm["arc"].clear_updaters()
        self.play_at(T.word("door", "պատասխանում") - 0.15, FadeOut(VGroup(tm["ring"], tm["arc"], tm["words"])),
                     FadeIn(VGroup(qc["card"], qc["yes"], qc["no"]), scale=0.85), run_time=0.35)
        self.play_at(T.word("door", "կարմիր") - 0.12, FadeIn(cube, scale=0.4), FadeIn(name, shift=UP * px(12)), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)

        def press(btn):
            return btn[0].animate(rate_func=there_and_back).set_fill(YELLOW)

        self.play_at(T.word("door", "կա՞ր"), press(qc["yes"]), run_time=0.25)
        ball = setz(block_m("ball", 118), -4).move_to(P(*qc["icon_at"]))
        disc = setz(block_m("disc", 118), -4).move_to(P(*qc["icon_at"]))
        ask = lab("?", size=64, color=PINK, weight=900, z=-4).move_to(P(*qc["name_at"]))
        self.play(FadeOut(cube, shift=LEFT * px(70)), FadeOut(name), FadeIn(ball, shift=LEFT * px(70)), FadeIn(ask), run_time=0.2)
        self.play(press(qc["no"]), run_time=0.2)
        self.play(FadeOut(ball, shift=LEFT * px(70)), FadeIn(disc, shift=LEFT * px(70)), run_time=0.2)
        self.play(press(qc["yes"]), run_time=0.2)
        # the errors on questions about objects that were in the box: 23% in the same room, 28% after the doorway
        head = lab(W_ERRORS, size=46, weight=900).move_to(P(BAR_X0, 832), aligned_edge=LEFT)
        l1 = lab(W_BAR1, size=46, weight=900).move_to(P(BAR_X0, 892), aligned_edge=LEFT)
        l2 = lab(W_BAR2, size=46, weight=900).move_to(P(BAR_X0, 1040), aligned_edge=LEFT)
        v1, v2 = ValueTracker(1.0), ValueTracker(1.0)
        b1 = setz(bar_m(1.0, 922), -5)
        b2 = setz(bar_m(1.0, 1070, extra_from=1.0), -5)
        b1.add_updater(lambda m: redraw(m, bar_m(v1.get_value(), 922)))
        b2.add_updater(lambda m: redraw(m, bar_m(v2.get_value(), 1070, extra_from=min(23.0, v2.get_value()))))
        self.play_at(T.word("door", "Տուփում") - 0.1, FadeOut(VGroup(lt["all"], sums[1], qc["card"], qc["yes"], qc["no"], disc, ask)),
                     run_time=0.35)
        self.play(FadeIn(head, shift=UP * px(12)), run_time=0.3)
        self.play_at(T.word("door", "նույն", 1) - 0.1, FadeIn(b1), pop(l_same, 1.15), run_time=0.3)
        self.play_at(T.word("door", "23") - 0.75, v1.animate.set_value(23.0), run_time=0.8, rate_func=rate_functions.ease_out_cubic)
        self.play(FadeIn(l1, shift=RIGHT * px(16)), run_time=0.3)
        self.play_at(T.word("door", "դռնով", 1) - 0.1, FadeIn(b2), pop(l_door, 1.15), run_time=0.3)
        self.play_at(T.word("door", "28") - 0.75, v2.animate.set_value(28.0), run_time=0.8, rate_func=rate_functions.ease_out_cubic,
                     sfx="ding", sfx_when="end")
        self.play(FadeIn(l2, shift=RIGHT * px(16)), run_time=0.3)
        b1.clear_updaters()
        b2.clear_updaters()
        self.door_bits = [lp["ground"], lp["wall"], lp["jambs"], lp["swing"], lp["tables"], lp["tag"], who, ghost, path1, path2,
                          l_same, l_door, box2, box3, head, l1, l2, b1, b2, count]
        self.door_src = src

    # ---------------------------------------------------------------- episodes: a hypothesis, the door as a boundary
    def episodes(self):
        T = self.T
        src = src_line(SRC_EPISODES, size=26)
        self.play_at(T.start("episodes") + 0.02, FadeOut(self.door_src), FadeIn(src), run_time=0.3)
        self.drop(self.door_src)
        band = strip_band()
        fr1 = setz(frame_living(), -7.5)
        fr2 = setz(frame_kitchen(), -9)
        strip = VGroup(band, fr1, fr2)
        strip.shift(RIGHT * px(1240))
        # the brain cuts the day into episodes: the plan gives way to a film strip
        self.play_at(T.word("episodes", "բաժանում") - 0.35, FadeOut(VGroup(*self.door_bits), shift=LEFT * px(300)),
                     strip.animate(rate_func=rate_functions.ease_out_cubic).shift(LEFT * px(1240)), run_time=0.6)
        self.drop(*self.door_bits)
        # like a series: the strip rolls half a frame and back; the two episodes get their names
        self.play_at(T.word("episodes", "ինչպես") - 0.1, strip.animate(rate_func=there_and_back).shift(LEFT * px(230)), run_time=0.95)
        e1 = chip(W_EP1, PANEL, INK, size=34, weight=900, line=INK, pad=(16, 9), radius=16).move_to(P(FRAME1[0] + 96, FRAME1[1] + 6))
        e2 = chip(W_EP2, PANEL, INK, size=34, weight=900, line=INK, pad=(16, 9), radius=16).move_to(P(FRAME2[0] + 96, FRAME2[1] + 6))
        self.play(FadeIn(e1, shift=DOWN * px(14)), FadeIn(e2, shift=DOWN * px(14)), run_time=0.3)
        # the door may be an episode boundary: the cut between the frames lights teal, the clapperboard snaps on it
        cutline = setz(rrect(528, STRIP_Y[0] + 40, 552, STRIP_Y[1] - 40, TEAL, None, radius_px=8), -7)
        glow = setz(rrect(516, STRIP_Y[0] + 30, 564, STRIP_Y[1] - 30, mix(TEAL, PANEL, 0.5), None, radius_px=14), -7.2)
        remember(glow)
        set_alpha(glow, 0.0)
        self.add(glow)
        self.play_at(T.word("episodes", "դուռը") - 0.1, FadeIn(cutline, scale=0.6), flash(glow, 2), run_time=0.6)
        line = lab(W_EP_LINE, size=54, weight=900).move_to(P(540, 250))
        if line.width > px(1000):
            line.scale(px(1000) / line.width)
        op = ValueTracker(0.55)
        at = np.array(P(540, 468))
        clap = clapper_m(0.55).scale(0.7, about_point=ORIGIN).shift(at + UP * px(330)).set_z_index(6)
        self.play_at(T.word("episodes", "դրվագի") - 0.1, Write(line), clap.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(330)),
                     run_time=0.5)
        clap.add_updater(lambda m: redraw(m, clapper_m(op.get_value()).scale(0.7, about_point=ORIGIN).shift(at)))
        self.play_at(T.word("episodes", "սահման") - 0.02, op.animate.set_value(0.0), run_time=0.1, rate_func=rate_functions.ease_in_quad)
        self.sfx("thud")
        clap.clear_updaters()
        self.play(clap.animate(rate_func=there_and_back).shift(DOWN * px(10)), run_time=0.2)
        # you crossed the threshold: a small figure steps from frame 1 into frame 2
        fy = FRAME1[3] - 26
        tok = Person(height_px=200, outfit="casual", pose="stand", face="smile", look=(1, 0), z=3, line_px=4.6).place(P(420, fy))
        tok.alpha = 0.0
        tok.refresh()
        self.add(tok)
        self.play_at(T.word("episodes", "Շեմն") - 0.4, tok.fade_to(1.0, run_time=0.25), FadeOut(clap, shift=UP * px(60)), run_time=0.25)
        self.play_at(T.word("episodes", "Շեմն") - 0.05, tok.walk_to(P(664, fy), steps=3, run_time=0.75), flash(glow, 1), run_time=0.75)
        # the earlier episode's details are harder to find: frame 1 goes into a half-open drawer, still there, dimmer
        cab = cabinet_m()
        cabg = VGroup(cab["body"], cab["inside"], cab["front"], cab["words"])
        cabg.shift(DOWN * px(300))
        self.play_at(T.word("episodes", "նախորդ") - 0.2, cabg.animate(rate_func=rate_functions.ease_out_cubic).shift(UP * px(300)),
                     FadeOut(e1), run_time=0.45)
        self.play_at(T.word("episodes", "մանրամասներն") - 0.1, fr1.animate.scale(0.42).move_to(P(540, 962)), run_time=0.7)
        dim = veil(196, 104, P(540, 938), opacity=0.0, z=-7.4)
        self.add(dim)
        self.play_at(T.word("episodes", "դժվար") - 0.1, dim.animate.set_fill(opacity=0.45), pop(cab["front"], 1.03),
                     tok.face_to("worried", look=(-1, -0.6), run_time=0.4), run_time=0.4)
        # the scissors too: a ring around them in the drawer; over the figure only their outline
        ring = Circle(radius=px(40), stroke_color=YELLOW, stroke_width=sw(9), fill_opacity=0).move_to(fr1[4]).set_z_index(-7.3)
        mb = VGroup(rrect(700, 528, 842, 622, PANEL, INK, line_px=5, radius_px=28),
                    Circle(radius=px(7), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(702, 634))).set_z_index(4)
        ds = scissors_m(92, 0.5, dashed=True).rotate(0.3).move_to(P(771, 575)).set_z_index(5)
        self.play_at(T.word("episodes", "մկրատն") - 0.1, FadeIn(ring, scale=1.8), FadeIn(mb, scale=0.5), FadeIn(ds), run_time=0.4)
        self.play(ring.animate(rate_func=there_and_back).scale(1.2), tok.pose_to("shrug", face="worried", look=(0.4, 0.8), run_time=0.4),
                  run_time=0.4)
        self.ep_bits = [band, fr1, fr2, e2, cutline, glow, line, tok, cabg, dim, ring, mb, ds, src]

    # ---------------------------------------------------------------- doubt: four other experiments; still unclear
    def doubt(self):
        T = self.T
        drop = ValueTracker(0.0)
        vr = Person(height_px=900, outfit="casual", pose=dict(POSES["phone"], nod=0.0), face="smile", torso=TEAL, legs=False, z=-4)
        vr.over.append(headset_fn(drop.get_value))
        home_big = np.array(P(400, 1168 + 150 * 900 / 400.0))
        home = np.array(P(232, 1168 + 150 * 640 / 400.0))
        vr.place(home_big + LEFT * px(820))
        src = src_line(SRC_DOUBT, size=26)
        tok = self.ep_bits[7]
        tok.clear_updaters()
        self.play_at(T.start("doubt") + 0.02, FadeOut(VGroup(*[m for i, m in enumerate(self.ep_bits) if i != 7]), shift=DOWN * px(80)),
                     tok.fade_to(0.0, run_time=0.35), run_time=0.35)
        self.drop(*self.ep_bits)
        self.add(vr)
        self.play(vr.turn_to(0.0, home_big, run_time=0.45), FadeIn(src), run_time=0.45)
        vr.idle()
        self.play_at(T.word("doubt", "ավստրալացի") - 0.2, drop.animate.set_value(1.0), run_time=0.4, rate_func=rate_functions.ease_in_quad)
        self.play(vr.pose_to(dict(POSES["phone"], nod=0.0, bob=-6.0), run_time=0.1), run_time=0.1)
        self.play(vr.pose_to(dict(POSES["phone"], nod=0.0), run_time=0.15), run_time=0.15)
        # the same question, asked again
        ask0 = door_question(720, 1070, 330)
        self.play_at(T.word("doubt", "նույն") - 0.1, FadeIn(ask0[0], shift=UP * px(30)), FadeIn(ask0[1], scale=0.3), run_time=0.35)
        # four other experiments on it
        cards = [exp_card(i) for i in range(4)]
        other = tag(W_OTHER, size=28).move_to(P((CARD_X[0] + CARD_X[1]) / 2, 1098))
        self.play_at(T.word("doubt", "4") - 0.45, FadeOut(ask0), vr.move_to_size(home, 640, run_time=0.4), run_time=0.4)
        self.play(LaggedStart(*[FadeIn(c["all"], shift=LEFT * px(90)) for c in cards], lag_ratio=0.22), run_time=0.8)
        self.play(FadeIn(other, shift=UP * px(12)), run_time=0.3)
        # one of them in virtual reality: into the lens, the view glides through a doorway
        lv = lens_view()
        small = [vr, *[c["all"] for c in cards], other]

        def into():
            vr.clear_updaters()
            self.remove(*[s for m in small for s in m.get_family()])
            self.add(lv["pic"], lv["masks"], lv["edge"])

        self.cut(T.word("doubt", "վիրտուալ") + 0.25, into, focus=vr.head_point(0, 0), zoom=2.6, what="into the lens")
        self.play(lv["pic"].animate(rate_func=rate_functions.ease_in_out_sine).scale(2.5, about_point=lv["door"]), run_time=1.5)

        def out():
            self.drop(lv["pic"], lv["masks"], lv["edge"])
            self.add(*small)
            vr.idle()

        self.cut(T.word("doubt", "Դռան") + 0.35, out, zoom=0.5, settle=0.84, sfx=None, what="out of the lens")
        # they did not find the door's effect on forgetting: a grey label on each card
        self.play_at(T.word("doubt", "չգտան") - 0.45, LaggedStart(*[FadeIn(c["res"], shift=RIGHT * px(18)) for c in cards], lag_ratio=0.3),
                     run_time=0.9)
        # only in one experiment: card 2 opens
        x0, y0, x1, y1 = BIG2
        big = setz(rrect(x0, y0, x1, y1, PANEL, INK, radius_px=30), -8)
        b_name = lab(W_EXPS[1], size=40, weight=900, z=-6).move_to(P(x0 + 36, y0 + 46), aligned_edge=LEFT)
        plan = setz(mini_plan((740, 596), w=480, h=176), -7)
        p_at = [(600, 610), (880, 610)]
        walker2 = top_person(p_at[0], 0.0).scale(0.62, about_point=P(*p_at[0]))
        rest = VGroup(*[m for c in cards for m in (c["all"], c["res"])], other)
        self.play_at(T.word("doubt", "Միայն") - 0.15, FadeOut(rest), FadeIn(VGroup(big, plan), scale=0.7), FadeIn(b_name),
                     FadeIn(walker2), run_time=0.5)
        self.drop(rest)
        # people also counted backwards aloud on the way: chips going down like steps, an arrow pointing back
        spots = [(420, 932), (516, 974), (612, 1016), (708, 1058)]
        chips = [dots_chip().move_to(P(*s)) for s in spots]
        vr.face = dict(FACES["talk"])
        back = arc_arrow(P(760, 1014), P(452, 896), DIM, angle=0.45, width_px=6, tip_px=22).set_z_index(Z_TEXT - 3)
        l_back = lab(W_COUNT_BACK, size=34, weight=850).move_to(P(884, 1104))
        self.play_at(T.word("doubt", "բարձրաձայն") - 0.1, LaggedStart(*[FadeIn(c, shift=RIGHT * px(50) + DOWN * px(20)) for c in chips],
                                                                  lag_ratio=0.5), run_time=0.7)
        self.play_at(T.word("doubt", "հետ", 1) - 0.05, Create(back), FadeIn(l_back, shift=UP * px(12)), run_time=0.45)
        vr.face = dict(FACES["smile"])
        # after the doorway they more often "recognised" the wrong object
        jh = VGroup(*[m.copy().set_stroke(mix(TEAL, PANEL, 0.5), width=sw(22)) for m in plan[2]]).set_z_index(-7.1)
        remember(jh)
        set_alpha(jh, 0.0)
        self.add(jh)

        def cross(m, t):
            x = p_at[0][0] + (p_at[1][0] - p_at[0][0]) * t
            redraw(m, top_person((x, 610), 0.1 * np.sin(t * 5 * PI) * np.sin(PI * t)).scale(0.62, about_point=P(x, 610)))

        self.play_at(T.word("doubt", "դռնից") - 0.1, UpdateFromAlphaFunc(walker2, cross), flash(jh, 1), run_time=0.7)
        carried = VGroup(rrect(520, 706, 660, 812, WOOD, INK, radius_px=8), block_m("cube", 76, YELLOW).move_to(P(590, 742))).set_z_index(-6)
        patch = setz(rrect(523, 760, 657, 809, WOOD, None, radius_px=6), -5.5)
        qcard = setz(rrect(700, 700, 990, 818, PANEL, INK, line_px=5, radius_px=22), -6)
        cone = setz(cone_m(84), -5).move_to(P(772, 760))
        ask = lab("?", size=70, color=PINK, weight=900, z=-5).move_to(P(880, 760))
        self.play_at(T.word("doubt", "ավելի") - 0.2, FadeIn(carried), FadeIn(patch), FadeIn(qcard, scale=0.7), FadeIn(cone, scale=0.5),
                     FadeIn(ask), run_time=0.4)
        yes = chip(W_YES, mix(PINK, PANEL, 0.3), PANEL, size=44, weight=900, line=INK, pad=(26, 10)).rotate(-0.12).move_to(P(884, 760))
        self.play_at(T.word("doubt", "սխալ") - 0.05, FadeOut(ask), FadeIn(yes, scale=1.7), run_time=0.3)
        more = chip(W_MORE_YES, mix(PINK, PANEL, 0.72), INK, size=34, weight=900, line=INK).rotate(-0.05).move_to(P(742, 866))
        self.play_at(T.word("doubt", "ճանաչում") - 0.05, FadeIn(more, shift=DOWN * px(40), scale=1.4), run_time=0.3, sfx="thud",
                     sfx_when="end")
        # maybe a door matters when the head is busy anyway: the crowded shelf, the door frame, a question mark
        gone = [big, b_name, plan, walker2, jh, carried, patch, qcard, cone, yes, more, *chips, back, l_back]
        vr.clear_updaters()
        sh = setz(shelf_m(566, 60, 548, 722), -8)
        xs = (140, 238, 334, 430, 516)
        things = VGroup(scissors_m(104, 0.5).rotate(0.5), note_m(104), loaf_m(96), calendar_m(80), chat_m(90))
        for m, x in zip(things, xs):
            rest_on(m, x, 712)
        things.set_z_index(-6)
        shg = VGroup(sh, things)
        shg.shift(LEFT * px(660))
        portal = portal_m(790, 1030, h=530, w=150).set_z_index(-6)
        ground = setz(curve([(720, 1030), (1010, 1030)], DIM, 6, smooth=False), -7)
        pg = VGroup(portal, ground)
        pg.shift(RIGHT * px(520))
        self.play_at(T.word("doubt", "Գուցե") - 0.2, FadeOut(VGroup(*gone)), vr.turn_to(0.0, home + LEFT * px(620), run_time=0.4), run_time=0.4)
        self.drop(*gone, vr)
        self.play(shg.animate(rate_func=rate_functions.ease_out_cubic).shift(RIGHT * px(660)),
                  pg.animate(rate_func=rate_functions.ease_out_cubic).shift(LEFT * px(520)), run_time=0.5)
        self.play_at(T.word("doubt", "խանգարում") - 0.05, portal.animate(rate_func=there_and_back).set_stroke(width=sw(26)), run_time=0.5)
        self.play_at(T.word("doubt", "զբաղված") - 0.1, LaggedStart(*[pop(m, 1.22) for m in things], lag_ratio=0.25), run_time=0.8)
        big_q = lab("?", size=230, color=PINK, weight=900).move_to(P(690, 700))
        unclear = lab(W_UNCLEAR, size=66, weight=900).move_to(P(540, 1096))
        self.play_at(T.word("doubt", "դեռ") - 0.15, FadeIn(big_q, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(Write(unclear), run_time=0.5)
        self.play(big_q.animate(rate_func=there_and_back).rotate(0.12), run_time=0.8)
        self.doubt_bits = [shg, pg, big_q, unclear, src]

    # ---------------------------------------------------------------- advice: try repeating it on the way
    def advice(self):
        T = self.T
        f = flat_set()
        man = walker()
        man.pose, man.face, man.look = dict(POSE_SIT_PAPER), dict(FACES["smile"]), np.array([0.3, 0.8])
        man.over.append(paper_fn)
        man.place(P(SOFA_X, FLOOR_Y))
        bub = Bubble(self, man)
        sn = Snips(150)
        bub.add(sn, (0, 4), put=sn.put)
        halo = door_halo(f)

        def swap():
            self.drop(*self.doubt_bits)
            self.add(*flat_parts(f), halo, man, *bub.mobjects())

        self.cut(T.start("advice") + 0.02, swap, zoom=0.62, settle=0.9, sfx=None, what="back to the flat")
        man.idle(blink=True)
        bub.follow()
        sn.live()
        src = src_line(SRC_ADVICE, size=26)
        self.play_at(T.word("advice", "անել") - 0.05, FadeIn(src), sn.snip(1, run_time=0.4), run_time=0.4)
        # try repeating it on the way: up from the sofa, toward the kitchen
        self.at(T.word("advice", "Փորձիր") - 0.15)
        man.over.remove(paper_fn)
        paper = paper_m()
        self.add(paper)
        self.play(man.pose_to("stand", face="smile", look=(1, 0), run_time=0.45), run_time=0.45)

        def dim(to: float, **kw):
            s0 = sn.solid.get_value()
            return UpdateFromAlphaFunc(sn, lambda m, a: m.solid.set_value(s0 + (to - s0) * a), **kw)

        def rep(dur: float, dim_to: float = 0.5, rise: float = 0.4):
            """One spoken «մկրատ»: a chip leaves the mouth and floats into the bubble; the scissors brighten, then dim."""
            c = chip(W_SCISSORS, PANEL, INK, size=36, weight=900, line=INK, pad=(16, 8), radius=18)
            c0 = c.copy()
            s0 = sn.solid.get_value()
            p = rise / dur

            def upd(m, a):
                mouth = man.head_point(26, -26)
                goal = bub.spot((-6, BUB_H / 2 - 44))
                if a < p:
                    u = rate_functions.ease_out_cubic(a / p)
                    m.become(c0.copy().scale(0.3 + 0.7 * u).move_to(mouth + (goal - mouth) * u))
                    sn.solid.set_value(s0)
                else:
                    u = min(1.0, (a - p) / (0.22 / dur))
                    m.become(soften(c0.copy().scale(1 - 0.3 * u).move_to(goal + UP * px(40) * u), 1 - u))
                    v = (a - p) / (1 - p)
                    sn.solid.set_value(1.0 - (1.0 - dim_to) * max(0.0, (v - 0.3) / 0.7))
                man.face = dict(FACES["talk"] if a < min(1.0, p * 1.6) else FACES["smile"])
                m.set_z_index(12)

            upd(c, 0.0)
            return c, UpdateFromAlphaFunc(c, upd, run_time=dur, rate_func=linear)

        self.play_at(T.word("advice", "ճանապարհին") - 0.05, man.walk_to(P(300, FLOOR_Y), steps=2, run_time=1.3), dim(0.5, run_time=1.3))
        t1, t2, t3 = (T.word("advice", "մկրատ", i) - 0.08 for i in range(3))
        c, an = rep(t2 - t1 - 0.04)
        self.play_at(t1, man.walk_to(P(385, FLOOR_Y), steps=2, run_time=t2 - t1 - 0.04), an)
        self.drop(c)
        c, an = rep(t3 - t2 - 0.04)
        self.play_at(t2, man.walk_to(P(462, FLOOR_Y), steps=2, run_time=t3 - t2 - 0.04), an)
        self.drop(c)
        c, an = rep(1.1, dim_to=0.8)
        man.look = np.array([0.3, 0.9])
        self.play_at(t3, an)
        self.drop(c)
        man.look = np.array([1.0, 0.0])
        # repeating helps to hold the thought: through the doorway, and the scissors are still there
        self.play_at(T.word("advice", "Կրկնելն") + 0.05, man.walk_to(P(722, FLOOR_Y), steps=3, run_time=1.0), flash(halo, 1, run_time=1.0))
        self.play(sn.snip(1, run_time=0.4), dim(0.9, run_time=0.4))
        # though the phone can still distract: the chat bubble lands beside the scissors and they dim; one more try
        glow = ValueTracker(0.0)
        pocket = pocket_fn(glow.get_value)
        man.over.append(pocket)
        self.play_at(T.word("advice", "հեռախոսը") - 0.12, glow.animate(run_time=0.16).set_value(1.0),
                     man.pose_to(POSE_POCKET, face="surprised", look=(0.7, -1), run_time=0.16))
        chat = chat_m(92).move_to(man.body_point(34, -0.1)).set_z_index(10)
        self.play(chat.animate(rate_func=rate_functions.ease_out_cubic, run_time=0.3).move_to(bub.spot((124, 4))),
                  UpdateFromAlphaFunc(sn, lambda m, a: setattr(m, "rot", 0.35 + 0.3 * np.sin(TAU * a) * (1 - a)), run_time=0.3))
        bub.add(chat, (124, 4))
        bub.items[0][1] = (-70, 4)
        self.play(dim(0.12, run_time=0.3), glow.animate(run_time=0.3).set_value(0.0))
        man.over.remove(pocket)
        self.play(man.pose_to("stand", face="smile", look=(0.2, 0.9), run_time=0.15))
        c, an = rep(0.5, dim_to=1.0, rise=0.3)
        self.play(an)
        self.drop(c)
        # in the kitchen: the drawer, the real scissors, held up
        self.play(man.walk_to(P(752, FLOOR_Y), steps=1, run_time=0.3), FadeOut(chat, run_time=0.3))
        bub.drop_item(chat)
        self.play(f["drawer"].animate(run_time=0.2).scale(1.12).shift(DOWN * px(10)),
                  man.pose_to(POSE_DRAWER, face="smile", look=(1, -0.6), run_time=0.2))
        man.over.append(held_scissors_fn)
        self.play(man.pose_to(POSE_HOLD_UP, face="grin", look=(0.6, 0.8), run_time=0.3), sn.snip(1, run_time=0.3))
        self.sfx("ding")
        self.adv = {"flat": f, "man": man, "bub": bub, "sn": sn, "halo": halo, "paper": paper, "src": src}

    # ---------------------------------------------------------------- the pointer to the long video
    def long_pointer(self):
        T = self.T
        Z = 10
        a = self.adv

        def card_bg(z):
            return rrect(*PCARD, PANEL, INK, radius_px=40).set_z_index(z)

        # card 1: is what you learn under water remembered better under water?
        c1 = card_bg(Z)
        water = setz(rrect(128, 422, 952, 882, WATER, None, radius_px=26), Z + 1)
        seabed = setz(poly([(128, 812), (952, 792), (952, 882), (128, 882)], SAND, None, radius_px=20), Z + 1.5)
        weeds = setz(VGroup(*[curve([(x, 812), (x - 14, 770), (x + 10, 730), (x - 6, 690)], mix(TEAL, INK, 0.2), 8) for x in (190, 232)]), Z + 2)
        dv = diver(400)
        dv.z = Z + 4
        dv.pose = dict(POSE_SIT, la=0.32, le=-1.85, ra=0.32, re=-1.85, nod=0.5)
        dv.place(P(350, 858))
        drops = VGroup(*[Circle(radius=px(r), stroke_color=PANEL, stroke_width=sw(5), fill_color=PANEL, fill_opacity=0.35).move_to(P(x, y))
                         for x, y, r in ((436, 548, 12), (462, 506, 16), (434, 470, 11), (470, 446, 14))]).set_z_index(Z + 3)
        old = [*flat_parts(a["flat"]), a["halo"], *a["bub"].mobjects(), a["paper"], a["src"]]
        a["bub"].follow(False)
        a["man"].clear_updaters()
        a["sn"].clear_updaters()
        self.play_at(T.word("long_pointer", "ջրի") - 0.3, FadeIn(VGroup(c1, water, seabed, weeds, dv), shift=LEFT * px(160)),
                     FadeOut(VGroup(*old)), a["man"].fade_to(0.0, run_time=0.35), run_time=0.35)
        self.drop(*old, a["man"])
        self.play(LaggedStart(*[FadeIn(d, shift=UP * px(70)) for d in drops], lag_ratio=0.3), run_time=0.9)
        # ... and on the shore? the same diver, the same slate; a question mark between the two
        shore = setz(VGroup(rrect(540, 422, 952, 882, SKY, None, radius_px=26), rrect(540, 422, 600, 882, SKY, None, radius_px=0),
                            poly([(540, 800), (952, 780), (952, 882), (540, 882)], SAND, None, radius_px=16),
                            Circle(radius=px(44), fill_color=mix(YELLOW, PANEL, 0.3), fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(5)).move_to(P(884, 500))), Z + 5)
        split = setz(curve([(540, 424), (540, 880)], INK, 6, smooth=False), Z + 6)
        dv2 = diver(380)
        dv2.z = Z + 7
        dv2.place(P(740, 858))
        qd = VGroup(Circle(radius=px(66), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                    label("?", size=110, color=PINK, weight=900)).move_to(P(540, 640)).set_z_index(Z + 9)
        self.play_at(T.word("long_pointer", "հիշում") - 0.1, FadeIn(VGroup(shore, split, dv2), shift=LEFT * px(200)), run_time=0.4)
        self.play_at(T.word("long_pointer", "ջրի", 1) - 0.05, FadeIn(qd, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        mini1 = VGroup(c1, water, seabed, weeds, dv, drops, shore, split, dv2, qd)
        # card 2: what sets the brains of London's taxi drivers apart
        Z2 = Z + 12
        c2 = card_bg(Z2)
        streets = setz(VGroup(*[curve(pts, FAINT, 18) for pts in (
            [(150, 520), (380, 470), (600, 560), (930, 500)], [(150, 700), (420, 640), (700, 720), (930, 660)],
            [(250, 430), (300, 620), (220, 860)], [(520, 430), (470, 640), (560, 870)], [(790, 430), (840, 640), (760, 870)],
            [(150, 600), (350, 560), (520, 610)], [(640, 470), (700, 600), (930, 580)])]), Z2 + 1)
        road = setz(curve([(132, 828), (948, 828)], mix(FAINT, DIM, 0.35), 46, smooth=False), Z2 + 1.5)
        cab = setz(cab_m(340), Z2 + 3).move_to(P(330, 778))
        bo = setz(brain_outline(250), Z2 + 4).move_to(P(330, 572))
        link = setz(VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(330 + dx, y))
                             for dx, y, r in ((-6, 690, 9), (4, 668, 6))]), Z2 + 3.5)
        ride = VGroup(cab, bo, link)
        ride.shift(LEFT * px(120))
        self.play_at(T.word("long_pointer", "ինչով") - 0.2, mini1.animate.scale(0.42).move_to(P(290, 290)),
                     FadeIn(VGroup(c2, streets, road, ride), shift=LEFT * px(160)), run_time=0.35)
        self.play_at(T.word("long_pointer", "Լոնդոնի") - 0.1, ride.animate(rate_func=rate_functions.ease_in_out_sine).shift(RIGHT * px(520)),
                     run_time=1.3)
        self.play_at(T.word("long_pointer", "ուղեղը") - 0.05, bo.animate(rate_func=there_and_back).scale(1.18), run_time=0.45)
        mini2 = VGroup(c2, streets, road, ride)
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 840))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, mini2.animate.scale(0.5).move_to(P(790, 500)),
                     mini1.animate.scale(0.5 / 0.42).move_to(P(290, 500)), run_time=0.35)
        self.play(FadeIn(pill[0], scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(pill[1], shift=UP * px(16)), run_time=0.3)
        hold = T.start("takeaway") - 0.05 - self.now
        if hold > 0.4:
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.045), run_time=hold)
        self.pointer_bits = [mini1, mini2, pill]

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        m1, m2, pill = self.pointer_bits
        h = self.hook_frame()
        f, man, bub, sn, q = h["flat"], h["man"], h["bub"], h["sn"], h["q"]
        halo = door_halo(f)
        man.alpha = 0.0
        man.refresh()
        sn.vis.set_value(0.0)
        sn.rebuild()
        self.add(man, sn)
        sn.live()
        self.play_at(T.start("takeaway") + 0.02, pill.animate.shift(RIGHT * px(700) + UP * px(420)).set_opacity(0),
                     FadeOut(m1, shift=UP * px(60)), FadeOut(m2, shift=UP * px(60)), FadeIn(VGroup(*flat_parts(f))),
                     FadeIn(VGroup(bub.tail, bub.card, q)), man.fade_to(1.0, run_time=0.45), sn.vis.animate.set_value(1.0), run_time=0.45)
        self.drop(pill)
        self.add(halo)
        man.idle(blink=True)
        bub.follow()
        # do not worry: the shoulders drop, the question mark goes
        self.play_at(T.word("takeaway", "մի") - 0.1, man.pose_to("stand", face="smile", look=(0, 0), run_time=0.5), FadeOut(q),
                     run_time=0.5)
        bub.drop_item(q)
        # forgetting like this now and then is ordinary: across the street three more bubbles with their own lost things
        rows = [lab(W_END[0], size=50, weight=900).move_to(P(540, 204)), lab(W_END[1], size=50, weight=900).move_to(P(540, 266)),
                lab(W_END[2], size=50, weight=900).move_to(P(540, 328))]
        for r in rows:
            if r.width > px(1010):
                r.scale(px(1010) / r.width)
        bars = VGroup(hilite(rows[1], pad=(18, 4)), hilite(rows[2], pad=(18, 4)))
        self.play_at(T.word("takeaway", "Մեկ-մեկ") - 0.1, FadeIn(rows[0], shift=DOWN * px(16)), run_time=0.35)
        nb = VGroup()
        for (x, y), thing in zip(((150, 548), (256, 524), (362, 548)), (key_m(64), cup_m(70), plug_m(70))):
            nb.add(VGroup(rrect(x - 52, y - 40, x + 52, y + 40, PANEL, INK, line_px=5, radius_px=26),
                          Circle(radius=px(7), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x + 6, y + 56)),
                          dashed_of(thing, dashes=11).move_to(P(x, y))))
        nb.set_z_index(-10.5)
        self.play_at(T.word("takeaway", "սովորական") - 0.1, LaggedStart(*[FadeIn(b, scale=0.3) for b in nb], lag_ratio=0.3), run_time=0.6,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("takeaway", "Կարճաժամկետ") - 0.1, FadeIn(bars, scale=0.7), FadeIn(VGroup(rows[1], rows[2]), scale=0.7),
                     FadeOut(nb), run_time=0.4)
        # little fits in short-term memory at once: the short open shelf inside the bubble
        self.play_at(T.word("takeaway", "միանգամից") - 0.1, bub.w.animate.set_value(470), sn.vis.animate.set_value(0.0), run_time=0.4)
        c = bub.c
        cx, cy = c[0] * PX + 540, 960 - c[1] * PX
        sh = shelf_m(cx + 180, cx - 180, cy - 78, cy + 30)
        things = VGroup(rest_on(chat_m(78), cx - 110, cy + 22), rest_on(note_m(84), cx, cy + 22), rest_on(loaf_m(84), cx + 110, cy + 22))
        mini = VGroup(sh, things).set_z_index(9)
        bub.add(mini, (0, 0))
        self.play_at(T.word("takeaway", "քիչ") - 0.15, FadeIn(mini, scale=0.6), man.face_to(look=(0.2, 0.9), run_time=0.4), run_time=0.4)
        self.play_at(T.word("takeaway", "տեղավորվում") - 0.05, LaggedStart(*[pop(m, 1.15) for m in things], lag_ratio=0.3), run_time=0.6)
        # back to the first frame for the loop, while Remotion plays the end card over it
        first_ttl = two_lines(*W_TITLE, size1=84, size2=84, y1=204, y2=288)
        first_src = src_line(SRC_HOOK, size=26)
        bub.drop_item(mini)
        bub.add(q, (112, 0))
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(*rows, bars, mini)), FadeIn(VGroup(first_ttl, first_src)), FadeIn(q),
                     bub.w.animate.set_value(BUB_W), sn.vis.animate.set_value(1.0),
                     man.pose_to("think", face="surprised", look=(0.2, 0.7), run_time=0.8), run_time=0.8)

    BEATS = ["hook", "walk", "shelf", "door", "episodes", "doubt", "advice", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
