"""Decoy popcorn Short (03_shorts/decoy_popcorn), redrawn in Manim from the Remotion draft v6 (render/src/series/
Decoy.tsx; DECISIONS #65: every Short fully Manim). Frame 0: the title over three popcorn buckets (x1, x2, x3), the
medium one hanging from a fishing line as bait. Then the choice between the small and the large with prices, the
medium dropped in, the large turning into a gift (+200 dram = one more small), the bait named (a rod hooks the medium),
the magazine experiment (100 dots flow 16 / 0 / 84, the print-only offer is pulled, they re-flow to 68 / 32), why it
works (a balance tips at once, the price against a wallet keeps wobbling), the same three options everywhere, the
limits (two panels), and the closing question; the end fades back to frame 0. Timed from
decoy_popcorn/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: decoy_popcorn/PLAN.md.

Hayk's v6 review (2026-12-12): sources as source cards (src_pill), key items clear of the like / comment rail on the
lower right, and "pls make the խայծ drawing clearer": the bait is now a fishing rod, a line and a barbed hook holding
the medium bucket by a handle, swaying.

Colours (one meaning each): pink = the decoy (the bait and its chip, the print-only offer, the middle options);
teal = the target the decoy sells (the large bucket's glow, print + web and its buyers); grey dots = the other option
(web only); popcorn red = the buckets' stripes; yellow = the highlighter; mint = title brushes.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py decoy_popcorn-try -- uv run manim --disable_caching -o decoy_popcorn_try scenes/decoy_popcorn.py Decoy
  python lock.py decoy_popcorn-preview -- uv run manim --disable_caching -o decoy_popcorn_preview scenes/decoy_popcorn.py Decoy
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py decoy_popcorn --preview
Scaffolded by new_scene.py on 2026-12-12.
"""
import math
import sys
from pathlib import Path

import numpy as np
import svgelements as se
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)
from manim.mobject.svg.svg_mobject import VMobjectFromSVGPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402,F401

# ---------------------------------------------------------------- words on screen (from the beats and the v6 draft)
SRC_CHOICE = "օրինակ, գները հորինված են"
SRC_NAME = "Huber, Payne & Puto, Journal of Consumer Research, 1982"
SRC_ECONOMIST = "Ariely, Predictably Irrational, 2008"
SRC_LIMITS = "Frederick, Lee & Baskin, Journal of Marketing Research, 2014"
W_TAKE1, W_TAKE2 = "Ինձ որքա՞ն է պետք,", "և որքա՞ն եմ պատրաստ վճարել"  # the beat's screen line on two lines
W_T1, W_T2 = "Միջինն օգնում է,", "որ վաճառվի մեծը"  # the v6 title (TitleBar) on two lines
W_WHICH = "Ո՞րը կվերցնես"
W_BAIT = "խայծ"
W_PURE = "ամենամաքուր դեպքում՝ վատ ամեն ինչով"
W_PLUS, W_SMALL = "+200 ֏", "= +1 փոքր"
W_MAG = "«Էկոնոմիստ» ամսագիր"
W_OFFERS = [("Միայն կայքը", "$59"), ("Միայն տպագիրը", "$125"), ("Տպագիր + կայք", "$125")]
W_PULLED = "«միայն տպագիրը» հանեցին"
W_EASY, W_HARD = "Համեմատել՝ հեշտ", "Գնահատել՝ դժվար"
W_PAN_T, W_PAN_D = "տպագիր+կայք", "միայն տպագիր"
W_WORTH = "արժե՞ ընդհանրապես վճարել"
W_EVERY = "Երեք տարբերակ՝ ամենուր"
W_ROWS = [("սուրճ", ["S", "M", "L"]), ("բջջային կապ", ["10 ԳԲ", "50 ԳԲ", "60 ԳԲ"]),
          ("ֆիլմեր, երաժշտություն", ["Հիմնական", "Ստանդարտ", "Պրեմիում"])]
W_LIMITS = "Էֆեկտն այնքան ամուր չէ"
W_NAT, W_NAT_NOTE = "Բնական ընտրություններ", "19 փորձ՝ էֆեկտ չի գտնվել"
W_NUM, W_NUM_NOTE = "Այլ փորձեր՝ միայն թվեր", "ավելի հաճախ է երևում"
W_NOT_ALWAYS = "բայց ոչ միշտ"
W_PRICE_TAG, W_PCT_TAG = "գին", "%"

# ---------------------------------------------------------------- colours of this video
POPCORN = "#FFF3CF"
STRIPE = "#E25B45"  # popcorn-bucket red: pink means the decoy in this video, so the stripes are not pink
GREYDOT = mix(DIM, PANEL, 0.4)
ROD = "#8A5A3C"
WALLET, WALLET_FLAP = "#B97D55", "#D9A273"
GROUND = 900  # the buckets' bottom in the popcorn beats

HAND = ("M 22 4 C 22 0 30 0 30 4 V 30 L 44 32 C 52 34 54 40 52 48 L 48 66 C 47 70 44 72 40 72 H 22 C 18 72 16 70 "
        "14 66 L 4 46 C 2 42 6 38 10 40 L 22 48 Z")  # Decoy.tsx's hand cursor


# ---------------------------------------------------------------- small drawings
def bar_title(text: str, y: float, size: float = 50) -> VGroup:
    """A title in Noto on a mint brush stroke (the v6 TitleBar); Glazz has no «»՝."""
    t = lab(text, size, INK, 850).move_to(P(540, y))
    b = brush_stroke(t.width + px(60), px(size * 0.95), MINT).move_to(t.get_center() + DOWN * px(size * 0.06))
    return VGroup(b.set_z_index(Z_TEXT - 1), t)


def svg_path(d: str, height_px: float, fill: str = PANEL, line: str = INK, line_px: float = 4) -> VMobject:
    m = VMobjectFromSVGPath(se.Path(d))
    m.flip(RIGHT)  # SVG y runs down
    m.set(height=px(height_px)).set_fill(fill, 1).set_stroke(line, sw(line_px))
    return m


def bucket_m(size: int, cx: float, bottom: float = GROUND, base: float = 150, price: str | None = None,
             show_size: bool = True) -> VGroup:
    """A popcorn bucket whose drawn area grows with its volume (x1, x2, x3; scale sqrt(size)), Decoy.tsx's shape:
    popcorn above the rim, a white tapered body with five red stripes, the size under it and a price card.
    Parts: .cup (popcorn and body), .size, .price; .top (rim y), .w (rim width)."""
    k = math.sqrt(size)
    w, h = base * k, base * 1.25 * k
    top = bottom - h
    inset = 16 * k
    x0, x1 = cx - w / 2, cx + w / 2
    kernels = VGroup()
    for i in range(9):
        kernels.add(dot(20 * k, POPCORN, INK, sw(3)).move_to(P(x0 + w / 8 * i, top - 4 - 10 * abs(math.sin(i * 1.7)))))
    for i in range(5):
        kernels.add(dot(18 * k, POPCORN, INK, sw(3)).move_to(P(x0 + w * 0.12 + w / 5.2 * i, top - 26 * k)))
    corners = [(x0, top), (x1, top), (x1 - inset, bottom), (x0 + inset, bottom)]
    body = poly(corners, PANEL, None)
    stripes = VGroup()
    shrink = lambda x: x0 + inset + (x - x0) * (w - 2 * inset) / w  # noqa: E731
    for i in range(5):
        a = x0 + w / 5 * i + w / 20
        b = a + w / 10
        stripes.add(poly([(a, top), (b, top), (shrink(b), bottom), (shrink(a), bottom)], STRIPE, None))
    outline = poly(corners, None, INK)
    cup = VGroup(kernels, body, stripes, outline)
    g = VGroup(cup)
    g.cup = cup
    g.size = lab(f"×{size}", 30, DIM, 750).move_to(P(cx, bottom + 28))
    if show_size:
        g.add(g.size)
    g.price = None
    if price:
        g.price = chip(price, PANEL, INK, size=40, weight=900, pad=(18, 6), radius=14).move_to(P(cx, bottom + 84))
        g.add(g.price)
    g.top, g.w, g.cx, g.bottom, g.h = top, w, cx, bottom, h
    return g


def bail_m(b: VGroup) -> VMobject:
    """A wire handle over a bucket, so a hook can hold it (only on the bait)."""
    x0, x1, y = b.cx - b.w / 2 + 6, b.cx + b.w / 2 - 6, b.top + 6
    apex = b.top - b.h * 0.5 - 30
    return curve([(x0, y), (b.cx - b.w * 0.33, apex + 18), (b.cx, apex), (b.cx + b.w * 0.33, apex + 18), (x1, y)],
                 INK, 6)


def hook_m(x: float, y: float, s: float = 1.0) -> VGroup:
    """A barbed fishing hook whose bend rests at (x, y), the eye above; .eye is the line's end."""
    r = 20 * s
    shank = Line(P(x, y - 92 * s), P(x, y - r), stroke_color=INK, stroke_width=sw(8 * s))
    bend = Arc(radius=px(r), start_angle=0, angle=-PI, arc_center=P(x - r, y - r), stroke_color=INK,
               stroke_width=sw(8 * s))
    point = Line(P(x - 2 * r, y - r), P(x - 2 * r, y - r - 30 * s), stroke_color=INK, stroke_width=sw(8 * s))
    barb = Line(P(x - 2 * r, y - r - 30 * s), P(x - 2 * r + 14 * s, y - r - 14 * s), stroke_color=INK,
                stroke_width=sw(7 * s))
    eye = Circle(radius=px(9 * s), stroke_color=INK, stroke_width=sw(6 * s)).move_to(P(x, y - 100 * s))
    for m in (shank, bend, point, barb):
        m.cap_style = CapStyleType.ROUND
    g = VGroup(shank, bend, point, barb, eye)
    g.eye = P(x, y - 109 * s)
    return g


def rod_m(tip: tuple, butt: tuple = (-60, 560)) -> VGroup:
    """A fishing rod from off the left edge to `tip`, with a reel near the handle."""
    tx, ty = tip
    bx, by = butt
    pole = Line(P(bx, by), P(tx, ty), stroke_color=ROD, stroke_width=sw(14))
    tipline = Line(P(bx + (tx - bx) * 0.6, by + (ty - by) * 0.6), P(tx, ty), stroke_color=INK, stroke_width=sw(6))
    rx, ry = bx + (tx - bx) * 0.18, by + (ty - by) * 0.18
    reel = VGroup(dot(20, DIM, INK, sw(4)).move_to(P(rx, ry + 22)), Line(P(rx, ry), P(rx, ry + 10), stroke_color=INK,
                                                                        stroke_width=sw(5)))
    for m in (pole, tipline):
        m.cap_style = CapStyleType.ROUND
    return VGroup(pole, tipline, reel)


def bobber_m(x: float, y: float, s: float = 1.0) -> VGroup:
    """A fishing float, pink over white, on the line at (x, y)."""
    low = Circle(radius=px(17 * s), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    top = Sector(radius=px(17 * s), start_angle=0, angle=PI, fill_color=PINK, fill_opacity=1, stroke_width=0)
    rim = Circle(radius=px(17 * s), stroke_color=INK, stroke_width=sw(4))
    stem = Line(P(0, -17 * s - 12), P(0, -17 * s), stroke_color=INK, stroke_width=sw(5)).shift(-P(0, 0))
    g = VGroup(low, top, rim).move_to(ORIGIN)
    g.add(stem)
    return g.move_to(P(x, y))


def rig(tip: tuple, eye: np.ndarray) -> VGroup:
    """The fishing line from the rod's tip to the hook's eye, with a float a third of the way down."""
    a = P(*tip)
    line = Line(a, eye, stroke_color=INK, stroke_width=sw(4))
    f = a + (eye - a) * 0.35
    bob = bobber_m(0, 0).move_to(f)
    return VGroup(line, bob)


def bait_chip(size: float = 46) -> VGroup:
    c = chip(W_BAIT, PINK, PANEL, size=size, weight=900, line=None, pad=(24, 10), radius=18)
    return c.rotate(4 * DEGREES)


def buyer_m(x: float, y: float, h: float = 46, color: str = TEAL) -> VGroup:
    """A small person: a head and a dome body, feet at (x, y)."""
    r = h * 0.42
    pts = [(x - r * math.cos(a), y - r * math.sin(a)) for a in np.linspace(0, PI, 14)]
    body = poly(pts, color, INK, line_px=2.5)
    head = dot(h * 0.19, color, INK, sw(2.5)).move_to(P(x, y - r - h * 0.24))
    return VGroup(body, head)


def glow_m(b: VGroup, color: str = TEAL) -> VGroup:
    """A soft halo behind a bucket (two transparent ellipses)."""
    c = P(b.cx, b.top + b.h * 0.35)
    return VGroup(*[Ellipse(width=px(b.w * f + 60), height=px(b.h * f + 140), fill_color=color, fill_opacity=0.14,
                            stroke_width=0).move_to(c) for f in (1.35, 1.1)]).set_z_index(-1)


def bow_m(x: float, y: float, s: float = 1.0) -> VGroup:
    """A gift ribbon's bow (teal): two loops, two tails and a knot centred on (x, y)."""
    loops = VGroup(*[Ellipse(width=px(56 * s), height=px(34 * s), fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                             stroke_width=sw(4)).rotate(a).move_to(P(x + d * 26 * s, y - 10 * s))
                     for a, d in ((25 * DEGREES, -1), (-25 * DEGREES, 1))])
    tails = VGroup(poly([(x - 6, y), (x - 30 * s, y + 40 * s), (x - 14 * s, y + 38 * s)], TEAL, INK, 3),
                   poly([(x + 6, y), (x + 30 * s, y + 40 * s), (x + 14 * s, y + 38 * s)], TEAL, INK, 3))
    knot = dot(12 * s, TEAL, INK, sw(4)).move_to(P(x, y - 6 * s))
    return VGroup(tails, loops, knot)


def wallet_m(cx: float, cy: float, w: float = 200) -> VGroup:
    s = w / 200
    body = rrect(cx - 90 * s, cy - 60 * s, cx + 90 * s, cy + 60 * s, WALLET, INK, 6, 18 * s)
    flap = rrect(cx + 20 * s, cy - 25 * s, cx + 90 * s, cy + 25 * s, WALLET_FLAP, INK, 5, 12 * s)
    clasp = dot(9 * s, PANEL, INK, sw(3)).move_to(P(cx + 45 * s, cy))
    return VGroup(body, flap, clasp)


def cup_m(cx: float, bottom: float, h: float = 80, fill: str = MINT) -> VGroup:
    s = h / 56
    body = poly([(cx - 18 * s, bottom - 46 * s), (cx + 18 * s, bottom - 46 * s), (cx + 14 * s, bottom),
                 (cx - 14 * s, bottom)], fill, INK, 3)
    lid = rrect(cx - 20 * s, bottom - 52 * s, cx + 20 * s, bottom - 44 * s, PANEL, INK, 3, 3)
    return VGroup(body, lid)


def photo_m(cx: float, cy: float) -> VGroup:
    frame = rrect(cx - 42, cy - 35, cx + 42, cy + 35, PANEL, INK, 4, 8)
    hill = poly([(cx - 32, cy + 23), (cx - 10, cy - 5), (cx + 4, cy + 11), (cx + 14, cy + 2), (cx + 32, cy + 23)],
                MINT, INK, 3)
    sun = dot(7, YELLOW, INK, sw(2)).move_to(P(cx + 20, cy - 16))
    return VGroup(frame, hill, sun)


def textcard_m(cx: float, cy: float) -> VGroup:
    card = rrect(cx - 32, cy - 40, cx + 32, cy + 40, PANEL, INK, 4, 8)
    lines = VGroup(*[Line(P(cx - 20, cy - 20 + 13 * i), P(cx + (4 if i == 3 else 20), cy - 20 + 13 * i),
                          stroke_color=DIM, stroke_width=sw(5)) for i in range(4)])
    return VGroup(card, lines)


def magazine_m(cx: float, cy: float) -> VGroup:
    cover = rrect(cx - 120, cy - 160, cx + 120, cy + 160, PANEL, INK, 5, 14)
    head = rrect(cx - 100, cy - 140, cx + 100, cy - 84, DIM, None, 0, 6)
    pic = rrect(cx - 100, cy - 60, cx + 100, cy + 60, MINT, None, 0, 6)
    lines = VGroup(*[rrect(cx - 100, y, cx + 100, y + 10, FAINT, None, 0, 5) for y in (cy + 80, cy + 102, cy + 124)])
    return VGroup(cover, head, pic, lines)


def offer_card(cx: float, name: str, price: str, line: str = INK, top: float = 430) -> VGroup:
    box = rrect(cx - 130, top, cx + 130, top + 200, PANEL, line, LINE_W, 26)
    n = para(name, 230, 30, INK, 800).move_to(P(cx, top + 62))
    p = lab(price, 58, INK if line == INK else line, 900).move_to(P(cx, top + 150))
    return VGroup(box, n, p)


def pct(v: int, color: str) -> VGroup:
    return lab(f"{v}%", 72, color, 900)


class Decoy(KitScene):
    SHORT = "decoy_popcorn"
    BEATS = ["hook", "choice", "medium", "gift", "name", "economist", "why", "everywhere", "limits", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def frame0(self) -> list:
        """The thumbnail and the loop target: the title, three buckets, the medium hanging from a rod as bait."""
        t1 = title(W_T1, 84).move_to(P(540, 215))
        t2 = title(W_T2, 84).move_to(P(540, 320))
        small = bucket_m(1, 190, 1040)
        large = bucket_m(3, 845, 1040)
        med = bucket_m(2, 520, 1000)
        bail = bail_m(med)
        apex = med.top - med.h * 0.5 - 30
        hk = hook_m(520, apex + 4, 1.25)
        rod = rod_m((420, 380), (-60, 520))
        line = rig((420, 380), hk.eye)
        bait = VGroup(bail, med, hk)
        glow = glow_m(large)
        self.f0 = dict(t1=t1, t2=t2, small=small, large=large, med=med, bait=bait, rod=rod, line=line, glow=glow,
                       eye=hk.eye)
        self.swing(bait, hk.eye)
        return [glow, t1, t2, small, large, rod, line, bait]

    def swing(self, m: Mobject, pivot: np.ndarray, deg: float = 4.0, period: float = 2.6):
        """A gentle sway about `pivot` (the hook's eye), driven by the scene time."""
        st = {"a": 0.0}

        def upd(mob):
            a = math.radians(deg) * math.sin(TAU * self.now / period)
            mob.rotate(a - st["a"], about_point=pivot)
            st["a"] = a

        m.add_updater(upd)

    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end"):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def set_src(self, t: float, text: str | None, y: float = 232):
        old = self.src
        new = src_pill(text, y=y) if text else None
        anims = ([FadeOut(old)] if old is not None else []) + ([FadeIn(new, shift=DOWN * px(10))] if new else [])
        self.play_at(t, *anims, run_time=0.35, what="source")
        if old is not None:
            self.drop(old)
        self.src = new

    def buyers_row(self, x0: float, x1: float, n: int, y: float = 1105, color: str = TEAL, seed: int = 509) -> VGroup:
        rng = np.random.default_rng(seed)
        xs = np.linspace(x0, x1, n) + rng.uniform(-8, 8, n)
        return VGroup(*[buyer_m(x, y + rng.uniform(-6, 6), 44, color) for x in xs])

    # ---- 1. hook: the medium sells the large, even when nobody buys the medium
    def hook(self):
        T, k = self.T, "hook"
        self.add(*self.frame0())
        self.wait(1 / config.frame_rate)
        f = self.f0
        # «վաճառվի մեծը»: the large glows, buyers walk to it
        self.play_at(T.word(k, "վաճառվի"), f["glow"].animate(rate_func=there_and_back).scale(1.12),
                     pop(f["large"].cup, 1.06), run_time=0.5, what="large sells")
        buyers = self.buyers_row(720, 935, 5, y=1135)
        start = buyers.copy().shift(RIGHT * px(260))
        self.add(start)
        self.play_at(T.word(k, "մեծը"), Transform(start, buyers), run_time=0.9, what="buyers to the large")
        self.hk_buyers = start
        # «միջինը ոչ ոք չի գնում»: an empty spot with a 0 under the hanging medium
        spot = VGroup(DashedVMobject(Circle(radius=px(26), stroke_color=DIM, stroke_width=sw(3)), num_dashes=14),
                      lab("0", 34, PINK, 900)).move_to(P(520, 1118))
        self.show(T.word(k, "ոչ"), spot, scale=0.6, what="nobody buys the medium")
        self.hk_spot = spot

    # ---- 2. choice: small 1000, large 2000 but three times bigger; which one?
    def choice(self):
        T, k = self.T, "choice"
        small = bucket_m(1, 250, GROUND, price="1000 ֏")
        large = bucket_m(3, 810, GROUND, price="2000 ֏")
        for b in (small, large):
            b.price.set_opacity(0)
        self.ch = dict(small=small, large=large)

        def swap():
            f = self.f0
            f["bait"].clear_updaters()
            self.drop(*[v for v in f.values() if isinstance(v, Mobject)], self.hk_buyers, self.hk_spot)
            self.add(small, large)
            self.src = src_pill(SRC_CHOICE, y=232)
            self.add(self.src)

        self.soft_cut(T.start(k) - 0.25, swap, y0=150, what="to the choice")
        for b, word in ((small, "1000"), (large, "2000")):
            b.price.set_opacity(1)
            self.play_at(T.word(k, word), FadeIn(b.price, scale=0.6), run_time=0.3, what=f"price {word}")
        # «երեք անգամ ավելի մեծ»: the x3 pops, three small ghosts fill the large
        self.play_at(T.word(k, "երեք"), pop(large.size, 1.6), pop(large.cup, 1.06), run_time=0.6, what="three times")
        # «Դու ո՞րը կվերցնես»: the question and a hand that hops between the two
        q = lab(W_WHICH, 56, INK, 900).move_to(P(540, 380))
        hand = svg_path(HAND, 96).move_to(P(250, 465))
        self.show(T.word(k, "Դու"), q, hand, shift=UP * px(16), what="which one")
        hop = lambda x: hand.animate(path_arc=-0.9).move_to(P(x, 465))  # noqa: E731
        for x in (810, 250, 810):
            self.play(hop(x), run_time=0.5)
        self.ch.update(q=q, hand=hand)

    # ---- 3. medium: twice as big, 1800
    def medium(self):
        T, k = self.T, "medium"
        c = self.ch
        # the question leaves, the small and the large make room; the medium drops in between
        small, large = c["small"], c["large"]
        self.play_at(T.word(k, "Հիմա"), FadeOut(c["q"]), FadeOut(c["hand"]), small.animate.shift(LEFT * px(60)),
                     large.animate.shift(RIGHT * px(35)), run_time=0.4, what="make room")
        self.drop(c["q"], c["hand"])
        for b, dx in ((small, -60), (large, 35)):
            b.cx += dx
        med = bucket_m(2, 520, GROUND, price="1800 ֏")
        med.price.set_opacity(0)
        med.size.set_opacity(0)
        self.add(med)
        med.shift(UP * px(900))
        self.play_at(T.word(k, "միջինը"), med.animate(rate_func=rate_functions.ease_in_quad).shift(DOWN * px(900)),
                     run_time=0.45, what="medium drops", sfx="thud", sfx_when="end")
        self.play(pop(med.cup, 1.05), run_time=0.25)
        med.size.set_opacity(1)
        self.play_at(T.word(k, "երկու"), FadeIn(med.size, scale=1.6), run_time=0.35, what="x2")
        med.price.set_opacity(1)
        self.play_at(T.word(k, "1800"), FadeIn(med.price, scale=0.6), run_time=0.3, what="1800")
        c["med"] = med

    # ---- 4. gift: the large looks like a gift: only 200 more and one more small's worth
    def gift(self):
        T, k = self.T, "gift"
        c = self.ch
        small, med, large = c["small"], c["med"], c["large"]
        glow = glow_m(large)
        self.play_at(T.word(k, "Մեծը"), FadeIn(glow), pop(large.cup, 1.07), run_time=0.6, what="large glows")
        bow = bow_m(large.cx, large.top + large.h * 0.42, 1.3).set_z_index(5)
        self.show(T.word(k, "նվեր"), bow, scale=0.4, what="gift bow")
        arc = arc_arrow(P(med.cx + 30, med.top - 70), P(large.cx - 40, large.top - 80), TEAL, angle=-0.55 * PI,
                        width_px=8)
        plus = lab(W_PLUS, 52, TEAL, 900).move_to(P(600, 335))
        self.play_at(T.word(k, "ընդամենը"), Create(arc), run_time=0.4, what="+200 arrow")
        self.show(T.word(k, "200"), plus, scale=0.7, what="+200", sfx="ding")
        mini = bucket_m(1, 0, 0, base=64, show_size=False).cup
        eq = VGroup(lab(W_SMALL, 38, INK, 850), mini).arrange(RIGHT, buff=px(12)).next_to(plus, DOWN, buff=px(12))
        self.show(T.word(k, "փոքրի"), eq, shift=UP * px(12), what="+1 small")
        # buyers come from the small to the large
        here = self.buyers_row(130, 350, 9, seed=7)
        there = self.buyers_row(650, 935, 9, seed=8)
        self.show(T.word(k, "Գները") - 0.6, here, what="buyers")
        self.play_at(T.word(k, "Գները"), pop(small.price, 1.12), pop(med.price, 1.12), pop(large.price, 1.12),
                     run_time=0.5, what="same prices")
        self.play_at(T.word(k, "համեմատությունը"), Transform(here, there, path_arc=-0.5), run_time=0.7,
                     what="buyers move")
        c.update(glow=glow, bow=bow, arc=arc, plus=plus, eq=eq, buyers=here)

    # ---- 5. name: the decoy effect; the bait is the option almost nobody takes
    def name(self):
        T, k = self.T, "name"
        c = self.ch
        med = c["med"]
        # the rod comes in, the line drops, the hook takes the medium by its handle: the bait
        bail = bail_m(med)
        apex = med.top - med.h * 0.5 - 30
        hk = hook_m(med.cx, apex + 4, 1.25)
        rod = rod_m((440, 185), (-60, 400))
        new_src = src_pill(SRC_NAME, y=1150)
        self.play_at(T.start(k) - 0.2, *[FadeOut(c[n]) for n in ("arc", "plus", "eq")], FadeOut(self.src),
                     FadeIn(new_src), FadeIn(rod, shift=RIGHT * px(120)), run_time=0.35, what="rod")
        self.drop(c["arc"], c["plus"], c["eq"], self.src)
        self.src = new_src
        lift = VGroup(med, bail, hk)
        eye = hk.eye + UP * px(40)
        line = rig((440, 185), eye)
        self.play(FadeIn(hk, shift=DOWN * px(60)), Create(bail), run_time=0.3)
        self.sfx("swish")
        self.play(lift.animate.shift(UP * px(40)), Create(line), run_time=0.3)
        chip_ = bait_chip().move_to(P(705, 395))
        self.show(T.word(k, "խայծի"), chip_, scale=0.5, what="bait chip", sfx="chime")
        self.swing(lift, eye)
        # «գրեթե ոչ ոք չի վերցնում»: the empty spot under the bait
        spot = VGroup(DashedVMobject(Circle(radius=px(26), stroke_color=DIM, stroke_width=sw(3)), num_dashes=14),
                      lab("0", 34, PINK, 900)).move_to(P(520, 1092))
        self.show(T.word(k, "գրեթե"), spot, scale=0.6, what="nobody takes it")
        # «փոխում է, թե ինչպես ենք համեմատում մյուս երկուսը»: the comparison moves from small-large to bait-large
        self.play_at(T.word(k, "փոխում"), FadeOut(c["buyers"]), FadeOut(spot), run_time=0.4, what="buyers out")
        self.drop(c["buyers"], spot)
        y = 1095
        sl = DashedLine(P(c["small"].cx, y), P(c["large"].cx, y), stroke_color=DIM, stroke_width=sw(5), dash_length=px(16))
        ends = VGroup(*[dot(9, DIM).move_to(P(x, y)) for x in (c["small"].cx, c["large"].cx)])
        self.play_at(T.word(k, "ինչպես"), Create(sl), FadeIn(ends), run_time=0.4, what="small vs large")
        ml = Line(P(med.cx, y), P(c["large"].cx, y), stroke_color=TEAL, stroke_width=sw(9))
        mends = VGroup(*[dot(11, TEAL, INK, sw(2)).move_to(P(x, y)) for x in (med.cx, c["large"].cx)])
        self.play_at(T.word(k, "համեմատում"), FadeOut(sl), FadeOut(ends), Create(ml), FadeIn(mends), run_time=0.5,
                     what="bait vs large")
        pure = lab(W_PURE, 38, INK, 850).move_to(P(540, 1080))
        self.play_at(T.word(k, "Ամենամաքուր"), FadeOut(ml), FadeOut(mends), FadeIn(pure, shift=UP * px(10)),
                     run_time=0.4, what="pure decoy")
        self.drop(sl, ends, ml, mends)
        self.play_at(T.word(k, "վատ"), Wiggle(chip_, scale_value=1.2), run_time=0.6, what="bad in every way")
        c.update(rod=rod, line=line, lift=lift, chip=chip_, pure=pure)

    # ---- 6. economist: the magazine demonstration, 16 / 0 / 84, then 68 / 32 without the decoy
    def economist(self):
        T, k = self.T, "economist"
        c = self.ch
        cover = magazine_m(540, 640)
        head = bar_title(W_MAG, 330, 50)

        def swap():
            c["lift"].clear_updaters()
            self.drop(*[v for v in c.values() if isinstance(v, Mobject)])
            if self.src is not None:
                self.drop(self.src)
            self.src = src_pill(SRC_ECONOMIST, y=232)
            self.add(self.src)

        self.soft_cut(T.start(k) - 0.2, swap, y0=150, what="to the magazine")
        self.show(T.word(k, "Էկոնոմիստ"), head, cover, shift=UP * px(14), what="magazine")
        self.play(Rotate(cover, -4 * DEGREES), run_time=0.4)
        xs = [225, 540, 855]
        cards = [offer_card(xs[0], *W_OFFERS[0]), offer_card(xs[1], *W_OFFERS[1], line=PINK),
                 offer_card(xs[2], *W_OFFERS[2], line=TEAL)]
        self.play_at(T.word(k, "Միայն"), FadeOut(cover, shift=DOWN * px(60)), FadeIn(cards[0], scale=0.9),
                     run_time=0.4, what="web only")
        self.drop(cover)
        self.show(T.word(k, "միայն"), cards[1], scale=0.9, what="print only")
        self.show(T.word(k, "տպագիրն"), cards[2], scale=0.9, what="print and web")
        # 100 students: 16 web only, 0 print only, 84 both
        def slot(card: int, rank: int) -> np.ndarray:
            return P(xs[card] - 104 + (rank % 10) * 23, 668 + (rank // 10) * 23)

        rng = np.random.default_rng(509)
        dots = []
        for i in range(100):
            card, rank = (0, i) if i < 16 else (2, i - 16)
            d = dot(9, GREYDOT if card == 0 else TEAL, INK, sw(2)).move_to(P(540 + rng.uniform(-90, 90),
                                                                             1090 + rng.uniform(-30, 30)))
            d.card, d.rank = card, rank
            dots.append(d)
        self.show(T.word(k, "Ուսանողների") - 0.45, *dots, run_time=0.25, what="students")
        self.play_at(T.word(k, "Ուսանողների") - 0.2, LaggedStart(*[d.animate.move_to(slot(d.card, d.rank)) for d in dots],
                                                                 lag_ratio=0.01), run_time=0.85, what="flow")
        p0, p1, p2 = pct(16, DIM), pct(0, DIM), pct(84, TEAL)
        for p, x in zip((p0, p1, p2), xs):
            p.move_to(P(x, 925))
        self.show(T.word(k, "84"), p2, scale=0.6, what="84%", sfx="ding")
        self.show(T.word(k, "ընտրեց"), p0, p1, run_time=0.3, what="16 and 0")
        hk = hook_m(xs[1] + 96, 452, 0.6)
        bait = bait_chip(30).move_to(P(xs[1] + 30, 410))
        self.show(T.word(k, "միասինը"), hk, bait, run_time=0.3, shift=DOWN * px(20), what="the decoy")
        # «Հետո հանեցին «միայն տպագիրը»»: the decoy is pulled away
        gone = VGroup(cards[1], p1, hk, bait)
        self.play_at(T.word(k, "հանեցին"), gone.animate.shift(DOWN * px(420)).rotate(16 * DEGREES).set_opacity(0),
                     run_time=0.7, what="pulled", sfx="whoosh", sfx_when="mid")
        self.drop(gone)
        pulled = lab(W_PULLED, 34, INK, 800).move_to(P(540, 1050))
        self.show(T.word(k, "տպագիրը»"), pulled, shift=UP * px(10), what="pulled label")
        # «միասինն ընտրողները նվազեցին 32 տոկոսի»: 52 of the 84 move to web only
        movers = [d for d in dots if d.card == 2 and d.rank >= 32]
        moves = []
        for j, d in enumerate(movers):
            moves.append(d.animate.move_to(slot(0, 16 + j)).set_fill(GREYDOT))
        counters = []
        for p, a, b, col in ((p0, 16, 68, DIM), (p2, 84, 32, TEAL)):
            last = [a]

            def upd(mob, alpha, a=a, b=b, col=col, at=p.get_center(), last=last):
                v = int(round(a + (b - a) * alpha))
                if v != last[0]:
                    last[0] = v
                    mob.become(pct(v, col).move_to(at))
            counters.append(UpdateFromAlphaFunc(p, upd))
        self.play_at(T.word(k, "միասինն"), LaggedStart(*moves, lag_ratio=0.02), *counters, run_time=1.5,
                     what="re-flow")
        self.play_at(T.word(k, "32"), pop(p2, 1.25), run_time=0.5, what="32%", sfx="thud", sfx_when="start")
        self.ec = dict(head=head, cards=VGroup(cards[0], cards[2]), dots=VGroup(*dots), p0=p0, p2=p2, pulled=pulled)

    # ---- 7. why: comparing is easy, valuing is hard
    def why(self):
        T, k = self.T, "why"
        e = self.ec

        def swap():
            self.drop(*e.values())
            if self.src is not None:
                self.drop(self.src)
                self.src = None

        self.soft_cut(T.start(k) - 0.3, swap, y0=150, what="to why")
        hard_t = lab(W_HARD, 42, INK, 900).move_to(P(800, 300))
        easy_t = lab(W_EASY, 42, TEAL, 900).move_to(P(280, 300))
        # the hard side: $125 against a wallet, with a question that keeps wobbling
        price = chip("$125", PANEL, INK, size=58, weight=900, pad=(20, 10), radius=16).move_to(P(700, 520))
        qm = lab("?", 84, DIM, 900).move_to(P(822, 520))
        wal = wallet_m(920, 520, 140)
        worth = para(W_WORTH, 400, 44, INK, 850).move_to(P(800, 700))
        hard = VGroup(price, qm, wal)
        self.show(T.word(k, "Գինն"), hard_t, hard, shift=UP * px(14), what="hard")
        self.play_at(T.word(k, "դժվար"), Wiggle(hard, scale_value=1.06, rotation_angle=0.03 * TAU), run_time=0.8,
                     what="wobble")
        # the easy side: a balance with print + web against print only
        tilt = ValueTracker(0.0)
        piv = P(300, 470)
        stand = VGroup(Line(piv, P(300, 880), stroke_color=INK, stroke_width=sw(10)),
                       Line(P(210, 880), P(390, 880), stroke_color=INK, stroke_width=sw(10)))

        def pan(text: str, color: str) -> VGroup:
            """A pan hanging from its own origin (px offsets, y down): two strings, a dish, and the offer on it as a
            card."""
            arc = ArcBetweenPoints(P(-105, 150), P(105, 150), angle=PI * 0.5)
            dish = Polygon(P(-105, 150), P(105, 150), *[arc.point_from_proportion(a) for a in np.linspace(1, 0, 14)],
                           fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
            strings = VGroup(Line(P(0, 0), P(-100, 150), stroke_color=INK, stroke_width=sw(3)),
                             Line(P(0, 0), P(100, 150), stroke_color=INK, stroke_width=sw(3)))
            item = chip(text, PANEL, color, size=24, weight=850, line=color, pad=(12, 9), radius=14)
            item.move_to(P(0, 150)).shift(UP * item.height / 2)
            g = VGroup(strings, item, dish)
            g.shift(-P(0, 0))  # its origin at the hanging point
            return g

        pans = [pan(W_PAN_T, TEAL), pan(W_PAN_D, PINK)]

        def beam_line() -> Line:
            a = math.radians(tilt.get_value())  # positive: the left pan (print + web) goes down
            d = px(180) * np.array([math.cos(a), math.sin(a), 0])
            return Line(piv - d, piv + d, stroke_color=INK, stroke_width=sw(10))

        beam = always_redraw(beam_line)
        for p, side in zip(pans, (-1, 1)):
            rest = p.copy()

            def follow(m, side=side, rest=rest):
                a = math.radians(tilt.get_value())
                end = piv + px(180) * np.array([side * math.cos(a), side * math.sin(a), 0])
                m.become(rest.copy().shift(end))
            follow(p)
            p.add_updater(follow)
        hub = dot(14, INK).move_to(piv)
        scale_ = VGroup(stand, beam, *pans, hub)
        self.show(T.word(k, "համեմատելը՝"), easy_t, scale_, shift=UP * px(14), what="easy")
        self.play_at(T.word(k, "ակնհայտորեն"), tilt.animate.set_value(14), run_time=0.7, what="tips")
        tick = check_mark(90, TEAL, 14).move_to(P(300, 960))
        self.show(T.word(k, "լավն"), tick, scale=0.4, what="tick", sfx="ding")
        # «այդ հեշտ համեմատությունը մոռացնել է տալիս դժվար հարցը»: the hard side fades, the easy side stays
        self.play_at(T.word(k, "մոռացնել"), hard.animate.set_opacity(0.18), hard_t.animate.set_opacity(0.3),
                     run_time=0.6, what="forgotten")
        self.play_at(T.word(k, "արժե՞"), hard.animate.set_opacity(1), hard_t.animate.set_opacity(1),
                     FadeIn(worth, shift=UP * px(10)), run_time=0.5, what="worth it?")
        self.play_at(T.word(k, "125"), Wiggle(hard, scale_value=1.08, rotation_angle=0.03 * TAU), run_time=0.9,
                     what="wobble again")
        for p in pans:
            p.clear_updaters()
        self.wy = [hard_t, easy_t, hard, worth, scale_, tick]

    # ---- 8. everywhere: three options, one of them looks made to be bad
    def everywhere(self):
        T, k = self.T, "everywhere"

        def swap():
            self.drop(*self.wy)

        self.soft_cut(T.start(k) - 0.2, swap, y0=150, what="to everywhere")
        head = bar_title(W_EVERY, 300, 50)
        self.show(T.word(k, "ամենուր"), head, shift=UP * px(12), what="title")
        rows, mids = [], []
        for r, ((name, opts), word, snd) in enumerate(zip(W_ROWS, ("սուրճի", "բջջային", "ֆիլմերի"),
                                                          ("pluck1", "pluck2", "pluck3"))):
            y = 430 + r * 230
            g = VGroup(lab(name, 32, DIM, 800).move_to(P(120, y)).align_to(P(110, 0), LEFT))
            for j, o in enumerate(opts):
                x0 = 110 + j * 283
                box = rrect(x0, y + 34, x0 + 255, y + 154, PANEL, PINK if j == 1 else INK, LINE_W, 22)
                text = lab(o, 36, INK, 850)
                if r == 0:
                    content = VGroup(cup_m(0, 0, 54 + 14 * j), text).arrange(RIGHT, buff=px(12))
                else:
                    content = VGroup(text)
                if content.width > px(235):
                    content.scale_to_fit_width(px(235))
                content.move_to(P(x0 + 127, y + 94))
                g.add(box, content)
                if j == 1:
                    tagc = bait_chip(24).move_to(P(x0 + 215, y + 34))
                    mids.append(VGroup(box, content, tagc))
                    g.add(tagc)
            rows.append(g)
            self.play_at(T.word(k, word), FadeIn(g, shift=LEFT * px(60)), run_time=0.45, what=name, sfx=snd,
                         sfx_when="start")
        self.play_at(T.word(k, "հատուկ"), *[Wiggle(m, scale_value=1.08) for m in mids], run_time=0.6,
                     what="made to be bad")
        self.ev = [head, *rows]

    # ---- 9. limits: weaker than its fame
    def limits(self):
        T, k = self.T, "limits"

        head = bar_title(W_LIMITS, 330, 50)

        def swap():
            self.drop(*self.ev)
            self.add(head)

        self.soft_cut(T.start(k) - 0.15, swap, y0=150, what="to the limits")
        self.set_src(T.word(k, "Հետազոտողների"), SRC_LIMITS)

        def panel(x0: float, x1: float, name: str) -> VGroup:
            box = rrect(x0, 420, x1, 940, PANEL, INK, LINE_W, 30)
            t = para(name, x1 - x0 - 60, 34, INK, 850).move_to(P((x0 + x1) / 2, 490))
            return VGroup(box, t)

        nat = panel(80, 500, W_NAT)
        num = panel(560, 960, W_NUM)
        self.show(T.word(k, "Հետազոտողների") + 0.4, nat, shift=UP * px(20), what="natural panel")
        icons = [cup_m(170, 730, 140), photo_m(290, 680).scale(1.45), textcard_m(410, 680).scale(1.45)]
        for ic, word in zip(icons, ("համտեսով", "նկարներով", "նկարագրություններով")):
            self.show(T.word(k, word), ic, scale=0.5, what=word)
        note = para(W_NAT_NOTE, 360, 34, INK, 850).move_to(P(290, 840))
        self.show(T.word(k, "չգտավ"), note, shift=UP * px(10), what="not found", sfx="thud", sfx_when="start")
        self.show(T.word(k, "Իսկ"), num, shift=UP * px(20), what="numbers panel")
        tags = VGroup(chip(W_PRICE_TAG, PANEL, INK, 34, 900, pad=(18, 8), radius=14),
                      chip(W_PCT_TAG, PANEL, INK, 34, 900, pad=(18, 8), radius=14)).arrange(RIGHT, buff=px(24))
        tags.move_to(P(760, 665))
        note2 = para(W_NUM_NOTE, 340, 34, INK, 850).move_to(P(760, 840))
        self.show(T.word(k, "հաճախ"), note2, shift=UP * px(10), what="more often")
        self.show(T.word(k, "թվերով"), tags, scale=0.6, what="numbers")
        no = lab(W_NOT_ALWAYS, 44, INK, 900).move_to(P(540, 1030))
        no = VGroup(hilite(no, YELLOW), no)
        self.show(T.word(k, "բայց"), no, shift=UP * px(10), what="not always")
        self.lm = [head, nat, num, *icons, note, tags, note2, no]

    # ---- 10. takeaway: don't compare the three; ask what you need and what you'll pay
    def takeaway(self):
        T, k = self.T, "takeaway"

        def swap():
            self.drop(*self.lm)
            if self.src is not None:
                self.drop(self.src)
                self.src = None

        self.soft_cut(T.start(k) - 0.3, swap, y0=150, what="to the takeaway")
        bs = [bucket_m(s, x, 820, base=120, show_size=False) for s, x in ((1, 220), (2, 520), (3, 835))]
        self.show(T.word(k, "երեք"), *bs, shift=UP * px(20), what="three again")
        links = VGroup(arc_arrow(P(250, 560), P(480, 540), DIM, angle=-0.4 * PI, width_px=6),
                       arc_arrow(P(560, 540), P(800, 520), DIM, angle=-0.4 * PI, width_px=6))
        self.play_at(T.word(k, "համեմատիր"), Create(links), run_time=0.5, what="compare")
        cross = cross_mark(130, INK, 16).move_to(P(530, 470))
        self.show(T.word(k, "դրանք"), cross, scale=1.6, what="don't", sfx="thud", sfx_when="start")
        t = two_lines(W_TAKE1, W_TAKE2, 62, 62, 250, 340, fit=980)
        # «ինձ որքա՞ն է պետք»: only the one you need stays; «որքա՞ն եմ պատրաստ վճարել»: the wallet
        self.play_at(T.word(k, "Հարցրու՝"), FadeOut(links), FadeOut(cross), bs[0].animate.set_opacity(0.15),
                     bs[2].animate.set_opacity(0.15), FadeIn(t[0], shift=UP * px(10)), run_time=0.5, what="ask")
        self.drop(links, cross)
        wal = wallet_m(790, 760, 190)
        self.play_at(T.word(k, "պատրաստ"), FadeIn(t[1]), FadeIn(t[2]), FadeIn(wal, shift=UP * px(20)), run_time=0.5,
                     what="what you'll pay", sfx="ding", sfx_when="end")
        tk = [*bs, t, wal]

        def to_frame0():
            self.drop(*tk)
            self.add(*self.frame0())

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
