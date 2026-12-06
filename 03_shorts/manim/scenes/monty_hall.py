"""Monty Hall Short (03_shorts/monty_hall): the picture, timed from monty_hall/build/timeline.json (DECISIONS #42, #44).

The column (vos Savant, Parade, 9.09.1990) and the protest letters (Tierney, NYT, 21.07.1991) are drawn as a
reconstruction: no scan, no quotation, the envelopes encode no count. The game is the thought game of Rosenthal
(2008): three equally likely prize places, a host who knows, always opens an unchosen goat door, always offers the
switch and picks fairly between two goats. Facts and their checks: monty_hall/PLAN.md. Icons: OpenMoji
(monty_hall/assets/openmoji, credits.json there).

Colours: yellow = the prize (dram envelope), teal = a win, pink = a loss or a warning; the chosen door has an ink ring
and the hand.

v3 (Hayk's "real animation" request, 2026-12-06): the game is set on a drawn game-show stage (curtains, a floor in
one-point perspective, light cones) with two cartoon people from characters.py: the host (grey suit, microphone,
the knowledge card) and the contestant. The stage opens the video (frame 0 = title + stage + doors), the camera
pushes in from it onto the doors (they become the diagram's doors), the counting stays in diagrams, and at "our game:
switching helps" the camera pulls back out to the stage, where the contestant switches and wins one game (a 2/3 chip
says it is a chance), then asks how the door was opened. The hand-drawn wobble (BOIL) is on. Sound cues: see sfx=.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py monty_hall-preview -- uv run manim --disable_caching -o monty_hall_preview scenes/monty_hall.py MontyHall
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py monty_hall-final -- uv run manim --disable_caching -o monty_hall scenes/monty_hall.py MontyHall
Runtime: the v3 30 fps preview (stage, people, wobble) took the time logged in the v3 report; v1 took 118 s.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import FACES as FACES_, POSES as POSES_, Person  # noqa: E402

ICONS = SHORTS / "monty_hall" / "assets" / "openmoji"
OPENMOJI_SKIN = "#FCEA2B"
SEED = 509

BIG_W, BIG_H, BIG_Y = 250, 420, 720  # the three doors of the game
BIG_X = (205, 540, 875)
SRC_Y = 1152

# The game-show stage (Remotion px). Its three doors are the diagram's doors seen from farther away: a camera push-in by
# ZOOM onto CAM_C turns them exactly into the big doors at BIG_X, BIG_Y (their lines are drawn 1/ZOOM as thick, so the
# swap at the end of the push-in is invisible). Same for the prize above them.
ZOOM = 2.4
STAGE_TOP, FLOOR_BACK, FLOOR_FRONT, STAGE_BOTTOM = 398, 868, 1150, 1180
S_DOOR_W, S_DOOR_H = BIG_W / ZOOM, BIG_H / ZOOM
S_DOOR_X = tuple(540 + (x - 540) / ZOOM for x in BIG_X)
S_DOOR_Y = FLOOR_BACK - S_DOOR_H / 2
CAM_C = (540, S_DOOR_Y + (960 - BIG_Y) / ZOOM)
S_PRIZE_Y = CAM_C[1] + (335 - 960) / ZOOM
HOST_AT, GUEST_AT, PEOPLE_H = (255, 1146), (825, 1146), 330


def ic(code: str, h: float, skin: bool = False, line_px: float = 4.5) -> VMobject:
    m = icon(ICONS / f"{code}.svg", h, line_px=line_px)
    if skin:  # OpenMoji's yellow skin would read as the prize's yellow: use the paper look's skin colour
        for sub in m.family_members_with_points():
            if sub.get_fill_opacity() > 0 and str(sub.get_fill_color()).upper() == OPENMOJI_SKIN:
                sub.set_fill(SKIN)
    return m


def goat(h: float, line_px: float = 4.5) -> VMobject:
    return ic("1F410", h, line_px=line_px)


def host(h: float) -> VMobject:
    return ic("1F935", h, skin=True)


def hand(h: float) -> VMobject:
    return ic("1F447", h, skin=True)


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def source(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def soften(m: Mobject, a: float) -> Mobject:
    """Scale the opacity of every part that is drawn (set_opacity would fill stroke-only parts such as the flap)."""
    for sub in m.family_members_with_points():
        if sub.get_fill_opacity() > 0:
            sub.set_fill(opacity=sub.get_fill_opacity() * a)
        if sub.get_stroke_opacity() > 0 and sub.get_stroke_width() > 0:
            sub.set_stroke(opacity=sub.get_stroke_opacity() * a)
    return m


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def prize(w: float = 220, lw: float = 1.0) -> VGroup:
    """The prize: a yellow envelope sealed with the dram sign (no amount, no banknote). lw > 1 draws the lines of a
    w * lw envelope, scaled down (the stage copy that a camera push-in by lw turns into the big one)."""
    h = w * 0.64
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.06), fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(max(3, w * lw / 40) / lw))
    flap = VMobject(stroke_color=INK, stroke_width=sw(max(2.5, w * lw / 55) / lw))
    flap.set_points_as_corners([body.get_corner(UL) + RIGHT * px(w * 0.03), ORIGIN + UP * px(h * 0.02),
                                body.get_corner(UR) + LEFT * px(w * 0.03)])
    seal = Circle(radius=px(h * 0.25), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(max(2.5, w * lw / 55) / lw)).move_to(DOWN * px(h * 0.04))
    sign = label("֏", size=h * 0.36, weight=900).move_to(seal)
    return VGroup(body, flap, seal, sign)


def letter(w: float = 112) -> VGroup:
    """A critical letter: a white envelope with a pink seal and an exclamation mark."""
    h = w * 0.64
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(8), fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    flap = VMobject(stroke_color=INK, stroke_width=sw(3.5))
    flap.set_points_as_corners([body.get_corner(UL) + RIGHT * px(4), UP * px(h * 0.02),
                                body.get_corner(UR) + LEFT * px(4)])
    seal = Circle(radius=px(h * 0.22), fill_color=PINK, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(3)).move_to(DOWN * px(h * 0.04))
    mark = label("!", size=h * 0.42, color=PANEL, weight=900).move_to(seal)
    return VGroup(body, flap, seal, mark)


def cap(w: float = 60) -> VGroup:
    """A small mortarboard: 'a scientific degree'."""
    s = px(w)
    top = Polygon(np.array([-0.5 * s, 0.1 * s, 0]), np.array([0, 0.32 * s, 0]), np.array([0.5 * s, 0.1 * s, 0]),
                  np.array([0, -0.12 * s, 0]), fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(2))
    base = Polygon(np.array([-0.27 * s, -0.02 * s, 0]), np.array([0.27 * s, -0.02 * s, 0]),
                   np.array([0.25 * s, -0.3 * s, 0]), np.array([-0.25 * s, -0.3 * s, 0]),
                   fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(2))
    tassel = VGroup(Line(np.array([0, 0.1 * s, 0]), np.array([0.38 * s, 0.02 * s, 0]), stroke_color=YELLOW,
                         stroke_width=sw(3)),
                    Line(np.array([0.38 * s, 0.02 * s, 0]), np.array([0.38 * s, -0.24 * s, 0]), stroke_color=YELLOW,
                         stroke_width=sw(3)))
    return VGroup(base, top, tassel)


def arc_arrow(a: np.ndarray, b: np.ndarray, color: str, angle: float = -0.42 * PI, width_px: float = 7,
              tip_px: float = 24) -> VMobject:
    arc = ArcBetweenPoints(a, b, angle=angle, stroke_color=color, stroke_width=sw(width_px))
    arc.add_tip(tip_length=px(tip_px), tip_width=px(tip_px))
    arc.get_tip().set_fill(color, opacity=1).set_stroke(color, width=0)
    return arc


def veil(width_px: float, height_px: float, at: np.ndarray, opacity: float = 0.72) -> Rectangle:
    """A cream sheet laid over a part of the picture to dim it without touching its own opacities."""
    v = Rectangle(width=px(width_px), height=px(height_px), fill_color=BG, fill_opacity=opacity, stroke_width=0)
    return v.move_to(at).set_z_index(5)


class Door(VGroup):
    """A game-show door: the opening (what you see when it is open), what stands behind it, and the leaf, which swings
    on its left hinge (a pseudo-3D squeeze: the free edge moves left and grows a little, as if coming closer)."""

    OPEN = 1.32  # radians at openness 1: the open leaf covers the left quarter of the opening

    def __init__(self, num: int, w: float = BIG_W, h: float = BIG_H, line_px: float = LINE_W):
        super().__init__()
        W, H = px(w), px(h)
        rad = px(min(w, h) * 0.07)
        self.opening = RoundedRectangle(width=W, height=H, corner_radius=rad, fill_color=FAINT, fill_opacity=1,
                                        stroke_color=INK, stroke_width=sw(line_px))
        self.slot = VGroup()
        body = RoundedRectangle(width=W, height=H, corner_radius=rad, fill_color=PANEL, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(line_px))
        p1 = RoundedRectangle(width=W * 0.68, height=H * 0.36, corner_radius=rad * 0.6, stroke_color=FAINT,
                              stroke_width=sw(line_px * 0.7), fill_opacity=0).move_to(UP * H * 0.2)
        p2 = RoundedRectangle(width=W * 0.68, height=H * 0.3, corner_radius=rad * 0.6, stroke_color=FAINT,
                              stroke_width=sw(line_px * 0.7), fill_opacity=0).move_to(DOWN * H * 0.24)
        num_l = label(str(num), size=h * 0.25, weight=900).move_to(UP * H * 0.2)
        knob = Circle(radius=W * 0.05, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            RIGHT * W * 0.36 + DOWN * H * 0.02)
        self.leaf = VGroup(body, p1, p2, num_l, knob)
        self.template = self.leaf.copy()
        self.openness = 0.0
        self.see_through = 1.0  # leaf opacity; < 1 lets you see what is behind (the case diagrams)
        self.add(self.opening, self.slot, self.leaf)

    def put(self, m: Mobject, dy: float = 0.0) -> Mobject:
        """Place m behind the door, a bit right of centre so the open leaf does not cover it."""
        m.move_to(self.opening.get_center() + RIGHT * self.opening.width * 0.1 + UP * dy)
        self.slot.add(m)
        return m

    def leaf_at(self, t: float) -> VGroup:
        leaf = self.template.copy()
        k = self.opening.width / self.template[0].width
        leaf.scale(k, about_point=self.template[0].get_center())
        leaf.shift(self.opening.get_center() - leaf[0].get_center())
        hx = self.opening.get_left()[0]
        cy = self.opening.get_center()[1]
        w = self.opening.width
        th = t * self.OPEN
        c, s = np.cos(th), np.sin(th)
        leaf.apply_function(lambda p: np.array([hx + (p[0] - hx) * c,
                                                cy + (p[1] - cy) * (1 + 0.16 * ((p[0] - hx) / w) * s), p[2]]))
        a = self.see_through
        leaf[0].set_fill(opacity=a)
        leaf[1].set_stroke(opacity=a)
        leaf[2].set_stroke(opacity=a)
        leaf[3].set_fill(opacity=a)
        leaf[4].set_fill(opacity=a)
        return leaf

    def swing(self, to: float = 1.0, **kw) -> Animation:
        start = self.openness
        self.openness = to

        def upd(m, alpha):
            m.become(self.leaf_at(start + (to - start) * alpha))

        return UpdateFromAlphaFunc(self.leaf, upd, **kw)

    def xray(self, a: float = 0.16, **kw) -> Animation:
        """Make the leaf see-through, to show what is behind it (the case rows)."""
        start = self.see_through

        def upd(m, alpha):
            self.see_through = start + (a - start) * alpha
            m.become(self.leaf_at(self.openness))

        return UpdateFromAlphaFunc(self.leaf, upd, **kw)


def ring(m: Mobject, color: str = INK, buff_px: float = 12, width_px: float = 8) -> RoundedRectangle:
    return SurroundingRectangle(m, color=color, buff=px(buff_px), corner_radius=px(18), stroke_width=sw(width_px))


def remember(g: Mobject) -> Mobject:
    """Store every part's opacities, so set_alpha() can fade the whole group and bring it back exactly."""
    for sub in g.family_members_with_points():
        sub.base_alpha = (sub.get_fill_opacity(), sub.get_stroke_opacity())
    return g


def set_alpha(g: Mobject, a: float) -> Mobject:
    for sub in g.family_members_with_points():
        f, st = getattr(sub, "base_alpha", (sub.get_fill_opacity(), sub.get_stroke_opacity()))
        sub.set_fill(opacity=f * a)
        sub.set_stroke(opacity=st * a)
    return g


def stage_set() -> dict:
    """The stage without doors and people: back curtain with a valance, side drapes, lamps and light cones, a wooden floor
    in one-point perspective and the apron. Returns its layers (back to front) as groups, opacities remembered."""
    back = VGroup()
    curtain = Rectangle(width=px(1080), height=px(FLOOR_BACK - STAGE_TOP), fill_color=DIM, fill_opacity=1,
                        stroke_width=0).move_to(P(540, (STAGE_TOP + FLOOR_BACK) / 2))
    folds = VGroup()
    for x in range(30, 1080, 58):
        f = VMobject(stroke_color=INK, stroke_width=sw(5), stroke_opacity=0.28)
        f.set_points_smoothly([P(x + 6 * np.sin(y / 70), y) for y in range(STAGE_TOP + 40, FLOOR_BACK + 1, 60)])
        folds.add(f)
    back.add(curtain, folds)
    # lamps hang under the valance; their cones light the doors and the two people
    lamps, cones, pools = VGroup(), VGroup(), VGroup()
    for lx, (fx, fy, rx) in ((540, (540, FLOOR_BACK + 6, 230)), (HOST_AT[0] + 30, (HOST_AT[0], HOST_AT[1] - 4, 120)),
                             (GUEST_AT[0] - 30, (GUEST_AT[0], GUEST_AT[1] - 4, 120))):
        lamps.add(Polygon(P(lx - 22, 452), P(lx + 22, 452), P(lx + 14, 478), P(lx - 14, 478), fill_color=INK,
                          fill_opacity=1, stroke_width=0))
        cones.add(Polygon(P(lx - 14, 478), P(lx + 14, 478), P(fx + rx, fy), P(fx - rx, fy), fill_color=PANEL,
                          fill_opacity=0.16, stroke_width=0))
        pools.add(Ellipse(width=px(2 * rx), height=px(rx * 0.32), fill_color=PANEL, fill_opacity=0.32,
                          stroke_width=0).move_to(P(fx, fy)))
    valance = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
    top_pts = [P(0, STAGE_TOP), P(1080, STAGE_TOP)]
    scallop = [P(1080 - 30 * i, 452 + (12 if i % 2 else 0)) for i in range(0, 37)]
    valance.set_points_as_corners(top_pts + scallop + [P(0, STAGE_TOP)])
    fringe = VMobject(stroke_color=YELLOW, stroke_width=sw(5))
    fringe.set_points_smoothly([P(30 * i, 452 + (12 if i % 2 else 0)) for i in range(0, 37)])
    floor = VGroup()
    boards = Polygon(P(-80, FLOOR_FRONT), P(130, FLOOR_BACK), P(950, FLOOR_BACK), P(1160, FLOOR_FRONT),
                     fill_color=FAINT, fill_opacity=1, stroke_width=0)
    edge = Line(P(0, FLOOR_BACK), P(1080, FLOOR_BACK), stroke_color=INK, stroke_width=sw(5))
    planks = VGroup(*[Line(P(130 + i * 820 / 10, FLOOR_BACK), P(-80 + i * 1240 / 10, FLOOR_FRONT), stroke_color=INK,
                           stroke_width=sw(3), stroke_opacity=0.22) for i in range(1, 10)])
    seams = VGroup(*[Line(P(-80, y), P(1160, y), stroke_color=INK, stroke_width=sw(2.5), stroke_opacity=0.14)
                     for y in (930, 1010, 1100)])
    apron = Rectangle(width=px(1080), height=px(STAGE_BOTTOM - FLOOR_FRONT), fill_color=INK, fill_opacity=1,
                      stroke_width=0).move_to(P(540, (FLOOR_FRONT + STAGE_BOTTOM) / 2))
    floor.add(boards, planks, seams, edge, apron)
    drapes = VGroup()
    for sx in (-1, 1):
        def X(x):
            return 540 + sx * (x - 540)
        pts = [(-20, STAGE_TOP), (190, STAGE_TOP), (165, 560), (106, 785), (132, 815), (158, 1000), (196, FLOOR_FRONT),
               (-20, FLOOR_FRONT)]
        d = Polygon(*[P(X(x), y) for x, y in pts], fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        d.round_corners(radius=px(36))
        lines = VGroup(*[VMobject(stroke_color=INK, stroke_width=sw(4), stroke_opacity=0.35).set_points_smoothly(
            [P(X(x0), STAGE_TOP + 20), P(X(x0 * 0.62 + 22), 790), P(X(x0 * 0.9 + 10), FLOOR_FRONT - 10)])
            for x0 in (45, 95, 140)])
        tie = RoundedRectangle(width=px(70), height=px(22), corner_radius=px(10), fill_color=YELLOW, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(3)).move_to(P(X(95), 790)).rotate(sx * 0.25)
        drapes.add(VGroup(d, lines, tie))
    g = {"back": back, "floor": floor, "pools": pools, "cones": cones, "lamps": VGroup(valance, fringe, lamps),
         "drapes": drapes}
    # drawing layers by z, so a fade (which re-adds a group on top) never changes what covers what:
    # curtain < floor < light < doors (0) < letters on the floor < people < drapes < valance
    for key, z in (("back", -3.0), ("floor", -2.6), ("cones", -2.2), ("pools", -2.1), ("drapes", 1.0), ("lamps", 1.1)):
        g[key].set_z_index(z)
        remember(g[key])
    return g


def stage_doors() -> list:
    doors = []
    for i in range(3):
        d = Door(i + 1, S_DOOR_W, S_DOOR_H, line_px=LINE_W / ZOOM).move_to(P(S_DOOR_X[i], S_DOOR_Y))
        doors.append(d)
    return doors


def column_page() -> VGroup:
    """A schematic newspaper column (reconstruction): header bar, text lines, a small three-door drawing."""
    page = card(370, 520).move_to(P(262, 720))
    bar_ = Rectangle(width=px(300), height=px(30), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(262, 510))
    lines = VGroup(*[Line(P(95, 560 + 30 * i), P(430 - (70 if i == 2 else 0), 560 + 30 * i), stroke_color=FAINT,
                          stroke_width=sw(9)) for i in range(3)])
    minis = VGroup()
    for i, x in enumerate((172, 262, 352)):
        d = RoundedRectangle(width=px(64), height=px(104), corner_radius=px(6), fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(4)).move_to(P(x, 720))
        minis.add(VGroup(d, label(str(i + 1), size=34, weight=900).move_to(P(x, 712))))
    lines2 = VGroup(*[Line(P(95, 830 + 30 * i), P(430 - (110 if i == 3 else 0), 830 + 30 * i), stroke_color=FAINT,
                           stroke_width=sw(9)) for i in range(4)])
    return VGroup(page, bar_, lines, minis, lines2)


# Letters on the stage floor (x, y, degrees): the first four lie there from frame 0, the rest fall in the hook.
FLOOR_LETTERS = [(375, 1080, -12), (495, 1115, 8), (640, 1095, -6), (720, 1050, 14),
                 (390, 975, 10), (470, 1020, -8), (575, 1050, 6), (690, 985, -14), (600, 930, 9)]
PAGE_SHIFT = (278, 70)  # column_page() is drawn at x 262; on the stage it stands in the middle
PAGE_LETTERS = [(488, 630, 5), (608, 720, -8), (438, 860, 12), (648, 830, -4), (538, 1050, 9), (388, 950, -15),
                (718, 1110, 10)]
CAPS = (0, 1, 3, 4, 6)  # page letters that get a mortarboard: many, not all


class MontyHall(ShortScene):
    SHORT = "monty_hall"
    BOIL = True  # the hand-drawn wobble (tested 2026-12-06, see the report); SHORTS_BOIL=0 turns it off

    # ---------------------------------------------------------------- the stage
    def build_stage(self, src_text: str) -> dict:
        """The game-show stage in its opening state: title-free; doors shut; host left with a microphone (the knowledge
        card hidden in his other hand), the contestant right."""
        st = stage_set()
        doors = stage_doors()
        host_p = Person(height_px=PEOPLE_H, outfit="suit", props=("mic", "card"), pose="stand", face="smile", z=0.5)
        host_p.prop_alpha["card"] = 0.0
        host_p.place(P(*HOST_AT))
        guest = Person(height_px=PEOPLE_H, outfit="casual", pose="stand", face="smile", z=0.5).place(P(*GUEST_AT))
        floor_letters = VGroup(*[letter(84).rotate(d * DEGREES).move_to(P(x, y)) for x, y, d in FLOOR_LETTERS])
        floor_letters.set_z_index(0.2)
        return {**st, "doors": doors, "host": host_p, "guest": guest, "letters": floor_letters, "src": source(src_text)}

    def add_stage(self, h: dict, letters: int = 4):
        """Add the stage layers back to front; only the first `letters` floor letters are on the floor yet."""
        self.add(h["back"], h["floor"], h["cones"], h["pools"], *h["doors"], *h["letters"][:letters], h["host"],
                 h["guest"], h["drapes"], h["lamps"], h["src"])

    def world_layers(self, h: dict) -> tuple:
        """What fades slowly during a camera move (far from the caption band) and what fades fast (the floor, which a
        zoom would push into the caption band)."""
        far = VGroup(h["back"], h["lamps"])  # never lower than y 868: stays out of the caption band at any zoom
        near = VGroup(h["floor"], h["drapes"], h["cones"], h["pools"], *[m for m in h["letters"] if m in self.mobjects
                                                                          or any(m in f.get_family() for f in self.mobjects)])
        remember(near)
        return far, near

    # ---------------------------------------------------------------- hook
    def hook_frame(self) -> dict:
        t1 = label("Ճիշտ պատասխանին՝", size=78, weight=900).move_to(P(540, 238))
        t2 = label("բողոքի նամակներ", size=78, weight=900, color=PINK).move_to(P(540, 336))
        h = self.build_stage("Marilyn vos Savant, Parade, 1990 · Tierney, 1991 · վերակազմություն")
        h.update({"t1": t1, "t2": t2})
        return h

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        arrivals = list(h["letters"][4:])
        for m in arrivals:  # waiting above the frame, already in the right drawing order
            m.save_state()
            m.shift(UP * px(1250)).rotate(40 * DEGREES)
        self.add(h["t1"], h["t2"])
        self.add_stage(h, letters=len(h["letters"]))
        self.wait(1 / config.frame_rate)
        h["host"].idle()
        h["guest"].idle()
        self.play_at(T.word("hook", "բողոքի"),
                     LaggedStart(*[m.animate(rate_func=rate_functions.ease_out_cubic).restore() for m in arrivals],
                                 lag_ratio=0.2), run_time=1.0, sfx="thud", sfx_when="end")
        self.play_at(T.word("hook", "բերեց"), h["host"].face_to("surprised", run_time=0.4),
                     h["guest"].face_to("surprised", run_time=0.4), run_time=0.4)
        self.src = h["src"]

    # ---------------------------------------------------------------- letters
    def letters(self):
        T = self.T
        h = self.h
        vl = veil(1080, STAGE_BOTTOM - STAGE_TOP + 4, P(540, (STAGE_TOP + STAGE_BOTTOM) / 2), opacity=0.72)
        page = column_page().shift(RIGHT * px(PAGE_SHIFT[0]) + DOWN * px(PAGE_SHIFT[1])).set_z_index(6)
        tag = pill("վերակազմություն", PANEL, DIM, size=26, weight=750, line=DIM).rotate(4 * DEGREES)
        tag.move_to(P(600, 520)).set_z_index(7)
        self.play_at(T.word("letters", "սյունակագիր"), Transform(self.src, source(
            "vos Savant, 9.09.1990 · Tierney, 21.07.1991 · վերակազմություն")), FadeIn(vl),
                     FadeIn(page, scale=0.6), FadeIn(tag), h["host"].face_to("smile", run_time=0.6),
                     h["guest"].face_to("flat", run_time=0.6), run_time=0.6)
        minis = page[3]
        self.play_at(T.word("letters", "3"), LaggedStart(*[pop(d, 1.18) for d in minis], lag_ratio=0.3), run_time=0.9)
        sw_arrow = arc_arrow(minis[0].get_top() + UP * px(6), minis[1].get_top() + UP * px(6), TEAL, width_px=7,
                             tip_px=22).set_z_index(7)
        self.play_at(T.word("letters", "փոխելն"), Create(sw_arrow), run_time=0.5)
        ck = check_mark(64, TEAL, 13).move_to(minis[2].get_top() + UP * px(46)).set_z_index(7)
        self.play_at(T.word("letters", "շահավետ"), Create(ck), run_time=0.4, sfx="ding", sfx_when="end")
        # the protest letters pile up on the column; many carry a scientific degree
        rain = VGroup(*[letter().rotate(d * DEGREES).move_to(P(x, y)).set_z_index(8) for x, y, d in PAGE_LETTERS])
        for m in rain:
            m.save_state()
            m.shift(UP * px(1300)).rotate(-30 * DEGREES)
        self.play_at(T.word("letters", "Բողոքող"),
                     LaggedStart(*[m.animate(rate_func=rate_functions.ease_out_cubic).restore() for m in rain],
                                 lag_ratio=0.12), run_time=1.3)
        caps = VGroup(*[cap(56).move_to(rain[i].get_corner(UR) + LEFT * px(14) + DOWN * px(4)).set_z_index(9)
                        for i in CAPS])
        self.play_at(T.word("letters", "գիտական"),
                     LaggedStart(*[FadeIn(c, scale=1.6, shift=DOWN * px(16)) for c in caps], lag_ratio=0.12),
                     run_time=1.0)
        # and now you: the story steps away, the spotlight finds the contestant
        story = VGroup(page, rain, caps, sw_arrow, ck, tag)
        guest_cone = h["cones"][2]
        self.play_at(T.word("letters", "Տե՛ս"), story.animate.shift(LEFT * px(700)).set_opacity(0), FadeOut(vl),
                     FadeOut(VGroup(h["t1"], h["t2"]), shift=UP * px(40)),
                     guest_cone.animate.set_fill(opacity=0.34), h["guest"].pose_to("think", face="flat", run_time=0.75),
                     run_time=0.75, rate_func=rate_functions.ease_in_out_sine)
        self.remove(story)
        you = pill("դու", PANEL, INK, size=44, weight=900, line=INK).move_to(P(GUEST_AT[0], 790)).set_z_index(3)
        self.play_at(T.word("letters", "պատասխանը"), FadeIn(you, scale=0.4), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        self.you = you

    # ---------------------------------------------------------------- game: from the stage into the doors
    def game(self):
        T = self.T
        h = self.h
        self.play_at(T.start("game") + 0.03, FadeOut(self.you, scale=0.6),
                     Transform(self.src, source("մտավոր խաղ · Rosenthal, 2008")),
                     h["cones"][2].animate.set_fill(opacity=0.16),
                     h["host"].pose_to("mic", face="talk", run_time=0.5),
                     h["guest"].pose_to("stand", face="smile", run_time=0.5), run_time=0.5)
        s_env = prize(230 / ZOOM, lw=ZOOM).move_to(P(540, S_PRIZE_Y))
        self.play_at(T.word("game", "դրամով"), GrowFromCenter(s_env), h["cones"][0].animate.set_fill(opacity=0.3),
                     run_time=0.5, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("game", "3"), LaggedStart(*[sd.animate(rate_func=there_and_back).shift(UP * px(14))
                                                        for sd in h["doors"]], lag_ratio=0.3), run_time=0.6)
        # the camera pushes in from the stage onto the doors, which become the diagram's doors
        cam = self.camera.frame
        cam.save_state()
        far, near = self.world_layers(h)
        quick = lambda t: min(1.0, t / 0.3)  # noqa: E731

        def fade_far(m, a):
            set_alpha(m, 1 - a)

        def fade_near(m, a):
            set_alpha(m, 1 - quick(a))

        # (no play-level rate_func: it would override the quick fades)
        self.play_at(T.word("game", "Մրցանակը"),
                     cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(1 / ZOOM).move_to(P(*CAM_C)),
                     UpdateFromAlphaFunc(far, fade_far), UpdateFromAlphaFunc(near, fade_near),
                     h["host"].fade_to(0, rate_func=quick), h["guest"].fade_to(0, rate_func=quick),
                     FadeOut(self.src, rate_func=quick), run_time=1.0, sfx="whoosh", sfx_when="mid")
        for person in (h["host"], h["guest"]):
            person.clear_updaters()
        self.remove(far, near, h["host"], h["guest"], *h["doors"], s_env, h["letters"])
        cam.restore()
        d = [Door(i + 1).move_to(P(BIG_X[i], BIG_Y)) for i in range(3)]
        env = prize(230).move_to(P(540, 335))
        self.src = source("մտավոր խաղ · Rosenthal, 2008")
        self.add(*d, env, self.src)
        self.doors = d
        # one prize, three possible places: the envelope visits each door in turn, never three at once
        ghost = soften(prize(120), 0.85).move_to(env)
        self.play(ReplacementTransform(env.copy(), ghost), run_time=0.3)
        chips = []
        for i in range(3):
            tgt = d[i].opening.get_center() + DOWN * px(70)
            self.play(ghost.animate.move_to(tgt), run_time=0.45, rate_func=rate_functions.ease_in_out_sine)
            chip = pill("1/3", PANEL, INK, size=36, weight=900, line=INK).move_to(P(BIG_X[i], 990))
            self.play(FadeIn(chip, shift=UP * px(14)), pop(d[i], 1.05), run_time=0.35)
            self.sfx(f"pluck{i + 1}")
            chips.append(chip)
        self.play(FadeOut(ghost, target_position=env, scale=1.6), run_time=0.45)
        self.chips = VGroup(*chips)
        # two goats behind the other doors
        goats = VGroup(goat(150).move_to(P(255, 335)), goat(150).move_to(P(825, 335)))
        self.play_at(T.word("game", "այծեր"), LaggedStart(*[FadeIn(g, scale=0.4) for g in goats], lag_ratio=0.3),
                     run_time=0.6, rate_func=rate_functions.ease_out_back)
        self.legend = VGroup(env, goats)
        # you pick a door, but it stays shut
        hd = hand(84).move_to(P(BIG_X[0], 462))
        self.ring1 = ring(d[0].opening)
        self.play_at(T.word("game", "Ընտրում"), FadeIn(hd, shift=DOWN * px(60)), Create(self.ring1), run_time=0.5)
        self.hand = hd
        self.play_at(T.word("game", "բայց"), *[Wiggle(m, scale_value=1.02, rotation_angle=0.01 * TAU, n_wiggles=4)
                                                for m in (d[0], self.ring1)], run_time=0.7)

    # ---------------------------------------------------------------- host rules
    def host_rules(self):
        T = self.T
        d = self.doors
        hst = Person(height_px=240, outfit="suit", props=("mic",), pose="point", face="talk").place(P(140, 425))
        kcard = VGroup(card(150, 176, radius_px=16), ic("1F441", 52).move_to(P(0, 0)), prize(96))
        kcard[1].move_to(kcard[0].get_center() + UP * px(42))
        kcard[2].move_to(kcard[0].get_center() + DOWN * px(30))
        kcard.move_to(P(320, 300))
        self.play_at(T.word("host_rules", "Հաղորդավարը"), FadeOut(self.legend, shift=UP * px(40)),
                     FadeOut(self.chips), FadeIn(hst, shift=RIGHT * px(80)), run_time=0.6)
        hst.idle()
        self.play_at(T.word("host_rules", "գիտի"), FadeIn(kcard, scale=0.4), run_time=0.45,
                     rate_func=rate_functions.ease_out_back)
        self.host_g = VGroup(kcard)
        self.host_p = hst
        self.kcard = kcard
        # rule 1: always opens an unchosen door with a goat
        p1 = VGroup(goat(56), label("միշտ բացում է այծով դուռ", size=35, weight=750)).arrange(RIGHT, buff=px(12))
        p1 = VGroup(RoundedRectangle(width=p1.width + px(40), height=px(78), corner_radius=px(22), fill_color=PANEL,
                                     fill_opacity=1, stroke_color=INK, stroke_width=sw(4)), p1)
        p1[1].move_to(p1[0])
        p1.move_to(P(758, 256))
        self.play_at(T.word("host_rules", "բացում"), FadeIn(p1, shift=LEFT * px(30)), run_time=0.45)
        unch = VGroup(*[DashedVMobject(ring(d[i].opening, DIM, 12, 5), num_dashes=40) for i in (1, 2)])
        self.play_at(T.word("host_rules", "չընտրած"), *[Create(u) for u in unch], run_time=0.6)
        # rule 2: always offers the switch
        swap = arc_arrow(P(0, 0), P(70, 0), INK, angle=-0.7 * PI, width_px=5, tip_px=18)
        p2 = VGroup(swap, label("միշտ առաջարկում է փոխել", size=35, weight=750)).arrange(RIGHT, buff=px(14))
        p2 = VGroup(RoundedRectangle(width=p2.width + px(40), height=px(78), corner_radius=px(22), fill_color=PANEL,
                                     fill_opacity=1, stroke_color=INK, stroke_width=sw(4)), p2)
        p2[1].move_to(p2[0])
        p2.move_to(P(758, 352))
        self.play_at(T.word("host_rules", "առաջարկում"), FadeIn(p2, shift=LEFT * px(30)), run_time=0.45)
        offer = arc_arrow(d[0].opening.get_bottom() + DOWN * px(14), d[1].opening.get_bottom() + DOWN * px(14), INK,
                          angle=0.45 * PI, width_px=6, tip_px=24)
        self.play_at(T.word("host_rules", "փոխել"), Create(offer), run_time=0.5)
        # with two goats to choose from: a fair choice
        ghosts = VGroup(soften(prize(110), 0.55), soften(goat(120), 0.55), soften(goat(120), 0.55))
        for i in range(3):
            ghosts[i].move_to(d[i].opening.get_center() + DOWN * px(40))
        self.play_at(T.word("host_rules", "Եթե"), FadeOut(unch), FadeOut(offer),
                     LaggedStart(*[FadeIn(g, scale=0.6) for g in ghosts], lag_ratio=0.25), run_time=0.7)
        start = kcard.get_bottom() + DOWN * px(6)
        branches = VGroup(*[Arrow(start, d[i].opening.get_top() + UP * px(6), buff=0, stroke_color=INK,
                                  stroke_width=sw(6), max_tip_length_to_length_ratio=0.08) for i in (1, 2)])
        self.play_at(T.word("host_rules", "պատահական"), *[GrowArrow(b) for b in branches], run_time=0.6)
        halves = VGroup(*[pill("1/2", PANEL, INK, size=34, weight=900, line=INK).move_to(b.point_from_proportion(0.62))
                          for b in branches])
        self.play_at(T.word("host_rules", "հավասար"), LaggedStart(*[GrowFromCenter(c) for c in halves],
                                                                  lag_ratio=0.3), run_time=0.5)
        self.rules_stuff = VGroup(p1, p2, ghosts, branches, halves)

    # ---------------------------------------------------------------- the choice (5 s to decide)
    def choose(self):
        T = self.T
        d = self.doors
        self.play_at(T.start("choose") + 0.05, FadeOut(self.rules_stuff),
                     Transform(self.src, source("մտավոր խաղ")), run_time=0.5)
        self.play_at(T.word("choose", "1-ին"), pop(self.hand, 1.15), pop(self.ring1, 1.06), run_time=0.5)
        to3 = Arrow(self.kcard.get_right() + RIGHT * px(4), d[2].opening.get_top() + UP * px(8), buff=0,
                    stroke_color=INK, stroke_width=sw(6), max_tip_length_to_length_ratio=0.07)
        self.play_at(T.word("choose", "բացեց"), GrowArrow(to3), run_time=0.4)
        g3 = d[2].put(goat(150), dy=-px(40))
        self.play_at(T.word("choose", "3-րդը"), d[2].swing(1.0), run_time=0.8, rate_func=rate_functions.ease_out_cubic,
                     sfx="swish")
        self.play_at(T.word("choose", "այծ"), pop(g3, 1.2), run_time=0.45)
        self.v3 = veil(BIG_W + 30, BIG_H + 30, d[2].opening.get_center(), opacity=0.62)
        self.play_at(T.word("choose", "Մնում"), FadeOut(to3), FadeOut(self.host_g, shift=LEFT * px(60)),
                     self.host_p.fade_to(0, run_time=0.5), FadeIn(self.v3), run_time=0.5)
        self.host_p.clear_updaters()
        self.remove(self.host_p)
        self.play_at(T.word("choose", "դուռն"), d[0].animate(rate_func=there_and_back).shift(UP * px(26)), run_time=0.4)
        self.play_at(T.word("choose", "2-րդը"), d[1].animate(rate_func=there_and_back).shift(UP * px(26)), run_time=0.4)
        q = label("Մնա՞լ, թե՞ փոխել", size=84, weight=900).move_to(P(540, 262))
        stay = pill("մնալ", PANEL, INK, size=40, weight=850, line=INK).move_to(P(BIG_X[0], 1000))
        switch = pill("փոխել", PANEL, INK, size=40, weight=850, line=INK).move_to(P(BIG_X[1], 1000))
        self.play_at(T.word("choose", "Կմնա՞ս"), FadeIn(q, shift=DOWN * px(20)), FadeIn(stay, shift=UP * px(14)),
                     run_time=0.5)
        self.play_at(T.word("choose", "կփոխես"), FadeIn(switch, shift=UP * px(14)), run_time=0.4)
        # the pause: a quiet timer runs out while the two options take turns; no answer is shown
        left = ValueTracker(1.0)
        tc = P(BIG_X[2], 1000)
        timer_bg = Circle(radius=px(46), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(tc)
        pie_fix = always_redraw(lambda: Sector(radius=px(36), angle=max(1e-3, left.get_value()) * TAU,
                                               start_angle=PI / 2, fill_color=DIM, fill_opacity=1,
                                               stroke_width=0).shift(tc))
        self.play_at(T.word("choose", "Հիմա"), FadeIn(timer_bg), FadeIn(pie_fix), run_time=0.4)
        hold = T.start("three_cases") - 0.15 - self.now
        n = 4
        pulses = []
        for k in range(n):
            tgt = (d[0], self.ring1, self.hand, stay) if k % 2 == 0 else (d[1], switch)
            pulses.append(AnimationGroup(*[m.animate(rate_func=there_and_back).scale(1.04) for m in tgt]))
        self.play(left.animate.set_value(0.0), Succession(*pulses), run_time=hold, rate_func=linear)
        pie_fix.clear_updaters()
        self.choose_stuff = VGroup(q, stay, switch, timer_bg, pie_fix)

    # ---------------------------------------------------------------- the three equally likely cases
    ROW_Y = (425, 665, 905)
    ROW_DX = (185, 345, 505)
    ROW_DOOR = (132, 180)  # door width, height in the case rows
    STAY_X, SWITCH_X = 720, 935
    ARC = -0.36 * PI

    def outcome(self, x: float, y: float, win: bool, prize_icon: bool) -> VGroup:
        """One table cell: what you end up with, and a big check or cross."""
        thing = prize(104) if prize_icon else goat(96)
        mark = check_mark(66, TEAL, 15) if win else cross_mark(54, PINK, 14)
        return VGroup(thing.move_to(P(x - 34, y)), mark.move_to(P(x + 64, y + 22)))

    def three_cases(self):
        T = self.T
        d = self.doors
        RY, DX = self.ROW_Y, self.ROW_DX
        rows = []
        for r in range(3):
            row_doors = VGroup(*[Door(i + 1, *self.ROW_DOOR, line_px=4.5).move_to(P(DX[i], RY[r] + 20))
                                 for i in range(3)])
            frame = RoundedRectangle(width=px(1044), height=px(230), corner_radius=px(24), stroke_color=FAINT,
                                     stroke_width=sw(4), fill_opacity=0).move_to(P(540, RY[r]))
            rows.append({"doors": row_doors, "frame": frame})
        self.rows = rows
        # the big doors shrink into the first row; door 3 shuts again
        self.play_at(T.start("three_cases") + 0.03, FadeOut(self.choose_stuff), FadeOut(self.hand), FadeOut(self.ring1),
                     d[2].slot.animate.set_opacity(0), d[2].swing(0.0), FadeOut(self.v3), run_time=0.35)
        d[2].slot.remove(*d[2].slot.submobjects)
        self.play(*[ReplacementTransform(d[i], rows[0]["doors"][i]) for i in range(3)], Create(rows[0]["frame"]),
                  run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        self.sfx("whoosh", at=self.now - 0.3)
        self.remove(*d, self.hand, self.ring1)
        self.play_at(T.word("three_cases", "3"), *[TransformFromCopy(rows[0]["doors"], rows[r]["doors"]) for r in (1, 2)],
                     *[Create(rows[r]["frame"]) for r in (1, 2)], run_time=0.45)
        thirds = VGroup(*[pill("1/3", PANEL, INK, size=36, weight=900, line=INK).move_to(P(60, RY[r] + 20))
                          for r in range(3)])
        self.play_at(T.word("three_cases", "հավասարահավանական"),
                     LaggedStart(*[FadeIn(c, shift=RIGHT * px(16)) for c in thirds], lag_ratio=0.3), run_time=0.7)
        rings = VGroup(*[ring(rows[r]["doors"][0].opening, INK, 8, 6) for r in range(3)])
        self.play_at(T.word("three_cases", "ընտրում"), LaggedStart(*[Create(x) for x in rings], lag_ratio=0.25),
                     run_time=0.7)
        self.thirds, self.rings = thirds, rings
        # what stands behind the doors in each case (prize behind door r+1)
        contents = []
        for r in range(3):
            row = []
            for i in range(3):
                m = prize(96) if i == r else goat(88)
                row.append(rows[r]["doors"][i].put(m, dy=px(8)))
            contents.append(row)
        self.contents = contents
        veils = [veil(1060, 238, P(540, RY[r])) for r in range(3)]
        # case 1: the prize is behind your door
        self.play_at(T.word("three_cases", "Եթե"), FadeIn(veils[1]), FadeIn(veils[2]), run_time=0.2)
        self.play_at(T.word("three_cases", "մրցանակն"), *[dr.xray(run_time=0.4) for dr in rows[0]["doors"]],
                     run_time=0.4)
        self.play_at(T.word("three_cases", "այնտեղ"), pop(contents[0][0], 1.3), run_time=0.35)
        sw_head = label("փոխել", size=44, weight=900).move_to(P(self.SWITCH_X, 280))
        halves = VGroup(*[label("1/2", size=32, weight=900).move_to(rows[0]["doors"][i].opening.get_bottom()
                                                                    + UP * px(24) + RIGHT * px(18)) for i in (1, 2)])
        self.play_at(T.word("three_cases", "փոխելիս"), FadeIn(sw_head), rows[0]["doors"][1].swing(1.0),
                     rows[0]["doors"][2].swing(1.0), FadeIn(halves), run_time=0.5)
        r0 = rows[0]["doors"]
        a0 = arc_arrow(r0[0].opening.get_top() + UP * px(4), (r0[1].opening.get_top() + r0[2].opening.get_top()) / 2
                       + UP * px(4), PINK, angle=self.ARC, width_px=7, tip_px=26)
        out0 = self.outcome(self.SWITCH_X, RY[0], False, False)
        self.play_at(T.word("three_cases", "պարտվում"), Create(a0), FadeIn(out0[0], scale=0.5), Create(out0[1]),
                     run_time=0.5)
        # cases 2 and 3: the prize is behind another door, so the host has one legal goat to open
        self.play_at(T.word("three_cases", "մրցանակը"), FadeOut(veils[1]), FadeOut(veils[2]), FadeIn(veils[0]),
                     *[dr.xray(run_time=0.6) for r in (1, 2) for dr in rows[r]["doors"]], run_time=0.6)
        self.play_at(T.word("three_cases", "բացում"), rows[1]["doors"][2].swing(1.0), rows[2]["doors"][1].swing(1.0),
                     run_time=0.6)
        self.play_at(T.word("three_cases", "այծով"), pop(contents[1][2], 1.25), pop(contents[2][1], 1.25), run_time=0.4)
        arrows = {}
        for r, tgt in ((1, 1), (2, 2)):
            rd = rows[r]["doors"]
            arrows[r] = arc_arrow(rd[0].opening.get_top() + UP * px(4), rd[tgt].opening.get_top() + UP * px(4), TEAL,
                                  angle=self.ARC, width_px=7, tip_px=26)
        self.play_at(T.word("three_cases", "Փոխելիս"), Create(arrows[1]), Create(arrows[2]), run_time=0.5)
        outs = {}
        for r in (1, 2):
            outs[r] = self.outcome(self.SWITCH_X, RY[r], True, True)
        self.play_at(T.word("three_cases", "շահում"), FadeOut(veils[0]),
                     LaggedStart(*[AnimationGroup(FadeIn(outs[r][0], scale=0.5), Create(outs[r][1])) for r in (1, 2)],
                                 lag_ratio=0.3), run_time=0.6, sfx="ding", sfx_when="end")
        self.arrows = {0: a0, 1: arrows[1], 2: arrows[2]}
        self.outs = {0: out0, 1: outs[1], 2: outs[2]}
        self.sw_head, self.halves = sw_head, halves

    # ---------------------------------------------------------------- count: 2/3 against 1/3
    def count(self):
        T = self.T
        RY = self.ROW_Y
        rows = self.rows
        self.play_at(T.word("count", "2-ում"), *[rows[r]["frame"].animate.set_stroke(INK, width=sw(6)) for r in (1, 2)],
                     run_time=0.5)
        wrong = VGroup(*[ring(rows[r]["doors"][0].opening, PINK, 8, 7) for r in (1, 2)])
        self.play_at(T.word("count", "սխալ"), *[Create(w) for w in wrong], run_time=0.5)
        self.play_at(T.word("count", "փրկում"), *[self.arrows[r].animate.set_stroke(width=sw(10)) for r in (1, 2)],
                     *[pop(self.outs[r][0], 1.2) for r in (1, 2)], run_time=0.6)
        # 2/3 for switching: the two teal checks drop into the total
        tot_y = 1084
        two3 = label("2/3", size=78, weight=900, color=TEAL).move_to(P(self.SWITCH_X, tot_y))
        line_ = Line(P(610, 1032), P(1050, 1032), stroke_color=FAINT, stroke_width=sw(4))
        flies = [self.outs[r][1].copy() for r in (1, 2)]
        self.play_at(T.word("count", "2/3"), Create(line_), *[f.animate.move_to(two3) for f in flies], run_time=0.5)
        self.remove(*flies)
        self.play(FadeIn(two3, scale=1.4), run_time=0.3)
        self.sfx("chime")
        # 1/3 for staying: the stay column fills in
        st_head = label("մնալ", size=44, weight=900).move_to(P(self.STAY_X, 280))
        stay_cells = VGroup(self.outcome(self.STAY_X, RY[0], True, True),
                            *[self.outcome(self.STAY_X, RY[r], False, False) for r in (1, 2)])
        self.play_at(T.word("count", "մնալիս"), FadeIn(st_head),
                     LaggedStart(*[FadeIn(c, shift=LEFT * px(16)) for c in stay_cells], lag_ratio=0.25), run_time=0.7)
        one3 = label("1/3", size=78, weight=900).move_to(P(self.STAY_X, tot_y))
        fly = stay_cells[0][1].copy()
        self.play_at(T.word("count", "1/3"), fly.animate.move_to(one3), run_time=0.4)
        self.remove(fly)
        scr = label("Մնալ՝ 1/3 · փոխել՝ 2/3", size=52, weight=900).move_to(P(540, 196))
        self.play(FadeIn(one3, scale=1.4), FadeIn(scr, shift=DOWN * px(16)), run_time=0.35)
        # doubled
        x2 = label("×2", size=44, weight=900, color=TEAL).move_to(P((self.STAY_X + self.SWITCH_X) / 2 + 4, tot_y - 4))
        self.play_at(T.word("count", "կրկնապատկվեց"), FadeIn(x2, scale=0.5), pop(two3, 1.25), run_time=0.6)
        # count the winning arrows (the pause)
        a0 = self.arrows[0]
        a0_dim = a0.copy()
        a0_dim.set_stroke(opacity=0.25, family=False)
        a0_dim.get_tip().set_fill(opacity=0.25)
        self.play_at(T.word("count", "Հաշվի՛ր"), Transform(a0, a0_dim), run_time=0.4)
        badges = []
        for k, r in enumerate((1, 2)):
            b = VGroup(Circle(radius=px(27), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)),
                       label(str(k + 1), size=36, weight=900, color=PANEL))
            b.move_to(self.arrows[r].point_from_proportion(0.5))
            badges.append(b)
        self.play_at(T.word("count", "շահող"), GrowFromCenter(badges[0]), pop(self.arrows[1], 1.08), run_time=0.45)
        self.play(GrowFromCenter(badges[1]), pop(self.arrows[2], 1.08), run_time=0.45)
        self.play(pop(two3, 1.15), run_time=0.6)
        self.wait(0.6)
        self.play(pop(stay_cells[0][1], 1.3), pop(one3, 1.15), run_time=0.6)
        self.table = VGroup(*[rows[r]["doors"] for r in range(3)], *[rows[r]["frame"] for r in range(3)], self.thirds,
                            self.rings, wrong, *self.arrows.values(), *self.outs.values(), self.sw_head, self.halves,
                            st_head, stay_cells, two3, one3, line_, x2, scr, *badges)

    # ---------------------------------------------------------------- doubt: a host who does not know
    def mini_case(self, prize_at: int, opens: int, at: np.ndarray) -> dict:
        """Three tiny see-through doors: prize behind door prize_at, the random host opens door `opens`."""
        frame = RoundedRectangle(width=px(350), height=px(178), corner_radius=px(20), stroke_color=FAINT,
                                 stroke_width=sw(4), fill_color=PANEL, fill_opacity=1).move_to(at)
        doors = VGroup()
        for i in range(3):
            dr = Door(i + 1, 78, 118, line_px=3.5).move_to(at + RIGHT * px(100 * (i - 1)))
            dr.put(prize(52) if i + 1 == prize_at else goat(48), dy=px(4))
            dr.see_through = 0.16
            dr.leaf.become(dr.leaf_at(0.0))
            doors.add(dr)
        rg = ring(doors[0].opening, INK, 6, 5)
        return {"frame": frame, "doors": doors, "ring": rg, "opens": opens, "prize": prize_at,
                "group": VGroup(frame, doors, rg)}

    def doubt(self):
        T = self.T
        self.play_at(T.word("doubt", "Բայց"), FadeOut(self.table, shift=UP * px(40)), run_time=0.45)
        gt = goat(300).move_to(P(500, 600))
        qm = label("?", size=200, weight=900, color=PINK).move_to(P(780, 470))
        self.play_at(T.word("doubt", "այծ"), FadeIn(gt, scale=0.5), run_time=0.45, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("doubt", "մի՞շտ"), FadeIn(qm, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        # a new host: no knowledge card
        nh = Person(height_px=320, outfit="suit", props=("mic",), pose="shrug", face="worried").place(P(450, 760))
        bub = VGroup(Circle(radius=px(62), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                     label("?", size=84, weight=900, color=PINK)).move_to(P(680, 400))
        dots_ = VGroup(*[dot(r, PANEL, INK, 4).move_to(P(x, y)) for r, x, y in ((10, 590, 468), (6, 562, 494))])
        self.play_at(T.word("doubt", "հաղորդավարը"), FadeOut(gt, shift=LEFT * px(60)), FadeOut(qm, target_position=bub[1]),
                     FadeIn(bub, scale=0.6), FadeIn(nh, shift=RIGHT * px(40)), FadeIn(dots_), run_time=0.6)
        nh.idle()
        nolab = label("չգիտի", size=46, weight=900, color=PINK).move_to(P(450, 815))
        self.play_at(T.word("doubt", "չգիտի"), FadeIn(nolab, shift=UP * px(14)), nh.face_to("surprised", run_time=0.4),
                     run_time=0.4)
        # shrink into the corner, the thought bubble with him
        k = 130 / 320
        corner = np.array(P(100, 335))
        bd = VGroup(bub, dots_)
        bd_target = corner + (bd.get_center() - np.array(P(450, 760))) * k
        self.play_at(T.word("doubt", "քո"), nh.move_to_size(corner, 130, run_time=0.6),
                     bd.animate.scale(k).move_to(bd_target), FadeOut(nolab), run_time=0.6)
        nh_g = VGroup(bub, dots_)
        # every random opening, prize reveals included: rows = where the prize is, columns = which door opens
        cols = (330, 760)
        rys = (440, 646, 852)
        cases = []
        for r in range(3):
            for c in range(2):
                cases.append(self.mini_case(r + 1, c + 2, P(cols[c], rys[r])))
        self.play_at(T.word("doubt", "մեկը"), LaggedStart(*[FadeIn(k["group"], shift=UP * px(14)) for k in cases],
                                                          lag_ratio=0.12), run_time=0.7)
        self.play_at(T.word("doubt", "բացում"), LaggedStart(*[k["doors"][k["opens"] - 1].swing(1.0) for k in cases],
                                                            lag_ratio=0.12), run_time=0.8)
        # keep only the openings that happen to show a goat
        out = [k for k in cases if k["opens"] == k["prize"]]
        keep = [k for k in cases if k["opens"] != k["prize"]]
        xs = VGroup(*[cross_mark(120, PINK, 14).move_to(k["frame"]) for k in out])
        self.play_at(T.word("doubt", "պատահմամբ"), *[pop(k["doors"][k["opens"] - 1].slot, 1.4) for k in out],
                     run_time=0.5)
        self.play_at(T.word("doubt", "այծ", 1), *[Create(x) for x in xs], run_time=0.45, sfx="thud", sfx_when="end")
        self.play(*[FadeOut(VGroup(k["group"], x)) for k, x in zip(out, xs)], run_time=0.4)
        # sort what is left: the prize behind your door (stay wins) or behind the other shut door (switch wins)
        st_h = label("մնալ", size=42, weight=850).move_to(P(300, 360))
        sw_h = label("փոխել", size=42, weight=850).move_to(P(780, 360))
        moves, marks = [], []
        stay_k = [k for k in keep if k["prize"] == 1]
        sw_k = [k for k in keep if k["prize"] != 1]
        for j, k in enumerate(stay_k):
            moves.append(k["group"].animate.move_to(P(300, 520 + 210 * j)))
        for j, k in enumerate(sw_k):
            moves.append(k["group"].animate.move_to(P(780, 520 + 210 * j)))
        self.play_at(T.word("doubt", "մնում"), *moves, FadeIn(st_h), FadeIn(sw_h), run_time=0.6,
                     rate_func=rate_functions.ease_in_out_sine)
        for k in keep:
            win = k["doors"][k["prize"] - 1]
            marks.append(ring(win.opening, TEAL, 6, 6))
        halves = VGroup(label("1/2", size=64, weight=900, color=TEAL).move_to(P(300, 905)),
                        label("1/2", size=64, weight=900, color=TEAL).move_to(P(780, 905)))
        self.play_at(T.word("doubt", "1/2"), *[Create(m) for m in marks], FadeIn(halves[0], scale=1.3), run_time=0.5)
        scr = VGroup(label("Պատահական բացում, այծ է երևում՝", size=44, weight=850).move_to(P(540, 1030)),
                     label("1/2 ու 1/2", size=44, weight=900, color=TEAL).move_to(P(540, 1090)))
        self.play_at(T.word("doubt", "1/2", 1), FadeIn(halves[1], scale=1.3), FadeIn(scr, shift=UP * px(12)),
                     run_time=0.5)
        grid = VGroup(*[k["group"] for k in keep], *marks, st_h, sw_h, halves, scr, nh_g)
        # same goat, other rule: the two hosts side by side
        self.play_at(T.word("doubt", "Նույն"), FadeOut(grid, shift=DOWN * px(30)), nh.fade_to(0, run_time=0.45),
                     run_time=0.45)
        nh.clear_updaters()
        self.remove(nh)
        g0 = goat(120).move_to(P(540, 250))
        panels = {}
        for side, cx, knows in (("L", 280, True), ("R", 800, False)):
            hh = Person(height_px=200, outfit="suit", props=("mic",), pose="point" if knows else "shrug",
                        face="smile" if knows else "worried").place(P(cx - 80, 540))
            if knows:
                badge = self.kcard.copy().scale(0.8).move_to(P(cx + 90, 440))
                word = label("գիտի", size=40, weight=900, color=TEAL).move_to(P(cx, 585))
                vals = (1 / 3, 2 / 3)
                txt = ("1/3", "2/3")
            else:
                badge = VGroup(Circle(radius=px(46), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                      stroke_width=sw(5)),
                               label("?", size=62, weight=900, color=PINK)).move_to(P(cx + 90, 410))
                word = label("չգիտի", size=40, weight=900, color=PINK).move_to(P(cx, 585))
                vals = (1 / 2, 1 / 2)
                txt = ("1/2", "1/2")
            base_y, scale_ = 1000, 420
            bars, nums, names = VGroup(), VGroup(), VGroup()
            for j, (v, t, nm) in enumerate(zip(vals, txt, ("մնալ", "փոխել"))):
                bx = cx + (j - 0.5) * 170
                b = Rectangle(width=px(118), height=px(v * scale_), fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                              stroke_width=sw(4)).move_to(P(bx, base_y - v * scale_ / 2))
                bars.add(b)
                nums.add(label(t, size=46, weight=900).move_to(P(bx, base_y - v * scale_ - 34)))
                names.add(label(nm, size=32, weight=750, color=DIM).move_to(P(bx, base_y + 30)))
            axis = Line(P(cx - 200, base_y), P(cx + 200, base_y), stroke_color=INK, stroke_width=sw(4))
            panels[side] = {"head": VGroup(hh, badge, word), "bars": bars, "nums": nums, "names": names, "axis": axis,
                            "all": VGroup(hh, badge, word, bars, nums, names, axis)}
        L, R = panels["L"], panels["R"]
        self.play(FadeIn(g0, scale=0.6), FadeIn(L["head"], shift=UP * px(20)), Create(L["axis"]), FadeIn(L["names"]),
                  *[GrowFromEdge(b, DOWN) for b in L["bars"]], FadeIn(L["nums"]), run_time=0.7)
        L["head"][0].idle()
        self.play_at(T.word("doubt", "ուրիշ"), FadeIn(R["head"], shift=UP * px(20)), Create(R["axis"]),
                     FadeIn(R["names"]), *[GrowFromEdge(b, DOWN) for b in R["bars"]], FadeIn(R["nums"]), run_time=0.7)
        R["head"][0].idle()
        # our game: the host knows, so switching helps
        vr = veil(500, 860, P(800, 690), opacity=0.7)
        win_ring = ring(VGroup(L["bars"][1], L["nums"][1]), TEAL, 14, 8)
        self.play_at(T.word("doubt", "Մեր"), FadeIn(vr), Create(win_ring), run_time=0.5)
        persons = [L["head"][0], R["head"][0]]
        rest = VGroup(g0, *[m for m in L["all"] if m is not persons[0]], *[m for m in R["all"] if m is not persons[1]],
                      vr, win_ring)
        self.stage_payoff(rest, persons)

    # ---------------------------------------------------------------- back on the stage: the switch pays off
    def stage_payoff(self, rest: VGroup, persons: list):
        """Pull out from the doors to the stage: the informed host shows his card, the contestant switches to door 2
        (one game; 2/3 is a chance, said by the chip) and wins; then the stage stays for the takeaway."""
        T = self.T
        self.play_at(T.word("doubt", "օգնում"), FadeOut(rest), FadeOut(self.src), *[p.fade_to(0, run_time=0.25)
                                                                                    for p in persons], run_time=0.25)
        for p in persons:
            p.clear_updaters()
        self.remove(*persons)
        h = self.build_stage("մտավոր խաղ · Rosenthal, 2008")
        doors = h["doors"]
        g3 = doors[2].put(goat(150 / ZOOM, line_px=4.5 / ZOOM), dy=-px(40 / ZOOM))
        doors[2].leaf.become(doors[2].leaf_at(1.0))
        doors[2].openness = 1.0
        win = doors[1].put(prize(110 / ZOOM, lw=ZOOM), dy=-px(30 / ZOOM))
        h["host"].pose = dict(POSES_["mic_card"])
        h["host"].refresh()
        h["guest"].place(P(S_DOOR_X[0], GUEST_AT[1]))
        h["guest"].pose = dict(POSES_["think"])
        h["guest"].face = dict(FACES_["flat"])
        h["guest"].refresh()
        self.add_stage(h, letters=0)
        self.remove(h["src"])
        far, near = self.world_layers(h)
        people = (h["host"], h["guest"])
        for m in (far, near):
            set_alpha(m, 0.0)
        for p in people:
            p.alpha = 0.0
            p.refresh()
        cam = self.camera.frame
        cam.save_state()
        cam.scale(1 / ZOOM).move_to(P(*CAM_C))
        self.play(*[FadeIn(dr) for dr in doors], UpdateFromAlphaFunc(far, lambda m, a: set_alpha(m, a)), run_time=0.3)
        late = lambda t: max(0.0, (t - 0.72) / 0.28)  # noqa: E731  (the floor and people come in once above the captions)
        self.src = h["src"]
        self.play(cam.animate(rate_func=rate_functions.ease_in_out_sine).restore(),
                  UpdateFromAlphaFunc(near, lambda m, a: set_alpha(m, late(a))),
                  *[p.fade_to(1, rate_func=late) for p in people], FadeIn(self.src, rate_func=late), run_time=0.85)
        self.sfx("whoosh", at=self.now - 0.42)
        for p in people:
            p.idle()
        hst, guest = people
        self.play_at(T.word("doubt", "իմանալով"), hst.pose_to("point_card", face="talk", run_time=0.5),
                     hst.show_prop("card", 1.0, run_time=0.5), run_time=0.5)
        chance = pill("2/3", TEAL, PANEL, size=38, weight=900).move_to(P(S_DOOR_X[1], 640))
        self.play_at(T.word("doubt", "դուռը"), guest.walk_to(P(S_DOOR_X[1] + 6, GUEST_AT[1]), run_time=1.0),
                     FadeIn(chance, shift=DOWN * px(10)), run_time=1.0)
        self.play(doors[1].swing(1.0), guest.pose_to("stand", face="surprised", run_time=0.6), run_time=0.6,
                  rate_func=rate_functions.ease_out_cubic)
        self.sfx("ding")
        self.play(guest.pose_to("cheer", face="grin", run_time=0.5), hst.face_to("grin", run_time=0.5), run_time=0.5)
        self.stage = {"h": h, "g3": g3, "win": win, "chance": chance}

    # ---------------------------------------------------------------- takeaway and loop (on the stage)
    def takeaway(self):
        T = self.T
        st = self.stage
        h = st["h"]
        doors, hst, guest = h["doors"], h["host"], h["guest"]
        # back to the moment of choice: door 2 shuts again, two doors left
        mid = P((S_DOOR_X[0] + S_DOOR_X[1]) / 2, GUEST_AT[1])
        self.play_at(T.word("takeaway", "Հաջորդ"), doors[1].swing(0.0), FadeOut(st["chance"]),
                     guest.pose_to("stand", face="flat", run_time=0.5), hst.pose_to("mic_card", face="smile", run_time=0.5),
                     run_time=0.5)
        self.play(guest.walk_to(mid, steps=2, run_time=0.6), run_time=0.6)
        qs = VGroup(*[pill("1/2 ?", PANEL, DIM, size=34, weight=900, line=DIM).move_to(P(S_DOOR_X[i], 640)) for i in (0, 1)])
        self.play_at(T.word("takeaway", "2"), LaggedStart(*[FadeIn(q, shift=DOWN * px(10)) for q in qs], lag_ratio=0.3),
                     guest.pose_to("think", run_time=0.5), run_time=0.5)
        self.play_at(T.word("takeaway", "հավասար"), *[pop(q, 1.15) for q in qs], guest.pose_to("shrug", face="worried",
                                                                                            run_time=0.5), run_time=0.5)
        # ask how the door was opened: the host, his card up, points at door 3
        r3 = ring(doors[2].opening, INK, 6, 5)
        self.play_at(T.word("takeaway", "հարցրո՛ւ"), FadeOut(qs), hst.pose_to("point_card", face="talk", run_time=0.6),
                     Create(r3), run_time=0.6)
        ttl = label("Ինչպե՞ս բացվեց դուռը", size=70, weight=900).move_to(P(540, 262))
        brush = brush_stroke(ttl.width + px(50), ttl.height * 0.72, MINT).move_to(ttl.get_center() + DOWN * px(10))
        brush.set_z_index(-1)
        self.play_at(T.word("takeaway", "ինչպե՞ս"), FadeIn(brush, scale=0.7), Write(ttl), run_time=0.5)
        self.play_at(T.word("takeaway", "բացվեց"), doors[2].swing(0.45, rate_func=there_and_back), run_time=0.9)
        doors[2].openness = 1.0
        # back to the first frame for the loop (the stage stays; doors shut, people back, title and letters return),
        # while Remotion plays the end card over it
        first = self.hook_frame()
        letters = first["letters"][:4]
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(ttl, brush, r3)), FadeIn(VGroup(first["t1"], first["t2"])),
                     doors[2].swing(0.0), guest.walk_to(P(*GUEST_AT), steps=2, run_time=0.8),
                     hst.pose_to("stand", face="smile", run_time=0.8), hst.show_prop("card", 0.0, run_time=0.8),
                     FadeIn(letters), Transform(self.src, first["src"]), run_time=0.8)
        self.play(guest.pose_to("stand", face="smile", run_time=0.4), run_time=0.4)

    BEATS = ["hook", "letters", "game", "host_rules", "choose", "three_cases", "count", "doubt", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
