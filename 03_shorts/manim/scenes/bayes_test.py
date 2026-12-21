"""Bayes Short (03_shorts/bayes_test): a 99% accurate test for a rare disease says yes; count people instead of percents:
10 sick and about 10 healthy among 1,000 test positive, so a positive means 50%; rarer still, 9%; a second test, 99%.
Timed from bayes_test/build/timeline.json (DECISIONS #42). Facts and numbers: bayes_test/PLAN.md.

v5 (2026-12-22, Aik's comments of 11-12 Dec): redrawn from the Remotion version in Manim on the shared layout (DECISIONS #65,
#73); «Որքա՞ն է հավանականությունը» in the voice; source cards; the crowd at the end in full-strength grey (it was a pale
beige that vanished on the paper). Every number that is said is on screen with its calculation (CONVENTIONS).

Which dots are sick or false positives is fixed (seed 509). The healthy crowd is one shape per row, only people who change
are dots of their own, so 1,000 dots stay cheap to draw.

Colours: pink = sick, grey = healthy, teal = a positive test (the ring), yellow = the highlighter.

Render: python tools/make_short.py bayes_test [--quick] (from 03_shorts/).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Person  # noqa: E402
from layout import CX, PIC_X0, PIC_X1, SOURCE_Y  # noqa: E402

SEED = 509
COLS, ROWS, CELL, GX, GY, DOT = 40, 25, 20, 140, 400, 7.6
GREY = mix(DIM, PANEL, 0.22)  # the healthy: about 3.4:1 on the paper, so the crowd never washes out
IO = rate_functions.ease_in_out_sine
BACK = rate_functions.ease_out_back
_order = np.random.default_rng(SEED).permutation(1000)
SICK, FALSE = [int(i) for i in _order[:10]], [int(i) for i in _order[10:20]]
RARE, RARE_FALSE = SICK[:1], [int(i) for i in _order[20:30]]
CALC_Y = 985


def at(i: int) -> tuple:
    return GX + (i % COLS) * CELL + CELL / 2, GY + (i // COLS) * CELL + CELL / 2


def field(points: list, r: float, color, stroke: float = 0) -> VMobject:
    """Many equal dots (or rings, with stroke) as one shape."""
    m = VMobject(fill_color=color, fill_opacity=0 if stroke else 1, stroke_color=color, stroke_width=sw(stroke))
    unit = Circle(radius=px(r), num_components=5).points
    m.set_points(np.concatenate([unit + P(*p) for p in points]))
    return m


def ring_at(p: tuple, r: float = 13, w: float = 5) -> Circle:
    return Circle(radius=px(r), stroke_color=TEAL, stroke_width=sw(w), fill_opacity=0).move_to(P(*p)).set_z_index(3)


def who(color, size: float = 66, ring: bool = True) -> VGroup:
    """A person as an icon: head and shoulders, with the teal ring of a positive test (g.ring)."""
    s = size / 100
    kw = dict(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
    body = VMobject(**kw)
    body.set_points_smoothly([P(-30 * s, 38 * s), P(-24 * s, 6 * s), P(0, -4 * s), P(24 * s, 6 * s), P(30 * s, 38 * s)])
    body.add_line_to(P(-30 * s, 38 * s))
    g = VGroup(body, Circle(radius=px(17 * s), **kw).move_to(P(0, -18 * s)))
    g.shift(-P(0, 6 * s))
    g.ring = Circle(radius=px(54 * s), stroke_color=TEAL, stroke_width=sw(6), fill_opacity=0).move_to(ORIGIN)
    if ring:
        g.add(g.ring)
    return g


def approx(size: float, color=INK) -> VGroup:
    """The sign for "about equal" (the font has none): two waves."""
    s = size / 100
    return VGroup(*[curve([(-26 * s, y * s + 5 * s), (-13 * s, y * s - 5 * s), (13 * s, y * s + 5 * s), (26 * s, y * s - 5 * s)], color, 9 * s)
                    for y in (-11, 11)])


def line_of(parts: list, size: float) -> VGroup:
    """One line from (text, colour) parts on a common middle; "~" is the drawn "about equal"."""
    g = VGroup(*[approx(size, c) if t == "~" else label(t, size=size, color=c, weight=900) for t, c in parts])
    g.arrange(RIGHT, buff=px(size * 0.26))
    return g.set_z_index(Z_TEXT)


def calc(*parts, y: float = CALC_Y, size: float = 52) -> VGroup:
    """A calculation, said and shown: one line in a card."""
    ln = line_of([p if isinstance(p, tuple) else (p, INK) for p in parts], size)
    box = RoundedRectangle(width=ln.width + px(64), height=px(size * 1.9), corner_radius=px(24), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(5)).set_z_index(Z_TEXT - 1)
    return VGroup(box, ln).move_to(P(CX, y))


def heading(text: str, size: float = 64, bar=MINT, y: float = 250) -> VGroup:
    """A title on a highlighter bar, set smaller when the bar would be wider than the picture."""
    t = lab(text, size, INK, 900)
    room = px(PIC_X1 - PIC_X0 - 52)  # the bar adds 26 px on each side
    if t.width > room:
        t = lab(text, size * room / t.width, INK, 900)
    t.move_to(P(CX, y))
    return VGroup(hilite(t, bar), t)


def question() -> VGroup:
    """The hook's question on its bar: right of the man, left of the platforms' buttons."""
    t = lab("Իսկապե՞ս հիվանդ ես", 44, INK, 900)
    t.move_to(P(PIC_X1 - 18, 960), aligned_edge=RIGHT)
    return VGroup(hilite(t, YELLOW, pad=(18, 8)), t)


def test_card(sign: str = "+", w: float = 300) -> VGroup:
    """A drawn test: a white cassette with a window; the result sign in it (g.sign)."""
    s = w / 300
    body = rrect(-150 * s, -110 * s, 150 * s, 110 * s, PANEL, INK, radius_px=34 * s)
    win = rrect(-78 * s, -76 * s, 78 * s, 76 * s, mix(MINT, PANEL, 0.6), INK, line_px=4, radius_px=20 * s)
    bars_ = VGroup(*[rrect(sx * 118 * s - 6 * s, -40 * s, sx * 118 * s + 6 * s, 40 * s, FAINT, None, radius_px=5 * s) for sx in (-1, 1)])
    sig = lab(sign, 170 * s, PINK, 900).move_to(P(0, 0))
    g = VGroup(body, win, bars_, sig)
    g.sign = sig
    return g


class BayesTest(KitScene):
    SHORT = "bayes_test"
    BEATS = ["hook", "guess", "crowd", "meaning", "test_sick", "test_healthy", "reveal", "why", "rarer", "retest", "formula", "takeaway"]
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

    def crowd_rows(self, special: list) -> tuple:
        """The healthy as one shape per row (without the special ones), and a dot for each special one."""
        rows = VGroup(*[field([at(i) for i in range(r * COLS, (r + 1) * COLS) if i not in special], DOT, GREY) for r in range(ROWS)])
        dots = {i: dot(DOT, GREY).move_to(P(*at(i))).set_z_index(2) for i in special}
        return rows, dots

    def scan(self, t: float, run: float, hits: dict, extra: list = ()):
        """A teal line runs down the crowd; every hit gets its ring as the line passes."""
        y0, y1 = GY - 18, GY + ROWS * CELL + 18
        bar_ = VGroup(rrect(120, y0 - 26, 960, y0, mix(TEAL, BG, 0.7), None, radius_px=8, opacity=0.6), rrect(120, y0 - 4, 960, y0 + 5, TEAL, None, radius_px=4)).set_z_index(5)
        self.add(bar_)
        start = bar_.get_center().copy()
        shown = {i: False for i in hits}

        def upd(m, a):
            y = y0 + (y1 - y0) * a
            m.move_to(start + DOWN * px((y1 - y0) * a))
            for i, r in hits.items():
                if not shown[i] and y >= at(i)[1]:
                    shown[i] = True
                    r.set_stroke(opacity=1)

        for r in hits.values():
            r.set_stroke(opacity=0)
            self.add(r)
        self.play_at(t, UpdateFromAlphaFunc(bar_, upd), *extra, run_time=run, rate_func=linear)
        self.play(FadeOut(bar_), run_time=0.15)

    # ---------------------------------------------------------------- hook
    def hook_frame(self) -> dict:
        big = lab("99%", 250, INK, 900).move_to(P(CX, 330))
        card_ = test_card().move_to(P(735, 700))
        man = Person(height_px=520, outfit="casual", pose="phone", face="worried", z=1).place(P(290, 1090))
        return {"big": big, "card": card_, "man": man, "ask": question()}

    def hook(self):
        T, k = self.T, "hook"
        h = self.hook_frame()
        big, card_, man, ask = h["big"], h["card"], h["man"], h["ask"]
        self.add(big, card_, man, ask)
        self.wait(1 / config.frame_rate)
        man.idle()
        # the result and the question go away and come back when they are said
        rare = chip("հազվադեպ հիվանդություն", MINT, INK, 44, 900).move_to(P(CX, 330))
        self.play_at(T.word(k, "ես"), FadeOut(big, scale=0.8), FadeOut(ask), card_.sign.animate.set_opacity(0), man.pose_to("stand", face="flat", run_time=0.35),
                     run_time=0.35)
        self.play_at(T.word(k, "հազվադեպ"), FadeIn(rare, scale=0.7), run_time=0.4, rate_func=BACK)
        wait_ = VGroup(*[dot(13, DIM).move_to(card_[1].get_center() + RIGHT * px(38 * (i - 1))) for i in range(3)])
        self.play_at(T.word(k, "համար"), LaggedStart(*[Succession(FadeIn(d, scale=0.3), pop(d, 1.5)) for d in wait_], lag_ratio=0.35), run_time=1.0)
        big2 = lab("99%", 250, INK, 900).move_to(P(CX, 330))
        self.play_at(T.word(k, "99"), FadeOut(rare, shift=UP * px(30)), FadeIn(big2, scale=0.4), run_time=0.45, rate_func=BACK, sfx="ding", sfx_when="end")
        self.play_at(T.word(k, "ճշգրիտ"), pop(big2, 1.08), run_time=0.5)
        plus = lab("+", 170, PINK, 900).move_to(card_.sign)
        self.play_at(T.word(k, "դրական"), FadeOut(wait_), FadeIn(plus, scale=2.0), man.pose_to("phone", face="worried", run_time=0.4), run_time=0.4,
                     sfx="thud", sfx_when="end")
        self.play(Wiggle(VGroup(card_, plus), n_wiggles=4), run_time=0.6)
        q = question()
        self.play_at(T.word(k, "Որքա՞ն"), man.pose_to("think", face="worried", run_time=0.45), run_time=0.45)
        self.play_at(T.word(k, "իսկապես"), GrowFromEdge(q[0], LEFT), FadeIn(q[1]), run_time=0.4)
        self.old = VGroup(card_, plus, q)
        self.big = big2
        self.people = [man]

    # ---------------------------------------------------------------- guess: most say 99%, so do many doctors
    def guess(self):
        T, k = self.T, "guess"
        head = lab("99%?", 200, INK, 900).move_to(P(CX, 330))
        self.play_at(T.word(k, "Շատերը"), FadeOut(self.old), self.people[0].fade_to(0, run_time=0.35), Transform(self.big, head), run_time=0.35)
        self.drop(self.old, *self.people)
        strike = curve([(300, 370), (540, 330), (790, 290)], PINK, 20).set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "տոկոս"), Create(strike), run_time=0.4, sfx="thud", sfx_when="end")
        # 160 gynaecologists, 21% of them right
        def docs(idx, col):
            pts = []
            for i in idx:
                x, y = 165 + 50 * (i % 16), 555 + 46 * (i // 16)
                pts.append((x, y))
            heads = field([(x, y - 11) for x, y in pts], 9.5, col)
            unit = AnnularSector(inner_radius=0.0001, outer_radius=px(17), angle=PI, start_angle=0).points
            bodies = VMobject(fill_color=col, fill_opacity=1, stroke_width=0)
            bodies.set_points(np.concatenate([unit + P(x, y + 17) for x, y in pts]))
            return VGroup(heads, bodies)

        rows = VGroup(*[docs(range(16 * r, 16 * r + 16), GREY) for r in range(10)])
        self.play_at(T.word(k, "սխալվում"), LaggedStart(*[FadeIn(r, shift=UP * px(12)) for r in rows], lag_ratio=0.12), *self.cite("Gigerenzer et al., 2007"),
                     run_time=1.0)
        right = docs(range(34), TEAL).set_z_index(2)
        cap = line_of([("160 գինեկոլոգ՝ ճիշտ է", INK), ("21%-ը", TEAL)], 50).move_to(P(CX, 1065))
        self.play_at(T.word(k, "160"), pop(rows, 1.03), FadeIn(cap[0]), run_time=0.6)
        self.play_at(T.word(k, "ամեն"), FadeIn(right), FadeIn(cap[1], scale=1.4), run_time=0.6)
        # the right answer depends on how rare the disease is
        dep = lab("կախված է՝ որքան հազվադեպ է", 45, INK, 900).move_to(P(CX, 540))
        self.play_at(T.word(k, "Իսկ"), FadeOut(VGroup(rows, right, cap)), *self.cite(None), run_time=0.4)
        self.play_at(T.word(k, "կախված"), FadeIn(dep, shift=DOWN * px(16)), run_time=0.4)
        cards = VGroup()
        for x, small, val in ((265, "100-ից 1", "50%"), (540, "1000-ից 1", "9%"), (815, "այլ", "?")):
            box = rrect(x - 122, 640, x + 122, 900, PANEL, INK, radius_px=28)
            cards.add(VGroup(box, lab(small, 40, PINK, 900).move_to(P(x, 705)), lab(val, 92, INK, 900).move_to(P(x, 805))))
        for c, w, nth in zip(cards, ("50", "9", "այլ"), (0, 1, 0)):
            self.play_at(T.word(k, w, nth) - 0.1, FadeIn(c, scale=0.6), run_time=0.35, rate_func=BACK)
        # people, not percents
        pc = lab("%", 330, INK, 900).move_to(P(CX, 640))
        self.soft_cut(T.word(k, "Հաշվենք") - 0.05, lambda: (self.drop(self.big, strike, dep, cards), self.add(pc)), y0=150, y1=1118)
        no = cross_mark(300, PINK, 30).move_to(pc)
        self.play_at(T.word(k, "տոկոսներով"), Create(no), run_time=0.35)
        self.at(T.word(k, "այլ", 1) - 0.05)
        ppl = [Person(height_px=430, outfit=o, pose="cheer", face="grin", hair=hc, torso=tc).place(P(x, 960)) for x, o, hc, tc in
               ((250, "casual", INK, None), (540, "suit", "#6B4A32", TEAL), (830, "casual", DIM, YELLOW))]
        self.play(FadeOut(VGroup(pc, no), scale=0.6), *[FadeIn(p, shift=UP * px(70)) for p in ppl], run_time=0.4)
        for p in ppl:
            p.idle()
        self.people = ppl

    # ---------------------------------------------------------------- crowd: 1,000 people, 10 of them sick
    def crowd(self):
        T, k = self.T, "crowd"
        self.rows, self.dots = self.crowd_rows(SICK + FALSE)
        self.ttl = heading("1000 մարդ")
        for p in self.people:
            p.clear_updaters()
        self.play_at(T.start(k) - 0.05, *[p.fade_to(0, run_time=0.3) for p in self.people], run_time=0.3)
        self.drop(*self.people)
        by_row = [VGroup(self.rows[r], *[d for i, d in self.dots.items() if i // COLS == r]) for r in range(ROWS)]
        self.play_at(T.word(k, "հազար"), LaggedStart(*[FadeIn(g, shift=RIGHT * px(30)) for g in by_row], lag_ratio=0.12), FadeIn(self.ttl), run_time=1.3)
        self.add(self.rows, *self.dots.values())
        # one in a hundred: the first block of 100, then all ten
        block = rrect(GX - 6, GY - 6, GX + 10 * CELL + 6, GY + 10 * CELL + 6, None, INK, line_px=7, radius_px=12).set_z_index(4)
        hundred = lab("100-ից 1", 52, PINK, 900).move_to(P(CX, CALC_Y - 45))
        self.play_at(T.word(k, "հարյուրից"), Create(block), FadeIn(hundred, shift=UP * px(12)), run_time=0.5)
        self.play_at(T.word(k, "մեկն"), pop(hundred, 1.15), run_time=0.4)
        c = calc("1000 × 1% =", ("10 հիվանդ", PINK))
        self.play_at(T.word(k, "հազարից"), FadeOut(block), FadeOut(hundred), run_time=0.3)
        self.play_at(T.word(k, "հիվանդ", 1), LaggedStart(*[self.dots[i].animate.set_fill(PINK).scale(1.35) for i in SICK], lag_ratio=0.12), run_time=0.8)
        self.play_at(T.word(k, "տասը") - 0.1, FadeIn(c, scale=0.7), run_time=0.4, rate_func=BACK, sfx="ding", sfx_when="end")
        self.calc = c

    # ---------------------------------------------------------------- meaning: what 99% means here
    def meaning(self):
        T, k = self.T, "meaning"
        ttl = heading("«99%»՝ մեր օրինակում")
        pts = lambda x0: [(x0 + 34 * (i % 10), 470 + 34 * (i // 10)) for i in range(100)]  # noqa: E731
        L, R = pts(152), pts(622)
        miss, hit = 97, 64
        a = VGroup(field([p for i, p in enumerate(L)], 11, PINK), field([p for i, p in enumerate(R)], 11, GREY))
        self.hidden = VGroup(self.rows, *self.dots.values())
        self.soft_cut(T.start(k) - 0.3, lambda: (self.remove(self.rows, *self.dots.values(), self.calc, self.ttl), self.add(ttl)), y0=150, y1=1118)
        names = VGroup(lab("100 հիվանդից՝", 40, INK, 850).move_to(P(305, 860)), lab("100 առողջից՝", 40, INK, 850).move_to(P(775, 860)))
        self.play_at(T.word(k, "թեստը") - 0.3, FadeIn(a[0], shift=UP * px(16)), FadeIn(names[0]), run_time=0.4)
        r99 = field([p for i, p in enumerate(L) if i != miss], 14.5, TEAL, stroke=5).set_z_index(3)
        got = VGroup(lab("99-ը դրական", 50, TEAL, 900).move_to(P(305, 925)), lab("1-ը դրական", 50, TEAL, 900).move_to(P(775, 925)))
        self.play_at(T.word(k, "գտնում"), Create(r99), FadeIn(got[0], shift=UP * px(10)), run_time=0.9, sfx="pluck1")
        self.play_at(T.word(k, "հարյուր", 1), FadeIn(a[1], shift=UP * px(16)), FadeIn(names[1]), run_time=0.4)
        one = ring_at(R[hit], 15, 7)
        arr = Arrow(P(R[hit][0] + 90, R[hit][1] - 90), P(R[hit][0] + 14, R[hit][1] - 14), buff=0, stroke_color=TEAL, stroke_width=sw(9)).set_z_index(4)
        self.play_at(T.word(k, "մեկին"), Create(one), GrowArrow(arr), FadeIn(got[1], shift=UP * px(10)), run_time=0.45, sfx="pluck2")
        self.play_at(T.word(k, "սխալմամբ"), pop(got[1], 1.12), pop(one, 1.5), run_time=0.6)
        self.old = VGroup(ttl, a, names, r99, got, one, arr)

    # ---------------------------------------------------------------- test everyone
    def test_sick(self):
        T, k = self.T, "test_sick"
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.old), self.add(self.ttl, self.rows, *self.dots.values())), run_out=0.15, run_in=0.2, y0=150, y1=1118)
        self.rings = {i: ring_at(at(i)) for i in SICK}
        self.scan(T.word(k, "բոլոր"), 1.5, self.rings)
        c = calc("10 հիվանդ՝", ("10 դրական", TEAL))
        self.play_at(T.word(k, "հիվանդին"), LaggedStart(*[pop(self.rings[i], 1.7) for i in SICK], lag_ratio=0.1), FadeIn(c, scale=0.7), run_time=0.8)
        self.calc = c

    def test_healthy(self):
        T, k = self.T, "test_healthy"
        c1 = calc("1000 − 10 =", "990 առողջ")
        self.play_at(T.word(k, "990"), FadeOut(self.calc, shift=UP * px(14)), FadeIn(c1, shift=UP * px(14)), run_time=0.4)
        self.play_at(T.word(k, "առողջ"), pop(self.rows, 1.015), run_time=0.5)
        c2 = calc("990 × 1%", "~", ("10 կեղծ դրական", TEAL), size=46)
        self.play_at(T.word(k, "մեկ"), FadeOut(c1, shift=UP * px(14)), FadeIn(c2[0]), FadeIn(c2[1][0]), run_time=0.4)
        new = {i: ring_at(at(i)) for i in FALSE}
        self.play_at(T.word(k, "տասը"), LaggedStart(*[Create(new[i]) for i in FALSE], lag_ratio=0.1), run_time=1.0)
        self.play_at(T.word(k, "դրական"), LaggedStart(*[pop(new[i], 1.7) for i in FALSE], lag_ratio=0.08), run_time=0.7)
        self.play_at(T.word(k, "կեղծ"), FadeIn(c2[1][1]), FadeIn(c2[1][2], scale=1.3), run_time=0.4)
        self.rings.update(new)
        self.calc = c2

    # ---------------------------------------------------------------- reveal: 20 positives, 10 sick
    def people_rows(self, y1: float = 520, y2: float = 690) -> tuple:
        xs = [189 + 78 * i for i in range(10)]
        a = VGroup(*[who(PINK).move_to(P(x, y1)) for x in xs])
        b = VGroup(*[who(GREY).move_to(P(x, y2)) for x in xs])
        return a, b

    def reveal(self):
        T, k = self.T, "reveal"
        a, b = self.people_rows()
        self.play_at(T.word(k, "հավաքենք") - 0.1, FadeOut(self.calc), FadeOut(self.ttl), run_time=0.3)
        moves = []
        for row, idx in ((a, SICK), (b, FALSE)):
            for p, i in zip(row, idx):
                g = VGroup(self.dots[i], self.rings[i])
                moves.append(ReplacementTransform(g, p, path_arc=0.5))
        dim = soften_to(self.rows, 0.0)
        self.play_at(T.word(k, "դրական"), LaggedStart(*moves, lag_ratio=0.05), dim, run_time=1.8, rate_func=IO, sfx="whoosh", sfx_when="mid")
        self.remove(self.rows)
        ttl = heading("20 դրական պատասխան")
        self.play_at(T.word(k, "Քսան"), FadeIn(ttl, scale=0.8), run_time=0.35)
        n1 = lab("10 հիվանդ", 46, PINK, 900).move_to(P(CX, 440))
        n2 = lab("10 առողջ", 46, DIM, 900).move_to(P(CX, 772))
        self.play_at(T.word(k, "հիվանդ"), FadeIn(n1), LaggedStart(*[pop(p, 1.2) for p in a], lag_ratio=0.08), run_time=0.8)
        self.play_at(T.word(k, "տասը"), FadeIn(n2), run_time=0.3)
        ninety = lab("99%", 110, DIM, 900).move_to(P(CX, 920))
        cut_ = curve([(420, 945), (540, 920), (660, 895)], PINK, 15).set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "ոչ") - 0.1, FadeIn(ninety, scale=0.7), run_time=0.35)
        self.play_at(T.word(k, "99"), Create(cut_), run_time=0.35)
        eq = line_of([("10", PINK), ("/ 20 =", INK), ("50%", PINK)], 118).move_to(P(CX, 930))
        self.play_at(T.word(k, "50") - 0.15, FadeOut(VGroup(ninety, cut_), shift=UP * px(20)), FadeIn(eq, scale=1.4), run_time=0.45, sfx="chime", sfx_when="end")
        self.play(LaggedStart(*[pop(p, 1.12) for p in (*a, *b)], lag_ratio=0.03), run_time=1.0)
        self.old = VGroup(a, b, ttl, n1, n2, eq)

    # ---------------------------------------------------------------- why: 1% of a huge group
    def why(self):
        T, k = self.T, "why"
        rows, dots = self.crowd_rows(SICK + FALSE)
        ttl = heading("990 առողջ, 10 հիվանդ")
        for i in FALSE:
            dots[i].set_fill(GREY)
        fp = [dots[i] for i in FALSE]
        sick10 = VGroup(*[dot(13, PINK).move_to(P(700 + 38 * (i % 5), 985 + 38 * (i // 5))) for i in range(10)])
        self.soft_cut(T.start(k) - 0.35, lambda: (self.drop(self.old), self.add(ttl, rows, *fp, sick10)), y0=150, y1=1118)
        n1 = lab("10 հիվանդ", 42, PINK, 900).move_to(P(776, 1080))
        self.play_at(T.word(k, "Առողջները"), pop(VGroup(rows, *fp), 1.02), FadeIn(n1), run_time=0.7)
        x99 = chip("× 99", YELLOW, INK, 88, 900).move_to(P(CX, 650)).set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "99"), FadeIn(x99, scale=1.6), run_time=0.4, sfx="thud", sfx_when="end")
        self.play_at(T.word(k, "Թեստի") - 0.4, FadeOut(x99), run_time=0.3)
        # the test's small error, over the whole crowd
        self.play_at(T.word(k, "փոքր"), LaggedStart(*[d.animate.set_fill(TEAL).scale(1.7) for d in fp], lag_ratio=0.12), run_time=1.0)
        goal = [P(228 + 38 * (i % 5), 985 + 38 * (i // 5)) for i in range(10)]
        n2 = line_of([("990 × 1%", INK), ("~", INK), ("10", TEAL)], 42).move_to(P(304, 1080))
        self.play_at(T.word(k, "սխալը"), LaggedStart(*[d.animate(path_arc=0.4).move_to(g) for d, g in zip(fp, goal)], lag_ratio=0.05), FadeIn(n2), run_time=1.0,
                     rate_func=IO, sfx="swish")
        same = lab("=", 110, INK, 900).move_to(P(CX, 1005))
        self.play_at(T.word(k, "հսկայական"), FadeIn(same, scale=0.4), pop(VGroup(*fp), 1.12), pop(sick10, 1.12), run_time=0.5)
        self.play_at(T.word(k, "խմբի"), pop(rows, 1.02), run_time=0.5)
        self.old = VGroup(ttl, rows, *fp, sick10, n1, n2, same)

    # ---------------------------------------------------------------- rarer: 1 in 1,000
    def rarer(self):
        T, k = self.T, "rarer"
        rows, dots = self.crowd_rows(RARE + RARE_FALSE)
        ttl = heading("1000-ից 1 հիվանդ")
        self.soft_cut(T.start(k) - 0.05, lambda: (self.drop(self.old), self.add(rows, *dots.values())), run_out=0.15, run_in=0.22, y0=150, y1=1118)
        self.play_at(T.word(k, "հազարից") - 0.1, FadeIn(ttl), dots[RARE[0]].animate.set_fill(PINK).scale(1.9), run_time=0.4)
        rings = {i: ring_at(at(i), 17 if i in RARE else 13) for i in RARE + RARE_FALSE}
        self.scan(T.word(k, "Թեստը"), 1.2, rings)
        c = calc("999 × 1%", "~", ("10 կեղծ դրական", TEAL), size=46)
        self.play_at(T.word(k, "մեկ", 1) - 0.1, pop(VGroup(dots[RARE[0]], rings[RARE[0]]), 1.8), run_time=0.5)
        self.play_at(T.word(k, "կեղծ"), FadeIn(c, scale=0.7), LaggedStart(*[pop(rings[i], 1.7) for i in RARE_FALSE], lag_ratio=0.08), run_time=0.8)
        # pulled out: 1 sick among 11
        spots = [(CX, 480)] + [(189 + 78 * i, 650) for i in range(10)]
        ppl = VGroup(who(PINK, 120).move_to(P(*spots[0])), *[who(GREY).move_to(P(*s)) for s in spots[1:]])
        moves = [ReplacementTransform(VGroup(dots[i], rings[i]), p, path_arc=0.5) for i, p in zip(RARE + RARE_FALSE, ppl)]
        self.play_at(T.word(k, "տասը"), LaggedStart(*moves, lag_ratio=0.06), soften_to(rows, 0.0), FadeOut(c), run_time=1.3, rate_func=IO, sfx="whoosh",
                     sfx_when="mid")
        self.remove(rows)
        frac = line_of([("1", PINK), ("/ 11", INK)], 118)
        eq = line_of([("1", PINK), ("/ 11", INK), ("~", INK), ("9%", PINK)], 118).move_to(P(CX, 880))
        frac.move_to(P(CX, 880))
        self.play_at(T.word(k, "տասնմեկից"), FadeIn(frac, scale=1.3), run_time=0.4)
        self.play_at(T.word(k, "մոտ", 1), Transform(frac[0], eq[0]), Transform(frac[1], eq[1]), FadeIn(eq[2]), FadeIn(eq[3], scale=1.4), run_time=0.45,
                     sfx="chime", sfx_when="end")
        self.play(pop(ppl[0], 1.15), run_time=0.6)
        self.old = VGroup(ppl, frac, eq[2], eq[3], ttl)

    # ---------------------------------------------------------------- retest: the 20 positives once more
    def retest(self):
        T, k = self.T, "retest"
        a, b = self.people_rows(500, 660)
        ttl = heading("20 դրական՝ ևս մեկ անգամ")
        self.soft_cut(T.start(k) - 0.5, lambda: (self.drop(self.old), self.add(a, b)), y0=150, y1=1118)
        self.play_at(T.word(k, "քսան"), FadeIn(ttl), LaggedStart(*[pop(p, 1.12) for p in (*a, *b)], lag_ratio=0.03), run_time=0.8)
        # the second test runs over both rows
        bar_ = rrect(130, 420, 142, 740, TEAL, None, radius_px=6).set_z_index(5)
        self.play_at(T.word(k, "ստուգենք"), FadeIn(bar_), run_time=0.15)
        self.play(bar_.animate.shift(RIGHT * px(800)), run_time=1.0, rate_func=IO)
        self.play_at(T.word(k, "դրական"), FadeOut(bar_), *[p.ring.animate(rate_func=there_and_back).set_stroke(width=sw(14)) for p in a], run_time=0.6, sfx="ding")
        one = chip("1%", YELLOW, INK, 48, 900).move_to(P(189, 580)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "առողջներից"), FadeIn(one, scale=0.5), run_time=0.3)
        self.play_at(T.word(k, "յուրաքանչյուրը"), one.animate.shift(RIGHT * px(702)), LaggedStart(*[pop(p, 1.2) for p in b], lag_ratio=0.35), run_time=2.6,
                     rate_func=linear)
        self.play_at(T.word(k, "ուստի"), FadeOut(one), run_time=0.25)
        e = calc("10 × 1% =", ("0,1", TEAL), y=820, size=48)
        self.play_at(T.word(k, "տասից"), FadeIn(e, scale=0.7), run_time=0.35)
        self.play_at(T.word(k, "ոչ"), LaggedStart(*[FadeOut(p.ring, scale=1.6) for p in b], lag_ratio=0.1), run_time=0.9)
        for p in b:
            p.remove(p.ring)
        self.src = para("եթե 2-րդ թեստը նույնքան ճշգրիտ է, և սխալներն անկախ են", 750, 38, INK, 800, max_lines=2).move_to(P(CX, 1110)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "Եթե"), soften_to(b, 0.35), FadeIn(self.src), run_time=0.5)
        two = VGroup(*[test_card("+", 170).move_to(P(x, 960)) for x in (410, 670)])
        self.play_at(T.word(k, "երկու"), FadeOut(e), LaggedStart(*[FadeIn(c, scale=0.6) for c in two], lag_ratio=0.5), run_time=0.7)
        big = line_of([("~", PINK), ("99%", PINK)], 190).move_to(P(CX, 935))
        self.play_at(T.word(k, "մոտ"), FadeOut(two, scale=0.7), FadeIn(big, scale=1.4), run_time=0.5, sfx="chime", sfx_when="end")
        # as doctors do
        doc = Person(height_px=440, outfit="suit", torso=PANEL, pose="point", face="talk").place(P(275, 1010))
        cards = VGroup(*[test_card("+", 190).move_to(P(700, y)) for y in (470, 640, 810)])
        hiv = VGroup(hilite(t := lab("ՄԻԱՎ", 72, INK, 900).move_to(P(CX, 250)), YELLOW), t)
        self.soft_cut(T.word(k, "Իրական") - 0.25, lambda: (self.drop(a, b, big, ttl), self.add(doc, cards[0])), y0=150, y1=1118)
        self.play(*self.cite(None), run_time=0.3)
        doc.idle()
        self.play_at(T.word(k, "հաստատում"), FadeIn(cards[1], shift=UP * px(24)), run_time=0.4)
        self.play_at(T.word(k, "լրացուցիչ"), FadeIn(cards[2], shift=UP * px(24)), run_time=0.4)
        ok = check_mark(120, TEAL, 24).move_to(P(860, 940)).set_z_index(6)
        self.play_at(T.word(k, "օրինակ"), Create(ok), run_time=0.35, sfx="ding", sfx_when="end")
        self.play_at(T.word(k, "ՄԻԱՎ"), FadeIn(hiv, scale=0.7), run_time=0.35)
        self.old = VGroup(cards, ok, hiv)
        self.people = [doc]

    # ---------------------------------------------------------------- the formula
    def formula(self):
        T, k = self.T, "formula"
        ttl = heading("Բայեսի բանաձև")
        box = rrect(140, 440, 940, 930, PANEL, INK, radius_px=36)
        left = label("P(D | +) =", size=60, weight=850).move_to(P(300, 610))
        num = VGroup(label("P(+ | D)", size=60, color=TEAL, weight=850), label("·", size=60, weight=900), label("P(D)", size=60, color=PINK, weight=850)).arrange(RIGHT, buff=px(16))
        num.move_to(P(690, 565))
        bar_ = Line(P(480, 615), P(900, 615), stroke_color=INK, stroke_width=sw(6))
        den = label("P(+)", size=60, color=TEAL, weight=850).move_to(P(690, 670))
        legend = lab("D՝ հիվանդ է, +՝ թեստը դրական է", 38, DIM, 800).move_to(P(CX, 985))
        eq = line_of([("= 10 / 20 =", INK), ("50%", PINK)], 66).move_to(P(CX, 862))
        for p in self.people:
            p.clear_updaters()
        self.soft_cut(T.start(k) - 0.35, lambda: (self.drop(self.old, *self.people), self.add(box)), y0=150, y1=1118)
        self.play_at(T.word(k, "Բայեսի"), FadeIn(ttl), run_time=0.35)
        self.play_at(T.word(k, "բանաձևն"), Write(left), FadeIn(num), Create(bar_), FadeIn(den), FadeIn(legend), run_time=0.8, sfx="ding", sfx_when="end")
        prior = lab("որքան տարածված է", 46, PINK, 900).move_to(P(675, 375))
        news = lab("թեստի պատասխանը", 46, TEAL, 900).move_to(P(600, 775))
        l1 = Line(P(812, 410), P(812, 520), stroke_color=PINK, stroke_width=sw(6)).set_z_index(4)
        self.play_at(T.word(k, "որքան"), pop(num[2], 1.2), FadeIn(prior, shift=UP * px(14)), Create(l1), run_time=0.6)
        l2 = Line(P(690, 742), P(690, 708), stroke_color=TEAL, stroke_width=sw(6)).set_z_index(4)
        self.play_at(T.word(k, "թարմացրու"), pop(num[0], 1.3), pop(den, 1.3), FadeIn(news, shift=UP * px(14)), Create(l2), run_time=0.6)
        self.play_at(T.word(k, "պատասխանով"), FadeIn(eq, scale=1.3), run_time=0.4)
        self.old = VGroup(ttl, box, left, num, bar_, den, legend, eq, prior, news, l1, l2)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T, k = self.T, "takeaway"
        rows, dots = self.crowd_rows(SICK)
        for d in dots.values():
            d.set_fill(PINK).scale(1.45)
        ttl = lab("99%", 150, INK, 900).move_to(P(CX, 270))
        self.soft_cut(T.start(k) - 0.05, lambda: (self.drop(self.old), self.add(rows, *dots.values())), y0=150, y1=1118)
        self.play_at(T.word(k, "99"), FadeIn(ttl, scale=1.4), run_time=0.4)
        q = two_lines("Որքա՞ն հազվադեպ է", "այն, ինչ փնտրում ենք", 66, 66, 212, 300, fit=780)
        self.play_at(T.word(k, "իսկ"), FadeOut(ttl, shift=UP * px(30)), FadeIn(q[0], shift=UP * px(20)), run_time=0.4)
        self.play_at(T.word(k, "հազվադեպ"), LaggedStart(*[pop(d, 2.4) for d in dots.values()], lag_ratio=0.1), run_time=0.9, sfx="chime")
        self.play_at(T.word(k, "ինչ"), GrowFromEdge(q[1], LEFT), FadeIn(q[2]), run_time=0.4)
        # back to the first frame for the loop, under the end card
        h = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(rows, *dots.values(), q)), FadeIn(VGroup(h["big"], h["card"], h["ask"])), FadeIn(h["man"]), run_time=0.8)


def soften_to(m: Mobject, a: float):
    """An animation that dims every drawn part of m to a times its opacity."""
    remember(m)
    return UpdateFromAlphaFunc(m, lambda g, t: set_alpha(g, 1 - (1 - a) * t))
