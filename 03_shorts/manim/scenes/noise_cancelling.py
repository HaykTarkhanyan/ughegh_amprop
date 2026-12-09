"""Noise-cancelling headphones Short (03_shorts/noise_cancelling): silence made out of sound. The picture, timed from
noise_cancelling/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: noise_cancelling/FACTS.md.

A plane passenger with big headphones carries the frame-0 picture; the camera goes into the ear (air squeezed and
thinned, the eardrum), back out to a cross-section of one ear cup (outside microphone, chip, speaker, inside
microphone), onto two computed wave panels (a 1 cm error against a 3.4 m and an 11 cm wave), into a Yerevan minibus,
onto a grid of 100 squares (20 dB = a hundredth of the power), and back to the plane.

Colours (one meaning each): pink = the noise; teal = the headphones' opposite wave; ink (thick) = the sum, what
reaches the eardrum; yellow = the music and the highlighter; grey = air, cushions, plastic; mint = title brushes.

Every wave is a computed sine. In `precision` both panels show one wavelength across the same 900 px, so the 1 cm
bracket is 900 / 343 = 2.6 px on the low wave and 900 / 11.43 = 78.7 px on the high one, and the leftover heights on
screen are the 2% and 54% of FACTS.md claim 8 (2 sin(pi d / lambda)).

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py noise-try -- uv run manim --disable_caching -o noise_cancelling_try scenes/noise_cancelling.py NoiseCancelling
  python lock.py noise-preview -- uv run manim --disable_caching -o noise_cancelling_preview scenes/noise_cancelling.py NoiseCancelling
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (voice, beat fields, PLAN.md; linted)
W_T1, W_T2 = "ձայն + ձայն", "= լռություն"
W_NOISE, W_ANTI = "աղմուկ", "շրջված ալիք"
W_PRESSURE = "օդի ճնշման ալիք"
W_SQUEEZE, W_THIN = "սեղմում", "նոսրացում"
W_DRUM = "թմբկաթաղանթ"
W_IDEAL = "իդեալական դեպք"
SRC_LUEG = "Paul Lueg, 1936 (ԱՄՆ արտոնագիր)"
W_MIC, W_CHIP, W_SPK = "խոսափող", "չիպ", "բարձրախոս"
W_PRECISION = "ճշգրտություն"
W_SIM = "մոդելավորում"
W_LOW, W_HIGH = "ցածր հաճախություն", "բարձր հաճախություն"
W_CALC_LOW = "343 մ/վ ÷ 100 Հց = մոտ 3,4 մ"
W_CALC_HIGH = "343 մ/վ ÷ 3000 Հց = մոտ 11 սմ"
W_CM = "1 սմ"
W_LEFT_LOW = "մնացած ալիքի բարձրությունը՝ 2%"
W_LEFT_HIGH = "մնացած ալիքի բարձրությունը՝ 54%"
W_CUSHION = "բարձիկ"
W_END_MB = ("ցածր հաճախությունների դեմ՝ էլեկտրոնիկա,", "բարձրերի դեմ՝ բարձիկ")
W_POWER = "աղմուկի հզորությունը"
W_DB1, W_DB2 = "20 դԲ = 10 դԲ + 10 դԲ", "10 × 10 = 100 անգամ"
SRC_BYUN = "Byun et al., 2026"
W_END = ("այդ լռությունը երկու ձայն է,", "որոնք իրար ջնջում են")

# ---------------------------------------------------------------- colours of this video (all from paper.py)
CABIN = mix(BG, FAINT, 0.55)
FLOOR = mix(FAINT, DIM, 0.25)
SKY = mix(TEAL, PANEL, 0.75)
SEAT = mix(DIM, TEAL, 0.3)
SEAT_HI = mix(SEAT, PANEL, 0.3)
PLASTIC = mix(DIM, PANEL, 0.45)
CUSHION = mix(DIM, PANEL, 0.62)
AIR = mix(BG, PANEL, 0.6)
DEEP = mix(SKIN, INK, 0.28)
DOT_C = mix(DIM, BG, 0.15)
HAIR = mix(INK, PINK, 0.18)

# the passenger's left ear cup (screen left) on the frame-0 picture, for the push-in
SEAT_X, FEET_Y = 640, 1150


# ---------------------------------------------------------------- small drawings
def note_m(c: np.ndarray, h: float, color: str = INK) -> VGroup:
    """A music note (h = its height in Manim units)."""
    head = Ellipse(width=0.55 * h, height=0.4 * h, fill_color=color, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(3)).rotate(0.35).move_to(c)
    w = sw(max(3.0, h * PX * 0.09))
    stem = Line(c + np.array([0.24 * h, 0.05 * h, 0]), c + np.array([0.24 * h, 0.95 * h, 0]), stroke_color=INK, stroke_width=w)
    flag = Line(c + np.array([0.24 * h, 0.95 * h, 0]), c + np.array([0.52 * h, 0.7 * h, 0]), stroke_color=INK, stroke_width=w)
    return VGroup(stem, flag, head)


def phones_m(left: np.ndarray, right: np.ndarray, top: np.ndarray, cup_w: float, cup_h: float, lw: float) -> VGroup:
    """Over-ear headphones: a band through `top` and two cups centred on `left` / `right` (Manim points, sizes in px)."""
    band = VMobject(stroke_color=INK, stroke_width=sw(lw * 2.2))
    band.set_points_smoothly([left + UP * px(cup_h * 0.35), top, right + UP * px(cup_h * 0.35)])
    inner = band.copy().set_stroke(PLASTIC, width=sw(lw * 1.0))
    cups = VGroup()
    for c in (left, right):
        cups.add(RoundedRectangle(width=px(cup_w), height=px(cup_h), corner_radius=px(cup_w * 0.45),
                                  fill_color=PLASTIC, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw)).move_to(c))
        cups.add(RoundedRectangle(width=px(cup_w * 0.42), height=px(cup_h * 0.62), corner_radius=px(cup_w * 0.2),
                                  fill_color=INK, fill_opacity=1, stroke_width=0).move_to(c))
    return VGroup(band, inner, cups)


def person_phones(p, j) -> VGroup:
    k = p.k
    return phones_m(p.head_point(-47, 2), p.head_point(47, 2), p.head_point(0, 58), 30 * k, 66 * k, 4.5 * k)


def head_phones(h: Head, lw: float = 4.0) -> VGroup:
    c, s = h.submobjects[1].get_center(), h.submobjects[1].width / px(1)
    return phones_m(c + LEFT * px(s * 0.56), c + RIGHT * px(s * 0.56), c + UP * px(s * 0.66), s * 0.3, s * 0.62, lw)


class Trace(VMobject):
    """A line y = fn(x) over x0..x1 (Remotion px; fn returns Remotion y), rebuilt every frame. look() returns
    (colour, width px, opacity), also read every frame, so the scene animates it by changing its state."""

    def __init__(self, x0: float, x1: float, fn, look, n: int = 220, z: float = 0):
        super().__init__(fill_opacity=0)
        self.x0, self.x1, self.fn, self.look, self.n = x0, x1, fn, look, n
        self.set_z_index(z)
        self.cap_style = CapStyleType.ROUND
        self.joint_type = LineJointType.ROUND
        self.rebuild()
        self.add_updater(lambda m: m.rebuild())

    def rebuild(self):
        xs = np.linspace(self.x0, self.x1, self.n)
        ys = np.asarray(self.fn(xs), dtype=float)
        self.set_points_as_corners(np.column_stack([(xs - 540) / PX, (960 - ys) / PX, np.zeros_like(xs)]))
        col, w, a = self.look()
        self.set_stroke(col, width=sw(w), opacity=a)
        return self


def sine(x, lam: float, phase: float = 0.0):
    return np.sin(TAU * np.asarray(x) / lam - phase)


def smooth01(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


def sync_parts(group: VGroup, parts: list, z: float):
    """Redraw a group from freshly built parts while keeping its submobjects (each takes the new shape with become()).
    Swapping in new submobjects instead froze them during long waits: manim lists the moving mobjects once per play()
    and keeps drawing that list, so parts added later by an updater were never drawn and the listed ones stood still
    (seen in the minibus beat, 94-99 s of draft v1). The parts must keep their count and point structure."""
    if len(group.submobjects) != len(parts):
        group.submobjects = list(parts)
    else:
        for old, new in zip(group.submobjects, parts):
            old.become(new)
    group.set_z_index(z)


def ear_m(cx: float, cy: float, s: float = 1.0) -> VGroup:
    """A side-view ear (Remotion px centre, s = scale of a ~180 px tall ear): rim, inner fold, the canal's opening."""
    pts = [(0, -90), (30, -78), (42, -50), (42, -10), (30, 35), (14, 78), (-6, 90), (-20, 72), (-22, 30), (-24, -20),
           (-24, -60), (-14, -84), (0, -90)]
    rim = VMobject(fill_color=mix(SKIN, DEEP, 0.18), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    rim.set_points_smoothly([P(cx + s * x, cy + s * y) for x, y in pts])
    fold = VMobject(stroke_color=mix(SKIN, INK, 0.55), stroke_width=sw(4.5))
    fold.set_points_smoothly([P(cx + s * x, cy + s * y) for x, y in ((-8, -62), (16, -52), (24, -18), (16, 22), (2, 40))])
    hole = Ellipse(width=px(16 * s), height=px(24 * s), fill_color=DEEP, fill_opacity=1, stroke_width=0
                   ).move_to(P(cx - 6 * s, cy + 4 * s))
    return VGroup(rim, fold, hole)


class Rings(VGroup):
    """Arcs that leave a centre and grow (a sound spreading), redrawn every frame from the scene state.
    fade(p) gives each arc's opacity factor at progress p (0 = born, 1 = gone)."""

    def __init__(self, st: dict, centre: tuple, r0: float, r1: float, direction: float, spread: float, color: str,
                 n: int = 4, speed: float = 0.42, width: float = 7.0, alpha_key: str = "", fade=None, z: float = 2):
        super().__init__()
        self.st, self.c, self.r0, self.r1 = st, centre, r0, r1
        self.dir, self.spread, self.col, self.n, self.speed, self.w = direction, spread, color, n, speed, width
        self.alpha_key, self.fade, self.z = alpha_key, fade, z
        self.rebuild()
        self.add_updater(lambda m: m.rebuild())

    def rebuild(self):
        t = self.st["t"]
        a0 = self.st.get(self.alpha_key, 1.0) if self.alpha_key else 1.0
        arcs = []
        for i in range(self.n):
            p = (t * self.speed + i / self.n) % 1.0
            r = self.r0 + (self.r1 - self.r0) * p
            a = a0 * smooth01(p / 0.12) * (1 - smooth01((p - 0.75) / 0.25))
            if self.fade is not None:
                a *= self.fade(p)
            arc = Arc(radius=px(r), start_angle=self.dir - self.spread / 2, angle=self.spread, arc_center=P(*self.c),
                      stroke_color=self.col, stroke_width=sw(self.w), stroke_opacity=max(0.0, a))
            arcs.append(arc)
        sync_parts(self, arcs, self.z)
        return self


# ---------------------------------------------------------------- the plane cabin (frame 0)
def cabin_set(st: dict) -> dict:
    d = {}
    d["wall"] = VGroup(rrect(-30, 640, 1110, 1184, CABIN, None, radius_px=0),
                       rrect(-30, 1110, 1110, 1184, FLOOR, None, radius_px=0),
                       Line(P(-30, 1110), P(1110, 1110), stroke_color=INK, stroke_width=sw(5)),
                       Line(P(-30, 652), P(1110, 652), stroke_color=mix(CABIN, DIM, 0.35), stroke_width=sw(4))).set_z_index(-20)
    c = (210, 840)
    frame_ = Ellipse(width=px(250), height=px(320), fill_color=mix(FAINT, PANEL, 0.4), fill_opacity=1,
                     stroke_color=INK, stroke_width=SW).move_to(P(*c))
    sky = Ellipse(width=px(190), height=px(260), fill_color=SKY, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(4)).move_to(P(*c))
    cl = cloud(70, PANEL).move_to(P(230, 760))
    wing = poly([(140, 905), (298, 848), (298, 868), (150, 918)], mix(DIM, PANEL, 0.6), INK, line_px=4)
    eng = VGroup(rrect(172, 884, 262, 928, mix(DIM, PANEL, 0.35), INK, line_px=4, radius_px=18),
                 Ellipse(width=px(16), height=px(38), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(178, 906)))
    d["window"] = VGroup(frame_, sky, cl, wing, eng).set_z_index(-15)
    d["seat"] = VGroup(rrect(468, 700, 812, 1095, SEAT, INK, radius_px=46),
                       rrect(498, 700, 782, 790, SEAT_HI, INK, radius_px=34),
                       rrect(440, 1000, 840, 1084, SEAT_HI, INK, radius_px=30)).set_z_index(-12)
    d["arm"] = rrect(812, 940, 880, 980, SEAT_HI, INK, radius_px=16).set_z_index(-11)
    p = Person(height_px=470, pose="sit", outfit="casual", face="worried", hair=HAIR, z=-5).place(P(SEAT_X, FEET_Y))
    p.over.append(person_phones)
    p.refresh()
    d["person"] = p
    ear = p.head_point(-47, 2)
    st["ear"] = (ear[0] * PX + 540, 960 - ear[1] * PX)

    def noise_fade(prog):
        return 1 - st["cancel"] * smooth01((prog - 0.55) / 0.3)

    d["noise"] = Rings(st, (222, 906), 40, 470, 0.15, 1.15, PINK, n=4, speed=0.42, width=8, fade=noise_fade, z=-11.5)
    d["anti"] = Rings(st, st["ear"], 34, 190, PI + 0.1, 1.6, TEAL, n=3, speed=0.8, width=10, alpha_key="anti", z=-4)
    return d


CABIN_ORDER = ["wall", "window", "noise", "seat", "arm", "person", "anti"]


def equation_set(st: dict) -> VGroup:
    """pink + teal = flat: the thumbnail's equation, the two waves travelling slowly."""
    y, amp, lam = 522, 44, 126

    def ph():
        return st["t"] * 2.2

    pink = Trace(70, 320, lambda x: y - amp * sine(x - 70, lam, ph()), lambda: (PINK, 9, 1), n=90, z=4)
    teal = Trace(410, 660, lambda x: y + amp * sine(x - 410, lam, ph()), lambda: (TEAL, 9, 1), n=90, z=4)
    flat = Line(P(750, y), P(1000, y), stroke_color=INK, stroke_width=sw(11)).set_z_index(4)
    plus = lab("+", 76, INK, 900).move_to(P(366, y))
    eq = lab("=", 76, INK, 900).move_to(P(706, y))
    l1 = lab(W_NOISE, 34, PINK, 850).move_to(P(195, 604))
    l2 = lab(W_ANTI, 34, TEAL, 850).move_to(P(535, 604))
    return VGroup(pink, plus, teal, eq, flat, l1, l2)


# ---------------------------------------------------------------- the scene
class NoiseCancelling(KitScene):
    SHORT = "noise_cancelling"
    BEATS = ["hook", "wave", "opposite", "chain", "precision", "minibus", "real", "takeaway"]

    def construct(self):
        self.st = dict(t=0.0, cancel=0.0, anti=0.0)
        self._dummy = Mobject()
        clock = Mobject()

        def tick(m, dt):
            self.st["t"] += dt

        clock.add_updater(tick)
        self.add(self._dummy, clock)
        self.slot = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def tween(self, t: float, fn, run_time: float = 0.6, rate_func=rate_functions.ease_in_out_sine, what: str = "",
              extra: tuple = (), sfx: str | None = None, sfx_when: str = "start"):
        """Run fn(alpha) over run_time from time t (alongside the animations in extra)."""
        self.play_at(t, UpdateFromAlphaFunc(self._dummy, lambda m, a: fn(a), rate_func=rate_func), *extra,
                     run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def ramp(self, t: float, **targets):
        """Tween numbers in the state to new values. run_time / what / sfx / extra may be given as well."""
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

    def chip_swap(self, t: float, text: str, y: float = 262, fill: str = PANEL, ink: str = INK, size: float = 42,
                  run_time: float = 0.35, what: str = "chip"):
        new = chip(text, fill, ink, size=size).move_to(P(540, y))
        anims = [FadeIn(new, shift=UP * px(14))]
        if self.slot is not None:
            anims.append(FadeOut(self.slot, shift=UP * px(14)))
        self.play_at(t, *anims, run_time=run_time, what=what)
        if self.slot is not None:
            self.drop(self.slot)
        self.slot = new
        return new

    def clear_slot(self, t: float):
        if self.slot is None:
            return
        self.play_at(t, FadeOut(self.slot), run_time=0.25, what="slot out")
        self.drop(self.slot)
        self.slot = None

    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, sfx=None, sfx_when="end"):
        anims = [FadeIn(m, shift=shift) if shift is not None else FadeIn(m) for m in mobs]
        self.play_at(t, *anims, run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def hook_title(self) -> VGroup:
        return two_lines(W_T1, W_T2, size1=96, size2=110, y1=222, y2=330)

    def add_cabin(self, worried: bool = True):
        self.cab = cabin_set(self.st)
        for k in CABIN_ORDER:
            self.add(self.cab[k])
        p = self.cab["person"]
        if not worried:
            p.face = dict(p.face)
            p.face.update(dict(w=26.0, c=7.0, o=1.5, r=0.0, s=0.0))
            p.refresh()
        p.idle(blink=True)
        self.eqn = equation_set(self.st)
        self.add(self.eqn)

    def drop_cabin(self):
        self.drop(*[self.cab[k] for k in CABIN_ORDER], self.eqn)

    # ---- 1. hook: frame 0 is the thumbnail
    def hook(self):
        T, k = self.T, "hook"
        self.add_cabin(worried=True)
        self.title = self.hook_title()
        self.add(self.title)
        self.wait(1 / config.frame_rate)
        p = self.cab["person"]
        self.ramp(T.word(k, "ևս"), anti=1.0, run_time=0.7, what="teal from the cups")
        self.ramp(T.word(k, "դղրդյունը"), cancel=1.0, run_time=1.1, what="the rumble fades")
        self.play_at(T.word(k, "թուլանում"), p.face_to("smile"), run_time=0.5, what="relief")
        self.play_at(T.word(k, "Ինչպե՞ս"), pop(self.eqn, 1.06), run_time=0.6, what="equation pop")

    # ---- 2. wave: into the ear: the air squeezed and thinned, the eardrum moving with it
    def ear_set(self):
        st = self.st
        st.update(lam=300.0, v=150.0, A=26.0, p_axis=520.0, p_amp=80.0, t_axis=520.0, t_amp=0.0, flip=1.0,
                  t_alpha=0.0, t_col=0.0, mute=0.0, sum_alpha=0.0, pink_alpha=1.0, guide=0.0)

        def phase():
            return TAU * st["v"] * st["t"] / st["lam"]

        def xi(x):  # air displacement (px) at x; the eardrum and the dots follow the sum: noise times (1 - mute)
            return st["A"] * (1 - st["mute"]) * sine(x, st["lam"], phase())

        def pressure(x):  # compression up: -d(xi)/dx, normalised
            return -np.cos(TAU * np.asarray(x) / st["lam"] - phase())

        self.xi, self.pressure, self.phase = xi, pressure, phase
        g = {}
        g["canal"] = VGroup(rrect(-30, 680, 975, 735, SKIN, INK, radius_px=0),
                            rrect(-30, 1105, 975, 1160, SKIN, INK, radius_px=0),
                            rrect(-30, 735, 975, 1105, AIR, None, radius_px=0),
                            rrect(975, 660, 1110, 1180, DEEP, INK, radius_px=0)).set_z_index(-10)
        g["axis"] = Line(P(60, 520), P(965, 520), stroke_color=FAINT, stroke_width=sw(4)).set_z_index(-2)
        g["axis"].add_updater(lambda m: m.put_start_and_end_on(P(60, st["p_axis"]), P(965, st["p_axis"])))
        g["pink"] = Trace(60, 965, lambda x: st["p_axis"] - st["p_amp"] * pressure(x),
                          lambda: (PINK, 8, st["pink_alpha"]), z=3)
        g["teal"] = Trace(60, 965, lambda x: st["t_axis"] + st["flip"] * (-st["t_amp"]) * pressure(x),
                          lambda: (interpolate_color(ManimColor(PINK), ManimColor(TEAL), st["t_col"]), 8,
                                   st["t_alpha"]), z=3)
        g["sum"] = Trace(60, 965, lambda x: st["p_axis"] - st["p_amp"] * (1 - st["mute"]) * pressure(x),
                         lambda: (INK, 12, st["sum_alpha"]), z=4)
        cols = np.arange(75, 950, 33.0)
        rows = np.linspace(778, 1062, 7)
        dots = VGroup(*[dot(8.5, DOT_C) for _ in rows for _ in cols]).set_z_index(-5)
        base = [(x, y) for y in rows for x in cols]

        def place_dots(m):
            xs = np.array([b[0] for b in base])
            dx = xi(xs)
            for d_, (x, y), ddx in zip(m.submobjects, base, dx):
                d_.move_to(P(x + ddx, y))

        place_dots(dots)
        dots.add_updater(place_dots)
        g["dots"] = dots
        drum = VMobject(stroke_color=INK, stroke_width=sw(9))
        st.update(drum_pink=0.0, drum_teal=0.0)

        def place_drum(m):
            b = float(xi(np.array([965.0]))[0]) * 1.6
            m.set_points_smoothly([P(970, 740), P(970 + b * 0.7, 830), P(970 + b, 920), P(970 + b * 0.7, 1010),
                                   P(970, 1100)])
            col = interpolate_color(ManimColor(INK), ManimColor(PINK), st["drum_pink"])
            col = interpolate_color(col, ManimColor(TEAL), st["drum_teal"])
            m.set_stroke(col, width=sw(9 + 5 * max(st["drum_pink"], st["drum_teal"])))

        place_drum(drum)
        drum.add_updater(place_drum)
        g["drum"] = drum.set_z_index(2)
        plate = rrect(14, 760, 44, 1080, PLASTIC, INK, radius_px=12).set_z_index(1)
        plate.add_updater(lambda m: m.move_to(P(29 + float(xi(np.array([60.0]))[0]), 920)))
        g["plate"] = plate
        return g

    EAR_ORDER = ["canal", "axis", "dots", "plate", "drum", "pink", "teal", "sum"]

    def crest_label(self, text: str, which: str, x_start: float, y: float, color: str, at: float) -> VGroup:
        """A label that rides a compression (which='max') or a rarefaction ('min') of the travelling wave, near
        x_start at time `at` (when it is shown)."""
        st = self.st
        off = PI if which == "max" else 0.0
        lam = st["lam"]
        phase_at = TAU * st["v"] * (st["t"] + at - self.now) / lam
        n = np.round((x_start * TAU / lam - off - phase_at) / TAU)
        tri = Polygon(LEFT * px(10), RIGHT * px(10), DOWN * px(12), fill_color=color, fill_opacity=1, stroke_width=0)
        g = VGroup(lab(text, 44, color, 850), tri)
        g[1].next_to(g[0], DOWN, buff=px(5))

        def upd(m):
            x = (off + self.phase() + n * TAU) * lam / TAU
            m.move_to(P(x, y))
            m.set_opacity(1 - smooth01((x - 780) / 90))  # gone before it reaches the eardrum's side

        upd(g)
        g.add_updater(upd)
        return g

    def wave(self):
        T, k = self.T, "wave"
        ear = np.array(P(*self.st["ear"]))

        def swap():
            self.drop_cabin()
            self.drop(self.title)
            self.ear = self.ear_set()
            for key in self.EAR_ORDER:
                self.add(self.ear[key])

        self.cut(T.start(k), swap, focus=ear, zoom=3.2, settle=1.25, run_out=0.4, run_in=0.45, what="into the ear")
        self.chip_swap(T.word(k, "ալիք"), W_PRESSURE, what="pressure wave")
        sq = self.crest_label(W_SQUEEZE, "max", 460, 646, INK, at=T.word(k, "սեղմում"))  # 450 px from «նոսրացում»
        self.show(T.word(k, "սեղմում"), sq, what="squeeze label")
        th = self.crest_label(W_THIN, "min", 120, 646, INK, at=T.word(k, "նոսրացնում"))
        self.show(T.word(k, "նոսրացնում"), th, what="thin label")
        drum_l = VGroup(lab(W_DRUM, 42, INK, 850).move_to(P(820, 626)),
                        Line(P(940, 652), P(966, 728), stroke_color=INK, stroke_width=sw(5))).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "թմբկաթաղանթին"), FadeIn(drum_l), FadeOut(sq), FadeOut(th), run_time=0.4,
                     what="drum label")
        self.drop(sq, th)
        self.ramp(T.word(k, "առաջ"), drum_pink=1.0, run_time=1.0, rate_func=there_and_back, what="drum moves")
        self.drum_l = drum_l

    # ---- 3. opposite: the same wave upside down; ideally the two cancel and the eardrum stands still
    def opposite(self):
        T, k = self.T, "opposite"
        st = self.st
        src = src_line(SRC_LUEG)
        old = self.slot
        self.ramp(T.word(k, "Հիմա") - 0.1, p_axis=452.0, p_amp=58.0, run_time=0.6, what="pink up",
                  extra=(FadeIn(src), FadeOut(old)))
        self.drop(old)
        self.slot = None
        st.update(t_axis=452.0, t_amp=58.0)
        self.ramp(T.word(k, "երկրորդ"), t_axis=598.0, t_alpha=1.0, run_time=0.8, what="a copy slides down")
        self.ramp(T.word(k, "նոսրացնում"), flip=-1.0, t_col=1.0, run_time=0.9, what="the copy flips")
        # dashed guides from a pink crest to the teal trough under it, riding the wave
        guides = VGroup()

        def place_guides(m):
            lam = st["lam"]
            xs = [(PI + self.phase() + n * TAU) * lam / TAU for n in range(-6, 8)]
            parts = []
            for x in xs:
                ln = DashedVMobject(Line(P(x, st["p_axis"] - st["p_amp"] - 6), P(x, st["t_axis"] + st["t_amp"] + 6),
                                         stroke_color=DIM, stroke_width=sw(4)), num_dashes=8)
                ln.set_stroke(opacity=st["guide"] if 90 < x < 940 else 0.0)
                parts.append(ln)
            sync_parts(m, parts, 1)

        place_guides(guides)
        guides.add_updater(place_guides)
        self.add(guides)
        self.ramp(T.word(k, "աղմուկը"), guide=1.0, run_time=0.4, what="guides in")
        self.ramp(T.word(k, "գլխիվայր"), guide=0.0, run_time=0.4, what="guides out")
        self.ramp(T.word(k, "Իդեալական"), p_axis=520.0, t_axis=520.0, run_time=0.9, what="onto one axis")
        self.drop(guides)
        self.ramp(T.word(k, "երկուսը"), sum_alpha=1.0, pink_alpha=0.35, t_alpha=0.35, run_time=0.5, what="the sum")
        self.ramp(T.word(k, "ջնջում"), mute=1.0, run_time=0.9, what="cancel", sfx="chime", sfx_when="end")
        ideal = chip(W_IDEAL, PANEL, INK, size=36).move_to(P(780, 438))
        self.show(T.word(k, "թմբկաթաղանթը"), ideal, what="ideal")
        self.ramp(T.word(k, "անշարժ"), drum_teal=1.0, run_time=0.5, what="the drum stands still")
        self.opp_extra = (src, ideal)

    # ---- 4. chain: one ear cup in cross-section
    def cup_set(self):
        st = self.st
        st.update(lam2=140.0, lvl=0.0, notes=0.0, chip_on=0.0, spk=0.0)
        g = {}
        g["head"] = VGroup(rrect(806, 400, 1170, 1180, SKIN, INK, radius_px=90),
                           rrect(806, 400, 1170, 500, HAIR, INK, radius_px=60),
                           ear_m(852, 800, 1.0)).set_z_index(-4)
        g["shell"] = VGroup(rrect(300, 470, 800, 1130, PLASTIC, INK, radius_px=120),
                            rrect(400, 560, 812, 1040, AIR, None, radius_px=60)).set_z_index(-6)
        g["cushions"] = VGroup(rrect(762, 466, 840, 572, CUSHION, INK, radius_px=36),
                               rrect(762, 1028, 840, 1134, CUSHION, INK, radius_px=36)).set_z_index(-3)
        spk = VGroup(rrect(404, 742, 428, 858, INK, INK, radius_px=6),
                     poly([(428, 762), (472, 700), (472, 900), (428, 838)], mix(DIM, PANEL, 0.7), INK, line_px=5))
        spk.set_z_index(-2)
        spk.add_updater(lambda m: m.move_to(P(438 + 4 * st["spk"] * np.sin(st["t"] * 40), 800)))
        g["spk"] = spk
        chip_body = VGroup(*[Line(P(458 + 16 * i, 489), P(458 + 16 * i, 541), stroke_color=INK, stroke_width=sw(4))
                             for i in range(6)],
                           rrect(446, 496, 546, 534, INK, INK, line_px=4, radius_px=6))
        glow = rrect(436, 486, 556, 544, TEAL, None, radius_px=10).set_z_index(-1)
        glow.add_updater(lambda m: m.set_fill(opacity=0.85 * st["chip_on"] * (0.5 + 0.5 * np.sign(np.sin(st["t"] * 14)))))
        g["chip"] = VGroup(glow, chip_body.set_z_index(0))
        g["mic_out"] = VGroup(Circle(radius=px(17), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                              Circle(radius=px(6), fill_color=INK, fill_opacity=1, stroke_width=0)).move_to(P(300, 640)).set_z_index(1)
        g["mic_in"] = VGroup(Circle(radius=px(15), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                             Circle(radius=px(5), fill_color=INK, fill_opacity=1, stroke_width=0)).move_to(P(770, 1008)).set_z_index(1)

        def ph2():
            return TAU * 170 * st["t"] / st["lam2"]

        g["noise"] = Trace(20, 296, lambda x: 800 - 60 * sine(x, st["lam2"], ph2()), lambda: (PINK, 8, 1), n=120, z=2)
        leak_amp = 40.0
        g["leak"] = Trace(482, 800, lambda x: 800 - leak_amp * sine(x, st["lam2"], ph2()), lambda: (PINK, 5, 0.75),
                          n=140, z=2)
        g["teal"] = Trace(482, 800, lambda x: 800 + leak_amp * st["lvl"] * sine(x, st["lam2"], ph2()),
                          lambda: (TEAL, 5, min(1.0, st["lvl"] * 3)), n=140, z=2)
        g["sum"] = Trace(482, 800, lambda x: 800 - leak_amp * (1 - st["lvl"]) * sine(x, st["lam2"], ph2()),
                         lambda: (INK, 11, 1), n=140, z=3)
        notes = VGroup()

        def place_notes(m):
            parts = []
            for i in range(3):
                pr = (st["t"] * 0.35 + i / 3) % 1.0
                x = 490 + 280 * pr
                y = 690 - 40 * np.sin(pr * TAU + i) - 30 * i
                a = st["notes"] * smooth01(pr / 0.15) * (1 - smooth01((pr - 0.75) / 0.25))
                parts.append(note_m(P(x, y), px(54), YELLOW).set_opacity(a))
            sync_parts(m, parts, 3)

        place_notes(notes)
        notes.add_updater(place_notes)
        g["notes"] = notes
        return g

    CUP_ORDER = ["shell", "head", "cushions", "spk", "chip", "mic_out", "mic_in", "noise", "leak", "teal", "sum", "notes"]

    def signal(self, t: float, path: list, color: str, run_time: float = 0.9, what: str = "signal"):
        """A dashed wire that draws itself along path (Remotion px), with a dot running along it."""
        wire = DashedVMobject(curve(path, color, 5, smooth=False), num_dashes=max(8, int(len(path) * 7)),
                              dashed_ratio=0.55).set_z_index(1)
        runner = dot(11, color, INK, 3).move_to(P(*path[0])).set_z_index(5)
        guide = curve(path, color, 1, smooth=False)
        self.play_at(t, Create(wire), MoveAlongPath(runner, guide), run_time=run_time, what=what)
        self.play(FadeOut(runner), run_time=0.2)
        self.drop(runner)
        return wire

    def chain(self):
        T, k = self.T, "chain"
        st = self.st

        def swap():
            self.drop(*[self.ear[key] for key in self.EAR_ORDER], self.drum_l, *self.opp_extra)
            self.cup = self.cup_set()
            for key in self.CUP_ORDER:
                self.add(self.cup[key])

        self.cut(T.start(k), swap, focus=P(560, 800), zoom=0.55, settle=0.86, run_out=0.4, run_in=0.45,
                 what="out to the ear cup")
        self.chip_swap(T.word(k, "շրջված"), W_ANTI, ink=TEAL, what="anti chip")
        l_out = lab(W_MIC, 34, INK, 850).move_to(P(180, 580))
        self.play_at(T.word(k, "Դրսի"), FadeIn(l_out), pop(self.cup["mic_out"], 1.5), run_time=0.5, what="outer mic")
        w1 = self.signal(T.word(k, "լսում"), [(318, 630), (360, 515), (446, 515)], PINK, what="to the chip")
        l_chip = lab(W_CHIP, 34, PANEL, 850).move_to(P(496, 515))
        self.play_at(T.word(k, "չիպը"), FadeIn(l_chip), run_time=0.3, what="chip label")
        self.ramp(T.word(k, "հաշվում"), chip_on=1.0, run_time=0.3, what="chip thinks")
        w2 = self.signal(T.word(k, "բարձրախոսը") - 0.2, [(500, 540), (500, 640), (452, 700)], TEAL, run_time=0.6,
                         what="to the speaker")
        l_spk = lab(W_SPK, 34, INK, 850).move_to(P(560, 945))
        arrow = Line(P(520, 922), P(462, 880), stroke_color=INK, stroke_width=sw(4)).set_z_index(Z_TEXT)
        self.ramp(T.word(k, "հնչեցնում"), lvl=0.8, spk=1.0, run_time=1.2, what="teal in",
                  extra=(FadeIn(l_spk), FadeIn(arrow)))
        self.ramp(T.word(k, "երաժշտության"), notes=1.0, run_time=0.6, what="music")
        l_in = lab(W_MIC, 34, INK, 850).move_to(P(745, 1008), aligned_edge=RIGHT)
        self.play_at(T.word(k, "ներսի"), FadeIn(l_in), pop(self.cup["mic_in"], 1.6), run_time=0.5, what="inner mic")
        w3 = self.signal(T.word(k, "ինչ", nth=1), [(770, 1024), (770, 1092), (350, 1092), (350, 515), (446, 515)], INK,
                         run_time=1.1, what="leftover to the chip")
        self.ramp(T.word(k, "ուղղում"), lvl=0.985, run_time=0.8, what="corrected", sfx="ding", sfx_when="end")
        self.cup_extra = (l_out, l_chip, l_spk, arrow, l_in, w1, w2, w3)

    # ---- 5. precision: the showcase. A small error; then the same 1 cm against a long and a short wave
    def precision(self):
        T, k = self.T, "precision"
        st = self.st
        st.update(pa_axis=650.0, pa_amp=110.0, pa_lam=450.0, pa_d=0.0, pa_alpha=1.0,
                  pb_alpha=0.0, pb_d=0.0)
        X0, X1 = 90, 990

        def sway():  # a slow back-and-forth of every wave in the panels (px), so the panels never stand still
            return 55.0 * np.sin(0.9 * st["t"])

        def a_pink(x):
            return st["pa_axis"] - st["pa_amp"] * sine(x - X0 - sway(), st["pa_lam"])

        def a_teal(x):
            return st["pa_axis"] + st["pa_amp"] * sine(x - X0 - st["pa_d"] - sway(), st["pa_lam"])

        def a_sum(x):
            return st["pa_axis"] - st["pa_amp"] * (sine(x - X0 - sway(), st["pa_lam"])
                                                   - sine(x - X0 - st["pa_d"] - sway(), st["pa_lam"]))

        AX_B, AMP_B, LAM_B = 905.0, 74.0, 900.0

        def b_pink(x):
            return AX_B - AMP_B * sine(x - X0 - sway(), LAM_B)

        def b_teal(x):
            return AX_B + AMP_B * sine(x - X0 - st["pb_d"] - sway(), LAM_B)

        def b_sum(x):
            return AX_B - AMP_B * (sine(x - X0 - sway(), LAM_B) - sine(x - X0 - st["pb_d"] - sway(), LAM_B))

        def swap():
            self.drop(*[self.cup[key] for key in self.CUP_ORDER], *self.cup_extra)
            if self.slot is not None:
                self.drop(self.slot)
                self.slot = None
            self.pa = VGroup(
                Trace(X0, X1, a_pink, lambda: (PINK, 6, 0.8 * st["pa_alpha"]), z=2),
                Trace(X0, X1, a_teal, lambda: (TEAL, 6, 0.8 * st["pa_alpha"]), z=2),
                Trace(X0, X1, a_sum, lambda: (INK, 11, st["pa_alpha"]), z=3))
            self.pb = VGroup(
                Trace(X0, X1, b_pink, lambda: (PINK, 6, 0.8 * st["pb_alpha"]), z=2),
                Trace(X0, X1, b_teal, lambda: (TEAL, 6, 0.8 * st["pb_alpha"]), z=2),
                Trace(X0, X1, b_sum, lambda: (INK, 11, st["pb_alpha"]), z=3))
            self.sim = tag(W_SIM).move_to(P(900, 1150))
            self.add(self.pa, self.pb, self.sim)
            self.slot = chip(W_PRECISION, PANEL, INK, size=42).move_to(P(540, 262))
            self.add(self.slot)

        self.soft_cut(T.start(k), swap, y0=180, what="to the panels")
        self.ramp(T.word(k, "ուշանա"), pa_d=45.0, run_time=1.0, what="teal late")
        self.ramp(T.word(k, "տեղում"), pa_d=25.0, run_time=0.5, what="wobble", rate_func=there_and_back)
        self.play_at(T.word(k, "կմնա"), Indicate(self.pa[2], color=INK, scale_factor=1.04), run_time=0.6, what="left")
        # split: the panel becomes the low wave (one wavelength across), the high wave grows under it
        lowc = chip(W_LOW, PANEL, INK, size=34).move_to(P(60, 400), aligned_edge=LEFT)
        calc_l = lab(W_CALC_LOW, 30, INK, 750).move_to(P(1020, 400), aligned_edge=RIGHT)
        highc = chip(W_HIGH, PANEL, INK, size=34).move_to(P(60, 760), aligned_edge=LEFT)
        calc_h = lab(W_CALC_HIGH, 30, INK, 750).move_to(P(1020, 760), aligned_edge=RIGHT)
        for a, b in ((lowc, calc_l), (highc, calc_h)):  # a chip and its formula must not touch
            gap = (b.get_left()[0] - a.get_right()[0]) * PX
            if gap < 24:
                raise ValueError(f"chip and formula only {gap:.0f} px apart")
        self.clear_slot(T.word(k, "Դղրդյունը") - 0.3)
        self.ramp(T.word(k, "Դղրդյունը"), pa_axis=555.0, pa_amp=74.0, pa_lam=900.0, pa_d=0.0, run_time=0.8,
                  what="to the top panel", extra=(FadeIn(lowc), FadeIn(calc_l)), sfx="swish", sfx_when="start")
        self.ramp(T.word(k, "մետրերով"), pb_alpha=1.0, run_time=0.6, what="high panel", extra=(FadeIn(highc), FadeIn(calc_h)))
        # the 1 cm brackets, drawn to scale: 900 px / 343 cm and 900 px / 11.43 cm
        d_low, d_high = 900 / 343.0, 900 / 11.43
        xc = X0 + 900 / 4  # a pink crest

        def bracket(x, d, y):
            g = VGroup(Line(P(x, y - 16), P(x, y + 16), stroke_color=INK, stroke_width=sw(4)),
                       Line(P(x + d, y - 16), P(x + d, y + 16), stroke_color=INK, stroke_width=sw(4)),
                       Line(P(x, y), P(x + d, y), stroke_color=INK, stroke_width=sw(4)))
            t_ = lab(W_CM, 38, INK, 850)
            t_.move_to(P(x + d + 22, y), aligned_edge=LEFT)
            return VGroup(g, t_).set_z_index(Z_TEXT)

        br_low = bracket(xc, d_low, 555 - 74 - 24)
        br_high = bracket(xc, d_high, AX_B - AMP_B - 24)
        for br in (br_low, br_high):  # the brackets ride the crest as the waves sway
            br.base = br.get_center().copy()
            br.add_updater(lambda m: m.move_to(m.base + RIGHT * px(sway())))
        self.show(T.word(k, "սանտիմետր"), br_low, br_high, run_time=0.4, what="brackets")
        self.ramp(T.word(k, "սխալը"), pa_d=d_low, run_time=0.6, what="low shifts 1 cm")
        left_low = chip(W_LEFT_LOW, PANEL, INK, size=36).move_to(P(540, 668))
        self.show(T.word(k, "չնչին"), left_low, what="2% left", sfx="ding")
        self.ramp(T.word(k, "սխալից"), pb_d=d_high, run_time=0.8, what="high shifts 1 cm")
        left_high = chip(W_LEFT_HIGH, PANEL, INK, size=36).move_to(P(540, 1040))
        self.show(T.word(k, "զգալի"), left_high, what="54% left", sfx="ding")
        self.prec_extra = (lowc, calc_l, highc, calc_h, br_low, br_high, left_low, left_high)

    # ---- 6. minibus: the engine fades, the chat and the radio get through; cushions against the high sounds
    def bus_set(self):
        st = self.st
        st.update(cancel2=0.0, chat=0.0, radio=0.0, glow=0.0)
        g = {}
        g["road"] = VGroup(rrect(-30, 1100, 1110, 1184, mix(FAINT, DIM, 0.3), None, radius_px=0),
                           *[rrect(60 + 260 * i, 1136, 180 + 260 * i, 1146, PANEL, None, radius_px=4) for i in range(4)]
                           ).set_z_index(-20)
        body = VGroup(rrect(50, 580, 1000, 1060, PANEL, INK, radius_px=60),
                      poly([(900, 600), (1000, 640), (1040, 800), (1040, 1040), (900, 1060)], PANEL, INK),
                      rrect(50, 930, 1040, 962, mix(FAINT, DIM, 0.4), None, radius_px=0))
        windows = VGroup(rrect(90, 625, 300, 800, SKY, INK, radius_px=22),
                         rrect(330, 625, 830, 800, SKY, INK, radius_px=22),
                         poly([(870, 625), (980, 650), (1010, 800), (870, 800)], SKY, INK, radius_px=14))
        eng = VGroup(rrect(880, 840, 1010, 1010, mix(DIM, PANEL, 0.3), INK, radius_px=14),
                     *[Line(P(900, 870 + 30 * i), P(990, 870 + 30 * i), stroke_color=INK, stroke_width=sw(4)) for i in range(5)])
        wheels = VGroup(*[VGroup(Circle(radius=px(62), fill_color=INK, fill_opacity=1, stroke_width=0),
                                 Circle(radius=px(26), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                                        stroke_width=sw(4))).move_to(P(x, 1060)) for x in (240, 820)])
        g["bus"] = VGroup(body, windows, eng, wheels).set_z_index(-15)
        me = Head(118, hair=HAIR, style="messy", face="worried").move_to(P(190, 735)).set_z_index(-8)
        g["me"] = me
        g["phones"] = head_phones(me).set_z_index(-7)
        a = Head(100, hair=DIM, style="bob", face="talk", look=(1, 0)).move_to(P(470, 740)).set_z_index(-8)
        b = Head(100, hair=INK, style="short", face="grin", look=(-1, 0)).move_to(P(640, 740)).set_z_index(-8)
        drv = Head(100, hair=INK, style="short", face="smile", look=(1, 0)).move_to(P(930, 745)).set_z_index(-8)
        g["people"] = VGroup(a, b, drv)
        radio = VGroup(rrect(950, 770, 1000, 798, INK, INK, radius_px=6),
                       Circle(radius=px(7), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(P(964, 784)))
        g["radio"] = radio.set_z_index(-6)
        g["bubbles"] = VGroup(speech_bubble(380, 470, 520, 545, (455, 690)),
                              speech_bubble(580, 455, 730, 530, (620, 690))).set_z_index(-5)
        for bb in g["bubbles"]:
            bb.add(VGroup(*[Line(P(0, 0), P(60, 0), stroke_color=DIM, stroke_width=sw(5)) for _ in range(2)]))
        g["bubbles"][0][-1].arrange(DOWN, buff=px(12)).move_to(P(450, 507))
        g["bubbles"][1][-1].arrange(DOWN, buff=px(12)).move_to(P(655, 492))
        g["bubbles"].set_opacity(0)

        def eng_fade(prog):
            return 1 - st["cancel2"] * smooth01((prog - 0.6) / 0.25)

        g["eng_rings"] = Rings(st, (900, 910), 60, 760, PI - 0.24, 1.0, PINK, n=4, speed=0.3, width=9, fade=eng_fade, z=-10)
        g["anti"] = Rings(st, (190, 735), 70, 150, 0.0, 1.6, TEAL, n=3, speed=0.9, width=6, alpha_key="glow", z=-6)

        def squiggles(m):
            parts = []
            for src, key, y0, n in (((455, 600), "chat", 640, 3), ((640, 590), "chat", 610, 3), ((960, 760), "radio", 700, 3)):
                for i in range(n):
                    pr = (st["t"] * 0.55 + i / n + 0.17 * (src[0] % 7)) % 1.0
                    x = src[0] + (250 - src[0]) * pr
                    y = src[1] + (y0 - src[1]) * pr + (735 - y0) * smooth01((pr - 0.6) / 0.4)
                    amp = 13 * (1 - 0.45 * smooth01((pr - 0.6) / 0.4))
                    a = st[key] * smooth01(pr / 0.12) * (1 - smooth01((pr - 0.85) / 0.15))
                    xs = np.linspace(-55, 55, 46)
                    pts = [P(x + xx, y - amp * np.sin(xx / 7.0 + st["t"] * 30)) for xx in xs]
                    s = VMobject(stroke_color=PINK, stroke_width=sw(6), stroke_opacity=a)
                    s.set_points_as_corners(pts)
                    parts.append(s)
            sync_parts(m, parts, -4)

        sq = VGroup()
        squiggles(sq)
        sq.add_updater(squiggles)
        g["squig"] = sq
        notes = VGroup()

        def place_notes(m):
            parts = []
            for i in range(2):
                pr = (st["t"] * 0.5 + i / 2) % 1.0
                a = st["radio"] * smooth01(pr / 0.2) * (1 - smooth01((pr - 0.6) / 0.4))
                parts.append(note_m(P(975 - 30 * pr, 740 - 70 * pr - 20 * i), px(40), YELLOW).set_opacity(a))
            sync_parts(m, parts, -4)

        place_notes(notes)
        notes.add_updater(place_notes)
        g["notes"] = notes
        return g

    BUS_ORDER = ["road", "eng_rings", "bus", "people", "me", "phones", "radio", "bubbles", "squig", "notes", "anti"]

    def wall_set(self):
        """The close-up: a cushion as a soft wall; short squiggles bounce off it, a long wave goes through and meets
        teal on the ear's side."""
        st = self.st
        st.update(bounce=0.0, teal3=0.0, long3=0.0)
        g = {}
        g["head"] = VGroup(rrect(900, 420, 1170, 1180, SKIN, INK, radius_px=90),
                           ear_m(952, 820, 1.15)).set_z_index(-6)
        stitches = VGroup(*[DashedLine(P(622, y), P(708, y), dash_length=px(12), stroke_color=mix(CUSHION, INK, 0.45),
                                       stroke_width=sw(4)) for y in (600, 760, 920, 1060)])
        g["wall"] = VGroup(rrect(600, 480, 730, 1150, CUSHION, INK, radius_px=60), stitches).set_z_index(-3)
        g["wall_l"] = lab(W_CUSHION, 36, INK, 850).move_to(P(665, 440))

        def long_y(x):
            x = np.asarray(x)
            amp = np.where(x < 600, 80.0, 62.0)
            return 640 - amp * sine(x, 420, TAU * 120 * st["t"] / 420)

        def teal_y(x):
            return 640 + 62.0 * st["teal3"] * sine(x, 420, TAU * 120 * st["t"] / 420)

        def sum_y(x):
            return 640 - 62.0 * (1 - st["teal3"]) * sine(x, 420, TAU * 120 * st["t"] / 420)

        g["long"] = Trace(20, 600, long_y, lambda: (PINK, 8, st["long3"]), n=160, z=2)
        g["long_in"] = Trace(735, 895, long_y, lambda: (PINK, 5, 0.7 * st["long3"]), n=60, z=2)
        g["teal"] = Trace(735, 895, teal_y, lambda: (TEAL, 5, st["teal3"]), n=60, z=2)
        g["sum"] = Trace(735, 895, sum_y, lambda: (INK, 10, st["long3"]), n=60, z=3)

        def squig(m):
            parts = []
            for i in range(5):
                pr = (st["t"] * 0.45 + i / 5) % 1.0
                y = 800 + 65 * ((i * 3) % 5)
                if pr < 0.55:
                    x = 60 + (590 - 60 - 60) * pr / 0.55
                    a = 1.0
                else:  # bounced: going back, fading
                    q = (pr - 0.55) / 0.45
                    x = 530 - 300 * q
                    y -= 60 * q
                    a = 1 - q
                a *= st["bounce"] * smooth01(pr / 0.08)
                xs = np.linspace(-60, 60, 50)
                pts = [P(x + xx, y - 16 * np.sin(xx / 7.0 + st["t"] * 30)) for xx in xs]
                s = VMobject(stroke_color=PINK, stroke_width=sw(7), stroke_opacity=a)
                s.set_points_as_corners(pts)
                parts.append(s)
            sync_parts(m, parts, 2)

        sq = VGroup()
        squig(sq)
        sq.add_updater(squig)
        g["squig"] = sq
        return g

    WALL_ORDER = ["head", "wall", "wall_l", "long", "long_in", "teal", "sum", "squig"]

    def minibus(self):
        T, k = self.T, "minibus"
        st = self.st

        def swap():
            self.drop(self.pa, self.pb, self.sim, *self.prec_extra)
            self.bus = self.bus_set()
            for key in self.BUS_ORDER:
                self.add(self.bus[key])

        self.cut(T.start(k), swap, focus=P(540, 760), zoom=0.6, settle=0.85, run_out=0.4, run_in=0.45, what="minibus")
        me = self.bus["me"]
        self.ramp(T.word(k, "ականջակալը"), glow=1.0, run_time=0.5, what="phones on")
        self.ramp(T.word(k, "դղրդյունը"), cancel2=1.0, run_time=1.2, what="engine fades",
                  extra=(me.face_to("smile"),))
        self.ramp(T.word(k, "ուղևորների"), chat=1.0, run_time=0.5, what="chat",
                  extra=(self.bus["bubbles"].animate.set_opacity(1),))
        self.ramp(T.word(k, "ռադիոն"), radio=1.0, run_time=0.5, what="radio")
        self.play_at(T.word(k, "թափանցում"), me.face_to("flat"), run_time=0.4, what="hm")

        def to_wall():
            self.drop(*[self.bus[key] for key in self.BUS_ORDER])
            self.wall = self.wall_set()
            for key in self.WALL_ORDER:
                self.add(self.wall[key])

        self.cut(T.word(k, "ականջակալն"), to_wall, focus=P(190, 735), zoom=2.6, settle=1.2, run_out=0.4, run_in=0.45,
                 what="cushion close-up")
        self.ramp(T.word(k, "փափուկ"), bounce=1.0, run_time=0.4, what="squiggles")
        self.play_at(T.word(k, "բարձիկները"), pop(self.wall["wall"], 1.04), run_time=0.5, what="cushion")
        self.sfx("swish", at=T.word(k, "փակում"))
        end = two_lines(*W_END_MB, size1=56, size2=60, y1=226, y2=312, fit=1000)
        end[0].set_color(INK)
        self.ramp(T.word(k, "Ցածր"), long3=1.0, run_time=0.4, what="long wave", extra=(FadeIn(end[0]),))
        self.ramp(T.word(k, "էլեկտրոնիկան"), teal3=1.0, run_time=0.8, what="teal meets it")
        self.play_at(T.word(k, "բարձրերի"), FadeIn(end[1]), FadeIn(end[2]), pop(self.wall["wall"], 1.05), run_time=0.5,
                     what="cushion line")
        self.mb_end = end

    # ---- 7. real: never zero. 100 squares of power, 99 go
    def real(self):
        T, k = self.T, "real"

        def swap():
            self.drop(*[self.wall[key] for key in self.WALL_ORDER], self.mb_end)
            pos = grid_positions(100, 10, 58, (250, 445))
            self.sq = VGroup(*[RoundedRectangle(width=px(45), height=px(45), corner_radius=px(9), fill_color=PINK,
                                                fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(p)
                               for p in pos]).set_z_index(1)
            for i, m in enumerate(self.sq):  # the noise buzzes: every square breathes on its own beat
                m.base_w = m.width
                m.add_updater(lambda m, i=i: setattr(m, "width", m.base_w * (1 + 0.06 * np.sin(self.st["t"] * 7 + i * 1.7))))
            self.add(self.sq)
            self.slot = chip(W_POWER, PANEL, INK, size=40).move_to(P(540, 262))
            self.add(self.slot)

        self.soft_cut(T.start(k), swap, y0=180, what="to the grid")
        src = src_line(SRC_BYUN)
        self.show(T.word(k, "հետազոտությունում"), src, what="source")
        st = self.st
        keep = 44
        gone = [m for i, m in enumerate(self.sq) if i != keep]
        order = sorted(gone, key=lambda m: -np.linalg.norm(m.get_center() - self.sq[keep].get_center()))
        for m in gone:
            m.clear_updaters()
        last_ = self.sq[keep]
        last_.clear_updaters()
        last_.add_updater(lambda m: setattr(m, "width", m.base_w * (1 + 0.1 * np.sin(st["t"] * 3.2))))
        self.play_at(T.word(k, "20"), LaggedStart(*[FadeOut(m, scale=0.6) for m in order], lag_ratio=0.012),
                     run_time=1.6, what="99 go", sfx="ding", sfx_when="end")
        self.drop(*gone)
        db1 = lab(W_DB1, 42, INK, 850).move_to(P(540, 1082))
        db2 = lab(W_DB2, 42, INK, 850).move_to(P(540, 1146))
        self.show(T.word(k, "հզորությունը"), db1, what="db line 1")
        self.show(T.word(k, "100"), db2, what="db line 2")
        last = self.sq[keep]
        self.play_at(T.word(k, "զրո"), last.animate(rate_func=there_and_back).scale(1.5), run_time=0.55, what="not zero")
        self.real_extra = (src, db1, db2, last)

    # ---- 8. takeaway: back on the plane; then frame 0 for the loop
    def takeaway(self):
        T, k = self.T, "takeaway"
        st = self.st

        def swap():
            self.drop(*self.real_extra)
            if self.slot is not None:
                self.drop(self.slot)
                self.slot = None
            st.update(cancel=0.0, anti=0.0)
            self.add_cabin(worried=False)

        self.soft_cut(T.start(k), swap, y0=180, what="back to the plane")
        p = self.cab["person"]
        self.ramp(T.word(k, "միացնես"), anti=1.0, run_time=0.6, what="phones on")
        self.ramp(T.word(k, "աշխարհը"), cancel=1.0, run_time=1.0, what="quiet")
        end = two_lines(*W_END, size1=58, size2=58, y1=226, y2=314)
        self.play_at(T.word(k, "այդ"), FadeIn(end[0], shift=UP * px(12)), run_time=0.4, what="end 1")
        self.play_at(T.word(k, "երկու"), pop(self.eqn, 1.06), run_time=0.6, what="equation")
        self.play_at(T.word(k, "որոնք"), FadeIn(end[1]), FadeIn(end[2]), run_time=0.4, what="end 2")

        def to_frame0():
            self.drop_cabin()
            self.drop(end)
            st.update(cancel=0.0, anti=0.0)
            self.add_cabin(worried=True)
            self.title = self.hook_title()
            self.add(self.title)

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6)
