"""London V-1 Short (03_shorts/london_bombs): the picture, timed from london_bombs/build/timeline.json (DECISIONS #42,
#44).

Data: Clarke (1946): 144 km² of South London, 576 squares of 1/4 km² (side 500 m), 537 impacts; squares by hits
0, 1, 2, 3, 4, 5+: observed 229, 211, 93, 35, 7, 1 (the one 5+ square holds the remaining 7 hits), Poisson-expected
226.74, 211.39, 98.54, 30.62, 7.14, 1.57. The wider southward density: Shaw & Shaw (2019), qualitative only. Checks:
london_bombs/PLAN.md. The grid is a data schematic: the counts are Clarke's, the squares' places are not (shuffled),
and the dots inside a square only show its count. The city scatter in `target` and the density sketch in `doubt` are
illustrations, tagged on screen. Icons: OpenMoji (london_bombs/assets/openmoji, credits.json there).

Colours: pink = an impact, yellow = the highlighted groups (0 and 3 hits), white = observed squares, orange = the
model (the voice calls the model's bars orange: Armenian flag orange #F2A800, not a paper colour), teal = fits.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py london_bombs-preview -- uv run manim --disable_caching -o london_bombs_preview scenes/london_bombs.py LondonBombs
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py london_bombs-final -- uv run manim --disable_caching -o london_bombs scenes/london_bombs.py LondonBombs
Runtime: the 30 fps preview took 101 s on this laptop (2026-12-06), plus any wait for the render lock.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

ICONS = SHORTS / "london_bombs" / "assets" / "openmoji"
ORANGE = "#F2A800"
SEED = 509

OBS = [229, 211, 93, 35, 7, 1]
HITS_IN = [0, 1, 2, 3, 4, 7]  # hits inside a square of each category (the single 5+ square had 7)
EXP = [226.74, 211.39, 98.54, 30.62, 7.14, 1.57]
EXP_TXT = ["226,74", "211,39", "98,54", "30,62", "7,14", "1,57"]
CATS = ["0", "1", "2", "3", "4", "5+"]

N, TILE, GX0, GY0 = 24, 32, 156, 330  # the study grid (Remotion px): 24 x 24 squares
CX = [140 + 164 * k for k in range(6)]  # chart categories
BASE_Y, SCALE = 960, 2.1  # chart baseline and px per square
STACK_COLS, CELL = 7, 17  # the tile histogram: stacks 7 squares wide
SRC_Y = 1154
ROW_OBS_Y, ROW_EXP_Y = 1046, 1102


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


def veil(width_px: float, height_px: float, at: np.ndarray, opacity: float = 0.75) -> Rectangle:
    v = Rectangle(width=px(width_px), height=px(height_px), fill_color=BG, fill_opacity=opacity, stroke_width=0)
    return v.move_to(at).set_z_index(5)


def burst(size_px: float = 80, color: str = PINK) -> VGroup:
    """An impact mark: an eight-point star with an ink rim and a dark centre."""
    s = px(size_px) / 2
    pts = []
    for k in range(16):
        r = s if k % 2 == 0 else s * 0.5
        a = k * TAU / 16 + 0.2
        pts.append(np.array([r * np.cos(a), r * np.sin(a), 0]))
    star = Polygon(*pts, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    core = Circle(radius=s * 0.22, fill_color=INK, fill_opacity=1, stroke_width=0)
    return VGroup(star, core)


def crosshair(r_px: float = 110, color: str = INK) -> VGroup:
    r = px(r_px)
    ring_ = Circle(radius=r, stroke_color=color, stroke_width=sw(7), fill_opacity=0)
    inner = Circle(radius=r * 0.35, stroke_color=color, stroke_width=sw(4), fill_opacity=0)
    ticks = VGroup(*[Line(d * r * 0.55, d * r * 1.25, stroke_color=color, stroke_width=sw(7)) for d in (UP, DOWN, LEFT, RIGHT)])
    return VGroup(ring_, inner, ticks)


def v1(length_px: float = 320) -> VGroup:
    """A side view of a V-1 flying bomb, nose to the left: cigar body, straight wing, the pulse-jet tube on top."""
    s = px(length_px)
    body = VMobject(fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    top = [(-0.5, 0.0), (-0.44, 0.05), (-0.3, 0.075), (0.1, 0.075), (0.38, 0.055), (0.48, 0.03)]
    bot = [(0.48, -0.02), (0.38, -0.04), (0.1, -0.06), (-0.3, -0.06), (-0.44, -0.04)]
    body.set_points_smoothly([np.array([x * s, y * s, 0]) for x, y in top + bot + top[:1]])
    tube = RoundedRectangle(width=s * 0.5, height=s * 0.07, corner_radius=s * 0.03, fill_color=FAINT, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5)).move_to(np.array([0.33 * s, 0.135 * s, 0]))
    strut1 = Line(np.array([0.12 * s, 0.07 * s, 0]), np.array([0.14 * s, 0.11 * s, 0]), stroke_color=INK, stroke_width=sw(5))
    strut2 = Line(np.array([0.4 * s, 0.05 * s, 0]), np.array([0.42 * s, 0.1 * s, 0]), stroke_color=INK, stroke_width=sw(5))
    wing = Polygon(np.array([-0.08 * s, -0.01 * s, 0]), np.array([0.1 * s, -0.01 * s, 0]),
                   np.array([0.12 * s, -0.05 * s, 0]), np.array([-0.06 * s, -0.05 * s, 0]),
                   fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    fin = Polygon(np.array([0.38 * s, 0.05 * s, 0]), np.array([0.47 * s, 0.05 * s, 0]), np.array([0.5 * s, 0.2 * s, 0]),
                  np.array([0.46 * s, 0.2 * s, 0]), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    trail = VGroup(*[Line(np.array([(0.62 + 0.13 * k) * s, (0.135 - 0.03 * k) * s, 0]),
                          np.array([(0.7 + 0.13 * k) * s, (0.135 - 0.03 * k) * s, 0]), stroke_color=DIM, stroke_width=sw(5))
                     for k in range(3)])
    return VGroup(trail, strut1, strut2, tube, fin, body, wing)


def skyline() -> VGroup:
    """A generic city skyline (no real buildings)."""
    blocks = VGroup()
    spec = [(150, 120, 150), (245, 90, 230), (330, 110, 170), (430, 80, 280), (520, 120, 190), (615, 90, 250),
            (700, 110, 160), (800, 100, 220), (900, 120, 140)]
    for x, w, h in spec:
        b = Rectangle(width=px(w), height=px(h), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(5)).move_to(P(x, 1070 - h / 2))
        wins = VGroup(*[Rectangle(width=px(14), height=px(18), fill_color=FAINT, fill_opacity=1, stroke_width=0)
                        .move_to(P(x - w / 4 + (w / 2) * (j % 2), 1070 - h + 30 + 36 * (j // 2)))
                        for j in range(2 * max(1, int((h - 40) / 36)))])
        blocks.add(VGroup(b, wins))
    ground = Line(P(60, 1072), P(1020, 1072), stroke_color=INK, stroke_width=SW)
    return VGroup(blocks, ground)


def bracket(a: np.ndarray, b: np.ndarray, out: np.ndarray, text: str, size: float = 40) -> VGroup:
    """A dimension line from a to b with end ticks, set off by `out` (a Manim vector), labelled."""
    a2, b2 = a + out, b + out
    n = out / np.linalg.norm(out) * px(14)
    line = VGroup(Line(a2, b2, stroke_color=INK, stroke_width=sw(5)),
                  Line(a2 - n, a2 + n, stroke_color=INK, stroke_width=sw(5)),
                  Line(b2 - n, b2 + n, stroke_color=INK, stroke_width=sw(5)))
    t = label(text, size=size, weight=900)
    t.move_to((a2 + b2) / 2 + out / np.linalg.norm(out) * (t.height / 2 + px(18)) +
              (out / np.linalg.norm(out)) * (t.width / 2 if abs(out[0]) > abs(out[1]) else 0))
    return VGroup(line, t)


def tile_center(i: int) -> np.ndarray:
    c, r = i % N, i // N
    return P(GX0 + TILE * (c + 0.5), GY0 + TILE * (r + 0.5))


PATTERNS = {
    1: [(0, 0)],
    2: [(-0.22, -0.22), (0.22, 0.22)],
    3: [(-0.26, -0.26), (0, 0), (0.26, 0.26)],
    4: [(-0.22, -0.22), (0.22, -0.22), (-0.22, 0.22), (0.22, 0.22)],
    7: [(0, 0)] + [(0.3 * np.cos(k * TAU / 6), 0.3 * np.sin(k * TAU / 6)) for k in range(6)],
}


def stack_pos(cat: int, i: int) -> np.ndarray:
    col, row = i % STACK_COLS, i // STACK_COLS
    return P(CX[cat] + (col - 3) * CELL, BASE_Y - CELL / 2 - row * CELL)


def stack_top(cat: int) -> float:
    rows = int(np.ceil(OBS[cat] / STACK_COLS))
    return BASE_Y - rows * CELL


class LondonBombs(ShortScene):
    SHORT = "london_bombs"

    # ---------------------------------------------------------------- hook
    def hook_frame(self) -> dict:
        tl = card(360, 360).move_to(P(290, 640))
        tr = card(360, 360).move_to(P(790, 640))
        bursts = VGroup(*[burst(92).move_to(P(290 + dx, 640 + dy)) for dx, dy in ((-82, -76), (78, -24), (-28, 92))])
        l3 = label("3 հարված", size=64, weight=900, color=PINK).move_to(P(290, 880))
        l0 = label("0 հարված", size=64, weight=900).move_to(P(790, 880))
        plane = v1(300).move_to(P(780, 290))
        src = source("R. D. Clarke, 1946 · տվյալների սխեմա")
        return {"tl": tl, "tr": tr, "bursts": bursts, "l3": l3, "l0": l0, "plane": plane, "src": src}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        self.add(h["tl"], h["tr"], h["bursts"], h["l3"], h["l0"], h["plane"], h["src"])
        self.src = h["src"]
        self.wait(1 / config.frame_rate)
        waves = [Circle(radius=px(30), stroke_color=PINK, stroke_width=sw(6), fill_opacity=0).move_to(b) for b in h["bursts"]]
        self.play_at(T.word("hook", "3"), LaggedStart(*[AnimationGroup(pop(b, 1.35), FadeIn(w)) for b, w in
                                                       zip(h["bursts"], waves)], lag_ratio=0.3), run_time=0.7, sfx="thud")
        self.play(*[w.animate.scale(3.2).set_stroke(opacity=0) for w in waves], run_time=0.5)
        self.remove(*waves)
        self.play_at(T.word("hook", "Մյուսում"), pop(h["tr"], 1.04), run_time=0.5)
        self.play_at(T.word("hook", "ոչ"), pop(h["l0"], 1.2), run_time=0.5)
        ch = crosshair(120).move_to(h["plane"].get_center())
        qm = label("?", size=120, weight=900, color=PINK).move_to(P(440, 470))
        self.play_at(T.word("hook", "Հատո՞ւկ"), FadeIn(ch, scale=0.3), run_time=0.25)
        self.play(ch.animate.move_to(h["tl"].get_center()), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeIn(qm, scale=0.4), run_time=0.3, rate_func=rate_functions.ease_out_back)
        self.hook_stuff = VGroup(h["tl"], h["tr"], h["bursts"], h["l3"], h["l0"], ch, qm)

    # ---------------------------------------------------------------- target
    def target(self):
        T = self.T
        plane = self.h["plane"]
        path_pts = [P(780, 290), P(640, 340), P(500, 420), P(380, 520), P(300, 640)]
        path = VMobject().set_points_smoothly(path_pts)

        def fly(a0, a1, **kw):
            def upd(m, a):
                m.move_to(path.point_from_proportion(a0 + (a1 - a0) * a))
            return UpdateFromAlphaFunc(plane, upd, rate_func=linear, **kw)

        self.play_at(T.word("target", "Երկրորդ"), FadeOut(self.hook_stuff, shift=DOWN * px(40)),
                     Transform(self.src, source("V-1 · 1944-1945 · Evans & Delaney, 2018 · Shaw & Shaw, 2019 · նկարազարդում")),
                     fly(0, 0.3, run_time=T.word("target", "Լոնդոնին") - T.word("target", "Երկրորդ") - 0.05))
        city = skyline()
        name = label("Լոնդոն", size=56, weight=900).move_to(P(540, 760))
        self.play_at(T.word("target", "Լոնդոնին"), FadeIn(city, shift=UP * px(40)), FadeIn(name),
                     fly(0.3, 0.62, run_time=T.word("target", "ֆաու-1") - T.word("target", "Լոնդոնին") - 0.05))
        tag = pill("V-1", PANEL, INK, size=34, weight=900, line=INK)
        tag.add_updater(lambda m: m.next_to(plane, UP, buff=px(8)))
        self.play_at(T.word("target", "ֆաու-1"), FadeIn(tag), fly(0.62, 0.85, run_time=1.0))

        def fly_out(m, a):
            m.move_to(path.point_from_proportion(0.85 + 0.15 * a))
            m.set_opacity(1 - a)

        self.play(UpdateFromAlphaFunc(plane, fly_out, rate_func=linear), FadeOut(tag), run_time=0.8)
        tag.clear_updaters()
        self.remove(plane, tag)
        # the city as a whole was the target
        aim = crosshair(210).move_to(P(540, 860))
        self.play_at(T.word("target", "միտումնավոր"), FadeIn(aim, scale=1.6), run_time=0.6,
                     rate_func=rate_functions.ease_out_cubic, sfx="thud", sfx_when="end")
        # Londoners saw clusters (an illustration: these dots are uniform random, the point of the whole video)
        frame = RoundedRectangle(width=px(840), height=px(740), corner_radius=px(28), fill_color=PANEL, fill_opacity=1,
                                 stroke_color=INK, stroke_width=SW).move_to(P(540, 720))
        fname = label("Լոնդոն", size=40, weight=900).move_to(P(200, 395), aligned_edge=LEFT)
        ill = pill("նկարազարդում", PANEL, DIM, size=26, weight=750, line=DIM).move_to(P(820, 395))
        rng = np.random.default_rng(SEED)
        pts = [P(150 + 780 * rng.random(), 440 + 620 * rng.random()) for _ in range(95)]
        dots_ = VGroup(*[dot(8, PINK, INK, 2).move_to(p) for p in pts])
        self.play_at(T.word("target", "Լոնդոնցիները"), FadeOut(VGroup(city, name, aim)), FadeIn(frame), FadeIn(fname),
                     FadeIn(ill), run_time=0.5)
        order = rng.permutation(len(dots_))
        self.play(LaggedStart(*[GrowFromCenter(dots_[i]) for i in order], lag_ratio=0.04), run_time=1.3)
        # the three tightest clumps
        P_ = np.array([p[:2] for p in pts])
        dist = np.linalg.norm(P_[:, None, :] - P_[None, :, :], axis=2)
        score = (dist < px(70)).sum(axis=1)
        picks = []
        for i in np.argsort(-score):
            if all(np.linalg.norm(P_[i] - P_[j]) > px(220) for j in picks):
                picks.append(i)
            if len(picks) == 3:
                break
        rings = VGroup(*[DashedVMobject(Circle(radius=px(78), stroke_color=PINK, stroke_width=sw(6)), num_dashes=18)
                         .move_to(pts[i]) for i in picks])
        self.play_at(T.word("target", "կուտակումները"), LaggedStart(*[Create(r) for r in rings], lag_ratio=0.3),
                     run_time=0.8, sfx="ding", sfx_when="end")
        ch = crosshair(90).move_to(P(1250, 640))
        self.play_at(T.word("target", "վայրե՞րն"), ch.animate.move_to(pts[picks[0]]), run_time=0.7,
                     rate_func=rate_functions.ease_out_cubic)
        die = ic("1F3B2", 120).move_to(pts[picks[1]])
        q = label("?", size=110, weight=900, color=PINK).move_to((pts[picks[0]] + pts[picks[1]]) / 2)
        self.play_at(T.word("target", "թե՞"), FadeIn(q, scale=0.4), run_time=0.35)
        self.play_at(T.word("target", "պատահական"), FadeIn(die, scale=0.4), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        self.city = {"frame": frame, "fname": fname, "ill": ill, "dots": dots_, "rings": rings, "ch": ch, "die": die,
                     "q": q}

    # ---------------------------------------------------------------- study: the grid
    def study(self):
        T = self.T
        c = self.city
        south = DashedVMobject(Square(side_length=px(330), stroke_color=INK, stroke_width=sw(6)), num_dashes=36)
        south.move_to(P(540, 905))
        self.play_at(T.word("study", "Հարավային"), Create(south), Transform(self.src, source(
            "R. D. Clarke, 1946 · չափի համեմատություն · տվյալների սխեմա")), run_time=0.5)
        study = Square(side_length=px(N * TILE), stroke_color=INK, stroke_width=SW, fill_color=PANEL, fill_opacity=1)
        study.move_to(P(GX0 + N * TILE / 2, GY0 + N * TILE / 2))
        self.play_at(T.word("study", "ընտրեցին"), FadeOut(VGroup(c["dots"], c["rings"], c["ch"], c["die"], c["q"], c["ill"],
                                                                 c["fname"])),
                     FadeOut(c["frame"]), ReplacementTransform(south, study), run_time=0.55,
                     rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        area = label("144 քառ. կմ", size=72, weight=900).move_to(study)
        self.play_at(T.word("study", "144"), FadeIn(area, scale=0.6), run_time=0.5, rate_func=rate_functions.ease_out_back)
        # 576 squares; each gets its count of hits (Clarke's counts, places shuffled: a data schematic)
        rng = np.random.default_rng(SEED)
        cats = np.repeat(np.arange(6), OBS)
        rng.shuffle(cats)
        self.cats = cats
        tiles = []
        for i in range(N * N):
            sq = Square(side_length=px(TILE - 2), fill_color=PANEL, fill_opacity=1, stroke_color=FAINT,
                        stroke_width=sw(2)).move_to(tile_center(i))
            n = HITS_IN[cats[i]]
            hits = VGroup(*[dot(4.2, PINK).move_to(tile_center(i) + np.array([dx * px(TILE), -dy * px(TILE), 0]))
                            for dx, dy in PATTERNS.get(n, [])])
            tiles.append(VGroup(sq, hits))
        self.tiles = tiles
        rows = [VGroup(*[tiles[r * N + k][0] for k in range(N)]) for r in range(N)]
        top = []
        for t in ("537 հարված", "·", "576 քառակուսի", "·", "կողմը՝ 500 մ"):
            top.append(label(t, size=42, weight=900 if t != "·" else 750, color=INK if t != "·" else DIM))
        line_ = VGroup(*top).arrange(RIGHT, buff=px(16)).move_to(P(540, 226))
        self.top = line_
        self.play_at(T.word("study", "576"), FadeOut(area), LaggedStart(*[FadeIn(r) for r in rows], lag_ratio=0.08),
                     FadeIn(line_[2], shift=DOWN * px(12)), run_time=1.2)
        hit_groups = [t[1] for t in tiles if len(t[1]) > 0]
        order = rng.permutation(len(hit_groups))
        self.play_at(T.word("study", "537"),
                     LaggedStart(*[GrowFromCenter(hit_groups[i]) for i in order], lag_ratio=0.004),
                     FadeIn(line_[0], shift=DOWN * px(12)), FadeIn(line_[1]), run_time=1.4)
        # one square: 500 m a side, the size of a neighbourhood
        k = next(i for i in range(9 * N + 12, N * N) if cats[i] != 0)  # a square with hits, near the middle
        sel = tiles[k][0]
        self.play_at(T.word("study", "Ամեն"), sel.animate.set_fill(YELLOW), run_time=0.4)
        vl = veil(N * TILE + 20, N * TILE + 20, study.get_center(), opacity=0.8)
        big = Square(side_length=px(460), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW)
        big.move_to(P(520, 740)).set_z_index(6)
        start = sel.copy().set_z_index(6)
        self.play_at(T.word("study", "կողմը"), FadeIn(vl), ReplacementTransform(start, big), run_time=0.6,
                     rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        b_top = bracket(big.get_corner(UL), big.get_corner(UR), UP * px(26), "500 մ", 44).set_z_index(6)
        self.play_at(T.word("study", "500"), FadeIn(b_top), FadeIn(line_[3]), FadeIn(line_[4], shift=DOWN * px(12)),
                     run_time=0.5)
        icons = VGroup(ic("1F3E0", 110).move_to(P(410, 640)), ic("1F3E0", 110).move_to(P(620, 840)),
                       ic("1F333", 100).move_to(P(620, 630)), ic("1F333", 100).move_to(P(420, 850)),
                       ic("1F333", 80).move_to(P(700, 730)), ic("1F6B6", 96).move_to(P(510, 745))).set_z_index(7)
        self.play_at(T.word("study", "Երևանի"), LaggedStart(*[FadeIn(m, scale=0.4) for m in icons], lag_ratio=0.15),
                     run_time=0.8, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("study", "երկար"), pop(b_top, 1.08), run_time=0.5)
        b_side = bracket(big.get_corner(UR), big.get_corner(DR), RIGHT * px(26), "500 մ", 44).set_z_index(6)
        self.play_at(T.word("study", "լայն"), FadeIn(b_side), run_time=0.4)
        self.study = study
        self.zoom = {"veil": vl, "big": big, "icons": icons, "b": VGroup(b_top, b_side), "sel": sel}

    # ---------------------------------------------------------------- counts: the squares sort themselves into a histogram
    def fly_to_stacks(self, cat: int, run_time: float, extra=(), cue: float | None = None, lag: float = 0.004,
                      sfx: str | None = None):
        idx = [i for i in range(N * N) if self.cats[i] == cat]
        anims = []
        for j, i in enumerate(idx):
            anims.append(self.tiles[i].animate.scale(15 / (TILE - 2)).move_to(stack_pos(cat, j)))
        if cue is None:
            self.play(LaggedStart(*anims, lag_ratio=lag), *extra, run_time=run_time)
        else:
            self.play_at(cue, LaggedStart(*anims, lag_ratio=lag), *extra, run_time=run_time, sfx=sfx)
        self.stacks[cat] = VGroup(*[self.tiles[i] for i in idx])

    def counts(self):
        T = self.T
        z = self.zoom
        self.stacks = {}
        empty = [self.tiles[i][0] for i in range(N * N) if self.cats[i] == 0]
        self.play_at(T.word("counts", "229"), FadeOut(VGroup(z["icons"], z["b"]), run_time=0.3),
                     z["big"].animate.move_to(z["sel"]).scale(30 / 460), FadeOut(z["veil"]), FadeOut(self.top),
                     z["sel"].animate.set_fill(PANEL), LaggedStart(*[s.animate.set_fill(YELLOW) for s in empty],
                                                                   lag_ratio=0.002), run_time=0.7)
        self.remove(z["big"])
        lab = {}
        for k in range(6):
            lab[k] = VGroup(label(CATS[k], size=40, weight=900).move_to(P(CX[k], BASE_Y + 32)),
                            label(str(OBS[k]), size=40, weight=900).move_to(P(CX[k], stack_top(k) - 28)))
        axis = Line(P(56, BASE_Y + 2), P(1040, BASE_Y + 2), stroke_color=INK, stroke_width=sw(4))
        hits_word = label("հարված", size=26, weight=750, color=DIM).move_to(P(50, BASE_Y + 34))
        s1 = label("229 դատարկ", size=46, weight=900).move_to(P(300, 226))
        s2 = label("35-ը՝ 3 հարվածով", size=46, weight=900).move_to(P(760, 226))
        dotsep = label("·", size=46, weight=750, color=DIM).move_to(P(505, 226))
        self.fly_to_stacks(0, 1.2, extra=(FadeOut(self.study), Create(axis), FadeIn(s1, shift=DOWN * px(12))),
                           cue=T.word("counts", "դատարկ"), sfx="pluck1")
        self.play(FadeIn(lab[0]), FadeIn(hits_word), run_time=0.3)
        three = [self.tiles[i][0] for i in range(N * N) if self.cats[i] == 3]
        self.play_at(T.word("counts", "35"), LaggedStart(*[s.animate.set_fill(YELLOW) for s in three], lag_ratio=0.02),
                     run_time=0.5)
        self.fly_to_stacks(3, 0.8, extra=(FadeIn(dotsep), FadeIn(s2, shift=DOWN * px(12))), cue=T.word("counts", "3", 1),
                           lag=0.02, sfx="pluck2")
        self.play(FadeIn(lab[3]), run_time=0.3)
        # the rest of the squares fill the other four bars
        rest = []
        for cat in (1, 2, 4, 5):
            idx = [i for i in range(N * N) if self.cats[i] == cat]
            for j, i in enumerate(idx):
                rest.append(self.tiles[i].animate.scale(15 / (TILE - 2)).move_to(stack_pos(cat, j)))
            self.stacks[cat] = VGroup(*[self.tiles[i] for i in idx])
        self.play_at(T.word("counts", "Նայի՛ր"), LaggedStart(*rest, lag_ratio=0.002), run_time=1.1, sfx="pluck3")
        self.play(*[FadeIn(lab[k]) for k in (1, 2, 4, 5)], run_time=0.3)
        # which surprises you more? (3 s pause)
        q0 = label("?", size=80, weight=900, color=PINK).move_to(P(CX[0] + 82, stack_top(0) - 32))
        q3 = label("?", size=80, weight=900, color=PINK).move_to(P(CX[3] + 82, stack_top(3) - 32))
        self.play_at(T.word("counts", "ո՞րն"), FadeIn(q0, scale=0.4), FadeIn(q3, scale=0.4), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("counts", "դատարկ", 1), pop(self.stacks[0], 1.05), pop(q0, 1.3), run_time=0.6)
        self.play_at(T.word("counts", "կրկնվող"), pop(self.stacks[3], 1.12), pop(q3, 1.3), run_time=0.6)
        self.wait(0.6)
        for _ in range(2):
            self.play(pop(self.stacks[0], 1.05), pop(q0, 1.3), run_time=0.7)
            self.play(pop(self.stacks[3], 1.12), pop(q3, 1.3), run_time=0.7)
        self.labels, self.axis, self.hits_word = lab, axis, hits_word
        self.counts_top = VGroup(s1, s2, dotsep, q0, q3)

    # ---------------------------------------------------------------- model: Poisson
    def bars(self):
        obs, exp = VGroup(), VGroup()
        for k in range(6):
            h = max(OBS[k] * SCALE, 2.5)
            obs.add(Rectangle(width=px(56), height=px(h), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                              stroke_width=sw(4)).move_to(P(CX[k] - 31, BASE_Y - h / 2)))
            he = max(EXP[k] * SCALE, 2.5)
            exp.add(Rectangle(width=px(56), height=px(he), fill_color=ORANGE, fill_opacity=1, stroke_color=INK,
                              stroke_width=sw(4)).move_to(P(CX[k] + 31, BASE_Y - he / 2)))
        return obs, exp

    def model(self):
        T = self.T
        obs, exp = self.bars()
        self.obs, self.exp = obs, exp
        moved_counts = [self.labels[k][1].animate.move_to(P(CX[k] - 31, BASE_Y - max(OBS[k] * SCALE, 2.5) - 26))
                        for k in range(6)]
        self.play_at(T.word("model", "Հաշվարկի"), FadeOut(self.counts_top),
                     *[ReplacementTransform(self.stacks[k], obs[k]) for k in range(6)], *moved_counts, run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine)
        self.remove(*self.tiles)
        ttl = title("Պուասոնի բաշխում", size=66).move_to(P(540, 222))
        self.play_at(T.word("model", "Պուասոնի"), FadeIn(ttl[0], scale=0.7), Write(ttl[1]), run_time=0.8)
        # a small model: independent hits, the same mean density everywhere
        cell, n = 76, 5
        x0, y0 = 560, 320
        cells = VGroup(*[Square(side_length=px(cell), fill_color=PANEL, fill_opacity=1, stroke_color=FAINT,
                                stroke_width=sw(3)).move_to(P(x0 + cell * (i % n + 0.5), y0 + cell * (i // n + 0.5)))
                         for i in range(n * n)])
        box = Square(side_length=px(cell * n), stroke_color=INK, stroke_width=sw(5), fill_opacity=0).move_to(cells)
        self.play_at(T.word("model", "մոդելում"), FadeIn(cells), Create(box), run_time=0.4)
        rng = np.random.default_rng(SEED + 3)
        spots = [P(x0 + 10 + (cell * n - 20) * rng.random(), y0 + 10 + (cell * n - 20) * rng.random()) for _ in range(25)]
        rain = VGroup(*[dot(9, PINK, INK, 2).move_to(s) for s in spots])
        self.play_at(T.word("model", "հարվածներն"),
                     LaggedStart(*[FadeIn(d, shift=DOWN * px(60), scale=1.6) for d in rain], lag_ratio=0.12),
                     run_time=2.3)
        tint = Square(side_length=px(cell * n), fill_color=MINT, fill_opacity=0.55, stroke_width=0).move_to(cells)
        self.play_at(T.word("model", "նույնն"), FadeIn(tint), run_time=0.5)
        self.play(FadeOut(tint), run_time=0.5)
        # the model's counts: orange bars beside the observed ones
        self.play_at(T.word("model", "դատարկ"), GrowFromEdge(exp[0], DOWN), run_time=0.6)
        self.play_at(T.word("model", "1,"), GrowFromEdge(exp[1], DOWN), run_time=0.5)
        self.play_at(T.word("model", "2"), GrowFromEdge(exp[2], DOWN), run_time=0.5)
        self.play_at(T.word("model", "ավելի"), *[GrowFromEdge(exp[k], DOWN) for k in (3, 4, 5)], run_time=0.5)
        # random does not mean the same number everywhere
        even = [cells[i].get_center() for i in range(n * n)]
        self.play_at(T.word("model", "Պատահականը"), *[d.animate.move_to(e) for d, e in zip(rain, even)], run_time=0.6)
        no = cross_mark(300, PINK, 18).move_to(cells)
        self.play_at(T.word("model", "չի"), Create(no), run_time=0.4)
        self.play_at(T.word("model", "նույն", 1), FadeOut(no), *[d.animate.move_to(s) for d, s in zip(rain, spots)],
                     run_time=0.6)
        self.model_panel = VGroup(cells, box, rain, ttl)

    # ---------------------------------------------------------------- showcase: observed vs model
    def showcase(self):
        T = self.T
        obs, exp = self.obs, self.exp
        scr = label("Դիտվածը և մոդելի կանխատեսումը", size=52, weight=900).move_to(P(540, 226))
        self.play_at(T.word("showcase", "Նայի՛ր"), FadeOut(self.model_panel, shift=UP * px(30)),
                     *[FadeOut(self.labels[k][1]) for k in range(6)], FadeIn(scr, shift=DOWN * px(16)), run_time=0.3)
        pairs = [VGroup(obs[k], exp[k]) for k in range(6)]
        self.play_at(T.word("showcase", "զույգ"), LaggedStart(*[pop(p, 1.06) for p in pairs], lag_ratio=0.15),
                     run_time=0.9)
        sw_w = Square(side_length=px(38), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        sw_o = Square(side_length=px(38), fill_color=ORANGE, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        leg = VGroup(VGroup(sw_w.copy(), label("դիտված", size=44, weight=900)).arrange(RIGHT, buff=px(14)),
                     VGroup(sw_o.copy(), label("մոդել", size=44, weight=900)).arrange(RIGHT, buff=px(14)))
        leg[0].move_to(P(330, 320))
        leg[1].move_to(P(720, 320))
        # the table: observed counts in ink, the model's in orange chips (the legend's colours), big enough for a phone
        row_o = VGroup(*[label(str(OBS[k]), size=46, weight=900).move_to(P(CX[k], ROW_OBS_Y)) for k in range(6)])
        row_e = VGroup(*[pill(EXP_TXT[k], ORANGE, INK, size=42, weight=850).move_to(P(CX[k], ROW_EXP_Y))
                         for k in range(6)])
        for chip_ in row_e:  # snug chips so neighbours keep a gap
            chip_[0].stretch_to_fit_width(chip_[1].width + px(14)).stretch_to_fit_height(chip_[1].height + px(16))
        self.play_at(T.word("showcase", "Սպիտակները"), FadeIn(leg[0], shift=DOWN * px(12)), run_time=0.4)
        self.play_at(T.word("showcase", "դիտված"), LaggedStart(*[FadeIn(m, shift=UP * px(10)) for m in row_o],
                                                               lag_ratio=0.08), *[pop(b, 1.08) for b in obs], run_time=0.7)
        self.play_at(T.word("showcase", "նարնջագույնները"), FadeIn(leg[1], shift=DOWN * px(12)),
                     LaggedStart(*[FadeIn(m, shift=UP * px(10)) for m in row_e], lag_ratio=0.08),
                     *[pop(b, 1.08) for b in exp], run_time=0.8)
        checks = VGroup()
        for k in range(6):
            top = BASE_Y - max(OBS[k], EXP[k]) * SCALE
            checks.add(check_mark(44, TEAL, 11).move_to(P(CX[k], top - 34)))
        self.play_at(T.word("showcase", "մոտ"), LaggedStart(*[Create(c) for c in checks], lag_ratio=0.12), run_time=0.8,
                     sfx="chime", sfx_when="end")
        self.play_at(T.word("showcase", "դատարկ"), pop(exp[0], 1.08), run_time=0.5)
        self.play_at(T.word("showcase", "բազմակի"), LaggedStart(*[pop(exp[k], 1.25) for k in (2, 3, 4, 5)],
                                                                lag_ratio=0.15), run_time=0.7)
        # compare 0 and 3 (6 s pause): highlight their category marks and frame their columns
        marks, frames = VGroup(), VGroup()
        for k in (0, 3):
            hl = RoundedRectangle(width=px(64), height=px(54), corner_radius=px(14), fill_color=YELLOW, fill_opacity=1,
                                  stroke_width=0).move_to(self.labels[k][0]).set_z_index(-1)
            marks.add(hl)
            top = BASE_Y - max(OBS[k], EXP[k]) * SCALE - 70
            fr = RoundedRectangle(width=px(162), height=px(ROW_EXP_Y + 36 - top), corner_radius=px(18), stroke_color=INK,
                                  stroke_width=sw(6), fill_opacity=0).move_to(P(CX[k], (top + ROW_EXP_Y + 36) / 2))
            frames.add(fr)
        self.play_at(T.word("showcase", "0"), GrowFromCenter(marks[0]), Create(frames[0]), run_time=0.5)
        self.play_at(T.word("showcase", "3"), GrowFromCenter(marks[1]), Create(frames[1]), run_time=0.5,
                     sfx="ding", sfx_when="end")
        self.chart = VGroup(obs, exp, self.axis, self.hits_word, *[self.labels[k][0] for k in range(6)], row_o, row_e,
                            marks, checks)
        self.legend, self.frames, self.scr = leg, frames, scr

    # ---------------------------------------------------------------- doubt: all of London?
    def doubt(self):
        T = self.T
        chart = self.chart
        box = RoundedRectangle(width=px(330), height=px(250), corner_radius=px(16), fill_color=PANEL, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(5)).move_to(P(540, 865))
        sq = RoundedRectangle(width=px(720), height=px(720), corner_radius=px(28), fill_color=PANEL, fill_opacity=1,
                              stroke_color=INK, stroke_width=SW).move_to(P(540, 660))
        whole = label("ամբողջ Լոնդոն", size=44, weight=900).move_to(P(540, 252))
        sq.set_z_index(-3)
        box.set_z_index(-2)  # under the mini chart (its yellow marks sit at z -1)
        # zoomed out: the chart shrinks into its southern corner and the whole city fills with impacts, denser to
        # the south (Shaw & Shaw, qualitative: an illustration with no numbers or real places)
        rng = np.random.default_rng(SEED + 7)
        pts = []
        while len(pts) < 190:
            x, y = 200 + 680 * rng.random(), 320 + 680 * rng.random()
            if rng.random() < 0.08 + 0.92 * (y - 320) / 680 and not (360 < x < 720 and 725 < y < 1005):
                pts.append((x, y))
        pts.sort(key=lambda q: q[1])  # north to south
        sdots = VGroup(*[dot(7, PINK, INK, 1.5).move_to(P(x, y)) for x, y in pts])
        tag = pill("սխեմա", PANEL, DIM, size=28, weight=750, line=DIM).move_to(P(820, 345))
        north = label("հյուսիս", size=34, weight=800, color=DIM).move_to(P(330, 345))
        south = label("հարավ", size=42, weight=900).move_to(P(540, 1060))
        mini = chart.copy()
        self.add(chart)  # gathers the bars from any group they were animated in, so remove() takes them all
        self.remove(chart)
        self.add(mini)
        small = chart.copy().scale(0.3).move_to(box.get_center() + UP * px(4))
        for sub in small.family_members_with_points():  # thin lines in the inset, as if seen from farther away
            sub.set_stroke(width=sub.get_stroke_width() * 0.45)
        order = rng.permutation(len(sdots))
        self.play_at(T.word("doubt", "Բայց"), FadeOut(VGroup(self.scr, self.legend, self.frames), run_time=0.3),
                     Transform(self.src, source("R. D. Clarke, 1946 · Shaw & Shaw, 2019 · սխեմա")),
                     FadeIn(sq, scale=0.45), FadeIn(box), Transform(mini, small), FadeIn(tag), FadeIn(north),
                     LaggedStart(*[FadeIn(sdots[i], scale=0.3) for i in order], lag_ratio=0.004), run_time=0.9,
                     rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        self.play_at(T.word("doubt", "Լոնդոնի"), FadeIn(whole, shift=DOWN * px(12)), run_time=0.4)
        self.play_at(T.word("doubt", "Ոչ"), pop(box, 1.12), pop(mini, 1.12), run_time=0.5)
        # the wider study: a sweep from north to south shows the density growing
        self.play_at(T.word("doubt", "ուսումնասիրությունը"),
                     LaggedStart(*[pop(d, 1.8) for d in sdots], lag_ratio=0.006), run_time=0.85)
        arr = Arrow(P(950, 380), P(950, 980), buff=0, stroke_color=PINK, stroke_width=sw(10),
                    max_tip_length_to_length_ratio=0.08)
        self.play_at(T.word("doubt", "հարավում"), FadeIn(south, shift=DOWN * px(14)), GrowArrow(arr), run_time=0.6)
        self.play_at(T.word("doubt", "խտություն"), pop(arr, 1.08), run_time=0.5)
        # back inside the selected area: the local fit
        full = chart.copy()
        sel_t = label("ընտրված տարածք", size=50, weight=900).move_to(P(540, 226))
        self.play_at(T.word("doubt", "սյուներն"), FadeOut(VGroup(sq, sdots, tag, north, south, arr, whole, box)),
                     ReplacementTransform(mini, full), run_time=0.8, rate_func=rate_functions.ease_in_out_sine,
                     sfx="whoosh", sfx_when="mid")
        self.play_at(T.word("doubt", "ընտրված"), FadeIn(sel_t, shift=DOWN * px(12)), run_time=0.4)
        chip = VGroup(Square(side_length=px(30), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)),
                      label("կողմը՝ 500 մ", size=36, weight=850)).arrange(RIGHT, buff=px(12)).move_to(P(540, 310))
        self.play_at(T.word("doubt", "չափի"), FadeIn(chip, shift=DOWN * px(10)), run_time=0.4)
        ok = check_mark(80, TEAL, 16).next_to(sel_t, LEFT, buff=px(22))
        obs, exp = full[0], full[1]
        self.play_at(T.word("doubt", "մոտ"), Create(ok), LaggedStart(*[pop(VGroup(obs[k], exp[k]), 1.06) for k in range(6)],
                                                                     lag_ratio=0.1), run_time=0.8, sfx="ding")
        self.play_at(T.word("doubt", "կուտակումների"),
                     LaggedStart(*[pop(VGroup(obs[k], exp[k]), 1.3) for k in (3, 4, 5)], lag_ratio=0.2), run_time=0.7)
        self.full, self.doubt_top = full, VGroup(sel_t, chip, ok)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        full = self.full
        l1 = label("Կուտակումը դեռ հատուկ", size=62, weight=900).move_to(P(540, 222))
        l2 = label("պատճառի ապացույց չէ", size=62, weight=900).move_to(P(540, 312))
        dim = VGroup(*[veil(160, 700, P(CX[k], 785), opacity=0.72) for k in (1, 2, 4, 5)])
        self.play_at(T.word("takeaway", "Կուտակումը"), FadeOut(self.doubt_top, shift=UP * px(20)),
                     FadeIn(l1, shift=UP * px(14)), FadeIn(dim), run_time=0.5)
        self.play_at(T.word("takeaway", "պատճառի"), FadeIn(l2, shift=UP * px(14)), run_time=0.4)
        hl = Rectangle(width=l2.width + px(26), height=l2.height + px(20), fill_color=MINT, fill_opacity=1,
                       stroke_width=0).move_to(l2).set_z_index(-1)
        self.play_at(T.word("takeaway", "ապացույց"), GrowFromEdge(hl, LEFT), run_time=0.5)
        # back to the first frame for the loop, while Remotion plays the end card over it
        h = self.hook_frame()
        first = VGroup(h["tl"], h["tr"], h["bursts"], h["l3"], h["l0"], h["plane"], h["src"])
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(full, l1, l2, hl, dim, self.src)), FadeIn(first), run_time=0.8)

    BEATS = ["hook", "target", "study", "counts", "model", "showcase", "doubt", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
