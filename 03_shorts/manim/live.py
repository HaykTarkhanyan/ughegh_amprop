"""Live drawings for the Manim Shorts (added 2026-12-12 with own_voice and yawning, DECISIONS #65): mobjects whose
points are recomputed from the scene time every frame, and the profile head that both Shorts draw.

Why a fixed set of mobjects: manim decides which mobjects to draw when an animation starts, so a part created inside
an updater would not show; these create their parts once and give them new points every frame (as overlay.py does).
Why numpy point builders: creating a manim mobject per bar per frame made a render about 3 s per video second at
15 fps; building the points directly brought it near 1 s.

  Live(scene, *mobs)       subclass it and define frame(t); the scene time comes in every frame
  ProfileHead(scene, x0, y0, s)   a person in profile (Remotion's 620 x 640 box, y down, placed with its top-left at
                           (x0, y0) and scaled by s): skin, hair (hair_style normal or spiky), an ear (ear_scale),
                           cheek, an eye that blinks, a mouth that
                           talks (talk 0..1) or yawns (yawn 0..1); alpha fades it. Subclass it and override
                           build_extra() / frame() for overlays drawn in the same box (own_voice's sound paths).
  WaveBars(scene, x0, yc, w, h, rich, color)   a breathing row of voice bars
"""
import math

import numpy as np
import svgelements as se
from manim import PI, TAU, Group, ValueTracker, VMobject

from paper import FAINT, INK, MINT, PINK, PX, SKIN, P, sw
from characters import HAIR_DEFAULT

# ---------------------------------------------------------------- the profile head's geometry (Remotion's box, y down)
HEAD_PATH = ("M 232 560 C 232 520 228 492 214 470 C 160 420 120 350 128 270 C 138 170 222 98 330 92 C 430 86 498 146 "
             "510 226 C 512 244 514 256 520 268 L 556 318 C 560 326 554 332 546 332 L 526 334 C 530 344 532 354 524 362 "
             "C 530 368 532 378 526 386 C 522 396 524 410 516 424 C 506 446 486 458 460 462 C 440 466 424 474 414 490 "
             "L 404 560 Z")
EAR = (300, 292)
MOUTH = (524, 374)
INNER = (EAR[0] + 22, EAR[1] + 10)
EAR_OUT = (f"M {EAR[0] - 16} {EAR[1] - 38} C {EAR[0] + 30} {EAR[1] - 52} {EAR[0] + 38} {EAR[1] + 30} {EAR[0] - 4} "
           f"{EAR[1] + 42} C {EAR[0] - 18} {EAR[1] + 44} {EAR[0] - 20} {EAR[1] + 30} {EAR[0] - 10} {EAR[1] + 24}")
EAR_IN = (f"M {EAR[0] - 4} {EAR[1] - 18} C {EAR[0] + 14} {EAR[1] - 18} {EAR[0] + 14} {EAR[1] + 8} {EAR[0]} {EAR[1] + 10}")



def loc(x: float, y: float) -> np.ndarray:
    """A point of the head's box (px, y down) as an offset in Manim units: world = P(x0, y0) + s * loc(x, y)."""
    return np.array([x / PX, -y / PX, 0.0])


def svg_vm(d: str, **style) -> VMobject:
    """An SVG path in the head's box coordinates, as a VMobject in local units (see loc)."""
    m = VMobject(**style)
    L = lambda p: loc(p.x, p.y)  # noqa: E731
    for seg in se.Path(d):
        if isinstance(seg, se.Move):
            m.start_new_path(L(seg.end))
        elif isinstance(seg, (se.Line, se.Close)):
            if seg.start is not None and seg.end is not None and seg.start != seg.end:
                m.add_line_to(L(seg.end))
        elif isinstance(seg, se.CubicBezier):
            m.add_cubic_bezier_curve_to(L(seg.control1), L(seg.control2), L(seg.end))
        elif isinstance(seg, se.QuadraticBezier):
            m.add_quadratic_bezier_curve_to(L(seg.control), L(seg.end))
        elif isinstance(seg, se.Arc):
            for c in seg.as_cubic_curves():
                m.add_cubic_bezier_curve_to(L(c.control1), L(c.control2), L(c.end))
    return m


KAPPA = 0.5523  # a quarter circle as one cubic


def corners_np(pts: np.ndarray, closed: bool = True) -> np.ndarray:
    """Straight segments through points (N x 3) as manim's cubic points, without building a mobject."""
    if closed:
        pts = np.vstack([pts, pts[:1]])
    a, b = pts[:-1], pts[1:]
    return np.stack([a, a + (b - a) / 3, a + 2 * (b - a) / 3, b], axis=1).reshape(-1, 3)


def smooth_np(pts: np.ndarray) -> np.ndarray:
    """A smooth closed curve through points (Catmull-Rom as cubics)."""
    p0, p1, p2, p3 = np.roll(pts, 1, 0), pts, np.roll(pts, -1, 0), np.roll(pts, -2, 0)
    return np.stack([p1, p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6, p2], axis=1).reshape(-1, 3)


def rbox_np(x0: float, y0: float, x1: float, y1: float, r: float) -> np.ndarray:
    """A rounded rectangle from Remotion px corners as manim points (numpy only)."""
    r = max(0.0, min(r, (x1 - x0) / 2, (y1 - y0) / 2))
    if r < 0.5:
        return corners_np(np.array([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]))
    segs = []
    k = KAPPA * r

    def arc(cx, cy, a0):
        # a quarter arc around (cx, cy) in px, from angle a0 (screen y down) turning +90 degrees
        u0 = np.array([math.cos(a0), math.sin(a0)])
        u1 = np.array([math.cos(a0 + PI / 2), math.sin(a0 + PI / 2)])
        s0, s1 = np.array([cx, cy]) + r * u0, np.array([cx, cy]) + r * u1
        c0, c1 = s0 + k * u1, s1 + k * u0
        return [P(*s0), P(*c0), P(*c1), P(*s1)]

    def line(a, b):
        a, b = P(*a), P(*b)
        return [a, a + (b - a) / 3, a + 2 * (b - a) / 3, b]

    segs += line((x0 + r, y0), (x1 - r, y0)) + arc(x1 - r, y0 + r, -PI / 2)
    segs += line((x1, y0 + r), (x1, y1 - r)) + arc(x1 - r, y1 - r, 0)
    segs += line((x1 - r, y1), (x0 + r, y1)) + arc(x0 + r, y1 - r, PI / 2)
    segs += line((x0, y1 - r), (x0, y0 + r)) + arc(x0 + r, y0 + r, PI)
    return np.array(segs)


def path_samples(d: str, n: int = 400) -> np.ndarray:
    """An SVG path sampled once (box px), for fast lookups by fraction."""
    pth = se.Path(d)
    return np.array([[pth.point(t).x, pth.point(t).y] for t in np.linspace(0, 1, n)])


def at_frac(samples: np.ndarray, f: float) -> np.ndarray:
    i = min(len(samples) - 2, max(0, int(f * (len(samples) - 1))))
    w = f * (len(samples) - 1) - i
    return samples[i] * (1 - w) + samples[i + 1] * w


def poly_loc(points: list) -> np.ndarray:
    m = VMobject()
    m.set_points_as_corners([loc(x, y) for x, y in points] + [loc(*points[0])])
    return m.points


def capsule(a: tuple, b: tuple, w: float, n: int = 10) -> list:
    """A stadium (a thick line with round ends) from a to b, w wide, as a closed list of box points."""
    (ax, ay), (bx, by) = a, b
    ang = math.atan2(by - ay, bx - ax)
    r = w / 2
    pts = [(bx + r * math.cos(ang + t), by + r * math.sin(ang + t)) for t in np.linspace(-PI / 2, PI / 2, n)]
    pts += [(ax + r * math.cos(ang + t), ay + r * math.sin(ang + t)) for t in np.linspace(PI / 2, 3 * PI / 2, n)]
    return pts


def ellipse_pts(cx: float, cy: float, rx: float, ry: float, n: int = 16) -> list:
    return [(cx + rx * math.cos(t), cy + ry * math.sin(t)) for t in np.linspace(0, TAU, n, endpoint=False)]


def hair_pts(style: str = "normal") -> list:
    """Hair over the skull, from behind the ear to the hairline: the skull outline pushed out, back along it pushed in.
    style "normal": a short, smooth cut with a little volume on top and a fringe at the hairline (Hayk on own voice v8:
    "normal haircut for the guy pls"); "spiky": spikes along the top (v8's)."""
    if style not in ("normal", "spiky"):
        raise ValueError(f"hair style {style!r}: normal or spiky")
    path = se.Path(HEAD_PATH)
    samples = [path.point(t) for t in np.linspace(0, 1, 900)]
    near = lambda q: min(range(len(samples)), key=lambda i: (samples[i].x - q[0]) ** 2 + (samples[i].y - q[1]) ** 2)  # noqa: E731
    a, b = near((150, 372)), near((486, 158))
    idx = np.linspace(a, b, 46).astype(int)
    c = np.array([330.0, 300.0])
    outer, inner = [], []
    for j, i in enumerate(idx):
        p = np.array([samples[i].x, samples[i].y])
        n = (p - c) / np.linalg.norm(p - c)
        u = j / (len(idx) - 1)
        if style == "spiky":
            out = 10 + (22 if (j % 3 == 1 and 0.08 < u < 0.95) else 0)
            inner.append(tuple(p - n * (44 * math.sin(PI * u) ** 0.7 + 4)))
        else:
            out = 8 + 14 * math.sin(PI * min(1.0, u * 1.1))  # fuller on top, close at the nape and the hairline
        outer.append(tuple(p + n * out))
    if style == "spiky":
        return outer + inner[::-1]
    # a side-view cut: the hairline runs from the forehead back over the temple, down a sideburn in front of the ear,
    # behind the ear (the ear is drawn over it) and down to the nape
    line = np.array([(486, 182), (440, 198), (398, 214), (388, 262), (384, 304), (360, 312), (290, 296), (236, 318),
                     (192, 356), (160, 384)], dtype=float)
    p0, p1, p2, p3 = np.roll(line, 1, 0), line, np.roll(line, -1, 0), np.roll(line, -2, 0)
    pts = []
    for i in range(len(line) - 1):  # Catmull-Rom through the hairline points
        a, b, c, d = (line[max(0, i - 1)], line[i], line[i + 1], line[min(len(line) - 1, i + 2)])
        for t in np.linspace(0, 1, 6, endpoint=False):
            pts.append(0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    pts.append(line[-1])
    return outer + [tuple(q) for q in pts]




class Live(Group):
    """A drawing whose parts get new points every frame from the scene time: subclasses create a fixed set of parts
    and define frame(t)."""

    def __init__(self, scene, *mobs):
        super().__init__(*mobs)
        now = lambda: scene.now  # noqa: E731  a function survives deepcopy as itself (FadeIn copies); the scene would not
        self.add_updater(lambda m, dt: m.frame(now()))

    def frame(self, t: float):
        raise NotImplementedError


class ProfileHead(Live):
    """A person in profile facing right (see the module docstring). Trackers: x0, y0, s, talk, yawn, alpha."""

    def __init__(self, scene, x0: float, y0: float, s: float, shirt: str = MINT, hair: str = HAIR_DEFAULT,
                 hair_style: str = "normal", ear_scale: float = 1.0):
        self.x0, self.y0, self.s = ValueTracker(x0), ValueTracker(y0), ValueTracker(s)
        self.talk, self.yawn, self.alpha = ValueTracker(0), ValueTracker(0), ValueTracker(1)
        self.static = []  # (mob, local points, stroke px, fill opacity, stroke opacity, factor)
        shirt_m = self.part(VMobject(fill_color=shirt, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)),
                            6, pts=poly_loc([(100, 640), (130, 590), (232, 548), (404, 548), (500, 588), (540, 640)]))
        head_m = self.part(svg_vm(HEAD_PATH, fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)), 6)
        hair_m = self.part(VMobject(fill_color=hair, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)), 4,
                           pts=poly_loc(hair_pts(hair_style)))
        cheek = self.part(VMobject(fill_color=PINK, fill_opacity=0.3, stroke_width=0), 0, 0.3, 0,
                          pts=poly_loc(ellipse_pts(468, 312, 22, 15)))
        brow = self.part(svg_vm("M 432 206 Q 452 196 474 204", stroke_color=INK, stroke_width=sw(6)), 6, 0)
        # the ear, scaled about its centre (own_voice draws it big: Hayk, v8, "exagurated bug ear pls")
        big = lambda m: m.points.copy() if ear_scale == 1 else loc(*EAR) + (m.points - loc(*EAR)) * ear_scale  # noqa: E731
        # the outline is an open curve: a closed copy under it fills the whole ear, so no hair shows through
        ear_f = svg_vm(EAR_OUT + " Z", fill_color=SKIN, fill_opacity=1, stroke_width=0)
        ear_fill = self.part(ear_f, 0, 1.0, 0, pts=big(ear_f))
        ear_o = svg_vm(EAR_OUT, fill_opacity=0, stroke_color=INK, stroke_width=sw(6))
        ear = self.part(ear_o, 6, 0, pts=big(ear_o))
        ear_i = svg_vm(EAR_IN, stroke_color=INK, stroke_width=sw(4))
        ear_in = self.part(ear_i, 4, 0, pts=big(ear_i))
        self.eye = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
        self.mouth = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
        extra, dyn = self.build_extra()
        for m in [self.eye, self.mouth, *dyn]:
            m.set_points(np.array([loc(-900, -900)] * 4))
        super().__init__(scene, shirt_m, head_m, hair_m, cheek, brow, self.eye, self.mouth, ear_fill, ear, ear_in,
                         *extra)
        for m in self.get_family():
            m.no_boil = True
        self.frame(0.0)

    def part(self, mob: VMobject, sw_px: float, fill_op: float = 1.0, stroke_op: float = 1.0, factor=None,
             pts: np.ndarray | None = None) -> VMobject:
        """Register a part drawn from fixed box points (its own, or pts)."""
        if pts is not None:
            mob.points = pts
        self.static.append((mob, mob.points.copy(), sw_px, fill_op, stroke_op, factor))
        return mob

    def build_extra(self) -> tuple[list, list]:
        """Overlays drawn over the head in the same box: (all extra mobjects in drawing order, the ones frame() gives
        new points every frame). Subclasses register fixed ones with part()."""
        return [], []

    def world(self, pts: np.ndarray) -> np.ndarray:
        return P(self.x0.get_value(), self.y0.get_value()) + self.s.get_value() * pts

    def put(self, m: VMobject, box_pts: list, closed: bool = True, smooth: bool = False, sw_px: float | None = None,
            op: float = 1.0, fill: bool = True):
        arr = np.array([loc(x, y) for x, y in box_pts])
        m.set_points(self.world(smooth_np(arr) if smooth else corners_np(arr, closed)))
        a = self.alpha.get_value() * op
        if fill:
            m.set_fill(opacity=a)
        if sw_px is not None:
            m.set_stroke(width=sw(sw_px) * self.s.get_value(), opacity=a)

    def frame(self, t: float):
        s, a = self.s.get_value(), self.alpha.get_value()
        talk, yawn = self.talk.get_value(), self.yawn.get_value()
        for mob, pts, sw_px, fop, sop, factor in self.static:
            k = a * (factor() if factor else 1.0)
            mob.set_points(self.world(pts))
            mob.set_fill(opacity=fop * k)
            mob.set_stroke(width=sw(sw_px) * s, opacity=sop * k)
        blink = 0.15 if (t % 3.4) > 3.25 else 1.0
        self.put(self.eye, ellipse_pts(452, 238, 10, max(1.2, 12 * blink * (1 - 0.9 * yawn))), smooth=True)
        open_ = talk * abs(math.sin(t * 9)) * (0.6 + 0.4 * math.sin(t * 3.1))
        self.put(self.mouth, ellipse_pts(516 - 4 * yawn, 374 + 14 * yawn, 10 + 8 * yawn, 1.8 + 9 * open_ + 34 * yawn),
                 smooth=True)


class WaveBars(Live):
    """A row of 34 bars that breathe: rich (the voice you hear inside) or thin (the recording). played (0..1, or None)
    greys the bars after a playhead."""

    def __init__(self, scene, x0: float, yc: float, w: float, h: float, rich: bool, color: str, played=None,
                 rest: str = FAINT):
        self.geo, self.rich, self.col, self.played_fn, self.rest = (x0, yc, w, h), rich, color, played, rest
        self.bars = [VMobject(fill_color=color, fill_opacity=1, stroke_width=0) for _ in range(34)]
        super().__init__(scene, *self.bars)
        for m in self.bars:
            m.no_boil = True
        self.frame(0.0)

    def frame(self, t: float):
        x0, yc, w, h = self.geo
        played = self.played_fn(t) if self.played_fn else None
        for i, m in enumerate(self.bars):
            base = 0.55 + 0.45 * abs(math.sin(i * 0.7)) if self.rich else 0.28 + 0.3 * abs(math.sin(i * 1.3))
            bh = base * (0.75 + 0.25 * math.sin(t * 5 + i)) * h * 0.9
            x = x0 + i * w / 34
            m.set_points(rbox_np(x, yc - bh / 2, x + w / 34 - 4, yc + bh / 2, 3))
            m.set_fill(self.col if played is None or i / 34 <= played else self.rest)
