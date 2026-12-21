"""Shared drawings and moves of the three Idiot Brain chapter-1 Shorts drawn by one animator (motion_sickness,
dessert_room, hypnic_jerk): the hook title on a highlighter bar, source lines, chips and bubbles, the "long video"
pill, a rig that moves a drawing and its people together (a car that leans, a cabin that rides a wave), things that
scroll past (hills, posts), and KitScene: ShortScene with a caption-band guard and a camera cut through paper.

Everything is in the paper look and in Remotion pixels (paper.P, paper.px). Nothing here knows a script: the words
come from the scene files.
"""
import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)
from manim.utils.family import extract_mobject_family_members
from manim.utils.iterables import list_update

from paper import *  # noqa: F403
from characters import Brain, Person, _fade  # noqa: F401

SRC_Y = 360        # the source line, under the title zone
Z_TEXT = 30        # titles, chips and labels: above every drawing
Z_GUARD = 60


# ---------------------------------------------------------------- small helpers
def mix(c1, c2, t: float) -> ManimColor:
    return interpolate_color(ManimColor(c1), ManimColor(c2), t)


def soften(m: Mobject, a: float) -> Mobject:
    """Scale the opacity of every part that is drawn (set_opacity would fill stroke-only parts)."""
    return _fade(m, a)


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


def redraw(mob: Mobject, new: Mobject) -> Mobject:
    """mob.become(new) that keeps mob's drawing layer. become() into a mobject that started empty (VMobject(),
    VGroup()) hangs the new shape under it as a fresh submobject at z_index 0: it would be drawn over everything
    that sits on a negative layer."""
    z = mob.z_index
    mob.become(new)
    mob.set_z_index(z)
    return mob


def _lum(c) -> float:
    """WCAG relative luminance of a colour."""
    r, g, b = (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in ManimColor(c).to_rgb())
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ink_on(fill, ink: str = INK) -> str:
    """The text colour for a fill: on a dark board (chalk) chalk-white text on a light fill reads badly (2.6:1 on the
    gold highlighter), so it becomes the board colour there. Paper presets: `ink` unchanged. Added 2026-12-11
    (DECISIONS #61)."""
    if BG_DARK and ink == INK and fill is not None and _lum(fill) > 0.3:
        return BG
    return ink


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def lab(text: str, size: float = 40, color: str = INK, weight: int = 750, z: float = Z_TEXT) -> VGroup:
    """paper.label on the text layer."""
    return label(text, size=size, color=color, weight=weight).set_z_index(z)


def word_line(words: list, size: float = 74, color: str = INK, weight: int = 900, z: float = Z_TEXT) -> VGroup:
    """One line of text as a VGroup of its words, all on one baseline (label() centres each text on its own ink, so words
    placed side by side jump up and down with their tails). For lines that light up word by word. Added 2026-12-22."""
    line = label(" ".join(words), size=size, color=color, weight=weight)
    out, i = VGroup(), 0
    for w in words:
        n = len(label(w, size=size, weight=weight))
        out.add(VGroup(*line[i:i + n]))
        i += n
    if i != len(line):
        raise ValueError(f"{words}: {len(line)} glyphs in the line, {i} in its words (a ligature across words?)")
    return out.set_z_index(z)


def src_line(text: str, y: float = SRC_Y, size: float = 26) -> VGroup:
    return lab(text, size=size, color=DIM, weight=650).move_to(P(540, y))


def src_pill(text: str, y: float = SRC_Y, x: float = 540) -> VGroup:
    """The source of a fact as a small card with a paper icon: the "citation" format Hayk asked for on every Short
    (spicy_food v1: bare grey text was "just a boring text"; glasses_lenses R7; decoy v6, 2026-12-12). Shared here on
    2026-12-12; spicy_food, glasses_lenses and bulls_cows keep their own copies (published). The teal tab on the card's
    left edge is gone (Hayk on decoy v7: "had a vertical blue bar on the left which makes it a bit uglier")."""
    t = label(text, size=26, color=INK, weight=750)
    h = px(30)
    sheet_ = poly([(-11, -15), (5, -15), (11, -9), (11, 15), (-11, 15)], PANEL, TEAL, line_px=3)
    fold = poly([(5, -15), (5, -9), (11, -9)], mix(TEAL, PANEL, 0.5), TEAL, line_px=2)
    lines = VGroup(*[Line(P(-6, -3 + 6 * i), P(6, -3 + 6 * i), stroke_color=TEAL, stroke_width=sw(2.5))
                     for i in range(3)])
    ic = VGroup(sheet_, fold, lines)
    ic.set(height=h)
    content = VGroup(ic, t).arrange(RIGHT, buff=px(12))
    box = RoundedRectangle(width=content.width + px(40), height=max(content.height, h) + px(18), corner_radius=px(22),
                           fill_color=PANEL, fill_opacity=1, stroke_color=mix(TEAL, PANEL, 0.25), stroke_width=sw(3.5))
    content.move_to(box)
    return VGroup(box, content).move_to(P(x, y)).set_z_index(Z_TEXT)


def hilite(m: Mobject, color: str = YELLOW, pad: tuple = (26, 8)) -> RoundedRectangle:
    """A highlighter bar behind a line of text."""
    bar = RoundedRectangle(width=m.width + px(2 * pad[0]), height=m.height + px(2 * pad[1]), corner_radius=px(10),
                           fill_color=color, fill_opacity=1, stroke_width=0).move_to(m)
    return bar.set_z_index(Z_TEXT - 1)


def two_lines(line1: str, line2: str, size1: float = 76, size2: float = 76, y1: float = 216, y2: float = 298,
              bar: str | None = YELLOW, fit: float | None = None) -> VGroup:
    """A title or a takeaway in two centred lines, the second on a highlighter bar: VGroup(line 1, bar, line 2).
    fit: a line wider than this many px is set smaller until it fits (never under 40 px); without fit it raises."""
    def line(text, size, y):
        t = lab(text, size=size, weight=900)
        if fit and t.width > px(fit):
            size = max(40.0, size * px(fit) / t.width)
            t = lab(text, size=size, weight=900)
        return t.move_to(P(540, y))

    t1, t2 = line(line1, size1, y1), line(line2, size2, y2)
    if bar:
        t2.set_fill(ink_on(bar))  # dark text on the light chalk highlighter; unchanged on paper
    for t in (t1, t2):
        if t.width > px(1020):
            raise ValueError(f"the line is {t.width * PX:.0f} px wide at this size: {line1!r} / {line2!r}")
    b = hilite(t2, bar) if bar else VGroup()
    return VGroup(t1, b, t2)


def para(text: str, width_px: float = 900, size: float = 36, color: str = INK, weight: int = 650,
         gap: float = 1.32, align: str = "center", max_lines: int | None = None) -> VGroup:
    """A paragraph: the text broken into lines no wider than width_px (each line measured with the real font),
    centred (or align="left") under each other, line pitch gap * size. A word wider than the box raises; so does a
    text that needs more than max_lines lines. Added 2026-12-10 (new_scene.py's storyboard cards use it)."""
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = f"{cur} {w}".strip()
        if cur and label(trial, size=size, weight=weight).width > px(width_px):
            lines.append(cur)
            cur = w
        else:
            cur = trial
    if cur:
        lines.append(cur)
    if max_lines is not None and len(lines) > max_lines:
        raise ValueError(f"{len(lines)} lines at {size} px in {width_px} px (max {max_lines}): {text[:60]!r}")
    out = VGroup()
    for i, line in enumerate(lines):
        t = lab(line, size=size, color=color, weight=weight)
        if t.width > px(width_px) + 1e-6:
            raise ValueError(f"{line!r} is wider than {width_px} px at {size} px")
        t.move_to(DOWN * px(i * size * gap))
        if align == "left":
            t.align_to(ORIGIN + LEFT * px(width_px / 2), LEFT)
        out.add(t)
    return out.move_to(ORIGIN)


def chip(text: str, fill: str = PANEL, ink: str = INK, size: float = 36, weight: int = 850, line: str | None = INK,
         icon: Mobject | None = None, pad: tuple = (22, 14), radius: float = 24, z: float = Z_TEXT) -> VGroup:
    """A rounded card with words (and an icon before them): VGroup(box, content)."""
    t = label(text, size=size, color=ink_on(fill, ink), weight=weight)
    content = VGroup(icon, t).arrange(RIGHT, buff=px(14)) if icon is not None else VGroup(t)
    box = RoundedRectangle(width=content.width + px(2 * pad[0]), height=max(content.height, px(size * 0.9)) + px(2 * pad[1]),
                           corner_radius=px(radius), fill_color=fill, fill_opacity=1,
                           stroke_color=line or fill, stroke_width=sw(5 if line else 0))
    content.move_to(box)
    return VGroup(box, content).set_z_index(z)


def tag(text: str, size: float = 26) -> VGroup:
    """A small grey pill: «նկարազարդում» on a drawing that is an illustration, not a record."""
    return chip(text, PANEL, DIM, size=size, weight=750, line=DIM, pad=(16, 9), radius=18)


def veil(width_px: float, height_px: float, at: np.ndarray, opacity: float = 0.7, z: float = 5) -> Rectangle:
    """A cream sheet laid over a part of the picture to dim it without touching its own opacities (on a background
    with a picture, a sheet of that paper: paper.sheet)."""
    v = sheet(px(width_px), px(height_px), opacity)
    return v.move_to(at).set_z_index(z)


def arc_arrow(a: np.ndarray, b: np.ndarray, color: str = INK, angle: float = -0.42 * PI, width_px: float = 7,
              tip_px: float = 24) -> VMobject:
    arc = ArcBetweenPoints(a, b, angle=angle, stroke_color=color, stroke_width=sw(width_px))
    arc.add_tip(tip_length=px(tip_px), tip_width=px(tip_px))
    arc.get_tip().set_fill(color, opacity=1).set_stroke(color, width=0)
    return arc


def poly(points: list, fill: str | None = PANEL, line: str | None = INK, line_px: float = LINE_W,
         radius_px: float = 0, opacity: float = 1.0) -> Polygon:
    """A polygon from Remotion pixel points, corners rounded if asked."""
    m = Polygon(*[P(x, y) for x, y in points], fill_color=fill or PANEL, fill_opacity=opacity if fill else 0,
                stroke_color=line or INK, stroke_width=sw(line_px) if line else 0)
    if radius_px:
        m.round_corners(radius=px(radius_px))
    return m


def rrect(x0: float, y0: float, x1: float, y1: float, fill: str | None = PANEL, line: str | None = INK,
          line_px: float = LINE_W, radius_px: float = 20, opacity: float = 1.0) -> RoundedRectangle:
    """A rounded rectangle from its Remotion pixel corners."""
    return RoundedRectangle(width=px(x1 - x0), height=px(y1 - y0), corner_radius=px(min(radius_px, (x1 - x0) / 2,
                                                                                         (y1 - y0) / 2)),
                            fill_color=fill or PANEL, fill_opacity=opacity if fill else 0, stroke_color=line or INK,
                            stroke_width=sw(line_px) if line else 0).move_to(P((x0 + x1) / 2, (y0 + y1) / 2))


def curve(points: list, color: str = INK, width_px: float = LINE_W, smooth: bool = True) -> VMobject:
    """An open line through Remotion pixel points."""
    m = VMobject(stroke_color=color, stroke_width=sw(width_px))
    pts = [P(x, y) for x, y in points]
    (m.set_points_smoothly if smooth else m.set_points_as_corners)(pts)
    m.cap_style = CapStyleType.ROUND
    m.joint_type = LineJointType.ROUND
    return m


def thought_bubble(x0: float, y0: float, x1: float, y1: float, tail: list = (), dashed: bool = False,
                   radius_px: float = 56) -> VGroup:
    """A thought bubble: a white rounded card and small circles trailing to the thinker.
    tail: [(x, y, r), ...] in Remotion px. dashed: a memory or something imagined."""
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=radius_px)
    if dashed:
        fill = card_.copy().set_stroke(width=0)
        edge = DashedVMobject(card_.copy().set_fill(opacity=0), num_dashes=46, dashed_ratio=0.6)
        card_ = VGroup(fill, edge)
    dots_ = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(LINE_W * 0.8)).move_to(P(x, y)) for x, y, r in tail])
    return VGroup(card_, dots_)


def speech_bubble(x0: float, y0: float, x1: float, y1: float, tip: tuple, fill: str = PANEL,
                  radius_px: float = 40) -> VGroup:
    """A speech bubble with a pointed tail to `tip` (Remotion px), which lies under or above the card."""
    cx = min(max(tip[0], x0 + 60), x1 - 60)
    below = tip[1] > y1
    edge = y1 if below else y0
    tail = poly([(cx - 26, edge + (-4 if below else 4)), (cx + 26, edge + (-4 if below else 4)), tip], fill, INK)
    body = rrect(x0, y0, x1, y1, fill, INK, radius_px=radius_px)
    patch = poly([(cx - 22, edge - 8), (cx + 22, edge - 8), (cx + 22, edge + 8), (cx - 22, edge + 8)], fill, None)
    return VGroup(tail, body, patch)


def play_pill(words: str, sub: str | None = None, center: tuple = (540, 700)) -> VGroup:
    """The pointer to the long video: a yellow rounded card with a drawn play triangle and the words, and a small
    card under it. VGroup(pill, small card)."""
    t = label(words, size=56, weight=900)
    tri = Polygon(ORIGIN, UP * px(52), RIGHT * px(46) + UP * px(26), fill_color=INK, fill_opacity=1,
                  stroke_color=INK, stroke_width=sw(6))
    tri.joint_type = LineJointType.ROUND
    content = VGroup(tri, t).arrange(RIGHT, buff=px(22))
    box = RoundedRectangle(width=content.width + px(80), height=px(124), corner_radius=px(62), fill_color=YELLOW,
                           fill_opacity=1, stroke_color=INK, stroke_width=SW)
    content.move_to(box)
    pill_ = VGroup(box, content).move_to(P(*center)).set_z_index(Z_TEXT)
    out = VGroup(pill_)
    if sub:
        out.add(chip(sub, PANEL, INK, size=30, weight=750, line=INK, pad=(22, 12)).move_to(P(center[0], center[1] + 112)))
    return out


def zigzag(a: tuple, b: tuple, n: int = 5, amp: float = 22, color: str = YELLOW, width_px: float = 10,
           outline: bool = True) -> VGroup:
    """A jolt: a zigzag from a to b (Remotion px), yellow on an ink outline."""
    a_, b_ = np.array(P(*a)), np.array(P(*b))
    d = b_ - a_
    nrm = np.array([-d[1], d[0], 0.0])
    nrm = nrm / (np.linalg.norm(nrm) or 1.0) * px(amp)
    pts = [a_] + [a_ + d * (i / n) + nrm * (1 if i % 2 else -1) for i in range(1, n)] + [b_]
    g = VGroup()
    for col, w in (((INK, width_px + 7),) if outline else ()) + ((color, width_px),):
        m = VMobject(stroke_color=col, stroke_width=sw(w))
        m.set_points_as_corners(pts)
        m.joint_type = LineJointType.ROUND
        m.cap_style = CapStyleType.ROUND
        g.add(m)
    return g


def skull(r: float, line_px: float = 3.5) -> VGroup:
    """A small skull (radius r Remotion px): a white head, two eye holes, a jaw with teeth lines."""
    R = px(r)
    head = Circle(radius=R, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(line_px))
    jaw = RoundedRectangle(width=R * 1.05, height=R * 0.7, corner_radius=R * 0.16, fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(line_px)).shift(DOWN * R * 0.95)
    patch = Rectangle(width=R * 0.9, height=R * 0.4, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(DOWN * R * 0.72)
    eyes = VGroup(*[Circle(radius=R * 0.26, fill_color=INK, fill_opacity=1, stroke_width=0).shift(
        RIGHT * sx * R * 0.4 + DOWN * R * 0.05) for sx in (-1, 1)])
    teeth = VGroup(*[Line(DOWN * R * 0.78 + RIGHT * dx * R, DOWN * R * 1.22 + RIGHT * dx * R, stroke_color=INK,
                          stroke_width=sw(line_px * 0.7)) for dx in (-0.18, 0.18)])
    return VGroup(jaw, head, patch, eyes, teeth)


def cloud(w: float = 300, color=None) -> VGroup:
    """A cloud w px wide (grey by default: a rain cloud; PANEL for a fair-weather one)."""
    color = color or mix(DIM, PANEL, 0.35)
    s = px(w)
    parts = [(-0.3, 0.0, 0.2), (-0.08, 0.07, 0.26), (0.18, 0.02, 0.22), (0.36, -0.03, 0.15)]
    blobs = VGroup(*[Circle(radius=s * r, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts])
    base = RoundedRectangle(width=s * 0.92, height=s * 0.2, corner_radius=s * 0.1, fill_color=color, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5)).shift(DOWN * s * 0.12)
    fill = VGroup(*[Circle(radius=s * r * 0.9, fill_color=color, fill_opacity=1, stroke_width=0).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts],
        Rectangle(width=s * 0.8, height=s * 0.16, fill_color=color, fill_opacity=1, stroke_width=0).shift(DOWN * s * 0.11))
    return VGroup(blobs, base, fill)


# ---------------------------------------------------------------- things that move together
def cam_center(world: tuple, screen: tuple, s: float) -> np.ndarray:
    """Camera centre that shows the Remotion-px point `world` at screen position `screen` at frame scale s."""
    return P(world[0] + s * (540 - screen[0]), world[1] + s * (960 - screen[1]))


class Rig:
    """A drawing and its people that shift and lean together about a pivot: a car that bobs and leans into a bend,
    a ship's room that swings, a cabin that rides a wave.

        rig = Rig(pivot=P(540, 1130))
        rig.add(shell, seat)            # drawings: moved by the change since the last frame
        rig.add_person(passenger)       # Person / Brain: anchor (and rot) follow; the rig also runs their idle
        rig.followers.append(fn)        # fn(dt) after every step (a phone that stays in the hands)
        rig.fn = lambda t: (dx, dy, angle)   # Remotion px right and down, radians counterclockwise
        rig.attach(scene)               # from now on it steps every frame; rig.detach(scene) stops it

    rig.T(point) maps a point of the resting drawing to where it is now."""

    def __init__(self, pivot: np.ndarray):
        self.pivot = np.array(pivot, dtype=float)
        self.dx = self.dy = self.ang = 0.0  # Manim units, radians
        self.static = VGroup()
        self.people: list = []
        self.followers: list = []
        self.fn = None
        self.t = 0.0
        self.blink = True
        self.driver = Mobject()
        self.driver.add_updater(lambda m, dt: self.step(dt))

    def add(self, *mobs) -> "Rig":
        self.static.add(*mobs)
        return self

    def add_person(self, p) -> "Rig":
        self.people.append([p, np.array(p.anchor, dtype=float), getattr(p, "rot", 0.0)])
        return self

    def rebase(self, p, anchor: np.ndarray | None = None, rot: float | None = None):
        """Change a person's resting anchor / rot (a walk inside the rig)."""
        for rec in self.people:
            if rec[0] is p:
                if anchor is not None:
                    rec[1] = np.array(anchor, dtype=float)
                if rot is not None:
                    rec[2] = rot

    def T(self, point: np.ndarray) -> np.ndarray:
        v = np.array(point, dtype=float) - self.pivot
        c, s = np.cos(self.ang), np.sin(self.ang)
        return self.pivot + np.array([c * v[0] - s * v[1] + self.dx, s * v[0] + c * v[1] + self.dy, 0.0])

    def set(self, dx_px: float = 0.0, dy_px: float = 0.0, ang: float = 0.0, dt: float = 0.0):
        ndx, ndy = px(dx_px), -px(dy_px)
        if (ndx, ndy, ang) != (self.dx, self.dy, self.ang):
            self.static.shift(np.array([-self.dx, -self.dy, 0.0]))
            if ang != self.ang:
                self.static.rotate(ang - self.ang, about_point=self.pivot)
            self.static.shift(np.array([ndx, ndy, 0.0]))
            self.dx, self.dy, self.ang = ndx, ndy, ang
        for p, a0, r0 in self.people:
            p.anchor = self.T(a0)
            if hasattr(p, "rot"):
                p.rot = r0 + ang
            p.t += dt
            if self.blink:
                p.blink = ((p.t + getattr(p, "blink_off", 0.9)) % 3.9) < 0.13
            p.refresh()
        for f in self.followers:
            f(dt)

    def step(self, dt: float):
        self.t += dt
        dx, dy, ang = self.fn(self.t) if self.fn else (0.0, 0.0, 0.0)
        self.set(dx, dy, ang, dt)

    def attach(self, scene: Scene) -> "Rig":
        scene.add(self.driver)
        scene.bring_to_back(self.driver)  # stepped before anything that reads the rig this frame
        return self

    def detach(self, scene: Scene) -> "Rig":
        scene.remove(self.driver)
        return self


class Scroller:
    """Things that slide left, each at its own speed, and come back in on the right: hills, posts, road dashes.
    Each item: (mobject, x, y, speed px/s); x wraps inside span. drive (a ValueTracker or a number) scales every
    speed (0 = the car stands). With a rig the positions follow the rig (use round shapes: they are not turned)."""

    def __init__(self, span: tuple = (-200, 1280), rig: Rig | None = None, drive=1.0):
        self.span, self.rig, self.drive = span, rig, drive
        self.items: list = []
        self.driver = Mobject()
        self.driver.add_updater(lambda m, dt: self.step(dt))

    def add(self, mob: Mobject, x: float, y: float, speed: float, wrap: bool = True) -> Mobject:
        self.items.append([mob, float(x), float(y), float(speed), wrap])
        self._put(self.items[-1])
        return mob

    def _put(self, it):
        pt = P(it[1], it[2])
        it[0].move_to(self.rig.T(pt) if self.rig else pt)

    def step(self, dt: float):
        k = self.drive.get_value() if hasattr(self.drive, "get_value") else self.drive
        x0, x1 = self.span
        for it in self.items:
            it[1] -= it[3] * k * dt
            if it[4] and it[1] < x0:
                it[1] = x0 + (it[1] - x0) % (x1 - x0)  # (a skipped stretch steps once with a large dt)
            self._put(it)

    def mobjects(self) -> list:
        return [it[0] for it in self.items]

    def attach(self, scene: Scene) -> "Scroller":
        scene.add(self.driver)
        return self

    def detach(self, scene: Scene) -> "Scroller":
        scene.remove(self.driver)
        return self


# ---------------------------------------------------------------- the scene base
class KitScene(ShortScene):
    """ShortScene with a caption-band guard and a camera cut through paper.

    Every frame draws every mobject. manim keeps the mobjects under the first one with an updater as a still
    background picture; here rigs and scrollers move drawings that carry no updater of their own, so that
    background would freeze them (and paint them under things that belong behind them)."""

    def get_moving_and_static_mobjects(self, animations):
        everything = extract_mobject_family_members(list_update(self.mobjects, self.foreground_mobjects),
                                                    use_z_index=self.renderer.camera.use_z_index,
                                                    only_those_with_points=True)
        return everything, []

    def guard(self, on: bool = True):
        """A cream sheet fixed to the screen over the caption band and everything under it (screen y >= 1186), so a
        camera move can never push a drawing there. Follows the camera frame."""
        if not on:
            if getattr(self, "_guard", None) is not None:
                self._guard.clear_updaters()
                self.remove(self._guard)
                self._guard = None
            return
        if getattr(self, "_guard", None) is not None:
            return
        cam = self.camera.frame
        g = sheet(4, 2).set_z_index(Z_GUARD)  # stretched to the band below; a PaperSheet on a picture background

        def upd(m):
            s = cam.width / config.frame_width
            m.stretch_to_fit_width(cam.width * 1.04)
            m.stretch_to_fit_height(px(1920 - 1186) * s)
            m.move_to(cam.get_center() + DOWN * (px(1186 - 960) + px(1920 - 1186) / 2) * s)

        upd(g)
        g.add_updater(upd)
        self.add(g)
        self._guard = g

    def cut(self, t: float, swap, focus: np.ndarray | None = None, zoom: float = 2.0, settle: float = 1.18,
            run_out: float = 0.34, run_in: float = 0.36, sfx: str | None = "whoosh", what: str = "cut",
            reset: bool = False):
        """A camera cut through paper. From time t the camera moves toward `focus` by `zoom` (> 1 pushes in, < 1
        pulls back) while a cream sheet fades in over the picture; swap() then removes the old picture and adds the
        new one; the sheet fades out while the camera settles from `settle` times the frame (> 1: the new picture
        grows into place, as after a push-in; < 1: it shrinks into place, as after a pull-back) to rest.
        reset: the camera was left zoomed or panned by an earlier move; the new picture gets the full frame."""
        cam = self.camera.frame
        rest_c, rest_w = cam.get_center().copy(), cam.width
        if reset:
            rest_c, rest_w = np.array(P(540, 960)), config.frame_width
        cover = sheet(60, 60).set_z_index(Z_GUARD - 5)  # paper.sheet: the background's own paper
        self.guard(True)
        self.at(t, what)
        start = self.now
        target = rest_c if focus is None else np.array(focus, dtype=float)
        self.play(cam.animate(rate_func=rate_functions.ease_in_sine).scale(1 / zoom).move_to(target),
                  FadeIn(cover, rate_func=rate_functions.ease_in_quad), run_time=run_out)
        swap()
        cam.move_to(rest_c).set(width=rest_w * settle)
        self.add(cover)
        self.play(cam.animate(rate_func=rate_functions.ease_out_sine).set(width=rest_w),
                  FadeOut(cover, rate_func=rate_functions.ease_out_quad), run_time=run_in)
        cam.move_to(rest_c).set(width=rest_w)
        self.guard(False)
        if sfx:
            self.sfx(sfx, at=start + run_out)

    def soft_cut(self, t: float, swap, run_out: float = 0.22, run_in: float = 0.28, x0: float = -40,
                 y0: float = 380, x1: float = 1120, y1: float = 1184, what: str = "soft cut"):
        """A cut without a camera move: a cream sheet over the main zone fades in, swap(), the sheet fades out.
        Whatever sits above y0 (counters in the title zone) stays untouched."""
        cover = (sheet_box(x0, y0, x1, y1) if BG_PICTURE else rrect(x0, y0, x1, y1, BG, None, radius_px=0))
        cover.set_z_index(Z_GUARD - 5)
        self.play_at(t, FadeIn(cover), run_time=run_out, what=what)
        swap()
        self.add(cover)
        self.play(FadeOut(cover), run_time=run_in)

    # ---- camera framing (added 2026-12-10 from sleep_paralysis and three other scenes, which keep their own copies)
    def cam_to(self, s: float, world: tuple, screen: tuple = (540, 690), **kw):
        """An animation that frames the camera at scale s (0.5 = a 2x push-in) so that the Remotion-px point `world`
        sits at screen position `screen` (default: the middle of the drawing zone). Play it with play_at(...,
        sfx="whoosh", sfx_when="mid") for a change of scale."""
        return self.camera.frame.animate(**kw).set(width=config.frame_width * s).move_to(cam_center(world, screen, s))

    def cam_home(self, **kw):
        """An animation back to the resting frame."""
        return self.camera.frame.animate(**kw).set(width=config.frame_width).move_to(ORIGIN)

    def hud(self, m: Mobject) -> Mobject:
        """Place a mobject laid out for the resting camera so it looks the same under the camera as it is now
        (a label that must stay put on screen while the camera is pushed in)."""
        cam = self.camera.frame
        m.scale(cam.width / config.frame_width, about_point=ORIGIN).shift(cam.get_center())
        return m

    def drop(self, *things):
        """Remove drawings and people for good (their updaters too). A group is removed with all its parts:
        Scene.remove(group) alone leaves the parts on screen when they were added one by one (Create(group[0]))."""
        for m in things:
            if m is None:
                continue
            if isinstance(m, (Rig, Scroller)):
                m.detach(self)
                continue
            m.clear_updaters()
            self.remove(*m.get_family())

    def count_to(self, make, start: float, end: float, at: np.ndarray, run_time: float = 1.0, **kw):
        """A number that runs from start to end: make(int) -> Mobject, rebuilt as it counts. Returns the mobject."""
        m = make(int(round(start))).move_to(at)
        self.add(m)
        last = [int(round(start))]

        def upd(mob, a):
            v = int(round(start + (end - start) * a))
            if v != last[0]:
                last[0] = v
                mob.become(make(v).move_to(at))

        self.play(UpdateFromAlphaFunc(m, upd, rate_func=kw.pop("rate_func", rate_functions.ease_out_quad)),
                  run_time=run_time, **kw)
        m.become(make(int(round(end))).move_to(at))
        return m
