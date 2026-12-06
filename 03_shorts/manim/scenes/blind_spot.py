"""Blind spot Short (03_shorts/blind_spot): the picture, timed from blind_spot/build/timeline.json (DECISIONS #42, #44).

The heart of this video is a real test image, not an animation: a white strip with a dot on the left and a cross on
the right, at the same place and size from the first frame to the last. It never moves, scales, pulses or fades, and
the dot is never erased or dimmed to mimic what the viewer may see (PLAN.md, showcase rules). During `showcase` and
`line_test` (the two test holds) nothing on screen moves at all, so a paused frame is a usable test. Explanations live
outside the strip: instructions above it, diagrams below it.

Mark geometry: centres 780 px apart (x 150 and 930 of 1080) at equal height, about 4.6-5 cm on a 6.4-7 cm wide
portrait phone; kept ~150 px from the side edges because tall phones crop the sides of a 9:16 video. The PLAN's
5-6 cm target and its ~20 cm search distance (from the ~15 degree blind-spot angle) still need the real-phone check
(S4). Facts: blind_spot/PLAN.md. Icons: OpenMoji (blind_spot/assets/openmoji, credits.json there).

Colours: teal = seen / the fixation path, pink = not seen / the blind spot, ink = the test marks.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py blind_spot-preview -- uv run manim --disable_caching -o blind_spot_preview scenes/blind_spot.py BlindSpot
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py blind_spot-final -- uv run manim --disable_caching -o blind_spot scenes/blind_spot.py BlindSpot
Runtime: the 30 fps preview took 112 s on this laptop (2026-12-06), plus any wait for the render lock.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

ICONS = SHORTS / "blind_spot" / "assets" / "openmoji"
SEED = 509

STRIP_Y = 470  # centre of the test strip (Remotion px)
DOT_X, CROSS_X = 150, 930
TOP1, TOP2 = 208, 300  # the two text lines above the strip
SRC_Y = 1154


def ic(code: str, h: float) -> VMobject:
    return icon(ICONS / f"{code}.svg", h)


def source(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def cross_sign(size_px: float, stroke_px: float, color: str = INK) -> VGroup:
    s = px(size_px) / 2
    return VGroup(Line(LEFT * s, RIGHT * s, stroke_color=color, stroke_width=sw(stroke_px)),
                  Line(UP * s, DOWN * s, stroke_color=color, stroke_width=sw(stroke_px)))


def test_strip() -> dict:
    """The test image. Built once; the scene never animates these objects."""
    band = RoundedRectangle(width=px(1000), height=px(180), corner_radius=px(24), fill_color=PANEL, fill_opacity=1,
                            stroke_color=FAINT, stroke_width=sw(3)).move_to(P(540, STRIP_Y))
    d = Circle(radius=px(24), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(DOT_X, STRIP_Y))
    c = cross_sign(64, 12).move_to(P(CROSS_X, STRIP_Y))
    return {"band": band, "dot": d, "cross": c}


def text_lines(a: str, b: str, size: float = 66, color_b: str = INK) -> VGroup:
    return VGroup(label(a, size=size, weight=900).move_to(P(540, TOP1)),
                  label(b, size=size, weight=900, color=color_b).move_to(P(540, TOP2)))


def phone_icon(w: float = 120, h: float = 220) -> VGroup:
    """A portrait phone showing a tiny dot-and-cross strip."""
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(18), fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW)
    scr = RoundedRectangle(width=px(w - 22), height=px(h - 40), corner_radius=px(8), fill_color=BG, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(2.5))
    strip = Rectangle(width=px(w - 30), height=px(26), fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(
        UP * px(h * 0.12))
    d = Circle(radius=px(4), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(strip.get_center() + LEFT * px(w * 0.32))
    c = cross_sign(11, 3).move_to(strip.get_center() + RIGHT * px(w * 0.32))
    return VGroup(body, scr, strip, d, c)


def head_profile() -> VGroup:
    """A simple side view of a head facing right, with one eye and a shoulder."""
    head = Circle(radius=px(68), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=SW)
    nose = Polygon(np.array([px(62), px(10), 0]), np.array([px(84), px(-12), 0]), np.array([px(60), px(-18), 0]),
                   fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    hair = VMobject(fill_color=INK, fill_opacity=1, stroke_width=0)
    hair.set_points_smoothly([np.array([px(x), px(y), 0]) for x, y in
                              ((-68, 0), (-60, 40), (-20, 70), (30, 66), (58, 38), (20, 46), (-30, 30), (-50, 0),
                               (-68, 0))])
    eye = Circle(radius=px(7), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(np.array([px(34), px(12), 0]))
    body = RoundedRectangle(width=px(150), height=px(110), corner_radius=px(40), fill_color=HEAD, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW).move_to(np.array([px(-10), px(-120), 0]))
    return VGroup(body, head, nose, hair, eye)


def almond(open_: bool = True, w: float = 120) -> VGroup:
    """A front-view eye; closed = a lid line with lashes."""
    s = px(w) / 2
    if open_:
        top = ArcBetweenPoints(LEFT * s, RIGHT * s, angle=-0.9)
        bot = ArcBetweenPoints(RIGHT * s, LEFT * s, angle=-0.9)
        shape = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        shape.set_points(np.concatenate([top.points, bot.points]))
        iris = Circle(radius=s * 0.38, fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
        pupil = Circle(radius=s * 0.16, fill_color=INK, fill_opacity=1, stroke_width=0)
        return VGroup(shape, iris, pupil)
    lid = ArcBetweenPoints(LEFT * s, RIGHT * s, angle=0.9, stroke_color=INK, stroke_width=sw(6))
    lashes = VGroup(*[Line(lid.point_from_proportion(p), lid.point_from_proportion(p) + DOWN * px(16) +
                           RIGHT * px(6 * (p - 0.5) * 2), stroke_color=INK, stroke_width=sw(4)) for p in (0.25, 0.5, 0.75)])
    return VGroup(lid, lashes)


class BlindSpot(ShortScene):
    SHORT = "blind_spot"

    # ---------------------------------------------------------------- hook
    def hook(self):
        T = self.T
        s = test_strip()
        self.strip = s
        self.add(s["band"], s["dot"], s["cross"])
        txt = text_lines("Աչքիդ մի հատվածը", "լույս չի զգում")
        self.src = source("Meermeier et al., 2023 · փորձը՝ Exploratorium")
        self.add(txt, self.src)
        self.wait(1 / config.frame_rate)
        hl = Rectangle(width=txt[1].width + px(26), height=txt[1].height + px(20), fill_color=MINT, fill_opacity=1,
                       stroke_width=0).move_to(txt[1]).set_z_index(-1)
        self.play_at(T.word("hook", "լույս"), GrowFromEdge(hl, LEFT), run_time=0.6)
        self.hook_txt = VGroup(txt, hl)

    # ---------------------------------------------------------------- local setup: how to hold the phone
    def local_setup(self):
        T = self.T
        ph = phone_icon().move_to(P(540, 800))
        self.play_at(T.word("local_setup", "հեռախոսիդ"), FadeIn(ph, shift=UP * px(30)),
                     Transform(self.src, source("Փորձը՝ Exploratorium")), run_time=0.5)
        k_dot = VGroup(Arrow(P(DOT_X, 690), P(DOT_X, 590), buff=0, stroke_color=INK, stroke_width=sw(6),
                             max_tip_length_to_length_ratio=0.25),
                       label("կետ", size=44, weight=900).move_to(P(DOT_X, 730)))
        k_cross = VGroup(Arrow(P(CROSS_X, 690), P(CROSS_X, 590), buff=0, stroke_color=INK, stroke_width=sw(6),
                               max_tip_length_to_length_ratio=0.25),
                         label("խաչ", size=44, weight=900).move_to(P(CROSS_X, 730)))
        self.play_at(T.word("local_setup", "կետն"), GrowArrow(k_dot[0]), FadeIn(k_dot[1], shift=UP * px(10)),
                     run_time=0.45)
        self.play_at(T.word("local_setup", "խաչը"), GrowArrow(k_cross[0]), FadeIn(k_cross[1], shift=UP * px(10)),
                     run_time=0.45)
        # side view: the phone at eye level, about an arm's length away
        hd = head_profile().move_to(P(210, 900))
        side = RoundedRectangle(width=px(30), height=px(130), corner_radius=px(8), fill_color=INK, fill_opacity=1,
                                stroke_width=0).move_to(P(840, 872))
        eye_pt = hd[4].get_center()
        arm = Line(P(250, 990), P(830, 930), stroke_color=SKIN, stroke_width=sw(26))
        arm_line = Line(P(250, 990), P(830, 930), stroke_color=INK, stroke_width=sw(32)).set_z_index(-1)
        sight = DashedLine(eye_pt, np.array([side.get_left()[0], eye_pt[1], 0]), stroke_color=TEAL, stroke_width=sw(5),
                           dash_length=px(14))
        self.play_at(T.word("local_setup", "Հեռախոսը"), ReplacementTransform(ph, side), FadeIn(hd, shift=RIGHT * px(30)),
                     FadeIn(arm_line), FadeIn(arm), run_time=0.6)
        lvl = label("աչքերի բարձրությամբ", size=34, weight=850, color=TEAL).move_to(
            np.array([(eye_pt[0] + side.get_left()[0]) / 2, eye_pt[1], 0]) + UP * px(36))
        self.play_at(T.word("local_setup", "աչքերիդ"), Create(sight), FadeIn(lvl, shift=DOWN * px(8)), run_time=0.6)
        y_b = 1058
        br = VGroup(Line(P(250, y_b), P(840, y_b), stroke_color=INK, stroke_width=sw(5)),
                    Line(P(250, y_b - 14), P(250, y_b + 14), stroke_color=INK, stroke_width=sw(5)),
                    Line(P(840, y_b - 14), P(840, y_b + 14), stroke_color=INK, stroke_width=sw(5)))
        arm_t = label("մոտ պարզած ձեռքի հեռավորությամբ", size=32, weight=850).move_to(P(545, y_b + 36))
        self.play_at(T.word("local_setup", "մոտավորապես"), Create(br), FadeIn(arm_t, shift=UP * px(8)), run_time=0.6)
        self.setup_stuff = VGroup(k_dot, k_cross, hd, side, arm, arm_line, sight, lvl, br, arm_t)
        # just before the test: the instructions replace the hook line, everything below the strip goes;
        # from the first frame of `showcase` nothing moves
        inst = text_lines("Աջ աչքը՝ փակ", "ձախով՝ խաչին", color_b=TEAL)
        cue = VGroup(Arrow(P(CROSS_X, 700), P(CROSS_X, 590), buff=0, stroke_color=TEAL, stroke_width=sw(8),
                           max_tip_length_to_length_ratio=0.25))
        self.play_at(T.start("showcase") - 0.46, FadeOut(self.setup_stuff), FadeOut(self.hook_txt),
                     FadeIn(inst), FadeIn(cue), run_time=0.4)
        self.inst = VGroup(inst, cue)

    # ---------------------------------------------------------------- the test (7 s pause): a still image
    def showcase(self):
        self.at(self.T.end("showcase"), "showcase hold")

    # ---------------------------------------------------------------- notice
    def notice(self):
        T = self.T
        self.play_at(T.start("notice") + 0.02, FadeOut(self.inst), run_time=0.3)
        wander = ArcBetweenPoints(P(CROSS_X - 30, 620), P(DOT_X + 30, 620), angle=-0.5 * PI, stroke_color=PINK,
                                  stroke_width=sw(7))
        wander.add_tip(tip_length=px(26), tip_width=px(26))
        wander.get_tip().set_fill(PINK, opacity=1).set_stroke(PINK, width=0)
        no = cross_mark(70, PINK, 14).move_to(wander.point_from_proportion(0.5))
        self.play_at(T.word("notice", "փնտրիր"), Create(wander), run_time=0.5)
        self.play(Create(no), run_time=0.3)
        self.sfx("thud")
        stay = Arrow(P(CROSS_X, 760), P(CROSS_X, 590), buff=0, stroke_color=TEAL, stroke_width=sw(9),
                     max_tip_length_to_length_ratio=0.2)
        ok = check_mark(70, TEAL, 14).move_to(P(CROSS_X - 90, 700))
        self.play_at(T.word("notice", "Շարունակի՛ր"), FadeOut(VGroup(wander, no)), GrowArrow(stay), Create(ok),
                     run_time=0.5, sfx="ding", sfx_when="end")
        # the distance changes; how far depends on the screen, the marks and you
        hd = head_profile().scale(0.75).move_to(P(200, 900))
        side = RoundedRectangle(width=px(26), height=px(110), corner_radius=px(8), fill_color=INK, fill_opacity=1,
                                stroke_width=0).move_to(P(760, 880))
        dist = DoubleArrow(P(300, 980), P(760, 980), buff=0, stroke_color=INK, stroke_width=sw(6), tip_length=px(24))
        self.play_at(T.word("notice", "Հեռավորությունը"), FadeOut(VGroup(stay, ok)), FadeIn(hd), FadeIn(side), GrowFromCenter(dist),
                     run_time=0.5)
        darrow = lambda x: DoubleArrow(P(300, 980), P(x, 980), buff=0, stroke_color=INK, stroke_width=sw(6),  # noqa: E731
                                       tip_length=px(24))
        self.play(side.animate.shift(LEFT * px(160)), Transform(dist, darrow(600)), run_time=0.8,
                  rate_func=rate_functions.ease_in_out_sine)
        self.play(side.animate.shift(RIGHT * px(220)), Transform(dist, darrow(820)), run_time=0.9,
                  rate_func=rate_functions.ease_in_out_sine)
        q = label("?", size=90, weight=900, color=PINK).move_to(P(560, 1050))
        self.play_at(T.word("notice", "Պետք"), FadeIn(q, scale=0.4), run_time=0.4, rate_func=rate_functions.ease_out_back)
        diag = VGroup(hd, side, dist, q)
        chips = []
        scr_chip = VGroup(phone_icon(60, 104), label("էկրան", size=34, weight=850)).arrange(DOWN, buff=px(10))
        gap_chip = VGroup(VGroup(Circle(radius=px(9), fill_color=INK, fill_opacity=1, stroke_width=0),
                                 DoubleArrow(ORIGIN, RIGHT * px(90), buff=0, stroke_color=DIM, stroke_width=sw(4),
                                             tip_length=px(14)),
                                 cross_sign(22, 5)).arrange(RIGHT, buff=px(8)),
                          label("նշանների", size=34, weight=850), label("հեռավորություն", size=34, weight=850)
                          ).arrange(DOWN, buff=px(8))
        you_chip = VGroup(ic("1F9D1", 100), label("դու", size=34, weight=850)).arrange(DOWN, buff=px(10))
        for m, x in ((scr_chip, 210), (gap_chip, 540), (you_chip, 870)):
            m.move_to(P(x, 960))
            chips.append(m)
        self.play_at(T.word("notice", "էկրանից"), FadeOut(diag, shift=UP * px(20)), FadeIn(chips[0], shift=UP * px(20)),
                     run_time=0.5)
        self.play_at(T.word("notice", "նշանների"), FadeIn(chips[1], shift=UP * px(20)), run_time=0.5)
        self.play_at(T.word("notice", "քեզնից"), FadeIn(chips[2], shift=UP * px(20)), run_time=0.3)
        self.notice_stuff = VGroup(*chips)

    # ---------------------------------------------------------------- anatomy: the optic disc has no receptors
    def eye_panel(self) -> dict:
        C = np.array([580.0, 865.0])  # eye centre (Remotion px)
        R = 165.0
        N = np.array([448.0, 865.0])  # nodal point, behind the cornea
        cross_o = np.array([110.0, 865.0])
        ang = np.radians(15)  # the blind spot sits ~15 degrees from fixation, toward the temple
        dot_o = np.array([110.0, 865.0 + (N[0] - 110.0) * np.tan(ang)])

        def hit(origin):
            """Where the ray from origin through N meets the back of the eye."""
            d = (N - origin) / np.linalg.norm(N - origin)
            f = N - C
            b = 2 * np.dot(f, d)
            c = np.dot(f, f) - R * R
            t = (-b + np.sqrt(b * b - 4 * c)) / 2
            return N + t * d

        fovea, disc = hit(cross_o), hit(dot_o)
        ball = Circle(radius=px(R), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(*C))
        cornea = ArcBetweenPoints(P(C[0] - R * 0.82, C[1] - R * 0.57), P(C[0] - R * 0.82, C[1] + R * 0.57), angle=1.6,
                                  stroke_color=INK, stroke_width=SW)
        cornea_fill = VMobject(fill_color=PANEL, fill_opacity=1, stroke_width=0)
        cornea_fill.set_points(cornea.points)
        cornea_fill.add_line_to(cornea.points[0])
        lens = Ellipse(width=px(36), height=px(104), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(4)).move_to(P(N[0] + 6, N[1]))
        # the retina: an arc on the back wall, with receptor ticks everywhere except at the optic disc
        a_disc = np.arctan2(-(disc[1] - C[1]), disc[0] - C[0])
        ret = Arc(radius=px(R - 10), start_angle=-1.75, angle=3.5, stroke_color=TEAL, stroke_width=sw(7)).move_arc_center_to(P(*C))
        ticks = VGroup()
        for a in np.linspace(-1.7, 1.7, 46):
            if abs(a - a_disc) < 0.13:
                continue
            p0 = P(C[0] + (R - 14) * np.cos(a), C[1] - (R - 14) * np.sin(a))
            p1 = P(C[0] + (R - 34) * np.cos(a), C[1] - (R - 34) * np.sin(a))
            ticks.add(Line(p0, p1, stroke_color=TEAL, stroke_width=sw(4)))
        # the optic nerve leaves at the disc
        out_dir = np.array([np.cos(a_disc), -np.sin(a_disc)])
        perp = np.array([-out_dir[1], out_dir[0]])
        w = 26
        base = disc
        tip = disc + out_dir * 175
        nerve = Polygon(P(*(base + perp * w * 0.8)), P(*(tip + perp * w)), P(*(tip - perp * w)), P(*(base - perp * w * 0.8)),
                        fill_color=HEAD, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        cross_m = cross_sign(40, 8).move_to(P(*cross_o))
        dot_m = Circle(radius=px(13), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(*dot_o))
        return {"C": C, "R": R, "N": N, "fovea": fovea, "disc": disc, "a_disc": a_disc, "ball": ball, "cornea": cornea,
                "cornea_fill": cornea_fill, "lens": lens, "ret": ret, "ticks": ticks, "nerve": nerve,
                "cross_o": cross_o, "dot_o": dot_o, "cross_m": cross_m, "dot_m": dot_m, "out_dir": out_dir}

    def anatomy(self):
        T = self.T
        e = self.eye_panel()
        self.e = e
        eye = VGroup(e["nerve"], e["cornea_fill"], e["ball"], e["cornea"], e["lens"], e["ret"], e["ticks"])
        objs = VGroup(e["cross_m"], e["dot_m"])
        # the eye is on screen from the beat's first frame (fades in during the gap before it)
        self.play_at(T.start("anatomy") - 0.39, FadeOut(self.notice_stuff), FadeIn(eye), FadeIn(objs),
                     Transform(self.src, source("Meermeier et al., 2023 · սխեմա")), run_time=0.36, sfx="whoosh",
                     sfx_when="mid")
        ttl = title("Կույր բիծ", size=76).move_to(P(540, 250))
        ring_ = Circle(radius=px(30), stroke_color=PINK, stroke_width=sw(7), fill_opacity=0).move_to(P(*e["disc"]))
        tag = label("կույր բիծ", size=36, weight=900, color=PINK)
        tag.move_to(P(*(e["disc"] + np.array([-215, -140]))))
        lead = Line(tag.get_right() + RIGHT * px(8), ring_.point_at_angle(PI * 0.85), stroke_color=PINK, stroke_width=sw(4))
        self.play_at(T.word("anatomy", "կույր"), FadeIn(ttl[0], scale=0.7), Write(ttl[1]), Create(ring_), run_time=0.8)
        self.play(FadeIn(tag), Create(lead), run_time=0.35)
        ret_t = label("ցանցաթաղանթ", size=34, weight=850, color=TEAL).move_to(P(840, 1075))
        self.play_at(T.word("anatomy", "Ցանցաթաղանթի"), FadeIn(ret_t, shift=UP * px(10)),
                     e["ret"].animate.set_stroke(width=sw(11)), run_time=0.5)
        # nerve fibres run over the retina to the disc and leave the eye there
        C, R, disc, od = e["C"], e["R"], e["disc"], e["out_dir"]
        fibres = VGroup()
        for a in (-1.2, -0.6, 0.0, 0.5, 1.15):
            start = np.array([C[0] + (R - 40) * np.cos(a), C[1] - (R - 40) * np.sin(a)])
            mid = (start + disc) / 2 + (C - (start + disc) / 2) * 0.12
            pts = [P(*start), P(*mid), P(*disc), P(*(disc + od * 90)), P(*(disc + od * 170))]
            f = VMobject(stroke_color=DIM, stroke_width=sw(3.5))
            f.set_points_smoothly(pts)
            fibres.add(f)
        nerve_t = label("տեսողական նյարդ", size=34, weight=850).move_to(P(850, 640))
        self.play_at(T.word("anatomy", "տեսողական"), FadeIn(nerve_t, shift=DOWN * px(10)), run_time=0.4)
        self.play_at(T.word("anatomy", "թելերը"), LaggedStart(*[Create(f) for f in fibres], lag_ratio=0.15), run_time=1.1)
        # no light-sensing cells at the disc
        self.play_at(T.word("anatomy", "ընկալող"), LaggedStart(*[pop(t, 1.6) for t in e["ticks"]], lag_ratio=0.02),
                     run_time=0.8)
        gap = DashedVMobject(Circle(radius=px(40), stroke_color=PINK, stroke_width=sw(6)), num_dashes=14).move_to(P(*disc))
        self.play_at(T.word("anatomy", "չկան"), ReplacementTransform(ring_, gap), run_time=0.4, sfx="ding",
                     sfx_when="end")
        self.play(pop(gap, 1.3), run_time=0.4)
        # where the images land: the cross on the centre of sight, the dot on the disc
        N = e["N"]
        fix = VGroup(Line(P(*e["cross_o"]) + RIGHT * px(26), P(*N), stroke_color=TEAL, stroke_width=sw(6)),
                     Line(P(*N), P(*e["fovea"]), stroke_color=TEAL, stroke_width=sw(6)))
        ray = VGroup(Line(P(*e["dot_o"]) + RIGHT * px(16), P(*N), stroke_color=PINK, stroke_width=sw(6)),
                     Line(P(*N), P(*disc), stroke_color=PINK, stroke_width=sw(6)))
        img_c = cross_sign(22, 5, TEAL).move_to(P(*e["fovea"]) + LEFT * px(16))
        self.play_at(T.word("anatomy", "Երբ"), Create(fix), FadeIn(img_c, scale=0.5), run_time=0.28)
        self.play_at(T.word("anatomy", "կետի"), Create(ray), run_time=0.6)
        img_d = Circle(radius=px(8), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(P(*disc))
        self.play_at(T.word("anatomy", "այդտեղ"), FadeIn(img_d, scale=2.5), run_time=0.35, sfx="chime", sfx_when="end")
        nope = cross_mark(36, PINK, 9).move_to(P(*e["dot_o"]) + LEFT * px(46) + DOWN * px(30))
        self.play_at(T.word("anatomy", "չես"), Create(nope), run_time=0.35)
        self.anat = VGroup(eye, objs, ttl, gap, tag, lead, ret_t, fibres, nerve_t, fix, ray, img_c, img_d, nope)

    # ---------------------------------------------------------------- filling: the other eye, or the brain
    def filling(self):
        T = self.T
        # panel A: two eyes; the other eye sees the spot
        fa = RoundedRectangle(width=px(470), height=px(520), corner_radius=px(26), stroke_color=FAINT, stroke_width=sw(4),
                              fill_opacity=0).move_to(P(290, 870))
        ta = label("2 աչքով", size=44, weight=900).move_to(P(290, 655))
        spot = Circle(radius=px(18), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(290, 760))
        eL, eR = almond(True, 120).move_to(P(185, 1040)), almond(True, 120).move_to(P(395, 1040))
        nL = label("ձախ", size=32, weight=800, color=DIM).move_to(P(185, 1100))
        nR = label("աջ", size=32, weight=800, color=DIM).move_to(P(395, 1100))
        rL = DashedLine(P(195, 1000), P(285, 785), stroke_color=PINK, stroke_width=sw(6), dash_length=px(14))
        rR = Line(P(385, 1000), P(296, 785), stroke_color=TEAL, stroke_width=sw(6))
        okR = check_mark(50, TEAL, 12).move_to(P(400, 880))
        self.play_at(T.word("filling", "2"), FadeOut(self.anat), Transform(self.src, source(
            "Magnussen et al., 2007 · He & Davis, 2001 · սխեմա")), run_time=0.4, sfx="whoosh", sfx_when="mid")
        self.play(FadeIn(VGroup(fa, ta, spot, eL, eR, nL, nR)), Create(rL), run_time=0.5)
        self.play_at(T.word("filling", "մյուս"), Create(rR), Create(okR), run_time=0.6)
        shut = almond(False, 120).move_to(P(395, 1040))
        self.play_at(T.word("filling", "փակ"), ReplacementTransform(eR, shut), FadeOut(rR), FadeOut(okR), run_time=0.5,
                     sfx="swish")
        q = label("?", size=96, weight=900, color=PINK).move_to(P(380, 790))
        self.play_at(T.word("filling", "չնկատելը"), FadeIn(q, scale=0.4), run_time=0.4, rate_func=rate_functions.ease_out_back)
        # panel B: the brain fills the gap from what surrounds it
        fb = RoundedRectangle(width=px(470), height=px(520), corner_radius=px(26), stroke_color=FAINT, stroke_width=sw(4),
                              fill_opacity=0).move_to(P(790, 870))
        tb = label("1 աչքով", size=44, weight=900).move_to(P(790, 655))
        brain = ic("1F9E0", 120).move_to(P(700, 770))
        patch_c = P(810, 975)
        hole_r = px(62)
        wall_in, wall_out = VGroup(), VGroup()
        for gx in range(8):
            for gy in range(7):
                p = patch_c + np.array([(gx - 3.5) * px(30), (gy - 3) * px(30), 0])
                d = Circle(radius=px(6), fill_color=DIM, fill_opacity=1, stroke_width=0).move_to(p)
                (wall_in if np.linalg.norm(p - patch_c) < hole_r else wall_out).add(d)
        hole = DashedVMobject(Circle(radius=hole_r, stroke_color=PINK, stroke_width=sw(5)), num_dashes=16).move_to(patch_c)
        arrow = Arrow(P(760, 800), P(800, 905), buff=0, stroke_color=INK, stroke_width=sw(6),
                      max_tip_length_to_length_ratio=0.25)
        self.play_at(T.word("filling", "Ուղեղը"), FadeIn(VGroup(fb, tb)), FadeIn(brain, scale=0.6), FadeIn(wall_out),
                     Create(hole), run_time=0.6)
        self.play_at(T.word("filling", "լրացնել"), GrowArrow(arrow), LaggedStart(*[FadeIn(d, scale=0.3) for d in wall_in],
                                                                                 lag_ratio=0.15),
                     hole.animate.set_stroke(opacity=0.25), run_time=1.0, sfx="ding", sfx_when="end")
        self.play_at(T.word("filling", "1"), pop(tb, 1.15), run_time=0.5)
        self.fill_stuff = VGroup(fa, ta, spot, eL, shut, nL, nR, rL, q, fb, tb, brain, wall_in, wall_out, hole, arrow)

    # ---------------------------------------------------------------- the line test (3 s pause): a still image
    def line_test(self):
        T = self.T
        s = self.strip
        line_ = Line(P(60, STRIP_Y), P(1020, STRIP_Y), stroke_color=INK, stroke_width=sw(8))
        line_.set_z_index(-0.5)
        s["band"].set_z_index(-1)
        q = text_lines("Կետը կորավ,", "գիծը շարունակվո՞ւմ է")
        # everything is in place by the beat's first frame, then nothing moves
        self.play_at(T.start("line_test") - 0.58, FadeOut(self.fill_stuff), FadeIn(line_), FadeIn(q),
                     Transform(self.src, source("Փորձը՝ Exploratorium")), run_time=0.55)
        self.line, self.q = line_, q
        self.at(T.end("line_test"), "line test hold")

    # ---------------------------------------------------------------- doubt: filling in is not seeing
    def doubt(self):
        T = self.T
        x0, x1, gap_x = 370, 1010, 640
        rows = {}
        names = {"real": ("իրականում", 690), "signal": ("լույսի ազդանշան", 850), "seen": ("թվում է", 1010)}
        for k, (txt, y) in names.items():
            rows[k] = {"y": y, "name": label(txt, size=32, weight=850).move_to(P(36, y), aligned_edge=LEFT)}
        yr, ys, yp = names["real"][1], names["signal"][1], names["seen"][1]
        real_line = Line(P(x0, yr), P(x1, yr), stroke_color=INK, stroke_width=sw(7))
        star = Star(n=5, outer_radius=px(30), inner_radius=px(13), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).move_to(P(gap_x, yr))
        self.play_at(T.word("doubt", "Մի՞թե"), FadeOut(self.q), FadeIn(rows["real"]["name"]), Create(real_line), run_time=0.5)
        self.play_at(T.word("doubt", "ինչ"), GrowFromCenter(star), run_time=0.4, rate_func=rate_functions.ease_out_back,
                     sfx="pop")
        # what reaches the eye: nothing from the blind spot
        gap_r = 52
        sig = VGroup(Line(P(x0, ys), P(gap_x - gap_r, ys), stroke_color=INK, stroke_width=sw(7)),
                     Line(P(gap_x + gap_r, ys), P(x1, ys), stroke_color=INK, stroke_width=sw(7)))
        hole = DashedVMobject(Circle(radius=px(gap_r), stroke_color=PINK, stroke_width=sw(5)), num_dashes=14).move_to(
            P(gap_x, ys))
        self.play_at(T.word("doubt", "Շրջապատից"), FadeIn(rows["signal"]["name"]), Create(sig), Create(hole), run_time=0.6)
        # what it looks like: a continuous line, filled from both sides, but without the star
        left = Line(P(x0, yp), P(gap_x - gap_r, yp), stroke_color=INK, stroke_width=sw(7))
        right = Line(P(gap_x + gap_r, yp), P(x1, yp), stroke_color=INK, stroke_width=sw(7))
        fill_l = Line(P(gap_x - gap_r, yp), P(gap_x, yp), stroke_color=INK, stroke_width=sw(7))
        fill_r = Line(P(gap_x + gap_r, yp), P(gap_x, yp), stroke_color=INK, stroke_width=sw(7))
        self.play_at(T.word("doubt", "լրացնելը"), FadeIn(rows["seen"]["name"]), Create(left), Create(right), run_time=0.3)
        self.play(Create(fill_l), Create(fill_r), run_time=0.3)
        ghost = DashedVMobject(Star(n=5, outer_radius=px(30), inner_radius=px(13), stroke_color=DIM, stroke_width=sw(3)),
                               num_dashes=20).move_to(P(gap_x, yp - 62))
        self.play_at(T.word("doubt", "թաքնված"), pop(star, 1.35), run_time=0.5)
        no = cross_mark(46, PINK, 11).move_to(ghost.get_center() + RIGHT * px(56))
        self.play_at(T.word("doubt", "վերականգնել"), Create(ghost), Create(no), run_time=0.5, sfx="thud", sfx_when="end")
        whole = SurroundingRectangle(VGroup(left, right), color=TEAL, buff=px(20), corner_radius=px(16),
                                     stroke_width=sw(6))
        self.play_at(T.word("doubt", "ամբողջական"), Create(whole), run_time=0.5, sfx="ding", sfx_when="end")
        self.play_at(T.word("doubt", "առանց"), pop(hole, 1.25), run_time=0.6)
        self.doubt_stuff = VGroup(*[r["name"] for r in rows.values()], real_line, star, sig, hole, left, right, fill_l,
                                  fill_r, ghost, no, whole)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        end = text_lines("Տեսածդ նաև", "ուղեղիդ լրացրածն է")
        self.play_at(T.word("takeaway", "Տեսածդ"), FadeOut(self.doubt_stuff), FadeOut(self.line), FadeIn(end[0]),
                     FadeOut(self.src), run_time=0.45)
        self.play_at(T.word("takeaway", "ուղեղիդ"), FadeIn(end[1]), run_time=0.4)
        hl = Rectangle(width=end[1].width + px(26), height=end[1].height + px(20), fill_color=MINT, fill_opacity=1,
                       stroke_width=0).move_to(end[1]).set_z_index(-1)
        self.play_at(T.word("takeaway", "լրացրածն"), GrowFromEdge(hl, LEFT), run_time=0.5)
        # back to the first frame for the loop; the strip itself never changed
        first = text_lines("Աչքիդ մի հատվածը", "լույս չի զգում")
        src = source("Meermeier et al., 2023 · փորձը՝ Exploratorium")
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(end, hl)), FadeIn(first), FadeIn(src), run_time=0.8)

    BEATS = ["hook", "local_setup", "showcase", "notice", "anatomy", "filling", "line_test", "doubt", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
