"""QWERTY Short (03_shorts/qwerty): "made to slow typists down" is a myth; Sholes's keyboard changed many times from a
near-alphabetical start; jamming typebars may have played a part (disputed); the Yasuokas showed telegraph operators
shaped it (American Morse Z looks like "S E", so Z sits next to S and E); Remington took it over (1873), the big makers
standardised it (1893), every new machine inherited it; it is not the best layout, but nobody gains by switching first;
it reached the Armenian phonetic layout too. Timed from qwerty/build/timeline.json (DECISIONS #42).

v5 (2026-12-22, Aik's comments of 11 Dec): fully in Manim on the shared layout (#65, #73); a livelier hook (letters fly
out of the keys, a snail on the keyboard); the Morse comparison large and centred; the chain of machines in two rows with
readable key strips (they used to end as plain yellow blocks); the new beat `stuck`; short pauses; source cards.

Facts and their sources: qwerty/PLAN.md. The intermediate prototype layouts and the "almost QWERTY" Remington layout are
schematic (tagged), not reconstructions. Middle-row shares in `stuck` are our own sum over Norvig's letter frequencies:
QWERTY 32.46%, Dvorak 70.36%. Icons: OpenMoji (qwerty/assets/credits.json); everything else is drawn here.

Colours: yellow = QWERTY, pink = the myth, the jam, a doubt, teal = the telegraph story and the Dvorak layout.

Render: python tools/make_short.py qwerty [--quick] (from 03_shorts/).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import HAIR_STYLES, Head, Person  # noqa: E402
from layout import CX, SOURCE_Y  # noqa: E402

ICONS = SHORTS / "qwerty" / "assets" / "openmoji"
SEED = 509
WOOD = "#B98A5E"
ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
LETTERS = "".join(ROWS)
TOP = "QWERTY"
DVORAK = {"PYFGCRL": (3, 0), "AOEUIDHTNS": (0, 1), "QJKXBMWVZ": (1, 2)}  # letters: (first slot, row)
HOME_QWERTY, HOME_DVORAK = 32, 70  # % of English letters on the middle row (see the docstring)
# Armenian phonetic keyboard, the letter keys of Windows' "Armenian Phonetic" layout (kbdarmph; checked on
# kbdlayout.info/kbdarmph, 2026-12-07). R is Ռ there (Ր sits on the 8 key).
ARM = {"Q": "Ք", "W": "Ո", "E": "Ե", "R": "Ռ", "T": "Տ", "Y": "Ը", "U": "Ւ", "I": "Ի", "O": "Օ", "P": "Պ",
       "A": "Ա", "S": "Ս", "D": "Դ", "F": "Ֆ", "G": "Գ", "H": "Հ", "J": "Յ", "K": "Կ", "L": "Լ",
       "Z": "Զ", "X": "Ղ", "C": "Ց", "V": "Վ", "B": "Բ", "N": "Ն", "M": "Մ"}
IO = rate_functions.ease_in_out_sine
BACK = rate_functions.ease_out_back

# ---------------------------------------------------------------- keyboard geometry (Remotion px, 800 px wide)
PITCH, KEY, KB_Y = 77, 69, 720


def ic(code: str, h: float) -> VMobject:
    return icon(ICONS / f"{code}.svg", h)


def slot(i: int, row: int, off: tuple = (0, 19, 57)) -> tuple:
    return CX - 4.5 * PITCH + off[row] + PITCH * i, KB_Y + PITCH * (row - 1)


def modern_pos() -> dict:
    return {ch: slot(i, r) for r, row in enumerate(ROWS) for i, ch in enumerate(row)}


def dvorak_pos() -> dict:
    return {ch: slot(i0 + i, r, (0, 6, 12)) for row, (i0, r) in DVORAK.items() for i, ch in enumerate(row)}


def piano_pos() -> dict:
    """The early piano-key prototype: two near-alphabetical rows (schematic)."""
    out = {ch: (CX - 9 + 58 * (i - 6), KB_Y - 54) for i, ch in enumerate("ABCDEFGHIJKLM")}
    out.update({ch: (CX + 9 + 58 * (i - 6), KB_Y + 54) for i, ch in enumerate("NOPQRSTUVWXYZ")})
    return out


def shuffled_pos(seed: int) -> dict:
    """A made-up intermediate layout: the modern slots, letters shuffled (schematic, not a real prototype)."""
    slots = list(modern_pos().values())
    perm = np.random.default_rng(seed).permutation(len(LETTERS))
    return {ch: slots[perm[i]] for i, ch in enumerate(LETTERS)}


def swapped(pos: dict, a: str, b: str) -> dict:
    out = dict(pos)
    out[a], out[b] = pos[b], pos[a]
    return out


NEAR = swapped(modern_pos(), "R", "M")  # "almost like this" (schematic)
TELE0 = swapped(NEAR, "Z", "N")         # before Z moves next to S and E


def key_shape(kind: str, fill: str) -> VMobject:
    st = dict(fill_color=fill, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    if kind == "piano":
        return RoundedRectangle(width=px(50), height=px(88), corner_radius=px(9), **st)
    if kind == "round":
        return Circle(radius=px(33), **st)
    return RoundedRectangle(width=px(KEY), height=px(KEY), corner_radius=px(12), **st)


class Key(VGroup):
    def __init__(self, ch: str, kind: str = "sq", fill: str = PANEL):
        super().__init__()
        self.ch, self.kind, self.fill = ch, kind, fill
        self.shape = key_shape(kind, fill)
        self.let = label(ch, 38, weight=850).set_z_index(2)  # an animated cap is re-added on top: the letter stays above
        self.add(self.shape, self.let)


class Keyboard:
    """One keyboard morphed between layouts; dy moves the whole of it down from KB_Y."""

    def __init__(self, pos: dict, kind: str = "sq", lit: str = "", dy: float = 0):
        self.dy = dy
        self.keys = {ch: Key(ch, kind, YELLOW if ch in lit else PANEL) for ch in LETTERS}
        for ch, k in self.keys.items():
            k.move_to(P(pos[ch][0], pos[ch][1] + dy))
        self.frame = RoundedRectangle(width=px(800), height=px(266), corner_radius=px(28), fill_color=FAINT,
                                      fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(CX, KB_Y + dy))
        self.frame.set_z_index(-1)
        self.group = VGroup(self.frame, *self.keys.values())

    def morph(self, pos: dict, kind: str | None = None, fills: dict | None = None) -> list:
        """Move every key to its slot (and change its shape); fills = new colours, applied in the same animation (two
        .animate calls on one shape in one play would cancel each other)."""
        anims = []
        for ch, k in self.keys.items():
            tgt = P(pos[ch][0], pos[ch][1] + self.dy)
            new_kind = kind or k.kind
            recolour = fills is not None and ch in fills
            if recolour:
                k.fill = fills[ch]
            if new_kind != k.kind:
                k.kind = new_kind
                anims.append(Transform(k.shape, key_shape(new_kind, k.fill).move_to(tgt)))
            elif recolour:
                anims.append(k.shape.animate.move_to(tgt).set_fill(k.fill))
            else:
                anims.append(k.shape.animate.move_to(tgt))
            anims.append(k.let.animate.move_to(tgt))
        return anims

    def light(self, chars: str, color: str = YELLOW) -> list:
        for ch in chars:
            self.keys[ch].fill = color
        return [self.keys[ch].shape.animate.set_fill(color) for ch in chars]

    def press(self, ch: str, d: float = 9):
        return self.keys[ch].animate(rate_func=there_and_back).shift(DOWN * px(d))

    def at(self, ch: str) -> np.ndarray:
        return self.keys[ch].shape.get_center()


# ---------------------------------------------------------------- drawn machines and people
def platen(cx: float, y: float, w: float = 440, paper_h: float = 150, lines: int = 0) -> VGroup:
    paper = Rectangle(width=px(w * 0.55), height=px(paper_h), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4)).move_to(P(cx, y - paper_h / 2 + 6))
    txt = VGroup(*[Line(P(cx - w * 0.22, y - paper_h + 26 + 22 * k), P(cx + w * (0.22 if k % 3 else 0.1), y - paper_h + 26 + 22 * k),
                        stroke_color=FAINT, stroke_width=sw(6)) for k in range(lines)])
    roll = RoundedRectangle(width=px(w), height=px(46), corner_radius=px(23), fill_color=INK, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(4)).move_to(P(cx, y))
    knobs = VGroup(*[Circle(radius=px(26), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
                     .move_to(P(cx + s * (w / 2 + 14), y)) for s in (-1, 1)])
    g = VGroup(paper, txt, roll, knobs)
    g.paper = paper
    return g


def typewriter_body() -> VGroup:
    """A flat drawing of an early typewriter around the keyboard rows (no brand, no logo)."""
    y0, y1 = KB_Y - 146, KB_Y + 146
    housing = Polygon(P(210, y0 + 6), P(870, y0 + 6), P(910, y0 - 50), P(170, y0 - 50), fill_color=DIM, fill_opacity=1,
                      stroke_color=INK, stroke_width=SW)
    body = RoundedRectangle(width=px(800), height=px(y1 - y0), corner_radius=px(38), fill_color=INK, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW).move_to(P(CX, KB_Y))
    return VGroup(housing, body).set_z_index(-1)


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
    g.arm = arm
    return g


def rifle() -> VGroup:
    barrel = Rectangle(width=px(200), height=px(14), fill_color=INK, fill_opacity=1, stroke_width=0)
    stock = Polygon(P(0, 0), P(100, -6), P(110, 10), P(36, 46), P(0, 42), fill_color=WOOD, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).next_to(barrel, LEFT, buff=-px(10)).shift(DOWN * px(14))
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


def mini_strip(w_key: float, text: float) -> VGroup:
    """Q W E R T Y as six small yellow keys, the letters large enough to read on a phone."""
    keys = VGroup()
    for ch in TOP:
        cap = RoundedRectangle(width=px(w_key), height=px(w_key), corner_radius=px(w_key * 0.2), fill_color=YELLOW,
                               fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
        keys.add(VGroup(cap, label(ch, text, weight=900).move_to(cap)))
    return keys.arrange(RIGHT, buff=px(3))


def device(kind: str) -> VGroup:
    """A machine of the inheritance chain, about 300 px wide, each with the same lit top row (g.strip)."""
    st = dict(fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    strip = mini_strip(38, 29)
    if kind == "typewriter":
        body = Polygon(P(-150, 60), P(150, 60), P(118, -42), P(-118, -42), fill_color=INK, **st).move_to(ORIGIN)
        roll = RoundedRectangle(width=px(250), height=px(30), corner_radius=px(15), fill_color=DIM, **st).next_to(body, UP, buff=px(2))
        paper = Rectangle(width=px(130), height=px(78), fill_color=PANEL, **st).next_to(roll, UP, buff=-px(5))
        strip.move_to(body).shift(DOWN * px(8))
        g = VGroup(paper, roll, body, strip)
    elif kind == "teletype":
        box = RoundedRectangle(width=px(290), height=px(160), corner_radius=px(22), fill_color=FAINT, **st)
        reel = Circle(radius=px(42), fill_color=PANEL, **st).move_to(box.get_top() + UP * px(14) + LEFT * px(50))
        tape = Rectangle(width=px(44), height=px(80), fill_color=PANEL, **st).move_to(box.get_top() + UP * px(30) + RIGHT * px(70))
        strip.move_to(box).shift(DOWN * px(30))
        g = VGroup(tape, reel, box, strip)
    elif kind == "computer":
        mon = RoundedRectangle(width=px(230), height=px(136), corner_radius=px(14), fill_color=PANEL, **st)
        scr = Rectangle(width=px(200), height=px(106), fill_color=MINT, fill_opacity=1, stroke_width=0).move_to(mon)
        stand = Rectangle(width=px(30), height=px(22), fill_color=INK, fill_opacity=1, stroke_width=0).next_to(mon, DOWN, buff=0)
        kb = RoundedRectangle(width=px(290), height=px(62), corner_radius=px(14), fill_color=FAINT, **st).next_to(stand, DOWN, buff=px(4))
        strip.move_to(kb)
        g = VGroup(mon, scr, stand, kb, strip)
    else:  # phone
        body = RoundedRectangle(width=px(190), height=px(250), corner_radius=px(28), fill_color=PANEL, **st)
        kb = Rectangle(width=px(180), height=px(84), fill_color=FAINT, fill_opacity=1, stroke_width=0)
        kb.move_to(body.get_bottom() + UP * px(58))
        strip = mini_strip(27, 23).move_to(kb).shift(UP * px(10))
        g = VGroup(body, kb, strip)
    g.strip = strip
    return g


def morse(pattern: str, y: float, x0: float, r: float = 27, step: float = 80) -> VGroup:
    """American Morse as dots; ' ' is a gap. The first dot sits at x0."""
    out, x = VGroup(), x0
    for c in pattern:
        if c == ".":
            out.add(Circle(radius=px(r), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x, y)))
        x += step
    return out


def myth_card(text: str, y: float) -> VGroup:
    return chip(text, PANEL, INK, size=48, weight=900, pad=(34, 30), radius=26).move_to(P(CX, y))


def stamp(text: str, size: float = 66) -> VGroup:
    t = label(text, size=size, weight=900, color=PINK)
    box = RoundedRectangle(width=t.width + px(70), height=t.height + px(50), corner_radius=px(16), stroke_color=PINK,
                           stroke_width=sw(9), fill_color=PANEL, fill_opacity=0.94)
    return VGroup(box, t).rotate(-7 * DEGREES).set_z_index(Z_TEXT + 2)


class Qwerty(KitScene):
    SHORT = "qwerty"
    BEATS = ["hook", "sholes", "jam", "telegraph", "remington", "standard", "stuck", "armenian", "takeaway"]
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

    def top_word(self) -> VGroup:
        """QWERTY as the title, one submobject per letter, on one baseline."""
        return label(TOP, 168, weight=900).move_to(P(CX, 330)).set_z_index(Z_TEXT)

    # ---------------------------------------------------------------- hook: letters out of the keys, the myth, the stamp
    def hook_frame(self) -> dict:
        kb = Keyboard(modern_pos(), "sq", lit=TOP)
        word = self.top_word()
        snail = ic("1F40C", 130).move_to(P(230, KB_Y - 133 - 58)).set_z_index(3)
        return {"kb": kb, "word": word, "snail": snail}

    def hook(self):
        T, k = self.T, "hook"
        h = self.hook_frame()
        kb = self.kb = h["kb"]
        word, snail = h["word"], h["snail"]
        self.add(kb.group, word, snail)
        self.wait(1 / config.frame_rate)
        # the title drops into its keys while a wave runs over the keyboard
        order = sorted(LETTERS, key=lambda c: modern_pos()[c][0])
        self.play(LaggedStart(*[kb.press(c, 13) for c in order], lag_ratio=0.06),
                  *[word[i].animate(rate_func=rate_functions.ease_in_quad).scale(0.25).move_to(kb.at(c)).set_opacity(0)
                    for i, c in enumerate(TOP)], run_time=0.75)
        big = self.top_word()
        # typed again: each key goes down and its letter jumps up into the title
        jumps = []
        for i, c in enumerate(TOP):
            goal = big[i].copy()
            big[i].scale(0.25).move_to(kb.at(c)).set_opacity(0)
            jumps.append(AnimationGroup(kb.press(c, 14), Transform(big[i], goal, path_arc=-0.7, rate_func=BACK)))
        self.play_at(T.word(k, "քվերթի") - 0.35, LaggedStart(*jumps, lag_ratio=0.24), run_time=1.5)
        self.remove(word)
        # the myth: a snail crawls over the keys
        card_ = myth_card("«որ դանդաղեցնեն»", 960)
        self.play_at(T.word(k, "հորինել"), FadeIn(card_, shift=UP * px(24)), run_time=0.4)
        crawl = T.word(k, "առասպել") - 0.1 - self.now
        x0, y0 = 230, KB_Y - 133 - 58
        self.play(UpdateFromAlphaFunc(snail, lambda m, a: m.move_to(P(x0 + 500 * a, y0 - 7 * abs(np.sin(a * 5 * PI))))),
                  run_time=crawl, rate_func=linear)
        st = stamp("առասպել").move_to(P(CX, 960))
        self.play_at(T.word(k, "առասպել"), FadeIn(st, scale=1.9), run_time=0.3, rate_func=rate_functions.ease_out_cubic,
                     sfx="thud", sfx_when="end")
        fly = UpdateFromAlphaFunc(snail, lambda m, a, p=[0.0]: (m.rotate(-(a - p[0]) * 2.2 * PI), p.__setitem__(0, a),
                                                                m.move_to(P(x0 + 500 + 420 * a, y0 - 560 * a + 330 * a * a))))
        self.play(kb.group.animate(rate_func=lambda t: np.sin(t * 6 * PI) * (1 - t)).shift(RIGHT * px(16)), fly,
                  soften_to(card_, 0.4), run_time=0.6)
        self.remove(snail)
        # the real story is messier: the keys jumble twice and settle
        self.play_at(T.word(k, "շատ") - 0.1, *kb.morph(shuffled_pos(SEED)), run_time=0.45, rate_func=IO, sfx="swish")
        self.play(*kb.morph(shuffled_pos(SEED + 7)), run_time=0.45, rate_func=IO)
        self.play(*kb.morph(modern_pos()), run_time=0.45, rate_func=IO)
        self.old = VGroup(big, card_, st)

    # ---------------------------------------------------------------- sholes: many changes, alphabetical start
    def sholes(self):
        T, k = self.T, "sholes"
        kb = self.kb
        name = title("Քրիստոֆեր Շոուլզ", 66).move_to(P(CX, 236)).set_z_index(Z_TEXT)
        self.play_at(T.start(k) - 0.25, FadeOut(self.old, shift=UP * px(30)), *kb.light(TOP, PANEL), run_time=0.45)
        self.remove(self.old)
        man = Person(height_px=250, outfit="suit", pose="stand", face="smile").place(P(235, KB_Y - 136))
        self.play_at(T.word(k, "Քրիստոֆեր"), FadeIn(name[0], scale=0.7), Write(name[1]), FadeIn(man, shift=UP * px(30)),
                     run_time=0.7)
        pal = Person(height_px=250, outfit="casual", pose="stand", face="smile").place(P(845, KB_Y - 136))
        self.play_at(T.word(k, "ընկերների"), FadeIn(pal, shift=UP * px(30)), run_time=0.45)
        pl = platen(CX, KB_Y - 172, 380, 130)
        self.play_at(T.word(k, "գրամեքենա"), FadeIn(pl, shift=DOWN * px(30)), *self.cite("1860-1870-ականներ"), run_time=0.5)
        self.play(man.pose_to("point", face="talk", run_time=0.4), pal.pose_to("point_left", face="talk", run_time=0.4))
        man.idle()
        pal.idle()
        # changed many times (made-up intermediate layouts)
        sk = tag("սխեմա").move_to(P(CX, 905))
        self.play_at(T.word(k, "Ստեղնաշարը"), FadeIn(sk), *kb.morph(shuffled_pos(SEED + 1)), run_time=0.6, rate_func=IO)
        self.play_at(T.word(k, "տարիների") + 0.1, *kb.morph(shuffled_pos(SEED + 2)), run_time=0.55, rate_func=IO)
        self.play_at(T.word(k, "բազմիցս"), *kb.morph(shuffled_pos(SEED + 3)), run_time=0.55, rate_func=IO)
        # the first versions: nearly alphabetical, piano-like keys in two rows
        self.play_at(T.word(k, "տառերը"), *kb.morph(piano_pos(), "piano"), run_time=0.8, rate_func=IO, sfx="ding",
                     sfx_when="end")
        self.play(LaggedStart(*[kb.keys[c].animate(rate_func=there_and_back).shift(UP * px(22))
                                for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ"], lag_ratio=0.07), run_time=1.5)
        self.play(man.face_to("grin", run_time=0.3), pal.face_to("grin", run_time=0.3))
        self.old = VGroup(name, sk, pl)
        self.people = [man, pal]

    # ---------------------------------------------------------------- jam: typebars that may tangle
    def jam(self):
        T, k = self.T, "jam"
        kb = self.kb
        C, R, n = P(CX, 470), 320, 21
        rng = np.random.default_rng(SEED)
        others = [c for c in LETTERS if c not in "TH"]
        rng.shuffle(others)
        letters = others[:9] + ["T", "H"] + others[9:19]
        angs = np.linspace(-PI + 0.3, -0.3, n)
        unit = [np.array([np.cos(a), np.sin(a), 0.0]) for a in angs]
        piv = [C + px(R) * u for u in unit]
        ext = [ValueTracker(0.28) for _ in range(n)]
        bars_, labs = VGroup(), VGroup()
        for i in range(n):
            b = Line(piv[i], piv[i] + (C - piv[i]) * 0.28, stroke_color=INK, stroke_width=sw(10))
            b.add_updater(lambda m, i=i: m.put_start_and_end_on(piv[i], piv[i] + (C - piv[i]) * ext[i].get_value()))
            bars_.add(b)
            labs.add(label(letters[i], 34, weight=900).move_to(C + px(R + 36) * unit[i]).set_z_index(2))
        roll = platen(CX, 430, 400, 130, lines=3)
        tip = dot(10, PINK).move_to(C)
        self.play_at(T.start(k) - 0.4, FadeOut(VGroup(kb.group, self.old), shift=DOWN * px(30)),
                     *[p.fade_to(0, run_time=0.4) for p in self.people], *self.cite(None),
                     FadeIn(roll), FadeIn(bars_), FadeIn(labs), FadeIn(tip), run_time=0.5)
        self.drop(*self.people, self.old)
        self.remove(kb.group)
        iT, iH = letters.index("T"), letters.index("H")
        hl = VGroup(*[Circle(radius=px(30), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(labs[i]).set_z_index(1)
                      for i in (iT, iH)])
        # two letters often used one after the other: they swing up together and tangle
        self.play_at(T.word(k, "հաճախակի"), LaggedStart(*[GrowFromCenter(m) for m in hl], lag_ratio=0.5), run_time=0.45)
        for i in (iT, iH):  # one after the other, slowly: no harm
            self.play(ext[i].animate(rate_func=there_and_back).set_value(0.97), run_time=0.32)
        self.play_at(T.word(k, "օգտագործվող"), ext[iT].animate.set_value(0.86), ext[iH].animate.set_value(0.86), run_time=0.28,
                     rate_func=rate_functions.ease_in_quad)
        for i in (iT, iH):
            bars_[i].set_color(PINK)
        self.sfx("thud")
        meet = piv[iT] + (C - piv[iT]) * 0.86
        self.play(Wiggle(VGroup(labs[iT], labs[iH]), n_wiggles=4), Flash(meet, color=PINK, line_length=px(26), flash_radius=px(34)),
                  run_time=0.55)
        # moved apart (the story says)
        self.play_at(T.word(k, "հեռացրին"), ext[iT].animate.set_value(0.28), ext[iH].animate.set_value(0.28), run_time=0.25)
        for i in (iT, iH):
            bars_[i].set_color(INK)
        far = (3, n - 4)
        swaps = []
        for h, i, j in ((0, iT, far[0]), (1, iH, far[1])):
            a, b = labs[i].get_center(), labs[j].get_center()
            swaps += [labs[i].animate.move_to(b), labs[j].animate.move_to(a), hl[h].animate.move_to(b)]
        self.play(*swaps, run_time=0.75, rate_func=IO)
        for j in far:
            self.play(ext[j].animate(rate_func=there_and_back).set_value(0.97), run_time=0.36)
        ok = check_mark(90, TEAL, 16).move_to(P(CX, 640))
        self.play_at(T.word(k, "չխճճվեն") + 0.2, Create(ok), run_time=0.35, sfx="ding", sfx_when="end")
        # maybe it played a part, but historians still argue
        q = lab("?", 170, PINK, 900).move_to(P(CX, 640))
        self.play_at(T.word(k, "Գուցե"), FadeOut(ok), FadeIn(q, scale=0.4), run_time=0.45, rate_func=BACK)
        a = Person(height_px=250, outfit="suit", pose="stand", face="flat").place(P(300, 1120))
        b = Person(height_px=250, outfit="suit", torso=TEAL, hair=DIM, pose="stand", face="flat").place(P(780, 1120))
        self.play_at(T.word(k, "բայց"), FadeIn(a, shift=RIGHT * px(40)), FadeIn(b, shift=LEFT * px(40)), run_time=0.4)
        say = VGroup(VGroup(speech_bubble(385, 890, 505, 985, (350, 960)), lab("!", 64, INK, 900).move_to(P(445, 938))),
                     VGroup(speech_bubble(575, 890, 695, 985, (730, 960)), lab("?", 64, PINK, 900).move_to(P(635, 938))))
        self.play_at(T.word(k, "դրա"), a.pose_to("point", face="talk", run_time=0.4), FadeIn(say[0], scale=0.6), run_time=0.4)
        self.play_at(T.word(k, "օրս"), b.pose_to("shrug", face="talk", run_time=0.4), FadeIn(say[1], scale=0.6), run_time=0.4)
        for m in bars_:
            m.clear_updaters()
        self.old = VGroup(roll, bars_, labs, tip, hl, q, say)
        self.people = [a, b]

    # ---------------------------------------------------------------- telegraph: Morse operators shaped it
    def telegraph(self):
        T, k = self.T, "telegraph"
        kb = self.kb = Keyboard(piano_pos(), "piano", dy=230)
        paper_ = rrect(180, 360, 900, 640, PANEL, INK, radius_px=22)
        doc = VGroup(paper_, lab("On the Prehistory of QWERTY", 42, INK, 900).move_to(P(CX, 440)),
                     lab("Koichi & Motoko Yasuoka", 34, DIM, 750).move_to(P(CX, 505)),
                     *[Line(P(260, y), P(x, y), stroke_color=FAINT, stroke_width=sw(7)) for y, x in ((560, 820), (596, 640))])
        r1 = Person(height_px=330, outfit="suit", pose="point", face="talk").place(P(330, 1040))
        r2 = Person(height_px=330, outfit="casual", pose="point_left", face="talk").place(P(750, 1040))
        self.play_at(T.start(k) - 0.1, FadeOut(self.old, shift=UP * px(30)), *[p.fade_to(0, run_time=0.3) for p in self.people],
                     run_time=0.3)
        self.drop(*self.people, self.old)
        self.play(FadeIn(r1, shift=UP * px(30)), FadeIn(r2, shift=UP * px(30)), run_time=0.35)
        self.play_at(T.word(k, "այլ"), FadeIn(doc, shift=UP * px(30)), *self.cite("Yasuoka & Yasuoka, 2011"), run_time=0.45,
                     sfx="whoosh", sfx_when="mid")
        r1.idle()
        r2.idle()
        # telegraph operators: every click throws a dot or a dash onto the keyboard, and the page fills
        tk = telegraph_key().move_to(P(CX, 330))
        page = platen(CX, 760, 440, 210)
        self.play_at(T.word(k, "Առաջին"), FadeOut(doc, shift=UP * px(30)), *[p.fade_to(0, run_time=0.4) for p in (r1, r2)],
                     run_time=0.4)
        self.drop(r1, r2, doc)
        self.play(FadeIn(kb.group, shift=UP * px(40)), FadeIn(page, shift=UP * px(40)), run_time=0.5)
        self.play_at(T.word(k, "հեռագրիչներն"), FadeIn(tk, shift=DOWN * px(30)), run_time=0.4)
        pattern = [(".", "E"), ("-", "T"), (".", "O"), (".", "N"), ("-", "A"), (".", "S"), ("-", "H"), (".", "I"), (".", "R"), ("-", "L")]
        t0, t1 = T.word(k, "որոնք"), T.word(k, "տեքստի") + 0.5
        gap = (t1 - t0 - 0.9) / (len(pattern) - 1)
        lines = VGroup(*[Line(P(CX - 90, 590 + 26 * i), P(CX + (90 if i % 3 else 40), 590 + 26 * i), stroke_color=DIM,
                              stroke_width=sw(7)) for i in range(5)])
        knob = tk.arm[1]
        anims = []
        for i, (c, ch) in enumerate(pattern):
            m = (dot(15, TEAL) if c == "." else RoundedRectangle(width=px(58), height=px(22), corner_radius=px(11), fill_color=TEAL,
                                                               fill_opacity=1, stroke_width=0)).move_to(knob).set_z_index(5)
            path = ArcBetweenPoints(knob.get_center(), kb.at(ch), angle=-0.9 if i % 2 else 0.9)
            anims.append(Succession(Wait(gap * i), Rotate(tk.arm, angle=-0.08, about_point=tk.arm.get_left(), run_time=0.09),
                                    Rotate(tk.arm, angle=0.08, about_point=tk.arm.get_left(), run_time=0.12)))
            anims.append(Succession(Wait(gap * i), FadeIn(m, run_time=0.05), MoveAlongPath(m, path, run_time=0.6, rate_func=IO),
                                    FadeOut(m, run_time=0.05), kb.keys[ch].shape.animate(rate_func=there_and_back, run_time=0.2)
                                    .set_fill(TEAL)))
        anims.append(Succession(Wait(0.8), LaggedStart(*[Create(ln) for ln in lines], lag_ratio=1.0, run_time=t1 - t0 - 1.0)))
        self.play_at(t0, *anims, run_time=t1 - t0)
        # the keyboard changed for their needs: toward the modern rows, Z still elsewhere
        self.play_at(T.word(k, "Ստեղնաշարը"), FadeOut(VGroup(page, lines, tk), shift=UP * px(30)), *kb.morph(TELE0, "sq"),
                     run_time=0.9, rate_func=IO)
        self.drop(page, lines, tk)
        # American Morse: Z looks like S followed by E
        board = rrect(170, 300, 910, 740, PANEL, INK, radius_px=28)
        cap = lab("ամերիկյան Մորզեի կոդ", 38, DIM, 800).move_to(P(CX, 360))
        z = VGroup(lab("Z", 104, INK, 900).move_to(P(290, 480)), morse("... .", 480, 470))
        se = VGroup(lab("SE", 104, INK, 900).move_to(P(290, 640)), morse("... .", 640, 470))
        self.play_at(T.word(k, "Օրինակ"), FadeIn(board, shift=UP * px(20)), FadeIn(cap), run_time=0.45)
        self.play_at(T.word(k, "տառ"), FadeIn(z[0], scale=0.5), LaggedStart(*[GrowFromCenter(d) for d in z[1]], lag_ratio=0.2),
                     run_time=0.6)
        self.play_at(T.word(k, "շփոթվում"), FadeIn(se[0], scale=0.5),
                     LaggedStart(*[GrowFromCenter(d) for d in se[1]], lag_ratio=0.2), run_time=0.6)
        self.play_at(T.word(k, "այլ", 1), se[1].animate.shift(UP * px(160)), run_time=0.8, rate_func=there_and_back_with_pause)
        # so Z went right next to S and E
        self.play_at(T.word(k, "դրեցին") - 0.3, *kb.morph(NEAR), run_time=0.9, rate_func=IO, sfx="chime", sfx_when="end")
        self.play(*[kb.keys[c].shape.animate.set_fill(TEAL) for c in "ZSE"], *[kb.keys[c].let.animate.set_color(PANEL) for c in "ZSE"],
                  run_time=0.35)
        for c in "ZSE":
            kb.keys[c].fill = TEAL
        self.play(LaggedStart(*[pop(kb.keys[c], 1.22) for c in "ZSE"], lag_ratio=0.3), run_time=0.9)
        self.old = VGroup(board, cap, z, se)

    # ---------------------------------------------------------------- remington: arms and sewing machines, 1873
    def remington(self):
        T, k = self.T, "remington"
        old_kb, kb = self.kb, Keyboard(NEAR, "round")
        self.kb = kb
        body, pl = typewriter_body(), platen(CX, KB_Y - 212, 440, 150, lines=4)
        name = title("Ռեմինգթոն", 78).move_to(P(CX, 236)).set_z_index(Z_TEXT)
        self.soft_cut(T.start(k) - 0.25, lambda: (self.drop(old_kb.group, self.old), self.add(body, pl, *kb.keys.values())),
                      y0=150)
        self.play_at(T.word(k, "արտադրությունը"), *self.cite("1873 · սխեմատիկ դասավորություն"), run_time=0.4)
        self.play_at(T.word(k, "Ռեմինգթոնը"), FadeIn(name[0], scale=0.7), Write(name[1]), run_time=0.6)
        gun, sew = rifle().move_to(P(268, 400)), sewing_machine().scale(0.9).move_to(P(815, 400))
        self.play_at(T.word(k, "զենք"), FadeIn(gun, scale=0.5, shift=UP * px(20)), run_time=0.35, rate_func=BACK)
        self.play_at(T.word(k, "կարի"), FadeIn(sew, scale=0.5, shift=UP * px(20)), run_time=0.35, rate_func=BACK)
        self.play_at(T.word(k, "Այդ"), FadeOut(VGroup(gun, sew), shift=UP * px(20)), run_time=0.4)
        self.play_at(T.word(k, "գրեթե") - 0.4, LaggedStart(*kb.light("QWETY"), lag_ratio=0.2), run_time=0.6)
        self.play(pop(kb.keys["R"], 1.3), pop(kb.keys["M"], 1.3), *[kb.keys[c].shape.animate.set_fill(mix(PINK, PANEL, 0.35)) for c in "RM"],
                  run_time=0.6)
        self.old = VGroup(name, pl)
        self.body = body

    # ---------------------------------------------------------------- standard and the chain of machines
    def standard(self):
        T, k = self.T, "standard"
        kb = self.kb
        xs = (230, 437, 643, 850)
        plants = VGroup(*[ic("1F3ED", 130).move_to(P(x, 370)) for x in xs])
        self.play_at(T.start(k), FadeOut(self.old), *self.cite("1893"),
                     LaggedStart(*[FadeIn(f, shift=DOWN * px(24)) for f in plants], lag_ratio=0.15), run_time=0.7)
        one = ic("1F3ED", 200).move_to(P(CX, 370))
        self.play_at(T.word(k, "միավորվեցին"), *[f.animate.move_to(P(CX, 370)).set_opacity(0) for f in plants],
                     FadeIn(one, scale=0.6), run_time=0.6)
        self.play_at(T.word(k, "քվերթին"), *kb.morph(modern_pos(), fills={"R": YELLOW, "M": PANEL}), run_time=0.6, rate_func=IO)
        badge = chip("ստանդարտ", YELLOW, INK, 48, 900).rotate(-5 * DEGREES).move_to(P(CX, 500))
        self.play_at(T.word(k, "ստանդարտ"), FadeIn(badge, scale=1.7), run_time=0.35, rate_func=BACK, sfx="ding", sfx_when="end")
        # inherited, machine to machine: the same top row handed on
        at = ((310, 490), (770, 490), (770, 880), (310, 880))
        kinds = ("typewriter", "teletype", "computer", "phone")
        names = ("գրամեքենա", "հեռատիպ", "համակարգիչ", "հեռախոս")
        devs = [device(kd).move_to(P(*p)) for kd, p in zip(kinds, at)]
        labs = [lab(n, 36, INK, 850).move_to(P(p[0], p[1] + dy)) for n, p, dy in zip(names, at, (150, 150, 165, 165))]
        arrows = [Arrow(P(480, 490), P(600, 490), buff=0, stroke_color=INK, stroke_width=sw(9), max_tip_length_to_length_ratio=0.3),
                  Arrow(P(770, 672), P(770, 752), buff=0, stroke_color=INK, stroke_width=sw(9), max_tip_length_to_length_ratio=0.4),
                  Arrow(P(600, 880), P(440, 880), buff=0, stroke_color=INK, stroke_width=sw(9), max_tip_length_to_length_ratio=0.25)]
        self.soft_cut(T.word(k, "Հետո") - 0.1, lambda: (self.drop(kb.group, self.body, one, badge, plants), self.add(devs[0], labs[0])),
                      y0=150)
        for i, w in ((1, "հեռատիպերին"), (2, "համակարգիչներին"), (3, "հեռախոսներին")):
            ghost = devs[i - 1].strip.copy().set_z_index(6)
            goal = devs[i].strip.copy().set_z_index(6)
            self.play_at(T.word(k, w) - 0.15, GrowArrow(arrows[i - 1]), FadeIn(devs[i], scale=0.7), FadeIn(labs[i]),
                         Transform(ghost, goal), run_time=0.6, rate_func=IO, sfx=f"pluck{i}", sfx_when="end")
            self.remove(ghost)
        inh = lab("ժառանգեց նախորդից", 56, INK, 900).move_to(P(CX, 240))
        bar = hilite(inh)
        self.play_at(T.word(k, "ժառանգեց"), FadeIn(inh), GrowFromEdge(bar, LEFT), run_time=0.4)
        self.play(LaggedStart(*[pop(d.strip, 1.25) for d in devs], lag_ratio=0.55), run_time=2.0)
        # nobody had to relearn: the row runs down the chain once more
        self.play_at(T.word(k, "ստիպված"), LaggedStart(*[pop(d, 1.06) for d in devs], lag_ratio=0.4), run_time=1.5)
        self.old = VGroup(*devs, *labs, *arrows, inh, bar)

    # ---------------------------------------------------------------- stuck: not the best, yet nobody moves first
    def stuck(self):
        T, k = self.T, "stuck"
        kb = self.kb = Keyboard(modern_pos(), "sq", dy=-130)
        head = lab("QWERTY", 76, INK, 900).move_to(P(CX, 330))
        lead = lab("անգլերենի տառերը միջին շարքում", 38, DIM, 800).move_to(P(CX, 800))

        def row(name, pct, y, col):
            nm = lab(name, 42, INK, 900)
            nm.move_to(P(150, y), aligned_edge=LEFT)
            full = rrect(370, y - 33, 822, y + 33, FAINT, None, radius_px=16, opacity=0.55)
            bar_ = rrect(370, y - 33, 370 + 4.52 * pct, y + 33, col, INK, line_px=4, radius_px=16)
            num = lab(f"{pct}%", 46, INK, 900).move_to(P(887, y))
            return nm, full, bar_, num

        q, d = row("QWERTY", HOME_QWERTY, 885, YELLOW), row("Դվորակ", HOME_DVORAK, 985, TEAL)
        self.soft_cut(T.start(k) - 0.3, lambda: (self.drop(self.old), self.add(kb.group, head)), y0=150)
        self.play_at(T.word(k, "չէ") - 0.7, LaggedStart(*kb.light("ASDFGHJKL"), lag_ratio=0.1), *self.cite(
            "տառերի հաճախությունը՝ Norvig · հաշվարկը՝ մերը"), FadeIn(lead), FadeIn(q[0]), FadeIn(q[1]), run_time=0.6)
        self.play(GrowFromEdge(q[2], LEFT), FadeIn(q[3]), run_time=0.45)
        # Dvorak: the common letters move to the middle row
        head2 = lab("Դվորակ", 76, TEAL, 900).move_to(P(CX, 330))
        home = "AOEUIDHTNS"
        fills = {c: (TEAL if c in home else PANEL) for c in LETTERS}
        self.play_at(T.word(k, "Դվորակի"), *kb.morph(dvorak_pos(), fills=fills), *[kb.keys[c].let.animate.set_color(PANEL).move_to(
            P(dvorak_pos()[c][0], dvorak_pos()[c][1] + kb.dy)) for c in home], FadeOut(head, shift=UP * px(20)),
            FadeIn(head2, shift=UP * px(20)), run_time=1.1, rate_func=IO, sfx="swish")
        self.play_at(T.word(k, "ամենից"), FadeIn(d[0]), FadeIn(d[1]), run_time=0.3)
        self.play_at(T.word(k, "հանդիպող"), GrowFromEdge(d[2], LEFT), FadeIn(d[3]), run_time=1.0, sfx="chime", sfx_when="end")
        typed = "THENATIONSHOUSE"  # typed on Dvorak: every one of these letters is on the middle row
        self.play_at(T.word(k, "մատներն"), LaggedStart(*[kb.press(c, 10) for c in dict.fromkeys(typed)], lag_ratio=0.5), run_time=1.5)
        # so why don't we switch? everyone around types QWERTY
        spots = [(x, y) for y in (420, 700, 980) for x in (270, CX, 810)]
        cols = [INK, "#6B4A32", DIM, "#8A5A3A"]
        heads, chips = [], []
        for i, (x, y) in enumerate(spots):
            me = i == 4
            h = Head(150 if me else 124, hair=cols[i % 4], style="messy" if me else HAIR_STYLES[i % len(HAIR_STYLES)], face="smile")
            heads.append(h.move_to(P(x, y - 30)))
            chips.append(chip("QWERTY", YELLOW, INK, 34, 900, pad=(18, 10)).move_to(P(x, y + 82)))
        self.soft_cut(T.word(k, "Ուրեմն") - 0.1, lambda: (self.drop(kb.group, head2, lead, *q, *d), self.add(*heads, *chips)),
                      y0=150, y1=1118)
        why = lab("Ինչո՞ւ չենք փոխում", 60, INK, 900).move_to(P(CX, 240))
        self.play_at(T.word(k, "ինչո՞ւ"), FadeIn(why, shift=DOWN * px(16)), *self.cite("David, 1985 · Clio and the Economics of QWERTY"),
                     run_time=0.45)
        you = heads[4]
        mine = chip("Դվորակ", TEAL, PANEL, 34, 900, pad=(18, 10)).move_to(chips[4])
        self.play_at(T.word(k, "առաջինը"), you.ring_to(TEAL, run_time=0.4), FadeOut(chips[4], scale=0.6), FadeIn(mine, scale=0.6),
                     run_time=0.45, sfx="pop")
        self.play_at(T.word(k, "ձեռնտու"), you.face_to("worried", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "նորից"), Wiggle(mine, n_wiggles=5), run_time=0.8)
        around = [i for i in range(9) if i != 4]
        look = [(np.sign(CX - spots[i][0]) * 0.8, np.sign(spots[i][1] - 700) * 0.8) for i in around]
        self.play_at(T.word(k, "շուրջդ"), *[heads[i].face_to("flat", look=lk, run_time=0.5) for i, lk in zip(around, look)],
                     LaggedStart(*[pop(chips[i], 1.18) for i in around], lag_ratio=0.15), run_time=1.3)
        back = chip("QWERTY", YELLOW, INK, 34, 900, pad=(18, 10)).move_to(mine)
        self.play_at(T.word(k, "մնում") - 0.1, FadeOut(mine, scale=0.6), FadeIn(back, scale=0.6), you.ring_to(TEAL, 0.0, run_time=0.4),
                     run_time=0.4, sfx="thud", sfx_when="end")
        self.play(*[h.face_to("smile", look=(0, 0), run_time=0.4) for h in heads if h is not you], you.face_to("flat", run_time=0.4))
        self.play(LaggedStart(*[pop(c, 1.12) for c in (*chips[:4], back, *chips[5:])], lag_ratio=0.1), run_time=0.9)
        self.old = VGroup(why, *heads, *[c for i, c in enumerate(chips) if i != 4], back)

    # ---------------------------------------------------------------- armenian phonetic layout
    def armenian(self):
        T, k = self.T, "armenian"
        kb = self.kb = Keyboard(modern_pos(), "sq")
        self.soft_cut(T.start(k) - 0.15, lambda: (self.drop(self.old), self.add(kb.group)), y0=150, y1=1118)
        head = VGroup(lab("հայերեն հնչյունային", 60, INK, 900), lab("դասավորություն", 60, INK, 900))
        head.arrange(DOWN, buff=px(18)).move_to(P(CX, 400))
        self.play_at(T.word(k, "հայերեն"), FadeIn(head, shift=DOWN * px(16)), *self.cite("Windows Armenian Phonetic"), run_time=0.45)
        order = sorted(LETTERS, key=lambda c: np.linalg.norm(np.array(modern_pos()[c]) - np.array(modern_pos()["A"])))
        flips, corners = [], VGroup()
        for ch in order:
            key = kb.keys[ch]
            c = key.shape.get_center()
            new = label(ARM[ch], 42, weight=900).move_to(c + UP * px(5)).set_z_index(2)
            small = label(ch, 21, color=DIM, weight=800).move_to(key.shape.get_corner(DR) + UP * px(17) + LEFT * px(16)).set_z_index(2)
            corners.add(small)
            flips.append(AnimationGroup(FadeOut(key.let, scale=0.4), FadeIn(new, scale=0.4), FadeIn(small),
                                        key.shape.animate(rate_func=there_and_back).stretch(0.15, 0)))
            key.newlet = new
        self.play_at(T.word(k, "տառերը"), LaggedStart(*flips, lag_ratio=0.07), run_time=2.0, sfx="swish")
        for ch in LETTERS:
            key = kb.keys[ch]
            key.remove(key.let)
            key.let = key.newlet
            key.add(key.let)
        for ch, w in (("A", "Ա"), ("S", "Ս")):
            self.play_at(T.word(k, w), kb.keys[ch].shape.animate.set_fill(YELLOW), pop(kb.keys[ch].let, 1.6), run_time=0.4)
        self.old = VGroup(head, corners)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T, k = self.T, "takeaway"
        kb = self.kb
        myth = myth_card("«որ դանդաղեցնեն»", 330)
        low = VGroup(kb.group, self.old[1])
        self.play_at(T.start(k) - 0.2, FadeOut(self.old[0], shift=UP * px(20)), low.animate.scale(0.8).move_to(P(CX, 1000)),
                     *self.cite(None), FadeIn(myth, shift=DOWN * px(16)), run_time=0.5)
        wrong = stamp("սխալ", 70).move_to(P(CX, 330))
        self.play_at(T.word(k, "սխալ"), FadeIn(wrong, scale=1.9), run_time=0.3, rate_func=rate_functions.ease_out_cubic, sfx="thud",
                     sfx_when="end")
        # the plain truth, word by word
        rows, words = VGroup(), []
        for line_ in (("Ամեն", "նոր", "մեքենա"), ("ժառանգեց", "նախորդի"), ("ստեղնաշարը",)):
            r = word_line(list(line_), 74)
            rows.add(r)
            words += list(r)
        rows.arrange(DOWN, buff=px(34)).move_to(P(CX, 520)).set_z_index(Z_TEXT)
        for w in words:
            w.set_opacity(0.18)
        bar = hilite(rows[1][0])
        self.play_at(T.word(k, "Իսկ"), FadeOut(VGroup(myth, wrong), shift=UP * px(20)), FadeIn(rows), run_time=0.45)
        for w, said in zip(words, ("ամեն", "նոր", "մեքենա", "ժառանգեց", "նախորդի", "ստեղնաշարը")):
            self.play_at(T.word(k, said), w.animate.set_opacity(1), run_time=0.2)
            if said == "ժառանգեց":
                self.play(GrowFromEdge(bar, LEFT), run_time=0.25)
            if said == "ստեղնաշարը":
                self.play(LaggedStart(*[kb.press(c, 10) for c in LETTERS], lag_ratio=0.05), run_time=0.9)
        # back to the first frame for the loop, under the end card
        h = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(rows, bar, low)), FadeIn(VGroup(h["kb"].group, h["word"], h["snail"])),
                     run_time=0.8)


def soften_to(m: Mobject, a: float):
    """An animation that dims every drawn part of m to a times its opacity."""
    remember(m)
    return UpdateFromAlphaFunc(m, lambda g, t: set_alpha(g, 1 - (1 - a) * t))
