"""Shazam Short (03_shorts/shazam): every song is a starry sky. A sound becomes a spectrogram, its brightest points
become stars (Wang's "constellation map"), noise adds dots and deletes a few, a transparent film of the clip's stars
slides over the song until they coincide, the database is nearly a billion seconds, so stars are joined in pairs
(fingerprints) that vote for one song and one moment; Shazam knows a recording, not a song (live playing, lip-sync).
The picture, timed from shazam/build/timeline.json (DECISIONS #42).

Every dot comes from the computed demo shazam/demo/make_demo.py (a synthetic melody, seed 509) via
shazam/build/demo.json and spectrogram.png; the picture is tagged «մոդելավորում». Facts: shazam/FACTS.md.

Colours: yellow = the song's stars, pink = your clip (phone, film, its rings and fingerprints), grey = noise, teal =
found, mint = the spectrogram's energy before it is thrown away, ink card = the night sky.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o shazam_preview scenes/shazam.py Shazam
"""
import json
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import POSES, Person  # noqa: E402

DEMO = json.loads((SHORTS / "shazam" / "build" / "demo.json").read_text(encoding="utf-8"))
SPEC_PNG = SHORTS / "shazam" / "build" / "spectrogram.png"
SEED = 509
SRC_Y = 352
WOOD = "#C98F5E"     # duduk (apricot wood), object colour
GREY_DOT = "#9A9095"

# the sky card and its data area (Remotion px)
CARD = (70, 1010, 400, 940)
DX0, DX1, DY0, DY1 = 95, 985, 420, 920
T0, T1 = DEMO["card"]
FMAX = DEMO["fmax"]
CLIP = DEMO["clip"]
BEST = DEMO["best"]
BOARD = DEMO["board"]
C = DEMO["counts"]


def cx(t: float, w0: float = T0, w1: float = T1, x0: float = DX0, x1: float = DX1) -> float:
    return x0 + (t - w0) / (w1 - w0) * (x1 - x0)


def cyf(f: float, y0: float = DY0, y1: float = DY1) -> float:
    return y1 - f / FMAX * (y1 - y0)


def key(p) -> tuple:
    return (round(p[0], 3), round(p[1], 1))


# ---------------------------------------------------------------- fading groups that hold outline-only shapes
def remember(m: Mobject) -> Mobject:
    """Store every part's fill and stroke opacity, so set_alpha can scale them (set_opacity would fill outlines)."""
    for sub in m.family_members_with_points():
        sub._op = (sub.get_fill_opacity(), sub.get_stroke_opacity())
    return m


def set_alpha(m: Mobject, a: float) -> Mobject:
    for sub in m.family_members_with_points():
        f, st = getattr(sub, "_op", (sub.get_fill_opacity(), sub.get_stroke_opacity()))
        sub.set_fill(opacity=f * a)
        sub.set_stroke(opacity=st * a)
    return m


# ---------------------------------------------------------------- small drawings
def label_src(text: str, y: float = SRC_Y) -> VGroup:
    return label(text, size=26, color=DIM, weight=650).move_to(P(540, y))


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def tag(text: str) -> VGroup:
    return pill(text, PANEL, DIM, size=24, weight=750, line=FAINT)


def hilite(m: Mobject, color: str = YELLOW) -> Rectangle:
    r = Rectangle(width=m.width + px(26), height=m.height + px(18), fill_color=color, fill_opacity=1,
                  stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return r


def sky_card(w: float = 940, h: float = 540) -> RoundedRectangle:
    return RoundedRectangle(width=px(w), height=px(h), corner_radius=px(30), fill_color=INK, fill_opacity=1,
                            stroke_color=INK, stroke_width=SW)


def star_dot(x: float, y: float, r: float = 9, color: str = YELLOW) -> Circle:
    return Circle(radius=px(r), fill_color=color, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(2)).move_to(P(x, y))


def ring(x: float, y: float, r: float = 15, color: str = PINK, w: float = 4.5) -> Circle:
    return Circle(radius=px(r), stroke_color=color, stroke_width=sw(w)).move_to(P(x, y))


def grey_dot(x: float, y: float) -> Circle:
    return Circle(radius=px(6), fill_color=GREY_DOT, fill_opacity=1, stroke_width=0).move_to(P(x, y))


def check(size: float = 50) -> VMobject:
    return check_mark(size, TEAL, size / 4.2)


def result_chip() -> VGroup:
    box = RoundedRectangle(width=px(150), height=px(70), corner_radius=px(18), fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(4))
    return VGroup(box, check(48).move_to(box))


def fingerprint(size: float = 40, color: str = PINK) -> VGroup:
    arcs = VGroup(*[Arc(radius=px(size * f / 2), start_angle=PI * 0.15, angle=PI * 1.7, stroke_color=color,
                        stroke_width=sw(3.5)) for f in (0.25, 0.5, 0.75, 1.0)])
    return arcs.rotate(PI / 2)


def fp_tag(text: str | None = None, size: float = 28) -> VGroup:
    icon_ = fingerprint(34)
    parts = VGroup(icon_) if text is None else VGroup(icon_, label(text, size, weight=850))
    parts.arrange(RIGHT, buff=px(10))
    box = RoundedRectangle(width=parts.width + px(30), height=max(parts.height, px(34)) + px(22), corner_radius=px(18),
                           fill_color=PANEL, fill_opacity=1, stroke_color=PINK, stroke_width=sw(4.5))
    return VGroup(box, parts.move_to(box))


def phone_m(w: float = 60, h: float = 110) -> VGroup:
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.2), fill_color=PINK, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    scr = RoundedRectangle(width=px(w * 0.72), height=px(h * 0.72), corner_radius=px(w * 0.08), fill_color=PANEL,
                           fill_opacity=1, stroke_width=0).move_to(body)
    return VGroup(body, scr)


def speaker_box(w: float = 90, h: float = 120) -> VGroup:
    box = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(12), fill_color=DIM, fill_opacity=1,
                           stroke_color=INK, stroke_width=SW)
    cone = VGroup(Circle(radius=px(w * 0.34), fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)),
                  Circle(radius=px(w * 0.12), fill_color=FAINT, fill_opacity=1, stroke_width=0))
    cone.move_to(box.get_center() + DOWN * px(h * 0.12))
    tw = Circle(radius=px(w * 0.1), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(box.get_top() + DOWN * px(h * 0.16))
    return VGroup(box, cone, tw)


def duduk_m(x0: float, x1: float, y: float, h: float = 46) -> VGroup:
    """An ink-outlined duduk lying along y: a wide flat reed at the left, nine finger holes, a slight bell."""
    L = x1 - x0
    body = Polygon(P(x0 + 0.12 * L, y - h * 0.42), P(x1 - 0.06 * L, y - h * 0.46), P(x1, y - h * 0.58),
                   P(x1, y + h * 0.58), P(x1 - 0.06 * L, y + h * 0.46), P(x0 + 0.12 * L, y + h * 0.42),
                   fill_color=WOOD, fill_opacity=1, stroke_color=INK, stroke_width=SW)
    body.round_corners(radius=px(8))
    reed = Polygon(P(x0, y - h * 0.3), P(x0 + 0.12 * L, y - h * 0.38), P(x0 + 0.12 * L, y + h * 0.38),
                   P(x0, y + h * 0.3), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    ring_ = Rectangle(width=px(L * 0.03), height=px(h * 0.95), fill_color=INK, fill_opacity=1,
                      stroke_width=0).move_to(P(x0 + 0.13 * L, y))
    holes = VGroup(*[Circle(radius=px(h * 0.13), fill_color=INK, fill_opacity=1, stroke_width=0)
                     .move_to(P(x0 + L * (0.3 + 0.065 * k), y)) for k in range(9)])
    g = VGroup(body, reed, ring_, holes)
    g.bell = P(x1, y)
    return g


def sound_arcs(c: np.ndarray, n: int = 3, r0: float = 34, gap: float = 22) -> VGroup:
    return VGroup(*[Arc(radius=px(r0 + gap * k), start_angle=-0.55, angle=1.1, stroke_color=INK,
                        stroke_width=sw(5)).shift(c) for k in range(n)])


def bubble(w: float = 92, h: float = 54) -> VGroup:
    box = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(18), fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(4))
    tail = Polygon(box.get_bottom() + LEFT * px(14) + UP * px(2), box.get_bottom() + LEFT * px(2) + UP * px(2),
                   box.get_bottom() + LEFT * px(22) + DOWN * px(16), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4))
    sq = VMobject(stroke_color=DIM, stroke_width=sw(4))
    xs = np.linspace(-w * 0.32, w * 0.32, 18)
    sq.set_points_smoothly([box.get_center() + np.array([px(x), px(7 * np.sin(x / 5)), 0]) for x in xs])
    return VGroup(tail, box, sq)


def squiggle(c: np.ndarray, w: float = 40) -> VMobject:
    xs = np.linspace(-w / 2, w / 2, 12)
    s = VMobject(stroke_color=GREY_DOT, stroke_width=sw(4))
    s.set_points_smoothly([c + np.array([px(x), px(6 * np.sin(x / 4)), 0]) for x in xs])
    return s


def note_glyph(h: float = 46, color: str = INK) -> VGroup:
    head = Ellipse(width=px(h * 0.42), height=px(h * 0.3), fill_color=color, fill_opacity=1, stroke_width=0).rotate(0.4)
    stem = Line(head.get_right() + DOWN * px(2), head.get_right() + UP * px(h * 0.75), stroke_color=color,
                stroke_width=sw(4))
    flag = Line(stem.get_end(), stem.get_end() + RIGHT * px(h * 0.25) + DOWN * px(h * 0.22), stroke_color=color,
                stroke_width=sw(4))
    return VGroup(head, stem, flag)


def tape_reel(r: float = 46) -> VGroup:
    reels = VGroup()
    for dx in (-r * 1.3, r * 1.3):
        c = Circle(radius=px(r), fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).shift(RIGHT * px(dx))
        hub = Circle(radius=px(r * 0.3), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(c)
        spokes = VGroup(*[Line(c.get_center(), c.get_center() + rotate_vector(UP, a) * px(r * 0.8), stroke_color=PANEL,
                               stroke_width=sw(3)) for a in (0, TAU / 3, 2 * TAU / 3)])
        reels.add(VGroup(c, spokes, hub))
    band = Line(reels[0][0].get_bottom(), reels[1][0].get_bottom(), stroke_color=INK, stroke_width=sw(6))
    return VGroup(band, reels)


def mini_dial(r: float = 30) -> VGroup:
    face = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    hand = Line(ORIGIN, UP * px(r * 0.75), stroke_color=PINK, stroke_width=sw(5))
    return VGroup(face, hand)


# ---------------------------------------------------------------- people (poses and props added here, not in characters.py)
POSE_PHONE = dict(POSES["stand"], ra=2.2, re=-0.25)            # the phone held up toward the wall speaker
POSE_DUDUK = dict(POSES["stand"], ra=0.90, re=-1.45, la=-0.32, le=-1.50, tilt=0.06)  # both hands on the duduk


class Cast(Person):
    """Person with two extra props: a pink phone in the viewer's-right hand, and a duduk at the mouth."""

    def __init__(self, *args, pose="stand", **kw):
        named = pose if isinstance(pose, str) else "stand"
        super().__init__(*args, pose=named, **kw)
        if not isinstance(pose, str):  # a pose dict defined in this scene file
            self.pose = dict(pose)
            self.refresh()

    def _prop(self, name: str, j: dict) -> VGroup:
        k, a = self.k, self.prop_alpha[name]
        if name == "phone":
            hand = j["r_hand"]
            c = hand + np.array([4.0, 30.0])
            body = Polygon(*[self._P(c + np.array(v)) for v in ((-20, -36), (20, -36), (20, 36), (-20, 36))],
                           fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            body.round_corners(radius=px(7 * k))
            scr = Polygon(*[self._P(c + np.array(v)) for v in ((-13, -24), (13, -24), (13, 26), (-13, 26))],
                          fill_color=PANEL, fill_opacity=1, stroke_width=0)
            g = VGroup(body, scr)
        elif name == "duduk":
            hc, ha = j["head"], j["head_axis"]
            mouth = hc - ha * 26
            d = np.array([0.42, -0.91])
            pts = [mouth, mouth + d * 175]
            shaft = VMobject(stroke_color=INK, stroke_width=sw(22 * k))
            shaft.set_points_as_corners([self._P(q) for q in pts])
            wood = VMobject(stroke_color=WOOD, stroke_width=sw(15 * k))
            wood.set_points_as_corners([self._P(mouth + d * 14), self._P(mouth + d * 170)])
            holes = VGroup(*[Circle(radius=px(2.6 * k), fill_color=INK, fill_opacity=1, stroke_width=0)
                             .move_to(self._P(mouth + d * (60 + 12 * i))) for i in range(8)])
            bell = Circle(radius=px(13 * k), fill_color=WOOD, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(4 * k)).move_to(self._P(mouth + d * 178))
            g = VGroup(shaft, wood, bell, holes)
        else:
            return super()._prop(name, j)
        if a < 1:
            for sub in g.family_members_with_points():
                if sub.get_fill_opacity() > 0:
                    sub.set_fill(opacity=sub.get_fill_opacity() * a)
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(opacity=sub.get_stroke_opacity() * a)
        return g


# ---------------------------------------------------------------- data on the card
STARS = [tuple(s) for s in DEMO["stars"]]
LOST = {key(s) for s in DEMO["lost"]}
HIT = {key(s) for s in DEMO["clip_hit"]}


def _constellation(n: int = 6) -> list[int]:
    """Six stars joined into a figure: stars of 41-47 s in time order, each at a clearly different pitch."""
    out = []
    for i, (t, f) in enumerate(STARS):
        if 41.0 <= t <= 47.5 and (not out or abs(f - STARS[out[-1]][1]) > 160) and                 (not out or t - STARS[out[-1]][0] > 0.3):
            out.append(i)
    return out[:n]


CONSTELLATION = _constellation()


class Shazam(ShortScene):
    SHORT = "shazam"

    # ---------------------------------------------------------------- shared pieces
    def make_stars(self, color: str = YELLOW) -> VGroup:
        g = VGroup()
        for t, f in STARS:
            d = star_dot(cx(t), cyf(f), color=color)
            d.tf = (t, f)
            g.add(d)
        return g

    def make_cafe(self) -> dict:
        c = {}
        c["person"] = Cast(height_px=218, outfit="casual", props=("phone",), pose=POSE_PHONE, face="smile",
                           z=0.5).place(P(200, 1166))
        c["table"] = VGroup(Rectangle(width=px(150), height=px(14), fill_color=WOOD, fill_opacity=1, stroke_color=INK,
                                      stroke_width=sw(4)).move_to(P(380, 1092)),
                            Line(P(380, 1099), P(380, 1166), stroke_color=INK, stroke_width=sw(7)))
        cup = VGroup(RoundedRectangle(width=px(36), height=px(34), corner_radius=px(6), fill_color=PANEL, fill_opacity=1,
                                      stroke_color=INK, stroke_width=sw(4)),
                     Arc(radius=px(10), start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(4)).shift(RIGHT * px(20)))
        c["cup"] = cup.move_to(P(380, 1068))
        heads = VGroup()
        for x, col in ((580, MINT), (720, PINK)):
            heads.add(VGroup(RoundedRectangle(width=px(64), height=px(70), corner_radius=px(24), fill_color=col,
                                              fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(P(x, 1132)),
                             Circle(radius=px(24), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                                    stroke_width=sw(4)).move_to(P(x, 1078))))
        c["heads"] = heads
        c["ntable"] = Rectangle(width=px(220), height=px(12), fill_color=WOOD, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(4)).move_to(P(650, 1150))
        c["bubbles"] = VGroup(bubble().move_to(P(560, 1004)), bubble().flip(UP).move_to(P(745, 1004)))
        c["bubbles"][1].flip(UP)
        c["speaker"] = speaker_box().move_to(P(935, 1040))
        return c

    def cafe_group(self, c: dict, person: bool = True) -> VGroup:
        g = VGroup(c["table"], c["cup"], c["heads"], c["ntable"], c["bubbles"], c["speaker"])
        if person:
            g.add(c["person"])
        return g

    def hook_frame(self) -> dict:
        h = {}
        h["t1"] = label("Ամեն երգ", 84, weight=900).move_to(P(540, 230))
        h["t2"] = label("աստղային երկինք է", 84, weight=900).move_to(P(540, 322))
        h["hl"] = hilite(h["t2"])
        h["card"] = sky_card().move_to(P(540, 670))
        h["stars"] = self.make_stars()
        h.update(self.make_cafe())
        return h

    def phone_point(self) -> np.ndarray:
        return self.cafe["person"].hand_point("r") + UP * px(14)

    # ---------------------------------------------------------------- hook
    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h, self.cafe = h, h
        self.card, self.stars = h["card"], h["stars"]
        self.add(h["hl"], h["t1"], h["t2"], h["card"], h["stars"], self.cafe_group(h))
        self.wait(1 / config.frame_rate)
        h["person"].idle()
        order = sorted(self.stars, key=lambda d: d.get_x())
        self.play_at(T.word("hook", "աստղային"), LaggedStart(*[d.animate(rate_func=there_and_back).scale(1.7)
                                                               for d in order], lag_ratio=0.03), run_time=0.9)
        # a few seconds: a ring timer sweeps around the phone
        pp = self.phone_point()
        timer = Arc(radius=px(62), start_angle=PI / 2, angle=-TAU, stroke_color=YELLOW, stroke_width=sw(8)).move_to(pp)
        self.play_at(T.word("hook", "մի"), Create(timer), run_time=1.0, rate_func=rate_functions.linear)
        # a noisy cafe: the bubbles shake, squiggles drift toward the phone
        sq = VGroup(*[squiggle(h["bubbles"][i % 2].get_center() + UP * px(10 * i)) for i in range(4)])
        self.play_at(T.word("hook", "աղմկոտ"), Wiggle(h["bubbles"], scale_value=1.08, n_wiggles=4),
                     LaggedStart(*[s.animate.move_to(pp + RIGHT * px(40 + 10 * i)).set_stroke(opacity=0)
                                   for i, s in enumerate(sq)], lag_ratio=0.2), FadeOut(timer), run_time=1.0)
        self.remove(*sq)
        # found: the result chip pops out of the phone
        chip = result_chip().move_to(pp + UP * px(110) + RIGHT * px(40))
        self.play_at(T.word("hook", "գտնում"), FadeIn(chip, scale=0.4, shift=UP * px(30)), run_time=0.4,
                     rate_func=rate_functions.ease_out_back, sfx="ding", sfx_when="end")
        self.chip = chip
        # among millions: the card slides back into a fanned deck of cards and comes forward again
        sky = VGroup(self.card, self.stars)
        deck = VGroup()
        rng = np.random.default_rng(SEED)
        for i in range(11):
            d = VGroup(sky_card(), VGroup(*[Circle(radius=px(9), fill_color=YELLOW, fill_opacity=0.6, stroke_width=0)
                                            .move_to(P(rng.uniform(100, 980), rng.uniform(430, 910)))
                                            for _ in range(30)]))
            d.scale(0.42).move_to(P(540 + (i - 5) * 70, 690 - abs(i - 5) * 6)).rotate((i - 5) * 4 * DEGREES)
            deck.add(d)
        deck.set_z_index(-1)
        sky.save_state()
        self.play_at(T.word("hook", "միլիոնավորների"), sky.animate.scale(0.42).move_to(P(540, 676)),
                     LaggedStart(*[FadeIn(d, scale=0.7) for d in deck], lag_ratio=0.05), run_time=0.55)
        self.play(sky.animate.restore(), FadeOut(deck), run_time=0.55)

    # ---------------------------------------------------------------- picture: a sound drawn as a spectrogram
    def picture(self):
        T = self.T
        h = self.h
        cam = self.camera.frame
        cam.save_state()
        quick = lambda t: min(1.0, t / 0.35)  # noqa: E731
        near = remember(VGroup(h["table"], h["cup"], h["heads"], h["ntable"], h["bubbles"], self.chip))
        dud = duduk_m(190, 890, 1050)
        self.tag_model = tag("մոդելավորում").move_to(P(905, 372))
        # push into the wall speaker (aimed so nothing reaches the caption band)
        self.play_at(T.start("picture") + 0.03,
                     cam.animate(rate_func=rate_functions.ease_in_sine).scale(0.45).move_to(P(905, 1190)),
                     UpdateFromAlphaFunc(near, lambda m, a: set_alpha(m, 1 - quick(a))),
                     h["person"].fade_to(0, rate_func=quick), FadeOut(VGroup(h["t1"], h["t2"], h["hl"]), rate_func=quick),
                     self.stars.animate(rate_func=quick).shift(RIGHT * px(300)).set_opacity(0),
                     run_time=0.55, sfx="whoosh", sfx_when="end")
        h["person"].clear_updaters()
        self.remove(near, h["person"], self.stars)
        self.play(cam.animate(rate_func=rate_functions.ease_out_sine).restore(), FadeOut(h["speaker"], run_time=0.2),
                  FadeIn(dud), FadeIn(self.tag_model), run_time=0.55)
        self.dud = dud
        # the playhead paints the spectrogram, column by column
        img = ImageMobject(str(SPEC_PNG))
        img.stretch_to_fit_width(px(DX1 - DX0)).stretch_to_fit_height(px(DY1 - DY0)).move_to(P(540, 670))
        head_x = ValueTracker(DX0)
        cover = always_redraw(lambda: Rectangle(width=px(max(1.0, DX1 + 4 - head_x.get_value())), height=px(DY1 - DY0 + 8),
                                                fill_color=INK, fill_opacity=1, stroke_width=0)
                              .move_to(P((head_x.get_value() + DX1 + 4) / 2, 670)))
        playhead = always_redraw(lambda: Line(P(head_x.get_value(), DY0 - 6), P(head_x.get_value(), DY1 + 6),
                                              stroke_color=PANEL, stroke_width=sw(4)))
        arcs_t = ValueTracker(0.0)
        swell = ValueTracker(1.0)
        arcs = always_redraw(lambda: VGroup(*[a.set_stroke(opacity=0.25 + 0.75 * (0.5 + 0.5 * np.sin(arcs_t.get_value() * 7 - i)))
                                             for i, a in enumerate(sound_arcs(dud.bell + RIGHT * px(10),
                                                                              r0=34 * swell.get_value(),
                                                                              gap=22 * swell.get_value()))]))
        self.add(img, cover, playhead, arcs, arcs_t)
        arcs_t.add_updater(lambda m, dt: m.increment_value(dt))
        self.at(T.word("picture", "նկարել"))
        speed = (DX1 - DX0) / 5.0  # px per second: the whole card in 5 s
        head_x.add_updater(lambda m, dt: m.set_value(min(DX1, m.get_value() + speed * dt)))
        self.add(head_x)
        self.img = img
        # labels on their words (the sweep runs under the first ones, so they are timed by hand here)
        arrow_t = Arrow(P(DX0, 962), P(DX1, 962), buff=0, stroke_color=INK, stroke_width=sw(6), tip_length=px(24),
                        max_tip_length_to_length_ratio=0.1)
        lab_t = label("ժամանակ", 30, color=DIM, weight=850).move_to(P(890, 992))
        self.arrow_t, self.lab_t = arrow_t, lab_t
        self.play_at(T.word("picture", "Ձախից"), GrowArrow(arrow_t), FadeIn(lab_t), run_time=0.5)
        v_arrow = Arrow(P(108, DY1 - 10), P(108, DY0 + 10), buff=0, stroke_color=PANEL, stroke_width=sw(6),
                        tip_length=px(24), max_tip_length_to_length_ratio=0.1)
        low = label("ցածր", 30, color=PANEL, weight=900).move_to(P(170, DY1 - 18))
        high = label("բարձր", 30, color=PANEL, weight=900).move_to(P(178, DY0 + 18))
        low_band = Rectangle(width=px(DX1 - DX0), height=px(70), fill_color=YELLOW, fill_opacity=0.22,
                             stroke_width=0).move_to(P(540, DY1 - 40))
        high_band = low_band.copy().move_to(P(540, DY0 + 40))
        self.play_at(T.word("picture", "ցածր"), GrowArrow(v_arrow), FadeIn(low, shift=UP * px(10)), FadeIn(low_band),
                     run_time=0.5)
        self.play(FadeOut(low_band), run_time=0.4)
        self.play_at(T.word("picture", "բարձրերը"), FadeIn(high, shift=DOWN * px(10)), FadeIn(high_band), run_time=0.5)
        self.play(FadeOut(high_band), run_time=0.4)
        head_x.clear_updaters()
        self.remove(cover, playhead, head_x)
        # strong sounds leave brighter traces: the arcs swell, the brightest spot glows
        mid = STARS[len(STARS) // 2]
        bright = Circle(radius=px(26), stroke_color=YELLOW, stroke_width=sw(6)).move_to(P(cx(mid[0]), cyf(mid[1])))
        self.play_at(T.word("picture", "ուժեղ"), swell.animate(rate_func=there_and_back).set_value(1.45), Create(bright),
                     run_time=0.6)
        self.play(Indicate(bright, color=YELLOW, scale_factor=1.4), run_time=0.7)
        self.play(FadeOut(bright), run_time=0.3)
        self.play_at(T.word("picture", "դուդուկի"), dud.animate(rate_func=there_and_back).shift(UP * px(18)),
                     run_time=0.6)
        word = label("սպեկտրոգրամ", 44, color=PANEL, weight=900).move_to(P(700, 458))
        word_bg = RoundedRectangle(width=word.width + px(30), height=word.height + px(22), corner_radius=px(14),
                                   fill_color=INK, fill_opacity=0.85, stroke_color=PANEL, stroke_width=sw(3)).move_to(word)
        self.play_at(T.word("picture", "սպեկտրոգրամ"), FadeIn(VGroup(word_bg, word), scale=0.6), run_time=0.45,
                     rate_func=rate_functions.ease_out_back)
        self.pic = dict(arcs=arcs, arcs_t=arcs_t, v_arrow=v_arrow, low=low, high=high, word=VGroup(word_bg, word))

    # ---------------------------------------------------------------- stars: keep only the brightest points
    def stars_beat(self):
        T = self.T
        p = self.pic
        cam = self.camera.frame
        rings = VGroup(*[Circle(radius=px(15), stroke_color=YELLOW, stroke_width=sw(5)).move_to(d) for d in self.stars])
        order = sorted(range(len(rings)), key=lambda i: rings[i].get_x())
        # a slow push-in over the whole beat (about the frame's middle, so the card's bottom stays up)
        s_tr = ValueTracker(1.0)
        cam.add_updater(lambda m: m.scale_to_fit_width(config.frame_width * s_tr.get_value()).move_to(P(540, 960)))
        s_tr.add_updater(lambda m, dt: m.set_value(max(0.92, m.get_value() - dt * 0.08 / 11.0)))
        self.add(s_tr)
        self.play_at(T.word("stars", "ամենավառ"), LaggedStart(*[Create(rings[i]) for i in order], lag_ratio=0.04),
                     FadeOut(VGroup(p["word"], p["low"], p["high"], p["v_arrow"])), run_time=1.2)
        # the rest drains out like sand; the ringed points become equal stars
        for d in self.stars:
            d.set_opacity(1)
            d.shift(LEFT * px(300))
        self.stars.set_opacity(0)
        self.play_at(T.word("stars", "դեն"), self.img.animate.shift(DOWN * px(160)).stretch(0.25, 1).set_opacity(0),
                     FadeOut(VGroup(self.arrow_t, self.lab_t)), run_time=0.8, rate_func=rate_functions.ease_in_quad)
        self.remove(self.img)
        self.stars.set_opacity(1)
        self.play(*[Transform(rings[i], self.stars[i]) for i in range(len(rings))], run_time=0.5)
        self.remove(*rings)
        self.add(self.stars)
        # a starry sky: twinkle, and six stars joined into a figure
        lines = VGroup(*[Line(self.stars[a].get_center(), self.stars[b].get_center(), stroke_color=PANEL,
                              stroke_width=sw(3)) for a, b in zip(CONSTELLATION, CONSTELLATION[1:])])
        lines.set_z_index(-0.5)
        self.card.set_z_index(-1)
        order = sorted(self.stars, key=lambda d: d.get_x())
        self.play_at(T.word("stars", "աստղային"), LaggedStart(*[d.animate(rate_func=there_and_back).scale(1.6)
                                                                for d in order], lag_ratio=0.03),
                     LaggedStart(*[Create(l) for l in lines], lag_ratio=0.3), run_time=1.2)
        src = label_src("Avery Wang, 2003")
        self.play_at(T.word("stars", "համաստեղությունների"), lines.animate.set_stroke(opacity=0.3), FadeIn(src),
                     run_time=0.6)
        self.lines, self.src = lines, src
        self.s_tr = s_tr

    # ---------------------------------------------------------------- noise: extra dots, a few stars lost
    def noise(self):
        T = self.T
        h = self.h
        cam = self.camera.frame
        self.s_tr.clear_updaters()
        cafe = self.cafe_group(h, person=False)
        set_alpha(cafe, 1.0)
        cafe.shift(RIGHT * px(1100))
        h["person"].alpha = 0.0
        h["person"].refresh()
        self.add(cafe, h["person"])
        self.play_at(T.start("noise") + 0.03, self.s_tr.animate.set_value(1.0), cafe.animate.shift(LEFT * px(1100)),
                     self.dud.animate.shift(LEFT * px(1100)), h["person"].fade_to(1.0), FadeOut(self.pic["arcs"]),
                     run_time=0.8, rate_func=rate_functions.ease_in_out_sine)
        cam.clear_updaters()
        cam.restore()
        self.remove(self.dud, self.pic["arcs_t"], self.pic["arcs"])
        h["person"].idle()
        # chatter: scribbles fly from the bubbles into the card and leave grey dots
        chatter = VGroup(*[grey_dot(cx(t), cyf(f)) for t, f in DEMO["chatter"]])
        cup_dots = VGroup(*[grey_dot(cx(t), cyf(f)) for t, f in DEMO["cup"]])
        fly = VGroup(*[squiggle(h["bubbles"][i % 2].get_center(), 34) for i in range(len(chatter))])
        self.play_at(T.word("noise", "խոսակցությունները"),
                     LaggedStart(*[Succession(m.animate(run_time=0.5).move_to(d).set_stroke(opacity=0.2),
                                              FadeIn(d, scale=0.3, run_time=0.15)) for m, d in zip(fly, chatter)],
                                 lag_ratio=0.05), run_time=1.2)
        self.remove(*fly)
        self.add(chatter)
        # the cups clink
        self.play_at(T.word("noise", "բաժակների"), h["cup"].animate(rate_func=there_and_back).shift(UP * px(16)),
                     Flash(h["cup"].get_top(), color=INK, line_length=px(14), flash_radius=px(26)), run_time=0.4)
        self.play(LaggedStart(*[FadeIn(d, scale=0.3) for d in cup_dots], lag_ratio=0.15), run_time=0.6)
        # the phone's little microphone: the card shivers
        sky = VGroup(self.card, self.stars, self.lines, chatter, cup_dots)
        self.play_at(T.word("noise", "խոսափողը"), Wiggle(sky, scale_value=1.0, rotation_angle=0.004 * TAU, n_wiggles=5),
                     run_time=0.5)
        # a few stars are deleted: dashed ghosts where they were
        lost = [d for d in self.stars if key(d.tf) in LOST]
        ghosts = VGroup(*[DashedVMobject(Circle(radius=px(11), stroke_color=PANEL, stroke_width=sw(2.5)), num_dashes=8)
                          .move_to(d) for d in lost])
        self.play_at(T.word("noise", "ջնջում"), *[d.animate.scale(0.05).set_opacity(0) for d in lost],
                     LaggedStart(*[Create(g) for g in ghosts], lag_ratio=0.08), run_time=0.8)
        # the rest are in place: they pulse, the figure redraws through the survivors
        kept = [d for d in self.stars if key(d.tf) not in LOST]
        idx = [i for i in CONSTELLATION if key(self.stars[i].tf) not in LOST]
        new_lines = VGroup(*[Line(self.stars[a].get_center(), self.stars[b].get_center(), stroke_color=PANEL,
                                  stroke_width=sw(3)) for a, b in zip(idx, idx[1:])]).set_z_index(-0.5)
        self.play_at(T.word("noise", "Բայց"), LaggedStart(*[d.animate(rate_func=there_and_back).scale(1.5) for d in kept],
                                                         lag_ratio=0.02),
                     FadeOut(self.lines), LaggedStart(*[Create(l) for l in new_lines], lag_ratio=0.2),
                     chatter.animate.set_opacity(0.6), cup_dots.animate.set_opacity(0.6), run_time=1.2)
        self.lines = new_lines
        self.noise_stuff = dict(chatter=chatter, cup=cup_dots, ghosts=ghosts, lost=lost)

    # ---------------------------------------------------------------- search: the film, and nearly a billion seconds
    def make_film(self) -> VGroup:
        x0, x1 = cx(CLIP[0]), cx(CLIP[1])
        box = RoundedRectangle(width=px(x1 - x0 + 18), height=px(DY1 - DY0 + 24), corner_radius=px(16),
                               fill_color=PANEL, fill_opacity=0.25, stroke_color=PINK, stroke_width=sw(5))
        box.move_to(P((x0 + x1) / 2, 670))
        rings_ = VGroup(*[ring(cx(t), cyf(f)) for t, f in DEMO["clip_rings"]])
        greys = VGroup(*[grey_dot(cx(t), cyf(f)) for t, f in DEMO["clip_grey"]])
        f = VGroup(box, greys, rings_)
        f.home = box.get_center()
        return f

    def search(self):
        T = self.T
        h = self.h
        ns = self.noise_stuff
        film = self.make_film()
        # the clip's slice lifts off as a transparent film; the card goes back to the clean song
        self.play_at(T.word("search", "թափանցիկ"), FadeIn(film, scale=1.04), run_time=0.5)
        pp = self.phone_point()
        film.save_state()
        self.play(film.animate.scale(0.3).move_to(pp + UP * px(110) + RIGHT * px(50)),
                  *[d.animate.scale(20).set_opacity(1) for d in ns["lost"]], FadeOut(ns["ghosts"]),
                  FadeOut(ns["chatter"]), FadeOut(ns["cup"]), FadeOut(self.lines), run_time=0.8,
                  rate_func=rate_functions.ease_in_out_sine)
        # slide it over the song's stars until they coincide
        x_left = DX0 + (cx(CLIP[1]) - cx(CLIP[0])) / 2 + 4
        self.play_at(T.word("search", "Սահեցնում"), film.animate.restore().rotate(4 * DEGREES).move_to(P(x_left, 670)),
                     run_time=0.6)
        true_x = film.home[0] * PX + 540
        self.play(film.animate.move_to(P(true_x - 30, 670)), run_time=max(0.5, T.word("search", "ճիշտ") - self.now),
                  rate_func=rate_functions.linear)
        self.play(film.animate.rotate(-4 * DEGREES).move_to(P(true_x, 670)), run_time=0.6,
                  rate_func=rate_functions.ease_out_cubic)
        hits = [d for d in self.stars if key(d.tf) in HIT]
        self.play_at(T.word("search", "համընկնում"), *[d.animate(rate_func=there_and_back).set_fill(PANEL).scale(1.5)
                                                       for d in hits],
                     *[r.animate(rate_func=there_and_back).set_stroke(PANEL) for r in film[2]], run_time=0.6)
        self.play(film.animate.shift(UP * px(40)).set_opacity(0), run_time=0.4)
        self.remove(film)
        # nearly a billion seconds: zoom far out, the card is one tile of a wall
        cam = self.camera.frame
        cam.save_state()
        S, CY = 3.2, 245
        wall = VGroup()
        walls = DEMO["wall"]
        k = 0
        for row in range(5):
            for col in range(-2, 3):
                if row == 0 and col == 0:
                    continue
                c = P(540 + 1000 * col, 670 - 580 * row)
                tile = VGroup(sky_card().move_to(c))
                for t, f in walls[k % len(walls)]:
                    tile.add(Circle(radius=px(12), fill_color=YELLOW, fill_opacity=1, stroke_width=0)
                             .move_to(c + np.array([px(cx(t + T0) - 540), px(670 - cyf(f)), 0.0])))
                k += 1
                wall.add(tile)
        wall.set_z_index(-2)
        self.add(wall)
        quick = lambda t: min(1.0, t / 0.3)  # noqa: E731
        bottom = remember(VGroup(h["table"], h["cup"], h["heads"], h["ntable"], h["bubbles"], h["speaker"]))
        self.play_at(T.word("search", "Բայց"), cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(S)
                     .move_to(P(540, CY)), UpdateFromAlphaFunc(bottom, lambda m, a: set_alpha(m, 1 - quick(a))),
                     h["person"].fade_to(0, rate_func=quick), FadeOut(self.src, rate_func=quick),
                     FadeOut(self.tag_model, rate_func=quick), run_time=1.2, sfx="whoosh", sfx_when="mid")
        h["person"].clear_updaters()
        self.remove(bottom, h["person"])

        def world(sx, sy):  # a screen point while zoomed out
            return P(540 + (sx - 540) * S, CY + (sy - 960) * S)

        cnt_v = ValueTracker(0.0)

        def counter():
            n = int(round(cnt_v.get_value()))
            s = f"{n:,}".replace(",", " ")
            g = label(f"մոտ {s} վայրկյան", 56, weight=900).scale(S)
            bg = RoundedRectangle(width=g.width + px(40 * S), height=g.height + px(26 * S), corner_radius=px(18 * S),
                                  fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
            return VGroup(bg, g.move_to(bg)).move_to(world(540, 205))

        cnt = always_redraw(counter)
        src2 = label("Wang, 2003՝ ավելի քան 1,8 միլիոն երգ", 26, color=DIM, weight=650).scale(S).move_to(world(540, 272))
        src2_bg = BackgroundRectangle(src2, color=BG, fill_opacity=1, buff=px(8 * S))
        self.add(cnt)
        self.play(FadeIn(src2_bg), FadeIn(src2), run_time=0.3)
        self.play(cnt_v.animate.set_value(1e9), run_time=max(1.0, T.word("search", "միլիարդ", end=True) - self.now),
                  rate_func=rate_functions.ease_out_cubic)
        self.sfx("ding")
        # trying everywhere: the tiny film hops along the top row
        row_y = 670 - 580 * 4
        tf = self.make_film().move_to(P(-1250, row_y))
        dial = mini_dial(30).scale(S * 0.6).next_to(tf, UP, buff=px(20))
        hand = dial[1]
        self.play_at(T.word("search", "Ամեն"), FadeIn(tf), FadeIn(dial), run_time=0.3)
        for i in range(4):
            tgt = P(-1250 + 330 * (i + 1), row_y)
            self.play(tf.animate.move_to(tgt), dial.animate.move_to(tgt + UP * px(330)),
                      Rotate(hand, angle=-PI, about_point=dial[0].get_center()), run_time=0.27,
                      rate_func=rate_functions.ease_in_out_sine)
        self.search_stuff = VGroup(wall, cnt, src2, src2_bg, tf, dial)
        self.S, self.CY = S, CY

    # ---------------------------------------------------------------- pairs: fingerprints
    def pairs(self):
        T = self.T
        cam = self.camera.frame
        stars = self.stars
        # choose seven stars: a window starting at an anchor with four targets
        pairs_ = DEMO["pairs"]
        best = None
        for i, (t, f) in enumerate(STARS):
            tg = [p for p in pairs_ if abs(p["t"] - t) < 1e-6 and abs(p["f1"] - f) < 0.05]
            w = [j for j, (tt, _) in enumerate(STARS) if t - 0.05 <= tt <= t + 2.4]
            if len(tg) == 4 and 6 <= len(w) <= 8 and 42 <= t <= 54:
                best = (i, w, tg)
                break
        ai, win, targets = best
        w0, w1 = STARS[ai][0] - 0.25, STARS[ai][0] + 2.5
        xm = lambda t: cx(t, w0, w1)  # noqa: E731
        others = [stars[j] for j in range(len(stars)) if j not in win]
        self.play_at(T.start("pairs") + 0.03, cam.animate(rate_func=rate_functions.ease_in_out_sine).restore(),
                     FadeOut(self.search_stuff),
                     *[stars[j].animate.move_to(P(xm(STARS[j][0]), cyf(STARS[j][1]))).scale(1.4) for j in win],
                     *[d.animate.set_opacity(0) for d in others], run_time=1.1, sfx="whoosh", sfx_when="mid")
        self.remove(self.search_stuff)
        anchor = stars[ai]
        a_ring = Circle(radius=px(22), stroke_color=PINK, stroke_width=sw(6)).move_to(anchor)
        zone = DashedVMobject(Rectangle(width=px(xm(STARS[ai][0] + 1.5) - xm(STARS[ai][0] + 0.2)),
                                        height=px(DY1 - DY0), stroke_color=PANEL, stroke_width=sw(3)), num_dashes=40)
        zone.move_to(P((xm(STARS[ai][0] + 0.2) + xm(STARS[ai][0] + 1.5)) / 2, 670))
        self.play_at(T.word("pairs", "զույգ-զույգ"), Create(a_ring), Create(zone), run_time=0.4)
        fan = VGroup()
        for n, p in enumerate(targets):
            tgt = stars[p["target"]]
            ln = Line(anchor.get_center(), tgt.get_center(), stroke_color=PINK, stroke_width=sw(5))
            ln.set_z_index(-0.5)
            fan.add(ln)
            self.play(Create(ln), run_time=0.26)
            self.sfx(f"pluck{n + 1}", at=self.now - 0.13)
        # the other anchors fan out too, fast and silent
        rest = VGroup()
        for j in win:
            if j == ai:
                continue
            for p in pairs_:
                if abs(p["t"] - STARS[j][0]) < 1e-6 and STARS[j][1] == p["f1"] and p["target"] in win:
                    l2 = Line(stars[j].get_center(), stars[p["target"]].get_center(), stroke_color=PINK,
                              stroke_width=sw(3), stroke_opacity=0.8).set_z_index(-0.5)
                    rest.add(l2)
        self.play(LaggedStart(*[Create(l) for l in rest], lag_ratio=0.05), FadeOut(zone), run_time=0.6)
        # three numbers: the first pitch, the second, the time between
        pick = targets[1]
        s1, s2 = anchor, stars[pick["target"]]
        self.play_at(T.word("pairs", "երեք"), rest.animate.set_stroke(opacity=0.15),
                     *[l.animate.set_stroke(opacity=0.15) for l in fan if l is not fan[1]], run_time=0.5)
        lead1 = DashedLine(s1.get_center(), np.array([P(DX0 + 6, 0)[0], s1.get_center()[1], 0]), stroke_color=PANEL,
                           stroke_width=sw(3), dash_length=px(10))
        lead2 = DashedLine(s2.get_center(), np.array([P(DX0 + 6, 0)[0], s2.get_center()[1], 0]), stroke_color=PANEL,
                           stroke_width=sw(3), dash_length=px(10))
        chip1 = pill("ձայն 1", PINK, PANEL, 28, 900, PANEL).next_to(lead1.get_end(), RIGHT, buff=px(6))
        chip1.shift(UP * px(28))
        chip2 = pill("ձայն 2", PINK, PANEL, 28, 900, PANEL).next_to(lead2.get_end(), RIGHT, buff=px(6))
        chip2.shift(UP * px(28))
        self.play_at(T.word("pairs", "առաջին"), Create(lead1), FadeIn(chip1, scale=0.7), run_time=0.5)
        self.play_at(T.word("pairs", "երկրորդինը"), Create(lead2), FadeIn(chip2, scale=0.7), run_time=0.5)
        yb = 960 - min(s1.get_center()[1], s2.get_center()[1]) * PX + 40
        br = VGroup(Line(np.array([s1.get_x(), P(0, yb)[1], 0]), np.array([s2.get_x(), P(0, yb)[1], 0]),
                         stroke_color=PANEL, stroke_width=sw(4)),
                    Line(np.array([s1.get_x(), P(0, yb - 12)[1], 0]), np.array([s1.get_x(), P(0, yb + 12)[1], 0]),
                         stroke_color=PANEL, stroke_width=sw(4)),
                    Line(np.array([s2.get_x(), P(0, yb - 12)[1], 0]), np.array([s2.get_x(), P(0, yb + 12)[1], 0]),
                         stroke_color=PANEL, stroke_width=sw(4)))
        chip3 = pill("ժամանակ", PINK, PANEL, 28, 900, PANEL).next_to(br, DOWN, buff=px(10))
        self.play_at(T.word("pairs", "ժամանակը"), Create(br), FadeIn(chip3, scale=0.7), run_time=0.5)
        nums = f"{pick['f1']:.0f} · {pick['f2']:.0f} · {pick['dt']:.2f}".replace(".", ",")
        tg_ = fp_tag(nums, 32).move_to(P(300, 238))
        self.play(*[c.animate.move_to(tg_.get_center()).scale(0.5).set_opacity(0) for c in (chip1, chip2, chip3)],
                  FadeIn(tg_, scale=0.6), FadeOut(VGroup(lead1, lead2, br)), run_time=0.6)
        # one star is in thousands of songs: three ghost cards with a star at the same height
        ghosts = VGroup()
        rel = (cyf(STARS[ai][1]) - DY0) / (DY1 - DY0)  # the same height on every card
        gy = 212 + 116 * rel
        for i in range(3):
            gx = 640 + 165 * i
            gc = VGroup(sky_card(156, 124).move_to(P(gx, 270)),
                        star_dot(gx - 40 + 35 * i, gy, 11))
            ghosts.add(gc)
        ghosts.add(DashedLine(P(560, gy), P(1020, gy), stroke_color=YELLOW, stroke_width=sw(3), dash_length=px(10)))
        self.play_at(T.word("pairs", "հազարավոր"), LaggedStart(*[FadeIn(g, shift=LEFT * px(30)) for g in ghosts],
                                                              lag_ratio=0.25), run_time=0.8)
        # a pair is about a million times rarer
        tick_v = ValueTracker(1.0)
        ticker = always_redraw(lambda: label("×" + f"{int(round(tick_v.get_value())):,}".replace(",", " "), 40,
                                             color=PINK, weight=900).move_to(P(300, 318)))
        ex_note = label("օրինակ՝ Wang, 2003", 24, color=DIM, weight=650).move_to(P(300, 362))
        self.add(ticker)
        self.play_at(T.word("pairs", "միլիոն"), tick_v.animate.set_value(1e6), FadeIn(ex_note), run_time=0.8,
                     rate_func=rate_functions.ease_in_expo, sfx="ding", sfx_when="end")
        # the song's fingerprints: back to the whole card, and into the ledger
        self.play_at(T.word("pairs", "մատնահետքերն"), *[stars[j].animate.move_to(P(cx(STARS[j][0]), cyf(STARS[j][1]))).scale(1 / 1.4)
                                                       for j in win],
                     *[d.animate.set_opacity(1) for d in others], FadeOut(VGroup(fan, rest, a_ring, ghosts)),
                     run_time=0.8)
        all_pairs = VGroup(*[Line(P(cx(p["t"]), cyf(p["f1"])), P(cx(STARS[p["target"]][0]), cyf(p["f2"])),
                                  stroke_color=PINK, stroke_width=sw(2.5), stroke_opacity=0.55).set_z_index(-0.5)
                             for p in pairs_])
        self.play(LaggedStart(*[Create(l) for l in all_pairs], lag_ratio=0.01), run_time=0.8)
        ledger = self.make_ledger()
        mini = VGroup(*[fp_tag(None).scale(0.55).move_to(l.get_center()) for l in all_pairs[::6]])
        self.play_at(T.word("pairs", "նախապես"), FadeIn(ledger, shift=UP * px(20)),
                     LaggedStart(*[m.animate.move_to(P(560, 1110)).scale(0.6).set_opacity(0) for m in mini],
                                 lag_ratio=0.06), all_pairs.animate.set_stroke(opacity=0.12), run_time=1.4)
        self.remove(mini)
        self.ledger = ledger
        self.pairs_stuff = VGroup(all_pairs, tg_, ticker, ex_note)

    def make_ledger(self) -> VGroup:
        x0, x1 = 400, 1010
        box = RoundedRectangle(width=px(x1 - x0), height=px(196), corner_radius=px(20), fill_color=PANEL, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(5)).move_to(P((x0 + x1) / 2, 1070))
        head = VGroup(label("մատնահետք", 24, color=DIM, weight=750).move_to(P(570, 994)),
                      label("երգ", 24, color=DIM, weight=750).move_to(P(820, 994)),
                      label("վայրկյան", 24, color=DIM, weight=750).move_to(P(930, 994)))
        rows = VGroup()
        sample = [min(DEMO["pairs"], key=lambda p, t=t: abs(p["t"] - t)) for t in (42.0, 47.5, 53.0)]
        for r, p in enumerate(sample):
            y = 1036 + 40 * r
            nums = f"{p['f1']:.0f} · {p['f2']:.0f} · {p['dt']:.2f}".replace(".", ",")
            sec = int(p["t"])
            row = VGroup(fingerprint(26).move_to(P(440, y)), label(nums, 26, weight=850).move_to(P(570, y)),
                         label("Բ", 28, weight=900).move_to(P(820, y)),
                         label(f"0:{sec:02d}", 26, weight=850).move_to(P(930, y)))
            rows.add(row)
        fade = Rectangle(width=px(x1 - x0 - 10), height=px(26), fill_color=PANEL, fill_opacity=0.8,
                         stroke_width=0).move_to(P((x0 + x1) / 2, 1150))
        dots = label("· · ·", 26, color=DIM, weight=900).move_to(P(570, 1150))
        g = VGroup(box, head, rows, fade, dots)
        g.rows = rows
        return g

    # ---------------------------------------------------------------- match: votes, then the film lands
    def match(self):
        T = self.T
        h = self.h
        cam = self.camera.frame
        # the tally board
        rows = [("երգ Ա", "Ա"), (f"երգ Բ · 0:{BEST['offset']:02d}", "Բ"), ("երգ Գ", "Գ")]
        board = RoundedRectangle(width=px(940), height=px(200), corner_radius=px(20), fill_color=PANEL, fill_opacity=1,
                                 stroke_color=INK, stroke_width=sw(5)).move_to(P(540, 282))
        labs, counts, bars = VGroup(), [], []
        unit = 26.0
        for i, (txt, s) in enumerate(rows):
            y = 222 + 60 * i
            labs.add(label(txt, 32, weight=900, color=PINK if s == "Բ" else INK).move_to(P(110, y), aligned_edge=LEFT))
            v = ValueTracker(0.0)
            counts.append(v)
            bars.append(always_redraw(lambda v=v, y=y: VGroup(
                Rectangle(width=px(max(2.0, unit * v.get_value())), height=px(30), fill_color=PINK, fill_opacity=1,
                          stroke_color=INK, stroke_width=sw(3)).move_to(P(420 + unit * v.get_value() / 2, y)),
                label(str(int(round(v.get_value()))), 28, weight=900).move_to(P(450 + unit * v.get_value(), y)))))
        # in the first row, right of song Ա's bar (it ends at 2 votes, count at x ~500): under the board it touched
        # the star card (v2 draft); in row Գ it ran into the board's border and the «մոդելավորում» tag (v3 draft)
        all_note = label("ձայներ՝ բոլոր մատնահետքերից", 24, color=DIM, weight=650).move_to(P(960, 222),
                                                                                    aligned_edge=RIGHT)
        labs.add(all_note)
        h["person"].alpha = 0.0
        h["person"].place(P(200, 1166))
        self.add(h["person"])
        self.play_at(T.start("match") + 0.03, FadeIn(board), FadeIn(labs), *[FadeIn(b) for b in bars],
                     FadeOut(self.pairs_stuff), h["person"].fade_to(1.0),
                     FadeIn(self.tag_model.move_to(P(905, 372))), run_time=0.6)
        h["person"].idle()
        pp = self.phone_point()
        film = self.make_film()
        film.save_state()
        film.scale(0.3).move_to(pp + UP * px(115) + RIGHT * px(60))
        # the phone makes its own fingerprints: eight tags leave it and find their rows
        self.play_at(T.word("match", "մատնահետքեր"), FadeIn(film, scale=0.6), run_time=0.4)
        tags_ = [fp_tag(None).scale(0.6).move_to(film) for _ in range(8)]
        for i, tg in enumerate(tags_):
            row = self.ledger.rows[i % 3]
            self.play(tg.animate.move_to(row[0]).set_opacity(0.0), Indicate(row, color=PINK, scale_factor=1.04),
                      run_time=0.2)
        # hints: votes fly up to the board; one song and one moment keep winning
        left_ = {s: BOARD.get(s, [0, 0])[1] for s in ("Ա", "Բ", "Գ")}
        votes = []
        for s in ("Բ", "Ա", "Գ", "Բ", "Բ", "Ա", "Գ"):  # a few mixed hints first, then the rest
            if left_[s] > 0:
                votes.append(s)
                left_[s] -= 1
        votes += ["Բ"] * left_["Բ"] + ["Ա"] * left_["Ա"] + ["Գ"] * left_["Գ"]
        self.at(T.word("match", "հուշում"))
        span = max(2.5, T.word("match", "Երբ") - 0.3 - self.now)
        dt = span / len(votes)
        for k, s in enumerate(votes):
            i = {"Ա": 0, "Բ": 1, "Գ": 2}[s]
            y = 222 + 60 * i
            d = Circle(radius=px(9), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(self.ledger.rows[k % 3][0])
            self.play(MoveAlongPath(d, ArcBetweenPoints(d.get_center(), P(430 + unit * counts[i].get_value(), y), angle=-0.6)),
                      counts[i].animate.increment_value(1), run_time=dt)
            self.remove(d)
        # the film goes straight to that place on the card, the camera follows
        quick = lambda t: min(1.0, t / 0.3)  # noqa: E731
        low = remember(VGroup(self.ledger))
        cam.save_state()
        self.play_at(T.word("match", "թաղանթը"), film.animate.restore(),
                     cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(0.9).move_to(P(540, 752)),
                     UpdateFromAlphaFunc(low, lambda m, a: set_alpha(m, 1 - quick(a))),
                     h["person"].fade_to(0, rate_func=quick), run_time=1.0, sfx="whoosh", sfx_when="mid")
        h["person"].clear_updaters()
        # the stars coincide
        hits = [d for d in self.stars if key(d.tf) in HIT]
        rings_ = film[2]
        for r in rings_:
            r.save_state()
            r.scale(1.6).set_stroke(opacity=0.4)
        flashes = VGroup(*[Circle(radius=px(18), fill_color=PANEL, fill_opacity=0.9, stroke_width=0).move_to(d) for d in hits])
        cnt = pill(f"համընկավ {C['clip_hit']}-ը {C['clip_song']}-ից", PINK, PANEL, 34, 900, INK)
        cnt.move_to(P(film.get_center()[0] * PX + 540, 452))
        self.play_at(T.word("match", "համընկնում"), *[r.animate.restore() for r in rings_],
                     LaggedStart(*[FadeIn(f, scale=0.3) for f in flashes], lag_ratio=0.0),
                     FadeIn(cnt, shift=DOWN * px(16)), run_time=0.5)
        self.sfx("chime")
        self.play(FadeOut(flashes), run_time=0.4)
        # the pause: the camera eases back, the phone shows the result, a note on the 1-2%
        chip = result_chip()
        h["person"].alpha = 0.0
        self.add(h["person"])
        note = VGroup(label("շատ աղմկոտ 15 վայրկյանում բավական էր", 26, color=DIM, weight=750),
                      label("մատնահետքերի մոտ 1-2%-ը · Wang, 2003", 26, color=DIM, weight=750)).arrange(
            DOWN, buff=px(10)).move_to(P(640, 1000))  # 640: at 600 it touched the person's phone (v3 draft)
        self.play(cam.animate(rate_func=rate_functions.ease_in_out_sine).restore(), h["person"].fade_to(1.0),
                  FadeIn(note), run_time=0.7)
        h["person"].idle()
        chip.move_to(self.phone_point() + UP * px(110) + RIGHT * px(40))
        self.play(FadeIn(chip, scale=0.4), *[d.animate(rate_func=there_and_back).scale(1.4) for d in hits], run_time=0.6)
        self.remove(self.ledger)
        self.match_stuff = dict(board=VGroup(board, labs, *bars), film=film, cnt=cnt, note=note, chip=chip)

    # ---------------------------------------------------------------- live: a recording, not a song
    def live(self):
        T = self.T
        h = self.h
        m = self.match_stuff
        # a short stretch of the clip, magnified, on two cards: the recording and a live rendition
        rings_all = [tuple(s) for s in DEMO["clip_rings"]]
        best_w = None
        for t0 in np.arange(CLIP[0], CLIP[1] - 1.2, 0.05):
            n = sum(1 for s in STARS if t0 <= s[0] < t0 + 1.2 and key(s) in HIT)
            if best_w is None or n > best_w[1]:
                best_w = (t0, n)
        w0, w1 = best_w[0], best_w[0] + 1.2
        L = dict(x0=95, x1=495, y0=255, y1=535)
        R = dict(x0=585, x1=985, y0=255, y1=535)

        def put(t, f, area):
            return P(cx(t, w0, w1, area["x0"], area["x1"]), cyf(f, area["y0"], area["y1"]))

        left = VGroup(sky_card(450, 330).move_to(P(295, 395)))
        right = VGroup(sky_card(450, 330).move_to(P(785, 395)))
        lstars = VGroup(*[star_dot(0, 0, 11).move_to(put(t, f, L)) for t, f in STARS if w0 <= t < w1])
        live_w = [s for s in DEMO["live_stars"] if w0 <= s[0] < w1]
        rstars = VGroup(*[star_dot(0, 0, 11).move_to(put(t, f, R)) for t, f in live_w])
        song_w = [s for s in STARS if w0 <= s[0] < w1]
        rings_w = [s for s in STARS if w0 <= s[0] < w1 and key(s) in HIT]
        lab_l = label("ձայնագրություն", 34, weight=900).move_to(P(295, 590))
        lab_r = label("կենդանի", 34, weight=900).move_to(P(785, 590))
        tg = tag("մոդելավորում · խոշորացված").move_to(P(540, 636))
        src = label_src("Wang, 2003", 672)
        spk = speaker_box(120, 160).move_to(P(295, 800))
        player = Cast(height_px=300, outfit="casual", props=("duduk",), pose=POSE_DUDUK, face="flat",
                      z=0.5).place(P(785, 1166))
        old = VGroup(self.card, self.stars, m["board"], m["film"], m["cnt"], m["note"], m["chip"], self.tag_model)
        self.play_at(T.start("live") + 0.03, FadeOut(old), h["person"].fade_to(0), FadeIn(left), FadeIn(right),
                     FadeIn(lab_l), FadeIn(lab_r), FadeIn(tg), FadeIn(src), FadeIn(spk), run_time=0.8)
        h["person"].clear_updaters()
        self.remove(h["person"])
        self.add(player)
        player.alpha = 0.0
        self.play(LaggedStart(*[FadeIn(d, scale=0.4) for d in lstars], lag_ratio=0.1),
                  LaggedStart(*[FadeIn(d, scale=0.4) for d in rstars], lag_ratio=0.1), player.fade_to(1.0), run_time=0.7)
        player.idle()
        # the film on the recording: rings on the stars
        film = VGroup(RoundedRectangle(width=px(420), height=px(300), corner_radius=px(14), fill_color=PANEL,
                                       fill_opacity=0.2, stroke_color=PINK, stroke_width=sw(5)).move_to(P(295, 395)),
                      VGroup(*[ring(0, 0, 18).move_to(put(t, f, L)) for t, f in rings_w]))
        film.shift(UP * px(420))
        self.play_at(T.word("live", "ձայնագրությունը"), film.animate.shift(DOWN * px(420)), run_time=0.6,
                     rate_func=rate_functions.ease_out_cubic)
        ok = check(60).move_to(P(470, 260))
        self.play(Create(ok), run_time=0.4)
        # the live rendition: the same rings land beside the stars
        self.play_at(T.word("live", "կենդանի"), film.animate.shift(RIGHT * px(490) + UP * px(60)), run_time=0.6,
                     rate_func=rate_functions.ease_in_out_sine)
        self.play(film.animate.shift(DOWN * px(60)), run_time=0.4, rate_func=rate_functions.ease_out_cubic)
        cnt = pill(f"{C['live_hit']}-ը {C['live_clip']}-ից", PINK, PANEL, 32, 900, INK).move_to(P(785, 200))
        no = cross_mark(56, PINK, 13).move_to(P(960, 260))
        self.play_at(T.word("live", "ուրիշ"), FadeIn(cnt, shift=DOWN * px(10)), Create(no), run_time=0.45,
                     sfx="thud", sfx_when="end")
        # the concert: the player leaves, a singer comes on, phones go up
        singer = Cast(height_px=320, outfit="suit", props=("mic",), pose="mic", face="talk", z=0.5).place(P(-150, 1166))
        cones = VGroup(*[Polygon(P(xa, 640), P(xb - 120, 1166), P(xb + 120, 1166), fill_color=YELLOW, fill_opacity=0.25,
                                 stroke_width=0) for xa, xb in ((160, 600), (980, 600))]).set_z_index(-0.5)
        crowd = VGroup()
        rng = np.random.default_rng(SEED + 7)
        for i, x in enumerate(range(90, 1010, 92)):
            head = Circle(radius=px(26), fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
            head.move_to(P(x, 1148 + rng.uniform(-4, 4)))
            crowd.add(head)
            if i % 3 == 1:
                ph = phone_m(30, 54).move_to(P(x + 10, 1090))
                crowd.add(ph)
        crowd.set_z_index(1)
        self.add(singer)
        self.play_at(T.word("live", "համերգի"), player.walk_to(P(1300, 1166), steps=3), singer.walk_to(P(600, 1166), steps=3),
                     FadeIn(cones), FadeOut(spk), run_time=1.4)
        player.clear_updaters()
        self.remove(player)
        singer.idle()
        found = check(28).move_to(crowd[2].get_center() + UP * px(4))
        self.play(LaggedStart(*[FadeIn(c, shift=UP * px(40)) for c in crowd], lag_ratio=0.04), run_time=0.8)
        self.play(Create(found), run_time=0.3)
        # lip-sync: a tape reel rolls out, the live stars snap onto the recording's pattern
        mouth_t = ValueTracker(0.0)
        reel = tape_reel(40).move_to(P(380, 990)).set_z_index(0.4)
        targets = [put(t, f, R) for t, f in song_w]
        moves = []
        for i, d in enumerate(rstars):
            if i < len(targets):
                moves.append(d.animate.move_to(targets[i]))
            else:
                moves.append(d.animate.set_opacity(0))
        extra = VGroup(*[star_dot(0, 0, 11).move_to(targets[i]) for i in range(len(rstars), len(targets))])
        self.play_at(T.word("live", "ֆոնոգրամայով"), FadeIn(reel, shift=RIGHT * px(140)), *moves,
                     FadeIn(extra), FadeOut(cnt), FadeOut(no), run_time=0.7)
        self.play(Rotate(reel[1][0], angle=-TAU, about_point=reel[1][0][0].get_center()),
                  Rotate(reel[1][1], angle=-TAU, about_point=reel[1][1][0].get_center()),
                  singer.face_to("flat", run_time=0.25), run_time=0.6)
        self.live_stuff = VGroup(left, right, lstars, rstars, extra, lab_l, lab_r, tg, src, film, ok, cones, crowd, found,
                                 reel)
        self.singer = singer

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        hf = self.hook_frame()
        self.singer.clear_updaters()
        person = hf["person"]
        person.alpha = 0.0
        self.add(person)
        # Shazam does not understand music: notes drift from the speaker, then fall flat
        notes = VGroup(*[note_glyph(44).move_to(hf["speaker"].get_left() + LEFT * px(30 + 60 * i) + UP * px(40 + 30 * i))
                         for i in range(3)])
        self.play_at(T.start("takeaway") + 0.03, FadeOut(self.live_stuff), self.singer.fade_to(0),
                     FadeIn(hf["card"]), FadeIn(hf["stars"]), FadeIn(self.cafe_group(hf, person=False)),
                     person.fade_to(1.0), LaggedStart(*[FadeIn(n, shift=LEFT * px(30)) for n in notes], lag_ratio=0.2),
                     run_time=0.8)
        self.remove(self.singer)
        person.idle()
        self.play_at(T.word("takeaway", "չի"), *[n.animate.rotate(-PI / 2).move_to(P(860 - 70 * i, 1160))
                                                for i, n in enumerate(notes)], run_time=0.6,
                     rate_func=rate_functions.ease_in_quad)
        l1 = label("Շազամը հիշում է", 64, weight=900).move_to(P(540, 232))
        l2 = label("աստղերի դասավորությունը", 64, weight=900).move_to(P(540, 318))
        hl = hilite(l2)
        stars = hf["stars"]
        lines = VGroup(*[Line(stars[a].get_center(), stars[b].get_center(), stroke_color=PANEL, stroke_width=sw(3))
                         for a, b in zip(CONSTELLATION, CONSTELLATION[1:])]).set_z_index(-0.5)
        hf["card"].set_z_index(-1)
        order = sorted(stars, key=lambda d: d.get_x())
        self.play_at(T.word("takeaway", "հիշում"), Write(l1), Write(l2), GrowFromEdge(hl, LEFT),
                     LaggedStart(*[d.animate(rate_func=there_and_back).scale(1.6) for d in order], lag_ratio=0.03),
                     LaggedStart(*[Create(l) for l in lines], lag_ratio=0.3), run_time=1.2)
        # back to the first frame for the loop, while Remotion plays the end card over it
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(l1, l2, hl, lines, notes)), FadeIn(hf["hl"]), FadeIn(hf["t1"]),
                     FadeIn(hf["t2"]), run_time=0.8)

    BEATS = ["hook", "picture", "stars_beat", "noise", "search", "pairs", "match", "live", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
