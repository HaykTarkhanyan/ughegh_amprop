"""Karsh portrait Short (03_shorts/karsh_portrait): how Yousuf Karsh, an Armenian photographer, got the 1941 Churchill
portrait by taking the cigar out of Churchill's mouth, who Karsh was, and why the famous Che Guevara photo is not his.

Frame 0: the title over a studio set: a stout man in a bow tie with a cigar (a drawn nod, tagged «նկարազարդում»,
never the photograph) and a big wooden studio camera. hook: a hand takes the cigar. ottawa: date card, a clock tower
and a two-minute stopwatch. cigar: the set again, «Ներեցեք, պարոն» and the hand takes the cigar, slowly. click: the
frown, the flash, the bust becomes a black and white print. lion: a mane around the print, then the print on a
magazine (1945). who / canada: a schematic map: Mardin, Aleppo, a ship to Canada, Boston (John Garo). famous: a wall
of frames and a counter to 15 312, three name plates. che: a T-shirt with a beret-and-star pictogram; «Կարշ» is
crossed out, Alberto Korda named. cuba: a schematic Cuba, Karsh's two Cuban sittings. close: the print and the cigar
side by side, the closing line; then back to frame 0 for the loop.

Timed from karsh_portrait/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: karsh_portrait/FACTS.md
and PLAN.md. No Karsh or Korda photograph is used anywhere (copyright); every picture is drawn here.

Hayk, 2026-12-20: keep key text and drawings off the right edge (a platform sidebar sits there): below the title zone
everything stays inside x 70-930 (pictures centred on x 500); sources as src_pill cards; captions a bit lower
(overlay.CAP_TOP = 1270 for this scene only, as in spotify_shuffle; the shared default stays 1210).

Colours (one meaning each): teal = Karsh (his sleeve, his pins and route, his sittings); pink = the mix-up (the cross
over «Կարշ» on the Che shirt) and the cigar's ember; yellow = the highlighter, the lion's mane and name plates; mint =
land on the maps and title brushes; greys = the black and white print.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py karsh_portrait-try -- uv run manim --disable_caching -o karsh_portrait_try scenes/karsh_portrait.py KarshPortrait
  python lock.py karsh_portrait-preview -- uv run manim --disable_caching -o karsh_portrait_preview scenes/karsh_portrait.py KarshPortrait
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py karsh_portrait --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from props import stopwatch  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK1, W_HOOK2 = "Չերչիլի սիգարը", "ու հայ լուսանկարիչը"
W_HAY = "հայ"
W_DATE = "30.12.1941 · Օտտավա"
W_OTTAWA = "2 րոպե"
SRC_OTTAWA = "Art Canada Institute · Karsh, Churchill"
W_CIGAR = "«Ներեցեք, պարոն»"
SRC_CIGAR = "Art Canada Institute · Karsh, Churchill"
W_LION = "«Մռնչացող առյուծը»"
SRC_LION = "Life, 21.05.1945 · Wikipedia, The Roaring Lion"
W_MAG, W_MAG_DATE = "«Լայֆ»", "21.05.1945"
W_WHO = "Յուսուֆ Կարշ · 1908-2002"
SRC_WHO = "Art Canada Institute · Karsh, biography"
W_MARDIN, W_ALEPPO, W_1915 = "Մարդին", "Հալեպ", "1915 · ցեղասպանություն"
W_CANADA = "Մարդին · Հալեպ · Կանադա · Բոստոն"
SRC_CANADA = "Wikipedia, Yousuf Karsh"
W_CAN, W_UNCLE, W_BOSTON, W_GARO = "Կանադա", "քեռին՝ լուսանկարիչ", "Բոստոն", "Ջոն Գարո"
W_FAMOUS = "նկարահանում"
SRC_FAMOUS = "Smithsonian Magazine · karsh.org"
W_NAMES = ["Էյնշտեյն", "Հեմինգուեյ", "Կաստրո"]
W_CHE = "Ալբերտո Կորդա · 1960"
SRC_CHE = "Wikipedia, Guerrillero Heroico"
W_KARSH, W_KORDA = "Կարշ", "Ալբերտո Կորդա · Հավանա, 1960"
W_CUBA = "Կարշը Կուբայում · 1957, 1971"
SRC_CUBA = "karsh.org"
W_HAVANA, W_1957, W_1971 = "Հավանա", "1957 · Հեմինգուեյ", "1971 · Կաստրո"
W_CLOSE1, W_CLOSE2 = "Չերչիլի դեպքում՝", "մեկ սիգար"
W_ILLU, W_SCHEME = "նկարազարդում", "սխեմա"

# ---------------------------------------------------------------- colours of this video (all mixed from paper.py)
SUIT = mix(INK, PANEL, 0.18)
WOOD = mix(YELLOW, INK, 0.42)
TOBACCO = mix(YELLOW, INK, 0.55)
SEA = mix(TEAL, PANEL, 0.86)
LAND = mix(MINT, PANEL, 0.25)
TIE = mix(INK, PANEL, 0.45)

CX = 500  # centre of the pictures: the right 150 px stay free for the platforms' sidebar
UPRIGHT = np.array([1.0, 1.0, 0.0])  # the arm comes from and goes back to the upper right


def lum_grey(c) -> ManimColor:
    """The grey of a colour (a black and white print)."""
    r, g, b = ManimColor(c).to_rgb()
    y = 0.299 * r + 0.587 * g + 0.114 * b
    return ManimColor.from_rgb((y, y, y))


def to_grey(m: Mobject) -> Mobject:
    """Turn every fill and outline of a drawing to its grey (in place)."""
    for s in m.get_family():
        if isinstance(s, VMobject) and s.has_points():
            if s.get_fill_opacity() > 0:
                s.set_fill(lum_grey(s.get_fill_color()))
            if s.get_stroke_width() > 0:
                s.set_stroke(lum_grey(s.get_stroke_color()))
    return m


def smooth_closed(points: list, fill, line=INK, line_px: float = LINE_W) -> VMobject:
    m = VMobject(fill_color=fill, fill_opacity=1, stroke_color=line, stroke_width=sw(line_px))
    pts = [P(x, y) for x, y in points]
    m.set_points_smoothly(pts + [pts[0]])
    return m


# ---------------------------------------------------------------- the sitter (a drawn nod, not a likeness)
class Sitter(VGroup):
    """A stout bald man in a dark suit and a bow tie with a cigar, head and shoulders. Parts by name: body, shirt,
    tie, ears, head, hair, eyes, nose, brows (calm), brows_frown, mouth (calm), mouth_frown, cigar, smoke."""

    def __init__(self, cx: float = 620, cy: float = 720):
        super().__init__()
        o = lambda x, y: (cx + x, cy + y)  # noqa: E731
        self.body = poly([o(-215, 390), o(-200, 245), o(-130, 185), o(0, 168), o(130, 185), o(200, 245),
                          o(215, 390)], SUIT, INK, radius_px=30)
        self.shirt = poly([o(-55, 172), o(55, 172), o(0, 262)], PANEL, INK, line_px=4)
        self.tie = VGroup(poly([o(0, 190), o(-52, 166), o(-52, 214)], TIE, INK, line_px=4),
                          poly([o(0, 190), o(52, 166), o(52, 214)], TIE, INK, line_px=4),
                          dot(11, TIE, INK, sw(4)).move_to(P(*o(0, 190))))
        self.tie.add(*[dot(3.5, PANEL).move_to(P(*o(dx, dy))) for dx, dy in
                       ((-36, 182), (-24, 200), (-40, 202), (36, 182), (24, 200), (40, 202))])
        self.ears = VGroup(*[Ellipse(width=px(34), height=px(56), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                                     stroke_width=sw(5)).move_to(P(*o(d * 128, 20))) for d in (-1, 1)])
        self.head = smooth_closed([o(0, -135), o(90, -115), o(122, -40), o(135, 40), o(118, 102), o(60, 138),
                                   o(0, 146), o(-60, 138), o(-118, 102), o(-135, 40), o(-122, -40), o(-90, -115)],
                                  SKIN, INK, 6)
        self.hair = VGroup(curve([o(-118, -30), o(-110, -70), o(-88, -98)], DIM, 7),
                           curve([o(118, -30), o(110, -70), o(88, -98)], DIM, 7),
                           curve([o(-30, -122), o(0, -128), o(30, -122)], mix(SKIN, PANEL, 0.6), 8))
        self.eyes = VGroup(*[dot(8, INK).move_to(P(*o(d * 42, 8))) for d in (-1, 1)])
        self.nose = curve([o(-6, 30), o(-14, 52), o(0, 60), o(14, 52)], INK, 5)
        self.brows = VGroup(Line(P(*o(-72, -22)), P(*o(-20, -26)), stroke_color=INK, stroke_width=sw(9)),
                            Line(P(*o(20, -26)), P(*o(72, -22)), stroke_color=INK, stroke_width=sw(9)))
        self.brows_frown = VGroup(Line(P(*o(-70, -34)), P(*o(-16, -12)), stroke_color=INK, stroke_width=sw(10)),
                                  Line(P(*o(16, -12)), P(*o(70, -34)), stroke_color=INK, stroke_width=sw(10)))
        self.mouth = curve([o(-36, 88), o(0, 92), o(36, 88)], INK, 6)
        self.mouth_frown = curve([o(-40, 100), o(0, 82), o(40, 100)], INK, 7)
        # the cigar from the right corner of the mouth, down to the right
        c0, c1 = np.array(o(28, 90)), np.array(o(168, 118))
        ang = np.arctan2(-(c1[1] - c0[1]), c1[0] - c0[0])
        rod = RoundedRectangle(width=px(np.linalg.norm(c1 - c0)), height=px(26), corner_radius=px(10),
                               fill_color=TOBACCO, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        rod.rotate(ang).move_to(P(*((c0 + c1) / 2)))
        band = Rectangle(width=px(12), height=px(26), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(3)).rotate(ang).move_to(P(*(c0 + (c1 - c0) * 0.28)))
        ember = dot(12, PINK, INK, sw(3)).move_to(P(*c1))
        self.cigar = VGroup(rod, band, ember)
        self.cigar_tip = c1
        self.smoke = VGroup(curve([(c1[0] + 4, c1[1] - 18), (c1[0] - 10, c1[1] - 50), (c1[0] + 10, c1[1] - 80),
                                   (c1[0] - 4, c1[1] - 112)], FAINT, 6),
                            curve([(c1[0] + 22, c1[1] - 24), (c1[0] + 12, c1[1] - 56), (c1[0] + 30, c1[1] - 86)],
                                  FAINT, 5))
        self.brows_frown.set_opacity(0)
        self.mouth_frown.set_opacity(0)
        self.add(self.body, self.shirt, self.tie, self.ears, self.head, self.hair, self.eyes, self.nose, self.brows,
                 self.brows_frown, self.mouth, self.mouth_frown, self.cigar, self.smoke)


def studio_camera(x: float = 215, y: float = 800) -> VGroup:
    """A big wooden studio camera on a tripod, lens to the right (lens centre at (x + 132, y - 4))."""
    o = lambda dx, dy: (x + dx, y + dy)  # noqa: E731
    legs = VGroup(*[Line(P(*o(0, 70)), P(*o(dx, 360)), stroke_color=INK, stroke_width=sw(9)) for dx in (-80, 0, 80)])
    head = rrect(*o(-40, 62), *o(40, 82), INK, None, radius_px=6)
    cloth = poly([o(-120, -95), o(-58, -100), o(-62, 70), o(-122, 92), o(-136, 20)], mix(INK, PANEL, 0.3), INK,
                 radius_px=12)
    box = rrect(*o(-70, -85), *o(30, 65), WOOD, INK, radius_px=10)
    bellows = poly([o(30, -62), o(96, -40), o(96, 40), o(30, 52)], mix(INK, PANEL, 0.25), INK)
    folds = VGroup(*[Line(P(*o(30 + k * 16, -62 + k * 5.5)), P(*o(30 + k * 16, 52 - k * 3)), stroke_color=DIM,
                          stroke_width=sw(3)) for k in range(1, 4)])
    board = rrect(*o(96, -54), *o(112, 46), WOOD, INK, radius_px=4)
    lens = VGroup(dot(36, INK, INK).move_to(P(*o(132, -4))), dot(22, mix(INK, TEAL, 0.35)).move_to(P(*o(132, -4))),
                  dot(6, PANEL).move_to(P(*o(124, -12))))
    g = VGroup(legs, head, cloth, box, bellows, folds, board, lens)
    g.lens_at = P(*o(150, -4))
    return g


def reaching_arm(tip: np.ndarray) -> VGroup:
    """Karsh's arm in a teal sleeve coming down from the upper right, the pinching hand at `tip` (Remotion px)."""
    tx, ty = tip
    path = [(tx + 300, ty - 300), (tx + 170, ty - 150), (tx + 58, ty - 44)]
    sleeve_line = curve(path, INK, 58)
    sleeve = curve(path, TEAL, 46)
    cuff = Line(P(tx + 70, ty - 66), P(tx + 46, ty - 22), stroke_color=PANEL, stroke_width=sw(10))
    hand = Ellipse(width=px(74), height=px(60), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5)).rotate(0.6).move_to(P(tx + 22, ty - 18))
    thumb = curve([(tx + 6, ty - 40), (tx - 10, ty - 14), (tx + 2, ty + 2)], INK, 5)
    return VGroup(sleeve_line, sleeve, cuff, hand, thumb).set_z_index(8)


def clock_tower(x: float = 300, base: float = 1150) -> VGroup:
    """A schematic clock tower on a long low building (a nod to Ottawa's Parliament, not a drawing of it)."""
    wing = rrect(x - 230, base - 190, x + 360, base, mix(FAINT, PANEL, 0.35), INK, radius_px=6)
    windows = VGroup(*[rrect(x - 200 + i * 58, base - 150, x - 176 + i * 58, base - 96, mix(TEAL, PANEL, 0.55), INK,
                             line_px=3, radius_px=10) for i in range(10) if i not in (3, 4, 5)])
    shaft = rrect(x - 55, base - 560, x + 55, base - 150, mix(FAINT, PANEL, 0.2), INK, radius_px=4)
    roof = poly([(x - 70, base - 560), (x + 70, base - 560), (x, base - 720)], TEAL, INK)
    face = Circle(radius=px(34), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(
        P(x, base - 470))
    hands = VGroup(Line(P(x, base - 470), P(x, base - 494), stroke_color=INK, stroke_width=sw(5)),
                   Line(P(x, base - 470), P(x + 16, base - 470), stroke_color=INK, stroke_width=sw(5)))
    door = rrect(x - 30, base - 70, x + 30, base, mix(INK, PANEL, 0.4), INK, radius_px=26)
    return VGroup(wing, windows, shaft, roof, face, hands, door)


def pin(at: tuple, color: str = TEAL) -> VGroup:
    """A map pin with its tip at `at` (Remotion px)."""
    x, y = at
    head = dot(20, color, INK, sw(5)).move_to(P(x, y - 46))
    tail = poly([(x - 14, y - 36), (x + 14, y - 36), (x, y)], color, INK, line_px=5)
    hole = dot(6, PANEL).move_to(P(x, y - 46))
    return VGroup(tail, head, hole).set_z_index(12)


def dashed_path(points: list, color: str = TEAL, width_px: float = 7) -> DashedVMobject:
    m = curve(points, color, width_px)
    return DashedVMobject(m, num_dashes=max(8, int(m.get_arc_length() / px(26))), dashed_ratio=0.55).set_z_index(6)


def ship(h: float = 70) -> VGroup:
    hull = poly([(-60, 0), (60, 0), (42, 26), (-46, 26)], INK, INK, line_px=3)
    deck = rrect(-30, -24, 20, 0, PANEL, INK, line_px=4, radius_px=4)
    funnel = rrect(-6, -48, 10, -24, TEAL, INK, line_px=4, radius_px=3)
    g = VGroup(hull, deck, funnel)
    g.scale_to_fit_height(px(h))
    return g.set_z_index(14)


def waves(x0: float, x1: float, ys: list) -> VGroup:
    out = VGroup()
    for i, y in enumerate(ys):
        x = x0 + (i % 2) * 40
        while x + 60 < x1:
            out.add(curve([(x, y), (x + 15, y - 8), (x + 30, y), (x + 45, y + 8), (x + 60, y)],
                          mix(TEAL, PANEL, 0.5), 4))
            x += 130
    return out


def frame_cell(x: float, y: float, w: float = 140, h: float = 160) -> VGroup:
    """An empty portrait frame with a generic grey sitter (no face)."""
    frame = rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, PANEL, INK, line_px=5, radius_px=6)
    shoulders = poly([(x - 46, y + h / 2 - 12), (x - 40, y + 26), (x, y + 14), (x + 40, y + 26),
                      (x + 46, y + h / 2 - 12)], mix(FAINT, PANEL, 0.1), None, radius_px=10)
    head = dot(26, mix(FAINT, PANEL, 0.1)).move_to(P(x, y - 18))
    return VGroup(frame, shoulders, head)


def tshirt(cx: float = CX, top: float = 470) -> VGroup:
    pts = [(-200, 80), (-100, 15), (-60, 15), (-30, 40), (30, 40), (60, 15), (100, 15), (200, 80), (160, 170),
           (110, 145), (110, 470), (-110, 470), (-110, 145), (-160, 170)]
    body = poly([(cx + x, top + y) for x, y in pts], PANEL, INK, radius_px=14)
    collar = curve([(cx - 30, top + 40), (cx, top + 62), (cx + 30, top + 40)], INK, 5)
    # the pictogram: a beret with a star over long hair (a symbol, not the photograph)
    beret = smooth_closed([(cx - 92, top + 222), (cx - 70, top + 170), (cx - 10, top + 150), (cx + 60, top + 160),
                           (cx + 98, top + 196), (cx + 84, top + 226), (cx, top + 236)], INK, INK, 4)
    star = Star(5, outer_radius=px(20), inner_radius=px(8.5), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                stroke_width=sw(3)).move_to(P(cx + 18, top + 196))
    hair = VGroup(*[curve([(cx + dx, top + 232), (cx + dx + sx, top + 270), (cx + dx + 2 * sx, top + 300)], INK, 8)
                    for dx, sx in ((-80, -8), (-56, -4), (60, 6), (82, 10))])
    face = curve([(cx - 40, top + 245), (cx - 34, top + 300), (cx, top + 330), (cx + 34, top + 300),
                  (cx + 40, top + 245)], INK, 5)
    return VGroup(body, collar, hair, face, beret, star)


def print_of(sit: Sitter) -> VGroup:
    """The sitter as a black and white print in a frame: VGroup(frame, mat, sitter, clip under the frame)."""
    to_grey(sit)
    sit.set_z_index(2)
    fr = rrect(370, 540, 870, 1110, mix(FAINT, PANEL, 0.55), INK, line_px=10, radius_px=6).set_z_index(1)
    mat = rrect(395, 565, 845, 1085, mix(INK, PANEL, 0.88), None, radius_px=2).set_z_index(1)
    clip = rrect(370, 1084, 870, 1110, mix(FAINT, PANEL, 0.55), INK, line_px=10, radius_px=6).set_z_index(3)  # the frame's
    # bottom bar again, over the shoulders that reach below the mat
    return VGroup(fr, mat, sit, clip)


# ---------------------------------------------------------------- the scene
class KarshPortrait(KitScene):
    SHORT = "karsh_portrait"
    BEATS = ["hook", "ottawa", "cigar", "click", "lion", "who", "canada", "famous", "che", "cuba", "close"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.head_m = None  # the headline in the title zone
        self.src_m = None  # the source card under it
        self.run_beats(self.BEATS)

    # ---- helpers
    def headline(self, text: str, size: float = 64, y: float = 236) -> VGroup:
        t = lab(text, size=size, weight=900)
        if t.width > px(960):
            t = lab(text, size=size * px(960) / t.width, weight=900)
        return t.move_to(P(540, y))

    def set_head(self, t: float, new: Mobject | None, src: str | None = None, what: str = "headline"):
        """Swap the headline and its source card at time t (None: none)."""
        anims, old = [], [self.head_m, self.src_m]
        new_src = src_pill(src) if src else None
        for m in old:
            if m is not None:
                anims.append(FadeOut(m, run_time=0.25))
        for m in (new, new_src):
            if m is not None:
                anims.append(FadeIn(m, shift=DOWN * px(10)))
        if anims:
            self.play_at(t, *anims, run_time=0.4, what=what)
        self.drop(*[m for m in old if m is not None])
        self.head_m, self.src_m = new, new_src

    def set_head_now(self, new: Mobject | None, src: str | None = None):
        """The same without animation (inside a cut's swap)."""
        self.drop(self.head_m, self.src_m)
        self.head_m, self.src_m = new, (src_pill(src) if src else None)
        for m in (self.head_m, self.src_m):
            if m is not None:
                self.add(m)

    def studio(self) -> tuple:
        return Sitter(620, 720), studio_camera(215, 800), tag(W_ILLU).move_to(P(520, 1150))  # left of the end card

    def take_cigar(self, t_in: float, t_out: float, run_in: float, run_out: float):
        """The arm comes in from the upper right, pinches the cigar and takes it away."""
        s = self.sit
        arm = reaching_arm(s.cigar_tip)
        off = UPRIGHT * px(330)
        arm.shift(off)
        self.add(arm)
        self.play_at(t_in, arm.animate.shift(-off), run_time=run_in, what="arm in",
                     rate_func=rate_functions.ease_out_sine)
        self.play_at(t_out, VGroup(arm, s.cigar, s.smoke).animate.shift(UPRIGHT * px(380)), run_time=run_out,
                     sfx="swish", rate_func=rate_functions.ease_in_sine, what="cigar out")
        s.remove(s.cigar, s.smoke)
        self.drop(arm, s.cigar, s.smoke)

    # ---- 1. hook: the studio, the hand takes the cigar
    def hook(self):
        T = self.T
        self.sit, self.cam, self.tag_m = self.studio()
        self.head_m = two_lines(W_HOOK1, W_HOOK2, 72, 72, y1=210, y2=296)
        self.add(self.cam, self.sit, self.tag_m, self.head_m)
        self.wait(1 / config.frame_rate)
        self.play(self.sit.smoke.animate(rate_func=there_and_back).shift(UP * px(14)), run_time=1.6)
        t = T.word("hook", "հանեց")
        self.take_cigar(t - 0.5, t + 0.05, 0.5, 0.55)
        self.hay = chip(W_HAY, TEAL, PANEL, size=44).move_to(P(215, 590))
        self.play_at(T.word("hook", "հայ"), FadeIn(self.hay, shift=UP * px(12)), pop(self.cam, 1.05), run_time=0.45,
                     sfx="ding")

    # ---- 2. ottawa: the date, the tower, two minutes
    def ottawa(self):
        T = self.T

        def swap():
            self.drop(self.sit, self.cam, self.tag_m, self.hay)
            self.tower = clock_tower(270, 1150)
            self.add(self.tower)
            self.set_head_now(self.headline(W_DATE, 66), SRC_OTTAWA)

        self.cut(T.start("ottawa"), swap, focus=P(540, 760), zoom=1.6)
        w = stopwatch(260, 0.0).move_to(P(710, 760)).set_z_index(10)
        self.play_at(T.word("ottawa", "Չերչիլը"), FadeIn(w, scale=0.8), run_time=0.5)
        two = lab(W_OTTAWA, size=76, weight=900).move_to(P(710, 980))

        def run(m, a):
            m.become(stopwatch(260, a).move_to(P(710, 760)).set_z_index(10))

        self.play_at(T.word("ottawa", "երկու"), UpdateFromAlphaFunc(w, run), FadeIn(two, shift=UP * px(10)),
                     run_time=0.9, rate_func=rate_functions.linear)
        self.ott = VGroup(self.tower, w, two)

    # ---- 3. cigar: back in the studio, «Ներեցեք, պարոն», the hand takes the cigar
    def cigar(self):
        T = self.T

        def swap():
            self.drop(self.ott)
            self.sit, self.cam, self.tag_m = self.studio()
            self.add(self.cam, self.sit, self.tag_m)
            self.set_head_now(None, SRC_CIGAR)

        self.cut(T.start("cigar"), swap, zoom=0.7, settle=0.9)
        self.play_at(T.word("cigar", "սիգարը"), pop(self.sit.cigar, 1.25), run_time=0.6)
        bub = speech_bubble(90, 470, 500, 580, (270, 660))
        words = lab(W_CIGAR, size=40, weight=850).move_to(P(295, 525))
        self.bubble = VGroup(bub, words).set_z_index(Z_TEXT)
        self.play_at(T.word("cigar", "Ներեցեք"), FadeIn(self.bubble, scale=0.9), run_time=0.35)
        t = T.word("cigar", "հանեց")
        self.take_cigar(t - 0.75, t, 0.6, 0.8)

    # ---- 4. click: the frown, the flash, the print
    def click(self):
        T = self.T
        s = self.sit
        self.play_at(T.word("click", "խոժոռվեց"),
                     s.brows.animate.set_opacity(0), s.brows_frown.animate.set_opacity(1),
                     s.mouth.animate.set_opacity(0), s.mouth_frown.animate.set_opacity(1),
                     FadeOut(self.bubble), run_time=0.45)
        self.drop(self.bubble)
        flash = Rectangle(width=config.frame_width * 1.2, height=config.frame_height * 1.2, fill_color=PANEL,
                          fill_opacity=1, stroke_width=0).set_z_index(Z_TEXT + 5)
        burst = VGroup(*[Line(self.cam.lens_at + rotate_vector(RIGHT, a) * px(40),
                              self.cam.lens_at + rotate_vector(RIGHT, a) * px(90), stroke_color=YELLOW,
                              stroke_width=sw(9)) for a in np.linspace(-1.0, 1.0, 5)]).set_z_index(9)
        self.play_at(T.word("click", "սեղմեց"), FadeIn(flash), FadeIn(burst), run_time=0.1, sfx="click")
        # behind the flash: the bust becomes a print in a frame; the camera goes
        s.remove(s.brows, s.mouth)
        self.print_ = print_of(s)
        self.drop(self.cam, burst, self.tag_m)
        self.add(self.print_)
        self.play(FadeOut(flash), run_time=0.45)
        self.drop(flash)
        self.play(self.print_.animate.shift(LEFT * px(120)), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)

    # ---- 5. lion: a mane around the print, the magazine
    def lion(self):
        T = self.T
        c = self.print_[0].get_center()
        n = 26
        pts = [c + rotate_vector(UP, TAU * i / (2 * n)) * px(330 if i % 2 == 0 else 280) * np.array([1.0, 1.04, 1])
               for i in range(2 * n)]
        mane = Polygon(*pts, fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        mane.round_corners(radius=px(14)).set_z_index(0)
        self.play_at(T.word("lion", "մռնչացող"), GrowFromCenter(mane), run_time=0.6, sfx="chime",
                     rate_func=rate_functions.ease_out_back)
        self.set_head(T.word("lion", "Մռնչացող") - 0.2, self.headline(W_LION, 66), SRC_LION, "lion title")
        # 1945: the print goes onto a magazine cover
        mag = rrect(CX - 230, 460, CX + 230, 1130, PANEL, INK, line_px=7, radius_px=8)
        band = rrect(CX - 230, 460, CX + 230, 560, INK, None, radius_px=8)
        mname = lab(W_MAG, size=56, color=PANEL, weight=900).move_to(P(CX, 510))
        mdate = lab(W_MAG_DATE, size=32, color=DIM, weight=750).move_to(P(CX, 1095))
        magazine = VGroup(mag, band, mname, mdate)
        mag.set_z_index(0)
        band.set_z_index(4)
        self.play_at(T.word("lion", "1945"), FadeOut(mane, scale=1.1), FadeOut(self.print_[3]), run_time=0.35)
        self.drop(mane, self.print_[3])
        body = VGroup(self.print_[0], self.print_[1], self.print_[2])
        self.play(FadeIn(magazine, shift=UP * px(30)), body.animate.scale(0.8).move_to(P(CX, 818)), run_time=0.7,
                  rate_func=rate_functions.ease_in_out_sine)
        self.magazine = VGroup(magazine, body)

    # ---- 6. who: the map, Mardin, 1915, Aleppo
    def world(self) -> VGroup:
        """The schematic map: North America on the left, the ocean, the Middle East on the right."""
        sea = rrect(70, 420, 930, 1170, SEA, None, radius_px=30)
        west = smooth_closed([(70, 430), (300, 440), (360, 560), (330, 700), (260, 790), (220, 900), (150, 1000),
                              (70, 1060)], LAND, INK, 5)
        east = smooth_closed([(930, 600), (760, 620), (690, 700), (690, 830), (660, 950), (720, 1060), (850, 1100),
                              (930, 1090)], LAND, INK, 5)
        sch = tag(W_SCHEME).move_to(P(150, 1135))
        return VGroup(sea, west, east, waves(380, 640, [620, 760, 900, 1040]), sch)

    def who(self):
        T = self.T

        def swap():
            self.drop(self.magazine, self.print_)
            self.map_ = self.world()
            self.add(self.map_)
            self.set_head_now(None, SRC_WHO)

        self.cut(T.start("who"), swap, zoom=0.6, settle=0.88)
        self.set_head(T.word("who", "Յուսուֆ"), self.headline(W_WHO, 64), SRC_WHO, "name")
        m_at, a_at = (845, 760), (745, 870)
        p1 = pin(m_at)
        l1 = lab(W_MARDIN, size=36, weight=850).move_to(P(m_at[0] - 10, m_at[1] + 34))
        self.play_at(T.word("who", "Մարդինում"), FadeIn(p1, shift=DOWN * px(30)), FadeIn(l1), run_time=0.45)
        g = chip(W_1915, PANEL, INK, size=32, line=DIM).move_to(P(700, 560))
        self.play_at(T.word("who", "ցեղասպանությունը"), FadeIn(g, shift=UP * px(10)), run_time=0.5)
        path = dashed_path([(m_at[0], m_at[1] - 10), (800, 850), (a_at[0] + 10, a_at[1] - 10)])
        p2 = pin(a_at)
        l2 = lab(W_ALEPPO, size=36, weight=850).move_to(P(a_at[0] - 30, a_at[1] + 34))
        self.play_at(T.word("who", "փախավ"), Create(path), run_time=0.7)
        self.play(FadeIn(p2, shift=DOWN * px(30)), FadeIn(l2), run_time=0.4)
        self.who_parts = VGroup(p1, l1, path, p2, l2)
        self.who_1915 = g
        self.aleppo = a_at

    # ---- 7. canada: the ship, the uncle, Boston and John Garo
    def canada(self):
        T = self.T
        a = self.aleppo
        route = [(a[0] - 60, a[1] + 80), (600, 900), (480, 760), (360, 650), (290, 615)]
        path = dashed_path(route)
        boat = ship(64).move_to(P(*route[0]))
        self.play_at(T.word("canada", "15"), FadeIn(boat), FadeOut(self.who_1915), run_time=0.4)
        self.drop(self.who_1915)
        t0, t1 = T.word("canada", "ուղարկեցին"), T.word("canada", "քեռու")
        self.play_at(t0, MoveAlongPath(boat, curve(route)), Create(path), run_time=max(0.6, t1 - t0 - 0.05),
                     rate_func=rate_functions.ease_in_out_sine)
        c_at, b_at = (250, 600), (215, 830)
        p3 = pin(c_at)
        l3 = lab(W_CAN, size=36, weight=850).move_to(P(c_at[0] + 10, c_at[1] + 34))
        unc = chip(W_UNCLE, PANEL, INK, size=32, line=TEAL).move_to(P(300, 480))
        self.play_at(T.word("canada", "քեռու"), FadeOut(boat), FadeIn(p3, shift=DOWN * px(30)), FadeIn(l3),
                     FadeIn(unc), run_time=0.45)
        self.drop(boat)
        self.set_head(T.word("canada", "Հետո"), self.headline(W_CANADA, 50), SRC_CANADA, "route title")
        hop = dashed_path([(c_at[0] - 8, c_at[1] + 60), (205, 720), (b_at[0], b_at[1] - 16)])
        p4 = pin(b_at)
        l4 = lab(W_BOSTON, size=36, weight=850).move_to(P(b_at[0] + 10, b_at[1] + 34))
        self.play_at(T.word("canada", "Բոստոնում"), Create(hop), run_time=0.5)
        self.play(FadeIn(p4, shift=DOWN * px(30)), FadeIn(l4), run_time=0.35)
        garo = chip(W_GARO, PANEL, INK, size=34, line=TEAL).move_to(P(330, 945))
        self.play_at(T.word("canada", "Ջոն"), FadeIn(garo, shift=UP * px(10)), run_time=0.4)
        self.canada_parts = VGroup(path, p3, l3, unc, hop, p4, l4, garo)

    # ---- 8. famous: the wall of frames and the counter
    def famous(self):
        T = self.T

        def swap():
            self.drop(self.map_, self.who_parts, self.canada_parts)
            self.set_head_now(None, SRC_FAMOUS)

        self.cut(T.start("famous"), swap, zoom=1.5)
        cols, rows, w, h, gap = 5, 3, 140, 160, 22
        x0 = CX - (cols * w + (cols - 1) * gap) / 2 + w / 2
        cells = [frame_cell(x0 + c * (w + gap), 600 + r * (h + gap)) for r in range(rows) for c in range(cols)]
        wall = VGroup(*cells)
        self.play(LaggedStart(*[FadeIn(c, scale=0.85) for c in cells], lag_ratio=0.1), run_time=0.7)
        word = lab(W_FAMOUS, size=44, weight=850).move_to(P(CX, 495))

        def num(v: int) -> VGroup:
            return lab(f"{v:,}".replace(",", " "), size=84, weight=900, color=TEAL)

        self.at(T.word("famous", "15"), "count")
        counter = self.count_to(num, 0, 15312, P(CX, 420), run_time=1.4)
        self.play(FadeIn(word), run_time=0.3)
        picks = [(0, 0), (1, 2), (2, 4)]
        for (r, c), name, wd in zip(picks, W_NAMES, ("Էյնշտեյնը", "Հեմինգուեյը", "Կաստրոն")):
            cell = cells[r * cols + c]
            ring = cell[0].copy().set_stroke(TEAL, width=sw(10)).set_fill(opacity=0).set_z_index(4)
            plate = chip(name, YELLOW, INK, size=30, pad=(14, 8), radius=14).move_to(
                cell.get_bottom() + DOWN * px(6)).set_z_index(Z_TEXT)
            right = P(930, 0)[0]
            if plate.get_right()[0] > right:
                plate.shift(LEFT * (plate.get_right()[0] - right))
            left = P(70, 0)[0]
            if plate.get_left()[0] < left:
                plate.shift(RIGHT * (left - plate.get_left()[0]))
            self.play_at(T.word("famous", wd), Create(ring), FadeIn(plate, shift=UP * px(8)), run_time=0.4)
            wall.add(ring, plate)
        self.fam = VGroup(wall, word, counter)

    # ---- 9. che: the shirt, «Կարշ» crossed out, Korda named
    def che(self):
        T = self.T

        def swap():
            self.drop(self.fam)
            self.set_head_now(None, SRC_CHE)
            self.shirt = tshirt(CX, 450)
            self.add(self.shirt)

        self.cut(T.start("che"), swap, zoom=1.4)
        tg = tag(W_ILLU).move_to(P(780, 1150))
        k = chip(W_KARSH, PANEL, INK, size=44, line=TEAL).move_to(P(CX, 1020))
        self.play_at(T.word("che", "շապիկների"), FadeIn(tg), FadeIn(k, shift=UP * px(10)), run_time=0.4)
        x = cross_mark(90, PINK, 14).move_to(k).set_z_index(Z_TEXT + 2)
        self.play_at(T.word("che", "Կարշինը"), Create(x), run_time=0.4, sfx="thud")
        ko = chip(W_KORDA, YELLOW, INK, size=40).move_to(P(CX, 1020))
        self.set_head(T.word("che", "Ալբերտո") - 0.3, self.headline(W_CHE, 64), SRC_CHE, "korda title")
        self.play_at(T.word("che", "Կորդան"), FadeOut(VGroup(k, x), shift=DOWN * px(20)),
                     FadeIn(ko, shift=UP * px(20)), run_time=0.5, sfx="ding")
        self.drop(k, x)
        self.che_parts = VGroup(self.shirt, tg, ko)

    # ---- 10. cuba: Karsh in Cuba, 1957 and 1971
    def cuba(self):
        T = self.T

        def swap():
            self.drop(self.che_parts)
            self.set_head_now(None, SRC_CUBA)
            sea = rrect(70, 560, 930, 1130, SEA, None, radius_px=30)
            isl = smooth_closed([(110, 770), (250, 720), (420, 730), (600, 790), (760, 860), (880, 900), (860, 935),
                                 (700, 915), (520, 860), (330, 820), (160, 815)], LAND, INK, 5)
            self.cuba_map = VGroup(sea, isl, waves(140, 900, [640, 1050]), tag(W_SCHEME).move_to(P(150, 1095)))
            self.add(self.cuba_map)

        self.cut(T.start("cuba"), swap, zoom=0.7, settle=0.9, sfx=None)
        self.set_head(T.word("cuba", "Կարշն"), self.headline(W_CUBA, 60), SRC_CUBA, "cuba title")
        h_at = (300, 735)
        p = pin(h_at)
        l = lab(W_HAVANA, size=36, weight=850).move_to(P(h_at[0], h_at[1] + 40))
        self.play_at(T.word("cuba", "Կուբայում"), FadeIn(p, shift=DOWN * px(30)), FadeIn(l), run_time=0.4)
        c1 = chip(W_1957, PANEL, INK, size=36, line=TEAL).move_to(P(330, 500))
        c2 = chip(W_1971, PANEL, INK, size=36, line=TEAL).move_to(P(520, 1020))
        ln1 = Line(P(300, 535), P(300, 680), stroke_color=TEAL, stroke_width=sw(5)).set_z_index(5)
        ln2 = Line(P(320, 760), P(470, 990), stroke_color=TEAL, stroke_width=sw(5)).set_z_index(5)
        self.play_at(T.word("cuba", "1957"), FadeIn(c1, shift=DOWN * px(10)), Create(ln1), run_time=0.45)
        self.play_at(T.word("cuba", "1971"), FadeIn(c2, shift=UP * px(10)), Create(ln2), run_time=0.45)
        self.cuba_parts = VGroup(p, l, c1, c2, ln1, ln2)

    # ---- 11. close: the print and the cigar; back to frame 0
    def close(self):
        T = self.T

        def swap():
            self.drop(self.cuba_map, self.cuba_parts)
            self.set_head_now(None)
            sit = Sitter(620, 720)
            sit.remove(sit.brows, sit.mouth, sit.cigar, sit.smoke)
            sit.brows_frown.set_opacity(1)
            sit.mouth_frown.set_opacity(1)
            pr = print_of(sit)
            pr.scale(0.72).move_to(P(370, 800))
            cig = Sitter(620, 720).cigar.copy().rotate(0.2).scale(1.4)
            box = rrect(640, 700, 880, 900, PANEL, INK, line_px=8, radius_px=6)
            cig.move_to(box)
            self.end_pair = VGroup(pr, VGroup(box, cig))
            self.add(self.end_pair)

        self.cut(T.start("close"), swap, zoom=1.3)
        self.set_head(T.word("close", "Չերչիլի"), two_lines(W_CLOSE1, W_CLOSE2, 66, 72, y1=212, y2=298),
                      None, "close title")
        self.play_at(T.word("close", "սիգար"), pop(self.end_pair[1], 1.12), run_time=0.6, sfx="chime")

        def to_frame0():
            self.drop(self.end_pair)
            self.set_head_now(two_lines(W_HOOK1, W_HOOK2, 72, 72, y1=210, y2=296))
            sit, cam, tg = self.studio()
            self.add(cam, sit, tg)

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6)
