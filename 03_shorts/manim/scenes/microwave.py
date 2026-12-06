"""Microwave Short (03_shorts/microwave): chocolate melts in spots because reflected microwaves form a standing field;
neighbouring hot spots sit half a wavelength apart (about 6 cm, a full wave about 12 cm at 2.45 GHz in air), water
molecules and ions turn energy into heat, 2.45 GHz is not a special water resonance, a real demonstration measured
7.1 cm, and a turntable moves food through strong and weak spots. The picture, timed from microwave/build/timeline.json
(DECISIONS #42).

Facts and their sources: microwave/PLAN.md (Vollmer 2004, Jefferson Lab, NIST, CCOHS, Baird 2014). Everything here is a
drawn model, tagged as such: the oven, the field, the molecules and the tolma plate are schematic, with no measured
temperature or depth. The wave scale is true to the model: 30 px per cm, half a wavelength 6.12 cm = 184 px.

Colours: pink = heating (hot spots, strong field's effect), teal = water molecules, yellow = ions and highlights,
ink = the electric field itself (its sign never means hot or cold).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o microwave_preview scenes/microwave.py Microwave
  SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o microwave scenes/microwave.py Microwave
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

SEED = 509
SRC_Y = 1160
CHOC = "#6E4428"      # chocolate (object colour, like the kidney and the wooden post in the reference scenes)
CHOC_D = "#4F2E1A"    # grooves
MELT = "#A5704A"      # glossy softened chocolate
LEAF = "#7F9C4F"      # tolma's vine leaf
LEAF_D = "#58712F"
PINK_SOFT = "#F9D3E2"
METAL = "#CFC7BF"

# the cavity slice (Remotion px): walls, the field graph and the bar
CX0, CX1 = 90, 990            # inner walls, 30 cm at 30 px per cm
CY0, CY1 = 590, 1090          # inner top and bottom
WALL = 30
WY, WA = 715, 95              # field graph baseline and amplitude
BX0, BX1, BY, BH = 240, 822, 960, 150   # one and a half wavelengths: node to node, three hot spots
LAM = 367.2                   # full wavelength in px (12.24 cm)
KX = TAU / LAM
ANTI = [990 - LAM / 4 - LAM / 2 * n for n in (3, 2, 1)]   # 347.4, 531.0, 714.6: hot spots on the bar
NODES = [990 - LAM / 2 * n for n in (3, 2, 1)]            # 439.2, 622.8, 806.4: weak field


def field_shape(x: float) -> float:
    """Standing field's spatial part, node at the right wall."""
    return np.sin(KX * (990 - x))


def src(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def tag(text: str) -> VGroup:
    return pill(text, PANEL, DIM, size=28, weight=750, line=FAINT)


def hilite(m: Mobject, color: str = YELLOW) -> Rectangle:
    r = Rectangle(width=m.width + px(24), height=m.height + px(18), fill_color=color, fill_opacity=1,
                  stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return r


def span(x0: float, x1: float, y: float, down: bool = True, color: str = INK, w: float = 6) -> VGroup:
    d = 20 if down else -20
    return VGroup(Line(P(x0, y), P(x1, y), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x0, y), P(x0, y + d), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x1, y), P(x1, y + d), stroke_color=color, stroke_width=sw(w)))


def neq(size: float = 40, color: str = INK) -> VGroup:
    eq = label("=", size=size, color=color, weight=850)
    slash = Line(eq.get_corner(DL) + LEFT * px(2) + DOWN * px(8), eq.get_corner(UR) + RIGHT * px(2) + UP * px(8),
                 stroke_color=color, stroke_width=sw(size / 9))
    return VGroup(eq, slash)


def blob(cx: float, cy: float, w: float, h: float, color: str, seed: int, wobble: float = 0.16) -> VMobject:
    """An irregular soft shape (melted patch) centred at (cx, cy) in Remotion px."""
    rng = np.random.default_rng(seed)
    n = 11
    angs = np.linspace(0, TAU, n, endpoint=False)
    pts = [P(cx + w / 2 * np.cos(a) * (1 + rng.uniform(-wobble, wobble)),
             cy + h / 2 * np.sin(a) * (1 + rng.uniform(-wobble, wobble))) for a in angs]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=CHOC_D, stroke_width=sw(3))
    m.set_points_smoothly([*pts, pts[0]])
    return m


def melt_spot(cx: float, cy: float, size: float = 1.0, seed: int = 1) -> VGroup:
    """A softened, glossy puddle with a sheen."""
    b = blob(cx, cy, 138 * size, 92 * size, MELT, seed, wobble=0.1)
    b.set_stroke(CHOC_D, width=sw(2), opacity=0.6)
    inner = blob(cx + 4 * size, cy + 6 * size, 90 * size, 52 * size, "#B98458", seed + 50, wobble=0.12)
    inner.set_stroke(width=0)
    shine = VGroup(Ellipse(width=px(46 * size), height=px(12 * size), fill_color=PANEL, fill_opacity=0.7,
                           stroke_width=0).move_to(P(cx - 22 * size, cy - 22 * size)).rotate(0.2),
                   Ellipse(width=px(14 * size), height=px(8 * size), fill_color=PANEL, fill_opacity=0.7,
                           stroke_width=0).move_to(P(cx + 20 * size, cy - 26 * size)))
    return VGroup(b, inner, shine)


def glow(cx: float, cy: float, r: float = 92) -> VGroup:
    return VGroup(*[Circle(radius=px(r * f), fill_color=PINK, fill_opacity=0.16, stroke_width=0).move_to(P(cx, cy))
                    for f in (1.0, 0.72, 0.45)])


def choc_bar(x0: float = BX0, x1: float = BX1, y: float = BY, h: float = BH, cols: int = 6) -> VGroup:
    body = RoundedRectangle(width=px(x1 - x0), height=px(h), corner_radius=px(12), fill_color=CHOC, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW).move_to(P((x0 + x1) / 2, y))
    grooves = VGroup(*[Line(P(x0 + (x1 - x0) * k / cols, y - h / 2 + 6), P(x0 + (x1 - x0) * k / cols, y + h / 2 - 6),
                            stroke_color=CHOC_D, stroke_width=sw(5)) for k in range(1, cols)],
                     Line(P(x0 + 6, y), P(x1 - 6, y), stroke_color=CHOC_D, stroke_width=sw(5)))
    return VGroup(body, grooves)


def cavity() -> VGroup:
    """The oven's metal box seen as a slice: thick hatched walls around the floor where the bar lies."""
    outer = Rectangle(width=px(CX1 - CX0 + 2 * WALL), height=px(CY1 - CY0 + 2 * WALL), fill_color=METAL,
                      fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P((CX0 + CX1) / 2, (CY0 + CY1) / 2))
    inner = Rectangle(width=px(CX1 - CX0), height=px(CY1 - CY0), fill_color=BG, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4)).move_to(outer)
    hatch = VGroup()
    for y in range(CY0 - WALL + 14, CY1 + WALL - 4, 26):
        for xl in (CX0 - WALL, CX1):
            hatch.add(Line(P(xl + 4, y + 10), P(xl + WALL - 4, y - 10), stroke_color=DIM, stroke_width=sw(2.5)))
    return VGroup(outer, inner, hatch)


def wave_curve(fn, x0=CX0 + 2, x1=CX1 - 2, n=150, color=INK, width=7.0, opacity=1.0) -> VMobject:
    xs = np.linspace(x0, x1, n)
    m = VMobject(stroke_color=color, stroke_width=sw(width), stroke_opacity=opacity)
    m.set_points_smoothly([P(x, WY - WA * fn(x)) for x in xs])
    return m


def varrow(x: float, y0: float, length: float, w: float = 9, tip_max: float = 22) -> VGroup:
    """A vertical arrow from (x, y0) of signed length (up positive) in Remotion px; always two submobjects, so it can
    be redrawn every frame inside an animated group (the count must not change)."""
    sg = 1.0 if length >= 0 else -1.0
    L = abs(length)
    tip = min(tip_max, L * 0.45)
    base = y0 - sg * max(L - tip, 0.5)
    shaft = Line(P(x, y0), P(x, base), stroke_color=INK, stroke_width=sw(w))
    head = Polygon(P(x - tip * 0.62, base), P(x + tip * 0.62, base), P(x, y0 - sg * max(L, 0.6)), fill_color=INK,
                   fill_opacity=1, stroke_width=0)
    return VGroup(shaft, head)


def water_molecule(theta: float) -> VGroup:
    """O (teal) with two H (white) at 104.5 degrees; theta = direction of the dipole (towards the H side)."""
    o = Circle(radius=px(24), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    hs = VGroup(*[Circle(radius=px(14), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
                  .move_to(px(30) * np.array([np.cos(s * 0.912), np.sin(s * 0.912), 0.0])) for s in (-1, 1)])
    m = VGroup(hs, o)
    m.rotate(theta, about_point=ORIGIN)
    m.theta = theta
    return m


def tolma(w: float = 96, h: float = 46) -> VGroup:
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(h / 2), fill_color=LEAF, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    veins = VGroup(*[Line(px(dx) * RIGHT + px(h * 0.3) * UP, px(dx + 12) * RIGHT + px(h * 0.3) * DOWN,
                          stroke_color=LEAF_D, stroke_width=sw(3)) for dx in (-26, -4, 18)])
    return VGroup(body, veins)


class Microwave(ShortScene):
    SHORT = "microwave"

    # ---------------------------------------------------------------- shared field state
    def setup(self):
        super().setup()
        self.phase = ValueTracker(0.0)   # time phase of the field
        self.freq = ValueTracker(0.9)    # visual oscillations per second (slowed; the real one is 2.45 GHz)
        self.amp = ValueTracker(1.0)     # standing wave amplitude
        self.wop = ValueTracker(0.28)    # standing wave opacity
        self.phase.add_updater(lambda m, dt: m.increment_value(dt * TAU * self.freq.get_value()))
        self.add(self.phase)

    def standing(self, x: float) -> float:
        return self.amp.get_value() * field_shape(x) * np.cos(self.phase.get_value())

    # ---------------------------------------------------------------- hook: chocolate melted in spots
    def hook_frame(self) -> dict:
        h = {}
        l1 = label("Ինչո՞ւ է շոկոլադը", 76, weight=900).move_to(P(540, 232))
        l2 = label("կետերով հալվում", 76, weight=900).move_to(P(540, 336))
        br = brush_stroke(l2.width + px(50), l2.height * 0.7, MINT).move_to(l2.get_center() + DOWN * px(10))
        br.set_z_index(-1)
        h["head"] = VGroup(br, l1, l2)
        h["tag"] = tag("մոդելավորում").move_to(P(880, 474))
        h["cav"] = cavity()
        h["bar"] = choc_bar()
        h["glows"] = VGroup(*[glow(x, BY) for x in ANTI])
        h["spots"] = VGroup(*[melt_spot(x, BY, 1.0, seed=SEED + i) for i, x in enumerate(ANTI)])
        h["env"] = VGroup(DashedVMobject(wave_curve(lambda x: abs(field_shape(x)), color=DIM, width=4), num_dashes=70),
                          DashedVMobject(wave_curve(lambda x: -abs(field_shape(x)), color=DIM, width=4), num_dashes=70))
        h["env"].set_stroke(opacity=0.45)
        h["axis"] = DashedLine(P(CX0 + 4, WY), P(CX1 - 4, WY), stroke_color=FAINT, stroke_width=sw(4),
                               dash_length=px(12))
        return h

    def hook_group(self, h: dict) -> VGroup:
        return VGroup(h["head"], h["tag"], h["cav"], h["axis"], h["env"], h["bar"], h["glows"], h["spots"])

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        self.wave = always_redraw(lambda: wave_curve(self.standing, opacity=self.wop.get_value()))
        self.add(self.hook_group(h), self.wave)
        self.bring_to_front(h["bar"], h["glows"], h["spots"])
        self.wait(1 / config.frame_rate)
        s = src("Jefferson Lab · շոկոլադի փորձ · Vollmer, 2004")
        self.play_at(T.word("hook", "կետերով"), FadeIn(s),
                     LaggedStart(*[Indicate(sp, color=MELT, scale_factor=1.18) for sp in h["spots"]], lag_ratio=0.25),
                     run_time=0.9)
        # it does not move: a crossed-out turning arrow
        turn = Arc(radius=px(34), start_angle=0.3, angle=TAU * 0.8, stroke_color=INK, stroke_width=sw(7))
        turn.add_tip(tip_length=px(20), tip_width=px(20))
        nomove = VGroup(turn, cross_mark(50, PINK, 11))
        still = VGroup(nomove, label("անշարժ շոկոլադ", 40, weight=900)).arrange(RIGHT, buff=px(16))
        still.move_to(P(320, 474))
        self.play_at(T.word("hook", "տեղից"), FadeIn(still, shift=UP * px(12)), run_time=0.5)
        # some places heat sooner: the glows swell, heat rises
        shimmer = VGroup()
        for x in ANTI:
            for dx in (-26, 0, 26):
                ys = np.linspace(0, 60, 14)
                w = VMobject(stroke_color=PINK, stroke_width=sw(4))
                w.set_points_smoothly([P(x + dx + 6 * np.sin(y / 9), BY - 70 - y) for y in ys])
                shimmer.add(w)
        self.play_at(T.word("hook", "որոշ"), *[g.animate.scale(1.25) for g in h["glows"]],
                     LaggedStart(*[Create(w) for w in shimmer], lag_ratio=0.05), run_time=0.9)
        self.play_at(T.word("hook", "տաքանում"), shimmer.animate.shift(UP * px(50)).set_stroke(opacity=0),
                     *[sp.animate.scale(1.12) for sp in h["spots"]], run_time=0.9)
        self.remove(shimmer)
        # the invisible wave shows itself, its peaks right above the spots
        self.play_at(T.word("hook", "անտեսանելի"), self.wop.animate.set_value(1.0), run_time=0.7, sfx="ding",
                     sfx_when="end")
        guides = VGroup(*[DashedLine(P(x, WY - WA - 6), P(x, BY - 60), stroke_color=PINK, stroke_width=sw(5),
                                     dash_length=px(12)) for x in ANTI])
        self.play_at(T.word("hook", "հետք"), LaggedStart(*[Create(g) for g in guides], lag_ratio=0.2), run_time=0.7)
        self.hook_extra = VGroup(still, guides, s)

    # ---------------------------------------------------------------- field: reflections add up to a standing wave
    def field(self):
        T = self.T
        h = self.h
        # the forward wave enters from the left, then the reflection comes back from the right wall
        front = ValueTracker(CX0)
        back = ValueTracker(CX1)
        fw_op = ValueTracker(1.0)

        def fwd(x):
            return 0.55 * np.sin(KX * (x - CX0) - self.phase.get_value())

        def ref(x):
            return -0.55 * np.sin(KX * (2 * CX1 - x - CX0) - self.phase.get_value())

        fwave = always_redraw(lambda: wave_curve(fwd, CX0 + 2, max(CX0 + 4, front.get_value()), 100, INK, 6,
                                                 fw_op.get_value()))
        rwave = always_redraw(lambda: wave_curve(ref, min(CX1 - 4, back.get_value()), CX1 - 2, 100, PINK, 5,
                                                 fw_op.get_value() * 0.9).set_stroke(color=DIM))
        s = src("Michael Vollmer, 2004 · Jefferson Lab")
        self.play_at(T.start("field") + 0.04, FadeOut(h["head"], shift=UP * px(30)), FadeOut(self.hook_extra),
                     self.wop.animate.set_value(0.0), FadeIn(s), run_time=0.5)
        self.amp.set_value(0.0)
        self.freq.set_value(1.15)
        self.add(fwave, rwave)
        t_ref = T.word("field", "անդրադառնում")
        self.play(front.animate.set_value(CX1), run_time=max(0.5, t_ref - self.now), rate_func=rate_functions.linear)
        # reflection at the metal wall
        self.sfx("swish")  # the wave bounces off the metal wall
        self.play(Flash(P(CX1 + WALL / 2, WY), color=INK, line_length=px(26), flash_radius=px(40)),
                  back.animate.set_value(CX0),
                  run_time=max(0.5, T.word("field", "գումարվում") - self.now), rate_func=rate_functions.linear)
        # they add up: the standing wave
        self.wop.set_value(1.0)
        self.play(fw_op.animate.set_value(0.0), self.amp.animate.set_value(1.0), run_time=0.9)
        self.remove(fwave, rwave)
        ttl = title("ուժեղ / թույլ դաշտ", 74).move_to(P(540, 290))
        self.play_at(T.word("field", "Տեղեր"), FadeIn(ttl[0], scale=0.7), Write(ttl[1]), run_time=0.8)
        # field arrows at the strong places: they flip both ways
        def arrows():
            return VGroup(*[varrow(x, WY, WA * self.standing(x) * 0.92) for x in ANTI])

        arr = always_redraw(arrows)
        strong = VGroup(*[label("ուժեղ", 32, color=PINK, weight=900).move_to(P(x, 530)) for x in ANTI])
        weak = VGroup(*[label("թույլ", 28, color=DIM, weight=850).move_to(P(x, 848)) for x in NODES])
        self.play_at(T.word("field", "դաշտի"), FadeIn(arr), run_time=0.4)
        self.play_at(T.word("field", "ուժեղ"), LaggedStart(*[FadeIn(l, shift=DOWN * px(10)) for l in strong],
                                                           lag_ratio=0.2), run_time=0.6)
        self.play_at(T.word("field", "թույլ"), LaggedStart(*[FadeIn(l, shift=UP * px(10)) for l in weak],
                                                           lag_ratio=0.2), run_time=0.6)
        # the parts in the strong field heat faster (under both signs)
        guides = VGroup(*[DashedLine(P(x, WY + WA + 6), P(x, BY - 60), stroke_color=PINK, stroke_width=sw(5),
                                     dash_length=px(12)) for x in ANTI])
        self.play_at(T.word("field", "Անշարժ"), Indicate(h["bar"], color=CHOC, scale_factor=1.02), run_time=0.6)
        self.play_at(T.word("field", "ուժեղ", 1), LaggedStart(*[Create(g) for g in guides], lag_ratio=0.2),
                     run_time=0.6)
        self.play_at(T.word("field", "ավելի"), *[g.animate.scale(1.25) for g in h["glows"]],
                     *[sp.animate.scale(1.15) for sp in h["spots"]], run_time=1.0)
        self.fld = dict(ttl=ttl, arr=arr, strong=strong, weak=weak, guides=guides, s=s)

    # ---------------------------------------------------------------- spacing: half a wave, a full wave
    def spacing(self):
        T = self.T
        h, f = self.h, self.fld
        self.play_at(T.start("spacing") + 0.04, FadeOut(f["ttl"], shift=UP * px(20)), FadeOut(f["s"]),
                     self.freq.animate.set_value(0.5), run_time=0.5)
        s = src("Jefferson Lab · NIST, 2022 · հաշվարկ՝ 2,45 գիգահերցի համար, օդում մոտավոր")
        rings = VGroup(*[Circle(radius=px(74), stroke_color=YELLOW, stroke_width=sw(10)).move_to(P(x, BY))
                         for x in ANTI[:2]])
        self.play_at(T.word("spacing", "երկու"), FadeIn(s), FadeOut(f["weak"]),
                     LaggedStart(*[Create(r) for r in rings], lag_ratio=0.35), run_time=0.8)
        # half a wavelength between neighbours
        b1 = span(ANTI[0], ANTI[1], 548)
        l1 = label("6 սմ", 42, weight=900).move_to(P((ANTI[0] + ANTI[1]) / 2, 510))
        head1 = label("կես ալիք՝ մոտ 6 սմ", 56, weight=900).move_to(P(540, 236))
        self.play_at(T.word("spacing", "կես"), FadeOut(f["strong"]), Create(b1), FadeIn(head1, shift=DOWN * px(12)),
                     run_time=0.6)
        self.play_at(T.word("spacing", "6"), FadeIn(l1, scale=0.8), Indicate(head1[-6:], color=INK), run_time=0.5,
                     sfx="pluck1")
        # the next half makes a whole wave
        rings2 = Circle(radius=px(74), stroke_color=YELLOW, stroke_width=sw(10)).move_to(P(ANTI[2], BY))
        b2 = span(ANTI[1], ANTI[2], 548)
        l2 = label("6 սմ", 42, weight=900).move_to(P((ANTI[1] + ANTI[2]) / 2, 510))
        hl_curve = always_redraw(lambda: wave_curve(self.standing, ANTI[0], ANTI[2], 80, YELLOW, 22))
        hl_curve.set_z_index(-1)
        b12 = span(ANTI[0], ANTI[2], 432)
        l12 = label("12 սմ", 46, weight=900, color=INK).move_to(P(ANTI[1], 394))
        head2 = label("ամբողջ ալիք՝ մոտ 12 սմ", 56, weight=900).move_to(P(540, 320))
        self.play_at(T.word("spacing", "Մեկ"), Create(rings2), Create(b2), FadeIn(l2, scale=0.8), FadeIn(hl_curve),
                     FadeIn(head2, shift=DOWN * px(12)), run_time=0.6, sfx="pluck2")
        self.bring_to_front(self.wave)
        self.play_at(T.word("spacing", "12"), TransformFromCopy(VGroup(b1, b2), b12), FadeIn(l12, shift=UP * px(10)),
                     run_time=0.7, sfx="chime", sfx_when="end")
        hl12 = hilite(l12)
        self.play(GrowFromEdge(hl12, LEFT), run_time=0.4)
        # join the two halves by eye (and during the pause): each half lights in turn
        for k in range(3):
            t = T.word("spacing", "Աչքով") if k == 0 else self.now
            self.play_at(t, Indicate(VGroup(b1, l1), color=PINK, scale_factor=1.08), run_time=0.9)
            self.play(Indicate(VGroup(b2, l2), color=PINK, scale_factor=1.08), run_time=0.9)
        self.sp = VGroup(rings, rings2, b1, l1, b2, l2, b12, l12, hl12, head1, head2, hl_curve, s)

    # ---------------------------------------------------------------- water: molecules try to turn, bump, heat up
    def water(self):
        T = self.T
        h = self.h
        rng = np.random.default_rng(SEED)
        mc, mr = P(540, 770), 330
        lens0 = Circle(radius=px(60), stroke_color=INK, stroke_width=sw(8), fill_color=PANEL, fill_opacity=1)
        lens0.move_to(P(ANTI[1], BY))
        heat = ValueTracker(0.0)
        lens = Circle(radius=px(mr), stroke_color=INK, stroke_width=sw(8), fill_color=PANEL, fill_opacity=1).move_to(mc)
        bg = always_redraw(lambda: Circle(radius=px(mr - 4), stroke_width=0, fill_color=PINK,
                                          fill_opacity=0.3 * heat.get_value()).move_to(mc))
        everything = VGroup(self.hook_group(h)[1:], self.fld["guides"])
        self.play_at(T.start("water") + 0.04, self.wop.animate.set_value(0.0), FadeOut(self.fld["arr"]),
                     FadeOut(self.sp), everything.animate.set_opacity(0.1), FadeIn(lens0), run_time=0.4)
        self.remove(self.wave)
        t_zoom = self.now
        self.play(Transform(lens0, lens), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)
        self.sfx("whoosh", at=(t_zoom + self.now) / 2)
        # a crowded liquid: molecules on a jittered grid inside the lens
        pos = []
        for gy in np.arange(-280, 281, 96):
            for gx in np.arange(-300, 301, 100):
                x, y = gx + (48 if int(gy / 96) % 2 else 0) + rng.uniform(-14, 14), gy + rng.uniform(-14, 14)
                if x * x + y * y < (mr - 62) ** 2:
                    pos.append((x, y))
        ions_at = [pos.pop(i) for i in (len(pos) - 3, len(pos) // 2, 4)]
        wph = ValueTracker(0.0)   # this beat's field phase
        agit = ValueTracker(0.0)  # how much they jostle
        tilt = ValueTracker(0.0)  # how hard the field turns them
        mols = VGroup()
        for i, (x, y) in enumerate(pos):
            th0 = rng.uniform(0, TAU)
            m = water_molecule(th0)
            m.home = mc + np.array([px(x), -px(y), 0.0])
            m.th0, m.k = th0, i
            m.move_to(m.home)
            mols.add(m)

        def mol_up(m):
            c = np.cos(wph.get_value() - 0.9)
            target = m.th0 + 0.75 * tilt.get_value() * np.cos(m.th0) * c
            m.rotate(target - m.theta, about_point=m[1].get_center())
            m.theta = target
            a = agit.get_value()
            p = wph.get_value()
            m.shift(m.home + px(7 * a) * np.array([np.sin(1.7 * p + m.k), np.cos(2.3 * p + 2 * m.k), 0.0])
                    - m[1].get_center())

        for m in mols:
            m.add_updater(mol_up)
        def e_end():
            c = np.cos(wph.get_value())
            return 770 - 150 * (c if abs(c) > 0.06 else 0.06 * np.sign(c or 1))

        e_arrow = always_redraw(lambda: Arrow(P(975, 770), P(975, e_end()), buff=0,
                                              stroke_color=INK, stroke_width=sw(12), tip_length=px(30),
                                              max_tip_length_to_length_ratio=0.5))
        e_lab = label("դաշտ", 32, weight=900).move_to(P(975, 560))
        ttl = title("Պարզեցված պատկեր", 64).move_to(P(540, 260))
        s = src("Michael Vollmer, 2004 · Christopher S. Baird, 2014")
        self.add(bg)
        self.play(LaggedStart(*[FadeIn(m, scale=0.5) for m in mols], lag_ratio=0.02), FadeIn(ttl[0], scale=0.7),
                  Write(ttl[1]), FadeIn(s), run_time=0.8)
        # the changing field tries to turn them (they only tilt, and lag behind)
        self.add(wph)
        wph.add_updater(lambda m, dt: m.increment_value(dt * TAU * 0.75))
        self.play_at(T.word("water", "Փոփոխվող"), FadeIn(e_arrow), FadeIn(e_lab), run_time=0.5)
        mol_l = label("ջրի մոլեկուլ", 32, weight=900, color=TEAL).move_to(P(200, 470))
        self.play_at(T.word("water", "մոլեկուլներին"), FadeIn(mol_l, shift=DOWN * px(10)),
                     tilt.animate.set_value(1.0), run_time=1.2)
        # they bump into neighbours: jostling and little sparks
        pairs = [(mols[i].home + mols[i + 1].home) / 2 for i in range(0, len(mols) - 1, 3)]
        self.play_at(T.word("water", "փոխազդում"), agit.animate.set_value(1.0),
                     LaggedStart(*[Flash(p, color=PINK, line_length=px(16), flash_radius=px(14), num_lines=8)
                                   for p in pairs], lag_ratio=0.12), run_time=1.6)
        # part of the energy becomes heat: the liquid warms
        waves = VGroup()
        for dx in (-120, 0, 120):
            ys = np.linspace(0, 70, 14)
            w = VMobject(stroke_color=PINK, stroke_width=sw(6))
            w.set_points_smoothly([P(540 + dx + 9 * np.sin(y / 10), 430 - y) for y in ys])
            waves.add(w)
        self.play_at(T.word("water", "ջերմություն"), heat.animate.set_value(1.0),
                     LaggedStart(*[Create(w) for w in waves], lag_ratio=0.2), run_time=1.0, sfx="ding", sfx_when="end")
        # dissolved ions join in: they are pushed back and forth along the field
        ions = VGroup()
        for j, (x, y) in enumerate(ions_at):
            plus = j % 2 == 0
            c = Circle(radius=px(19 if plus else 23), fill_color=YELLOW if plus else FAINT, fill_opacity=1,
                       stroke_color=INK, stroke_width=sw(4))
            sign = label("+" if plus else "-", 34, weight=900)
            ion = VGroup(c, sign)
            ion.home = mc + np.array([px(x), -px(y), 0.0])
            ion.sgn = 1 if plus else -1
            ion.move_to(ion.home)
            ion.add_updater(lambda m: m.move_to(m.home + UP * px(20) * m.sgn * np.cos(wph.get_value() - 0.4)))
            ions.add(ion)
        ion_l = label("իոններ", 32, weight=900, color=INK).move_to(P(890, 1080))
        self.play_at(T.word("water", "իոններն"), LaggedStart(*[FadeIn(i, scale=0.4) for i in ions], lag_ratio=0.2),
                     FadeIn(ion_l), run_time=0.6)
        self.wt = dict(lens=lens0, bg=bg, mols=mols, ions=ions, e_arrow=e_arrow, e_lab=e_lab, ttl=ttl, s=s,
                       mol_l=mol_l, ion_l=ion_l, waves=waves, wph=wph, everything=everything)

    # ---------------------------------------------------------------- frequency: 2.45 GHz, not a water resonance
    def frequency(self):
        T = self.T
        w = self.wt
        for m in (*w["mols"], *w["ions"]):
            m.clear_updaters()
        w["wph"].clear_updaters()
        old = VGroup(w["e_arrow"], w["e_lab"], w["ttl"], w["s"], w["mol_l"], w["ion_l"], w["waves"], w["everything"])
        keep = VGroup(w["lens"], w["mols"], w["ions"])
        self.remove(w["bg"])
        s = src("CCOHS, 2024 · Baird, 2014 · Vollmer, 2004 · նաև ISM հատկացված տիրույթ")
        self.play_at(T.start("frequency") + 0.04, FadeOut(old, shift=DOWN * px(30)), FadeIn(s),
                     keep.animate.scale(0.7).move_to(P(540, 880)), run_time=0.6)
        # the field keeps changing direction: a row of arrows along a travelling wave
        fph = ValueTracker(0.0)
        fph.add_updater(lambda m, dt: m.increment_value(dt * TAU * 0.8))
        self.add(fph)

        def row():
            return VGroup(*[varrow(140 + 100 * k, 452, 62 * np.cos(TAU * k / 8 - fph.get_value()), 8, 18)
                            for k in range(9)])

        arrows = always_redraw(row)
        base = DashedLine(P(110, 452), P(970, 452), stroke_color=FAINT, stroke_width=sw(4), dash_length=px(12))
        ghz = label("մոտ 2,45 գիգահերց", 84, weight=900).move_to(P(540, 262))
        self.play(Create(base), FadeIn(arrows), run_time=0.4)
        self.play_at(T.word("frequency", "հաճախությունը"), FadeIn(ghz, shift=DOWN * px(16)), run_time=0.6)
        self.play_at(T.word("frequency", "2,45"), Indicate(ghz, color=INK, scale_factor=1.06), run_time=0.6)
        self.play_at(T.word("frequency", "գիգահերց"), Indicate(ghz, color=INK, scale_factor=1.04), run_time=0.5)
        # not a special resonance of water
        drop = VMobject(fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        drop.set_points_smoothly([P(0, -44), P(20, -10), P(28, 14), P(14, 34), P(0, 38), P(-14, 34), P(-28, 14),
                                  P(-20, -10), P(0, -44)])
        drop.move_to(ORIGIN)
        res = label("ջրի հատուկ ռեզոնանսը չէ", 46, weight=900)
        line = VGroup(drop, res).arrange(RIGHT, buff=px(22)).move_to(P(540, 588))
        no = cross_mark(70, PINK, 14).move_to(drop)
        self.play_at(T.word("frequency", "ջրի"), FadeIn(line, shift=UP * px(12)), run_time=0.5)
        self.play_at(T.word("frequency", "չէ"), Create(no), run_time=0.4, sfx="thud", sfx_when="end")
        # a useful depth into food: the wave gets weaker as it goes in; heat is strongest near the surface
        fx0, fx1, fy0, fy1 = 200, 880, 720, 1080
        food = RoundedRectangle(width=px(fx1 - fx0), height=px(fy1 - fy0), corner_radius=px(30), fill_color=SKIN,
                                fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P((fx0 + fx1) / 2,
                                                                                          (fy0 + fy1) / 2))
        food_l = label("սնունդ", 34, color=INK, weight=900).move_to(P(300, 1040))
        bands = VGroup(*[Rectangle(width=px(fx1 - fx0 - 12), height=px(30), fill_color=PINK,
                                   fill_opacity=0.55 * np.exp(-k / 3.2), stroke_width=0)
                         .move_to(P((fx0 + fx1) / 2, fy0 + 21 + 30 * k)) for k in range(11)])
        depth = ValueTracker(0.0)

        def in_waves():
            g = VGroup()
            d = depth.get_value()
            for x in (330, 540, 750):
                ys = np.linspace(fy0 - 110, fy0 - 110 + (fy1 - fy0 + 90) * d, max(3, int(80 * d) + 3))
                pts = [P(x + 30 * np.exp(-max(0, y - fy0) / 110) * np.sin((y - fph.get_value() * 28) / 16), y)
                       for y in ys]
                m = VMobject(stroke_color=INK, stroke_width=sw(6))
                m.set_points_smoothly(pts)
                g.add(m)
            return g

        inw = always_redraw(in_waves)
        dep = Arrow(P(945, fy0), P(945, fy1 - 20), buff=0, stroke_color=DIM, stroke_width=sw(7), tip_length=px(24))
        dep_l = label("խորություն", 30, color=DIM, weight=850).rotate(-PI / 2).move_to(P(1000, (fy0 + fy1) / 2))
        self.play_at(T.word("frequency", "ընտրությունը"), FadeOut(keep, scale=0.8), FadeIn(food, shift=UP * px(20)),
                     FadeIn(food_l), run_time=0.5)
        self.add(inw)
        self.play_at(T.word("frequency", "էներգիային"), depth.animate.set_value(1.0),
                     LaggedStart(*[FadeIn(b) for b in bands], lag_ratio=0.12), run_time=1.2,
                     rate_func=rate_functions.linear)
        self.play_at(T.word("frequency", "խորությամբ"), GrowArrow(dep), FadeIn(dep_l), run_time=0.5)
        self.fq = dict(group=VGroup(base, arrows, ghz, line, no, food, food_l, bands, inw, dep, dep_l, s), fph=fph,
                       inw=inw, arrows=arrows)

    # ---------------------------------------------------------------- doubt: model 6 cm vs a real 7.1 cm
    def strip(self, y: float, gap: float, seeds: tuple[int, int], irregular: bool) -> VGroup:
        bar = choc_bar(170, 910, y, 110, cols=8)
        x0 = 330
        xs = (x0, x0 + gap)
        spots = VGroup(*[melt_spot(x + (6 if irregular and i else 0), y + (8 if irregular and i else 0),
                                   0.85 if not irregular else (0.95 if i == 0 else 0.74), seed=sd)
                         for i, (x, sd) in enumerate(zip(xs, seeds))])
        glows = VGroup(*[glow(x, y, 70) for x in xs])
        return VGroup(bar, glows, spots)

    def doubt(self):
        T = self.T
        f = self.fq
        f["inw"].clear_updaters()
        f["arrows"].clear_updaters()
        f["fph"].clear_updaters()
        s = src("Jefferson Lab · ցուցադրության չափում · մոտավոր խոհանոցային փորձ")
        self.play_at(T.start("doubt") + 0.04, FadeOut(f["group"], shift=UP * px(30)), FadeIn(s), run_time=0.5)
        g6, g71 = 6.12 * 30, 7.1 * 30
        # the model's card
        mod_h = label("մոդել", 40, weight=900).move_to(P(170, 262), aligned_edge=LEFT)
        mod = self.strip(400, g6, (SEED + 7, SEED + 8), False)
        b6 = span(330, 330 + g6, 318)
        l6 = label("մոտ 6 սմ", 40, weight=900).move_to(P(330 + g6 / 2, 282))
        mod_h.move_to(P(170, 282), aligned_edge=LEFT)
        self.play_at(T.word("doubt", "ամեն"), FadeIn(mod_h), FadeIn(mod, shift=UP * px(20)), run_time=0.6)
        q = label("?", 64, color=PINK, weight=900).move_to(P(330 + g6 + 50, 282))
        self.play_at(T.word("doubt", "6"), Create(b6), FadeIn(l6), run_time=0.25)
        self.play_at(T.word("doubt", "սանտիմե՞տր"), FadeIn(q, scale=0.6), run_time=0.4)
        # no: the not-equal line
        ne = VGroup(label("մոդելի մոտ 6 սմ", 38, weight=900), neq(42), label("փորձի չափում", 38, weight=900))
        ne.arrange(RIGHT, buff=px(18)).move_to(P(540, 535))
        self.play_at(T.word("doubt", "Ոչ"), FadeOut(q), FadeIn(ne, scale=0.85), run_time=0.5)
        # the real demonstration (Jefferson Lab), 7.1 cm
        exp_h = VGroup(label("փորձ՝ 7,1 սմ", 40, weight=900), label("Jefferson Lab", 30, color=DIM, weight=750))
        exp_h.arrange(RIGHT, buff=px(18)).move_to(P(170, 655), aligned_edge=LEFT)
        exp = self.strip(780, g71, (SEED + 11, SEED + 12), True)
        b71 = span(330, 330 + g71, 698)
        l71 = label("7,1 սմ", 40, color=PINK, weight=900).move_to(P(330 + g71 / 2, 662))
        l71.move_to(P(330 + g71 + 90, 698))
        self.play_at(T.word("doubt", "Իրական"), FadeIn(exp_h), FadeIn(exp, shift=UP * px(20)), run_time=0.6)
        self.play_at(T.word("doubt", "7,1"), Create(b71), FadeIn(l71, shift=LEFT * px(10)), run_time=0.5, sfx="ding",
                     sfx_when="end")
        guide_a = DashedLine(P(330 + g6, 330), P(330 + g6, 860), stroke_color=DIM, stroke_width=sw(4),
                             dash_length=px(10))
        guide_b = DashedLine(P(330 + g71, 690), P(330 + g71, 860), stroke_color=PINK, stroke_width=sw(4),
                             dash_length=px(10))
        self.play(Create(guide_a), Create(guide_b), run_time=0.5)
        # what complicates it
        factors = VGroup(pill("վառարանի ձևը", PANEL, INK, 30, 850, INK), pill("ուտելիքը", PANEL, INK, 30, 850, INK),
                         pill("ջերմության տարածումը", PANEL, INK, 30, 850, INK)).arrange(RIGHT, buff=px(18))
        factors.move_to(P(540, 945))
        for fac, word in zip(factors, ("Վառարանի", "ուտելիքն", "ջերմության")):
            self.play_at(T.word("doubt", word), FadeIn(fac, shift=UP * px(14)), run_time=0.4)
        spread = exp[2][1].copy()
        self.play(spread.animate.scale(1.6).set_opacity(0.5), run_time=0.6)
        # the melted spots show the field is uneven
        cards = VGroup(mod_h, mod, b6, l6, ne, exp_h, exp, b71, l71, guide_a, guide_b, factors, spread)
        bar = choc_bar(171, 891, 640, 170)
        uneven = [(250, 1.05, 8), (400, 0.7, 14), (585, 1.2, -6), (700, 0.55, 10), (830, 0.9, -10)]
        spots = VGroup(*[melt_spot(x, 640 + dy, sz, seed=SEED + 30 + i) for i, (x, sz, dy) in enumerate(uneven)])
        glows = VGroup(*[glow(x, 640 + dy, 80 * sz) for x, sz, dy in uneven])
        uneq = label("դաշտի անհավասարություն", 48, weight=900).move_to(P(540, 840))
        uhl = hilite(uneq, PINK_SOFT)
        self.play_at(T.word("doubt", "Հալման"), FadeOut(cards, shift=UP * px(30)), FadeIn(bar, shift=UP * px(20)),
                     run_time=0.6)
        self.play(LaggedStart(*[AnimationGroup(FadeIn(g), GrowFromCenter(sp)) for g, sp in zip(glows, spots)],
                              lag_ratio=0.2), run_time=1.0)
        self.play_at(T.word("doubt", "անհավասարությունը"), FadeIn(uneq, shift=UP * px(12)), GrowFromEdge(uhl, LEFT),
                     run_time=0.6)
        self.db = VGroup(bar, spots, glows, uneq, uhl, s)

    # ---------------------------------------------------------------- turntable: follow one tolma piece
    def plate_setup(self) -> dict:
        t = {}
        pc, pr = P(540, 730), 320
        t["pc"] = pc
        t["plate"] = VGroup(Circle(radius=px(pr), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                            Circle(radius=px(pr - 40), stroke_color=FAINT, stroke_width=sw(4))).move_to(pc)
        # a fixed, uneven field over the oven floor (schematic): hot blobs that do not turn with the plate
        hot = [(-175, -140), (160, -175), (185, 150), (-150, 185), (330, -10)]
        t["hot"] = [pc + np.array([px(x), -px(y), 0.0]) for x, y in hot]
        t["field"] = VGroup(*[VGroup(*[Circle(radius=px(r), fill_color=PINK, fill_opacity=0.17, stroke_width=0)
                                       .move_to(c) for r in (120, 88, 56)]) for c in t["hot"]])
        # the pieces: seven on a ring (base angle a), one in the middle; the plate angle is a tracker
        t["ang"] = ValueTracker(0.0)
        pieces = VGroup()
        for k in range(8):
            p = tolma()
            p.a0 = TAU * k / 7 + 0.2 if k < 7 else None
            p.rot = 0.0
            pieces.add(p)
        t["pieces"] = pieces
        t["marked"] = pieces[0]
        ring = RoundedRectangle(width=px(122), height=px(72), corner_radius=px(36), stroke_color=YELLOW,
                                stroke_width=sw(10))
        ring.rot = 0.0
        t["ring"] = ring
        t["ring_op"] = ValueTracker(0.0)

        def place(m, a0):
            ang = t["ang"].get_value()
            if a0 is None:
                target_rot, pos = -ang, pc
            else:
                a = a0 - ang
                target_rot, pos = a + PI / 2, pc + px(205) * np.array([np.cos(a), np.sin(a), 0.0])
            m.rotate(target_rot - m.rot)
            m.rot = target_rot
            m.move_to(pos)

        for p in pieces:
            place(p, p.a0)
            p.add_updater(lambda m: place(m, m.a0))
        place(ring, pieces[0].a0)
        ring.add_updater(lambda m: (place(m, pieces[0].a0), m.set_stroke(opacity=t["ring_op"].get_value())))
        ring.set_stroke(opacity=0)
        t["plate"].set_z_index(-3)
        t["field"].set_z_index(-2)
        return t

    def heat_at(self, p: np.ndarray) -> float:
        sig = px(70)
        return float(max(np.exp(-np.sum((p - c) ** 2) / (2 * sig * sig)) for c in self.tt["hot"]))

    def turntable(self):
        T = self.T
        t = self.plate_setup()
        self.tt = t
        tg = tag("նկարազարդում").move_to(P(900, 190))
        s = src("Michael Vollmer, 2004")
        choc = VGroup(*self.db[:3])
        rest = VGroup(*self.db[3:])
        self.play_at(T.start("turntable") + 0.04, FadeOut(rest, shift=UP * px(30)), FadeIn(t["plate"], scale=0.9),
                     FadeIn(t["field"]), FadeIn(tg), FadeIn(s), choc.animate.scale(0.62).move_to(t["pc"]), run_time=0.7)
        self.bring_to_front(choc)
        # instead of chocolate: tolma
        self.play_at(T.word("turntable", "փոխարեն"), choc.animate.scale(1.1), run_time=0.5,
                     rate_func=rate_functions.there_and_back)
        self.play_at(T.word("turntable", "տոլմա"), FadeOut(choc, scale=0.6),
                     LaggedStart(*[FadeIn(p, scale=0.5) for p in t["pieces"]], lag_ratio=0.1), run_time=0.8,
                     sfx="swish")
        self.add(t["ring"])
        # the plate turns; the field does not
        rate = ValueTracker(0.0)
        t["ang"].add_updater(lambda m, dt: m.increment_value(dt * TAU * rate.get_value()))
        self.add(t["ang"])
        self.play_at(T.word("turntable", "Ափսեն"), rate.animate.set_value(0.13), run_time=0.8)
        # follow the marked piece
        follow = label("հետևի՛ր նշված կտորին", 50, weight=900).move_to(P(450, 262))
        trail = TracedPath(t["marked"].get_center, stroke_color=YELLOW, stroke_width=sw(7), stroke_opacity=0.9)
        trail.set_z_index(-1)
        self.add(trail)
        self.play_at(T.word("turntable", "Հետևի՛ր"), FadeIn(follow, shift=DOWN * px(12)),
                     t["ring_op"].animate.set_value(1.0), run_time=0.5)
        # a meter: how strongly the marked piece is heated right now
        mx, my0, my1 = 975, 520, 900
        meter_bg = RoundedRectangle(width=px(56), height=px(my1 - my0), corner_radius=px(14), fill_color=PANEL,
                                    fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(mx, (my0 + my1) / 2))
        level = always_redraw(lambda: Rectangle(width=px(44), height=px(max(4, (my1 - my0 - 12) *
                                                                         self.heat_at(t["marked"].get_center()))),
                                                fill_color=PINK, fill_opacity=1, stroke_width=0)
                              .align_to(P(mx, my1 - 6), DOWN).set_x(P(mx, 0)[0]))
        m_top = label("ուժեղ", 28, color=PINK, weight=900).move_to(P(mx, my0 - 26))
        m_bot = label("թույլ", 28, color=DIM, weight=850).move_to(P(mx, my1 + 26))
        self.play_at(T.word("turntable", "ուժեղ"), FadeIn(meter_bg), FadeIn(level), FadeIn(m_top), FadeIn(m_bot),
                     run_time=0.5)
        self.play_at(T.word("turntable", "Պտույտը"), Indicate(m_top, color=PINK, scale_factor=1.3), run_time=0.8)
        self.tbl = dict(spin=VGroup(t["plate"], t["pieces"], t["ring"]), ang=t["ang"], trail=trail, follow=follow,
                        meter=VGroup(meter_bg, level, m_top, m_bot), field=t["field"], tg=tg, s=s)

    # ---------------------------------------------------------------- closing and loop
    def closing(self):
        T = self.T
        c = self.tbl
        l1 = title("Նույն կտորը միշտ", 68).move_to(P(540, 252))
        l2 = title("նույն տաք կետում չմնա", 68, brush=PINK_SOFT).move_to(P(540, 352))
        self.play_at(T.start("closing") + 0.02, FadeOut(c["follow"], shift=UP * px(20)), FadeOut(c["tg"]),
                     run_time=0.4)
        self.play_at(T.word("closing", "նույն"), FadeIn(l1[0], scale=0.7), Write(l1[1]), run_time=0.6)
        self.play_at(T.word("closing", "նույն", 1), FadeIn(l2[0], scale=0.7), Write(l2[1]), run_time=0.6)
        # back to the first frame for the loop, while Remotion plays the end card over it
        h = self.hook_frame()
        first = self.hook_group(h)
        self.amp.set_value(1.0)
        self.freq.set_value(0.9)
        wave = always_redraw(lambda: wave_curve(self.standing, opacity=self.wop.get_value()))
        self.wop.set_value(0.0)
        self.add(wave)
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(c["spin"], c["trail"], c["meter"], c["field"], c["s"], l1, l2)),
                     FadeIn(first), self.wop.animate.set_value(0.28), run_time=0.8)
        self.bring_to_front(first[5], first[6], first[7])
        c["ang"].clear_updaters()

    BEATS = ["hook", "field", "spacing", "water", "frequency", "doubt", "turntable", "closing"]

    def construct(self):
        self.run_beats(self.BEATS)
