"""Leap years Short (03_shorts/leap_years): why Armenians celebrate Christmas on 6 January in Armenia and on 19 January in
Jerusalem. Frame 0: two calendar leaves, each with its church, and the gap of 13 days between them. Then the cause, 11 minutes
a year (a clock with a pink wedge; a jar that fills to one day in 128 years; ten day blocks), the jump of 1582 (ten leaves
fly off the October strip, the weekdays go on), the new leap-year rule (1700, 1800, 1900 lose their 29 February, 2000
keeps it), the three lost leaves joining the ten blocks (10 + 3 = 13), the two calendars on one axis, what comes next (26
seconds; 20 January from 2101), and the small clock that pushes the feast from 6 to 19.
Timed from leap_years/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: leap_years/PLAN.md.

Colours (one meaning each): teal = our (new) calendar and Etchmiadzin, yellow = the old calendar and Jerusalem, pink = the
error (the 11 minutes and the days it adds up to), mint = title brushes.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py leap_years-try -- uv run manim --disable_caching -o leap_years_try scenes/leap_years.py LeapYears
  python lock.py leap_years-preview -- uv run manim --disable_caching -o leap_years_preview scenes/leap_years.py LeapYears
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py leap_years --preview
"""
import math
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Person  # noqa: E402
from layout import CX, SOURCE_Y  # noqa: E402  (picture inside x 140-940, centred on CX)

# ---------------------------------------------------------------- words on screen (from the beats; all linted)
W_T1, W_T2 = "Նույն տոնը՝", "13 օր տարբերությամբ"
W_JAN, W_FEB, W_OCT = "հունվար", "փետրվար", "հոկտեմբեր 1582"
W_ETCH, W_JER = "Էջմիածին", "Երուսաղեմ"
W_13, W_YEAR11 = "13 օր", "տարեկան 11 րոպե"
W_OLD_Y, W_SEASONS = "հուլյան տարի", "եղանակներ"
W_365 = "365 օր 6 ժամ"
W_128 = "128 տարի = 1 օր"
W_10 = "մոտ 10 օր"
W_POPE = "Գրիգոր 13-րդ"
W_THU, W_FRI = "հինգշաբթի", "ուրբաթ"
W_RULE = "Նահանջ է, եթե"
W_BY4, W_BY400 = "բաժանվում է 4-ի", "հարյուրով վերջացողը՝ նաև 400-ի"
W_SUM = "10 + 3 = 13"
W_OURS, W_OLD = "մեր օրացույցը", "հին օրացույցը"
W_1923 = "1923"
W_11, W_26 = "11 րոպե", "26 վայրկյան"
W_OLD_S, W_NEW_S = "հին", "նոր"
W_2101 = "2101-ից"
W_C1, W_C2 = "Տարեկան 11 րոպեն", "տոն է տեղից շարժել"
W_SCHEME = "սխեմա"
SRC_DRIFT = "USNO · Inter gravissimas, 1582"
SRC_JUMP = "Inter gravissimas, 1582 · USNO"
SRC_RULE = "USNO"
SRC_CHURCH = "armenianchurch.org.uk · armenian-church.eu"
SRC_FUT = "USNO · հաշվարկը՝ մերը"

STONE = "#E3C9A4"  # the churches, an object colour
SOFT_T, SOFT_Y, SOFT_P = mix(TEAL, PANEL, 0.62), mix(YELLOW, PANEL, 0.55), mix(PINK, PANEL, 0.55)
BACK = rate_functions.ease_out_back
IO = rate_functions.ease_in_out_sine


def O(pts: list) -> list:
    return [(540 + x, 960 + y) for x, y in pts]


def box(x0, y0, x1, y1, fill, line=INK, w=5.0, r=12.0) -> RoundedRectangle:
    return rrect(540 + x0, 960 + y0, 540 + x1, 960 + y1, fill, line, w, r)


# ---------------------------------------------------------------- drawings (centred on ORIGIN)
def church(h: float = 200, roof=TEAL) -> VGroup:
    """An Armenian church: a body with a gabled roof, a drum and a pointed dome with a cross."""
    g = VGroup(
        box(-0.42 * h, 0.02 * h, 0.42 * h, 0.5 * h, STONE, INK, 5, 3),
        poly(O([(-0.48 * h, 0.04 * h), (0, -0.16 * h), (0.48 * h, 0.04 * h)]), roof, INK, 5, 3),
        box(-0.15 * h, -0.26 * h, 0.15 * h, -0.06 * h, STONE, INK, 5, 2),
        poly(O([(-0.2 * h, -0.25 * h), (0, -0.52 * h), (0.2 * h, -0.25 * h)]), roof, INK, 5, 3),
        curve(O([(0, -0.52 * h), (0, -0.66 * h)]), INK, 5, smooth=False),
        curve(O([(-0.05 * h, -0.61 * h), (0.05 * h, -0.61 * h)]), INK, 5, smooth=False),
        box(-0.09 * h, 0.22 * h, 0.09 * h, 0.5 * h, mix(INK, STONE, 0.35), INK, 5, 0.09 * h),
        *[box(x * h - 0.035 * h, 0.16 * h, x * h + 0.035 * h, 0.32 * h, mix(INK, STONE, 0.35), None, 0, 0.03 * h) for x in (-0.27, 0.27)])
    return g


def leaf(num: str, month: str = W_JAN, head=TEAL, w: float = 300, size: float | None = None) -> VGroup:
    """A calendar leaf: a coloured head with the month, the day big under it. Attributes .num, .head, .page."""
    h = w * 1.05
    page = box(-w / 2, -h / 2, w / 2, h / 2, PANEL, INK, 6, w * 0.09)
    head_ = box(-w / 2, -h / 2, w / 2, -h / 2 + h * 0.27, head, INK, 6, w * 0.09)
    rings = VGroup(*[curve(O([(x * w, -h / 2 - w * 0.06), (x * w, -h / 2 + w * 0.06)]), INK, 9, smooth=False) for x in (-0.26, 0.26)])
    m = lab(month, w * 0.15, ink_on(head, PANEL if head == TEAL else INK), 850, z=0).move_to(head_)
    n = lab(num, size or w * 0.5, INK, 900, z=0).move_to(P(540, 960 + h * 0.13))
    g = VGroup(page, head_, rings, m, n)
    g.page, g.head, g.num = page, head_, n
    return g


def wedge_clock(r: float = 90, minutes: float = 11.0) -> VGroup:
    """A clock face with a pink wedge of `minutes` out of 60, starting at 12."""
    face = dot(r, PANEL, INK, 6)
    w = Sector(radius=px(r * 0.86), start_angle=PI / 2, angle=-TAU * minutes / 60, fill_color=PINK, fill_opacity=1, stroke_width=0)
    ticks = VGroup(*[Line(UP * px(r * 0.94), UP * px(r * 0.8), stroke_color=INK, stroke_width=sw(5)).rotate(-k * TAU / 12, about_point=ORIGIN) for k in range(12)])
    hand = Line(ORIGIN, UP * px(r * 0.7), stroke_color=INK, stroke_width=sw(7)).rotate(-TAU * minutes / 60, about_point=ORIGIN)
    up = Line(ORIGIN, UP * px(r * 0.7), stroke_color=INK, stroke_width=sw(7))
    return VGroup(face, w, ticks, up, hand, dot(r * 0.08, INK))


def day_block(w: float = 74, fill=SOFT_P, text: str = "") -> VGroup:
    g = VGroup(box(-w / 2, -w / 2, w / 2, w / 2, fill, INK, 5, 10))
    if text:
        g.add(lab(text, w * 0.42, INK, 900, z=0))
    return g


def jar(h: float = 330) -> VGroup:
    return VGroup(box(-0.3 * h, -0.42 * h, 0.3 * h, 0.5 * h, None, INK, 7, 34), box(-0.24 * h, -0.5 * h, 0.24 * h, -0.41 * h, mix(DIM, PANEL, 0.5), INK, 6, 8))


def moon(r: float = 60) -> VGroup:
    a = Circle(radius=px(r))
    m = Difference(a, Circle(radius=px(r * 0.86)).shift(RIGHT * px(r * 0.5) + UP * px(r * 0.2)), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5))
    return VGroup(m)


def small_sun(r: float = 44) -> VGroup:
    return VGroup(*[Line(ORIGIN, RIGHT * px(r * 1.6), stroke_color=INK, stroke_width=sw(6)).rotate(k * TAU / 8, about_point=ORIGIN) for k in range(8)],
                  dot(r, YELLOW, INK, 6))


class LeapYears(KitScene):
    SHORT = "leap_years"
    ALL_MANIM = True
    HOUSE_LAYOUT = True
    BEATS = ["hook", "drift", "jump", "rule", "thirteen", "jerusalem", "future", "closing"]

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    def cite(self, text: str | None) -> list:
        """Animations that swap the source card under the picture."""
        out = [FadeOut(self.src)] if self.src is not None else []
        self.src = src_pill(text, y=SOURCE_Y) if text else None
        return out + ([FadeIn(self.src)] if self.src is not None else [])

    def clear_src(self):
        if self.src is not None:
            self.drop(self.src)
            self.src = None

    # ---------------------------------------------------------------- hook: the same feast, 13 days apart
    def opening(self) -> dict:
        s = {}
        s["title"] = two_lines(W_T1, W_T2, 80, 74, 212, 308, fit=780)
        s["l"], s["r"] = leaf("6", head=TEAL, w=320).move_to(P(300, 800)), leaf("19", head=YELLOW, w=320).move_to(P(780, 800))
        s["cl"], s["cr"] = church(210, TEAL).move_to(P(300, 520)), church(210, YELLOW).move_to(P(780, 520))
        s["nl"], s["nr"] = lab(W_ETCH, 46, INK, 900).move_to(P(300, 1020)), lab(W_JER, 46, INK, 900).move_to(P(780, 1020))
        return s

    def hook(self):
        T, k = self.T, "hook"
        s = self.opening()
        L, R = VGroup(s["cl"], s["l"], s["nl"]), VGroup(s["cr"], s["r"], s["nr"])
        self.add(s["title"], L, R)
        self.wait(1 / config.frame_rate)
        self.play_at(T.word(k, "Սուրբ"), pop(s["cl"], 1.12), run_time=0.5)
        self.play_at(T.word(k, "6-ին"), pop(s["l"], 1.08), run_time=0.5)
        self.play_at(T.word(k, "Երուսաղեմի"), pop(s["cr"], 1.12), run_time=0.5)
        self.play_at(T.word(k, "19-ին"), pop(s["r"], 1.08), run_time=0.5)
        self.play_at(T.word(k, "եկեղեցին"), pop(s["cl"], 1.1), pop(s["cr"], 1.1), run_time=0.5)
        self.play_at(T.word(k, "տոնը"), pop(s["nl"], 1.12), pop(s["nr"], 1.12), run_time=0.45)
        gap = VGroup(arc_arrow(P(470, 640), P(612, 640), PINK, angle=-0.35 * PI, width_px=9, tip_px=28), chip(W_13, PINK, PANEL, 54, 900).move_to(P(CX, 560)))
        gap.set_z_index(5)
        self.play_at(T.word(k, "13") - 0.1, FadeIn(gap[1], scale=1.7), Create(gap[0]), run_time=0.4, sfx="thud", sfx_when="end")
        ck = wedge_clock(104).move_to(P(CX, 810)).set_z_index(6)
        yr = chip(W_YEAR11, PINK, PANEL, 46, 900).move_to(P(CX, 1100)).set_z_index(7)
        self.play_at(T.word(k, "Մեղավորը") + 0.2, FadeIn(ck, scale=0.4), L.animate.shift(LEFT * px(16)), R.animate.shift(RIGHT * px(16)), run_time=0.45, rate_func=BACK)
        self.play_at(T.word(k, "11"), FadeIn(yr, scale=0.6), pop(ck, 1.15), run_time=0.45, sfx="ding")
        self.old = [s["title"], L, R, gap, ck, yr]

    # ---------------------------------------------------------------- drift: 11 minutes a year
    def drift(self):
        T, k = self.T, "drift"
        ttl = chip(W_OLD_Y, YELLOW, INK, 56, 900, pad=(30, 14)).move_to(P(CX, 236))
        x0, x1 = 150, 900
        yb, ya = rrect(x0, 420, x1 + 26, 510, YELLOW, INK, 6, 18), rrect(x0, 600, x1, 690, TEAL, INK, 6, 18)
        tb, ta = lab(W_365, 48, INK, 900).move_to(P(490, 465)), lab(W_SEASONS, 48, PANEL, 900).move_to(P(490, 645))
        extra = rrect(x1, 420, x1 + 26, 510, PINK, INK, 6, 6).set_z_index(2)
        sc = tag(W_SCHEME).move_to(P(200, 740))
        self.cut(T.start(k) - 0.15, lambda: self.drop(*self.old), focus=P(CX, 810), zoom=2.0)
        self.play_at(T.word(k, "օրացույցում"), FadeIn(ttl, scale=0.7), GrowFromEdge(yb, LEFT), run_time=0.6)
        self.play_at(T.word(k, "365") - 0.2, FadeIn(tb, scale=1.3), run_time=0.4)
        self.play_at(T.word(k, "Իրականում"), GrowFromEdge(ya, LEFT), FadeIn(ta), FadeIn(sc), *self.cite(SRC_DRIFT), run_time=0.6)
        c11 = chip(W_11, PINK, PANEL, 46, 900).move_to(P(810, 355)).set_z_index(5)
        self.play_at(T.word(k, "11"), FadeIn(extra), FadeIn(c11, scale=1.7), run_time=0.4, sfx="ding", sfx_when="end")
        # the minutes fill a jar: one day in 128 years
        jr = jar(330).move_to(P(300, 940))
        lvl = ValueTracker(0.02)
        bottom, top, xa, xb = 940 + 0.5 * 330 - 6, 940 - 0.36 * 330, 300 - 0.3 * 330 + 7, 300 + 0.3 * 330 - 7
        fill = always_redraw(lambda: rrect(xa, bottom - (bottom - top) * lvl.get_value(), xb, bottom, PINK, None, 0, 26).set_z_index(-1))
        up = VGroup(ttl, yb, ya, tb, ta, extra, c11, sc)
        self.play_at(T.word(k, "Մանրուք") - 0.1, up.animate.scale(0.78, about_point=P(CX, 180)), FadeIn(jr), run_time=0.5, rate_func=IO)
        self.add(fill)
        c128 = chip(W_128, PANEL, INK, 50, 900, pad=(26, 14)).move_to(P(680, 940))
        self.play_at(T.word(k, "128") - 0.1, lvl.animate.set_value(1.0), FadeIn(c128, scale=0.7), run_time=1.6, rate_func=IO)
        self.play_at(T.word(k, "հավաքվում"), pop(VGroup(jr, c128), 1.06), run_time=0.45)
        # ten of them by the 16th century
        fill.clear_updaters()
        blocks = VGroup(*[day_block(70, SOFT_P).move_to(P(CX - 4.5 * 78 + 78 * i, 860)) for i in range(10)])
        c10 = lab(W_10, 96, INK, 900).move_to(P(CX, 1010))
        self.play_at(T.word(k, "16-րդ") + 0.1, FadeOut(VGroup(jr, c128)), FadeOut(fill), run_time=0.35)
        self.play_at(T.word(k, "օրացույցն") - 0.1, LaggedStart(*[FadeIn(b, shift=DOWN * px(50)) for b in blocks], lag_ratio=0.12), run_time=1.1)
        self.play_at(T.word(k, "10"), FadeIn(c10, scale=1.5), run_time=0.35)
        self.old = [up, blocks, c10]

    # ---------------------------------------------------------------- jump: 4 -> 15 October 1582
    def strip_cell(self, n: int, x: float, y: float, w: float = 104, fill=PANEL) -> VGroup:
        return VGroup(rrect(x - w / 2 + 4, y - 66, x + w / 2 - 4, y + 66, fill, INK, 6, 16), lab(str(n), 58, INK, 900).move_to(P(x, y)))

    def jump(self):
        T, k = self.T, "jump"
        head = chip(W_OCT, YELLOW, INK, 60, 900, pad=(30, 14)).move_to(P(CX, 236))
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(*self.old), self.clear_src()), y0=150, y1=1190)
        self.play(FadeIn(head, scale=0.7), run_time=0.35)
        # the pope with the bull, then he makes room for the night
        pope = Person(height_px=520, pose="reach", face="smile", torso=PANEL, logo=False).place(P(400, 1050))
        cap_ = VGroup(Arc(radius=px(54), start_angle=0.08 * PI, angle=0.84 * PI, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)))
        pope.over.append(lambda p, _j: cap_.copy().move_to(p.head_point(0, 44)))
        pope.under.append(lambda p, _j: Polygon(p.body_point(-34, 0.25), p.body_point(34, 0.25), p.anchor + RIGHT * px(118) + UP * px(12), p.anchor + LEFT * px(118) + UP * px(12),
                                                fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)))
        pope.refresh()
        bull = VGroup(rrect(610, 560, 860, 880, PANEL, INK, 6, 14), *[curve([(645, y), (825 - 40 * (i % 2), y)], DIM, 6, smooth=False) for i, y in enumerate(range(620, 790, 34))],
                      dot(30, PINK, INK, 5).move_to(P(735, 840)))
        self.play_at(T.word(k, "Հռոմի"), FadeIn(pope), run_time=0.4)
        pope.idle()
        who = chip(W_POPE, PANEL, INK, 44, 900).move_to(P(400, 480))
        self.play_at(T.word(k, "Գրիգոր"), FadeIn(who, scale=0.7), run_time=0.35)
        self.play_at(T.word(k, "որոշեց") - 0.2, FadeIn(bull, shift=UP * px(30)), pope.pose_to("point", face="talk", run_time=0.4), *self.cite(SRC_JUMP), run_time=0.4)
        # the strip of days: 3 4 | 5..14 | 15 16, with the weekdays under it
        w, y = 158, 560
        c3, c4, c15, c16 = (self.strip_cell(n, x, y, w) for n, x in ((3, 224), (4, 382), (15, 698), (16, 856)))
        lost = VGroup(*[self.strip_cell(n, 540 + (i - 4.5) * 9, y - 8 * i, 130, SOFT_P) for i, n in enumerate(range(5, 15))])
        for i, m in enumerate(lost):
            m.set_z_index(3 + i)
        bed = self.sleeper()
        mo, su = moon(58).move_to(P(250, 390)), small_sun(44).move_to(P(840, 390))
        self.soft_cut(T.word(k, "Հոկտեմբերի") - 0.25, lambda: (self.drop(pope, bull, who), self.add(c3, c4, bed["g"])), y0=340, y1=1118)
        self.play_at(T.word(k, "4-ին"), c4[0].animate.set_fill(SOFT_Y), pop(c4, 1.12), run_time=0.4)
        self.play_at(T.word(k, "քնեցին") - 0.2, FadeIn(mo, shift=UP * px(30)), FadeIn(bed["z"]), Transform(bed["eyes"], bed["shut"]), run_time=0.4)
        self.play_at(T.word(k, "առավոտյան") - 0.1, FadeOut(mo), FadeIn(su, shift=UP * px(30)), FadeOut(bed["z"]), Transform(bed["eyes"], bed["wide"]), run_time=0.4)
        self.play_at(T.word(k, "15-ն"), FadeIn(c15, scale=1.6), run_time=0.35)
        self.play(FadeIn(c16), c15[0].animate.set_fill(SOFT_T), run_time=0.3)
        self.play_at(T.word(k, "ընդունած"), LaggedStart(*[FadeIn(m, scale=0.6) for m in lost], lag_ratio=0.08), run_time=0.8)
        fly = [m.animate(path_arc=-0.6).shift(UP * px(420 + 20 * i) + RIGHT * px((i - 4.5) * 90)).rotate((i - 4.5) * 0.18).set_opacity(0) for i, m in enumerate(lost)]
        self.play_at(T.word(k, "բաց") - 0.5, LaggedStart(*fly, lag_ratio=0.07), run_time=1.1, sfx="swish")
        self.drop(lost)
        # the weekdays go on: the two halves of the strip close up
        lft, rgt = VGroup(c3, c4), VGroup(c15, c16)
        self.play_at(T.word(k, "Շաբաթվա") - 0.2, lft.animate.shift(RIGHT * px(79)), rgt.animate.shift(LEFT * px(79)), FadeOut(su), run_time=0.5, rate_func=IO, sfx="thud", sfx_when="end")
        th, fr = chip(W_THU, PANEL, INK, 40, 850).move_to(P(400, 700)), chip(W_FRI, PANEL, INK, 40, 850).move_to(P(672, 700))
        self.play_at(T.word(k, "հինգշաբթիից") - 0.05, FadeIn(th, shift=DOWN * px(16)), pop(c4, 1.1), run_time=0.35)
        self.play_at(T.word(k, "ուրբաթ") - 0.05, FadeIn(fr, shift=DOWN * px(16)), pop(c15, 1.1), run_time=0.35)
        self.old = [head, lft, rgt, th, fr, bed["g"]]

    def sleeper(self) -> dict:
        """A person in bed seen from the side of the blanket; the eyes are drawn here so they can shut and open."""
        frame = VGroup(rrect(200, 960, 880, 1050, STONE, INK, 6, 14), rrect(190, 830, 226, 1080, STONE, INK, 6, 10), rrect(854, 900, 890, 1080, STONE, INK, 6, 10))
        pillow = rrect(236, 880, 420, 966, PANEL, INK, 6, 36)
        head = dot(62, SKIN, INK, 6).move_to(P(340, 878))
        hair = Arc(radius=px(62), start_angle=0.12 * PI, angle=0.8 * PI, stroke_color=INK, stroke_width=sw(20)).move_to(P(340, 836))
        blanket = VMobject(fill_color=SOFT_T, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        blanket.set_points_smoothly([P(*q) for q in ((392, 966), (410, 900), (520, 868), (680, 888), (850, 912), (860, 966))])
        blanket.add_line_to(P(392, 966))
        shut = VGroup(*[Arc(radius=px(11), start_angle=PI, angle=PI, stroke_color=INK, stroke_width=sw(5)).move_to(P(x, 884)) for x in (318, 362)])
        opened = VGroup(*[dot(7, INK).move_to(P(x, 880)) for x in (318, 362)])
        wide = VGroup(*[dot(13, INK).move_to(P(x, 878)) for x in (318, 362)])
        mouth = curve([(328, 910), (340, 914), (352, 910)], INK, 5)
        z = VGroup(*[lab("z", s, DIM, 900).move_to(P(x, y)) for s, x, y in ((44, 430, 800), (58, 474, 756), (74, 530, 704))])
        g = VGroup(frame, pillow, hair, head, blanket, opened, mouth)
        return dict(g=g, eyes=opened, shut=shut, wide=wide, z=z)

    # ---------------------------------------------------------------- rule: who keeps 29 February
    def rule(self):
        T, k = self.T, "rule"
        ttl = lab(W_RULE, 66, INK, 900).move_to(P(CX, 222))
        by4 = chip(W_BY4, YELLOW, INK, 48, 900, pad=(28, 12)).move_to(P(CX, 318))
        by400 = chip(W_BY400, TEAL, PANEL, 40, 900, pad=(28, 12)).move_to(P(CX, 318))
        years, xs, ys = ("1700", "1800", "1900", "2000"), (335, 745, 335, 745), (570, 570, 900, 900)
        cards = VGroup()
        for t, x, y in zip(years, xs, ys):
            c = rrect(x - 190, y - 145, x + 190, y + 145, PANEL, INK, 6, 28)
            n = lab(t, 88, INK, 900).move_to(P(x, y - 85))
            f = leaf("29", W_FEB, YELLOW, w=134).move_to(P(x, y + 50))
            cards.add(VGroup(c, n, f))
        self.soft_cut(T.start(k) - 0.15, lambda: (self.drop(*self.old), self.clear_src()), y0=150, y1=1190)
        self.play_at(T.word(k, "նորից"), LaggedStart(*[FadeIn(VGroup(c[0], c[1]), scale=0.8) for c in cards], lag_ratio=0.12), *self.cite(SRC_RULE), run_time=0.8)
        self.play_at(T.word(k, "նահանջ") - 0.1, FadeIn(ttl, shift=DOWN * px(14)), LaggedStart(*[FadeIn(c[2], shift=DOWN * px(24)) for c in cards], lag_ratio=0.12), run_time=0.8)
        self.play_at(T.word(k, "ամեն") - 0.1, FadeIn(by4, scale=0.7), run_time=0.35)
        self.play_at(T.word(k, "նահանջ", 1), LaggedStart(*[pop(c[2], 1.18) for c in cards], lag_ratio=0.15), run_time=0.7)
        self.lost = VGroup()
        for i, w in enumerate(("1700", "1800", "1900")):
            x = cross_mark(110, PINK, 20).move_to(cards[i][2])
            self.play_at(T.word(k, w) + 0.15, Create(x), cards[i][0].animate.set_fill(mix(FAINT, PANEL, 0.55)), pop(cards[i][1], 1.12), run_time=0.4, sfx=f"pluck{i + 1}")
            self.lost.add(x)
        ok = check_mark(84, TEAL, 19).move_to(P(xs[3] + 128, ys[3] + 50))
        self.play_at(T.word(k, "2000-ը") + 0.1, Create(ok), pop(cards[3], 1.06), run_time=0.45)
        self.play_at(T.word(k, "հարյուրով") - 0.05, FadeOut(by4), FadeIn(by400), run_time=0.35)
        self.play_at(T.word(k, "400-ի"), pop(by400, 1.1), run_time=0.45)
        self.cards, self.ok, self.r_ttl = cards, ok, VGroup(ttl, by400)

    # ---------------------------------------------------------------- 10 + 3 = 13
    def thirteen(self):
        T, k = self.T, "thirteen"
        cards = self.cards
        self.play_at(T.word(k, "հին"), FadeOut(self.r_ttl), FadeOut(cards[3]), FadeOut(self.ok), *self.cite(None), run_time=0.4)
        old_ = chip(W_OLD, YELLOW, INK, 60, 900, pad=(30, 14)).move_to(P(CX, 250))
        self.play(FadeIn(old_, scale=0.7), run_time=0.3)
        # in the old calendar these three stay: the crosses go, the leaves come forward
        self.play_at(T.word(k, "երեք") - 0.1, FadeOut(self.lost), *[pop(cards[i][2], 1.3) for i in range(3)], run_time=0.5)
        leaves = [cards[i][2] for i in range(3)]
        blocks = VGroup(*[day_block(108, SOFT_P, str(i + 1)).move_to(P(CX - 2 * 124 + 124 * (i % 5), 560 + 124 * (i // 5))) for i in range(10)])
        trio = VGroup(*[day_block(108, YELLOW, str(11 + i)).move_to(P(CX - 124 + 124 * i, 560 + 248)) for i in range(3)])
        frames = VGroup(*[VGroup(cards[i][0], cards[i][1]) for i in range(3)])
        self.play_at(T.word(k, "ավելացրեց") - 0.1, FadeOut(frames), *[Transform(leaves[i], trio[i], path_arc=0.4) for i in range(3)], run_time=0.75, rate_func=IO)
        total = lab(W_SUM, 128, INK, 900).move_to(P(CX, 990))
        bar_ = hilite(total)
        self.play_at(T.word(k, "10-ին") - 0.05, LaggedStart(*[FadeIn(b, scale=0.5) for b in blocks], lag_ratio=0.05), run_time=0.6)
        self.play_at(T.word(k, "3") - 0.05, *[pop(m, 1.15) for m in leaves], run_time=0.4)
        self.play_at(T.word(k, "13") - 0.05, FadeIn(total, scale=1.6), FadeIn(bar_), run_time=0.4, sfx="chime")
        # the thirteen days are the gap between 6 and 19
        self.play_at(T.word(k, "մեր") - 0.2, pop(VGroup(blocks, *leaves), 1.05), run_time=0.6)
        self.old = [old_, blocks, *leaves, total, bar_]

    # ---------------------------------------------------------------- jerusalem: two calendars on one axis
    AX0, STEP = 184, 52.0  # day 5 of our calendar at x = AX0, 52 px a day

    def dx(self, day: float) -> float:
        return self.AX0 + (day - 5) * self.STEP

    def jerusalem(self):
        T, k = self.T, "jerusalem"
        yo, yh = 640, 830  # our calendar, the old one

        def row(y, first, n, col, hot):
            g = VGroup()
            for i in range(n):
                d = first + i
                x = self.dx(5) + i * self.STEP
                c = rrect(x - 25, y - 44, x + 25, y + 44, col if d == hot else PANEL, INK, 4, 9)
                g.add(VGroup(c, lab(str(d), 30, INK, 900).move_to(P(x, y))))
            return g

        ours = row(yo, 5, 15, SOFT_T, 6)
        olds = VGroup()
        for i in range(15):
            d = 23 + i  # our 5 January is 23 December in the old calendar
            d = d - 31 if d > 31 else d
            x = self.dx(5 + i)
            hot = d == 6
            olds.add(VGroup(rrect(x - 25, yh - 44, x + 25, yh + 44, YELLOW if hot else PANEL, INK, 4, 9), lab(str(d), 30, INK if (i >= 9) else DIM, 900).move_to(P(x, yh))))
        no_, nh = chip(W_OURS, TEAL, PANEL, 40, 900).move_to(P(312, 542)), chip(W_OLD, YELLOW, INK, 40, 900).move_to(P(312, 928))
        ce, cj = church(190, TEAL).move_to(P(self.dx(6) + 24, 375)), church(190, YELLOW).move_to(P(self.dx(19) - 72, 375))
        le, lj = lab(W_ETCH, 38, INK, 900).move_to(P(260, 215)), lab(W_JER, 38, INK, 900).move_to(P(840, 215))
        self.soft_cut(T.start(k) - 0.4, lambda: self.drop(*self.old), y0=150, y1=1118)
        self.play_at(T.word(k, "Հայ"), FadeIn(ce, shift=UP * px(20)), FadeIn(le), run_time=0.4)
        self.play_at(T.word(k, "նոր"), FadeIn(no_, scale=0.7), LaggedStart(*[FadeIn(c, shift=UP * px(12)) for c in ours], lag_ratio=0.03), *self.cite(SRC_CHURCH), run_time=0.7)
        y23 = chip(W_1923, PANEL, INK, 40, 900).move_to(P(582, 542))
        self.play_at(T.word(k, "1923-ին"), FadeIn(y23, scale=1.5), run_time=0.35)
        self.play_at(T.word(k, "Երուսաղեմի") - 0.1, FadeIn(cj, shift=UP * px(20)), FadeIn(lj), run_time=0.4)
        self.play_at(T.word(k, "հնին") - 0.5, FadeIn(nh, scale=0.7), LaggedStart(*[FadeIn(c, shift=DOWN * px(12)) for c in olds], lag_ratio=0.03), run_time=0.7)
        # the same 6 January in the old row, and what ours shows that day
        cur = VGroup(rrect(self.dx(6) - 33, yo - 58, self.dx(6) + 33, yh + 58, None, PINK, 9, 16)).set_z_index(6)
        self.play_at(T.word(k, "Այնտեղ") - 0.1, Create(cur), run_time=0.4)
        self.play_at(T.word(k, "Ծնունդը") - 0.1, cur.animate.shift(RIGHT * px(13 * self.STEP)), run_time=0.95, rate_func=IO)
        big6 = chip("6", YELLOW, INK, 84, 900, pad=(28, 14))
        big19, eq = chip("19", SOFT_T, INK, 84, 900, pad=(24, 14)), lab("=", 90, INK, 900)
        VGroup(big6, eq, big19).arrange(RIGHT, buff=px(28)).move_to(P(735, 1020))
        self.play_at(T.word(k, "6-ին"), pop(olds[14], 1.5), FadeIn(big6, scale=1.4), run_time=0.45)
        self.play_at(T.word(k, "19-ն"), pop(ours[14], 1.5), FadeIn(eq), FadeIn(big19, scale=1.4), run_time=0.45, sfx="ding")
        self.old = [ours, olds, no_, nh, ce, cj, le, lj, y23, cur, big6, big19, eq]

    # ---------------------------------------------------------------- future: 26 seconds, and 20 January from 2101
    def future(self):
        T, k = self.T, "future"
        c1, c2 = wedge_clock(150, 11).move_to(P(330, 600)), wedge_clock(150, 26 / 60).move_to(P(750, 600))
        n1, n2 = chip(W_OLD_S, YELLOW, INK, 50, 900).move_to(P(330, 390)), chip(W_NEW_S, TEAL, PANEL, 50, 900).move_to(P(750, 390))
        t1, t2 = lab(W_11, 56, INK, 900).move_to(P(330, 820)), lab(W_26, 56, INK, 900).move_to(P(750, 820))
        self.soft_cut(T.start(k) - 0.35, lambda: (self.drop(*self.old), self.clear_src()), y0=150, y1=1190)
        new = VGroup(c2, n2).shift(LEFT * px(750 - CX))
        self.play_at(T.word(k, "օրացույցն"), FadeIn(new, scale=0.7), run_time=0.4)
        self.play_at(T.word(k, "շեղվում"), new.animate(rate_func=IO).shift(RIGHT * px(750 - CX)), FadeIn(c1, scale=0.7), FadeIn(n1), FadeIn(t1), *self.cite(SRC_FUT), run_time=0.4)
        self.play_at(T.word(k, "26"), FadeIn(t2, scale=1.5), pop(c2, 1.08), run_time=0.4)
        # one more day in 2100: 19 becomes 20
        jl = leaf("19", head=YELLOW, w=360).move_to(P(CX, 830))
        cr = church(230, YELLOW).move_to(P(CX, 500))
        nm = lab(W_JER, 52, INK, 900).move_to(P(CX, 300))
        y21 = chip("2100", PANEL, INK, 60, 900).move_to(P(232, 690))
        plus = day_block(120, YELLOW, "+1").move_to(P(232, 850))
        self.soft_cut(T.word(k, "Իսկ") - 0.2, lambda: (self.drop(c1, c2, n1, n2, t1, t2), self.add(cr, jl, nm)), y0=150, y1=1118)
        self.play_at(T.word(k, "2100-ին"), FadeIn(y21, scale=1.4), run_time=0.35)
        self.play_at(T.word(k, "մի"), FadeIn(plus, shift=DOWN * px(60)), run_time=0.35)
        y22 = chip(W_2101, PINK, PANEL, 54, 900).move_to(P(CX, 212))
        self.play_at(T.word(k, "2101-ից"), FadeIn(y22, scale=1.4), run_time=0.35)
        n20 = lab("20", 180, INK, 900, z=0).move_to(jl.num)
        self.play_at(T.word(k, "20-ին") - 0.3, plus.animate(rate_func=IO, path_arc=0.4).move_to(jl.num).scale(0.4).set_opacity(0), FadeOut(jl.num, shift=UP * px(40)),
                     FadeIn(n20, shift=UP * px(40)), run_time=0.45, sfx="ding", sfx_when="end")
        self.old = [cr, jl, nm, y21, plus, y22, n20]

    # ---------------------------------------------------------------- closing and loop
    def closing(self):
        T, k = self.T, "closing"
        ax = curve([(150, 1000), (930, 1000)], INK, 6, smooth=False)
        x6, x19 = 340, 770
        ticks = VGroup(*[VGroup(curve([(x, 984), (x, 1016)], INK, 6, smooth=False), lab(str(d), 64, INK, 900).move_to(P(x, 1066)))
                         for d, x in ((6, x6), (19, x19))])
        c1 = church(330, TEAL).move_to(P(x6, 806))
        c2 = church(330, YELLOW).move_to(P(x6, 806)).set_z_index(2)
        ck = wedge_clock(88).move_to(P(250, 520)).set_z_index(5)
        ttl = two_lines(W_C1, W_C2, 72, 72, 212, 308, fit=780)
        self.soft_cut(T.start(k) - 0.3, lambda: (self.drop(*self.old), self.clear_src(), self.add(ax, ticks, c1)), y0=150, y1=1190)
        self.play_at(T.word(k, "11") - 0.2, FadeIn(ttl[0]), FadeIn(ck, scale=0.4), run_time=0.4, rate_func=BACK)
        self.play_at(T.word(k, "Այսքան"), pop(ck, 1.3), run_time=0.5)
        # the little clock drops against the church and pushes it from 6 to 19
        self.add(c2)
        self.play_at(T.word(k, "սխալն"), ck.animate(rate_func=rate_functions.ease_in_quad).move_to(P(x6 - 112, 906)), run_time=0.4)
        roll = VGroup(ck, c2)
        self.play_at(T.word(k, "բավական"), roll.animate.shift(RIGHT * px(x19 - x6)), run_time=1.3, rate_func=IO, sfx="ding", sfx_when="end")
        self.play_at(T.word(k, "ամբողջ"), GrowFromEdge(ttl[1], LEFT), FadeIn(ttl[2]), pop(c2, 1.08), run_time=0.4)
        # back to the first frame for the loop, under the end card
        s = self.opening()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(ax, ticks, c1, c2, ck, ttl)), *[FadeIn(m) for m in s.values()], run_time=0.8)
