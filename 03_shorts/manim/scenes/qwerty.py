"""QWERTY Short (03_shorts/qwerty): "made to slow typists down" is a myth; Sholes's keyboard changed many times from a
near-alphabetical start; jamming typebars may have played a part (disputed); the Yasuokas showed telegraph operators
shaped it (American Morse Z looks like "S E", so Z sits next to S and E); Remington took it over (1873), the big
makers standardised it (1893), and every new machine inherited it, down to the Armenian phonetic layout. The picture,
timed from qwerty/build/timeline.json (DECISIONS #42).

Facts and their sources: qwerty/PLAN.md. One keyboard is morphed between layouts; the intermediate prototype layouts
and the "almost QWERTY" Remington layout are schematic (tagged on screen), not historical reconstructions. Icons:
OpenMoji (credits in qwerty/assets/credits.json); keyboards, typebars, telegraph key and machines are drawn here.

Colours: yellow = the QWERTY top row and highlights, pink = the myth and the jam, teal = the telegraph story (Morse,
Z S E).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o qwerty_preview scenes/qwerty.py Qwerty
  SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o qwerty scenes/qwerty.py Qwerty
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

ICONS = SHORTS / "qwerty" / "assets" / "openmoji"
SEED = 509
SRC_Y = 1160
WOOD = "#B98A5E"
ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
LETTERS = "".join(ROWS)
TOP = "QWERTY"
# Armenian phonetic keyboard, the letter keys of Windows' "Armenian Phonetic" layout (kbdarmph; checked on
# kbdlayout.info/kbdarmph, 2026-12-07, after the Codex on-screen check found W R Y U J X C left Latin). Note R is Ռ
# there (Ր sits on the 8 key).
ARM = {"Q": "Ք", "W": "Ո", "E": "Ե", "R": "Ռ", "T": "Տ", "Y": "Ը", "U": "Ւ", "I": "Ի", "O": "Օ", "P": "Պ",
       "A": "Ա", "S": "Ս", "D": "Դ", "F": "Ֆ", "G": "Գ", "H": "Հ", "J": "Յ", "K": "Կ", "L": "Լ",
       "Z": "Զ", "X": "Ղ", "C": "Ց", "V": "Վ", "B": "Բ", "N": "Ն", "M": "Մ"}


def ic(code: str, h: float) -> VMobject:
    return icon(ICONS / f"{code}.svg", h)


def src(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def tag(text: str) -> VGroup:
    return pill(text, PANEL, DIM, size=28, weight=750, line=FAINT)


def hilite(m: Mobject, color: str = YELLOW) -> Rectangle:
    r = Rectangle(width=m.width + px(24), height=m.height + px(18), fill_color=color, fill_opacity=1,
                  stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return r


def stamp(text: str, color: str = PINK, size: float = 60) -> VGroup:
    t = label(text, size=size, weight=900, color=color)
    box = RoundedRectangle(width=t.width + px(70), height=t.height + px(50), corner_radius=px(16), stroke_color=color,
                           stroke_width=sw(9), fill_color=PANEL, fill_opacity=0.92)
    return VGroup(box, t).rotate(-7 * DEGREES)


# ---------------------------------------------------------------- keyboard layouts (Remotion px)
def modern_pos() -> dict:
    out = {}
    for r, (row, x0) in enumerate(zip(ROWS, (117, 141, 187))):
        for i, ch in enumerate(row):
            out[ch] = (x0 + 94 * i, 650 + 94 * r)
    return out


def piano_pos() -> dict:
    """The early piano-key prototype: two near-alphabetical rows (schematic)."""
    out = {}
    for i, ch in enumerate("ABCDEFGHIJKLM"):
        out[ch] = (92 + 72 * i, 660)
    for i, ch in enumerate("NOPQRSTUVWXYZ"):
        out[ch] = (128 + 72 * i, 790)
    return out


def shuffled_pos(seed: int) -> dict:
    """A made-up intermediate layout: the modern slots, letters shuffled (schematic, not a real prototype)."""
    rng = np.random.default_rng(seed)
    slots = list(modern_pos().values())
    perm = rng.permutation(len(LETTERS))
    return {ch: slots[perm[i]] for i, ch in enumerate(LETTERS)}


def swapped(pos: dict, a: str, b: str) -> dict:
    out = dict(pos)
    out[a], out[b] = pos[b], pos[a]
    return out


NEAR = swapped(modern_pos(), "R", "M")      # "almost like this" (schematic)
TELE0 = swapped(NEAR, "Z", "N")              # before Z moves next to S and E


def key_shape(kind: str, fill: str) -> VMobject:
    if kind == "piano":
        return RoundedRectangle(width=px(62), height=px(104), corner_radius=px(10), fill_color=fill, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(5))
    if kind == "round":
        return Circle(radius=px(39), fill_color=fill, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
    return RoundedRectangle(width=px(84), height=px(84), corner_radius=px(14), fill_color=fill, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5))


class Key(VGroup):
    def __init__(self, ch: str, kind: str = "sq", fill: str = PANEL):
        super().__init__()
        self.ch, self.kind, self.fill = ch, kind, fill
        self.shape = key_shape(kind, fill)
        self.let = label(ch, 46 if kind == "sq" else 40, weight=850)
        self.let.set_z_index(1)  # an animated cap is re-added on top; the letter must stay above it
        self.add(self.shape, self.let)


class Keyboard:
    def __init__(self, pos: dict, kind: str = "sq", lit: str = ""):
        self.keys = {ch: Key(ch, kind, YELLOW if ch in lit else PANEL) for ch in LETTERS}
        for ch, k in self.keys.items():
            k.move_to(P(*pos[ch]))
        self.frame = RoundedRectangle(width=px(980), height=px(310), corner_radius=px(30), fill_color=FAINT,
                                      fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(540, 744))
        self.group = VGroup(self.frame, *self.keys.values())

    def morph(self, pos: dict, kind: str | None = None, scale: float = 1.0, fills: dict | None = None) -> list:
        """Move every key to its slot (and change the key shape); fills = new fill colours for some keys, applied in
        the same animation (two .animate calls on one shape in one play would cancel each other)."""
        anims = []
        for ch, k in self.keys.items():
            kd = kind or k.kind
            tgt = P(*pos[ch])
            if fills and ch in fills:
                k.fill = fills[ch]
            if kd != k.kind:
                anims.append(Transform(k.shape, key_shape(kd, k.fill).scale(scale).move_to(tgt)))
                k.kind = kd
            elif fills and ch in fills:
                anims.append(k.shape.animate.move_to(tgt).set_fill(k.fill))
            else:
                anims.append(k.shape.animate.move_to(tgt))
            anims.append(k.let.animate.move_to(tgt))
        return anims

    def light(self, chars: str, color: str = YELLOW) -> list:
        out = []
        for ch in chars:
            self.keys[ch].fill = color
            out.append(self.keys[ch].shape.animate.set_fill(color))
        return out


# ---------------------------------------------------------------- drawn machines
def platen(cx: float, y: float, w: float = 560, paper_h: float = 150, lines: int = 0) -> VGroup:
    paper = Rectangle(width=px(w * 0.55), height=px(paper_h), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4)).move_to(P(cx, y - paper_h / 2 + 6))
    txt = VGroup(*[Line(P(cx - w * 0.22, y - paper_h + 26 + 22 * k), P(cx + w * (0.22 if k % 3 else 0.1),
                                                                       y - paper_h + 26 + 22 * k),
                        stroke_color=FAINT, stroke_width=sw(6)) for k in range(lines)])
    roll = RoundedRectangle(width=px(w), height=px(52), corner_radius=px(26), fill_color=INK, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)).move_to(P(cx, y))
    knobs = VGroup(*[Circle(radius=px(30), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
                     .move_to(P(cx + s * (w / 2 + 18), y)) for s in (-1, 1)])
    g = VGroup(paper, txt, roll, knobs)
    g.paper, g.txt = paper, txt
    return g


def typewriter_body() -> VGroup:
    """A flat drawing of an early typewriter around the keyboard rows (no brand, no logo)."""
    housing = Polygon(P(170, 600), P(910, 600), P(990, 540), P(90, 540), fill_color=DIM, fill_opacity=1,
                      stroke_color=INK, stroke_width=SW)
    body = RoundedRectangle(width=px(1000), height=px(340), corner_radius=px(40), fill_color=INK, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW).move_to(P(540, 760))
    return VGroup(housing, body)


def telegraph_key() -> VGroup:
    base = RoundedRectangle(width=px(320), height=px(52), corner_radius=px(14), fill_color=WOOD, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW)
    post = Rectangle(width=px(30), height=px(60), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(4)).move_to(base.get_center() + UP * px(50) + LEFT * px(90))
    lever = RoundedRectangle(width=px(270), height=px(22), corner_radius=px(11), fill_color=INK, fill_opacity=1,
                             stroke_width=0).move_to(post.get_top() + RIGHT * px(110) + DOWN * px(4))
    knob = Ellipse(width=px(70), height=px(34), fill_color=INK, fill_opacity=1, stroke_width=0)
    knob.move_to(lever.get_right() + UP * px(14) + LEFT * px(20))
    contact = Circle(radius=px(10), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    contact.move_to(base.get_top() + RIGHT * px(110) + UP * px(8))
    arm = VGroup(lever, knob)
    g = VGroup(base, post, contact, arm)
    g.arm, g.pivot = arm, post.get_top() + DOWN * px(4)
    return g


def rifle() -> VGroup:
    barrel = Rectangle(width=px(230), height=px(14), fill_color=INK, fill_opacity=1, stroke_width=0)
    stock = Polygon(P(0, 0), P(110, -6), P(120, 10), P(40, 50), P(0, 44), fill_color=WOOD, fill_opacity=1,
                    stroke_color=INK, stroke_width=sw(4))
    stock.next_to(barrel, LEFT, buff=-px(10)).shift(DOWN * px(14))
    guard = Arc(radius=px(14), start_angle=PI, angle=PI, stroke_color=INK, stroke_width=sw(4))
    guard.move_to(barrel.get_left() + RIGHT * px(20) + DOWN * px(16))
    return VGroup(barrel, stock, guard).rotate(12 * DEGREES)


def sewing_machine() -> VGroup:
    base = RoundedRectangle(width=px(230), height=px(32), corner_radius=px(10), fill_color=WOOD, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    pillar = Rectangle(width=px(42), height=px(110), fill_color=INK, fill_opacity=1, stroke_width=0)
    pillar.move_to(base.get_top() + RIGHT * px(70) + UP * px(55))
    arm = RoundedRectangle(width=px(190), height=px(40), corner_radius=px(18), fill_color=INK, fill_opacity=1,
                           stroke_width=0).move_to(pillar.get_top() + LEFT * px(60) + DOWN * px(6))
    head = Rectangle(width=px(30), height=px(56), fill_color=INK, fill_opacity=1, stroke_width=0)
    head.move_to(arm.get_left() + RIGHT * px(16) + DOWN * px(30))
    needle = Line(head.get_bottom(), head.get_bottom() + DOWN * px(22), stroke_color=DIM, stroke_width=sw(4))
    wheel = Circle(radius=px(26), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    wheel.move_to(pillar.get_top() + RIGHT * px(28) + DOWN * px(12))
    return VGroup(base, pillar, arm, head, needle, wheel)


def mini_strip(w_key: float = 30) -> VGroup:
    keys = VGroup()
    for i, ch in enumerate(TOP):
        k = VGroup(RoundedRectangle(width=px(w_key), height=px(w_key), corner_radius=px(6), fill_color=YELLOW,
                                    fill_opacity=1, stroke_color=INK, stroke_width=sw(3)),
                   label(ch, 22, weight=900))
        k[1].move_to(k[0])
        keys.add(k)
    keys.arrange(RIGHT, buff=px(3))
    return keys


def device(kind: str) -> VGroup:
    """Small drawings for the inheritance chain, each with the same lit top row."""
    strip = mini_strip()
    if kind == "typewriter":
        body = Polygon(P(-100, 40), P(100, 40), P(80, -30), P(-80, -30), fill_color=INK, fill_opacity=1,
                       stroke_color=INK, stroke_width=sw(4)).move_to(ORIGIN)
        roll = RoundedRectangle(width=px(170), height=px(22), corner_radius=px(11), fill_color=DIM, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(3)).next_to(body, UP, buff=px(2))
        paper = Rectangle(width=px(90), height=px(56), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(3)).next_to(roll, UP, buff=-px(4))
        paper.set_z_index(-1)
        strip.move_to(body).shift(DOWN * px(4))
        g = VGroup(paper, roll, body, strip)
    elif kind == "teletype":
        box = RoundedRectangle(width=px(200), height=px(120), corner_radius=px(16), fill_color=FAINT, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(4))
        rollc = Circle(radius=px(30), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        rollc.move_to(box.get_top() + UP * px(10))
        tape = Rectangle(width=px(30), height=px(56), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(3)).move_to(box.get_top() + UP * px(46) + RIGHT * px(60))
        strip.move_to(box).shift(DOWN * px(24))
        g = VGroup(tape, box, rollc, strip)
    elif kind == "computer":
        mon = RoundedRectangle(width=px(200), height=px(124), corner_radius=px(12), fill_color=PANEL, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(5)).shift(UP * px(40))
        scr = Rectangle(width=px(170), height=px(92), fill_color=MINT, fill_opacity=1, stroke_width=0).move_to(mon)
        stand = Rectangle(width=px(24), height=px(26), fill_color=INK, fill_opacity=1, stroke_width=0)
        stand.next_to(mon, DOWN, buff=0)
        kb = RoundedRectangle(width=px(220), height=px(46), corner_radius=px(10), fill_color=FAINT, fill_opacity=1,
                              stroke_color=INK, stroke_width=sw(4)).next_to(stand, DOWN, buff=px(8))
        strip.move_to(kb)
        g = VGroup(mon, scr, stand, kb, strip)
    else:  # phone
        body = RoundedRectangle(width=px(130), height=px(230), corner_radius=px(22), fill_color=PANEL, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(5))
        kb = Rectangle(width=px(114), height=px(70), fill_color=FAINT, fill_opacity=1, stroke_width=0)
        kb.move_to(body.get_bottom() + UP * px(50))
        strip = mini_strip(17)
        for k in strip:
            k[1].scale(0.75)
        strip.move_to(kb).shift(UP * px(14))
        g = VGroup(body, kb, strip)
    g.strip = strip
    return g


def morse(pattern: str, y: float, x0: float) -> VGroup:
    """American Morse drawn as dots; ' ' is a gap. Returns the marks left-aligned at x0."""
    out, x = VGroup(), x0
    for c in pattern:
        if c == ".":
            out.add(Circle(radius=px(15), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
                    .move_to(P(x, y)))
            x += 44
        else:
            x += 46
    return out


class Qwerty(ShortScene):
    SHORT = "qwerty"

    # ---------------------------------------------------------------- hook: the top row, the myth
    def hook_frame(self) -> dict:
        h = {}
        h["kb"] = Keyboard(modern_pos(), "sq", lit=TOP)
        h["title"] = label("QWERTY", 150, weight=900).move_to(P(540, 330))
        return h

    def hook(self):
        T = self.T
        h = self.hook_frame()
        kb = h["kb"]
        self.kb = kb
        self.add(kb.group, h["title"])
        self.wait(1 / config.frame_rate)
        # the top row lights up letter by letter
        self.play_at(T.word("hook", "Ասում"), *[kb.keys[c].shape.animate.set_fill(PANEL) for c in TOP], run_time=0.4)
        for c in TOP:
            kb.keys[c].fill = PANEL
        t0 = T.word("hook", "քվերթի")
        self.play_at(t0 - 0.1, LaggedStart(*[AnimationGroup(kb.keys[c].shape.animate.set_fill(YELLOW),
                                                            Indicate(kb.keys[c].let, color=INK, scale_factor=1.3))
                                             for c in TOP], lag_ratio=0.35), run_time=1.3)
        for c in TOP:
            kb.keys[c].fill = YELLOW
        # the myth
        snail = ic("1F40C", 120)
        myth = label("«հորինել են, որ դանդաղեցնեն»", 46, weight=900)
        card_ = VGroup(snail, myth).arrange(RIGHT, buff=px(20))
        box = RoundedRectangle(width=card_.width + px(60), height=px(150), corner_radius=px(26), fill_color=PANEL,
                               fill_opacity=1, stroke_color=INK, stroke_width=SW)
        mcard = VGroup(box, card_.move_to(box)).move_to(P(540, 1020))
        self.play_at(T.word("hook", "հորինել"), FadeIn(mcard, shift=UP * px(20)), run_time=0.5)
        self.play_at(T.word("hook", "դանդաղեցնեն"), snail.animate.shift(RIGHT * px(30)), run_time=1.0,
                     rate_func=rate_functions.linear)
        st = stamp("առասպել").move_to(P(540, 1020))
        self.play_at(T.word("hook", "առասպել"), FadeIn(st, scale=1.9), run_time=0.35, rate_func=rate_functions.ease_out_cubic,
                     sfx="thud", sfx_when="end")
        self.play(mcard.animate.set_opacity(0.45), run_time=0.3)
        # the real story is messier: the keys jumble for a moment
        jum = shuffled_pos(SEED)
        self.play_at(T.word("hook", "խառն"), *kb.morph(jum), run_time=0.6, rate_func=rate_functions.ease_in_out_sine,
                     sfx="swish")
        self.play(*kb.morph(modern_pos()), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        self.hook_stuff = VGroup(h["title"], mcard, st)

    # ---------------------------------------------------------------- sholes: many changes, alphabetical start
    def sholes(self):
        T = self.T
        kb = self.kb
        name = title("Քրիստոֆեր Շոուլզ", 74).move_to(P(500, 236))
        years = label("1860-1870-ականներ", 36, color=DIM, weight=750).move_to(P(500, 330))
        busts = ic("1F465", 130).move_to(P(950, 250))
        self.play_at(T.start("sholes") + 0.04, FadeOut(self.hook_stuff, shift=UP * px(30)),
                     *kb.light(TOP, PANEL), run_time=0.5)
        self.play_at(T.word("sholes", "Քրիստոֆեր"), FadeIn(name[0], scale=0.7), Write(name[1]), FadeIn(years),
                     run_time=0.8)
        self.play_at(T.word("sholes", "ընկերների"), FadeIn(busts, scale=0.5, shift=UP * px(20)), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        pl = platen(540, 545, 600, 120, lines=0)
        self.play_at(T.word("sholes", "գրամեքենա"), FadeIn(pl, shift=DOWN * px(20)), run_time=0.6)
        # changed many times (made-up intermediate layouts)
        sk = tag("սխեմատիկ պատկեր").move_to(P(890, 1010))
        self.play_at(T.word("sholes", "Ստեղնաշարը"), FadeIn(sk), *kb.morph(shuffled_pos(SEED + 1)), run_time=0.7,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play_at(T.word("sholes", "բազմիցս"), *kb.morph(shuffled_pos(SEED + 2)), run_time=0.55,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play(*kb.morph(shuffled_pos(SEED + 3)), run_time=0.55, rate_func=rate_functions.ease_in_out_sine)
        # the first versions: nearly alphabetical, piano-like keys in two rows
        self.play_at(T.word("sholes", "այբբենական"), *kb.morph(piano_pos(), "piano"), run_time=1.0,
                     rate_func=rate_functions.ease_in_out_sine, sfx="ding", sfx_when="end")
        abc = VGroup(*[kb.keys[c] for c in "ABCDEFG"])
        self.play(LaggedStart(*[Indicate(k.let, color=INK, scale_factor=1.35) for k in abc], lag_ratio=0.15),
                  run_time=1.0)
        self.sh = VGroup(name, years, busts, sk)
        self.platen = pl

    # ---------------------------------------------------------------- jam: typebars that may tangle
    def jam(self):
        T = self.T
        kb = self.kb
        C = P(540, 360)
        R = 430
        n = 21
        rng = np.random.default_rng(SEED)
        others = [c for c in LETTERS if c not in "TH"]
        rng.shuffle(others)
        letters = others[:9] + ["T", "H"] + others[9:19]
        angs = np.linspace(-PI + 0.32, -0.32, n)
        ext = [ValueTracker(0.28) for _ in range(n)]
        colors = [INK] * n
        bars, labs = VGroup(), VGroup()
        piv = []
        for i in range(n):
            p = C + px(R) * np.array([np.cos(angs[i]), np.sin(angs[i]), 0.0])
            piv.append(p)
            b = Line(p, p + (C - p) * 0.28, stroke_color=INK, stroke_width=sw(11))
            b.add_updater(lambda m, i=i: m.put_start_and_end_on(piv[i], piv[i] + (C - piv[i]) * ext[i].get_value()))
            bars.add(b)
            labs.add(label(letters[i], 30, weight=900).move_to(C + px(R + 36) * np.array([np.cos(angs[i]),
                                                                                           np.sin(angs[i]), 0.0])))
        roll = platen(540, 318, 520, 120, lines=3)
        dotc = Circle(radius=px(10), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(C)
        self.play_at(T.start("jam") + 0.04, FadeOut(VGroup(kb.group, self.platen, self.sh), shift=DOWN * px(30)),
                     FadeIn(roll), FadeIn(bars), FadeIn(labs), FadeIn(dotc), run_time=0.7)
        self.jam_extra = []
        iT, iH = letters.index("T"), letters.index("H")
        # a frequent pair side by side: they swing together and tangle
        hl = VGroup(*[Circle(radius=px(28), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(labs[i])
                      .set_z_index(-1) for i in (iT, iH)])
        self.play_at(T.word("jam", "հաճախակի"), FadeIn(hl), run_time=0.3)
        self.play(ext[iT].animate.set_value(0.86), ext[iH].animate.set_value(0.86), run_time=0.35,
                  rate_func=rate_functions.ease_in_quad)
        bars[iT].set_color(PINK)
        bars[iH].set_color(PINK)
        meet = piv[iT] + (C - piv[iT]) * 0.86
        self.sfx("thud")  # the two typebars collide
        self.play(Wiggle(VGroup(bars[iT], bars[iH]), scale_value=1.0, rotation_angle=0.02 * TAU, n_wiggles=4),
                  Flash(meet, color=PINK, line_length=px(22), flash_radius=px(30)), run_time=0.6)
        # moved apart (the story says)
        far = (3, n - 4)
        self.play_at(T.word("jam", "հեռացրին"), ext[iT].animate.set_value(0.28), ext[iH].animate.set_value(0.28),
                     run_time=0.35)
        bars[iT].set_color(INK)
        bars[iH].set_color(INK)
        # swap labels: T and H go to far slots, those letters come to the middle
        swaps = []
        for i, j in ((iT, far[0]), (iH, far[1])):
            swaps += [labs[i].animate.move_to(labs[j].get_center()), labs[j].animate.move_to(labs[i].get_center()),
                      hl[0 if i == iT else 1].animate.move_to(labs[j].get_center())]
        self.play(*swaps, run_time=0.8, rate_func=rate_functions.ease_in_out_sine)
        # typing with them apart: they strike one after the other, no tangle
        for j in far:
            self.play(ext[j].animate.set_value(0.97), run_time=0.22, rate_func=rate_functions.ease_in_quad)
            self.play(ext[j].animate.set_value(0.28), run_time=0.22)
        ok = check_mark(70, TEAL, 14).move_to(P(800, 640))
        self.play_at(T.word("jam", "չխճճվեն"), Create(ok), run_time=0.4)
        # maybe it played a part, but historians still argue
        q = label("?", 150, color=PINK, weight=900).move_to(P(540, 600))
        self.play_at(T.word("jam", "Գուցե"), FadeOut(ok), FadeIn(q, scale=0.5), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        b1 = ic("1F4AC", 130).move_to(P(220, 960))
        b2 = ic("1F4AC", 130).flip(UP).move_to(P(860, 960))
        q1 = label("?", 60, color=PINK, weight=900).move_to(b1).shift(UP * px(10))
        q2 = label("!", 60, color=INK, weight=900).move_to(b2).shift(UP * px(10))
        argue = label("պատմաբանները վիճում են", 40, weight=900).move_to(P(540, 1080))
        self.play_at(T.word("jam", "պատմաբանները"), FadeIn(VGroup(b1, q1), shift=RIGHT * px(20)),
                     FadeIn(VGroup(b2, q2), shift=LEFT * px(20)), FadeIn(argue, shift=UP * px(10)), run_time=0.6)
        self.play_at(T.word("jam", "վիճում"), Wiggle(VGroup(b1, q1), n_wiggles=3), Wiggle(VGroup(b2, q2), n_wiggles=3),
                     run_time=0.5)
        for b in bars:
            b.clear_updaters()
        self.jm = VGroup(roll, bars, labs, dotc, hl, q, b1, b2, q1, q2, argue)

    # ---------------------------------------------------------------- telegraph: Morse operators shaped it
    def telegraph(self):
        T = self.T
        kb = self.kb
        s = src("Yasuoka & Yasuoka, 2011")
        paper = RoundedRectangle(width=px(640), height=px(230), corner_radius=px(20), fill_color=PANEL, fill_opacity=1,
                                 stroke_color=INK, stroke_width=SW).move_to(P(540, 330))
        t1 = label("On the Prehistory of QWERTY", 44, weight=900).move_to(P(540, 300))
        t2 = label("Koichi & Motoko Yasuoka", 32, color=DIM, weight=750).move_to(P(540, 370))
        lines = VGroup(*[Line(P(300, 410 + 0 * k), P(780, 410), stroke_color=FAINT, stroke_width=sw(6))
                         for k in range(1)])
        doc = VGroup(paper, t1, t2, lines)
        self.play_at(T.word("telegraph", "Երկու"), FadeOut(self.jm, shift=UP * px(30)), FadeIn(s),
                     FadeIn(doc, shift=UP * px(20)), run_time=0.7, sfx="whoosh", sfx_when="mid")
        # telegraph operators: the key clicks, Morse runs down the wire into the keyboard
        tk = telegraph_key().move_to(P(230, 600))
        wire = VMobject(stroke_color=INK, stroke_width=sw(5))
        wire.set_points_as_corners([P(390, 600), P(540, 600), P(540, 520), P(1000, 520)])
        kb.group.scale(0.8, about_point=P(540, 744)).move_to(P(560, 880))
        self.play_at(T.word("telegraph", "Առաջին"), doc.animate.scale(0.6).move_to(P(540, 230)),
                     FadeIn(tk, shift=RIGHT * px(30)), run_time=0.6)
        self.play_at(T.word("telegraph", "հեռագրիչներն"), Create(wire), FadeIn(kb.group, shift=UP * px(20)),
                     run_time=0.6)
        # dots and dashes: the lever taps, marks travel along the wire
        marks = []
        pattern = [(0.15, "."), (0.15, "."), (0.4, "-"), (0.15, "."), (0.4, "-"), (0.4, "-"), (0.15, ".")]
        anims = []
        gap = 0.3
        for k, (dur, c) in enumerate(pattern):
            m = (Circle(radius=px(11), fill_color=TEAL, fill_opacity=1, stroke_width=0) if c == "." else
                 RoundedRectangle(width=px(40), height=px(16), corner_radius=px(8), fill_color=TEAL, fill_opacity=1,
                                  stroke_width=0)).move_to(P(390, 600))
            anims.append(Succession(Wait(gap * k), FadeIn(m, run_time=0.05),
                                    MoveAlongPath(m, wire.copy(), run_time=1.2, rate_func=rate_functions.linear),
                                    FadeOut(m, run_time=0.05)))
            anims.append(Succession(Wait(gap * k), Rotate(tk.arm, angle=-0.09, about_point=tk.pivot, run_time=dur / 2),
                                    Rotate(tk.arm, angle=0.09, about_point=tk.pivot, run_time=dur / 2)))
        self.play(*anims, run_time=gap * (len(pattern) - 1) + 1.35)
        # turned into text quickly: keys flash, the page fills
        page = platen(700, 700, 380, 110, lines=0)
        page_lines = VGroup(*[Line(P(605, 612 + 22 * k), P(795 - (60 if k == 3 else 0), 612 + 22 * k),
                                   stroke_color=FAINT, stroke_width=sw(6)) for k in range(4)])
        flash_keys = [kb.keys[c] for c in "EOTNASRIHL"]
        self.play_at(T.word("telegraph", "վերածում") - 0.4, FadeOut(wire), FadeIn(page),
                     LaggedStart(*[Indicate(k.shape, color=YELLOW, scale_factor=1.15) for k in flash_keys],
                                 lag_ratio=0.2),
                     LaggedStart(*[Create(l) for l in page_lines], lag_ratio=0.3), run_time=1.4)
        # the keyboard changed for their needs: toward the modern rows, Z still elsewhere
        self.play_at(T.word("telegraph", "Ստեղնաշարը"), FadeOut(page), FadeOut(page_lines), FadeOut(tk),
                     *self.kb_to(TELE0, "sq", scale=0.8, centre=(560, 880)), run_time=1.0,
                     rate_func=rate_functions.ease_in_out_sine)
        # American Morse: Z looks like S followed by E
        lz = VGroup(label("Z", 64, weight=900).move_to(P(200, 440)), morse("... .", 440, 300))
        lse = VGroup(label("S E", 64, weight=900).move_to(P(200, 560)), morse("... .", 560, 300))
        cap = label("ամերիկյան Մորզեի կոդ", 34, color=DIM, weight=750).move_to(P(560, 360))
        self.play_at(T.word("telegraph", "Օրինակ"), doc.animate.set_opacity(0), FadeIn(cap), run_time=0.4)
        self.play_at(T.word("telegraph", "տառ"), FadeIn(lz[0]), LaggedStart(*[GrowFromCenter(d) for d in lz[1]],
                                                                              lag_ratio=0.2), run_time=0.7)
        self.play_at(T.word("telegraph", "երկու"), FadeIn(lse[0]),
                     LaggedStart(*[GrowFromCenter(d) for d in lse[1]], lag_ratio=0.2), run_time=0.7)
        # the same dots: row 2 slides onto row 1 and back
        self.play(lse[1].animate.shift(UP * px(120)), run_time=0.5, rate_func=rate_functions.there_and_back_with_pause)
        same = SurroundingRectangle(VGroup(lz[1], lse[1]), color=TEAL, buff=px(16), corner_radius=px(16),
                                    stroke_width=sw(7))
        self.play_at(max(self.now, T.word("telegraph", "շփոթվում") + 0.6), Create(same), run_time=0.5)
        # so Z went right next to S and E
        self.play_at(T.word("telegraph", "դրեցին"), *self.kb_to(NEAR, "sq", scale=0.8, centre=(560, 880)),
                     run_time=1.0, rate_func=rate_functions.ease_in_out_sine, sfx="chime", sfx_when="end")
        self.play(*kb.light("ZSE", TEAL), run_time=0.5)
        self.play_at(T.speech_end("telegraph") + 0.3,
                     LaggedStart(*[Indicate(kb.keys[c], color=TEAL, scale_factor=1.15) for c in "ZSE"],
                                 lag_ratio=0.3), Indicate(same, color=TEAL), run_time=1.4)
        self.tg = VGroup(doc, lz, lse, cap, same, s)

    def kb_to(self, pos: dict, kind: str, scale: float = 1.0, centre: tuple = (540, 744)) -> list:
        """Morph to a layout drawn at a scale about a centre (the keyboard frame follows)."""
        cx, cy = centre
        scaled = {ch: (cx + (x - 540) * scale, cy + (y - 744) * scale) for ch, (x, y) in pos.items()}
        return self.kb.morph(scaled, kind, scale)

    # ---------------------------------------------------------------- remington: arms and sewing machines, 1873
    def remington(self):
        T = self.T
        kb = self.kb
        s = src("1873 · սխեմատիկ դասավորություն")
        body = typewriter_body()
        pl = platen(540, 500, 560, 170, lines=4)
        name = title("Ռեմինգթոն", 80).move_to(P(540, 222))
        yr = label("1873", 44, color=DIM, weight=850).move_to(P(540, 312))
        self.play_at(T.start("remington") + 0.04, FadeOut(self.tg, shift=UP * px(30)), FadeIn(s),
                     kb.group.animate.scale(1 / 0.8).move_to(P(540, 744)), run_time=0.6)
        t_tw = self.now
        self.play(FadeOut(kb.frame), FadeIn(body), FadeIn(pl, shift=DOWN * px(20)),
                  *kb.morph(NEAR, "round", fills={c: PANEL for c in "ZSE"}), FadeIn(name[0], scale=0.7), Write(name[1]),
                  FadeIn(yr), run_time=0.8)
        self.sfx("whoosh", at=(t_tw + self.now) / 2)  # the keyboard becomes a typewriter
        self.bring_to_front(*kb.keys.values())
        gun = rifle().move_to(P(170, 400))
        sew = sewing_machine().move_to(P(915, 395))
        self.play_at(T.word("remington", "զենք"), FadeIn(gun, scale=0.6, shift=UP * px(20)), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("remington", "կարի"), FadeIn(sew, scale=0.6, shift=UP * px(20)), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        # by then the keyboard was almost like this
        self.play_at(T.word("remington", "Այդ"), FadeOut(gun, shift=UP * px(20)), FadeOut(sew, shift=UP * px(20)),
                     run_time=0.5)
        ghost = VGroup(*[RoundedRectangle(width=px(84), height=px(84), corner_radius=px(14), stroke_color=YELLOW,
                                          stroke_width=sw(5)).move_to(P(*modern_pos()[c])) for c in "RM"])
        self.play_at(T.word("remington", "գրեթե"), *kb.light("QWE", YELLOW), *kb.light("TY", YELLOW), run_time=0.5)
        self.play(Create(ghost), Indicate(kb.keys["R"], color=PINK), Indicate(kb.keys["M"], color=PINK), run_time=0.7)
        self.rm = dict(body=body, pl=pl, name=name, yr=yr, ghost=ghost, s=s)

    # ---------------------------------------------------------------- standard and the chain of machines
    def standard(self):
        T = self.T
        kb = self.kb
        r = self.rm
        s = src("1893")
        facts = VGroup(*[ic("1F3ED", 110).move_to(P(x, 300)) for x in (170, 410, 670, 910)])
        tw = VGroup(r["body"], *kb.keys.values())
        self.play_at(T.start("standard") + 0.04, FadeOut(VGroup(r["name"], r["yr"], r["s"], r["pl"])), FadeIn(s),
                     LaggedStart(*[FadeIn(f, shift=DOWN * px(20)) for f in facts], lag_ratio=0.15), run_time=0.7)
        one = ic("1F3ED", 150).move_to(P(540, 300))
        self.play_at(T.word("standard", "միավորվեցին"), *[f.animate.move_to(P(540, 300)).set_opacity(0.0)
                                                         for f in facts], FadeIn(one, scale=0.6), run_time=0.8)
        # QWERTY became the standard: the last two keys snap into place, the top row lights
        badge = pill("ստանդարտ", YELLOW, INK, 40, 900, INK).move_to(P(540, 445))
        self.play_at(T.word("standard", "քվերթին"), *kb.morph(modern_pos(), fills={"R": YELLOW, "M": PANEL}),
                     FadeOut(r["ghost"]), run_time=0.7)
        self.play_at(T.word("standard", "ստանդարտ"), FadeIn(badge, scale=1.6), run_time=0.4,
                     rate_func=rate_functions.ease_out_back, sfx="ding", sfx_when="end")
        # inherited, machine to machine: the same lit top row passed on like a baton
        xs = [150, 410, 670, 930]
        baton = pill("QWERTY", YELLOW, INK, 34, 900, INK).move_to(P(150, 600))
        devs = [device(k).move_to(P(x, 720)) for k, x in zip(("typewriter", "teletype", "computer", "phone"), xs)]
        names = [label(t, 30, weight=900).move_to(P(x, 880)) for t, x in
                 zip(("գրամեքենա", "հեռատիպ", "համակարգիչ", "հեռախոս"), xs)]
        arrows = [Arrow(P(xs[i] + 105, 720), P(xs[i + 1] - 105, 720), buff=0, stroke_color=INK, stroke_width=sw(7),
                        tip_length=px(22), max_tip_length_to_length_ratio=0.4) for i in range(3)]
        self.play_at(T.word("standard", "Հետո"), FadeOut(one), FadeOut(badge),
                     tw.animate.scale(0.21).move_to(P(150, 720)).set_opacity(0), FadeIn(devs[0], scale=0.6),
                     FadeIn(names[0]), FadeIn(baton, shift=DOWN * px(20)), run_time=0.8)
        self.remove(tw)
        for i, word in ((1, "հեռատիպերին"), (2, "համակարգիչներին"), (3, "հեռախոսներին")):
            self.play_at(T.word("standard", word), GrowArrow(arrows[i - 1]), FadeIn(devs[i], scale=0.6),
                         FadeIn(names[i]), baton.animate.move_to(P(xs[i], 600)), run_time=0.6,
                         rate_func=rate_functions.ease_in_out_sine, sfx=f"pluck{i}", sfx_when="end")
        # every new machine inherited the previous one's layout
        inh = label("ժառանգեց", 40, color=INK, weight=900).move_to(P(540, 1000))
        hl = hilite(inh)
        self.play_at(T.word("standard", "Ամեն"), baton.animate.move_to(P(xs[0], 600)), run_time=0.5)
        self.play_at(T.word("standard", "ժառանգեց"), FadeIn(inh, shift=UP * px(10)), GrowFromEdge(hl, LEFT),
                     run_time=0.5)
        for i in range(1, 4):
            self.play(baton.animate.move_to(P(xs[i], 600)), Indicate(devs[i].strip, color=YELLOW, scale_factor=1.2),
                      run_time=0.55, rate_func=rate_functions.ease_in_out_sine)
        # nobody had to relearn: during the pause the baton runs the chain once more
        self.play_at(T.speech_end("standard") + 0.2, baton.animate.move_to(P(xs[0], 600)), run_time=0.5)
        for i in range(1, 4):
            self.play(baton.animate.move_to(P(xs[i], 600)), run_time=0.45, rate_func=rate_functions.ease_in_out_sine)
        for k in kb.keys.values():
            k.set_opacity(1)
        self.chain = VGroup(*devs, *names, *arrows, baton, inh, hl, s, facts)

    # ---------------------------------------------------------------- armenian phonetic layout
    def armenian(self):
        T = self.T
        kb = self.kb
        for ch, k in kb.keys.items():
            k.shape.become(key_shape("sq", PANEL).move_to(P(*modern_pos()[ch])))
            k.kind, k.fill = "sq", PANEL
            k.let.become(label(ch, 46, weight=850).move_to(P(*modern_pos()[ch])))
            k.let.set_z_index(1)
        kb.frame.set_opacity(1)
        head = VGroup(label("հայերեն հնչյունային", 60, weight=900), label("դասավորություն", 60, weight=900))
        head.arrange(DOWN, buff=px(18)).move_to(P(540, 380))
        self.play_at(T.start("armenian") + 0.04, FadeOut(self.chain, shift=UP * px(30)), FadeIn(kb.group, shift=UP * px(20)),
                     run_time=0.7)
        self.play_at(T.word("armenian", "հայերեն"), FadeIn(head, shift=DOWN * px(12)), run_time=0.5)
        # every letter key flips to its Armenian letter (Windows Armenian Phonetic)
        order = sorted(LETTERS, key=lambda c: np.linalg.norm(np.array(modern_pos()[c]) - np.array(modern_pos()["A"])))
        flips, corners = [], VGroup()
        for ch in order:
            k = kb.keys[ch]
            if ch in ARM:
                new = label(ARM[ch], 50, weight=900).move_to(k.shape.get_center() + UP * px(4)).set_z_index(1)
                small = label(ch, 24, color=DIM, weight=750).move_to(k.shape.get_corner(DR) + UP * px(20) + LEFT * px(18))
                small.set_z_index(1)
                corners.add(small)
                flips.append(AnimationGroup(FadeTransform(k.let, new), FadeIn(small)))
                k.newlet = new
            else:
                flips.append(k.let.animate.set_opacity(0.3))
        self.play_at(T.word("armenian", "տառերը"), LaggedStart(*flips, lag_ratio=0.06), run_time=2.2, sfx="swish")
        for ch in ARM:
            kb.keys[ch].remove(kb.keys[ch].let)
            kb.keys[ch].let = kb.keys[ch].newlet
            kb.keys[ch].add(kb.keys[ch].let)
        for ch, word in (("A", "Ա"), ("S", "Ս")):
            self.play_at(T.word("armenian", word), kb.keys[ch].shape.animate.set_fill(YELLOW),
                         Indicate(kb.keys[ch].let, color=INK, scale_factor=1.5), run_time=0.45)
        self.arm = VGroup(head, corners)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        kb = self.kb
        myth = label("«հորինեցին, որ դանդաղեցնեն»", 52, weight=900).move_to(P(540, 300))
        low = VGroup(kb.group, self.arm[1])
        self.play_at(T.start("takeaway") + 0.02, FadeOut(self.arm[0], shift=UP * px(20)),
                     low.animate.scale(0.62).move_to(P(540, 990)).set_opacity(0.35),
                     FadeIn(myth, shift=DOWN * px(12)), run_time=0.5)
        wrong = stamp("սխալ", PINK, 64).move_to(P(540, 300))
        self.play_at(T.word("takeaway", "սխալ"), FadeIn(wrong, scale=1.9), myth.animate.set_opacity(0.45),
                     run_time=0.35, rate_func=rate_functions.ease_out_cubic, sfx="thud", sfx_when="end")
        # the plain truth, word by word
        lines = [["Ամեն", "նոր", "մեքենա"], ["ժառանգեց", "նախորդի"], ["ստեղնաշարը"]]
        words, rows = [], VGroup()
        for line_ in lines:
            row = VGroup(*[label(w, 78, weight=900) for w in line_]).arrange(RIGHT, buff=px(26))
            rows.add(row)
            words += list(row)
        rows.arrange(DOWN, buff=px(30)).move_to(P(540, 600))
        for w in words:
            w.set_opacity(0.18)
        hl = hilite(rows[1][0], YELLOW)
        self.play_at(T.word("takeaway", "Իսկ"), FadeOut(VGroup(myth, wrong), shift=UP * px(20)), FadeIn(rows),
                     run_time=0.5)
        spoken = ["ամեն", "նոր", "մեքենա", "ժառանգեց", "նախորդի", "ստեղնաշարը"]
        for w, sw_ in zip(words, spoken):
            self.play_at(T.word("takeaway", sw_), w.animate.set_opacity(1), run_time=0.25)
            if sw_ == "ժառանգեց":
                self.play(GrowFromEdge(hl, LEFT), run_time=0.3)
        # back to the first frame for the loop, while Remotion plays the end card over it
        h = self.hook_frame()
        first = VGroup(h["kb"].group, h["title"])
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(rows, hl, kb.group, self.arm[1])), FadeIn(first), run_time=0.8)

    BEATS = ["hook", "sholes", "jam", "telegraph", "remington", "standard", "armenian", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
