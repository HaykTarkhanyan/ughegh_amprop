"""Face and name Short (03_shorts/mem_face_name): the picture, timed from mem_face_name/build/timeline.json
(DECISIONS #42, #44). Second of the Shorts from chapter 2 (memory) of Dean Burnett's "The Idiot Brain".

Home base is Northern Avenue: 'you' and an acquaintance whose face is familiar and whose name will not come. The
picture goes into the head (an archive: recognising is a stamp, recalling is a search through drawers), into a
laboratory (Burton et al., 2019: two bars), onto the cards of the Baker / baker experiment (McWeeny et al., 1987)
and its possible explanation (a web of hooks), back to the street (the tip of the tongue: a gauge that warms up, a
model) and to the first meeting (use the name, recall it a little later). Facts: mem_face_name/FACTS.md.

Colours: teal = recognition, "I have seen this" (the check stamp, the tray «ճանաչել», the strip «հացթուխ» and its
web), yellow = the name (badges, the tray «վերհիշել», the names bar, the gauge's flash) and the highlighter, pink =
the blank (three dots, question marks, the threshold line) and the brain, mint = the street, grey = threads, the
dead button.

Shared pieces: brain_kit.py, characters.py (Person, Head, Brain).

Render from 03_shorts/manim/ (a preview is 540x960, see paper.py), always through lock.py:
  python lock.py mem_face_name-preview -- uv run manim --disable_caching -o mem_face_name_preview scenes/mem_face_name.py MemFaceName
Runtime: see the log line "scene time"; the 30 fps preview took about 3 min on the render box.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, POSES, Brain, Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (all in PLAN.md, linted)
W_TITLE = ("Դեմքը ծանոթ է", "անունը չկա")
W_STREET = "Արտաշնոց"  # v2 (Hayk): «Արտաշնոցի մոտ», with a shawarma place
W_SHAWARMA = "Շաուրմա"
W_HI = "բարև՜"
W_RECOG, W_RECALL = "ճանաչել", "վերհիշել"
W_TWO = "ճանաչել կամ վերհիշել"
W_FILE = ("Այս ֆայլն արդեն", "գոյություն ունի")
W_OPEN = "Բացել"
W_24 = "24 մարդ"
W_40 = "40 դեմք՝ անուններով"
W_SEEN = "ծանո՞թ է"  # v2 (Hayk): «ծանո՞թ է» instead of «տեսե՞լ ես»
W_CORRECT = "ճիշտ պատասխաններ «ծանո՞թ է» հարցին"
W_FACES_BAR, W_NAMES_BAR = "դեմքեր՝ նույն լուսանկարը", "անուններ՝ նույն անունը"  # v2: no «գրություն» (Hayk)
W_OTHER_COND = "ուրիշ լուսանկարով՝ 64%, այլ տառերով՝ 83%"
W_16 = "16 դեմք"
W_V1, W_V2 = "տարբերակ 1", "տարբերակ 2"
W_MR_BAKER, W_BAKER = "պարոն Բեյքեր", "հացթուխ"
W_EN_LINE = "Baker / baker"
W_DARB1, W_DARB2 = "Դարբինյան", "դարբին"
W_MORE_OFTEN, W_LESS_OFTEN = "ավելի հաճախ հիշեցին", "ավելի հազվադեպ"
W_POSSIBLE = "հնարավոր բացատրություն"
W_WEEKLY = "միջինում մոտ շաբաթը մեկ"
W_THRESH, W_MODEL = "շեմ", "մոդել"
W_B = "Բ..."
W_NAME, W_NAME_CALL = "Բաբկեն", "Բաբկե՛ն"
W_GLAD = "Ուրախ եմ, Բաբկեն"
W_SCHEMA = "սխեմա"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "#2 Հիշողություն · «Ապուշ ուղեղը»"
W_END = ("Դեմքը պետք է միայն ճանաչել,", "անունը՝ ինքդ գտնել")
SRC_TWO = "Դին Բըրնեթ, «Ապուշ ուղեղը»"
SRC_FAIR = "Burton, Jenkins & Robertson, 2019 · փորձ 1՝ 24 մարդ"
SRC_BAKER = "McWeeny, Young, Hay & Ellis, 1987 · 16 դեմք"
SRC_MEANING = "Cohen, 1990 · Դին Բըրնեթ, «Ապուշ ուղեղը»"
SRC_TONGUE = "Brown, 1991 · Դին Բըրնեթ, «Ապուշ ուղեղը»՝ մոդել"
SRC_ADVICE = "Morris & Fritz, 2000, 2002"

WOOD = mix(SKIN, FAINT, 0.5)
WALL = mix(BG, FAINT, 0.5)
STONE = mix(SKIN, PANEL, 0.6)
SKY = mix(MINT, PANEL, 0.62)
STEEL = mix(DIM, PANEL, 0.55)
GREY_TEAL = mix(TEAL, DIM, 0.45)
CRUST = mix(SKIN, YELLOW, 0.25)
HAIRS = (INK, DIM, mix(SKIN, INK, 0.55), mix(YELLOW, SKIN, 0.4), mix(PINK, INK, 0.6), mix(SKIN, DIM, 0.3))
STYLES = ("messy", "slick", "bob", "bun", "short")

FLOOR_Y = 1120
YOU_X, HIM_X = 330, 730
BUB = (80, 410, 560, 650)       # the thought bubble over 'you'
B_HEAD, B_BADGE = (196, 524), (410, 548)


def setz(m: Mobject, z: float) -> Mobject:
    m.set_z_index(z)
    return m


def flash(m: Mobject, times: int = 2, peak: float = 1.0, **kw) -> UpdateFromAlphaFunc:
    """A halo that lights and goes out (it must have been through remember() and set_alpha(m, 0))."""
    return UpdateFromAlphaFunc(m, lambda mm, a: set_alpha(mm, peak * abs(np.sin(np.pi * times * a))), **kw)


# ---------------------------------------------------------------- faces, badges, the stamp
def tache(c: np.ndarray, size: float) -> VMobject:
    """A small moustache for a head of `size` px centred at c."""
    s = px(size)
    m = VMobject(stroke_color=INK, stroke_width=sw(max(4.0, size * 0.075)))
    m.set_points_smoothly([c + np.array([x * s, y * s, 0.0]) for x, y in ((-0.2, -0.2), (-0.1, -0.13), (0.0, -0.17), (0.1, -0.13),
                                                                             (0.2, -0.2))])
    m.cap_style = CapStyleType.ROUND
    return m


def him_head(size: float = 120, face: str = "smile", look: tuple = (0, 0)) -> VGroup:
    """The acquaintance's head (for bubbles and photos): dark slick hair and the moustache. VGroup(head, moustache)."""
    h = Head(size, hair=INK, style="slick", face=face, look=look)
    return VGroup(h, tache(h.get_center() + DOWN * px(size * 0.02), size))


def tache_fn(p: Person, j: dict) -> VMobject:
    ha = j["head_axis"]
    hp = np.array([ha[1], -ha[0]])
    pts = [p._P(j["head"] + hp * x - ha * y) for x, y in ((-17, 13), (-8, 8), (0, 11), (8, 8), (17, 13))]
    m = VMobject(stroke_color=INK, stroke_width=sw(6.5 * p.k))
    m.set_points_smoothly(pts)
    m.cap_style = CapStyleType.ROUND
    return soften(m, p.alpha) if p.alpha < 1 else m


def you_m(height: float = 400, legs: bool = True) -> Person:
    return Person(height_px=height, outfit="casual", pose="stand", face="flat", legs=legs)


def him_m(height: float = 400, legs: bool = True) -> Person:
    p = Person(height_px=height, outfit="suit", pose="stand", face="grin", torso=YELLOW, hair=INK, legs=legs)
    p.style["bow"] = False
    p.over.append(tache_fn)
    p.refresh()
    return p


def badge_m(w: float = 220, h: float = 76, text: str | None = None, dots_: bool = False, fill: str = PANEL,
            size: float = 34, lines: bool = False, ink: str = INK) -> VGroup:
    """A name badge: a card with a pin on top. text: the name on a yellow card; dots_: empty but for three pink
    dots (the blank); lines: somebody else's name as grey lines. VGroup(pin, card, content)."""
    card_ = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(h * 0.24), fill_color=fill, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5))
    pin = VGroup(Circle(radius=px(h * 0.11), fill_color=STEEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))).move_to(
        card_.get_top() + DOWN * px(h * 0.04))
    if text is not None:
        content = VGroup(label(text, size=size, color=ink, weight=900))
        if content.width > px(w - 24):
            content.scale(px(w - 24) / content.width)
    elif dots_:
        content = VGroup(*[Circle(radius=px(h * 0.1), fill_color=PINK, fill_opacity=1, stroke_width=0).shift(RIGHT * px(h * 0.42) * i)
                           for i in (-1, 0, 1)])
    elif lines:
        content = VGroup(Line(LEFT * px(w * 0.3), RIGHT * px(w * 0.3), stroke_color=FAINT, stroke_width=sw(h * 0.16)),
                         Line(LEFT * px(w * 0.3), RIGHT * px(w * 0.05), stroke_color=FAINT, stroke_width=sw(h * 0.12)).shift(
                             DOWN * px(h * 0.24))).shift(UP * px(h * 0.06))
    else:
        content = VGroup(Circle(radius=px(1), fill_opacity=0, stroke_width=0))
    content.move_to(card_.get_center() + DOWN * px(h * 0.04))
    return VGroup(pin, card_, content)


def stamp_m(r: float = 40) -> VGroup:
    """The teal check stamp: 'I have seen this'. VGroup(disc, check)."""
    disc = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=TEAL, stroke_width=sw(max(6, r * 0.2)))
    ck = check_mark(r * 1.05, TEAL, max(8, r * 0.26)).move_to(disc)
    return VGroup(disc, ck).rotate(-0.16)


def say_m(text: str, at: tuple, tip: tuple, size: float = 44, fill: str = PANEL, pad: tuple = (34, 26)) -> VGroup:
    """A speech bubble sized to its words, centred at `at`, the tail to `tip` (Remotion px). VGroup(bubble, words)."""
    t = label(text, size=size, weight=900)
    w, h = t.width * PX + 2 * pad[0], size * 1.1 + 2 * pad[1]
    b = speech_bubble(at[0] - w / 2, at[1] - h / 2, at[0] + w / 2, at[1] + h / 2, tip, fill=fill)
    t.move_to(P(*at))
    return VGroup(b, t)


# ---------------------------------------------------------------- Northern Avenue (home base)
def arch_window(x: float, y: float, w: float = 84, h: float = 150) -> VGroup:
    body = rrect(x - w / 2, y - h / 2 + w / 2, x + w / 2, y + h / 2, SKY, DIM, line_px=4, radius_px=3)
    top = AnnularSector(inner_radius=0, outer_radius=px(w / 2), angle=PI, start_angle=0, fill_color=SKY, fill_opacity=1,
                        stroke_color=DIM, stroke_width=sw(4)).shift(P(x, y - h / 2 + w / 2))
    bar = curve([(x, y - h / 2 + 6), (x, y + h / 2)], DIM, 3, smooth=False)
    return VGroup(body, top, bar)


def street_set() -> dict:
    """The avenue from the side: two stone facades with arched windows, the pavement, a round lamp with the street's
    name on its post, a café umbrella with a small table at the right edge."""
    f1 = VGroup(rrect(40, 600, 520, FLOOR_Y, STONE, DIM, line_px=4, radius_px=6),
                *[arch_window(x, 760) for x in (130, 280, 430)],
                rrect(40, 960, 520, 972, mix(STONE, DIM, 0.2), None, radius_px=0))
    f2 = VGroup(rrect(540, 540, 1040, FLOOR_Y, mix(STONE, PANEL, 0.4), DIM, line_px=4, radius_px=6),
                *[arch_window(x, 720, 96, 170) for x in (640, 800)],
                rrect(540, 930, 1040, 942, mix(STONE, DIM, 0.15), None, radius_px=0))
    back = VGroup(f1, f2).set_z_index(-12)
    pave = VGroup(rrect(-20, FLOOR_Y - 4, 1100, FLOOR_Y + 36, MINT, INK, radius_px=10),
                  *[curve([(x, FLOOR_Y + 2), (x - 14, FLOOR_Y + 32)], mix(MINT, DIM, 0.4), 3, smooth=False)
                    for x in range(90, 1080, 150)]).set_z_index(-11)
    lamp = VGroup(curve([(596, 470), (596, FLOOR_Y)], INK, 9, smooth=False),
                  rrect(576, FLOOR_Y - 16, 616, FLOOR_Y, INK, None, radius_px=5),
                  Circle(radius=px(30), fill_color=mix(YELLOW, PANEL, 0.55), fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(5)).move_to(P(596, 446))).set_z_index(-10)
    words = label(W_STREET, size=32, weight=900)
    plate = VGroup(RoundedRectangle(width=words.width + px(40), height=px(62), corner_radius=px(12), fill_color=PANEL,
                                    fill_opacity=1, stroke_color=INK, stroke_width=sw(5)), words)
    plate.move_to(P(596 + 26, 536), aligned_edge=LEFT).set_z_index(-9.5)
    # v2 (Hayk): a shawarma kiosk at the right edge: a sign, a glass front with the turning spit, a wooden counter
    sign_w = label(W_SHAWARMA, size=30, weight=900).move_to(P(965, 770))
    brolly = VGroup(rrect(870, 880, 1060, FLOOR_Y, WOOD, INK, line_px=4, radius_px=8),
                    rrect(870, 800, 1060, 880, mix(PANEL, MINT, 0.4), INK, line_px=4, radius_px=8),
                    curve([(945, 806), (945, 876)], INK, 4, smooth=False),
                    poly([(921, 816), (969, 816), (958, 868), (932, 868)], mix(WOOD, PINK, 0.45), INK, line_px=3, radius_px=4),
                    rrect(858, 742, 1072, 798, mix(YELLOW, PANEL, 0.35), INK, radius_px=10), sign_w).set_z_index(-10)
    return {"back": back, "pave": pave, "lamp": lamp, "plate": plate, "brolly": brolly}


STREET_KEYS = ("back", "pave", "lamp", "plate", "brolly")


def street_parts(s: dict) -> list:
    return [s[k] for k in STREET_KEYS]


def think_set() -> dict:
    """The thought bubble over 'you': the acquaintance's head, the teal stamp beside it, the badge with three pink
    dots. Parts on layers 8-9."""
    x0, y0, x1, y1 = BUB
    card_ = thought_bubble(x0, y0, x1, y1, tail=[(300, 676, 15), (312, 702, 10)]).set_z_index(8)
    head = him_head(126).move_to(P(*B_HEAD)).set_z_index(9)
    stamp = stamp_m(34).move_to(P(B_HEAD[0] + 62, B_HEAD[1] - 50)).set_z_index(9.5)
    badge = badge_m(220, 78, dots_=True).move_to(P(*B_BADGE)).set_z_index(9)
    return {"card": card_, "head": head, "stamp": stamp, "badge": badge}


# ---------------------------------------------------------------- the archive inside the head
ROOM = (90, 400, 990, 1150)
DESK_Y = 960
WALL_BOX = (170, 440, 910, 800)     # where the portrait wall and then the wall of drawers stand


def any_head(i: int, size: float = 70, face: str = "smile") -> Head:
    """One of many different heads (hair colour and style vary with i)."""
    return Head(size, hair=HAIRS[i % len(HAIRS)], style=STYLES[(i * 2 + i // 5) % len(STYLES)], face=face)


def archive_room() -> VGroup:
    card_ = rrect(*ROOM, mix(BG, PINK, 0.07), INK, radius_px=150)
    return VGroup(card_).set_z_index(-12)


def desk_m() -> dict:
    """The archive desk with two trays and a lamp. Trays: left for «ճանաչել», right for «վերհիշել»."""
    top = rrect(170, DESK_Y, 910, DESK_Y + 30, WOOD, INK, radius_px=10)
    body = rrect(200, DESK_Y + 30, 880, 1126, mix(WOOD, PANEL, 0.3), INK, radius_px=10)
    trays = VGroup(*[VGroup(rrect(x - 110, DESK_Y - 26, x + 110, DESK_Y + 4, STEEL, INK, line_px=5, radius_px=8),
                            rrect(x - 96, DESK_Y - 38, x + 96, DESK_Y - 22, PANEL, INK, line_px=4, radius_px=4)) for x in (300, 780)])
    l1 = chip(W_RECOG, mix(TEAL, PANEL, 0.72), INK, size=34, weight=900, line=TEAL, pad=(16, 9), radius=16, z=-3).move_to(P(300, 1060))
    l2 = chip(W_RECALL, mix(YELLOW, PANEL, 0.4), INK, size=34, weight=900, line=INK, pad=(16, 9), radius=16, z=-3).move_to(P(780, 1060))
    return {"desk": VGroup(body, top).set_z_index(-5), "trays": trays.set_z_index(-4.5), "l1": l1, "l2": l2}


def portrait_wall() -> VGroup:
    """6 x 3 small portraits, all different; number 9 (row 2, column 4) is the acquaintance."""
    x0, y0, x1, y1 = WALL_BOX
    g = VGroup()
    for r in range(3):
        for c in range(6):
            i = r * 6 + c
            x, y = x0 + 62 + c * (x1 - x0 - 124) / 5, y0 + 56 + r * 112
            frame = rrect(x - 50, y - 50, x + 50, y + 50, PANEL, INK, line_px=4, radius_px=12)
            h = him_head(66).move_to(P(x, y + 2)) if i == 9 else any_head(i + 1, 66, "flat" if i % 3 else "smile").move_to(P(x, y + 2))
            g.add(VGroup(frame, h))
    return g.set_z_index(-9)


def drawer_wall() -> VGroup:
    """7 x 5 identical drawers without labels: VGroup of drawers, each VGroup(front, knob)."""
    x0, y0, x1, y1 = WALL_BOX
    w, h = (x1 - x0) / 7, (y1 - y0) / 5
    g = VGroup()
    for r in range(5):
        for c in range(7):
            x, y = x0 + c * w, y0 + r * h
            g.add(VGroup(rrect(x + 5, y + 5, x + w - 5, y + h - 5, mix(WOOD, PANEL, 0.25), INK, line_px=4, radius_px=8),
                         Circle(radius=px(7), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(x + w / 2, y + h / 2))))
    return g.set_z_index(-9)


def photo_m(size: float = 150) -> VGroup:
    """A photo of the acquaintance: a white card with his head."""
    card_ = RoundedRectangle(width=px(size), height=px(size * 1.16), corner_radius=px(10), fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5))
    h = him_head(size * 0.66).move_to(card_.get_center() + UP * px(size * 0.02))
    return VGroup(card_, h)


def dialog_m() -> dict:
    """A computer dialog: a title bar, the acquaintance's face as the file's icon, the message, one greyed-out button."""
    x0, y0, x1, y1 = 180, 432, 900, 772
    win = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=22)
    bar = VGroup(rrect(x0, y0, x1, y0 + 56, mix(DIM, PANEL, 0.6), INK, radius_px=22),
                 rrect(x0 + 3, y0 + 30, x1 - 3, y0 + 58, mix(DIM, PANEL, 0.6), None, radius_px=0),
                 curve([(x0, y0 + 58), (x1, y0 + 58)], INK, 5, smooth=False),
                 *[Circle(radius=px(9), fill_color=c, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(P(x0 + 36 + 34 * i, y0 + 29))
                   for i, c in enumerate((PINK, YELLOW, MINT))])
    icon_ = VGroup(rrect(x0 + 40, y0 + 96, x0 + 190, y0 + 250, PANEL, INK, line_px=5, radius_px=10),
                   him_head(96).move_to(P(x0 + 115, y0 + 172)))
    t1 = lab(W_FILE[0], size=44, weight=900, z=13).move_to(P(x0 + 220, y0 + 146), aligned_edge=LEFT)
    t2 = lab(W_FILE[1], size=44, weight=900, z=13).move_to(P(x0 + 220, y0 + 206), aligned_edge=LEFT)
    btn = chip(W_OPEN, FAINT, DIM, size=36, weight=850, line=DIM, pad=(40, 12), radius=14, z=13).move_to(P(x0 + 420, y1 - 54))
    body = VGroup(win, bar, icon_).set_z_index(12)
    return {"body": body, "words": VGroup(t1, t2), "btn": btn}


# ---------------------------------------------------------------- the laboratory of 2019
MON = (310, 470, 1000, 930)
BASE_Y, BAR_PX = 1010, 5.0
BAR_X = (290, 790)


def monitor_m() -> VGroup:
    x0, y0, x1, y1 = MON
    return VGroup(rrect(x0, y0, x1, y1, INK, INK, radius_px=22), rrect(x0 + 18, y0 + 18, x1 - 18, y1 - 18, PANEL, None, radius_px=8),
                  rrect(x0 + 270, y1, x1 - 270, y1 + 50, STEEL, INK, radius_px=4),
                  rrect(x0 + 180, y1 + 46, x1 - 180, y1 + 68, STEEL, INK, radius_px=8)).set_z_index(-8)


def pair_card(i: int, center: tuple, w: float = 420, h: float = 150) -> VGroup:
    """A face with its name: a head on the left, a yellow name strip (grey lines, no real name) on the right."""
    x, y = center
    card_ = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, PANEL, INK, line_px=5, radius_px=18)
    h_ = any_head(i, 104, "flat").move_to(P(x - w / 2 + 80, y + 2))
    b = badge_m(210, 72, lines=True, fill=mix(YELLOW, PANEL, 0.35)).move_to(P(x + 62, y))
    return VGroup(card_, h_, b).set_z_index(-6)


def scales_m(tilt: float = 0.0) -> VGroup:
    """A small pair of scales; tilt radians (0 = level). A face in one pan, a badge in the other."""
    c = np.array(P(640, 410))
    post = Line(c + DOWN * px(64), c + UP * px(4), stroke_color=INK, stroke_width=sw(7))
    d = np.array([np.cos(tilt), np.sin(tilt), 0.0]) * px(96)
    beam = Line(c - d, c + d, stroke_color=INK, stroke_width=sw(7))
    pans = VGroup()
    for end, col in ((c - d, GREY_TEAL), (c + d, YELLOW)):
        pans.add(Line(end, end + DOWN * px(34), stroke_color=INK, stroke_width=sw(4)),
                 AnnularSector(inner_radius=0, outer_radius=px(30), angle=PI, start_angle=PI, fill_color=col, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(4)).shift(end + DOWN * px(34)))
    return VGroup(post, beam, pans, Circle(radius=px(8), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(c)).set_z_index(-7)


def vbar(x: float, pct: float, color: str, w: float = 140) -> VMobject:
    """A bar growing up from the baseline, to scale (BAR_PX px a percentage point)."""
    return rrect(x - w / 2, BASE_Y - max(1.0, pct) * BAR_PX, x + w / 2, BASE_Y, color, INK, radius_px=10)


# ---------------------------------------------------------------- the Baker / baker cards
CARD_Y = (450, 870)
CARD_CX = (290, 790)


def stranger_card(cx: float) -> dict:
    """A stranger's card: a head, a slot for a surname, a slot for an occupation."""
    y0, y1 = CARD_Y
    card_ = rrect(cx - 180, y0, cx + 180, y1, PANEL, INK, radius_px=26)
    head = Head(170, hair=mix(SKIN, INK, 0.55), style="short", face="flat").move_to(P(cx, y0 + 126))
    s1 = DashedVMobject(rrect(cx - 150, y0 + 232, cx + 150, y0 + 306, None, DIM, line_px=4, radius_px=16), num_dashes=30)
    s2 = DashedVMobject(rrect(cx - 150, y0 + 324, cx + 150, y0 + 398, None, DIM, line_px=4, radius_px=16), num_dashes=30)
    return {"card": card_.set_z_index(-8), "head": head.set_z_index(-7), "s1": s1.set_z_index(-7), "s2": s2.set_z_index(-7),
            "at1": (cx, y0 + 269), "at2": (cx, y0 + 361)}


def baker_hat(w: float = 150) -> VGroup:
    s = px(w)
    puff = VGroup(*[Circle(radius=s * r, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).shift(
        np.array([x * s, y * s, 0.0])) for x, y, r in ((-0.26, 0.16, 0.24), (0.0, 0.26, 0.28), (0.26, 0.16, 0.24))])
    fill = VGroup(*[Circle(radius=s * r * 0.86, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(
        np.array([x * s, y * s, 0.0])) for x, y, r in ((-0.26, 0.16, 0.24), (0.0, 0.26, 0.28), (0.26, 0.16, 0.24))])
    band = RoundedRectangle(width=s * 0.76, height=s * 0.26, corner_radius=s * 0.05, fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5)).shift(DOWN * s * 0.1)
    return VGroup(puff, fill, band)


def hook_icon(kind: str, size: float = 96) -> VGroup:
    """One of the eight things a baker brings to mind, drawn small."""
    s = px(size)
    if kind == "flour":
        g = VGroup(RoundedRectangle(width=s * 0.72, height=s * 0.9, corner_radius=s * 0.16, fill_color=PANEL, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(5)),
                   Line(LEFT * s * 0.22 + UP * s * 0.3, RIGHT * s * 0.22 + UP * s * 0.3, stroke_color=INK, stroke_width=sw(4)),
                   Circle(radius=s * 0.13, fill_color=FAINT, fill_opacity=1, stroke_width=0).shift(DOWN * s * 0.08))
    elif kind == "oven":
        g = VGroup(RoundedRectangle(width=s, height=s * 0.84, corner_radius=s * 0.1, fill_color=STEEL, fill_opacity=1, stroke_color=INK,
                                    stroke_width=sw(5)),
                   AnnularSector(inner_radius=0, outer_radius=s * 0.3, angle=PI, start_angle=0, fill_color=mix(YELLOW, PINK, 0.35),
                                 fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).shift(DOWN * s * 0.28))
    elif kind == "loaf":
        g = VGroup(Ellipse(width=s, height=s * 0.62, fill_color=CRUST, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                   *[Line(LEFT * s * 0.06 + UP * s * 0.12, RIGHT * s * 0.06 + DOWN * s * 0.08, stroke_color=mix(SKIN, INK, 0.5),
                          stroke_width=sw(5)).shift(RIGHT * s * 0.22 * i) for i in (-1, 0, 1)])
    elif kind == "pin":
        g = VGroup(Line(LEFT * s * 0.5, RIGHT * s * 0.5, stroke_color=INK, stroke_width=sw(7)),
                   RoundedRectangle(width=s * 0.62, height=s * 0.24, corner_radius=s * 0.1, fill_color=WOOD, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(5))).rotate(0.5)
    elif kind == "apron":
        g = VGroup(Polygon(LEFT * s * 0.2 + UP * s * 0.42, RIGHT * s * 0.2 + UP * s * 0.42, RIGHT * s * 0.36 + DOWN * s * 0.42,
                           LEFT * s * 0.36 + DOWN * s * 0.42, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                   Arc(radius=s * 0.2, start_angle=0, angle=PI, stroke_color=INK, stroke_width=sw(4)).shift(UP * s * 0.42),
                   RoundedRectangle(width=s * 0.3, height=s * 0.2, corner_radius=s * 0.04, fill_opacity=0, stroke_color=INK,
                                    stroke_width=sw(4)).shift(DOWN * s * 0.1))
    elif kind == "door":
        g = VGroup(RoundedRectangle(width=s * 0.6, height=s * 0.96, corner_radius=s * 0.06, fill_color=WOOD, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(5)),
                   RoundedRectangle(width=s * 0.36, height=s * 0.3, corner_radius=s * 0.04, fill_color=SKY, fill_opacity=1,
                                    stroke_color=INK, stroke_width=sw(4)).shift(UP * s * 0.2),
                   Circle(radius=s * 0.05, fill_color=INK, fill_opacity=1, stroke_width=0).shift(RIGHT * s * 0.18 + DOWN * s * 0.14))
    elif kind == "smell":
        g = VGroup(*[VMobject(stroke_color=DIM, stroke_width=sw(6)).set_points_smoothly(
            [np.array([s * (0.26 * i + 0.08 * np.sin(t * 3)), s * (-0.4 + 0.2 * t), 0.0]) for t in range(5)]) for i in (-1, 0, 1)])
    else:  # wheat
        g = VGroup(Line(DOWN * s * 0.46, UP * s * 0.3, stroke_color=INK, stroke_width=sw(5)),
                   *[Ellipse(width=s * 0.14, height=s * 0.26, fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).rotate(
                       -0.6 * sx).shift(RIGHT * s * 0.1 * sx + UP * s * (0.02 + 0.16 * k)) for k in range(3) for sx in (-1, 1)])
    return g


def anvil_m(w: float = 70) -> VMobject:
    s = px(w)
    pts = [(-0.5, 0.3), (0.5, 0.3), (0.3, 0.1), (0.16, 0.06), (0.16, -0.14), (0.34, -0.3), (-0.34, -0.3), (-0.16, -0.14),
           (-0.16, 0.06), (-0.34, 0.12)]
    m = Polygon(*[np.array([x * s, y * s, 0.0]) for x, y in pts], fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    m.joint_type = LineJointType.ROUND
    return m


# ---------------------------------------------------------------- the tip of the tongue: a gauge, a calendar, hints
GAUGE = (96, 440, 176, 990)
THRESH = 0.86


def gauge_m(v: float = 0.2, hot: float = 0.0) -> VGroup:
    """A tall tube that fills from the bottom (v: 0..1); hot: 0..1 turns the fill from warm grey-pink to yellow."""
    x0, y0, x1, y1 = GAUGE
    tube = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=38)
    top = y1 - 10 - (y1 - y0 - 20) * max(0.03, v)
    fill = rrect(x0 + 10, top, x1 - 10, y1 - 10, mix(mix(PINK, PANEL, 0.45), YELLOW, hot), None, radius_px=28)
    return VGroup(tube, fill)


NAME_HOUSE = (92, 560, 250, 780)  # x0, y0 (the wall's top; the roof rises above it), x1, y1: where the gauge stood


def house_m(box: tuple, glow: float = 0.0) -> VGroup:
    """v2 (Hayk's webinar metaphor, Q40): a small house; glow 0..1 warms the walls from dark to yellow and lights the
    window. Used for the name's house, which the neighbouring hints light up."""
    x0, y0, x1, y1 = box
    body = rrect(x0, y0, x1, y1, mix(mix(INK, PANEL, 0.55), YELLOW, glow), INK, radius_px=10)
    roof = poly([(x0 - 16, y0 + 2), (x1 + 16, y0 + 2), ((x0 + x1) / 2, y0 - (x1 - x0) * 0.42)], mix(PINK, INK, 0.25), INK,
                line_px=5, radius_px=6)
    wx, wy = (x0 + x1) / 2, (y0 + y1) / 2 - 12
    window = rrect(wx - 30, wy - 30, wx + 30, wy + 30, mix(INK, YELLOW, glow), INK, line_px=4, radius_px=6)
    return VGroup(body, roof, window)


def hint_roof(center: tuple, w: float = 190, h: float = 170) -> VMobject:
    """A roof over a hint card, so the hints read as the neighbouring houses."""
    x, y = center
    top = y - h / 2
    return poly([(x - w / 2 - 14, top + 2), (x + w / 2 + 14, top + 2), (x, top - 66)], mix(PINK, INK, 0.25), INK, line_px=5,
                radius_px=6)


def gauge_marks() -> dict:
    x0, y0, x1, y1 = GAUGE
    ty = y1 - 10 - (y1 - y0 - 20) * THRESH
    line = DashedLine(P(x0 - 16, ty), P(x1 + 16, ty), dash_length=px(12), stroke_color=PINK, stroke_width=sw(6)).set_z_index(-3)
    words = lab(W_THRESH, size=34, color=PINK, weight=900, z=-3).move_to(P(x1 + 22, ty - 4), aligned_edge=LEFT)
    foot = tag(W_MODEL, size=28).move_to(P((x0 + x1) / 2 + 6, y1 + 46))
    return {"line": line, "words": words, "foot": foot}


def calendar4(marks: tuple = (3, 9, 18, 26)) -> dict:
    """Four weeks of boxes; a few of them (at irregular places) marked pink."""
    x0, y0, cw = 592, 440, 48
    card_ = rrect(x0 - 16, y0 - 16, x0 + 7 * cw + 10, y0 + 4 * cw + 10, PANEL, INK, radius_px=18).set_z_index(-6)
    cells = VGroup(*[rrect(x0 + c * cw, y0 + r * cw, x0 + c * cw + cw - 8, y0 + r * cw + cw - 8, FAINT, None, radius_px=7)
                     for r in range(4) for c in range(7)]).set_z_index(-5)
    hits = VGroup(*[cells[i].copy().set_fill(PINK, opacity=1) for i in marks]).set_z_index(-4)
    words = chip(W_WEEKLY, PANEL, INK, size=32, weight=900, line=INK, pad=(18, 10), radius=16).move_to(P(x0 + 7 * cw / 2 - 4, y0 + 4 * cw + 56))
    return {"card": card_, "cells": cells, "hits": hits, "words": words}


def hint_card(kind: str, center: tuple, w: float = 190, h: float = 170) -> VGroup:
    """A hint: where you met (a café table), who was there (a third person's outline), the first letter."""
    x, y = center
    card_ = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, PANEL, INK, radius_px=22)
    if kind == "cafe":
        pic = VGroup(rrect(x - 62, y + 6, x + 62, y + 22, WOOD, INK, line_px=4, radius_px=6), curve([(x, y + 22), (x, y + 66)], INK, 6, smooth=False),
                     poly([(x - 70, y - 22), (x + 70, y - 22), (x, y - 66)], mix(PINK, PANEL, 0.6), INK, line_px=4, radius_px=6),
                     curve([(x, y - 22), (x, y + 6)], INK, 4, smooth=False),
                     rrect(x + 22, y - 14, x + 46, y + 6, PANEL, INK, line_px=3, radius_px=4))
    elif kind == "who":
        pic = VGroup(Circle(radius=px(30), fill_color=FAINT, fill_opacity=1, stroke_color=DIM, stroke_width=sw(4)).move_to(P(x, y - 28)),
                     AnnularSector(inner_radius=0, outer_radius=px(52), angle=PI, start_angle=0, fill_color=FAINT, fill_opacity=1,
                                   stroke_color=DIM, stroke_width=sw(4)).shift(P(x, y + 62)),
                     label("?", size=44, color=DIM, weight=900).move_to(P(x, y - 28)))
    else:
        pic = VGroup(label(W_B, size=84, color=INK, weight=900).move_to(P(x, y)))
        pic.add_to_back(hilite(pic[0], pad=(14, 6)).set_z_index(0))
    return VGroup(card_, pic).set_z_index(-5)


def flags_m(y: float = 452) -> VGroup:
    """A string of small party flags across the top."""
    cols = (YELLOW, PINK, MINT, TEAL, PANEL)
    line = curve([(-20, y - 14), (270, y + 24), (540, y + 2), (810, y + 24), (1100, y - 14)], INK, 4)
    flags = VGroup()
    for i in range(12):
        t = (i + 0.5) / 12
        pt = line.point_from_proportion(t)
        flags.add(Polygon(pt + LEFT * px(26), pt + RIGHT * px(26), pt + DOWN * px(58), fill_color=cols[i % 5], fill_opacity=1,
                          stroke_color=INK, stroke_width=sw(4)))
    for f in flags:
        f.joint_type = LineJointType.ROUND
    return VGroup(line, flags).set_z_index(-10)


RING_C, RING_R = (540, 800), 250


def ring_spot(i: int, r: float = RING_R) -> np.ndarray:
    a = PI / 2 + i * TAU / 6
    return np.array(P(RING_C[0] + r * np.cos(a), RING_C[1] - r * np.sin(a) * 0.78))


# ---------------------------------------------------------------- what the long video has
PCARD = (110, 404, 970, 900)


def list_sheet() -> dict:
    """A sheet with a list of grey word lines and one gap."""
    sheet = rrect(250, 440, 620, 866, PANEL, INK, radius_px=16)
    ys = (500, 560, 620, 740, 800)
    lines = VGroup(*[curve([(290, y), (290 + w, y)], FAINT, 22, smooth=False) for y, w in zip(ys, (250, 200, 270, 220, 180))])
    return {"sheet": sheet, "lines": lines, "gap": (430, 680)}


def glove_m(w: float = 90) -> VGroup:
    s = px(w)
    palm = RoundedRectangle(width=s * 0.6, height=s * 0.8, corner_radius=s * 0.24, fill_color=PINK, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5))
    thumb = RoundedRectangle(width=s * 0.22, height=s * 0.44, corner_radius=s * 0.1, fill_color=PINK, fill_opacity=1, stroke_color=INK,
                             stroke_width=sw(5)).rotate(-0.6).shift(RIGHT * s * 0.36 + DOWN * s * 0.02)
    cuff = RoundedRectangle(width=s * 0.66, height=s * 0.2, corner_radius=s * 0.06, fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5)).shift(DOWN * s * 0.44)
    return VGroup(thumb, palm, cuff)


def chest_m(x0: float = 300, y0: float = 560, x1: float = 620, y1: float = 866) -> VGroup:
    """A chest of three drawers."""
    body = rrect(x0, y0, x1, y1, WOOD, INK, radius_px=14)
    rows = VGroup()
    h = (y1 - y0 - 30) / 3
    for i in range(3):
        y = y0 + 15 + i * h
        rows.add(rrect(x0 + 18, y + 6, x1 - 18, y + h - 6, mix(WOOD, PANEL, 0.3), INK, line_px=5, radius_px=8),
                 Circle(radius=px(9), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P((x0 + x1) / 2, y + h / 2)))
    return VGroup(body, rows)


def cold_hands_fn(p: Person, j: dict) -> VGroup:
    """Hands gone teal with cold."""
    return VGroup(*[Circle(radius=px(11 * p.k), fill_color=mix(TEAL, PANEL, 0.45), fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(4 * p.k)).move_to(p._P(j[s + "_hand"])) for s in ("l", "r")])


POSE_STIFF = dict(POSES["stand"], ra=0.75, re=1.9, la=0.2)
POSE_SHAKE_R = dict(POSES["stand"], ra=1.25, re=0.2, lean=0.06)
POSE_SHAKE_L = dict(POSES["stand"], la=1.25, le=0.2, lean=-0.06)
POSE_OPEN = dict(POSES["stand"], la=1.5, le=0.5, ra=1.5, re=0.5, bob=6.0)


class MemFaceName(KitScene):
    SHORT = "mem_face_name"

    # ---------------------------------------------------------------- hook: a familiar face, no name
    def hook_frame(self) -> dict:
        ttl = two_lines(*W_TITLE, size1=84, size2=84, y1=204, y2=288)
        st = street_set()
        you = you_m()
        you.pose, you.face, you.look = dict(POSE_STIFF), dict(FACES["worried"]), np.array([1.0, 0.0])
        you.place(P(YOU_X, FLOOR_Y))
        him = him_m()
        him.pose, him.look = dict(POSES["wave"]), np.array([-1.0, 0.0])
        him.place(P(HIM_X, FLOOR_Y))
        th = think_set()
        hi = say_m(W_HI, (636, 700), (704, 792)).set_z_index(7)
        return {"ttl": ttl, "street": st, "you": you, "him": him, "th": th, "hi": hi}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h0 = h
        st, you, him, th, hi = h["street"], h["you"], h["him"], h["th"], h["hi"]
        self.add(h["ttl"], *street_parts(st), you, him, th["card"], th["head"], th["stamp"], th["badge"], hi)
        self.wait(1 / config.frame_rate)
        you.idle(blink=True)
        # on the avenue somebody smiles at you: he walks in and waves
        self.play(him.fade_to(0.0, run_time=0.14), FadeOut(hi), FadeOut(VGroup(th["card"], th["head"], th["stamp"], th["badge"])),
                  you.pose_to("stand", face="flat", look=(1, 0), run_time=0.14), run_time=0.14)
        him.pose = dict(POSES["stand"])
        him.place(P(1010, FLOOR_Y))
        self.play(him.fade_to(1.0, run_time=0.14), run_time=0.14)
        # 0.8 s: with «Արտաշնոցի մոտ» the smile comes at 1.16 s (v2 voice); 1.0 s made the wave 0.17 s late
        self.play(him.walk_to(P(HIM_X, FLOOR_Y), steps=3, run_time=0.8), run_time=0.8)
        him.idle(blink=True)
        self.play_at(T.word("hook", "ժպտում") - 0.02, him.pose_to("wave", face="grin", look=(-1, 0), run_time=0.35),
                     you.face_to("smile", look=(1, 0), run_time=0.35), run_time=0.35)
        self.play_at(T.word("hook", "բարև՜") - 0.1, FadeIn(hi, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(him.pose_to(dict(POSES["wave"], re=0.2), run_time=0.25), run_time=0.25)
        self.play(him.pose_to("wave", run_time=0.25), run_time=0.25)
        # the face is certainly familiar: his head in the thought bubble, the teal stamp on it
        self.play_at(T.word("hook", "Դեմքը") - 0.1, FadeIn(th["card"], scale=0.7), FadeIn(th["head"], scale=0.5),
                     you.face_to("smile", look=(-0.4, 0.9), run_time=0.35), run_time=0.35)
        th["stamp"].save_state()
        th["stamp"].scale(2.2).set_opacity(0)
        self.play_at(T.word("hook", "ծանոթ") - 0.15, Restore(th["stamp"]), run_time=0.22, rate_func=rate_functions.ease_in_quad)
        self.play(pop(th["head"], 0.94), run_time=0.2)
        # the name is not there: the badge with three dots, the stiff smile
        self.play_at(T.word("hook", "անունը") - 0.1, FadeIn(th["badge"], shift=UP * px(20)),
                     you.pose_to(POSE_STIFF, face="worried", look=(1, 0), run_time=0.35), run_time=0.35)
        dots_ = th["badge"][2]
        self.play(LaggedStart(*[pop(d, 1.7) for d in dots_], lag_ratio=0.5), run_time=0.7)

    # ---------------------------------------------------------------- two questions: recognise, or recall
    def two_questions(self):
        T = self.T
        h = self.h0
        st, you, him, th, hi = h["street"], h["you"], h["him"], h["th"], h["hi"]
        # it seems you are good with faces and bad with names
        self.play_at(T.word("two_questions", "դեմքեր") - 0.05, pop(th["head"], 1.15), pop(th["stamp"], 1.2), FadeOut(hi), run_time=0.45)
        self.play_at(T.word("two_questions", "անուններ՝") - 0.05, th["badge"].animate(rate_func=wiggle).rotate(0.14), run_time=0.5)
        # but you ask your memory two different questions: into the head, the archive
        room = archive_room()
        d = desk_m()
        br = Brain(width_px=260, pose="stand", face="smile", look=(0, 0), z=-6, legs=False).place(P(540, 1040))

        def swap():
            self.drop(h["ttl"], *street_parts(st), you, him, th["card"], th["head"], th["stamp"], th["badge"])
            self.add(room, br, d["desk"], d["trays"])

        self.cut(T.word("two_questions", "երկու") - 0.1, swap, focus=you.head_point(0, 0), zoom=3.0, what="into the head")
        br.idle()
        # the face is in front of you and the question is easy: have I seen him? one look at the wall, a stamp
        photo = setz(photo_m(150), -4).move_to(P(300, 846))
        wall = portrait_wall()
        self.play_at(T.word("two_questions", "Դեմքը") - 0.1, FadeIn(photo, shift=RIGHT * px(260)), FadeIn(d["l1"], shift=UP * px(12)),
                     br.face_to("smile", look=(-1, 0.1), run_time=0.4), run_time=0.4)
        self.play(LaggedStart(*[FadeIn(p, scale=0.6) for p in wall], lag_ratio=0.04), run_time=0.6)
        ring = setz(rrect(0, 0, 112, 112, None, TEAL, line_px=12, radius_px=18), -8.5).move_to(wall[9])
        self.play_at(T.word("two_questions", "հարցը") - 0.05, FadeIn(ring, scale=1.6), br.face_to("grin", look=(0.3, 1), run_time=0.3),
                     run_time=0.3)
        stamp = setz(stamp_m(46), -3).move_to(photo.get_corner(UR) + LEFT * px(16) + DOWN * px(20))
        stamp.save_state()
        stamp.scale(2.4).set_opacity(0)
        self.play_at(T.word("two_questions", "տեսե՞լ") - 0.05, Restore(stamp), br.pose_to("point_l", face="grin", look=(-1, 0.2), run_time=0.2),
                     run_time=0.2, rate_func=rate_functions.ease_in_quad)
        self.sfx("thud")
        self.play(pop(photo, 0.94), br.pose_to("stand", face="smile", look=(-1, 0.2), run_time=0.3), run_time=0.3)
        # but the name you must find yourself, with only the face to go on: the wall of unlabelled drawers
        badge = setz(badge_m(200, 74, dots_=True), -4).move_to(P(780, 884))
        self.play_at(T.word("two_questions", "անունը") - 0.1, FadeIn(badge, shift=LEFT * px(260)), FadeIn(d["l2"], shift=UP * px(12)),
                     br.face_to("flat", look=(1, 0.1), run_time=0.4), run_time=0.4)
        drawers = drawer_wall()
        line = lab(W_TWO, size=64, weight=900).move_to(P(540, 250))
        brush = brush_stroke(line.width + px(70), line.height * 0.8, MINT).move_to(line.get_center() + DOWN * px(8))
        brush.set_z_index(Z_TEXT - 1)
        self.play_at(T.word("two_questions", "ինքդ") - 0.15, FadeOut(VGroup(wall, ring), shift=UP * px(60)),
                     FadeIn(drawers, shift=UP * px(60)), FadeIn(brush, scale=0.6), Write(line),
                     br.face_to("worried", look=(0, 1), run_time=0.5), run_time=0.5)
        order = (9, 23, 4, 17, 30, 12, 26, 1, 20)
        gaps = (0.42, 0.36, 0.3, 0.26, 0.22, 0.2, 0.18, 0.16, 0.16)
        for i, (k, g) in enumerate(zip(order, gaps)):
            dr = drawers[k]
            other = setz(badge_m(92, 40, lines=True), -8.4).move_to(dr.get_center() + UP * px(20))
            c = dr.get_center() * PX
            look = (float(np.clip(c[0] / 300, -1, 1)), 0.9)
            self.play(dr.animate(rate_func=there_and_back).scale(1.16).shift(DOWN * px(12)), FadeIn(other, shift=UP * px(14), rate_func=there_and_back),
                      br.face_to("worried", look=look, run_time=g), run_time=g)
            self.remove(other)
            if i == 3:
                self.play(br.face_to("worried", look=(-1, 0.1), run_time=0.14), pop(photo, 1.06), run_time=0.14)
        # Burnett's comparison: "This file already exists" - and what is in it, the message does not say
        src = src_line(SRC_TWO, size=26)
        dg = dialog_m()
        self.play_at(T.word("two_questions", "Դին") - 0.1, FadeIn(src), br.face_to("flat", look=(0, 0.6), run_time=0.3), run_time=0.3)
        self.play_at(T.word("two_questions", "համակարգչի") - 0.1, FadeIn(VGroup(dg["body"], dg["btn"]), shift=DOWN * px(80)), run_time=0.4)
        self.play_at(T.word("two_questions", "Այս") - 0.05, Write(dg["words"][0]), run_time=0.6)
        self.play(Write(dg["words"][1]), run_time=0.6)
        btn = dg["btn"]
        br.hold["r"] = lambda: btn.get_bottom() + DOWN * px(6)
        self.play_at(T.word("two_questions", "ինչ") - 0.05, br.face_to("worried", look=(0.3, 1), run_time=0.3), run_time=0.3)
        for _ in range(2):
            self.play_at(T.word("two_questions", "չի") - 0.05 if _ == 0 else self.now, btn.animate(rate_func=wiggle).shift(UP * px(8)),
                         run_time=0.3)
        br.hold["r"] = None
        self.play(br.pose_to("shrug", face="worried", look=(0, 0.6), run_time=0.3), run_time=0.3)
        self.q_bits = [room, br, d["desk"], d["trays"], d["l1"], d["l2"], photo, stamp, badge, drawers, line, brush, src, dg["body"],
                       dg["words"], dg["btn"]]

    # ---------------------------------------------------------------- fair test: the same question for faces and names
    def fair_test(self):
        T = self.T
        mon = monitor_m()
        who = Person(height_px=460, outfit="casual", pose="stand", face="flat", torso=mix(MINT, DIM, 0.35), hair=HAIRS[2], look=(1, 0.3))
        who.place(P(164, 1140))
        tilt = ValueTracker(0.28)
        sc = scales_m(0.28).shift(P(164, 548) - P(640, 410))
        sc.add_updater(lambda m: redraw(m, scales_m(tilt.get_value()).shift(P(164, 548) - P(640, 410))))

        def swap():
            self.drop(*self.q_bits)
            self.add(mon, who, sc)

        self.cut(T.word("fair_test", "հավասարեցրին") - 0.1, swap, zoom=0.4, settle=0.84, what="out to the laboratory")
        who.idle(blink=True)
        src = src_line(SRC_FAIR, size=26)
        self.play(tilt.animate.set_value(0.0), FadeIn(src), run_time=0.6, rate_func=rate_functions.ease_out_back)
        c24 = chip(W_24, PANEL, INK, size=52, weight=900, line=INK, pad=(26, 14)).move_to(P(250, 250))
        c40 = chip(W_40, PANEL, INK, size=40, weight=900, line=INK, pad=(22, 14)).move_to(P(700, 250))
        self.play_at(T.word("fair_test", "24") - 0.1, FadeIn(c24, scale=0.6), run_time=0.35, rate_func=rate_functions.ease_out_back)
        # 40 unfamiliar faces with their names: cards flick across the monitor while a counter runs to 40
        mx, my = (MON[0] + MON[2]) / 2, (MON[1] + MON[3]) / 2 + 16
        num = lab("1", size=60, weight=900, z=-5).move_to(P(MON[2] - 80, MON[1] + 66))
        cards = [pair_card(i + 3, (mx, my)) for i in range(6)]
        last = [1]

        def count(m, a):
            v = int(round(1 + 39 * a))
            if v != last[0]:
                last[0] = v
                m.become(lab(str(v), size=60, weight=900, z=-5).move_to(P(MON[2] - 80, MON[1] + 66)))

        def flick(c):
            return Succession(FadeIn(c, shift=LEFT * px(120), run_time=0.14), Wait(0.08), FadeOut(c, shift=LEFT * px(120), run_time=0.12))

        self.play_at(T.word("fair_test", "40") - 0.1, LaggedStart(*[flick(c) for c in cards[:5]], lag_ratio=0.9),
                     UpdateFromAlphaFunc(num, count, rate_func=linear), run_time=1.75)
        self.play(FadeIn(cards[5], shift=LEFT * px(120)), FadeIn(c40, scale=0.7), run_time=0.3)
        # then the same question about both: have you seen this, or not?
        face = VGroup(rrect(mx - 250, my - 40, mx - 70, my + 140, PANEL, INK, line_px=5, radius_px=18), any_head(8, 120, "flat").move_to(
            P(mx - 160, my + 52))).set_z_index(-6)
        name = setz(badge_m(230, 80, lines=True, fill=mix(YELLOW, PANEL, 0.35)), -6).move_to(P(mx + 150, my + 52))
        ask = chip(W_SEEN, PANEL, INK, size=46, weight=900, line=INK, pad=(26, 12), z=-5).move_to(P(mx, my - 112))
        self.play_at(T.word("fair_test", "և՛") - 0.1, FadeOut(VGroup(cards[5], num)), FadeIn(face, scale=0.7), run_time=0.35)
        self.play_at(T.word("fair_test", "և՛", 1) - 0.1, FadeIn(name, scale=0.7), run_time=0.35)
        self.play_at(T.word("fair_test", "նույն") - 0.1, FadeIn(ask, shift=DOWN * px(30)), who.face_to("smile", look=(1, 0.3), run_time=0.3),
                     run_time=0.3)
        marks = []
        for i, (ok1, ok2) in enumerate(((True, True), (False, True), (True, False))):
            m1 = (check_mark(54, TEAL, 11) if ok1 else cross_mark(46, PINK, 11)).move_to(P(mx - 160, my + 166)).set_z_index(-4)
            m2 = (check_mark(54, TEAL, 11) if ok2 else cross_mark(46, PINK, 11)).move_to(P(mx + 150, my + 166)).set_z_index(-4)
            self.play_at(T.word("fair_test", "ծանո՞թ") - 0.1 + 0.52 * i, *([FadeOut(VGroup(*marks[-2:]))] if marks else []),
                         pop(face[1], 1.1), pop(name, 1.06), FadeIn(m1, scale=0.4), FadeIn(m2, scale=0.4), run_time=0.3)
            marks += [m1, m2]
        # correct answers to the same question: 73% for faces, 85% for names
        head = lab(W_CORRECT, size=36, weight=900).move_to(P(540, 440))
        v1, v2 = ValueTracker(1.0), ValueTracker(1.0)
        b1, b2 = setz(vbar(BAR_X[0], 1.0, GREY_TEAL), -5), setz(vbar(BAR_X[1], 1.0, YELLOW), -5)
        b1.add_updater(lambda m: redraw(m, vbar(BAR_X[0], v1.get_value(), GREY_TEAL)))
        b2.add_updater(lambda m: redraw(m, vbar(BAR_X[1], v2.get_value(), YELLOW)))
        base = setz(curve([(90, BASE_Y), (990, BASE_Y)], INK, 6, smooth=False), -4)
        l1 = lab(W_FACES_BAR, size=30, weight=900).move_to(P(BAR_X[0], BASE_Y + 40))
        l2 = lab(W_NAMES_BAR, size=30, weight=900).move_to(P(BAR_X[1], BASE_Y + 40))

        def pct(v, x):
            return lab(f"{int(round(v.get_value()))}%", size=64, weight=900).move_to(P(x, BASE_Y - v.get_value() * BAR_PX - 46))

        n1 = always_redraw(lambda: pct(v1, BAR_X[0]))
        n2 = always_redraw(lambda: pct(v2, BAR_X[1]))
        who.clear_updaters()
        sc.clear_updaters()
        self.play_at(T.word("fair_test", "Նույն") - 0.2, FadeOut(VGroup(mon, sc, face, name, ask, *marks[-2:], c40)), who.fade_to(0.0, run_time=0.4),
                     run_time=0.4)
        self.drop(who)
        self.play(FadeIn(head, shift=DOWN * px(14)), Create(base), FadeIn(l1), run_time=0.4)
        self.at(T.word("fair_test", "73") - 0.8)
        self.add(b1, n1)
        self.play(v1.animate.set_value(73.0), run_time=0.9, rate_func=rate_functions.ease_out_cubic)
        self.play_at(T.word("fair_test", "նույն", 1) - 0.1, FadeIn(l2), run_time=0.3)
        self.at(T.word("fair_test", "85") - 0.8)
        self.add(b2, n2)
        self.play(v2.animate.set_value(85.0), run_time=0.9, rate_func=rate_functions.ease_out_cubic)
        self.sfx("chime")
        for m in (b1, b2, n1, n2):
            m.clear_updaters()
        # in this experiment the names won: the gap, and the experiment's other condition under the bars
        gap = setz(DashedLine(P(BAR_X[0] + 70, BASE_Y - 73 * BAR_PX), P(BAR_X[1] + 70, BASE_Y - 73 * BAR_PX), dash_length=px(12),
                              stroke_color=DIM, stroke_width=sw(5)), -4.5)
        other = lab(W_OTHER_COND, size=30, color=DIM, weight=850).move_to(P(540, 1120))
        judge = any_head(8, 120, "surprised").move_to(P(540, 880)).set_z_index(-4)
        self.play_at(T.word("fair_test", "Այս") - 0.1, Create(gap), FadeIn(judge, scale=0.5), run_time=0.4)
        self.play_at(T.word("fair_test", "անունները") - 0.1, pop(b2, 1.04), judge.face_to("surprised", look=(1, 0.6), run_time=0.3),
                     FadeIn(other, shift=UP * px(12)), run_time=0.4)
        self.fair_bits = [head, base, l1, l2, b1, b2, n1, n2, gap, other, judge, c24, src]

    # ---------------------------------------------------------------- baker: the same word as a surname and as a trade
    def baker(self):
        T = self.T
        src = src_line(SRC_BAKER, size=26)
        c0 = stranger_card(540)
        g0 = VGroup(c0["card"], c0["head"], c0["s1"], c0["s2"])
        g0.scale(1.22)
        self.play_at(T.start("baker") + 0.05, FadeOut(VGroup(*self.fair_bits)), run_time=0.4)
        self.drop(*self.fair_bits)
        self.play_at(T.word("baker", "Մի") - 0.1, FadeIn(g0, scale=0.8), FadeIn(src), run_time=0.45)
        c16 = chip(W_16, PANEL, INK, size=52, weight=900, line=INK, pad=(26, 14)).move_to(P(540, 250))
        self.play_at(T.word("baker", "անծանոթ") - 0.1, FadeIn(c16, scale=0.6), pop(c0["head"], 1.08), run_time=0.35)
        self.play_at(T.word("baker", "ազգանուններն") - 0.05, pop(c0["s1"], 1.08), run_time=0.4)
        self.play_at(T.word("baker", "մասնագիտությունները") - 0.05, pop(c0["s2"], 1.08), run_time=0.4)
        # the same word: in one version of the experiment a surname, in the other an occupation
        a, b = stranger_card(CARD_CX[0]), stranger_card(CARD_CX[1])
        ga, gb = VGroup(a["card"], a["head"], a["s1"], a["s2"]), VGroup(b["card"], b["head"], b["s1"], b["s2"])
        t1 = chip(W_V1, PANEL, INK, size=34, weight=900, line=INK, pad=(18, 9), radius=16).move_to(P(CARD_CX[0], CARD_Y[0] - 8))
        t2 = chip(W_V2, PANEL, INK, size=34, weight=900, line=INK, pad=(18, 9), radius=16).move_to(P(CARD_CX[1], CARD_Y[0] - 8))
        self.play_at(T.word("baker", "տարբերակում") - 0.45, ReplacementTransform(g0, ga), TransformFromCopy(g0, gb), run_time=0.5)
        self.play(FadeIn(t1, shift=DOWN * px(12)), FadeIn(t2, shift=DOWN * px(12)), run_time=0.25)
        badge = setz(badge_m(288, 70, text=W_MR_BAKER, fill=YELLOW, size=36), -6).move_to(P(*a["at1"]))
        en1 = lab("Baker", size=58, weight=900, z=-5).move_to(P(CARD_CX[0], 922))
        self.play_at(T.word("baker", "ազգանուն", 1) - 0.1, FadeIn(badge, scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("baker", "Բեյքեր") - 0.05, FadeIn(en1, shift=UP * px(14)), run_time=0.3)
        strip = chip(W_BAKER, TEAL, PANEL, size=38, weight=900, line=INK, pad=(60, 14), radius=16, z=-6).move_to(P(*b["at2"]))
        en2 = lab("baker", size=58, weight=900, z=-5).move_to(P(CARD_CX[1], 922))
        self.play_at(T.word("baker", "մասնագիտություն՝") - 0.1, FadeIn(strip, scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("baker", "հացթուխ") - 0.05, FadeIn(en2, shift=UP * px(14)), run_time=0.3)
        # in English it is one word: the two lie letter on letter, only the first letter differs
        big2 = lab("baker", size=84, weight=900).move_to(P(540, 250))
        big1 = lab("Baker", size=84, weight=900).move_to(big2, aligned_edge=RIGHT).align_to(big2, DOWN)
        self.play_at(T.word("baker", "Անգլերեն") - 0.1, FadeOut(c16), Transform(en1, big1), Transform(en2, big2), run_time=0.6)
        for m in (en1, en2):
            m.set_z_index(Z_TEXT)
        # 0.25 s each: the v2 voice leaves 0.53 s between «նույն» and «մոտավորապես» (0.45 s each was 0.37 s late)
        self.play_at(T.word("baker", "նույն") - 0.05, en2[0].animate(rate_func=there_and_back).set_opacity(0), run_time=0.25)
        self.play(en1[0].animate(rate_func=there_and_back).set_opacity(0), run_time=0.25)
        line = lab(W_EN_LINE, size=80, weight=900).move_to(P(540, 250))
        self.play_at(T.word("baker", "մոտավորապես") - 0.25, FadeOut(en1, shift=LEFT * px(120)), FadeOut(en2, shift=RIGHT * px(120)),
                     FadeIn(line, scale=0.8), run_time=0.35)
        # roughly like Darbinyan and darbin (a smith) in Armenian
        foot = VGroup(label(W_DARB1, size=38, weight=900), anvil_m(64), label(W_DARB2, size=38, weight=900)).arrange(RIGHT, buff=px(26))
        box = RoundedRectangle(width=foot.width + px(56), height=px(78), corner_radius=px(22), fill_color=PANEL, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(5))
        note = VGroup(box, foot).move_to(P(540, 1104)).set_z_index(Z_TEXT)
        self.play_at(T.word("baker", "հայերեն") - 0.15, FadeIn(note, shift=UP * px(30)), run_time=0.35)
        self.play_at(T.word("baker", "Դարբինյանն") - 0.05, pop(foot[0], 1.15), run_time=0.4)
        self.play_at(T.word("baker", "դարբինը") - 0.05, pop(foot[2], 1.15), pop(foot[1], 1.2), run_time=0.4)
        # as an occupation it was remembered far more easily: the labels turn over, two tally bars without numbers
        back1 = setz(rrect(a["at1"][0] - 144, a["at1"][1] - 35, a["at1"][0] + 144, a["at1"][1] + 35, FAINT, INK, line_px=5, radius_px=16), -6)
        back2 = setz(rrect(b["at2"][0] - 144, b["at2"][1] - 35, b["at2"][0] + 144, b["at2"][1] + 35, FAINT, INK, line_px=5, radius_px=16), -6)
        self.play_at(T.word("baker", "Որպես") - 0.1, badge.animate.stretch(0.04, 1), strip.animate.stretch(0.04, 1), run_time=0.2)
        self.remove(badge, strip)
        for m in (back1, back2):
            m.stretch(0.04, 1)
        self.play(back1.animate.stretch(25.0, 1), back2.animate.stretch(25.0, 1), run_time=0.2)
        bar2 = setz(rrect(CARD_CX[1] - 180, 900, CARD_CX[1] + 180, 950, TEAL, INK, radius_px=12), -5)
        bar1 = setz(rrect(CARD_CX[0] - 180, 900, CARD_CX[0] - 30, 950, YELLOW, INK, radius_px=12), -5)
        w2 = lab(W_MORE_OFTEN, size=32, weight=900).move_to(P(CARD_CX[1], 992))
        w1 = lab(W_LESS_OFTEN, size=32, weight=900).move_to(P(CARD_CX[0], 992))
        sch = tag(W_SCHEMA, size=28).move_to(P(540, 925))
        self.play_at(T.word("baker", "մասնագիտություն", 2) - 0.1, GrowFromEdge(bar2, LEFT), FadeIn(sch), run_time=0.6, sfx="ding", sfx_when="end")
        self.play(FadeIn(w2, shift=UP * px(10)), run_time=0.25)
        self.play_at(T.word("baker", "շատ") - 0.1, GrowFromEdge(bar1, LEFT), run_time=0.4)
        self.play(FadeIn(w1, shift=UP * px(10)), run_time=0.25)
        self.bk = {"a": a, "b": b, "ga": ga, "gb": gb, "t1": t1, "t2": t2, "back1": back1, "back2": back2, "bar1": bar1, "bar2": bar2,
                   "w1": w1, "w2": w2, "sch": sch, "note": note, "line": line, "src": src}

    # ---------------------------------------------------------------- meaning: a possible explanation, a web of hooks
    def meaning(self):
        T = self.T
        k = self.bk
        a, b = k["a"], k["b"]
        src = src_line(SRC_MEANING, size=26)
        maybe = chip(W_POSSIBLE, MINT, INK, size=44, weight=900, line=INK).rotate(-2 * DEGREES).move_to(P(540, 250))
        why = lab("?", size=200, color=PINK, weight=900).move_to(P(540, 660))
        gone = VGroup(k["bar1"], k["bar2"], k["w1"], k["w2"], k["sch"], k["note"], k["line"], k["src"], k["t1"], k["t2"])
        self.play_at(T.word("meaning", "Ինչո՞ւ") - 0.02, FadeOut(gone), FadeIn(why, scale=0.3), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("meaning", "Հնարավոր") - 0.1, FadeIn(maybe, shift=DOWN * px(30), scale=1.3), FadeIn(src), run_time=0.35)
        # a baker has a picture: the right card comes to the middle, the strip turns face up, a hat lands on the head
        left = VGroup(k["ga"], k["back1"])
        strip = chip(W_BAKER, TEAL, PANEL, size=38, weight=900, line=INK, pad=(60, 14), radius=16, z=-6).move_to(P(*b["at2"]))
        right = VGroup(k["gb"], strip)
        self.remove(k["back2"])
        self.add(strip)
        dx = 540 - CARD_CX[1]
        self.play_at(T.word("meaning", "հացթուխը") - 0.3, FadeOut(why), left.animate.shift(LEFT * px(640)), right.animate.shift(RIGHT * px(dx)),
                     run_time=0.5)
        hat = setz(baker_hat(170), -6.5).move_to(b["head"].get_top() + UP * px(34))
        self.play(FadeIn(hat, shift=DOWN * px(60)), pop(strip, 1.08), run_time=0.35)
        sx, sy = 540, b["at2"][1]
        spots = {"flour": (176, 520), "oven": (904, 520), "loaf": (904, 800), "pin": (176, 680), "apron": (176, 840), "door": (904, 660),
                 "smell": (380, 1050), "wheat": (700, 1050)}
        web = {}
        for kind, (x, y) in spots.items():
            disc = Circle(radius=px(70), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(P(x, y))
            pic = hook_icon(kind, 92).move_to(P(x, y))
            start = (sx - 150, sy) if x < 400 and y < 1000 else ((sx + 150, sy) if x > 700 and y < 1000 else (sx + (x - sx) * 0.3, sy + 36))
            v = np.array([x - start[0], y - start[1]])
            end = (x - v[0] / np.linalg.norm(v) * 70, y - v[1] / np.linalg.norm(v) * 70)
            line = curve([start, end], TEAL, 7, smooth=False).set_z_index(-6.2)
            web[kind] = (VGroup(disc, pic).set_z_index(-5), line)

        def hook_in(kind):
            item, line = web[kind]
            return AnimationGroup(Create(line), FadeIn(item, scale=0.3))

        for kind, word in (("flour", "ալյուր"), ("oven", "վառարան"), ("loaf", "տաք")):
            self.play_at(T.word("meaning", word) - 0.1, hook_in(kind), run_time=0.4)
        # it ties to many things you already know: five more hooks, a web of eight
        self.play_at(T.word("meaning", "կապվում") - 0.1, LaggedStart(*[hook_in(kd) for kd in ("pin", "door", "apron", "smell", "wheat")],
                                                                    lag_ratio=0.45), run_time=1.9)
        # a surname says far less about this very person: the badge on two thin threads
        webg = VGroup(right, hat, *[m for it in web.values() for m in it])
        lcard = VGroup(k["ga"])
        badge = setz(badge_m(288, 70, text=W_MR_BAKER, fill=YELLOW, size=36), -6).move_to(P(*a["at1"]) + LEFT * px(640))
        self.remove(k["back1"])
        self.add(badge)
        lg = VGroup(lcard, badge)
        self.play_at(T.word("meaning", "Իսկ") - 0.15, webg.animate.scale(0.58).move_to(P(782, 770)), lg.animate.shift(RIGHT * px(640) + UP * px(10)),
                     run_time=0.38)
        faded = VGroup(Circle(radius=px(56), fill_color=PANEL, fill_opacity=1, stroke_color=DIM, stroke_width=sw(4)),
                       soften(hook_icon("loaf", 76), 0.45)).move_to(P(120, 1010)).set_z_index(-5)
        hx = a["head"].get_center() + UP * px(10)
        th1 = setz(Line(badge.get_top() + LEFT * px(60), hx + DOWN * px(70), stroke_color=DIM, stroke_width=sw(4)), -5.5)
        th2 = setz(Line(badge.get_bottom() + LEFT * px(100), faded.get_top(), stroke_color=DIM, stroke_width=sw(4)), -5.5)
        self.play_at(T.word("meaning", "ազգանունը") - 0.05, pop(badge, 1.1), run_time=0.4)
        self.play_at(T.word("meaning", "այդ") - 0.1, Create(th1), run_time=0.35)
        self.play(Create(th2), FadeIn(faded, scale=0.5), run_time=0.4)
        self.play_at(T.word("meaning", "քիչ") - 0.1, badge.animate(rate_func=wiggle).rotate(0.16), run_time=0.7, sfx="swish", sfx_when="start")
        # v2 (Hayk, Q38): the same goes for faces and names. A face is a rich picture with many features (and people are
        # born face experts); a name is only a string of letters.
        face = setz(Head(250, hair=INK, style="short"), -5).move_to(P(300, 660))
        tiles = VGroup()
        for i, ch in enumerate(W_NAME):
            x = 640 + 66 * i
            tiles.add(VGroup(rrect(x - 28, 626, x + 28, 696, PANEL, INK, line_px=4, radius_px=10),
                             lab(ch, size=40, weight=900).move_to(P(x, 661))))
        tiles.set_z_index(-5)
        # the face and the name arrive together on «Նույնն» (alone, the face left the frame empty for ~1.5 s: v2 try)
        self.play_at(T.word("meaning", "Նույնն") - 0.1, FadeOut(VGroup(webg, lg, faded, th1, th2)), FadeIn(face, scale=0.6),
                     LaggedStart(*[FadeIn(t_, shift=DOWN * px(20)) for t_ in tiles], lag_ratio=0.1), run_time=0.6)
        fc = face.get_center()
        feats = VGroup()
        for a_ in np.linspace(0, TAU, 7)[:-1] + 0.3:
            out = fc + px(185) * np.array([np.cos(a_), np.sin(a_), 0.0])
            edge = fc + px(118) * np.array([np.cos(a_), np.sin(a_), 0.0])
            feats.add(VGroup(Line(edge, out, stroke_color=TEAL, stroke_width=sw(4)),
                             Circle(radius=px(13), fill_color=TEAL, fill_opacity=1, stroke_width=0).move_to(out)))
        feats.set_z_index(-5)
        self.play_at(T.word("meaning", "Դեմքը") - 0.1, pop(face, 1.08), run_time=0.4)
        self.play_at(T.word("meaning", "մանրամասներով") - 0.2,
                     LaggedStart(*[GrowFromPoint(f_, fc) for f_ in feats], lag_ratio=0.15), run_time=0.9)
        ok = check_mark(70, TEAL, 12).move_to(P(300, 900)).set_z_index(-5)
        self.play_at(T.word("meaning", "վարպետ") - 0.1, Create(ok), pop(face, 1.06), run_time=0.45, sfx="ding", sfx_when="end")
        self.play_at(T.word("meaning", "տառերի") - 0.1, LaggedStart(*[pop(t_, 1.25) for t_ in tiles], lag_ratio=0.12), run_time=0.7)
        # on meeting someone the name comes first, then the job, where they are from, what they do: and these push it out
        box = rrect(240, 560, 840, 780, mix(PANEL, MINT, 0.25), INK, radius_px=26).set_z_index(-6)
        slots = (340, 540, 740)
        name_b = setz(badge_m(190, 66, text=W_NAME, fill=YELLOW, size=34), -5).move_to(P(1180, 670))

        def item(kind: str) -> VGroup:
            """A card with a small picture: the job (a briefcase), where from (a house), what they do (a ball). Built in
            screen px around (80, 60), then moved as one."""
            card_ = rrect(0, 0, 160, 120, PANEL, INK, radius_px=18)
            if kind == "job":
                g = VGroup(rrect(34, 40, 126, 98, WOOD, INK, line_px=4, radius_px=8), rrect(62, 24, 98, 40, None, INK, line_px=4, radius_px=6))
            elif kind == "home":
                g = house_m((44, 52, 116, 102), 0.6)
            else:
                g = VGroup(Circle(radius=px(36), fill_color=mix(PINK, PANEL, 0.3), fill_opacity=1, stroke_color=INK, stroke_width=sw(4)),
                           Arc(radius=px(36), start_angle=0.6, angle=2.0, stroke_color=INK, stroke_width=sw(4)))
            g.move_to(card_.get_center())
            return VGroup(card_, g).set_z_index(-5)

        items = [item(kd) for kd in ("job", "home", "hobby")]
        for it in items:
            it.move_to(P(1200, 670))
        self.play_at(T.word("meaning", "ծանոթանալիս") - 0.1, FadeOut(VGroup(face, feats, ok, tiles)), FadeIn(box, scale=0.8), run_time=0.45)
        self.play_at(T.word("meaning", "անունը", 1) - 0.1, name_b.animate.move_to(P(slots[0], 670)), run_time=0.45)
        for it, word, x in zip(items[:2], ("մասնագիտությունը", "որտեղից"), slots[1:]):
            self.play_at(T.word("meaning", word) - 0.1, it.animate.move_to(P(x, 670)), run_time=0.4, sfx="pop", sfx_when="end")
        # the third comes in: everything moves along, the name is pushed out of the box
        self.play_at(T.word("meaning", "զբաղվում") - 0.15, items[2].animate.move_to(P(slots[2], 670)),
                     items[0].animate.move_to(P(slots[0], 670)), items[1].animate.move_to(P(slots[1], 670)),
                     name_b.animate.move_to(P(140, 670)), run_time=0.5)
        self.play_at(T.word("meaning", "հետաքրքիր") - 0.1, *[pop(it, 1.1) for it in items], run_time=0.45)
        self.play_at(T.word("meaning", "դուրս") - 0.1, name_b.animate.shift(DOWN * px(260)).set_opacity(0), run_time=0.6,
                     sfx="swish", sfx_when="start")
        self.mean_bits = [box, *items, maybe, src]

    # ---------------------------------------------------------------- tongue: the name warms up and comes
    def tongue(self):
        T = self.T
        st = street_set()
        hip = 1112
        ledge = rrect(-20, 1076, 1100, 1178, MINT, INK, radius_px=10).set_z_index(3)
        you = you_m(640, legs=False)
        you.pose, you.face, you.look = dict(POSE_STIFF), dict(FACES["worried"]), np.array([1.0, 0.0])
        you.place(P(380, hip + 150 * 1.6))
        him = him_m(640, legs=False)
        him.pose, him.face, him.look = dict(POSES["present"]), dict(FACES["talk"]), np.array([-1.0, 0.0])
        him.place(P(790, hip + 150 * 1.6))
        src = src_line(SRC_TONGUE, size=26)

        def swap():
            self.drop(*self.mean_bits)
            self.add(st["back"], you, him, ledge)

        self.cut(T.start("tongue") + 0.02, swap, zoom=0.62, settle=0.9, sfx=None, what="back to the street")
        you.idle(blink=True)
        him.idle(blink=True)
        # the name sits on the tip of the tongue: the badge at the mouth, quivering
        mouth = you.head_point(52, -34)
        badge = badge_m(190, 66, dots_=True).move_to(mouth + RIGHT * px(70)).set_z_index(6)
        self.play_at(T.word("tongue", "լեզվիդ") - 0.1, FadeIn(badge, scale=0.3), FadeIn(src), run_time=0.3,
                     rate_func=rate_functions.ease_out_back)
        self.play(badge.animate(rate_func=wiggle).rotate(0.1), him.pose_to(dict(POSES["present"], re=0.8), run_time=0.6), run_time=0.6)
        # v2: a model (Burnett's, drawn as Hayk's webinar picture): each hint is a house that lights up, and the light of
        # the neighbours warms the dark house of the name
        v = ValueTracker(0.03)
        g = setz(house_m(NAME_HOUSE, 0.03), -4)
        g.add_updater(lambda m: redraw(m, setz(house_m(NAME_HOUSE, v.get_value()), -4)))
        foot = tag(W_MODEL, size=28).move_to(P((NAME_HOUSE[0] + NAME_HOUSE[2]) / 2, NAME_HOUSE[3] + 46))
        self.play_at(T.word("tongue", "նկարագրած") - 0.3, FadeIn(g, shift=UP * px(80)), run_time=0.4)
        self.play_at(T.word("tongue", "մոդելով՝") - 0.1, FadeIn(foot, shift=UP * px(10)), v.animate.set_value(0.1), run_time=0.5)
        self.play_at(T.word("tongue", "տաքացնել") - 0.1, v.animate(rate_func=there_and_back).set_value(0.3), run_time=0.6)
        spots = (372, 584, 796)
        hints = [hint_card(kd, (x, 560)) for kd, x in zip(("cafe", "who", "letter"), spots)]
        roofs = VGroup(*[hint_roof((x, 560)).set_z_index(-5) for x in spots])
        halos = VGroup(*[rrect(x - 112, 470, x + 112, 662, mix(YELLOW, PANEL, 0.35), None, radius_px=30).set_z_index(-6)
                         for x in spots])
        for i, (hc, word, to, snd) in enumerate(zip(hints, ("որտեղ", "ում", "առաջին"), (0.3, 0.55, 0.78), ("pluck1", "pluck2", "pluck3"))):
            self.play_at(T.word("tongue", word) - 0.1, FadeIn(hc, scale=0.4), FadeIn(roofs[i], scale=0.4), FadeIn(halos[i], scale=0.8),
                         v.animate.set_value(to), run_time=0.4, rate_func=rate_functions.ease_out_back, sfx=snd, sfx_when="mid")
        first = badge_m(190, 66, text=W_B, fill=PANEL, size=40).move_to(badge).set_z_index(6)
        self.play(FadeOut(badge), FadeIn(first), run_time=0.25)
        # bright enough: the name's house lights up, the name comes
        self.play_at(T.word("tongue", "բավականաչափ") - 0.1, v.animate.set_value(1.0), run_time=0.9)
        self.play(g.animate(rate_func=there_and_back).scale(1.06), you.face_to("surprised", look=(1, 0), run_time=0.35), run_time=0.35)
        named = badge_m(230, 72, text=W_NAME, fill=YELLOW, size=42).move_to(first).set_z_index(6)
        self.play_at(T.word("tongue", "անունը") - 0.1, FadeOut(first), FadeIn(named, scale=0.6), run_time=0.3, sfx="ding", sfx_when="end")
        call = say_m(W_NAME_CALL, (560, 700), (470, 890), size=60, fill=mix(YELLOW, PANEL, 0.25)).set_z_index(7)
        g.clear_updaters()
        self.play_at(T.word("tongue", "Բաբկե՛ն") - 0.12, FadeOut(named, scale=1.4), FadeIn(call, scale=0.4), FadeOut(VGroup(*hints)),
                     you.pose_to("cheer", face="grin", look=(1, 0), run_time=0.35), him.pose_to(POSE_OPEN, face="grin", look=(-1, 0), run_time=0.35),
                     run_time=0.35)
        # advice fades gm's parts: the roofs, the halos and the model tag
        gm = {"line": roofs, "words": halos, "foot": foot}
        self.tg = {"st": st, "you": you, "him": him, "call": call, "g": g, "gm": gm, "src": src, "ledge": ledge}

    # ---------------------------------------------------------------- advice: use the name, recall it a little later
    def advice(self):
        T = self.T
        t = self.tg
        you, him = t["you"], t["him"]
        src = src_line(SRC_ADVICE, size=26)
        flags = flags_m()
        # the tape runs back to the first meeting, at a party: a handshake
        self.play_at(T.start("advice") + 0.02, FadeOut(VGroup(t["call"], t["g"], t["gm"]["line"], t["gm"]["words"], t["gm"]["foot"], t["src"],
                                                              t["st"]["back"])),
                     you.pose_to(POSE_SHAKE_R, face="smile", look=(1, 0), run_time=0.5), him.pose_to(POSE_SHAKE_L, face="smile", look=(-1, 0), run_time=0.5),
                     FadeIn(flags, shift=DOWN * px(60)), FadeIn(src), run_time=0.5)
        # he says his name; you use it at once: the badge goes into your head and straight back out
        b1 = say_m(W_NAME, (770, 690), (760, 880), size=52, fill=YELLOW).set_z_index(7)
        self.play_at(T.word("advice", "անունն") - 0.1, FadeIn(b1, scale=0.4), him.face_to("talk", look=(-1, 0), run_time=0.3), run_time=0.3,
                     rate_func=rate_functions.ease_out_back)
        fly = badge_m(210, 68, text=W_NAME, fill=YELLOW, size=40).move_to(b1[1]).set_z_index(8)
        head = you.head_point(0, 10)
        self.play_at(T.word("advice", "օգտագործիր՝") + 0.1, fly.animate.move_to(head).scale(0.5), run_time=0.45)
        self.play(FadeOut(fly, scale=0.3), you.face_to("grin", look=(1, 0), run_time=0.2), run_time=0.2)
        b2 = say_m(W_GLAD, (340, 690), (400, 880), size=46).set_z_index(7)
        mark = hilite(b2[1][-6:], pad=(8, 4)).set_z_index(7.5)
        b2[1].set_z_index(8)
        self.play_at(T.word("advice", "Ուրախ") - 0.1, FadeOut(b1), FadeIn(b2, scale=0.4), FadeIn(mark, scale=0.4), you.face_to("talk", look=(1, 0), run_time=0.3),
                     him.face_to("grin", look=(-1, 0), run_time=0.3), run_time=0.3, rate_func=rate_functions.ease_out_back)
        # a little later, try to recall it again: a clock sweeps, he is across the room, the badge comes up dim, then bright
        clock = Clock(radius_px=58, minutes=0.0)
        clock.move_to(P(720, 560))
        setz(clock, 6)
        self.play_at(T.word("advice", "քիչ") - 0.2, FadeOut(VGroup(b2, mark)), FadeIn(clock, scale=0.5),
                     you.pose_to("stand", face="smile", look=(1, 0), run_time=0.3), him.pose_to("stand", face="smile", look=(1, 0), run_time=0.3),
                     run_time=0.3)
        home = np.array(him.anchor, dtype=float)
        self.play(clock.minutes.animate.set_value(14.0), him.move_to_size(home + RIGHT * px(160) + UP * px(84), 420, run_time=0.7), run_time=0.7)
        tb = thought_bubble(170, 480, 520, 690, tail=[(408, 716, 15), (398, 744, 10)]).set_z_index(7)
        dimb = soften(badge_m(240, 78, text=W_NAME, fill=YELLOW, size=44), 0.3).move_to(P(345, 585)).set_z_index(8)
        bright = badge_m(240, 78, text=W_NAME, fill=YELLOW, size=44).move_to(P(345, 585)).set_z_index(8)
        self.play_at(T.word("advice", "նորից") - 0.1, FadeIn(tb, scale=0.6), FadeIn(dimb), you.face_to("worried", look=(1, 0.6), run_time=0.35),
                     run_time=0.35)
        self.play_at(T.word("advice", "մտաբերել") + 0.05, FadeIn(bright), you.face_to("grin", look=(1, 0.2), run_time=0.4), run_time=0.4)
        self.remove(dimb)
        # in group experiments people learned each other's names far better when they had to recall them several times
        heads = VGroup(*[any_head(i + 11, 110, "smile").move_to(ring_spot(i, RING_R - 78)) for i in range(6)]).set_z_index(-4)
        names = [setz(badge_m(150, 56, lines=True, fill=mix(YELLOW, PANEL, 0.35)), -3).move_to(ring_spot(i, RING_R + 36)) for i in range(6)]
        backs = [setz(badge_m(150, 56, fill=FAINT), -3).move_to(ring_spot(i, RING_R + 36)) for i in range(6)]
        sch = tag(W_SCHEMA, size=28).move_to(P(924, 520))
        you.clear_updaters()
        him.clear_updaters()
        clock.big.clear_updaters()
        clock.small.clear_updaters()
        self.play_at(T.word("advice", "Խմբային") - 0.2, FadeOut(VGroup(tb, bright, clock, t["ledge"])), you.fade_to(0.0, run_time=0.35),
                     him.fade_to(0.0, run_time=0.35), run_time=0.35)
        self.drop(you, him)
        self.play(LaggedStart(*[FadeIn(VGroup(h, n), scale=0.4) for h, n in zip(heads, names)], lag_ratio=0.2), FadeIn(sch), run_time=0.9)
        self.play_at(T.word("advice", "իրար") - 0.1, LaggedStart(*[pop(n, 1.15) for n in names], lag_ratio=0.2), run_time=0.8)
        # the badges turn face down; one after another each has to be named, and comes back brighter
        self.play_at(T.word("advice", "ստիպված") - 0.1, *[FadeOut(n) for n in names], *[FadeIn(bk) for bk in backs], run_time=0.3)
        bright_n = [setz(badge_m(150, 56, lines=True, fill=YELLOW), -3).move_to(ring_spot(i, RING_R + 36)) for i in range(6)]
        t0 = T.word("advice", "դրանք") - 0.05
        for i in range(6):
            j = (i + 1) % 6
            self.play_at(t0 + 0.27 * i, heads[i].face_to("talk", look=(0, 0), run_time=0.2), FadeOut(backs[j]), FadeIn(bright_n[j], scale=1.3),
                         run_time=0.2)
        ck = check_mark(150, TEAL, 26).move_to(P(*RING_C)).set_z_index(2)
        self.play(Create(ck), *[h.face_to("grin", run_time=0.3) for h in heads], run_time=0.3)
        self.sfx("ding")
        self.adv_bits = [flags, heads, *bright_n, sch, ck, src]

    # ---------------------------------------------------------------- the pointer to the long video
    def long_pointer(self):
        T = self.T
        Z = 10

        def card_bg(z):
            return rrect(*PCARD, PANEL, INK, radius_px=40).set_z_index(z)

        # card 1: a word that was never on the list, "remembered" with confidence
        c1 = card_bg(Z)
        ls = list_sheet()
        sheet = setz(VGroup(ls["sheet"], ls["lines"]), Z + 1)
        gx, gy = ls["gap"]
        word = setz(rrect(gx - 140, gy - 22, gx + 80, gy + 22, PINK, INK, line_px=5, radius_px=12), Z + 2)
        word.shift(RIGHT * px(360))
        self.play_at(T.word("long_pointer", "մի") - 0.3, FadeIn(VGroup(c1, sheet), shift=LEFT * px(160)), FadeOut(VGroup(*self.adv_bits)),
                     run_time=0.35)
        self.drop(*self.adv_bits)
        self.play(FadeIn(word, shift=LEFT * px(60)), run_time=0.3)
        self.play_at(T.word("long_pointer", "ցուցակում") - 0.1, word.animate(rate_func=rate_functions.ease_in_out_sine).shift(LEFT * px(360)), run_time=0.5)
        tick = setz(check_mark(64, TEAL, 13), Z + 3).move_to(P(gx + 140, gy))
        ask = lab("?", size=80, color=PINK, weight=900, z=Z + 3).move_to(P(gx + 222, gy - 30))
        self.play_at(T.word("long_pointer", "չկար") - 0.05, Create(tick), run_time=0.3)
        self.play(FadeIn(ask, scale=0.3), run_time=0.3, rate_func=rate_functions.ease_out_back)
        mini1 = VGroup(c1, sheet, word, tick, ask)
        # card 2: why we forget what we certainly knew (the gloves behind the chest of drawers)
        Z2 = Z + 12
        c2 = card_bg(Z2)
        chest = setz(chest_m(360, 560, 660, 866), Z2 + 2)
        gloves = setz(VGroup(glove_m(84).rotate(0.5), glove_m(84).rotate(-0.3).shift(RIGHT * px(70) + DOWN * px(10))), Z2 + 1).move_to(P(740, 836))
        seeker = Person(height_px=380, outfit="casual", pose=dict(POSES["stand"], ra=0.9, re=-0.6, lean=0.1), face="worried", look=(1, -0.5), z=Z2 + 3)
        seeker.over.append(cold_hands_fn)
        seeker.place(P(250, 880))
        floor = setz(curve([(140, 880), (940, 880)], DIM, 5, smooth=False), Z2 + 0.5)
        self.play_at(T.word("long_pointer", "ինչու", 1) - 0.25, mini1.animate.scale(0.42).move_to(P(290, 290)),
                     FadeIn(VGroup(c2, floor, chest, gloves, seeker), shift=LEFT * px(160)), run_time=0.35)
        d0 = chest[1][0]
        self.play_at(T.word("long_pointer", "մոռանում") - 0.05, d0.animate(rate_func=there_and_back).scale(1.1).shift(DOWN * px(10)), run_time=0.45)
        self.play_at(T.word("long_pointer", "հաստատ") - 0.05, pop(gloves, 1.25), run_time=0.5)
        mini2 = VGroup(c2, floor, chest, gloves, seeker)
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 840))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, mini2.animate.scale(0.5).move_to(P(790, 500)),
                     mini1.animate.scale(0.5 / 0.42).move_to(P(290, 500)), run_time=0.35)
        self.play(FadeIn(pill[0], scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(pill[1], shift=UP * px(16)), run_time=0.3)
        hold = T.start("takeaway") - 0.05 - self.now
        if hold > 0.4:
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.045), run_time=hold)
        self.pointer_bits = [mini1, mini2, pill]

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        m1, m2, pill = self.pointer_bits
        h = self.hook_frame()
        st, you, him, th, hi = h["street"], h["you"], h["him"], h["th"], h["hi"]
        for p in (you, him):
            p.alpha = 0.0
            p.refresh()
            self.add(p)
        bubble = VGroup(th["card"], th["head"], th["stamp"], th["badge"])
        self.play_at(T.start("takeaway") + 0.02, pill.animate.shift(RIGHT * px(700) + UP * px(420)).set_opacity(0),
                     FadeOut(m1, shift=UP * px(60)), FadeOut(m2, shift=UP * px(60)), FadeIn(VGroup(*street_parts(st))), FadeIn(bubble),
                     you.fade_to(1.0, run_time=0.45), him.fade_to(1.0, run_time=0.45), run_time=0.45)
        self.drop(pill)
        you.idle(blink=True)
        him.idle(blink=True)
        # do not be embarrassed: the stiff smile relaxes
        self.play_at(T.word("takeaway", "մի") - 0.1, you.pose_to("stand", face="smile", look=(1, 0), run_time=0.45), run_time=0.45)
        end = two_lines(*W_END, size1=58, size2=64, y1=206, y2=290, fit=1000)
        # the face only has to be recognised ...
        w1 = lab(W_RECOG, size=32, color=TEAL, weight=900, z=9.5).move_to(P(B_HEAD[0], BUB[3] - 26))
        w2 = lab(W_RECALL, size=32, color=mix(YELLOW, INK, 0.45), weight=900, z=9.5).move_to(P(B_BADGE[0], BUB[3] - 26))
        self.play_at(T.word("takeaway", "Դեմքը") - 0.1, FadeIn(end[0], shift=DOWN * px(16)), run_time=0.35)
        self.play_at(T.word("takeaway", "ճանաչել") - 0.1, pop(th["stamp"], 1.4), FadeIn(w1, shift=UP * px(10)), run_time=0.4)
        # ... the name you have to find yourself
        self.play_at(T.word("takeaway", "անունը՝") - 0.1, FadeIn(end[1], scale=0.7), FadeIn(end[2], scale=0.7), run_time=0.35)
        self.play_at(T.word("takeaway", "ինքդ") - 0.05, LaggedStart(*[pop(d, 1.7) for d in th["badge"][2]], lag_ratio=0.4),
                     FadeIn(w2, shift=UP * px(10)), run_time=0.5)
        # back to the first frame for the loop, while Remotion plays the end card over it
        first = two_lines(*W_TITLE, size1=84, size2=84, y1=204, y2=288)
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(end, w1, w2)), FadeIn(first), FadeIn(hi, scale=0.6),
                     you.pose_to(POSE_STIFF, face="worried", look=(1, 0), run_time=0.8), run_time=0.8)

    BEATS = ["hook", "two_questions", "fair_test", "baker", "meaning", "tongue", "advice", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
