"""Short «Երկու փամփուշտ»: a revolver with two bullets side by side; spin again, or leave it? (standalone_videos/revolver/PLAN.md)

Upright, 1080x1920. Silent draft and final, from animations/ (the full render on Google Cloud, about 5000 frames at 60 fps):
    python tools/non_essential/draft_narration.py narration/revolver.hy.json
    NARRATION_DRAFT=1 python tools/split_render.py scenes/revolver_narrated.py RevolverNarrated --jobs 4 --quality d
    NARRATION_DRAFT=1 python tools/non_essential/layout_check.py scenes/revolver_narrated.py RevolverNarrated --quality d

The drum: slot i lies at the angle 90 - 60 i + turn, so slot i is at the hammer when turn = 60 i, and one more chamber is turn + 60.
Slots 0 to 3 are the empty chambers 1 to 4, slots 4 and 5 hold the bullets.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

from manim import (  # noqa: E402
    BOLD, DOWN, ORIGIN, RIGHT, Arc, Circle, FadeIn, FadeOut, LineJointType, MathTex, RoundedRectangle, Text, VGroup, VMobject, config,
    interpolate_color, ManimColor,
)

from _short import BG, BLUE, CX, FONT, INK, MUTED, ORANGE, U, Box, P, ShortScene, To, ease_out, linear  # noqa: E402

HOLE, COVER, STEEL = "#0f151d", "#3b4857", "#263241"          # inside of a chamber, its cover, the body: between BG and MUTED
RING, HOLE_R, BULLET_R = 0.60, 0.215, 0.175                   # in radii of the drum
EMPTY, LOADED = range(4), (4, 5)
TOP = 215                                                     # the line above the drum


def words(text, size, color=INK, weight=BOLD):
    return Text(text, font=FONT, font_size=size, color=color, weight=weight)


def bold(tex, size, color=ORANGE):
    """A formula with thicker strokes: thin ones get lost on a phone."""
    return MathTex(tex, font_size=size, color=color).set_stroke(color, 1.6)


def _circle(r, n=8):
    return Circle(radius=r).points.copy()


def _body():
    """The outline of the drum: a circle with a flute between every two chambers."""
    a = np.linspace(0, 2 * np.pi, 361)
    off = (np.degrees(a) - 60 * np.round(np.degrees(a) / 60)) / 60                    # 0 between two chambers of an unturned drum
    r = 1 - 0.10 * np.exp(-(off / 0.17) ** 2)
    m = VMobject()
    m.set_points_as_corners(np.stack([r * np.cos(a), r * np.sin(a), 0 * a], axis=1))
    return m.points.copy()


BODY, HOLE_P, BULLET_P, PRIMER_P = _body(), _circle(HOLE_R), _circle(BULLET_R), _circle(0.062)


class Drum(VGroup):
    """The drum from the front with its hammer sign. All numbers are in `v`; the points follow them every frame."""

    def __init__(self, x=540, y=700, r=315, turn=0.0, cover=0.0, bullets=1.0, numbers=0.0, op=1.0):
        super().__init__()
        self.v = Box(x=float(x), y=float(y), r=float(r), turn=float(turn), op=op, lift=1.0, hammer=1.0, shake=0.0,
                     cover=[cover] * 6, blue=[0.0] * 6, hot=[0.0] * 6, dim=[0.0] * 6, number=[numbers] * 4,
                     q=0.0, b_op=[bullets] * 2, b_out=[0.0] * 2, tie=0.0, arc=0.0, run=-1.0)
        self.body = VMobject(fill_color=STEEL, fill_opacity=1, stroke_color=INK, stroke_width=4)
        self.axis = VMobject(fill_color=HOLE, fill_opacity=1, stroke_color=MUTED, stroke_width=3)
        self.holes = VGroup(*[VMobject(fill_color=HOLE, fill_opacity=1, stroke_color=MUTED) for _ in range(6)])
        self.bullets = VGroup(*[VGroup(VMobject(fill_color=ORANGE, stroke_color=BG), VMobject(fill_color=BG, stroke_color=ORANGE))
                                for _ in range(2)])
        self.covers = VGroup(*[VMobject(fill_color=COVER, stroke_color=MUTED) for _ in range(6)])
        self.rings = VGroup(*[VMobject(fill_opacity=0) for _ in range(12)])                       # a line and a wide soft one
        self.nums = VGroup(*[MathTex(str(k + 1), font_size=66, color=INK).set_stroke(INK, 1.6) for k in range(4)])
        self.mark = words("?", 66, ORANGE)
        self.tie = VMobject(stroke_color=ORANGE, fill_opacity=0)
        self.arc = VMobject(stroke_color=BLUE, fill_opacity=0)
        self.dot = VMobject(fill_color=BLUE, stroke_width=0)
        self.hammer = VMobject(fill_color=INK, stroke_color=BG, joint_type=LineJointType.ROUND)
        self.add(self.body, self.axis, self.holes, self.bullets, self.covers, self.rings, self.nums, self.mark, self.tie, self.arc,
                 self.dot, self.hammer)
        self.num_ref = [m.copy().move_to(ORIGIN) for m in self.nums]
        self.mark_ref = self.mark.copy().move_to(ORIGIN)
        self.layout_ok = True                                 # numbers and marks lie on their chambers on purpose
        self.redraw()
        self.add_updater(lambda m: m.redraw())

    def angle(self, slot):
        return np.radians(90 - 60 * slot + self.v.turn)

    def at(self, slot, rad=RING):
        """The point of a slot (or of any angle between two slots) in scene units."""
        a = self.angle(slot)
        return self.c + self.R * rad * np.array([np.cos(a), np.sin(a), 0.0])

    def redraw(self):
        v = self.v
        self.c, self.R = P(v.x + 7 * v.shake, v.y), v.r * U
        c, R, op = self.c, self.R, v.op
        a = np.radians(v.turn)
        rot = np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]])
        w = v.r / 315                                         # lines thinner on a small drum
        self.body.points = c + R * BODY @ rot
        self.body.set_fill(opacity=op).set_stroke(width=5 * w, opacity=op)
        self.axis.points = c + R * _scaled(PRIMER_P, 1.9)
        self.axis.set_fill(opacity=op).set_stroke(width=4 * w, opacity=op)
        for i in range(6):
            p = self.at(i)
            faint = op * (1 - 0.7 * v.dim[i])
            self.holes[i].points = p + R * HOLE_P
            self.holes[i].set_fill(opacity=op).set_stroke(width=4 * w, opacity=faint)
            self.covers[i].points = p + R * HOLE_P
            self.covers[i].set_fill(opacity=op * v.cover[i]).set_stroke(width=4 * w, opacity=op * v.cover[i])
            col, k = (BLUE, v.blue[i]) if v.blue[i] >= v.hot[i] else (ORANGE, v.hot[i])
            for j, (width, o) in enumerate(((9 * w, 1.0), (26 * w, 0.22))):
                m = self.rings[2 * i + j]
                m.points = p + R * HOLE_P * (1.0 if j == 0 else 1.04)
                m.set_stroke(color=col, width=width, opacity=op * k * o)
        for b, slot in enumerate(LOADED):
            out = v.b_out[b]                                  # 0 in its chamber, 1 far outside the drum
            p, o = self.at(slot, RING + 1.05 * out), op * v.b_op[b] * (1 - 0.7 * v.dim[slot])
            disc, primer = self.bullets[b]
            disc.points, primer.points = p + R * BULLET_P, p + R * PRIMER_P
            disc.set_fill(opacity=o).set_stroke(width=3 * w, opacity=o)
            primer.set_fill(opacity=0.55 * o).set_stroke(color=BG, width=3 * w, opacity=o)
        for k, m in enumerate(self.nums):
            _place(m, self.num_ref[k], self.at(k), R / 2.4)
            m.set_fill(opacity=op * v.number[k]).set_stroke(width=1.8 * w, opacity=op * v.number[k])
        _place(self.mark, self.mark_ref, c + R * RING * np.array([0, 1.0, 0]), R / 2.4)
        self.mark.set_fill(opacity=op * v.q)
        self._arc(self.tie, 3.75, 5.25, 1.14, v.tie, 9 * w)
        self._arc(self.arc, 0.0, 3.0, 1.11, v.arc, 11 * w)
        self.dot.points = (self.at(max(v.run, 0.0), 1.11)) + R * _scaled(PRIMER_P, 1.35)
        self.dot.set_fill(color=INK, opacity=op if v.run >= 0 else 0.0)
        tip = c + R * np.array([0, 1.02 + 0.14 * v.lift, 0])
        s = R * 0.105
        self.hammer.set_points_as_corners([tip, tip + s * np.array([0.95, 1.75, 0]), tip + s * np.array([0.7, 2.15, 0]),
                                           tip + s * np.array([-0.7, 2.15, 0]), tip + s * np.array([-0.95, 1.75, 0]), tip])
        self.hammer.set_fill(opacity=op * v.hammer).set_stroke(width=2 * w, opacity=op * v.hammer)
        return self

    def _arc(self, m, s0, s1, rad, part, width):
        """An arc outside the drum from slot s0 to s1, drawn up to `part`."""
        s = np.linspace(s0, s0 + (s1 - s0) * max(part, 1e-3), 40)
        m.set_points_smoothly([self.at(k, rad) for k in s])
        m.set_stroke(width=width, opacity=self.v.op * min(1.0, 4 * part))


def _scaled(points, k):
    return points * k


def _place(m, ref, where, scale):
    for a, b in zip(m.family_members_with_points(), ref.family_members_with_points()):
        a.points = b.points * scale + where


class Card(VGroup):
    """One of the two choices: its name, «վտանգը» and the number, first a question mark."""
    W, H = 372, 208

    def __init__(self, name, x, num, den):
        super().__init__()
        self.frame = RoundedRectangle(width=self.W * U, height=self.H * U, corner_radius=0.2, stroke_color=MUTED, stroke_width=4,
                                      fill_color=STEEL, fill_opacity=1).move_to(P(x, 1182))
        self.name = words(name, 40).move_to(P(x, 1125))
        self.word = words("վտանգը՝", 32, MUTED, "NORMAL")
        self.ask = words("?", 54, ORANGE)
        self.value = bold(rf"\frac{{{num}}}{{{den}}}", 40)
        row = VGroup(self.word, self.value).arrange(RIGHT, buff=0.24).move_to(P(x, 1225))
        self.ask.move_to(self.value)
        self.value.set_opacity(0).set_stroke(opacity=0)
        self.add(self.frame, self.name, row, self.ask)
        self.layout_ok = True

    def reveal(self):
        return [self.ask.animate.set_opacity(0), self.value.animate.set_opacity(1)]

    def hide(self):
        return [self.ask.animate.set_opacity(1), self.value.animate.set_opacity(0)]

    def light(self, color=INK, width=8):
        return self.frame.animate.set_stroke(color, width)

    def lit(self, color, width, k):
        """For card.animate.lit(...): frame and size in one animation; two on the same card would overwrite each other."""
        self.scale(k)
        self.frame.set_stroke(color, width)
        return self


class RevolverNarrated(ShortScene):
    NARRATION_DIR = Path(__file__).resolve().parents[1] / "media" / "narration" / "revolver"

    def head(self, text, size=50):
        m = words(text, size)
        if m.width > 800 * U:
            m.scale_to_fit_width(800 * U)
        return m.move_to(P(CX, TOP))

    def hit(self, drum, t=0.12):
        """The hammer falls: click, a short shake, «Չխկ»."""
        v = drum.v
        self.go((v, "lift", 0.0), t=t, rate=lambda a: a * a)
        self.click()
        pop = words("Չխկ", 46, INK).move_to(P(v.x + 150, v.y - v.r - 44))
        pop.layout_ok = True
        self.add(pop)
        self.go((v, "shake", 1.0), t=0.05, rate=linear)
        self.go((v, "shake", -0.6), t=0.06, rate=linear)
        self.go((v, "shake", 0.0), t=0.09, rate=linear)
        return pop

    def next_chamber(self, drum, t=0.5):
        self.ticks(0.55 * t)
        self.go((drum.v, "turn", drum.v.turn + 60), (drum.v, "lift", 1.0), t=t)

    def construct(self):
        self.opening()
        self.setup_beat()
        self.ask()
        self.spin_again()
        self.leave_it()
        self.steps()
        self.idea()
        self.yours()

    # ------------------------------------------------------------ the question
    def opening(self):
        """The whole story in the owner's words (review of 30 December); the picture follows them one by one."""
        self.title = self.head("Պտտե՞լ, թե՞ թողնել", 64)
        d = self.drum = Drum(turn=52)                          # the first frame shows what it is about: two bullets
        v = d.v
        v.hot = [0, 0, 0, 0, 1.0, 1.0]
        self.add(self.title, d)
        self.wait(0.1)
        self.beat("hook")
        self.ticks(1.2)
        self.go((v, "turn", 0.0), (v, "hot", 4, 0.3), (v, "hot", 5, 0.3), t=self.phrase_time("Երկու փամփուշտ") - 0.25)
        self.go((v, "tie", 1.0), (v, "hot", 4, 1.0), (v, "hot", 5, 1.0), t=0.55)
        self.until_phrase("թմբուկը պտտում են")
        self.ticks(0.1, 0.18, 0.25)
        self.go((v, "turn", 180.0), (v, "tie", 0.0), (v, "hot", 4, 0.0), (v, "hot", 5, 0.0), *[(v, "cover", i, 1.0) for i in range(6)],
                t=0.3, rate=lambda a: a ** 1.6)
        v.turn = -390.0                                        # covered, the drum looks the same after every 60 degrees: nobody can follow the bullets
        self.ticks(0.04, 0.1, 0.17, 0.25, 0.36, 0.52)
        self.go((v, "turn", 0.0), t=max(0.65, self.phrase_time("կրակում") - (self.renderer.time - self._t0) - 0.3), rate=ease_out)
        self.until_phrase("կրակում", lead=0.12)
        pop = self.hit(d)
        self.until_phrase("և էս անգամ")
        self.go((v, "cover", 0, 0.0), (v, "blue", 0, 1.0), t=0.3)
        self.left, self.right = Card("Պտտել", 334, 1, 3), Card("Թողնել", 746, 1, 4)
        self.until_phrase("Հիմա ունեք")
        self.go((v, "lift", 1.0), t=0.35, anims=[FadeOut(pop)])
        self.until_phrase("նորից պտտել")
        self.play(FadeIn(self.left, shift=0.3 * RIGHT), run_time=0.5)
        self.until_phrase("թե՞ թողնել")
        self.play(FadeIn(self.right, shift=-0.3 * RIGHT), run_time=0.5)
        self.finish_beat()

    def setup_beat(self):
        v = self.drum.v
        self.beat("setup")
        self.until_phrase("վեց բնիկ")
        for i in range(6):
            self.go((v, "blue", i, 1.0), *([(v, "blue", i - 1, 0.0)] if i else []), t=0.13)
        self.go((v, "blue", 5, 0.0), (v, "blue", 0, 1.0), t=0.2)
        self.until_phrase("շրջվում է")
        self.ticks(0.35)
        self.go((v, "turn", 60.0), (v, "blue", 0, 0.35), (v, "q", 1.0), t=0.7)
        self.finish_beat()

    def ask(self):
        v = self.drum.v
        self.beat("ask")
        self.until_phrase("վտանգն")
        self.play(self.left.animate.lit(INK, 6, 1.04), self.right.animate.lit(INK, 6, 1.04), run_time=0.3)
        self.play(self.left.animate.lit(MUTED, 4, 1 / 1.04), self.right.animate.lit(MUTED, 4, 1 / 1.04), run_time=0.3)
        self.finish_beat()
        gap = np.radians(15)                                   # open at the hammer
        ring = Arc(radius=(v.r + 38) * U, start_angle=np.pi / 2 - gap, angle=-2 * np.pi + 2 * gap, color=ORANGE, stroke_width=11, arc_center=P(v.x, v.y))
        back = ring.copy().set_stroke(MUTED, 11, 0.35)
        ring.layout_ok = back.layout_ok = True
        box = Box(part=1.0)
        full = ring.copy()
        ring.add_updater(lambda m: m.pointwise_become_partial(full, 1 - max(box.part, 1e-3), 1))
        self.play(FadeIn(back), FadeIn(ring), run_time=0.2)
        self.go((box, "part", 0.0), t=3.8, rate=linear)
        self.remove(ring)
        self.play(FadeOut(back), run_time=0.2)

    # ------------------------------------------------------------ the answer
    def spin_again(self):
        v = self.drum.v
        self.beat("spin")
        self.ticks(0.1, 0.2, 0.32, 0.48)                       # which card is better comes only after both numbers
        self.go((v, "turn", 420.0), (v, "q", 0.0), (v, "blue", 0, 0.0), (v, "cover", 0, 1.0), t=0.7, anims=[FadeOut(self.title), self.left.light(INK)])
        self.go(*[(v, "cover", i, 0.0) for i in range(6)], (v, "turn", 440.0), t=0.35)
        self.until_phrase("վեց հավասարահավանական")
        self.go(*[(v, "blue", i, 0.9) for i in EMPTY], *[(v, "hot", i, 0.55) for i in LOADED], (v, "turn", 455.0), t=0.5)
        self.until_phrase("երկուսը փամփուշտ")
        self.go(*[(v, "blue", i, 0.0) for i in EMPTY], *[(v, "hot", i, 1.0) for i in LOADED], (v, "turn", 468.0), t=0.45)
        frac = VGroup(bold(r"\frac{2}{6}", 52), bold("=", 52), bold(r"\frac{1}{3}", 52)).arrange(RIGHT, buff=0.2).move_to(P(CX, TOP - 20))
        self.until_phrase("երկու վեցերորդ")
        self.play(FadeIn(frac[0], shift=0.2 * DOWN), run_time=0.4)
        self.until_phrase("մեկ երրորդ")
        self.play(FadeIn(frac[1:]), *self.left.reveal(), run_time=0.45)
        self.finish_beat()
        self.frac = frac

    def leave_it(self):
        d, v = self.drum, self.drum.v
        self.beat("click")
        self.play(FadeOut(self.frac), self.left.light(MUTED, 4), self.right.light(INK), run_time=0.35)
        self.go((v, "turn", 420.0), *[(v, "hot", i, 0.0) for i in LOADED], (v, "lift", 0.0), t=0.6)
        v.turn = 60.0                                          # the same position as 420: chamber 2 at the hammer
        self.until_phrase("կունենանք հավելյալ")                       # the click that was heard, not a new one: no sound, the hammer already lies
        pop = words("Չխկ", 46, INK).move_to(P(v.x + 150, v.y - v.r - 44))
        pop.layout_ok = True
        self.go((v, "blue", 1, 1.0), t=0.35, anims=[FadeIn(pop, scale=1.5)])
        self.until_phrase("առաջին բնիկը դատարկ")
        self.go(*[(v, "dim", i, 1.0) for i in LOADED], t=0.5)
        self.until_phrase("Համարակալենք")
        self.go((v, "blue", 1, 0.0), (v, "turn", 0.0), t=0.6, anims=[FadeOut(pop)])
        t0, n = self.phrase_time("չորս դատարկ"), self.phrase_time("ըստ հերթականության")
        for k in EMPTY:
            self.until_time(t0 + (n - t0) * k / 4)
            self.go((v, "number", k, 1.0), (v, "blue", k, 0.8), t=0.28)
        self.until_phrase("Առաջին կրակոցը կարող էր")
        self.minis = [Drum(turn=0, numbers=1.0) for _ in EMPTY]
        for m in self.minis:
            m.v.dim, m.v.lift, m.v.blue = [0, 0, 0, 0, 1.0, 1.0], v.lift, [0.8] * 4 + [0.0] * 2
        self.add(*self.minis)
        self.remove(d)
        places = [(334, 470), (746, 470), (334, 858), (746, 858)]
        moves = []
        for k, (m, (x, y)) in enumerate(zip(self.minis, places)):
            w = m.v
            moves += [(w, "x", float(x)), (w, "y", float(y)), (w, "r", 141.0), (w, "turn", 60.0 * k),
                      *[(w, "blue", i, 1.0 if i == k else 0.0) for i in EMPTY], *[(w, "dim", i, 0.0) for i in LOADED]]
        self.go(*moves, t=1.2)
        self.until_phrase("դրանցից ցանկացածում")
        self.cases = self.head("Չորս հավասարահավանական դեպք", 34)
        self.play(FadeIn(self.cases), run_time=0.4)
        self.finish_beat()

    def steps(self):
        self.beat("steps")
        cues = [("Մեկից հետո", "դատարկ։ Երկուսից"), ("Երկուսից հետո", "երեքը, երեքից"), ("երեքից հետո", "չորսը. նույնպես"), ("Միայն չորսից", "փամփուշտը։ Չորս")]
        self.frames = []
        for k, (start, end) in enumerate(cues):
            v = self.minis[k].v
            self.until_phrase(start)
            t = float(np.clip(self.phrase_time(end) - (self.renderer.time - self._t0) - 0.1, 0.45, 1.0))
            self.ticks(0.5 * t)
            self.go((v, "turn", 60.0 * (k + 1)), (v, "blue", k, 0.0), (v, "lift", 1.0), t=t)
            col, slot = (BLUE, k + 1) if k < 3 else (ORANGE, 4)
            f = RoundedRectangle(width=386 * U, height=370 * U, corner_radius=0.22, stroke_color=col, stroke_width=7).move_to(P(v.x, v.y - 14))
            f.layout_ok = True
            self.frames.append(f)
            self.go((v, "blue" if k < 3 else "hot", slot, 1.0), t=0.3, anims=[FadeIn(f)])
        self.until_phrase("Չորս դեպքից մեկը")
        self.play(*[f.animate.set_stroke(opacity=0.35) for f in self.frames[:3]], self.frames[3].animate.set_stroke(width=14), run_time=0.4)
        self.until_phrase("մեկ քառորդ")
        self.play(*self.right.reveal(), run_time=0.45)
        self.finish_beat()

    def idea(self):
        self.beat("idea")
        d = self.drum
        d.v.turn, d.v.dim, d.v.blue, d.v.number, d.v.lift = 0.0, [0.0] * 6, [0.0] * 6, [1.0] * 4, 1.0
        self.play(FadeOut(self.cases), run_time=0.2)
        less = VGroup(bold(r"\frac{1}{4}", 52), bold("<", 52, INK), bold(r"\frac{1}{3}", 52)).arrange(RIGHT, buff=0.22).move_to(P(CX, TOP - 32))
        less.layout_ok = True
        self.until_phrase("ավելի լավ է")
        self.play(FadeIn(less, shift=0.2 * DOWN), self.right.animate.lit(BLUE, 9, 1.05), run_time=0.4)
        self.play(self.right.animate.lit(BLUE, 8, 1 / 1.05), run_time=0.3)
        self.less = less
        self.until_phrase("Դատարկ բնիկներն")
        self.go(*[(m.v, "op", 0.0) for m in self.minis[1:]], t=0.3, anims=[FadeOut(f) for f in self.frames])
        m = self.minis[0]
        self.go((m.v, "x", d.v.x), (m.v, "y", d.v.y), (m.v, "r", d.v.r), (m.v, "turn", 0.0), *[(m.v, "blue", i, 0.0) for i in EMPTY], t=0.6)
        self.add(d)
        self.remove(*self.minis)
        self.until_phrase("կողք կողքի են")
        self.go((d.v, "arc", 1.0), *[(d.v, "blue", i, 0.8) for i in EMPTY], t=0.8)
        self.until_phrase("դատարկից հետո")
        d.v.run = 0.0
        self.go((d.v, "run", 3.0), t=1.9, rate=lambda a: (np.floor(3 * a) + min(1.0, 1.7 * (3 * a % 1))) / 3 if a < 1 else 1.0)
        self.finish_beat()

    # ------------------------------------------------------------ for the comments
    def yours(self):
        d, v = self.drum, self.drum.v
        self.beat("yours")
        v.run = -1.0
        self.go((v, "arc", 0.0), *[(v, "blue", i, 0.0) for i in EMPTY], *[(v, "number", k, 0.0) for k in EMPTY], t=0.35,
                anims=[FadeOut(self.less), *self.left.hide(), *self.right.hide(), self.right.light(MUTED, 4)])
        self.until_phrase("երկու փամփուշտը")
        self.go((v, "b_out", 0, 0.62), (v, "b_out", 1, 0.62), (v, "hot", 4, 0.0), t=0.45)
        self.go(*[(v, "cover", i, 1.0) for i in range(6)], t=0.3)    # covered first: where they go stays open
        rnd = self.head("Պատահական բնիկներում", 42).set_color(ORANGE)
        self.until_phrase("պատահական բնիկներում")
        self.ticks(0.1, 0.2, 0.31, 0.44, 0.6)
        self.go((v, "turn", 420.0), (v, "b_op", 0, 0.0), (v, "b_op", 1, 0.0), (v, "b_out", 0, 0.1), (v, "b_out", 1, 0.1), t=0.9, anims=[FadeIn(rnd)])
        v.turn = 0.0
        self.until_phrase("առաջին կրակոցը", lead=0.12)
        pop = self.hit(d)
        self.until_phrase("նորից դատարկ")
        self.go((v, "cover", 0, 0.0), (v, "blue", 0, 1.0), t=0.25)
        self.ticks(0.3)
        self.go((v, "turn", 60.0), (v, "lift", 1.0), (v, "blue", 0, 0.35), (v, "q", 1.0), t=0.55, anims=[FadeOut(pop)])
        for phrase, card in (("Պտտե՞լ", self.left), ("թե՞ թողնել", self.right)):
            self.until_phrase(phrase)
            self.play(card.animate.lit(ORANGE, 9, 1.05), run_time=0.3)
            self.play(card.animate.lit(INK, 5, 1 / 1.05), run_time=0.25)
        self.until_phrase("Պատասխանը գրեք")
        say = VGroup(words("Պատասխանը գրեք", 38), words("մեկնաբանություններում", 38, ORANGE)).arrange(DOWN, buff=0.14).move_to(P(CX, TOP - 20))
        self.play(FadeOut(rnd), run_time=0.2)
        self.play(FadeIn(say, shift=0.2 * DOWN), run_time=0.35)
        while self._beat_end + 1.3 - self.renderer.time > 1.6:                 # the two choices go on asking
            for card in (self.left, self.right):
                self.play(card.animate.lit(ORANGE, 9, 1.05), run_time=0.4)
                self.play(card.animate.lit(INK, 5, 1 / 1.05), run_time=0.4)
        self.finish_beat()
        self.wait(1.3)

    # ------------------------------------------------------------ time
    def phrase_time(self, phrase):
        """Seconds from the start of the beat until the phrase."""
        return self.spoken(phrase)

    def until_time(self, seconds, lead=0.2):
        rest = self._t0 + seconds - lead - self.renderer.time
        if rest > 1 / config.frame_rate:
            self.wait(rest)
