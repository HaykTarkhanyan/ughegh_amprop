"""Sound direction Short (03_shorts/sound_direction): how two ears find where a sound comes from, and why dogs tilt
their heads. The hook is a head seen from above with a snap coming from the upper left and a pointer at it. The same
top view carries the two left-right cues: one wavefront that reaches the near ear first (a time strip with the gap,
at most about 700 microseconds, and the 10-20 the brain notices, to scale), then the head's sound shadow on the far
ear with two loudness bars, dense ripples for a thin sound and long wrapping arcs for a deep one. A profile with three
sources (front, behind, above) shows the gap: equal time, equal loudness. A big outer ear with a spectrum card shows
the fix: a reflected ray and a dip that slides along the card as the source moves round the ear; a small head turn.
The mould study puts a yellow mould in the same ear (left-right checked, up-down crossed, a week strip, then both
checked). The extension: a sitting dog that tilts its head when its owner names a toy, the 43% and 2% bars to scale,
the owner on either side and the same tilt, a thought bubble with the toy and a «վարկած» tag. Back to the hook
picture and the loop. Timed from sound_direction/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers:
sound_direction/PLAN.md, FACTS.md.

Colours (one meaning each): teal = timing (the time strip, the ear flashes, the "=" of time); pink = loudness (the
bars, the "=" of loudness); yellow = the outer ear's colouring (the dip on the spectrum card, the mould) and the
highlighter. Sound waves are thin ink arcs; the dog and the people are in skin and fur tones.

Layout asks (Hayk, 2026-12-20, as in horse_statue_legs and tickle_self): the picture's key parts stay inside x
70-930 (a sidebar on the right on some platforms), the centre line is CX = 505, sources are src_pill cards, captions
sit 60 px lower.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py sound_direction-try -- uv run manim --disable_caching -o sound_direction_try scenes/sound_direction.py SoundDirection
  python lock.py sound_direction-preview -- uv run manim --disable_caching -o sound_direction_preview scenes/sound_direction.py SoundDirection
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py sound_direction --preview
"""
import math
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

os.environ.setdefault("SHORTS_BG", "cool")  # this Short's paper (backgrounds.py); SHORTS_BG=... overrides
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Person  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)
CX = 505  # the picture's centre line: key things stay left of the sidebar strip on the right (Hayk, 2026-12-20)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK1, W_HOOK2 = "Ինչպե՞ս ենք գտնում", "ձայնի ուղղությունը"  # beats: hook screen in two lines
W_700 = "առավելագույնը՝ մոտ 700 միկրովայրկյան"
W_1020 = "10-20 միկրովայրկյան"
SRC_TIME = "Klumpp & Eady, 1956; Joris & Yin, 2007"
SRC_LEVEL = "Lord Rayleigh, 1907"
SRC_MOLDS = "Hofman, Van Riswick & Van Opstal, 1998"
SRC_DOGS = "Sommese et al., 2022 (Animal Cognition)"
W_DOGS = "43% ու 2%"
W_TAKE1, W_TAKE2 = "ուղեղդ սովորել է", "հենց քո ականջները"  # beats: takeaway screen in two lines
# labels in the picture (short, plain words from the script)
L_LEFT, L_RIGHT = "ձախ", "աջ"
L_TIME = "ժամանակ"
L_LOUD = "ուժգնություն"
L_HIGH, L_LOW = "զիլ ձայն", "բամբ ձայն"
L_FRONT, L_BACK, L_UP = "առջև", "հետև", "վերև"
L_FREQ = "հաճախություն"
L_SCHEMA = "սխեմա"
L_LR, L_UD = "ձախ – աջ", "վեր – վար"
L_WEEKS = "շաբաթներ"
L_GIFTED, L_OTHERS = "հեշտ սովորողներ", "մյուսները"
L_BRING = "Բեր պարանը։"
L_HYP = "վարկած"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
FUR = mix(SKIN, INK, 0.32)
FUR_DARK = mix(SKIN, INK, 0.55)
MUZZLE = mix(PANEL, SKIN, 0.35)
YELLOW_INK = mix(YELLOW, INK, 0.35)  # yellow lines and words on paper (plain yellow is too faint on the cool paper)
PINK_INK = mix(PINK, INK, 0.3)
SHADOW = mix(BG, INK, 0.16)
ROPE = MINT

# the fixed places (Remotion px)
HOOK_HEAD, HOOK_R = (CX, 800), 140
HAND_AT = (185, 560)
TOP_HEAD, TOP_R = (CX, 700), 150
SPK_AT = (120, 700)
STRIP_Y, STRIP_X0, GAP_PX = 940, 290, 420  # the time strip: 700 microseconds = 420 px
BAR_BASE, BAR_MAX = 1080, 170
PROF_HEAD, PROF_R = (CX, 770), 130
EAR_C, EAR_S = (290, 650), 2.4
CANAL = (290 - 6 * 2.4, 650 + 4 * 2.4)
REFLECT = (290 + 36 * 2.4, 650 - 34 * 2.4)
CARD_SP = (140, 940, 880, 1110)
DOG_X, DOG_HEAD_Y = CX, 640


# ---------------------------------------------------------------- small drawings
def fit_lab(text: str, size: float, max_w: float, color: str = INK, weight: int = 900) -> VGroup:
    t = lab(text, size=size, color=color, weight=weight)
    if t.width > px(max_w):
        t = lab(text, size=max(36.0, size * px(max_w) / t.width), color=color, weight=weight)
    return t


def ell(c: tuple, w: float, h: float, fill: str, line: str | None = INK, line_px: float = 5.0, ang: float = 0.0):
    e = Ellipse(width=px(w), height=px(h), fill_color=fill, fill_opacity=1, stroke_color=line or fill,
                stroke_width=sw(line_px if line else 0)).move_to(P(*c))
    if ang:
        e.rotate(ang)
    return e


def angle_to(a: tuple, b: tuple) -> float:
    """Manim angle (radians, counterclockwise from +x, y up) of the direction from a to b (Remotion px)."""
    d = P(*b) - P(*a)
    return math.atan2(d[1], d[0])


def top_head(c: tuple, r: float, facing: float = PI / 2) -> VGroup:
    """A head seen from above: two ears on the sides, the face, a cap of dark hair over the back, a small nose.
    facing: Manim radians (PI/2 = up on screen)."""
    d = np.array([math.cos(facing), math.sin(facing), 0.0])
    n = np.array([-d[1], d[0], 0.0])  # to the head's left
    o = P(*c)
    ears = VGroup(*[Ellipse(width=px(r * 0.26), height=px(r * 0.5), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5)).rotate(facing - PI / 2).move_to(o + n * px(r * 0.98) * s)
                    for s in (1, -1)])
    face = Circle(radius=px(r), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)).move_to(o)
    cap = Ellipse(width=px(r * 2.1), height=px(r * 1.75)).rotate(facing - PI / 2).move_to(o - d * px(r * 0.5))
    hair = Intersection(Circle(radius=px(r * 0.97)).move_to(o), cap, fill_color=INK, fill_opacity=1, stroke_width=0)
    nose = Ellipse(width=px(r * 0.24), height=px(r * 0.2), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4)).rotate(facing - PI / 2).move_to(o + d * px(r * 1.0))
    return VGroup(ears, face, hair, nose)


def ear_points(c: tuple, r: float, facing: float = PI / 2) -> tuple:
    """Remotion px of the left and right ear of top_head(c, r, facing)."""
    d = (math.cos(facing), -math.sin(facing))  # Remotion: y down
    n = (d[1], -d[0])
    return ((c[0] + n[0] * r, c[1] + n[1] * r), (c[0] - n[0] * r, c[1] - n[1] * r))


def ear_m(cx: float, cy: float, s: float = 1.0, fill: str | None = None) -> VGroup:
    """A side-view ear (as noise_cancelling's, Remotion px centre, s = scale of a ~180 px tall ear): rim, inner fold,
    the canal's opening."""
    pts = [(0, -90), (30, -78), (42, -50), (42, -10), (30, 35), (14, 78), (-6, 90), (-20, 72), (-22, 30), (-24, -20),
           (-24, -60), (-14, -84), (0, -90)]
    rim = VMobject(fill_color=fill or mix(SKIN, INK, 0.08), fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(max(3.0, 2.4 * s)))
    rim.set_points_smoothly([P(cx + s * x, cy + s * y) for x, y in pts])
    fold = VMobject(stroke_color=mix(SKIN, INK, 0.55), stroke_width=sw(max(2.5, 2.2 * s)))
    fold.set_points_smoothly([P(cx + s * x, cy + s * y) for x, y in ((-8, -62), (16, -52), (24, -18), (16, 22), (2, 40))])
    hole = Ellipse(width=px(16 * s), height=px(24 * s), fill_color=INK, fill_opacity=1, stroke_width=0
                   ).move_to(P(cx - 6 * s, cy + 4 * s))
    return VGroup(rim, fold, hole)


def profile_head(c: tuple, r: float) -> VGroup:
    """A head in profile facing right (eyes closed): skull, hair over the top and back, nose, ear, a closed eye, neck."""
    cx, cy = c
    neck = rrect(cx - 0.32 * r, cy + 0.7 * r, cx + 0.22 * r, cy + 1.25 * r, SKIN, INK, line_px=5, radius_px=8)
    skull = Circle(radius=px(r), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)).move_to(P(cx, cy))
    hair = AnnularSector(inner_radius=0, outer_radius=px(r * 0.98), angle=0.95 * PI, start_angle=0.28 * PI,
                         fill_color=INK, fill_opacity=1, stroke_width=0).shift(P(cx, cy))
    nose = poly([(cx + 0.9 * r, cy - 0.12 * r), (cx + 1.16 * r, cy + 0.2 * r), (cx + 0.92 * r, cy + 0.26 * r)], SKIN,
                INK, line_px=5)
    eye = Arc(radius=px(0.13 * r), start_angle=PI * 1.1, angle=PI * 0.8, stroke_color=INK, stroke_width=sw(5)
              ).move_to(P(cx + 0.55 * r, cy - 0.04 * r))
    mouth = Line(P(cx + 0.66 * r, cy + 0.52 * r), P(cx + 0.86 * r, cy + 0.5 * r), stroke_color=INK, stroke_width=sw(4))
    ear = ear_m(cx - 0.08 * r, cy + 0.06 * r, s=0.6 * r / 180)
    return VGroup(neck, skull, hair, nose, eye, mouth, ear)


def speaker_m(c: tuple, s: float = 1.0) -> VGroup:
    """A small loudspeaker facing right."""
    x, y = c
    box = rrect(x - 34 * s, y - 26 * s, x - 6 * s, y + 26 * s, INK, INK, line_px=4, radius_px=6)
    cone = poly([(x - 8 * s, y - 24 * s), (x + 30 * s, y - 50 * s), (x + 30 * s, y + 50 * s), (x - 8 * s, y + 24 * s)],
                DIM, INK, line_px=4)
    return VGroup(box, cone)


def snap_hand(c: tuple) -> VGroup:
    """A hand that snaps its fingers (a fist with the thumb up and three spark strokes)."""
    x, y = c
    palm = rrect(x - 46, y - 30, x + 40, y + 52, SKIN, INK, line_px=5, radius_px=26)
    thumb = rrect(x - 6, y - 66, x + 22, y - 10, SKIN, INK, line_px=5, radius_px=14).rotate(-0.35)
    finger = Arc(radius=px(20), start_angle=PI * 0.1, angle=PI * 0.9, stroke_color=INK, stroke_width=sw(4)
                 ).move_to(P(x - 18, y - 8))
    sleeve = rrect(x - 40, y + 46, x + 34, y + 120, MINT, INK, line_px=5, radius_px=10)
    sparks = VGroup(*[Line(P(x + 36 + 22 * math.cos(a), y - 64 - 22 * math.sin(a)),
                           P(x + 36 + 46 * math.cos(a), y - 64 - 46 * math.sin(a)), stroke_color=YELLOW_INK,
                           stroke_width=sw(6)) for a in (0.2, 0.9, 1.6)])
    return VGroup(sleeve, palm, finger, thumb, sparks)


def eq_pair(c: tuple) -> VGroup:
    """Two small cards: '=' in teal (same time at both ears) and '=' in pink (same loudness)."""
    x, y = c
    a = chip("=", PANEL, TEAL, size=34, weight=900, line=TEAL, pad=(16, 2), radius=14).move_to(P(x - 34, y))
    b = chip("=", PANEL, PINK_INK, size=34, weight=900, line=PINK, pad=(16, 2), radius=14).move_to(P(x + 34, y))
    return VGroup(a, b)


def rope_m(c: tuple, w: float = 150) -> VGroup:
    """A rope toy: a thick cord with a knot at each end."""
    x, y = c
    cord = curve([(x - w / 2, y + 8), (x - w / 4, y - 14), (x, y + 6), (x + w / 4, y - 12), (x + w / 2, y + 6)], ROPE, 18)
    edge = curve([(x - w / 2, y + 8), (x - w / 4, y - 14), (x, y + 6), (x + w / 4, y - 12), (x + w / 2, y + 6)], INK, 26)
    knots = VGroup(*[Circle(radius=px(17), fill_color=ROPE, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)
                            ).move_to(P(xx, yy)) for xx, yy in ((x - w / 2, y + 8), (x + w / 2, y + 6))])
    return VGroup(edge, cord, knots)


def dog_body(x: float) -> VGroup:
    """A dog sitting, seen from the front, without the head: body, chest patch, front legs, paws."""
    y = DOG_HEAD_Y
    body = ell((x, y + 265), 260, 330, FUR)
    chest = ell((x, y + 220), 120, 170, MUZZLE, None)
    legs = VGroup(*[rrect(x + dx - 28, y + 320, x + dx + 28, y + 440, FUR, INK, line_px=5, radius_px=24)
                    for dx in (-52, 52)])
    paws = VGroup(*[ell((x + dx, y + 442), 76, 34, MUZZLE) for dx in (-52, 52)])
    return VGroup(body, chest, legs, paws)


def dog_head(x: float, tilt: float = 0.0) -> VGroup:
    """The dog's head seen from the front (floppy ears, muzzle, nose, eyes), turned by tilt radians about the neck
    (+: the dog's head leans to the viewer's left, its own right)."""
    y = DOG_HEAD_Y
    ears = VGroup(ell((x - 108, y + 10), 74, 160, FUR_DARK, ang=-0.32), ell((x + 108, y + 10), 74, 160, FUR_DARK, ang=0.32))
    head = Circle(radius=px(108), fill_color=FUR, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)).move_to(P(x, y))
    muzzle = ell((x, y + 52), 136, 92, MUZZLE, INK, 4)
    nose = ell((x, y + 24), 46, 30, INK, None)
    mouth = VGroup(Line(P(x, y + 38), P(x, y + 62), stroke_color=INK, stroke_width=sw(4)),
                   Arc(radius=px(18), start_angle=PI * 1.05, angle=PI * 0.9, stroke_color=INK, stroke_width=sw(4)
                       ).move_to(P(x - 16, y + 70)),
                   Arc(radius=px(18), start_angle=PI * 1.05, angle=PI * 0.9, stroke_color=INK, stroke_width=sw(4)
                       ).move_to(P(x + 16, y + 70)))
    eyes = VGroup(*[VGroup(Circle(radius=px(14), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(x + dx, y - 22)),
                           Circle(radius=px(4.5), fill_color=PANEL, fill_opacity=1, stroke_width=0
                                  ).move_to(P(x + dx + 5, y - 27))) for dx in (-42, 42)])
    brows = VGroup(*[Arc(radius=px(16), start_angle=PI * 0.25, angle=PI * 0.5, stroke_color=FUR_DARK,
                         stroke_width=sw(5)).move_to(P(x + dx, y - 50)) for dx in (-42, 42)])
    g = VGroup(ears, head, muzzle, nose, mouth, eyes, brows)
    if tilt:
        g.rotate(tilt, about_point=P(x, y + 96))
    return g


# ---------------------------------------------------------------- moving sound
class Ripples(VGroup):
    """Arcs that leave a source and grow (a sound spreading), redrawn every frame from the scene clock.
    alpha (a ValueTracker) fades the whole set."""

    def __init__(self, scene, src: tuple, aim: float, spread: float, r0: float, r1: float, n: int = 4,
                 speed: float = 0.45, width: float = 6.0, color: str = INK, z: float = 2):
        super().__init__()
        self.scene_, self.src, self.aim, self.spread = scene, src, aim, spread
        self.r0, self.r1, self.n, self.speed, self.w, self.col = r0, r1, n, speed, width, color
        self.alpha = ValueTracker(1.0)
        self.z = z
        self.add(*self._arcs())
        self.set_z_index(z)
        self.add_updater(lambda m: m.rebuild())

    def _arcs(self) -> list:
        t, a0 = self.scene_.tt, self.alpha.get_value()
        out = []
        for i in range(self.n):
            p = (t * self.speed + i / self.n) % 1.0
            r = self.r0 + (self.r1 - self.r0) * p
            a = a0 * min(1.0, p / 0.12) * (1.0 - max(0.0, (p - 0.7) / 0.3))
            out.append(Arc(radius=px(r), start_angle=self.aim - self.spread / 2, angle=self.spread,
                           arc_center=P(*self.src), stroke_color=self.col, stroke_width=sw(self.w),
                           stroke_opacity=max(0.0, a)))
        return out

    def rebuild(self):
        for old, new in zip(self.submobjects, self._arcs()):
            old.become(new)
        self.set_z_index(self.z)
        return self


# ---------------------------------------------------------------- the scene
class SoundDirection(KitScene):
    SHORT = "sound_direction"
    BEATS = ["hook", "time", "level", "cone", "pinna", "molds", "dogs", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.tt = 0.0  # a clock for the drawings that move by themselves
        clk = Mobject()
        clk.add_updater(lambda m, dt: setattr(self, "tt", self.tt + dt))
        self.add(clk)
        self.run_beats(self.BEATS)

    # ---- helpers (show / set_src / clear / cut_to as in tickle_self)
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end", keep: bool = True):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)
        if keep:
            self.on += list(mobs)

    def set_src(self, t: float, text: str | None, y: float = 1155, now: bool = False):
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

    def take(self, *mobs):
        """Forget drawings that were faded out by hand."""
        self.drop(*mobs)
        self.on = [m for m in self.on if all(m is not x for x in mobs)]

    def ring(self, c: tuple, r: float, color: str, width: float = 8) -> Circle:
        return Circle(radius=px(r), stroke_color=color, stroke_width=sw(width), fill_opacity=0).move_to(P(*c)).set_z_index(8)

    # ---- frame 0 (the thumbnail, the takeaway's picture and the loop's last picture)
    def hook_picture(self) -> dict:
        head = top_head(HOOK_HEAD, HOOK_R)
        hand = snap_hand(HAND_AT)
        aim = angle_to(HAND_AT, HOOK_HEAD)
        rip = Ripples(self, (HAND_AT[0] + 40, HAND_AT[1] - 40), aim, 1.1, 60, 360, n=4, speed=0.5, width=6)
        a = np.array(P(*HOOK_HEAD)) + np.array([math.cos(aim + PI), math.sin(aim + PI), 0]) * px(HOOK_R * 1.15)
        b = np.array(P(*HAND_AT)) + np.array([math.cos(aim), math.sin(aim), 0]) * px(95)
        arrow = Arrow(a, b, buff=0, stroke_width=sw(10), color=INK, max_tip_length_to_length_ratio=0.2,
                      max_stroke_width_to_length_ratio=20).set_z_index(9)
        return dict(head=head, hand=hand, rip=rip, arrow=arrow)

    @staticmethod
    def hook_list(f: dict) -> list:
        return [f["rip"], f["head"], f["hand"], f["arrow"]]

    def frame0(self) -> list:
        t = two_lines(W_HOOK1, W_HOOK2, size1=70, size2=70, y1=214, y2=300, fit=840).shift(LEFT * px(540 - CX))
        self.f0 = self.hook_picture()
        return self.hook_list(self.f0) + [t]

    # ---- the top view shared by time and level
    def top_view(self):
        head = top_head(TOP_HEAD, TOP_R)
        spk = speaker_m(SPK_AT)
        self.ears = ear_points(TOP_HEAD, TOP_R)
        self.put(head, spk)
        self.top = dict(head=head, spk=spk)

    # ---- beats
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.wait(1 / config.frame_rate)
        self.on += parts
        f = self.f0
        self.play_at(T.word(k, "չրխկացնի"), Indicate(f["hand"], color=YELLOW_INK, scale_factor=1.12), run_time=0.5,
                     what="snap", sfx="click")
        self.play_at(T.word(k, "ցույց"), pop(f["arrow"], 1.12), run_time=0.5, what="point", sfx="swish")
        card_ = rrect(670, 400, 910, 650, PANEL, INK, radius_px=26)
        mini = profile_head((780, 585), 48)
        src = dot(16, INK).move_to(P(780, 452))
        arr = Arrow(P(780, 472), P(780, 520), buff=0, stroke_width=sw(6), color=INK, max_tip_length_to_length_ratio=0.4)
        q = lab("?", size=56, color=INK, weight=900).move_to(P(850, 470))
        up = lab(L_UP, size=26, color=DIM, weight=750).move_to(P(712, 452))
        self.show(T.word(k, "վերևից"), VGroup(card_, mini, src, arr, q, up), scale=0.85, what="from above", sfx="pop",
                  sfx_when="start")
        ears = ear_points(HOOK_HEAD, HOOK_R)
        rings = VGroup(*[self.ring(e, 34, YELLOW_INK, 8) for e in ears])
        self.show(T.word(k, "երկու"), rings, scale=0.5, what="two ears", sfx="ding", sfx_when="end")

    def time(self):
        T, k = self.T, "time"
        self.cut_to(T.word(k, "Առաջին"), self.top_view, src=SRC_TIME, what="to top view")
        le, re_ = self.ears
        aim = 0.0
        wr = ValueTracker(0.0)
        wave = always_redraw(lambda: Arc(radius=px(max(wr.get_value(), 1)), start_angle=aim - 0.62, angle=1.24,
                                         arc_center=P(SPK_AT[0] + 30, SPK_AT[1]), stroke_color=INK,
                                         stroke_width=sw(8)).set_z_index(1))
        self.add(wave)
        self.on.append(wave)
        strip = Line(P(STRIP_X0 - 70, STRIP_Y), P(STRIP_X0 + GAP_PX + 90, STRIP_Y), stroke_color=DIM, stroke_width=sw(5))
        s_lab = VGroup(lab(L_TIME, size=26, color=DIM, weight=750).move_to(P(STRIP_X0 + GAP_PX + 10, STRIP_Y - 34)),
                       Arrow(P(STRIP_X0 + GAP_PX + 70, STRIP_Y - 34), P(STRIP_X0 + GAP_PX + 110, STRIP_Y - 34), buff=0,
                             stroke_width=sw(4), color=DIM, max_tip_length_to_length_ratio=0.45))
        self.show(T.word(k, "ժամանակն"), strip, s_lab, run_time=0.4, what="time strip")
        d_l = le[0] - (SPK_AT[0] + 30)
        d_r = re_[0] - (SPK_AT[0] + 30)
        self.play_at(T.word(k, "ձախից"), wr.animate.set_value(d_l), run_time=1.0, rate_func=linear, what="wave to left")

        def mark(x, text):
            tick = Line(P(x, STRIP_Y - 22), P(x, STRIP_Y + 22), stroke_color=TEAL, stroke_width=sw(9))
            t_ = lab(text, size=28, color=TEAL, weight=850).move_to(P(x, STRIP_Y + 46))
            return VGroup(tick, t_)

        ring_l, ring_r = self.ring(le, 40, TEAL, 9), self.ring(re_, 40, TEAL, 9)
        m_l, m_r = mark(STRIP_X0, L_LEFT), mark(STRIP_X0 + GAP_PX, L_RIGHT)
        self.play(FadeIn(ring_l, scale=0.5), FadeIn(m_l, shift=UP * px(10)), run_time=0.25)
        self.sfx("tick")
        self.play(wr.animate.set_value(d_r), run_time=1.1, rate_func=linear)
        self.play(FadeIn(ring_r, scale=0.5), FadeIn(m_r, shift=UP * px(10)), run_time=0.25)
        self.sfx("tick")
        self.play(wr.animate.set_value(d_r + 300), run_time=0.6, rate_func=linear)
        self.take(wave)
        self.on += [ring_l, ring_r, m_l, m_r]
        gap = DoubleArrow(P(STRIP_X0, STRIP_Y + 92), P(STRIP_X0 + GAP_PX, STRIP_Y + 92), buff=0, stroke_width=sw(6),
                          color=TEAL, tip_length=px(22), max_tip_length_to_length_ratio=0.1).set_z_index(6)
        self.show(T.word(k, "Ուշացումն"), gap, run_time=0.4, what="gap")
        c700 = chip(W_700, PANEL, INK, size=30, weight=850, line=TEAL, pad=(18, 8), radius=18).move_to(
            P(STRIP_X0 + GAP_PX / 2, STRIP_Y + 140))
        c700.set_z_index(Z_TEXT)
        self.show(T.word(k, "700"), c700, scale=0.85, what="700", sfx="ding")
        # 15 microseconds at the strip's scale: 9 px
        tiny_x = STRIP_X0 - 110
        tiny = VGroup(*[Line(P(tiny_x + dx, 560 - 20), P(tiny_x + dx, 560 + 20), stroke_color=TEAL, stroke_width=sw(4))
                        for dx in (0, 9)])
        lens = Circle(radius=px(46), stroke_color=INK, stroke_width=sw(5), fill_color=PANEL, fill_opacity=1
                      ).move_to(P(tiny_x + 4, 560))
        handle = Line(P(tiny_x + 36, 594), P(tiny_x + 70, 630), stroke_color=INK, stroke_width=sw(10))
        c1020 = chip(W_1020, PANEL, TEAL, size=28, weight=850, line=TEAL, pad=(14, 6), radius=16).move_to(
            P(tiny_x + 8, 470))
        self.show(T.word(k, "10-20"), VGroup(lens, handle, tiny.set_z_index(Z_TEXT - 3)), c1020, scale=0.8,
                  what="10-20", sfx="pluck2")

    def level(self):
        T, k = self.T, "level"
        olds = [m for m in self.on if all(m is not x for x in self.top.values())]
        self.play_at(T.word(k, "Երկրորդ"), *[FadeOut(m) for m in olds], run_time=0.35, what="clear time")
        self.take(*olds)
        self.set_src(self.now, SRC_LEVEL)
        le, re_ = self.ears
        aim = 0.0
        self.rip = Ripples(self, (SPK_AT[0] + 34, SPK_AT[1]), aim, 1.2, 40, 420, n=5, speed=0.5, width=6)
        self.put(self.rip)
        lv_l, lv_r = ValueTracker(0.0), ValueTracker(0.0)

        def bar(x, v, name):
            def make():
                h = max(4.0, BAR_MAX * v.get_value())
                b = rrect(x - 34, BAR_BASE - h, x + 34, BAR_BASE, PINK, INK, line_px=5, radius_px=8)
                return b.set_z_index(5)
            return always_redraw(make), lab(name, size=26, color=INK, weight=750).move_to(P(x, BAR_BASE + 22))

        b_l, n_l = bar(le[0], lv_l, L_LEFT)
        b_r, n_r = bar(re_[0], lv_r, L_RIGHT)
        base = Line(P(le[0] - 70, BAR_BASE), P(re_[0] + 70, BAR_BASE), stroke_color=INK, stroke_width=sw(4))
        name = lab(L_LOUD, size=28, color=PINK_INK, weight=850).move_to(P(CX, BAR_BASE - 60))
        self.put(b_l, b_r)
        self.play_at(T.word(k, "ուժգնությունն"), FadeIn(base), FadeIn(n_l), FadeIn(n_r), FadeIn(name),
                     lv_l.animate.set_value(0.9), lv_r.animate.set_value(0.9), run_time=0.6, what="bars", sfx="pluck1")
        self.on += [base, n_l, n_r, name]
        x0 = TOP_HEAD[0]
        shadow = poly([(x0, TOP_HEAD[1] - TOP_R), (930, TOP_HEAD[1] - TOP_R - 60), (930, TOP_HEAD[1] + TOP_R + 60),
                       (x0, TOP_HEAD[1] + TOP_R)], SHADOW, None, opacity=0.0).set_z_index(-1)
        self.put(shadow)
        self.play_at(T.word(k, "ստվեր"), shadow.animate.set_fill(opacity=0.9), run_time=0.6, what="shadow")
        self.play_at(T.word(k, "թույլ"), lv_r.animate.set_value(0.35), run_time=0.5, what="weak", sfx="pluck2")
        c_hi = chip(L_HIGH, PANEL, INK, size=32, weight=850, line=INK, pad=(18, 8), radius=18).move_to(P(330, 440))
        hi = Ripples(self, (SPK_AT[0] + 34, SPK_AT[1]), aim, 1.2, 40, 420, n=10, speed=0.9, width=4)
        hi.alpha.set_value(0.0)
        self.put(hi)
        self.play_at(T.word(k, "զիլ"), FadeIn(c_hi, scale=0.85), self.rip.alpha.animate.set_value(0.0),
                     hi.alpha.animate.set_value(1.0), shadow.animate.set_fill(opacity=1.0), run_time=0.45, what="high")
        self.on.append(c_hi)
        c_lo = chip(L_LOW, PANEL, INK, size=32, weight=850, line=INK, pad=(18, 8), radius=18).move_to(P(330, 440))
        lo = Ripples(self, (SPK_AT[0] + 34, SPK_AT[1]), aim, 4.6, 60, 720, n=3, speed=0.22, width=8)
        lo.alpha.set_value(0.0)
        self.put(lo)
        self.play_at(T.word(k, "Բամբ"), FadeOut(c_hi), FadeIn(c_lo, scale=0.85), hi.alpha.animate.set_value(0.0),
                     lo.alpha.animate.set_value(1.0), run_time=0.45, what="low")
        self.take(c_hi)
        self.on.append(c_lo)
        self.play_at(T.word(k, "շրջանցում"), shadow.animate.set_fill(opacity=0.15), lv_r.animate.set_value(0.82),
                     run_time=0.9, what="bends", sfx="pluck3")
        arr = Arrow(P(470, 440), P(560, 440), buff=0, stroke_width=sw(6), color=INK, max_tip_length_to_length_ratio=0.3)
        c_t = chip(L_TIME, TEAL, PANEL, size=32, weight=850, line=None, pad=(18, 8), radius=18).move_to(P(660, 440))
        self.show(T.word(k, "ժամանակի"), arr, c_t, scale=0.85, what="time wins", sfx="ding")

    def cone(self):
        T, k = self.T, "cone"
        hc = PROF_HEAD

        def build():
            head = profile_head(hc, PROF_R)
            orbit = DashedVMobject(Circle(radius=px(300), stroke_color=DIM, stroke_width=sw(4)).move_to(P(*hc)),
                                   num_dashes=60)
            self.put(orbit, head)

        self.cut_to(T.word(k, "Բայց"), build, what="to profile")
        spots = {"առջևից": ((hc[0] + 300, hc[1]), (hc[0] + 300, hc[1] + 92), L_FRONT, (hc[0] + 300, hc[1] - 62)),
                 "հետևից": ((hc[0] - 300, hc[1]), (hc[0] - 300, hc[1] + 92), L_BACK, (hc[0] - 300, hc[1] - 62)),
                 "վերևից": ((hc[0], hc[1] - 300), (hc[0] + 150, hc[1] - 300), L_UP, (hc[0] - 110, hc[1] - 300))}
        self.eqs = []
        for i, (word, (at, eq_at, name, name_at)) in enumerate(spots.items()):
            s = speaker_m(at, 0.75).rotate(angle_to(at, hc), about_point=P(*at))
            nm = lab(name, size=30, color=INK, weight=850).move_to(P(*name_at))
            self.show(T.word(k, word), s, nm, scale=0.6, what=f"source {name}", sfx=f"pluck{i + 1}", sfx_when="start")
            self.eqs.append((eq_at, s))
        eqs = VGroup(*[eq_pair(a) for a, _ in self.eqs])
        self.show(T.word(k, "միաժամանակ"), eqs, scale=0.7, what="equal", sfx="ding")
        self.play_at(T.word(k, "լռում"), *[Indicate(e, scale_factor=1.15, color=INK) for e in eqs], run_time=0.6,
                     what="silent")
        ear_at = (hc[0] - 0.08 * PROF_R - 6, hc[1] + 0.06 * PROF_R)
        disc = Circle(radius=px(40), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        q = lab("?", size=56, color=INK, weight=900)
        qq = VGroup(disc, q).move_to(P(ear_at[0] + 70, ear_at[1] - 70)).set_z_index(Z_TEXT)
        self.show(T.word(k, "Ի՞նչն"), qq, scale=0.5, what="what helps", sfx="pop", sfx_when="start")

    def pinna(self):
        T, k = self.T, "pinna"
        th = ValueTracker(math.radians(25))

        def src_pos():
            a = th.get_value()
            return (EAR_C[0] + 300 * math.cos(a), EAR_C[1] - 300 * math.sin(a))

        def build():
            self.ear = ear_m(*EAR_C, s=EAR_S)
            self.put(self.ear)

        self.cut_to(T.word(k, "Ականջի"), build, what="to ear", sfx="whoosh")
        src = always_redraw(lambda: VGroup(dot(22, PANEL, INK, sw(5)), dot(9, INK)).move_to(P(*src_pos())).set_z_index(9))
        direct = always_redraw(lambda: Line(P(*src_pos()), P(*CANAL), stroke_color=INK, stroke_width=sw(5)).set_z_index(4))
        bounce = always_redraw(lambda: VGroup(
            DashedLine(P(*src_pos()), P(*REFLECT), dash_length=px(14), stroke_color=YELLOW_INK, stroke_width=sw(6)),
            DashedLine(P(*REFLECT), P(*CANAL), dash_length=px(14), stroke_color=YELLOW_INK, stroke_width=sw(6))
        ).set_z_index(5))
        self.show(T.word(k, "ծալքերից"), src, direct, run_time=0.4, what="ray")
        self.show(T.word(k, "արտացոլվում"), bounce, run_time=0.4, what="bounce", sfx="tick", sfx_when="start")
        x0, y0, x1, y1 = CARD_SP
        card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=24)
        sch = tag(L_SCHEMA, size=22).move_to(P(x0 + 66, y0 + 26))
        fl = VGroup(lab(L_FREQ, size=24, color=DIM, weight=750).move_to(P(x1 - 160, y1 - 22)),
                    Arrow(P(x1 - 90, y1 - 22), P(x1 - 50, y1 - 22), buff=0, stroke_width=sw(4), color=DIM,
                          max_tip_length_to_length_ratio=0.45))
        px0, px1, base = x0 + 60, x1 - 40, y0 + 80

        def notch_x():
            a = th.get_value()  # 70 degrees (up) -> high pitch, -55 (down) -> lower
            u = (a - math.radians(-55)) / math.radians(125)
            return px0 + 120 + u * (px1 - px0 - 220)

        def spectrum():
            nx = notch_x()
            pts = []
            for i in range(61):
                x = px0 + (px1 - px0) * i / 60
                y = base - 26 * math.sin(PI * (x - px0) / (px1 - px0)) + 58 * math.exp(-((x - nx) / 34) ** 2)
                pts.append((x, y))
            line = curve(pts, INK, 6)
            mark = dot(12, YELLOW, INK, sw(4)).move_to(P(nx, base + 58 - 26 * math.sin(PI * (nx - px0) / (px1 - px0))))
            return VGroup(line, mark).set_z_index(6)

        spec = always_redraw(spectrum)
        self.show(T.word(k, "հաճախություններ"), card_, sch, fl, spec, run_time=0.5, what="spectrum", sfx="pluck1")
        self.play_at(T.word(k, "Ամեն"), th.animate.set_value(math.radians(70)), run_time=0.9, what="source up")
        self.play(th.animate.set_value(math.radians(-55)), run_time=1.8, rate_func=rate_functions.ease_in_out_sine)
        self.play(th.animate.set_value(math.radians(25)), run_time=0.9)
        glow = self.ring((EAR_C[0] + 10, EAR_C[1]), 250, YELLOW_INK, 8)
        self.show(T.word(k, "Ուղեղդ"), glow, scale=0.9, what="learned", sfx="chime")
        face = ValueTracker(PI / 2)
        fr = (CX, 380)

        def build2():
            head = always_redraw(lambda: top_head((CX, 760), 150, face.get_value()))
            rp = Ripples(self, (fr[0], fr[1] + 20), -PI / 2, 1.0, 30, 300, n=4, speed=0.5, width=6)
            spk = speaker_m(fr, 0.8).rotate(-PI / 2, about_point=P(*fr))
            self.put(rp, head, spk)

        self.cut_to(T.word(k, "Իսկ"), build2, what="to head turn")
        self.play_at(T.word(k, "գլուխդ"), face.animate.set_value(PI / 2 + 0.35), run_time=0.5, what="turn left")
        self.play(face.animate.set_value(PI / 2 - 0.35), run_time=0.7)
        self.play(face.animate.set_value(PI / 2), run_time=0.4)

    def molds(self):
        T, k = self.T, "molds"
        s = EAR_S
        cx, cy = EAR_C

        def build():
            self.ear = ear_m(cx, cy, s=s)
            self.put(self.ear)

        self.cut_to(T.word(k, "Մի"), build, src=SRC_MOLDS, what="to ear again")
        blob = VMobject(fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        bpts = [(-14, -36), (12, -40), (24, -12), (16, 26), (-6, 38), (-20, 14), (-14, -36)]
        blob.set_points_smoothly([P(cx + s * x, cy + s * y) for x, y in bpts])
        blob.set_z_index(6)
        blob.shift(RIGHT * px(520))
        self.add(blob)
        self.on.append(blob)
        self.play_at(T.word(k, "կաղապարներ"), blob.animate.shift(LEFT * px(520)), run_time=0.6, what="mould in",
                     sfx="thud", sfx_when="end")
        rx = 560

        def row(y, text):
            t_ = lab(text, size=36, color=INK, weight=850)
            t_.move_to(P(rx, y)).align_to(P(rx, y), LEFT)
            return t_

        r1, r2 = row(560, L_LR), row(680, L_UD)
        ok1 = check_mark(60, TEAL, 12).move_to(P(870, 560)).set_z_index(Z_TEXT)
        bad2 = cross_mark(48, INK, 11).move_to(P(870, 680)).set_z_index(Z_TEXT)
        self.show(T.word(k, "Ձախն"), r1, ok1, run_time=0.4, what="lr ok", sfx="ding", sfx_when="end")
        self.show(T.word(k, "վերևն"), r2, bad2, run_time=0.4, what="ud bad", sfx="thud", sfx_when="end")
        wl = lab(L_WEEKS, size=28, color=DIM, weight=750)
        wl.move_to(P(rx, 800)).align_to(P(rx, 800), LEFT)
        boxes = VGroup(*[rrect(rx + 54 * i, 830, rx + 54 * i + 44, 874, PANEL, INK, line_px=4, radius_px=8)
                         for i in range(6)])
        fills = VGroup(*[rrect(rx + 54 * i, 830, rx + 54 * i + 44, 874, MINT, INK, line_px=4, radius_px=8)
                         for i in range(6)])
        self.show(T.word(k, "շաբաթում") - 0.3, wl, boxes, run_time=0.3, what="weeks")
        self.play(LaggedStart(*[FadeIn(f) for f in fills], lag_ratio=0.5), run_time=1.0)
        self.on += list(fills)
        ok2 = check_mark(60, TEAL, 12).move_to(P(870, 680)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "սովորեց"), FadeOut(bad2), FadeIn(ok2, scale=0.5), run_time=0.4, what="relearned",
                     sfx="chime")
        self.take(bad2)
        self.on.append(ok2)
        self.play_at(T.word(k, "հանեցին"), blob.animate.shift(RIGHT * px(520)).set_opacity(0), run_time=0.6,
                     what="mould out", sfx="swish")
        self.take(blob)
        self.play_at(T.word(k, "անմիջապես"), pop(ok1, 1.25), pop(ok2, 1.25), run_time=0.5, what="both ok", sfx="ding")

    def dogs(self):
        T, k = self.T, "dogs"
        tilt, dx = ValueTracker(0.0), ValueTracker(0.0)

        def build():
            body = always_redraw(lambda: dog_body(DOG_X + dx.get_value()))
            head = always_redraw(lambda: dog_head(DOG_X + dx.get_value(), tilt.get_value()))
            self.owner = Person(300, face="talk").place(P(800, 1095))
            self.put(body, head, self.owner)

        self.cut_to(T.word(k, "Իսկ"), build, src=SRC_DOGS, what="to dog")
        self.play_at(T.word(k, "թեքում"), tilt.animate.set_value(0.34), run_time=0.45, what="tilt", sfx="pop")
        self.play(tilt.animate.set_value(0.0), run_time=0.45)
        bub = speech_bubble(610, 410, 910, 510, tip=(800, 700))
        say = lab(L_BRING, size=34, color=INK, weight=850).move_to(P(760, 460))
        rope = rope_m((760, 560), 140)
        self.show(T.word(k, "խնդրում"), bub, say, run_time=0.4, what="ask")
        self.show(T.word(k, "խաղալիքներից"), rope, scale=0.7, what="rope")
        self.play_at(T.word(k, "Խաղալիքների"), FadeOut(self.owner), FadeOut(bub), FadeOut(say), FadeOut(rope),
                     dx.animate.set_value(-210), run_time=0.6, what="make room")
        self.take(self.owner, bub, say, rope)
        self.play_at(T.word(k, "թեքում", 1), tilt.animate.set_value(0.34), run_time=0.45, what="tilt 2")
        base_y, k_px = 1060, 6.0

        def vbar(x, v, fill, name):
            h = max(6.0, v * k_px)
            b = rrect(x - 50, base_y - h, x + 50, base_y, fill, INK, line_px=5, radius_px=8)
            val = lab(f"{v}%", size=40, color=INK, weight=900).move_to(P(x, base_y - h - 34))
            nm = lab(name, size=24, color=INK, weight=750).move_to(P(x, base_y + 24))
            return VGroup(b, val, nm)

        b1, b2 = vbar(640, 43, YELLOW, L_GIFTED), vbar(840, 2, FAINT, L_OTHERS)
        line_ = Line(P(560, base_y), P(910, base_y), stroke_color=INK, stroke_width=sw(4))
        self.play_at(T.word(k, "43"), FadeIn(line_), GrowFromEdge(b1[0], DOWN), FadeIn(b1[1:]), run_time=0.6,
                     what="43", sfx="pluck3")
        self.play_at(T.word(k, "2%"), GrowFromEdge(b2[0], DOWN), FadeIn(b2[1:]), tilt.animate.set_value(0.0),
                     run_time=0.5, what="2", sfx="pluck1")
        self.on += [line_, b1, b2]
        owner = Person(250, face="talk").place(P(170, 1095))
        self.play_at(T.word(k, "Ամեն"), FadeOut(line_), FadeOut(b1), FadeOut(b2), dx.animate.set_value(60),
                     FadeIn(owner), run_time=0.6, what="owner left")
        self.take(line_, b1, b2)
        self.on.append(owner)
        self.play_at(T.word(k, "նույն"), tilt.animate.set_value(0.34), run_time=0.45, what="same side 1", sfx="pop")
        owner2 = Person(250, face="talk").place(P(860, 1095))
        self.play_at(T.word(k, "ինչ", 1), FadeOut(owner), FadeIn(owner2), tilt.animate.set_value(0.0), run_time=0.6,
                     what="owner right")
        self.take(owner)
        self.on.append(owner2)
        self.play_at(T.word(k, "տերը"), tilt.animate.set_value(0.34), run_time=0.45, what="same side 2", sfx="pop")
        hx = DOG_X + 60
        tb = thought_bubble(hx - 330, 370, hx - 40, 500, tail=[(hx - 70, 525, 14), (hx - 40, 548, 9)])
        tb_rope = rope_m((hx - 185, 435), 150)
        self.show(T.word(k, "իմաստը"), tb, tb_rope, scale=0.8, what="meaning", sfx="chime")
        hyp = tag(L_HYP, size=34).move_to(P(hx - 185, 590)).rotate(0.08)
        self.show(T.word(k, "վարկած"), hyp, scale=1.4, what="hypothesis", sfx="thud", sfx_when="end")

    def takeaway(self):
        T, k = self.T, "takeaway"
        top = two_lines(W_TAKE1, W_TAKE2, size1=66, size2=66, y1=214, y2=300, fit=840).shift(LEFT * px(540 - CX))

        def build():
            f = self.hook_picture()
            self.put(*self.hook_list(f))

        self.cut_to(T.word(k, "Ամեն"), build, what="back", sfx=None)
        self.show(T.word(k, "ուղեղդ"), top, shift=DOWN * px(14), run_time=0.45, what="takeaway", sfx="chime",
                  sfx_when="end")

        def to_frame0():
            self.clear()
            self.set_src(0, None, now=True)
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
