"""Birthday paradox Short (03_shorts/birthday_paradox): the picture, timed from birthday_paradox/build/timeline.json
(DECISIONS #42, #44).

Every number comes from birthday_paradox/FACTS.md (exact formula P(n) = 1 - 365!/((365-n)! 365^n); the 2018 World
Cup tally 16 of 32 with the Russian twins; Ronaldo and Manuel Fernandes on 5 February; Berresford 1980 for 50,7% and
51,0%). The 23 birthdays on the year grid are one seeded draw (numpy default_rng(509)); it happens to contain a
match (people 6 and 7 on day 228, 17 August), which is shown when it happens. The weekly tint in `honest` is a
schematic, tagged as such. Icons: OpenMoji cake (birthday_paradox/assets/openmoji, credits.json there).

The cast: 23 heads (characters.Head), the same objects from the first frame to the last: a ring, the nodes of the
253-chord web, a queue that hops into the calendar, a class picture, and the ring again.

Colours: teal = all different so far (free days, the safe part of the bar, pair lines), pink = a match, yellow = you
(second beat only) and highlighter, mint = the calendar and the football board.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py birthday_paradox-preview -- uv run manim --disable_caching -o birthday_paradox_preview scenes/birthday_paradox.py BirthdayParadox
Runtime: about 4-6 min for the 30 fps preview (a guess until measured; see the report).
"""
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import HAIR_STYLES, Head  # noqa: E402

ICONS = SHORTS / "birthday_paradox" / "assets" / "openmoji"
SEED = 509
N = 23
RING_C, RING_R, HEAD_PX = (540, 700), 310, 68
SMALL_C, SMALL_R, SMALL_PX = (540, 470), 190, 44
PAIR_A, PAIR_B = 4, 15  # ring places 5 and 16 counted clockwise from the top: the pair of the first frame
YOU = 11  # the head at the bottom of the ring
HAIRS = (INK, DIM, YELLOW, FAINT, INK)  # no teal or pink hair: those colours mean "different" and "a match"
SRC_Y = 1154
MONTHS = ["հնվ", "փտվ", "մրտ", "ապր", "մյս", "հնս", "հլս", "օգս", "սեպ", "հոկ", "նոյ", "դեկ"]
MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
GRID_X0, GRID_Y0, CELL = 170, 560, 27
BAR_X0, BAR_X1 = 90, 990


def p_match(n: int) -> float:
    """Exact chance that at least two of n people share a birthday (365 equally likely days)."""
    q = Fraction(1)
    for i in range(n):
        q *= Fraction(365 - i, 365)
    return float(1 - q)


def ring_pos(i: int, c=RING_C, r=RING_R) -> np.ndarray:
    a = np.radians(90 - (i + 0.5) * 360 / N)
    return P(c[0] + r * np.cos(a), c[1] - r * np.sin(a))


def source(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def cake(h: float) -> VMobject:
    return icon(ICONS / "1F382.svg", h)


def chord(a: np.ndarray, b: np.ndarray, color: str = TEAL, width_px: float = 2.0, opacity: float = 1.0) -> Line:
    ln = Line(a, b, stroke_color=color, stroke_width=sw(width_px), stroke_opacity=opacity)
    ln.set_z_index(-1)
    return ln


def day_cell(d: int) -> tuple:
    m = 0
    while d >= MONTH_DAYS[m]:
        d -= MONTH_DAYS[m]
        m += 1
    return m, d


def cell_center(d: int, x0=GRID_X0, y0=GRID_Y0, cell=CELL) -> np.ndarray:
    m, k = day_cell(d)
    return P(x0 + cell * (k + 0.5), y0 + cell * (m + 0.5))


def year_grid(y0: float = GRID_Y0, fill: str = PANEL) -> dict:
    cells = []
    for d in range(365):
        cells.append(Square(side_length=px(CELL - 2), fill_color=fill, fill_opacity=1, stroke_color=FAINT,
                            stroke_width=sw(2)).move_to(cell_center(d, y0=y0)))
    rows = []
    start = 0
    for m, n in enumerate(MONTH_DAYS):
        rows.append(VGroup(*cells[start:start + n]))
        start += n
    names = VGroup(*[label(MONTHS[m], size=24, color=DIM, weight=750).move_to(P(132, y0 + CELL * (m + 0.5)))
                     for m in range(12)])
    return {"cells": cells, "rows": rows, "names": names}


def shirt(w: float = 84, fill: str = PANEL) -> VGroup:
    """A football shirt, front view, with '23' on the chest."""
    s = px(w) / 84
    pts = [(-16, 34), (-40, 22), (-46, 2), (-30, -4), (-28, -40), (28, -40), (30, -4), (46, 2), (40, 22), (16, 34),
           (8, 26), (0, 24), (-8, 26)]
    body = Polygon(*[np.array([x * s, y * s, 0]) for x, y in pts], fill_color=fill, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4))
    body.round_corners(radius=px(4) * s * 1.5)
    num = label("23", size=28 * w / 84, weight=900).move_to(np.array([0, -10 * s, 0]))
    return VGroup(body, num)


class BirthdayParadox(ShortScene):
    SHORT = "birthday_paradox"

    def drop(self, *groups):
        """Remove groups whose members were added one by one (remove() alone only drops the group itself)."""
        for g in groups:
            self.add(g)
            self.remove(g)

    # ---------------------------------------------------------------- the cast
    def make_heads(self) -> list:
        rng = np.random.default_rng(SEED + 1)
        heads = []
        for i in range(N):
            h = Head(HEAD_PX, hair=HAIRS[i % 5], style=HAIR_STYLES[(i * 2 + i // 5) % 5], face="smile")
            h.move_to(ring_pos(i))
            heads.append(h)
        rng.shuffle(heads[:0])
        return heads

    def hook_frame(self) -> dict:
        t1 = title("23 մարդ", size=96).move_to(P(540, 228))
        t2 = label("նույն ծննդյան օ՞րը", size=60, weight=900, color=PINK).move_to(P(540, 312))
        heads = self.make_heads()
        a, b = heads[PAIR_A].get_center(), heads[PAIR_B].get_center()
        ch = chord(a, b, PINK, 6, 0.4)
        ck = soften_icon(cake(56), 0.4).move_to((a + b) / 2)
        return {"t1": t1, "t2": t2, "heads": heads, "chord": ch, "cake": ck}

    # ---------------------------------------------------------------- hook
    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        heads = h["heads"]
        self.heads = heads
        self.add(h["t1"], h["t2"], h["chord"], h["cake"], *heads)
        self.wait(1 / config.frame_rate)
        # 23 people: a wave around the ring while the count runs to 23
        n = ValueTracker(1)
        cnt = always_redraw(lambda: label(str(int(round(n.get_value()))), size=120, weight=900).move_to(P(*RING_C)))
        self.add(cnt)
        self.play_at(T.word("hook", "23"), n.animate.set_value(23),
                     LaggedStart(*[hd.animate(rate_func=there_and_back).shift(UP * px(22)) for hd in heads],
                                 lag_ratio=0.12), run_time=1.6, rate_func=linear)
        cnt.clear_updaters()
        # at least two: the pair lights up and the cake pops
        a, b = heads[PAIR_A], heads[PAIR_B]
        full_chord = chord(a.get_center(), b.get_center(), PINK, 6, 1.0)
        full_cake = cake(56).move_to(h["cake"])
        self.play_at(T.word("hook", "գոնե"), FadeOut(cnt, scale=0.7), a.face_to("surprised", look=(-0.5, 0.5)),
                     b.face_to("surprised", look=(0.5, -0.5)), Transform(h["chord"], full_chord), run_time=0.5)
        self.play(Transform(h["cake"], full_cake, rate_func=rate_functions.ease_out_back), run_time=0.4)
        self.sfx("ding")
        # more than half: a gauge around the cake fills just past the half mark
        gc = h["cake"].get_center()
        gauge_bg = Circle(radius=px(56), stroke_color=FAINT, stroke_width=sw(10), fill_opacity=0).move_to(gc)
        gv = ValueTracker(0.0)
        gauge = always_redraw(lambda: Arc(radius=px(56), start_angle=PI / 2, angle=-TAU * max(gv.get_value(), 1e-3),
                                          stroke_color=PINK, stroke_width=sw(10)).shift(gc))
        pct = label("51%", size=64, weight=900, color=PINK).move_to(gc + RIGHT * px(140) + DOWN * px(6))
        pct_bg = RoundedRectangle(width=pct.width + px(24), height=pct.height + px(18), corner_radius=px(14),
                                  fill_color=BG, fill_opacity=0.9, stroke_width=0).move_to(pct).set_z_index(-0.5)
        self.add(gauge_bg, gauge)
        self.play_at(T.word("hook", "կեսից"), gv.animate.set_value(p_match(23)), FadeIn(gauge_bg),
                     run_time=0.8, rate_func=rate_functions.ease_out_cubic)
        self.play(FadeIn(pct_bg), FadeIn(pct, scale=1.4), run_time=0.3)
        gauge.clear_updaters()
        self.hook_extra = VGroup(gauge_bg, gauge, pct, pct_bg)

    # ---------------------------------------------------------------- you: 6 %, or 253 more people
    def yourself(self):
        T = self.T
        h, heads = self.h, self.heads
        self.play_at(T.word("yourself", "Դժվար"), h["chord"].animate.set_stroke(opacity=0.15),
                     *[FadeOut(m) for m in self.hook_extra], FadeOut(VGroup(h["t1"], h["t2"]), shift=UP * px(30)),
                     UpdateFromAlphaFunc(h["cake"], lambda m, a: soften_icon(m, 1 - 0.85 * a)), run_time=0.6)
        a, b = heads[PAIR_A], heads[PAIR_B]
        self.play(a.face_to("smile", look=(0, 0)), b.face_to("smile", look=(0, 0)), run_time=0.3)
        # push in on you (the frame never puts a drawing in the caption band: the ring ends at y 1044)
        you = heads[YOU]
        cam = self.camera.frame
        cam.save_state()
        self.play_at(T.word("yourself", "պատկերացնում"), cam.animate.scale(0.55).move_to(P(540, 1098)),
                     run_time=0.9, rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        yring = Circle(radius=px(HEAD_PX / 2 + 10), stroke_color=YELLOW, stroke_width=sw(10), fill_opacity=0)
        yring.move_to(you).set_z_index(1)
        ylab = label("դու", size=48, weight=900).move_to(you.get_center() + DOWN * px(72) + LEFT * px(70))
        self.play_at(T.word("yourself", "քեզ"), Create(yring), FadeIn(ylab, shift=UP * px(10)),
                     you.face_to("think", look=(0.3, 0.5)), run_time=0.5)
        # is anyone here born on my day? 22 thin lines with question marks, while the camera eases back
        others = [i for i in range(N) if i != YOU]
        lines, qs = [], []
        for i in others:
            p0, p1 = you.get_center(), heads[i].get_center()
            d = (p1 - p0) / np.linalg.norm(p1 - p0)
            lines.append(chord(p0, p1 - d * px(42), TEAL, 3, 1.0))
            qs.append(label("?", size=30, weight=900, color=TEAL).move_to(p1 - d * px(58)))
        self.play_at(T.word("yourself", "այստեղ"), cam.animate.restore(),
                     LaggedStart(*[Create(ln) for ln in lines], lag_ratio=0.05),
                     LaggedStart(*[FadeIn(q, scale=0.5) for q in qs], lag_ratio=0.05), run_time=1.6,
                     rate_func=rate_functions.ease_in_out_sine)
        # no match, no match ... about 6 %
        sweep = [AnimationGroup(ln.animate.set_stroke(FAINT), q.animate.set_fill(FAINT)) for ln, q in zip(lines, qs)]
        self.play_at(T.word("yourself", "հավանականությունն"), LaggedStart(*sweep, lag_ratio=0.12), run_time=1.8)
        six = label("6%", size=72, weight=900).move_to(you.get_center() + DOWN * px(78) + RIGHT * px(96))
        six.set_z_index(2)
        self.play_at(T.word("yourself", "6"), FadeIn(six, scale=1.5), you.face_to("flat", look=(0, 0)), run_time=0.45,
                     sfx="ding", sfx_when="end")
        self.lines, self.qs, self.yring, self.ylab, self.six = lines, qs, yring, ylab, six
        # 253 more people for one half: the ring moves up and a crowd of 253 pours in under it
        self.small_ring(253)

    def small_ring(self, upto: int):
        T = self.T
        heads = self.heads
        k = SMALL_PX / HEAD_PX
        moves = [hd.animate.scale(k).move_to(ring_pos(i, SMALL_C, SMALL_R)) for i, hd in enumerate(heads)]
        new_lines = []
        you_s = ring_pos(YOU, SMALL_C, SMALL_R)
        for ln, i in zip(self.lines, [i for i in range(N) if i != YOU]):
            p1 = ring_pos(i, SMALL_C, SMALL_R)
            d = (p1 - you_s) / np.linalg.norm(p1 - you_s)
            new_lines.append(chord(you_s, p1 - d * px(28), FAINT, 2, 1.0))
        q_moves = []
        for q, i in zip(self.qs, [i for i in range(N) if i != YOU]):
            p1 = ring_pos(i, SMALL_C, SMALL_R)
            d = (p1 - you_s) / np.linalg.norm(p1 - you_s)
            q_moves.append(q.animate.scale(0.7).move_to(p1 - d * px(40)))
        h = self.h
        a_s, b_s = ring_pos(PAIR_A, SMALL_C, SMALL_R), ring_pos(PAIR_B, SMALL_C, SMALL_R)
        ch_target = chord(a_s, b_s, PINK, 4, 0.15)
        yr_t = self.yring.copy().scale(k).move_to(you_s)
        six_t = self.six.copy().scale(0.75).move_to(you_s + RIGHT * px(122) + DOWN * px(8))
        self.play_at(T.word("yourself", "Որ"), *moves, *[Transform(a, b) for a, b in zip(self.lines, new_lines)],
                     *q_moves, Transform(h["chord"], ch_target), h["cake"].animate.scale(0.7).move_to((a_s + b_s) / 2),
                     self.yring.animate.become(yr_t), self.six.animate.become(six_t),
                     self.ylab.animate.scale(0.8).move_to(you_s + LEFT * px(100) + DOWN * px(6)), run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        # the crowd: 253 dots, 23 columns by 11 rows on a 40 px pitch, filling row by row
        dots = []
        for j in range(upto):
            col, row = j % 23, j // 23
            dots.append(Circle(radius=px(13), fill_color=BG, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(3)).move_to(P(100 + 40 * col, 720 + 40 * row)))
        self.block = dots
        n = ValueTracker(22)
        cnt = always_redraw(lambda: label(str(int(round(n.get_value()))), size=56, weight=900).move_to(P(900, 668)))
        gv = ValueTracker(1 - (364 / 365) ** 22)
        g_c = you_s + RIGHT * px(122) + DOWN * px(8)
        gauge = always_redraw(lambda: Arc(radius=px(46), start_angle=PI / 2, angle=-TAU * gv.get_value(),
                                          stroke_color=YELLOW, stroke_width=sw(8)).shift(g_c))
        g_bg = Circle(radius=px(46), stroke_color=FAINT, stroke_width=sw(8), fill_opacity=0).move_to(g_c)
        self.add(cnt)
        self.play_at(T.word("yourself", "253"), LaggedStart(*[FadeIn(d, shift=DOWN * px(30)) for d in dots],
                                                            lag_ratio=0.006),
                     n.animate.set_value(upto), FadeIn(g_bg), Create(gauge), gv.animate.set_value(0.5005),
                     run_time=1.5, rate_func=linear)
        cnt.clear_updaters()
        gauge.clear_updaters()
        box = DashedVMobject(RoundedRectangle(width=px(940), height=px(460), corner_radius=px(24), stroke_color=INK,
                                              stroke_width=sw(4)), num_dashes=60).move_to(P(540, 920))
        self.play_at(T.word("yourself", "մարդ"), Create(box), run_time=0.6)
        self.you_stuff = VGroup(self.yring, self.ylab, self.six, g_bg, gauge, *self.lines, *self.qs)
        self.block_box, self.block_cnt = box, cnt

    # ---------------------------------------------------------------- pairs: 22 + 21 + ... = 253
    def pairs(self):
        T = self.T
        heads, h = self.heads, self.h
        self.play_at(T.word("pairs", "քո"), FadeOut(self.you_stuff), self.heads[YOU].face_to("smile"), run_time=0.5)
        # any two: five random pairs flash
        rng = np.random.default_rng(SEED + 2)
        flashes = []
        for _ in range(5):
            i, j = rng.choice(N, 2, replace=False)
            flashes.append(chord(heads[i].get_center(), heads[j].get_center(), PINK, 4, 1.0))
        self.at(T.word("pairs", "ցանկացած"))
        for f in flashes:
            self.play(ShowPassingFlash(f.copy().set_z_index(-1), time_width=1.2), run_time=0.27)
        # count the pairs: the ring grows back, the crowd packs into a pile at the bottom
        k = HEAD_PX / SMALL_PX
        pile = [P(260 + 16 * (j % 36), 1058 + 16 * (j // 36)) for j in range(253)]
        self.play_at(T.word("pairs", "Հաշվենք"), *[hd.animate.scale(k).move_to(ring_pos(i)) for i, hd in enumerate(heads)],
                     FadeOut(h["chord"]), FadeOut(h["cake"]), FadeOut(self.block_box),
                     FadeOut(self.block_cnt),
                     *[d.animate.scale(0.42).move_to(p) for d, p in zip(self.block, pile)], run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        self.remove(h["chord"], h["cake"])
        pairs = [(i, j) for i in range(N) for j in range(i + 1, N)]
        webs = {}
        for (i, j) in pairs:
            webs[(i, j)] = chord(ring_pos(i), ring_pos(j), TEAL, 2, 0.55)
        dots = list(self.block)
        tally = ValueTracker(0)

        def counter_text():
            v = int(round(tally.get_value()))
            return label(f"{v}", size=72, weight=900).move_to(P(540, 240))

        def fan(i, start_idx, run_time, sfx=None, cue=None, lag=0.06):
            js = [j for j in range(i + 1, N)]
            anims = []
            for n_, j in enumerate(js):
                d = dots[start_idx + n_]
                ln = webs[(i, j)]
                anims.append(Succession(d.animate(run_time=0.35).move_to(ln.get_center()).scale(1.2),
                                        ReplacementTransform(d, ln, run_time=0.25)))
            kw = dict(run_time=run_time)
            if cue is None:
                self.play(LaggedStart(*anims, lag_ratio=lag), **kw)
            else:
                self.play_at(cue, LaggedStart(*anims, lag_ratio=lag), **kw)
            if sfx:
                self.sfx(sfx, at=self.now - run_time)
            return start_idx + len(js)

        # head 1 throws 22 chords, head 2 21 more, then 20 and 19, then the rest in a sweep
        sums = ["22", "22 + 21", "22 + 21 + 20", "22 + 21 + 20 + 19"]
        idx = 0
        cue_words = [T.word("pairs", "առաջինը"), T.word("pairs", "երկրորդը"), T.word("pairs", "21-ի"),
                     T.word("pairs", "21-ի") + 0.55]
        times = [1.4, 1.0, 0.5, 0.45]
        shown = None
        for i in range(4):
            txt = label(sums[i], size=64 if i < 3 else 56, weight=900).move_to(P(540, 240))
            self.at(cue_words[i])
            anims_txt = [FadeIn(txt, shift=DOWN * px(10))] if shown is None else [ReplacementTransform(shown, txt)]
            self.play(*anims_txt, pop(heads[i], 1.25), run_time=0.15)
            idx = fan(i, idx, times[i] - 0.15, sfx=f"pluck{i + 1}")
            shown = txt
        # the remaining heads sweep around, the counter racing to 253
        rest_anims = []
        for i in range(4, N - 1):
            for j in range(i + 1, N):
                d = dots[idx]
                ln = webs[(i, j)]
                rest_anims.append(Succession(d.animate(run_time=0.3).move_to(ln.get_center()),
                                             ReplacementTransform(d, ln, run_time=0.2)))
                idx += 1
        tally.set_value(22 + 21 + 20 + 19)
        ticker = always_redraw(counter_text)
        self.remove(shown)
        self.add(ticker)
        self.play_at(T.word("pairs", "այսպես"), LaggedStart(*rest_anims, lag_ratio=0.004),
                     tally.animate.set_value(253), run_time=1.4, rate_func=linear)
        ticker.clear_updaters()
        final = label("253 զույգ", size=72, weight=900).move_to(P(540, 240))
        self.play_at(T.word("pairs", "253"), ReplacementTransform(ticker, final), run_time=0.4, sfx="ding",
                     sfx_when="end")
        web = VGroup(*webs.values())
        self.web, self.webs = web, webs
        ppl = label("23 մարդ", size=48, weight=900).move_to(P(540, 1088))
        self.play_at(T.word("pairs", "Նույն"), web.animate(rate_func=there_and_back).set_stroke(opacity=1.0, width=sw(3.5)),
                     FadeIn(ppl, shift=UP * px(10)), run_time=0.8)
        # the pause: the heads look around at each other
        rng = np.random.default_rng(SEED + 3)
        for _ in range(2):
            self.play(*[hd.face_to(look=tuple(rng.uniform(-0.8, 0.8, 2))) for hd in heads], run_time=0.5)
            self.wait(0.25)
        self.play(*[hd.face_to(look=(0, 0)) for hd in heads], run_time=0.4)
        self.pairs_top = VGroup(final, ppl)

    # ---------------------------------------------------------------- enter: one by one into the year
    def bar_parts(self, p_all: ValueTracker, y: float = 250, h_px: float = 70):
        """The bar: teal on the left = all different so far, pink on the right = a match."""
        def build():
            v = max(0.0, min(1.0, p_all.get_value()))
            x_mid = BAR_X0 + (BAR_X1 - BAR_X0) * v
            g = VGroup()
            g.add(Rectangle(width=px(max(x_mid - BAR_X0, 0.5)), height=px(h_px), fill_color=TEAL, fill_opacity=1,
                            stroke_width=0).move_to(P((BAR_X0 + x_mid) / 2, y)))
            if BAR_X1 - x_mid > 0.5:
                g.add(Rectangle(width=px(BAR_X1 - x_mid), height=px(h_px), fill_color=PINK, fill_opacity=1,
                                stroke_width=0).move_to(P((x_mid + BAR_X1) / 2, y)))
            pct_all = round(100 * v)
            t = label(f"բոլորը տարբեր · {pct_all}%" if v > 0.75 else f"{pct_all}%", size=34, weight=900,
                      color=PANEL)
            if (x_mid - BAR_X0) * 1.0 > t.width / px(1) + 30:
                g.add(t.move_to(P(BAR_X0 + 20, y), aligned_edge=LEFT))
            if v < 0.97:
                tp = label(f"{100 - pct_all}%" if v > 0.6 else f"կա համընկնում · {100 - pct_all}%", size=34,
                           weight=900, color=PANEL)
                if (BAR_X1 - x_mid) > tp.width / px(1) + 30:
                    g.add(tp.move_to(P(BAR_X1 - 20, y), aligned_edge=RIGHT))
            return g

        frame_ = RoundedRectangle(width=px(BAR_X1 - BAR_X0), height=px(h_px), corner_radius=px(6), stroke_color=INK,
                                  stroke_width=sw(5), fill_opacity=0).move_to(P(540, y)).set_z_index(1)
        mark = DashedLine(P(540, y - h_px / 2 - 16), P(540, y + h_px / 2 + 16), stroke_color=INK, stroke_width=sw(4),
                          dash_length=px(8)).set_z_index(1)
        return always_redraw(build), frame_, mark

    def enter(self):
        T = self.T
        heads = self.heads
        days = list(np.random.default_rng(SEED).integers(0, 365, N))
        self.days = days
        # the web retracts, the heads hop into a queue by a door
        queue = [P(85 + 47 * (i % 10), 1004 + 56 * (i // 10)) for i in range(N)]
        door = VGroup(Rectangle(width=px(74), height=px(176), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(5)).move_to(P(600, 1072)),
                      Rectangle(width=px(52), height=px(160), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(3)).move_to(P(600, 1080)))
        k = SMALL_PX / HEAD_PX
        self.play_at(T.word("enter", "հաշվենք"), FadeOut(self.web, run_time=0.5), FadeOut(self.pairs_top),
                     *[hd.animate.scale(k).move_to(q) for hd, q in zip(heads, queue)], FadeIn(door), run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        g = year_grid()
        self.grid = g
        p_all = ValueTracker(1.0)
        bar, bar_frame, mark = self.bar_parts(p_all)
        self.play(LaggedStart(*[FadeIn(r) for r in g["rows"]], lag_ratio=0.08), FadeIn(g["names"]), FadeIn(bar),
                  Create(bar_frame), Create(mark), run_time=0.8)
        self.bar, self.bar_frame, self.mark, self.p_all, self.door = bar, bar_frame, mark, p_all, door
        occupied = {}
        self.match = None

        def enter_one(i, run_time=0.45, cue=None):
            hd = heads[i]
            c = cell_center(days[i])
            start = hd.get_center()
            cell = g["cells"][days[i]]
            k2 = 30 / (hd[1].width / px(1))

            def upd(m, a):
                pos = start + (c - start) * a + UP * px(160) * np.sin(np.pi * a) * 0.6
                m.become(m._snap).scale(1 + (k2 - 1) * a).move_to(pos)

            hd._snap = hd.copy()
            anim = UpdateFromAlphaFunc(hd, upd, run_time=run_time, rate_func=rate_functions.ease_in_out_sine)
            if cue is None:
                self.play(anim, cell.animate.set_fill(TEAL), run_time=run_time)
            else:
                self.play_at(cue, anim, cell.animate.set_fill(TEAL), run_time=run_time)
            if days[i] in occupied:  # a real match in the seeded draw
                j = occupied[days[i]]
                self.match = (j, i)
                ck = cake(40).move_to(c + UP * px(34) + RIGHT * px(20)).set_z_index(3)
                self.play(heads[j].ring_to(PINK), hd.ring_to(PINK), heads[j].face_to("surprised"),
                          hd.face_to("surprised"), cell.animate.set_fill(PINK), FadeIn(ck, scale=0.3), run_time=0.35)
                self.match_cake = ck
            occupied[days[i]] = i

        # person 1, then 2-4 with their fractions
        enter_one(0, 0.5, cue=T.word("enter", "մտնում"))
        chips = []
        chip_x = [250, 540, 830]
        for n_, (word, frac) in enumerate((("364-ը", "364/365"), ("363-ը", "363/365"), ("362-ը", "362/365"))):
            enter_one(n_ + 1, 0.45, cue=T.word("enter", word))
            chip = VGroup(RoundedRectangle(width=px(220), height=px(80), corner_radius=px(14), fill_color=PANEL,
                                           fill_opacity=1, stroke_color=INK, stroke_width=sw(4)),
                          label(frac, size=48, weight=900)).move_to(P(chip_x[n_], 370))
            chip[1].move_to(chip[0])
            anims = [FadeIn(chip, shift=UP * px(14)), p_all.animate.set_value(1 - p_match(n_ + 2))]
            if n_ > 0:
                times = label("×", size=48, weight=900, color=DIM).move_to(P((chip_x[n_] + chip_x[n_ - 1]) / 2, 370))
                anims.append(FadeIn(times))
                chips.append(times)
            self.play(*anims, run_time=0.35)
            chips.append(chip)
        # people 5-22 in quick succession; the bar's pink part grows
        chips_g = VGroup(*chips)
        self.play_at(T.word("enter", "պակասում"), chips_g.animate.shift(LEFT * px(500)).set_opacity(0), run_time=0.4)
        self.remove(chips_g)
        for i in range(4, 22):
            self.play(UpdateFromAlphaFunc(heads[i], self._enter_upd(i, days, g)), g["cells"][days[i]].animate.set_fill(TEAL),
                      p_all.animate.set_value(1 - p_match(i + 1)), run_time=0.17)
            self._settle(i)
            if days[i] in occupied:
                j = occupied[days[i]]
                self.match = (j, i)
                c = cell_center(days[i])
                ck = cake(40).move_to(c + UP * px(34) + RIGHT * px(22)).set_z_index(3)
                self.play(heads[j].ring_to(PINK), heads[i].ring_to(PINK), heads[j].face_to("surprised"),
                          heads[i].face_to("surprised"), g["cells"][days[i]].animate.set_fill(PINK), FadeIn(ck, scale=0.3),
                          run_time=0.35)
                self.match_cake = ck
            occupied[days[i]] = i
        # the 23rd
        self.play_at(T.word("enter", "23-րդ"), UpdateFromAlphaFunc(heads[22], self._enter_upd(22, days, g)),
                     g["cells"][days[22]].animate.set_fill(TEAL), p_all.animate.set_value(1 - p_match(23)), run_time=0.5)
        self._settle(22)
        # 49 % all different, so 51 % at least one match: the pink part crosses the 50 % mark
        bar.clear_updaters()
        flash = SurroundingRectangle(self.bar_frame, color=PINK, buff=px(10), corner_radius=px(10), stroke_width=sw(8))
        big = label("51%", size=72, weight=900, color=PINK).move_to(P(770, 345))
        self.play_at(T.word("enter", "51"), Create(flash), FadeIn(big, scale=1.5), run_time=0.5, sfx="chime",
                     sfx_when="end")
        self.play(FadeOut(flash), run_time=0.3)
        ttl = title("Ծննդյան օրերի պարադոքս", size=64).move_to(P(540, 480))
        src = source("հաշվարկ՝ 365 հավասար հավանական օր, անկախ ծնունդներ").move_to(P(540, 920))
        self.play_at(T.word("enter", "ծննդյան"), FadeIn(ttl[0], scale=0.7), Write(ttl[1]), FadeIn(src), run_time=0.8)
        self.enter_stuff = {"title": ttl, "src": src, "big": big}

    def _enter_upd(self, i, days, g):
        hd = self.heads[i]
        start = hd.get_center()
        c = cell_center(days[i])
        k2 = 30 / (hd[1].width / px(1))
        snap = hd.copy()

        def upd(m, a):
            pos = start + (c - start) * a + UP * px(160) * np.sin(np.pi * a) * 0.6
            m.become(snap.copy().scale(1 + (k2 - 1) * a).move_to(pos))

        return upd

    def _settle(self, i):
        """(kept as a hook for per-person effects on landing)"""

    # ---------------------------------------------------------------- grows: people one by one, pairs much faster
    def grows(self):
        T = self.T
        heads, g = self.heads, self.grid
        es = self.enter_stuff
        corner = VGroup(*g["cells"], g["names"], *heads, self.door)
        if getattr(self, "match_cake", None) is not None:
            corner.add(self.match_cake)
        # the calendar shrinks into the corner; the bar's pink part becomes the chart's first point
        x_of = lambda n: 110 + n / 70 * 610  # noqa: E731
        y_of = lambda p: 900 - p * 570  # noqa: E731
        axes = VGroup(Line(P(110, 900), P(735, 900), stroke_color=INK, stroke_width=sw(5)),
                      Line(P(110, 900), P(110, 310), stroke_color=INK, stroke_width=sw(5)))
        ticks = VGroup()
        for n_ in (0, 23, 30, 50, 70):
            ticks.add(Line(P(x_of(n_), 900), P(x_of(n_), 912), stroke_color=INK, stroke_width=sw(4)),
                      label(str(n_), size=28, color=DIM, weight=750).move_to(P(x_of(n_), 936)))
        for p_ in (0.5, 1.0):
            ticks.add(Line(P(98, y_of(p_)), P(110, y_of(p_)), stroke_color=INK, stroke_width=sw(4)),
                      label(f"{int(p_ * 100)}%", size=28, color=DIM, weight=750).move_to(P(66, y_of(p_))))
        half = DashedLine(P(110, y_of(0.5)), P(735, y_of(0.5)), stroke_color=FAINT, stroke_width=sw(3),
                          dash_length=px(10))
        xl = label("մարդ", size=30, weight=850).move_to(P(700, 968))
        yl = label("հավանականություն", size=30, weight=850).move_to(P(250, 292))
        dot23 = Dot(P(x_of(23), y_of(p_match(23))), radius=px(10), color=PINK)
        self.play_at(T.start("grows") + 0.02, corner.animate.scale(0.3).move_to(P(200, 1060)),
                     FadeOut(VGroup(es["title"], es["src"], es["big"], self.mark, self.bar_frame)),
                     ReplacementTransform(self.bar, dot23), Create(axes), FadeIn(ticks), FadeIn(xl), FadeIn(yl),
                     Create(half), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)

        def curve_to(n_max):
            pts = [P(x_of(n_), y_of(p_match(n_))) for n_ in range(0, int(n_max) + 1)]
            c = VMobject(stroke_color=PINK, stroke_width=sw(6))
            c.set_points_smoothly(pts) if len(pts) > 2 else c.set_points_as_corners(pts + [pts[-1]])
            return c

        cur = curve_to(23)
        def marker(n_, txt):
            d = Dot(P(x_of(n_), y_of(p_match(n_))), radius=px(10), color=PINK)
            t = label(txt, size=32, weight=900).next_to(d, LEFT if n_ > 45 else UP + RIGHT * 0.3, buff=px(10))
            if n_ > 45:
                t.move_to(d.get_center() + DOWN * px(36) + LEFT * px(40))
            return VGroup(d, t)

        m23 = marker(23, "23 · 51%")
        # the two columns: people (teal) and pairs (pink), one scale (1,3 px per unit)
        base = 900
        people = ValueTracker(23)
        teal_col = always_redraw(lambda: Rectangle(width=px(60), height=px(max(1.3 * people.get_value(), 1)),
                                                    fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                                                    stroke_width=sw(3)).move_to(P(830, base - 0.65 * people.get_value())))

        def pair_h():
            n_ = people.get_value()
            return min(1.3 * n_ * (n_ - 1) / 2, base - 0)

        pink_col = always_redraw(lambda: Rectangle(width=px(60), height=px(pair_h()), fill_color=PINK, fill_opacity=1,
                                                    stroke_color=INK, stroke_width=sw(3)).move_to(P(930, base - pair_h() / 2)))
        t_lab = always_redraw(lambda: label(f"{int(round(people.get_value()))}", size=34, weight=900, color=TEAL)
                              .move_to(P(830, base - 1.3 * people.get_value() - 26)))

        def pair_text():
            n_ = int(round(people.get_value()))
            v = n_ * (n_ - 1) // 2
            s = f"{v:,}".replace(",", " ")
            if base - pair_h() - 26 > 210:
                return label(s, size=34, weight=900, color=PINK).move_to(P(930, base - pair_h() - 26))
            t = label(s, size=38, weight=900, color=PINK)
            box = RoundedRectangle(width=t.width + px(24), height=t.height + px(18), corner_radius=px(12),
                                   fill_color=PANEL, fill_opacity=1, stroke_color=PINK, stroke_width=sw(4))
            return VGroup(box, t.move_to(box)).move_to(P(930, 240)).set_z_index(2)

        p_lab = always_redraw(pair_text)
        col_names = VGroup(label("մարդ", size=28, weight=850, color=TEAL).move_to(P(830, 936)),
                           label("զույգ", size=28, weight=850, color=PINK).move_to(P(930, 936)))
        self.play(Create(cur), FadeIn(m23[1]), FadeIn(teal_col), FadeIn(pink_col), FadeIn(t_lab), FadeIn(p_lab),
                  FadeIn(col_names), run_time=0.45)
        # one by one: people tick up by single steps, the pairs jump ahead
        self.play_at(T.word("grows", "մեկ-մեկ"), people.animate.set_value(24), run_time=0.3)
        self.play(people.animate.set_value(25), run_time=0.3)
        self.play_at(T.word("grows", "շատ"), people.animate.set_value(26), run_time=0.5)
        # a class of 30: 435 pairs, 71 %
        cur30 = curve_to(30)
        m30 = marker(30, "30 · 71%")
        # a class of 30: the 23 (small copies) and seven newcomers, 6 by 5
        cls_old, cls = VGroup(), VGroup()
        for r in range(5):
            for c in range(6):
                n_ = r * 6 + c
                hd = Head(30, hair=HAIRS[n_ % 5], style=HAIR_STYLES[(n_ * 2 + n_ // 5) % 5]).move_to(
                    P(400 + 36 * c, 990 + 36 * r))
                (cls_old if n_ < 23 else cls).add(hd)
        self.play_at(T.word("grows", "30"), people.animate.set_value(30), Transform(cur, cur30), FadeIn(m30),
                     FadeIn(cls_old, run_time=0.3), LaggedStart(*[FadeIn(hd, scale=0.4) for hd in cls], lag_ratio=0.12),
                     run_time=1.0)
        cls = VGroup(cls_old, cls)
        self.play_at(T.word("grows", "71"), pop(m30, 1.15), run_time=0.4)
        cur50 = curve_to(50)
        m50 = marker(50, "50 · 97%")
        # the pairs column passes the frame's top at about 38 people (1,3 px per pair): the arrow shows it right away
        # (Codex on-screen check, 2026-12-07: the column looked frozen from there until 70)
        # ink, beside the column: a pink arrow on the pink column was invisible (checked on the v2 draft)
        arrow_up = Arrow(P(1000, 330), P(1000, 190), buff=0, stroke_color=INK, stroke_width=sw(8),
                         max_tip_length_to_length_ratio=0.3)
        self.play_at(T.word("grows", "50"), people.animate.set_value(50), Transform(cur, cur50), FadeIn(m50),
                     GrowArrow(arrow_up), run_time=0.9)
        cur70 = curve_to(70)
        m70 = marker(70, "70 · 99,9%")
        self.play_at(T.word("grows", "70"), people.animate.set_value(70), Transform(cur, cur70), FadeIn(m70),
                     run_time=1.0)
        for m_ in (teal_col, pink_col, t_lab, p_lab):
            m_.clear_updaters()
        self.chart = VGroup(axes, ticks, half, xl, yl, dot23, cur, m23, m30, m50, m70, teal_col, pink_col, t_lab,
                            p_lab, col_names, arrow_up)
        self.corner, self.cls = corner, cls

    # ---------------------------------------------------------------- football: 16 of 32 squads
    def football(self):
        T = self.T
        OFF = 1300  # the board is built off to the right; the camera pans to it, then everything is shifted back
        cam = self.camera.frame
        cam.save_state()
        board = RoundedRectangle(width=px(960), height=px(640), corner_radius=px(30), fill_color=MINT, fill_opacity=1,
                                 stroke_color=INK, stroke_width=sw(5)).move_to(P(540 + OFF, 680))
        shirts, pos = [], {}
        for col in range(8):
            for row in range(4):
                s = shirt(84).move_to(P(120 + 120 * col + OFF, 440 + 150 * row))
                shirts.append(s)
                pos[(col, row)] = s
        world_src = source("Աշխարհի առաջնություն, 2018 · հայտացուցակների հաշվարկ").shift(RIGHT * px(OFF))
        self.add(board)
        self.play_at(T.word("football", "իրականո՞ւմ"), cam.animate.move_to(cam.get_center() + RIGHT * px(OFF)),
                     run_time=0.9, rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        cam.restore()
        stuff = VGroup(board, world_src)
        self.drop(self.chart, self.corner, self.cls)
        board.shift(LEFT * px(OFF))
        world_src.shift(LEFT * px(OFF))
        for s in shirts:
            s.shift(LEFT * px(OFF))
        self.add(world_src)
        # the board fills with faint shirts while the voice names the tournament; on "32" they pop, group by group
        ghosts = [s.copy().set_opacity(0.18) for s in shirts]
        self.play_at(T.word("football", "Ռուսաստանում"), LaggedStart(*[FadeIn(g_) for g_ in ghosts], lag_ratio=0.02),
                     run_time=0.8)
        self.play_at(T.word("football", "32"), LaggedStart(*[FadeIn(s, scale=0.4) for s in shirts], lag_ratio=0.03),
                     run_time=0.9)
        self.remove(*ghosts)
        # 23 players: one shirt opens into a tiny ring of 23 dots
        s0 = pos[(0, 0)]
        ring = VGroup(*[Dot(s0.get_center() + np.array([px(60) * np.cos(a), px(60) * np.sin(a), 0]), radius=px(7),
                            color=INK) for a in np.linspace(0, TAU, 24)[:-1]]).set_z_index(3)
        self.play_at(T.word("football", "23"), FadeIn(ring, scale=0.3), s0.animate.scale(0.6), run_time=0.45)
        self.play(FadeOut(ring, scale=0.3), s0.animate.scale(1 / 0.6), run_time=0.45)
        # the squads with a shared birthday turn pink, in reading order (counted from the 2018 squad tables)
        pink_rows = {0: (1,), 1: (0, 1, 2, 3), 2: (0, 2, 3), 3: (1, 3), 4: (0, 1), 5: (0, 2), 6: (1,), 7: (2,)}
        pinks = [(c, r) for r in range(4) for c in range(8) if r in pink_rows[c]]
        cnt_v = ValueTracker(0)
        cnt = always_redraw(lambda: label(f"{int(round(cnt_v.get_value()))} / 32", size=80, weight=900)
                            .move_to(P(540, 275)))
        cakes = []
        flips = []
        for (c, r) in pinks:
            s = pos[(c, r)]
            ck = cake(34).move_to(s.get_center() + UP * px(40) + RIGHT * px(34)).set_z_index(2)
            cakes.append(ck)
            flips.append(AnimationGroup(s[0].animate.set_fill(PINK), FadeIn(ck, scale=0.3)))
        self.add(cnt)
        self.play_at(T.word("football", "Նույն"), LaggedStart(*flips, lag_ratio=0.5), cnt_v.animate.set_value(16),
                     run_time=0.12 * 16 * 1.0 + 0.3, rate_func=linear, sfx="swish")
        cnt.clear_updaters()
        self.play_at(T.word("football", "16"), pop(cnt, 1.15), run_time=0.45, sfx="ding", sfx_when="end")
        # half: the pink ones to the left, the white ones to the right
        whites = [k for k in pos if k not in pinks]
        moves = []
        for n_, k in enumerate(pinks):
            moves.append(pos[k].animate.move_to(P(120 + 120 * (n_ % 4), 440 + 150 * (n_ // 4))))
        for n_, k in enumerate(whites):
            moves.append(pos[k].animate.move_to(P(600 + 120 * (n_ % 4), 440 + 150 * (n_ // 4))))
        cake_moves = []
        for n_, (k, ck) in enumerate(zip(pinks, cakes)):
            cake_moves.append(ck.animate.move_to(P(120 + 120 * (n_ % 4), 440 + 150 * (n_ // 4)) + UP * px(40) + RIGHT * px(34)))
        gap = DashedLine(P(540, 380), P(540, 980), stroke_color=INK, stroke_width=sw(4), dash_length=px(12))
        chip1 = pill("Պորտուգալիա՝ Ռոնալդուն և թիմակիցը, 5 փետրվարի", PANEL, INK, size=32, weight=850, line=INK)
        chip1.move_to(P(540, 1060))
        self.play_at(T.word("football", "կեսում"), *moves, *cake_moves, run_time=0.8,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play(Create(gap), FadeIn(chip1, shift=UP * px(10)), run_time=0.4)
        # the twins: Russia's shirt opens and two identical heads lean out
        rus = pos[(0, 1)]
        twins = VGroup(Head(56, hair=DIM, style="short", face="grin"), Head(56, hair=DIM, style="short", face="grin"))
        twins[0].move_to(rus.get_center() + LEFT * px(26) + UP * px(4))
        twins[1].move_to(rus.get_center() + RIGHT * px(26) + UP * px(4))
        twins.set_z_index(4)
        chip2 = pill("Ռուսաստան՝ երկվորյակներ, 17 հոկտեմբերի", PANEL, INK, size=32, weight=850, line=INK)
        chip2.move_to(P(540, 1060))
        self.play_at(T.word("football", "երկվորյակ"), rus.animate.scale(1.25), FadeIn(twins[0], shift=LEFT * px(30)),
                     FadeIn(twins[1], shift=RIGHT * px(30)), ReplacementTransform(chip1, chip2), run_time=0.5)
        self.play(twins[0].animate(rate_func=there_and_back).rotate(0.25), twins[1].animate(rate_func=there_and_back)
                  .rotate(-0.25), run_time=0.6)
        self.play(twins[0].animate(rate_func=there_and_back).rotate(0.25), twins[1].animate(rate_func=there_and_back)
                  .rotate(-0.25), run_time=0.6)
        self.board = VGroup(board, *shirts, *cakes, gap, twins, cnt)
        self.board_src, self.chip2 = world_src, chip2

    # ---------------------------------------------------------------- honest: real birthdays are not even
    def honest(self):
        T = self.T
        heads = self.heads
        g2 = year_grid(y0=470, fill=MINT)
        days = self.days
        # the board goes to the top right, the calendar comes back to the middle with the heads on it
        corner = self.corner
        self.play_at(T.word("honest", "Հաշվելիս"), self.board.animate.scale(0.22).move_to(P(950, 250)),
                     FadeOut(self.chip2), FadeOut(self.board_src), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)
        for c in g2["cells"]:
            c.set_fill(MINT, opacity=0.55)
        for i, hd in enumerate(heads):
            hd.scale(30 / (hd[1].width / px(1))).move_to(cell_center(days[i], y0=470))
        back = VGroup(*heads)
        if getattr(self, "match_cake", None) is not None:
            j, i = self.match
            self.match_cake.scale(40 / (self.match_cake.height / px(1))).move_to(
                cell_center(days[i], y0=470) + UP * px(34) + RIGHT * px(22))
            back.add(self.match_cake)
        eq = label("բոլոր օրերը հավասար", size=40, weight=900).move_to(P(540, 420))
        self.play(FadeIn(VGroup(*g2["cells"], g2["names"])), FadeIn(back), FadeIn(eq, shift=DOWN * px(10)),
                  run_time=0.8)
        # in reality: a weekly rhythm (schematic: one lighter day in seven, as with Sundays in New York, 1977)
        tag = pill("սխեմա", PANEL, DIM, size=26, weight=750, line=DIM).move_to(P(930, 420))
        tints = []
        for d, c in enumerate(g2["cells"]):
            op = 0.18 if d % 7 == 1 else (0.75 if d % 7 in (3, 4, 5) else 0.55)
            tints.append(c.animate.set_fill(MINT if d % 7 != 1 else PANEL, opacity=1 if d % 7 == 1 else op))
        self.play_at(T.word("honest", "Իրականում"), LaggedStart(*tints, lag_ratio=0.002), FadeIn(tag),
                     FadeOut(eq), run_time=0.9)
        # the bar: 50,7 % -> 51,0 %, the step seen through a lens
        y = 885
        pv = ValueTracker(0.507)

        def bar():
            x_mid = BAR_X1 - (BAR_X1 - BAR_X0) * pv.get_value()
            return VGroup(Rectangle(width=px(x_mid - BAR_X0), height=px(70), fill_color=TEAL, fill_opacity=1,
                                    stroke_width=0).move_to(P((BAR_X0 + x_mid) / 2, y)),
                          Rectangle(width=px(BAR_X1 - x_mid), height=px(70), fill_color=PINK, fill_opacity=1,
                                    stroke_width=0).move_to(P((x_mid + BAR_X1) / 2, y)),
                          label(f"{pv.get_value() * 100:.1f}%".replace(".", ","), size=36, weight=900, color=PANEL)
                          .move_to(P(BAR_X1 - 20, y), aligned_edge=RIGHT))

        b = always_redraw(bar)
        b_frame = RoundedRectangle(width=px(900), height=px(70), corner_radius=px(6), stroke_color=INK,
                                   stroke_width=sw(5), fill_opacity=0).move_to(P(540, y)).set_z_index(1)
        src = source("Berresford, 1980 · Նյու Յորք նահանգ, 1977 թ. ծնունդներ").move_to(P(540, 975))
        self.play(FadeIn(b), Create(b_frame), FadeIn(src), run_time=0.5)
        # the lens: 4x around the edge
        x_old = BAR_X1 - 900 * 0.507
        lens_c = P(x_old, 700)
        R = 90

        def lens():
            x_mid = BAR_X1 - 900 * pv.get_value()
            circ = Circle(radius=px(R)).move_to(lens_c)
            off = (x_mid - x_old) * 4
            teal_r = Rectangle(width=px(2 * R), height=px(2 * R)).move_to(lens_c + LEFT * px(R) + RIGHT * px(off))
            pink_r = Rectangle(width=px(2 * R), height=px(2 * R)).move_to(lens_c + RIGHT * px(R) + RIGHT * px(off))
            t_part = Intersection(circ, teal_r, fill_color=TEAL, fill_opacity=1, stroke_width=0)
            p_part = Intersection(circ, pink_r, fill_color=PINK, fill_opacity=1, stroke_width=0)
            ghost = DashedLine(lens_c + UP * px(R - 6), lens_c + DOWN * px(R - 6), stroke_color=INK, stroke_width=sw(4),
                               dash_length=px(10))
            rim = Circle(radius=px(R), stroke_color=INK, stroke_width=sw(7), fill_opacity=0).move_to(lens_c)
            return VGroup(t_part, p_part, ghost, rim)

        lz = always_redraw(lens)
        stem = Line(P(x_old, 700 + R), P(x_old, y - 36), stroke_color=INK, stroke_width=sw(5))
        self.play_at(T.word("honest", "բայց"), FadeIn(lz, scale=0.4), Create(stem), run_time=0.5)
        self.play_at(T.word("honest", "փոքր"), pv.animate.set_value(0.510), run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        for m_ in (b, lz):
            m_.clear_updaters()
        self.honest_stuff = VGroup(*g2["cells"], g2["names"], tag, b, b_frame, src, lz, stem, self.board)
        self.g2 = g2

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        heads = self.heads
        k_back = [HEAD_PX / (hd[1].width / px(1)) for hd in heads]
        anims = [hd.animate.scale(k).move_to(ring_pos(i)) for i, (hd, k) in enumerate(zip(heads, k_back))]
        extra = []
        if getattr(self, "match_cake", None) is not None:
            extra.append(FadeOut(self.match_cake))
        self.play_at(T.word("takeaway", "Հաջորդ"), *anims, FadeOut(self.honest_stuff, scale=0.85), *extra,
                     run_time=1.0, rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        self.play(*[hd.ring_to(PINK, 0.0) for hd in heads], *[hd.face_to("smile", look=(0, 0)) for hd in heads],
                  run_time=0.3)
        # ask everyone: six dates, two the same
        dates = {2: "3 մայիսի", 8: "12 հունվարի", 19: "8 մարտի", 11: "30 նոյեմբերի", PAIR_A: "21 սեպտեմբերի",
                 PAIR_B: "21 սեպտեմբերի"}
        bubbles = []
        for i in (2, 8, 19, 11, PAIR_A, PAIR_B):
            c = heads[i].get_center()
            t = label(dates[i], size=28, weight=850)
            box = RoundedRectangle(width=t.width + px(28), height=t.height + px(22), corner_radius=px(14),
                                   fill_color=PINK if i in (PAIR_A, PAIR_B) else PANEL, fill_opacity=1,
                                   stroke_color=INK, stroke_width=sw(4))
            if i in (PAIR_A, PAIR_B):
                t.set_fill(PANEL)
            tail = Polygon(np.array([-px(8), 0, 0]), np.array([px(8), 0, 0]), np.array([0, -px(14), 0]),
                           fill_color=box.get_fill_color(), fill_opacity=1, stroke_width=0)
            g = VGroup(box, t.move_to(box))
            g.move_to(c + UP * px(66))
            tail.move_to(g.get_bottom() + DOWN * px(5))
            bubbles.append(VGroup(g, tail).set_z_index(3))
        self.play_at(T.word("takeaway", "հարցրու"), LaggedStart(*[FadeIn(b, shift=UP * px(10), scale=0.6)
                                                                  for b in bubbles], lag_ratio=0.35), run_time=1.3)
        a, b = heads[PAIR_A], heads[PAIR_B]
        da = b.get_center() - a.get_center()
        da = da / np.linalg.norm(da)
        self.play(a.face_to("surprised", look=(da[0], da[1])), b.face_to("surprised", look=(-da[0], -da[1])),
                  run_time=0.4)
        l1 = label("Զուգադիպությունը հազվադեպ չէ,", size=54, weight=900).move_to(P(540, 222))
        l2 = label("երբ զույգերը շատ են", size=54, weight=900).move_to(P(540, 300))
        self.play_at(T.word("takeaway", "Զուգադիպությունը"), FadeIn(l1, shift=DOWN * px(12)), run_time=0.5)
        self.play_at(T.word("takeaway", "երբ", 1), FadeIn(l2, shift=DOWN * px(12)), run_time=0.4)
        web = VGroup(*[chord(ring_pos(i), ring_pos(j), TEAL, 2, 0.55) for i in range(N) for j in range(i + 1, N)
                       if (i, j) != (PAIR_A, PAIR_B)])
        pc = chord(ring_pos(PAIR_A), ring_pos(PAIR_B), PINK, 6, 1.0)
        ck = cake(56).move_to((ring_pos(PAIR_A) + ring_pos(PAIR_B)) / 2)
        self.play_at(T.word("takeaway", "զույգերը"), LaggedStart(*[Create(ln) for ln in web], lag_ratio=0.003),
                     Create(pc), FadeIn(ck, scale=0.4), run_time=1.0)
        # back to the first frame (while Remotion plays the end card): one pink chord at 40 %, the hook title
        h = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(web), FadeOut(VGroup(l1, l2, *bubbles)), Transform(pc, h["chord"]),
                     Transform(ck, h["cake"]), FadeIn(VGroup(h["t1"], h["t2"])),
                     a.face_to("smile", look=(0, 0)), b.face_to("smile", look=(0, 0)), run_time=0.8)

    BEATS = ["hook", "yourself", "pairs", "enter", "grows", "football", "honest", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)


def soften_icon(m: Mobject, a: float) -> Mobject:
    """Set an icon's opacity to a (relative to fully opaque) without filling its stroke-only parts."""
    for sub in m.family_members_with_points():
        base = getattr(sub, "_base_alpha", None)
        if base is None:
            base = (sub.get_fill_opacity(), sub.get_stroke_opacity() if sub.get_stroke_width() > 0 else 0.0)
            sub._base_alpha = base
        if base[0] > 0:
            sub.set_fill(opacity=base[0] * a)
        if base[1] > 0:
            sub.set_stroke(opacity=base[1] * a)
    return m
