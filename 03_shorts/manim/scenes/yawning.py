"""Yawning Short (03_shorts/yawning), redrawn in Manim from the Remotion draft v4 (render/src/series/Yawning.tsx;
DECISIONS #65). Frame 0: the warning «Զգուշացում՝ կհորանջես» over a big face mid-yawn and a second face. Then a screen
and a crowd of 100 faces, about half of them yawning in a ripple; a book with the word «հորանջ»; the head in profile
(live.ProfileHead) yawning while an O2 bubble flies in and pops under a «չհաստատվեց» stamp; the cooling hypothesis
(a thermometer, cool air in, warm flow out, a question mark); two faces mirroring a yawn with a heart and a question
mark; the ties from thick (kin) to thin (strangers), each face catching the yawn when it is named; 328 dots scattering
for empathy, then for age, then the 2018 card; the puzzle of what is not known; the closing question. Every scene
glides into the next (Hayk on v4: "can u pls have animated smoother transitions between scenes pls"); the end glides
back to frame 0. Timed from yawning/build/timeline.json (DECISIONS #42, #44, #53). Facts: yawning/PLAN.md.

Hayk's v4 review (2026-12-12): source cards, the like / comment rail kept clear, "improve the aniation of the weird
blue bold guy" (the shared drawn profile head, which yawns), smoother transitions (glides), "pls give the face emojis
hairstles" (the kit's heads: five hairstyles, five hair colours, four skin tones).

Colours (one meaning each): pink = a yawn caught (the ripple's label, the ties, the rings, the 328 people), red = not
confirmed (the stamp, the oxygen card) and warm blood, teal = cool air and what is sure («վարակիչ է»), mint = titles.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py yawning-try -- uv run manim --disable_caching -o yawning_try scenes/yawning.py Yawning
  python lock.py yawning-preview -- uv run manim --disable_caching -o yawning_preview scenes/yawning.py Yawning
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py yawning --preview --id Yawning
Scaffolded by new_scene.py on 2026-12-12.
"""
import math
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, Head  # noqa: E402
from live import ProfileHead  # noqa: E402
from props import heart, thermometer  # noqa: E402

# ---------------------------------------------------------------- words on screen (the v4 draft's; lint new ones)
SRC_CONTAGIOUS = "Provine, 1986"
SRC_COOLING = "Gallup & Gallup, 2007"
SRC_KIN = "Norscia & Palagi, 2011"
SRC_BUT = "Bartholomew & Cirulli, 2014"
SRC_LATER = "Franzen, Mader & Winter, 2018"
W_WARN = "Զգուշացում՝ կհորանջես"
W_HALF = "մեկ փորձում՝ մոտ կեսը"
W_YAWN_WORD = "հորանջ"
W_NOT = "չհաստատվեց"
W_HYP = "վարկած"
W_TIES = ["ազգականներ, զուգընկերներ", "ընկերներ", "ծանոթներ", "անծանոթներ"]
W_N = "328 մարդ"
W_EMP, W_EMP_SUB, W_AGE, W_YAXIS, W_ILLU = "կարեկցանք", "202-ը՝ կարեկցանքի թեստ", "տարիք", "հորանջ", "նկարազարդում"
W_LATER = "Ավելի ուշ՝ ուսանողների 2 փորձ. կապ կարեկցանքի հարցաշարի հետ"
W_PIECES = ["սառեցում", "կարեկցանք", "տարիք"]
W_SURE = "վարակիչ է"
W_O2_NO = "թթվածին՝ չհաստատվեց"
W_TAKEAWAY = "Քանի՞ անգամ հորանջեցիր"

# ---------------------------------------------------------------- colours and faces of this video
RED = "#E0413A"
STYLES = ["messy", "bob", "short", "bun", "slick"]
HAIRS = ["#2E2933", "#7A4A2A", "#C8642B", "#3B2F2A", "#D9A441"]
SKINS = ["#F7CBA6", "#E0A47A", "#F5D3B5", "#B97D55"]
FACES["yawn"] = dict(w=20.0, c=1.0, o=24.0, r=8.0, s=4.0, e=0.0)  # eyes shut, the mouth long and open (still 2026-12-12)


def face(size: float, i: int, mood: str = "smile") -> Head:
    """A face with the i-th hairstyle, hair colour and skin (Hayk: "pls give the face emojis hairstles")."""
    return Head(size, style=STYLES[i % 5], hair=HAIRS[(i * 3 + 1) % 5 if i else 0], skin=SKINS[i % 4], face=mood)


def yawn(h: Head, d: float = 2.6, back: str = "smile") -> Succession:
    """A yawn: the mouth opens, holds, closes."""
    return Succession(h.face_to("yawn", run_time=0.45 * d), Wait(run_time=0.2 * d), h.face_to(back, run_time=0.35 * d))


def card_title(text: str, y: float, size: float = 56) -> VGroup:
    """A title on a mint highlighter wide enough for every letter."""
    t = lab(text, size, INK, 900).move_to(P(540, y))
    return VGroup(hilite(t, MINT, pad=(34, 14)), t)


def o2_bubble(r: float = 60) -> VGroup:
    """An O2 bubble (Noto Sans Armenian has no subscript 2: a small 2 set low)."""
    ring = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=TEAL, stroke_width=sw(5))
    o = lab("O", 46, TEAL, 850)
    two = lab("2", 28, TEAL, 850).next_to(o, RIGHT, buff=px(2)).align_to(o, DOWN).shift(DOWN * px(8))
    return VGroup(ring, VGroup(o, two).move_to(ring))


def stamp(text: str, color: str = RED, size: float = 52) -> VGroup:
    t = lab(text, size, color, 900)
    box = RoundedRectangle(width=t.width + px(56), height=t.height + px(36), corner_radius=px(16), fill_color=PANEL,
                           fill_opacity=0.8, stroke_color=color, stroke_width=sw(7))
    return VGroup(box, t.move_to(box)).rotate(6 * DEGREES)


def card(text: str, x0: float, y0: float, w: float, color: str, size: float = 36, check: bool = False) -> VGroup:
    body = para(text, w - 56, size, INK, 800)
    if check:
        body = VGroup(body, check_mark(52, color, 10)).arrange(RIGHT, buff=px(16))
    box = rrect(x0, y0, x0 + w, y0 + body.height / px(1) + 48, PANEL, color, LINE_W, 24)
    return VGroup(box, body.move_to(box))


class Yawning(KitScene):
    SHORT = "yawning"
    BEATS = ["hook", "contagious", "why_yawn", "cooling", "empathy", "kin", "but", "unknown", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.cur = []  # what is on screen now (glide moves it out)
        self.run_beats(self.BEATS)

    # ---- helpers
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end"):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)
        self.cur += list(mobs)

    def glide(self, t: float, new: list, run_time: float = 0.7, what: str = "glide"):
        """The scene slides out to the left while the next one slides in from the right (a live ProfileHead moves by
        its x0 tracker)."""
        w = config.frame_width
        for m in new:
            if isinstance(m, ProfileHead):
                m.x0.increment_value(w * PX)
            else:
                m.shift(RIGHT * w)
        self.add(*new)
        anims = [m.x0.animate.increment_value(-w * PX) if isinstance(m, ProfileHead) else m.animate.shift(LEFT * w)
                 for m in self.cur + new]
        self.play_at(t, *anims, run_time=run_time, rate_func=rate_functions.ease_in_out_sine, what=what,
                     sfx="swish", sfx_when="mid")
        self.drop(*self.cur)
        self.cur = list(new)

    def frame0(self) -> list:
        """The thumbnail and the loop target: the warning, a big face mid-yawn, a second face."""
        title = card_title(W_WARN, 300)
        a = face(300, 0, "yawn").move_to(P(330, 690))
        b = face(220, 1, "smile").move_to(P(760, 740))
        self.f0 = dict(title=title, a=a, b=b)
        return [title, a, b]

    # ---- 1. hook: a warning, a yawn, and it is caught
    def hook(self):
        T, k = self.T, "hook"
        self.cur = self.frame0()
        self.add(*self.cur)
        self.wait(1 / config.frame_rate)
        a, b = self.f0["a"], self.f0["b"]
        self.play_at(1.3, a.face_to("smile", run_time=1.0), what="first yawn ends")
        # «հորանջես»: the second face catches it; on «Եվ» the first yawns again (both in one play: they overlap)
        again = T.word(k, "Եվ") - T.word(k, "հորանջես")
        self.play_at(T.word(k, "հորանջես"), yawn(b, 2.4), Succession(Wait(run_time=again), yawn(a, 1.9)),
                     what="caught, again")

    # ---- 2. contagious: about half of a crowd catches it; reading is enough for some
    def contagious(self):
        T, k = self.T, "contagious"
        screen = rrect(390, 300, 690, 480, PANEL, INK, LINE_W, 16)
        on_screen = face(120, 2).move_to(P(540, 392))
        rng = np.random.default_rng(509)
        crowd, half = [], set(np.flatnonzero(rng.random(100) < 0.5))
        for i in range(100):
            x, y = 189 + (i % 10) * 78, 560 + (i // 10) * 54
            crowd.append(face(42, int(rng.integers(0, 20))).move_to(P(x, y)))
        crowd_g = VGroup(*crowd)
        src = src_pill(SRC_CONTAGIOUS, y=232)
        self.glide(T.start(k) - 0.6, [src, screen, on_screen, crowd_g], what="to the crowd")
        self.play_at(T.word(k, "Հորանջը"), yawn(on_screen, 2.6), what="the screen yawns")
        ripple = sorted(half, key=lambda i: math.hypot(189 + (i % 10) * 78 - 540, 560 + (i // 10) * 54 - 480))
        lbl = lab(W_HALF, 44, PINK, 900).move_to(P(540, 1120))
        self.play_at(T.word(k, "կեսը"), LaggedStart(*[yawn(crowd[i], 2.2) for i in ripple], lag_ratio=0.03,
                                                    run_time=3.2),
                     Succession(Wait(run_time=1.5), FadeIn(lbl, shift=UP * px(10), run_time=0.4)),
                     what="half the crowd", sfx="pluck", sfx_when="start")
        self.sfx("ding", at=T.word(k, "կեսը") + 1.9)
        # «կարդալը»: a book with the word; the reader yawns
        pages = poly([(300, 760), (540, 720), (780, 760), (780, 960), (540, 920), (300, 960)], PANEL, INK)
        spine = Line(P(540, 720), P(540, 920), stroke_color=INK, stroke_width=SW)
        word = lab(W_YAWN_WORD, 40, INK, 850).move_to(P(420, 840)).rotate(-5 * DEGREES)
        lines = VGroup(*[Line(P(600, 790 + 30 * j), P(740, 790 + 30 * j + 4), stroke_color=FAINT, stroke_width=sw(5))
                         for j in range(4)])
        reader = face(210, 3).move_to(P(540, 560))
        book = VGroup(pages, spine, word, lines)
        self.play_at(T.word(k, "կարդալը") - 0.2, FadeOut(crowd_g, shift=DOWN * px(40)), FadeOut(screen),
                     FadeOut(on_screen), FadeOut(lbl), FadeIn(book, shift=UP * px(40)), FadeIn(reader, scale=0.8),
                     run_time=0.6, what="the book")
        self.drop(crowd_g, screen, on_screen, lbl)
        self.cur = [src, book, reader]
        self.play_at(T.word(k, "կարդալը") + 0.4, yawn(reader, 2.2), what="the reader yawns")

    # ---- 3. why yawn: the oxygen idea, tested and not confirmed
    def why_yawn(self):
        T, k = self.T, "why_yawn"
        head = ProfileHead(self, 230, 330, 1.0)
        self.glide(T.start(k) - 0.4, [head], what="to the head")
        self.play_at(T.word(k, "հորանջում"), head.yawn.animate(rate_func=there_and_back).set_value(1), run_time=1.8,
                     what="the head yawns")
        o2 = o2_bubble().move_to(P(900, 380))
        self.show(T.word(k, "կարծում"), o2, scale=0.5, what="O2")
        self.play_at(T.word(k, "թթվածին"), o2.animate(path_arc=0.6).move_to(P(560, 560)).scale(0.8), run_time=1.3,
                     what="O2 into the head")
        st = stamp(W_NOT).move_to(P(540, 930))
        self.play_at(T.word(k, "չհաստատվեց"), o2.animate.scale(1.8).set_opacity(0), FadeIn(st, scale=1.8),
                     run_time=0.3, what="not confirmed", sfx="thud", sfx_when="end")
        self.drop(o2)
        self.cur.remove(o2)
        self.cur.append(st)

    # ---- 4. cooling: maybe a yawn cools the brain; still disputed
    def cooling(self):
        T, k = self.T, "cooling"
        big = face(400, 4).move_to(P(500, 650))
        level = ValueTracker(0.95)
        therm = always_redraw(lambda: thermometer(240, level.get_value(), RED).move_to(P(860, 560)))
        src = src_pill(SRC_COOLING, y=232)
        self.glide(T.start(k) - 0.35, [big], what="to cooling")
        self.show(T.word(k, "սառեցնել") - 0.5, src, therm, shift=DOWN * px(10), what="thermometer")
        hyp = lab(W_HYP, 42, PINK, 850).move_to(P(500, 1010))
        self.show(T.word(k, "սառեցնել"), hyp, shift=UP * px(10), what="hypothesis")
        air = VGroup(*[curve([(90 - 30 * i, 960 + 26 * i), (280, 940 - 10 * i), (430 + 10 * i, 800)], TEAL, 9)
                       for i in range(3)])
        self.play_at(T.word(k, "շունչ"), LaggedStart(*[Create(c) for c in air], lag_ratio=0.25), run_time=0.8,
                     what="cool air in")
        warm = VGroup(*[arc_arrow(P(640 + 40 * i, 470), P(760 + 40 * i, 330 - 30 * i), RED, angle=-0.4 * PI, width_px=8)
                        for i in range(3)])
        lag = T.word(k, "արյան") - T.word(k, "ծնոտի")
        self.play_at(T.word(k, "ծնոտի"), yawn(big, 3.0), FadeOut(air, run_time=0.6),
                     Succession(Wait(run_time=lag), LaggedStart(*[Create(w_) for w_ in warm], lag_ratio=0.2,
                                                                run_time=1.2)),
                     Succession(Wait(run_time=lag), level.animate(run_time=1.4).set_value(0.55)),
                     what="jaw stretch, warm out")
        self.drop(air)
        q = lab("?", 120, PINK, 900).move_to(P(860, 860))
        self.show(T.word(k, "վիճելի"), q, scale=0.4, what="disputed")
        self.cur += [warm]

    # ---- 5. empathy: two faces mirror a yawn; the link is one hypothesis with mixed data
    def empathy(self):
        T, k = self.T, "empathy"
        l = face(270, 0).move_to(P(290, 650))
        r = face(270, 6).move_to(P(790, 650))
        self.glide(T.start(k) - 0.3, [l, r], what="to empathy")
        h = heart(90, PINK).move_to(P(540, 560))
        link = DashedVMobject(ArcBetweenPoints(P(430, 660), P(650, 660), angle=-0.5 * PI, stroke_color=PINK,
                                               stroke_width=sw(5)), num_dashes=10)
        lag = T.word(k, "կարեկցանքի") + 0.3 - T.word(k, "կապում")
        self.play_at(T.word(k, "կապում"), yawn(l, 2.2), Succession(Wait(run_time=0.35), yawn(r, 2.2)),
                     Succession(Wait(run_time=lag), FadeIn(h, scale=0.6, run_time=0.4)),
                     Succession(Wait(run_time=lag), FadeIn(link, run_time=0.4)), what="mirror, heart")
        self.cur += [h, link]
        q = lab("?", 84, PINK, 900).move_to(P(610, 500))
        self.show(T.word(k, "հակասական"), q, scale=0.5, what="mixed")

    # ---- 6. kin: the yawn passes more often between kin and partners than between others
    def kin(self):
        T, k = self.T, "kin"
        you = face(180, 0).move_to(P(220, 650))
        widths = [18, 8, 6, 4]
        faces, ties, labels = [], [], []
        for i, (name, w_) in enumerate(zip(W_TIES, widths)):
            y = 360 + i * 190
            f = face(112, i + 1).move_to(P(560, y))
            ties.append(Line(P(300, 650), P(500, y), stroke_color=PINK, stroke_width=sw(w_), stroke_opacity=0.85))
            lb = para(name, 300, 30, DIM, 800, align="left") if i == 0 else lab(name, 30, DIM, 800)
            lb.move_to(P(640, y)).align_to(P(640, 0), LEFT)
            faces.append(f)
            labels.append(lb)
        src = src_pill(SRC_KIN, y=232)
        group = [src, you, *ties, *faces, *labels]
        self.glide(T.start(k) - 0.3, group, what="to kin")
        self.play_at(T.word(k, "Հորանջն"), yawn(you, 1.8), what="you yawn")
        t0 = T.word(k, "ազգականներից")
        catches = []
        for i, word in enumerate(("ազգականներից", "ընկերներից", "ծանոթներից", "անծանոթներից")):
            dt = T.word(k, word) - t0
            catches.append(Succession(Wait(run_time=max(0.001, dt)),
                                      AnimationGroup(yawn(faces[i], 1.8), faces[i].ring_to(PINK, 1.0 - 0.15 * i, run_time=0.4),
                                                     labels[i].animate(run_time=0.4).set_fill(PINK if i == 0 else INK))))
        self.play_at(t0, *catches, what="ties catch")

    # ---- 7. but: 328 people; empathy did not predict, age a little; later two student studies found a link
    def but(self):
        T, k = self.T, "but"
        rng = np.random.default_rng(509)
        e, yv, ag = rng.random(328), rng.random(328), rng.random(328)
        dots = [dot(8, PINK).move_to(P(160 + (i % 20) * 38, 340 + (i // 20) * 38)) for i in range(328)]
        dots_g = VGroup(*dots)
        src = src_pill(SRC_BUT, y=232)
        self.glide(T.start(k) - 0.3, [src, dots_g], what="to the 328")
        n = lab(W_N, 40, INK, 850).move_to(P(540, 1040))
        self.show(T.word(k, "328"), n, shift=UP * px(10), what="328")
        X0, X1, Y0, Y1 = 180, 880, 950, 400
        axes = VGroup(Line(P(X0, Y0), P(X1, Y0), stroke_color=INK, stroke_width=sw(4)),
                      Line(P(X0, Y0), P(X0, Y1), stroke_color=INK, stroke_width=sw(4)))
        xl = lab(W_EMP, 30, DIM, 750).move_to(P((X0 + X1) / 2, Y0 + 40))
        sub = lab(W_EMP_SUB, 32, INK, 800).move_to(P(540, 330))
        yl = lab(W_YAXIS, 28, DIM, 750).move_to(P(X0 + 10, Y1 - 30))
        illu = lab(W_ILLU, 24, DIM, 650).move_to(P(X1 - 70, Y1 - 30))
        to = lambda sx, sy: P(X0 + 20 + (X1 - X0 - 40) * sx, Y0 - 20 - (Y0 - Y1 - 40) * sy)  # noqa: E731
        moves = [d.animate.move_to(to(e[i], yv[i])) if i < 202 else d.animate.set_opacity(0.13)
                 for i, d in enumerate(dots)]
        self.play_at(T.word(k, "կարեկցանքի"), FadeOut(n), Create(axes), FadeIn(xl), FadeIn(sub), FadeIn(yl),
                     FadeIn(illu), LaggedStart(*moves, lag_ratio=0.002), run_time=1.4, what="empathy scatter",
                     sfx="swish", sfx_when="start")
        self.drop(n)
        xl2 = lab(W_AGE, 30, DIM, 750).move_to(xl)
        sy = [yv[i] * 0.75 + (1 - ag[i]) * 0.25 for i in range(328)]
        moves = [d.animate.move_to(to(ag[i], sy[i])).set_opacity(1) for i, d in enumerate(dots)]
        self.play_at(T.word(k, "տարիքը", nth=1), FadeOut(sub), FadeOut(xl), FadeIn(xl2),
                     LaggedStart(*moves, lag_ratio=0.001), run_time=1.4, what="age scatter")
        self.drop(sub, xl)
        later = card(W_LATER, 150, 560, 780, PINK)
        src2 = src_pill(SRC_LATER, y=232)
        dim_ = VGroup(dots_g, axes, xl2, yl, illu)
        self.play_at(T.word(k, "Իսկ"), dim_.animate.set_opacity(0.25), FadeOut(src), FadeIn(src2),
                     FadeIn(later, scale=0.85), run_time=0.5, what="later card", sfx="ding", sfx_when="end")
        self.drop(src)
        self.cur = [src2, dim_, later]

    # ---- 8. unknown: we do not fully know; sure: it is contagious, and oxygen was not confirmed
    def unknown(self):
        T, k = self.T, "unknown"
        boxes = []
        for name, (x0, y0) in zip(W_PIECES, ((160, 380), (560, 380), (160, 600))):
            frame_ = DashedVMobject(rrect(x0, y0, x0 + 360, y0 + 180, None, DIM, 4, 18), num_dashes=40)
            boxes.append(VGroup(frame_, lab(name, 38, DIM, 800).move_to(P(x0 + 180, y0 + 90))).set_opacity(0.35))
        self.glide(T.start(k) - 0.3, boxes, what="to the puzzle")
        self.play_at(T.word(k, "չգիտենք"), LaggedStart(*[b.animate.set_opacity(1) for b in boxes], lag_ratio=0.3),
                     run_time=1.2, what="pieces")
        sure = card(W_SURE, 560, 600, 360, TEAL, 38, check=True)
        self.show(T.word(k, "Հաստատ"), sure, scale=0.8, what="sure", sfx="ding", sfx_when="end")
        no = card(W_O2_NO, 360, 820, 360, RED, 36)
        self.show(T.word(k, "թթվածնի"), no, scale=0.8, what="oxygen no", sfx="thud", sfx_when="end")

    # ---- 9. takeaway: how many times did you yawn?
    def takeaway(self):
        T, k = self.T, "takeaway"
        big = face(340, 0).move_to(P(540, 760))
        self.glide(T.start(k) - 0.3, [big], what="to the question")
        self.play_at(T.word(k, "տեսանյութի"), yawn(big, 2.6), what="one more yawn")
        t = card_title(W_TAKEAWAY, 330, 60)
        self.show(T.word(k, "Քանի՞"), t, shift=UP * px(12), what="how many", sfx="chime", sfx_when="end")
        self.glide(T.end_card + 0.2, self.frame0(), run_time=0.9, what="loop")
