"""Ready props for the Shorts' Manim pictures, in the paper look: everyday things a scene often needs, so a new scene
does not redraw them (2026-12-10; several scenes each carried their own heart, calendar, phone or timer).

Every prop has the same shape: `name(h=<height in Remotion px>, ...)` returns a VGroup centred on ORIGIN, ink
outlines that scale with the size (`_lw`), fills from paper.py (so a background preset's palette applies). Place it
with `.move_to(P(x, y))`, animate it like any mobject. Parts that a scene may want to address are attributes (a
phone's `.screen`, a chart's `.bars` and `.values`, a bulb's `.glow`).

    from props import *
    bulb_ = bulb(160, on=False).move_to(P(540, 600))
    self.play(FadeIn(bulb_, scale=0.6))
    self.play(Transform(bulb_, bulb(160, on=True).move_to(bulb_)))
    chart = bars([12, 30, 54], ["2019", "2021", "2023"], unit="%").move_to(P(540, 760))
    self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in chart.bars], lag_ratio=0.2), FadeIn(chart.axis))

The catalogue of every prop on one sheet: `python lock.py props -- uv run manim -s non_essential/prop_sheet.py
PropSheet` (manim/media/images/prop_sheet/PropSheet_ManimCE_v0.22.1.png). Props that live in one scene only are listed in PROPS.md.
"""
import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

from paper import *  # noqa: F403
from brain_kit import lab, mix, poly  # noqa: F401

FLAG_RED, FLAG_BLUE, FLAG_ORANGE = "#D90012", "#0033A0", "#F2A800"  # the Armenian flag (and 3+ series in charts)
WOOD = "#C9A27E"


def _lw(h: float, k: float = 1.0) -> float:
    """Outline width in Manim stroke units for a prop h px tall: 6 px (the paper line) at 160 px and up, thinner
    on small props, never under 3 px."""
    return sw(max(3.0, min(6.0, h / 27)) * k)


def _ink(m: VMobject, h: float, fill: str | None = None, k: float = 1.0) -> VMobject:
    m.set_stroke(INK, width=_lw(h, k))
    if fill is not None:
        m.set_fill(fill, opacity=1)
    return m


def _rounded(m: VMobject) -> VMobject:
    m.joint_type = LineJointType.ROUND
    return m


def _done(g: VGroup) -> VGroup:
    return g.move_to(ORIGIN)


# ---------------------------------------------------------------- marks
def heart(h: float = 60, color: str = PINK) -> VGroup:
    """A heart (the classic parametric curve)."""
    ts = np.linspace(0, TAU, 48)
    pts = [np.array([16 * np.sin(t) ** 3, 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t), 0])
           for t in ts]
    m = VMobject()
    m.set_points_smoothly(pts)
    m.scale_to_fit_height(px(h))
    return _done(VGroup(_ink(m, h, color)))


def star(h: float = 60, fill: str = YELLOW, points: int = 5, inner: float = 0.45) -> VGroup:
    r = px(h) / (1 + np.cos(PI / points))
    pts = [r * (1.0 if i % 2 == 0 else inner) * np.array([np.sin(i * PI / points), np.cos(i * PI / points), 0])
           for i in range(2 * points)]
    return _done(VGroup(_rounded(_ink(Polygon(*pts), h, fill))))


def note(h: float = 60, color: str = INK) -> VGroup:
    """A music note (an eighth note)."""
    s = px(h)
    head = _ink(Ellipse(width=0.5 * s, height=0.36 * s), h, color, 0.6).rotate(0.35).move_to(np.array([0, -0.32 * s, 0]))
    x = head.get_right()[0] - 0.03 * s
    stem = Line(np.array([x, -0.3 * s, 0]), np.array([x, 0.5 * s, 0]), stroke_color=INK, stroke_width=_lw(h, 1.1))
    flag = VMobject(stroke_color=INK, stroke_width=_lw(h, 1.1))
    flag.set_points_smoothly([np.array([x, 0.5 * s, 0]), np.array([x + 0.2 * s, 0.32 * s, 0]),
                              np.array([x + 0.26 * s, 0.1 * s, 0])])
    return _done(VGroup(stem, flag, head))


def coin(h: float = 90, text: str = "֏", fill: str = YELLOW) -> VGroup:
    """A coin with a sign on it (the dram sign by default; any short text)."""
    r = px(h) / 2
    rim = _ink(Circle(radius=r), h, mix(fill, INK, 0.12))
    face = Circle(radius=r * 0.8, fill_color=fill, fill_opacity=1, stroke_color=mix(fill, INK, 0.35),
                  stroke_width=_lw(h, 0.5))
    t = label(text, size=h * 0.5, color=mix(fill, INK, 0.7), weight=900)
    return _done(VGroup(rim, face, t.move_to(face)))


def flag_am(h: float = 120, pole: bool = True) -> VGroup:
    """The Armenian flag (red, blue, apricot), on a pole when pole=True."""
    fh = px(h) * (0.62 if pole else 1.0)
    fw = fh * 2
    stripes = VGroup(*[Rectangle(width=fw, height=fh / 3, fill_color=c, fill_opacity=1, stroke_width=0)
                       .shift(DOWN * fh / 3 * i) for i, c in enumerate((FLAG_RED, FLAG_BLUE, FLAG_ORANGE))])
    stripes.move_to(ORIGIN)
    border = Rectangle(width=fw, height=fh, stroke_color=INK, stroke_width=_lw(h, 0.8), fill_opacity=0)
    g = VGroup(stripes, border)
    if pole:
        g.shift(RIGHT * fw / 2 + UP * (px(h) - fh) / 2)
        g.add(Line(DOWN * px(h) / 2, UP * px(h) / 2, stroke_color=INK, stroke_width=_lw(h, 1.3)))
    return _done(g)


# ---------------------------------------------------------------- nature and places
def sun(h: float = 140, rays: bool = True) -> VGroup:
    r = px(h) / (2 * 1.45) if rays else px(h) / 2
    g = VGroup()
    if rays:
        g.add(VGroup(*[Line(UP * r * 1.2, UP * r * 1.45, stroke_color=YELLOW, stroke_width=_lw(h, 1.4))
                       .rotate(k * TAU / 12, about_point=ORIGIN) for k in range(12)]))
    g.add(_ink(Circle(radius=r), h, YELLOW))
    return _done(g)


def tree(h: float = 300) -> VGroup:
    """A round tree: VGroup(trunk, crown)."""
    s = px(h)
    trunk = _ink(Polygon(np.array([-0.06 * s, 0, 0]), np.array([0.06 * s, 0, 0]), np.array([0.04 * s, 0.5 * s, 0]),
                         np.array([-0.04 * s, 0.5 * s, 0])), h, mix(SKIN, DIM, 0.55))
    green = mix(HEAD, TEAL, 0.12)
    parts = ((-0.2, 0.56, 0.2), (0.2, 0.58, 0.2), (0.0, 0.76, 0.24), (0.0, 0.5, 0.18))
    crown = VGroup(*[_ink(Circle(radius=s * r), h, green).shift(np.array([x * s, y * s, 0])) for x, y, r in parts],
                   *[Circle(radius=s * r * 0.9, fill_color=green, fill_opacity=1, stroke_width=0)
                     .shift(np.array([x * s, y * s, 0])) for x, y, r in parts])
    return _done(VGroup(trunk, crown))


def house(h: float = 200, roof: str = PINK, wall: str = PANEL) -> VGroup:
    s = px(h)
    body = _ink(Rectangle(width=0.8 * s, height=0.55 * s), h, wall).shift(DOWN * 0.22 * s)
    top = _rounded(_ink(Polygon(np.array([-0.5 * s, 0.05 * s, 0]), np.array([0.5 * s, 0.05 * s, 0]),
                                np.array([0, 0.5 * s, 0])), h, roof))
    door = _ink(RoundedRectangle(width=0.16 * s, height=0.28 * s, corner_radius=0.04 * s), h, mix(roof, INK, 0.25),
                0.8).move_to(np.array([-0.16 * s, -0.355 * s, 0]))
    win = _ink(Rectangle(width=0.2 * s, height=0.16 * s), h, mix(TEAL, PANEL, 0.7), 0.8).move_to(
        np.array([0.17 * s, -0.17 * s, 0]))
    cross = VGroup(Line(win.get_top(), win.get_bottom()), Line(win.get_left(), win.get_right())).set_stroke(
        INK, width=_lw(h, 0.5))
    return _done(VGroup(body, top, door, win, cross))


def car(h: float = 110, color: str = TEAL) -> VGroup:
    """A small car, side view, facing right."""
    s = px(h)
    body = _rounded(_ink(Polygon(*[np.array(p) * s for p in [(-0.95, -0.2, 0), (0.95, -0.2, 0), (0.95, 0.12, 0),
                                                              (0.55, 0.2, 0), (0.3, 0.5, 0), (-0.45, 0.5, 0),
                                                              (-0.7, 0.2, 0), (-0.95, 0.15, 0)]]), h, color))
    glass = mix(TEAL, PANEL, 0.75)
    w1 = _rounded(_ink(Polygon(*[np.array(p) * s for p in [(-0.38, 0.22, 0), (-0.06, 0.22, 0), (-0.06, 0.42, 0),
                                                            (-0.33, 0.42, 0)]]), h, glass, 0.6))
    w2 = _rounded(_ink(Polygon(*[np.array(p) * s for p in [(0.02, 0.22, 0), (0.42, 0.22, 0), (0.26, 0.42, 0),
                                                            (0.02, 0.42, 0)]]), h, glass, 0.6))
    wheels = VGroup(*[VGroup(_ink(Circle(radius=0.2 * s), h, INK), Circle(radius=0.08 * s, fill_color=FAINT,
                                                                           fill_opacity=1, stroke_width=0))
                      .move_to(np.array([x * s, -0.22 * s, 0])) for x in (-0.55, 0.55)])
    return _done(VGroup(body, w1, w2, wheels))


# ---------------------------------------------------------------- things
def phone(h: float = 170, body: str = INK, screen: str = PANEL) -> VGroup:
    """A smartphone, front view. .screen is the screen rectangle (put content on it)."""
    s = px(h)
    case = RoundedRectangle(width=0.5 * s, height=s, corner_radius=0.08 * s, fill_color=body, fill_opacity=1,
                            stroke_color=INK, stroke_width=_lw(h))
    scr = RoundedRectangle(width=0.42 * s, height=0.88 * s, corner_radius=0.05 * s, fill_color=screen,
                           fill_opacity=1, stroke_width=0).shift(DOWN * 0.01 * s)
    notch = RoundedRectangle(width=0.12 * s, height=0.025 * s, corner_radius=0.012 * s, fill_color=body,
                             fill_opacity=1, stroke_width=0).move_to(scr.get_top() + DOWN * 0.03 * s)
    g = VGroup(case, scr, notch)
    g.screen = scr
    return _done(g)


def laptop(h: float = 150, screen: str = PANEL) -> VGroup:
    """An open laptop, front view. .screen is the screen rectangle."""
    s = px(h)
    lid = _ink(RoundedRectangle(width=1.3 * s, height=0.82 * s, corner_radius=0.05 * s), h, mix(DIM, PANEL, 0.4))
    lid.shift(UP * 0.1 * s)
    scr = Rectangle(width=1.16 * s, height=0.68 * s, fill_color=screen, fill_opacity=1, stroke_width=0).move_to(lid)
    base = _rounded(_ink(Polygon(np.array([-0.75 * s, -0.31 * s, 0]), np.array([0.75 * s, -0.31 * s, 0]),
                                 np.array([0.68 * s, -0.42 * s, 0]), np.array([-0.68 * s, -0.42 * s, 0])), h,
                         mix(DIM, PANEL, 0.25)))
    g = VGroup(lid, scr, base)
    g.screen = scr
    return _done(g)


def calendar(h: float = 100, mark: tuple | None = (1, 1), mark_color: str = PINK) -> VGroup:
    """A calendar leaf: a grey header with two rings and six day marks, one of them coloured (mark = (col, row))."""
    s = px(h) / 1.2
    page = _ink(RoundedRectangle(width=s, height=s * 1.08, corner_radius=s * 0.12), h, PANEL)
    head = _ink(RoundedRectangle(width=s, height=s * 0.3, corner_radius=s * 0.12), h, DIM).shift(UP * s * 0.39)
    rings = VGroup(*[Line(UP * s * 0.62, UP * s * 0.44, stroke_color=INK, stroke_width=_lw(h, 1.2))
                     .shift(RIGHT * s * 0.24 * i) for i in (-1, 1)])
    marks = VGroup(*[Circle(radius=s * 0.055, fill_color=mark_color if (i, j) == mark else FAINT, fill_opacity=1,
                            stroke_width=0).shift(RIGHT * s * 0.25 * (i - 1) + DOWN * s * (0.02 + 0.25 * j))
                     for i in range(3) for j in range(2)])
    return _done(VGroup(page, head, rings, marks))


def stopwatch(h: float = 140, frac: float = 0.0, fill: str = MINT) -> VGroup:
    """A stopwatch whose face fills clockwise to `frac` (0-1); rebuild it with become() to run it."""
    r = px(h) / 2.3
    crown = _ink(RoundedRectangle(width=0.36 * r, height=0.22 * r, corner_radius=0.06 * r), h, DIM).move_to(
        UP * r * 1.17)
    stem = Line(UP * r, UP * r * 1.06, stroke_color=INK, stroke_width=_lw(h, 1.4))
    disc = _ink(Circle(radius=r), h, PANEL)
    g = VGroup(stem, crown, disc)
    if frac > 0.004:
        g.add(Sector(radius=r * 0.88, start_angle=PI / 2, angle=-TAU * min(frac, 0.999), fill_color=fill,
                     fill_opacity=1, stroke_color=INK, stroke_width=_lw(h, 0.5)))
    g.add(Line(ORIGIN, UP * r * 0.86, stroke_color=INK, stroke_width=_lw(h)).rotate(-TAU * frac, about_point=ORIGIN),
          Circle(radius=r * 0.08, fill_color=INK, fill_opacity=1, stroke_width=0))
    return _done(g)


def cup(h: float = 100, fill: str = PANEL, steam: bool = False) -> VGroup:
    """A cup with a handle, side view (steam: three wavy lines over it)."""
    s = px(h) * (0.62 if steam else 1.0)
    body = _ink(RoundedRectangle(width=s * 0.8, height=s * 0.75, corner_radius=s * 0.16), h, fill)
    ear = Arc(radius=s * 0.2, start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=_lw(h)).shift(
        RIGHT * s * 0.4)
    g = VGroup(ear, body)
    if steam:
        for i in (-1, 0, 1):
            w = VMobject(stroke_color=DIM, stroke_width=_lw(h, 0.8))
            x0, y0 = i * s * 0.22, s * 0.48
            w.set_points_smoothly([np.array([x0 + 0.05 * s * np.sin(k * 1.6), y0 + k * 0.12 * s, 0]) for k in range(5)])
            g.add(w)
    return _done(g)


def bulb(h: float = 140, on: bool = True) -> VGroup:
    """A light bulb: the idea. on=True: yellow glass and short rays (.glow)."""
    s = px(h)
    r = 0.3 * s
    glass_c = np.array([0, 0.12 * s, 0])
    glass = VMobject()
    neck_l, neck_r = np.array([-0.13 * s, -0.2 * s, 0]), np.array([0.13 * s, -0.2 * s, 0])
    arc = Arc(radius=r, start_angle=-0.28 * PI, angle=1.56 * PI, arc_center=glass_c)
    glass.set_points(arc.points)
    glass.add_line_to(neck_l)
    glass.add_line_to(neck_r)
    glass.add_line_to(arc.points[0])
    _ink(glass, h, YELLOW if on else PANEL)
    base = VGroup(*[_ink(RoundedRectangle(width=0.28 * s, height=0.07 * s, corner_radius=0.03 * s), h, FAINT, 0.7)
                    .move_to(np.array([0, -0.24 * s - 0.075 * s * i, 0])) for i in range(3)])
    filament = VMobject(stroke_color=INK if not on else mix(INK, YELLOW, 0.2), stroke_width=_lw(h, 0.6))
    filament.set_points_smoothly([np.array([-0.07 * s, -0.17 * s, 0]), np.array([-0.06 * s, 0.08 * s, 0]),
                                  np.array([0.0, 0.02 * s, 0]), np.array([0.06 * s, 0.08 * s, 0]),
                                  np.array([0.07 * s, -0.17 * s, 0])])
    g = VGroup(glass, filament, base)
    glow = VGroup()
    if on:
        glow = VGroup(*[Line(glass_c + r * 1.25 * np.array([np.cos(a), np.sin(a), 0]),
                             glass_c + r * 1.6 * np.array([np.cos(a), np.sin(a), 0]),
                             stroke_color=YELLOW, stroke_width=_lw(h, 1.2)) for a in np.linspace(0.1 * PI, 0.9 * PI, 5)])
        g.add(glow)
    g.glow = glow
    return _done(g)


def magnifier(h: float = 140, tint: str = TEAL) -> VGroup:
    """A magnifying glass leaning right."""
    s = px(h)
    c = np.array([-0.12 * s, 0.12 * s, 0])
    lens = _ink(Circle(radius=0.3 * s, arc_center=c), h, mix(tint, PANEL, 0.82))
    shine = Arc(radius=0.2 * s, start_angle=0.6 * PI, angle=0.35 * PI, arc_center=c, stroke_color=PANEL,
                stroke_width=_lw(h, 1.1))
    d = np.array([np.cos(-PI / 4), np.sin(-PI / 4), 0])
    handle = Line(c + d * 0.31 * s, c + d * 0.72 * s, stroke_color=INK, stroke_width=_lw(h, 3.0))
    handle.set_cap_style(CapStyleType.ROUND)
    return _done(VGroup(handle, lens, shine))


def book(h: float = 120, color: str = TEAL) -> VGroup:
    """A closed book, front view, pages showing on the right."""
    s = px(h)
    pages = _ink(RoundedRectangle(width=0.74 * s, height=0.98 * s, corner_radius=0.04 * s), h, PANEL, 0.8).shift(
        RIGHT * 0.04 * s + DOWN * 0.02 * s)
    cover = _ink(RoundedRectangle(width=0.72 * s, height=s, corner_radius=0.05 * s), h, color)
    spine = Line(cover.get_corner(UL) + RIGHT * 0.1 * s, cover.get_corner(DL) + RIGHT * 0.1 * s, stroke_color=INK,
                 stroke_width=_lw(h, 0.7))
    plate = _ink(RoundedRectangle(width=0.4 * s, height=0.16 * s, corner_radius=0.03 * s), h, PANEL, 0.6).shift(
        UP * 0.18 * s + RIGHT * 0.05 * s)
    return _done(VGroup(pages, cover, spine, plate))


def dice(h: float = 90, face: int = 5, fill: str = PANEL) -> VGroup:
    """A die showing `face` (1-6)."""
    if face not in range(1, 7):
        raise ValueError(f"a die has faces 1-6, not {face}")
    s = px(h)
    box = _ink(RoundedRectangle(width=s, height=s, corner_radius=0.18 * s), h, fill)
    spots = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)],
             5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
    dots = VGroup(*[Circle(radius=0.09 * s, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        np.array([x * 0.27 * s, y * 0.27 * s, 0])) for x, y in spots[face]])
    return _done(VGroup(box, dots))


def battery(h: float = 80, level: float = 0.6, fill: str | None = None) -> VGroup:
    """A battery lying down, charged to `level` (0-1); teal when over 30%, pink under."""
    s = px(h)
    shell = _ink(RoundedRectangle(width=1.8 * s, height=s, corner_radius=0.16 * s), h, PANEL)
    tip = _ink(RoundedRectangle(width=0.14 * s, height=0.4 * s, corner_radius=0.05 * s), h, INK).next_to(
        shell, RIGHT, buff=0)
    g = VGroup(tip, shell)
    if level > 0.01:
        w = 1.6 * s * min(level, 1.0)
        g.add(RoundedRectangle(width=w, height=0.8 * s, corner_radius=0.08 * s, stroke_width=0, fill_opacity=1,
                               fill_color=fill or (TEAL if level > 0.3 else PINK)).align_to(shell, LEFT).shift(
            RIGHT * 0.1 * s))
    return _done(g)


def gear(h: float = 100, teeth: int = 8, fill: str = FAINT) -> VGroup:
    r_out, r_in = px(h) / 2, px(h) / 2 * 0.78
    pts = []
    for i in range(teeth):
        a0 = i * TAU / teeth
        for da, r in ((0.0, r_in), (0.1, r_out), (0.4, r_out), (0.5, r_in)):
            a = a0 + da * TAU / teeth
            pts.append(np.array([r * np.cos(a), r * np.sin(a), 0]))
    body = _rounded(_ink(Polygon(*pts), h, fill))
    hole = _ink(Circle(radius=r_in * 0.36), h, PANEL)  # PANEL, not BG: a BG disc shows on patterned paper
    return _done(VGroup(body, hole))


def thermometer(h: float = 200, level: float = 0.5, color: str = PINK) -> VGroup:
    """A thermometer filled to `level` (0-1)."""
    s = px(h)
    tube = _ink(RoundedRectangle(width=0.16 * s, height=0.8 * s, corner_radius=0.08 * s), h, PANEL).shift(
        UP * 0.08 * s)
    ball = _ink(Circle(radius=0.14 * s), h, color).shift(DOWN * 0.34 * s)
    top = -0.3 * s + 0.72 * s * np.clip(level, 0, 1)
    col = Rectangle(width=0.08 * s, height=top + 0.3 * s, fill_color=color, fill_opacity=1, stroke_width=0)
    col.move_to(np.array([0, (top - 0.3 * s) / 2, 0]))
    ticks = VGroup(*[Line(np.array([0.08 * s, y, 0]), np.array([0.15 * s, y, 0]), stroke_color=INK,
                          stroke_width=_lw(h, 0.5)) for y in np.linspace(-0.15 * s, 0.38 * s, 5)])
    return _done(VGroup(tube, col, ball, ticks))


# ---------------------------------------------------------------- people as counts
def pictogram(h: float = 80, color: str = INK) -> VGroup:
    """A person pictogram (round head, a body with round shoulders) for counting: 1 in 10 people, a crowd that
    splits."""
    s = px(h)
    head = Circle(radius=0.16 * s, fill_color=color, fill_opacity=1, stroke_width=0).move_to(UP * 0.34 * s)
    w, top, bottom, r = 0.62 * s, 0.1 * s, -0.5 * s, 0.24 * s
    body = VMobject(fill_color=color, fill_opacity=1, stroke_width=0)
    body.start_new_path(np.array([-w / 2, bottom, 0]))
    body.add_line_to(np.array([-w / 2, top - r, 0]))
    body.add_quadratic_bezier_curve_to(np.array([-w / 2, top, 0]), np.array([-w / 2 + r, top, 0]))
    body.add_line_to(np.array([w / 2 - r, top, 0]))
    body.add_quadratic_bezier_curve_to(np.array([w / 2, top, 0]), np.array([w / 2, top - r, 0]))
    body.add_line_to(np.array([w / 2, bottom, 0]))
    body.add_line_to(np.array([-w / 2, bottom, 0]))
    return _done(VGroup(body, head))


def crowd(n: int, cols: int, h: float = 60, colors=None, gap: float = 0.25) -> VGroup:
    """n pictograms in rows of `cols`; colors: one colour, or a list (one per person: who is sick, who tested
    positive ...). Row-major from the top left; centred on ORIGIN."""
    colors = [colors or INK] * n if not isinstance(colors, (list, tuple)) else list(colors)
    if len(colors) != n:
        raise ValueError(f"{len(colors)} colours for {n} people")
    step = px(h) * (0.6 + gap)
    rows = (n + cols - 1) // cols
    g = VGroup(*[pictogram(h, colors[i]).move_to(np.array([(i % cols - (cols - 1) / 2) * step,
                                                           -(i // cols - (rows - 1) / 2) * px(h) * (1 + gap), 0]))
                 for i in range(n)])
    return g


# ---------------------------------------------------------------- data
def bars(values: list, labels: list | None = None, h: float = 420, w: float = 720, colors=None, unit: str = "",
         decimals: int = 0, label_size: float = 34, value_size: float = 40, max_value: float | None = None) -> VGroup:
    """A bar chart in the paper look: bars on a baseline, the value on every bar (above it), labels under it.
    Numbers use a decimal comma, as the scripts write them. colors: one per bar (default teal; 3+ bars may use the
    flag colours FLAG_RED, FLAG_BLUE, FLAG_ORANGE). Attributes: .bars (grow them with GrowFromEdge(b, DOWN)),
    .values, .labels, .axis. Centred on ORIGIN; h, w in px are the plot area (bars and values)."""
    n = len(values)
    if labels is not None and len(labels) != n:
        raise ValueError(f"{len(labels)} labels for {n} values")
    colors = colors or [TEAL] * n
    if len(colors) != n:
        raise ValueError(f"{len(colors)} colours for {n} values")
    top = max_value if max_value is not None else max(values)
    if top <= 0:
        raise ValueError("bars needs a positive maximum")
    slot = w / n
    bw = slot * 0.62
    plot_h = h - value_size * 1.6
    axis = Line(P(540 - w / 2 - 20, 960), P(540 + w / 2 + 20, 960), stroke_color=INK, stroke_width=sw(5))
    g_bars, g_vals, g_labs = VGroup(), VGroup(), VGroup()
    for i, v in enumerate(values):
        x = 540 - w / 2 + slot * (i + 0.5)
        bh = max(2.0, plot_h * v / top)
        b = Rectangle(width=px(bw), height=px(bh), fill_color=colors[i], fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4)).move_to(P(x, 960 - bh / 2))
        g_bars.add(b)
        txt = f"{v:.{decimals}f}".replace(".", ",") + unit
        g_vals.add(lab(txt, value_size, INK, 850).next_to(b, UP, buff=px(12)))
        if labels is not None:
            g_labs.add(lab(str(labels[i]), label_size, DIM, 750).move_to(P(x, 960 + label_size * 0.9)))
    g = VGroup(g_bars, axis, g_vals, g_labs)
    g.bars, g.values, g.labels, g.axis = g_bars, g_vals, g_labs, axis
    return g.move_to(ORIGIN)


PROPS = ["heart", "star", "note", "coin", "flag_am", "sun", "tree", "house", "car", "phone", "laptop", "calendar",
         "stopwatch", "cup", "bulb", "magnifier", "book", "dice", "battery", "gear", "thermometer", "pictogram"]
