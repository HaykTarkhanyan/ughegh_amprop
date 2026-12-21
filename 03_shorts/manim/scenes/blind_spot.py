"""Blind spot Short (03_shorts/blind_spot): a real test (dot, cross, one eye closed), why it works (no light-sensing cells
where the threads leave the eye) and why nobody notices (the other eye, then the brain, fill the gap). Timed from
blind_spot/build/timeline.json (DECISIONS #42).

The heart of the video is a real test image, not an animation: a white strip with a dot on the left and a cross on the
right, always at the same place and size. It never moves, scales, pulses or fades while a test runs, and the dot is never
erased or dimmed to mimic what the viewer may see (PLAN.md, showcase rules). In `showcase` everything stands still from
«Հեռախոսը» on, in `line_test` from «մոտեցրո՛ւ» on, so a paused frame is a usable test.

Mark geometry: centres 750 px apart (x 165 and 915 of 1080), about 4.7 cm on a 6.8 cm wide phone screen; with the ~15
degree blind-spot angle that gives a distance near 17-18 cm (calculated, S4 in PLAN.md is still open).

v4 (2026-12-22, Aik's comments of 11 Dec): all-Manim on the shared layout (DECISIONS #65, #73); a face, drawn like a mirror
(your right eye is on the right), closes its right eye with a hand over it; the explanation redone with the whole picture:
cells, threads, the exit without cells, a camera push-in, the dot's ray running onto it; the filling-in with two views
that cover each other and the brain painting the gap; pauses 7 s and 3 s down to 1.5 s; source cards.

Colours: teal = seen, light-sensing, pink = not seen, the blind spot, yellow = a signal, ink = the test marks.

Render: python tools/make_short.py blind_spot [--quick] (from 03_shorts/).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain  # noqa: E402
from layout import CX, SOURCE_Y  # noqa: E402

STRIP_Y, DOT_X, CROSS_X = 470, 165, 915
T1, T2 = 208, 300                         # the two title lines above the strip
FACE = (CX, 858)                          # the mirror face under the strip
EYE_DX, EYE_DY, EYE_W = 98, -6, 138
IO = rate_functions.ease_in_out_sine
BACK = rate_functions.ease_out_back
TEST = "փորձը՝ Exploratorium"


def cross_sign(size_px: float, stroke_px: float, color: str = INK) -> VGroup:
    s = px(size_px) / 2
    return VGroup(Line(LEFT * s, RIGHT * s, stroke_color=color, stroke_width=sw(stroke_px)),
                  Line(UP * s, DOWN * s, stroke_color=color, stroke_width=sw(stroke_px)))


def test_strip() -> dict:
    """The test image. Built once; the scene never animates these objects while a test runs."""
    band = rrect(110, STRIP_Y - 90, 970, STRIP_Y + 90, PANEL, FAINT, line_px=3, radius_px=24).set_z_index(-1)
    return {"band": band, "dot": dot(24, INK).move_to(P(DOT_X, STRIP_Y)), "cross": cross_sign(50, 12).move_to(P(CROSS_X, STRIP_Y))}


def lines2(a: str, b: str, bar=MINT, size: float = 66) -> VGroup:
    return two_lines(a, b, size, size, T1, T2, bar=bar, fit=780)


class Eye(VGroup):
    """A front-view eye whose lid can close and whose iris can look around. open_: 1 open, 0 shut."""

    def __init__(self, at: tuple, w: float = EYE_W, open_: float = 1.0, look: tuple = (0.0, 0.0), iris=TEAL):
        super().__init__()
        self.at_, self.w, self.open_, self.look, self.iris = at, w, open_, np.array(look, dtype=float), iris
        self.add(*self._build().submobjects)

    def _build(self) -> VGroup:
        x, y, s, o = self.at_[0], self.at_[1], self.w / 2, self.open_
        n = 14
        us = np.linspace(-1, 1, n)
        bow = 1 - us ** 2
        top = [(x + s * u, y + s * (0.18 - 0.72 * o) * b) for u, b in zip(us, bow)]   # shut: the lid meets the lower rim
        low = [(x + s * u, y + s * (0.18 + 0.30 * o) * b) for u, b in zip(us[::-1], bow[::-1])]
        white = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        white.set_points_as_corners([P(*p) for p in [*top, *low, top[0]]])
        white.joint_type = LineJointType.ROUND
        g = VGroup(white)
        if o > 0.12:
            cy = y + s * (0.18 - 0.21 * o) + self.look[1] * s * 0.16
            cx = x + self.look[0] * s * 0.34
            r = s * 0.40
            h = min(r, s * 0.46 * o)
            g.add(Ellipse(width=px(2 * r), height=px(2 * h), fill_color=self.iris, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(cx, cy)),
                  Ellipse(width=px(r), height=px(min(r, 1.4 * h)), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(cx, cy)),
                  dot(s * 0.09, PANEL).move_to(P(cx + r * 0.3, cy - h * 0.35)))
        else:
            for u in (-0.6, -0.2, 0.2, 0.6):
                bx, by = x + s * u, y + s * 0.2 * (1 - u ** 2)
                g.add(Line(P(bx, by), P(bx + 9 * u, by + 17), stroke_color=INK, stroke_width=sw(5)))
        return g

    def to(self, open_: float | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        o0, l0 = self.open_, self.look.copy()
        o1 = o0 if open_ is None else open_
        l1 = l0 if look is None else np.array(look, dtype=float)

        def upd(m, a):
            m.open_, m.look = o0 + (o1 - o0) * a, l0 + (l1 - l0) * a
            z = m.z_index
            m.become(m._build())
            m.set_z_index(z)

        kw.setdefault("rate_func", IO)
        return UpdateFromAlphaFunc(self, upd, **kw)


def face_plain() -> VGroup:
    """The face without its eyes, as seen in a mirror."""
    x, y = FACE
    ears = VGroup(*[Ellipse(width=px(52), height=px(84), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(
        P(x + s * 212, y + 12)) for s in (-1, 1)])
    head = Ellipse(width=px(430), height=px(480), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(x, y))
    hair = VMobject(fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    hair.set_points_smoothly([P(x + a, y + b) for a, b in ((-212, -30), (-222, -130), (-150, -226), (0, -262), (150, -226), (222, -130), (212, -30),
                                                           (176, -118), (90, -160), (20, -130), (-60, -168), (-170, -120), (-212, -30))])
    brows = VGroup(*[curve([(x + s * 40, y - 84), (x + s * 100, y - 102), (x + s * 158, y - 82)], INK, 10) for s in (-1, 1)])
    nose = curve([(x - 4, y + 10), (x - 20, y + 76), (x + 14, y + 84)], INK, 6)
    mouth = curve([(x - 62, y + 146), (x, y + 172), (x + 62, y + 146)], INK, 8)
    return VGroup(ears, head, hair, brows, nose, mouth)


def palm(at: tuple, h: float = 250) -> VGroup:
    """A flat hand held up, fingers together: it covers an eye."""
    k = h / 250
    fill = mix(SKIN, INK, 0.07)
    arm = rrect(-46, 60, 46, 420, TEAL, INK, radius_px=30)
    fingers = VGroup(*[rrect(-68 + 35 * i, y0, -34 + 35 * i, 40, fill, INK, line_px=4.5, radius_px=17) for i, y0 in enumerate((-96, -122, -118, -88))])
    hand = rrect(-70, -10, 72, 104, fill, INK, line_px=4.5, radius_px=34)
    cover = rrect(-64, -16, 66, 30, fill, None, radius_px=10)
    thumb = rrect(-108, 4, -52, 44, fill, INK, line_px=4.5, radius_px=20).rotate(-0.6)
    g = VGroup(arm, fingers, thumb, hand, cover)
    return g.shift(P(*at) - P(0, 0)).scale(k, about_point=P(*at))


def phone_icon(w: float = 120, h: float = 220) -> VGroup:
    """A portrait phone showing a tiny dot-and-cross strip."""
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(18), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW)
    scr = RoundedRectangle(width=px(w - 22), height=px(h - 40), corner_radius=px(8), fill_color=BG, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5))
    strip = Rectangle(width=px(w - 30), height=px(26), fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(UP * px(h * 0.12))
    return VGroup(body, scr, strip, dot(5, INK).move_to(strip.get_center() + LEFT * px(w * 0.27)),
                  cross_sign(13, 3.5).move_to(strip.get_center() + RIGHT * px(w * 0.27)))


def head_profile() -> VGroup:
    """A side view of a head facing right, with one eye and a shoulder."""
    head = Circle(radius=px(68), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=SW)
    nose = Polygon(np.array([px(62), px(10), 0]), np.array([px(84), px(-12), 0]), np.array([px(60), px(-18), 0]), fill_color=SKIN,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    hair = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
    hair.set_points_smoothly([np.array([px(x), px(y), 0]) for x, y in ((-68, 0), (-60, 40), (-20, 70), (30, 66), (58, 38), (20, 46), (-30, 30),
                                                                       (-50, 0), (-68, 0))])
    eye = Circle(radius=px(8), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(np.array([px(34), px(12), 0]))
    body = RoundedRectangle(width=px(150), height=px(110), corner_radius=px(40), fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                            stroke_width=SW).move_to(np.array([px(-10), px(-120), 0]))
    return VGroup(body, head, nose, hair, eye)


def side_phone(x: float, y: float) -> RoundedRectangle:
    return rrect(x - 16, y - 70, x + 16, y + 70, INK, None, radius_px=9)


class BlindSpot(KitScene):
    SHORT = "blind_spot"
    BEATS = ["hook", "local_setup", "showcase", "notice", "anatomy", "filling", "line_test", "doubt", "takeaway"]
    ALL_MANIM = True
    HOUSE_LAYOUT = True

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    def cite(self, text: str | None) -> list:
        """Animations that swap the source card (None: take it away)."""
        out = [FadeOut(self.src)] if self.src is not None else []
        self.src = src_pill(text, y=SOURCE_Y) if text else None
        return out + ([FadeIn(self.src)] if text else [])

    def make_face(self, right_open: float = 1.0, look: tuple = (0.0, 0.0)) -> dict:
        x, y = FACE
        f = {"plain": face_plain(), "L": Eye((x - EYE_DX, y + EYE_DY), look=look).set_z_index(1),
             "R": Eye((x + EYE_DX, y + EYE_DY), open_=right_open, look=look).set_z_index(1),
             "names": VGroup(lab("ձախ", 40, DIM, 850).move_to(P(x - 300, y + 10)), lab("աջ", 40, DIM, 850).move_to(P(x + 290, y + 10)))}
        f["all"] = VGroup(f["plain"], f["L"], f["R"], f["names"])
        return f

    # ---------------------------------------------------------------- hook
    def hook(self):
        T, k = self.T, "hook"
        self.strip = test_strip()
        self.face = self.make_face()
        self.ttl = lines2("Աչքիդ մի հատվածը", "լույս չի զգում")
        self.src = src_pill("Meermeier et al., 2023", y=SOURCE_Y)
        self.add(*self.strip.values(), *self.face["all"], self.ttl, self.src)
        self.wait(1 / config.frame_rate)
        f = self.face
        self.play(f["L"].to(0.0, run_time=0.16), f["R"].to(0.0, run_time=0.16))
        self.play(f["L"].to(1.0, look=(-0.9, -0.9), run_time=0.22), f["R"].to(1.0, look=(-0.9, -0.9), run_time=0.22))
        self.play_at(T.word(k, "լույս"), f["L"].to(look=(0.9, -0.9), run_time=0.4), f["R"].to(look=(0.9, -0.9), run_time=0.4),
                     pop(VGroup(self.ttl[1], self.ttl[2]), 1.07), run_time=0.4, sfx="pop")

    # ---------------------------------------------------------------- local setup: how to hold the phone
    def local_setup(self):
        T, k = self.T, "local_setup"
        f = self.face
        self.play_at(T.word(k, "Երևանում"), f["L"].to(look=(0, 0), run_time=0.4), f["R"].to(look=(0, 0), run_time=0.4))
        ph = phone_icon(230, 420).move_to(P(CX, 850))
        self.play_at(T.word(k, "հենց"), FadeOut(f["all"], scale=0.9), FadeIn(ph, shift=UP * px(60)), *self.cite(TEST), run_time=0.45)

        def pointer(x, name):
            return VGroup(Arrow(P(x, 690), P(x, 578), buff=0, stroke_color=INK, stroke_width=sw(9), max_tip_length_to_length_ratio=0.3),
                          lab(name, 50, INK, 900).move_to(P(x, 730)))

        a, b = pointer(DOT_X + 20, "կետ"), pointer(CROSS_X - 20, "խաչ")
        self.play_at(T.word(k, "կետն"), GrowArrow(a[0]), FadeIn(a[1], shift=UP * px(14)), run_time=0.4, sfx="pluck1")
        self.play_at(T.word(k, "խաչը"), GrowArrow(b[0]), FadeIn(b[1], shift=UP * px(14)), run_time=0.4, sfx="pluck2")
        # side view: the phone at eye level, about an arm's length away
        hd = head_profile().move_to(P(228, 890))
        eye_y = 862
        side = side_phone(850, eye_y + 6)
        arm = VGroup(Line(P(270, 985), P(842, 915), stroke_color=INK, stroke_width=sw(36)), Line(P(270, 985), P(842, 915), stroke_color=SKIN, stroke_width=sw(27)))
        self.play_at(T.word(k, "Հեռախոսը"), Transform(ph, side), FadeIn(hd, shift=RIGHT * px(40)), FadeIn(arm), run_time=0.6)
        sight = DashedLine(P(272, eye_y), P(830, eye_y), stroke_color=TEAL, stroke_width=sw(7), dash_length=px(18))
        lvl = lab("աչքերի բարձրությամբ", 36, TEAL, 900).move_to(P(552, eye_y - 38))
        self.play_at(T.word(k, "աչքերիդ"), Create(sight), FadeIn(lvl, shift=DOWN * px(8)), run_time=0.6)
        y_b = 1040
        br = VGroup(DoubleArrow(P(262, y_b), P(858, y_b), buff=0, stroke_color=INK, stroke_width=sw(6), tip_length=px(22)),
                    lab("մոտ պարզած ձեռքի հեռավորությամբ", 36, INK, 850).move_to(P(560, y_b + 42)))
        self.play_at(T.word(k, "մոտավորապես"), GrowFromCenter(br[0]), FadeIn(br[1], shift=UP * px(8)), run_time=0.6)
        self.old = VGroup(a, b, ph, hd, arm, sight, lvl, br)

    # ---------------------------------------------------------------- the test: the right eye shuts, then a still image
    def shut_right(self, t_lid: float, t_look: float):
        """The face closes its right eye (a hand covers it) and looks at the cross with the left one."""
        f = self.face
        hand = palm((FACE[0] + EYE_DX + 230, 1330)).set_z_index(4)
        self.play_at(t_lid, f["R"].to(0.0, run_time=0.45), run_time=0.45, sfx="swish")
        self.play(hand.animate(path_arc=0.5).move_to(P(FACE[0] + EYE_DX + 6, 1000)), run_time=0.6, rate_func=IO)
        gaze = DashedLine(P(FACE[0] - EYE_DX + 50, FACE[1] - 60), P(CROSS_X - 14, 592), stroke_color=TEAL, stroke_width=sw(9), dash_length=px(22))
        gaze.add_tip(tip_length=px(28), tip_width=px(28))
        gaze.set_z_index(5)
        self.play_at(t_look, f["L"].to(look=(1.0, -1.0), run_time=0.4), run_time=0.4)
        self.play(Create(gaze), run_time=0.5)
        self.hand, self.gaze = hand, gaze

    def showcase(self):
        T, k = self.T, "showcase"
        new = lines2("Աջ աչքը՝ փակ", "ձախով՝ խաչին")
        self.face = self.make_face()
        self.play_at(T.start(k) - 0.35, FadeOut(self.old), FadeOut(self.ttl), FadeIn(new), FadeIn(self.face["all"]), run_time=0.35)
        self.ttl = new
        self.shut_right(T.word(k, "աջ"), T.word(k, "Ձախ") + 0.1)
        self.play_at(T.word(k, "միայն"), pop(new[2], 1.06), run_time=0.5)
        # from here nothing moves: a paused frame is a usable test
        self.at(T.end(k) + 1.45, "showcase hold")

    # ---------------------------------------------------------------- notice
    def notice(self):
        T, k = self.T, "notice"
        f = self.face
        self.play_at(T.word(k, "կետը"), FadeOut(self.gaze), run_time=0.25)
        wander = arc_arrow(P(CROSS_X - 40, 600), P(DOT_X + 40, 600), PINK, angle=-0.28 * PI, width_px=10, tip_px=32).set_z_index(5)
        self.play_at(T.word(k, "մի՛"), f["L"].to(look=(-1.0, -1.0), run_time=0.4), Create(wander), run_time=0.45)
        no = cross_mark(96, PINK, 20).move_to(P(CX, 690)).set_z_index(6)
        self.play_at(T.word(k, "հայացքով"), Create(no), run_time=0.3, sfx="thud", sfx_when="end")
        gaze = self.gaze.copy()
        ok = check_mark(90, TEAL, 18).move_to(P(840, 700)).set_z_index(6)
        self.play_at(T.word(k, "Շարունակի՛ր"), FadeOut(VGroup(wander, no)), f["L"].to(look=(1.0, -1.0), run_time=0.4), Create(gaze), run_time=0.5)
        self.play_at(T.word(k, "խաչին"), Create(ok), run_time=0.3, sfx="ding", sfx_when="end")
        # nearer, farther: the distance decides
        hd, side = head_profile().move_to(P(228, 860)), side_phone(840, 838)
        arrow = lambda x: DoubleArrow(P(320, 985), P(x, 985), buff=0, stroke_color=INK, stroke_width=sw(7), tip_length=px(26))  # noqa: E731
        dist = arrow(840)
        self.play_at(T.word(k, "Հեռավորությունը") - 0.25, FadeOut(VGroup(f["all"], self.hand, gaze, ok)), FadeOut(self.ttl), run_time=0.25)
        self.play(FadeIn(hd, shift=RIGHT * px(30)), FadeIn(side), GrowFromCenter(dist), run_time=0.35)
        for x, rt in ((500, 0.75), (780, 0.75), (590, 0.7)):
            self.play(side.animate.move_to(P(x, 838)), Transform(dist, arrow(x)), run_time=rt, rate_func=IO)
        chips = [VGroup(phone_icon(92, 160), lab("էկրան", 38, INK, 850)).arrange(DOWN, buff=px(16)),
                 VGroup(VGroup(dot(13, INK), DoubleArrow(ORIGIN, RIGHT * px(130), buff=0, stroke_color=DIM, stroke_width=sw(6), tip_length=px(20)),
                               cross_sign(30, 7)).arrange(RIGHT, buff=px(10)), lab("նշանների", 38, INK, 850), lab("հեռավորություն", 38, INK, 850)
                        ).arrange(DOWN, buff=px(14)),
                 VGroup(head_profile().scale(0.8), lab("դու", 38, INK, 850)).arrange(DOWN, buff=px(16))]
        for m, x in zip(chips, (240, 540, 840)):
            m.move_to(P(x, 850))
        self.play_at(T.word(k, "էկրանից") - 0.3, FadeOut(VGroup(hd, side, dist), shift=UP * px(20)), FadeIn(chips[0], shift=UP * px(24)), run_time=0.45)
        self.play_at(T.word(k, "նշանների"), FadeIn(chips[1], shift=UP * px(24)), run_time=0.45)
        self.play_at(T.word(k, "քեզնից"), FadeIn(chips[2], shift=UP * px(24)), run_time=0.35)
        self.old = VGroup(*chips)

    # ---------------------------------------------------------------- anatomy: the exit has no light-sensing cells
    def big_eye(self) -> dict:
        C, R = np.array([540.0, 640.0]), 250.0
        N = np.array([345.0, 640.0])          # nodal point, behind the cornea
        crs, dt = np.array([165.0, 640.0]), None
        ang = np.radians(24)                  # drawn wider than the real ~15 degrees so the exit reads clearly (schematic)
        dt = np.array([165.0, 640.0 + (N[0] - 165.0) * np.tan(ang)])

        def hit(o):
            d = (N - o) / np.linalg.norm(N - o)
            f = N - C
            b = 2 * np.dot(f, d)
            t = (-b + np.sqrt(b * b - 4 * (np.dot(f, f) - (R - 16) ** 2))) / 2
            return N + t * d

        fovea, disc = hit(crs), hit(dt)
        a_disc = np.arctan2(-(disc[1] - C[1]), disc[0] - C[0])
        on = lambda a, r: np.array([C[0] + r * np.cos(a), C[1] - r * np.sin(a)])  # noqa: E731
        ball = Circle(radius=px(R), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(*C))
        bulge = VMobject(fill_color=mix(TEAL, PANEL, 0.8), fill_opacity=1, stroke_color=INK, stroke_width=SW)
        rim = [on(PI + s * 0.62, R) for s in (-1, 1)]
        bulge.set_points_smoothly([P(*rim[1]), P(C[0] - R - 34, C[1] + 66), P(C[0] - R - 50, C[1]), P(C[0] - R - 34, C[1] - 66), P(*rim[0])])
        lens = Ellipse(width=px(56), height=px(170), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(N[0] + 8, N[1]))
        wall = Arc(radius=px(R - 12), start_angle=-1.9, angle=3.8, stroke_color=mix(TEAL, PANEL, 0.35), stroke_width=sw(10)).move_arc_center_to(P(*C))
        cells, angs = VGroup(), [a for a in np.linspace(-1.8, 1.8, 41) if abs(a - a_disc) > 0.15]
        for a in angs:
            cells.add(Line(P(*on(a, R - 17)), P(*on(a, R - 45)), stroke_color=TEAL, stroke_width=sw(11)).set_cap_style(CapStyleType.ROUND))
        out = np.array([np.cos(a_disc), -np.sin(a_disc)])
        perp = np.array([-out[1], out[0]])
        end = disc + out * 190
        nerve = Polygon(*[P(*p) for p in (disc + perp * 24, end + perp * 30, end - perp * 30, disc - perp * 24)], fill_color=HEAD, fill_opacity=1,
                        stroke_color=INK, stroke_width=sw(5)).set_z_index(-1)
        threads, paths = VGroup(), []
        for i, a in enumerate(angs[1::3]):
            s0 = on(a, R - 50)
            mid = (s0 + disc) / 2 + (C - (s0 + disc) / 2) * 0.16
            lane = perp * (9 * ((i % 5) - 2))
            pts = [P(*s0), P(*mid), P(*(disc + lane * 0.6)), P(*(disc + out * 100 + lane)), P(*(end + lane))]
            m = VMobject(stroke_color=DIM, stroke_width=sw(4.5))
            m.set_points_smoothly(pts)
            threads.add(m)
        return dict(C=C, R=R, N=N, crs=crs, dt=dt, fovea=fovea, disc=disc, a_disc=a_disc, on=on, end=end, ball=ball, bulge=bulge, lens=lens, wall=wall,
                    cells=cells, angs=angs, nerve=nerve, threads=threads)

    def pulses(self, e: dict, t: float, run: float, idx=None):
        """Yellow signals run along the threads from the cells out to the brain."""
        ths = [e["threads"][i] for i in (idx or range(len(e["threads"])))]
        ds = [dot(11, YELLOW, INK, 3).move_to(th.get_start()).set_z_index(4) for th in ths]
        self.play_at(t, LaggedStart(*[Succession(FadeIn(d, run_time=0.05), MoveAlongPath(d, th, rate_func=IO), FadeOut(d, run_time=0.05))
                                      for d, th in zip(ds, ths)], lag_ratio=0.06), run_time=run)
        self.remove(*ds)

    def anatomy(self):
        T, k = self.T, "anatomy"
        e = self.big_eye()
        base = VGroup(e["bulge"], e["ball"], e["lens"])
        self.soft_cut(T.start(k) - 0.4, lambda: (self.drop(self.old, *self.strip.values()), self.add(base)), y0=150, y1=1118)
        self.play_at(T.word(k, "հետևի"), Create(e["wall"]), *self.cite("Meermeier et al., 2023 · սխեմա"), run_time=0.8)
        name = lab("ցանցաթաղանթ", 46, TEAL, 900).move_to(P(CX, 960))
        lead = Line(P(620, 925), P(*e["on"](-1.25, e["R"] - 2)), stroke_color=TEAL, stroke_width=sw(5))
        self.play_at(T.word(k, "ցանցաթաղանթն"), FadeIn(name, shift=UP * px(12)), Create(lead), run_time=0.45)
        # a screen of light-sensing cells: they grow along the wall, light comes in and they flash
        self.play_at(T.word(k, "լույսն"), LaggedStart(*[GrowFromPoint(c, c.get_start()) for c in e["cells"]], lag_ratio=0.05), run_time=1.3)
        rays = VGroup(*[VMobject(stroke_color=YELLOW, stroke_width=sw(8)).set_points_as_corners([P(140, y), P(e["N"][0], y1), P(*e["on"](a, e["R"] - 40))])
                        for y, y1, a in ((560, 600, -0.32), (640, 640, 0.0), (720, 680, 0.3))])
        self.play_at(T.word(k, "ծածկված"), *[Create(r) for r in rays], run_time=0.45)
        self.play(LaggedStart(*[c.animate(rate_func=there_and_back).set_stroke(YELLOW, width=sw(16)) for c in e["cells"][8:32]], lag_ratio=0.03),
                  FadeOut(rays), run_time=0.8)
        # their signal runs along thin threads to the brain
        self.add(e["nerve"])
        self.play_at(T.word(k, "Դրանց"), FadeIn(e["nerve"]), LaggedStart(*[Create(t) for t in e["threads"]], lag_ratio=0.05), run_time=1.6)
        ex, ey = e["end"]
        brain = Brain(width_px=210, pose="stand", face="smile", legs=False).place(P(ex + 40, ey + 20))
        self.play_at(T.word(k, "գնում"), FadeIn(brain, scale=0.6), run_time=0.4)
        self.pulses(e, T.word(k, "ուղեղ"), 0.9)
        self.play(brain.face_to("grin", run_time=0.2))
        # all of them meet in one place and leave the eye there
        ring_ = Circle(radius=px(46), stroke_color=PINK, stroke_width=sw(11), fill_opacity=0).move_to(P(*e["disc"])).set_z_index(5)
        self.play_at(T.word(k, "թելերը"), *[t.animate(rate_func=there_and_back).set_stroke(YELLOW, width=sw(8)) for t in e["threads"]], run_time=0.8)
        self.play_at(T.word(k, "մեկ"), Create(ring_), run_time=0.4, sfx="ding", sfx_when="end")
        self.pulses(e, T.word(k, "այդտեղից"), 1.3)
        # the camera goes there: no cells at the exit
        self.guard(True)
        near = (e["disc"][0] - 40, e["disc"][1] + 10)
        self.play_at(T.word(k, "Հենց"), self.cam_to(0.36, near, (540, 640)), ring_.animate.set_stroke(width=sw(5)), run_time=0.8, rate_func=IO,
                     sfx="whoosh", sfx_when="mid")
        nearby = [c for c, a in zip(e["cells"], e["angs"]) if abs(a - e["a_disc"]) < 0.75]
        self.play_at(T.word(k, "լույսն", 1), LaggedStart(*[c.animate(rate_func=there_and_back).set_stroke(YELLOW, width=sw(17)) for c in nearby], lag_ratio=0.12),
                     run_time=0.9)
        gap = DashedVMobject(Circle(radius=px(46), stroke_color=PINK, stroke_width=sw(7)), num_dashes=16).move_to(ring_).set_z_index(5)
        self.play_at(T.word(k, "չկան"), FadeOut(ring_), Create(gap), run_time=0.35, sfx="thud")
        spot = self.hud(lab("կույր բիծ", 92, PINK, 900).move_to(P(CX, 300)))
        self.play_at(T.word(k, "կույր"), FadeIn(spot, scale=1.4), run_time=0.35, sfx="chime")
        tag_ = lab("կույր բիծ", 50, PINK, 900).move_to(P(455, 440))
        lead2 = Line(P(560, 455), P(*e["disc"]) + LEFT * px(44) + UP * px(20), stroke_color=PINK, stroke_width=sw(5))
        self.play_at(T.word(k, "է", 3), self.cam_home(), FadeOut(spot), FadeIn(tag_), FadeIn(lead2), FadeOut(name), FadeOut(lead), run_time=0.6, rate_func=IO)
        self.guard(False)
        # the dot's picture runs along the wall and lands on the exit
        crs, dt = cross_sign(54, 12).move_to(P(*e["crs"])), dot(23, INK).move_to(P(*e["dt"]))
        self.play_at(max(self.now, T.word(k, "կետի") - 0.25), FadeIn(crs, scale=0.5), FadeIn(dt, scale=0.5), run_time=0.25)
        end_a = e["a_disc"]
        ray = VMobject(stroke_color=TEAL, stroke_width=sw(9)).set_z_index(3)
        img = dot(15, TEAL, INK, 3).set_z_index(4)

        def land(m, a, start=0.95):
            ang = start * end_a * 0.45 + (end_a - start * end_a * 0.45) * a
            y0 = 640 + (e["dt"][1] - 640) * (0.45 + 0.55 * a)
            dt.move_to(P(165, y0))
            tip = P(*e["on"](ang, e["R"] - 30))
            col = mix(TEAL, PINK, max(0.0, (a - 0.85) / 0.15))
            m.set_points_as_corners([P(188, y0), P(*e["N"]), tip]).set_stroke(col)
            img.move_to(tip).set_fill(col)

        land(ray, 0.0)
        self.add(ray, img)
        self.play_at(T.word(k, "պատկերն"), UpdateFromAlphaFunc(ray, land), run_time=0.95, rate_func=IO)
        self.play_at(T.word(k, "ընկնում"), pop(gap, 1.35), FadeOut(img, scale=0.2), brain.face_to("flat", run_time=0.3), run_time=0.4, sfx="thud")
        self.play_at(T.word(k, "չես"), brain.pose_to("shrug", face="worried", run_time=0.35), Create(nope := cross_mark(70, PINK, 16).move_to(P(165, e["dt"][1] + 80))),
                     run_time=0.35)
        self.old = VGroup(base, e["wall"], e["cells"], e["nerve"], e["threads"], gap, tag_, lead2, crs, dt, ray, nope)
        self.people = [brain]

    # ---------------------------------------------------------------- filling: the other eye, then the brain
    COLS, ROWS_, CW, CH = 15, 5, 640, 230

    def view(self, y: float, hole: int, x: float = 580) -> dict:
        """One eye's picture: wallpaper dots on a card, with that eye's gap (column `hole`)."""
        card_ = rrect(x - self.CW / 2, y - self.CH / 2, x + self.CW / 2, y + self.CH / 2, PANEL, INK, radius_px=24)
        dots, gap = VGroup(), VGroup()
        for c in range(self.COLS):
            for r in range(self.ROWS_):
                p = (x + (c - 7) * 41, y + (r - 2) * 41)
                d = dot(9, TEAL if (c + r) % 2 else YELLOW).move_to(P(*p))
                (gap if np.hypot(c - hole, r - 2) < 1.7 else dots).add(d)
        rim = DashedVMobject(Circle(radius=px(68), stroke_color=PINK, stroke_width=sw(7)), num_dashes=18).move_to(P(x + (hole - 7) * 41, y))
        return dict(card=card_, dots=dots, gap=gap, rim=rim, all=VGroup(card_, dots, rim))

    def filling(self):
        T, k = self.T, "filling"
        ttl = lines2("Ինչո՞ւ անցք", "չես տեսնում", bar=YELLOW)
        A, B = self.view(480, 3), self.view(780, 11)
        eL, eR = Eye((190, 480), 120).set_z_index(1), Eye((190, 780), 120).set_z_index(1)
        nL, nR = lab("ձախ", 36, DIM, 850).move_to(P(190, 555)), lab("աջ", 36, DIM, 850).move_to(P(190, 855))
        for p in self.people:
            p.clear_updaters()
        self.soft_cut(T.start(k) - 0.12, lambda: (self.drop(self.old, *self.people), self.add(ttl)), y0=150, y1=1118)
        self.play_at(T.word(k, "սովորաբար"), *self.cite("Magnussen et al., 2007 · He & Davis, 2001 · սխեմա"), run_time=0.35)
        # each eye has its own gap, in another place
        self.play_at(T.word(k, "Երկու") - 0.3, FadeIn(eL, shift=RIGHT * px(20)), FadeIn(nL), FadeIn(eR, shift=RIGHT * px(20)), FadeIn(nR), FadeIn(A["card"]), FadeIn(A["dots"]),
                     FadeIn(B["card"]), FadeIn(B["dots"]), run_time=0.5)
        self.play_at(T.word(k, "կույր"), Create(A["rim"]), Create(B["rim"]), run_time=0.6, sfx="pop")
        self.play_at(T.word(k, "տարբեր"), pop(A["rim"], 1.25), pop(B["rim"], 1.25), run_time=0.6)
        # together: what one misses the other sees
        copy_ = B["all"].copy()
        self.play_at(T.word(k, "մեկի"), copy_.animate.shift(UP * px(300)), A["rim"].animate.set_stroke(opacity=0), run_time=0.9, rate_func=IO)
        self.play_at(T.word(k, "տեսնում", 1) - 0.1, FadeIn(A["gap"]), FadeIn(ok := check_mark(84, TEAL, 18).move_to(P(840, 395)).set_z_index(5)), run_time=0.4,
                     sfx="ding", sfx_when="end")
        # but the right eye was shut
        self.play_at(T.word(k, "մի"), eR.to(0.0, run_time=0.4), FadeOut(ok), run_time=0.4, sfx="swish")
        self.play(FadeOut(copy_, shift=DOWN * px(40)), FadeOut(A["gap"]), FadeOut(B["all"]), A["rim"].animate.set_stroke(opacity=1), run_time=0.5)
        q = lab("?", 110, PINK, 900).move_to(A["rim"]).set_z_index(5)
        self.play_at(T.word(k, "անցք", 1), FadeIn(q, scale=0.4), run_time=0.35, rate_func=BACK)
        # the brain paints the place over with what is around it
        self.at(T.word(k, "Ուղեղդ") - 0.3)
        brain = Brain(width_px=330, pose="reach_up", face="smile").place(P(640, 1090))
        self.play(FadeIn(brain, shift=UP * px(60)), run_time=0.35)
        brain.idle()
        gx, gy = 580 + (3 - 7) * 41, 480
        brush_ = VGroup(rrect(-9, -10, 9, 150, "#B98A5E", INK, line_px=4, radius_px=8), rrect(-19, -52, 19, -6, YELLOW, INK, line_px=4, radius_px=10)).rotate(-0.5)
        brush_.move_to(P(gx + 90, gy + 130)).set_z_index(6)
        self.play_at(T.word(k, "այդ"), FadeIn(brush_, scale=0.6), FadeOut(q), run_time=0.3)
        ordered = sorted(A["gap"], key=lambda d: -np.linalg.norm(d.get_center() - P(gx, gy)))
        sweep = UpdateFromAlphaFunc(brush_, lambda m, a: m.move_to(P(gx + 62 + 34 * np.cos(a * 6 * PI), gy + 78 + 40 * np.sin(a * 6 * PI) - 20 * a)))
        self.play_at(T.word(k, "լրացրեց"), LaggedStart(*[GrowFromCenter(d) for d in ordered], lag_ratio=0.25), sweep, run_time=1.7, rate_func=linear)
        self.play_at(max(self.now, T.word(k, "պատկերով")), FadeOut(A["rim"]), FadeOut(brush_), pop(VGroup(A["dots"], A["gap"]), 1.04), brain.pose_to("cheer", face="grin", run_time=0.4),
                     run_time=0.4, sfx="chime")
        self.old = VGroup(ttl, A["all"], A["gap"], eL, eR, nL, nR)
        self.people = [brain]

    # ---------------------------------------------------------------- the line test: again a still image
    def line_test(self):
        T, k = self.T, "line_test"
        s = self.strip = test_strip()
        self.face = self.make_face()
        q = lines2("Կետը կորավ,", "գիծը շարունակվո՞ւմ է")
        for p in self.people:
            p.clear_updaters()
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.old, *self.people), self.add(*s.values(), *self.face["all"])), y0=150, y1=1118)
        self.play_at(T.word(k, "Կետի") - 0.2, *self.cite(TEST), run_time=0.35)
        line_ = Line(P(125, STRIP_Y), P(955, STRIP_Y), stroke_color=INK, stroke_width=sw(9)).set_z_index(-0.5)
        self.play_at(T.word(k, "միջով"), Create(line_), run_time=0.9, rate_func=IO, sfx="swish")
        self.play_at(T.word(k, "անցկացնենք") + 0.4, FadeIn(q), run_time=0.35)
        self.shut_right(T.word(k, "փակի՛ր"), T.word(k, "ձախով"))
        self.line, self.ttl = line_, q
        # from here nothing moves: a paused frame is a usable test
        self.at(T.end(k) + 1.45, "line test hold")

    # ---------------------------------------------------------------- doubt: continuing the picture is not seeing
    def doubt(self):
        T, k = self.T, "doubt"
        ys = (430, 740)
        names = [lab(n, 44, INK, 900).move_to(P(CX, y - 125)) for n, y in zip(("իրականում", "տեսնում ես"), ys)]
        cards = [rrect(140, y - 85, 940, y + 85, PANEL, INK, radius_px=24) for y in ys]
        strokes = lambda y, x0, x1: VGroup(*[Line(P(x0, y + d), P(x1, y + d), stroke_color=TEAL, stroke_width=sw(13)) for d in (-48, -16, 16, 48)])  # noqa: E731
        g0, g1 = 470, 610
        top = VGroup(strokes(ys[0], 160, g0), strokes(ys[0], g1, 920))
        low = VGroup(strokes(ys[1], 160, g0), strokes(ys[1], g1, 920))
        star = Star(n=5, outer_radius=px(52), inner_radius=px(23), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(CX, ys[0]))
        hole = lambda y: DashedVMobject(Circle(radius=px(72), stroke_color=PINK, stroke_width=sw(7)), num_dashes=18).move_to(P(CX, y))  # noqa: E731
        h0, h1 = hole(ys[0]), hole(ys[1])
        brain = Brain(width_px=300, pose="think", face="flat").place(P(CX, 1105))
        self.soft_cut(T.start(k) - 0.35, lambda: (self.drop(self.face["all"], self.hand, self.gaze, self.line, self.ttl, *self.strip.values()),
                                                  self.add(names[0], cards[0], top, h0, brain)), y0=150, y1=1118)
        self.play_at(T.word(k, "չգիտի"), *self.cite("He & Davis, 2001 · սխեմա"), brain.pose_to("shrug", face="worried", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "այդտեղ"), pop(h0, 1.15), run_time=0.4)
        self.play_at(T.word(k, "ինչ"), GrowFromCenter(star), run_time=0.4, rate_func=BACK, sfx="pop")
        self.play_at(T.word(k, "Այն") - 0.45, FadeIn(names[1]), FadeIn(cards[1]), FadeIn(low), Create(h1), run_time=0.4)
        fill_l, fill_r = strokes(ys[1], g0, CX), strokes(ys[1], g1, CX)
        self.play_at(T.word(k, "շարունակում"), *[Create(x) for x in (*fill_l, *fill_r)], brain.pose_to("reach_up", face="grin", run_time=0.5), run_time=1.0,
                     sfx="ding", sfx_when="end")
        self.play_at(T.word(k, "պատկերը"), FadeOut(h1), pop(VGroup(low, fill_l, fill_r), 1.03), run_time=0.5)
        # no signal from there: the star never shows below
        drop_ = Arrow(P(CX, ys[0] + 95), P(CX, ys[1] - 160), buff=0, stroke_color=DIM, stroke_width=sw(9), max_tip_length_to_length_ratio=0.4)
        no = cross_mark(70, PINK, 17).move_to(P(CX + 62, (ys[0] + ys[1]) / 2 - 38))
        self.play_at(T.word(k, "այդ", 1), pop(star, 1.35), run_time=0.5)
        self.play_at(T.word(k, "ոչ"), GrowArrow(drop_), run_time=0.3)
        self.play(Create(no), run_time=0.3, )
        self.sfx("thud")
        self.old = VGroup(*names, *cards, top, low, fill_l, fill_r, star, h0, drop_, no)
        self.people = [brain]

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T, k = self.T, "takeaway"
        s = self.strip = test_strip()
        f = self.face = self.make_face()
        end = lines2("Տեսածդ նաև", "ուղեղիդ լրացրածն է", bar=YELLOW)
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.old, *self.people), self.add(*s.values(), *f["all"])), run_out=0.15, run_in=0.2, y0=150, y1=1118)
        self.play_at(T.word(k, "նաև") - 0.15, *self.cite(None), FadeIn(end[0]), run_time=0.3)
        self.play_at(T.word(k, "ուղեղիդ"), GrowFromEdge(end[1], LEFT), FadeIn(end[2]), run_time=0.4, sfx="ding")
        self.play_at(T.word(k, "լրացրածն") + 0.2, f["R"].to(0.0, run_time=0.2), run_time=0.2)
        self.play(f["R"].to(1.0, run_time=0.25))
        # back to the first frame for the loop, under the end card
        first = lines2("Աչքիդ մի հատվածը", "լույս չի զգում")
        self.play_at(T.end_card + 0.2, FadeOut(end), FadeIn(first), FadeIn(src_pill("Meermeier et al., 2023", y=SOURCE_Y)), run_time=0.8)
