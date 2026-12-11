"""Bulls and Cows Short (03_shorts/bulls_cows), v2 on paper (Hayk's v1 review, 2026-12-11): the game's name with a
cow and an ox emoji; two players, each with a secret number; the rules on big digit cards (4 different digits, 0
allowed, bull = right digit in the right place, cow = right digit in another place, only the counts are told); turns
alternate and the first to 4 bulls wins; one real game for the secret 1509 (1253, 4678, 0159, 1509) with the matched
places highlighted in both numbers, a digit strip for "4 digits drop out", a counter 5040 -> 720 -> 48 -> 2 -> 1; the
best strategy's 5,2 guesses; Mastermind and Wordle; back to the title for the loop. Timed from
bulls_cows/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: bulls_cows/PLAN.md.

Colours (one meaning each): teal = a bull (right digit, right place; Wordle's green), yellow = a cow (right digit,
other place; Wordle's yellow), grey = a digit that is out, pink = not allowed (a repeated digit, a crossed-out digit),
mint = title brushes and headings.

Layout: centred at x 540. v2-v4 centred at x 470 for the platforms' like / comment rail; Hayk, v4 review: "lets do
centering notamlly just rememebr that there is a sidebar on bottom right but for this videos i think its irrelavant".

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py bulls_cows-try -- uv run manim --disable_caching -o bulls_cows_try scenes/bulls_cows.py BullsCows
  python lock.py bulls_cows-preview -- uv run manim --disable_caching -o bulls_cows_preview scenes/bulls_cows.py BullsCows
Scaffolded by new_scene.py on 2026-12-11.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Head, Person  # noqa: E402

ASSETS = SHORTS / "bulls_cows" / "assets" / "openmoji"
COW, OX, EYE = "1F404", "1F402", "1F441"

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_T1, W_T2 = "Կովիկներ ու", "ցուլիկներ"
W_SECRET = "4 տարբեր թվանշան"
W_RULE_BULL = "ճիշտ տեղում՝ ցուլիկ"
W_RULE_COW = "սխալ տեղում՝ կովիկ"
W_ONLY = "միայն քանակը"
W_WIN = "4 ցուլիկ՝ հաղթանակ"
W_SECRET_LBL = "գաղտնի թիվը"
W_GUESS_LBL = "քո տարբերակը"
W_FIRST_LBL = "առաջին փորձը"
W_POSS = "հնարավոր թվերը"
W_FACT1, W_FACT2 = "լավագույն ռազմավարություն՝", "միջինում 5,2 փորձ"
SRC_FACT = "Tanaka, 1996"
W_OURS, W_AVG = "մեր խաղը", "միջինում"
W_STAMP = "ավելի լավը չկա"
SRC_FAMILY = "Mastermind: Meirowitz, 1970; Wordle: Josh Wardle, 2021"
W_CLOSE = "Քո հերթն է"

# ---------------------------------------------------------------- colours and layout of this video
CX = 540            # content centre (Hayk, v4 review: centre normally; the rail matters little in this video)
COW_LINE = mix(YELLOW, INK, 0.35)   # a cow's link line: plain yellow is too faint on cream
OUT_FILL = mix(FAINT, PANEL, 0.35)
DOWN_FILL = mix(DIM, PANEL, 0.78)
SHIRT2 = mix(DIM, PANEL, 0.62)   # the second player: a light shirt the logo reads on (pink hid its pink letters)
CROSS = mix(PINK, INK, 0.3)   # a cross on a grey card: plain pink measured 2.4:1 there
STATE = {"plain": (PANEL, INK), "bull": (TEAL, PANEL), "cow": (YELLOW, INK), "out": (OUT_FILL, DIM),
         "down": (DOWN_FILL, INK), "bad": (mix(PINK, PANEL, 0.3), INK)}
BOARD_Y = (520, 640, 760, 880)       # the four guess rows of the example game
BOARD_SIZE, BOARD_CX = 90, 301       # tile size and row centre (rows run x 100-502)
CHIP_X = (640, 795)                  # the answer chips: bulls, cows


# ---------------------------------------------------------------- small drawings
TWEMOJI = SHORTS / "bulls_cows" / "assets" / "twemoji"


def emo(code: str, h: float) -> VMobject:
    """The cow and the ox as Twemoji, drawn as they are (fill-only shapes); other icons from OpenMoji in the ink
    look. Hayk, v2 review: the OpenMoji cow and ox with recoloured outlines looked broken ("contrast here ruined the
    emoji")."""
    if code in (COW, OX):
        m = SVGMobject(str(TWEMOJI / f"{code.lower()}.svg"), height=px(h), stroke_width=0)
        # the light grey parts (#CCD6DD: the ox's horns, the cow's body) measure about 1.5:1 on the cream paper; an ink
        # edge keeps them readable (Hayk, v3 review: "bulls white thingies on the head still have poor contrast")
        for sub in m.family_members_with_points():
            if sub.get_fill_opacity() > 0 and str(sub.get_fill_color()).upper().startswith("#CCD6DD"):
                sub.set_stroke(INK, width=sw(max(1.6, h * 0.016)), opacity=1)
        return m
    return icon(ASSETS / f"{code}.svg", h, line_px=3.5)


def tile(d: str, size: float, state: str = "plain") -> VGroup:
    """One digit card: VGroup(box, glyph). state: plain, bull, cow, out, down (face down: a ?), bad."""
    fill, ink = STATE[state]
    box = RoundedRectangle(width=px(size), height=px(size * 1.1), corner_radius=px(size * 0.16), fill_color=fill,
                           fill_opacity=1, stroke_color=INK, stroke_width=sw(max(3.5, size * 0.04)))
    txt = "?" if state == "down" else d
    if txt.strip():
        g = label(txt, size * 0.62, ink, 850).move_to(box)
    else:  # a blank card (Wordle's row before the letters come): a speck where the glyph goes
        g = Dot(radius=px(0.5), fill_color=fill, fill_opacity=1, stroke_width=0).move_to(box)
    t = VGroup(box, g)
    t.size_ = size
    return t


def row(digits: str, size: float, cx: float, cy: float, states=None, gap: float | None = None) -> VGroup:
    """Tiles in a row centred on (cx, cy). states: one state for all, or one per tile."""
    gap = size * 0.18 if gap is None else gap
    w = len(digits) * size + (len(digits) - 1) * gap
    out = VGroup()
    for i, d in enumerate(digits):
        st = states[i] if isinstance(states, (list, tuple)) else (states or "plain")
        out.add(tile(d, size, st).move_to(P(cx - w / 2 + size / 2 + i * (size + gap), cy)))
    return out


def paint(t: VGroup, state: str) -> list:
    fill, ink = STATE[state]
    return [t[0].animate.set_fill(fill, opacity=1), t[1].animate.set_fill(ink, opacity=1)]


def flip(t: VGroup, d: str, state: str = "plain", **kw) -> Animation:
    """The card turns over (squeezed to an edge and back) and shows `d` in `state`."""
    new = tile(d, t.size_, state).move_to(t)
    old = t.copy()

    def upd(m, a):
        src = old if a < 0.5 else new
        m.become(src.copy().stretch(max(abs(1 - 2 * a), 0.03), 0))

    kw.setdefault("rate_func", rate_functions.linear)
    return UpdateFromAlphaFunc(t, upd, **kw)


def answer(n, code: str, size: float = 44) -> VGroup:
    """An answer chip: the ox on teal or the cow on yellow, and a count (the two emojis look alike when small, so
    the chip's colour carries the meaning too)."""
    fill, ink = (TEAL, PANEL) if code == OX else (YELLOW, INK)
    return chip(str(n), fill, ink, size=size, icon=emo(code, size * 1.35), pad=(18, 10))


def heading(text: str, y: float = 300, size: float = 60, x: float = 540) -> VGroup:
    t = lab(text, size, INK, 900)
    if t.width > px(980):
        t.scale_to_fit_width(px(980))
    t.move_to(P(x, y))
    return VGroup(hilite(t, MINT, pad=(24, 6)), t)


def bull_link(a: VGroup, b: VGroup) -> Line:
    return Line(a.get_bottom(), b.get_top(), stroke_color=TEAL, stroke_width=sw(9)).set_z_index(-1)


def cow_link(a: VGroup, b: VGroup) -> VMobject:
    p0, p3 = a.get_bottom(), b.get_top()
    mid = (p0[1] + p3[1]) / 2
    m = CubicBezier(p0, np.array([p0[0], mid, 0]), np.array([p3[0], mid, 0]), p3, stroke_color=COW_LINE,
                    stroke_width=sw(9))
    return m.set_z_index(-1)


def crown(w: float = 130) -> VMobject:
    k = w / 120
    pts = [(-60 * k, 30 * k), (-60 * k, -22 * k), (-30 * k, 4 * k), (0, -38 * k), (30 * k, 4 * k), (60 * k, -22 * k),
           (60 * k, 30 * k)]
    return poly([(540 + x, 960 + y) for x, y in pts], YELLOW, INK, line_px=5).move_to(ORIGIN)


def src_pill(text: str, y: float) -> VGroup:
    """The source line as a small card with a paper icon (the spicy_food / glasses_lenses format)."""
    t = label(text, size=26, color=INK, weight=750)
    h = px(30)
    sheet_ = poly([(-11, -15), (5, -15), (11, -9), (11, 15), (-11, 15)], PANEL, TEAL, line_px=3)
    fold = poly([(5, -15), (5, -9), (11, -9)], mix(TEAL, PANEL, 0.5), TEAL, line_px=2)
    lines = VGroup(*[Line(P(-6, -3 + 6 * i), P(6, -3 + 6 * i), stroke_color=TEAL, stroke_width=sw(2.5)) for i in range(3)])
    ic = VGroup(sheet_, fold, lines)
    ic.set(height=h)
    content = VGroup(ic, t).arrange(RIGHT, buff=px(12))
    box = RoundedRectangle(width=content.width + px(40), height=max(content.height, h) + px(18), corner_radius=px(22),
                           fill_color=PANEL, fill_opacity=1, stroke_color=mix(TEAL, PANEL, 0.25), stroke_width=sw(3.5))
    content.move_to(box)
    tab = RoundedRectangle(width=px(10), height=box.height - px(10), corner_radius=px(5), fill_color=TEAL,
                           fill_opacity=1, stroke_width=0).move_to(box.get_left() + RIGHT * px(9))
    return VGroup(box, tab, content).move_to(P(CX, y)).set_z_index(Z_TEXT)


def mastermind(w: float = 340, h: float = 500) -> VGroup:
    """A Mastermind board, drawn: four rows of coloured code pegs and their small black and white key pegs."""
    board = rrect(540 - w / 2, 960 - h / 2, 540 + w / 2, 960 + h / 2, mix(DIM, PANEL, 0.45), INK, radius_px=28)
    rows_ = [(PINK, TEAL, YELLOW, PANEL), (TEAL, TEAL, PINK, YELLOW), (YELLOW, PINK, TEAL, PANEL),
             (TEAL, YELLOW, PINK, PANEL)]
    keys = [("k", "w", None, None), ("k", "k", "w", None), ("w", "w", "w", None), ("k", "k", "k", "k")]
    pegs, kp = VGroup(), VGroup()
    for i, (cols, ks) in enumerate(zip(rows_, keys)):
        y = 960 - h / 2 + 80 + i * (h - 140) / 3
        for j, c in enumerate(cols):
            pegs.add(Circle(radius=px(26), fill_color=c, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
                     .move_to(P(540 - w / 2 + 52 + j * 62, y)))
        for j, kk in enumerate(ks):
            x = 540 + w / 2 - 66 + (j % 2) * 30
            yy = y - 15 + (j // 2) * 30
            fill = {"k": INK, "w": PANEL, None: mix(DIM, INK, 0.25)}[kk]
            kp.add(Circle(radius=px(10 if kk else 6), fill_color=fill, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(2.5 if kk else 0)).move_to(P(x, yy)))
    return VGroup(board, pegs, kp).move_to(ORIGIN)


# ---------------------------------------------------------------- the scene
class BullsCows(KitScene):
    SHORT = "bulls_cows"
    BEATS = ["hook", "secret", "score", "win", "first", "second", "nothing", "narrow", "fact", "family", "close"]

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def frame0(self) -> list:
        """The thumbnail and the loop target: the name on two lines, the cow and the ox, four face-down cards."""
        t1 = title(W_T1, 100).move_to(P(540, 215))
        t2 = title(W_T2, 100).move_to(P(540, 335))
        cow = emo(COW, 250).move_to(P(CX - 215, 610))
        ox = emo(OX, 250).move_to(P(CX + 215, 610))
        cards = row("????", 150, CX, 900, "down")
        self.f0 = dict(t1=t1, t2=t2, cow=cow, ox=ox, cards=cards)
        return [t1, t2, cow, ox, cards]

    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, sfx=None, sfx_when="end",
             scale=None):
        anims = [FadeIn(m, shift=shift, scale=scale) if (shift is not None or scale is not None) else FadeIn(m)
                 for m in mobs]
        self.play_at(t, *anims, run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def wave(self, t: float, cards: VGroup, what: str = "wave"):
        self.play_at(t, LaggedStart(*[c.animate(rate_func=there_and_back).shift(UP * px(28)) for c in cards],
                                    lag_ratio=0.18), run_time=0.8, what=what)

    # ---- 1. hook: the name, the emojis; two players, a secret number each; guess the other's
    def hook(self):
        T, k = self.T, "hook"
        self.add(*self.frame0())
        self.wait(1 / config.frame_rate)
        f = self.f0
        # the cow moos under the game's name (Hayk, v4 review: "lets have mu in the beggining as well, i loved it"); the
        # voice starts at 0.0 s, so the moo plays quieter than at the end
        self.play_at(0.1, Wiggle(f["cow"], scale_value=1.12, rotation_angle=0.05 * TAU), run_time=0.8, what="cow moos")
        self.sfx("moo", at=0.1, gain=0.36)
        self.play_at(T.word(k, "խաղը"), pop(f["ox"], 1.15), run_time=0.3, what="ox nods")
        self.wave(T.word(k, "թվեր"), f["cards"])
        # «Խաղում են երկու հոգով»: two players, a thought bubble each with a hidden number
        left = Person(height_px=430, look=(1, 0)).place(P(CX - 250, 1176)).idle()
        right = Person(height_px=430, torso=SHIRT2, hair=mix(YELLOW, INK, 0.3),
                       look=(-1, 0)).place(P(CX + 250, 1176)).idle()
        bl = thought_bubble(CX - 420, 500, CX - 50, 650, tail=[(CX - 215, 690, 16), (CX - 232, 722, 10)])
        br = thought_bubble(CX + 50, 500, CX + 420, 650, tail=[(CX + 215, 690, 16), (CX + 232, 722, 10)])
        cl = row("????", 62, CX - 235, 575, "down")
        cr = row("????", 62, CX + 235, 575, "down")
        self.hk = dict(left=left, right=right, bl=bl, br=br, cl=cl, cr=cr)

        def to_players():
            self.drop(f["cow"], f["ox"], f["cards"])
            self.add(left, right)

        self.soft_cut(T.word(k, "Խաղում") - 0.2, to_players, y0=420, what="to the players")
        self.play_at(T.word(k, "ամեն"), FadeIn(bl, scale=0.7), FadeIn(br, scale=0.7), FadeIn(cl), FadeIn(cr),
                     left.pose_to("think"), right.pose_to("think"), run_time=0.45, what="bubbles")
        self.play_at(T.word(k, "մտապահում"),
                     LaggedStart(*[flip(c, d) for c, d in zip(list(cl) + list(cr), "37211509")], lag_ratio=0.12),
                     run_time=1.0, what="secrets")
        q = lab("?", 120, INK, 900).move_to(P(CX, 900))
        self.play_at(T.word(k, "մյուսի"), left.pose_to("point", face="talk"), right.pose_to("point_left", face="talk"),
                     LaggedStart(*[flip(c, "", "down") for c in list(cl) + list(cr)], lag_ratio=0.05),
                     FadeIn(q, scale=0.5, rate_func=rate_functions.ease_out_back), run_time=0.6, what="guess the other")
        self.hk["q"] = q

    # ---- 2. secret: 4 different digits, 0 allowed
    def secret(self):
        T, k = self.T, "secret"
        h = heading(W_SECRET)
        cards = row("????", 160, CX, 760, "down")

        def swap():
            self.drop(*self.hk.values(), self.f0["t1"], self.f0["t2"])
            self.add(h, cards)

        self.soft_cut(T.start(k) - 0.6, swap, y0=150, what="to the rules")
        tick = check_mark(80).move_to(P(CX, 960))
        self.play_at(T.word(k, "Թիվը"), LaggedStart(*[flip(c, d) for c, d in zip(cards, "4196")], lag_ratio=0.1),
                     run_time=0.7, what="4196")
        self.play(Create(tick), run_time=0.3)
        cross = cross_mark(70).move_to(P(CX, 960))
        self.play_at(T.word(k, "բոլոր"), FadeOut(tick, run_time=0.2),
                     LaggedStart(*[flip(c, d, st) for c, d, st in zip(cards, "1123", ("bad", "bad", "plain", "plain"))],
                                 lag_ratio=0.1), run_time=0.7, what="1123")
        self.play(FadeIn(cross, scale=1.6), run_time=0.25)
        self.sfx("thud")
        ring = RoundedRectangle(width=cards[0].width + px(26), height=cards[0].height + px(26), corner_radius=px(32),
                                fill_opacity=0, stroke_color=INK, stroke_width=sw(5)).move_to(cards[0])
        tick0 = check_mark(70).move_to(cards[0].get_bottom() + DOWN * px(70))
        self.play_at(T.word(k, "Զրոն"), FadeOut(cross, run_time=0.2),
                     LaggedStart(*[flip(c, d) for c, d in zip(cards, "0827")], lag_ratio=0.1), run_time=0.7,
                     what="0827")
        self.play(Create(ring), Create(tick0), run_time=0.4)
        self.sc = dict(h=h, cards=cards, ring=ring, tick0=tick0)

    # ---- 3. score: bull = right digit right place, cow = right digit other place; only the counts are told
    def score(self):
        T, k = self.T, "score"
        eye = emo(EYE, 60)
        sl = VGroup(eye, lab(W_SECRET_LBL, 38, DIM, 750)).arrange(RIGHT, buff=px(12)).move_to(P(CX, 392))
        sec = row("4196", 140, CX, 525)
        gl = lab(W_GUESS_LBL, 36, DIM, 750).move_to(P(CX, 1000))
        gue = row("4712", 140, CX, 880)

        def swap():
            self.drop(*self.sc.values())
            self.add(sl, sec)

        self.soft_cut(T.start(k) - 0.55, swap, y0=150, what="to the comparison")
        self.play_at(T.word(k, "Դու"), FadeIn(gue, shift=UP * px(60)), FadeIn(gl), run_time=0.5, what="the guess")
        self.play_at(T.word(k, "ընկերդ"), LaggedStart(*[pop(c, 1.06) for c in sec], lag_ratio=0.1), run_time=0.6,
                     what="the friend checks")
        # bull: the two 4s, same place
        bl = bull_link(sec[0], gue[0])
        ox = emo(OX, 84).move_to(bl.get_center())
        self.play_at(T.word(k, "Ճիշտ"), *paint(sec[0], "bull"), *paint(gue[0], "bull"), Create(bl), run_time=0.5,
                     what="the bull")
        rb = chip(W_RULE_BULL, PANEL, INK, size=34, icon=emo(OX, 46)).move_to(P(CX, 1078))
        self.play_at(T.word(k, "ցուլիկ"), FadeIn(ox, scale=0.4, rate_func=rate_functions.ease_out_back), FadeIn(rb),
                     run_time=0.4, what="ox", sfx="ding", sfx_when="end")
        # cow: the 1 is in the secret's 2nd place, in the guess's 3rd
        cl = cow_link(sec[1], gue[2])
        cow = emo(COW, 84).move_to(cl.point_from_proportion(0.5))
        self.play_at(T.word(k, "սխալ"), *paint(sec[1], "cow"), *paint(gue[2], "cow"), Create(cl),
                     *paint(gue[1], "out"), *paint(gue[3], "out"), run_time=0.5, what="the cow")
        rc = chip(W_RULE_COW, PANEL, INK, size=34, icon=emo(COW, 46)).move_to(P(CX, 1150))
        self.play_at(T.word(k, "կովիկ"), FadeIn(cow, scale=0.4, rate_func=rate_functions.ease_out_back), FadeIn(rc),
                     run_time=0.4, what="cow", sfx="ding", sfx_when="end")
        # «Բայց ... միայն քանակը»: the friend only says the counts
        ans = VGroup(answer(1, OX, 56), answer(1, COW, 56)).arrange(RIGHT, buff=px(40)).move_to(P(CX, 1080))
        only = heading(W_ONLY, y=300)
        self.play_at(T.word(k, "Բայց"), FadeOut(VGroup(bl, cl, ox, cow, rb, rc, gl)),
                     *[a for c in gue for a in paint(c, "plain")],
                     LaggedStart(*[flip(c, "", "down") for c in sec], lag_ratio=0.08), run_time=0.6, what="hide")
        self.play_at(T.word(k, "միայն"), FadeIn(ans, shift=UP * px(30)), FadeIn(only), run_time=0.45, what="counts only")
        self.drop(bl, cl, ox, cow, rb, rc, gl)
        self.scr = dict(sl=sl, sec=sec, gue=gue, ans=ans, only=only)

    # ---- 4. win: turns alternate; the first to 4 bulls wins
    def win(self):
        T, k = self.T, "win"
        left = Person(height_px=430, look=(1, 0)).place(P(CX - 260, 1176)).idle()
        right = Person(height_px=430, torso=SHIRT2, hair=mix(YELLOW, INK, 0.3),
                       look=(-1, 0)).place(P(CX + 260, 1176)).idle()

        def swap():
            self.drop(*self.scr.values())
            self.add(left, right)

        self.soft_cut(T.start(k) - 0.1, swap, y0=150, what="to the players")
        sbl = speech_bubble(CX - 440, 520, CX - 80, 650, tip=(CX - 250, 735))
        sbr = speech_bubble(CX + 80, 520, CX + 440, 650, tip=(CX + 250, 735))
        turns = [("1234", "l", T.word(k, "մի", 0)), ("5678", "r", T.word(k, "մի", 1)),
                 ("1253", "l", T.word(k, "Ով")), ("9150", "r", T.word(k, "4") - 0.3)]
        cur = None
        for digits, side, t in turns:
            b = (sbl if side == "l" else sbr).copy()
            r_ = row(digits, 60, CX - 260 if side == "l" else CX + 260, 585)
            who, other = (left, right) if side == "l" else (right, left)
            new = VGroup(b, r_)
            anims = [FadeIn(new, scale=0.85), who.face_to("talk"), other.face_to("smile")]
            if cur is not None:
                anims.append(FadeOut(cur))
            self.play_at(t, *anims, run_time=0.3, what=f"turn {digits}")
            if cur is not None:
                self.drop(cur)
            cur = new
        # «4 ցուլիկ»: the left player's next guess gets four bulls
        four = VGroup(*[emo(OX, 46) for _ in range(4)]).arrange(RIGHT, buff=px(8))
        b = sbl.copy()
        r_ = row("9150", 60, CX - 260, 585, "bull")
        four.move_to(P(CX - 260, 585))
        new = VGroup(b, r_)
        self.play_at(T.word(k, "4"), FadeOut(cur), FadeIn(new, scale=0.85), left.face_to("talk"),
                     right.face_to("smile"), run_time=0.3, what="the winning guess")
        self.drop(cur)
        self.play_at(T.word(k, "ցուլիկ"), FadeOut(r_), FadeIn(four, scale=0.6), run_time=0.35, what="4 oxen")
        self.drop(r_)
        hw = heading(W_WIN, y=300)
        self.play_at(T.word(k, "ամբողջ"), FadeIn(hw), run_time=0.4, what="win line")
        cr = crown(120).move_to(left.head_point(0, 0) + UP * px(105))
        self.play_at(T.word(k, "հաղթում"), FadeIn(cr, shift=DOWN * px(50), rate_func=rate_functions.ease_out_back),
                     left.pose_to("cheer", face="grin"), right.pose_to("shrug", face="sad"), run_time=0.5,
                     what="crown", sfx="chime")
        self.wn = dict(left=left, right=right, new=new, four=four, hw=hw, cr=cr)

    # ---- 5. first: the secret 1509 and the guess 1253, big; the matches lit in both
    def first(self):
        T, k = self.T, "first"
        eye = emo(EYE, 60)
        sl = VGroup(eye, lab(W_SECRET_LBL, 38, DIM, 750)).arrange(RIGHT, buff=px(12)).move_to(P(CX, 372))
        sec = row("????", 175, CX, 528, "down")

        def swap():
            self.drop(*self.wn.values())

        self.soft_cut(T.start(k) - 0.1, swap, y0=150, what="to the example")
        self.play_at(T.word(k, "Գաղտնի"), FadeIn(sl), FadeIn(sec, shift=UP * px(30)), run_time=0.45, what="secret")
        for i, (w, d) in enumerate(zip(("մեկ", "հինգ", "զրո", "ինը"), "1509")):
            self.play_at(T.word(k, w), flip(sec[i], d), run_time=0.3, what=f"secret {d}")
        # «գուշակողը՝ ոչ»: the guesser sees only cards turned down
        gh = Head(130, face="worried", look=(0.6, -0.3)).move_to(P(CX - 300, 1050))
        gb = thought_bubble(CX - 190, 960, CX + 200, 1110, tail=[(CX - 220, 1010, 12)])
        gr = row("????", 56, CX + 5, 1035, "down")
        self.play_at(T.word(k, "գուշակողը"), FadeIn(gh, scale=0.7), FadeIn(gb, scale=0.8), FadeIn(gr), run_time=0.45,
                     what="the guesser")
        # the guess, as big as the secret
        gl = lab(W_FIRST_LBL, 36, DIM, 750).move_to(P(CX, 985))
        gue = VGroup(*[tile(d, 175) for d in "1253"])
        for t_, s_ in zip(gue, sec):
            t_.move_to(np.array([s_.get_center()[0], P(0, 850)[1], 0]))
        self.play_at(T.word(k, "Առաջին"), FadeOut(VGroup(gh, gb, gr)), FadeIn(gl), run_time=0.4, what="first guess")
        self.drop(gh, gb, gr)
        for i, w in enumerate(("մեկ", "երկու", "հինգ", "երեք")):
            self.play_at(T.word(k, w, nth=1 if w in ("մեկ", "հինգ") else 0), FadeIn(gue[i], shift=UP * px(40)),
                         run_time=0.3, what=f"guess {i}")
        # «Մեկն իր տեղում է»: both 1s, the same place
        bl = bull_link(sec[0], gue[0])
        ox = emo(OX, 80).move_to(bl.get_center())
        self.play_at(T.word(k, "Մեկն"), *paint(sec[0], "bull"), *paint(gue[0], "bull"), Create(bl), run_time=0.5,
                     what="the bull")
        self.play(pop(sec[0], 1.08), pop(gue[0], 1.08), run_time=0.4)
        a1 = answer(1, OX, 52).move_to(P(CX - 120, 1090))
        self.play_at(T.word(k, "1"), FadeIn(ox, scale=0.4, rate_func=rate_functions.ease_out_back),
                     FadeIn(a1, shift=UP * px(20)), run_time=0.4, what="1 bull", sfx="ding", sfx_when="end")
        # «Հինգը կա, բայց ուրիշ տեղում»: the 5 is 2nd in the secret, 3rd in the guess
        cl = cow_link(sec[1], gue[2])
        cow = emo(COW, 80).move_to(cl.point_from_proportion(0.5))
        self.play_at(T.word(k, "Հինգը"), *paint(sec[1], "cow"), *paint(gue[2], "cow"), Create(cl), run_time=0.5,
                     what="the cow")
        self.play(pop(sec[1], 1.08), pop(gue[2], 1.08), run_time=0.4)
        self.play_at(T.word(k, "բայց"), *paint(gue[1], "out"), *paint(gue[3], "out"), run_time=0.35, what="2 and 3 out")
        a2 = answer(1, COW, 52).move_to(P(CX + 120, 1090))
        self.play_at(T.word(k, "1", nth=1), FadeIn(cow, scale=0.4, rate_func=rate_functions.ease_out_back),
                     FadeIn(a2, shift=UP * px(20)), run_time=0.4, what="1 cow", sfx="ding", sfx_when="end")
        # into the board: the secret small at the top, the guess as row 1 with its answer
        self.sec_small = sec
        self.board = [gue]
        self.answers = [VGroup(a1, a2)]
        self.fx = VGroup(bl, cl, ox, cow, gl)
        self.sl = sl

    def to_board(self, t: float):
        """The secret shrinks to the top, the first guess becomes row 1 of the board, its answer beside it."""
        sec, gue = self.sec_small, self.board[0]
        a1, a2 = self.answers[0]
        tsec = row("1509", 72, CX, 345, ("bull", "cow", "plain", "plain"))
        trow = row("1253", BOARD_SIZE, BOARD_CX, BOARD_Y[0], ("bull", "out", "cow", "out"))
        anims = [FadeOut(self.fx), self.sl.animate.scale(0.8).move_to(P(CX, 262))]
        anims += [Transform(t_, d_) for t_, d_ in zip(sec, tsec)]
        anims += [Transform(t_, d_) for t_, d_ in zip(gue, trow)]
        for t_, d_ in zip(list(sec) + list(gue), list(tsec) + list(trow)):
            t_.size_ = d_.size_
        anims += [a1.animate.scale(0.85).move_to(P(CHIP_X[0], BOARD_Y[0])),
                  a2.animate.scale(0.85).move_to(P(CHIP_X[1], BOARD_Y[0]))]
        self.play_at(t, *anims, run_time=0.6, what="into the board")
        self.drop(self.fx)

    # ---- 6. second: 4678, score it yourself (a short pause)
    def second(self):
        T, k = self.T, "second"
        self.to_board(T.start(k) - 0.15)
        r2 = row("4678", BOARD_SIZE, BOARD_CX, BOARD_Y[1])
        slots2 = VGroup(*[DashedVMobject(RoundedRectangle(width=c.width, height=c.height, corner_radius=px(14),
                                                          stroke_color=DIM, stroke_width=sw(4)), num_dashes=16)
                          .move_to(c) for c in r2])
        self.play_at(T.word(k, "փորձը"), LaggedStart(*[Create(x) for x in slots2], lag_ratio=0.1), run_time=0.5,
                     what="row 2 places")
        self.slots2 = slots2
        for i, w in enumerate(("չորս", "վեց", "յոթ", "ութ")):
            self.play_at(T.word(k, w), FadeIn(r2[i], shift=UP * px(30)), run_time=0.25, what=f"row 2 {i}")
        # «Կանգնեցրու»: a pause sign (stop the video and score it yourself)
        ps = VGroup(Circle(radius=px(66), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(6)),
                    rrect(-24, -30, -6, 30, INK, None, radius_px=5), rrect(6, -30, 24, 30, INK, None, radius_px=5))
        ps[1].move_to(P(CX - 15, 1040))
        ps[2].move_to(P(CX + 15, 1040))
        ps[0].move_to(P(CX, 1040))
        self.play_at(T.word(k, "Կանգնեցրու"), FadeIn(ps, scale=0.5, rate_func=rate_functions.ease_out_back),
                     run_time=0.35, what="pause sign")
        qb = answer("?", OX).scale(0.85).move_to(P(CHIP_X[0], BOARD_Y[1]))
        qc = answer("?", COW).scale(0.85).move_to(P(CHIP_X[1], BOARD_Y[1]))
        self.play_at(T.word(k, "քանի", 0), FadeIn(qb, scale=0.5, rate_func=rate_functions.ease_out_back),
                     run_time=0.3, what="how many bulls")
        self.play_at(T.word(k, "քանի", 1), FadeIn(qc, scale=0.5, rate_func=rate_functions.ease_out_back),
                     run_time=0.3, what="how many cows")
        for t in np.arange(T.speech_end(k) + 0.3, T.start("nothing") - 0.5, 0.9):
            self.play_at(float(t), pop(qb, 1.15), pop(qc, 1.15), pop(ps, 1.08), run_time=0.6, what="pulse")
        self.board.append(r2)
        self.q = VGroup(qb, qc, ps)

    # ---- 7. nothing: 0 and 0; 4 digits drop out; 0 and 9 must be in
    def nothing(self):
        T, k = self.T, "nothing"
        r2 = self.board[1]
        a = VGroup(answer(0, OX), answer(0, COW))
        a[0].scale(0.85).move_to(P(CHIP_X[0], BOARD_Y[1]))
        a[1].scale(0.85).move_to(P(CHIP_X[1], BOARD_Y[1]))
        self.play_at(T.word(k, "Ո՛չ"), FadeOut(self.q), FadeIn(a, scale=0.6), run_time=0.35, what="0 and 0",
                     sfx="thud", sfx_when="end")
        self.drop(self.q)
        self.answers.append(a)
        self.play_at(T.word(k, "կովիկ"), *[x for c in r2 for x in paint(c, "out")], run_time=0.4, what="row 2 out")
        strip = row("0123456789", 68, CX, 1045, gap=8)
        self.play_at(T.word(k, "Սա"), LaggedStart(*[FadeIn(c, shift=UP * px(20)) for c in strip], lag_ratio=0.06),
                     run_time=0.6, what="digit strip")
        crosses = VGroup(*[cross_mark(46, CROSS, 12).move_to(strip[int(d)]) for d in "4678"])
        self.play_at(T.word(k, "4"), *[x for d in "4678" for x in paint(strip[int(d)], "out")],
                     LaggedStart(*[Create(c) for c in crosses], lag_ratio=0.15), run_time=0.6, what="4 digits out",
                     sfx="swish")
        # «Առաջին փորձից ... երկուսը կան»: two of 1, 2, 3, 5
        r1 = self.board[0]
        self.play_at(T.word(k, "Առաջին"), LaggedStart(*[pop(c, 1.1) for c in r1], lag_ratio=0.1), run_time=0.6,
                     what="row 1 again")
        rings = VGroup(*[DashedVMobject(Circle(radius=px(46), stroke_color=DIM, stroke_width=sw(4)), num_dashes=18)
                         .move_to(strip[int(d)]) for d in "1235"])
        two = chip("2", PANEL, INK, size=40).move_to(np.array([strip[3].get_center()[0], P(0, 950)[1], 0]))
        self.play_at(T.word(k, "երկուսը"), LaggedStart(*[Create(r) for r in rings], lag_ratio=0.1), FadeIn(two),
                     run_time=0.5, what="two of these")
        self.play_at(T.word(k, "գաղտնի"), LaggedStart(*[strip[int(d)].animate(rate_func=there_and_back)
                                                         .shift(UP * px(22)) for d in "1235"], lag_ratio=0.15),
                     run_time=0.8, what="the candidates")
        # «միայն զրոն ու ինը»: never tried, so both are in
        self.play_at(T.word(k, "չփորձված"), pop(strip[0], 1.25), pop(strip[9], 1.25), run_time=0.6, what="never tried")
        r09 = VGroup(*[Circle(radius=px(48), stroke_color=INK, stroke_width=sw(6)).move_to(strip[i]) for i in (0, 9)])
        self.play_at(T.word(k, "զրոն"), Create(r09[0]), run_time=0.3, what="0")
        self.play_at(T.word(k, "ինը"), Create(r09[1]), run_time=0.3, what="9")
        ticks = VGroup(*[check_mark(54).move_to(strip[i].get_top() + UP * px(34)) for i in (0, 9)])
        self.play_at(T.word(k, "երկուսն"), LaggedStart(*[Create(t) for t in ticks], lag_ratio=0.3), run_time=0.5,
                     what="both in")
        self.strip = VGroup(strip, crosses, rings, two, r09, ticks, self.slots2)

    # ---- 8. narrow: 5040 -> 720 -> 48; guess 3 (0159: 1 bull 3 cows) -> 2; guess 4 = 1509, 4 bulls
    def narrow(self):
        T, k = self.T, "narrow"
        pl = lab(W_POSS, 36, DIM, 750).move_to(P(CX - 150, 1100))

        def num(v: int) -> VGroup:
            return lab(f"{v}", 84, INK, 900)

        self.play_at(T.word(k, "Յուրաքանչյուր"), FadeOut(self.strip), run_time=0.45, what="strip out")
        self.drop(self.strip)
        self.play_at(T.word(k, "հնարավոր"), FadeIn(pl, shift=UP * px(20)), run_time=0.4, what="counter label")
        at = P(CX + 170, 1100)
        arrow = Arrow(P(CX + 330, 1045), P(CX + 330, 1150), buff=0, stroke_width=sw(9), color=INK,
                      max_tip_length_to_length_ratio=0.35)
        self.play_at(T.word(k, "քչանում"), GrowArrow(arrow), run_time=0.4, what="fewer")
        self.at(T.word(k, "Սկզբում"), "count up")
        n = self.count_to(num, 0, 5040, at, run_time=0.7)
        self.play_at(T.word(k, "առաջին"), LaggedStart(*[pop(c, 1.12) for c in self.board[0]], lag_ratio=0.1),
                     run_time=0.6, what="row 1")
        self.remove(n)
        self.at(T.word(k, "720"), "720")
        n = self.count_to(num, 5040, 720, at, run_time=0.7)
        self.sfx("pluck1")
        self.play_at(T.word(k, "երկրորդից"), LaggedStart(*[pop(c, 1.12) for c in self.board[1]], lag_ratio=0.1),
                     run_time=0.6, what="row 2")
        self.remove(n)
        self.at(T.word(k, "48"), "48")
        n = self.count_to(num, 720, 48, at, run_time=0.6)
        self.sfx("pluck2")
        # row 3: 0159 -> the 9 is a bull, 0, 1, 5 are cows; its four places show first
        r3 = row("0159", BOARD_SIZE, BOARD_CX, BOARD_Y[2])
        slots = VGroup(*[DashedVMobject(RoundedRectangle(width=c.width, height=c.height, corner_radius=px(14),
                                                         stroke_color=DIM, stroke_width=sw(4)), num_dashes=16)
                         .move_to(c) for c in r3])
        self.play_at(T.word(k, "Երրորդ"), LaggedStart(*[Create(x) for x in slots], lag_ratio=0.1), run_time=0.5,
                     what="row 3 places")
        for i, w in enumerate(("զրո", "մեկ", "հինգ", "ինը")):
            self.play_at(T.word(k, w), FadeIn(r3[i], shift=UP * px(30)), run_time=0.25, what=f"row 3 {i}")
        a3b = answer(1, OX).scale(0.85).move_to(P(CHIP_X[0], BOARD_Y[2]))
        a3c = answer(3, COW).scale(0.85).move_to(P(CHIP_X[1], BOARD_Y[2]))
        self.play_at(T.word(k, "1"), *paint(r3[3], "bull"), FadeIn(a3b, scale=0.6), run_time=0.35, what="row 3 bull")
        self.play_at(T.word(k, "3"), *[x for i in (0, 1, 2) for x in paint(r3[i], "cow")], FadeIn(a3c, scale=0.6),
                     run_time=0.35, what="row 3 cows")
        self.remove(n)
        self.at(T.word(k, "2"), "2")
        n = self.count_to(num, 48, 2, at, run_time=0.5)
        self.sfx("pluck3")
        # row 4: 1509, four bulls; the secret at the top turns too
        r4 = row("1509", BOARD_SIZE, BOARD_CX, BOARD_Y[3])
        self.play_at(T.word(k, "Չորրորդ"), LaggedStart(*[FadeIn(c, shift=UP * px(30)) for c in r4], lag_ratio=0.15),
                     run_time=0.6, what="row 4")
        a4b = answer(4, OX).scale(0.85).move_to(P(CHIP_X[0], BOARD_Y[3]))
        a4c = answer(0, COW).scale(0.85).move_to(P(CHIP_X[1], BOARD_Y[3]))
        self.remove(n)
        n1 = num(1).move_to(at)
        self.play_at(T.word(k, "4", nth=1), *[x for c in r4 for x in paint(c, "bull")],
                     *[x for c in self.sec_small for x in paint(c, "bull")], FadeIn(a4b, scale=0.6),
                     FadeIn(a4c, scale=0.6), FadeIn(n1, scale=1.5), run_time=0.5, what="4 bulls", sfx="chime")
        self.play(LaggedStart(*[pop(c, 1.12) for c in r4], lag_ratio=0.12), run_time=0.7)
        self.board += [r3, r4]
        self.answers += [VGroup(a3b, a3c), VGroup(a4b, a4c)]
        self.nr = VGroup(pl, n1, arrow, slots)

    # ---- 9. fact: 4 guesses here; the best strategy needs 5,2 on average, proved best
    def fact(self):
        T, k = self.T, "fact"
        h = VGroup(lab(W_FACT1, 54, INK, 900).move_to(P(540, 240)), lab(W_FACT2, 54, INK, 900).move_to(P(540, 312)))
        h = VGroup(hilite(h[1], MINT, pad=(24, 6)), *h)
        src = src_pill(SRC_FACT, 410)
        base_y, unit = 1060, 100
        ours = rrect(CX - 270, base_y - 4 * unit, CX - 80, base_y, TEAL, INK, radius_px=16)
        best = rrect(CX + 80, base_y - 5.2 * unit, CX + 270, base_y, mix(DIM, PANEL, 0.55), INK, radius_px=16)
        v1 = lab("4", 64, INK, 900).next_to(ours, UP, buff=px(14))
        v2 = lab("5,2", 64, INK, 900).next_to(best, UP, buff=px(14))
        l1 = lab(W_OURS, 34, INK, 750).move_to(P(CX - 175, base_y + 40))
        l2 = lab(W_AVG, 34, INK, 750).move_to(P(CX + 175, base_y + 40))
        axis = Line(P(CX - 330, base_y), P(CX + 330, base_y), stroke_color=INK, stroke_width=sw(5))

        def swap():
            self.drop(*self.board, *self.answers, self.sec_small, self.sl, self.nr)
            self.add(h, axis, l1, l2)

        self.soft_cut(T.start(k) + 0.35, swap, y0=150, what="to the bars")
        self.play_at(T.word(k, "բախտը"), GrowFromEdge(ours, DOWN), run_time=0.9, what="our 4")
        self.play_at(T.word(k, "4"), FadeIn(v1, scale=0.6), run_time=0.3, what="4")
        self.play_at(T.word(k, "Լավագույն"), GrowFromEdge(best, DOWN), FadeIn(src), run_time=1.0, what="best 5,2")
        self.play_at(T.word(k, "5,2"), FadeIn(v2, scale=0.6), run_time=0.3, what="5,2")
        stamp = chip(W_STAMP, PANEL, INK, size=40, line=INK).rotate(0.12).move_to(P(CX + 175, 790))
        self.play_at(T.word(k, "ապացուցված"), FadeIn(stamp, scale=1.8), run_time=0.3, what="stamp", sfx="thud",
                     sfx_when="end")
        self.fc = VGroup(h, src, ours, best, v1, v2, l1, l2, axis, stamp)

    # ---- 10. family: Mastermind with colours; Wordle with letters (green = bull, yellow = cow)
    def family(self):
        T, k = self.T, "family"
        mm = mastermind().move_to(P(CX, 760))
        mml = lab("Mastermind", 48, INK, 900).move_to(P(CX, 455))
        pegs = mm[1]
        for p_ in pegs:
            p_.save_state()
            p_.set_fill(opacity=0).set_stroke(opacity=0)
        src = src_pill(SRC_FAMILY, 1150)

        def swap():
            self.drop(self.fc)

        self.soft_cut(T.start(k) - 0.1, swap, y0=150, what="to Mastermind")
        self.play_at(T.word(k, "Մաստերմայնդը"), FadeIn(mm, scale=0.8), FadeIn(mml), FadeIn(src), run_time=0.5,
                     what="Mastermind", sfx="whoosh", sfx_when="mid")
        self.play_at(T.word(k, "գույներով"), LaggedStart(*[Restore(p_) for p_ in pegs], lag_ratio=0.05), run_time=0.9,
                     what="pegs")
        # Wordle: the board steps aside, a row of five letters
        grp = VGroup(mm, mml)
        word = "CRANE"
        tiles = VGroup(*[tile(" ", 112) for ch in word]).arrange(RIGHT, buff=px(12)).move_to(P(CX, 935))
        wl = lab("Wordle", 48, INK, 900).move_to(P(CX, 790))
        self.play_at(T.word(k, "Իսկ"), grp.animate.scale(0.5).move_to(P(CX, 500)), run_time=0.35, what="aside")
        self.play_at(T.word(k, "Վորդլ"), FadeIn(wl), LaggedStart(*[FadeIn(t_, shift=UP * px(30)) for t_ in tiles],
                                                                   lag_ratio=0.12), run_time=0.6, what="Wordle row")
        self.play_at(T.word(k, "բառերով"), LaggedStart(*[flip(t_, ch) for t_, ch in zip(tiles, word)], lag_ratio=0.12),
                     run_time=0.8, what="letters")
        oxw = emo(OX, 100).move_to(tiles[2].get_bottom() + DOWN * px(70))
        coww = emo(COW, 100).move_to(tiles[1].get_bottom() + DOWN * px(70))
        self.play_at(T.word(k, "կանաչը"), *paint(tiles[2], "bull"), FadeIn(oxw, scale=0.5), run_time=0.4, what="green")
        self.play_at(T.word(k, "դեղինը"), *paint(tiles[1], "cow"), FadeIn(coww, scale=0.5),
                     *[x for i in (0, 3, 4) for x in paint(tiles[i], "out")], run_time=0.4, what="yellow")
        self.play_at(T.word(k, "տեսնում"), pop(tiles[2], 1.15), pop(tiles[1], 1.15), run_time=0.6, what="which letters")
        self.fm = VGroup(grp, src, tiles, wl, oxw, coww)

    # ---- 11. close: your turn; back to the title for the loop
    def close(self):
        T, k = self.T, "close"
        turn = heading(W_CLOSE, y=1080, size=64, x=CX)

        def swap():
            self.drop(self.fm)
            self.add(*self.frame0())

        self.soft_cut(T.start(k) - 0.7, swap, y0=150, what="to the title")
        self.play_at(T.word(k, "Քո"), FadeIn(turn, shift=UP * px(20)), run_time=0.4, what="your turn")
        self.wave(T.word(k, "փորձով"), self.f0["cards"])
        self.play_at(T.word(k, "պատմել"), pop(self.f0["cow"], 1.15), pop(self.f0["ox"], 1.15), run_time=0.5,
                     what="emojis")
        cards = self.f0["cards"]
        self.play_at(T.word(k, "մարդիկ"), LaggedStart(*[flip(c, d) for c, d in zip(cards, "2748")], lag_ratio=0.15),
                     run_time=0.9, what="people play")
        self.play_at(T.word(k, "Դե"), LaggedStart(*[flip(c, "", "down") for c in cards], lag_ratio=0.1), run_time=0.5,
                     what="cards down")
        # the cow says the last word (Hayk, v3 review: "maybe in the end add muuuuu audio of a cow")
        self.play_at(T.speech_end(k) + 0.1, Wiggle(self.f0["cow"], scale_value=1.12, rotation_angle=0.05 * TAU),
                     LaggedStart(*[c.animate(rate_func=there_and_back).shift(UP * px(28)) for c in cards],
                                 lag_ratio=0.18), run_time=0.7, what="moo", sfx="moo")

        def to_frame0():
            self.drop(turn)

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
