"""Room for dessert Short (03_shorts/dessert_room): the picture, timed from dessert_room/build/timeline.json
(DECISIONS #42, #44). Second of the Shorts from chapter 1 of Dean Burnett's "The Idiot Brain".

Home base is a feast table with one guest who is full (a teal gauge) until the gata arrives. From there the picture
goes into the stomach (a character with a nerve line to the head), up a ladder of hunger signals to the brain (the
channel's mascot), onto a laboratory table with eight plates (Rolls et al., 1981: directions only, no invented
values), to two lunches of four courses (Rolls et al., 1984), into a schematic of a mouse experiment (Minère et al.,
2025) and back to the table. Facts and their checks: dessert_room/FACTS.md; what the fact-check changed: PLAN.md.

Colours: teal = every "full" signal (the gauge, the nerve line, «լիքն ենք», the neurons that curb eating), yellow =
the sweet, new taste (the gata, the door, the sugar pellets, the +60% column), pink = the brain's own verdict and
what a food is rated (the hearts, the arrows of the ratings, the stamp, «ուզում եմ»), mint = the tablecloth and
everything that is only a guess (chips «մասամբ», «ենթադրություն», «գուցե»), grey = neutral.

Shared pieces: brain_kit.py, characters.py (Person, Head, Brain).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py dessert_room-preview -- uv run manim --disable_caching -o dessert_room_preview scenes/dessert_room.py DessertRoom
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py dessert_room-final -- uv run manim --disable_caching -o dessert_room scenes/dessert_room.py DessertRoom
Runtime: see the log line "scene time"; the 30 fps preview took the time given in the round's report.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, POSES, SICK_SKIN, Brain, Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (all in PLAN.md, linted)
W_TITLE = ("Կուշտ ես", "բայց գաթայի տեղ կա")
W_FULL, W_FULL_WE = "լիքն է", "լիքն ենք"
W_RUNG1, W_RUNG2 = "ստամոքսի ձգում", "հորմոններ"
W_RUNGS = ("պարգև", "սովորություն", "տեսք")
W_GHRELIN, W_LEPTIN = "գրելին", "լեպտին"
W_EAT, W_STORE = "կեր", "պաշար կա"
W_SCHEMA = "սխեմա"
W_EATEN, W_OTHER7 = "կերածը", "մյուս 7-ը միասին"
W_MORE, W_LESS = "ավելի շատ", "ավելի քիչ"
W_NOTE = "ցույց է տրված ուղղությունը, ոչ թե չափը"
W_TERM = ("զգայական-սպեցիֆիկ", "հագեցում")
W_PARTLY = "մասամբ"
W_SALTY, W_SWEET = "աղի", "քաղցր"
W_UNEATEN_SALTY, W_SWEETS = "չկերած աղիները", "քաղցրերը"
W_SAME, W_DIFF = "նույն ուտեստը 4 անգամ", "4 տարբեր ուտեստ"
W_ONE_EXP = "մեկ փորձ · 48 մարդ"
W_KCAL, W_PLUS60 = "կալորիա", "+60% կալորիա"
W_GUESS, W_VARIED, W_MAYBE = "ենթադրություն", "բազմազան սնունդ", "գուցե"
W_MICE_TAG = "սխեմա · մկներ"
W_SUPPRESS = "զսպում են ուտելը"
W_SUGAR_FOOD, W_SUGAR_APP = "շատ շաքարով կեր", "շաքարի ախորժակ"
W_30, W_RESPONSE, W_UNTESTED = "30 մարդ", "արձագանք", "չի ստուգվել"
W_HUMANS = "մարդիկ · 1981"
W_EXAMPLE = "օրինակ"
W_WANT = "ուզում եմ"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "Վեբինար 1 · «Ապուշ ուղեղը»"
W_END = ("Աղանդերի տեղը ստամոքսումդ է։", "Իսկ ախորժակը՝ գլխումդ")
SRC_STOMACH = "Դին Բըրնեթ, «Ապուշ ուղեղը» · Cummings & Overduin, 2007"
SRC_HORMONES = "Cummings & Overduin, 2007"
SRC_EXPERIMENT = "Rolls et al., 1981 · 32 մարդ · սխեմա"
SRC_SPECIFIC = "Rolls et al., 1981, 1984 · սխեմա"
SRC_VARIETY = "Rolls et al., 1984 · մեկ փորձ, 48 մարդ · Դին Բըրնեթ, «Ապուշ ուղեղը»"
SRC_SUGAR = "Minère et al., Science, 2025 · մկներ · սխեմա"
SRC_DOUBT = "Minère et al., 2025՝ 30 մարդ · Rolls et al., 1981"

MEAT = mix(SKIN, DIM, 0.6)          # khorovats
CRUST = mix(YELLOW, SKIN, 0.45)     # the side of the gata
PLAIN = mix(FAINT, PANEL, 0.35)     # the lab's plain foods: no colour on purpose
WOOD = mix(SKIN, FAINT, 0.5)
MOUSE = mix(DIM, PANEL, 0.55)
SUGAR = mix(YELLOW, PANEL, 0.45)
STOMACH = mix(SKIN, PINK, 0.12)


# ---------------------------------------------------------------- food and tableware
def plate_m(w: float = 110) -> VGroup:
    """A plate seen from the front, a little from above."""
    s = px(w)
    rim = Ellipse(width=s, height=s * 0.3, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    well = Ellipse(width=s * 0.66, height=s * 0.16, stroke_color=FAINT, stroke_width=sw(3.5), fill_opacity=0)
    return VGroup(rim, well)


def skewer_m(l: float = 220, meat: int = 4) -> VGroup:
    """A skewer lying level: a metal rod with a ring handle and `meat` pieces of khorovats (0: bare)."""
    s = px(l)
    rod = Line(LEFT * s / 2, RIGHT * s / 2, stroke_color=INK, stroke_width=sw(4.5))
    rod.cap_style = CapStyleType.ROUND
    ring = Circle(radius=s * 0.045, stroke_color=INK, stroke_width=sw(4.5), fill_opacity=0).move_to(LEFT * s * 0.52)
    g = VGroup(rod, ring)
    for i in range(meat):
        x = -0.3 + 0.2 * i
        piece = RoundedRectangle(width=s * 0.16, height=s * (0.2 if i % 2 else 0.17), corner_radius=s * 0.04,
                                 fill_color=MEAT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        g.add(piece.move_to(RIGHT * s * x))
    return g


def meat_piece(w: float = 60, turn: float = 0.0) -> VGroup:
    s = px(w)
    body = RoundedRectangle(width=s, height=s * 0.8, corner_radius=s * 0.22, fill_color=MEAT, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    mark = Line(LEFT * s * 0.22, RIGHT * s * 0.1, stroke_color=INK, stroke_width=sw(3), stroke_opacity=0.45).shift(
        UP * s * 0.12)
    return VGroup(body, mark).rotate(turn)


def gata_m(w: float = 230, steam: bool = True) -> VGroup:
    """A whole round gata seen a little from above: VGroup(side, top, pattern, steam)."""
    s = px(w)
    side = VGroup(Ellipse(width=s, height=s * 0.34, fill_color=CRUST, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(5)).shift(DOWN * s * 0.1),
                  Rectangle(width=s, height=s * 0.1, fill_color=CRUST, fill_opacity=1, stroke_width=0).shift(DOWN * s * 0.05),
                  Line(LEFT * s / 2 + DOWN * s * 0.1, LEFT * s / 2, stroke_color=INK, stroke_width=sw(5)),
                  Line(RIGHT * s / 2 + DOWN * s * 0.1, RIGHT * s / 2, stroke_color=INK, stroke_width=sw(5)))
    top = Ellipse(width=s, height=s * 0.34, fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    inner = Ellipse(width=s * 0.62, height=s * 0.2, stroke_color=INK, stroke_width=sw(3.5), fill_opacity=0)
    ticks = VGroup()
    for a in np.linspace(0, TAU, 14, endpoint=False):
        p0 = np.array([np.cos(a) * s * 0.34, np.sin(a) * s * 0.115, 0.0])
        p1 = np.array([np.cos(a) * s * 0.45, np.sin(a) * s * 0.152, 0.0])
        ticks.add(Line(p0, p1, stroke_color=INK, stroke_width=sw(3)))
    st = VGroup()
    if steam:
        for i in range(3):
            ys = np.linspace(0, 1, 8)
            m = VMobject(stroke_color=DIM, stroke_width=sw(5), stroke_opacity=0.7)
            m.set_points_smoothly([np.array([s * (0.2 * (i - 1)) + s * 0.03 * np.sin(y * 8 + i), s * (0.26 + 0.3 * y), 0])
                                   for y in ys])
            m.cap_style = CapStyleType.ROUND
            st.add(m)
    return VGroup(side, top, VGroup(inner, ticks), st)


def gata_slice(w: float = 150) -> VGroup:
    """A wedge of gata: a yellow sector with the fork-drawn pattern, the point down."""
    s = px(w)
    wedge = AnnularSector(inner_radius=0, outer_radius=s, angle=0.9, start_angle=PI / 2 - 0.45, fill_color=YELLOW,
                          fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    arcs = VGroup(*[Arc(radius=s * r, start_angle=PI / 2 - 0.36, angle=0.72, stroke_color=INK, stroke_width=sw(3.5))
                    for r in (0.5, 0.74)])
    return VGroup(wedge, arcs).move_to(ORIGIN)


def glass_m(h: float = 90) -> VGroup:
    s = px(h)
    body = Polygon(np.array([-0.3 * s, 0.5 * s, 0]), np.array([0.3 * s, 0.5 * s, 0]), np.array([0.24 * s, -0.5 * s, 0]),
                   np.array([-0.24 * s, -0.5 * s, 0]), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4.5))
    drink = Polygon(np.array([-0.27 * s, 0.05 * s, 0]), np.array([0.27 * s, 0.05 * s, 0]), np.array([0.22 * s, -0.45 * s, 0]),
                    np.array([-0.22 * s, -0.45 * s, 0]), fill_color=mix(PINK, PANEL, 0.55), fill_opacity=1, stroke_width=0)
    return VGroup(body, drink)


def plain_food(kind: int, w: float = 64) -> VGroup:
    """One of eight plain food shapes for the lab table (shapes only: the study's own foods are not shown)."""
    s = px(w)
    st = dict(fill_color=PLAIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    if kind == 0:   # a wedge
        m = Polygon(np.array([-0.5 * s, -0.35 * s, 0]), np.array([0.5 * s, -0.35 * s, 0]), np.array([0.3 * s, 0.4 * s, 0]), **st)
        m.round_corners(radius=s * 0.06)
        return VGroup(m)
    if kind == 1:   # a round slice
        return VGroup(Circle(radius=s * 0.42, **st), Circle(radius=s * 0.2, stroke_color=INK, stroke_width=sw(3), fill_opacity=0))
    if kind == 2:   # a cube
        return VGroup(Square(side_length=s * 0.72, **st),
                      Line(np.array([-0.36 * s, 0.14 * s, 0]), np.array([0.36 * s, 0.14 * s, 0]), stroke_color=INK,
                           stroke_width=sw(3)))
    if kind == 3:   # a roll
        body = RoundedRectangle(width=s, height=s * 0.56, corner_radius=s * 0.26, **st)
        sw_ = VGroup(*[Line(np.array([x * s, -0.2 * s, 0]), np.array([(x + 0.12) * s, 0.2 * s, 0]), stroke_color=INK,
                            stroke_width=sw(3)) for x in (-0.3, -0.06, 0.18)])
        return VGroup(body, sw_)
    if kind == 4:   # a square cracker
        body = RoundedRectangle(width=s * 0.8, height=s * 0.8, corner_radius=s * 0.08, **st)
        dots_ = VGroup(*[Circle(radius=s * 0.04, fill_color=INK, fill_opacity=1, stroke_width=0).shift(
            np.array([x * s, y * s, 0])) for x in (-0.2, 0.2) for y in (-0.2, 0.2)])
        return VGroup(body, dots_)
    if kind == 5:   # a long piece
        return VGroup(RoundedRectangle(width=s * 1.1, height=s * 0.36, corner_radius=s * 0.16, **st))
    if kind == 6:   # a bowl
        bowl = AnnularSector(inner_radius=0, outer_radius=s * 0.5, angle=PI, start_angle=PI, **st)
        top = Ellipse(width=s, height=s * 0.22, **st)
        return VGroup(bowl, top).move_to(ORIGIN)
    dome = AnnularSector(inner_radius=0, outer_radius=s * 0.46, angle=PI, start_angle=0, **st)  # a small bun
    base = Line(LEFT * s * 0.46, RIGHT * s * 0.46, stroke_color=INK, stroke_width=sw(4.5))
    return VGroup(dome, base).move_to(ORIGIN)


def heart_m(size: float = 40, color: str = PINK) -> VMobject:
    """A heart: how pleasant a food was rated (a mark, not a value)."""
    s = px(size)
    ts = np.linspace(0, TAU, 40)
    pts = [np.array([16 * np.sin(t) ** 3, 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t), 0.0])
           for t in ts]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
    m.set_points_smoothly(pts)
    return m.scale_to_fit_height(s).move_to(ORIGIN)


def gauge_m(w: float = 60, h: float = 220, level: float = 1.0, color: str = TEAL) -> VGroup:
    """A fullness gauge: VGroup(frame, fill). level 0..1."""
    frame = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.36), fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(max(4, w / 12)))
    inner_h = (h - w * 0.36) * max(level, 0.02)
    fill = RoundedRectangle(width=px(w * 0.64), height=px(inner_h), corner_radius=px(min(w * 0.24, inner_h / 2)),
                            fill_color=color, fill_opacity=1, stroke_width=0)
    fill.move_to(frame.get_bottom() + UP * (px(w * 0.18) + fill.height / 2))
    return VGroup(frame, fill)


def door_m(w: float = 76, h: float = 122, openness: float = 0.0, mark: str = "?") -> VGroup:
    """A small yellow door, hinged at the left, that stands `openness` (0..1) ajar; on the leaf a question mark
    (or a check): VGroup(opening, leaf, mark, knob)."""
    W, H = px(w), px(h)
    opening = RoundedRectangle(width=W, height=H, corner_radius=px(8), fill_color=INK, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(5))
    th = openness * 1.15
    c, s_ = np.cos(th), np.sin(th)
    x0, y0 = -W / 2, -H / 2
    grow = 1 + 0.12 * s_
    leaf = Polygon(np.array([x0, y0, 0]), np.array([x0 + W * c, y0 - H * (grow - 1) / 2, 0]),
                   np.array([x0 + W * c, y0 + H * (grow + 1) / 2, 0]), np.array([x0, y0 + H, 0]), fill_color=YELLOW,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    leaf.joint_type = LineJointType.ROUND
    cx = x0 + W * c / 2
    if mark == "?":
        m = label("?", size=h * 0.5, weight=900)
    else:
        m = check_mark(h * 0.36, TEAL, max(6, h * 0.08))
    m.stretch(max(c, 0.2), 0).move_to(np.array([cx, 0.04 * H, 0]))
    knob = Circle(radius=px(5), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        np.array([x0 + W * c * 0.84, -0.04 * H, 0]))
    return VGroup(opening, leaf, m, knob)


def hand_m(side: int = 1, sleeve: str = MINT, l: float = 150) -> VGroup:
    """A hand reaching in from the edge of the frame (side 1: from the right): VGroup(sleeve, hand)."""
    s = px(l)
    arm = RoundedRectangle(width=s, height=px(44), corner_radius=px(18), fill_color=sleeve, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(5)).shift(RIGHT * side * s * 0.55)
    hand = Circle(radius=px(26), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    return VGroup(arm, hand)


# ---------------------------------------------------------------- the feast table (home base)
GUEST_AT = (380, 1160)       # the guest's anchor; the hips are 262 px higher, behind the table
GUEST_H = 700
TABLE_Y = 878                # the far edge of the table top
GAUGE_AT = (640, 742)
DOOR_AT = (746, 800)
GATA_AT = (880, 918)         # the gata on the table
GATA_AIR = (908, 792)        # ... and held out from the right edge
POSE_FULL = dict(POSES["belly"], tilt=0.07, lean=-0.03)
POSE_NO = dict(POSES["arms_crossed"], tilt=-0.05)
POSE_WOW = dict(POSES["stand"], la=0.5, le=-1.2, ra=0.5, re=-1.2, tilt=0.0)
POSE_PUSH = dict(POSES["stand"], la=0.5, le=-0.2, ra=0.5, re=-0.2, bob=0.0)   # both hands on the table


def feast_table() -> VGroup:
    """The table: a mint cloth top seen a little from above and the cloth's front, with a hem."""
    top = poly([(60, TABLE_Y), (1020, TABLE_Y), (1052, TABLE_Y + 98), (28, TABLE_Y + 98)], mix(MINT, PANEL, 0.4), INK,
               radius_px=10)
    front = rrect(34, TABLE_Y + 92, 1046, 1174, MINT, INK, radius_px=24)
    hem = curve([(52, 1140), (1028, 1140)], PANEL, 6, smooth=False)
    folds = VGroup(*[curve([(x, TABLE_Y + 114), (x + 6, 1126)], INK, 3, smooth=False).set_stroke(opacity=0.16)
                     for x in range(140, 1000, 150)])
    return VGroup(front, hem, folds, top)


def feast_set() -> dict:
    """The feast table with its guest: full (a teal gauge beside the belly), a plate of bare skewers, a glass."""
    chair = rrect(GUEST_AT[0] - 150, 628, GUEST_AT[0] + 150, 900, DIM, INK, line_px=5, radius_px=48).set_z_index(-8)
    guest = Person(height_px=GUEST_H, legs=False, pose=POSE_FULL, face="full", z=-6, line_px=3.3).place(P(*GUEST_AT))
    table = feast_table().set_z_index(-5)
    plate = plate_m(190).move_to(P(150, 930))
    bare = VGroup(skewer_m(170, 0).rotate(0.12).move_to(P(144, 918)), skewer_m(170, 0).rotate(-0.1).move_to(P(158, 928)))
    crumb = poly([(250, 946), (286, 934), (296, 950), (262, 958)], mix(SKIN, PANEL, 0.4), INK, line_px=3, radius_px=4)
    glass = glass_m(96).move_to(P(596, 902))
    things = VGroup(plate, bare, crumb, glass).set_z_index(-4)
    level = ValueTracker(0.93)
    gauge = gauge_m(70, 250, level.get_value()).move_to(P(*GAUGE_AT)).set_z_index(-3)
    gauge.add_updater(lambda m: m.become(gauge_m(70, 250, level.get_value()).move_to(P(*GAUGE_AT)).set_z_index(-3)))
    full = lab(W_FULL, size=40, color=TEAL, weight=900).move_to(P(GAUGE_AT[0] + 10, GAUGE_AT[1] - 162))
    return {"chair": chair, "guest": guest, "table": table, "things": things, "gauge": gauge, "level": level,
            "full": full}


def feast_add(scene: Scene, f: dict):
    scene.add(f["chair"], f["guest"], f["table"], f["things"], f["gauge"], f["full"])
    f["guest"].idle(blink=True)


def feast_drop(scene: KitScene, f: dict, *extra):
    scene.drop(f["chair"], f["guest"], f["table"], f["things"], f["gauge"], f["full"], *extra)


# ---------------------------------------------------------------- the stomach, the ladder of signals, the messengers
def stomach_big(w: float = 440, face: bool = True, pieces: int = 6, dashed: bool = False) -> VGroup:
    """The stomach as a character: a bag with an inlet at the top left and an outlet at the lower right, two eyes
    and a small proud mouth, packed with pieces of khorovats: VGroup(bag, pieces, face). dashed: an empty outline."""
    s = px(w)
    pts = [(-0.3, 0.52), (-0.18, 0.52), (-0.14, 0.3), (0.12, 0.34), (0.4, 0.2), (0.5, -0.06), (0.4, -0.34), (0.12, -0.44),
           (-0.2, -0.4), (-0.42, -0.24), (-0.56, -0.3), (-0.58, -0.18), (-0.44, -0.06), (-0.4, 0.14), (-0.3, 0.3)]
    bag = VMobject(fill_color=STOMACH, fill_opacity=0 if dashed else 1, stroke_color=INK, stroke_width=sw(max(4, w / 70)))
    P_ = [np.array([x * s, y * s, 0.0]) for x, y in pts]
    bag.set_points_smoothly(P_ + P_[:1])
    if dashed:
        return VGroup(DashedVMobject(bag, num_dashes=34, dashed_ratio=0.55), VGroup(), VGroup())
    spots = [(-0.2, -0.22, 0.3), (0.02, -0.28, -0.2), (0.24, -0.2, 0.5), (-0.14, -0.04, -0.4), (0.1, -0.06, 0.2), (0.32, -0.02, -0.3)]
    food = VGroup(*[meat_piece(w * 0.15, t).move_to(np.array([x * s, y * s, 0.0])) for x, y, t in spots[:pieces]])
    f = VGroup()
    if face:
        eyes = VGroup(*[Circle(radius=s * 0.026, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            np.array([dx * s, 0.23 * s, 0.0])) for dx in (-0.02, 0.2)])
        mouth = ArcBetweenPoints(np.array([0.03 * s, 0.15 * s, 0]), np.array([0.15 * s, 0.15 * s, 0]), angle=1.0,
                                 stroke_color=INK, stroke_width=sw(max(3.5, w / 90)))
        f.add(eyes, mouth)
    return VGroup(bag, food, f)


LADDER_X = (330, 750)
RUNG_Y = (1000, 912, 824, 736, 648, 560)   # from the lowest rung up; the brain sits behind the top one
RUNG_H = 58


def rung_m(i: int, text: str | None = None, fill: str = PANEL, ink: str = INK) -> VGroup:
    """One rung of the ladder as a plate that can carry a label: VGroup(plate, label)."""
    y = RUNG_Y[i]
    plate = rrect(LADDER_X[0] - 6, y - RUNG_H / 2, LADDER_X[1] + 6, y + RUNG_H / 2, fill, INK, line_px=5, radius_px=18)
    g = VGroup(plate)
    if text:
        g.add(label(text, size=36, color=ink, weight=850).move_to(plate))
    return g


def ladder_set() -> dict:
    """The ladder of hunger signals: two rails, six rungs (blank at first), the small stomach at its foot, the
    brain at the top behind the highest rung (its desk)."""
    rails = VGroup(*[rrect(x - 13, RUNG_Y[-1] - 44, x + 13, 1052, FAINT, INK, line_px=5, radius_px=13) for x in LADDER_X])
    rails.set_z_index(-6)
    rungs = [rung_m(i).set_z_index(-5) for i in range(6)]
    small = stomach_big(150).move_to(P(540, 1112)).set_z_index(-4)
    brain = Brain(width_px=204, legs=False, z=-5.5, line_px=4.6).place(P(540, RUNG_Y[-1] - 96 + 208 * 204 / 300))
    return {"rails": rails, "rungs": rungs, "small": small, "brain": brain}


def messenger(color, prop: str) -> VGroup:
    """A small round messenger: a body with a face, two legs, and what it carries (a megaphone or a sack):
    VGroup(legs, prop, body, face)."""
    r = px(45)
    body = Circle(radius=r, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    eyes = VGroup(*[Circle(radius=r * 0.1, fill_color=INK, fill_opacity=1, stroke_width=0).shift(
        RIGHT * dx * r + UP * r * 0.14) for dx in (-0.3, 0.3)])
    mouth = ArcBetweenPoints(LEFT * r * 0.26 + DOWN * r * 0.24, RIGHT * r * 0.26 + DOWN * r * 0.24, angle=1.1,
                             stroke_color=INK, stroke_width=sw(4))
    legs = VGroup(*[Line(DOWN * r * 0.9 + RIGHT * dx * r, DOWN * r * 1.42 + RIGHT * dx * r * 1.25, stroke_color=INK,
                         stroke_width=sw(5)) for dx in (-0.36, 0.36)])
    for ln in legs:
        ln.cap_style = CapStyleType.ROUND
    if prop == "megaphone":
        horn = Polygon(RIGHT * r * 0.86 + UP * r * 0.2, RIGHT * r * 1.7 + UP * r * 0.74, RIGHT * r * 1.7 + DOWN * r * 0.1,
                       RIGHT * r * 0.86 + UP * r * 0.44, fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(4.5))
        horn.joint_type = LineJointType.ROUND
        pr = VGroup(horn)
    else:
        sack = Circle(radius=r * 0.5, fill_color=WOOD, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5)).shift(
            LEFT * r * 1.16 + DOWN * r * 0.1)
        knot = Polygon(LEFT * r * 1.3 + UP * r * 0.34, LEFT * r * 1.02 + UP * r * 0.34, LEFT * r * 1.16 + UP * r * 0.62,
                       fill_color=WOOD, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        pr = VGroup(sack, knot)
    return VGroup(legs, pr, body, VGroup(eyes, mouth))


def fat_cells(center: tuple) -> VGroup:
    cx, cy = center
    g = VGroup()
    for dx, dy, r in ((-40, 14, 40), (34, 20, 36), (0, -34, 38)):
        cell = Circle(radius=px(r), fill_color=mix(YELLOW, PANEL, 0.82), fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4.5)).move_to(P(cx + dx, cy + dy))
        nucleus = Circle(radius=px(6), fill_color=DIM, fill_opacity=1, stroke_width=0).move_to(P(cx + dx + r * 0.4, cy + dy - r * 0.4))
        g.add(VGroup(cell, nucleus))
    return g


def stamp_fn(b: Brain) -> VGroup:
    """A pink stamp in the brain's viewer's-right hand (the verdict is the brain's)."""
    h = b.hand_point("r")
    k = b.k
    handle = RoundedRectangle(width=px(22 * k * 1.5), height=px(46 * k * 1.5), corner_radius=px(8 * k), fill_color=PINK,
                              fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(h + DOWN * px(8 * k))
    base = RoundedRectangle(width=px(60 * k * 1.5), height=px(18 * k * 1.5), corner_radius=px(5 * k), fill_color=PINK,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(h + DOWN * px(48 * k))
    return VGroup(handle, base)


# ---------------------------------------------------------------- the laboratory table: eight plates, two ratings
LAB = (70, 400, 1010, 930)
LEVEL_Y = 522                 # the dashed line of the first rating
PLATE_Y, FOOD_Y = 852, 816
ROW8 = [133 + 116 * i for i in range(8)]                       # eight plates in a row
ROW1_7 = [133] + [262 + 105 * i for i in range(7)]             # the eaten one apart, then the other seven
ROW4_4 = [136, 240, 344, 448, 612, 716, 820, 924]              # four savoury (the eaten one first), four sweet
EATEN = 2                     # the plate that is eaten at lunch (the third)


def lab_set() -> dict:
    """The lab table: a white card, a table edge, eight plates with eight plain foods, the participant under it
    with a small fullness gauge. plates[i] = VGroup(plate, food)."""
    x0, y0, x1, y1 = LAB
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=36).set_z_index(-10)
    edge = rrect(x0 + 22, 874, x1 - 22, 900, FAINT, INK, line_px=4, radius_px=10).set_z_index(-9)
    plates = []
    for i, x in enumerate(ROW8):
        pl = plate_m(106).move_to(P(x, PLATE_Y))
        food = plain_food(i, 76)
        food.shift(P(x, PLATE_Y - 8) - food.get_bottom())
        plates.append(VGroup(pl, food).set_z_index(-8))
    head = Head(150, hair=DIM, style="bob", face="flat", look=(-1, 0.8)).move_to(P(470, 1076)).set_z_index(-7)
    level = ValueTracker(0.35)
    at = P(626, 1076)
    gauge = gauge_m(46, 136, level.get_value()).move_to(at).set_z_index(-7)
    gauge.add_updater(lambda m: m.become(gauge_m(46, 136, level.get_value()).move_to(at).set_z_index(-7)))
    full = lab(W_FULL, size=38, color=TEAL, weight=900).move_to(P(740, 1076))
    return {"card": card_, "edge": edge, "plates": plates, "head": head, "gauge": gauge, "level": level, "full": full}


def lab_add(scene: Scene, lb: dict, gauge: bool = False):
    scene.add(lb["card"], lb["edge"], *lb["plates"], lb["head"], *([lb["gauge"], lb["full"]] if gauge else []))


def down_arrow(x: float, length: float, color: str = PINK, width_px: float = 13) -> Arrow:
    """An arrow that falls from the level of the first rating: its length is the direction's size class
    (long / medium / short), not a measured value."""
    a = Arrow(P(x, LEVEL_Y + 6), P(x, LEVEL_Y + 6 + length), buff=0, stroke_color=color, stroke_width=sw(width_px),
              max_tip_length_to_length_ratio=0.5, tip_length=px(34))
    a.set_z_index(-6)
    return a


def bracket(xa: float, xb: float, y: float, drop: float = 26, color: str = INK) -> VMobject:
    """A square bracket that gathers the plates from xa to xb under one arrow."""
    m = VMobject(stroke_color=color, stroke_width=sw(5))
    m.set_points_as_corners([P(xa, y + drop), P(xa, y), P(xb, y), P(xb, y + drop)])
    m.joint_type = LineJointType.ROUND
    m.cap_style = CapStyleType.ROUND
    return m.set_z_index(-6)


# ---------------------------------------------------------------- two lunches of four courses
def lunch_table(x0: float, x1: float, foods: list) -> dict:
    """A short table with four plates: VGroup table, list of VGroup(plate, food)."""
    top = rrect(x0, 676, x1, 706, WOOD, INK, line_px=5, radius_px=10)
    legs = VGroup(rrect(x0 + 26, 706, x0 + 46, 752, WOOD, INK, line_px=4, radius_px=5),
                  rrect(x1 - 46, 706, x1 - 26, 752, WOOD, INK, line_px=4, radius_px=5))
    plates = []
    for i, kind in enumerate(foods):
        x = x0 + (x1 - x0) * (0.14 + 0.24 * i)
        pl = plate_m(88).move_to(P(x, 664))
        food = plain_food(kind, 52)
        food.shift(P(x, 658) - food.get_bottom())
        plates.append(VGroup(pl, food))
    return {"table": VGroup(legs, top), "plates": plates}


def column(x: float, h: float, color, base: float = 1108, w: float = 150) -> Rectangle:
    return Rectangle(width=px(w), height=px(max(h, 2)), fill_color=color, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(5)).move_to(P(x, base - max(h, 2) / 2))


def small_book(w: float = 150) -> VGroup:
    """A small book with a pink brain on its cover (Burnett's book): VGroup(cover, spine, brain mark)."""
    s = px(w)
    cover = RoundedRectangle(width=s, height=s * 1.3, corner_radius=s * 0.07, fill_color=INK, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5))
    spine = Rectangle(width=s * 0.1, height=s * 1.24, fill_color=DIM, fill_opacity=1, stroke_width=0).move_to(
        cover.get_left() + RIGHT * s * 0.08)
    blob = Ellipse(width=s * 0.56, height=s * 0.42, fill_color=mix(PANEL, PINK, 0.5), fill_opacity=1, stroke_color=PANEL,
                   stroke_width=sw(3)).shift(UP * s * 0.12 + RIGHT * s * 0.04)
    fold = Line(UP * s * 0.3, DOWN * s * 0.02, stroke_color=PINK, stroke_width=sw(3)).shift(RIGHT * s * 0.04)
    lines = VGroup(*[Line(LEFT * s * 0.22, RIGHT * s * 0.26, stroke_color=PANEL, stroke_width=sw(4)).shift(
        DOWN * s * (0.3 + 0.14 * i) + RIGHT * s * 0.04) for i in range(2)])
    return VGroup(cover, spine, blob, fold, lines)


# ---------------------------------------------------------------- the mouse experiment (a schematic)
MOUSE_AT = (286, 900)
BOWL_AT = (486, 990)
NEURONS_AT = (668, 596)
GATE_AT = (880, 724)
STOP_AT = (424, 838)


def mouse_m(r: float = 100) -> VGroup:
    """A round mouse that has eaten its fill, facing right: VGroup(tail, ears, body, belly, face, paws)."""
    R = px(r)
    tail = VMobject(stroke_color=INK, stroke_width=sw(6))
    tail.set_points_smoothly([np.array([-0.9 * R, -0.5 * R, 0]), np.array([-1.5 * R, -0.8 * R, 0]),
                              np.array([-1.9 * R, -0.3 * R, 0]), np.array([-1.6 * R, 0.1 * R, 0])])
    tail.cap_style = CapStyleType.ROUND
    ears = VGroup(*[VGroup(Circle(radius=R * 0.34, fill_color=MOUSE, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                           Circle(radius=R * 0.18, fill_color=mix(PINK, PANEL, 0.55), fill_opacity=1, stroke_width=0))
                    .move_to(np.array([dx * R, 0.92 * R, 0])) for dx in (0.1, 0.72)])
    body = Circle(radius=R, fill_color=MOUSE, fill_opacity=1, stroke_color=INK, stroke_width=sw(5.5))
    belly = Circle(radius=R * 0.62, fill_color=mix(MOUSE, PANEL, 0.6), fill_opacity=1, stroke_width=0).shift(
        DOWN * R * 0.3 + LEFT * R * 0.1)
    eye = Circle(radius=R * 0.075, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(np.array([0.52 * R, 0.36 * R, 0]))
    nose = Circle(radius=R * 0.09, fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(
        np.array([0.98 * R, 0.12 * R, 0]))
    whisk = VGroup(*[Line(np.array([0.86 * R, 0.08 * R, 0]), np.array([1.34 * R, (0.26 - 0.2 * i) * R, 0]),
                          stroke_color=INK, stroke_width=sw(2.5)) for i in range(3)])
    paws = VGroup(*[Ellipse(width=R * 0.34, height=R * 0.2, fill_color=mix(PINK, PANEL, 0.55), fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)).move_to(np.array([dx * R, -0.98 * R, 0]))
                    for dx in (-0.3, 0.42)])
    return VGroup(tail, ears, body, belly, VGroup(whisk, eye, nose), paws)


def bowl_m(pellets: int, color, w: float = 190) -> VGroup:
    """A bowl with pellets heaped in it: VGroup(pellets, bowl)."""
    s = px(w)
    bowl = AnnularSector(inner_radius=0, outer_radius=s / 2, angle=PI, start_angle=PI, fill_color=PANEL, fill_opacity=1,
                         stroke_color=INK, stroke_width=sw(5)).stretch(0.6, 1)
    bowl.move_to(ORIGIN)
    rim = Line(LEFT * s / 2, RIGHT * s / 2, stroke_color=INK, stroke_width=sw(5)).move_to(bowl.get_top())
    spots = [(-0.3, 0.0), (-0.12, 0.0), (0.06, 0.0), (0.24, 0.0), (-0.21, 0.13), (-0.03, 0.13), (0.15, 0.13), (-0.12, 0.26),
             (0.06, 0.26), (-0.03, 0.39)]
    ps = VGroup(*[Circle(radius=s * 0.085, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(
        bowl.get_top() + np.array([x * s, (y + 0.06) * s, 0])) for x, y in spots[:pellets]])
    return VGroup(ps, VGroup(bowl, rim))


def neuron_m(r: float = 15, color: str = TEAL) -> VGroup:
    R = px(r)
    arms = VGroup(*[Line(ORIGIN, R * 2.1 * np.array([np.cos(a), np.sin(a), 0]), stroke_color=INK, stroke_width=sw(3.5))
                    for a in (0.5, 2.2, 3.9, 5.4)])
    soma = Circle(radius=R, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    return VGroup(arms, soma)


def mouse_head_outline() -> VGroup:
    """A large side outline of a mouse head (the nose to the lower left), where the neurons are drawn."""
    pts = [(470, 836), (520, 700), (600, 560), (700, 470), (840, 440), (960, 500), (1004, 640), (980, 770), (880, 840),
           (700, 852), (560, 852)]
    m = VMobject(fill_color=mix(MOUSE, PANEL, 0.72), fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
    P_ = [P(x, y) for x, y in pts]
    m.set_points_smoothly(P_ + P_[:1])
    ear = Circle(radius=px(74), fill_color=mix(MOUSE, PANEL, 0.72), fill_opacity=1, stroke_color=INK,
                 stroke_width=sw(6)).move_to(P(900, 446))
    inner = Circle(radius=px(40), fill_color=mix(PINK, PANEL, 0.7), fill_opacity=1, stroke_width=0).move_to(P(900, 446))
    patch = Circle(radius=px(60), fill_color=mix(MOUSE, PANEL, 0.72), fill_opacity=1, stroke_width=0).move_to(P(860, 520))
    nose = Circle(radius=px(15), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(476, 838))
    eye = Circle(radius=px(13), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(574, 740))
    return VGroup(ear, inner, m, patch, nose, eye)


def stop_sign(r: float = 30) -> VGroup:
    oct_ = RegularPolygon(8, radius=px(r), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    oct_.rotate(PI / 8)
    bar = RoundedRectangle(width=px(r * 1.1), height=px(r * 0.32), corner_radius=px(3), fill_color=PANEL, fill_opacity=1,
                           stroke_width=0)
    return VGroup(oct_, bar)


def gate_m(openness: float = 0.0, color: str = PINK) -> VGroup:
    """A small barrier gate: a post and a bar that lifts (openness 0..1): VGroup(post, bar)."""
    c = np.array(P(*GATE_AT))
    post = RoundedRectangle(width=px(26), height=px(96), corner_radius=px(8), fill_color=INK, fill_opacity=1,
                            stroke_width=0).move_to(c + LEFT * px(70) + DOWN * px(6))
    pivot = c + LEFT * px(70) + UP * px(26)
    ang = openness * 1.25
    end = pivot + px(150) * np.array([np.cos(ang), np.sin(ang), 0.0])
    bar = Line(pivot, end, stroke_color=INK, stroke_width=sw(20))
    stripe = Line(pivot + (end - pivot) * 0.12, end - (end - pivot) * 0.06, stroke_color=color, stroke_width=sw(11))
    for ln in (bar, stripe):
        ln.cap_style = CapStyleType.ROUND
    return VGroup(post, bar, stripe)


def clamp_m(at: np.ndarray, dashed: bool = False) -> VGroup:
    """A clamp closed on a branch."""
    jaw = VMobject(stroke_color=INK, stroke_width=sw(9))
    jaw.set_points_as_corners([at + px(30) * (UP + LEFT), at + px(30) * (UP + RIGHT), at + px(30) * (DOWN + RIGHT),
                               at + px(30) * (DOWN + LEFT)])
    jaw.joint_type = LineJointType.ROUND
    jaw.cap_style = CapStyleType.ROUND
    screw = Line(at + px(30) * LEFT + px(58) * DOWN, at + px(30) * LEFT + px(8) * DOWN, stroke_color=INK, stroke_width=sw(7))
    knob = Line(at + px(48) * LEFT + px(58) * DOWN, at + px(12) * LEFT + px(58) * DOWN, stroke_color=INK, stroke_width=sw(7))
    g = VGroup(jaw, screw, knob)
    if dashed:
        g = VGroup(*[DashedVMobject(m.set_stroke(DIM), num_dashes=10, dashed_ratio=0.55) for m in g])
    return g


def scanner_m(center: tuple = (800, 650), r: float = 196) -> dict:
    """A head in the ring of a scanner, a thin drinking tube at the lips."""
    c = np.array(P(*center))
    ring = Annulus(inner_radius=px(r * 0.68), outer_radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(6)).move_to(c)
    head = Head(r * 1.02, hair=INK, style="short", face="flat").move_to(c + DOWN * px(6))
    tube = curve([(center[0] + 150, center[1] - 240), (center[0] + 96, center[1] - 60), (center[0] + 16, center[1] + 34)],
                 DIM, 7)
    return {"ring": ring, "head": head, "tube": tube, "c": c}


def fill_to(m: Mobject, a0: float, a1: float, **kw) -> UpdateFromAlphaFunc:
    """Change only a fill's opacity (no points are touched)."""
    return UpdateFromAlphaFunc(m, lambda mob, al: mob.set_fill(opacity=a0 + (a1 - a0) * al), **kw)


# ================================================================ the scene
class DessertRoom(KitScene):
    SHORT = "dessert_room"

    # ---------------------------------------------------------------- hook: full, until the gata comes
    def hook_frame(self) -> dict:
        ttl = two_lines(*W_TITLE, y1=206, y2=286)
        f = feast_set()
        gata = VGroup(plate_m(270).move_to(P(*GATA_AIR)), gata_m(230).move_to(P(GATA_AIR[0], GATA_AIR[1] - 26))).set_z_index(-2)
        hand = hand_m(1, MINT, 170).move_to(P(GATA_AIR[0] + 178, GATA_AIR[1] + 18)).set_z_index(-2.2)
        return {"ttl": ttl, "feast": f, "gata": gata, "hand": hand}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        f = h["feast"]
        self.h0, self.feast = h, f
        g = f["guest"]
        g.face = dict(FACES["flat"])
        g.refresh()
        self.add(h["ttl"])
        feast_add(self, f)
        self.add(h["hand"], h["gata"])
        self.wait(1 / config.frame_rate)
        # full: the gauge's last gap fills and the bar bounces; the cheeks puff
        self.play_at(T.word("hook", "Կուշտ") + 0.05, f["level"].animate.set_value(1.0), g.face_to("full", run_time=0.4),
                     pop(f["full"], 1.2), run_time=0.4)
        # not one more bite: a skewer is offered from the left; the arms cross, the head shakes
        offer = VGroup(hand_m(-1, PANEL, 170), skewer_m(210, 4).rotate(0.25).shift(RIGHT * px(96) + UP * px(22)))
        offer.move_to(P(-150, 770)).set_z_index(-2)
        self.play_at(T.word("hook", "ոչ") - 0.1, offer.animate(rate_func=rate_functions.ease_out_cubic).shift(RIGHT * px(290)),
                     g.pose_to(POSE_NO, face="worried", look=(-1, 0), run_time=0.45), run_time=0.45)
        self.play_at(T.word("hook", "պատառ") + 0.1, g.pose_to(dict(POSE_NO, tilt=0.09), run_time=0.22),
                     run_time=0.22)
        self.play(g.pose_to(dict(POSE_NO, tilt=-0.09), run_time=0.22), run_time=0.22)
        self.play(g.pose_to(POSE_NO, face="full", look=(0, 0), run_time=0.22), run_time=0.22)
        # but they bring the gata: it lands on the table, the eyes jump to it
        self.play_at(T.word("hook", "Բայց") - 0.05, offer.animate.shift(LEFT * px(320)), run_time=0.4)
        self.remove(offer)
        self.play_at(T.word("hook", "գաթան") - 0.15,
                     h["gata"].animate(rate_func=rate_functions.ease_out_back).shift(P(*GATA_AT) - P(*GATA_AIR)),
                     h["hand"].animate.shift(P(*GATA_AT) - P(*GATA_AIR) + RIGHT * px(60)),
                     g.pose_to(POSE_FULL, face="surprised", look=(1, -0.5), run_time=0.5), run_time=0.5)
        self.play(h["hand"].animate.shift(RIGHT * px(260)), g.pose_to(POSE_WOW, face="grin", look=(1, -0.5), run_time=0.4),
                  Wiggle(h["gata"][1][3], scale_value=1.2, rotation_angle=0.02 * TAU, n_wiggles=3), run_time=0.4)
        # and room opens: a small yellow door with a question mark, next to the gauge that is still full
        op = ValueTracker(0.0)
        door = door_m(84, 134).move_to(P(*DOOR_AT)).set_z_index(-3)
        self.play_at(T.word("hook", "տեղ") - 0.1, FadeIn(door, scale=0.3), run_time=0.3, rate_func=rate_functions.ease_out_back)
        door.add_updater(lambda m: m.become(door_m(84, 134, openness=op.get_value()).move_to(P(*DOOR_AT)).set_z_index(-3)))
        self.play_at(T.word("hook", "բացվում") - 0.05, op.animate.set_value(0.55), pop(f["gauge"], 1.04), run_time=0.45)
        door.clear_updaters()
        self.door = door

    # ---------------------------------------------------------------- stomach: it has done its job; the ladder
    def stomach(self):
        T, h, f = self.T, self.h0, self.feast
        big = stomach_big(500).move_to(P(540, 826)).set_z_index(-4)

        def swap():
            feast_drop(self, f, h["ttl"], h["gata"], h["hand"], self.door)
            self.add(big)

        self.cut(T.word("stomach", "Ստամոքսդ") - 0.12, swap, focus=P(GUEST_AT[0], 850), zoom=2.4, what="into the belly")
        self.play_at(T.word("stomach", "գործն"), big.animate(rate_func=there_and_back).shift(UP * px(22)), run_time=0.5)
        # stretched by the khorovats: it swells, small double arrows along the wall
        arrows = VGroup()
        for (x, y), ang in (((296, 884), 0.5), ((500, 1072), 0.0), ((794, 884), -0.6), ((640, 622), 0.15)):
            a = DoubleArrow(LEFT * px(46), RIGHT * px(46), buff=0, stroke_color=TEAL, stroke_width=sw(6),
                            max_tip_length_to_length_ratio=0.3, tip_length=px(18)).rotate(ang).move_to(P(x, y))
            arrows.add(a)
        arrows.set_z_index(-3)
        self.play_at(T.word("stomach", "ձգվել") - 0.25, big.animate.scale(1.1), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        self.play(LaggedStart(*[GrowFromCenter(a) for a in arrows], lag_ratio=0.2), run_time=0.5)
        # the nerves report to the brain: a teal line straight up, three pulses climb it
        top = big.get_top() + LEFT * px(116) + DOWN * px(12)
        nerve = Line(top, np.array([top[0], P(0, 404)[1], 0.0]), stroke_color=TEAL, stroke_width=sw(9)).set_z_index(-3.5)
        self.play_at(T.word("stomach", "նյարդերն"), Create(nerve), run_time=0.5)
        pulses = [Circle(radius=px(15), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(top)
                  .set_z_index(-3) for _ in range(3)]
        t_full = T.word("stomach", "լիքն")
        chip_ = chip(W_FULL_WE, TEAL, PANEL, size=44, line=INK)
        ride = max(0.6, t_full + 0.25 - self.now)
        self.play(LaggedStart(*[p.animate(rate_func=linear).move_to(nerve.get_end()) for p in pulses[:2]], lag_ratio=0.5),
                  run_time=ride * 0.8)
        self.remove(*pulses[:2])
        chip_.move_to(top + UP * px(40))
        self.play_at(t_full - 0.1, FadeIn(chip_, scale=0.4), run_time=0.2)
        self.play(chip_.animate.move_to(nerve.get_end() + DOWN * px(30)), run_time=0.5)
        # but that is only the lowest rung of a long ladder: the stomach is small at its foot, the brain at the top
        ld = ladder_set()
        self.ladder = ld
        br = ld["brain"]
        br.alpha = 0.0
        br.refresh()
        src = src_line(SRC_STOMACH)
        self.add(br)
        self.play_at(T.word("stomach", "Բայց") - 0.05, ReplacementTransform(big, ld["small"]), FadeOut(arrows),
                     FadeOut(nerve), chip_.animate.scale(0.6).move_to(P(540, 1052)).set_opacity(0), FadeIn(src),
                     *[GrowFromEdge(r, DOWN) for r in ld["rails"]], run_time=0.7)
        self.drop(chip_)
        self.play_at(T.word("stomach", "սանդուղքի") - 0.1,
                     LaggedStart(*[FadeIn(r, shift=UP * px(20)) for r in ld["rungs"]], lag_ratio=0.18),
                     br.fade_to(1.0, run_time=0.7, rate_func=lambda t: max(0.0, (t - 0.6) / 0.4)), run_time=0.7)
        br.idle()
        # the stretch of the stomach is the lowest rung
        lit = rung_m(0, W_RUNG1, TEAL, PANEL).set_z_index(-5)
        self.play_at(T.word("stomach", "ամենացածր"), Transform(ld["rungs"][0], lit), run_time=0.45)
        self.play_at(T.word("stomach", "աստիճանն"), pop(ld["rungs"][0], 1.06), pop(ld["small"], 1.12), run_time=0.5)
        self.src = src

    # ---------------------------------------------------------------- hormones: two messengers; the last word
    def hormones(self):
        T, ld = self.T, self.ladder
        br = ld["brain"]
        src = src_line(SRC_HORMONES)
        lit = rung_m(1, W_RUNG2, mix(TEAL, PANEL, 0.55), INK).set_z_index(-5)
        self.play_at(T.word("hormones", "Մի") + 0.05, Transform(ld["rungs"][1], lit), Transform(self.src, src), run_time=0.45)
        self.play_at(T.word("hormones", "հորմոններն"), pop(ld["rungs"][1], 1.06), run_time=0.45)
        # ghrelin comes from an empty stomach and says: eat
        empty = stomach_big(140, dashed=True).move_to(P(176, 1080)).set_z_index(-4)
        gh = messenger(mix(DIM, PANEL, 0.25), "megaphone").move_to(P(176, 1070)).set_z_index(-3)
        gh_tag = lab(W_GHRELIN, size=32, weight=850, z=-2).move_to(P(250, 972))
        self.play_at(T.word("hormones", "Գրելինը") - 0.1, FadeIn(empty), FadeIn(gh, scale=0.3), run_time=0.35)
        self.play(gh.animate(path_arc=-0.9).move_to(P(250, 968)), run_time=0.35)
        self.play_at(T.word("hormones", "դատարկ") - 0.05, gh.animate(path_arc=0.5).move_to(P(250, 880)), pop(empty, 1.12),
                     run_time=0.5)
        self.play(FadeIn(gh_tag), run_time=0.25)
        eat = chip(W_EAT, PANEL, INK, size=44, weight=900, line=INK).set_z_index(-2)
        for sub in eat.family_members_with_points():
            sub.set_z_index(-2)
        eat.move_to(gh.get_center() + RIGHT * px(96) + UP * px(40))
        self.play_at(T.word("hormones", "կեր") - 0.1, FadeIn(eat, scale=0.3), gh.animate(rate_func=there_and_back).scale(1.12),
                     run_time=0.3)
        self.play(eat.animate(path_arc=0.4).move_to(P(250, 742)), run_time=0.4)
        # leptin comes from the fat cells and reports: there are stores
        fat = fat_cells((904, 1084)).set_z_index(-4)
        lp = messenger(TEAL, "sack").move_to(P(904, 1060)).set_z_index(-3)
        lp_tag = lab(W_LEPTIN, size=32, weight=850, z=-2).move_to(P(830, 972))
        self.play_at(T.word("hormones", "Լեպտինը") - 0.1, FadeIn(fat), FadeIn(lp, scale=0.3), run_time=0.35)
        self.play(lp.animate(path_arc=0.9).move_to(P(830, 968)), run_time=0.35)
        self.play_at(T.word("hormones", "ճարպային") - 0.05, lp.animate(path_arc=-0.5).move_to(P(830, 880)),
                     LaggedStart(*[pop(c, 1.15) for c in fat], lag_ratio=0.2), run_time=0.5)
        self.play(FadeIn(lp_tag), run_time=0.25)
        store = chip(W_STORE, TEAL, PANEL, size=40, weight=900, line=INK)
        for sub in store.family_members_with_points():
            sub.set_z_index(-2)
        store.move_to(lp.get_center() + UP * px(60))
        self.play_at(T.word("hormones", "պաշար") - 0.1, FadeIn(store, scale=0.3), lp.animate(rate_func=there_and_back).scale(1.12),
                     run_time=0.3)
        self.play(store.animate.move_to(P(838, 742)), run_time=0.4)
        # the last word is the brain's: up the ladder; the other rungs show their names on the way
        cam = self.camera.frame
        self.guard(True)
        names = [rung_m(2 + i, t, mix(PINK, PANEL, 0.78 - 0.1 * i), INK).set_z_index(-5) for i, t in enumerate(W_RUNGS)]
        br.over.append(stamp_fn)
        self.play_at(T.word("hormones", "վերջին") - 0.25,
                     cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(0.62).move_to(P(540, 720)),
                     LaggedStart(*[Transform(ld["rungs"][2 + i], names[i]) for i in range(3)], lag_ratio=0.3),
                     gh.animate.shift(UP * px(196) + RIGHT * px(52)), lp.animate.shift(UP * px(196) + LEFT * px(52)),
                     FadeOut(VGroup(gh_tag, lp_tag)), eat.animate.move_to(P(338, 520)), store.animate.move_to(P(712, 520)),
                     FadeOut(self.src),
                     br.pose_to("hold_r", face="think", look=(-1, 0.1), run_time=0.95), run_time=0.95)
        # it reads the two reports, one after the other, the stamp in its hand
        self.play_at(T.word("hormones", "ուղեղինն") - 0.1, br.face_to("think", look=(1, 0.1), run_time=0.35), pop(store, 1.1),
                     run_time=0.35)
        self.play(br.face_to("flat", look=(-1, 0.1), run_time=0.3), pop(eat, 1.1), run_time=0.3)
        self.ladder_bits = [empty, gh, gh_tag, eat, fat, lp, lp_tag, store]

    # ---------------------------------------------------------------- experiment: eight foods, rated twice
    def experiment(self):
        T, ld = self.T, self.ladder
        lb = lab_set()
        self.lab = lb
        plates, head = lb["plates"], lb["head"]
        tag_ = tag(W_SCHEMA, size=28).move_to(P(146, 964))
        src = src_line(SRC_EXPERIMENT)

        def swap():
            self.drop(ld["rails"], *ld["rungs"], ld["small"], ld["brain"], *self.ladder_bits)
            lab_add(self, lb)
            self.add(src)

        self.cut(T.word("experiment", "Օքսֆորդի"), swap, focus=P(540, 560), zoom=1.8, reset=True, what="to the lab table")
        # people rated the taste of eight foods: a mark over every plate, all the same (a rating was given)
        hearts = [heart_m(50).move_to(P(x, LEVEL_Y)).set_z_index(-6) for x in ROW8]
        self.play_at(T.word("experiment", "մարդկանց"), head.face_to("think", look=(1, 0.8), run_time=0.8), FadeIn(tag_),
                     run_time=0.8)
        self.play_at(T.word("experiment", "գնահատել") - 0.05,
                     LaggedStart(*[FadeIn(h_, scale=0.3) for h_ in hearts], lag_ratio=0.18),
                     LaggedStart(*[pl[1].animate(rate_func=there_and_back).shift(UP * px(14)) for pl in plates], lag_ratio=0.18),
                     head.face_to("smile", look=(0, 0.8), run_time=1.3), run_time=1.3)
        # then they ate one of them for lunch: the third plate comes down and empties; they are full now
        eaten = plates[EATEN]
        ghost = eaten[1].copy()
        soften(ghost, 0.3)
        home = eaten.get_center().copy()
        self.play_at(T.word("experiment", "ճաշին") - 0.2, eaten.animate.move_to(P(296, 1090)),
                     head.face_to("grin", look=(-1, -0.2), run_time=0.45), FadeIn(VGroup(lb["gauge"], lb["full"])),
                     run_time=0.45)
        food = eaten[1]
        eaten.remove(food)
        for k in range(3):
            bite = food.animate.scale(0.62) if k < 2 else FadeOut(food, scale=0.2)
            self.play(bite, head.face_to("talk" if k % 2 == 0 else "smile", look=(-1, -0.2), run_time=0.22),
                      lb["level"].animate.set_value(0.35 + 0.22 * (k + 1)), run_time=0.22)
        self.remove(food)
        # and rated all of them again: the eaten one stands apart now, the other seven close up
        order = [EATEN] + [i for i in range(8) if i != EATEN]
        moves = []
        for slot, i in enumerate(order):
            dx = P(ROW1_7[slot], 0)[0] - (home[0] if i == EATEN else plates[i].get_center()[0])
            if i == EATEN:
                moves.append(eaten.animate.move_to(home + RIGHT * dx))
            else:
                moves.append(plates[i].animate.shift(RIGHT * dx))
            moves.append(hearts[i].animate.move_to(P(ROW1_7[slot], LEVEL_Y)))
        self.play_at(T.word("experiment", "նորից") - 0.2, *moves, head.face_to("full", look=(0, 0.8), run_time=0.55),
                     run_time=0.55)
        ghost.shift(P(ROW1_7[0], PLATE_Y - 8) - ghost.get_bottom())
        self.play_at(T.word("experiment", "գնահատեցին"), LaggedStart(*[pop(hearts[i], 1.35) for i in order], lag_ratio=0.1),
                     FadeIn(ghost), run_time=0.8)
        eaten.add(ghost)
        # the eaten food's pleasantness had fallen more than that of the other seven: two arrows, no numbers
        level = DashedLine(P(96, LEVEL_Y), P(984, LEVEL_Y), dash_length=px(14), stroke_color=DIM, stroke_width=sw(4))
        level.set_z_index(-6.5)
        l_eaten = lab(W_EATEN, size=32, weight=900, z=-5).move_to(P(ROW1_7[0] + 14, LEVEL_Y - 44))
        self.play_at(T.word("experiment", "Կերած") - 0.05, Create(level), FadeIn(l_eaten, shift=DOWN * px(14)), run_time=0.5)
        long_a = down_arrow(ROW1_7[0], 214)
        more = lab(W_MORE, size=30, color=PINK, weight=850, z=-5)
        more.shift(P(ROW1_7[0] + 34, LEVEL_Y + 150) - more.get_left())
        self.play_at(T.word("experiment", "ընկել") - 0.05, GrowArrow(long_a),
                     hearts[EATEN].animate.move_to(P(ROW1_7[0], LEVEL_Y + 238)).scale(0.7), run_time=0.75,
                     rate_func=rate_functions.ease_in_quad, sfx="ding", sfx_when="end")
        self.play(FadeIn(more, shift=RIGHT * px(14)), head.face_to("worried", look=(-1, 0.8), run_time=0.3), run_time=0.3)
        xa, xb = ROW1_7[1] - 46, ROW1_7[7] + 46
        br7 = bracket(xa, xb, LEVEL_Y + 96)
        short_a = down_arrow((xa + xb) / 2, 74)
        l_seven = lab(W_OTHER7, size=32, weight=900, z=-5).move_to(P((xa + xb) / 2, LEVEL_Y - 44))
        less = lab(W_LESS, size=30, color=PINK, weight=850, z=-5)
        less.shift(P((xa + xb) / 2 + 34, LEVEL_Y + 46) - less.get_left())
        seven = VGroup(*[hearts[i] for i in order[1:]])
        self.play_at(T.word("experiment", "քան") - 0.05, Create(br7), FadeIn(l_seven, shift=DOWN * px(14)),
                     seven.animate.set_opacity(0.3), run_time=0.4)
        note = lab(W_NOTE, size=26, color=DIM, weight=650, z=-5).move_to(P(600, 964))
        self.play_at(T.word("experiment", "յոթինը") - 0.1, GrowArrow(short_a), FadeIn(less, shift=RIGHT * px(14)),
                     FadeIn(note), run_time=0.45)
        self.src = src
        self.order = order
        self.res = {"level": level, "l_eaten": l_eaten, "long": long_a, "more": more, "br7": br7, "short": short_a,
                    "l_seven": l_seven, "less": less, "hearts": hearts, "tag": tag_, "note": note}

    # ---------------------------------------------------------------- specific: partly tied to the food you ate
    def specific(self):
        T, lb, res = self.T, self.lab, self.res
        plates, order = lb["plates"], self.order
        term = two_lines(*W_TERM, size1=60, size2=60, y1=212, y2=288, bar=None)
        src = src_line(SRC_SPECIFIC)
        self.play_at(T.word("specific", "հագեցումը") - 0.1, Write(term[0]), Write(term[2]),
                     FadeOut(VGroup(*res["hearts"])), Transform(self.src, src), run_time=0.65)
        partly = chip(W_PARTLY, MINT, INK, size=38, weight=900, line=INK).rotate(-5 * DEGREES).move_to(P(884, 300))
        self.play_at(T.word("specific", "մասամբ") - 0.05, FadeIn(partly, shift=DOWN * px(36), scale=1.5), run_time=0.35)
        # the stomach is full (the gauge stays in view), the khorovats attracts less
        self.play_at(T.word("specific", "Ստամոքսդ"), pop(lb["full"], 1.25), pop(lb["gauge"], 1.12), run_time=0.5)
        eaten = plates[EATEN]
        sk = skewer_m(118, 3).rotate(0.2)
        sk.shift(P(ROW1_7[0], PLATE_Y - 30) - sk.get_center())
        sk.set_z_index(-8)
        self.play_at(T.word("specific", "խորովածն") - 0.1, Transform(eaten[1], sk), run_time=0.45)
        self.play_at(T.word("specific", "պակաս"), pop(res["long"], 1.1), pop(res["l_eaten"], 1.12), run_time=0.5)
        # the gata, not eaten yet, has kept its appeal better: its own short arrow (it does not rise)
        last = plates[order[7]]
        gs = gata_slice(88)
        gs.shift(P(ROW1_7[7], PLATE_Y - 8) - gs.get_bottom())
        gs.set_z_index(-8)
        xa, xb = ROW1_7[1] - 46, ROW1_7[6] + 46
        br6 = bracket(xa, xb, LEVEL_Y + 96)
        short6 = down_arrow((xa + xb) / 2, 74)
        own = down_arrow(ROW1_7[7], 74)
        ring_ = Circle(radius=px(62), stroke_color=YELLOW, stroke_width=sw(9), fill_opacity=0).move_to(P(ROW1_7[7], PLATE_Y - 34))
        ring_.set_z_index(-8.5)
        self.play_at(T.word("specific", "գաթան") - 0.1, Transform(last[1], gs), Create(ring_),
                     FadeOut(VGroup(res["l_seven"], res["less"], res["more"])), Transform(res["br7"], br6),
                     Transform(res["short"], short6), run_time=0.5)
        self.play_at(T.word("specific", "հրապույրն") - 0.1, GrowArrow(own), run_time=0.45)
        self.play_at(T.word("specific", "պահել") - 0.1, pop(own, 1.15), pop(last, 1.1), run_time=0.5)
        # more: after a savoury food the other savoury ones lose too, the sweet ones lose less
        moves = []
        for slot, i in enumerate(order):
            moves.append(plates[i].animate.shift(RIGHT * (P(ROW4_4[slot], 0)[0] - P(ROW1_7[slot], 0)[0])))
        l_salty = lab(W_SALTY, size=38, weight=900, z=-5).move_to(P(292, 742))
        l_sweet = chip(W_SWEET, YELLOW, INK, size=36, weight=900, line=INK, pad=(18, 10)).move_to(P(768, 742))
        for sub in l_sweet.family_members_with_points():
            sub.set_z_index(-5)
        self.play_at(T.word("specific", "Ավելին՝") + 0.1, *moves, FadeOut(VGroup(res["br7"], res["short"], own, ring_)),
                     res["long"].animate.shift(RIGHT * px(3)), run_time=0.55)
        for i in order[4:7]:
            for sub in plates[i][1].family_members_with_points():
                if sub.get_fill_opacity() > 0.5:
                    sub.set_fill(SUGAR)
        self.play_at(T.word("specific", "աղի") - 0.05, FadeIn(l_salty, shift=UP * px(14)), run_time=0.3)
        self.play(FadeIn(l_sweet, shift=UP * px(14)), run_time=0.3)
        xa, xb = ROW4_4[1] - 44, ROW4_4[3] + 44
        br_s = bracket(xa, xb, LEVEL_Y + 162)
        mid_a = down_arrow((xa + xb) / 2, 138)
        l_mid = lab(W_UNEATEN_SALTY, size=32, weight=900, z=-5).move_to(P((xa + xb) / 2 + 56, LEVEL_Y - 44))
        self.play_at(T.word("specific", "մյուս") - 0.05, Create(br_s), FadeIn(l_mid, shift=DOWN * px(14)), run_time=0.4)
        self.play_at(T.word("specific", "պակաս", 1) - 0.1, GrowArrow(mid_a), run_time=0.5)
        xa2, xb2 = ROW4_4[4] - 44, ROW4_4[7] + 44
        br_w = bracket(xa2, xb2, LEVEL_Y + 96)
        sw_a = down_arrow((xa2 + xb2) / 2, 74)
        l_sw = lab(W_SWEETS, size=32, weight=900, z=-5).move_to(P((xa2 + xb2) / 2, LEVEL_Y - 44))
        self.play_at(T.word("specific", "քաղցրերն") - 0.05, Create(br_w), FadeIn(l_sw, shift=DOWN * px(14)), run_time=0.4)
        self.play_at(T.word("specific", "քիչ") - 0.15, GrowArrow(sw_a), run_time=0.4)
        self.play(pop(mid_a, 1.12), run_time=0.35)
        self.play(pop(sw_a, 1.2), run_time=0.35)
        self.spec_bits = [term, partly, l_salty, l_sweet, br_s, mid_a, l_mid, br_w, sw_a, l_sw]

    # ---------------------------------------------------------------- variety: four courses, twice
    def variety(self):
        T, lb, res = self.T, self.lab, self.res
        left, right = lunch_table(80, 500, [3, 3, 3, 3]), lunch_table(580, 1000, [0, 6, 2, 7])
        for t_ in (left, right):
            t_["table"].set_z_index(-6)
            for pl in t_["plates"]:
                pl.set_z_index(-5)
        l_same = lab(W_SAME, size=30, weight=850).move_to(P(290, 476))
        l_diff = lab(W_DIFF, size=30, weight=850).move_to(P(790, 476))
        d_l = Head(118, hair=INK, style="short", face="smile", look=(0, -0.8)).move_to(P(290, 566)).set_z_index(-7)
        d_r = Head(118, hair=DIM, style="bun", face="smile", look=(0, -0.8)).move_to(P(790, 566)).set_z_index(-7)
        base = VGroup(curve([(190, 1108), (390, 1108)], INK, 5, smooth=False), curve([(690, 1108), (890, 1108)], INK, 5, smooth=False))
        words = VGroup(lab(W_KCAL, size=30, color=DIM, weight=750).move_to(P(290, 1142)),
                       lab(W_KCAL, size=30, color=DIM, weight=750).move_to(P(790, 1142)))
        src = src_line(SRC_VARIETY, size=24)

        def swap():
            self.drop(lb["card"], lb["edge"], *lb["plates"], lb["head"], lb["gauge"], lb["full"], res["level"],
                      res["l_eaten"], res["long"], res["tag"], res["note"], self.src, *self.spec_bits)
            self.add(left["table"], right["table"], *left["plates"], *right["plates"], d_l, d_r, l_same, l_diff, src, base,
                     words)

        self.cut(T.word("variety", "Նույն"), swap, zoom=0.6, settle=0.86, what="out to two tables")
        one = chip(W_ONE_EXP, PANEL, INK, size=32, weight=850, line=INK).move_to(P(540, 414))
        self.play_at(T.word("variety", "48") - 0.1, FadeIn(one, shift=DOWN * px(24)), run_time=0.35)
        self.play_at(T.word("variety", "4", 1) - 0.05,
                     LaggedStart(*[pl.animate(rate_func=there_and_back).shift(UP * px(16))
                                   for pair in zip(left["plates"], right["plates"]) for pl in pair], lag_ratio=0.12),
                     run_time=0.8)
        # four different courses: that diner eats plate after plate; the other one slows down
        self.play_at(T.word("variety", "Երբ"),
                     LaggedStart(*[FadeOut(pl[1], scale=0.2) for pl in right["plates"]], lag_ratio=0.5),
                     LaggedStart(FadeOut(left["plates"][0][1], scale=0.2), FadeOut(left["plates"][1][1], scale=0.2),
                                 left["plates"][2][1].animate.scale(0.7), lag_ratio=0.8),
                     d_r.face_to("grin", look=(0, -0.8), run_time=1.5), d_l.face_to("full", look=(0, -0.8), run_time=1.5),
                     run_time=1.5)
        # 60 per cent more calories (energy, not the amount of food): two columns
        col_l = column(290, 176, mix(DIM, PANEL, 0.35)).set_z_index(-4)
        col_r = column(790, 282, YELLOW).set_z_index(-4)
        self.play_at(T.word("variety", "մասնակիցները"), pop(words, 1.15), run_time=0.35)
        self.play_at(T.word("variety", "60") - 0.3, GrowFromEdge(col_l, DOWN), GrowFromEdge(col_r, DOWN), run_time=1.1,
                     rate_func=rate_functions.ease_out_cubic)
        plus = chip(W_PLUS60, YELLOW, INK, size=52, weight=900, line=INK, pad=(22, 14)).move_to(P(496, 826))
        gap = DashedLine(P(366, 1108 - 176), P(714, 1108 - 176), dash_length=px(12), stroke_color=DIM, stroke_width=sw(4))
        gap.set_z_index(-4.5)
        self.play_at(T.word("variety", "կալորիա") - 0.25, FadeIn(plus, scale=1.7), run_time=0.4, sfx="ding", sfx_when="end")
        self.play_at(T.word("variety", "քան") - 0.05, Create(gap), pop(col_l, 1.06), run_time=0.5)
        # Burnett's guess: this is how the brain pushes us to eat a varied diet
        book = small_book(140).move_to(P(446, 1010)).set_z_index(-3)
        br = Brain(width_px=150, legs=False, z=-2.5, line_px=4.2, pose="stand", face="smile", look=(1, 0.6))
        br.alpha = 0.0
        br.place(P(566, 936 + 208 * 0.5))
        self.add(br)
        guess = chip(W_GUESS, MINT, INK, size=30, weight=900, line=INK, pad=(14, 9)).rotate(-5 * DEGREES).move_to(P(446, 1078))
        self.play_at(T.word("variety", "Դին") - 0.1, FadeIn(book, shift=UP * px(40)), br.fade_to(1.0, run_time=0.45),
                     run_time=0.45)
        br.idle()
        self.play_at(T.word("variety", "ենթադրությամբ") - 0.1, FadeIn(guess, shift=DOWN * px(30), scale=1.5), run_time=0.35)
        varied = chip(W_VARIED, PANEL, INK, size=32, weight=900, line=PINK, pad=(16, 10)).move_to(P(806, 780))
        self.play_at(T.word("variety", "ուղեղը"), br.pose_to(dict(rx=150.0, ry=96.0), face="talk", look=(1, 0.9), run_time=0.45),
                     run_time=0.45)
        self.play_at(T.word("variety", "բազմազան") - 0.1, FadeIn(varied, scale=0.6), run_time=0.4)
        maybe = chip(W_MAYBE, MINT, INK, size=40, weight=900, line=INK).rotate(5 * DEGREES).move_to(P(916, 424))
        self.play_at(T.word("variety", "Գուցե") - 0.05, FadeIn(maybe, shift=DOWN * px(30), scale=1.5), run_time=0.35)
        # perhaps that is why you can hardly get up from a wedding table (our guess: the experiment was a lunch)
        f = feast_set()
        self.feast = f
        g = f["guest"]
        g.pose = dict(POSE_PUSH)
        g.face = dict(FACES["full"])
        g.refresh()
        foods = wedding_foods()

        def swap2():
            self.drop(left["table"], right["table"], *left["plates"], *right["plates"], d_l, d_r, l_same, l_diff, one,
                      base, words, col_l, col_r, plus, gap, book, br, guess, varied, src)
            self.add(f["chair"], g, f["table"])
            g.idle(blink=True)

        self.soft_cut(T.word("variety", "հարսանիքի") - 0.3, swap2, what="to the wedding table")
        self.play(LaggedStart(*[FadeIn(m, shift=DOWN * px(30), scale=0.5) for m in foods], lag_ratio=0.07), run_time=0.9)
        t_up = T.word("variety", "վեր") - 0.1
        self.play_at(t_up, g.pose_to(dict(POSE_PUSH, bob=24.0, lean=0.04), face="worried", run_time=0.3), run_time=0.3)
        self.play(g.pose_to(dict(POSE_PUSH, bob=0.0), face="full", run_time=0.25), run_time=0.25)
        self.play(g.pose_to(dict(POSE_PUSH, bob=30.0, lean=-0.04), face="worried", run_time=0.3), run_time=0.3)
        self.play(g.pose_to(dict(POSE_PUSH, bob=0.0), face="full", run_time=0.3), run_time=0.3)
        self.wed_bits = [maybe, *foods]

    # ---------------------------------------------------------------- sugar: a new experiment, in mice
    def sugar(self):
        T, f = self.T, self.feast
        tag_ = tag(W_MICE_TAG, size=28).move_to(P(204, 432))
        outline = mouse_head_outline().set_z_index(-9)
        offs = ((0, 0), (-44, -30), (40, -36), (-30, 34), (44, 30))
        neurons = VGroup(*[neuron_m(15, mix(TEAL, PANEL, 0.6)).move_to(P(NEURONS_AT[0] + dx, NEURONS_AT[1] + dy))
                           for dx, dy in offs]).set_z_index(-6)
        b1 = curve([NEURONS_AT, (604, 700), (512, 800), STOP_AT], DIM, 8).set_z_index(-7)
        b2 = curve([NEURONS_AT, (756, 606), (806, 646), (810, 700)], DIM, 8).set_z_index(-7)
        mouse = mouse_m(100).move_to(P(*MOUSE_AT)).set_z_index(-5)
        plain_pellet = mix(DIM, PANEL, 0.2)
        bowl1 = bowl_m(1, plain_pellet).set_z_index(-4)
        bowl1.shift(P(*BOWL_AT) - bowl1[1].get_center())
        src = src_line(SRC_SUGAR)

        def swap():
            feast_drop(self, f, *self.wed_bits)
            self.add(outline, b1, b2, neurons, mouse, bowl1, tag_)

        self.cut(T.word("sugar", "նոր") - 0.1, swap, focus=P(GUEST_AT[0], 604), zoom=2.6, what="into the head")
        self.play_at(T.word("sugar", "մկների"), mouse.animate(rate_func=there_and_back).scale(1.06), run_time=0.5)
        self.play_at(T.word("sugar", "2025"), FadeIn(src), run_time=0.4)
        # the same nerve cells that curb a full mouse's eating ...
        self.play_at(T.word("sugar", "նույն") - 0.05,
                     LaggedStart(*[n[1].animate.set_fill(TEAL) for n in neurons], lag_ratio=0.2),
                     LaggedStart(*[pop(n, 1.3) for n in neurons], lag_ratio=0.2), run_time=0.9)
        l_curb = lab(W_SUPPRESS, size=32, weight=900, z=-3).move_to(P(700, 500))
        self.play_at(T.word("sugar", "ուտելը") - 0.2, FadeIn(l_curb, shift=DOWN * px(14)), run_time=0.35)
        sig = Circle(radius=px(15), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).set_z_index(-6.5)
        stop = stop_sign(30).move_to(P(*STOP_AT)).set_z_index(-4)
        self.play_at(T.word("sugar", "զսպում") - 0.05, MoveAlongPath(sig, b1), b1.animate.set_stroke(TEAL), run_time=0.5,
                     rate_func=rate_functions.ease_in_out_sine)
        pellet = bowl1[0][0]
        self.play(FadeOut(sig, scale=2), FadeIn(stop, scale=0.3), mouse.animate(rate_func=there_and_back).rotate(-0.08),
                  pellet.animate(path_arc=-0.8).shift(RIGHT * px(230) + UP * px(30)).set_opacity(0), run_time=0.45)
        # ... at the same time switch on a pathway that pushes it to eat food with a lot of sugar
        bowl2 = bowl_m(10, SUGAR).set_z_index(-4)
        bowl2.shift(P(*BOWL_AT) - bowl2[1].get_center() + RIGHT * px(640))
        l_food = lab(W_SUGAR_FOOD, size=30, weight=900, z=-3).move_to(P(BOWL_AT[0] + 40, 1092))
        gate_o = ValueTracker(0.0)
        gate = gate_m(0.0).set_z_index(-5)
        l_gate = lab(W_SUGAR_APP, size=30, weight=900, color=PINK, z=-3).move_to(P(880, 800))
        self.play_at(T.word("sugar", "միաժամանակ") - 0.1, bowl1.animate.shift(LEFT * px(420)).set_opacity(0),
                     bowl2.animate(rate_func=rate_functions.ease_out_cubic).shift(LEFT * px(640)),
                     LaggedStart(*[pop(n, 1.3) for n in neurons], lag_ratio=0.1), run_time=0.55)
        self.drop(bowl1)
        self.play_at(T.word("sugar", "միացնում") - 0.1, FadeIn(l_food, shift=UP * px(14)), FadeIn(gate, scale=0.6),
                     FadeIn(l_gate, shift=UP * px(14)), run_time=0.4)
        sig2 = Circle(radius=px(15), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).set_z_index(-6.5)
        self.play_at(T.word("sugar", "ուղի") - 0.25, MoveAlongPath(sig2, b2), b2.animate.set_stroke(PINK), run_time=0.5,
                     rate_func=rate_functions.ease_in_out_sine)
        gate.add_updater(lambda m: m.become(gate_m(gate_o.get_value()).set_z_index(-5)))
        self.play_at(T.word("sugar", "մղում") - 0.1, gate_o.animate.set_value(1.0), FadeOut(sig2, scale=2), FadeOut(stop),
                     run_time=0.4, sfx="ding", sfx_when="end")
        # the full mouse eats from the yellow bowl
        pel = list(bowl2[0])
        t_eat = T.word("sugar", "շաքարով") - 0.1
        self.at(t_eat, "the mouse eats")
        for k in range(5):
            self.play(FadeOut(pel[9 - k], target_position=mouse.get_center() + RIGHT * px(90), scale=0.5),
                      mouse.animate(rate_func=there_and_back).rotate(-0.1).shift(RIGHT * px(14)), run_time=0.26)
        # the scientists closed that pathway: a clamp on the branch; the full mice ate less of that food
        cl_at = b2.point_from_proportion(0.42)
        clamp = clamp_m(cl_at).set_z_index(-4)
        clamp.shift(UP * px(160))
        cross = cross_mark(54, PINK, 12).move_to(cl_at + UP * px(64) + RIGHT * px(40)).set_z_index(-3)
        self.play_at(T.word("sugar", "ուղին") - 0.35, clamp.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(160)),
                     run_time=0.3, sfx="thud", sfx_when="end")
        self.play(FadeIn(cross, scale=2.0), gate_o.animate.set_value(0.0), b2.animate.set_stroke(DIM), run_time=0.35)
        t_less = T.word("sugar", "կուշտ", 1) + 0.2
        self.at(t_less, "it eats less")
        for k in range(2):
            self.play(FadeOut(pel[4 - k], target_position=mouse.get_center() + RIGHT * px(90), scale=0.5),
                      mouse.animate(rate_func=there_and_back).rotate(-0.08).shift(RIGHT * px(10)), run_time=0.4)
            self.wait(0.15)
        self.play(mouse.animate.rotate(0.07), pop(VGroup(*pel[:3]), 1.15), b1.animate(rate_func=there_and_back).set_stroke(
            width=sw(13)), run_time=0.5)
        gate.clear_updaters()
        self.mice = {"tag": tag_, "draw": VGroup(outline, b1, b2, neurons, mouse, bowl2[1], VGroup(*pel[:3]), gate, clamp, cross),
                     "labels": VGroup(l_curb, l_food, l_gate), "src": src, "clamp": clamp}

    # ---------------------------------------------------------------- doubt: and in the human brain?
    def doubt(self):
        T, m = self.T, self.mice
        src = src_line(SRC_DOUBT)
        sc = scanner_m((800, 664), 190)
        VGroup(sc["ring"], sc["tube"]).set_z_index(-6)
        sc["head"].set_z_index(-5)
        self.play_at(T.start("doubt") - 0.12, m["draw"].animate.scale(0.5).move_to(P(280, 700)), FadeOut(m["labels"]),
                     Transform(m["src"], src), run_time=0.38)
        q = lab("?", size=170, color=PINK, weight=900, z=4).move_to(P(540, 640))
        self.play_at(T.word("doubt", "մարդու") - 0.05, FadeIn(sc["ring"], scale=0.7), FadeIn(sc["head"], scale=0.7),
                     Create(sc["tube"]), run_time=0.45)
        self.play_at(T.word("doubt", "ուղեղո՞ւմ"), FadeIn(q, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("doubt", "չգիտենք") - 0.1, q.animate(rate_func=there_and_back).scale(1.25),
                     sc["head"].face_to("think", look=(-1, 0), run_time=0.5), run_time=0.5)
        # thirty people in a scanner: the matching region responded to a glucose solution
        n30 = chip(W_30, PANEL, INK, size=34, weight=900, line=INK).move_to(P(646, 452))
        self.play_at(T.word("doubt", "30") - 0.05, FadeIn(n30, shift=DOWN * px(24)), q.animate.scale(0.55).move_to(P(540, 470)),
                     run_time=0.4)
        drop = Circle(radius=px(13), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).set_z_index(-4)
        spot = Circle(radius=px(34), fill_color=YELLOW, fill_opacity=0.0, stroke_color=INK, stroke_width=sw(4)).move_to(
            sc["c"] + UP * px(58)).set_z_index(-4)
        l_resp = lab(W_RESPONSE, size=30, weight=900).move_to(P(936, 430))
        lead = curve([(930, 452), (850, 560), (826, 592)], INK, 3.5).set_z_index(-3.5)
        self.play_at(T.word("doubt", "համապատասխան") - 0.1, MoveAlongPath(drop, sc["tube"]), FadeIn(spot), run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play_at(T.word("doubt", "արձագանքում") - 0.05, FadeOut(drop, scale=0.3), fill_to(spot, 0.0, 0.75),
                     FadeIn(l_resp), Create(lead), run_time=0.45)
        self.play_at(T.word("doubt", "գլյուկոզի"), fill_to(spot, 0.75, 0.4), sc["head"].face_to("flat", look=(0, 0), run_time=0.5),
                     run_time=0.5)
        # but that does not prove that the pathway is the same: on this side it was not tested
        dash = DashedLine(P(800, 862), P(800, 1010), dash_length=px(13), stroke_color=DIM, stroke_width=sw(7)).set_z_index(-6)
        dclamp = clamp_m(P(800, 936), dashed=True).set_z_index(-5)
        dq = lab("?", size=84, color=PINK, weight=900).move_to(P(884, 934))
        l_un = lab(W_UNTESTED, size=32, weight=900).move_to(P(800, 1066))
        self.play_at(T.word("doubt", "չի") - 0.1, m["clamp"].animate(rate_func=there_and_back).scale(1.6), Create(dash),
                     run_time=0.5)
        self.play_at(T.word("doubt", "ուղին") - 0.1, FadeIn(dclamp), FadeIn(dq, scale=0.3), FadeIn(l_un, shift=UP * px(12)),
                     run_time=0.45)
        # what was checked in people is the Oxford result: the two arrows come back
        rc = result_card()

        def swap():
            self.drop(m["draw"], m["tag"], sc["ring"], sc["head"], sc["tube"], q, n30, spot, l_resp, lead, dash, dclamp, dq,
                      l_un)
            self.add(*rc["all"])

        self.soft_cut(T.word("doubt", "Մարդկանց") - 0.1, swap, what="back to the Oxford result")
        self.play_at(T.word("doubt", "Օքսֆորդի"), pop(rc["humans"], 1.15), run_time=0.45)
        self.play_at(T.word("doubt", "չկերած") - 0.05, pop(rc["seven"], 1.05), run_time=0.5)
        self.play_at(T.word("doubt", "ավելի") - 0.1, pop(rc["short"], 1.3), run_time=0.5)
        self.play(pop(rc["short"], 1.2), run_time=0.4)
        self.rc_bits = [*rc["all"], m["src"]]

    # ---------------------------------------------------------------- the pointer to the long video
    def long_pointer(self):
        T = self.T
        Z = 10
        frame = (110, 404, 970, 900)

        def card_bg(z):
            return rrect(*frame, PANEL, INK, radius_px=40).set_z_index(z)

        def setz(m, z):
            for sub in m.family_members_with_points():
                sub.set_z_index(z)
            return m

        # card 1: hungry exactly at lunchtime, whatever the work
        c1 = card_bg(Z)
        clock = Clock(radius_px=120, minutes=720.0)
        clock.move_to(P(294, 640))
        setz(clock, Z + 1)
        jack = setz(Head(140, hair=DIM, style="short", face="smile"), Z + 1).move_to(P(590, 596))
        prog = setz(Head(140, hair=INK, style="messy", face="smile"), Z + 1).move_to(P(820, 596))
        axe = setz(VGroup(curve([(532, 800), (640, 708)], WOOD, 12, smooth=False),
                          poly([(626, 690), (676, 700), (668, 752), (636, 734)], DIM, INK, line_px=4, radius_px=5)), Z + 1)
        laptop = setz(VGroup(rrect(762, 706, 878, 782, DIM, INK, line_px=5, radius_px=8),
                             rrect(774, 716, 866, 772, MINT, None, radius_px=4),
                             rrect(742, 782, 898, 798, FAINT, INK, line_px=4, radius_px=6)), Z + 1)
        rumbles = VGroup(*[zigzag((x - 46, 826), (x + 46, 826), n=5, amp=10, color=PINK, width_px=6, outline=False)
                           for x in (590, 820)])
        setz(rumbles, Z + 1)
        g1 = VGroup(c1, jack, prog, axe, laptop)
        self.play_at(T.word("long_pointer", "սովածանում") - 0.25, FadeIn(g1, shift=LEFT * px(160)), FadeIn(clock, shift=LEFT * px(160)),
                     FadeOut(VGroup(*self.rc_bits)), run_time=0.35)
        self.play_at(T.word("long_pointer", "հենց") - 0.1, clock.minutes.animate.set_value(780.0), run_time=0.7,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play_at(T.word("long_pointer", "ժամին") - 0.05, FadeIn(rumbles, scale=0.5), jack.face_to("sad", look=(0, -1), run_time=0.35),
                     prog.face_to("sad", look=(0, -1), run_time=0.35), run_time=0.35)
        self.play(Wiggle(rumbles, scale_value=1.2, rotation_angle=0.01 * TAU, n_wiggles=2), run_time=0.28)
        clock.big.clear_updaters()
        clock.small.clear_updaters()
        mini1 = VGroup(c1, jack, prog, axe, laptop, rumbles, clock)
        # card 2 (an example: many people, not everyone): sad, and a slice of pizza
        c2 = card_bg(Z + 4)
        ex = setz(tag(W_EXAMPLE, size=28), Z + 6).move_to(P(196, 448))
        sad = setz(Head(200, hair=INK, style="bob", face="sad", look=(0.4, -0.5)), Z + 5).move_to(P(400, 716))
        rain = setz(VGroup(cloud(210).move_to(P(300, 486)),
                           *[curve([(x, 540), (x - 10, 572)], DIM, 5, smooth=False) for x in (236, 286, 336)]), Z + 5)
        pizza = setz(VGroup(Polygon(P(0, 0), P(150, 40), P(150, -40), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                                    stroke_width=sw(5)),
                            *[Circle(radius=px(11), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
                              .move_to(P(x, y)) for x, y in ((70, 4), (112, -14), (118, 18))]), Z + 5)
        pizza.move_to(P(740, 740))
        plate = setz(plate_m(240), Z + 4.5).move_to(P(740, 772))
        g2 = VGroup(c2, ex, rain, plate, pizza)
        self.play_at(T.word("long_pointer", "ինչու", 1) - 0.25, mini1.animate.scale(0.42).move_to(P(290, 290)),
                     FadeIn(g2, shift=LEFT * px(160)), FadeIn(sad, shift=LEFT * px(160)), run_time=0.35)
        self.play_at(T.word("long_pointer", "տխուր"), Wiggle(rain, scale_value=1.05, rotation_angle=0.005 * TAU, n_wiggles=2),
                     run_time=0.5)
        self.play_at(T.word("long_pointer", "կալորիական") - 0.1, pizza.animate.move_to(P(566, 724)),
                     sad.face_to("flat", look=(1, -0.6), run_time=0.45), run_time=0.45)
        self.play_at(T.word("long_pointer", "ուզում") - 0.05, sad.face_to("smile", look=(1, -0.6), run_time=0.35), run_time=0.35)
        mini2 = VGroup(c2, ex, rain, plate, pizza, sad)
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 690))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, mini2.animate.scale(0.42).move_to(P(790, 290)), run_time=0.35)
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
        f = h["feast"]
        g = f["guest"]
        f["level"].set_value(1.0)
        g.alpha = 0.0
        g.face = dict(FACES["full"])
        g.refresh()
        gata = h["gata"].shift(P(*GATA_AT) - P(*GATA_AIR))
        door = door_m(84, 134, openness=0.55).move_to(P(*DOOR_AT)).set_z_index(-3)
        still = VGroup(f["chair"], f["table"], f["things"], f["gauge"], f["full"], gata, door)
        self.add(g)
        self.play_at(T.start("takeaway") + 0.02, pill.animate.shift(RIGHT * px(700) + UP * px(420)).set_opacity(0),
                     FadeOut(m1, shift=UP * px(60)), FadeOut(m2, shift=UP * px(60)), FadeIn(still),
                     g.fade_to(1.0, run_time=0.45), run_time=0.45)
        self.drop(pill)
        g.idle(blink=True)
        # the room for dessert is in the stomach: a slice goes down into the belly, the gauge's frame widens for it
        end = two_lines(*W_END, size1=62, size2=72, y1=206, y2=290, fit=1000)
        sl = gata_slice(84).move_to(gata.get_center() + UP * px(20)).set_z_index(-1)
        mouth, belly = g.head_point(0, -18), g.body_point(0, 0.3)
        self.play_at(T.word("takeaway", "տեղը") - 0.1, sl.animate(path_arc=0.9).move_to(mouth).scale(0.7),
                     g.pose_to(POSE_WOW, face="talk", look=(1, -0.3), run_time=0.4), FadeIn(end[0], shift=DOWN * px(16)),
                     run_time=0.4)
        path = DashedLine(mouth, belly, dash_length=px(10), stroke_color=INK, stroke_width=sw(5)).set_z_index(-5.6)
        f["gauge"].clear_updaters()
        wide_g = gauge_m(96, 250, 1.0).move_to(P(GAUGE_AT[0] + 4, GAUGE_AT[1])).set_z_index(-3)
        door2 = door_m(84, 134, openness=0.55, mark="check").move_to(P(*DOOR_AT)).set_z_index(-3)
        self.play_at(T.word("takeaway", "ստամոքսումդ") - 0.05, Create(path), sl.animate.move_to(belly).scale(0.5),
                     g.pose_to(POSE_FULL, face="yum", look=(0, 0), run_time=0.45), run_time=0.45)
        self.play(FadeOut(sl, scale=0.3), Transform(f["gauge"], wide_g), Transform(door, door2), pop(f["full"], 1.2),
                  run_time=0.4)
        # and the appetite is in the head: the nerve line up from the belly, a pink one beside it
        up = g.head_point(0, -44)
        n_teal = Line(belly + LEFT * px(12), up + LEFT * px(12), stroke_color=TEAL, stroke_width=sw(9)).set_z_index(-5.5)
        n_pink = Line(belly + RIGHT * px(12), up + RIGHT * px(12), stroke_color=PINK, stroke_width=sw(9)).set_z_index(-5.5)
        self.play_at(T.word("takeaway", "ախորժակը՝") - 0.1, FadeOut(path), Create(n_teal), Create(n_pink),
                     g.face_to("smile", look=(0, 1), run_time=0.45), run_time=0.45)
        br = Brain(width_px=164, legs=False, z=-1, line_px=4.0, pose=dict(rx=176.0, ry=100.0), face="grin")
        br.alpha = 0.0
        br.place(g.head_point(0, 44) + DOWN * px(208 * 164 / 300) + DOWN * px(8))
        self.add(br)
        want = chip(W_WANT, PINK, PANEL, size=36, weight=900, line=INK, pad=(18, 11)).rotate(4 * DEGREES)
        want.move_to(br.hand_point("r") + UP * px(34) + RIGHT * px(84))
        self.play_at(T.word("takeaway", "գլխումդ") - 0.15, br.fade_to(1.0, run_time=0.35), FadeIn(want, scale=0.4),
                     FadeIn(end[1], scale=0.6), FadeIn(end[2]), run_time=0.35)
        br.idle()
        # back to the first frame for the loop, while Remotion plays the end card over it
        first = self.hook_frame()
        back_g = gauge_m(70, 250, 0.93).move_to(P(*GAUGE_AT)).set_z_index(-3)
        hand = first["hand"]
        hand.shift(RIGHT * px(300))
        self.add(hand)
        self.play_at(T.end_card + 0.2, FadeOut(end), FadeIn(first["ttl"]), FadeOut(VGroup(n_teal, n_pink, want, door)),
                     br.fade_to(0.0, run_time=0.8), Transform(f["gauge"], back_g),
                     gata.animate.shift(P(*GATA_AIR) - P(*GATA_AT)), hand.animate.shift(LEFT * px(300)),
                     g.pose_to(POSE_FULL, face="flat", look=(0, 0), run_time=0.8), run_time=0.8)

    BEATS = ["hook", "stomach", "hormones", "experiment", "specific", "variety", "sugar", "doubt", "long_pointer",
             "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)


# ---------------------------------------------------------------- drawings used late in the video
def wedding_foods() -> list:
    """A wedding table's worth of plates, left to right in a wave, the gata on top in the middle."""
    out = []
    green = mix(HEAD, TEAL, 0.25)
    spots = [(96, 930), (206, 904), (300, 950), (566, 904), (690, 938), (800, 904), (890, 940), (972, 912), (150, 962),
             (760, 962), (930, 966)]
    for i, (x, y) in enumerate(spots):
        pl = plate_m(104).move_to(P(x, y))
        kind = i % 6
        if kind == 0:
            food = skewer_m(96, 3).rotate(0.15)
        elif kind == 1:
            food = VGroup(*[Circle(radius=px(15), fill_color=green, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
                            .shift(np.array([px(dx), px(dy), 0])) for dx, dy in ((-18, 0), (16, 2), (0, 16))])
        elif kind == 2:
            food = plain_food(0, 60)
            food[0].set_fill(mix(YELLOW, PANEL, 0.6))
        elif kind == 3:
            food = VGroup(*[RoundedRectangle(width=px(40), height=px(20), corner_radius=px(9), fill_color=mix(green, DIM, 0.35),
                                             fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).shift(
                np.array([px(dx), px(dy), 0])) for dx, dy in ((-16, -6), (18, -4), (0, 10))])
        elif kind == 4:
            food = VGroup(*[Circle(radius=px(17), fill_color=c, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
                            .shift(np.array([px(dx), px(8), 0])) for dx, c in ((-16, mix(PINK, PANEL, 0.3)), (16, YELLOW))])
        else:
            food = plain_food(3, 62)
            food[0].set_fill(mix(SKIN, PANEL, 0.4))
        food.shift(P(x, y - 6) - food.get_bottom())
        out.append(VGroup(pl, food).set_z_index(-4 + 0.01 * i))
    stand = VGroup(plate_m(250).move_to(P(600, 950)), gata_m(190, steam=False).move_to(P(600, 928))).set_z_index(-3.5)
    out.insert(5, stand)
    return out


def result_card() -> dict:
    """The Oxford result again, compact: the eaten food lost more appeal (a long arrow) than the other seven taken
    together (a short one). Directions only."""
    card_ = rrect(80, 420, 1000, 930, PANEL, INK, radius_px=36).set_z_index(-10)
    edge = rrect(102, 874, 978, 900, FAINT, INK, line_px=4, radius_px=10).set_z_index(-9)
    plates = VGroup()
    for slot, x in enumerate(ROW1_7):
        i = EATEN if slot == 0 else [k for k in range(8) if k != EATEN][slot - 1]
        pl = plate_m(106).move_to(P(x, PLATE_Y))
        food = plain_food(i, 76)
        food.shift(P(x, PLATE_Y - 8) - food.get_bottom())
        if slot == 0:
            soften(food, 0.3)
        plates.add(VGroup(pl, food))
    plates.set_z_index(-8)
    level = DashedLine(P(100, LEVEL_Y), P(980, LEVEL_Y), dash_length=px(14), stroke_color=DIM, stroke_width=sw(4)).set_z_index(-6.5)
    long_a = down_arrow(ROW1_7[0], 214)
    xa, xb = ROW1_7[1] - 46, ROW1_7[7] + 46
    br7 = bracket(xa, xb, LEVEL_Y + 96)
    short_a = down_arrow((xa + xb) / 2, 74)
    l_eaten = lab(W_EATEN, size=32, weight=900, z=-5).move_to(P(ROW1_7[0] + 14, LEVEL_Y - 44))
    l_seven = lab(W_OTHER7, size=32, weight=900, z=-5).move_to(P((xa + xb) / 2 - 70, LEVEL_Y - 44))
    tag_ = tag(W_SCHEMA, size=28).move_to(P(146, 964))
    humans = chip(W_HUMANS, PANEL, INK, size=34, weight=900, line=TEAL, icon=check_mark(40, TEAL, 9),
                  pad=(18, 11)).move_to(P(846, 462))
    return {"all": [card_, edge, plates, level, long_a, br7, short_a, l_eaten, l_seven, tag_, humans], "short": short_a,
            "seven": VGroup(*plates[1:]), "humans": humans}
