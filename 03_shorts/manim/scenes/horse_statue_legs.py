"""Horse statue legs Short (03_shorts/horse_statue_legs): the "hoof code" of equestrian statues, told as a myth and
tested. One jointed horse silhouette in four poses (stand, one leg up, rear, fly on a dust cloud) morphs through the
code, two famous rearing statues that break it (Jackson, Peter), a count of Washington and London, why sculptors pick
the rearing pose, and Kochar's Vardan and David in Yerevan. Timed from horse_statue_legs/build/timeline.json
(DECISIONS #42, #44, #53). Facts and sources: horse_statue_legs/FACTS.md.

Colours (one meaning each): statue = one dark patina silhouette; yellow = the highlighter (hoof rings, contact points,
number discs); teal = statues that fit the code; pink = a contradiction (crosses, the weight arrow, «կոդ չէ»).

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py horse_statue_legs-try -- uv run manim --disable_caching -o horse_statue_legs_try scenes/horse_statue_legs.py HorseStatueLegs
  python lock.py horse_statue_legs-preview -- uv run manim --disable_caching -o horse_statue_legs_preview scenes/horse_statue_legs.py HorseStatueLegs
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py horse_statue_legs --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import math
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

os.environ.setdefault("SHORTS_BG", "parchment")  # this Short's paper (backgrounds.py); SHORTS_BG=... overrides
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402,F401
from props import book, house, magnifier, thermometer  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)
CX = 505  # the picture's centre line: key things stay left of the sidebar strip on the right (Hayk, 2026-12-20)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK = "Ձիու ոտքերի գաղտնի կոդը"
W_CODE = "4 գետնին՝ խաղաղ · 1 օդում՝ վերքից · 2 օդում՝ մարտում"
W_ORIGIN = "Գետիսբուրգ · մինչև 1910"
SRC_ORIGIN = "U.S. National Archives, Prologue, 2010"
W_JACKSON = "Ըստ կոդի՝ մարտում · Իրականում՝ տանը, 1845"
SRC_JACKSON = "Clark Mills, 1853"
W_PETER = "Ըստ կոդի՝ մարտում · Իրականում՝ հիվանդություն, 1725"
SRC_PETER = "Étienne Falconet, 1782"
W_COUNT = "մոտ 10 / 30 = 1/3 · պատահական՝ 1/3 · Լոնդոն՝ 9 / 15"
SRC_COUNT = "Snopes · Londonist, 2016"
W_WHY = "պոչը և օձը՝ թաքնված երրորդ հենարան"
SRC_TAIL = "Museum of Urban Sculpture, St Petersburg, 2021"
SRC_WHY = "Wikipedia: Equestrian statue of Andrew Jackson"
W_VARDAN = "Ավարայր, 451"
SRC_VARDAN = "Երվանդ Քոչար, 1975"
W_VARDAN_CHECK = "0 ոտք գետնին՝ կանոն չկա"
W_DAVID = "Ըստ կոդի՝ մարտում"
SRC_DAVID = "Երվանդ Քոչար, 1959"
W_DAVID_EPIC = "Էպոսում՝ նետ, դավադրություն"
SRC_DAVID_EPIC = "«Սասնա ծռեր»"
W_TAKEAWAY = "Ոտքերը պատմում են քանդակագործի մասին"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
STATUE = mix(INK, TEAL, 0.22)          # the statues: one dark patina silhouette
STATUE_FAR = mix(STATUE, BG, 0.38)     # the far-side legs, a shade lighter so the four legs read
STONE = mix(FAINT, PANEL, 0.35)        # pedestals and the rock


# ---------------------------------------------------------------- the horse (a jointed statue silhouette)
# Local coordinates in px with y up, the barrel centred on the origin, the horse facing right. Each leg is an upper and
# a lower segment from its hip; a pose gives every segment's angle from straight down (positive = forward) in the
# world, so a rearing body can rotate about the hind hip while the hind legs still stand on the plinth.
HIPS = {"FF": (64, -24), "FN": (80, -24), "HF": (-92, -18), "HN": (-76, -18)}
UPPER, LOWER = 64, 60
POSES = {
    # theta: body tilt (degrees, nose up); legs: (upper, lower) angles
    "stand": dict(theta=0, FN=(2, 0), FF=(-4, 2), HN=(-8, 6), HF=(6, -2)),
    "one_up": dict(theta=0, FN=(72, -12), FF=(-4, 2), HN=(-8, 6), HF=(6, -2)),
    "rear": dict(theta=42, FN=(70, -40), FF=(52, -62), HN=(32, -18), HF=(18, -8)),
    "fly": dict(theta=8, FN=(112, 24), FF=(96, 10), HN=(-52, -80), HF=(-40, -66)),
}
PIVOT = np.array([-84.0, -18.0])


def _rot(v, deg: float) -> np.ndarray:
    a = math.radians(deg)
    c, s_ = math.cos(a), math.sin(a)
    return np.array([c * v[0] - s_ * v[1], s_ * v[0] + c * v[1]])


def _dir(a: float) -> np.ndarray:
    r = math.radians(a)
    return np.array([math.sin(r), -math.cos(r)])


def _stroke(points, color, width_px: float) -> VMobject:
    m = VMobject(stroke_color=color, stroke_width=sw(width_px))
    m.set_points_as_corners(points)
    m.joint_type = LineJointType.ROUND
    m.cap_style = CapStyleType.ROUND
    return m


def _smooth_stroke(points, color, width_px: float) -> VMobject:
    m = VMobject(stroke_color=color, stroke_width=sw(width_px))
    m.set_points_smoothly(points)
    m.cap_style = CapStyleType.ROUND
    return m


def _blob(points, color) -> VMobject:
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=color, stroke_width=sw(2))
    m.set_points_smoothly([*points, points[0]])
    return m


def horse(pose: str = "stand", at: tuple = (540, 1000), s: float = 1.0, rider: str | None = "reins",
          tail_down: bool = False, color: str | None = None, center: bool = True) -> VGroup:
    """A horse with its rider as one statue silhouette, the lowest hoof (or the dust cloud's foot for "fly") on the
    plinth top `at` = (x, y) in Remotion px. Same parts in the same order for every pose, so Transform morphs one pose
    into another. rider: "reins", "sword" (a sword raised high), "level" (a sword held level behind the rider in both
    hands, as Kochar's David) or None. tail_down: the tail reaches the snake on the plinth (snake()); the body and the
    hooves stay where they are. g.hooves: hoof centres (px) by leg name; g.tail_end: the tail's tip."""
    col = color or STATUE
    far = mix(col, BG, 0.38) if color else STATUE_FAR
    p = POSES[pose]
    th = p["theta"]

    def body_pt(v):  # local body point -> world local (rotated about the hind hip)
        return PIVOT + _rot(np.array(v, float) - PIVOT, th)

    pts = {}
    barrel = [body_pt(v) for v in [(-108, 8), (-98, 36), (-60, 48), (0, 40), (60, 46), (96, 36), (114, 6), (100, -28),
                                   (60, -40), (0, -36), (-60, -40), (-102, -24)]]
    neck = [body_pt(v) for v in [(66, 26), (84, 48), (112, 104), (126, 142), (152, 140), (150, 108), (132, 58),
                                 (116, 6)]]
    head = [body_pt(v) for v in [(126, 150), (146, 158), (170, 130), (204, 86), (206, 70), (192, 63), (168, 76),
                                 (140, 106), (124, 128)]]
    ear = [body_pt(v) for v in [(130, 150), (134, 180), (146, 152)]]
    mane = [body_pt(v) for v in [(82, 48), (100, 90), (114, 124), (130, 150)]]
    if pose == "fly":  # the tail streams back in the leap
        tail = [body_pt(v) for v in [(-108, 22), (-140, 22), (-172, 12), (-200, -4)]]
    else:
        tail = [body_pt(v) for v in [(-108, 22), (-132, 4), (-142, -36), (-134, -78)]]
    legs = {}
    for name, hip in HIPS.items():
        a1, a2 = p[name]
        h = body_pt(hip)
        knee = h + UPPER * _dir(a1)
        foot = knee + LOWER * _dir(a2)
        legs[name] = (h, knee, foot, a2)
    # the rider sits on the back, rotating with the body
    seat = body_pt((10, 44))

    def rider_pt(v):  # the rider leans back only a quarter as far as the body tilts
        return seat + _rot(body_pt(v) - seat, -0.75 * th)

    knee_r = rider_pt((36, 8))
    foot_r = rider_pt((26, -26))
    neck_r = rider_pt((4, 122))
    head_r = rider_pt((2, 152))
    shoulder = rider_pt((6, 112))
    if rider == "sword":
        hand = shoulder + np.array([-4, 56])
        tip = hand + np.array([-12, 98])
    elif rider == "level":
        hand = shoulder + np.array([-56, -26])
        tip = hand + np.array([-122, -10])
    else:
        hand = rider_pt((58, 86))
        tip = hand + np.array([0.01, 0.01])

    # where it stands: the lowest hoof (or the cloud's foot) on the plinth top
    if pose == "fly":
        cloud_c = body_pt((-70, -104))
        ground = cloud_c[1] - 44
    else:
        ground = min(v[2][1] for v in legs.values()) - 7
        if tail_down:
            top_, mid = body_pt((-108, 22)), body_pt((-130, 0))
            end = np.array([mid[0] - 20, ground + 24])
            tail = [top_, mid, (mid + end) / 2 + np.array([-8, 0]), end]
    x0, y0 = at

    def W(v):  # local -> Manim point
        return P(x0 + (v[0] - 0) * s, y0 - (v[1] - ground) * s)

    def leg(name, c):
        h, knee, foot, a2 = legs[name]
        up = _stroke([W(h), W(knee)], c, 26 * s)
        lo = _stroke([W(knee), W(foot)], c, 17 * s)
        d = _dir(a2)
        hoof = _stroke([W(foot - d * 2), W(foot + d * 8)], c, 24 * s)
        return VGroup(up, lo, hoof)

    g = VGroup()
    g.add(leg("FF", far), leg("HF", far))
    g.add(_smooth_stroke([W(v) for v in tail], col, 20 * s))
    g.add(_blob([W(v) for v in barrel], col), _blob([W(v) for v in neck], col), _blob([W(v) for v in head], col))
    g.add(_blob([W(v) for v in ear], col), _smooth_stroke([W(v) for v in mane], col, 22 * s))
    g.add(leg("FN", col), leg("HN", col))
    r_leg = _stroke([W(seat), W(knee_r), W(foot_r)], col, 18 * s)
    torso = _stroke([W(seat), W(neck_r)], col, 34 * s)
    head_m = Circle(radius=px(19 * s), fill_color=col, fill_opacity=1, stroke_width=0).move_to(W(head_r))
    arm = _stroke([W(shoulder), W(hand)], col, 15 * s)
    sword = _stroke([W(hand), W(tip)], col, 9 * s)
    if rider is None:
        for m in (r_leg, torso, arm, sword):
            m.set_stroke(opacity=0)
        head_m.set_fill(opacity=0)
    elif rider not in ("sword", "level"):
        sword.set_stroke(opacity=0)
    g.add(VGroup(r_leg, torso, head_m, arm, sword))
    cl = cloud(200 * s, mix(STONE, PANEL, 0.2))
    if pose == "fly":
        cl.move_to(W(cloud_c))
    else:  # an invisible small cloud under the belly, so that every pose has the same parts (Transform between poses)
        cl.scale(0.25).move_to(W(body_pt((-60, -60)))).set_opacity(0)
    g.add(cl)
    g.hooves = {k: W(v[2]) for k, v in legs.items()}
    if center:  # centre the whole statue on x0 (a rearing horse's hooves sit behind its middle)
        if tail_down:  # the same shift as with the tail up, so the hooves do not move when the tail does
            dx = horse(pose, at, s, rider, color=color).hooves["HN"][0] - g.hooves["HN"][0]
        else:
            dx = P(x0, 0)[0] - VGroup(*g[:10]).get_center()[0]
        g.shift(RIGHT * dx)
        g.hooves = {k: v + RIGHT * dx for k, v in g.hooves.items()}
    g.ground_y = y0
    g.tail_end = g[2].get_end()
    return g


def snake(x: float, top: float, s: float = 1.0) -> VGroup:
    """The snake under Falconet's horse: lies on y = top (px), its raised coil at x, where the tail joins it."""
    pts = [(-9, 12), (2, 26), (18, 14), (40, 8), (64, 18), (88, 8), (112, 12), (130, 26)]
    body = _smooth_stroke([P(x + u * s, top - v * s) for u, v in pts], STATUE_FAR, 13 * s)
    head = Ellipse(width=px(30 * s), height=px(18 * s), fill_color=STATUE_FAR, fill_opacity=1,
                   stroke_width=0).move_to(P(x + 137 * s, top - 28 * s))
    return VGroup(body, head)


def snake_for(hz: VGroup, top: float, s: float = 1.0) -> VGroup:
    """snake() placed under the tail of a horse drawn with tail_down=True."""
    sn = snake(540, top, s)
    return sn.shift(RIGHT * (hz.tail_end[0] - P(542, 0)[0]))


def plinth(cx: float, top: float, w: float = 300, h: float = 150, name: str | None = None, size: float = 30) -> VGroup:
    """A stone pedestal whose top edge is at y = top (px), with an optional name plate."""
    cap = rrect(cx - w / 2 - 14, top, cx + w / 2 + 14, top + 26, STONE, INK, 5, 6)
    block = rrect(cx - w / 2, top + 26, cx + w / 2, top + h, STONE, INK, 5, 4)
    g = VGroup(block, cap)
    if name:
        plate = chip(name, mix(YELLOW, STONE, 0.55), INK, size=size, weight=850, line=INK, pad=(16, 6), radius=8,
                     z=1).move_to(P(cx, top + 26 + (h - 26) / 2))
        g.add(plate)
    return g


def statue(pose: str, cx: float, top: float, s: float = 1.0, w: float = 300, h: float = 150, name: str | None = None,
           rider: str | None = "reins", size: float = 30) -> VGroup:
    """VGroup(plinth, horse) with the horse centred on the plinth."""
    pl = plinth(cx, top, w, h, name, size)
    hz = horse(pose, (cx, top), s, rider)
    g = VGroup(pl, hz)
    g.horse = hz
    return g


def question_m(cx: float, cy: float, size: float = 200, color: str = PINK) -> VGroup:
    """A drawn question mark (a hook and a dot; from kids_tv): Noto Sans Armenian has no Latin '?'."""
    s_ = size
    hook = curve([(cx - 0.32 * s_, cy - 0.28 * s_), (cx - 0.22 * s_, cy - 0.46 * s_), (cx, cy - 0.52 * s_),
                  (cx + 0.24 * s_, cy - 0.44 * s_), (cx + 0.3 * s_, cy - 0.24 * s_), (cx + 0.12 * s_, cy - 0.06 * s_),
                  (cx, cy + 0.04 * s_), (cx, cy + 0.18 * s_)], color, s_ * 0.13)
    d = Circle(radius=px(s_ * 0.075), fill_color=color, fill_opacity=1, stroke_width=0).move_to(P(cx, cy + 0.42 * s_))
    return VGroup(hook, d)


def rock(cx: float, top: float, w: float = 330, h: float = 150) -> VMobject:
    """Peter's Thunder Stone: a rough rock (instead of a plinth) whose top is at y = top."""
    pts = [(-0.5, 1.0), (-0.46, 0.35), (-0.36, 0.08), (-0.12, 0.0), (0.16, 0.02), (0.36, -0.06), (0.5, 0.3),
           (0.47, 1.0)]
    m = VMobject(fill_color=STONE, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    m.set_points_smoothly([P(cx + x * w, top + y * h) for x, y in pts])
    m.add_line_to(P(cx - 0.5 * w, top + h))
    return m


def swords_icon(h: float = 44, color: str = INK) -> VGroup:
    """Two crossed swords: «died in battle»."""
    s = px(h)
    g = VGroup()
    for sign in (1, -1):
        a = np.array([-0.42 * sign * s, -0.42 * s, 0])
        b = np.array([0.42 * sign * s, 0.46 * s, 0])
        d = (b - a) / np.linalg.norm(b - a)
        n = np.array([-d[1], d[0], 0])
        guard_c = a + d * 0.22 * s
        g.add(Line(a, b, stroke_color=color, stroke_width=sw(h * 0.13)),
              Line(guard_c - n * 0.16 * s, guard_c + n * 0.16 * s, stroke_color=color, stroke_width=sw(h * 0.13)))
    for m in g:
        m.set_cap_style(CapStyleType.ROUND)
    return g


def arrow_icon(h: float = 44, color: str = INK) -> VGroup:
    """An arrow (the epic's poisoned arrow), pointing right."""
    s = px(h)
    shaft = Line(np.array([-0.55 * s, 0, 0]), np.array([0.45 * s, 0, 0]), stroke_color=color, stroke_width=sw(h * 0.1))
    head = Polygon(np.array([0.6 * s, 0, 0]), np.array([0.32 * s, 0.17 * s, 0]), np.array([0.32 * s, -0.17 * s, 0]),
                   fill_color=color, fill_opacity=1, stroke_width=0)
    fl = VGroup(*[Line(np.array([-0.55 * s + i * 0.12 * s, 0, 0]), np.array([-0.68 * s + i * 0.12 * s, 0.16 * s * k, 0]),
                       stroke_color=color, stroke_width=sw(h * 0.08)) for i in range(2) for k in (1, -1)])
    return VGroup(shaft, head, fl)


def ring(pt: np.ndarray, r: float = 30) -> VGroup:
    """A yellow ring around a hoof (the highlighter colour), with a thin ink edge so it reads on parchment."""
    o = Circle(radius=px(r + 5), stroke_color=INK, stroke_width=sw(3)).move_to(pt)
    c = Circle(radius=px(r), stroke_color=YELLOW, stroke_width=sw(9)).move_to(pt)
    return VGroup(c, o).set_z_index(6)


def fit_lab(text: str, size: float, max_w: float, color: str = INK, weight: int = 850) -> VGroup:
    t = lab(text, size, color, weight)
    if t.width > px(max_w):
        t.scale_to_fit_width(px(max_w))
    return t


def info_card(x: float, y: float, head: str, body: str, icon: Mobject | None = None, w: float = 360,
              h: float = 150) -> VGroup:
    """A card: a small grey heading (with an icon before it) over one bold line. VGroup(box, head row, body)."""
    x0 = x - w / 2
    box = rrect(x0, y - h / 2, x0 + w, y + h / 2, PANEL, INK, 5, 24)
    hd = lab(head, 28, DIM, 750)
    row = VGroup(icon, hd).arrange(RIGHT, buff=px(14)) if icon is not None else VGroup(hd)
    row.move_to(P(x, y - 32)).align_to(P(x0 + 24, 0), LEFT)
    bd = fit_lab(body, 36, w - 48).move_to(P(x, y + 30)).align_to(P(x0 + 24, 0), LEFT)
    return VGroup(box, row, bd).set_z_index(Z_TEXT)


def rule_row(n: str, text: str, x: float, y: float, w: float = 400, h: float = 120, sub: str | None = None) -> VGroup:
    """One line of the code: a number disc (legs in the air or on the ground) and what it is said to mean."""
    x0 = x - w / 2
    box = rrect(x0, y - h / 2, x0 + w, y + h / 2, PANEL, INK, 5, 24)
    disc = VGroup(dot(36, YELLOW, INK, sw(4)), lab(n, 44, INK, 900)).move_to(P(x0 + 56, y))
    if sub:
        a = lab(sub, 26, DIM, 750)
        b = fit_lab(text, 34, w - 130)
        txt = VGroup(a, b).arrange(DOWN, buff=px(8), aligned_edge=LEFT)
    elif text:
        txt = fit_lab(text, 34, w - 130)
    else:
        return VGroup(box, disc).set_z_index(Z_TEXT)
    txt.move_to(P(x, y)).align_to(P(x0 + 108, 0), LEFT)
    return VGroup(box, disc, txt).set_z_index(Z_TEXT)


def mini_horse(x: float, y: float, color: str, s: float = 0.17) -> VGroup:
    return horse("stand", (x, y), s, "reins", color=color)


# ---------------------------------------------------------------- the scene
class HorseStatueLegs(KitScene):
    SHORT = "horse_statue_legs"
    BEATS = ["hook", "code", "origin", "jackson", "peter", "count", "why", "vardan", "vardan_check", "david",
             "david_epic", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.run_beats(self.BEATS)

    # ---- helpers (show / set_src / clear / cut_to as in spotify_shuffle)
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

    def head(self, text: str, size: float = 68, y: float = 228) -> VGroup:
        t = fit_lab(text, size, 860, INK, 900).move_to(P(CX, y))
        return VGroup(hilite(t), t)

    def morph(self, t: float, hz: VGroup, pose: str, s: float, rider: str | None = "reins", tail_down: bool = False,
              color=None, run_time: float = 0.6, what: str = "pose", sfx=None, at=None):
        """Move a statue's horse into another pose (every pose has the same parts, so Transform works)."""
        at = at or hz.at
        new = horse(pose, at, s, rider, tail_down=tail_down, color=color)
        self.play_at(t, Transform(hz, new), run_time=run_time, what=what, sfx=sfx, sfx_when="end")
        hz.hooves, hz.at = new.hooves, at
        return hz

    def stat(self, pose, cx, top, s, w, h, rider="reins", name=None, size=30):
        st = statue(pose, cx, top, s, w, h, name, rider, size)
        st.horse.at = (cx, top)
        return st

    def tag_m(self) -> VGroup:
        return tag("նկարազարդում").move_to(P(170, 392))

    # ---- frame 0 (the thumbnail, and the loop's last picture)
    def frame0(self) -> list:
        t = two_lines("Ձիու ոտքերի", "գաղտնի կոդը", size1=80, size2=80, y1=212, y2=304).shift(LEFT * px(540 - CX))
        st = self.stat("rear", CX - 60, 985, 1.1, 300, 140, rider="sword")
        q = question_m(790, 600, 180)
        self.f0 = dict(t=t, st=st, q=q)
        return [st, q, t]

    # ---- 1. hook
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.wait(1 / config.frame_rate)
        self.on += parts
        f = self.f0
        hz = f["st"].horse
        rings = VGroup(*[ring(hz.hooves[n], 28) for n in ("FN", "FF")])
        self.show(T.word(k, "ոտքերը"), rings, scale=0.5, what="hooves", sfx="ding")
        self.play_at(T.word(k, "հեծյալը"), pop(hz[10], 1.12), run_time=0.5, what="rider")
        mg = magnifier(170).move_to(P(800, 905))
        self.show(T.word(k, "ստուգենք"), mg, shift=LEFT * px(60), what="check", sfx="swish", sfx_when="start")
        self.play(pop(f["q"], 1.12), run_time=0.4)

    # ---- 2. code
    def code(self):
        T, k = self.T, "code"
        hd = self.head("Կոդը")
        tops = [570, 830, 1108]
        hx, s = 695, 0.5

        def build():
            self.put(hd)

        self.cut_to(T.start(k) - 0.4, build, what="to code")
        rows = [rule_row("4", "մահացել է խաղաղ", 290, tops[0] - 70, sub="ոտք գետնին"),
                rule_row("1", "մահացել է վերքից", 290, tops[1] - 70, sub="ոտք օդում"),
                rule_row("2", "զոհվել է մարտում", 290, tops[2] - 70, sub="ոտք օդում")]
        sts = [self.stat("stand", hx, top, s, 220, 50) for top in tops]
        self.show(T.word(k, "Չորս"), sts[0], rows[0], shift=UP * px(16), what="4 down", sfx="pluck1")
        self.show(T.word(k, "Մի"), sts[1], shift=UP * px(16), what="horse 2")
        h2 = self.morph(T.word(k, "օդում"), sts[1].horse, "one_up", s, what="one up")
        self.show(self.now, ring(h2.hooves["FN"], 22), rows[1], scale=0.6, what="1 up", sfx="pluck2", sfx_when="start")
        self.show(T.word(k, "Առջևի"), sts[2], shift=UP * px(16), what="horse 3")
        h3 = self.morph(T.word(k, "օդում", nth=1), sts[2].horse, "rear", s, what="rear")
        self.show(self.now, ring(h3.hooves["FN"], 22), ring(h3.hooves["FF"], 22), rows[2], scale=0.6, what="2 up",
                  sfx="pluck3", sfx_when="start")

    # ---- 3. origin
    def origin(self):
        T, k = self.T, "origin"
        hd = self.head("Գետիսբուրգ")
        ground = curve([(70, 1040), (300, 1022), (560, 1030), (930, 1018)], mix(FAINT, INK, 0.25), 6)
        xs = [395, 590, 785]
        front = [self.stat(p, x, 960, 0.4, 130, 70) for p, x in zip(("stand", "one_up", "rear"), xs)]
        plates = [chip(n, mix(YELLOW, STONE, 0.55), INK, size=24, weight=850, line=INK, pad=(10, 4), radius=8)
                  .move_to(P(x, 1000)) for n, x in zip(("ողջ", "վիրավոր", "զոհված"), xs)]
        back = [self.stat(p, x, 705, 0.28, 90, 45) for p, x in zip(("rear", "stand", "one_up", "rear"),
                                                                    (300, 480, 660, 840))]
        qs = [question_m(x, 560, 70) for x in (300, 480, 660, 840)]
        guide = Person(height_px=300, pose="point", look=(1, 0)).place(P(175, 1060))

        def build():
            self.put(hd, ground, *front)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_ORIGIN, what="to origin")
        yr = chip("մինչև 1910", PANEL, INK, size=34, weight=850, line=INK, pad=(18, 8)).move_to(P(CX, 330))
        self.show(T.word(k, "Մինչև"), yr, shift=DOWN * px(10), what="1910")
        self.show(T.word(k, "էքսկուրսավարներն"), guide, shift=RIGHT * px(30), what="guide")
        for i, w in enumerate(("ողջ", "վիրավորվել", "զոհվել")):
            self.show(T.word(k, w), plates[i], scale=0.6, what=w, sfx=f"pluck{i + 1}", sfx_when="start")
        self.play_at(T.word(k, "նոր"), LaggedStart(*[FadeIn(b, shift=UP * px(20)) for b in back], lag_ratio=0.25),
                     run_time=0.9, what="more statues", sfx="pop")
        self.on += back
        self.show(T.word(k, "անհետացավ"), *qs, scale=0.5, what="no match")

    # ---- 4-5. two famous rearing statues
    def case(self, k: str, name: str, real_head: str, real_body: str, icon: Mobject, cue_rings: str, cue_code: str,
             cue_real: str, cue_cross: float, src: str, src_cue: str | None, on_rock: bool = False):
        T = self.T
        hd = self.head(name, 64)
        sx, top, s = 300, 905, 1.0
        if on_rock:
            base = rock(sx, top, 400, 150)
            hz = horse("rear", (sx, top), s, "reins", tail_down=True)
            hz.at = (sx, top)
            st = VGroup(base, snake_for(hz, top + 4, s), hz)
            st.horse = hz
        else:
            st = self.stat("rear", sx, top, s, 250, 150)
        tg = self.tag_m()

        def build():
            self.put(hd, st, tg)

        self.cut_to(T.start(k) - 0.4, build, src=None if src_cue else src, what=f"to {k}")
        if src_cue:
            self.set_src(T.word(k, src_cue), src)
        hz = st.horse
        rings = VGroup(*[ring(hz.hooves[n], 28) for n in ("HN", "HF")])
        self.show(T.word(k, cue_rings), rings, scale=0.5, what="hind legs only")
        c1 = info_card(735, 560, "Ըստ կոդի", "զոհվել է մարտում", swords_icon(40))
        c2 = info_card(735, 800, real_head, real_body, icon)
        self.show(T.word(k, cue_code), c1, shift=LEFT * px(20), what="code says")
        self.show(T.word(k, cue_real), c2, shift=LEFT * px(20), what="real")
        x = cross_mark(70).move_to(c1[0].get_corner(UR) + px(10) * (DOWN + LEFT)).set_z_index(Z_TEXT + 2)
        self.show(cue_cross, x, scale=1.6, what="cross", sfx="thud", sfx_when="end", run_time=0.3)

    def jackson(self):
        T, k = self.T, "jackson"
        self.case(k, "Էնդրյու Ջեքսոն", "Իրականում", "տանը, 1845", house(48), "հետևի", "Ըստ", "իրականում",
                  T.word(k, "1845"), SRC_JACKSON, "Վաշինգտոնում")

    def peter(self):
        T, k = self.T, "peter"
        self.case(k, "Պղնձե հեծյալը", "Իրականում", "հիվանդություն, 1725", thermometer(48), "հետևի", "հետևի",
                  "հիվանդությունից", T.word(k, "հիվանդությունից", end=True) + 0.1, SRC_PETER, None, on_rock=True)

    # ---- 6. count
    def count(self):
        T, k = self.T, "count"
        hd = self.head("Վաշինգտոն")
        grey, fit = mix(STATUE, BG, 0.5), TEAL
        cells = [(CX + (c - 2.5) * 124, 458 + r * 78) for r in range(5) for c in range(6)]
        hit = {1, 4, 8, 11, 13, 17, 20, 23, 26, 28}
        icons = [mini_horse(x, y + 26, grey) for x, y in cells]
        teal = [mini_horse(x, y + 26, fit) for i, (x, y) in enumerate(cells) if i in hit]
        cnt = chip("մոտ 10 / 30 = 1/3", PANEL, INK, size=40, weight=900, line=INK, pad=(22, 10)).move_to(P(CX, 870))

        def build():
            self.put(hd)

        self.cut_to(T.start(k) - 0.4, build, src=SRC_COUNT, what="to count")
        self.play_at(T.word(k, "30-ից"), LaggedStart(*[FadeIn(m, scale=0.6) for m in icons], lag_ratio=0.03),
                     run_time=1.0, what="30 statues")
        self.on += icons
        self.play_at(T.word(k, "10-ը"), LaggedStart(*[FadeIn(m) for m in teal], lag_ratio=0.08), FadeIn(cnt),
                     run_time=0.8, what="10 fit", sfx="ding", sfx_when="end")
        self.on += teal + [cnt]
        # three options, a random guess
        cx, cy, r = CX - 160, 1010, 92
        secs = VGroup(*[AnnularSector(inner_radius=0, outer_radius=px(r), angle=TAU / 3, start_angle=PI / 2 + i * TAU / 3,
                                      arc_center=P(cx, cy), fill_color=(fit if i == 0 else grey), fill_opacity=1,
                                      stroke_color=INK, stroke_width=sw(4)) for i in range(3)])
        wheel = VGroup(Circle(radius=px(r), stroke_color=INK, stroke_width=sw(5)).move_to(P(cx, cy)), secs)
        needle = VGroup(Line(P(cx, cy), P(cx, cy - r * 0.82), stroke_color=INK, stroke_width=sw(9)),
                        dot(12, INK)).set_z_index(3)
        needle[1].move_to(P(cx, cy))
        g_lab = lab("պատահական՝ 1/3", 38, INK, 900).move_to(P(CX + 150, cy))
        self.show(T.word(k, "Երեք"), wheel, needle, scale=0.7, what="three options")
        self.play_at(T.word(k, "պատահական"), Rotate(needle[0], angle=-(2 * TAU + TAU / 6), about_point=P(cx, cy)),
                     run_time=1.1, what="spin", sfx="swish")
        self.show(self.now, g_lab, shift=LEFT * px(16), what="1/3", sfx="ding", sfx_when="start")
        # London
        hd2 = self.head("Լոնդոն")
        cells2 = [(CX + (c - 2) * 140, 470 + r * 100) for r in range(3) for c in range(5)]
        hit2 = {0, 2, 3, 5, 6, 9, 11, 12, 14}
        icons2 = [mini_horse(x, y + 30, fit if i in hit2 else grey, 0.2) for i, (x, y) in enumerate(cells2)]
        cnt2 = chip("9 / 15", PANEL, INK, size=40, weight=900, line=INK, pad=(22, 10)).move_to(P(CX, 870))
        t = T.word(k, "Լոնդոնում")
        old = icons + teal + [cnt, hd]
        self.play_at(t, *[FadeOut(m) for m in old], FadeIn(hd2), run_time=0.35, what="to London")
        self.drop(*old)
        self.on = [m for m in self.on if m not in old] + [hd2]
        self.play_at(self.now, LaggedStart(*[FadeIn(m, scale=0.6) for m in icons2], lag_ratio=0.04), FadeIn(cnt2),
                     run_time=0.8, what="London 9 of 15")
        self.on += icons2 + [cnt2]
        no = chip("կոդ չէ", PINK, PANEL, size=34, weight=900, line=None, pad=(16, 8)).move_to(P(CX + 190, 870))
        self.show(T.word(k, "բայց"), no, scale=0.6, what="not a code", sfx="thud")

    # ---- 7. why
    def why(self):
        T, k = self.T, "why"
        hd = self.head("Ինչո՞ւ")
        sx, top, s = CX - 40, 935, 1.2
        st = self.stat("rear", sx, top, s, 300, 130)

        def build():
            self.put(hd, st)

        self.cut_to(T.start(k) - 0.4, build, what="to why")
        hz = st.horse
        self.play_at(T.word(k, "դրամատիկ"), pop(hz, 1.06), run_time=0.5, what="drama", sfx="swish")
        foot = (hz.hooves["HN"] + hz.hooves["HF"]) / 2
        arr = Arrow(hz[3].get_center(), foot + UP * px(60), buff=0, stroke_color=PINK, stroke_width=sw(12),
                    max_tip_length_to_length_ratio=0.25).set_z_index(5)
        arr.get_tip().set_fill(PINK)
        self.show(T.word(k, "ծանրությունը"), arr, shift=DOWN * px(20), what="weight")
        dots = VGroup(*[dot(15, YELLOW, INK, sw(4)).move_to(hz.hooves[n]).set_z_index(6) for n in ("HN", "HF")])
        self.show(T.word(k, "երկու", nth=0), dots, scale=0.4, what="two legs", sfx="pluck1", sfx_when="start")
        sn = snake_for(horse("rear", (sx, top), s, "reins", tail_down=True), top, s).set_z_index(-0.5)
        self.set_src(T.word(k, "Ֆալկոնեն"), SRC_TAIL)
        self.show(self.now, sn, shift=RIGHT * px(16), what="the snake")
        self.morph(T.word(k, "պոչը"), hz, "rear", s, tail_down=True, what="tail down to the snake")
        tail_dot = dot(15, YELLOW, INK, sw(4)).move_to(hz[2].get_end()).set_z_index(6)
        c1 = chip(W_WHY, PANEL, INK, size=32, weight=850, line=INK, pad=(18, 8)).move_to(P(CX, 345))
        self.show(T.word(k, "օձին"), tail_dot, c1, scale=0.6, what="third support", sfx="pluck2", sfx_when="start")
        c2 = chip("Ջեքսոն՝ միայն 2 հենարան", PANEL, INK, size=32, weight=850, line=INK, pad=(18, 8)).move_to(P(CX, 345))
        t = T.word(k, "Ջեքսոնի")
        self.morph(t, hz, "rear", s, tail_down=False, what="tail up")
        self.play_at(self.now, FadeOut(tail_dot), FadeOut(sn), FadeOut(c1), FadeIn(c2), run_time=0.35, what="Jackson")
        self.drop(tail_dot, sn, c1)
        self.on = [m for m in self.on if m not in (tail_dot, sn, c1)] + [c2]
        self.set_src(self.now, SRC_WHY)

    # ---- 8. Vardan
    def vardan(self):
        T, k = self.T, "vardan"
        hd = self.head("Վարդան Մամիկոնյան", 62)
        sx, top, s = CX, 935, 1.15
        pl = plinth(sx, top, 320, 140)
        tg = self.tag_m()

        def build():
            self.put(hd, pl)

        self.cut_to(T.start(k) - 0.4, build, what="to Vardan")
        yr = chip(W_VARDAN, PANEL, INK, size=34, weight=850, line=INK, pad=(18, 8)).move_to(P(CX, 335))
        self.show(T.word(k, "Ավարայրի"), yr, shift=DOWN * px(10), what="451")
        ghost = horse("rear", (sx, top), s, "sword", color=mix(STATUE, BG, 0.72))  # pale: only what the code expects
        ghost.at = (sx, top)
        note = chip("ըստ կոդի", PANEL, DIM, size=30, weight=800, line=DIM, pad=(14, 6)).move_to(P(800, 470))
        self.show(T.word(k, "Ըստ"), ghost, note, what="the code's horse")
        self.morph(T.word(k, "Երվանդ"), ghost, "fly", s, rider="sword", run_time=0.9, what="the real one",
                   sfx="whoosh")
        self.play_at(self.now, FadeOut(note), FadeIn(tg), run_time=0.3, what="tag")
        self.drop(note)
        self.on = [m for m in self.on if m is not note] + [tg]
        self.set_src(self.now, SRC_VARDAN)
        self.v = dict(pl=pl, hz=ghost, yr=yr)
        rings = VGroup(*[ring(ghost.hooves[n], 24) for n in ("FN", "FF", "HN", "HF")])
        self.show(T.word(k, "գետնին"), rings, scale=0.5, what="no hoof down", sfx="pluck1", sfx_when="start")
        cl = ghost[11]
        cring = Ellipse(width=cl.width + px(40), height=cl.height + px(40), stroke_color=YELLOW,
                        stroke_width=sw(10)).move_to(cl).set_z_index(6)
        self.play_at(T.word(k, "փոշու"), FadeOut(rings), Create(cring), run_time=0.5, what="the cloud",
                     sfx="ding", sfx_when="end")
        self.drop(rings)
        self.on = [m for m in self.on if m is not rings] + [cring]
        self.v["cring"] = cring

    def vardan_check(self):
        T, k = self.T, "vardan_check"
        v = self.v
        st = VGroup(v["pl"], v["hz"], v["cring"])
        self.set_src(T.start(k), None)
        self.play_at(T.start(k), st.animate.scale(0.66).move_to(P(275, 790)), run_time=0.6, what="statue aside")
        x = 715
        rows = [rule_row("4", "խաղաղ", x, 470, w=380, h=104), rule_row("1", "վերքից", x, 590, w=380, h=104),
                rule_row("2", "մարտում", x, 710, w=380, h=104)]
        self.show(self.now, *rows, shift=LEFT * px(20), what="the code")
        chk = check_mark(60).move_to(rows[2][0].get_corner(UR) + px(12) * (DOWN + LEFT)).set_z_index(Z_TEXT + 2)
        self.show(T.word(k, "մոտավորապես"), chk, scale=0.4, what="roughly", sfx="ding", sfx_when="start")
        row0 = rule_row("0", "", x, 860, w=380, h=104)
        qm = question_m(x - 20, 860, 80).set_z_index(Z_TEXT + 1)
        bottom = chip(W_VARDAN_CHECK, PANEL, INK, size=34, weight=850, line=INK, pad=(18, 8)).move_to(P(CX, 1070))
        self.show(T.word(k, "թռչող"), row0, qm, bottom, shift=UP * px(14), what="no rule for flying", sfx="thud")

    # ---- 9. David
    def david(self):
        T, k = self.T, "david"
        hd = self.head("Սասունցի Դավիթ", 64)
        sx, top, s = 315, 900, 1.08
        pool = Ellipse(width=px(500), height=px(96), fill_color=mix(TEAL, PANEL, 0.72), fill_opacity=1,
                       stroke_color=INK, stroke_width=sw(5)).move_to(P(sx, 1025)).set_z_index(-1)
        st = self.stat("rear", sx, top, s, 240, 120, rider="level")
        tg = self.tag_m()

        def build():
            self.put(hd, pool, st, tg)

        self.cut_to(T.start(k) - 0.4, build, what="to David")
        self.set_src(T.word(k, "Քոչարի"), SRC_DAVID)
        nm = chip("Քուռկիկ Ջալալի", PANEL, INK, size=32, weight=850, line=INK, pad=(16, 8)).move_to(P(735, 470))
        self.show(T.word(k, "Քուռկիկ"), nm, shift=LEFT * px(16), what="the horse's name")
        hz = st.horse
        rings = VGroup(*[ring(hz.hooves[n], 26) for n in ("HN", "HF")])
        self.show(T.word(k, "հետևի"), rings, scale=0.5, what="hind legs")
        c1 = info_card(735, 640, "Ըստ կոդի", "զոհվել է մարտում", swords_icon(40))
        self.show(T.word(k, "Ըստ"), c1, shift=LEFT * px(20), what="code says", sfx="pluck1", sfx_when="start")
        self.d = dict(nm=nm, c1=c1, rings=rings, st=st)

    def david_epic(self):
        T, k = self.T, "david_epic"
        d = self.d
        bk = book(90).move_to(P(620, 470))
        bl = lab("Էպոսում", 34, INK, 850).next_to(bk, RIGHT, buff=px(18))
        self.play_at(T.word(k, "էպոսում"), FadeOut(d["nm"]), FadeOut(d["rings"]), FadeIn(bk), FadeIn(bl),
                     run_time=0.4, what="the epic")
        self.drop(d["nm"], d["rings"])
        self.on = [m for m in self.on if m not in (d["nm"], d["rings"])] + [bk, bl]
        self.set_src(self.now, SRC_DAVID_EPIC)
        ar = arrow_icon(40)
        c2 = info_card(735, 880, "Էպոսում", "նետ, դավադրություն", ar)
        self.show(T.word(k, "նետով"), c2, shift=LEFT * px(40), what="arrow", sfx="swish", sfx_when="start")
        x = cross_mark(70).move_to(d["c1"][0].get_corner(UR) + px(10) * (DOWN + LEFT)).set_z_index(Z_TEXT + 2)
        self.show(T.word(k, "Մարտ"), x, scale=1.6, what="no battle", sfx="thud", run_time=0.3)
        stamp = chip("էպոսի հերոս", YELLOW, INK, size=36, weight=900, line=INK, pad=(18, 10)).rotate(0.12)
        stamp.move_to(P(315, 990)).set_z_index(Z_TEXT + 3)
        self.show(T.word(k, "հերոս"), stamp, scale=1.5, what="a hero of the epic", sfx="pop", run_time=0.3)

    # ---- 10. takeaway
    def takeaway(self):
        T, k = self.T, "takeaway"
        sts = [self.stat(p, x, 975, 0.55, 170, 80) for p, x in zip(("stand", "one_up", "rear"), (240, 500, 760))]
        tl = two_lines("Ոտքերը պատմում են", "քանդակագործի մասին", size1=66, size2=66, y1=430, y2=520,
                       fit=840).shift(LEFT * px(540 - CX))

        def build():
            self.put(*sts)

        self.cut_to(T.start(k) - 0.45, build, what="to takeaway")
        self.show(T.word(k, "ձիու"), tl[0], shift=UP * px(12), what="line 1")
        self.show(T.word(k, "քանդակագործի"), tl[1], tl[2], shift=UP * px(12), what="line 2", sfx="chime")

        def to_frame0():
            self.clear()
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
