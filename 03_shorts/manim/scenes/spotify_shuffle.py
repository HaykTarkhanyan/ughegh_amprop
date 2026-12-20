"""Spotify shuffle Short (03_shorts/spotify_shuffle): why Spotify made its shuffle less random on purpose. Frame 0: the
title over a phone whose playlist shows one artist three times in a row and a shuffle button. Then the complaint
(listeners against Spotify, both partly right), the game (two orders of the same 20 songs: which one is random?),
the answer (the clumpy one; a no-repeat order comes up about 1 in 87 shuffles), why (after any song 4 of the 19 left
are the same artist: 4/19, and 19 joins x 4/19 = 4 repeats on average), the brain (coins: 50% switches are random,
60% look most random; a clump read as a pattern), dithering (a grey square as random dots and as evenly spread
dots), the 2014 spread (four lanes at a jittered step from a random start, merged into one row), Jobs in 2005 (less
random, seems more random), 2025 (several random orders, the freshest one wins; Standard stays random) and the close.
Timed from spotify_shuffle/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: spotify_shuffle/FACTS.md
and PLAN.md ("Numbers").

Hayk, 2026-12-20: keep key text and drawings off the right edge (a platform sidebar sits there): below the title zone
everything stays inside x 70-930, so rows and cards are centred on x 505, not 540; sources as src_pill cards;
captions a bit lower: this scene sets overlay.CAP_TOP 60 px lower (1270) for itself only, the shared default stays.

Colours (one meaning each): pink, teal, yellow and lavender = the four artists (in the coin beat ink and white are
the coin's two sides); teal also marks "this one" (checks, the chosen order, switch ticks); the yellow highlighter
= a same-artist repeat or the line to remember; mint = title brushes.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py spotify_shuffle-try -- uv run manim --disable_caching -o spotify_shuffle_try scenes/spotify_shuffle.py SpotifyShuffle
  python lock.py spotify_shuffle-preview -- uv run manim --disable_caching -o spotify_shuffle_preview scenes/spotify_shuffle.py SpotifyShuffle
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py spotify_shuffle --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain  # noqa: E402
from props import note  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)

# ---------------------------------------------------------------- words on screen (from the beats)
W_T1, W_T2 = "Ավելի քիչ պատահական", "դիտմամբ"
SRC_2014 = "Spotify Engineering, 2014"
W_NOT_RANDOM = "Սա պատահական չէ"
W_IS_RANDOM = "Պատահական է"
W_QUIZ = "Ո՞րն է պատահականը"
SRC_QUIZ = "օրինակ · 4 երգիչ × 5 երգ"
W_RANDOM_CHIP = "պատահական"
W_HUMAN_CHIP = "մարդու գրած"
W_REP = "{n} կրկնություն"
W_ANSWER = "մոտ 1-ը 87-ից"
W_ANSWER_SUB = "ոչ մի կրկնություն"
SRC_ANSWER = "հաշվարկ · 4 երգիչ × 5 երգ"
W_WHY = "Ինչո՞ւ"
W_LEFT = "մնացած 19 երգը"
W_FRAC, W_FRAC2 = "4 / 19 = 0,21", "մոտ 1-ը 5-ից"
W_JOINS = "19 անցում"
W_AVG = "19 × 4 / 19 = 4"
SRC_CALC = "հաշվարկ"
W_REAL, W_FELT = "իրական պատահական", "ամենապատահականը թվում է"
W_SW1, W_SW2 = "փոխվում է՝ 5 / 10 = 50%", "փոխվում է՝ 6 / 10 = 60%"
W_PATTERN = "նախշ"
SRC_BRAIN = "Falk & Konold, Psychological Review, 1997"
W_DITHER = "dithering"
W_GREY = "մոխրագույն"
W_DOTS_RANDOM, W_DOTS_EVEN = "պատահական", "հավասար"
SRC_DITHER = "Spotify Engineering, 2014 · M. Fiedler, 2007"
W_STEP, W_START = "քայլ", "սկիզբ"
W_ZERO = "0 կրկնություն"
W_EXAMPLE = "օրինակ"
W_Q1, W_Q2 = "Ավելի քիչ պատահական է,", "բայց ավելի պատահական է թվում"
W_BAR1, W_BAR2 = "իրականում", "թվում է"
W_SCHEME = "սխեմա"
SRC_JOBS = "Steve Jobs, iTunes 5, 2005"
W_RECENT = "վերջերս լսած"
W_FIVE = "վերջին 5 տարում՝ սովորական պատահական"
W_FEWER, W_STANDARD = "Fewer Repeats", "Standard"
W_SHUFFLE_SET = "Shuffle"
SRC_TODAY = "Spotify Engineering, 2025"
W_TAKE1, W_TAKE2 = "Կույտերը պատահականից են,", "նախշը՝ մեզնից"

# ---------------------------------------------------------------- colours of this video
LAV = "#9B8BD6"  # the fourth artist (paper.py has three bright colours)
ART = [PINK, TEAL, YELLOW, LAV]  # artists A, B, C, D
GREY = mix(INK, PANEL, 0.78)  # the light grey that the dither beat draws in dots

# ---------------------------------------------------------------- the orders (FACTS.md, PLAN.md "Numbers")
HUMAN = "ABCDBADCACBDACDBDCAB"  # written by hand, no artist twice in a row
RANDOM = "DADCABACDDCCBDBAABBC"  # the first random.Random(509) shuffle of AAAAABBBBBCCCCCDDDDD: 4 repeats
SPREAD = "DBCADCBADCBADCABDCAB"  # SPOT14's rule with random.Random(509): 0 repeats

CX = 505  # the centre of rows and cards: the right 150 px stay free for the platforms' sidebar


def idx(s: str) -> list[int]:
    return ["ABCD".index(c) for c in s]


def repeats(s: str) -> list[int]:
    """Indices i where song i and i+1 share an artist."""
    return [i for i in range(len(s) - 1) if s[i] == s[i + 1]]


# ---------------------------------------------------------------- small drawings
def tile(a: int, s: float = 72) -> VGroup:
    """One song: a rounded square in its artist's colour with a note (white, dark on yellow)."""
    box = RoundedRectangle(width=px(s), height=px(s), corner_radius=px(s * 0.22), fill_color=ART[a], fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(max(3.0, s / 16)))
    n = note(s * 0.5, INK if ART[a] == YELLOW else PANEL).move_to(box.get_center() + LEFT * px(s * 0.04))  # white on yellow is 1.2:1
    return VGroup(box, n)


def slot(i: int, cols: int = 10, s: float = 72, gap: float = 10, y0: float = 470, row_gap: float = 90,
         cx: float = CX) -> np.ndarray:
    """Centre of the i-th place in rows of `cols` tiles centred on cx."""
    w = cols * s + (cols - 1) * gap
    x = cx - w / 2 + s / 2 + (i % cols) * (s + gap)
    return P(x, y0 + (i // cols) * row_gap)


def tile_rows(order: str, y0: float, s: float = 72, gap: float = 10, cols: int = 10, row_gap: float = 90) -> VGroup:
    return VGroup(*[tile(a, s).move_to(slot(i, cols, s, gap, y0, row_gap)) for i, a in enumerate(idx(order))])


def pair_hilite(rows: VGroup, i: int) -> RoundedRectangle:
    """A yellow highlighter bar behind tiles i and i+1 (a same-artist repeat)."""
    a, b = rows[i], rows[i + 1]
    w = b.get_right()[0] - a.get_left()[0] + px(22)
    bar = RoundedRectangle(width=w, height=a.height + px(22), corner_radius=px(18), fill_color=YELLOW, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(3)).move_to((a.get_center() + b.get_center()) / 2)
    return bar.set_z_index(-1)


def shuffle_icon(h: float = 70, color: str = PANEL) -> VGroup:
    """Two crossing arrows (a shuffle button's sign)."""
    s = px(h)

    def strand(sign):
        m = VMobject(stroke_color=color, stroke_width=sw(h / 9))
        m.set_points_smoothly([np.array([-0.5 * s, -0.3 * s * sign, 0]), np.array([-0.1 * s, -0.25 * s * sign, 0]),
                               np.array([0.15 * s, 0.25 * s * sign, 0]), np.array([0.42 * s, 0.3 * s * sign, 0])])
        return m

    heads = VGroup(*[Polygon(np.array([0.58 * s, y * s, 0]), np.array([0.38 * s, (y + 0.15) * s, 0]),
                             np.array([0.38 * s, (y - 0.15) * s, 0]), fill_color=color, fill_opacity=1,
                             stroke_width=0) for y in (0.3, -0.3)])
    return VGroup(strand(1), strand(-1), heads)


def song_row(a: int, y: float, x0: float, x1: float) -> VGroup:
    """A playlist row on the phone: the cover in its artist's colour and two grey lines for title and name."""
    cover = tile(a, 62).move_to(P(x0 + 40, y))
    t1 = rrect(x0 + 88, y - 18, x1 - 30, y - 2, FAINT, None, 0, 8)
    t2 = rrect(x0 + 88, y + 10, x0 + 88 + (x1 - x0 - 118) * 0.6, y + 22, mix(FAINT, PANEL, 0.4), None, 0, 6)
    return VGroup(cover, t1, t2)


def phone_m(cx: float, top: float, bottom: float, w: float = 420) -> VGroup:
    """A big phone outline with a white screen; .screen = (x0, y0, x1, y1) in Remotion px."""
    x0, x1 = cx - w / 2, cx + w / 2
    body = rrect(x0, top, x1, bottom, INK, INK, LINE_W, 54)
    scr = rrect(x0 + 18, top + 22, x1 - 18, bottom - 22, PANEL, None, 0, 38)
    notch = rrect(cx - 50, top + 30, cx + 50, top + 46, INK, None, 0, 8)
    g = VGroup(body, scr, notch)
    g.screen = (x0 + 18, top + 22, x1 - 18, bottom - 22)
    return g


def listener(x: float, y: float, h: float = 120, color: str = mix(TEAL, PANEL, 0.4)) -> VGroup:
    """A simple listener with headphones: a dome body and a head, feet at (x, y)."""
    r = h * 0.42
    body = poly([(x - r * math.cos(t), y - r * math.sin(t)) for t in np.linspace(0, PI, 16)], color, INK, 4)
    hy = y - r - h * 0.26
    head = dot(h * 0.2, SKIN, INK, sw(4)).move_to(P(x, hy))
    band = Arc(radius=px(h * 0.24), start_angle=0, angle=PI, stroke_color=INK, stroke_width=sw(6))
    band.move_to(P(x, hy - h * 0.12))
    cups = VGroup(*[rrect(x + d * h * 0.24 - 9, hy - 14, x + d * h * 0.24 + 9, hy + 16, INK, None, 0, 6)
                    for d in (-1, 1)])
    return VGroup(body, head, band, cups)


def coin_m(dark: bool, s: float = 62) -> Circle:
    return Circle(radius=px(s / 2), fill_color=INK if dark else PANEL, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(4))


def meter(frac: float, x0: float, x1: float, y: float, color: str = TEAL) -> VGroup:
    """A horizontal bar: VGroup(track, fill). The fill reaches `frac` of the track."""
    track = rrect(x0, y - 14, x1, y + 14, PANEL, INK, 4, 14)
    fill = rrect(x0, y - 14, x0 + (x1 - x0) * frac, y + 14, color, INK, 4, 14)
    return VGroup(track, fill)


def small_clock(r: float = 17) -> VGroup:
    face = dot(r, PANEL, INK, sw(3.5))
    h1 = Line(ORIGIN, UP * px(r * 0.6), stroke_color=INK, stroke_width=sw(3.5))
    h2 = Line(ORIGIN, RIGHT * px(r * 0.45), stroke_color=INK, stroke_width=sw(3.5))
    return VGroup(face, h1, h2)


def dither_cells(kind: str, n: int = 16, seed: int = 509) -> np.ndarray:
    """n x n black (1) / white (0) cells for a light grey (a quarter black): 'random' blackens each cell with p 0.25; 'even' is
    Floyd-Steinberg error diffusion of the same grey (with a faint noise), which spreads the dots evenly."""
    rng = np.random.default_rng(seed)
    if kind == "random":
        return (rng.random((n, n)) < 0.25).astype(int)
    img = 0.75 + rng.uniform(-0.04, 0.04, (n, n))
    out = np.zeros((n, n), int)
    for y in range(n):
        for x in range(n):
            old = img[y, x]
            new = 1.0 if old >= 0.5 else 0.0
            out[y, x] = int(new == 0.0)
            err = old - new
            if x + 1 < n:
                img[y, x + 1] += err * 7 / 16
            if y + 1 < n:
                if x > 0:
                    img[y + 1, x - 1] += err * 3 / 16
                img[y + 1, x] += err * 5 / 16
                if x + 1 < n:
                    img[y + 1, x + 1] += err * 1 / 16
    return out


def densest(cells: np.ndarray, k: int = 4) -> tuple[int, int]:
    """Top-left (row, col) of the k x k window with the most black cells (the clump to ring)."""
    n = cells.shape[0]
    best = max(((cells[r:r + k, c:c + k].sum(), r, c) for r in range(n - k + 1) for c in range(n - k + 1)))
    return best[1], best[2]


def dot_square(cells: np.ndarray, cx: float, cy: float, size: float = 300) -> VGroup:
    """VGroup(frame, cells) for a black-and-white cell grid centred on (cx, cy)."""
    n = cells.shape[0]
    c = size / n
    frame = rrect(cx - size / 2 - 6, cy - size / 2 - 6, cx + size / 2 + 6, cy + size / 2 + 6, PANEL, INK, 5, 10)
    sq = VGroup(*[Square(side_length=px(c), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        P(cx - size / 2 + c * (x + 0.5), cy - size / 2 + c * (y + 0.5))) for y in range(n) for x in range(n)
        if cells[y, x]])
    return VGroup(frame, sq)


def coin_rows_data(seed: int = 509) -> tuple[list[int], list[int], tuple[int, int]]:
    """Two 11-coin rows: the first switches 5 of 10 times and holds a run of 4 (the clump the brain reads); the
    second switches 6 of 10 times with no run over 2. Returns (row1, row2, (start, length) of row1's longest run)."""
    rng = np.random.default_rng(seed)

    def longest(r):
        best, cur = (0, 1), 1
        for i in range(1, len(r)):
            cur = cur + 1 if r[i] == r[i - 1] else 1
            if cur > best[1]:
                best = (i - cur + 1, cur)
        return best

    row1 = row2 = None
    while row1 is None or row2 is None:
        r = [int(v) for v in rng.integers(0, 2, 11)]
        n_sw = sum(r[i] != r[i + 1] for i in range(10))
        if row1 is None and n_sw == 5 and longest(r)[1] == 4:
            row1 = r
        elif row2 is None and n_sw == 6 and longest(r)[1] <= 2:
            row2 = r
    return row1, row2, longest(row1)


def grow(fill: Mobject) -> Mobject:
    """Shrink a meter's fill to a sliver at its left edge; return the full fill to Transform it into."""
    full = fill.copy()
    fill.stretch(0.03, 0, about_edge=LEFT)
    return full


# ---------------------------------------------------------------- the scene
class SpotifyShuffle(KitScene):
    SHORT = "spotify_shuffle"
    BEATS = ["hook", "complaint", "quiz", "answer", "why", "brain", "dither", "spread", "jobs", "today", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.run_beats(self.BEATS)

    # ---- helpers
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end", keep: bool = True):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)
        if keep:
            self.on += list(mobs)

    def set_src(self, t: float, text: str | None, y: float = 1150, now: bool = False):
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

    def cut_to(self, t: float, build, src: str | None = None, src_y: float = 1150, what: str = "cut"):
        """A soft cut over the whole picture zone: everything in self.on leaves, build() adds the new picture."""
        def swap():
            self.clear()
            self.set_src(0, src, y=src_y, now=True)
            build()

        self.soft_cut(t, swap, y0=150, what=what)

    # ---- frame 0 (the thumbnail, and the loop's last picture)
    def frame0(self) -> list:
        t = two_lines(W_T1, W_T2, size1=76, size2=72, y1=205, y2=295, fit=900)
        ph = phone_m(CX, 400, 1120)
        x0, y0, x1, y1 = ph.screen
        brand = chip("Spotify", PANEL, INK, size=30, weight=850, line=FAINT, pad=(16, 6), radius=16).move_to(
            P(CX, y0 + 50))
        rows = VGroup(*[song_row(a, y0 + 118 + i * 78, x0 + 14, x1 - 10) for i, a in enumerate([0, 0, 0, 1, 2, 3])])
        bracket = RoundedRectangle(width=px(x1 - x0 - 12), height=px(78 * 3 + 4), corner_radius=px(22),
                                   stroke_color=PINK, stroke_width=sw(7), fill_opacity=0).move_to(
            P((x0 + x1) / 2, y0 + 118 + 78))
        btn = VGroup(dot(46, TEAL, INK, sw(5)), shuffle_icon(50)).move_to(P(CX, y1 - 64))
        self.f0 = dict(t=t, ph=ph, brand=brand, rows=rows, bracket=bracket, btn=btn)
        return [ph, brand, rows, bracket, btn, t]

    # ---- 1. hook
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.wait(1 / config.frame_rate)
        self.on += parts
        f = self.f0
        rows = f["rows"]
        ys = [r.get_center()[1] for r in rows]
        # «խառնելու կոճակն»: the button is pressed, the rows reshuffle
        new_pos = [3, 1, 5, 4, 2, 0]
        self.play_at(T.word(k, "խառնելու"), pop(f["btn"], 1.2), FadeOut(f["bracket"]), run_time=0.35, what="press",
                     sfx="swish")
        self.play(*[r.animate(path_arc=0.6).move_to([r.get_center()[0], ys[new_pos[i]], 0])
                    for i, r in enumerate(rows)], run_time=0.7)
        # «ավելի քիչ»: the title's words pulse
        self.play_at(T.word(k, "ավելի"), pop(VGroup(f["t"][1], f["t"][2]), 1.06), pop(f["t"][0], 1.04), run_time=0.5,
                     what="less")
        # «իսկական պատահականը»: shuffle again: the pink clump comes back, bracketed
        self.play_at(T.word(k, "իսկական"), pop(f["btn"], 1.2), run_time=0.3, what="press again")
        self.play(*[r.animate(path_arc=-0.6).move_to([r.get_center()[0], ys[i], 0]) for i, r in enumerate(rows)],
                  run_time=0.7)
        self.src = src_pill(SRC_2014, y=1165, x=CX)
        self.play_at(T.word(k, "չի"), Create(f["bracket"]), FadeIn(self.src, shift=DOWN * px(10)), run_time=0.45,
                     what="clump")

    # ---- 2. complaint
    def complaint(self):
        T, k = self.T, "complaint"
        row = tile_rows("BAAAC", 320, s=96, gap=14, cols=5)

        def build():
            self.add(row)
            self.on.append(row)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_2014, what="to complaint")
        hi = VGroup(*[pair_hilite(row, i) for i in (1, 2)])
        self.show(T.word(k, "նույն"), hi, what="same artist")
        people = VGroup(listener(150, 1085, 160), listener(285, 1095, 175, mix(PINK, PANEL, 0.45)),
                        listener(420, 1085, 160, mix(YELLOW, PANEL, 0.3)))
        b1 = speech_bubble(80, 600, 490, 730, (285, 830))
        t1 = lab(W_NOT_RANDOM, 31, INK, 850).move_to(P(285, 665))
        self.show(T.word(k, "Օգտատերերը"), people, shift=UP * px(30), what="listeners")
        self.show(T.word(k, "բողոքում"), b1, t1, scale=0.8, what="complaint bubble")
        sp = chip("Spotify", PANEL, INK, size=50, weight=900, line=INK, pad=(28, 16), radius=24).move_to(P(735, 1010))
        b2 = speech_bubble(560, 600, 920, 730, (735, 930))
        t2 = lab(W_IS_RANDOM, 31, INK, 850).move_to(P(740, 665))
        self.show(T.word(k, "Սփոթիֆայն"), sp, shift=UP * px(30), what="spotify")
        self.show(T.word(k, "պատասխանում"), b2, t2, scale=0.8, what="answer bubble")
        c1 = check_mark(54).move_to(P(465, 612)).set_z_index(Z_TEXT + 1)
        c2 = check_mark(54).move_to(P(895, 612)).set_z_index(Z_TEXT + 1)
        self.show(T.word(k, "երկուսն"), c1, c2, scale=0.4, what="both right", sfx="ding")

    # ---- 3. quiz
    def quiz(self):
        T, k = self.T, "quiz"
        top = tile_rows(HUMAN, 470)
        bot = tile_rows(RANDOM, 800)
        self.qz = dict(top=top, bot=bot)
        self.cut_to(T.start(k) - 0.4, lambda: None, src=SRC_QUIZ, what="to quiz")
        legend = VGroup(*[tile(a, 46) for a in range(4)]).arrange(RIGHT, buff=px(18)).move_to(P(CX, 360))
        self.play_at(T.word(k, "20"), LaggedStart(*[FadeIn(m, scale=0.5) for m in top], lag_ratio=0.06),
                     LaggedStart(*[FadeIn(m, scale=0.5) for m in bot], lag_ratio=0.06),
                     FadeIn(legend, shift=DOWN * px(10)), run_time=1.1, what="tiles")
        self.on += [top, bot]
        self.play_at(T.word(k, "Մի"), pop(top, 1.04), run_time=0.5, what="one row")
        self.play_at(T.word(k, "մյուսը"), pop(bot, 1.04), run_time=0.5, what="other row")
        q = lab(W_QUIZ, 64, INK, 900).move_to(P(540, 230))
        bar = hilite(q)
        self.play_at(T.word(k, "Ո՞րն"), FadeOut(legend), FadeIn(bar), FadeIn(q, shift=DOWN * px(12)), run_time=0.4,
                     what="question", sfx="chime", sfx_when="end")
        self.drop(legend)
        self.on += [q, bar]
        self.qz.update(q=q, bar=bar)
        # the pause: a ring between the blocks runs down
        t0, t1 = T.speech_end(k) + 0.1, T.start("answer") - 0.1
        track = Circle(radius=px(34), stroke_color=FAINT, stroke_width=sw(9)).move_to(P(CX, 680))
        ring = Circle(radius=px(34), stroke_color=TEAL, stroke_width=sw(9)).move_to(P(CX, 680)).rotate(PI / 2)
        self.play_at(max(t0 - 0.3, self.now), FadeIn(track), FadeIn(ring), run_time=0.25, what="ring")
        self.play(Uncreate(ring, rate_func=linear), run_time=max(0.5, t1 - self.now))
        self.play(FadeOut(track), run_time=0.1)
        self.drop(track, ring)

    # ---- 4. answer
    def answer(self):
        T, k = self.T, "answer"
        q = self.qz
        top, bot = q["top"], q["bot"]
        c_bot = chip(W_RANDOM_CHIP, TEAL, PANEL, size=34, weight=900, line=None, pad=(18, 8), radius=16).move_to(
            P(CX - 230, 725))
        chk = check_mark(46).next_to(c_bot, RIGHT, buff=px(14)).set_z_index(Z_TEXT)
        self.show(T.word(k, "Պատահականը"), c_bot, chk, shift=UP * px(10), what="random is the bottom")
        rep = repeats(RANDOM)
        his = [pair_hilite(bot, i) for i in rep]
        n_bot = lab(W_REP.format(n=4), 34, INK, 850).move_to(P(CX + 210, 725))
        self.play_at(T.word(k, "կույտերով"), LaggedStart(*[FadeIn(h, scale=0.8) for h in his], lag_ratio=0.45),
                     FadeIn(n_bot), run_time=0.7, what="4 pairs")
        for n in range(4):
            self.sfx(f"pluck{n + 1}", at=self.now - 0.7 + 0.14 * n)
        self.on += his + [n_bot]
        c_top = chip(W_HUMAN_CHIP, PANEL, INK, size=34, weight=850, line=DIM, pad=(18, 8), radius=16).move_to(
            P(CX - 230, 395))
        n_top = lab(W_REP.format(n=0), 34, INK, 850).move_to(P(CX + 210, 395))
        self.play_at(T.word(k, "Վերևում"), FadeOut(q["q"]), FadeOut(q["bar"]), FadeIn(c_top, shift=UP * px(10)),
                     FadeIn(n_top, shift=UP * px(10)), run_time=0.4, what="top: human")
        self.drop(q["q"], q["bar"])
        self.on = [m for m in self.on if m not in (q["q"], q["bar"])] + [c_top, n_top]
        self.play_at(T.word(k, "կասկածելի"), Wiggle(top, scale_value=1.04, rotation_angle=0.01 * TAU), run_time=0.8,
                     what="suspicious")
        veil_ = veil(1080, 760, P(540, 680), 0.85, z=Z_TEXT + 2)
        card_ = VGroup(rrect(CX - 300, 560, CX + 300, 800, PANEL, INK, LINE_W, 30),
                       lab(W_ANSWER, 72, INK, 900).move_to(P(CX, 650)),
                       lab(W_ANSWER_SUB, 36, DIM, 750).move_to(P(CX, 740))).set_z_index(Z_TEXT + 5)
        self.play_at(T.word(k, "Իսկական"), FadeIn(veil_), run_time=0.35, what="veil")
        self.on.append(veil_)
        self.set_src(self.now, SRC_ANSWER)
        self.show(T.word(k, "87"), card_, scale=0.8, what="1 in 87", sfx="chime", sfx_when="end")

    # ---- 5. why
    def why(self):
        T, k = self.T, "why"
        ttl = lab(W_WHY, 72, INK, 900).move_to(P(540, 225))
        bar = hilite(ttl)
        playing = tile(0, 170).move_to(P(240, 560))
        waves = VGroup(*[Arc(radius=px(r), start_angle=-0.28 * PI, angle=0.56 * PI, stroke_color=PINK,
                             stroke_width=sw(8), arc_center=P(240, 560)) for r in (110, 140, 170)])
        rest = [0] * 4 + [1] * 5 + [2] * 5 + [3] * 5
        random.Random(509).shuffle(rest)
        pile = VGroup(*[tile(a, 62).move_to(P(560 + 70 * (i % 5) + 31, 450 + 74 * (i // 5)))
                        for i, a in enumerate(rest)])
        pile_lab = lab(W_LEFT, 34, DIM, 750).move_to(P(730, 395))

        def build():
            self.add(bar, ttl)
            self.on += [bar, ttl]

        self.cut_to(T.start(k) - 0.4, build, src=SRC_CALC, what="to why")
        self.show(T.word(k, "հնչում"), playing, scale=0.6, what="pink plays")
        self.play(LaggedStart(*[Create(w) for w in waves], lag_ratio=0.3), run_time=0.6)
        self.on.append(waves)
        self.play_at(T.word(k, "Մնացած"), LaggedStart(*[FadeIn(m, scale=0.5) for m in pile], lag_ratio=0.04),
                     FadeIn(pile_lab), run_time=0.8, what="the other 19")
        self.on += [pile, pile_lab]
        pinks = [pile[i] for i, a in enumerate(rest) if a == 0]
        rings = VGroup(*[RoundedRectangle(width=px(80), height=px(80), corner_radius=px(18), stroke_color=INK,
                                          stroke_width=sw(6)).move_to(m) for m in pinks])
        self.play_at(T.word(k, "4-ը"), *[pop(m, 1.25) for m in pinks], Create(rings), run_time=0.6,
                     what="4 pink")
        self.on.append(rings)
        frac = lab(W_FRAC, 60, INK, 900).move_to(P(CX, 830))
        frac2 = lab(W_FRAC2, 52, INK, 850).move_to(P(CX, 920))
        fb = hilite(frac2)
        self.show(T.word(k, "հավանականությունը"), frac, shift=UP * px(12), what="4/19")
        self.show(T.word(k, "1-ը"), fb, frac2, shift=UP * px(12), what="1 in 5")
        # «Ամբողջ երգացանկում 19 անցում»: the random order with its 19 joins
        row = tile_rows(RANDOM, 520)
        joins = VGroup()
        for i in range(19):
            a, b = row[i], row[i + 1]
            p = b.get_left() + LEFT * px(18) if i == 9 else (a.get_right() + b.get_left()) / 2
            joins.add(dot(6, DIM).move_to(p).set_z_index(3))
        rep = repeats(RANDOM)

        def swap():
            self.drop(playing, waves, pile, pile_lab, rings, frac, frac2, fb)
            self.on = [bar, ttl, row]
            self.add(row)

        self.soft_cut(T.word(k, "Ամբողջ") - 0.2, swap, y0=380, what="to the row")
        jl = lab(W_JOINS, 40, INK, 850).move_to(P(CX, 760))
        self.play_at(T.word(k, "19", nth=1), LaggedStart(*[FadeIn(j, scale=2) for j in joins], lag_ratio=0.12),
                     FadeIn(jl), run_time=1.1, what="19 joins")
        self.on += [joins, jl]
        his = VGroup(*[pair_hilite(row, i) for i in rep])
        self.play_at(T.word(k, "միջինում"), FadeIn(his), *[joins[i].animate.scale(1.8).set_fill(INK) for i in rep],
                     run_time=0.5, what="4 repeats")
        self.on.append(his)
        avg = lab(W_AVG, 60, INK, 900).move_to(P(CX, 900))
        ab = hilite(avg)
        self.show(T.word(k, "4", nth=1), ab, avg, scale=0.85, what="= 4", sfx="ding")

    # ---- 6. brain
    def brain(self):
        T, k = self.T, "brain"
        r1, r2, (run_i, run_n) = coin_rows_data()
        s, gap = 62, 12
        w = 11 * s + 10 * gap

        def coins(r, y):
            return VGroup(*[coin_m(bool(v), s).move_to(P(CX - w / 2 + s / 2 + i * (s + gap), y))
                            for i, v in enumerate(r)])

        def ticks(r, row):
            return VGroup(*[Line(UP * px(12), DOWN * px(12), stroke_color=TEAL, stroke_width=sw(7)).move_to(
                (row[i].get_center() + row[i + 1].get_center()) / 2 + DOWN * px(48)) for i in range(10)
                if r[i] != r[i + 1]])

        y1, y2 = 470, 790
        c1, c2 = coins(r1, y1), coins(r2, y2)
        l1 = lab(W_REAL, 36, INK, 850).move_to(P(CX, y1 - 72))
        l2 = lab(W_FELT, 36, INK, 850).move_to(P(CX, y2 - 72))
        m1 = meter(0.5, CX - 300, CX + 10, y1 + 90)
        m2 = meter(0.6, CX - 300, CX + 10, y2 + 90)
        f1, f2 = grow(m1[1]), grow(m2[1])
        s1 = lab(W_SW1, 30, INK, 750).next_to(m1[0], RIGHT, buff=px(18))
        s2 = lab(W_SW2, 30, INK, 750).next_to(m2[0], RIGHT, buff=px(18))
        brain_ = Brain(width_px=190, pose="stand", face="smile").place(P(160, 1110))

        def build():
            self.add(l1)
            self.on.append(l1)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_BRAIN, what="to brain")
        self.show(T.word(k, "ուղեղը"), brain_, shift=UP * px(60), what="brain")
        brain_.idle()
        self.play_at(T.word(k, "Մետաղադրամ"), LaggedStart(*[FadeIn(c, shift=DOWN * px(40)) for c in c1],
                                                          lag_ratio=0.12), run_time=1.0, what="coins 1")
        self.on.append(c1)
        t1 = ticks(r1, c1)
        self.play_at(T.word(k, "փոխվում"), LaggedStart(*[Create(t) for t in t1], lag_ratio=0.15), FadeIn(m1[0]),
                     run_time=0.7, what="switches 1")
        self.play_at(T.word(k, "50%-ում"), Transform(m1[1], f1), FadeIn(s1), run_time=0.6, what="50%")
        self.on += [t1, m1, s1]
        self.play_at(T.word(k, "հետազոտություններում"), FadeIn(l2), LaggedStart(
            *[FadeIn(c, shift=DOWN * px(40)) for c in c2], lag_ratio=0.1), run_time=1.0, what="coins 2")
        self.on += [l2, c2]
        t2 = ticks(r2, c2)
        self.play_at(T.word(k, "շարքերը"), LaggedStart(*[Create(t) for t in t2], lag_ratio=0.15), FadeIn(m2[0]),
                     run_time=0.7, what="switches 2")
        self.play_at(T.word(k, "60%-ում"), Transform(m2[1], f2), FadeIn(s2), run_time=0.6, what="60%")
        self.on += [t2, m2, s2]
        # «Կույտերում ուղեղը նախշ է տեսնում»: the run of four in the first row, read as a pattern, then crossed out
        run = VGroup(*c1[run_i:run_i + run_n])
        box = DashedVMobject(SurroundingRectangle(run, buff=px(12), corner_radius=px(18), stroke_color=PINK,
                                                  stroke_width=sw(6)), num_dashes=30)
        pat = chip(W_PATTERN, PINK, PANEL, size=36, weight=900, line=None, pad=(18, 8), radius=16).move_to(
            box.get_top() + UP * px(34))
        self.play_at(T.word(k, "Կույտերում"), Create(box), FadeOut(l1),
                     brain_.pose_to("point_r", face="surprised", look=(1, 1)), run_time=0.5, what="clump")
        self.show(T.word(k, "նախշ"), pat, scale=0.6, what="pattern")
        x = cross_mark(46, INK, 10).move_to(pat).set_z_index(Z_TEXT + 2)
        self.play_at(T.word(k, "չկա"), Create(x), brain_.pose_to("shrug", face="flat"), run_time=0.4,
                     what="no pattern", sfx="thud", sfx_when="end")
        self.on += [box, x, brain_]

    # ---- 7. dither
    def dither(self):
        T, k = self.T, "dither"
        yr = lab("2014", 80, INK, 900).move_to(P(540, 230))
        yb = hilite(yr)
        ttl = lab(W_DITHER, 48, INK, 850).move_to(P(CX, 370))
        grey = rrect(CX - 150, 480, CX + 150, 780, GREY, INK, 5, 10)
        gl = lab(W_GREY, 34, DIM, 750).move_to(P(CX, 820))
        rand_cells = dither_cells("random")
        left = dot_square(rand_cells, 285, 690, 300)
        right = dot_square(dither_cells("even"), 725, 690, 300)
        ll = lab(W_DOTS_RANDOM, 36, INK, 850).move_to(P(285, 880))
        rl = lab(W_DOTS_EVEN, 36, INK, 850).move_to(P(725, 880))

        def build():
            self.add(yb, yr)
            self.on += [yb, yr]

        self.cut_to(T.start(k) - 0.4, build, src=SRC_DITHER, what="to dither")
        self.show(T.word(k, "նկարներից"), ttl, shift=DOWN * px(10), what="dithering")
        self.show(T.word(k, "մոխրագույնը"), grey, gl, scale=0.85, what="grey", keep=False)
        self.play_at(T.word(k, "սև"), ReplacementTransform(grey.copy(), left[0]), ReplacementTransform(grey, right[0]),
                     FadeOut(gl), run_time=0.5, what="split", sfx="whoosh", sfx_when="mid")
        self.drop(gl)
        self.play(LaggedStart(*[FadeIn(c) for c in left[1]], lag_ratio=0.004),
                  LaggedStart(*[FadeIn(c) for c in right[1]], lag_ratio=0.004), run_time=0.6)
        self.on += [left, right, ttl]
        self.show(T.word(k, "հավասար"), ll, rl, shift=UP * px(10), what="labels")
        r, c = densest(rand_cells)
        cell = 300 / 16
        ring = Circle(radius=px(cell * 3), stroke_color=PINK, stroke_width=sw(7)).move_to(
            P(285 - 150 + cell * (c + 2), 690 - 150 + cell * (r + 2))).set_z_index(4)
        self.play_at(T.word(k, "կույտեր"), Create(ring), pop(right, 1.05), run_time=0.5, what="clump ring")
        self.on.append(ring)

    # ---- 8. spread
    def spread(self):
        T, k = self.T, "spread"
        rng = random.Random(509)  # SPOT14's rule, exactly as PLAN.md "Numbers" (gives SPREAD)
        pos = []
        for a in range(4):
            p = rng.uniform(0, 1 / 5)
            for _ in range(5):
                pos.append((p, a))
                p += (1 / 5) * rng.uniform(0.8, 1.2)
        order = sorted(range(20), key=lambda i: pos[i][0])
        assert "".join("ABCD"[pos[i][1]] for i in order) == SPREAD
        x0, x1 = 110, 900
        lanes_y = [450, 550, 650, 750]
        lanes = VGroup(*[Line(P(x0, y), P(x1, y), stroke_color=FAINT, stroke_width=sw(6)) for y in lanes_y])
        heads = VGroup(*[dot(14, ART[a], INK, sw(3)).move_to(P(x0 - 24, y)) for a, y in enumerate(lanes_y)])
        span = max(p for p, _ in pos)
        tiles = [tile(a, 60).move_to(P(x0 + 30 + p / span * (x1 - x0 - 60), lanes_y[a])) for p, a in pos]
        lane_groups = [VGroup(*tiles[a * 5:(a + 1) * 5]) for a in range(4)]
        tag_ = tag(W_EXAMPLE).move_to(P(CX + 330, 350))

        def build():
            self.add(lanes, heads)
            self.on += [lanes, heads]

        self.cut_to(T.start(k) - 0.4, build, src=SRC_2014, src_y=232, what="to spread")
        self.show(T.word(k, "Նույնն"), tag_, what="example tag")
        self.play_at(T.word(k, "Ամեն"), LaggedStart(*[LaggedStart(*[FadeIn(t, shift=RIGHT * px(60)) for t in g],
                                                                  lag_ratio=0.15) for g in lane_groups],
                                                     lag_ratio=0.25), run_time=1.4, what="lanes fill")
        self.on += tiles
        pink = lane_groups[0]
        braces = VGroup(*[ArcBetweenPoints(pink[i].get_top() + UP * px(8), pink[i + 1].get_top() + UP * px(8),
                                           angle=-0.5 * PI, stroke_color=INK, stroke_width=sw(4)) for i in range(4)])
        st = lab(W_STEP, 30, INK, 850).next_to(braces[1], UP, buff=px(2))
        self.play_at(T.word(k, "քայլով"), Create(braces), FadeIn(st), run_time=0.5, what="steps")
        self.on += [braces, st]
        self.play_at(T.word(k, "տարբեր"), *[pop(b, 1.15) for b in braces], run_time=0.5, what="uneven steps")
        firsts = [g[0] for g in lane_groups]
        starts = VGroup(*[DashedLine(P(x0, y), f.get_left(), stroke_color=INK, stroke_width=sw(4),
                                     dash_length=px(10)) for y, f in zip(lanes_y, firsts)])
        sl = lab(W_START, 30, INK, 850).move_to(P(x0 + 30, 395))
        self.play_at(T.word(k, "սկիզբը"), Create(starts), FadeIn(sl), *[pop(f, 1.2) for f in firsts], run_time=0.5,
                     what="random start")
        self.on += [starts, sl]
        # «միացնում»: everything slides into one playlist, two rows of ten
        self.play_at(T.word(k, "միացնում"), FadeOut(braces), FadeOut(st), FadeOut(starts), FadeOut(sl),
                     FadeOut(lanes), FadeOut(heads),
                     *[tiles[i].animate.scale(72 / 60).move_to(slot(place, y0=900)) for place, i in enumerate(order)],
                     run_time=1.0, what="merge", sfx="whoosh", sfx_when="mid")
        z = chip(W_ZERO, TEAL, PANEL, size=34, weight=900, line=None, pad=(18, 8), radius=16).move_to(P(CX, 1085))
        self.show(self.now + 0.2, z, scale=0.7, what="0 repeats")

    # ---- 9. jobs
    def jobs(self):
        T, k = self.T, "jobs"
        yr = lab("2005", 80, INK, 900).move_to(P(CX, 365))
        cardb = rrect(CX - 410, 470, CX + 410, 720, PANEL, INK, LINE_W, 30)
        qmark = lab("«", 110, PINK, 900).move_to(P(CX - 370, 482)).set_z_index(Z_TEXT + 1)
        q1 = lab(W_Q1, 40, INK, 850).move_to(P(CX, 560))
        q2 = lab(W_Q2, 40, INK, 850).move_to(P(CX, 635))
        b1 = meter(0.8, CX - 90, CX + 390, 840, TEAL)
        b2 = meter(0.55, CX - 90, CX + 390, 950, PINK)
        bl1 = lab(W_BAR1, 34, INK, 850).next_to(b1[0], LEFT, buff=px(22))
        bl2 = lab(W_BAR2, 34, INK, 850).next_to(b2[0], LEFT, buff=px(22))
        sch = tag(W_SCHEME).move_to(P(CX + 280, 1040))

        def build():
            self.add(yr)
            self.on.append(yr)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_JOBS, src_y=232, what="to jobs")
        self.show(T.word(k, "Ջոբսն"), cardb, qmark, scale=0.9, what="quote card")
        self.show(T.word(k, "նոր"), q1, bl1, b1, bl2, b2, sch, shift=UP * px(10), what="q1 and bars")
        f1 = b1[1].copy().stretch(0.55 / 0.8, 0, about_edge=LEFT)
        self.play_at(T.word(k, "քիչ"), Transform(b1[1], f1), run_time=0.6, what="less random")
        self.show(T.word(k, "բայց"), q2, shift=UP * px(10), what="q2")
        f2 = b2[1].copy().stretch(0.9 / 0.55, 0, about_edge=LEFT)
        self.play_at(T.word(k, "թվում"), Transform(b2[1], f2), run_time=0.6, what="seems more", sfx="chime",
                     sfx_when="end")

    # ---- 10. today
    def today(self):
        T, k = self.T, "today"
        yr = lab("2025", 80, INK, 900).move_to(P(CX, 365))
        # three orders of the same ten songs (A x3, B x3, C x2, D x2); the two songs heard lately are one A and one B
        orders = ["CABADBABDC", "DBCDAABCBA", "DACBABCDBA"]
        recent = [{1, 2}, {4, 6}, {8, 9}]  # places of those two songs in each candidate order
        assert len({"".join(sorted(o)) for o in orders}) == 1, "the candidate orders must hold the same songs"
        assert all(sorted(o[i] for i in rec) == ["A", "B"] for o, rec in zip(orders, recent)), "clocks on other songs"
        rows, clocks, nums = [], [], []
        for r, (o, rec) in enumerate(zip(orders, recent)):
            y = 510 + r * 150
            row = VGroup(*[tile(a, 64).move_to(slot(i, cols=10, s=64, gap=10, y0=y, cx=CX + 30))
                           for i, a in enumerate(idx(o))])
            rows.append(row)
            clocks.append(VGroup(*[small_clock().move_to(row[i].get_corner(UR) + px(4) * (LEFT + DOWN)).set_z_index(4)
                                   for i in sorted(rec)]))
            nums.append(lab(str(r + 1), 40, DIM, 900).move_to(P(CX + 30 - 370 - 40, y)))
        legend = VGroup(small_clock(), lab(W_RECENT, 30, INK, 800)).arrange(RIGHT, buff=px(10)).move_to(P(CX, 430))

        def build():
            self.add(yr)
            self.on.append(yr)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_TODAY, src_y=232, what="to today")
        five = chip(W_FIVE, PANEL, INK, size=34, weight=850, line=INK, pad=(20, 10)).move_to(P(CX, 640))
        self.show(T.word(k, "վերջին"), five, scale=0.8, what="plain random for five years")
        self.play_at(T.word(k, "Նոր"), FadeOut(five), run_time=0.3, what="five years out")
        self.drop(five)
        self.on = [m for m in self.on if m is not five]
        self.play_at(T.word(k, "մի"), LaggedStart(*[FadeIn(VGroup(n, r), shift=UP * px(20))
                                                          for n, r in zip(nums, rows)], lag_ratio=0.3),
                     run_time=1.0, what="three orders")
        self.on += rows + nums
        self.play_at(T.word(k, "վերջերս"), FadeOut(yr), FadeIn(legend), *[FadeIn(c, scale=0.4) for c in clocks],
                     run_time=0.5, what="recent")
        self.drop(yr)
        self.on = [m for m in self.on if m is not yr] + [legend] + clocks
        best = SurroundingRectangle(VGroup(nums[2], rows[2]), buff=px(14), corner_radius=px(20), stroke_color=TEAL,
                                    stroke_width=sw(8))
        chk = check_mark(50).move_to(best.get_corner(DR) + px(6) * (UP + LEFT)).set_z_index(Z_TEXT)
        self.play_at(T.word(k, "ուշ"), Create(best), FadeIn(chk, scale=0.5),
                     *[r_.animate.set_opacity(0.35) for r_ in rows[:2]],
                     *[c_.animate.set_opacity(0.35) for c_ in clocks[:2]],
                     run_time=0.5, what="freshest wins")
        self.on += [best, chk]
        panel = rrect(CX - 330, 960, CX + 330, 1100, PANEL, INK, 5, 26)
        head = lab(W_SHUFFLE_SET, 28, DIM, 800).move_to(P(CX - 240, 988))
        opt1 = VGroup(dot(14, TEAL, INK, sw(3)), lab(W_FEWER, 34, INK, 850)).arrange(RIGHT, buff=px(12)).move_to(
            P(CX - 130, 1048))
        opt2 = VGroup(dot(14, PANEL, INK, sw(3)), lab(W_STANDARD, 34, INK, 850)).arrange(RIGHT, buff=px(12)).move_to(
            P(CX + 190, 1048))
        self.show(T.word(k, "Իսկ"), panel, head, opt1, opt2, shift=UP * px(14), what="settings")
        self.play_at(T.word(k, "Ստանդարտ"), opt1[0].animate.set_fill(PANEL), opt2[0].animate.set_fill(TEAL),
                     pop(opt2[1], 1.1), run_time=0.4, what="standard")  # only the label pops: two animations on the dot keep the last

    # ---- 11. takeaway
    def takeaway(self):
        T, k = self.T, "takeaway"
        row = tile_rows(RANDOM, 640)
        his = VGroup(*[pair_hilite(row, i) for i in repeats(RANDOM)])
        tl = two_lines(W_TAKE1, W_TAKE2, size1=66, size2=66, y1=400, y2=490, fit=840).shift(LEFT * px(540 - CX))

        def build():
            self.add(his, row)
            self.on += [his, row]

        self.cut_to(T.start(k) - 0.45, build, src=None, what="to takeaway")
        self.show(T.word(k, "Կույտերը"), tl[0], shift=UP * px(12), what="line 1")
        self.show(T.word(k, "նախշը"), tl[1], tl[2], shift=UP * px(12), what="line 2", sfx="chime")

        # the loop: after the end card starts, fade back to the frame-0 picture
        def to_frame0():
            self.clear()
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
