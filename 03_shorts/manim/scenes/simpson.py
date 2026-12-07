"""Simpson's paradox Short (03_shorts/simpson): the picture, timed from simpson/build/timeline.json (DECISIONS #42).

Kidney stones (Charig et al., BMJ 1986): open surgery A 273/350, through the skin B 289/350; small stones 81/87 vs
234/270, large 192/263 vs 55/80. Berkeley 1973, six largest departments (Bickel et al., Science 1975). Numbers and
their checks: simpson/PLAN.md.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o simpson_preview scenes/simpson.py Simpson
  SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o simpson scenes/simpson.py Simpson
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

HOLLOW_LINE = "#BCB0A5"  # outline of a "not cleared" dot
PINK_SOFT = "#F9D3E2"
SEED = 509

# Kidney-stone study: (stone size, cleared) counts per treatment.
STUDY = {
    "A": {"small": (81, 87), "large": (192, 263)},
    "B": {"small": (234, 270), "large": (55, 80)},
}
COLS, CELL, R = 18, 21, 7.5  # crowd grid (Remotion px)
X0 = {"A": 101, "B": 601}  # left edge of each crowd; centres 290 and 790
CX = {"A": 290, "B": 790}
CROWD_TOP = 300
BAND_TAG_H = 34
BAND_GAP = 18
ROW_Y = {"small": 850, "large": 958, "total": 1072}  # percent centre; the fraction sits 48 px below
COUNT_Y = 780  # the crowd beat shows each total right under its crowd, then it drops to the total row


def make_cell(ok: int, n: int, x: float, y: float) -> VGroup:
    """A table cell: the rate big, the count small under it."""
    pct = label(f"{round(100 * ok / n)}%", size=62, weight=900).move_to(P(x, y))
    frac = label(f"{ok} / {n}", size=30, color=DIM, weight=750).move_to(P(x, y + 50))
    return VGroup(pct, frac)


def hollow(r_px: float = R) -> Circle:
    return dot(r_px, PANEL, stroke=HOLLOW_LINE, stroke_px=2.2)


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def hilite(m: Mobject, color: str = YELLOW) -> Rectangle:
    r = Rectangle(width=m.width + px(26), height=m.height + px(20), fill_color=color, fill_opacity=1,
                  stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return r


def kidney(scale: float = 1.0) -> VGroup:
    """A bean-shaped kidney with a stone in it."""
    pts = [(-1.0, 0.1), (-0.85, 0.75), (-0.2, 1.05), (0.55, 0.9), (0.95, 0.35), (0.6, 0.0), (0.95, -0.4),
           (0.55, -0.95), (-0.2, -1.05), (-0.85, -0.7)]
    k = VMobject(fill_color="#F4A3BC", fill_opacity=1, stroke_color=INK, stroke_width=SW)
    k.set_points_smoothly([np.array([x * 0.9, y * 0.75, 0]) for x, y in pts + pts[:1]])
    stone = VMobject(fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    sp = [(-0.18, 0.05), (-0.05, 0.2), (0.15, 0.12), (0.18, -0.08), (0.0, -0.18), (-0.15, -0.1)]
    stone.set_points_smoothly([np.array([x - 0.25, y, 0]) for x, y in sp + sp[:1]])
    return VGroup(k, stone).scale(scale)


def skin_panel(cut: str) -> VGroup:
    """A patch of skin: 'open' has a long incision, 'hole' a small keyhole with a thin tube."""
    base = RoundedRectangle(width=px(300), height=px(170), corner_radius=px(34), fill_color=SKIN, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW)
    if cut == "open":
        line = Line(base.get_center() + LEFT * px(115), base.get_center() + RIGHT * px(115),
                    stroke_color=PINK, stroke_width=sw(10))
        stitches = VGroup(*[Line(UP * px(16), DOWN * px(16), stroke_color=INK, stroke_width=sw(4)).move_to(
            line.point_from_proportion(p)) for p in np.linspace(0.1, 0.9, 6)])
        return VGroup(base, line, stitches)
    hole = Circle(radius=px(13), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(base)
    tube = Line(base.get_center() + UP * px(150) + RIGHT * px(90), base.get_center(), stroke_color=TEAL,
                stroke_width=sw(9))
    return VGroup(base, hole, tube)


def counter(value: ValueTracker, where: np.ndarray, size: float, fmt, color: str = INK, weight: int = 850):
    return always_redraw(lambda: label(fmt(value.get_value()), size=size, color=color, weight=weight).move_to(where))


class Crowd:
    """One treatment's 350 patients as dots: overall grid, then two bands by stone size."""

    def __init__(self, arm: str, rng: np.random.Generator):
        self.arm = arm
        people = []
        for size in ("small", "large"):
            ok, n = STUDY[arm][size]
            people += [(size, True)] * ok + [(size, False)] * (n - ok)
        self.people = people
        self.dots = VGroup(*[hollow() for _ in people])
        idx_ok = [i for i, p in enumerate(people) if p[1]]
        idx_no = [i for i, p in enumerate(people) if not p[1]]
        rng.shuffle(idx_ok)
        rng.shuffle(idx_no)
        self.order = idx_ok + idx_no  # overall reading order: cleared first
        pos = grid_positions(len(people), COLS, CELL, (X0[arm], CROWD_TOP))
        for rank, i in enumerate(self.order):
            self.dots[i].move_to(pos[rank])
        # band layout: small band on top, large below, each with its tag line
        self.band_idx = {s: [i for i, p in enumerate(people) if p[0] == s and p[1]] +
                         [i for i, p in enumerate(people) if p[0] == s and not p[1]] for s in ("small", "large")}
        rows = {s: int(np.ceil(len(self.band_idx[s]) / COLS)) for s in ("small", "large")}
        y = CROWD_TOP
        self.band_pos, self.tag_y, self.band_box = {}, {}, {}
        for s in ("small", "large"):
            self.tag_y[s] = y + BAND_TAG_H / 2 - 4
            top = y + BAND_TAG_H
            self.band_pos[s] = grid_positions(len(self.band_idx[s]), COLS, CELL, (X0[arm], top))
            self.band_box[s] = (top, top + rows[s] * CELL)
            y = top + rows[s] * CELL + BAND_GAP

    def band(self, size: str) -> VGroup:
        return VGroup(*[self.dots[i] for i in self.band_idx[size]])

    def cleared(self) -> list[Circle]:
        return [self.dots[i] for i in self.order if self.people[i][1]]

    def band_rect(self, size: str, color: str) -> RoundedRectangle:
        top, bottom = self.band_box[size]
        w = COLS * CELL + 24
        return RoundedRectangle(width=px(w), height=px(bottom - top + 24), corner_radius=px(18), stroke_color=color,
                                stroke_width=sw(7), fill_opacity=0).move_to(P(CX[self.arm], (top + bottom) / 2))


class Simpson(ShortScene):
    SHORT = "simpson"

    # ---------------------------------------------------------------- hook and twist
    def hook_frame(self) -> dict:
        """The first frame (also the thumbnail and the loop's last frame): the question and two result cards."""
        q = label("Ո՞ր բուժումը կընտրես", size=70, weight=900).move_to(P(540, 250))
        cards = {}
        for arm, val, name in (("A", "78%", "Ա"), ("B", "83%", "Բ")):
            c = card(430, 480).move_to(P(CX[arm], 610))
            badge = VGroup(Circle(radius=px(40), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                           label(name, size=48, weight=900)).move_to(P(CX[arm], 450))
            num = label(val, size=172, weight=900).move_to(P(CX[arm], 625))
            cap = label("քարից ազատվել է", size=34, color=DIM, weight=650).move_to(P(CX[arm], 770))
            cards[arm] = VGroup(c, badge, num, cap)
        return {"q": q, "cards": cards}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        q, cards = h["q"], h["cards"]
        self.add(q, cards["A"], cards["B"])
        self.cards = cards
        self.q_group = q
        self.wait(1 / config.frame_rate)
        self.play_at(T.word("hook", "78"), Indicate(cards["A"][2], color=INK, scale_factor=1.12), run_time=0.7)
        self.play_at(T.word("hook", "83"), Indicate(cards["B"][2], color=INK, scale_factor=1.12), run_time=0.7)
        glow = cards["B"][0].copy().set_fill(opacity=0).set_stroke(PINK, width=sw(14))
        self.play_at(T.word("hook", "Ո՞րը"), cards["B"].animate.shift(UP * px(14)), Create(glow),
                     run_time=0.6)
        self.glow = glow

    def twist(self):
        T = self.T
        A, B = self.cards["A"], self.cards["B"]
        a_line = A[0].copy().set_fill(opacity=0).set_stroke(TEAL, width=sw(14))
        self.play_at(T.word("twist", "առաջին"), FadeOut(self.glow), B.animate.shift(DOWN * px(14)),
                     Create(a_line), run_time=0.7)
        badges = []
        for i, (word, text, nth) in enumerate((("փոքր", "փոքր քարեր", 0), ("մեծ", "մեծ քարեր", 0))):
            b = pill(text, PANEL, size=38, line=TEAL)
            ck = check_mark(44, TEAL, 11).next_to(b, RIGHT, buff=px(12))
            g = VGroup(b, ck).move_to(P(CX["A"], 920 + 100 * i))
            badges.append(g)
            self.play_at(T.word("twist", word, nth), FadeIn(b, shift=UP * px(20)), Create(ck), run_time=0.5,
                         sfx=f"pluck{i + 1}", sfx_when="end")
        hl = hilite(B[2], YELLOW)
        self.play_at(T.word("twist", "ընդհանուր"), GrowFromEdge(hl, LEFT), run_time=0.6)
        everything = VGroup(self.q_group, A, B, a_line, *badges, hl)
        ttl = title("Սիմպսոնի պարադոքս", size=78).move_to(P(540, 600))
        self.play_at(T.word("twist", "Սա"), FadeOut(everything, shift=UP * px(60)), run_time=0.5, sfx="whoosh",
                     sfx_when="end")
        self.play(FadeIn(ttl[0], scale=0.6), Write(ttl[1]), run_time=0.9)
        self.ttl = ttl

    # ---------------------------------------------------------------- study
    def study(self):
        T = self.T
        doc = card(260, 320).move_to(P(540, 470))
        head = label("BMJ", size=48, weight=900).move_to(P(540, 360))
        lines = VGroup(*[Line(P(445, 405 + 32 * i), P(635 - (60 if i % 3 == 2 else 0), 405 + 32 * i),
                              stroke_color=FAINT, stroke_width=sw(8)) for i in range(6)])
        year = label("1986", size=30, color=DIM, weight=650).move_to(P(540, 600))
        src = label("Charig et al., BMJ, 1986", size=28, color=DIM, weight=650).move_to(P(540, 685))
        self.play_at(T.start("study") + 0.05, self.ttl.animate.scale(0.6).move_to(P(540, 200)), run_time=0.5)
        self.play(Create(doc), FadeIn(head), run_time=0.6)
        self.play(LaggedStart(*[Create(l) for l in lines], lag_ratio=0.25), FadeIn(year), FadeIn(src), run_time=1.0)
        docg = VGroup(doc, head, lines, year, src)
        open_p = skin_panel("open")
        open_p.shift(P(CX["A"], 850) - open_p[0].get_center())
        hole_p = skin_panel("hole")
        hole_p.shift(P(CX["B"], 850) - hole_p[0].get_center())
        la = label("Ա՝ բաց վիրահատություն", size=32, weight=750).move_to(P(CX["A"], 980))
        lb = label("Բ՝ փոքր անցքով", size=32, weight=750).move_to(P(CX["B"], 980))
        self.play_at(T.word("study", "Քարերը"), docg.animate.scale(0.7).move_to(P(540, 400)), run_time=0.6)
        self.play_at(T.word("study", "բաց"), FadeIn(open_p[0]), FadeIn(la, shift=UP * px(16)), run_time=0.4)
        self.play(Create(open_p[1]), LaggedStart(*[GrowFromCenter(s) for s in open_p[2]], lag_ratio=0.2),
                  run_time=0.9)
        self.play_at(T.word("study", "մաշկի"), FadeIn(hole_p[0]), FadeIn(lb, shift=UP * px(16)), run_time=0.4)
        self.play(GrowFromCenter(hole_p[1]), Create(hole_p[2]), run_time=0.7)
        vals = [ValueTracker(0), ValueTracker(0)]
        cnts = [counter(vals[0], P(CX["A"], 1060), 40, lambda v: f"{int(round(v))} հիվանդ", weight=850),
                counter(vals[1], P(CX["B"], 1060), 40, lambda v: f"{int(round(v))} հիվանդ", weight=850)]
        self.at(T.word("study", "350"))
        self.add(*cnts)
        self.play(vals[0].animate.set_value(350), vals[1].animate.set_value(350), run_time=1.0,
                  rate_func=rate_functions.ease_out_cubic)
        self.study_stuff = VGroup(self.ttl, docg, open_p, hole_p, la, lb, *cnts)

    # ---------------------------------------------------------------- crowds
    def crowds(self):
        T = self.T
        rng = np.random.default_rng(SEED)
        self.crowd = {arm: Crowd(arm, rng) for arm in ("A", "B")}
        heads = {}
        for arm, name, cut in (("A", "Ա", "բաց վիրահատություն"), ("B", "Բ", "փոքր անցքով")):
            badge = VGroup(Circle(radius=px(28), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                  stroke_width=sw(5)), label(name, size=34, weight=900))
            txt = label(cut, size=33, weight=750)
            heads[arm] = VGroup(badge, txt).arrange(RIGHT, buff=px(14)).move_to(P(CX[arm], 250))
        self.heads = heads
        self.play_at(T.start("crowd") + 0.05, FadeOut(self.study_stuff, shift=UP * px(40)), FadeIn(heads["A"]),
                     FadeIn(heads["B"]), run_time=0.5)
        anims = []
        for arm in ("A", "B"):
            c = self.crowd[arm]
            anims.append(LaggedStart(*[GrowFromCenter(c.dots[i]) for i in c.order], lag_ratio=0.006))
        self.play_at(T.word("crowd", "350"), *anims, run_time=2.2)
        # the total row, filled while the dots turn teal
        self.rows = {}
        for arm, ok, word in (("A", 273, "273"), ("B", 289, "289")):
            c = self.crowd[arm]
            v = ValueTracker(0)
            cnt = counter(v, P(CX[arm], COUNT_Y + 50), 30, lambda x: f"{int(round(x))} / 350", color=DIM, weight=750)
            self.at(T.word("crowd", word) - 0.1, f"fill {arm}")
            self.add(cnt)
            self.play(LaggedStart(*[d.animate.set_fill(TEAL).set_stroke(TEAL) for d in c.cleared()],
                                  lag_ratio=0.01), v.animate.set_value(ok), run_time=1.4)
            final = make_cell(ok, 350, CX[arm], COUNT_Y)
            self.remove(cnt)
            self.add(final[1])
            self.play(FadeIn(final[0], scale=1.3), run_time=0.4)
            self.sfx("ding")
            self.rows[("total", arm)] = final
        hl = hilite(self.rows[("total", "B")][0])
        self.play_at(T.word("crowd", "Երկրորդն"), GrowFromEdge(hl, LEFT), run_time=0.5)
        self.hl = {("total", "B"): hl}

    def split(self):
        T = self.T
        anims, tags = [], []
        for arm in ("A", "B"):
            c = self.crowd[arm]
            moves = []
            for s in ("small", "large"):
                for rank, i in enumerate(c.band_idx[s]):
                    moves.append((c.band_pos[s][rank][1], c.dots[i], c.band_pos[s][rank]))
            moves.sort(key=lambda m: -m[0])  # top rows first
            anims.append(LaggedStart(*[d.animate.move_to(p) for _, d, p in moves], lag_ratio=0.004))
            for s, name, rr in (("small", "փոքր քարեր", 6), ("large", "մեծ քարեր", 11)):
                stone = dot(rr, FAINT, stroke=INK, stroke_px=3)
                t = label(name, size=30, color=INK, weight=750)
                g = VGroup(stone, t).arrange(RIGHT, buff=px(10))
                g.move_to(P(X0[arm], c.tag_y[s]), aligned_edge=LEFT)
                tags.append((arm, s, g))
        self.tags = {(a, s): g for a, s, g in tags}
        divider = Line(P(110, 1012), P(970, 1012), stroke_color=FAINT, stroke_width=sw(4))
        mid = label("ընդհանուր", size=30, color=DIM, weight=750).move_to(P(540, ROW_Y["total"]))
        drop = DOWN * px(ROW_Y["total"] - COUNT_Y)
        totals = VGroup(self.rows[("total", "A")], self.rows[("total", "B")], self.hl[("total", "B")])
        self.play_at(T.word("split", "բաժանենք"), *anims, totals.animate.shift(drop), run_time=2.6, sfx="whoosh",
                     sfx_when="mid")
        self.play(*[FadeIn(g, shift=RIGHT * px(10)) for *_, g in tags], Create(divider), FadeIn(mid),
                  run_time=0.6)
        self.mid = {"total": mid}
        self.divider = divider

    def band_row(self, size: str, word_a: str, word_b: str, beat: str):
        T = self.T
        other = "large" if size == "small" else "small"
        dim = [self.crowd[a].band(other) for a in ("A", "B")] + [self.tags[(a, other)] for a in ("A", "B")]
        lit = [self.crowd[a].band(size) for a in ("A", "B")] + [self.tags[(a, size)] for a in ("A", "B")]
        self.play_at(T.start(beat) + 0.05, *[m.animate.set_opacity(0.18) for m in dim],
                     *[m.animate.set_opacity(1) for m in lit], run_time=0.5)
        mid = label("փոքր" if size == "small" else "մեծ", size=30, color=DIM, weight=750).move_to(P(540, ROW_Y[size]))
        self.play(FadeIn(mid), run_time=0.3)
        self.mid[size] = mid
        for arm, word in (("A", word_a), ("B", word_b)):
            ok, n = STUDY[arm][size]
            t = make_cell(ok, n, CX[arm], ROW_Y[size])
            band_rect = self.crowd[arm].band_rect(size, INK)
            self.play_at(T.word(beat, word), Create(band_rect), FadeIn(t, shift=UP * px(14)), run_time=0.5)
            self.play(FadeOut(band_rect), run_time=0.3)
            self.rows[(size, arm)] = t
        hl = hilite(self.rows[(size, "A")][0])
        self.play(GrowFromEdge(hl, LEFT), run_time=0.5)
        self.sfx("pluck1" if size == "small" else "pluck2")
        self.hl[(size, "A")] = hl

    def small_large(self):
        T = self.T
        self.band_row("small", "93", "87", "small")
        self.band_row("large", "73", "69", "large")
        dimmed = [self.crowd[a].band("small") for a in ("A", "B")] + [self.tags[(a, "small")] for a in ("A", "B")]
        self.play_at(T.word("large", "երկու"), *[m.animate.set_opacity(1) for m in dimmed],
                     Indicate(self.rows[("small", "A")][0], color=INK), Indicate(self.rows[("large", "A")][0], color=INK),
                     run_time=0.8)
        ring = SurroundingRectangle(self.rows[("total", "B")][0], color=PINK, buff=px(16), corner_radius=px(14),
                                    stroke_width=sw(7))
        self.camera.frame.save_state()
        self.play_at(T.speech_end("large") + 0.1, Create(ring),
                     self.camera.frame.animate.scale(0.78).move_to(P(540, 960)), run_time=1.0,
                     rate_func=rate_functions.ease_in_out_sine, sfx="chime", sfx_when="end")
        self.play(Indicate(self.rows[("total", "B")], color=PINK, scale_factor=1.1), run_time=0.8)
        self.ring = ring

    # ---------------------------------------------------------------- why
    def why(self):
        T = self.T
        table = VGroup(*self.rows.values(), *self.hl.values(), *self.mid.values(), self.divider)
        recolour = []
        for arm in ("A", "B"):
            c = self.crowd[arm]
            for s, col in (("small", YELLOW), ("large", PINK)):
                for d in c.band(s):
                    recolour.append(d.animate.set_fill(col, opacity=1).set_stroke(col, opacity=1))
        self.play_at(T.start("why") + 0.1, table.animate.set_opacity(0.25), self.camera.frame.animate.restore(),
                     self.ring.animate.set_stroke(opacity=0.25), run_time=0.6)
        self.play_at(T.word("why", "Նայիր"), LaggedStart(*recolour, lag_ratio=0.0015), run_time=1.4)
        counts = {}
        for s, word, fill, ink in (("large", "Մեծ", PINK, PANEL), ("small", "փոքր", YELLOW, INK)):
            pills = []
            for arm in ("A", "B"):
                n = STUDY[arm][s][1]
                top, bottom = self.crowd[arm].band_box[s]
                p = pill(str(n), fill, ink, size=44, weight=900, line=INK).move_to(P(CX[arm], (top + bottom) / 2))
                pills.append(p)
                counts[(s, arm)] = p
            self.play_at(T.word("why", word), *[GrowFromCenter(p) for p in pills], run_time=0.5)
        hard_rect = self.crowd["A"].band_rect("large", PINK)
        hard_tag = pill("դժվար դեպքեր", PINK, PANEL, size=32, weight=850).next_to(hard_rect, UP, buff=px(4))
        hard_tag.move_to(P(CX["A"], 560))
        self.play_at(T.word("why", "դժվար", 1), Create(hard_rect), FadeIn(hard_tag, scale=0.8), run_time=0.6)
        self.play_at(T.word("why", "ընդհանուր"), table.animate.set_opacity(1),
                     self.ring.animate.set_stroke(opacity=1), run_time=0.4)
        self.play(Circumscribe(self.rows[("total", "A")][0], color=PINK, buff=px(14), stroke_width=sw(7)),
                  run_time=1.0)
        self.why_stuff = VGroup(*counts.values(), hard_rect, hard_tag)

    # ---------------------------------------------------------------- weighted average as a balance
    def seesaw(self, arm: str, y_line: float, formula: str):
        """A number line 60-100% with each stone group as a ball (area = patients) at its cure rate; the triangle
        marks the balance point, which is the overall rate."""
        x_of = lambda pct: 140 + (pct - 60) * 20  # noqa: E731
        line = Line(P(120, y_line), P(960, y_line), stroke_color=INK, stroke_width=SW)
        ticks = VGroup()
        for pct in range(60, 101, 10):
            ticks.add(Line(P(x_of(pct), y_line - 10), P(x_of(pct), y_line + 10), stroke_color=INK,
                           stroke_width=sw(4)))
            ticks.add(label(f"{pct}%", size=28, color=DIM, weight=750).move_to(P(x_of(pct), y_line + 36)))
        f = label(formula, size=42, weight=750).move_to(P(540, y_line - 175))
        balls = {}
        for s, col in (("small", YELLOW), ("large", PINK)):
            ok, n = STUDY[arm][s]
            rate = 100 * ok / n
            rad = ValueTracker(18.0)
            target = 2.9 * np.sqrt(n)
            x = x_of(rate)

            def make(rad=rad, x=x, col=col, n=n):
                r = rad.get_value()
                b = Circle(radius=px(r), fill_color=col, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
                b.move_to(P(x, y_line - r - 3))
                return b

            balls[s] = {"rad": rad, "target": target, "x": x, "mob": always_redraw(make), "n": n}

        def mean_x():
            w = {s: balls[s]["rad"].get_value() ** 2 for s in balls}
            return sum(w[s] * balls[s]["x"] for s in balls) / sum(w.values())

        def marker():
            x = mean_x()
            tri = Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).scale(px(20)).move_to(P(x, y_line + 72))
            pct = 60 + (x - 140) / 20
            val = label(f"{round(pct)}%", size=40, weight=900, color=INK).move_to(P(x, y_line + 118))
            return VGroup(tri, val)

        return {"line": line, "ticks": ticks, "formula": f, "balls": balls, "marker": always_redraw(marker)}

    def weighted(self):
        T = self.T
        old = VGroup(*self.crowd["A"].dots, *self.crowd["B"].dots, *self.tags.values(), *self.heads.values(),
                     *self.rows.values(), *self.hl.values(), *self.mid.values(), self.divider, self.ring,
                     self.why_stuff)
        self.play_at(T.start("weighted") + 0.05, FadeOut(old, shift=DOWN * px(40)), run_time=0.6)
        ttl = title("կշռավորված միջին", size=70).move_to(P(540, 215))
        self.play(FadeIn(ttl[0], scale=0.7), Write(ttl[1]), run_time=0.8)
        A = self.seesaw("A", 560, "Ա. (81 + 192) / 350 = 78%")
        B = self.seesaw("B", 930, "Բ. (234 + 55) / 350 = 83%")
        self.play_at(T.word("weighted", "կշռավորված"), Create(A["line"]), Create(B["line"]),
                     FadeIn(A["ticks"]), FadeIn(B["ticks"]), run_time=0.8)
        for S, word, nth in ((A, "Բաց", 0), (B, "երկրորդ", 0)):
            self.play_at(T.word("weighted", word, nth), FadeIn(S["formula"], shift=UP * px(14)),
                         *[GrowFromCenter(S["balls"][s]["mob"]) for s in ("small", "large")], run_time=0.5)
            self.add(S["marker"])
            self.play(FadeIn(S["marker"]), run_time=0.3)
            nlabels = VGroup(*[label(str(S["balls"][s]["n"]), size=34, weight=900) for s in ("small", "large")])
            grow_at = T.word("weighted", "երեք", 0 if S is A else 1)
            self.play_at(grow_at, *[S["balls"][s]["rad"].animate.set_value(S["balls"][s]["target"])
                                    for s in ("small", "large")], run_time=1.6, rate_func=rate_functions.ease_in_out_sine,
                         sfx="ding", sfx_when="end")
            for lab, s in zip(nlabels, ("small", "large")):
                lab.move_to(P(S["balls"][s]["x"], self._ball_top(S, s) - 24))
            self.play(FadeIn(nlabels), run_time=0.3)
            S["nlabels"] = nlabels
        # the paradox in one picture: each of A's balls sits right of B's, A's balance point left of B's
        guides = VGroup()
        for s in ("small", "large"):
            xa = A["balls"][s]["x"]
            guides.add(DashedLine(P(xa, 560), P(xa, 930), stroke_color=DIM, stroke_width=sw(4), dash_length=px(14)))
        self.play_at(T.speech_end("weighted") + 0.15, LaggedStart(*[Create(g) for g in guides], lag_ratio=0.3),
                     run_time=0.9)
        self.weighted_stuff = VGroup(ttl, guides, *[S[k] for S in (A, B) for k in ("line", "ticks", "formula",
                                                                                    "marker", "nlabels")],
                                     *[S["balls"][s]["mob"] for S in (A, B) for s in ("small", "large")])

    @staticmethod
    def _ball_top(S, s) -> float:
        """Remotion y of the top of ball s once grown (line y minus diameter)."""
        line_y = 960 - S["line"].get_center()[1] * PX
        return line_y - 2 * S["balls"][s]["target"] - 3

    # ---------------------------------------------------------------- Berkeley
    def berkeley(self):
        T = self.T
        self.play_at(T.start("berkeley") + 0.05, FadeOut(self.weighted_stuff, shift=UP * px(40)), run_time=0.6)
        ttl = title("Բերքլի, 1973", size=66).move_to(P(540, 215))
        src = label("Bickel et al., Science, 1975 · վեց խոշոր ֆակուլտետ", size=24, color=DIM, weight=650)
        src.move_to(P(540, 1150))
        self.play(FadeIn(ttl[0], scale=0.7), Write(ttl[1]), FadeIn(src), run_time=0.8)
        # 100 applicants each (one dot = about 1%, rounded): men easy 51 (32 admitted) + hard 49 (12) = 44 for 44,5%;
        # women easy 7 (6) + hard 93 (24) = 30 for 30,4%. Hard departments: women 24/93 = 25.8% > men 12/49 = 24.5%, as in
        # the data (26.5% > 25.5%). Was 25 for women (31 dots), flagged by the Codex on-screen check, 2026-12-07.
        groups = {"men": {"easy": (32, 51), "hard": (12, 49)}, "women": {"easy": (6, 7), "hard": (24, 93)}}
        colour = {"men": TEAL, "women": PINK}
        cx = {"men": 290, "women": 790}
        cell, rr = 30, 11
        rng = np.random.default_rng(SEED)
        crowd, order, people = {}, {}, {}
        heads = {}
        for g, name in (("men", "տղամարդիկ"), ("women", "կանայք")):
            ppl = []
            for k in ("easy", "hard"):
                ok, n = groups[g][k]
                ppl += [(k, True)] * ok + [(k, False)] * (n - ok)
            people[g] = ppl
            dots = VGroup(*[hollow(rr) for _ in ppl])
            ok_i = [i for i, p in enumerate(ppl) if p[1]]
            no_i = [i for i, p in enumerate(ppl) if not p[1]]
            rng.shuffle(ok_i)
            rng.shuffle(no_i)
            order[g] = ok_i + no_i
            pos = grid_positions(100, 10, cell, (cx[g] - 150, 330))
            for rank, i in enumerate(order[g]):
                dots[i].move_to(pos[rank])
            crowd[g] = dots
            heads[g] = label(name, size=34, weight=850, color=colour[g]).move_to(P(cx[g], 296))
        self.play_at(T.word("berkeley", "Վեց"), FadeIn(heads["men"]), FadeIn(heads["women"]),
                     LaggedStart(*[GrowFromCenter(d) for d in crowd["men"]], lag_ratio=0.01),
                     LaggedStart(*[GrowFromCenter(d) for d in crowd["women"]], lag_ratio=0.01), run_time=1.4)
        rates = {}
        dot_note = label("1 կետը՝ մոտ 1% (կլորացված)", size=24, color=DIM, weight=650).move_to(P(540, 1112))
        for g, word, text in (("men", "45", "44,5%"), ("women", "30", "30,4%")):
            ok = [crowd[g][i] for i in order[g] if people[g][i][1]]
            r = label(text, size=60, weight=900, color=colour[g]).move_to(P(cx[g], 690))
            self.play_at(T.word("berkeley", word), LaggedStart(*[d.animate.set_fill(colour[g]).set_stroke(colour[g])
                                                                 for d in ok], lag_ratio=0.03),
                         *([FadeIn(dot_note)] if g == "men" else []), FadeIn(r, shift=UP * px(16)), run_time=0.9)
            rates[g] = r
        stamp = VGroup(RoundedRectangle(width=px(560), height=px(110), corner_radius=px(16), stroke_color=PINK,
                                        stroke_width=sw(8), fill_color=PANEL, fill_opacity=0.85),
                       label("խտրականությո՞ւն", size=50, weight=900, color=PINK)).rotate(6 * DEGREES)
        stamp.move_to(P(540, 480))
        self.play_at(T.word("berkeley", "խտրականություն"), FadeIn(stamp, scale=1.8), run_time=0.35,
                     rate_func=rate_functions.ease_out_cubic, sfx="thud", sfx_when="end")
        # six departments: admission rate of men and women (Bickel et al.)
        depts = [(62, 82), (63, 68), (37, 34), (33, 35), (28, 24), (6, 7)]
        base_y, hmax = 1040, 3.0
        bars, checks = VGroup(), VGroup()
        for i, (m, w) in enumerate(depts):
            gx = 155 + i * 154
            bm = Rectangle(width=px(46), height=px(m * hmax), fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(3)).move_to(P(gx - 26, base_y - m * hmax / 2))
            bw = Rectangle(width=px(46), height=px(w * hmax), fill_color=PINK, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(3)).move_to(P(gx + 26, base_y - w * hmax / 2))
            n = label(str(i + 1), size=26, color=DIM, weight=750).move_to(P(gx, base_y + 26))
            bars.add(VGroup(bm, bw, n))
            if w > m:
                checks.add(check_mark(40, PINK, 9).move_to(P(gx + 26, base_y - w * hmax - 34)))
        axis = Line(P(70, base_y), P(1010, base_y), stroke_color=INK, stroke_width=sw(4))
        upper = VGroup(*crowd["men"], *crowd["women"], heads["men"], heads["women"], rates["men"], rates["women"])
        self.play_at(T.word("berkeley", "Բայց"), FadeOut(stamp),
                     upper.animate.scale(0.62).move_to(P(540, 470)), run_time=0.5)
        self.play(Create(axis), LaggedStart(*[AnimationGroup(GrowFromEdge(b[0], DOWN), GrowFromEdge(b[1], DOWN),
                                                             FadeIn(b[2])) for b in bars], lag_ratio=0.15),
                  run_time=0.85)
        self.play_at(T.word("berkeley", "կանայք", 0), LaggedStart(*[Create(c) for c in checks], lag_ratio=0.2),
                     run_time=0.9, sfx="ding", sfx_when="end")
        # where women applied: easy departments (1-2) vs hard ones (3-6)
        self.play_at(T.word("berkeley", "Պարզվեց"), FadeOut(bars), FadeOut(checks), FadeOut(axis),
                     upper.animate.scale(1 / 0.62).move_to(P(540, 500)), run_time=0.6)
        tags, tops, moves = [], {}, []
        for g in ("men", "women"):
            easy = [i for i in order[g] if people[g][i][0] == "easy"]
            hard = [i for i in order[g] if people[g][i][0] == "hard"]
            easy_rows = int(np.ceil(len(easy) / 10))
            y_easy = 380
            y_hard = y_easy + easy_rows * cell + 70
            tops[g] = (y_easy, y_hard)
            for rank, i in enumerate(sorted(easy, key=lambda i: not people[g][i][1])):
                moves.append(crowd[g][i].animate.move_to(grid_positions(len(easy), 10, cell, (cx[g] - 150, y_easy))[rank]))
            for rank, i in enumerate(sorted(hard, key=lambda i: not people[g][i][1])):
                moves.append(crowd[g][i].animate.move_to(grid_positions(len(hard), 10, cell, (cx[g] - 150, y_hard))[rank]))
            tags.append(label("հեշտ (1-2)", size=30, color=INK, weight=750).move_to(P(cx[g], y_easy - 24)))
            tags.append(label("դժվար (3-6)", size=30, color=INK, weight=750).move_to(P(cx[g], y_hard - 24)))
        self.play(LaggedStart(*moves, lag_ratio=0.006), FadeOut(rates["men"]), FadeOut(rates["women"]),
                  run_time=1.3)
        self.play(*[FadeIn(t) for t in tags], run_time=0.4)
        hard_w = [crowd["women"][i] for i in order["women"] if people["women"][i][0] == "hard"]
        box = SurroundingRectangle(VGroup(*hard_w), color=PINK, buff=px(14), corner_radius=px(14), stroke_width=sw(7))
        share = label("93%", size=56, weight=900, color=PINK).next_to(box, DOWN, buff=px(14))
        share_m = label("49%", size=56, weight=900, color=TEAL).move_to(P(cx["men"], 0)).set_y(share.get_y())
        self.play_at(T.word("berkeley", "որտեղ"), Create(box), FadeIn(share, shift=UP * px(12)),
                     FadeIn(share_m, shift=UP * px(12)), run_time=0.7)
        upper.remove(rates["men"], rates["women"])
        self.berk_stuff = VGroup(ttl, src, dot_note, upper, *tags, box, share, share_m)

    # ---------------------------------------------------------------- rule
    def rule(self):
        T = self.T
        self.play_at(T.start("rule") + 0.05, FadeOut(self.berk_stuff, shift=UP * px(40)), run_time=0.6)
        c1 = VGroup(card(380, 230), label("ընդհանուր", size=32, color=DIM, weight=650).shift(UP * px(60)),
                    label("Բ", size=90, weight=900).shift(DOWN * px(30))).move_to(P(CX["A"], 480))
        c2 = VGroup(card(380, 230), label("ըստ քարի չափի", size=32, color=DIM, weight=650).shift(UP * px(60)),
                    label("Ա", size=90, weight=900).shift(DOWN * px(30))).move_to(P(CX["B"], 480))
        c1[1].move_to(c1[0].get_center() + UP * px(60))
        c1[2].move_to(c1[0].get_center() + DOWN * px(30))
        c2[1].move_to(c2[0].get_center() + UP * px(60))
        c2[2].move_to(c2[0].get_center() + DOWN * px(30))
        qm = label("?", size=120, weight=900, color=PINK).move_to(P(540, 480))
        self.play(FadeIn(c1, shift=RIGHT * px(30)), FadeIn(c2, shift=LEFT * px(30)), run_time=0.6)
        self.play_at(T.word("rule", "հավատալ"), GrowFromCenter(qm), run_time=0.4)
        # the causal picture: stone size drives both the choice and the outcome
        node = lambda text, fill, pos: VGroup(  # noqa: E731
            pill(text, fill, INK, size=40, weight=850, line=INK)).move_to(pos)
        size_n = node("քարի չափ", YELLOW, P(540, 330))
        treat_n = node("բուժում", PANEL, P(230, 640))
        out_n = node("արդյունք", PANEL, P(850, 640))
        a1 = Arrow(size_n.get_bottom() + LEFT * px(60), treat_n.get_top() + RIGHT * px(30), buff=px(12),
                   stroke_color=INK, stroke_width=sw(7), max_tip_length_to_length_ratio=0.12)
        a2 = Arrow(size_n.get_bottom() + RIGHT * px(60), out_n.get_top() + LEFT * px(30), buff=px(12),
                   stroke_color=INK, stroke_width=sw(7), max_tip_length_to_length_ratio=0.12)
        a3 = Arrow(treat_n.get_right(), out_n.get_left(), buff=px(14), stroke_color=FAINT, stroke_width=sw(6),
                   max_tip_length_to_length_ratio=0.08)
        q3 = label("?", size=48, weight=900, color=DIM).move_to(P(540, 600))
        self.play_at(T.word("rule", "քարի"), FadeOut(VGroup(c1, c2, qm), shift=DOWN * px(30)), run_time=0.4)
        self.play(FadeIn(size_n, scale=0.8), FadeIn(treat_n, scale=0.8), FadeIn(out_n, scale=0.8), run_time=0.5)
        self.play_at(T.word("rule", "բուժման"), GrowArrow(a1), run_time=0.6)
        self.play_at(T.word("rule", "արդյունքի"), GrowArrow(a2), run_time=0.6)
        self.play_at(T.word("rule", "ընդհանուր"), GrowArrow(a3), FadeIn(q3), run_time=0.7)
        # mixing easy and hard cases: a few yellow and pink dots shuffle inside the total
        mix = VGroup(*[dot(13, YELLOW if i % 3 else PINK, stroke=INK, stroke_px=2.5) for i in range(18)])
        mix.arrange_in_grid(rows=3, buff=px(10)).move_to(P(540, 860))
        self.play_at(T.word("rule", "խառնում"), LaggedStart(*[GrowFromCenter(d) for d in mix], lag_ratio=0.05),
                     run_time=0.8)
        rng = np.random.default_rng(SEED)
        perm = rng.permutation(len(mix))
        targets = [mix[j].get_center() for j in perm]
        self.play(*[d.animate.move_to(t) for d, t in zip(mix, targets)], run_time=0.8)
        # compare like with like
        dag = VGroup(size_n, treat_n, out_n, a1, a2, a3, q3)
        like = label("համեմատիր նմանը նմանի հետ", size=50, weight=900).move_to(P(540, 770))
        brush = brush_stroke(like.width + px(50), like.height * 0.7, MINT).move_to(like.get_center() + DOWN * px(8))
        brush.set_z_index(-1)
        pairs = VGroup()
        for i, (col, name) in enumerate(((YELLOW, "փոքր"), (PINK, "մեծ"))):
            row = VGroup(dot(18, col, stroke=INK, stroke_px=3), label(f"Ա  {name}", size=34, weight=750),
                         DoubleArrow(ORIGIN, RIGHT * px(70), buff=0, stroke_color=DIM, stroke_width=sw(5),
                                     tip_length=px(18)), label(f"Բ  {name}", size=34, weight=750),
                         dot(18, col, stroke=INK, stroke_px=3)).arrange(RIGHT, buff=px(22))
            pairs.add(row)
        pairs.arrange(DOWN, buff=px(26)).move_to(P(540, 930))
        self.play_at(T.word("rule", "Ավելի"), FadeOut(mix), dag.animate.scale(0.72).move_to(P(540, 430)),
                     run_time=0.6)
        self.play(FadeIn(brush, scale=0.7), Write(like), run_time=0.8)
        self.play_at(T.word("rule", "նմանը"), LaggedStart(*[FadeIn(r, shift=UP * px(14)) for r in pairs],
                                                          lag_ratio=0.4), run_time=0.8)
        # but no proof: different years, no random assignment
        self.play_at(T.word("rule", "Բայց"), FadeOut(VGroup(like, brush, pairs), shift=DOWN * px(20)),
                     run_time=0.4)
        x_of = lambda yr: 150 + (yr - 1970) * 50  # noqa: E731
        axis = VGroup(Line(P(x_of(1970), 1000), P(x_of(1986), 1000), stroke_color=INK, stroke_width=sw(4)),
                      *[Line(P(x_of(y), 990), P(x_of(y), 1010), stroke_color=INK, stroke_width=sw(4))
                        for y in range(1970, 1987)])
        yrs = VGroup(*[label(str(y), size=24, color=DIM, weight=650).move_to(P(x_of(y), 1036))
                       for y in (1970, 1975, 1980, 1985)])
        ba = RoundedRectangle(width=px(x_of(1980) - x_of(1972)), height=px(54), corner_radius=px(12),
                              fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        ba.move_to(P((x_of(1972) + x_of(1980)) / 2, 880))
        bb = RoundedRectangle(width=px(x_of(1985) - x_of(1980)), height=px(54), corner_radius=px(12),
                              fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        bb.move_to(P((x_of(1980) + x_of(1985)) / 2, 950))
        la = label("Ա", size=34, weight=900, color=PANEL).move_to(ba)
        lb = label("Բ", size=34, weight=900, color=PANEL).move_to(bb)
        self.play_at(T.word("rule", "տարբեր"), Create(axis), FadeIn(yrs), GrowFromEdge(ba, LEFT), FadeIn(la),
                     run_time=0.7)
        self.play(GrowFromEdge(bb, LEFT), FadeIn(lb), run_time=0.5)
        no_rand = VGroup(cross_mark(40, PINK, 10), label("պատահական բաժանում չի եղել", size=34, weight=850))
        no_rand.arrange(RIGHT, buff=px(16)).move_to(P(540, 760))
        self.play_at(T.word("rule", "պատահական"), FadeIn(no_rand, shift=UP * px(14)), run_time=0.5)
        self.rule_stuff = VGroup(dag, axis, yrs, ba, bb, la, lb, no_rand)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        self.play_at(T.start("takeaway") + 0.05, FadeOut(self.rule_stuff, shift=UP * px(40)), run_time=0.6)
        ghosts = VGroup()
        rng = np.random.default_rng(SEED + 1)
        for arm in ("A", "B"):
            for i, p in enumerate(grid_positions(350, COLS, CELL, (X0[arm], CROWD_TOP))):
                ghosts.add(dot(R, YELLOW if rng.random() < 0.5 else PINK).move_to(p))
        ghosts.set_opacity(0.13)
        l1 = label("Ինչո՞վ են", size=86, weight=900).move_to(P(540, 470))
        l2 = label("տարբերվում խմբերը", size=86, weight=900).move_to(P(540, 600))
        hl = hilite(l2, YELLOW)
        self.play(FadeIn(ghosts), run_time=0.6)
        self.play_at(T.word("takeaway", "ինչո՞վ") - 0.1, FadeIn(l1, shift=UP * px(20)), run_time=0.4)
        self.play(FadeIn(l2, shift=UP * px(20)), run_time=0.4)
        self.play(GrowFromEdge(hl, LEFT), run_time=0.5)
        self.sfx("ding")
        # back to the first frame for the loop, while Remotion plays the end card over it
        h = self.hook_frame()
        first = VGroup(h["q"], h["cards"]["A"], h["cards"]["B"])
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(ghosts, l1, l2, hl)), FadeIn(first), run_time=0.8)

    BEATS = ["hook", "twist", "study", "crowds", "split", "small_large", "why", "weighted", "berkeley", "rule",
             "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
