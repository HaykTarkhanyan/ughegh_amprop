"""Tickle self Short (03_shorts/tickle_self): why you cannot tickle yourself. The hook shows the same person twice,
tickled by their own hand (meter low) and by a friend's hand (meter high). Then one diagram carries the explanation:
the brain mascot sends a command to the hand, a copy of it goes to a "prediction" card, the felt touch arrives,
matches the prediction and the tickle meter drops; a friend's hand gives no prediction, so the touch lands at full
strength (and a schematic of the brain-scan result). The robot study turns the same diagram into its apparatus:
a handle moved by the left hand, a second robot stroking the right palm with foam; a delay between them, then a
tilted path, make the touch drift from the prediction and the meter climbs. A short extension on fights (pairs who
"return the same force" escalate about 38% a turn), then back to the hook picture and the loop. Timed from
tickle_self/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: tickle_self/PLAN.md, FACTS.md.

Colours (one meaning each): teal = your own command and the brain's prediction; pink = the touch you feel and the
tickle meter; yellow = the highlighter and the foam tip; mint/grey sleeves = your hand / someone else's hand.

Layout asks (Hayk, 2026-12-20, as in horse_statue_legs): the picture's key parts stay inside x 70-930 (a sidebar on
the right on some platforms), the centre line is CX = 505, sources are src_pill cards, captions sit 60 px lower.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py tickle_self-try -- uv run manim --disable_caching -o tickle_self_try scenes/tickle_self.py TickleSelf
  python lock.py tickle_self-preview -- uv run manim --disable_caching -o tickle_self_preview scenes/tickle_self.py TickleSelf
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py tickle_self --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import math
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

os.environ.setdefault("SHORTS_BG", "warm")  # this Short's paper (backgrounds.py); SHORTS_BG=... overrides
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import BRAIN_PINK, Brain, Head, Person  # noqa: E402,F401
from props import stopwatch  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)
CX = 505  # the picture's centre line: key things stay left of the sidebar strip on the right (Hayk, 2026-12-20)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK1, W_HOOK2 = "Ինքդ քեզ խուտուտ տալը", "գրեթե չի ստացվում"  # beats: W_HOOK in two lines
W_HOOK = f"{W_HOOK1} {W_HOOK2}"
SRC_FRIEND = "Blakemore, Wolpert & Frith, 1998"
SRC_ROBOT = "Blakemore, Frith & Wolpert, 1999"
W_FIGHTS = "ամեն հերթին՝ մոտ +38%"
SRC_FIGHTS = "Shergill, Bays, Frith & Wolpert, 2003"
W_TAKEAWAY = "խուտուտը սիրում է անակնկալներ"
# labels in the picture (short, plain words from the script)
L_TICKLE = "խուտուտ"
L_OWN, L_FRIEND = "քո ձեռքը", "ընկերոջ ձեռքը"
L_CMD, L_COPY = "հրաման", "պատճեն"
L_PRED, L_TOUCH = "կանխատեսում", "հպում"
L_OUT, L_SELF = "դրսից", "ինքը"
L_R1, L_R2 = "ռոբոտ 1", "ռոբոտ 2"
L_EXT = "ընկերոջ հպում"
L_TWO = "16-ից 2-ը"
L_SAME1, L_SAME2 = "նույնն եմ", "վերադարձնում"
L_SCHEMA = "սխեմա"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
OWN_SLEEVE = MINT                      # your own hand
FRIEND_SLEEVE = mix(DIM, PANEL, 0.25)  # someone else's hand
PINK_SOFT = mix(PINK, PANEL, 0.6)
PINK_INK = mix(PINK, INK, 0.35)      # pink words on paper (contrast_check: plain pink small text was under 3:1)
METAL = mix(FAINT, PANEL, 0.35)        # the robots

FREQ = 1.0  # Hz of the drawn back-and-forth (the study used 2 Hz; slower here so the delay reads)

# the diagram's fixed places (Remotion px)
BRAIN_AT = (200, 482)                   # the mascot's feet
CARD = (380, 232, 890, 470)             # the prediction card
PLOT_X0, PLOT_X1, PLOT_Y, PLOT_A = 408, 862, 382, 52
GAUGE_X, GAUGE_Y0, GAUGE_Y1 = 862, 640, 1050
PALM_AT = (440, 905)                    # the tickled palm in predict / friend
R1 = (110, 620, 340, 800)               # robot 1 (handle)
R2 = (470, 548, 680, 680)               # robot 2 (foam arm)
KNOB_AT, KNOB_A = (225, 710), 62
FOAM_AT, FOAM_A = (600, 900), 58
RPALM_AT = (600, 955)


# ---------------------------------------------------------------- small drawings
def fit_lab(text: str, size: float, max_w: float, color: str = INK, weight: int = 900) -> VGroup:
    t = lab(text, size=size, color=color, weight=weight)
    if t.width > px(max_w):
        t = lab(text, size=max(36.0, size * px(max_w) / t.width), color=color, weight=weight)
    return t


def _rr(w: float, h: float, r: float, fill, line=INK, line_px: float = 5.0) -> RoundedRectangle:
    return RoundedRectangle(width=px(w), height=px(h), corner_radius=px(min(r, w / 2, h / 2)), fill_color=fill,
                            fill_opacity=1, stroke_color=line or fill, stroke_width=sw(line_px if line else 0))


def hand_m(tip: np.ndarray, ang_deg: float, sleeve: str = OWN_SLEEVE, s: float = 1.0) -> VGroup:
    """A forearm and hand with the index finger out, the finger's tip at `tip` (Manim point). The arm points down
    from the tip and is turned by ang_deg counterclockwise (+: the arm comes from the lower right)."""
    k = s
    sl = _rr(90 * k, 210 * k, 16 * k, sleeve).move_to(np.array([px(6 * k), -px(238 * k), 0]))
    cuff = Line(np.array([-px(39 * k), -px(136 * k), 0]), np.array([px(51 * k), -px(136 * k), 0]),
                stroke_color=INK, stroke_width=sw(4))
    thumb = _rr(26 * k, 58 * k, 13 * k, SKIN).rotate(-0.55).move_to(np.array([-px(34 * k), -px(104 * k), 0]))
    palm = _rr(80 * k, 92 * k, 32 * k, SKIN).move_to(np.array([px(6 * k), -px(108 * k), 0]))
    knuck = VGroup(*[Arc(radius=px(11 * k), start_angle=0, angle=PI, stroke_color=INK, stroke_width=sw(4)).move_to(
        np.array([px((14 + 20 * i) * k), -px(66 * k), 0])) for i in range(2)])
    finger = _rr(24 * k, 82 * k, 12 * k, SKIN).move_to(np.array([0, -px(40 * k), 0]))
    g = VGroup(sl, cuff, thumb, palm, knuck, finger)
    g.rotate(math.radians(ang_deg), about_point=ORIGIN).shift(tip)
    return g


def palm_m(c: tuple, s: float = 1.0) -> VGroup:
    """An open right palm seen from above, fingers up, centred on c (Remotion px)."""
    cx, cy = c
    fingers = VGroup(*[_rr(32 * s, h * s, 16 * s, SKIN).move_to(P(cx + dx * s, cy - (60 + h / 2 - 22) * s))
                       for dx, h in ((-52, 92), (-17, 110), (18, 106), (52, 88))])
    thumb = _rr(34 * s, 86 * s, 17 * s, SKIN).rotate(0.62).move_to(P(cx + 86 * s, cy + 4 * s))
    wrist = Rectangle(width=px(104 * s), height=px(90 * s), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(5)).move_to(P(cx, cy + 105 * s))
    palm = _rr(150 * s, 150 * s, 52 * s, SKIN).move_to(P(cx, cy))
    crease = mix(INK, SKIN, 0.5)
    lines = VGroup(curve([(cx - 40 * s, cy - 18 * s), (cx, cy - 8 * s), (cx + 40 * s, cy - 22 * s)], crease, 3),
                   curve([(cx - 36 * s, cy + 22 * s), (cx + 10 * s, cy + 16 * s), (cx + 44 * s, cy + 30 * s)], crease,
                         3))
    return VGroup(wrist, fingers, thumb, palm, lines)


def foam_m(c: np.ndarray) -> VGroup:
    """The soft foam tip that strokes the palm (yellow), on robot 2's rod."""
    return _rr(40, 58, 18, YELLOW).move_to(c)


def wave_points(x0: float, x1: float, y: float, a: float, n: int = 72, cycles: float = 3.0) -> list:
    """A burst: a few cycles under a hump envelope, in Remotion px."""
    out = []
    for i in range(n + 1):
        u = i / n
        out.append((x0 + (x1 - x0) * u, y - a * math.sin(TAU * cycles * u) * math.sin(PI * u)))
    return out


def wave_m(color: str, amp: float = 1.0, dx: float = 0.0, width_px: float = 8) -> VMobject:
    return curve(wave_points(PLOT_X0 + 30 + dx, PLOT_X1 - 30 + dx, PLOT_Y, PLOT_A * amp), color, width_px)


def wiggle_m(c: np.ndarray, r: float = 60, color: str = INK) -> VGroup:
    """Three short motion strokes around a point (a finger that wiggles)."""
    g = VGroup()
    for a in (0.6, 1.6, 2.6):
        d = np.array([math.cos(a), math.sin(a), 0])
        g.add(Line(c + d * px(r), c + d * px(r + 26), stroke_color=color, stroke_width=sw(5)))
    return g


def brain_side(c: tuple, w: float = 320) -> VGroup:
    """A brain seen from the side, schematic: an outline, a few folds and the touch strip across the top.
    g.strip is the strip (glow it with set_stroke)."""
    cx, cy = c
    s = w / 320
    pts = [(-150, 10), (-140, -50), (-96, -96), (-30, -118), (40, -112), (104, -84), (146, -36), (156, 20),
           (130, 62), (70, 78), (20, 70), (-20, 84), (-80, 82), (-130, 56)]
    body = VMobject(fill_color=BRAIN_PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
    body.set_points_smoothly([P(cx + x * s, cy + y * s) for x, y in pts + [pts[0]]])
    folds = VGroup(*[curve([(cx + a * s, cy + b * s) for a, b in seg], mix(INK, BRAIN_PINK, 0.45), 4) for seg in (
        [(-110, -30), (-70, -50), (-40, -20)], [(60, -60), (90, -30), (120, -10)], [(-80, 30), (-30, 40), (10, 30)],
        [(40, 20), (80, 40), (110, 30)])])
    pts_s = [(cx - 8 * s, cy - 116 * s), (cx + 4 * s, cy - 60 * s), (cx + 30 * s, cy + 2 * s)]
    base = curve(pts_s, FAINT, 22)
    strip = curve(pts_s, PINK, 22)
    strip.set_stroke(opacity=0)
    stem = poly([(cx + 40 * s, cy + 70 * s), (cx + 70 * s, cy + 70 * s), (cx + 66 * s, cy + 130 * s),
                 (cx + 44 * s, cy + 130 * s)], BRAIN_PINK, INK, line_px=5)
    g = VGroup(stem, body, folds, base, strip)
    g.strip = strip
    return g


def double_arrow(c: tuple, length: float, ang_deg: float, color: str, width_px: float = 9) -> VGroup:
    """A double-headed arrow through c (Remotion px), turned ang_deg counterclockwise from horizontal."""
    a = math.radians(ang_deg)
    d = np.array([math.cos(a), math.sin(a), 0]) * px(length / 2)
    m = DoubleArrow(P(*c) - d, P(*c) + d, buff=0, stroke_color=color, stroke_width=sw(width_px),
                    tip_length=px(26), max_tip_length_to_length_ratio=0.5, max_stroke_width_to_length_ratio=40)
    m.set_fill(color, opacity=1)
    return m


class Gauge(VGroup):
    """A schematic tickle meter: a rounded pink bar that fills to `level` (0-1). Vertical (bottom up) or horizontal
    (left to right). g.v is the ValueTracker; animate it with g.v.animate.set_value(x)."""

    def __init__(self, x0: float, y0: float, x1: float, y1: float, level: float = 0.2, name: str | None = L_TICKLE,
                 vertical: bool = True):
        super().__init__()
        self.box = (x0, y0, x1, y1)
        self.vertical = vertical
        self.v = ValueTracker(level)
        r = (x1 - x0) / 2 if vertical else (y1 - y0) / 2
        frame = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=r)
        fill = always_redraw(self._fill)
        self.add(frame, fill)
        if name:
            self.add(lab(name, size=30, color=PINK_INK, weight=850).move_to(
                P((x0 + x1) / 2, y0 - 34) if vertical else P(x0 - 80, (y0 + y1) / 2)))

    def _fill(self) -> VMobject:
        x0, y0, x1, y1 = self.box
        lv = float(np.clip(self.v.get_value(), 0.0, 1.0))
        p = 9
        if self.vertical:
            full = (y1 - y0) - 2 * p
            h = max(full * lv, 6)
            return rrect(x0 + p, y1 - p - h, x1 - p, y1 - p, PINK, None, radius_px=(x1 - x0) / 2 - p)
        full = (x1 - x0) - 2 * p
        w = max(full * lv, 6)
        return rrect(x0 + p, y0 + p, x0 + p + w, y1 - p, PINK, None, radius_px=(y1 - y0) / 2 - p)

    def level_point(self, level: float) -> tuple:
        x0, y0, x1, y1 = self.box
        if self.vertical:
            return ((x0 + x1) / 2, y1 - 9 - ((y1 - y0) - 18) * level)
        return (x0 + 9 + ((x1 - x0) - 18) * level, (y0 + y1) / 2)

    def mark(self, level: float, text: str) -> VGroup:
        """A dashed line across the meter at `level` with a label to its left (vertical meters)."""
        x0, y0, x1, y1 = self.box
        _, y = self.level_point(level)
        line = DashedLine(P(x0 - 18, y), P(x1 + 14, y), dash_length=px(12), stroke_color=INK, stroke_width=sw(4))
        t = chip(text, PANEL, INK, size=24, weight=750, line=DIM, pad=(12, 6), radius=14)
        t.next_to(line, LEFT, buff=px(6))
        return VGroup(line, t)


# ---------------------------------------------------------------- the scene
class TickleSelf(KitScene):
    SHORT = "tickle_self"
    BEATS = ["hook", "predict", "friend", "robot", "delay", "rotate", "fights", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.tt = 0.0  # a clock for the drawings that move by themselves
        clk = Mobject()
        clk.add_updater(lambda m, dt: setattr(self, "tt", self.tt + dt))
        self.add(clk)
        # the robots' motion: amplitudes switch it on, delay (s) and tilt (degrees) bend the foam's path
        self.amp_hand, self.amp_foam = ValueTracker(0.0), ValueTracker(0.0)
        self.delay_v, self.tilt_v = ValueTracker(0.0), ValueTracker(0.0)
        self.run_beats(self.BEATS)

    # ---- helpers (show / set_src / clear / cut_to as in horse_statue_legs)
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end", keep: bool = True):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)
        if keep:
            self.on += list(mobs)

    def set_src(self, t: float, text: str | None, y: float = 1152, now: bool = False):
        """The source card (src_pill, the citation box Hayk asked for). now=True: swap it without animation."""
        old = self.src
        new = src_pill(text, y=y, x=CX) if text else None
        if now:
            self.drop(old)
            if new is not None:
                self.add(new)
        else:
            anims = ([FadeOut(old)] if old is not None else []) + ([FadeIn(new, shift=DOWN * px(10))] if new else [])
            if anims:
                self.play_at(t, *anims, run_time=0.35, what="source")
            self.drop(old)
        self.src = new

    def clear(self):
        self.drop(*self.on)
        self.on = []

    def cut_to(self, t: float, build, src: str | None = None, what: str = "cut", sfx: str | None = "swish"):
        def swap():
            self.clear()
            self.set_src(0, src, now=True)
            build()

        start = max(t, self.now)
        self.soft_cut(t, swap, y0=150, what=what)
        if sfx:
            self.sfx(sfx, at=start + 0.2)

    def put(self, *mobs):
        self.add(*mobs)
        self.on += list(mobs)

    def flicker(self, m: Mobject, speed: float = 7.0, phase: float = 0.0) -> Mobject:
        m.add_updater(lambda mob: mob.set_stroke(opacity=0.35 + 0.65 * abs(math.sin(self.tt * speed + phase))))
        return m

    # ---- frame 0 (the thumbnail, the takeaway's picture and the loop's last picture)
    def people(self) -> dict:
        """The same person twice: left tickles their own belly (meter low), right is tickled by a friend's hand
        (meter high, grinning)."""
        me = Person(380, pose="belly", face="flat").place(P(290, 1010))
        you = Person(380, pose={"la": 0.75, "le": 1.45, "ra": 0.75, "re": 1.45, "tilt": -0.12, "bob": 3.0},
                     face="grin").place(P(720, 1010))
        me.idle(amp=0.6)
        you.idle(amp=1.4)
        belly = you.body_point(dx=34, up=0.32)
        tip0 = belly + np.array([px(6), 0, 0])
        ax = np.array([math.cos(math.radians(45)), math.sin(math.radians(45)), 0])
        arm = always_redraw(lambda: hand_m(tip0 + ax * px(10) * math.sin(self.tt * 15), 135, FRIEND_SLEEVE, 0.7))
        w_me = self.flicker(wiggle_m(me.hand_point("r"), 46, PINK), 8.0)
        w_you = self.flicker(wiggle_m(belly + np.array([-px(20), -px(10), 0]), 58, PINK), 11.0, 1.0)
        g_me = Gauge(170, 1050, 410, 1090, 0.12, None, vertical=False)
        g_you = Gauge(600, 1050, 840, 1090, 0.9, None, vertical=False)
        name = lab(L_TICKLE, size=28, color=PINK_INK, weight=850).move_to(P(CX, 1070))
        l_me = lab(L_OWN, size=32, color=INK, weight=750).move_to(P(290, 1132))
        l_you = lab(L_FRIEND, size=32, color=INK, weight=750).move_to(P(720, 1132))
        return dict(me=me, you=you, arm=arm, w_me=w_me, w_you=w_you, g_me=g_me, g_you=g_you, name=name, l_me=l_me,
                    l_you=l_you)

    @staticmethod
    def people_list(f: dict) -> list:
        return [f["arm"], f["you"], f["me"], f["w_me"], f["w_you"], f["g_me"], f["g_you"], f["name"], f["l_me"],
                f["l_you"]]

    def frame0(self) -> list:
        t = two_lines(W_HOOK1, W_HOOK2, size1=72, size2=72, y1=214, y2=302, fit=860).shift(LEFT * px(540 - CX))
        self.f0 = self.people()
        return self.people_list(self.f0) + [t]

    # ---- the diagram shared by predict, friend, robot, delay and rotate
    def diagram(self, level: float = 0.2) -> dict:
        brain = Brain(width_px=180, face="smile").place(P(*BRAIN_AT))
        brain.idle()
        card_ = rrect(*CARD, PANEL, INK, radius_px=28)
        gauge = Gauge(GAUGE_X - 32, GAUGE_Y0, GAUGE_X + 32, GAUGE_Y1, level, L_TICKLE)
        sch = tag(L_SCHEMA, size=24).move_to(P(GAUGE_X, GAUGE_Y1 + 40))
        leg_p = lab(L_PRED, size=26, color=TEAL, weight=850).move_to(P(530, 266))
        leg_t = lab(L_TOUCH, size=26, color=PINK_INK, weight=850).move_to(P(705, 266))
        self.put(card_, brain, gauge, sch)
        self.d = dict(brain=brain, card=card_, gauge=gauge, sch=sch, leg_p=leg_p, leg_t=leg_t)
        return self.d

    def travel(self, t: float, a: tuple, b: tuple, color: str = PINK, run_time: float = 0.7, what: str = "travel"):
        """A dot that runs from a to b (Remotion px) along a soft arc, leaving a fading trail."""
        path = ArcBetweenPoints(P(*a), P(*b), angle=-0.35 * PI)
        d = dot(16, color, INK, sw(4)).move_to(P(*a)).set_z_index(Z_TEXT - 2)
        trail = TracedPath(d.get_center, stroke_color=color, stroke_width=sw(6), dissipating_time=0.4)
        self.add(trail, d)
        self.play_at(t, MoveAlongPath(d, path), run_time=run_time, rate_func=rate_functions.ease_in_out_sine,
                     what=what)
        self.play(FadeOut(d), run_time=0.15)
        self.drop(d, trail)

    def take(self, *mobs):
        """Forget drawings that were faded out by hand."""
        self.drop(*mobs)
        self.on = [m for m in self.on if all(m is not x for x in mobs)]

    # ---- beats
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.wait(1 / config.frame_rate)
        self.on += parts
        f = self.f0
        self.play_at(T.word(k, "ծիծաղից"), pop(f["g_you"], 1.12), f["you"].pose_to(
            {"la": 0.95, "le": 1.7, "ra": 0.95, "re": 1.7, "tilt": -0.2, "bob": 6.0, "lean": 0.06}, face="grin"),
            run_time=0.5, what="laugh", sfx="ding", sfx_when="mid")
        self.play_at(T.word(k, "հազիվ"), pop(f["g_me"], 1.15), run_time=0.5, what="barely")
        q = lab("?", size=130, color=INK, weight=900).move_to(P(CX, 560))
        disc = Circle(radius=px(72), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)).move_to(
            P(CX, 560))
        qq = VGroup(disc, q).set_z_index(Z_TEXT)
        self.show(T.word(k, "Ինչո"), qq, scale=0.5, what="why")

    def predict(self):
        T, k = self.T, "predict"

        def build():
            self.diagram(level=0.05)
            self.d["palm"] = palm_m(PALM_AT, 1.0)
            self.put(self.d["palm"])

        self.cut_to(T.word(k, "Պատճառը"), build, what="to diagram")
        d = self.d
        tip0 = P(PALM_AT[0] - 10, PALM_AT[1] - 18)
        hand = always_redraw(lambda: hand_m(
            tip0 + np.array([px(16) * math.sin(self.tt * 13), px(6) * math.cos(self.tt * 13), 0]), -38, OWN_SLEEVE,
            0.92))
        cmd = arc_arrow(P(190, 500), P(285, 1000), TEAL, angle=0.35 * PI, width_px=8)
        cmd_l = lab(L_CMD, size=30, color=TEAL, weight=850).move_to(P(118, 760))
        self.play_at(T.word(k, "հրաման"), Create(cmd), FadeIn(cmd_l), run_time=0.6, what="command")
        self.show(T.word(k, "տալիս"), hand, shift=UP * px(40), run_time=0.4, what="hand")
        self.on += [cmd, cmd_l]
        copy_a = arc_arrow(P(282, 425), P(392, 455), TEAL, angle=0.5 * PI, width_px=6)
        copy_tip = copy_a.get_tip().copy()
        copy = DashedVMobject(copy_a, num_dashes=10)
        copy_l = lab(L_COPY, size=26, color=TEAL, weight=850).move_to(P(338, 532))
        copy_g = VGroup(copy, copy_tip, copy_l)
        self.play_at(T.word(k, "պատճենը"), Create(copy), FadeIn(copy_tip), FadeIn(copy_l), run_time=0.6, what="copy")
        self.on.append(copy_g)
        pred = wave_m(TEAL, 1.0, width_px=13)
        self.play_at(T.word(k, "հաշվում"), FadeIn(d["leg_p"]), Create(pred), run_time=0.9, what="prediction")
        self.on += [d["leg_p"], pred]
        # the felt touch runs up from the palm, lands next to the prediction and slides onto it
        self.travel(T.word(k, "հպումը"), (PALM_AT[0] + 60, PALM_AT[1] - 60), (720, 470), PINK, 0.6, "touch")
        felt = wave_m(PINK, 1.0, dx=46, width_px=6)
        self.play(FadeIn(d["leg_t"]), Create(felt), d["gauge"].v.animate.set_value(0.68), run_time=0.38)
        self.on += [d["leg_t"], felt]
        chk = check_mark(54, TEAL, 11).move_to(P(840, 300)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "այնպես"), felt.animate.shift(LEFT * px(46)), run_time=0.6, what="match")
        self.show(T.word(k, "սպասվում"), chk, scale=0.5, run_time=0.3, what="check")
        self.play_at(T.word(k, "թուլացնում"), Transform(felt, wave_m(PINK, 0.3, width_px=6)),
                     d["gauge"].v.animate.set_value(0.16), run_time=0.7, what="damped", sfx="ding", sfx_when="end")
        self.d.update(hand=hand, cmd=cmd, cmd_l=cmd_l, copy=copy_g, pred=pred, felt=felt, chk=chk)

    def friend(self):
        T, k = self.T, "friend"
        d = self.d
        tip0 = P(PALM_AT[0] + 30, PALM_AT[1] - 20)
        fhand = always_redraw(lambda: hand_m(
            tip0 + np.array([px(16) * math.sin(self.tt * 13), px(6) * math.cos(self.tt * 13), 0]), 40,
            FRIEND_SLEEVE, 0.92))
        olds = [d["hand"], d["cmd"], d["cmd_l"], d["copy"], d["pred"], d["felt"], d["chk"], d["leg_t"], d["leg_p"]]
        self.play_at(T.word(k, "Ընկերոջդ"), *[FadeOut(m) for m in olds], FadeIn(fhand, shift=LEFT * px(60)),
                     d["gauge"].v.animate.set_value(0.05), run_time=0.5, what="friend hand")
        self.take(*olds)
        self.on.append(fhand)
        q = lab("?", size=110, color=DIM, weight=900).move_to(P(635, 372)).set_z_index(Z_TEXT)
        self.show(T.word(k, "կանխատեսում"), q, scale=0.6, run_time=0.35, what="no prediction")
        self.play_at(T.word(k, "չկա"), pop(q, 1.2), run_time=0.4, what="none")
        self.travel(T.word(k, "Հպումը"), (PALM_AT[0] + 60, PALM_AT[1] - 60), (720, 470), PINK, 0.6, "touch")
        felt = wave_m(PINK, 1.0, width_px=8)
        self.play(FadeOut(q), FadeIn(d["leg_t"]), Create(felt), run_time=0.45)
        self.take(q)
        self.on += [d["leg_t"], felt]
        self.play_at(T.word(k, "ամբողջ"), d["gauge"].v.animate.set_value(0.9), run_time=0.5, what="full",
                     sfx="ding", sfx_when="end")

        # the scan, schematic: the touch strip lights up more for a touch from outside
        def build():
            out_b, self_b = brain_side((285, 690), 380), brain_side((735, 690), 380)
            l1 = lab(L_OUT, size=38, color=INK, weight=850).move_to(P(285, 920))
            l2 = lab(L_SELF, size=38, color=INK, weight=850).move_to(P(735, 920))
            sch = tag(L_SCHEMA, size=24).move_to(P(CX, 1010))
            self.put(out_b, self_b, l1, l2, sch)
            self.scan = (out_b, self_b)

        self.cut_to(T.word(k, "հետազոտությունում"), build, SRC_FRIEND, what="scan", sfx=None)
        out_b, self_b = self.scan
        self.play_at(T.word(k, "դրսից"), out_b.strip.animate.set_stroke(opacity=1.0), run_time=0.5, what="outside",
                     sfx="chime", sfx_when="end")
        self.play_at(T.word(k, "ինքն"), self_b.strip.animate.set_stroke(opacity=0.28), run_time=0.5, what="self")

    def robot(self):
        T, k = self.T, "robot"

        def build():
            d = self.diagram(level=0.15)
            r1 = rrect(*R1, METAL, INK, radius_px=22)
            slot = rrect(KNOB_AT[0] - KNOB_A - 22, KNOB_AT[1] - 12, KNOB_AT[0] + KNOB_A + 22, KNOB_AT[1] + 12, INK,
                         None, radius_px=12)
            r2 = rrect(*R2, METAL, INK, radius_px=22)
            cable = curve([(R1[2], 680), (400, 650), (430, 610), (R2[0], 610)], DIM, 7)
            l1 = lab(L_R1, size=28, color=DIM, weight=750).move_to(P((R1[0] + R1[2]) / 2, R1[1] - 28))
            l2 = lab(L_R2, size=28, color=DIM, weight=750).move_to(P((R2[0] + R2[2]) / 2, R2[1] - 28))
            rp = palm_m(RPALM_AT, 0.85)
            amp_h, amp_f, dly, tilt = self.amp_hand, self.amp_foam, self.delay_v, self.tilt_v

            def knob_pos():
                return P(KNOB_AT[0] + KNOB_A * amp_h.get_value() * math.sin(TAU * FREQ * self.tt), KNOB_AT[1])

            def foam_pos():
                a = math.radians(tilt.get_value())
                u = FOAM_A * amp_f.get_value() * math.sin(TAU * FREQ * (self.tt - dly.get_value()))
                return P(FOAM_AT[0] + u * math.cos(a), FOAM_AT[1] - u * math.sin(a))

            knob = always_redraw(lambda: VGroup(
                dot(24, PANEL, INK, sw(6)).move_to(knob_pos()),
                hand_m(knob_pos() + np.array([0, -px(6), 0]), -8, OWN_SLEEVE, 0.78)))
            arm = always_redraw(lambda: VGroup(
                Line(P(575, R2[3] - 6), foam_pos() + UP * px(26), stroke_color=DIM, stroke_width=sw(10)),
                foam_m(foam_pos())))
            self.put(cable, r1, slot, r2, l1, l2, rp, knob, arm)
            d.update(r1=r1, r2=r2, cable=cable, knob=knob, arm=arm, rp=rp)

        self.cut_to(T.word(k, "ռոբոտներով"), build, SRC_ROBOT, what="robots", sfx="whoosh")
        d = self.d
        self.play_at(T.word(k, "բռնակ"), self.amp_hand.animate.set_value(1.0), run_time=0.6, what="handle")
        self.play_at(T.word(k, "կրկնում"), self.amp_foam.animate.set_value(1.0), run_time=0.6, what="foam")
        ring = Circle(radius=px(50), stroke_color=YELLOW, stroke_width=sw(9)).move_to(P(*FOAM_AT))
        self.play_at(T.word(k, "սպունգով"), Create(ring), run_time=0.4, what="foam ring")
        self.play(FadeOut(ring), run_time=0.4)
        self.drop(ring)
        pred, felt = wave_m(TEAL, 1.0, width_px=13), wave_m(PINK, 1.0, width_px=5)
        self.play_at(T.word(k, "կանխատեսում"), FadeIn(d["leg_p"]), FadeIn(d["leg_t"]), Create(pred), Create(felt),
                     run_time=0.7, what="match")
        chk = check_mark(54, TEAL, 11).move_to(P(840, 300)).set_z_index(Z_TEXT)
        self.play(FadeIn(chk, scale=0.5), run_time=0.25)
        self.on += [d["leg_p"], d["leg_t"], pred, felt, chk]
        self.play_at(T.word(k, "թույլ"), Transform(felt, wave_m(PINK, 0.3, width_px=5)),
                     d["gauge"].v.animate.set_value(0.18), run_time=0.5, what="weak")
        d.update(pred=pred, felt=felt, chk=chk)

    def live_traces(self) -> VMobject:
        """The card's two lines as they run: teal = where the hand is (what the brain predicts), pink = where the foam
        is (what is felt), over the last two seconds."""
        win = 2.0

        def make():
            n = 70
            tp, pp = [], []
            for i in range(n + 1):
                u = i / n
                tau = self.tt - win + win * u
                x = PLOT_X0 + (PLOT_X1 - PLOT_X0) * u
                tp.append((x, PLOT_Y - PLOT_A * self.amp_hand.get_value() * math.sin(TAU * FREQ * tau)))
                pp.append((x, PLOT_Y - PLOT_A * self.amp_foam.get_value() * math.sin(
                    TAU * FREQ * (tau - self.delay_v.get_value()))))
            return VGroup(curve(tp, TEAL, 8), curve(pp, PINK, 6))

        return always_redraw(make)

    def delay(self):
        T, k = self.T, "delay"
        d = self.d
        sw_ = stopwatch(86, 0.0).move_to(P(425, 640)).set_z_index(Z_TEXT - 3)
        self.play_at(T.word(k, "Հետո"), FadeIn(sw_, shift=DOWN * px(60)), FadeOut(d["chk"]), run_time=0.45,
                     what="stopwatch")
        self.take(d["chk"])
        self.on.append(sw_)
        tr = self.live_traces()
        self.play_at(T.word(k, "ուշացում"), FadeOut(d["pred"]), FadeOut(d["felt"]), FadeIn(tr), run_time=0.5,
                     what="traces")
        self.take(d["pred"], d["felt"])
        self.on.append(tr)
        ms = None
        steps = (("100", 0, 0.1, 0.38, "pluck1"), ("200", 0, 0.2, 0.62, "pluck2"), ("300", 0, 0.3, 0.64, "pluck3"))
        for word, nth, dl, lv, snd in steps:
            new = chip(f"{word} մվ", PANEL, INK, size=30, line=INK, pad=(16, 8)).move_to(P(425, 728))
            anims = [self.delay_v.animate.set_value(dl), d["gauge"].v.animate.set_value(lv),
                     Transform(sw_, stopwatch(86, dl / 0.4).move_to(P(425, 640)).set_z_index(Z_TEXT - 3))]
            anims += [ReplacementTransform(ms, new)] if ms is not None else [FadeIn(new, scale=0.7)]
            self.play_at(T.word(k, word, nth), *anims, run_time=0.45, what=f"delay {word}", sfx=snd)
            ms = new
        self.on.append(ms)
        ext = d["gauge"].mark(0.64, L_EXT)
        self.show(T.word(k, "200", 2), ext, run_time=0.4, what="external level")
        self.play_at(T.word(k, "օտարի"), pop(ext, 1.08), run_time=0.4, what="like a friend")
        # 16 people, two noticed
        veil_ = rrect(70, 500, 935, 1108, BG, None, radius_px=30, opacity=0.94).set_z_index(Z_TEXT - 6)
        heads = VGroup(*[Head(62, style=("messy", "bob", "short", "bun", "slick")[i % 5], face="smile")
                         for i in range(16)])
        for i, h in enumerate(heads):
            h.move_to(P(150 + 92 * (i % 8), 680 + 112 * (i // 8)))
            h.set_z_index(Z_TEXT - 5)
        two = chip(L_TWO, YELLOW, INK, size=40, line=INK).move_to(P(CX, 960))
        gone = [sw_, ms, ext]
        self.play_at(T.word(k, "16"), *[FadeOut(m) for m in gone], FadeIn(veil_), LaggedStart(*[FadeIn(h, scale=0.6) for h in heads],
                                                                  lag_ratio=0.05), run_time=0.8, what="16")
        self.take(*gone)
        self.on += [veil_, heads]
        picked = (heads[3], heads[12])
        self.play_at(T.word(k, "նկատել"), *[h.ring_to(YELLOW) for h in picked],
                     *[h.face_to("surprised") for h in picked], FadeIn(two, shift=UP * px(14)), run_time=0.5,
                     what="two noticed", sfx="ding", sfx_when="end")
        self.on.append(two)
        d.update(tr=tr, veil=veil_, heads=heads, two=two)

    def rotate(self):
        T, k = self.T, "rotate"
        d = self.d
        olds = [d["veil"], d["heads"], d["two"], d["tr"]]
        self.play_at(T.word(k, "Նույնն"), *[FadeOut(m) for m in olds], self.delay_v.animate.set_value(0.0),
                     d["gauge"].v.animate.set_value(0.18), run_time=0.5, what="reset")
        self.take(*olds)
        hand_arrow = double_arrow((KNOB_AT[0], R1[1] - 66), 170, 0, TEAL)
        self.show(T.word(k, "ձախ"), hand_arrow, run_time=0.35, what="hand path")
        ref = DashedLine(P(FOAM_AT[0] - 110, FOAM_AT[1]), P(FOAM_AT[0] + 110, FOAM_AT[1]), dash_length=px(10),
                         stroke_color=DIM, stroke_width=sw(3))
        tilt = self.tilt_v
        foam_arrow = always_redraw(lambda: double_arrow(FOAM_AT, 170, tilt.get_value(), PINK, 8))
        self.show(T.word(k, "սպունգը"), ref, foam_arrow, run_time=0.35, what="foam path")
        # the card: the expected path (teal, left-right) beside the felt path (pink, tilted)
        c_t = double_arrow((520, 380), 150, 0, TEAL)
        c_p = always_redraw(lambda: double_arrow((760, 380), 150, tilt.get_value(), PINK))
        self.play(FadeIn(c_t), FadeIn(c_p), run_time=0.35)
        self.on += [c_t, c_p]
        deg = None
        for word, ang, lv in (("30", 30, 0.36), ("60", 60, 0.48), ("90", 90, 0.6)):
            new = lab(f"{word}°", size=40, color=PINK_INK, weight=900).move_to(P(FOAM_AT[0] + 150, FOAM_AT[1] - 90))
            anims = [tilt.animate.set_value(ang), d["gauge"].v.animate.set_value(lv)]
            anims += [ReplacementTransform(deg, new)] if deg is not None else [FadeIn(new, scale=0.7)]
            self.play_at(T.word(k, word), *anims, run_time=0.45, what=f"tilt {word}")
            deg = new
        self.on += [hand_arrow, ref, foam_arrow, deg]
        self.play_at(T.word(k, "Կանխատեսողը"), Indicate(c_t, color=TEAL, scale_factor=1.15), run_time=0.6,
                     what="expects")
        x = cross_mark(52, PINK, 12).move_to(P(640, 380)).set_z_index(Z_TEXT)
        self.show(T.word(k, "շեղում"), x, scale=0.5, run_time=0.35, what="mismatch", sfx="thud", sfx_when="end")

    def fights(self):
        T, k = self.T, "fights"
        base_y, x0, pitch, bw = 1000, 260, 58, 42
        heights = [40 * 1.38 ** i for i in range(8)]

        def build():
            self.amp_hand.set_value(0)
            self.amp_foam.set_value(0)
            self.tilt_v.set_value(0)
            left = Person(320, pose={"ra": 1.15, "re": 0.1}, face="talk").place(P(150, 1090))
            right = Person(320, pose={"la": 1.15, "le": 0.1}, face="talk", torso=PINK_SOFT).place(P(862, 1090))
            left.idle()
            right.idle()
            axis = Line(P(x0 - 10, base_y), P(x0 + pitch * 8 + 2, base_y), stroke_color=INK, stroke_width=sw(5))
            self.put(left, right, axis)
            self.duel = dict(left=left, right=right)

        self.cut_to(T.word(k, "կռիվները"), build, what="fights", sfx="whoosh")
        f = self.duel

        def bar(i: int) -> RoundedRectangle:
            cx = x0 + pitch * i + pitch / 2
            return rrect(cx - bw / 2, base_y - heights[i], cx + bw / 2, base_y, TEAL if i % 2 == 0 else PINK, INK,
                         radius_px=8)

        bars_ = []
        times = [T.word(k, "սեղմում"), T.word(k, "վերադարձնել"), T.word(k, "ամեն"), T.word(k, "հերթին"),
                 T.word(k, "ուժը"), T.word(k, "միջինում"), T.word(k, "մոտ"), T.word(k, "38")]
        for i, t in enumerate(times):
            b = bar(i)
            self.play_at(t, GrowFromEdge(b, DOWN), run_time=0.24, what=f"press {i}")
            bars_.append(b)
        self.on += bars_
        head = chip(W_FIGHTS, YELLOW, INK, size=50, line=None, pad=(26, 12)).move_to(P(CX, 250))
        self.show(T.word(k, "մեծանում"), head, shift=DOWN * px(16), run_time=0.4, what="+38%", sfx="chime",
                  sfx_when="end")
        self.set_src(T.word(k, "մեծանում") + 0.45, SRC_FIGHTS)
        # your own press feels weaker than it is
        tb = thought_bubble(72, 470, 272, 690, tail=[(140, 728, 14), (146, 760, 9)])
        small = rrect(152, 655 - heights[6] * 0.45, 192, 655, TEAL, INK, radius_px=8)
        real = SurroundingRectangle(bars_[6], color=YELLOW, buff=px(8), stroke_width=sw(7), corner_radius=px(10))
        self.play_at(T.word(k, "թույլ"), FadeIn(tb), GrowFromEdge(small, DOWN), Create(real), run_time=0.5,
                     what="feels weaker")
        self.play_at(T.word(k, "ուժեղ"), f["left"].face_to("worried"), pop(bars_[6], 1.06), run_time=0.4,
                     what="harder")

        # both think they return the same
        def say(x0_, x1_, tip):
            sb = speech_bubble(x0_, 452, x1_, 584, tip)
            t1 = lab(L_SAME1, size=28, color=INK, weight=800).move_to(P((x0_ + x1_) / 2, 498))
            t2 = lab(L_SAME2, size=28, color=INK, weight=800).move_to(P((x0_ + x1_) / 2, 538))
            return VGroup(sb, t1, t2)

        s1, s2 = say(70, 340, (150, 760)), say(650, 920, (862, 760))
        self.play_at(T.word(k, "երկուսն"), FadeOut(tb), FadeOut(small), FadeOut(real), FadeIn(s1, scale=0.8),
                     FadeIn(s2, scale=0.8), f["left"].face_to("smile"), f["right"].face_to("smile"), run_time=0.45,
                     what="same")
        self.drop(tb, small, real)
        self.on += [head, s1, s2]

    def takeaway(self):
        T, k = self.T, "takeaway"
        line = fit_lab(W_TAKEAWAY, 64, 860, INK, 900).move_to(P(CX, 258))
        top = VGroup(hilite(line), line)

        def build():
            f = self.people()
            self.put(*self.people_list(f))

        self.cut_to(T.word(k, "Ուղեղդ"), build, what="back", sfx=None)
        self.show(T.word(k, "խուտուտը"), top, shift=DOWN * px(14), run_time=0.45, what="takeaway", sfx="chime",
                  sfx_when="end")

        def to_frame0():
            self.clear()
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
