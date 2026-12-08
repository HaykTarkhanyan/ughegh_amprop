"""Fear's two roads Short (03_shorts/fear_two_roads): the picture, timed from fear_two_roads/build/timeline.json
(DECISIONS #42, #44). Fifth of five Shorts from chapter 1 of "The Idiot Brain": the dressing gown that looks like a man
with an axe.

Two places. The bedroom at night (a door, the gown on its hook, the person in bed, the lamp) opens and closes the video.
The city inside the head is the diagram (Burnett's metaphor, drawn as a schematic map): the main station (thalamus),
the siren tower (amygdala), the taxi rank (hypothalamus), the detective's office (cortex), a short road and a long one.
Facts and their checks: fear_two_roads/FACTS.md and PLAN.md. Everything is drawn here; no photographs.

Colours (one meaning each): pink = the alarm and the short road; teal = the calm second look and the long road;
yellow = the signal itself (the tram, the taxis, the dot on the ruler) and the highlighter; mint = the dressing gown;
grey = the web of other roads. The ink card is the night.

Camera: pushes into the head, onto the siren and into the office for the acting moments; a cream strip that follows the
camera keeps the caption band (screen y 1184 and below) empty at any zoom.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py fear_two_roads-preview -- uv run manim --disable_caching -o fear_two_roads_preview scenes/fear_two_roads.py FearTwoRoads
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py fear_two_roads-final -- uv run manim --disable_caching -o fear_two_roads scenes/fear_two_roads.py FearTwoRoads
Runtime (measured 2026-12-07, one core): the 30 fps preview about 10.5 min, a 15 fps try about 4.5 min; plus the wait for the lock.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import HEAD_R, Head, Person  # noqa: E402

RUNTIME = "540x960 preview at 30 fps with the voice: about 10.5 min on the laptop (2026-12-07); 15 fps try: about 4.5 min"
SRC_Y = 352
BAND_TOP = 1184  # the caption band starts here (screen px); nothing may show below it


def mix(a, b, t: float) -> ManimColor:
    return interpolate_color(ManimColor(a), ManimColor(b), float(np.clip(t, 0.0, 1.0)))


WALL_N = mix(INK, DIM, 0.2)  # the wall at night
SHADE = mix(INK, "#000000", 0.5)  # the figure on the door: denser than the night wall
WOOD_N, WOOD_D = mix(INK, DIM, 0.5), mix(FAINT, DIM, 0.3)
GREY = mix(FAINT, DIM, 0.45)
ROAD = mix(FAINT, DIM, 0.25)


# ---------------------------------------------------------------- small helpers
def pill(text: str, fill, ink=INK, size: float = 30, weight: int = 750, line=None, pad: tuple = (36, 26)) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(pad[0]), height=t.height + px(pad[1]), corner_radius=px(20),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def chip(text: str, size: float = 36, at: tuple | None = None, fill=PANEL, ink=INK) -> VGroup:
    """A name on a white chip (the names of the brain's parts)."""
    c = pill(text, fill, ink, size=size, weight=900, line=INK, pad=(30, 20))
    if at:
        c.move_to(P(*at))
    return c


def source(text: str) -> VGroup:
    return label(text, size=26, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def limb(points, color, width: float, line: float = 5.0, outline=INK, alpha: float = 1.0) -> VGroup:
    """A thick rounded line with an ink outline (widths are Manim stroke widths)."""
    out = VMobject(stroke_color=outline, stroke_width=width + 2 * line, stroke_opacity=alpha)
    fill = VMobject(stroke_color=color, stroke_width=width, stroke_opacity=alpha)
    for m in (out, fill):
        m.set_points_as_corners(points)
        m.joint_type = LineJointType.ROUND
        m.cap_style = CapStyleType.ROUND
    return VGroup(out, fill)


def stroke_path(points, color, width: float, alpha: float = 1.0, smooth: bool = False) -> VMobject:
    m = VMobject(stroke_color=color, stroke_width=width, stroke_opacity=alpha)
    if smooth:
        m.set_points_smoothly(points)
    else:
        m.set_points_as_corners(points)
    m.joint_type = LineJointType.ROUND
    m.cap_style = CapStyleType.ROUND
    return m


def blob(points, fill, line=INK, width: float = 5.0, alpha: float = 1.0) -> VMobject:
    """A closed smooth shape through the points."""
    m = VMobject(fill_color=fill, fill_opacity=alpha, stroke_color=line, stroke_width=sw(width), stroke_opacity=alpha)
    pts = list(points)
    m.set_points_smoothly(pts + pts[:1])
    return m


def hilite(m: Mobject, color=YELLOW, pad: float = 22) -> VMobject:
    r = brush_stroke(m.width + px(2 * pad), m.height * 0.92, color).move_to(m.get_center() + DOWN * px(4))
    r.set_z_index(m.z_index - 1)
    return r


def cam_center(world: tuple, screen: tuple, s: float) -> np.ndarray:
    """Camera centre that shows the Remotion-px point `world` at screen position `screen` at frame scale s."""
    return P(world[0] + s * (540 - screen[0]), world[1] + s * (960 - screen[1]))


def heart_shape(size: float, color=PINK, line=INK, width: float = 4.0) -> VMobject:
    """A heart (px wide), centred on ORIGIN."""
    ts = np.linspace(0, TAU, 40, endpoint=False)
    pts = [np.array([16 * np.sin(t) ** 3, 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t), 0.0])
           for t in ts]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=line, stroke_width=sw(width))
    m.set_points_as_corners(pts + pts[:1])
    m.joint_type = LineJointType.ROUND
    m.scale(px(size) / m.width).move_to(ORIGIN)
    return m


# ---------------------------------------------------------------- the person: a Person with a bigger head
class Big(Person):
    """characters.Person with a head HS times bigger, so the face reads on a phone. The big head is drawn through the
    Person's `over` hook, on top of everything (it covers the small one). Props drawn here: 'hat' and 'lens' (the
    detective), 'towel'."""

    HS = 1.7

    def __init__(self, extras: tuple = (), **kw):
        self.extras = tuple(extras)
        super().__init__(**kw)
        self.over.append(Big._big_head)
        self.refresh()

    def refresh(self) -> "Person":
        """Swap the drawing in (no become(): it keeps caps, joints and layers, and is quicker)."""
        g = self._build()
        if self.z:
            g.set_z_index(self.z)
        self.submobjects = list(g.submobjects)
        return self

    def head_point(self) -> np.ndarray:
        j = self._joints()
        return self._P(j["neck"] + j["head_axis"] * (HEAD_R * self.HS + 6.0))

    def _big_head(self, j: dict) -> VGroup:
        k0, hs = self.k, self.HS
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
            for name in self.extras:
                big.add(self._extra(name, j, hc, ha, hp))
        finally:
            self.k = k0
        return big

    def _extra(self, name: str, j: dict, hc, ha, hp) -> VGroup:
        """Drawn in the enlarged head's units (self.k is k0 * HS here)."""
        k = self.k
        if name == "hat":  # a detective's hat: a brim and a dented crown
            brim = Ellipse(width=px(124 * k), height=px(26 * k), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(4 * k / self.HS)).move_to(self._P(hc + ha * 30))
            crown = Polygon(self._P(hc + ha * 32 - hp * 40), self._P(hc + ha * 70 - hp * 34), self._P(hc + ha * 62),
                            self._P(hc + ha * 70 + hp * 34), self._P(hc + ha * 32 + hp * 40), fill_color=DIM, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4 * k / self.HS))
            crown.round_corners(radius=px(7 * k))
            band = Line(self._P(hc + ha * 38 - hp * 39), self._P(hc + ha * 38 + hp * 39), stroke_color=INK,
                        stroke_width=sw(7 * k / self.HS))
            return VGroup(crown, band, brim)
        if name == "lens":  # a magnifying glass in the viewer's-right hand
            k0 = k / self.HS
            hand = j["r_hand"] / self.HS
            d = (j["r_hand"] - j["r_el"])
            d = d / np.linalg.norm(d)
            c = hand + d * 30
            handle = stroke_path([self._P(hand - d * 4), self._P(hand + d * 12)], INK, sw(9 * k0))
            glass = Circle(radius=px(19 * k), fill_color=PANEL, fill_opacity=0.55, stroke_color=INK,
                           stroke_width=sw(6 * k0)).move_to(self._P(c))
            return VGroup(handle, glass)
        if name == "towel":  # a kitchen towel in the viewer's-right hand
            k0 = k / self.HS
            hand = j["r_hand"] / self.HS
            tw = Polygon(self._P(hand + np.array([-6, 4])), self._P(hand + np.array([10, 6])),
                         self._P(hand + np.array([20, -34])), self._P(hand + np.array([-2, -38])), fill_color=PANEL,
                         fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k0))
            stripe = Line(self._P(hand + np.array([1, -24])), self._P(hand + np.array([17, -22])), stroke_color=TEAL,
                          stroke_width=sw(5 * k0))
            return VGroup(tw, stripe)
        raise ValueError(name)


# ---------------------------------------------------------------- the bedroom with the door and the gown
X0, X1, Y0, Y1 = 70, 1010, 396, 956
FLOOR = 900
DOOR = (404, 444, 696, 900)  # the door leaf: x0, y0, x1, y1
GOWN_X = 550
PERSON_AT = (212, 1000)  # the feet of the person sitting in bed (hidden by the bed)


def room_shell(light: float) -> VGroup:
    """The bedroom card without the gown and the person: wall, floor, door, window, bed frame, wall lamp. light: 0 night,
    1 the lamp is on."""

    def c2(night, day):
        return mix(night, day, light)

    wall = c2(WALL_N, PANEL)
    wood = c2(WOOD_N, WOOD_D)
    g = VGroup()
    g.add(RoundedRectangle(width=px(X1 - X0), height=px(Y1 - Y0), corner_radius=px(30), fill_color=wall, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(6)).move_to(P((X0 + X1) / 2, (Y0 + Y1) / 2)))
    pts = [(X0 + 3, FLOOR), (X1 - 3, FLOOR)]
    pts += [(X1 - 30 + 27 * np.cos(a), Y1 - 30 + 27 * np.sin(a)) for a in np.linspace(0, PI / 2, 7)]
    pts += [(X0 + 30 + 27 * np.cos(a), Y1 - 30 + 27 * np.sin(a)) for a in np.linspace(PI / 2, PI, 7)]
    g.add(Polygon(*[P(x, y) for x, y in pts], fill_color=c2(mix(INK, DIM, 0.36), FAINT), fill_opacity=1, stroke_width=0))
    g.add(Line(P(X0 + 3, FLOOR), P(X1 - 3, FLOOR), stroke_color=INK, stroke_width=sw(4)))
    # the door: a shade lighter than the wall, two panels, a knob
    dx0, dy0, dx1, dy1 = DOOR
    g.add(Rectangle(width=px(dx1 - dx0 + 28), height=px(dy1 - dy0 + 14), fill_color=wood, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(5)).move_to(P((dx0 + dx1) / 2, (dy0 + dy1) / 2 - 7)))
    leaf = c2(mix(INK, DIM, 0.42), mix(PANEL, FAINT, 0.55))
    g.add(Rectangle(width=px(dx1 - dx0), height=px(dy1 - dy0), fill_color=leaf, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(5)).move_to(P((dx0 + dx1) / 2, (dy0 + dy1) / 2)))
    for y0_, y1_ in ((474, 640), (676, 868)):
        g.add(RoundedRectangle(width=px(dx1 - dx0 - 56), height=px(y1_ - y0_), corner_radius=px(10), fill_opacity=0,
                               stroke_color=INK, stroke_width=sw(3.5), stroke_opacity=0.4).move_to(
            P((dx0 + dx1) / 2, (y0_ + y1_) / 2)))
    g.add(Circle(radius=px(11), fill_color=c2(DIM, mix(FAINT, DIM, 0.6)), fill_opacity=1, stroke_color=INK,
                 stroke_width=sw(4)).move_to(P(dx1 - 28, 690)))
    # a window with the moon, at the right
    wx0, wx1, wy0, wy1 = 786, 950, 450, 620
    pane = c2(mix(INK, DIM, 0.55), mix(INK, DIM, 0.62))
    g.add(Rectangle(width=px(wx1 - wx0), height=px(wy1 - wy0), fill_color=pane, fill_opacity=1, stroke_width=0).move_to(
        P((wx0 + wx1) / 2, (wy0 + wy1) / 2)))
    g.add(Circle(radius=px(24), fill_color=BG, fill_opacity=1, stroke_width=0).move_to(P(900, 508)))
    g.add(Circle(radius=px(22), fill_color=pane, fill_opacity=1, stroke_width=0).move_to(P(912, 500)))
    frame_c = c2(mix(DIM, FAINT, 0.35), INK)
    g.add(Line(P((wx0 + wx1) / 2, wy0), P((wx0 + wx1) / 2, wy1), stroke_color=frame_c, stroke_width=sw(5)))
    g.add(Line(P(wx0, (wy0 + wy1) / 2), P(wx1, (wy0 + wy1) / 2), stroke_color=frame_c, stroke_width=sw(5)))
    g.add(Rectangle(width=px(wx1 - wx0), height=px(wy1 - wy0), fill_opacity=0, stroke_color=frame_c,
                    stroke_width=sw(8)).move_to(P((wx0 + wx1) / 2, (wy0 + wy1) / 2)))
    drape = c2(mix(INK, DIM, 0.68), mix(FAINT, PANEL, 0.3))
    for sx_, x_in in ((-1, wx0), (1, wx1)):
        xs = [x_in + sx_ * dx for dx in (-6, 18, 42)]
        dp = Polygon(*[P(x, y) for x, y in ((xs[0], 432), (xs[2], 432), (xs[2] - sx_ * 4, 540), (xs[2] + sx_ * 5, 650),
                                             (xs[1], 642), (xs[0] + sx_ * 4, 652), (xs[0] + sx_ * 7, 540))],
                     fill_color=drape, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        dp.round_corners(radius=px(9))
        g.add(dp)
    g.add(Line(P(wx0 - 58, 430), P(wx1 + 58, 430), stroke_color=frame_c, stroke_width=sw(7)))
    # a wall lamp over the bed, with a pull cord
    shade_c = mix(mix(FAINT, DIM, 0.5), BG, light)
    g.add(Line(P(X0 + 6, 560), P(128, 560), stroke_color=INK, stroke_width=sw(6)))
    g.add(Polygon(P(96, 560), P(160, 560), P(178, 622), P(78, 622), fill_color=shade_c, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(5)))
    glow = Polygon(P(84, 626), P(172, 626), P(300, 900), P(74, 900), fill_color=YELLOW, fill_opacity=0.16 * light,
                   stroke_width=0)
    g.add(glow)
    g.add(Line(P(112, 622), P(112, 716), stroke_color=INK, stroke_width=sw(3)))
    g.add(Circle(radius=px(8), fill_color=c2(DIM, PINK), fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(
        P(112, 722)))
    # the bed frame: headboard at the left wall, a post at the foot
    g.add(RoundedRectangle(width=px(34), height=px(256), corner_radius=px(13), fill_color=wood, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(5)).move_to(P(98, 772)))
    g.add(RoundedRectangle(width=px(26), height=px(170), corner_radius=px(10), fill_color=wood, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(5)).move_to(P(366, 815)))
    g.add(Circle(radius=px(15), fill_color=wood, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(366, 722)))
    return g


def bed_front(light: float, top: float = 790.0, fists: tuple | None = None) -> VGroup:
    """What covers the person in bed: the pillow's edge, the blanket (its top edge at y `top`, pulled up at the fists),
    the mattress and the rail."""

    def c2(night, day):
        return mix(night, day, light)

    wood = c2(WOOD_N, WOOD_D)
    cloth = mix(mix(PANEL, WALL_N, 0.16), PANEL, light)
    g = VGroup()
    g.add(RoundedRectangle(width=px(254), height=px(56), corner_radius=px(14), fill_color=cloth, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(5)).move_to(P(232, 846)))
    g.add(Rectangle(width=px(254), height=px(22), fill_color=wood, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).move_to(P(232, 884)))
    fx = fists or (176.0, 248.0)
    pts = [P(118, top + 26), P(fx[0] - 26, top + 4), P(fx[0], top - 8), P((fx[0] + fx[1]) / 2, top + 2), P(fx[1], top - 8),
           P(fx[1] + 26, top + 4), P(338, top + 30)]
    bl = VMobject(fill_color=mix(cloth, mix(FAINT, DIM, 0.2), 0.35), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    bl.set_points_smoothly(pts)
    bl.add_points_as_corners([P(352, 880), P(112, 880), pts[0]])
    bl.joint_type = LineJointType.ROUND
    g.add(bl)
    g.add(stroke_path([P(150, top + 46), P(160, 872)], INK, sw(3), alpha=0.2))
    g.add(stroke_path([P(292, top + 50), P(304, 872)], INK, sw(3), alpha=0.2))
    return g


def gown(light: float, eyes: float = 1.0, glint: float = 0.0, at: tuple = (GOWN_X, 462), k: float = 1.0,
         dots: bool = True) -> VGroup:
    """The dressing gown on its hook. At night (light 0) a hooded dark figure with two pink dots and an 'axe' (the end
    of the belt lying over a folded sleeve); with the lamp on (light 1) a mint gown with white dots. `at` is the hook."""
    ax, ay = at

    def Q(x, y):
        return P(ax + x * k, ay + y * k)

    fill = mix(SHADE, MINT, light)
    dark = mix(SHADE, mix(MINT, TEAL, 0.38), light)
    inner = mix(SHADE, mix(MINT, INK, 0.5), light)
    la = light  # outlines only show in the light

    def shape(pts, color, smooth=True, width=5.0):
        m = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(width * k), stroke_opacity=la)
        qs = [Q(x, y) for x, y in pts]
        if smooth:
            m.set_points_smoothly(qs + qs[:1])
        else:
            m.set_points_as_corners(qs + qs[:1])
        m.joint_type = LineJointType.ROUND
        return m

    g = VGroup()
    # the folded sleeve at the figure's right, its wide cuff at the top (the 'blade'), and the belt's end (the 'handle')
    g.add(shape([(66, 96), (118, 106), (162, 146), (152, 204), (104, 236), (72, 170)], fill))
    blade = shape([(134, 88), (208, 60), (232, 112), (218, 170), (158, 154)], fill)
    handle = shape([(158, 146), (182, 142), (142, 380), (118, 376)], dark, smooth=False)
    g.add(handle, blade)
    g.add(stroke_path([Q(208, 62), Q(232, 112), Q(220, 168)], mix(SHADE, DIM, 0.7), sw(4 * k), alpha=max(glint, 1 - light), smooth=True))
    # the left sleeve hangs straight
    g.add(shape([(-70, 96), (-104, 130), (-118, 250), (-112, 306), (-72, 310), (-66, 200)], fill))
    # the body: shoulders to the hem
    g.add(shape([(-52, 78), (0, 70), (52, 78), (84, 112), (92, 250), (100, 414), (60, 424), (0, 420), (-60, 424),
                 (-100, 414), (-92, 250), (-84, 112)], fill))
    # the hood, with its opening
    g.add(shape([(-50, 84), (-56, 40), (-34, 8), (0, -4), (34, 8), (56, 40), (50, 84), (0, 96)], fill))
    g.add(shape([(-30, 72), (-34, 40), (0, 18), (34, 40), (30, 72), (0, 82)], inner, width=3.5))
    # the belt round the waist and its other end hanging
    g.add(shape([(-92, 228), (92, 222), (92, 250), (-92, 256)], dark, smooth=False))
    g.add(shape([(-38, 250), (-20, 250), (-30, 340), (-48, 338)], dark, smooth=False))
    if dots:
        for x, y in ((-50, 140), (-6, 122), (44, 146), (-66, 196), (-22, 178), (26, 190), (66, 200), (-50, 296),
                     (0, 286), (48, 300), (-72, 360), (-22, 352), (28, 366), (72, 352), (-92, 180), (-96, 270),
                     (178, 100), (192, 142)):
            g.add(Circle(radius=px(6.5 * k), fill_color=PANEL, fill_opacity=light, stroke_width=0).move_to(Q(x, y)))
    # the hook
    g.add(stroke_path([Q(0, -4), Q(0, -22), Q(10, -30)], mix(DIM, INK, light), sw(6 * k)))
    # two pink dots where eyes would be
    for sx in (-1, 1):
        g.add(Circle(radius=px(6.5 * k), fill_color=PINK, fill_opacity=eyes * (1 - light), stroke_width=0).move_to(
            Q(sx * 14, 46)))
    return g


def gown_blocks(at: tuple, cell: float = 22.0, color=GREY) -> VGroup:
    """The same figure as the alarm gets it: a dozen big blocks, no detail (px; `at` is the hook)."""
    ax, ay = at
    rows = [".XX.", "XXXX", "XXXX", ".XX.", ".XX.", ".XX."]
    g = VGroup()
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == "X":
                g.add(Square(side_length=px(cell * 2 - 3), fill_color=color, fill_opacity=1, stroke_color=INK,
                             stroke_width=sw(2)).move_to(P(ax + (c - 1.5) * cell * 2, ay + (r + 0.5) * cell * 2)))
    return g


def picture_card(kind: str, h: float = 150) -> VGroup:
    """The signal's picture on a small card: 'sharp' (the hooded figure with every fold) or 'blocky'. Centred on ORIGIN."""
    w = h * 0.74
    card_ = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(h * 0.08), fill_color=mix(INK, DIM, 0.3),
                             fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    k = h / 520.0
    if kind == "sharp":
        fig = gown(0.0, at=(540 - 30 * k, 960 - 200 * k), k=k, dots=False)
    else:
        fig = gown_blocks((540, 960 - 204 * k), cell=34 * k, color=mix(FAINT, DIM, 0.3))
    return VGroup(card_, fig)


# ---------------------------------------------------------------- the city inside the head (a schematic map)
BRAIN = [(84, 650), (104, 520), (196, 436), (380, 406), (600, 402), (800, 420), (940, 486), (1002, 610), (996, 760),
         (936, 846), (962, 926), (820, 950), (700, 932), (560, 950), (380, 948), (220, 936), (120, 860), (86, 760)]
STATION = (228, 596, 452, 790)  # x0, y0 (tower top), x1, y1
TOWER_C = (590, 600)  # the siren tower's foot
OFFICE = (770, 432, 980, 620)
RANK = (228, 856, 452, 924)
SHORT_ROAD = [(452, 668), (500, 644), (540, 612), (566, 590)]
LONG_ROAD = [(452, 722), (520, 726), (566, 770), (592, 838), (660, 872), (722, 874), (790, 862), (862, 822), (910, 762),
             (916, 700), (884, 652), (875, 624)]
RIVER = [(704, 398), (682, 500), (730, 600), (702, 724), (722, 874), (764, 952)]
HOUSES = [(170, 478, 62, 46), (252, 512, 70, 50), (332, 468, 56, 44), (424, 512, 60, 46), (186, 566, 52, 40),
          (642, 474, 50, 44), (626, 700, 60, 46), (648, 782, 50, 40), (520, 916, 60, 40), (602, 926, 50, 36),
          (852, 908, 60, 40), (930, 884, 54, 44), (962, 724, 44, 50), (512, 500, 54, 42), (800, 716, 50, 42)]
TREES = [(470, 446, 17), (126, 548, 15), (760, 664, 16), (846, 730, 18), (462, 884, 16), (690, 936, 14),
         (976, 820, 16), (724, 446, 14)]


def road(points, width: float = 24.0) -> VGroup:
    """A road on the map: a pale strip with ink edges."""
    return limb([P(x, y) for x, y in points], mix(PANEL, ROAD, 0.6), sw(width), sw(3))


def smooth_path(points) -> VMobject:
    m = VMobject(stroke_width=0)
    m.set_points_smoothly([P(x, y) for x, y in points])
    return m


def sample(points, n: int = 40) -> list:
    """n points along the smooth curve through `points` (px)."""
    path = smooth_path(points)
    return [path.point_from_proportion(t) for t in np.linspace(0, 1, n)]


def road_colour(points, color, width: float = 11.0) -> VMobject:
    m = stroke_path([P(x, y) for x, y in points], color, sw(width), smooth=True)
    return m


def station(lit: float = 0.0) -> VGroup:
    """The main station (the thalamus): a hall with three arches, a clock tower; windows light when a signal arrives."""
    x0, y0, x1, y1 = STATION
    cx = (x0 + x1) / 2
    g = VGroup()
    g.add(Rectangle(width=px(x1 - x0), height=px(y1 - 660), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(5)).move_to(P(cx, (660 + y1) / 2)))
    win = mix(FAINT, YELLOW, lit)
    for ax in (cx - 66, cx, cx + 66):
        arch = VMobject(fill_color=win, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        pts = [P(ax - 22, y1)] + [P(ax - 22 * np.cos(a), y1 - 56 - 22 * np.sin(a)) for a in np.linspace(0, PI, 9)] + [P(ax + 22, y1)]
        arch.set_points_as_corners(pts + pts[:1])
        g.add(arch)
    g.add(Rectangle(width=px(x1 - x0 + 16), height=px(18), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).move_to(P(cx, 652)))
    g.add(Rectangle(width=px(58), height=px(52), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(5)).move_to(P(cx, 618)))
    g.add(Polygon(P(cx - 36, 594), P(cx + 36, 594), P(cx, 556), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(5)))
    g.add(Circle(radius=px(17), fill_color=win if lit > 0 else PANEL, fill_opacity=1, stroke_color=INK,
                 stroke_width=sw(4)).move_to(P(cx, 618)))
    g.add(Line(P(cx, 618), P(cx, 606), stroke_color=INK, stroke_width=sw(3)), Line(P(cx, 618), P(cx + 8, 622), stroke_color=INK,
                                                                                   stroke_width=sw(3)))
    return g


def statue(at: tuple = (498, 800)) -> VGroup:
    """A small horseman on a plinth in the station square: a schematic nod to Yerevan's station."""
    x, y = at
    g = VGroup(Rectangle(width=px(34), height=px(22), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(3)).move_to(P(x, y)))
    g.add(Ellipse(width=px(34), height=px(15), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5)).move_to(
        P(x, y - 30)))
    for dx in (-11, -5, 6, 12):
        g.add(Line(P(x + dx, y - 26), P(x + dx + (2 if dx > 0 else -2), y - 12), stroke_color=INK, stroke_width=sw(3)))
    g.add(stroke_path([P(x + 14, y - 34), P(x + 21, y - 46), P(x + 27, y - 42)], INK, sw(4)))
    g.add(Line(P(x - 1, y - 36), P(x + 1, y - 52), stroke_color=INK, stroke_width=sw(5)))
    g.add(Circle(radius=px(5), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(x + 2, y - 57)))
    return g


def siren_tower(on: float = 0.0, k: float = 1.0, at: tuple = TOWER_C, look: tuple = (0.0, 0.0)) -> VGroup:
    """The siren tower (the amygdala): a small house with one round eye-window, a pole and a horn. on: the horn is pink."""
    x, y = at

    def Q(dx, dy):
        return P(x + dx * k, y + dy * k)

    g = VGroup()
    g.add(Line(Q(0, -78), Q(0, -150), stroke_color=INK, stroke_width=sw(7 * k)))
    g.add(Polygon(Q(-30, 0), Q(30, 0), Q(30, -70), Q(0, -92), Q(-30, -70), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(5 * k)))
    g.add(Circle(radius=px(17 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k)).move_to(Q(0, -44)))
    g.add(Circle(radius=px(7 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(Q(look[0] * 7, -44 + look[1] * 7)))
    horn = Polygon(Q(-10, -160), Q(-10, -140), Q(52, -122), Q(52, -178), fill_color=mix(GREY, PINK, on), fill_opacity=1,
                   stroke_color=INK, stroke_width=sw(5 * k))
    horn.round_corners(radius=px(5 * k))
    g.add(horn)
    g.add(Circle(radius=px(9 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(Q(-12, -150)))
    return g


def taxi(k: float = 1.0) -> VGroup:
    """A small yellow taxi with a checker stripe, centred on ORIGIN."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    body = RoundedRectangle(width=px(62 * k), height=px(22 * k), corner_radius=px(7 * k), fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(3.5 * k)).move_to(q(0, -2))
    roof = Polygon(q(-18, 9), q(-11, 23), q(13, 23), q(20, 9), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(3.5 * k))
    win = Polygon(q(-12, 11), q(-8, 20), q(10, 20), q(14, 11), fill_color=PANEL, fill_opacity=1, stroke_width=0)
    checks = VGroup(*[Square(side_length=px(5.5 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(-15 + 10 * i, -1))
                      for i in range(4)])
    wheels = VGroup(*[Circle(radius=px(7.5 * k), fill_color=INK, fill_opacity=1, stroke_color=PANEL,
                             stroke_width=sw(2 * k)).move_to(q(sx * 19, -13)) for sx in (-1, 1)])
    return VGroup(roof, win, body, checks, wheels)


def taxi_rank() -> VGroup:
    x0, y0, x1, y1 = RANK
    g = VGroup(RoundedRectangle(width=px(x1 - x0 + 8), height=px(y1 - y0), corner_radius=px(12), fill_color=mix(PANEL, ROAD, 0.5),
                                fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(P((x0 + x1) / 2, (y0 + y1) / 2)))
    g.add(Line(P(x0 + 14, y1 - 6), P(x0 + 14, y0 - 30), stroke_color=INK, stroke_width=sw(4)))
    sign = VGroup(RoundedRectangle(width=px(30), height=px(22), corner_radius=px(5), fill_color=YELLOW, fill_opacity=1,
                                   stroke_color=INK, stroke_width=sw(3)).move_to(P(x0 + 14, y0 - 38)))
    sign.add(*[Square(side_length=px(6), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(x0 + 6 + 8 * i, y0 - 38 + (3 if i % 2 else -3)))
               for i in range(3)])
    g.add(sign)
    return g


def office(lit: float = 0.0) -> VGroup:
    """The detective's office (the cortex): a building with rows of windows; one lights when the signal arrives."""
    x0, y0, x1, y1 = OFFICE
    cx = (x0 + x1) / 2
    g = VGroup(Rectangle(width=px(x1 - x0), height=px(y1 - y0 - 18), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(5)).move_to(P(cx, (y0 + 18 + y1) / 2)))
    g.add(Rectangle(width=px(x1 - x0 + 18), height=px(18), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).move_to(P(cx, y0 + 9)))
    for r in range(2):
        for c in range(4):
            on = lit if (r, c) == (0, 2) else 0.0
            g.add(Rectangle(width=px(32), height=px(38), fill_color=mix(FAINT, TEAL, on), fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(3.5)).move_to(P(x0 + 34 + c * 47.5, y0 + 56 + r * 56)))
    g.add(Rectangle(width=px(34), height=px(46), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
        P(cx, y1 - 23)))
    return g


def house(x: float, y: float, w: float, h: float) -> VGroup:
    b = Rectangle(width=px(w), height=px(h), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(P(x, y))
    roof = Line(P(x - w / 2, y - h / 2 + 10), P(x + w / 2, y - h / 2 + 10), stroke_color=INK, stroke_width=sw(2.5), stroke_opacity=0.5)
    d = Rectangle(width=px(9), height=px(13), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(2)).move_to(
        P(x - w * 0.18, y + h / 2 - 7))
    wn = Square(side_length=px(9), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(2)).move_to(P(x + w * 0.2, y + 2))
    return VGroup(b, roof, d, wn)


def tree(x: float, y: float, r: float) -> VGroup:
    return VGroup(Line(P(x, y + r * 0.5), P(x, y + r * 1.5), stroke_color=INK, stroke_width=sw(4)),
                  Circle(radius=px(r), fill_color=HEAD, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(P(x, y)))


def eye_icon(size: float = 56) -> VGroup:
    s = px(size)
    lid = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    pts = [np.array([-s / 2, 0, 0]), np.array([0, s * 0.3, 0]), np.array([s / 2, 0, 0]), np.array([0, -s * 0.3, 0])]
    lid.set_points_smoothly(pts + pts[:1])
    return VGroup(lid, Circle(radius=s * 0.17, fill_color=INK, fill_opacity=1, stroke_width=0))


def ear_icon(size: float = 56) -> VGroup:
    s = px(size)
    outer = VMobject(fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    pts = [np.array([x * s, y * s, 0]) for x, y in ((-0.1, -0.5), (-0.32, -0.1), (-0.3, 0.3), (0.0, 0.5), (0.3, 0.32),
                                                    (0.32, -0.05), (0.12, -0.3), (0.1, -0.5))]
    outer.set_points_smoothly(pts + pts[:1])
    inner = stroke_path([np.array([x * s, y * s, 0]) for x, y in ((-0.12, 0.1), (0.0, 0.26), (0.14, 0.14), (0.06, -0.08),
                                                                  (-0.04, -0.14))], INK, sw(3), smooth=True)
    return VGroup(outer, inner)


def rails(points) -> VGroup:
    """A rail track: a line with ties."""
    pts = [np.array(P(x, y)) for x, y in points]
    g = VGroup(stroke_path(pts, DIM, sw(4)))
    for a, b in zip(pts[:-1], pts[1:]):
        d = b - a
        n = int(np.linalg.norm(d) / px(16))
        u = d / np.linalg.norm(d)
        perp = np.array([-u[1], u[0], 0.0])
        for i in range(1, n):
            c = a + d * i / n
            g.add(Line(c - perp * px(7), c + perp * px(7), stroke_color=DIM, stroke_width=sw(3)))
    return g


def tram(k: float = 1.0) -> VGroup:
    """The signal: a small yellow tram (bottom centre on ORIGIN)."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    body = RoundedRectangle(width=px(108 * k), height=px(50 * k), corner_radius=px(11 * k), fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4 * k)).move_to(q(0, 36))
    wins = VGroup(*[RoundedRectangle(width=px(22 * k), height=px(20 * k), corner_radius=px(4 * k), fill_color=PANEL, fill_opacity=1,
                                     stroke_color=INK, stroke_width=sw(3 * k)).move_to(q(-32 + 32 * i, 42)) for i in range(3)])
    stripe = Line(q(-52, 24), q(52, 24), stroke_color=INK, stroke_width=sw(3 * k))
    wheels = VGroup(*[Circle(radius=px(8 * k), fill_color=INK, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(2 * k)).move_to(
        q(sx * 30, 8)) for sx in (-1, 1)])
    panto = stroke_path([q(-12, 61), q(0, 78), q(12, 61)], INK, sw(3 * k))
    return VGroup(panto, body, stripe, wins, wheels)


def scooter(k: float = 1.0) -> VGroup:
    """A pink scooter for the rough copy (bottom centre on ORIGIN)."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    deck = stroke_path([q(-30, 12), q(26, 12), q(34, 44)], PINK, sw(8 * k))
    bar = Line(q(26, 44), q(42, 44), stroke_color=INK, stroke_width=sw(6 * k))
    wheels = VGroup(*[Circle(radius=px(9 * k), fill_color=INK, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(2 * k)).move_to(
        q(x, 8)) for x in (-30, 28)])
    return VGroup(deck, bar, wheels)


def city() -> dict:
    """The map's parts (each a group), back to front."""
    g = {}
    brain = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=FAINT, stroke_width=sw(12))
    pts = [P(x, y) for x, y in BRAIN]
    brain.set_points_smoothly(pts + pts[:1])
    g["brain"] = brain
    river = VGroup(stroke_path([P(x, y) for x, y in RIVER], INK, sw(34), smooth=True),
                   stroke_path([P(x, y) for x, y in RIVER], HEAD, sw(28), smooth=True))
    g["river"] = river
    g["short"] = limb(sample(SHORT_ROAD, 16), mix(PANEL, ROAD, 0.6), sw(24), sw(3))
    g["long"] = limb(sample(LONG_ROAD, 70), mix(PANEL, ROAD, 0.6), sw(24), sw(3))
    bx, by = 722, 874
    g["bridge"] = VGroup(Rectangle(width=px(64), height=px(34), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(3.5)).move_to(P(bx, by)),
                         Line(P(bx - 32, by - 17), P(bx + 32, by - 17), stroke_color=INK, stroke_width=sw(6)),
                         Line(P(bx - 32, by + 17), P(bx + 32, by + 17), stroke_color=INK, stroke_width=sw(6)))
    g["houses"] = VGroup(*[house(*h_) for h_ in HOUSES])
    g["trees"] = VGroup(*[tree(*t_) for t_ in TREES])
    g["stops"] = VGroup(*[VGroup(Line(P(x, y), P(x, y - 30), stroke_color=INK, stroke_width=sw(3.5)),
                                 RoundedRectangle(width=px(24), height=px(18), corner_radius=px(4), fill_color=PANEL, fill_opacity=1,
                                                  stroke_color=TEAL, stroke_width=sw(4)).move_to(P(x, y - 38)))
                          for x, y in ((612, 826), (882, 800))])
    g["station"] = station()
    g["statue"] = statue()
    g["tower"] = siren_tower()
    g["rank"] = taxi_rank()
    g["office"] = office()
    g["tracks"] = VGroup(rails([(160, 628), (228, 676)]), rails([(160, 760), (228, 726)]))
    g["eye"] = eye_icon(58).move_to(P(128, 620))
    g["ear"] = ear_icon(58).move_to(P(128, 766))
    return g


# ---------------------------------------------------------------- drawings of the later beats
def to_px(pt: np.ndarray) -> tuple:
    return 540 + pt[0] * PX, 960 - pt[1] * PX


def flag(texts, color, size: float = 30, side: int = 1, dashed: bool = False, pole: float = 96, mark: Mobject | None = None) -> VGroup:
    """A flag on a pole (the pole's foot on ORIGIN), its pennant to the right (side 1) or left (-1). dashed: only an
    outline (not measured here)."""
    ts = VGroup(*[label(t, size=size if i == 0 else size * 0.92, color=color if dashed else PANEL, weight=900)
                  for i, t in enumerate(texts)]).arrange(DOWN, buff=px(8))
    row = VGroup(mark, ts).arrange(RIGHT, buff=px(10)) if mark is not None else ts
    box = RoundedRectangle(width=row.width + px(34), height=row.height + px(24), corner_radius=px(12),
                           fill_color=PANEL if dashed else color, fill_opacity=1, stroke_color=color if dashed else INK,
                           stroke_width=sw(4))
    box.move_to(np.array([side * box.width / 2, px(pole) - box.height / 2, 0.0]))
    row.move_to(box)
    stick = Line(ORIGIN, UP * px(pole), stroke_color=INK, stroke_width=sw(6))
    foot = Circle(radius=px(8), fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    if dashed:
        box = VGroup(box.copy().set_stroke(opacity=0), DashedVMobject(box.copy().set_fill(opacity=0), num_dashes=26))
    return VGroup(stick, box, row, foot)


def organ(kind: str, alert: float = 0.0, beat: float = 0.0, r: float = 76) -> VGroup:
    """A round station of the body: 'heart', 'lungs' or 'arm'. alert: pink; beat: 0-1 pulse of the drawing inside."""
    disc = Circle(radius=px(r), fill_color=mix(PANEL, PINK, 0.3 * alert), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    col = mix(GREY, PINK, alert)
    s = 1.0 + 0.14 * beat
    if kind == "heart":
        pic = heart_shape(r * 1.05 * s, color=col)
    elif kind == "lungs":
        pic = VGroup(Line(UP * px(r * 0.6), UP * px(r * 0.1), stroke_color=INK, stroke_width=sw(7)))
        for sx in (-1, 1):
            pic.add(blob([np.array([sx * px(x * r * s), px(y * r), 0]) for x, y in ((0.1, 0.2), (0.34, 0.36), (0.58, 0.0),
                                                                                    (0.56, -0.44), (0.2, -0.5), (0.1, -0.2))], col, width=4))
    else:  # a bent arm
        el = np.array([px(-0.1 * r), px(-0.34 * r), 0])
        sh = np.array([px(-0.56 * r), px(-0.3 * r), 0])
        a = 1.25 + 0.3 * beat
        hand = el + px(0.62 * r) * np.array([np.cos(a), np.sin(a), 0])
        pic = VGroup(limb([sh, el, hand], col, sw(r * (0.26 + 0.07 * beat)), sw(4)),
                     Circle(radius=px(r * 0.14), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(hand))
        pic.shift(RIGHT * px(0.16 * r))
    return VGroup(disc, pic)


def rat(arch: float = 0.0, step: float = 0.0, k: float = 1.0) -> VGroup:
    """A rat in side view, facing right (feet on ORIGIN, about 300 px long with the tail). arch: frozen, back up."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    g = VGroup()
    g.add(stroke_path([q(-70, 46), q(-120, 22 + 30 * arch), q(-158, 34), q(-176, 66 + 20 * arch)], mix(DIM, FAINT, 0.3), sw(7 * k), smooth=True))
    for x, lift in ((-44, 0.0), (-20, 0.0), (48, step), (70, 0.0)):
        g.add(limb([q(x, 30), q(x + 4, 4 + 16 * lift)], GREY, sw(11 * k), sw(3.5 * k)))
    g.add(Ellipse(width=px(152 * k), height=px((84 + 30 * arch) * k), fill_color=GREY, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(5 * k)).move_to(q(0, 54 + 12 * arch)))
    g.add(Polygon(q(96, 74), q(150, 44), q(100, 26), fill_color=GREY, fill_opacity=1, stroke_color=INK, stroke_width=sw(5 * k)).round_corners(px(8 * k)))
    g.add(Ellipse(width=px(74 * k), height=px(60 * k), fill_color=GREY, fill_opacity=1, stroke_color=INK, stroke_width=sw(5 * k)).move_to(q(84, 52)))
    g.add(Circle(radius=px(17 * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k)).move_to(q(66, 86)))
    g.add(Circle(radius=px((5 + 3 * arch) * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(102, 60)))
    g.add(Circle(radius=px(5 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(148, 44)))
    for dy in (6, -6):
        g.add(Line(q(132, 42), q(170, 42 + dy * 2), stroke_color=INK, stroke_width=sw(2.5 * k)))
    return g


def speaker(k: float = 1.0) -> VGroup:
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    return VGroup(RoundedRectangle(width=px(74 * k), height=px(96 * k), corner_radius=px(10 * k), fill_color=DIM, fill_opacity=1,
                                   stroke_color=INK, stroke_width=sw(5 * k)),
                  Circle(radius=px(22 * k), fill_color=INK, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(3 * k)).move_to(q(0, -14)),
                  Circle(radius=px(9 * k), fill_color=INK, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(3 * k)).move_to(q(0, 28)))


def sound_arcs(at: np.ndarray, direction: float = -0.6, n: int = 3, color=INK) -> VGroup:
    return VGroup(*[Arc(radius=px(46 + 30 * i), start_angle=direction - 0.5, angle=1.0, stroke_color=color, stroke_width=sw(6)).shift(at)
                    for i in range(n)])


def profile_head(h: float = 300) -> VGroup:
    """A human head in side view, facing right (centred on ORIGIN)."""
    pts = [(0.0, 0.5), (0.34, 0.36), (0.42, 0.14), (0.56, -0.02), (0.44, -0.1), (0.46, -0.2), (0.36, -0.38), (0.1, -0.44),
           (0.08, -0.6), (-0.2, -0.6), (-0.26, -0.3), (-0.46, 0.0), (-0.4, 0.34)]
    head = blob([np.array([px(x * h), px(y * h), 0]) for x, y in pts], SKIN)
    eye = Circle(radius=px(h * 0.022), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(np.array([px(0.3 * h), px(0.12 * h), 0]))
    return VGroup(head, eye)


def bush(k: float = 1.0) -> VGroup:
    """A bush with two eyes in it and a striped tail showing (the tiger of the book). Centred near ORIGIN, ~260 px wide."""
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    tail = VGroup(stroke_path([q(96, -40), q(150, -30), q(170, 20), q(150, 62)], INK, sw(24 * k), smooth=True),
                  stroke_path([q(96, -40), q(150, -30), q(170, 20), q(150, 62)], YELLOW, sw(16 * k), smooth=True))
    for t_ in (0.3, 0.5, 0.7, 0.88):
        p_ = tail[1].point_from_proportion(t_)
        tail.add(Line(p_ + q(-9, 4), p_ + q(9, -4), stroke_color=INK, stroke_width=sw(6 * k)))
    n = 26
    pts = []
    for i in range(n):
        a = TAU * i / n
        r = 1.0 + 0.12 * np.sin(7 * a)
        pts.append(q(120 * r * np.cos(a), 84 * r * np.sin(a)))
    body = blob(pts, HEAD)
    eyes = VGroup()
    for sx in (-1, 1):
        eyes.add(Ellipse(width=px(34 * k), height=px(22 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5 * k)).move_to(q(sx * 26 - 10, 8)))
        eyes.add(Ellipse(width=px(8 * k), height=px(18 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(sx * 26 - 10, 8)))
    return VGroup(tail, body, eyes)


def price_tag(w: float = 150, h: float = 110) -> VGroup:
    W_, H_ = px(w), px(h)
    body = Polygon(np.array([-W_ / 2, -H_ / 2, 0]), np.array([W_ / 2, -H_ / 2, 0]), np.array([W_ / 2, H_ * 0.2, 0]),
                   np.array([0, H_ / 2, 0]), np.array([-W_ / 2, H_ * 0.2, 0]), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5))
    body.round_corners(radius=px(10))
    hole = Circle(radius=px(8), fill_color=BG, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(UP * H_ * 0.3)
    string = Line(UP * H_ * 0.3, UP * (H_ * 0.3 + px(40)), stroke_color=INK, stroke_width=sw(3.5))
    return VGroup(string, body, hole)


def detector(on: float = 0.0, r: float = 46) -> VGroup:
    """A smoke detector on the ceiling (centred on ORIGIN). on: its light is pink."""
    return VGroup(Ellipse(width=px(2.4 * r), height=px(0.9 * r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                  Ellipse(width=px(1.3 * r), height=px(0.42 * r), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).shift(DOWN * px(0.1 * r)),
                  Circle(radius=px(0.14 * r), fill_color=mix(GREY, PINK, on), fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).shift(
                      RIGHT * px(0.86 * r)))


def toaster(smoke: float = 1.0) -> VGroup:
    """A toaster with a burnt slice (bottom centre on ORIGIN)."""
    def q(x, y):
        return np.array([px(x), px(y), 0.0])

    g = VGroup(RoundedRectangle(width=px(64), height=px(70), corner_radius=px(12), fill_color=mix(INK, DIM, 0.4), fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(4)).move_to(q(0, 92)),
               RoundedRectangle(width=px(150), height=px(84), corner_radius=px(18), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(5)).move_to(q(0, 42)),
               Line(q(-40, 84), q(40, 84), stroke_color=INK, stroke_width=sw(5)),
               RoundedRectangle(width=px(14), height=px(30), corner_radius=px(5), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(3)).move_to(q(84, 44)))
    for i, dx in enumerate((-18, 4, 24)):
        g.add(stroke_path([q(dx, 136), q(dx + 12, 160), q(dx - 6, 186), q(dx + 8, 212)], DIM, sw(5), alpha=0.55 * smoke, smooth=True))
    return g


def flames(k: float = 1.0) -> VGroup:
    def q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    g = VGroup()
    for dx, hgt, col in ((-34, 70, PINK), (0, 104, PINK), (34, 76, PINK), (-14, 54, YELLOW), (16, 60, YELLOW)):
        g.add(blob([q(dx - 20, 0), q(dx - 14, hgt * 0.5), q(dx, hgt), q(dx + 14, hgt * 0.5), q(dx + 20, 0)], col, width=3.5))
    return g


def tally(n: int, at: tuple, h: float = 44) -> VGroup:
    """n chalk strokes in groups of five (px; `at` is the first stroke's foot)."""
    g = VGroup()
    x, y = at
    for i in range(n):
        gi, j = divmod(i, 5)
        x0 = x + gi * 96
        if j < 4:
            g.add(Line(P(x0 + j * 16, y), P(x0 + j * 16 + 3, y - h), stroke_color=INK, stroke_width=sw(5)))
        else:
            g.add(Line(P(x0 - 10, y - 8), P(x0 + 60, y - h + 8), stroke_color=INK, stroke_width=sw(5)))
    return g


def balloon(r: float = 44) -> VGroup:
    b = Ellipse(width=px(2 * r), height=px(2.4 * r), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    knot = Polygon(DOWN * px(1.2 * r), DOWN * px(1.2 * r + 12) + LEFT * px(8), DOWN * px(1.2 * r + 12) + RIGHT * px(8), fill_color=YELLOW,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
    shine = Arc(radius=px(r * 0.6), start_angle=PI * 0.6, angle=PI * 0.3, stroke_color=PANEL, stroke_width=sw(6))
    return VGroup(b, knot, shine)


def burst(r: float = 70) -> VMobject:
    pts = []
    for i in range(16):
        a = TAU * i / 16
        rr = r if i % 2 == 0 else r * 0.48
        pts.append(np.array([px(rr * np.cos(a)), px(rr * np.sin(a)), 0]))
    m = Polygon(*pts, fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    return m


def zigzag(w: float = 60) -> VMobject:
    """The startle reflex's mark: a short yellow zigzag."""
    s = px(w)
    pts = [np.array([-0.5 * s, 0.1 * s, 0]), np.array([-0.2 * s, 0.3 * s, 0]), np.array([0.0, -0.2 * s, 0]), np.array([0.2 * s, 0.25 * s, 0]),
           np.array([0.5 * s, -0.1 * s, 0])]
    return VGroup(stroke_path(pts, INK, sw(13)), stroke_path(pts, YELLOW, sw(7)))


def lens(r: float = 52) -> VGroup:
    """A magnifying glass (the glass centred on ORIGIN)."""
    d = np.array([np.cos(-0.9), np.sin(-0.9), 0.0])
    return VGroup(stroke_path([d * px(r), d * px(r + 62)], INK, sw(14)),
                  Circle(radius=px(r), fill_color=PANEL, fill_opacity=0.25, stroke_color=INK, stroke_width=sw(8)))


# ---------------------------------------------------------------- the scene
STRIP_Y = 1120  # the time strip's line
FLAG_X = (150, 700)  # the body's reaction first, understanding later (schematic, an example)
SRC = {
    "station": "Դին Բըրնեթ, «Ապուշ ուղեղը» · սխեմա",
    "fast": "մոդել՝ LeDoux · մարդու տեսողության համար դեռ ուսումնասիրվում է",
    "taxi": "Harvard Health, 2024",
    "rats": "LeDoux et al., 1984՝ առնետներ, ձայն",
    "faces": "Méndez-Bértolo et al., 2016՝ դեմքեր, 74 մվ",
    "why": "Nesse, 2001՝ մոդել · Դին Բըրնեթ, «Ապուշ ուղեղը»",
    "doubt": "Pessoa & Adolphs, 2010 · LeDoux & Pine, 2016",
}
GREY_ROADS = [[(330, 596), (300, 540), (232, 500)], [(440, 790), (520, 870), (566, 940)], [(452, 690), (560, 668), (640, 600), (700, 520)]]
WEB = [[(232, 500), (330, 440), (470, 470)], [(470, 470), (560, 430), (640, 440)], [(590, 600), (640, 540), (760, 520)],
       [(590, 600), (620, 700), (566, 770)], [(300, 540), (180, 620), (150, 700)], [(150, 700), (200, 830), (228, 890)],
       [(452, 890), (540, 900), (592, 838)], [(700, 520), (770, 560), (800, 640)], [(800, 640), (862, 720), (862, 822)],
       [(916, 700), (970, 640), (960, 560)], [(660, 872), (640, 780), (700, 724)], [(790, 862), (880, 900), (950, 860)]]
POSE_HOLD = dict(la=0.1, le=3.2, ra=0.1, re=3.2)
POSE_REACH = dict(la=2.0, le=0.6, ra=0.1, re=3.2)
POSE_REST = dict(la=0.3, le=0.4, ra=0.3, re=0.4)


def lines(texts, size: float, at: tuple, gap: float = 1.2, **kw) -> VGroup:
    g = VGroup(*[label(t, size=size, **kw) for t in texts])
    for i, m in enumerate(g):
        m.move_to(P(at[0], at[1] + (i - (len(g) - 1) / 2) * size * gap))
    return g


class FearTwoRoads(ShortScene):
    SHORT = "fear_two_roads"

    def setup(self):
        super().setup()
        if os.environ.get("SHORTS_LOOSE") == "1":  # a debugging aid before the final voice exists: a missing cue word falls mid-beat
            T, strict = self.T, self.T.word

            def loose(key, prefix, nth=0, end=False):
                try:
                    return strict(key, prefix, nth, end)
                except KeyError:
                    log.warning("no cue word %r (#%d) in %s", prefix, nth, key)
                    return (T.start(key) + T.end(key)) / 2

            T.word = loose

    # ---------------------------------------------------------------- camera, caption band, pinned labels
    def get_moving_and_static_mobjects(self, animations):
        """Draw everything in every frame, in its layer order, from the scene's own list. Two reasons: Manim's split
        into a static background and moving mobjects goes by scene order, so a still drawing on a higher layer can end
        up under a redrawn lower one; and the puppets here swap their parts in on every redraw, so a list of parts
        taken at the start of an animation would show the old parts until it ends."""
        return list_update(self.mobjects, self.foreground_mobjects), []

    def drop(self, *mobs):
        """Take mobjects out of the scene with everything inside them (Scene.remove(group) leaves the group's parts
        in the scene when they were added one by one)."""
        self.remove(*[m for mob in mobs if mob is not None for m in mob.get_family()])

    def place_cover(self):
        cam = self.camera.frame
        s = cam.width / 9.0
        c = cam.get_center()
        top = c[1] + (960 - BAND_TOP) / PX * s
        bottom = c[1] - 8.05 * s
        self.cover.stretch_to_fit_width(cam.width + 0.2)
        self.cover.stretch_to_fit_height(top - bottom)
        self.cover.move_to(np.array([c[0], (top + bottom) / 2, 0.0]))

    def cam_to(self, s: float, world: tuple, screen: tuple, **kw):
        return self.camera.frame.animate(**kw).set(width=9.0 * s).move_to(cam_center(world, screen, s))

    def cam_home(self, **kw):
        return self.camera.frame.animate(**kw).set(width=9.0).move_to(ORIGIN)

    def hud(self, m: Mobject) -> Mobject:
        cam = self.camera.frame
        m.scale(cam.width / 9.0, about_point=ORIGIN).shift(cam.get_center())
        return m

    def pin(self, m: VGroup, z: float = 54) -> VGroup:
        """Keep a group where it was laid out on the screen, whatever the camera does."""
        base = m.copy()

        def upd(mob):
            cam = self.camera.frame
            g = base.copy().scale(cam.width / 9.0, about_point=ORIGIN).shift(cam.get_center())
            g.set_z_index(z)
            mob.submobjects = list(g.submobjects)

        m.set_z_index(z)
        m.add_updater(upd)
        return m

    def set_source(self, key: str, **kw):
        new = source(SRC[key])
        if getattr(self, "src", None) is not None and self.src in self.mobjects:
            return Transform(self.src, new, **kw)
        self.src = new
        return FadeIn(self.src, **kw)

    def legend(self, top: str, bottom: str) -> list:
        """The beat's pair in the title zone: the brain's part and what it is in the city. Returns animations."""
        new = VGroup(label(top, size=62, weight=900).move_to(P(470, 226)),
                     label(bottom, size=42, weight=850, color=DIM).move_to(P(470, 298))).set_z_index(54)
        old = getattr(self, "leg", None)
        self.leg = new
        out = [FadeIn(new, shift=UP * px(14))]
        if old is not None and old in self.mobjects:
            old.clear_updaters()
            out.append(FadeOut(old, shift=UP * px(14)))
        return out

    def pin_legend(self):
        """Pin the legend to the screen (after it has faded in: a pinned group must not be faded, its copies re-pin)."""
        if not self.leg.get_updaters():
            self.pin(self.leg)

    # ---------------------------------------------------------------- the bedroom's moving parts
    def build_room(self, light: float, standing: bool = False):
        self.light = light
        self.blanket_top = 786.0
        self.hold = 0.0 if standing else 1.0
        self.shell = VGroup(*room_shell(light)).set_z_index(-5)
        self.gown_m = VGroup(*gown(light)).set_z_index(-4)
        self.front = VGroup(*self.front_now()).set_z_index(-2)
        self.front.add_updater(lambda m: self.swap(m, self.front_now(), -2))

    def swap(self, m: VGroup, new: VGroup, z: float):
        new.set_z_index(z)
        m.submobjects = list(new.submobjects)

    def front_now(self) -> VGroup:
        g = bed_front(self.light, top=self.blanket_top)
        skin = mix(mix(SKIN, WALL_N, 0.16), SKIN, self.light)
        for x in (176.0, 248.0):
            g.add(Circle(radius=px(13), fill_color=skin, fill_opacity=self.hold, stroke_color=INK, stroke_width=sw(4),
                         stroke_opacity=self.hold).move_to(P(x, self.blanket_top - 6)))
        return g

    def light_to(self, v: float, **kw) -> UpdateFromAlphaFunc:
        a = self.light

        def upd(m, t):
            self.light = a + (v - a) * t
            self.swap(self.shell, room_shell(self.light), -5)
            self.swap(self.gown_m, gown(self.light), -4)

        return UpdateFromAlphaFunc(self.shell, upd, **kw)

    def tween(self, name: str, v: float, **kw) -> UpdateFromAlphaFunc:
        """Blend one of the scene's numbers (blanket_top, hold, ...)."""
        a = getattr(self, name)
        def upd(m, t):
            setattr(self, name, a + (v - a) * t)
            self.swap(m, self.front_now(), -2)

        return UpdateFromAlphaFunc(self.front, upd, **kw)

    def make_heart(self, at: tuple, size: float = 62) -> Mobject:
        self.h_ph = ValueTracker(0.0)
        self.h_rate, self.h_target = 1.1, 1.1

        def step(m, dt):
            self.h_rate += (self.h_target - self.h_rate) * min(1.0, dt * 1.5)
            m.increment_value(dt * self.h_rate)

        self.h_ph.add_updater(step)
        self.add(self.h_ph)
        return always_redraw(lambda: heart_shape(size * (1 + 0.2 * max(0.0, np.sin(TAU * self.h_ph.get_value())) ** 2)).move_to(P(*at)))

    # ---------------------------------------------------------------- hook
    def hook_frame(self) -> dict:
        t1 = label("Դռան մոտ", size=84, weight=900).move_to(P(540, 214))
        t2 = label("կացնով մարդ է", size=84, weight=900).move_to(P(540, 310))
        return {"t1": t1, "t2": t2, "hl": hilite(t2)}

    def person_in_bed(self) -> Big:
        p = Big(height_px=330, outfit="casual", legs=False, pose="stand", face="surprised", z=-3.0)  # only the upper body
        p.pose.update(POSE_HOLD)
        p.place(P(*PERSON_AT))
        return p

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.build_room(0.0)
        self.person = self.person_in_bed()
        self.heart = self.make_heart((336, 668))
        self.cover = Rectangle(width=9.2, height=px(1920 - BAND_TOP) + 0.1, fill_color=BG, fill_opacity=1, stroke_width=0).set_z_index(60)
        self.place_cover()
        self.cover.add_updater(lambda m: self.place_cover())
        self.title = VGroup(h["hl"], h["t1"], h["t2"])
        self.add(self.shell, self.gown_m, self.person, self.front, self.heart, self.title, self.cover)
        self.wait(1 / config.frame_rate)
        p = self.person
        # waking: down on the pillow for a blink, then up and staring
        low = dict(p.pose)
        low.update(bob=-26.0)
        up = dict(p.pose)
        self.play(p.pose_to(low, face="flat", run_time=0.16), self.tween("blanket_top", 806.0, run_time=0.16))
        self.play_at(T.word("hook", "արթնանում") - 0.25, p.pose_to(up, face="surprised", run_time=0.45),
                     self.tween("blanket_top", 786.0, run_time=0.45))
        p.idle()
        # a man with an axe by the door: the eyes glint, light runs along the blade
        eyes = self.gown_m.submobjects[-2:]
        edge = stroke_path([P(GOWN_X + 208, 524), P(GOWN_X + 232, 574), P(GOWN_X + 220, 630)], PANEL, sw(6), smooth=True)
        self.play_at(T.word("hook", "կացնով"), *[e.animate(rate_func=there_and_back).scale(1.7) for e in eyes],
                     ShowPassingFlash(edge, time_width=0.7), run_time=0.7)
        # the heart is already racing: waves from the chest, the blanket up to the nose
        self.h_target = 3.2
        waves = VGroup(*[Circle(radius=px(30), stroke_color=PINK, stroke_width=sw(6), fill_opacity=0).move_to(P(212, 820)) for _ in range(3)])
        self.play_at(T.word("hook", "Սիրտդ"), LaggedStart(*[w.animate(rate_func=rate_functions.ease_out_sine).scale(4.6).set_stroke(opacity=0)
                                                             for w in waves], lag_ratio=0.3), self.tween("blanket_top", 742.0),
                     p.face_to("worried"), run_time=1.3)
        self.drop(waves)
        # you understand: the hand finds the lamp's cord, the light comes on: it is your dressing gown
        reach = dict(p.pose)
        reach.update(POSE_REACH)
        self.play_at(T.word("hook", "հասկանում") - 0.1, p.pose_to(reach, run_time=0.45), self.tween("hold", 0.0, run_time=0.3))
        self.play_at(T.word("hook", "խալաթն") - 0.1, self.light_to(1.0, run_time=0.25), run_time=0.25, sfx="ding", sfx_when="end")
        self.h_target = 1.6
        rest = dict(p.pose)
        rest.update(POSE_REST)
        self.play(p.pose_to(rest, face="flat", run_time=0.6), self.tween("blanket_top", 812.0, run_time=0.6))

    # ---------------------------------------------------------------- question: the time strip, into the head
    def time_strip(self) -> dict:
        line = Arrow(P(110, STRIP_Y), P(985, STRIP_Y), buff=0, stroke_color=INK, stroke_width=sw(6), max_tip_length_to_length_ratio=0.03)
        body = flag(("մարմնի ռեակցիա",), PINK, mark=heart_shape(30, color=PANEL, width=2.5)).shift(P(FLAG_X[0], STRIP_Y))
        know = flag(("հասկացա",), TEAL).shift(P(FLAG_X[1], STRIP_Y))
        y = STRIP_Y + 16
        gap = stroke_path([P(FLAG_X[0], y), P(FLAG_X[0], y + 12), P(FLAG_X[1], y + 12), P(FLAG_X[1], y)], INK, sw(5))
        q = label("?", size=40, weight=900).move_to(P((FLAG_X[0] + FLAG_X[1]) / 2, y + 38))
        tag = pill("օրինակ", PANEL, DIM, size=26, weight=750, line=DIM, pad=(26, 16)).move_to(P(900, STRIP_Y + 38))
        return {"line": line, "body": body, "know": know, "gap": gap, "q": q, "tag": tag}

    def question(self):
        T = self.T
        p = self.person
        ts = self.time_strip()
        self.ts = ts
        self.play_at(T.start("question") + 0.02, FadeOut(self.title, shift=UP * px(30)), GrowArrow(ts["line"]), FadeIn(ts["tag"]), run_time=0.45)
        self.play_at(T.word("question", "ավելի") - 0.1, FadeIn(ts["body"], shift=DOWN * px(30)), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("question", "քան"), FadeIn(ts["know"], shift=DOWN * px(30)), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)
        self.play(Create(ts["gap"]), FadeIn(ts["q"], scale=0.4), run_time=0.4)
        # a well-known explanation (a model): into the head, where the brain is a city
        head = to_px(p.head_point())
        self.play_at(T.word("question", "Հայտնի") - 0.1, self.cam_to(0.24, head, (540, 640), rate_func=rate_functions.ease_in_sine),
                     run_time=0.6, sfx="whoosh", sfx_when="end")
        veil = self.hud(Rectangle(width=9.2, height=16.2, fill_color=BG, fill_opacity=1, stroke_width=0)).set_z_index(40)
        self.play(FadeIn(veil), run_time=0.18)
        p.idle(False)
        self.front.clear_updaters()
        self.h_ph.clear_updaters()
        self.heart.clear_updaters()
        self.drop(self.shell, self.gown_m, p, self.front, self.heart, self.h_ph, *ts.values())  # the strip comes back with the full map
        c = city()
        self.c = c
        for key, z in (("brain", -6), ("river", -5), ("bridge", -4.5), ("long", -4), ("short", -4), ("houses", -3), ("trees", -3),
                       ("stops", -3), ("tracks", -3), ("station", -2), ("statue", -2), ("tower", -2), ("rank", -2), ("office", -2),
                       ("eye", -2), ("ear", -2)):
            c[key].set_z_index(z)
        self.grey = VGroup(*[stroke_path([P(x, y) for x, y in r_], GREY, sw(7), smooth=True) for r_ in GREY_ROADS]).set_z_index(-4.2)
        self.pink_road = DashedVMobject(road_colour(SHORT_ROAD, PINK, 13), num_dashes=6, dashed_ratio=0.6).set_z_index(-3.5)
        self.teal_road = road_colour(LONG_ROAD, TEAL, 11).set_z_index(-3.5)
        cam = self.camera.frame
        cam.set(width=9.0 * 0.62).move_to(cam_center((400, 690), (540, 650), 0.62))
        self.place_cover()
        self.drop(veil)
        veil = self.hud(Rectangle(width=9.2, height=16.2, fill_color=BG, fill_opacity=1, stroke_width=0)).set_z_index(40)
        self.model = pill("մոդել", MINT, INK, size=30, weight=850, line=INK, pad=(28, 18)).move_to(P(956, 214)).set_z_index(54)
        self.add(c["brain"], c["station"], veil)
        self.play(FadeOut(veil), run_time=0.22)
        t_ease = T.word("question", "ուղեղումդ")
        d = max(0.2, T.word("question", "մի") - t_ease)
        self.play_at(t_ease, self.cam_home(run_time=d + 1.5, rate_func=rate_functions.ease_in_out_sine),
                     FadeIn(c["short"], run_time=0.6), FadeIn(c["long"], run_time=0.6),
                     Succession(Wait(d), AnimationGroup(*[Create(g_, run_time=0.9) for g_ in self.grey], Create(self.teal_road, run_time=1.4),
                                                        Create(self.pink_road, run_time=0.6))),
                     Succession(Wait(d + 0.9), FadeIn(VGroup(*ts.values()), run_time=0.5)),
                     Succession(Wait(d + 1.0), FadeIn(self.model, scale=0.5, run_time=0.4)))
        self.pin(self.model)  # pinned only now: the camera is at rest
        self.play_at(T.word("question", "կարճ") - 0.1, self.pink_road.animate(rate_func=there_and_back).set_stroke(width=sw(22)), run_time=0.6)

    # ---------------------------------------------------------------- station: the city, the thalamus
    def station(self):
        T = self.T
        c = self.c
        self.play_at(T.start("station") + 0.02, self.set_source("station"), run_time=0.3)
        self.play_at(T.word("station", "ուղեղը"), c["brain"].animate(rate_func=there_and_back).set_stroke(DIM, width=sw(20)), run_time=0.7)
        order = sorted(list(c["houses"]) + list(c["trees"]), key=lambda m: m.get_center()[0])
        self.play_at(T.word("station", "որպես") - 0.1, Create(c["river"], run_time=0.8), FadeIn(c["bridge"], run_time=0.8),
                     LaggedStart(*[FadeIn(m, scale=0.3) for m in order], lag_ratio=0.06, run_time=1.2),
                     FadeIn(VGroup(c["tower"], c["rank"], c["office"], c["statue"], c["stops"]), run_time=1.0))
        # most of what you see and hear comes to the main station first
        side = DashedVMobject(stroke_path([P(160, 612), P(196, 580), P(246, 566), P(278, 566)], DIM, sw(4), smooth=True), num_dashes=7)
        stop = VGroup(Line(P(282, 566), P(282, 544), stroke_color=DIM, stroke_width=sw(3.5)),
                      Circle(radius=px(7), fill_color=PANEL, fill_opacity=1, stroke_color=DIM, stroke_width=sw(3.5)).move_to(P(282, 538)))
        self.side = VGroup(side, stop).set_z_index(-3)
        self.play_at(T.word("station", "Տեսածիդ") - 0.1, FadeIn(c["eye"], scale=0.4), FadeIn(c["ear"], scale=0.4), Create(c["tracks"][0]),
                     Create(c["tracks"][1]), Create(side), FadeIn(stop), run_time=0.7)
        pic = picture_card("sharp", 84)
        tr = tram(0.72)
        self.tram = VGroup(tr, pic.move_to(tr.get_top() + UP * px(46)))
        self.tram.move_to(P(150, 600), aligned_edge=DOWN)
        self.play(FadeIn(self.tram, scale=0.5), run_time=0.3)
        stop_at = P(300, 716)
        self.play_at(T.word("station", "մեծ"), self.tram.animate(rate_func=rate_functions.ease_in_out_sine).move_to(stop_at, aligned_edge=DOWN),
                     run_time=1.0)
        lit = station(1.0).set_z_index(-2)
        self.play_at(T.word("station", "գլխավոր"), Transform(c["station"], lit), *self.legend("թալամուս", "գլխավոր կայարան"), run_time=0.5)
        self.pin_legend()
        self.chips = VGroup(chip("թալամուս", 32, (340, 528)))
        self.play_at(T.word("station", "թալամուսն") - 0.05, FadeIn(self.chips[0], scale=0.5), pop(c["station"], 1.07), run_time=0.45)

    # ---------------------------------------------------------------- fast: the short road to the alarm
    def tram_path(self) -> VMobject:
        return smooth_path([(300, 700), (380, 712)] + LONG_ROAD)

    def fast(self):
        T = self.T
        c = self.c
        self.play_at(T.start("fast") + 0.02, self.set_source("fast"), self.model.animate(rate_func=there_and_back).scale(1.25), run_time=0.5)
        # the picture splits in two; both copies leave together: the sharp one by tram along the long road ...
        path = self.tram_path()
        self.tram_p = ValueTracker(0.0)
        self.tram_cap, self.tram_rate = 0.5, 0.027
        self.tram_p.add_updater(lambda m, dt: m.set_value(min(self.tram_cap, m.get_value() + dt * self.tram_rate)))
        self.tram.add_updater(lambda m: m.move_to(path.point_from_proportion(min(1.0, self.tram_p.get_value())), aligned_edge=DOWN))
        # ... the rough one (a dozen blocks) by scooter up the short road
        rough = picture_card("blocky", 84)
        sc = scooter(0.8)
        self.scoot = VGroup(sc, rough.move_to(sc.get_top() + UP * px(44) + LEFT * px(4)))
        self.scoot.move_to(P(452, 668), aligned_edge=DOWN)
        self.add(self.tram_p)
        self.play_at(T.word("fast", "կարճ") - 0.15, FadeIn(self.scoot, scale=0.4, target_position=self.tram[1]), run_time=0.3)
        self.play(MoveAlongPath(self.scoot, smooth_path(SHORT_ROAD).shift(UP * self.scoot.height / 2)), run_time=0.45,
                  rate_func=rate_functions.ease_in_out_sine)
        self.chips.add(chip("նշաձև մարմին", 30, (640, 634)))
        self.play_at(T.word("fast", "նշաձև") - 0.05, *self.legend("նշաձև մարմին", "ահազանգ"), FadeIn(self.chips[1], scale=0.5),
                     pop(c["tower"], 1.1), run_time=0.45)
        self.pin_legend()
        self.play_at(T.word("fast", "ահազանգը"), pop(c["tower"], 1.18), run_time=0.6)
        # closer: only a rough picture comes this way
        big = picture_card("blocky", 170).move_to(P(446, 520)).set_z_index(3)
        self.play_at(T.word("fast", "Այդ") - 0.3, self.cam_to(0.5, (500, 520), (540, 660)), FadeOut(self.src),
                     *[c_.animate.set_opacity(0) for c_ in self.chips],
                     ReplacementTransform(self.scoot[1], big), FadeOut(self.scoot[0]), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)
        look = siren_tower(look=(-1.0, 0.1)).set_z_index(-2)
        glass = lens(34).move_to(P(528, 548)).set_z_index(4)
        zoomed = VGroup(*[Square(side_length=px(26), fill_color=mix(FAINT, DIM, 0.3), fill_opacity=1, stroke_color=INK, stroke_width=sw(2)).move_to(
            P(528 + dx, 548 + dy)) for dx, dy in ((-13, -13), (13, -13), (-13, 13))]).set_z_index(4)
        self.play_at(T.word("fast", "միայն"), Transform(c["tower"], look), FadeIn(glass, shift=LEFT * px(30)), run_time=0.4)
        self.play(FadeIn(zoomed, scale=0.5), run_time=0.3)
        # something the size of a man by the door: a ruler and a dashed outline, nothing more
        rx = 350
        ruler = VGroup(Line(P(rx, 446), P(rx, 594), stroke_color=INK, stroke_width=sw(5)),
                       *[Line(P(rx, y), P(rx + (16 if i % 2 == 0 else 9), y), stroke_color=INK, stroke_width=sw(3.5))
                         for i, y in enumerate(np.linspace(446, 594, 9))]).set_z_index(3)
        man = VGroup(DashedVMobject(Circle(radius=px(15), stroke_color=PINK, stroke_width=sw(4.5)).move_to(P(302, 466)), num_dashes=10),
                     DashedVMobject(RoundedRectangle(width=px(46), height=px(110), corner_radius=px(18), stroke_color=PINK,
                                                     stroke_width=sw(4.5)).move_to(P(302, 540)), num_dashes=20)).set_z_index(3)
        self.play_at(T.word("fast", "դռան") - 0.1, FadeIn(ruler, shift=UP * px(40)), run_time=0.4)
        self.play_at(T.word("fast", "մարդու"), FadeIn(man, scale=0.7), run_time=0.4)
        # and the alarm goes off: pink rings over the whole city
        loud = siren_tower(on=1.0, look=(-1.0, 0.1)).set_z_index(-2)
        t_on = T.word("fast", "ահազանգը", 1)
        self.play_at(t_on - 0.75, self.cam_home(), FadeOut(VGroup(big, glass, zoomed, ruler, man)), self.set_source("fast"),
                     *[c_.animate.set_opacity(1) for c_ in self.chips], run_time=0.7,
                     rate_func=rate_functions.ease_in_out_sine)
        rings = VGroup(*[Circle(radius=px(40), stroke_color=PINK, stroke_width=sw(7), fill_opacity=0).move_to(P(600, 448)).set_z_index(5)
                         for _ in range(3)])
        self.sfx("thud", at=t_on + 0.1)
        self.play_at(t_on, Transform(c["tower"], loud), run_time=0.15)
        self.play(Wiggle(c["tower"], scale_value=1.12, rotation_angle=0.03 * TAU, run_time=1.1),
                  LaggedStart(*[r_.animate(rate_func=rate_functions.ease_out_sine).scale(15).set_stroke(opacity=0) for r_ in rings],
                              lag_ratio=0.25, run_time=1.15),
                  Succession(Wait(0.4), self.ts["body"].animate(rate_func=there_and_back, run_time=0.5).scale(1.18)))
        self.drop(rings)

    # ---------------------------------------------------------------- taxi: the hypothalamus spreads the order
    def taxi(self):
        T = self.T
        c = self.c
        self.play_at(T.start("taxi") + 0.02, self.set_source("taxi"), run_time=0.3)
        cabs = VGroup(*[taxi(0.9).move_to(P(276 + 64 * i, 892)) for i in range(3)]).set_z_index(1)
        self.chips.add(chip("հիպոթալամուս", 30, (340, 834)))
        self.play_at(T.word("taxi", "հիպոթալամուսը") - 0.1, *self.legend("հիպոթալամուս", "տաքսիների կանգառ"),
                     LaggedStart(*[FadeIn(t_, scale=0.3) for t_ in cabs], lag_ratio=0.2), FadeIn(self.chips[2], scale=0.5), pop(c["rank"], 1.08),
                     run_time=0.6)
        self.pin_legend()
        ring = Circle(radius=px(40), stroke_color=PINK, stroke_width=sw(7), fill_opacity=0).move_to(P(600, 448)).set_z_index(5)
        self.play_at(T.word("taxi", "կայարանի"), ring.animate(rate_func=rate_functions.ease_out_sine).scale(11).set_stroke(opacity=0), run_time=0.8)
        self.drop(ring)
        self.play_at(T.word("taxi", "տաքսիների"), LaggedStart(*[t_.animate(rate_func=there_and_back).shift(UP * px(12)) for t_ in cabs],
                                                               lag_ratio=0.3), run_time=0.7)
        # the order goes out through the whole body: three stations in the strip
        ts = VGroup(*self.ts.values())
        xs = (250, 540, 830)
        kinds = ("heart", "lungs", "arm")
        st = [organ(k_).move_to(P(x, 1082)) for k_, x in zip(kinds, xs)]
        ways = VGroup(*[stroke_path([cabs[i].get_center(), P(276 + 64 * i, 960), P(xs[i], 1000)], GREY, sw(7), smooth=True).set_z_index(-1)
                        for i in range(3)])
        self.play_at(T.word("taxi", "հրամանը") - 0.1, FadeOut(ts, shift=DOWN * px(30)), LaggedStart(*[FadeIn(s_, shift=UP * px(30)) for s_ in st],
                                                                                                    lag_ratio=0.15),
                     LaggedStart(*[Create(w) for w in ways], lag_ratio=0.15), run_time=0.7)
        self.drop(ts)
        self.bph = ValueTracker(0.0)
        self.bph.add_updater(lambda m, dt: m.increment_value(dt * 2.6))
        self.add(self.bph)
        live = []
        for i, (word, sfx_) in enumerate((("Սիրտդ", "pluck1"), ("շնչառությունդ", "pluck2"), ("մկաններդ", "pluck3"))):
            t = T.word("taxi", word)
            path = VMobject().set_points_smoothly([cabs[i].get_center(), P(276 + 64 * i, 960), P(xs[i], 1000)])
            self.play_at(t - 0.55, MoveAlongPath(cabs[i], path), run_time=0.5, rate_func=rate_functions.ease_in_sine)
            on = always_redraw(lambda i=i: organ(kinds[i], 1.0, max(0.0, np.sin(TAU * self.bph.get_value() + i)) ** 2).move_to(P(xs[i], 1082)))
            self.drop(st[i])
            self.add(on)
            self.play(FadeOut(cabs[i], scale=0.4), Flash(P(xs[i], 1082), color=PINK, line_length=px(30), flash_radius=px(92), line_stroke_width=sw(6)),
                      run_time=0.35)
            self.sfx(sfx_, at=t)
            live.append(on)
        self.organs = live
        self.ways = ways

    # ---------------------------------------------------------------- slow: the long road to the detective
    def slow(self):
        T = self.T
        c = self.c
        # the same moment, the same signal: it left together with the scooter, by the longer road
        clocks = VGroup(*[Clock(18, minutes=0).move_to(P(486, y)) for y in (648, 742)],
                        DashedLine(P(486, 668), P(486, 722), dash_length=px(8), stroke_color=INK, stroke_width=sw(3.5))).set_z_index(2)
        self.play_at(T.start("slow") + 0.02, FadeIn(clocks, scale=0.5), FadeOut(self.src), run_time=0.4)
        self.tram_cap, self.tram_rate = 1.0, 0.33
        t_arr = T.word("slow", "կեղև։")
        self.tram_rate = max(0.05, (1.0 - self.tram_p.get_value()) / max(0.5, t_arr - self.now - 0.25))
        lit = office(1.0).set_z_index(-2)
        self.chips.add(chip("կեղև", 30, (876, 410)))
        self.play_at(t_arr - 0.15, Transform(c["office"], lit), FadeIn(self.chips[3], scale=0.5), FadeOut(clocks), run_time=0.4)
        self.tram.clear_updaters()
        self.tram_p.clear_updaters()
        self.drop(self.tram_p)
        # the cortex is the detective: into the office
        self.play_at(T.word("slow", "Կեղևը"), *self.legend("կեղև", "խուզարկու"), run_time=0.4)
        self.pin_legend()
        veil = Rectangle(width=9.2, height=16.2, fill_color=BG, fill_opacity=1, stroke_width=0).set_z_index(40)
        self.play_at(T.word("slow", "խուզարկուն") + 0.1, self.cam_to(0.3, (876, 520), (540, 640), rate_func=rate_functions.ease_in_sine),
                     run_time=0.45)
        self.hud(veil)
        self.play(FadeIn(veil), run_time=0.15)
        self.map_on(False)
        cam = self.camera.frame
        cam.set(width=9.0).move_to(ORIGIN)
        room = self.office_room()
        det = Big(height_px=400, outfit="suit", extras=("hat", "lens"), pose="think", face="flat", z=1.0)
        det.place(P(250, 904))
        board = card(330, 452, radius_px=18).move_to(P(742, 660))
        self.pic_light = 0.0
        pic = VGroup(*gown(0.0, at=(730, 468), k=0.84)).set_z_index(2)
        back = RoundedRectangle(width=px(296), height=px(418), corner_radius=px(12), fill_color=mix(INK, DIM, 0.3), fill_opacity=1,
                                stroke_width=0).move_to(board).set_z_index(1)
        veil.move_to(ORIGIN).scale(1 / 0.3)
        self.add(room, board, back, pic, det)
        self.play(FadeOut(veil), run_time=0.2)
        det.idle()
        # it examines the details ...
        glass = lens(50).move_to(P(600, 560)).set_z_index(4)
        spots = [(730, 458), (730, 506), (700, 610), (722, 668)]  # the hook, the empty hood, the dotted cloth, the belt
        aim = dict(det.pose)
        aim.update(ra=1.25, re=0.5, la=0.16, le=0.06, tilt=-0.08)
        self.play(det.pose_to(aim, face="talk", run_time=0.3), FadeIn(glass, scale=0.5), run_time=0.3)
        rings = VGroup()
        t0 = self.now
        t_mem = T.word("slow", "համեմատում")
        each = max(0.3, (t_mem - 0.2 - t0) / 4)

        def lighten(v0, v1):
            def upd(m, t):
                self.pic_light = v0 + (v1 - v0) * t
                new = gown(self.pic_light, at=(730, 468), k=0.84)
                new.set_z_index(2)
                m.submobjects = list(new.submobjects)
            return UpdateFromAlphaFunc(pic, upd)

        for i, (x, y) in enumerate(spots):
            ring = Circle(radius=px(34), stroke_color=TEAL, stroke_width=sw(6), fill_opacity=0).move_to(P(x, y)).set_z_index(3)
            self.play(glass.animate.move_to(P(x, y)), lighten(i * 0.25, (i + 1) * 0.25), run_time=each * 0.7)
            self.play(Create(ring), run_time=each * 0.3)
            rings.add(ring)
        # ... compares with memory: the album's photo of the same gown by day ...
        photo = VGroup(card(150, 196, radius_px=10), VGroup(*gown(1.0, at=(540 - 12, 960 - 78), k=0.36)))
        photo.move_to(P(940, 470)).rotate(0.1).set_z_index(5)
        self.play_at(t_mem - 0.1, FadeOut(glass), FadeIn(photo, scale=0.4), det.pose_to("think", face="flat", run_time=0.4), run_time=0.4)
        self.play(photo.animate.rotate(-0.16).move_to(P(506, 560)), run_time=0.5, rate_func=rate_functions.ease_in_out_sine)
        same = VGroup(*[Line(P(590, y), P(626, y), stroke_color=TEAL, stroke_width=sw(9)) for y in (552, 572)]).set_z_index(5)
        self.play_at(T.word("slow", "եզրակացնում"), FadeIn(same, scale=0.4), det.pose_to(aim, face="smile", run_time=0.3), run_time=0.3)
        # ... and concludes: a gown
        stamp = VGroup(RoundedRectangle(width=px(300), height=px(96), corner_radius=px(16), fill_color=PANEL, fill_opacity=0.92, stroke_color=TEAL,
                                        stroke_width=sw(8)), label("խալաթ է", size=50, weight=900, color=TEAL).shift(LEFT * px(26)),
                       check_mark(50, TEAL, 11).shift(RIGHT * px(112))).rotate(-0.12).move_to(P(742, 770)).set_z_index(6)
        self.play_at(T.word("slow", "խալաթ"), FadeIn(stamp, scale=2.2), det.pose_to("point", face="smile", run_time=0.25), run_time=0.25,
                     sfx="ding", sfx_when="end")
        # but the alarm has already rung: back on the map, the strip
        t_but = T.word("slow", "Բայց")
        veil2 = Rectangle(width=9.2, height=16.2, fill_color=BG, fill_opacity=1, stroke_width=0).set_z_index(40)
        self.play_at(t_but - 0.3, FadeIn(veil2), run_time=0.2)
        det.idle(False)
        self.drop(room, board, back, pic, det, rings, photo, stamp, same)
        self.map_on(True)
        calm = siren_tower().set_z_index(-2)
        phone = stroke_path([P(770, 540), P(716, 500), P(660, 470), P(632, 470)], TEAL, sw(6), smooth=True).set_z_index(2)
        self.play(FadeOut(veil2), run_time=0.2)
        ts = VGroup(*self.ts.values())
        for o in self.organs:
            o.clear_updaters()
        small = always_redraw(lambda: organ("heart", 1.0, max(0.0, np.sin(TAU * self.bph.get_value())) ** 2, r=40).move_to(P(1010 - 60, 1040)))
        self.play_at(t_but + 0.1, Create(phone), Transform(c["tower"], calm), FadeOut(VGroup(*self.organs, self.ways)), FadeIn(ts), run_time=0.6)
        self.add(small)
        self.organs = [small]
        self.play_at(T.word("slow", "հնչել"), self.ts["know"].animate(rate_func=there_and_back).scale(1.2),
                     self.ts["gap"].animate(rate_func=there_and_back).set_stroke(width=sw(9)), run_time=0.6)
        self.phone = phone

    def map_group(self) -> list:
        c = self.c
        return [c[k] for k in ("brain", "river", "bridge", "long", "short", "houses", "trees", "stops", "tracks", "station", "statue", "tower",
                               "rank", "office", "eye", "ear")] + [self.grey, self.pink_road, self.teal_road, self.side, self.chips, self.tram]

    def map_on(self, on: bool):
        if on:
            self.add(*self.map_group())
        else:
            self.drop(*self.map_group())

    def office_room(self) -> VGroup:
        """The detective's office: a wall, a floor, a shelf with the albums, a desk."""
        g = VGroup(RoundedRectangle(width=px(X1 - X0), height=px(Y1 - Y0), corner_radius=px(30), fill_color=PANEL, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(6)).move_to(P((X0 + X1) / 2, (Y0 + Y1) / 2)),
                   Line(P(X0 + 3, FLOOR), P(X1 - 3, FLOOR), stroke_color=INK, stroke_width=sw(4)))
        g.add(Rectangle(width=px(190), height=px(14), fill_color=WOOD_D, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(940 - 40, 532)))
        for i, col in enumerate((TEAL, FAINT, DIM, MINT, FAINT)):
            g.add(Rectangle(width=px(24), height=px(70 + 8 * (i % 2)), fill_color=col, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).move_to(
                P(830 + 30 * i, 490 - 4 * (i % 2))))
        g.add(Rectangle(width=px(150), height=px(110), fill_color=mix(TEAL, PANEL, 0.75), fill_opacity=1, stroke_color=INK, stroke_width=sw(6)).move_to(P(180, 500)))
        g.add(Line(P(180, 445), P(180, 555), stroke_color=INK, stroke_width=sw(4)), Line(P(105, 500), P(255, 500), stroke_color=INK, stroke_width=sw(4)))
        g.add(Rectangle(width=px(250), height=px(18), fill_color=WOOD_D, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(470, 800)))
        for x in (360, 580):
            g.add(Rectangle(width=px(14), height=px(92), fill_color=WOOD_D, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x, 855)))
        g.set_z_index(-1)
        return g

    # ---------------------------------------------------------------- evidence: rats, then a small group of patients
    def evidence(self):
        T = self.T
        # the map steps back; a lab card: rats and a sound
        live = self.organs[0]
        live.clear_updaters()
        self.bph.clear_updaters()
        map_g = Group(*self.map_group(), self.phone, live, *self.ts.values())
        veil = Rectangle(width=9.2, height=px(BAND_TOP - 380), fill_color=BG, fill_opacity=1, stroke_width=0).move_to(P(540, (380 + BAND_TOP) / 2)).set_z_index(8)
        box_y = (500, 640)
        cardm = card(940, 770, radius_px=30).move_to(P(540, 782)).set_z_index(9)
        th = chip("թալամուս", 38, (224, box_y[1]))
        am = chip("նշաձև մարմին", 38, (790, box_y[1]))
        cx = chip("լսողական կեղև", 38, (510, box_y[0]))
        a_, b_ = th.get_right() + RIGHT * px(8), am.get_left() + LEFT * px(8)
        short = VGroup(DashedLine(a_, b_ + LEFT * px(26), dash_length=px(18), stroke_color=PINK, stroke_width=sw(9)),
                       Triangle(fill_color=PINK, fill_opacity=1, stroke_width=0).scale(px(15)).rotate(-PI / 2).move_to(b_ + LEFT * px(13)))
        guess = label("ենթադրվող ուղի", size=30, weight=850, color=PINK).move_to(P(510, box_y[1] + 46))
        up = Arrow(th.get_top() + UP * px(6), cx.get_left() + LEFT * px(8) + DOWN * px(8), buff=0, stroke_color=TEAL, stroke_width=sw(8),
                   max_tip_length_to_length_ratio=0.14)
        dn = Arrow(cx.get_right() + RIGHT * px(8) + DOWN * px(8), am.get_top() + UP * px(6), buff=0, stroke_color=TEAL, stroke_width=sw(8),
                   max_tip_length_to_length_ratio=0.14)
        floor_y = 1066
        bars = VGroup(*[Line(P(x, floor_y), P(x, floor_y + 34), stroke_color=DIM, stroke_width=sw(4)) for x in range(120, 961, 28)],
                      Line(P(108, floor_y), P(972, floor_y), stroke_color=INK, stroke_width=sw(5)))
        rt = rat(0.0, 1.0, 1.6).shift(P(450, floor_y) - ORIGIN)
        spk = speaker(1.5).move_to(P(186, 812))
        year = pill("առնետներ, 1984", PANEL, DIM, size=28, weight=750, line=DIM, pad=(26, 16)).move_to(P(820, 428))
        lab = VGroup(th, am, cx, short, guess, up, dn, bars, rt, spk, year).set_z_index(10)
        self.leg.clear_updaters()
        self.play_at(T.start("evidence") + 0.02, FadeIn(veil), FadeIn(cardm, shift=UP * px(60)), FadeIn(VGroup(bars, rt, spk, year), shift=UP * px(60)),
                     FadeOut(self.leg, shift=UP * px(14)), self.set_source("rats"), run_time=0.5)
        self.drop(*map_g)
        self.drop(self.bph)
        self.play_at(T.word("evidence", "պարզեցին"), LaggedStart(FadeIn(th, scale=0.6), FadeIn(cx, scale=0.6), FadeIn(am, scale=0.6), lag_ratio=0.25),
                     run_time=0.7)
        walk = rat(0.0, 0.0, 1.6).shift(P(520, floor_y) - ORIGIN).set_z_index(10)
        self.play_at(T.word("evidence", "առնետները"), Transform(rt, walk), run_time=0.5)
        self.play_at(T.word("evidence", "լսողական") - 0.1, GrowArrow(up), GrowArrow(dn), run_time=0.6)
        # the auditory cortex damaged: still they learned to freeze at the sound
        xx = cross_mark(110, PINK, 14).move_to(cx).set_z_index(11)
        self.play_at(T.word("evidence", "վնասված") - 0.1, Create(xx[0]), Create(xx[1]), up.animate.set_color(GREY), dn.animate.set_color(GREY),
                     cx.animate.set_opacity(0.45), run_time=0.45)
        self.play_at(T.word("evidence", "այնուամենայնիվ"), FadeIn(short, shift=RIGHT * px(30)), FadeIn(guess), run_time=0.5)
        arcs = sound_arcs(spk.get_right() + RIGHT * px(6), direction=-0.3).set_z_index(10)
        frozen = rat(1.0, 1.0, 1.6).shift(P(520, floor_y) - ORIGIN).set_z_index(10)
        self.play_at(T.word("evidence", "սովորում") - 0.1, LaggedStart(*[FadeIn(a, shift=RIGHT * px(16)) for a in arcs], lag_ratio=0.25), run_time=0.5)
        self.play_at(T.word("evidence", "քարանալ") - 0.1, Transform(rt, frozen), run_time=0.22, sfx="ding", sfx_when="end")
        self.play(Wiggle(rt, scale_value=1.03, rotation_angle=0.004 * TAU, n_wiggles=7), run_time=0.7)
        # the training before: the sound together with a shock
        iy = 776
        inset = VGroup(card(450, 156, radius_px=18).move_to(P(756, iy)), speaker(0.55).move_to(P(600, iy - 22)),
                       sound_arcs(P(630, iy - 22), direction=-0.2, n=2).scale(0.55, about_point=P(630, iy - 22)),
                       zigzag(58).rotate(PI / 2).move_to(P(790, iy - 24)), label("+", size=44, weight=900).move_to(P(722, iy - 22)),
                       label("ուսուցում՝ ձայն և հոսանք", size=30, weight=850).move_to(P(756, iy + 44))).set_z_index(12)
        self.play_at(T.word("evidence", "զուգակցվում") - 0.1, FadeIn(inset, scale=0.7), run_time=0.4)
        # a small group of patients: faces, recordings inside the amygdala
        cardh = card(940, 770, radius_px=30).move_to(P(540, 782)).set_z_index(13)
        who = pill("դեմքեր · հիվանդների փոքր խումբ", MINT, INK, size=30, weight=850, line=INK, pad=(30, 18)).move_to(P(540, 402))
        hd = profile_head(330).move_to(P(270, 596))
        mini = siren_tower(k=0.62, at=(250, 652))
        wires = VGroup(*[Line(P(x0, 430), P(246 + dx, 588), stroke_color=INK, stroke_width=sw(3.5)) for x0, dx in ((150, -6), (196, 8))])
        face = Head(210, hair=mix(INK, DIM, 0.12), style="bob", face="surprised").move_to(P(700, 590))
        drawn = pill("նկարազարդում", PANEL, DIM, size=26, weight=750, line=DIM, pad=(26, 16)).move_to(P(880, 716))
        r0, r1, ry = 150, 930, 1010
        per = (r1 - r0) / 200.0
        rule = VGroup(Line(P(r0, ry), P(r1, ry), stroke_color=INK, stroke_width=sw(5)),
                      *[Line(P(r0 + v * per, ry), P(r0 + v * per, ry + 14), stroke_color=INK, stroke_width=sw(4)) for v in (0, 50, 100, 150, 200)],
                      *[label(str(v), size=28, weight=750, color=DIM).move_to(P(r0 + v * per, ry + 40)) for v in (0, 50, 100, 150, 200)],
                      label("մվ", size=28, weight=850, color=DIM).move_to(P(r1 + 44, ry + 40)))
        what = label("վախի հետ կապված արձագանք", size=32, weight=850).move_to(P(540, 802))
        note = label("դեմքերի փորձ է, ոչ թե խալաթի", size=30, weight=850, color=DIM).move_to(P(540, 1118))
        human = VGroup(who, hd, mini, wires, face, drawn, rule, what).set_z_index(14)
        self.play_at(T.word("evidence", "հիվանդների") - 0.25, FadeIn(cardh, shift=LEFT * px(200)), FadeIn(VGroup(who, hd), shift=LEFT * px(200)),
                     self.set_source("faces"), run_time=0.5, rate_func=rate_functions.ease_out_cubic)
        self.drop(cardm, lab, xx, arcs, inset)
        self.play_at(T.word("evidence", "գրանցումներում"), Create(wires), run_time=0.5)
        self.play_at(T.word("evidence", "նշաձև"), FadeIn(mini, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        dotx = ValueTracker(0.0)
        sig = always_redraw(lambda: dot(11, YELLOW, INK, 3.5).move_to(P(r0 + dotx.get_value() * per, ry)).set_z_index(15))
        t_74 = T.word("evidence", "շուտ") + 0.2
        t_face = T.word("evidence", "վախեցած")
        self.play_at(t_face - 0.3, FadeIn(face, scale=0.5), FadeIn(drawn), run_time=0.3)
        self.play(Flash(face.get_center(), color=YELLOW, line_length=px(40), flash_radius=px(110), line_stroke_width=sw(7)), run_time=0.3)
        self.play_at(T.word("evidence", "սկսվում"), FadeIn(rule, shift=UP * px(20)), FadeIn(what), run_time=0.4)
        self.add(sig)
        self.play(dotx.animate(rate_func=linear).set_value(74), run_time=max(0.3, t_74 - self.now))
        f74 = flag(("74 մվ", "նշաձև մարմին"), PINK, size=40, side=-1, pole=150).shift(P(r0 + 74 * per, ry)).set_z_index(15)
        self.sfx("chime")
        self.play(FadeIn(f74, shift=DOWN * px(30)), pop(mini, 1.3), run_time=0.3, rate_func=rate_functions.ease_out_back)
        later = flag(("տեսողական կեղև՝", "ավելի ուշ"), TEAL, size=30, side=-1, dashed=True, pole=128).shift(P(r0 + 164 * per, ry)).set_z_index(15)
        t_late = T.word("evidence", "տեսողական")
        self.play_at(t_late - 0.5, dotx.animate(rate_func=linear).set_value(164), run_time=0.5)
        self.play(FadeIn(later, shift=DOWN * px(30)), FadeIn(note.set_z_index(15)), run_time=0.35)
        sig.clear_updaters()
        self.lab2 = VGroup(cardh, human, sig, f74, later, note)
        self.veil = veil

    # ---------------------------------------------------------------- why: the two errors cost differently
    def why(self):
        """v2 (Hayk, Q36, 2026-12-08): the two prices, then the story from webinar 1: two people thousands of years ago, a
        rustle in the bush; one thinks 'lion' and runs, the other goes to check; usually it is the wind, but on the day it
        is a lion only the first comes home, and his genes are ours. So, probably, we see danger and faces where there are
        none: two dots and a curve are a face."""
        T = self.T
        gz = 16
        from brain_kit import thought_bubble  # only here: the rest of this scene predates brain_kit
        lion_svg = Path(__file__).resolve().parents[2] / "fear_two_roads" / "assets" / "openmoji" / "1F981.svg"
        ask = label("Ինչո՞ւ", size=150, weight=900).move_to(P(540, 660)).set_z_index(gz)
        self.play_at(T.start("why") + 0.02, FadeOut(self.lab2, shift=LEFT * px(300)), self.set_source("why"), FadeIn(ask, scale=0.5),
                     run_time=0.5)
        maybe = pill("հնարավոր բացատրություն", MINT, INK, size=30, weight=850, line=INK, pad=(28, 18)).move_to(P(540, 402)).set_z_index(gz)
        self.play_at(T.word("why", "Հնարավոր") - 0.1, FadeOut(ask, shift=UP * px(60)), FadeIn(maybe, scale=0.6), run_time=0.35)
        # two mistakes, two prices: a small one and a huge one
        tags = VGroup(price_tag().move_to(P(330, 600)), price_tag().move_to(P(750, 600))).set_z_index(gz)
        cheap = Rectangle(width=px(70), height=px(40), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            P(330, 880)).set_z_index(gz)
        dear = Rectangle(width=px(70), height=px(210), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            P(750, 795)).set_z_index(gz)
        self.play_at(T.word("why", "գինը") - 0.25, LaggedStart(*[FadeIn(t_, shift=DOWN * px(40)) for t_ in tags], lag_ratio=0.3), run_time=0.6)
        self.play_at(T.word("why", "տարբեր") - 0.1, GrowFromEdge(cheap, DOWN), GrowFromEdge(dear, DOWN), run_time=0.6, sfx="thud", sfx_when="end")
        # thousands of years ago: grass, a bush, two people
        ground = Line(P(80, 960), P(1000, 960), stroke_color=INK, stroke_width=sw(5))
        grass = VGroup(*[stroke_path([P(x, 960), P(x + 9, 932), P(x + 18, 960)], mix(TEAL, BG, 0.25), sw(5)) for x in range(100, 990, 64)])
        land = VGroup(ground, grass).set_z_index(gz)
        full = bush(1.15).move_to(P(800, 846)).set_z_index(gz + 1)
        tail, leaves, eyes = full[0], full[1], full[2]
        tail.remove(*tail[2:])  # a lion's tail, not the book's tiger: no stripes, a tuft at the end
        tail.add(Circle(radius=px(17), fill_color=mix(YELLOW, INK, 0.3), fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            tail[1].get_end()))
        self.play_at(T.word("why", "Պատկերացրու") - 0.15, FadeOut(VGroup(tags, cheap, dear), shift=UP * px(60)), FadeIn(land),
                     FadeIn(leaves, scale=0.8), run_time=0.5)
        a = Big(height_px=290, outfit="casual", torso="#C9A46B", pose="stand", face="flat", z=float(gz + 2)).place(P(200, 960))
        b = Big(height_px=290, outfit="casual", torso=MINT, hair=DIM, pose="stand", face="flat", z=float(gz + 2)).place(P(400, 960))
        for g in (a, b):
            g.alpha = 0.0
            g.refresh()
        self.add(a, b)
        self.play_at(T.word("why", "երկու", 1) - 0.1, a.fade_to(1.0), b.fade_to(1.0), run_time=0.4)
        a.idle()
        b.idle()
        when = pill("հազարավոր տարիներ առաջ", PANEL, INK, size=30, weight=850, line=INK, pad=(28, 18)).move_to(P(600, 470)).set_z_index(gz)
        self.play_at(T.word("why", "հազարավոր") - 0.1, FadeIn(when, scale=0.6), run_time=0.35)
        # something rustles in the bush
        arcs = sound_arcs(P(800, 720), direction=PI / 2, n=2, color=INK).set_z_index(gz + 1)
        self.play_at(T.word("why", "խշխշում") - 0.1, Wiggle(leaves, scale_value=1.06, rotation_angle=0.02 * TAU),
                     FadeIn(arcs, shift=UP * px(14)), run_time=0.7, sfx="swish")
        self.play(FadeOut(arcs), run_time=0.2)
        # one decides it's a lion and runs
        bub = thought_bubble(50, 440, 330, 590, tail=[(190, 606, 10), (204, 630, 7)], radius_px=40).set_z_index(gz + 3)
        lion = icon(lion_svg, 110).move_to(P(190, 515)).set_z_index(gz + 4)
        self.play_at(T.word("why", "Մեկը") - 0.1, a.face_to("worried", look=(1, 0)), run_time=0.3)
        self.play_at(T.word("why", "առյուծ", 0) - 0.15, FadeIn(VGroup(bub, lion), scale=0.4), run_time=0.35)
        self.play_at(T.word("why", "փախչում") - 0.1, FadeOut(VGroup(bub, lion)), a.walk_to(P(-160, 960), steps=4), run_time=0.8)
        # the other goes to check
        self.play_at(T.word("why", "Մյուսը") - 0.05, b.face_to("think", look=(1, 0)), run_time=0.3)
        self.play_at(T.word("why", "ստուգելու") - 0.3, b.walk_to(P(610, 960), steps=3), run_time=0.9)
        # it was the wind; the first one comes back, scared for nothing
        wind = VGroup(*[stroke_path([P(560, y), P(700, y - 14), P(860, y + 6), P(1000, y - 10)], mix(INK, BG, 0.45), sw(5), smooth=True)
                        for y in (760, 810, 860)]).set_z_index(gz + 2)
        self.play_at(T.word("why", "քամին") - 0.15, LaggedStart(*[Create(w) for w in wind], lag_ratio=0.2),
                     Wiggle(leaves, scale_value=1.04, rotation_angle=0.015 * TAU), b.face_to("smile", look=(0.3, 0)), run_time=0.7)
        self.play_at(T.word("why", "իզուր") - 0.6, a.walk_to(P(200, 960), steps=3), FadeOut(wind, run_time=0.3), run_time=0.7)
        self.play(a.face_to("flat", look=(1, 0)), run_time=0.25)
        # but on the day it really is a lion, the second one does not come back
        self.play_at(T.word("why", "Բայց") - 0.1, b.walk_to(P(640, 960), steps=1), run_time=0.4)
        self.play_at(T.word("why", "առյուծ", 1) - 0.1, FadeIn(eyes, scale=0.4), FadeIn(tail, shift=LEFT * px(20)),
                     b.face_to("worried", look=(1, 0.3)), run_time=0.35, sfx="thud")
        gone = cross_mark(90, PINK, 14).move_to(P(640, 800)).set_z_index(gz + 4)
        self.play_at(T.word("why", "վերադառնում") - 0.3, b.fade_to(0.0), Create(gone[0]), Create(gone[1]), run_time=0.5)
        # and the genes go on with the first one
        kids = [Big(height_px=h, outfit="casual", torso=t, pose="stand", face="smile", z=float(gz + 2)).place(P(x, 960))
                for h, t, x in ((200, "#C9A46B", 330), (170, MINT, 430), (150, "#C9A46B", 520))]
        for g in kids:
            g.alpha = 0.0
            g.refresh()
        self.add(*kids)
        arrow = Arrow(P(270, 640), P(560, 640), buff=0, stroke_color=TEAL, stroke_width=sw(8),
                      max_tip_length_to_length_ratio=0.12).set_z_index(gz + 3)
        self.play_at(T.word("why", "գեները") - 0.1, a.face_to("smile"), GrowArrow(arrow), run_time=0.45)
        self.play_at(T.word("why", "սերունդներին") - 0.1, LaggedStart(*[g.fade_to(1.0) for g in kids], lag_ratio=0.3), run_time=0.8)
        for g in kids:
            g.idle()
        # so, probably, we see danger and faces where there are none
        self.play_at(T.word("why", "Դրա") - 0.1, FadeOut(VGroup(land, leaves, eyes, tail, gone, arrow, when)),
                     *[g.fade_to(0.0) for g in kids], run_time=0.5)
        for g in (b, *kids):
            g.idle(False)
        self.drop(b, *kids)

        def socket() -> VGroup:
            plate = RoundedRectangle(width=px(190), height=px(190), corner_radius=px(36), fill_color=PANEL, fill_opacity=1,
                                     stroke_color=INK, stroke_width=sw(5))
            slots = [RoundedRectangle(width=px(20), height=px(52), corner_radius=px(8), fill_color=INK, fill_opacity=1,
                                      stroke_width=0).shift(RIGHT * px(dx) + UP * px(22)) for dx in (-38, 38)]
            hole = Circle(radius=px(15), fill_color=INK, fill_opacity=1, stroke_width=0).shift(DOWN * px(48))
            return VGroup(plate, *slots, hole)

        sock = socket().move_to(P(800, 600)).set_z_index(gz + 2)
        self.play_at(T.word("why", "դեմք", 0) - 0.1, FadeIn(sock, scale=0.6), a.face_to("worried", look=(1, 0.2)), run_time=0.4)
        self.play_at(T.word("why", "չկան") - 0.1, Wiggle(sock, scale_value=1.05, rotation_angle=0.01 * TAU), run_time=0.5)
        # two dots and a curve are already a face for us
        dots = VGroup(*[Dot(P(x, 820), radius=px(14), color=INK) for x in (740, 860)]).set_z_index(gz + 2)
        curve = ArcBetweenPoints(P(730, 890), P(870, 890), angle=0.9, stroke_color=INK, stroke_width=sw(9)).set_z_index(gz + 2)
        ring = Circle(radius=px(120), stroke_color=INK, stroke_width=sw(6)).move_to(P(800, 850)).set_z_index(gz + 2)
        self.play_at(T.word("why", "կետն") - 0.1, LaggedStart(*[FadeIn(d, scale=0.3) for d in dots], lag_ratio=0.4), run_time=0.5)
        self.play_at(T.word("why", "կոր") - 0.05, Create(curve), run_time=0.45)
        self.play_at(T.word("why", "դեմք", 1) - 0.1, Create(ring), a.face_to("grin", look=(1, 0.2)), run_time=0.4,
                     sfx="ding", sfx_when="end")
        self.play(pop(VGroup(dots, curve, ring), 1.12), run_time=0.25)  # ends before the doubt beat starts
        self.why_stuff = VGroup(maybe, sock, dots, curve, ring)
        self.cook = a  # the doubt beat fades this person out, as it did the v1 cook

    def kitchen(self) -> VGroup:
        g = VGroup(RoundedRectangle(width=px(X1 - X0), height=px(Y1 - Y0 - 30), corner_radius=px(30), fill_color=PANEL, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(6)).move_to(P((X0 + X1) / 2, (Y0 + 30 + Y1) / 2)),
                   Line(P(X0 + 3, FLOOR), P(X1 - 3, FLOOR), stroke_color=INK, stroke_width=sw(4)),
                   Rectangle(width=px(430), height=px(26), fill_color=WOOD_D, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(700, 876 - 60)),
                   Rectangle(width=px(400), height=px(72), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(700, 865)))
        g.add(toaster().shift(P(560, 803) - ORIGIN))
        g.set_z_index(16)
        return g

    # ---------------------------------------------------------------- doubt: many roads; what is well supported
    def doubt(self):
        T = self.T
        c = self.c
        self.cook.idle(False)
        cam = self.camera.frame
        self.map_on(True)
        self.drop(self.tram)
        self.add(*self.ts.values())
        self.play_at(T.start("doubt") + 0.02, FadeOut(self.why_stuff), self.cook.fade_to(0.0), FadeOut(self.veil), self.set_source("doubt"),
                     cam.animate(rate_func=there_and_back).scale(0.86), run_time=0.7, sfx="whoosh", sfx_when="mid")
        self.drop(self.cook)
        q = label("?", size=190, weight=900, color=PINK).move_to(P(560, 690)).set_z_index(6)
        self.play_at(T.word("doubt", "այսքան"), FadeIn(q, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        web = VGroup(*[stroke_path([P(x, y) for x, y in r_], GREY, sw(6), smooth=True) for r_ in WEB]).set_z_index(-4.2)
        simp = pill("սխեման պարզեցված է", PANEL, INK, size=30, weight=850, line=INK, pad=(28, 18)).move_to(P(540, 956)).set_z_index(6)
        self.play_at(T.word("doubt", "Ճանապարհները") - 0.1, FadeOut(q), LaggedStart(*[Create(w) for w in web], lag_ratio=0.12), run_time=1.5)
        self.play(FadeIn(simp, scale=0.6), run_time=0.3)
        # how much the short road matters in people is still argued about
        hq = VGroup(profile_head(90).move_to(P(470, 590)), label("?", size=60, weight=900, color=PINK).move_to(P(536, 566))).set_z_index(6)
        self.play_at(T.word("doubt", "կարճ") - 0.2, FadeIn(hq, scale=0.5), self.pink_road.animate(rate_func=there_and_back).set_stroke(width=sw(24)),
                     run_time=0.8)
        self.play(self.pink_road.animate(rate_func=there_and_back).set_stroke(width=sw(5)), run_time=0.8)
        # one thing is well supported: the strip comes forward
        dimv = Rectangle(width=px(1000), height=px(600), fill_color=BG, fill_opacity=0.74, stroke_width=0).move_to(P(540, 676)).set_z_index(7)
        y = 900
        line = Arrow(P(96, y), P(1000, y), buff=0, stroke_color=INK, stroke_width=sw(7), max_tip_length_to_length_ratio=0.03)
        body = flag(("մարմնի ռեակցիա",), PINK, size=34, pole=150, mark=heart_shape(34, color=PANEL, width=2.5)).shift(P(140, y))
        know = flag(("գիտակցված", "գնահատում"), TEAL, size=34, pole=190, mark=lens(13)).shift(P(650, y))
        feel = flag(("վախի զգացողություն",), DIM, size=28, dashed=True, pole=290).shift(P(360, y))
        gy = y + 22
        gap = stroke_path([P(140, gy), P(140, gy + 14), P(650, gy + 14), P(650, gy)], INK, sw(6))
        tag = pill("օրինակ", PANEL, DIM, size=26, weight=750, line=DIM, pad=(26, 16)).move_to(P(900, y + 50))
        big = VGroup(line, body, know, feel, gap, tag).set_z_index(8)
        old = VGroup(*self.ts.values())
        self.play_at(T.word("doubt", "Բայց") - 0.1, FadeIn(dimv), FadeOut(hq), FadeOut(simp), FadeOut(old), GrowArrow(line), FadeIn(tag), run_time=0.5)
        self.play(FadeIn(body, shift=DOWN * px(30)), run_time=0.3)
        self.play_at(T.word("doubt", "պաշտպանական") - 0.05, body.animate(rate_func=there_and_back).scale(1.12), run_time=0.5)
        may = pill("կարող են", MINT, INK, size=32, weight=850, line=INK, pad=(28, 18)).move_to(P(395, gy + 62)).set_z_index(9)
        self.play_at(T.word("doubt", "կարող") - 0.1, Create(gap), FadeIn(may, scale=0.5), run_time=0.5)
        self.play_at(T.word("doubt", "գիտակցաբար") - 0.1, FadeIn(know, shift=DOWN * px(30)), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("doubt", "կգնահատես") + 0.2, FadeIn(feel, shift=DOWN * px(20)), run_time=0.3)
        # v2 (Hayk, Q37): the popped balloon is the startle reflex, a short circuit in the brainstem (DAVIS82: about 8 ms in
        # rats), even faster than the amygdala road; its own short path, above the dimmed strip
        bz = 10
        # its own card above the flags (on the dimmed map the labels collided: v2 try, 2026-12-08)
        inset = RoundedRectangle(width=px(900), height=px(240), corner_radius=px(24), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                 stroke_width=sw(5)).move_to(P(560, 492)).set_z_index(bz - 1)
        body_b = Ellipse(width=px(100), height=px(130), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(250, 455))
        knot = Polygon(P(240, 532), P(260, 532), P(250, 518), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        string = stroke_path([P(250, 532), P(243, 558), P(257, 582), P(250, 604)], INK, sw(4), smooth=True)
        balloon = VGroup(body_b, knot, string).set_z_index(bz)
        burst = VGroup(*[Line(P(250 + 62 * np.cos(a_), 455 + 62 * np.sin(a_)), P(250 + 104 * np.cos(a_), 455 + 104 * np.sin(a_)),
                              stroke_color=INK, stroke_width=sw(7)) for a_ in np.linspace(0, TAU, 9)[:-1]]).set_z_index(bz)
        head_p = profile_head(200).move_to(P(640, 492)).set_z_index(bz)
        reflex = stroke_path([P(632, 505), P(650, 560), P(648, 600)], TEAL, sw(12), smooth=True).set_z_index(bz + 1)
        stem = pill("ուղեղի բուն", MINT, INK, size=30, weight=850, line=INK, pad=(26, 16)).move_to(P(850, 575)).set_z_index(bz + 1)
        ms = VGroup(label("8 մվ", size=64, weight=900, color=PINK).move_to(P(860, 430)),
                    label("առնետներ", size=30, weight=750, color=DIM).move_to(P(860, 482))).set_z_index(bz + 1)
        self.play_at(T.word("doubt", "Օրինակ") - 0.1, FadeIn(inset, scale=0.9), FadeIn(balloon, scale=0.5), FadeIn(head_p, shift=LEFT * px(30)),
                     run_time=0.4)
        self.play_at(T.word("doubt", "պայթած") - 0.05, FadeOut(VGroup(body_b, knot), scale=1.4), FadeOut(string), FadeIn(burst, scale=0.6),
                     run_time=0.25, sfx="pop")
        self.play_at(T.word("doubt", "թռչելն") - 0.05, Create(reflex), FadeOut(burst), run_time=0.45)
        self.play_at(T.word("doubt", "բնի") - 0.1, FadeIn(stem, scale=0.6), run_time=0.35)
        self.play_at(T.word("doubt", "8") - 0.1, FadeIn(ms, scale=0.6), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.doubt_stuff = VGroup(web, dimv, big, may, inset, head_p, reflex, stem, ms)

    # ---------------------------------------------------------------- long_pointer
    def long_pointer(self):
        T = self.T
        veil = Rectangle(width=9.2, height=px(BAND_TOP - 150), fill_color=BG, fill_opacity=1, stroke_width=0).move_to(
            P(540, (150 + BAND_TOP) / 2)).set_z_index(20)
        # card 1: what adrenaline does with the body
        c1 = card(900, 470, radius_px=30).move_to(P(540, 660)).set_z_index(21)
        body = Big(height_px=300, outfit="casual", pose="stand", face="surprised", z=22.0)
        body.place(P(300, 850))
        kinds = ("heart", "lungs", "arm")
        orgs = VGroup(*[organ(k_, 0.0, r=58).move_to(P(560 + 150 * i, 600 + (70 if i == 1 else 0))) for i, k_ in enumerate(kinds)]).set_z_index(22)
        eye = VGroup(Circle(radius=px(58), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)), eye_icon(70)).move_to(P(710, 800)).set_z_index(22)
        drop = blob([np.array([px(x), px(y), 0]) for x, y in ((0, 20), (12, -4), (0, -16), (-12, -4))], PINK, width=3.5).move_to(P(300, 560)).set_z_index(23)
        g1 = Group(c1, body, orgs, eye, drop)
        self.play_at(T.start("long_pointer") + 0.02, FadeIn(veil), FadeIn(g1, shift=LEFT * px(200)), run_time=0.45, rate_func=rate_functions.ease_out_cubic)
        self.model.clear_updaters()
        self.leg.clear_updaters()
        self.drop(*self.map_group(), self.doubt_stuff, self.src, self.model, self.phone)
        self.drop(self.tram)
        self.src = None
        hot = VGroup(*[organ(k_, 1.0, 0.6, r=58).move_to(o) for k_, o in zip(kinds, orgs)]).set_z_index(22)
        self.play_at(T.word("long_pointer", "ադրենալինը") - 0.1, drop.animate.move_to(P(300, 760)),
                     LaggedStart(*[Transform(a, b_) for a, b_ in zip(orgs, hot)], lag_ratio=0.3), pop(eye, 1.2), run_time=1.2)
        # card 2: it does not pass at once (an example: no duration is given)
        c2 = card(900, 470, radius_px=30).move_to(P(540, 660)).set_z_index(24)
        calm = Big(height_px=300, outfit="casual", pose="stand", face="worried", z=25.0)
        calm.place(P(270, 850))
        small_gown = VGroup(*gown(1.0, at=(470, 500), k=0.5)).set_z_index(25)
        clk = Clock(64, minutes=0).move_to(P(690, 560)).set_z_index(25)
        lvl = ValueTracker(1.0)
        def tube_now():
            return VGroup(
                RoundedRectangle(width=px(54), height=px(200), corner_radius=px(22), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                 stroke_width=sw(5)).move_to(P(860, 640)),
                Rectangle(width=px(40), height=px(max(4, 176 * lvl.get_value())), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(
                    P(860, 728 - 88 * lvl.get_value()))).set_z_index(25)

        tube = tube_now()
        ex = pill("օրինակ", PANEL, DIM, size=26, weight=750, line=DIM, pad=(26, 16)).move_to(P(820, 800)).set_z_index(25)
        heart2 = heart_shape(56).move_to(P(372, 640)).set_z_index(25)
        g2 = Group(c2, calm, small_gown, clk, tube, ex, heart2)
        self.play_at(T.word("long_pointer", "ինչու") - 0.1, FadeIn(g2, shift=LEFT * px(200)), run_time=0.45, rate_func=rate_functions.ease_out_cubic)
        tube.add_updater(lambda m: setattr(m, "submobjects", list(tube_now().submobjects)))
        t_see = T.word("long_pointer", "տե՛ս") - 0.1
        self.play(clk.minutes.animate(rate_func=linear).set_value(20), lvl.animate(rate_func=linear).set_value(0.55),
                  Succession(*[heart2.animate(rate_func=there_and_back).scale(1.25) for _ in range(5)]),
                  Wiggle(calm, scale_value=1.0, rotation_angle=0.004 * TAU, n_wiggles=14), run_time=max(0.6, t_see - self.now))
        tube.clear_updaters()
        clk.big.clear_updaters()
        clk.small.clear_updaters()
        # see the long video
        tri = Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).rotate(-PI / 2).scale(px(24))
        words = label("երկար տեսանյութ", size=54, weight=900)
        row = VGroup(tri, words).arrange(RIGHT, buff=px(22))
        box = RoundedRectangle(width=px(690), height=px(124), corner_radius=px(44), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(6)).move_to(P(540, 700))
        row.move_to(box)
        pill_ = VGroup(box, row).set_z_index(27)
        sub = pill("Վեբինար 1 · «Ապուշ ուղեղը»", PANEL, INK, size=32, weight=750, line=INK).move_to(P(540, 826)).set_z_index(27)
        self.play_at(t_see, g1.animate.scale(0.36).move_to(P(310, 372)), g2.animate.scale(0.36).move_to(P(770, 372)), run_time=0.5,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeIn(pill_, scale=0.5), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(sub, shift=UP * px(14)), run_time=0.3)
        hold = T.start("takeaway") - 0.1 - self.now
        if hold > 0.6:
            self.play(pill_.animate(rate_func=there_and_back).scale(1.05), run_time=hold / 2)
            self.play(pill_.animate(rate_func=there_and_back).scale(1.05), run_time=hold / 2)
        self.pointer = Group(g1, g2, pill_, sub)
        self.veil2 = veil

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        # the lit bedroom; the person stands by the door
        self.build_room(1.0, standing=True)
        self.blanket_top = 812.0
        self.swap(self.front, self.front_now(), -2)
        me = Big(height_px=330, outfit="casual", pose="stand", face="smile", z=-1.0)
        me.place(P(800, 904))
        knob = P(366, 722)
        bal = balloon(46).move_to(P(380, 560)).set_z_index(1)
        string = Line(bal.get_bottom(), knob, stroke_color=INK, stroke_width=sw(3)).set_z_index(0)
        self.add(self.shell, self.gown_m, self.front, string, bal, me)
        self.play_at(T.start("takeaway") + 0.02, FadeOut(self.pointer, shift=UP * px(120) + RIGHT * px(160)), FadeOut(self.veil2),
                     me.walk_to(P(748, 904), steps=1, run_time=0.45), run_time=0.45)
        me.idle()
        head = me.head_point()
        # the gown: the alarm of this video
        pat = dict(me.pose)
        pat.update(la=1.5, le=0.2, lean=-0.08)
        mini = siren_tower(on=1.0, k=0.5, at=(to_px(head)[0] - 60, to_px(head)[1] - 76)).set_z_index(3)
        self.play(me.pose_to(pat, face="smile", run_time=0.3), FadeIn(mini, scale=0.4), run_time=0.3)
        # a balloon bursts: a jump (a reflex of its own, lower in the brain)
        bang = burst(86).move_to(bal).set_z_index(2)
        jump = dict(me.pose)
        jump.update(la=1.9, le=0.4, ra=1.9, re=0.4, bob=46.0, lean=0.0)
        zz = zigzag(64).move_to(me.head_point() + DOWN * px(40) + RIGHT * px(92)).set_z_index(3)
        zl = pill("ցնցման ռեֆլեքս", PANEL, INK, size=30, weight=850, line=INK, pad=(26, 16)).move_to(P(842, 500)).set_z_index(3)
        t_pop = T.word("takeaway", "պայթած")
        self.play_at(t_pop, FadeOut(bal, scale=1.5), FadeOut(string), FadeIn(bang, scale=0.3), me.pose_to(jump, face="surprised", run_time=0.15),
                     FadeOut(mini), run_time=0.15, sfx="thud")
        self.play(FadeOut(bang, scale=1.4), FadeIn(zz, scale=0.4), FadeIn(zl, shift=UP * px(10)), run_time=0.3)
        self.play(me.pose_to("stand", face="grin", run_time=0.3))
        self.play_at(T.word("takeaway", "մի") - 0.1, me.pose_to("shrug", face="smile", run_time=0.4))
        # your defence is in working order
        bx, by = 902, 744
        plate = card(196, 250, radius_px=20).move_to(P(bx, by)).set_z_index(2)
        two = VGroup(siren_tower(on=1.0, k=0.62, at=(bx - 48, by + 16)), zigzag(70).move_to(P(bx + 46, by - 30)),
                     check_mark(38, TEAL, 10).move_to(P(bx - 10, by + 6)), check_mark(38, TEAL, 10).move_to(P(bx + 76, by + 6))).set_z_index(3)
        ok = pill("սարքին է", TEAL, PANEL, size=34, weight=900, pad=(26, 16)).move_to(P(bx, by + 84)).set_z_index(3)
        self.play_at(T.word("takeaway", "Պաշտպանությունդ") - 0.1, FadeOut(zl), FadeIn(plate, scale=0.7), ReplacementTransform(zz, two[1]),
                     FadeIn(two[0], scale=0.4), me.pose_to("stand", face="smile", run_time=0.4), run_time=0.4)
        self.play_at(T.word("takeaway", "սարքին"), LaggedStart(Create(two[2]), Create(two[3]), lag_ratio=0.4), FadeIn(ok, scale=0.6), run_time=0.5)
        # better safe than sorry
        l1 = label("Ավելի լավ է ապահով,", size=68, weight=900).move_to(P(540, 214))
        l2 = label("քան ափսոս", size=68, weight=900).move_to(P(540, 304))
        hl = hilite(l2)
        self.play_at(T.word("takeaway", "Ավելի") - 0.1, Write(l1), run_time=0.6)
        self.play_at(T.word("takeaway", "քան") - 0.05, FadeIn(hl, scale=0.7), Write(l2), run_time=0.4)
        # the lamp goes off halfway; the gown stays a gown
        self.play(self.light_to(0.55, run_time=0.6), FadeOut(VGroup(plate, two, ok)), run_time=0.6)
        # back to the first frame for the loop, under the end card
        first = self.hook_frame()
        t0 = VGroup(first["hl"], first["t1"], first["t2"])
        self.person = self.person_in_bed()
        self.person.alpha = 0.0
        self.person.refresh()
        self.heart = self.make_heart((336, 668))
        self.add(self.person)
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(l1, l2, hl)), FadeIn(t0), self.light_to(0.0, run_time=0.8), me.fade_to(0.0, run_time=0.5),
                     self.person.fade_to(1.0, run_time=0.8), self.tween("blanket_top", 786.0, run_time=0.8), self.tween("hold", 1.0, run_time=0.8))
        self.add(self.heart)

    BEATS = ["hook", "question", "station", "fast", "taxi", "slow", "evidence", "why", "doubt", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
