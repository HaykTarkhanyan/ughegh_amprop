"""Mama words Short (03_shorts/mama_words): why "mama" sounds alike in unrelated languages. Three «մամա» bubbles (Swahili, Chinese, Russian) that are not related; a baby's face whose mouth opens and closes (the easiest move), «մ» through the nose and «ա» with the mouth open; babbling at about 7 months; a mother who takes «մամա» as her name; Jakobson's nasal-murmur hypothesis; Murdock's 1072 words as two bars (55% and 15%); the Georgian swap (mama = father, deda = mother); Armenian մայր and հայր as heirs of mater and pater (p became h); and the closing pair: «մամա» from the mouth, «մայր» from the ancestors. Timed from
mama_words/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: mama_words/PLAN.md, FACTS.md.

Colours (one meaning each): teal = the nasal «մ» and the mother side, pink = a twist (not related, the Georgian swap, p became h), yellow = the highlighter; the father side is a calm grey.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py mama_words-try -- uv run manim --disable_caching -o mama_words_try scenes/mama_words.py MamaWords
  python lock.py mama_words-preview -- uv run manim --disable_caching -o mama_words_preview scenes/mama_words.py MamaWords
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py mama_words --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

os.environ.setdefault("SHORTS_BG", "warm")  # this Short's paper (backgrounds.py); SHORTS_BG=... overrides
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402,F401
from props import book, heart, tree  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)
CX = 505  # the picture's centre line: key things stay left of the sidebar strip on the right (Hayk, 2026-12-20)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK = "Ինչո՞ւ է «մամա»-ն ամենուր նույնը"
W_MOUTH = "Ամենահեշտ շարժումը՝ բացել ու փակել"
W_SOUNDS = "մ + ա = մա · պ + ա = պա"
W_BABBLE = "Մոտ 7 ամսական՝ թոթովանք"
SRC_BABBLE = "Oller et al., 1997"
W_PARENTS = "Իմաստը տալիս են մեծերը"
SRC_PARENTS = "Roman Jakobson, 1960"
W_NASAL = "Վարկած՝ կաթ ծծելիս «մմմ»"
SRC_NASAL = "Roman Jakobson, Why Mama and Papa?, 1960"
W_COUNT = "Մայր՝ 55% · Հայր՝ 15%"
SRC_COUNT = "George Murdock, 1959; ըստ Roman Jakobson, 1960"
W_GEORGIA = "Վրացերեն՝ մամա = հայրիկ, դեդա = մայրիկ"
SRC_GEORGIA = "Salome Omiadze, 2022 (TSU)"
W_ARMENIAN = "pater ու հայր, mater ու մայր"
SRC_ARMENIAN = "Hrach Martirosyan, 2014; UT Indo-European Lexicon"
W_CLOSE = "«Մամա»՝ բերանից, «մայր»՝ նախնիներից"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
MOUTH = mix(PINK, INK, 0.45)            # the inside of an open mouth
CHEEK = mix(PINK, SKIN, 0.55)
HAIR = mix(INK, SKIN, 0.4)              # the parents' hair
MOM = mix(TEAL, PANEL, 0.35)            # the mother's top (teal = the mother side)
DAD = mix(DIM, PANEL, 0.45)             # the father's top (a calm grey)
AIR = TEAL                              # air through the nose: the nasal «մ»


# ---------------------------------------------------------------- small drawings
def fit_lab(text: str, size: float, max_w: float, color: str = INK, weight: int = 850) -> VGroup:
    t = lab(text, size, color, weight)
    if t.width > px(max_w):
        t.scale_to_fit_width(px(max_w))
    return t


def baby(cx: float, cy: float, r: float, open_: float = 0.0):
    """A baby's face, front view, centred at (cx, cy) with radius r (Remotion px). Returns (face group, tracker): the
    tracker runs from 0 (lips closed) to 1 (mouth wide open), and the mouth follows the face if it moves or scales.
    g.face is the face circle (its centre and width give the mouth and the nose)."""
    mo = ValueTracker(open_)
    ears = VGroup(*[Circle(radius=px(r * 0.2), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(LINE_W)).move_to(P(cx + sx * r * 0.97, cy + r * 0.05)) for sx in (-1, 1)])
    face = Circle(radius=px(r), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(LINE_W)).move_to(
        P(cx, cy))
    curl = curve([(cx - 0.12 * r, cy - 0.93 * r), (cx + 0.02 * r, cy - 1.14 * r), (cx + 0.16 * r, cy - 1.02 * r),
                  (cx + 0.06 * r, cy - 0.9 * r)], INK, LINE_W)
    eyes = VGroup(*[dot(r * 0.075, INK).move_to(P(cx + sx * r * 0.34, cy - r * 0.14)) for sx in (-1, 1)])
    cheeks = VGroup(*[dot(r * 0.13, CHEEK).set_opacity(0.8).move_to(P(cx + sx * r * 0.56, cy + r * 0.22))
                      for sx in (-1, 1)])
    nose = curve([(cx - 0.08 * r, cy + 0.1 * r), (cx, cy + 0.16 * r), (cx + 0.08 * r, cy + 0.1 * r)], INK, LINE_W * 0.8)

    def mouth():
        c = face.get_center()
        rr = face.width / 2
        v = float(np.clip(mo.get_value(), 0, 1))
        w = rr * 0.42 * (1 - 0.3 * v)
        h = max(rr * 0.04, rr * 0.36 * v)
        m = Ellipse(width=w, height=h, fill_color=MOUTH if v > 0.08 else INK, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(LINE_W * 0.8))
        return m.move_to(c + DOWN * rr * (0.46 + 0.1 * v))

    mouth_m = always_redraw(mouth)
    g = VGroup(ears, face, curl, cheeks, eyes, nose, mouth_m)
    g.face = face
    return g, mo


def nose_pt(g: VGroup) -> np.ndarray:
    return g.face.get_center() + DOWN * g.face.width / 2 * 0.13


def mouth_pt(g: VGroup) -> np.ndarray:
    return g.face.get_center() + DOWN * g.face.width / 2 * 0.5


def air(g: VGroup, x_end: float, y_end: float | None = None, x_start: float | None = None) -> VGroup:
    """Two teal wavy lines from the nose (or from x_start, Remotion px, at the nose's height) out to the right, to
    (x_end, y_end) in Remotion px: air through the nose."""
    a = nose_pt(g)
    if x_start is not None:
        a = np.array([P(x_start, 0)[0], a[1], 0])
    b = P(x_end, 0) if y_end is None else P(x_end, y_end)
    if y_end is None:
        b[1] = a[1]
    out = VGroup()
    for dy in (-0.11, 0.11):
        pts = []
        for i in range(41):
            t = i / 40
            p = a + (b - a) * t
            p = p + UP * (dy + 0.07 * np.sin(t * 5 * PI) * min(1, 3 * t))
            pts.append(p)
        m = VMobject(stroke_color=AIR, stroke_width=sw(7))
        m.set_points_smoothly(pts)
        m.cap_style = CapStyleType.ROUND
        out.add(m)
    return out.set_z_index(8)


def puff(g: VGroup) -> VGroup:
    """A burst of air from the lips («պ», «բ»): short yellow strokes with an ink edge, fanning down and out."""
    c = mouth_pt(g)
    rr = g.face.width / 2
    out = VGroup()
    for ang in (-0.55, -0.2, 0.2, 0.55):
        d = np.array([np.sin(ang), -np.cos(ang), 0])
        a, b = c + d * rr * 0.32, c + d * rr * 0.62
        out.add(Line(a, b, stroke_color=INK, stroke_width=sw(14)), Line(a, b, stroke_color=YELLOW, stroke_width=sw(8)))
    for m in out:
        m.cap_style = CapStyleType.ROUND
    return out.set_z_index(9)


def letter(text: str, fill: str = PANEL, size: float = 64) -> VGroup:
    """A sound as a card: one Armenian letter or syllable, bold."""
    return chip(text, fill, INK, size=size, weight=900, pad=(24, 10), radius=22)


def bubble(text: str, x0: float, y0: float, x1: float, y1: float, tip: tuple, fill: str = PANEL,
           size: float = 52) -> VGroup:
    b = speech_bubble(x0, y0, x1, y1, tip, fill, radius_px=34)
    t = fit_lab(text, size, x1 - x0 - 40, INK, 900).move_to(P((x0 + x1) / 2, (y0 + y1) / 2))
    return VGroup(b, t).set_z_index(Z_TEXT - 2)


def parent(cx: float, foot: float, kind: str, s: float = 1.0) -> VGroup:
    """A parent from the waist up: kind "mom" (long hair, teal top) or "dad" (short hair, grey top, a moustache).
    `foot` is the bottom of the body in Remotion px."""
    hr = 62 * s
    hy = foot - 300 * s
    g = VGroup()
    top = MOM if kind == "mom" else DAD
    body = poly([(cx - 72 * s, foot - 222 * s), (cx + 72 * s, foot - 222 * s), (cx + 96 * s, foot),
                 (cx - 96 * s, foot)], top, INK, LINE_W * min(1, s + 0.2), radius_px=34 * s)
    neck = rrect(cx - 18 * s, hy + hr * 0.7, cx + 18 * s, foot - 210 * s, SKIN, INK, LINE_W * min(1, s + 0.2), 6)
    if kind == "mom":
        g.add(rrect(cx - hr * 1.18, hy - hr * 1.05, cx + hr * 1.18, hy + hr * 1.75, HAIR, INK, LINE_W * min(1, s + 0.2),
                    hr * 1.0))
    g.add(neck, body)
    head = Circle(radius=px(hr), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(LINE_W * min(1, s + 0.2))).move_to(P(cx, hy))
    g.add(head)
    angs = np.linspace(8, 172, 24) * DEGREES
    reach = 1.08
    cap_pts = [(cx + reach * hr * np.cos(a), hy - reach * hr * np.sin(a)) for a in angs]
    low = 0.25 if kind == "mom" else 0.42
    cap_pts += [(cx - 0.8 * hr, hy - low * hr), (cx - 0.2 * hr, hy - (low + 0.22) * hr),
                (cx + 0.5 * hr, hy - (low + 0.1) * hr), (cx + 0.86 * hr, hy - low * hr)]
    g.add(poly(cap_pts, HAIR, INK, LINE_W * min(1, s + 0.2), radius_px=4))
    g.add(*[dot(hr * 0.09, INK).move_to(P(cx + sx * hr * 0.36, hy + hr * 0.08)) for sx in (-1, 1)])
    g.add(curve([(cx - 0.3 * hr, hy + 0.45 * hr), (cx, hy + 0.58 * hr), (cx + 0.3 * hr, hy + 0.45 * hr)], INK,
                LINE_W * 0.8 * min(1, s + 0.2)))
    if kind == "dad":
        g.add(curve([(cx - 0.32 * hr, hy + 0.36 * hr), (cx - 0.1 * hr, hy + 0.28 * hr), (cx, hy + 0.33 * hr),
                     (cx + 0.1 * hr, hy + 0.28 * hr), (cx + 0.32 * hr, hy + 0.36 * hr)], HAIR, 10 * s))
    g.head_top = (cx, hy - hr)
    return g


def drop_m(h: float = 70) -> VMobject:
    """A drop of milk: white with an ink edge."""
    s_ = px(h)
    pts = [np.array([0, s_ / 2, 0])]
    for a in np.linspace(-0.15 * PI, 1.15 * PI, 20):
        pts.append(np.array([0.32 * s_ * np.cos(a), -0.15 * s_ - 0.32 * s_ * np.sin(a), 0]))
    m = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(LINE_W))
    m.set_points_smoothly([*pts, pts[0]])
    return m


def eq_row(parts: list, y: float, x: float = CX) -> VGroup:
    """A sum of sounds as one row: cards and "+" / "=" signs, left to right."""
    row = VGroup(*parts).arrange(RIGHT, buff=px(18)).move_to(P(x, y))
    return row


def sign(t: str) -> VGroup:
    return lab(t, 56, DIM, 900)


def word_card(text: str, x: float, y: float, w: float = 300, size: float = 72, fill: str = PANEL) -> VGroup:
    """A word on a card, each letter its own glyph (so one letter can be coloured): VGroup(box, word)."""
    t = lab(text, size, INK, 900)
    box = rrect(x - w / 2, y - 62, x + w / 2, y + 62, fill, INK, LINE_W, 26)
    t.move_to(P(x, y))
    return VGroup(box, t).set_z_index(Z_TEXT)


def arrow_r(x0: float, x1: float, y: float, color: str = INK) -> Arrow:
    return Arrow(P(x0, y), P(x1, y), buff=0, stroke_width=sw(8), color=color, tip_length=px(28),
                 max_tip_length_to_length_ratio=0.5)


# ---------------------------------------------------------------- the scene
class MamaWords(KitScene):
    SHORT = "mama_words"
    BEATS = ["hook", "mouth", "sounds", "babble", "parents", "nasal", "count", "georgia", "armenian", "close"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.run_beats(self.BEATS)

    # ---- helpers (show / set_src / clear / cut_to as in horse_statue_legs)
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

    def cut_to(self, t: float, build, src: str | None = None, what: str = "cut"):
        def swap():
            self.clear()
            self.set_src(0, src, now=True)
            build()

        self.soft_cut(t, swap, y0=150, what=what)

    def put(self, *mobs):
        self.add(*mobs)
        self.on += list(mobs)

    def gone(self, t: float, *mobs, run_time: float = 0.3, what: str = "out"):
        self.play_at(t, *[FadeOut(m) for m in mobs], run_time=run_time, what=what)
        self.drop(*mobs)
        self.on = [m for m in self.on if m not in mobs]

    def head(self, text: str, size: float = 64, y: float = 228) -> VGroup:
        t = fit_lab(text, size, 860, INK, 900).move_to(P(CX, y))
        return VGroup(hilite(t), t)

    def say(self, t: float, mo: ValueTracker, v: float, run_time: float = 0.3, what: str = "mouth", sfx=None):
        self.play_at(t, mo.animate.set_value(v), run_time=run_time, what=what, sfx=sfx)

    def babble_mouth(self, t: float, mo: ValueTracker, n: int = 3, what: str = "babble"):
        self.at(t, what)
        for _ in range(n):
            self.play(mo.animate.set_value(0.85), run_time=0.14)
            self.play(mo.animate.set_value(0.0), run_time=0.14)

    # ---- frame 0 (the thumbnail, and the loop's last picture)
    def frame0(self) -> list:
        t = two_lines("Ինչո՞ւ է «մամա»-ն", "ամենուր նույնը", size1=78, size2=78, y1=212, y2=302,
                      fit=860).shift(LEFT * px(540 - CX))
        xs = (215, CX, 795)
        names = ("Սուահիլի", "Չինարեն", "Ռուսերեն")
        bubs = [bubble("մամա", x - 112, 430, x + 112, 530, (x, 590), size=50) for x in xs]
        chips = [chip(n_, PANEL, INK, size=30, weight=800, pad=(16, 8), radius=18).move_to(P(x, 628))
                 for n_, x in zip(names, xs)]
        b, mo = baby(CX, 935, 150)
        self.f0 = dict(t=t, bubs=bubs, chips=chips, baby=b, mo=mo)
        return [t, *bubs, *chips, b]

    # ---- 1. hook: three unrelated languages, one word
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.wait(1 / config.frame_rate)
        self.on += parts
        f = self.f0
        for i, w in enumerate(("Սուահիլիում", "չինարենում", "ռուսերենում")):
            self.play_at(T.word(k, w), pop(VGroup(f["bubs"][i], f["chips"][i]), 1.1), run_time=0.4, what=w)
        self.babble_mouth(T.word(k, "մամա"), f["mo"], 2, what="baby says mama")
        xs = (215, CX, 795)
        links = VGroup(*[ArcBetweenPoints(P(xs[i] + 40, 660), P(xs[i + 1] - 40, 660), angle=0.7 * PI,
                                          stroke_color=DIM, stroke_width=sw(6)) for i in range(2)])
        self.play_at(T.word(k, "ազգական"), Create(links), run_time=0.45, what="related?")
        self.on.append(links)
        xs_ = VGroup(*[cross_mark(54).move_to(l.point_from_proportion(0.5)) for l in links]).set_z_index(Z_TEXT + 1)
        self.show(T.word(k, "չեն"), xs_, scale=1.6, what="not related", sfx="thud", run_time=0.3)
        self.play_at(T.word(k, "նույն"), pop(f["baby"], 1.08), run_time=0.5, what="the baby")

    # ---- 2. mouth: the answer is in a baby's mouth; the easiest move is open and close
    def mouth(self):
        T, k = self.T, "mouth"
        bk = book(150, TEAL).move_to(P(CX, 640))
        b, mo = baby(CX, 760, 215)
        self.mo, self.b = mo, b

        def build():
            pass

        self.cut_to(T.start(k) - 0.35, build, what="to mouth")
        self.show(T.word(k, "բառարաններում"), bk, shift=UP * px(16), what="dictionary")
        x = cross_mark(110).move_to(bk).set_z_index(Z_TEXT + 1)
        self.show(T.word(k, "չէ"), x, scale=1.6, what="not there", run_time=0.3)
        self.gone(T.word(k, "երեխայի") - 0.05, bk, x, run_time=0.25)
        self.show(self.now, b, scale=0.85, what="baby")
        hd = self.head(W_MOUTH, 58)
        self.show(T.word(k, "Ամենահեշտ"), hd, shift=UP * px(12), what="easiest move")
        jaw = VGroup(arc_arrow(P(770, 1000), P(770, 860), INK, angle=0.4 * PI, width_px=6, tip_px=22),
                     arc_arrow(P(830, 860), P(830, 1000), INK, angle=0.4 * PI, width_px=6, tip_px=22))
        self.show(T.word(k, "ծնոտը"), jaw, what="jaw")
        self.say(T.word(k, "բացել"), mo, 1.0, run_time=0.35, what="open", sfx="pluck1")
        self.say(T.word(k, "փակելն"), mo, 0.0, run_time=0.3, what="close")
        self.babble_mouth(self.now + 0.15, mo, 1)
        self.jaw, self.mouth_hd = jaw, hd

    # ---- 3. sounds: closed lips + nose = «մ», open = «ա», together «մա»; without the nose «պա» / «բա»
    def sounds(self):
        T, k = self.T, "sounds"
        b, mo = self.b, self.mo
        tryit = chip("Փորձիր", YELLOW, INK, size=40, weight=900, pad=(22, 10))
        tryit.move_to(P(CX, 228))
        hd = [self.mouth_hd]
        self.play_at(T.word(k, "Փորձիր") - 0.1, *[FadeOut(m) for m in hd + [self.jaw]], FadeIn(tryit),
                     b.animate.scale(0.78).move_to(P(CX, 590)), run_time=0.5, what="try it")
        self.drop(*hd, self.jaw)
        self.on = [m for m in self.on if m not in hd and m is not self.jaw] + [tryit]
        self.say(T.word(k, "Փակիր"), mo, 0.0, what="lips closed")
        wav = air(b, 760)
        self.play_at(T.word(k, "քթով"), Create(wav), run_time=0.6, what="air through the nose")
        self.on.append(wav)
        m_ = letter("մ", MINT).move_to(np.array([P(830, 0)[0], nose_pt(b)[1] + px(45), 0]))
        self.show(T.word(k, "մ»"), m_, scale=0.6, what="m", sfx="ding")
        self.play_at(T.word(k, "բացիր"), FadeOut(wav), mo.animate.set_value(1.0), run_time=0.35, what="open")
        self.drop(wav)
        self.on.remove(wav)
        a_ = letter("ա").move_to(np.array([P(830, 0)[0], mouth_pt(b)[1] - px(10), 0]))
        self.show(T.word(k, "ա»"), a_, scale=0.6, what="a")
        row1 = eq_row([letter("մ", MINT, 56), sign("+"), letter("ա", PANEL, 56), sign("="),
                       letter("մա", YELLOW, 56)], 965)
        self.show(T.word(k, "Միասին"), *row1[:4], shift=UP * px(14), what="sum", run_time=0.35)
        self.show(T.word(k, "մա»"), row1[4], scale=0.6, what="ma", sfx="chime")
        self.say(T.word(k, "շարժումն"), mo, 0.0, what="close again")
        stub = air(b, 840, x_start=b.face.get_right()[0] * PX + 540 + 70)
        nx = cross_mark(46).move_to(stub.get_center()).set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "առանց"), FadeIn(stub), FadeIn(nx, scale=1.5), FadeOut(m_), FadeOut(a_), run_time=0.3,
                     what="no nose")
        self.drop(m_, a_)
        self.on = [m for m in self.on if m not in (m_, a_)] + [stub, nx]
        pf = puff(b)
        self.play_at(T.word(k, "պա»") - 0.15, mo.animate.set_value(1.0), FadeIn(pf, scale=0.6), run_time=0.22,
                     what="pa", sfx="pop")
        self.on.append(pf)
        row2 = eq_row([letter("պ", PANEL, 56), sign("+"), letter("ա", PANEL, 56), sign("="),
                       letter("պա", YELLOW, 56), letter("բա", YELLOW, 56)], 1080)
        row2[5].shift(RIGHT * px(4))
        self.show(self.now, *row2[:5], shift=UP * px(14), what="pa row", run_time=0.3)
        self.show(T.word(k, "բա»"), row2[5], scale=0.6, what="ba")
        self.on += [row1[4]]

    # ---- 4. babble: about 7 months, the same syllable again and again
    def babble(self):
        T, k = self.T, "babble"
        hd = self.head(W_BABBLE)
        b, mo = baby(290, 760, 150)

        def build():
            self.put(hd, b)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_BABBLE, what="to babble")
        tip = (420, 760)
        bubs = [bubble(w, 545, y0, 845, y0 + 100, tip, size=52) for w, y0 in
                (("բաբա", 440), ("մամա", 600), ("դադա", 760))]
        for i, w in enumerate(("բաբա", "մամա", "դադա")):
            self.play_at(T.word(k, w) - 0.05, mo.animate(rate_func=there_and_back).set_value(0.85),
                         FadeIn(bubs[i], scale=0.7), run_time=0.32, what=w, sfx="pluck2" if i == 1 else None)
            self.on.append(bubs[i])
        th = thought_bubble(160, 410, 420, 540, tail=[(300, 575, 14), (295, 600, 9)], dashed=True)
        q = lab("?", 72, DIM, 900).move_to(P(290, 475))
        self.show(T.word(k, "ոչինչ"), th, q, scale=0.8, what="means nothing")
        self.babble_mouth(T.word(k, "փորձարկում"), mo, 3, what="tries the mouth")

    # ---- 5. parents: the grown-ups give the meaning
    def parents(self):
        T, k = self.T, "parents"
        hd = self.head(W_PARENTS)
        b, mo = baby(250, 900, 115)
        mom = parent(705, 1085, "mom", 0.95)

        def build():
            self.put(b)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_PARENTS, what="to parents")
        self.show(T.word(k, "իմաստը"), hd, shift=UP * px(12), what="meaning")
        bb = bubble("մամա", 135, 600, 375, 700, (255, 770), size=54)
        self.play_at(T.word(k, "մամա") - 0.05, mo.animate(rate_func=there_and_back).set_value(0.85),
                     FadeIn(bb, scale=0.7), run_time=0.3, what="baby says mama")
        self.on.append(bb)
        self.show(T.word(k, "մայրիկը"), mom, shift=LEFT * px(40), what="mother")
        th = thought_bubble(560, 400, 860, 540, tail=[(690, 580, 15), (700, 610, 10)])
        hr = heart(70).move_to(P(710, 470))
        self.show(T.word(k, "որոշում"), th, hr, scale=0.8, what="she thinks: me")
        self.play_at(T.word(k, "կանչում"), pop(hr, 1.25), run_time=0.4, what="me!")
        sb = bubble("մամա", 560, 410, 860, 530, (720, 640), MINT, size=54)
        self.play_at(T.word(k, "կրկնել"), FadeOut(th), FadeOut(hr), FadeIn(sb, scale=0.8), run_time=0.35,
                     what="she repeats", sfx="pluck2")
        self.drop(th, hr)
        self.on += [sb]
        stamp = chip("բառ", YELLOW, INK, size=44, weight=900, line=INK, pad=(20, 8)).rotate(0.14)
        stamp.move_to(P(390, 590)).set_z_index(Z_TEXT + 3)
        self.show(T.word(k, "դառնում"), stamp, scale=1.6, what="a word", sfx="thud", run_time=0.3)

    # ---- 6. nasal: Jakobson's guess, the nasal murmur while feeding
    def nasal(self):
        T, k = self.T, "nasal"
        m0 = letter("մ", MINT, 70).move_to(P(300, 440))
        mom = parent(700, 560, "mom", 0.5)
        ar = arrow_r(380, 600, 440, TEAL)
        hd = self.head(W_NASAL)
        b, mo = baby(330, 870, 150)

        def build():
            pass

        self.cut_to(T.start(k) - 0.4, build, src=SRC_NASAL, what="to nasal")
        self.show(T.word(k, "մ»-ն"), m0, scale=0.6, what="m")
        self.show(T.word(k, "մայրիկին"), ar, mom, shift=RIGHT * px(20), what="to mother")
        self.play_at(T.word(k, "ենթադրել") - 0.1, FadeIn(hd, shift=UP * px(12)),
                     VGroup(m0, ar, mom).animate.shift(DOWN * px(0)), run_time=0.4, what="hypothesis")
        self.on.append(hd)
        tg = tag("վարկած").move_to(P(170, 320))
        self.show(self.now, tg, what="a guess", run_time=0.25)
        self.show(T.word(k, "կաթ") - 0.1, b, scale=0.85, what="baby feeding", run_time=0.3)
        dr = drop_m(64).move_to(P(330, 1080))
        self.show(T.word(k, "ծծելիս"), dr, shift=UP * px(12), what="milk")
        lips = cross_mark(40).move_to(mouth_pt(b) + RIGHT * px(95)).set_z_index(Z_TEXT + 1)
        self.show(T.word(k, "բացել"), lips, scale=1.5, what="can't open", run_time=0.3)
        wav = air(b, 690)
        self.play_at(T.word(k, "քթով"), Create(wav), run_time=0.6, what="air through the nose")
        self.on.append(wav)
        mmm = letter("մմմ", MINT, 60).move_to(np.array([P(790, 0)[0], nose_pt(b)[1], 0]))
        self.show(T.word(k, "մմմ»"), mmm, scale=0.6, what="mmm")
        link = arc_arrow(mmm.get_top() + UP * px(10), mom.get_bottom() + DOWN * px(14) + RIGHT * px(40), TEAL,
                         angle=0.3 * PI, width_px=7, tip_px=26)
        self.play_at(T.word(k, "մայրիկին", nth=1), Create(link), pop(mom, 1.12), run_time=0.5, what="calls mother",
                     sfx="chime", sfx_when="end")
        self.on.append(link)

    # ---- 7. count: Murdock's 1072 words, 55% vs 15%
    def count(self):
        T, k = self.T, "count"
        base, unit = 1010, 560 / 100
        axis = Line(P(150, base), P(860, base), stroke_color=INK, stroke_width=sw(5))
        xs = {"mom": 320, "dad": 690}

        def build():
            self.put(axis)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_COUNT, what="to count")
        who = chip("Ջորջ Մերդոք, մարդաբան", PANEL, INK, size=32, weight=800, pad=(18, 8)).move_to(P(CX, 228))
        self.show(T.word(k, "Մերդոքն"), who, shift=UP * px(10), what="Murdock")

        def num(n: int) -> VGroup:
            return lab(f"{n} բառ", 84, INK, 900)

        self.play_at(T.word(k, "1072") - 0.2, FadeOut(who), run_time=0.2, what="out")
        self.drop(who)
        self.on.remove(who)
        nm = self.count_to(num, 0, 1072, P(CX, 400), run_time=1.3)
        self.on.append(nm)
        cards = {}
        for key, word in (("mom", "մայր"), ("dad", "հայր")):
            cards[key] = chip(word, MOM if key == "mom" else DAD, INK, size=40, weight=900, pad=(22, 8)).move_to(
                P(xs[key], base + 48))
        self.show(T.word(k, "Մայր"), cards["mom"], shift=UP * px(10), what="mother words")

        def bar(key: str, pct: float, fill) -> VGroup:
            h = pct * unit
            r = rrect(xs[key] - 85, base - h, xs[key] + 85, base, fill, INK, LINE_W, 14)
            t = lab(f"{pct:.0f}%", 60, INK, 900).move_to(P(xs[key], base - h - 46))
            return VGroup(r, t)

        b1 = bar("mom", 55, TEAL)
        self.play_at(T.word(k, "55%"), GrowFromEdge(b1[0], DOWN), FadeIn(b1[1], shift=UP * px(20)), run_time=0.7,
                     what="55%", sfx="pluck3", sfx_when="end")
        self.on.append(b1)
        mn = lab("մ, ն", 44, PANEL, 900).move_to(P(xs["mom"], base - 55 * unit + 50))
        self.show(T.word(k, "մ»"), mn, scale=0.6, what="m n", run_time=0.3)
        self.show(T.word(k, "հայր", nth=1), cards["dad"], shift=UP * px(10), what="father words")
        b2 = bar("dad", 15, DAD)
        self.play_at(T.word(k, "15%"), GrowFromEdge(b2[0], DOWN), FadeIn(b2[1], shift=UP * px(20)), run_time=0.6,
                     what="15%", sfx="pluck1", sfx_when="end")
        self.on.append(b2)
        pt = VGroup(letter("պ", PANEL, 48), letter("տ", PANEL, 48)).arrange(RIGHT, buff=px(16))
        pt.move_to(P(xs["dad"], base - 15 * unit - 170))
        self.show(T.word(k, "պ»-ն"), pt, scale=0.6, what="p t", run_time=0.3)

    # ---- 8. georgia: mama is the father, deda the mother
    def georgia(self):
        T, k = self.T, "georgia"
        hd = self.head("Վրացերեն")
        mom = parent(300, 1010, "mom", 0.9)
        dad = parent(710, 1010, "dad", 0.9)
        names = [chip(n_, PANEL, DIM, size=30, weight=750, line=DIM, pad=(14, 6), radius=16).move_to(P(x, 1052))
                 for n_, x in (("մայրիկ", 300), ("հայրիկ", 710))]

        def build():
            self.put(mom, dad, *names)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_GEORGIA, what="to georgia")
        self.show(T.word(k, "Վրացերենում"), hd, shift=UP * px(12), what="Georgian")
        mm = letter("մամա", PANEL, 60).move_to(P(300, 560))
        self.show(T.word(k, "մամա"), mm, scale=0.6, what="mama over mother?", run_time=0.3)
        arc = ArcBetweenPoints(P(300, 500), P(710, 500), angle=-0.45 * PI, stroke_color=PINK, stroke_width=sw(6))
        arc_d = DashedVMobject(arc, num_dashes=18)
        self.play_at(T.word(k, "հայրիկ"), Create(arc_d), mm.animate.move_to(P(710, 560)), run_time=0.6,
                     what="no: the father", sfx="swish")
        self.play_at(self.now, mm[0].animate.set_stroke(PINK), run_time=0.2, what="pink edge")
        self.on += [mm, arc_d]
        dd = letter("դեդա", PANEL, 60).move_to(P(300, 560))
        self.show(T.word(k, "դեդա"), dd, scale=0.6, what="deda")
        self.play_at(T.word(k, "մեծերը"), pop(VGroup(mom, dad), 1.06), run_time=0.5, what="the grown-ups decide")

    # ---- 9. armenian: մայր and հայր are inherited, kin of mater and pater
    def armenian(self):
        T, k = self.T, "armenian"
        ys = {"m": 600, "p": 840}
        lx, rx = 255, 745
        hy_m = word_card("մայր", rx, ys["m"], 280, fill=MOM)
        hy_p = word_card("հայր", rx, ys["p"], 280, fill=DAD)
        la_m = word_card("mater", lx, ys["m"], 280)
        la_p = word_card("pater", lx, ys["p"], 280)
        col_l = chip("լատիներեն", PANEL, DIM, size=30, weight=750, line=DIM, pad=(14, 6), radius=16).move_to(
            P(lx, 455))
        col_r = chip("հայերեն", PANEL, DIM, size=30, weight=750, line=DIM, pad=(14, 6), radius=16).move_to(P(rx, 455))
        ars = [arrow_r(410, 590, ys[w]) for w in ("m", "p")]

        def build():
            pass

        self.cut_to(T.start(k) - 0.4, build, src=SRC_ARMENIAN, what="to armenian")
        self.show(T.word(k, "մայր»-ն"), hy_m, col_r, shift=UP * px(12), what="mayr")
        self.show(T.word(k, "հայր»-ը"), hy_p, shift=UP * px(12), what="hayr")
        bab = chip("թոթովանք", PANEL, INK, size=36, weight=800, pad=(18, 8)).move_to(P(CX, 1020))
        self.show(T.word(k, "թոթովանքից"), bab, shift=UP * px(10), what="babble?")
        bx = cross_mark(56).move_to(bab).set_z_index(Z_TEXT + 2)
        self.show(T.word(k, "չեն"), bx, scale=1.6, what="no", run_time=0.3)
        self.gone(T.word(k, "Դրանք"), bab, bx)
        hd = self.head("Ժառանգություն")
        self.show(T.word(k, "ժառանգություն"), hd, shift=UP * px(12), what="inherited")
        self.show(T.word(k, "լատիներեն"), col_l, shift=UP * px(10), what="Latin")
        self.play_at(T.word(k, "մատեր»-ի"), FadeIn(la_m, shift=RIGHT * px(20)), GrowArrow(ars[0]), run_time=0.4,
                     what="mater")
        self.play_at(T.word(k, "պատեր»-ի"), FadeIn(la_p, shift=RIGHT * px(20)), GrowArrow(ars[1]), run_time=0.4,
                     what="pater")
        self.on += [la_m, la_p, *ars]
        self.play_at(T.word(k, "պատեր»,"), la_p[1][0].animate.set_fill(PINK), pop(la_p, 1.08), run_time=0.4,
                     what="p in pater")
        self.play_at(T.word(k, "պ»-ն"), pop(la_p[1][0], 1.4), run_time=0.35, what="p")
        link = arc_arrow(la_p[1][0].get_bottom() + DOWN * px(30), hy_p[1][0].get_bottom() + DOWN * px(30), PINK,
                         angle=0.42 * PI, width_px=7, tip_px=26)
        self.play_at(T.word(k, "հ»՝"), Create(link), hy_p[1][0].animate.set_fill(PINK), run_time=0.45,
                     what="p became h", sfx="chime", sfx_when="end")
        self.on.append(link)

    # ---- 10. close: «մամա» from the mouth, «մայր» from the ancestors
    def close(self):
        T, k = self.T, "close"
        b, mo = baby(275, 860, 130)
        tr = tree(330).move_to(P(735, 850))
        mm = letter("մամա", YELLOW, 56).move_to(P(275, 620))
        my = letter("մայր", MOM, 56).move_to(P(735, 620))
        tl = two_lines("«Մամա»՝ բերանից,", "«մայր»՝ նախնիներից", size1=62, size2=62, y1=230, y2=318,
                       fit=840).shift(LEFT * px(540 - CX))

        def build():
            pass

        self.cut_to(T.start(k) - 0.55, build, what="to close")
        self.show(T.word(k, "Նման"), mm, my, shift=UP * px(12), what="look alike")
        ne = VGroup(Line(P(470, 605), P(540, 605)), Line(P(470, 635), P(540, 635)),
                    Line(P(522, 585), P(488, 655))).set_stroke(PINK, sw(8)).set_z_index(Z_TEXT)
        self.show(T.word(k, "ազգականներ"), ne, scale=0.6, what="not kin", run_time=0.3)
        self.show(T.word(k, "Մամա»-ն"), tl[0], shift=UP * px(10), what="line 1")
        self.show(T.word(k, "երեխայի"), b, scale=0.85, what="from the mouth")
        self.babble_mouth(T.word(k, "բերանից"), mo, 2)
        self.show(T.word(k, "մայր»-ը"), tl[1], tl[2], shift=UP * px(10), what="line 2")
        self.show(T.word(k, "նախնիներից"), tr, shift=UP * px(16), what="from the ancestors", sfx="chime")

        def to_frame0():
            self.clear()
            self.set_src(0, None, now=True)
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
