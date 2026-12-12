"""Own voice Short (03_shorts/own_voice), redrawn in Manim from the Remotion draft v7 (render/src/series/OwnVoice.tsx;
DECISIONS #65). Frame 0: the question «Իսկապե՞ս այսպես եմ խոսում», a phone playing a voice memo and a listener's face.
The face cringes («ըխք, էս ինչ ա ձենս»), friends nod at «մյուսները». Then one continuous diagram for four beats: a head in
profile (skin, hair, an eye that blinks, a mouth that talks) with the two paths of the voice (teal through the air round
to the ear, pink through the skull), a frequency chart where the bones add bass, a microphone that hears only the air,
and a hand that plugs the ear while a "try it now" ring counts the pause. Then the two bubbles (what you hear, what the
others hear), the attractiveness study (voice cards, one flips to «քո ձայնը», star ratings), the surprise (expected
voice ≠ heard voice, a stranger?), the listening-often groups with headphones, and the closing callback; the end fades
back to frame 0. Timed from own_voice/build/timeline.json (DECISIONS #42, #44, #53). Facts: own_voice/PLAN.md.

Hayk's v7 review (2026-12-12): source cards; the like / comment rail kept clear; the title's highlight wide enough for
every letter; "a proper face animations wth is this blue bold guy" (the mint profile head is now a drawn person with
expressions); the pauses about halved; two lines in his wording (U10).

Colours (one meaning each): teal = through the air, the recording, what the others hear (and their stars); pink =
through the bones, what you hear inside (and your stars); mint = title highlights and shirts; yellow = the two sparkles
of the good news.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py own_voice-try -- uv run manim --disable_caching -o own_voice_try scenes/own_voice.py OwnVoice
  python lock.py own_voice-preview -- uv run manim --disable_caching -o own_voice_preview scenes/own_voice.py OwnVoice
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py own_voice --preview --id OwnVoice
Scaffolded by new_scene.py on 2026-12-12.
"""
import math
import sys
from pathlib import Path

import numpy as np
import svgelements as se
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import HAIR_DEFAULT, Head  # noqa: E402
from live import (EAR, INNER, MOUTH, Live, ProfileHead, WaveBars, at_frac, capsule, corners_np,  # noqa: E402
                  ellipse_pts, loc, path_samples, rbox_np, svg_vm)

# ---------------------------------------------------------------- words on screen (the v7 draft's, lint new ones)
SRC_STUDY = "Hughes & Harrison, 2013"
SRC_PRACTICE = "Thomas et al., 2024"
W_Q = "Իսկապե՞ս այսպես եմ խոսում"
W_YES = "Այո, այդպես ես խոսում"
W_REC = "Ձայնագրություն"
W_TWO, W_AIR, W_BONE = "2 ճանապարհ", "օդով", "ոսկորներով"
W_LOW, W_HIGH = "ցածր (բաս)", "բարձր"
W_BASS = "ոսկորներն ավելացնում են բաս"
W_MIC = "միկրոֆոն՝ միայն օդով"
W_THIN = "ավելի բարակ, պակաս թավ"
W_LOUD = "ավելի ուժեղ ու թավ"
W_TRY = "Փորձիր հիմա"
W_YOU_HEAR, W_THEY_HEAR, W_IS_REC = "Ինչ լսում ես դու", "Ինչ լսում են մյուսները", "= ձայնագրությունը"
W_GOOD = "լավ լուր"
W_HOW = "Որքա՞ն գրավիչ է այս ձայնը"
W_YOURS = "քո ձայնը"
W_ME, W_OTHERS, W_EXAMPLE = "դու ինքդ", "ուրիշները", "օրինակ"
W_SURPRISE, W_EXPECT, W_HEARD, W_STRANGER = "անակնկալ", "Սպասում էիր", "Լսեցիր", "օտա՞ր"
W_OFTEN, W_RARE, W_LIKE, W_SCHEME = "հաճախ են լսում", "հազվադեպ են լսում", "որքան են հավանում իրենց ձայնը", "սխեմա"
W_LISTEN, W_LIKES = "լսել", "հավանել"
W_INSIDE = "+ ներսից՝ ոսկորներով"

# ---------------------------------------------------------------- colours of this video
AIRC, BONEC = TEAL, PINK
SHIRT = MINT
HAIR = "#5A3B2A"  # a normal brown cut (Hayk, v8: "normal haircut for the guy pls")
EAR_BIG = 2.3  # the ear drawn big, it is a video about hearing (Hayk, v8: "exagurated bug ear pls")

# ---------------------------------------------------------------- the head in profile (Remotion's 620 x 600 box, y down)
AIR_PATH = (f"M {MOUTH[0] + 14} {MOUTH[1]} C 660 400 668 150 520 92 C 420 54 330 116 {EAR[0] + 2} {EAR[1] - 40}")
BONE_PATH = f"M 432 446 L 414 430 L 436 404 L 402 386 L 424 360 L 384 344 L 398 320 L {INNER[0]} {INNER[1]}"
COCHLEA = (f"M {INNER[0]} {INNER[1]} m 0 -2 a 6 6 0 1 1 -6 6 a 11 11 0 1 1 11 11 a 17 17 0 1 1 -17 -17")
AIR_BARS = [40, 70, 95, 110, 100, 85, 70, 58, 45, 35, 26, 18]
BONE_BARS = [95, 85, 60, 34, 14, 4, 0, 0, 0, 0, 0, 0]
STAR = [(25, 3), (31, 18), (47, 19), (35, 30), (39, 46), (25, 37), (11, 46), (15, 30), (3, 19), (19, 18)]


class HeadDiagram(ProfileHead):
    """The head in profile (live.ProfileHead) with the two paths of the voice drawn over it. Extra trackers: air, bone
    (how strongly each path shows), hands (the finger into the ear), mic."""

    def __init__(self, scene, x0: float, y0: float, s: float):
        self.air, self.bone, self.hands, self.mic = [ValueTracker(v) for v in (0, 0, 0, 0)]
        super().__init__(scene, x0, y0, s, shirt=SHIRT, hair=HAIR, ear_scale=EAR_BIG)

    def build_extra(self) -> tuple[list, list]:
        # the inner ear lights up pink with the bone path (a grey spiral sat on the big ear like a smudge)
        self.cochlea = self.part(svg_vm(COCHLEA, stroke_color=BONEC, stroke_width=sw(5)), 5, 0, 1.0,
                                 lambda: self.bone.get_value())
        dashes = DashedVMobject(svg_vm(AIR_PATH), num_dashes=34, dashed_ratio=0.2)
        for d in dashes:
            d.set_stroke(AIRC, sw(7)).set_fill(opacity=0)
            self.part(d, 7, 0, 0.75, lambda: self.air.get_value())
        bone_line = self.part(svg_vm(BONE_PATH, stroke_color=BONEC, stroke_width=sw(10)), 10, 0, 0.55,
                              lambda: self.bone.get_value())
        self.packets = [VMobject(stroke_color=AIRC, stroke_width=sw(10), fill_opacity=0) for _ in range(4)]
        self.waves = [VMobject(stroke_color=AIRC, stroke_width=sw(6), fill_opacity=0) for _ in range(3)]
        self.pulse = VMobject(stroke_color=BONEC, stroke_width=sw(15), fill_opacity=0)
        self.rings = [VMobject(stroke_color=BONEC, stroke_width=sw(4), fill_opacity=0) for _ in range(2)]
        self.arm = VMobject(fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        self.fist = VMobject(fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        self.finger = VMobject(fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        self.knuckles = VMobject(stroke_color=INK, stroke_width=sw(4), fill_opacity=0)
        self.mic_head = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        self.mic_grill = VMobject(stroke_color=FAINT, stroke_width=sw(4), fill_opacity=0)
        self.mic_stand = VMobject(stroke_color=INK, stroke_width=sw(7), fill_opacity=0)
        self.air_path = path_samples(AIR_PATH)
        self.bone_path = path_samples(BONE_PATH)
        dyn = [*self.packets, *self.waves, self.pulse, *self.rings, self.arm, self.fist, self.finger, self.knuckles,
               self.mic_head, self.mic_grill, self.mic_stand]
        order = [self.cochlea, *dashes, *self.packets, *self.waves, bone_line, self.pulse, *self.rings, self.arm,
                 self.fist, self.finger, self.knuckles, self.mic_head, self.mic_grill, self.mic_stand]
        return order, dyn

    def frame(self, t: float):
        super().frame(t)
        s, a = self.s.get_value(), self.alpha.get_value()
        air, bone, hands, mic, talk = (v.get_value() for v in (self.air, self.bone, self.hands, self.mic, self.talk))
        # sound packets travelling along the air path
        for k, m in enumerate(self.packets):
            f = (t * 0.42 + k / 4) % 1
            p, q = at_frac(self.air_path, f), at_frac(self.air_path, min(1.0, f + 0.01))
            ang = math.atan2(q[1] - p[1], q[0] - p[0])
            arcs = []
            for (x0, y0, cx, cy, x1, y1) in ((-4, -30, 18, 0, -4, 30), (-26, -20, -10, 0, -26, 20)):
                for u in np.linspace(0, 1, 8):
                    x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1
                    y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1
                    arcs.append((p[0] + x * math.cos(ang) - y * math.sin(ang), p[1] + x * math.sin(ang) + y * math.cos(ang)))
            arr = np.array([loc(*q_) for q_ in arcs])
            m.set_points(self.world(np.concatenate([corners_np(arr[:8], False), corners_np(arr[8:], False)])))
            m.set_stroke(width=sw(10) * s, opacity=a * air * math.sin(PI * f))
        for k, m in enumerate(self.waves):
            x, y = MOUTH[0] + 34 + k * 24, MOUTH[1] - 24 - k * 8
            pts = [((1 - u) ** 2 * x + 2 * (1 - u) * u * (x + 16) + u * u * x, y + u * (48 + k * 8)) for u in np.linspace(0, 1, 9)]
            self.put(m, pts, closed=False, sw_px=6, op=talk * air * (0.35 + 0.65 * abs(math.sin(t * 5 - k))), fill=False)
        # a bright pulse running up the bones, and rings at the jaw
        pf = (t * 1.6) % 1
        seg = [at_frac(self.bone_path, min(1.0, max(0.0, pf - 0.16 + 0.16 * u / 6))) for u in range(7)]
        self.put(self.pulse, [(p[0], p[1]) for p in seg], closed=False, sw_px=15, op=bone, fill=False)
        for k, m in enumerate(self.rings):
            f = (t * 1.6 + k / 2) % 1
            self.put(m, ellipse_pts(432, 446, 8 + 30 * f, 8 + 30 * f, 20), sw_px=4, op=bone * (1 - f), fill=False)
        # a finger in the ear: from below-left to the ear (the fingertip is the local origin)
        hx, hy = (1 - hands) * 120 + hands * (EAR[0] - 4), (1 - hands) * 760 + hands * (EAR[1] + 6)
        ho = min(1.0, hands * 1.5)
        off = lambda pts: [(hx + x, hy + y) for x, y in pts]  # noqa: E731
        self.put(self.arm, off(capsule((-190, 330), (-62, 118), 70)), sw_px=6, op=ho)
        self.put(self.finger, off(capsule((-34, 58), (0, 0), 30)), sw_px=6, op=ho)
        c, sn = math.cos(math.radians(-28)), math.sin(math.radians(-28))
        fist = [(-56 + (x + 56) * c - (y - 102) * sn, 102 + (x + 56) * sn + (y - 102) * c)
                for x, y in capsule((-56, 66), (-56, 138), 96)]
        self.put(self.fist, off(fist), sw_px=6, op=ho)
        self.put(self.knuckles, off([(-86, 98), (-70, 92), (-56, 100)]), closed=False, sw_px=4, op=ho, fill=False)
        # the microphone, catching only the air path
        mx, my = 600 - (1 - mic) * 60, 330
        mo = lambda pts: [(mx + x, my + y) for x, y in pts]  # noqa: E731
        self.put(self.mic_head, mo(capsule((0, -34), (0, 6), 56)), sw_px=6, op=mic)
        grill = [corners_np(np.array([loc(*mo([(-14, yy)])[0]), loc(*mo([(14, yy)])[0])]), False)
                 for yy in (-34, -18, -2, 14)]
        self.mic_grill.set_points(self.world(np.concatenate(grill)))
        self.mic_grill.set_stroke(width=sw(4) * s, opacity=a * mic)
        stand = [(-42 * math.cos(u), 8 + 42 * math.sin(u)) for u in np.linspace(0, PI, 12)]
        parts_ = [corners_np(np.array([loc(*q_) for q_ in mo(stand)]), False),
                  corners_np(np.array([loc(*mo([(0, 50)])[0]), loc(*mo([(0, 86)])[0])]), False),
                  corners_np(np.array([loc(*mo([(-26, 86)])[0]), loc(*mo([(26, 86)])[0])]), False)]
        self.mic_stand.set_points(self.world(np.concatenate(parts_)))
        self.mic_stand.set_stroke(width=sw(7) * s, opacity=a * mic)


class Chart(Live):
    """The voice as a frequency chart: teal = through the air, pink = what the bones add (low notes on the left).
    Trackers: y (top), show, bone (the pink bars' height), air_k (the teal bars' height)."""

    def __init__(self, scene, y: float):
        self.y, self.on, self.bone, self.air_k = (ValueTracker(v) for v in (y, 0, 0, 1))
        self.air_bars = [VMobject(fill_color=AIRC, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)) for _ in AIR_BARS]
        self.bone_bars = [VMobject(fill_color=BONEC, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)) for _ in AIR_BARS]
        self.axis = Line(P(150, 0), P(910, 0), stroke_color=FAINT, stroke_width=sw(4))
        self.low = lab(W_LOW, 30, DIM, 750)
        self.high = lab(W_HIGH, 30, DIM, 750)
        super().__init__(scene, self.axis, *self.air_bars, *self.bone_bars, self.low, self.high)
        for m in self.get_family():
            m.no_boil = True
        self.frame(0.0)

    def frame(self, t: float):
        y0, show, bone, ak = (v.get_value() for v in (self.y, self.on, self.bone, self.air_k))
        base = y0 + 270
        self.axis.put_start_and_end_on(P(150, base), P(910, base))
        self.axis.set_stroke(opacity=show)
        for i, (am, bm) in enumerate(zip(self.air_bars, self.bone_bars)):
            live = 1 + 0.07 * math.sin(t * 7 + i * 1.3)
            x = 170 + i * 62
            ah = max(1.0, AIR_BARS[i] * 1.1 * ak * show * live)
            bh = BONE_BARS[i] * 1.1 * bone * live
            am.set_points(rbox_np(x, base - ah, x + 44, base, 8))
            am.set_fill(opacity=show * (0.35 + 0.65 * min(1.0, ak))).set_stroke(opacity=show)
            if bh > 1:
                bm.set_points(rbox_np(x, base - ah - bh, x + 44, base - ah, 8))
                bm.set_fill(opacity=show).set_stroke(opacity=show)
            else:
                bm.set_points(rbox_np(x, base - 1, x + 44, base, 0))
                bm.set_fill(opacity=0).set_stroke(opacity=0)
        self.low.move_to(P(150, base + 32)).align_to(P(150, 0), LEFT).set_opacity(show)
        self.high.move_to(P(910, base + 32)).align_to(P(910, 0), RIGHT).set_opacity(show)


class Phone(Live):
    """A phone playing a voice memo: the waveform with a playhead, the time, a pause button."""

    def __init__(self, scene, x: float, y: float, played):
        self.played_fn = played
        self.body = rrect(x, y, x + 380, y + 560, PANEL, INK, 10, 56)
        notch = rrect(x + 145, y + 22, x + 235, y + 40, INK, None, 0, 9)
        name = lab(W_REC, 30, DIM, 750)
        name.move_to(P(x + 34, y + 84)).align_to(P(x + 34, 0), LEFT)
        self.xy = (x, y)
        self.secs = 0
        self.time = lab("0:00", 64, INK, 850)
        self.time.move_to(P(x + 34, y + 150)).align_to(P(x + 34, 0), LEFT)
        self.wave = WaveBars(scene, x + 40, y + 300, 300, 150, False, AIRC, played)
        self.head = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
        btn = dot(50, AIRC).move_to(P(x + 190, y + 470))
        pause = VGroup(rrect(x + 171, y + 447, x + 185, y + 493, PANEL, None, 0, 5),
                       rrect(x + 195, y + 447, x + 209, y + 493, PANEL, None, 0, 5))
        super().__init__(scene, self.body, notch, name, self.time, self.wave, self.head, btn, pause)
        self.frame(0.0)

    def frame(self, t: float):
        x, y = self.xy
        played = self.played_fn(t)
        secs = min(9, int(played * 9))
        if secs != self.secs:
            self.secs = secs
            self.time.become(lab(f"0:0{secs}", 64, INK, 850).move_to(self.time).align_to(self.time, LEFT))
        px_ = x + 40 + played * 300
        self.head.set_points(rbox_np(px_ - 2.5, y + 214, px_ + 2.5, y + 386, 2.5))


def star_m(x: float, y: float, size: float, color: str, filled: bool) -> Polygon:
    k = size / 50
    return Polygon(*[P(x + (sx - 25) * k, y + (sy - 25) * k) for sx, sy in STAR], fill_color=color,
                   fill_opacity=1 if filled else 0, stroke_color=color, stroke_width=sw(3.5))


def not_equal(x: float, y: float, size: float = 70, color: str = INK) -> VGroup:
    """A drawn ≠ (the font has none)."""
    w = size * 0.8
    bars = VGroup(*[Line(P(x - w / 2, y + d), P(x + w / 2, y + d), stroke_color=color, stroke_width=sw(9))
                    for d in (-size * 0.16, size * 0.16)])
    slash = Line(P(x + w * 0.22, y - size * 0.42), P(x - w * 0.22, y + size * 0.42), stroke_color=color,
                 stroke_width=sw(9))
    return VGroup(bars, slash)


def headphones(h: Head, color: str = AIRC) -> VGroup:
    """Headphones on a front Head: a band over the hair and two cups at the sides."""
    c, r = h.submobjects[1].get_center(), h.submobjects[1].width / 2
    band = Arc(radius=r * 1.12, start_angle=10 * DEGREES, angle=160 * DEGREES, arc_center=c, stroke_color=INK,
               stroke_width=sw(10))
    cups = VGroup(*[RoundedRectangle(width=r * 0.34, height=r * 0.7, corner_radius=r * 0.14, fill_color=color,
                                     fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(c + RIGHT * d * r * 1.06)
                    for d in (-1, 1)])
    return VGroup(band, cups)


def card_title(text: str, y: float, size: float = 54) -> VGroup:
    """A title on a mint highlighter that covers every letter (Hayk, v7: the old one was too narrow)."""
    t = lab(text, size, INK, 900).move_to(P(540, y))
    return VGroup(hilite(t, MINT, pad=(34, 14)), t)


class OwnVoice(KitScene):
    SHORT = "own_voice"
    BEATS = ["hook", "two_paths", "bone_bass", "recording", "try", "used_to", "study", "why_cringe", "practice", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end"):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def frame0(self) -> list:
        """The thumbnail and the loop target: the question, the phone playing a memo, the listener."""
        title = card_title(W_Q, 300)
        phone = Phone(self, 110, 420, lambda t: (t / 10.0) % 1)
        face = Head(250, style="short", hair=HAIR, face="smile").move_to(P(780, 650))
        waves = Live(self, *[VMobject(stroke_color=AIRC, stroke_width=sw(8), fill_opacity=0) for _ in range(3)])

        def wv(t, g=waves):
            for k, m in enumerate(g.submobjects):
                f = (t * 1.2 + k / 3) % 1
                x = 530 + f * 90
                m.set_points_smoothly([P(x + 30 * math.sin(PI * u), 600 + 160 * u) for u in np.linspace(0, 1, 9)])
                m.set_stroke(opacity=(1 - f) * 0.9)
        waves.frame = wv
        wv(0.0)
        self.f0 = dict(title=title, phone=phone, face=face, waves=waves)
        return [title, phone, waves, face]

    def diagram(self, x0: float = 230, y0: float = 330, s: float = 1.0) -> HeadDiagram:
        return HeadDiagram(self, x0, y0, s)

    def note(self, text: str, color: str, y: float = 1060, size: float = 40) -> VGroup:
        return lab(text, size, color, 850).move_to(P(540, y))

    def swap_note(self, t: float, new: Mobject | None, what: str):
        old = getattr(self, "cur_note", None)
        anims = ([FadeOut(old)] if old is not None else []) + ([FadeIn(new, shift=UP * px(10))] if new is not None else [])
        self.play_at(t, *anims, run_time=0.35, what=what)
        if old is not None:
            self.drop(old)
        self.cur_note = new

    # ---- 1. hook: you hear your recording and cringe; yes, that is how the others hear you
    def hook(self):
        T, k = self.T, "hook"
        self.add(*self.frame0())
        self.wait(1 / config.frame_rate)
        face = self.f0["face"]
        self.play_at(T.word(k, "ըխք"), face.face_to("ouch"), run_time=0.3, what="cringe")
        self.play(Wiggle(face, scale_value=1.05, rotation_angle=0.04 * TAU, n_wiggles=4), run_time=0.7)
        self.play_at(T.word(k, "իսկապե"), face.face_to("surprised"), run_time=0.35, what="really?")
        self.play_at(T.word(k, "Այո"), face.face_to("worried"), run_time=0.4, what="yes")
        friends = VGroup(*[Head(96, style=st, face="grin", hair=hc).move_to(P(x, 950 + (j % 2) * 26))
                           for j, (x, st, hc) in enumerate(((650, "bob", "#7A4A2A"), (780, "short", "#C8642B"),
                                                            (910, "bun", "#3B2F2A")))])
        self.show(T.word(k, "մյուսները"), friends, shift=UP * px(20), run_time=0.45, what="the others")
        self.sfx("ding", at=T.word(k, "մյուսները", end=True))
        self.hk_friends = friends

    # ---- 2. two paths: through the air, and through the skull
    def two_paths(self):
        T, k = self.T, "two_paths"
        dg = self.diagram()
        self.dg = dg

        dg.talk.set_value(1)  # it talks from the cut on («Երբ խոսում ես»)

        def swap():
            self.drop(*self.f0.values(), self.hk_friends)
            self.add(dg)

        self.soft_cut(T.start(k) - 0.15, swap, y0=150, what="to the head")
        self.sfx("whoosh", at=T.start(k))
        self.cur_note = None
        self.swap_note(T.word(k, "երկու"), self.note(W_TWO, INK), "two paths")
        air_n = self.note(W_AIR, AIRC, 1035)
        self.play_at(T.word(k, "օդով"), dg.air.animate.set_value(1), FadeOut(self.cur_note), FadeIn(air_n),
                     run_time=0.6, what="air path")
        self.drop(self.cur_note)
        bone_n = self.note(W_BONE, BONEC, 1095)
        self.play_at(T.word(k, "ներսից"), dg.bone.animate.set_value(1), FadeIn(bone_n), run_time=0.6, what="bone path")
        self.cur_note = VGroup(air_n, bone_n)

    # ---- 3. bone bass: the bones carry the low notes
    def bone_bass(self):
        T, k = self.T, "bone_bass"
        dg = self.dg
        ch = Chart(self, 700)
        self.ch = ch
        self.add(ch)
        self.play_at(T.start(k) - 0.3, dg.x0.animate.set_value(320), dg.y0.animate.set_value(250),
                     dg.s.animate.set_value(0.66), dg.talk.animate.set_value(0), FadeOut(self.cur_note),
                     ch.on.animate.set_value(1), run_time=0.8, what="head up, chart in")
        self.drop(self.cur_note)
        self.cur_note = None
        self.play_at(T.word(k, "ցածր"), ch.bone.animate.set_value(1), run_time=0.8, what="bass bars")
        self.swap_note(T.word(k, "Դրա"), self.note(W_BASS, BONEC, 1100), "bass note")
        self.sfx("pluck", at=T.word(k, "Դրա"))

    # ---- 4. recording: the microphone hears only the air path
    def recording(self):
        T, k = self.T, "recording"
        dg, ch = self.dg, self.ch
        self.play_at(T.word(k, "միկրոֆոնը"), dg.mic.animate.set_value(1), run_time=0.5, what="mic")
        self.swap_note(T.word(k, "լսում"), self.note(W_MIC, INK, 1100), "mic note")
        self.play_at(T.word(k, "Ոսկորների"), dg.bone.animate.set_value(0), ch.bone.animate.set_value(0), run_time=0.8,
                     what="bones gone", sfx="swish", sfx_when="start")
        self.swap_note(T.word(k, "բարակ"), self.note(W_THIN, AIRC, 1100), "thinner")

    # ---- 5. try: plug your ears and talk
    def try_(self):
        T, k = self.T, "try"
        dg, ch = self.dg, self.ch
        chip_ = chip(W_TRY, PINK, PANEL, size=50, weight=900, line=None, pad=(30, 14), radius=40)
        ring_bg = Circle(radius=px(26), stroke_color=PANEL, stroke_width=sw(8), stroke_opacity=0.35)
        timer = ValueTracker(0.0)
        ring = always_redraw(lambda: Arc(radius=px(26), start_angle=PI / 2, angle=-TAU * max(0.001, timer.get_value()),
                                         arc_center=ring_bg.get_center(), stroke_color=PANEL, stroke_width=sw(8)))
        top = VGroup(VGroup(ring_bg), chip_).arrange(RIGHT, buff=px(16))
        chip_bg = RoundedRectangle(width=top.width + px(44), height=chip_.height + px(4), corner_radius=px(40),
                                   fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(top)
        tryc = VGroup(chip_bg, top).move_to(P(540, 230)).set_z_index(Z_TEXT)
        ring.set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "Փորձիր") - 0.1, dg.mic.animate.set_value(0),
                     dg.y0.animate.set_value(300), ch.y.animate.set_value(740), FadeIn(tryc, scale=0.85),
                     run_time=0.45, what="try it", sfx="ding", sfx_when="start")
        self.add(ring)
        self.swap_note(T.word(k, "Փորձիր") + 0.4, None, "note out")
        self.play_at(T.word(k, "մատներով"), dg.hands.animate.set_value(1), run_time=0.8, what="finger in the ear")
        self.play_at(T.word(k, "խոսիր"), dg.talk.animate.set_value(1), dg.air.animate.set_value(0.25),
                     dg.bone.animate.set_value(1), run_time=0.5, what="talk with plugged ears")
        self.play_at(T.word(k, "Ձայնդ"), ch.bone.animate.set_value(1.35), ch.air_k.animate.set_value(0.4), run_time=0.8,
                     what="louder bass", sfx="pluck2", sfx_when="start")
        self.swap_note(T.word(k, "թավ"), self.note(W_LOUD, BONEC, 1100), "louder")
        last = T.speech_end(k)
        self.play_at(last, dg.talk.animate.set_value(0), run_time=0.2, what="stop talking")
        nxt = T.start("used_to")
        self.play(timer.animate(rate_func=linear).set_value(1), run_time=max(0.5, nxt - 0.45 - self.now))
        self.tr = [tryc, ring]

    # ---- 6. used to: the version only you hear; for the others the recording is your voice
    def used_to(self):
        T, k = self.T, "used_to"
        you = Head(230, style="short", hair=HAIR, face="smile").move_to(P(205, 460))
        b1 = speech_bubble(380, 330, 930, 590, (330, 640))
        b1[0].set_stroke(BONEC)
        b1[1].set_stroke(BONEC)
        t1 = lab(W_YOU_HEAR, 36, BONEC, 850).move_to(P(410, 380)).align_to(P(410, 0), LEFT)
        w1 = WaveBars(self, 410, 500, 490, 130, True, BONEC)
        friends = VGroup(*[Head(130, style=st, face="smile", hair=hc).move_to(P(x, 820 + (j % 2) * 30))
                           for j, (x, st, hc) in enumerate(((130, "bob", "#7A4A2A"), (265, "short", "#C8642B"),
                                                            (400, "bun", "#3B2F2A")))])
        b2 = speech_bubble(500, 690, 930, 920, (455, 960))
        b2[0].set_stroke(AIRC)
        b2[1].set_stroke(AIRC)
        t2 = lab(W_THEY_HEAR, 32, AIRC, 850).move_to(P(525, 735)).align_to(P(525, 0), LEFT)
        w2 = WaveBars(self, 530, 840, 370, 100, False, AIRC)
        isrec = lab(W_IS_REC, 40, AIRC, 850).move_to(P(715, 975))

        def swap():
            self.drop(self.dg, self.ch, *self.tr, self.cur_note)
            self.cur_note = None
            self.add(you)

        self.soft_cut(T.start(k) - 0.3, swap, y0=150, what="to the bubbles")
        self.show(T.word(k, "ամբողջ"), b1, t1, w1, scale=0.85, what="what you hear")
        self.show(T.word(k, "ոչ"), friends, shift=UP * px(20), what="the others")
        self.show(T.word(k, "բացի"), b2, t2, w2, scale=0.85, what="what they hear")
        self.show(T.word(k, "Ձայնագրությունը"), isrec, shift=UP * px(10), what="= the recording")
        self.play_at(T.word(k, "անծանոթ"), you.face_to("worried"), run_time=0.3, what="strange")
        checks = VGroup(*[check_mark(46, AIRC, 9).move_to(f.get_top() + UP * px(36)) for f in friends])
        self.play_at(T.word(k, "մյուսների"), *[f.face_to("grin") for f in friends],
                     LaggedStart(*[Create(c) for c in checks], lag_ratio=0.2), run_time=0.6, what="they nod")
        self.sfx("chime", at=T.word(k, "ձայնն", end=True))
        self.play_at(T.word(k, "ձայնն"), you.face_to("smile"), run_time=0.4, what="you smile")
        self.ut = [you, b1, t1, w1, friends, b2, t2, w2, isrec, checks]

    # ---- 7. study: people rated their own voice higher than the others did
    def study(self):
        T, k = self.T, "study"
        good = chip(W_GOOD, MINT, INK, size=40, weight=900, line=None, pad=(30, 12), radius=30).move_to(P(540, 330))
        sparks = VGroup(*[star_m(540 + d * (good.width / 2 / px(1) + 34), 330, 30, YELLOW, True) for d in (-1, 1)])
        question = lab(W_HOW, 42, INK, 900).move_to(P(540, 330))
        src = src_pill(SRC_STUDY, y=232)

        def swap():
            self.drop(*self.ut)
            self.add(src)

        self.soft_cut(T.start(k) - 0.25, swap, y0=150, what="to the study")
        self.src = src
        self.show(T.word(k, "լավ"), good, sparks, scale=0.7, what="good news")
        self.play_at(T.word(k, "գնահատում"), FadeOut(good), FadeOut(sparks), FadeIn(question, shift=UP * px(10)),
                     run_time=0.4, what="question")
        self.drop(good, sparks)
        cards = []
        for i in range(5):
            y = 420 + i * 112
            box = rrect(150, y, 930, y + 92, PANEL, INK, LINE_W, 22)
            play_ = dot(28, FAINT).move_to(P(200, y + 46))
            tri = poly([(192, y + 34), (214, y + 46), (192, y + 58)], INK, None)
            wave = WaveBars(self, 245, y + 46, 220, 56, False, DIM)
            q = lab("?", 34, DIM, 850).move_to(P(520, y + 46))
            cards.append(Group(box, play_, tri, wave, q))
        self.play_at(T.word(k, "տարբեր"), LaggedStart(*[FadeIn(c, shift=LEFT * px(50)) for c in cards], lag_ratio=0.15),
                     run_time=1.0, what="voices")
        # the middle card flips: it was yours
        c = cards[2]
        y = 420 + 2 * 112
        back = Group(rrect(150, y, 930, y + 92, PANEL, BONEC, LINE_W, 22), dot(28, BONEC).move_to(P(200, y + 46)),
                      poly([(192, y + 34), (214, y + 46), (192, y + 58)], PANEL, None),
                      WaveBars(self, 245, y + 46, 220, 56, False, BONEC),
                      lab(W_YOURS, 34, BONEC, 850).move_to(P(540, y + 46)).align_to(P(495, 0), LEFT),
                      Head(70, style="short", hair=HAIR, face="grin").move_to(P(880, y + 46)))
        back.stretch(0.01, 1)
        self.play_at(T.word(k, "իրենց"), c.animate.stretch(0.01, 1), run_time=0.25, what="flip", sfx="swish",
                     sfx_when="start")
        self.drop(c)
        self.add(back)
        self.play(back.animate.stretch(100, 1), run_time=0.25)
        cards[2] = back
        rows = VGroup()
        stars = []
        for r, (who, n, col) in enumerate(((W_ME, 5, BONEC), (W_OTHERS, 3, AIRC))):
            y = 1000 + r * 64
            rows.add(lab(who, 34, col, 850).move_to(P(160, y)).align_to(P(160, 0), LEFT))
            row = [star_m(460 + j * 56, y, 46, col, j < n) for j in range(5)]
            stars.append(row)
            rows.add(*row)
        ex = lab(W_EXAMPLE, 24, DIM, 650).move_to(P(890, 1000))
        self.show(T.word(k, "Մարդիկ") - 0.2, *[m for m in rows if m not in stars[0] + stars[1]], ex, what="raters")
        self.play_at(T.word(k, "Մարդիկ") + 0.2, LaggedStart(*[GrowFromCenter(s) for s in stars[0]], lag_ratio=0.15),
                     run_time=0.9, what="5 stars")
        self.play_at(T.word(k, "ուրիշները"), LaggedStart(*[GrowFromCenter(s) for s in stars[1]], lag_ratio=0.15),
                     run_time=0.9, what="3 stars", sfx="chime", sfx_when="end")
        self.st = [question, *cards, rows, ex]

    # ---- 8. why cringe: the surprise; the voice is part of who we think we are
    def why_cringe(self):
        T, k = self.T, "why_cringe"
        face = Head(260, style="short", hair=HAIR, face="flat").move_to(P(540, 640))

        def swap():
            self.drop(*self.st, self.src)
            self.src = None
            self.add(face)

        self.soft_cut(T.start(k) - 0.25, swap, y0=150, what="to the surprise")
        word = lab(W_SURPRISE, 58, BONEC, 900).move_to(P(540, 360))
        self.play_at(T.word(k, "անակնկալն"), face.face_to("surprised"), FadeIn(word, scale=0.7), run_time=0.35,
                     what="surprise")
        b = speech_bubble(380, 320, 930, 560, (280, 700))
        b[0].set_stroke(BONEC)
        b[1].set_stroke(BONEC)
        bt = lab(W_EXPECT, 34, BONEC, 850).move_to(P(410, 370)).align_to(P(410, 0), LEFT)
        bw = WaveBars(self, 410, 480, 340, 110, True, BONEC)
        me = Head(86, style="short", hair=HAIR, face="smile").move_to(P(850, 480))
        self.play_at(T.word(k, "Ձայնը"), face.animate.scale(0.8).move_to(P(200, 760)), FadeOut(word),
                     FadeIn(b), FadeIn(bt), FadeIn(bw), FadeIn(me), run_time=0.6, what="expected")
        self.drop(word)
        ne = not_equal(655, 615, 64)
        card_ = rrect(380, 660, 930, 880, PANEL, AIRC, LINE_W, 30)
        ct = lab(W_HEARD, 34, AIRC, 850).move_to(P(410, 710)).align_to(P(410, 0), LEFT)
        cw = WaveBars(self, 410, 810, 340, 100, False, AIRC)
        qm = lab("?", 72, DIM, 900).move_to(P(850, 800))
        self.show(T.word(k, "ուրիշ"), ne, card_, ct, cw, qm, shift=UP * px(20), what="heard")
        stranger = Head(86, style="short", face="flat", hair="#7A4A2A").move_to(P(850, 800))
        s_lab = lab(W_STRANGER, 38, AIRC, 850).move_to(P(840, 930))
        self.play_at(T.word(k, "օտարին"), FadeOut(qm), FadeIn(stranger, scale=0.6), FadeIn(s_lab),
                     face.face_to("worried"), run_time=0.45, what="a stranger", sfx="pluck3", sfx_when="start")
        self.drop(qm)
        self.wc = [face, b, bt, bw, me, ne, card_, ct, cw, stranger, s_lab]

    # ---- 9. practice: those who listen often like their voice more; but that is not proof listening helps
    def practice(self):
        T, k = self.T, "practice"
        src = src_pill(SRC_PRACTICE, y=232)
        often = Head(220, style="short", hair=HAIR, face="smile").move_to(P(290, 500))
        phones = headphones(often)
        rare = Head(220, style="bob", face="flat", hair="#7A4A2A").move_to(P(790, 500))
        l1 = lab(W_OFTEN, 34, INK, 850).move_to(P(290, 672))
        l2 = lab(W_RARE, 34, INK, 850).move_to(P(790, 672))
        like = lab(W_LIKE, 30, DIM, 750).move_to(P(540, 760))
        tracks = [rrect(cx - 160, 820, cx + 160, 860, FAINT, None, 0, 20) for cx in (290, 790)]
        grow = ValueTracker(0.0)
        bars = [always_redraw(lambda cx=cx, lv=lv, col=col: rrect(cx - 160, 820, cx - 160 + max(40, 320 * lv * grow.get_value()),
                                                                     860, col, None, 0, 20)) for cx, lv, col in
                ((290, 0.85, AIRC), (790, 0.45, DIM))]
        scheme = lab(W_SCHEME, 24, DIM, 650).move_to(P(540, 890))

        def swap():
            self.drop(*self.wc)
            self.add(src)

        self.soft_cut(T.start(k) - 0.25, swap, y0=150, what="to practice")
        self.src = src
        self.show(T.word(k, "նրանք"), often, phones, rare, l1, l2, like, *tracks, *bars, scheme, shift=UP * px(14),
                  what="two groups")
        self.play_at(T.word(k, "ավելի"), grow.animate.set_value(1), often.face_to("grin"), run_time=0.9,
                     what="bars grow")
        c1 = chip(W_LISTEN, PANEL, INK, size=40, weight=850, pad=(22, 10), radius=18)
        c2 = chip(W_LIKES, PANEL, INK, size=40, weight=850, pad=(22, 10), radius=18)
        arrow = VGroup(DashedLine(P(0, 0), P(130, 0), stroke_color=INK, stroke_width=sw(6), dash_length=px(14)),
                       Polygon(P(128, -13), P(154, 0), P(128, 13), fill_color=INK, fill_opacity=1, stroke_width=0))
        qm = lab("?", 46, BONEC, 900).next_to(arrow, UP, buff=px(4))
        link = VGroup(c1, VGroup(arrow, qm), c2).arrange(RIGHT, buff=px(18)).move_to(P(540, 1000))
        self.show(T.word(k, "Բայց"), link, shift=UP * px(12), what="not a cause")
        self.pr = [often, phones, rare, l1, l2, like, *tracks, *bars, scheme, link]

    # ---- 10. takeaway: back to the question; yes, that is how you talk; you just also hear yourself inside
    def takeaway(self):
        T, k = self.T, "takeaway"
        title = card_title(W_YES, 300)
        phone = Phone(self, 110, 420, lambda t: (t / 6.0) % 1)
        face = Head(250, style="short", hair=HAIR, face="smile").move_to(P(780, 650))

        def swap():
            self.drop(*self.pr, self.src)
            self.src = None
            self.add(title, phone, face)

        self.soft_cut(T.start(k) - 0.3, swap, y0=150, what="to the answer")
        self.sfx("whoosh", at=T.start(k))
        self.play_at(T.word(k, "այո"), face.face_to("grin"), Indicate(title[1], color=INK, scale_factor=1.06),
                     run_time=0.5, what="yes")
        dg = HeadDiagram(self, 250, 380, 0.92)
        dg.alpha.set_value(0)
        dg.air.set_value(0.5)
        dg.talk.set_value(0.6)
        self.add(dg)
        inside = self.note(W_INSIDE, BONEC, 1030)
        self.play_at(T.word(k, "Պարզապես"), FadeOut(phone), FadeOut(face), dg.alpha.animate.set_value(1),
                     dg.bone.animate.set_value(1), run_time=0.7, what="inside")
        self.drop(phone, face)
        self.show(T.word(k, "ներսից"), inside, shift=UP * px(10), what="inside note")
        end = T.word(k, "ներսից", end=True)
        self.sfx("chime", at=end)
        self.sfx("ding", at=end, gain=0.22)
        tk = [title, dg, inside]

        def to_frame0():
            self.drop(*tk)
            self.add(*self.frame0())

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
