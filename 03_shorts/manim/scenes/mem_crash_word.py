"""Crash word Short (03_shorts/mem_crash_word): the picture, timed from mem_crash_word/build/timeline.json
(DECISIONS #42, #44). Fifth of five Shorts from chapter 2 (memory) of "The Idiot Brain": one verb in the question and
the average speed estimate (Loftus & Palmer, 1974).

One drawn crash carries the video: two cars meet at a street crossing and NOTHING BREAKS (no glass, the headlamps stay
whole). The same picture, frame for frame, is the film on the classroom screens, the thought bubbles and the frames
on the cutting table (crash_pic(u): u 0 the first frame, 0.5 the cars meet, 1 at rest). Places: the crossing with a
witness (hook, takeaway), two classrooms (word .. glass), a diagram of the authors' hypothesis with the brain mascot
(two_sources), a courtroom (court, known). Facts and their checks: mem_crash_word/FACTS.md and PLAN.md.

Colours (one meaning each): teal = what was really seen (the car that hits, the film, the base length of every bar);
yellow = the word in the question (verb cards, the slot, the tint) and the highlighter; pink = what may have been
added (the surplus of the last bar, the third glass bar, dashed shards, the dashed figure in the cheese shop); mint =
roads and furniture; grey = guesses for the staged crashes, the group that was not asked.

Render from 03_shorts/manim/, always through lock.py:
  python lock.py mem_crash_word-preview -- uv run manim --disable_caching -o mem_crash_word_preview scenes/mem_crash_word.py MemCrashWord
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py mem_crash_word-final -- uv run manim --disable_caching -o mem_crash_word scenes/mem_crash_word.py MemCrashWord
Runtime: see RUNTIME below (measured on the render box).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403  (KitScene, lab, chip, tag, two_lines, src_line, rrect, poly, curve, mix, pop ...)
from characters import FACES, HEAD_R, L_FORE, L_UPPER, NEUTRAL, POSES, Brain, Head, Person, _lerp  # noqa: E402

RUNTIME = "540x960 preview at 30 fps with the voice: about 8.5 min on the laptop; a 15 fps try: about 6 min (2026-12-07)"
SRC_Y = 352

BROWN = mix(SKIN, INK, 0.55)
BLOND = mix(YELLOW, SKIN, 0.45)
TAN = mix(FAINT, BROWN, 0.45)
DARK = mix(INK, DIM, 0.45)
GREY = mix(FAINT, DIM, 0.45)
SILVER = mix(FAINT, PANEL, 0.3)
FILM = mix(INK, DIM, 0.25)
ROAD = mix(DIM, PANEL, 0.72)
PAVE = mix(FAINT, PANEL, 0.45)
GLASS = mix(HEAD, PANEL, 0.35)

# ---------------------------------------------------------------- words on screen (linted: see the report)
W_TITLE = ("Ի՞նչ արագությամբ էին գնում,", "երբ", "ջախջախվեցին", "իրար")
W_DRAWN = "նկարազարդում"
W_NAME = "Էլիզաբեթ Լոֆթուս"
W_SHEET = ("Ի՞նչ արագությամբ էին գնում", "մեքենաները, երբ", "իրար")
VERBS = ("հպվեցին", "խփվեցին", "դեմ առան", "բախվեցին", "ջախջախվեցին")   # contacted, hit, bumped, collided, smashed
KMH = (51, 55, 61, 63, 66)                                              # Loftus & Palmer 1974, Table 1, mph x 1.609
W_VERBS_TAG = "անգլերեն բայերի թարգմանություն"
W_MEAN = "միջին գնահատականը"
W_KMH = "կմ/ժ"
W_STAGED = "4 բեմադրված վթար"
STAGED = ((32, 61), (48, 58), (64, 64), (64, 58))                       # real speed, average guess (km/h)
W_GUESS = "գնահատական, կմ/ժ"
W_REAL = "իսկական, կմ/ժ"
W_1974 = "1974 · մեկ փորձ"
W_2021 = "2021՝ տարբերություն չգտան"
W_GLASS_Q = "Կոտրված ապակի տեսե՞լ եք"
W_NO_GLASS = "ապակի չկար"
W_OF50 = ("6-ը 50-ից", "7-ը 50-ից", "16-ը 50-ից")
W_WEEK = "1 շաբաթ անց"
W_HYP = "վարկած"
W_SEEN, W_HEARD = "տեսածը", "հետո լսածը"
W_MADE_UP = "հորինված օրինակ"
W_COURT_Q = ("Պանրի խանութի", "ո՞ր մասում", "էր ամբաստանյալը")
W_BAG1 = ("վաղ, առանց", "հուշող հարցերի")
W_BAG2 = ("հուշող հարցերից", "հետո")
W_STILL = "սխալ դեռ հնարավոր է"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "#2 Հիշողություն · «Ապուշ ուղեղը»"
W_END = ("Հիշողությունդ տեսագրություն չէ։", "Հարցի բառն էլ կարող է փոխել", "այն, ինչ պատմում ես")
SRC = {
    "lp1": "Loftus & Palmer, 1974 · 45 ուսանող, 7 տեսագրություն · բայերը՝ անգլերենից",
    "lp_conv": "Loftus & Palmer, 1974 · մղոն/ժամից վերածված",
    "rfs": "Raghunath, Fultz & Sanchez, 2021",
    "lp2": "Loftus & Palmer, 1974 · 150 ուսանող",
    "hyp": "Loftus & Palmer, 1974 · վարկած",
    "book": "Դին Բըրնեթ, «Ապուշ ուղեղը» · հորինված օրինակ",
    "wixted": "Wixted, Mickes & Fisher, 2018",
}


# ---------------------------------------------------------------- people: a Person with a bigger head and hands that hold
HAIR_PTS = {
    "slick": [(-1.0, 0.05), (-1.02, 0.45), (-0.7, 0.92), (0.0, 1.12), (0.7, 0.95), (1.02, 0.5), (1.0, 0.1), (0.82, 0.42),
              (0.35, 0.62), (-0.2, 0.55), (-0.62, 0.42), (-0.9, 0.2)],
    "bob": [(-1.12, -0.55), (-1.15, 0.3), (-0.8, 0.95), (0.0, 1.15), (0.8, 0.95), (1.15, 0.3), (1.12, -0.55), (0.88, -0.5),
            (0.86, 0.3), (0.4, 0.55), (-0.4, 0.55), (-0.86, 0.3), (-0.88, -0.5)],
    "bun": [(-1.0, 0.1), (-0.95, 0.6), (-0.5, 0.98), (-0.25, 1.05), (-0.3, 1.35), (0.0, 1.5), (0.3, 1.35), (0.25, 1.05),
            (0.5, 0.98), (0.95, 0.6), (1.0, 0.1), (0.7, 0.5), (0.0, 0.62), (-0.7, 0.5)],
    "short": [(-0.98, 0.25), (-0.85, 0.72), (-0.4, 1.0), (0.4, 1.0), (0.85, 0.72), (0.98, 0.25), (0.6, 0.6), (0.0, 0.7),
              (-0.6, 0.6)],
    "messy": [(-1.02, 0.1), (-1.1, 0.55), (-0.85, 0.75), (-0.8, 1.05), (-0.45, 0.95), (-0.25, 1.22), (0.05, 1.0),
              (0.35, 1.2), (0.5, 0.95), (0.85, 1.05), (0.85, 0.72), (1.1, 0.5), (1.02, 0.1), (0.8, 0.45), (0.3, 0.55),
              (-0.3, 0.52), (-0.8, 0.42)],
}
KEEP = object()  # Guy.act(): leave this hand as it is


class Guy(Person):
    """characters.Person with a head `hs` times bigger (the face reads on a phone), five hair styles, and hands that can
    hold a point: hold["l"] / hold["r"] = a Manim point, a function that returns one, or ("body", dx, up) (a point on the
    own torso); the arm then bends to reach it (two-link IK) whatever the pose says. The big head and any prop are drawn
    through Person's `over` hook. `extra` holds numbers that props read (how far a hand grip is squeezed, ...)."""

    def __init__(self, hs: float = 1.5, hair_style: str = "messy", **kw):
        self.hs = hs
        self.hair_style = hair_style
        self.hold = {"l": None, "r": None}
        self.extra: dict = {}
        super().__init__(**kw)
        self.over.insert(0, Guy._big_head)
        self.refresh()

    def refresh(self) -> "Person":
        """Swap the drawing in (no become(): it keeps caps, joints and layers, and is quicker)."""
        g = self._build()
        if self.z:
            g.set_z_index(self.z)
        self.submobjects = list(g.submobjects)
        return self

    # ---- geometry
    def _target(self, spec, j: dict) -> np.ndarray:
        if callable(spec):
            return np.array(spec(), dtype=float)
        if isinstance(spec, tuple) and len(spec) == 3 and spec[0] == "body":
            hip, neck = j["hip"], j["neck"]
            axis = (neck - hip) / np.linalg.norm(neck - hip)
            perp = np.array([axis[1], -axis[0]])
            return self._P(hip + (neck - hip) * spec[2] + perp * spec[1])
        return np.array(spec, dtype=float)

    def _joints(self) -> dict:
        j = Person._joints(self)
        for side, sx in (("l", -1), ("r", 1)):
            spec = self.hold[side]
            if spec is None:
                continue
            t = (self._target(spec, j) - self.anchor)[:2] / px(1) / self.k  # model px (the figure is not turned)
            s = j[side + "_sh"]
            v = t - s
            d = float(np.linalg.norm(v)) or 1.0
            d2 = min(max(d, 14.0), L_UPPER + L_FORE - 0.5)
            v = v / d * d2
            u, w = sx * v[0], -v[1]
            phi = np.arctan2(u, w)
            alpha = np.arccos(np.clip((L_UPPER ** 2 + d2 ** 2 - L_FORE ** 2) / (2 * L_UPPER * d2), -1.0, 1.0))
            a = phi + alpha * (1.0 if phi < 1.6 else -1.0)  # the elbow points out and down
            j[side + "_el"] = s + L_UPPER * np.array([sx * np.sin(a), -np.cos(a)])
            j[side + "_hand"] = s + v
        return j

    def top(self, above: float = 0.0) -> np.ndarray:
        """The top of the big head (Manim point), `above` model px higher."""
        j = Person._joints(self)
        return self._P(j["neck"] + j["head_axis"] * (HEAD_R * self.hs * 2 + 6.0 + above))

    def head_c(self) -> np.ndarray:
        j = Person._joints(self)
        return self._P(j["neck"] + j["head_axis"] * (HEAD_R * self.hs + 6.0))

    def chest(self, dx: float = 0.0, up: float = 0.6) -> np.ndarray:
        return self._target(("body", dx, up), Person._joints(self))

    # ---- one animation for pose, face, eyes, hands and prop numbers (several on one person would fight)
    def act(self, pose=None, face=None, look=None, l=KEEP, r=KEEP, extra: dict | None = None, **kw) -> UpdateFromAlphaFunc:
        """Blend to a pose (a POSES name or a dict of joint angles over the neutral pose), a face, a look; move a hand
        to a hold target (None: back to the pose's own arm). The start state is read when the animation starts."""
        st: dict = {}
        want = {"l": l, "r": r}

        def upd(m, t):
            if t <= 0:
                return
            if not st:
                st["pose"], st["face"], st["look"] = dict(m.pose), dict(m.face), m.look.copy()
                st["hand"] = {s: m.hand_point(s) for s in "lr"}
                st["extra"] = {k_: m.extra.get(k_, 0.0) for k_ in (extra or {})}
                st["b_pose"] = st["pose"] if pose is None else (dict(POSES[pose]) if isinstance(pose, str)
                                                                 else dict(NEUTRAL, **pose))
                st["b_face"] = st["face"] if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
                st["b_look"] = st["look"] if look is None else np.array(look, dtype=float)
            m.pose = _lerp(st["pose"], st["b_pose"], t)
            m.face = _lerp(st["face"], st["b_face"], t)
            m.look = st["look"] + (st["b_look"] - st["look"]) * t
            for k_, v in (extra or {}).items():
                m.extra[k_] = st["extra"][k_] + (v - st["extra"][k_]) * t
            for s in "lr":
                spec = want[s]
                if spec is KEEP:
                    continue
                a = st["hand"][s]
                if spec is None:
                    m.hold[s] = None
                    if t < 1:
                        m.hold[s] = a + (m.hand_point(s) - a) * t
                else:
                    b = m._target(spec, Person._joints(m))
                    m.hold[s] = spec if t >= 1 else a + (b - a) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    # ---- drawing
    def _hair(self, hc, ha, hp) -> VMobject:
        r = HEAD_R + 3
        pts = [self._P(hc + hp * x * r + ha * y * r) for x, y in HAIR_PTS[self.hair_style]]
        hair = VMobject(fill_color=self.hair_color, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(self.line_px * 0.8 * self.k))
        hair.set_points_smoothly(pts + pts[:1])
        return hair

    def _big_head(self, j: dict) -> VGroup:
        k0, hs = self.k, self.hs
        ha = j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        hc = (j["neck"] + ha * (HEAD_R * hs + 6.0)) / hs  # in the enlarged model's units
        self.k = k0 * hs
        try:
            head = Circle(radius=px(HEAD_R * self.k), fill_color=self.skin, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(self.line_px * k0)).move_to(self._P(hc))
            ears = VGroup(*[Circle(radius=px(8 * self.k), fill_color=self.skin, fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(self.line_px * 0.8 * k0)).move_to(self._P(hc + hp * sx * (HEAD_R - 2)))
                            for sx in (-1, 1)])
            big = VGroup(ears, head, self._hair(hc, ha, hp), self._face(hc, ha, hp))
        finally:
            self.k = k0
        return big


# ---------------------------------------------------------------- small drawing helpers
def ln(a: tuple, b: tuple, color=INK, width: float = LINE_W) -> Line:
    m = Line(P(*a), P(*b), stroke_color=color, stroke_width=sw(width))
    m.cap_style = CapStyleType.ROUND
    return m


def circ(x: float, y: float, r: float, fill=PANEL, line=INK, width: float = 5, opacity: float = 1.0) -> Circle:
    return Circle(radius=px(r), fill_color=fill or PANEL, fill_opacity=opacity if fill else 0, stroke_color=line or INK,
                  stroke_width=sw(width) if line else 0).move_to(P(x, y))


def room_card(floor_y: float, wall=PANEL, floor=FAINT, x0: float = 30, y0: float = 396, x1: float = 1050,
              y1: float = 1172) -> VGroup:
    """A room as a rounded card with a floor band."""
    g = VGroup(rrect(x0, y0, x1, y1, wall, INK, radius_px=30))
    pts = [(x0 + 3, floor_y), (x1 - 3, floor_y)]
    pts += [(x1 - 30 + 27 * np.cos(a), y1 - 30 + 27 * np.sin(a)) for a in np.linspace(0, PI / 2, 7)]
    pts += [(x0 + 30 + 27 * np.cos(a), y1 - 30 + 27 * np.sin(a)) for a in np.linspace(PI / 2, PI, 7)]
    g.add(Polygon(*[P(x, y) for x, y in pts], fill_color=floor, fill_opacity=1, stroke_width=0))
    g.add(ln((x0 + 3, floor_y), (x1 - 3, floor_y), INK, 4))
    return g



# ---------------------------------------------------------------- the crash: one picture, everywhere the same
PIC = (30, 396, 1050, 1172)        # the crossing's card in the hook (x0, y0, x1, y1)
FILM_VIEW = (50, 520, 950, 1080)   # the part of it that is the film on the screens (900 x 560)
RX0, RX1 = 440, 640                # the road that runs down the picture
RY0, RY1 = 690, 890                # the road that runs across
CAR_L, CAR_W = 190, 86
HIT = (447, 840)                   # where the teal car's nose meets the other car's side
MINT_CAR = mix(MINT, PANEL, 0.45)


def crash_state(u: float) -> tuple:
    """u 0..1: 0 the first frame, 0.5 the cars meet, 1 at rest. Returns (teal x, y, heading), (mint x, y, heading), e
    (0..1: how far the slide after the hit has gone). The approach is at a steady speed; nothing breaks."""
    a = min(u, 0.5) / 0.5
    b = max(0.0, u - 0.5) / 0.5
    e = 1 - (1 - b) ** 2.4
    return (152 + 200 * a + 30 * e, 840, 0.0), (490 + 52 * e, 630 + 200 * a + 26 * e, -PI / 2 + 0.35 * e), e


def car_m(color, k: float = 1.0) -> VGroup:
    """A car from above, nose to the right, centred on ORIGIN. The headlamps are whole, always."""
    L, W = px(CAR_L * k), px(CAR_W * k)
    lw = sw(max(1.6, 5 * k))
    body = RoundedRectangle(width=L, height=W, corner_radius=W * 0.3, fill_color=color, fill_opacity=1, stroke_color=INK,
                            stroke_width=lw)
    roof = RoundedRectangle(width=L * 0.34, height=W * 0.74, corner_radius=W * 0.16, fill_color=mix(color, PANEL, 0.35),
                            fill_opacity=1, stroke_color=INK, stroke_width=lw * 0.6).shift(LEFT * L * 0.06)

    def quad(pts):
        return Polygon(*[np.array([x * L, y * W, 0.0]) for x, y in pts], fill_color=GLASS, fill_opacity=1, stroke_color=INK,
                       stroke_width=lw * 0.6)

    wind = quad([(0.11, 0.37), (0.25, 0.3), (0.25, -0.3), (0.11, -0.37)])
    rear = quad([(-0.23, 0.37), (-0.34, 0.3), (-0.34, -0.3), (-0.23, -0.37)])
    lamps = VGroup(*[RoundedRectangle(width=L * 0.05, height=W * 0.2, corner_radius=W * 0.05, fill_color=PANEL, fill_opacity=1,
                                      stroke_color=INK, stroke_width=lw * 0.5).move_to(np.array([L * 0.465, sy * W * 0.31, 0.0]))
                     for sy in (-1, 1)])
    mirrors = VGroup(*[RoundedRectangle(width=L * 0.05, height=W * 0.1, corner_radius=W * 0.03, fill_color=color, fill_opacity=1,
                                        stroke_color=INK, stroke_width=lw * 0.5).move_to(np.array([L * 0.17, sy * W * 0.54, 0.0]))
                       for sy in (-1, 1)])
    return VGroup(mirrors, body, wind, rear, roof, lamps)


def view_map(view: tuple, at: tuple, k: float):
    """Picture px -> Manim point, for a view whose top-left corner sits at `at` (Remotion px) at scale k."""
    return lambda x, y: P(at[0] + (x - view[0]) * k, at[1] + (y - view[1]) * k)


def crash_bg(view: tuple = FILM_VIEW, at: tuple = (50, 520), k: float = 1.0) -> VGroup:
    """The crossing from above, cut to `view`: pavement, two roads, centre dashes, two zebra crossings."""
    vx0, vy0, vx1, vy1 = view
    Q = view_map(view, at, k)

    def box(x0, y0, x1, y1, fill):
        x0, x1, y0, y1 = max(x0, vx0), min(x1, vx1), max(y0, vy0), min(y1, vy1)
        if x1 - x0 < 1 or y1 - y0 < 1:
            return VGroup()
        return Rectangle(width=px((x1 - x0) * k), height=px((y1 - y0) * k), fill_color=fill, fill_opacity=1,
                         stroke_width=0).move_to(Q((x0 + x1) / 2, (y0 + y1) / 2))

    g = VGroup(box(vx0, vy0, vx1, vy1, PAVE), box(vx0, RY0, vx1, RY1, ROAD), box(RX0, vy0, RX1, vy1, ROAD))
    kerb = sw(max(1.2, 3.5 * k))
    for xa, xb in ((vx0, RX0), (RX1, vx1)):
        for y in (RY0, RY1):
            g.add(Line(Q(xa, y), Q(xb, y), stroke_color=INK, stroke_width=kerb))
    for ya, yb in ((vy0, RY0), (RY1, vy1)):
        for x in (RX0, RX1):
            g.add(Line(Q(x, ya), Q(x, yb), stroke_color=INK, stroke_width=kerb))
    cy, cx = (RY0 + RY1) / 2, (RX0 + RX1) / 2
    for x in list(np.arange(vx0 + 14, 330, 62)) + list(np.arange(RX1 + 30, vx1 - 30, 62)):
        g.add(box(x, cy - 5, x + 34, cy + 5, PANEL))
    for y in list(np.arange(vy0 + 14, 580, 62)) + list(np.arange(RY1 + 30, vy1 - 30, 62)):
        g.add(box(cx - 5, y, cx + 5, y + 34, PANEL))
    for y in np.arange(RY0 + 13, RY1 - 12, 30):
        g.add(box(346, y, 416, y + 16, PANEL))
    for x in np.arange(RX0 + 13, RX1 - 12, 30):
        g.add(box(x, 600, x + 16, 670, PANEL))
    return g


def crash_cars(u: float, view: tuple = FILM_VIEW, at: tuple = (50, 520), k: float = 1.0) -> VGroup:
    """The two cars at moment u, the skid marks and the puff of dust (and nothing else: nothing breaks)."""
    Q = view_map(view, at, k)
    (tx, ty, th), (mx, my, mh), e = crash_state(u)
    g = VGroup()
    if e > 0.01:
        for dy in (-28, 28):
            g.add(Line(Q(352 - 62, ty + dy), Q(352 - 62 + 30 * e, ty + dy), stroke_color=DARK, stroke_width=sw(max(1.2, 6 * k)),
                       stroke_opacity=0.55))
    g.add(car_m(MINT_CAR, k).rotate(mh).move_to(Q(mx, my)), car_m(TEAL, k).rotate(th).move_to(Q(tx, ty)))
    if 0.01 < e < 0.97:
        for dx, dy, r in ((0, -34, 20), (18, 4, 26), (-6, 36, 18), (30, -22, 14)):
            g.add(Circle(radius=px((r * (0.5 + 0.9 * e)) * k), fill_color=PANEL, fill_opacity=0.9 * (1 - e) ** 0.7, stroke_color=DIM,
                         stroke_width=sw(max(1.0, 3 * k)), stroke_opacity=(1 - e) ** 0.7).move_to(
                Q(HIT[0] + dx * (0.4 + e), HIT[1] + dy * (0.4 + e) - 30 * e)))
    return g


def dial_m(needle: float, w: float = 280) -> VGroup:
    """A speedometer without numbers (the half disc's centre on ORIGIN); needle: -1 (left) .. 1 (right)."""
    r = px(w / 2)
    face = AnnularSector(inner_radius=0, outer_radius=r, start_angle=0, angle=PI, fill_color=PANEL, fill_opacity=1,
                         stroke_color=INK, stroke_width=sw(6))
    base = Line(LEFT * r, RIGHT * r, stroke_color=INK, stroke_width=sw(6))
    ticks = VGroup(*[Line(r * 0.8 * np.array([np.cos(a), np.sin(a), 0]), r * 0.93 * np.array([np.cos(a), np.sin(a), 0]),
                          stroke_color=INK, stroke_width=sw(5 if i % 2 == 0 else 3)) for i, a in enumerate(np.linspace(0.12, PI - 0.12, 13))])
    a = PI / 2 - needle * 1.25
    hand = Line(ORIGIN, r * 0.74 * np.array([np.cos(a), np.sin(a), 0.0]), stroke_color=PINK, stroke_width=sw(9))
    hand.cap_style = CapStyleType.ROUND
    hub = Circle(radius=px(13), fill_color=INK, fill_opacity=1, stroke_width=0)
    return VGroup(face, ticks, base, hand, hub)


def back_head(p: Guy, j: dict) -> VGroup:
    """Seen from behind: the big head is all hair (an `over` prop that covers the face)."""
    ha = j["head_axis"]
    hp = np.array([ha[1], -ha[0]])
    c = j["neck"] + ha * (HEAD_R * p.hs + 6.0)
    r = HEAD_R * p.hs
    ears = VGroup(*[Circle(radius=px(8 * p.hs * p.k), fill_color=p.skin, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(p.line_px * 0.8 * p.k)).move_to(p._P(c + hp * sx * (r - 2))) for sx in (-1, 1)])
    hair = Circle(radius=px(r * p.k), fill_color=p.hair_color, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(p.line_px * p.k)).move_to(p._P(c))
    nape = Polygon(p._P(c - ha * r * 0.7 - hp * r * 0.42), p._P(c - ha * r * 0.7 + hp * r * 0.42), p._P(c - ha * r * 1.02),
                   fill_color=p.skin, fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * 0.7 * p.k))
    return VGroup(ears, nape, hair)


def kiosk_m() -> VGroup:
    """A street kiosk at the lower right corner of the crossing."""
    box = rrect(742, 968, 962, 1128, PANEL, INK, radius_px=8)
    win = rrect(772, 1010, 932, 1078, GLASS, INK, line_px=4, radius_px=6)
    shelf = ln((762, 1086), (942, 1086), INK, 6)
    awning = VGroup()
    for i in range(6):
        x = 730 + 41 * i
        awning.add(poly([(x, 950), (x + 41, 950), (x + 41, 996), (x + 20, 1008), (x, 996)], MINT if i % 2 == 0 else PANEL, INK,
                        line_px=4))
    return VGroup(box, win, shelf, awning, *[circ(796 + 56 * i, 1050, 12, FAINT, INK, 3) for i in range(3)])


def street_extras() -> VGroup:
    """What stands around the crossing in the hook: trees, a traffic light, the kiosk."""
    trees = VGroup(*[VGroup(circ(x, y, r, HEAD, INK, 5), circ(x - r * 0.25, y - r * 0.2, r * 0.22, MINT, None))
                     for x, y, r in ((128, 500, 54), (270, 596, 46), (348, 468, 46))])
    light = VGroup(rrect(664, 620, 696, 684, DARK, INK, line_px=4, radius_px=8),
                   *[circ(680, 634 + 18 * i, 6, MINT if i == 2 else FAINT, None) for i in range(3)])
    return VGroup(trees, light, kiosk_m())


# ---------------------------------------------------------------- the classroom
SCR = (330, 432, 930, 805)         # the projection screen: FILM_VIEW at 2/3
SCR_K = 2 / 3
ST_X = (110, 280, 450, 620, 790)   # five students, seen from behind
SLOT_Y = 1000


def clipboard_prop(p: Guy, j: dict) -> VGroup:
    """A clipboard held in front of the body."""
    hip, neck = j["hip"], j["neck"]
    c = hip + (neck - hip) * 0.4
    k = p.k

    def Q(x, y):
        return p._P(c + np.array([x, y]))

    board = Polygon(Q(-34, -38), Q(34, -38), Q(34, 38), Q(-34, 38), fill_color=TAN, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4.5 * k))
    board.round_corners(radius=px(6 * k))
    sheet = Polygon(Q(-27, -32), Q(27, -32), Q(27, 26), Q(-27, 26), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(3 * k))
    clip = Polygon(Q(-13, 28), Q(13, 28), Q(13, 42), Q(-13, 42), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(3 * k))
    rows = VGroup(*[Line(Q(-19, y), Q(19 - 8 * (i % 2), y), stroke_color=FAINT, stroke_width=sw(3.5 * k))
                    for i, y in enumerate((12, 0, -12, -24))])
    hands = VGroup(*[Circle(radius=px(11 * k), fill_color=p.skin, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(p.line_px * 0.8 * k)).move_to(p._P(j[s_ + "_hand"])) for s_ in ("l", "r")])
    return VGroup(board, sheet, rows, clip, hands)


def researcher() -> Guy:
    """The researcher: a drawn figure with a clipboard, not a likeness."""
    g = Guy(height_px=360, hs=1.4, hair_style="bob", hair=INK, torso=DARK, face="smile")
    g.over.append(clipboard_prop)
    g.hold["l"], g.hold["r"] = ("body", -30.0, 0.4), ("body", 30.0, 0.4)
    return g


def student_back(i: int) -> Guy:
    tops = (MINT, TAN, PANEL, DIM, mix(MINT, PANEL, 0.5))
    hairs = (("short", INK), ("bob", BROWN), ("bun", INK), ("short", BLOND), ("messy", BROWN))
    g = Guy(height_px=300, hs=1.4, hair_style=hairs[i][0], hair=hairs[i][1], torso=tops[i], legs=False)
    g.over.append(back_head)
    g.hold["l"], g.hold["r"] = ("body", -34.0, 0.74), ("body", 34.0, 0.74)
    return g.place(P(ST_X[i], 1280))


def classroom_m() -> dict:
    """A darkened classroom from the back: the screen, a projector on a cart with its beam, one long desk."""
    wall = mix(DIM, PANEL, 0.42)
    room = room_card(1004, wall=wall, floor=mix(DIM, FAINT, 0.55)).set_z_index(-12)
    x0, y0, x1, y1 = SCR
    screen = VGroup(rrect(x0 - 10, y0 - 10, x1 + 10, y1 + 10, PANEL, INK, radius_px=6),
                    rrect(x0 - 26, y0 - 26, x1 + 26, y0 - 8, DIM, INK, line_px=5, radius_px=8)).set_z_index(-11)
    edge = rrect(x0, y0, x1, y1, None, INK, line_px=5, radius_px=0).set_z_index(-7)
    beam = poly([(928, 972), (x0, y1), (x1, y0)], YELLOW, None, opacity=0.13).set_z_index(-6)
    proj = VGroup(ln((962, 1010), (938, 1120), INK, 6), ln((962, 1010), (992, 1120), INK, 6),
                  rrect(920, 946, 1014, 1010, DIM, INK, radius_px=10), circ(946, 932, 26, DARK, INK, 5), circ(994, 932, 26, DARK, INK, 5),
                  circ(946, 932, 6, PANEL, None), circ(994, 932, 6, PANEL, None), rrect(900, 962, 924, 990, PANEL, INK, line_px=4, radius_px=5),
                  rrect(906, 1114, 1022, 1132, TAN, INK, line_px=5, radius_px=6)).set_z_index(-5)
    desk = VGroup(rrect(40, 1100, 880, 1168, TAN, INK, radius_px=10), ln((54, 1124), (866, 1124), mix(TAN, INK, 0.3), 3)).set_z_index(4)
    return {"room": room, "screen": screen, "edge": edge, "beam": beam, "proj": proj, "desk": desk}


def verb_card(text: str, w: float = 318, h: float = 66, size: float = 40, fill=YELLOW) -> VGroup:
    box = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(12), fill_color=fill, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(5))
    return VGroup(box, label(text, size=size, weight=900).move_to(box))


# ---------------------------------------------------------------- the second experiment: three groups of fifty
G_X = (60, 390, 720)               # the groups' left edges; each is 300 px wide (10 heads of 30 px)
G_Y, G_DY = 928, 44                # the first row of heads, the row pitch
SCR2 = (315, 416, 765, 696)        # the screen of the second room: FILM_VIEW at 0.5
YES = (6, 7, 16)                   # "yes, I saw broken glass" out of 50: not asked, "hit", "smashed"


def tiny_head(d: float, hair, kind: int) -> VGroup:
    """A head of a crowd, d px across: skull, a cap of hair, two eyes (four shapes, cheap to draw 150 times)."""
    r = px(d / 2)
    skull = Circle(radius=r, fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5))
    a0, a1 = ((0.2, PI - 0.4), (-0.35, PI + 0.7), (0.0, PI))[kind]
    cap = AnnularSector(inner_radius=r * (0.0 if kind != 1 else 0.0), outer_radius=r * 1.06, start_angle=a0, angle=a1, fill_color=hair,
                        fill_opacity=1, stroke_color=INK, stroke_width=sw(2))
    face = Circle(radius=r * 0.72, fill_color=SKIN, fill_opacity=1, stroke_width=0).shift(DOWN * r * 0.3)
    eyes = VGroup(*[Circle(radius=r * 0.11, fill_color=INK, fill_opacity=1, stroke_width=0).shift(np.array([sx * r * 0.32, -r * 0.2, 0.0]))
                    for sx in (-1, 1)])
    return VGroup(skull, cap, face, eyes)


def shard_m(size: float = 20) -> VMobject:
    """A shard of glass, pink: what may have been added."""
    s_ = px(size)
    m = Polygon(np.array([-0.3 * s_, -0.5 * s_, 0]), np.array([0.5 * s_, -0.2 * s_, 0]), np.array([0.1 * s_, 0.6 * s_, 0]),
                fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.5))
    return m


def calendar_m() -> VGroup:
    """A wall calendar (x 786-916, y 446-600)."""
    return VGroup(rrect(806, 458, 936, 600, PANEL, INK, radius_px=10), rrect(806, 458, 936, 494, DIM, INK, radius_px=10),
                  *[circ(x, 456, 7, PANEL, INK, 3.5) for x in (836, 906)],
                  *[ln((826, y), (916, y), FAINT, 4) for y in (520, 544, 568)])


# ---------------------------------------------------------------- the cutting room: the authors' hypothesis as a diagram
FR_K = 0.22                         # a frame of film on the table: FILM_VIEW at this scale (171 x 106)
FR_X = (233, 438, 643, 848)         # the four frames' centres
FR_Y = 846
FR_U = (0.2, 0.42, 0.56, 1.0)       # which moments of the crash they show


def reel_m(x: float, y: float, r: float, color, film: bool) -> VGroup:
    """A reel on the cutting table; film: wound film shows between the flanges."""
    g = VGroup(circ(x, y, r, FAINT, INK, 5))
    if film:
        g.add(circ(x, y, r * 0.78, FILM, INK, 3))
    g.add(*[circ(x + r * 0.5 * np.cos(a), y - r * 0.5 * np.sin(a), r * 0.17, BG, INK, 3.5) for a in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3)],
          circ(x, y, r * 0.16, color, INK, 4))
    return g


def film_base() -> VGroup:
    """The strip of film on the table (dark, with sprocket holes)."""
    g = VGroup(rrect(122, FR_Y - 94, 958, FR_Y + 94, FILM, INK, radius_px=10))
    for x in np.arange(146, 946, 39):
        for y in (FR_Y - 79, FR_Y + 79):
            g.add(rrect(x, y - 6, x + 16, y + 6, PANEL, None, radius_px=3))
    return g


def speed_lines(x: float, y: float, k: float, n: int = 3, length: float = 60) -> VGroup:
    """Motion lines behind the teal car in a frame: longer = it looks faster (drawn in picture px, mapped by k)."""
    return VGroup(*[Line(P(x - length * k, y + dy * k), P(x, y + dy * k), stroke_color=INK, stroke_width=sw(3)) for dy in (-26, 0, 26)[:n]])


def shards_m(at: np.ndarray, k: float = 1.0) -> VGroup:
    """A dashed pink outline of shards: an inference, supplied by nobody."""
    g = VGroup()
    for dx, dy, rot, sz in ((-16, 6, 0.3, 20), (8, -12, 1.4, 24), (20, 12, 2.3, 18)):
        tri = Polygon(np.array([-0.4, -0.5, 0]) * px(sz * k), np.array([0.5, -0.2, 0]) * px(sz * k), np.array([0.05, 0.6, 0]) * px(sz * k),
                      stroke_color=PINK, stroke_width=sw(4), fill_opacity=0).rotate(rot)
        g.add(DashedVMobject(tri, num_dashes=9, dashed_ratio=0.6).move_to(at + np.array([px(dx * k), px(-dy * k), 0.0])))
    return g


# ---------------------------------------------------------------- the courtroom and the cheese shop (an invented example)
TB = (566, 598, 1016, 784)          # the witness's thought bubble (x0, y0, x1, y1)
SHOP = (590, 616, 992, 768)         # the picture inside it


def courtroom_m() -> dict:
    room = room_card(1090, floor=mix(TAN, PANEL, 0.45)).set_z_index(-12)
    wood = mix(TAN, PANEL, 0.3)
    wall = VGroup(rrect(33, 936, 1047, 1090, wood, None, radius_px=0), ln((33, 936), (1047, 936), INK, 4),
                  *[ln((x, 950), (x, 1080), mix(TAN, INK, 0.25), 3) for x in range(120, 1040, 116)]).set_z_index(-11)
    bench = VGroup(rrect(356, 544, 724, 606, TAN, INK, radius_px=8), rrect(336, 518, 744, 550, mix(TAN, INK, 0.25), INK, radius_px=8),
                   rrect(620, 502, 690, 520, DARK, INK, line_px=4, radius_px=5)).set_z_index(-6)
    box = VGroup(rrect(768, 992, 992, 1152, TAN, INK, radius_px=10), rrect(754, 974, 1006, 1000, mix(TAN, INK, 0.25), INK, radius_px=8),
                 ln((800, 1030), (960, 1030), mix(TAN, INK, 0.3), 3)).set_z_index(4)
    return {"room": room, "wall": wall, "bench": bench, "box": box}


def gavel_m() -> VGroup:
    """A gavel: its handle's end on ORIGIN, the head up and to the left."""
    d = np.array([-0.5, 0.86, 0.0])
    n = np.array([0.86, 0.5, 0.0])
    handle = Line(ORIGIN, d * px(62), stroke_color=INK, stroke_width=sw(8))
    head = Polygon(*[d * px(62) + n * px(a) + d * px(b) for a, b in ((-26, -12), (26, -12), (26, 12), (-26, 12))], fill_color=TAN,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    return VGroup(handle, head)


def cheese_m(kind: str, r: float) -> VGroup:
    """A cheese r px in radius: a wheel, a wedge, or the wheel with blue veins."""
    if kind == "wedge":
        return VGroup(Polygon(np.array([-px(r), -px(r * 0.5), 0]), np.array([px(r), -px(r * 0.5), 0]), np.array([px(r * 0.7), px(r * 0.6), 0]),
                              fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)),
                      Circle(radius=px(r * 0.14), fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(RIGHT * px(r * 0.3)))
    veined = kind == "veined"
    g = VGroup(Ellipse(width=px(2 * r), height=px(1.3 * r), fill_color=PANEL if veined else YELLOW, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(3.5)))
    if veined:
        for pts in ([(-0.6, 0.1), (-0.3, 0.3), (-0.1, 0.0)], [(0.1, 0.35), (0.3, 0.05), (0.6, 0.15)], [(-0.25, -0.3), (0.05, -0.2), (0.4, -0.35)]):
            v = VMobject(stroke_color=TEAL, stroke_width=sw(3.5))
            v.set_points_smoothly([np.array([px(x * r), px(y * r), 0.0]) for x, y in pts])
            g.add(v)
    else:
        g.add(*[Circle(radius=px(r * 0.12), fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(np.array([px(x * r), px(y * r), 0]))
                for x, y in ((-0.4, 0.1), (0.3, 0.2), (0.1, -0.25))])
    return g


def shop_out() -> VGroup:
    """The cheese shop from the street: an awning, a window with cheeses, a door. Nobody there."""
    x0, y0, x1, y1 = SHOP
    g = VGroup(rrect(x0, y0 + 30, x1, y1, PANEL, INK, line_px=4.5, radius_px=6))
    n = 8
    w = (x1 - x0 + 24) / n
    for i in range(n):
        xa = x0 - 12 + w * i
        g.add(poly([(xa, y0 + 10), (xa + w, y0 + 10), (xa + w, y0 + 48), (xa + w / 2, y0 + 58), (xa, y0 + 48)], MINT if i % 2 == 0 else PANEL, INK,
                   line_px=3.5))
    g.add(rrect(x0 + 24, y0 + 72, x0 + 250, y1 - 16, GLASS, INK, line_px=4, radius_px=5),
          *[cheese_m(k_, 22).move_to(P(x0 + 70 + 68 * i, y1 - 44)) for i, k_ in enumerate(("wheel", "wedge", "wheel"))],
          rrect(x1 - 118, y0 + 72, x1 - 30, y1, TAN, INK, line_px=4, radius_px=5), circ(x1 - 46, (y0 + 72 + y1) / 2 + 6, 5, INK, None))
    return g


def shop_in() -> VGroup:
    """Inside the shop: shelves and a counter with cheeses; the wheel with blue veins stands at the right."""
    x0, y0, x1, y1 = SHOP
    g = VGroup(rrect(x0, y0, x1, y1, mix(HEAD, PANEL, 0.5), INK, line_px=4.5, radius_px=6))
    for y in (y0 + 44, y0 + 86):
        g.add(ln((x0 + 16, y), (x1 - 16, y), INK, 4))
    g.add(*[cheese_m("wheel" if i % 2 else "wedge", 13).move_to(P(x0 + 50 + 62 * i, y0 + 30 + (42 if i % 3 == 0 else 0))) for i in range(6)])
    g.add(rrect(x0, y1 - 46, x1, y1, TAN, INK, line_px=4.5, radius_px=6),
          cheese_m("wheel", 20).move_to(P(x0 + 70, y1 - 60)), cheese_m("wedge", 20).move_to(P(x0 + 150, y1 - 58)),
          cheese_m("veined", 24).move_to(P(x1 - 70, y1 - 62)))
    return g


def figure_m(h: float, solid: bool) -> VGroup:
    """A person as a pink outline (dashed: put there by the question) or filled (now "remembered"). Feet on ORIGIN."""
    head = Circle(radius=px(h * 0.16), stroke_color=PINK, stroke_width=sw(4.5), fill_color=PINK, fill_opacity=0.85 if solid else 0).shift(
        UP * px(h * 0.84))
    body = RoundedRectangle(width=px(h * 0.4), height=px(h * 0.64), corner_radius=px(h * 0.16), stroke_color=PINK, stroke_width=sw(4.5),
                            fill_color=PINK, fill_opacity=0.85 if solid else 0).shift(UP * px(h * 0.34))
    if solid:
        return VGroup(body, head)
    return VGroup(DashedVMobject(body, num_dashes=16, dashed_ratio=0.6), DashedVMobject(head, num_dashes=9, dashed_ratio=0.6))


# ---------------------------------------------------------------- the scene
class MemCrashWord(KitScene):
    SHORT = "mem_crash_word"

    def get_moving_and_static_mobjects(self, animations):
        """Draw everything in every frame from the scene's own list: the people here swap their parts in on every
        redraw, so a list of parts taken at the start of an animation would show the old parts until it ends."""
        return list_update(self.mobjects, self.foreground_mobjects), []

    # ---------------------------------------------------------------- camera and small tools
    def cam_to(self, s: float, world: tuple, screen: tuple = (540, 960), **kw):
        c = P(world[0] + s * (540 - screen[0]), world[1] + s * (960 - screen[1]))
        return self.camera.frame.animate(**kw).set(width=config.frame_width * s).move_to(c)

    def cam_home(self, **kw):
        return self.camera.frame.animate(**kw).set(width=config.frame_width).move_to(ORIGIN)

    def new_src(self, key: str) -> list:
        old = getattr(self, "src", None)
        self.src = src_line(SRC[key], y=SRC_Y)
        out = [FadeIn(self.src)]
        if old is not None and old in self.mobjects:
            out.append(FadeOut(old))
        return out

    def slide(self, t: float, old: list, plain: list, people: list, side: int = 1, run_time: float = 0.7, what: str = "slide"):
        """The camera slides to a place built beside this one; then the old place is dropped and the new one is put
        where the old one was, so every later coordinate is an ordinary one."""
        off = RIGHT * side * px(1120)
        for m in plain:
            m.shift(off)
        for p in people:
            p.place(p.anchor + off)
        self.add(*plain, *people)
        self.play_at(t, self.camera.frame.animate.shift(off), run_time=run_time, rate_func=rate_functions.ease_in_out_sine,
                     what=what)
        self.drop(*old)
        for m in plain:
            m.shift(-off)
        for p in people:
            p.place(p.anchor - off)
        self.camera.frame.shift(-off)

    def film(self, u: ValueTracker, view: tuple, at: tuple, k: float, z: float = 0) -> Mobject:
        """The cars of the crash, redrawn from the tracker u (the same picture wherever it is shown)."""
        return always_redraw(lambda: crash_cars(u.get_value(), view, at, k).set_z_index(z))

    # ---------------------------------------------------------------- the crossing (frame 0 and the takeaway)
    def crossing(self) -> dict:
        l1 = lab(W_TITLE[0], 60, INK, 900).move_to(P(540, 206))
        l2 = lab(" ".join(W_TITLE[1:]), 60, INK, 900).move_to(P(540, 282))
        n0 = len(label(W_TITLE[1], 60))
        verb = VGroup(*l2[n0:n0 + len(label(W_TITLE[2], 60))])
        hl = hilite(verb, pad=(14, 8))
        tag_ = tag(W_DRAWN, size=30).move_to(P(540, 356))
        view = (34, 400, 1046, 1168)
        bg = crash_bg(view, (34, 400), 1.0).set_z_index(-10)
        frame_ = rrect(*PIC, None, INK, radius_px=16).set_z_index(-4)
        extras = street_extras().set_z_index(-6)
        who = Guy(height_px=262, hs=1.5, hair_style="short", hair=BROWN, torso=DIM, face="smile")
        who.over.append(back_head)
        who.pose = dict(NEUTRAL, la=0.9, le=1.5, ra=0.9, re=1.5)
        who.place(P(150, 1162))
        return {"l1": l1, "l2": l2, "hl": hl, "tag": tag_, "bg": bg, "frame": frame_, "extras": extras, "who": who, "view": view}

    def hook(self):
        T = self.T
        c = self.crossing()
        self.c0 = c
        u = ValueTracker(0.0)
        cars = self.film(u, c["view"], (34, 400), 1.0, z=-7)
        self.add(c["bg"], cars, c["extras"], c["frame"], c["who"], c["hl"], c["l1"], c["l2"], c["tag"])
        self.wait(1 / config.frame_rate)
        who = c["who"]
        # look at this crash: the two cars drive in at a steady speed and meet; nothing breaks
        t_hit = T.word("hook", "վթարին") + 0.35
        self.play(u.animate(rate_func=linear).set_value(0.5), run_time=max(0.4, t_hit - self.now))
        self.sfx("thud", gain=0.7)
        u.add_updater(lambda m, dt: m.set_value(min(1.0, m.get_value() + dt / 1.6)))
        self.add(u)
        self.play(who.act(pose=dict(la=2.1, le=0.8, ra=2.1, re=0.8, bob=12.0)), run_time=0.22)
        # how fast: a dial without numbers, its needle free
        tt = ValueTracker(0.0)
        tt.add_updater(lambda m, dt: m.increment_value(dt))
        dial_at = P(850, 600)
        dial = always_redraw(lambda: dial_m(0.75 * np.sin(2.1 * tt.get_value()) + 0.2 * np.sin(5.3 * tt.get_value())).shift(dial_at).set_z_index(5))
        pop_ = dial_m(0.0).shift(dial_at).set_z_index(5)
        self.play_at(T.word("hook", "Ի՞նչ") + 0.05, FadeIn(pop_, scale=0.4), who.act(pose=dict(la=0.9, le=1.5, ra=0.9, re=1.5)),
                     run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.drop(pop_)
        self.add(tt, dial)
        self.play_at(T.word("hook", "ջախջախվեցին") - 0.05, c["hl"].animate(rate_func=there_and_back).scale(1.18), run_time=0.6)
        # the pause: three dots blink under the dial: pick a number
        dots = VGroup(*[circ(800 + 50 * i, 648, 11, INK, None) for i in range(3)]).set_z_index(5)
        t_end = T.start("word") - 0.05
        u.clear_updaters()
        u.set_value(1.0)
        self.play_at(T.end("hook") + 0.1, LaggedStart(*[FadeIn(d, scale=0.3) for d in dots], lag_ratio=0.3), run_time=0.6)
        while t_end - self.now > 0.75:
            self.play(LaggedStart(*[d.animate(rate_func=there_and_back).scale(1.6) for d in dots], lag_ratio=0.3), run_time=0.7)
        self.hook_all = [c["bg"], cars, c["extras"], c["frame"], who, c["hl"], c["l1"], c["l2"], c["tag"], dial, tt, dots, u]

    # ---------------------------------------------------------------- word: the crossing was a film; only the verb changes
    def replay(self, u: ValueTracker, run_time: float = 0.9) -> Animation:
        """The film once more, exactly as before."""
        u.set_value(0.0)
        return u.animate(rate_func=linear, run_time=run_time).set_value(1.0)

    def word(self):
        T = self.T
        cl = classroom_m()
        self.cl = cl
        at = (SCR[0], SCR[1])
        film_bg = crash_bg(FILM_VIEW, at, SCR_K).set_z_index(-10)
        u = ValueTracker(1.0)
        cars = self.film(u, FILM_VIEW, at, SCR_K, z=-9)
        studs = [student_back(i) for i in range(5)]
        src = src_line(SRC["lp1"], y=SRC_Y)
        self.src = src

        def swap():
            self.drop(*self.hook_all)
            self.add(cl["room"], cl["screen"], film_bg, cars, cl["edge"], cl["beam"], cl["proj"], *studs, cl["desk"], src)

        self.cut(T.start("word") + 0.02, swap, zoom=0.62, settle=0.88, what="the crossing is a film")
        # in a well-known experiment that one word changed the average answer
        the_word = verb_card(VERBS[4], w=470, h=96, size=60).move_to(P(540, 252)).set_z_index(Z_TEXT)
        self.play(self.replay(u, 0.7))
        self.play_at(T.word("word", "բառը") - 0.15, FadeIn(the_word, scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("word", "փոխեց") + 0.1, Wiggle(the_word, scale_value=1.08, rotation_angle=0.012 * TAU, n_wiggles=3), run_time=0.7)
        # the researcher steps in beside the screen
        res = researcher().place(P(-90, 1000))
        res.z = -1.0
        res.refresh()
        self.add(res)
        self.play_at(T.word("word", "Հոգեբան") - 0.1, res.walk_to(P(160, 1000), steps=4), run_time=1.0)
        res.idle(blink=True)
        name = chip(W_NAME, PANEL, INK, size=30, pad=(16, 12)).move_to(P(176, 610))
        self.play_at(T.word("word", "Լոֆթուսն") - 0.05, FadeIn(name, shift=UP * px(12)), run_time=0.3)
        # films of crashes: seven of them (schematic: the same two cars from other sides)
        cx, cy = (SCR[0] + SCR[2]) / 2, (SCR[1] + SCR[3]) / 2
        count_at = P(SCR[2] - 44, SCR[1] + 40)
        num = chip("1", PANEL, INK, size=32).move_to(count_at).set_z_index(3)
        t_films = T.word("word", "տեսագրություններ") - 0.05
        self.play_at(t_films - 0.3, FadeIn(num, scale=0.5), res.act(look=(1.0, 0.3)), run_time=0.25)
        shown = None
        for n, kind in enumerate(("h", "v", "r", "h", "v", "0")):
            pic = VGroup(crash_bg(FILM_VIEW, at, SCR_K), crash_cars(1.0, FILM_VIEW, at, SCR_K)).set_z_index(-8)
            if kind == "h":
                pic.flip(UP, about_point=P(cx, cy))
            elif kind == "v":
                pic.flip(RIGHT, about_point=P(cx, cy))
            elif kind == "r":
                pic.rotate(PI, about_point=P(cx, cy))
            new_num = chip(str(n + 2), PANEL, INK, size=32).move_to(count_at).set_z_index(3)
            self.at(t_films + 0.2 * n, "a film")
            self.drop(shown, num)
            shown, num = pic, new_num
            self.add(pic, num)
            self.wait(0.19)
        self.drop(shown)
        # the same question for everyone: a sheet on every desk; one of them, large
        sheets = VGroup(*[rrect(x - 30, 1086, x + 30, 1108, PANEL, INK, line_px=3.5, radius_px=4) for x in ST_X]).set_z_index(5)
        self.play_at(T.word("word", "նույն") - 0.15, LaggedStart(*[FadeIn(m, shift=DOWN * px(50)) for m in sheets], lag_ratio=0.12),
                     FadeOut(the_word), res.act(look=(0.4, -0.6)), run_time=0.3)
        card_ = rrect(110, 846, 970, 1080, PANEL, INK, radius_px=22).set_z_index(10)
        q1 = lab(W_SHEET[0], 40, INK, 850).move_to(P(540, 908))
        qa, qb = lab(W_SHEET[1], 38, INK, 850), lab(W_SHEET[2], 38, INK, 850)
        slot = RoundedRectangle(width=px(306), height=px(74), corner_radius=px(14), fill_color=mix(YELLOW, PANEL, 0.75), fill_opacity=1,
                                stroke_color=YELLOW, stroke_width=sw(6)).set_z_index(Z_TEXT - 1)
        row = VGroup(qa, slot, qb).arrange(RIGHT, buff=px(18)).move_to(P(540, SLOT_Y))
        slot_c = slot.get_center()
        dots_ = lab("......", 40, DIM, 850).move_to(slot_c)
        sheet = VGroup(card_, q1, row, dots_)
        self.play_at(T.word("word", "հարցը") - 0.05, FadeIn(sheet, scale=0.2, target_position=sheets[2]), run_time=0.45)
        # only the verb changed
        self.play_at(T.word("word", "Փոխվում") - 0.05, slot.animate(rate_func=there_and_back).set_stroke(width=sw(13)), run_time=0.5)
        self.play_at(T.word("word", "բայը") - 0.05, slot.animate(rate_func=there_and_back).set_stroke(width=sw(13)), run_time=0.5)
        vt = tag(W_VERBS_TAG, size=30).move_to(P(540, 1124)).set_z_index(Z_TEXT)
        self.play_at(T.word("word", "հայերեն") - 0.05, FadeIn(vt, shift=UP * px(10)), run_time=0.3)
        # four verbs drop into the slot, each stronger; the film replays exactly as before each time
        old = dots_
        for n, (i, word_) in enumerate(((0, "հպվեցին"), (1, "խփվեցին"), (3, "բախվեցին"), (4, "ջախջախվեցին"))):
            new = verb_card(VERBS[i], w=298, h=66, size=35).move_to(slot_c).set_z_index(Z_TEXT + 1)
            self.at(T.word("word", word_) - 0.12, word_)
            self.sfx(f"pluck{n + 1}", at=self.now + 0.2)
            self.play(FadeIn(new, shift=DOWN * px(66), run_time=0.24), FadeOut(old, shift=DOWN * px(66), run_time=0.24),
                      self.replay(u, 0.85))
            old = new
        self.verb_now = old
        self.sheet = {"card": card_, "q1": q1, "qa": qa, "qb": qb, "slot": slot}
        self.room1 = [cl["room"], cl["screen"], film_bg, cars, cl["edge"], cl["beam"], cl["proj"], *studs, cl["desk"], res, name, num,
                      sheets, u]
        self.res, self.vt = res, vt

    # ---------------------------------------------------------------- speed: the average estimate by verb
    def mini_film(self, x0: float, y0: float, k: float, u: float = 1.0, z: float = 12) -> VGroup:
        """The film as a small still: the same picture."""
        w, h = (FILM_VIEW[2] - FILM_VIEW[0]) * k, (FILM_VIEW[3] - FILM_VIEW[1]) * k
        return VGroup(crash_bg(FILM_VIEW, (x0, y0), k), crash_cars(u, FILM_VIEW, (x0, y0), k),
                      rrect(x0, y0, x0 + w, y0 + h, None, INK, line_px=4, radius_px=0)).set_z_index(z)

    def speed(self):
        T = self.T
        sh = self.sheet
        board = rrect(36, 402, 1044, 1166, PANEL, INK, radius_px=26).set_z_index(8)
        head_ = lab(W_MEAN, 58, INK, 900).move_to(P(540, 250))
        bx0, per = 378, 5.8                       # the bars start here; px per km/h (from zero: to scale)
        ys = [492 + 128 * i for i in range(5)]
        cards = [verb_card(v, w=304, h=84, size=34).move_to(P(210, y)).set_z_index(Z_TEXT) for v, y in zip(VERBS, ys)]
        # the sheet's verb goes to its row; the other verbs join it (the fifth of the paper, unvoiced, too)
        old = self.verb_now
        self.play_at(T.start("speed") + 0.02, FadeIn(board), FadeOut(VGroup(sh["card"], sh["q1"], sh["qa"], sh["qb"], sh["slot"], self.vt)),
                     ReplacementTransform(old, cards[4]), *self.new_src("lp_conv"), run_time=0.45)
        self.res.idle(False)
        self.drop(*self.room1)
        self.play(LaggedStart(*[FadeIn(c, shift=RIGHT * px(40)) for c in cards[:4]], lag_ratio=0.12), FadeIn(head_, shift=UP * px(14)),
                  run_time=0.5)
        # every bar grows in teal up to the shortest one's length; what a stronger verb adds is pink
        v = ValueTracker(0.0)
        base = KMH[0]

        def bars():
            g = VGroup()
            for val, y in zip(KMH, ys):
                now = min(v.get_value(), val)
                g.add(rrect(bx0, y - 34, bx0 + per * max(1.0, min(now, base)), y + 34, TEAL, INK, line_px=5, radius_px=7))
                if now > base + 0.15:
                    g.add(rrect(bx0 + per * base, y - 34, bx0 + per * now, y + 34, PINK, INK, line_px=5, radius_px=7))
            return g.set_z_index(10)

        live = bars()
        live.add_updater(lambda m: setattr(m, "submobjects", list(bars().submobjects)))
        self.add(live)
        t51 = T.word("speed", "51")
        self.play(v.animate(rate_func=linear).set_value(base), run_time=max(0.5, t51 - 0.05 - self.now))
        end = lambda val: bx0 + per * val
        n51 = lab(f"{KMH[0]} {W_KMH}", 52, INK, 900)
        n51.move_to(P(end(KMH[0]) + 26 + n51.width * PX / 2, ys[0]))
        self.play(FadeIn(n51, shift=LEFT * px(20)), run_time=0.3)
        mids = []
        for i in (1, 2, 3):
            m = lab(str(KMH[i]), 48, INK, 850)
            mids.append(m.move_to(P(end(KMH[i]) + 24 + m.width * PX / 2, ys[i])))
        self.play_at(T.word("speed", "կիլոմետր") + 0.1, v.animate(rate_func=linear).set_value(KMH[3]), run_time=0.9)
        self.play(LaggedStart(*[FadeIn(m, shift=LEFT * px(16)) for m in mids], lag_ratio=0.25), run_time=0.5)
        n66 = lab(f"{KMH[4]} {W_KMH}", 60, PINK, 900)
        n66.move_to(P(end(KMH[4]) + 22 + n66.width * PX / 2, ys[4]))
        self.play_at(T.word("speed", "66") - 0.25, v.animate.set_value(KMH[4]), run_time=0.4)
        self.play(FadeIn(n66, scale=1.5), run_time=0.25, rate_func=rate_functions.ease_out_back)
        self.sfx("ding")
        dash = DashedLine(P(end(base), ys[0] - 56), P(end(base), ys[4] + 56), dash_length=px(11), stroke_color=TEAL,
                          stroke_width=sw(5)).set_z_index(11)
        self.play(Create(dash), run_time=0.4)
        live.clear_updaters()
        # the films were the same: the chart makes room; one film, five words
        chart = VGroup(*cards, live, n51, *mids, n66, dash)
        sc_ = 0.6
        fk = 0.3
        fx, fy = 660, 880
        fbg = crash_bg(FILM_VIEW, (fx, fy), fk).set_z_index(12)
        fu = ValueTracker(0.0)
        fcars = self.film(fu, FILM_VIEW, (fx, fy), fk, z=13)
        fedge = rrect(fx, fy, fx + 900 * fk, fy + 560 * fk, None, INK, line_px=5, radius_px=0).set_z_index(14)
        ys2 = [420 + (y - 420) * sc_ for y in ys]
        fan = VGroup(*[curve([(fx - 4, fy + 80), (420 - 40 * i, fy + 90 - 16 * i), (46 + 3 * i, 870 - 20 * i), (48, y + 30), (56, y)], TEAL, 4.5)
                       for i, y in enumerate(ys2)]).set_z_index(9)
        self.play_at(T.word("speed", "Տեսագրությունները") - 0.3, chart.animate.scale(sc_, about_point=P(52, 420)), run_time=0.4)
        self.play(FadeIn(VGroup(fbg, fedge), shift=UP * px(40)), run_time=0.25)
        self.add(fcars)
        self.play(self.replay(fu, 0.9), LaggedStart(*[Create(f) for f in fan], lag_ratio=0.12, run_time=0.9))
        # four staged crashes whose real speeds were known and different: the average guesses were almost level
        self.at(T.word("speed", "չորս") - 0.25, "staged")
        self.drop(fcars)
        still = crash_cars(1.0, FILM_VIEW, (fx, fy), fk).set_z_index(13)
        self.add(still)
        self.play(FadeOut(VGroup(fbg, fedge, still, fan), shift=DOWN * px(30)), run_time=0.3)
        st_head = lab(W_STAGED, 34, INK, 900)
        st_head.move_to(P(70 + st_head.width * PX / 2, 832))
        xs = (190, 420, 650, 880)
        base_y, sc = 1076, 1.6
        frames = [self.mini_film(x - 58, base_y + 12, 0.13) for x in xs]
        self.play(FadeIn(st_head, shift=RIGHT * px(20)), LaggedStart(*[FadeIn(f, scale=0.4) for f in frames], lag_ratio=0.15), run_time=0.5)
        real, guess, rl, gl = [], [], [], []
        for x, (r_, g_) in zip(xs, STAGED):
            real.append(rrect(x - 74, base_y - sc * r_, x - 4, base_y, TEAL, INK, line_px=4.5, radius_px=6).set_z_index(10))
            guess.append(rrect(x + 4, base_y - sc * g_, x + 74, base_y, GREY, INK, line_px=4.5, radius_px=6).set_z_index(10))
            rl.append(lab(str(r_), 36, TEAL, 900).move_to(P(x - 39, base_y - sc * r_ - 26)))
            gl.append(lab(str(g_), 36, INK, 900).move_to(P(x + 39, base_y - sc * g_ - 26)))
        leg_g = chip(W_GUESS, mix(GREY, PANEL, 0.3), INK, size=30, pad=(12, 9))
        leg_g.move_to(P(1022 - leg_g.width * PX / 2, 884))
        leg_r = chip(W_REAL, mix(TEAL, PANEL, 0.6), INK, size=30, pad=(12, 9))
        leg_r.move_to(P(1022 - leg_g.width * PX - 10 - leg_r.width * PX / 2, 884))
        self.play_at(T.word("speed", "իսկական") - 0.1, LaggedStart(*[AnimationGroup(GrowFromEdge(b_, DOWN), FadeIn(l_)) for b_, l_ in zip(real, rl)],
                                                                    lag_ratio=0.25), FadeIn(leg_r, shift=LEFT * px(20)), run_time=1.1)
        self.play_at(T.word("speed", "միջին", 1) - 0.1, LaggedStart(*[AnimationGroup(GrowFromEdge(b_, DOWN), FadeIn(l_)) for b_, l_ in zip(guess, gl)],
                                                                     lag_ratio=0.2), FadeIn(leg_g, shift=LEFT * px(20)), run_time=1.0)
        level = DashedLine(P(xs[0] - 6, base_y - sc * 60.25), P(xs[3] + 92, base_y - sc * 60.25), dash_length=px(11), stroke_color=INK,
                           stroke_width=sw(4)).set_z_index(11)
        self.play_at(T.word("speed", "գրեթե") - 0.05, Create(level), run_time=0.6)
        self.chart = [board, head_, chart]
        self.staged = [st_head, *frames, *real, *guess, *rl, *gl, leg_r, leg_g, level]

    # ---------------------------------------------------------------- only_number: one experiment; and maybe only the number moves
    def only_number(self):
        T = self.T
        c74 = chip(W_1974, PANEL, INK, size=38).rotate(-0.04).move_to(P(846, 500))
        self.play_at(T.start("only_number") + 0.05, FadeOut(VGroup(*self.staged), shift=DOWN * px(30)), run_time=0.35)
        self.play_at(T.word("only_number", "մեկ") - 0.1, FadeIn(c74, scale=1.8), run_time=0.3)
        # a 2021 replication did not find the difference: two bars of one length, no numbers (only its abstract was read)
        ys = (900, 1000)
        cards = [verb_card(VERBS[i], w=304, h=84, size=34).move_to(P(210, y)).set_z_index(Z_TEXT) for i, y in zip((0, 4), ys)]
        bars = [rrect(378, y - 34, 378 + 300, y + 34, TEAL, INK, line_px=5, radius_px=7).set_z_index(10) for y in ys]
        t21 = chip(W_2021, PANEL, INK, size=34).move_to(P(600, 1104))
        self.play_at(T.word("only_number", "2021-ի") - 0.15, LaggedStart(*[FadeIn(c, shift=RIGHT * px(40)) for c in cards], lag_ratio=0.2),
                     *self.new_src("rfs"), run_time=0.45)
        self.play(*[GrowFromEdge(b, LEFT) for b in bars], run_time=0.7, rate_func=linear)
        self.play_at(T.word("only_number", "չգտավ") - 0.2, FadeIn(t21, scale=0.6), run_time=0.35, rate_func=rate_functions.ease_out_back)
        # and maybe the word changes only the number, not the memory: a pair of scales that cannot decide
        th = ValueTracker(0.0)
        tt = ValueTracker(0.0)
        tt.add_updater(lambda m, dt: m.increment_value(dt))
        th.add_updater(lambda m: m.set_value(0.085 * np.sin(2.4 * tt.get_value())))
        px0, py0, arm = 540, 560, 300

        def pan(side: int) -> np.ndarray:
            a = th.get_value()
            return P(px0 + side * arm * np.cos(a), py0 + side * arm * np.sin(a) + 250)

        def scales():
            a = th.get_value()
            ends = [(px0 + s_ * arm * np.cos(a), py0 + s_ * arm * np.sin(a)) for s_ in (-1, 1)]
            g = VGroup(ln((px0, py0), (px0, 1090), INK, 10), rrect(px0 - 110, 1084, px0 + 110, 1110, DIM, INK, radius_px=10),
                       ln(ends[0], ends[1], INK, 10), circ(px0, py0, 16, YELLOW, INK, 5))
            for (ex, ey) in ends:
                g.add(ln((ex, ey), (ex - 120, ey + 250), INK, 4), ln((ex, ey), (ex + 120, ey + 250), INK, 4),
                      rrect(ex - 140, ey + 244, ex + 140, ey + 262, FAINT, INK, line_px=5, radius_px=8))
            return g.set_z_index(10)

        sc_m = always_redraw(scales)
        num = VGroup(card(210, 150, radius_px=20), lab(str(KMH[4]), 96, INK, 900)).set_z_index(12)
        qm = lab("?", 96, PINK, 900).set_z_index(13)
        k = 0.24
        bub = VGroup(rrect(0, 0, 900 * k + 28, 560 * k + 28, PANEL, TEAL, line_px=8, radius_px=30).move_to(ORIGIN),
                     *self.mini_film(540 - 450 * k, 960 - 280 * k, k)).set_z_index(12)
        num.add_updater(lambda m: m.move_to(pan(-1) + UP * (m.height / 2 + px(8))))
        qm.add_updater(lambda m: m.move_to(pan(-1) + UP * px(88) + RIGHT * px(142)))
        bub.add_updater(lambda m: m.move_to(pan(1) + UP * (m.height / 2 + px(8))))
        for m in (num, qm, bub):
            m.update()
        t_q = T.word("only_number", "Եվ") - 0.1
        self.at(t_q, "scales")
        sheet = rrect(42, 408, 1038, 1160, PANEL, None, radius_px=22).set_z_index(Z_TEXT + 4)
        self.play(FadeIn(sheet), run_time=0.22)
        self.drop(self.chart[1], *self.chart[2], c74, *cards, *bars, t21)
        self.add(tt, th, sc_m, num, bub, sheet)
        self.play(FadeOut(sheet), run_time=0.25)
        self.play_at(T.word("only_number", "թի՞վը") - 0.1, FadeIn(qm, scale=0.3), run_time=0.3)
        # ... not the memory: the picture in the head, perhaps untouched
        th.clear_updaters()
        self.play_at(T.word("only_number", "ոչ") - 0.25, th.animate.set_value(0.0), run_time=0.3)
        ring = rrect(0, 0, 900 * k + 28, 560 * k + 28, None, TEAL, line_px=8, radius_px=30).move_to(bub[0]).set_z_index(14)
        self.play_at(T.word("only_number", "հիշողությունը") - 0.05, ring.animate(rate_func=rate_functions.ease_out_sine).scale(1.25).set_stroke(opacity=0),
                     run_time=0.7)
        self.drop(ring)
        # Loftus had checked that too: on to the second experiment
        res = researcher().place(P(-90, 1158))
        res.z = 16.0
        res.refresh()
        self.add(res)
        self.play_at(T.word("only_number", "Լոֆթուսը") - 0.1, res.walk_to(P(960, 1158), steps=6), run_time=1.1)
        self.scales_all = [self.chart[0], tt, th, sc_m, num, qm, bub, res]

    # ---------------------------------------------------------------- glass: 150 students, one word, a week later
    def glass(self):
        T = self.T
        rng = np.random.default_rng(509)
        room = room_card(1168, wall=mix(DIM, PANEL, 0.42), floor=mix(DIM, PANEL, 0.42)).set_z_index(-12)
        at, k = (SCR2[0], SCR2[1]), 0.5
        scr = VGroup(rrect(SCR2[0] - 10, SCR2[1] - 10, SCR2[2] + 10, SCR2[3] + 10, PANEL, INK, radius_px=6)).set_z_index(-11)
        film_bg = crash_bg(FILM_VIEW, at, k).set_z_index(-10)
        u = ValueTracker(0.0)
        cars = self.film(u, FILM_VIEW, at, k, z=-9)
        edge = rrect(*SCR2, None, INK, line_px=5, radius_px=0).set_z_index(-7)
        cal = calendar_m().set_z_index(-8)
        hairs = (INK, BROWN, BLOND, DARK, SILVER, BROWN, INK)
        heads, where = [], []
        for g_, gx in enumerate(G_X):
            grp = VGroup()
            for r_ in range(5):
                for c_ in range(10):
                    x, y = gx + 15 + 30 * c_, G_Y + G_DY * r_
                    grp.add(tiny_head(28, hairs[int(rng.integers(0, 7))], int(rng.integers(0, 3))).move_to(P(x, y)))
                    where.append((g_, x, y))
            heads.append(grp.set_z_index(2))
        src = src_line(SRC["lp2"], y=SRC_Y)
        still0 = crash_cars(0.0, FILM_VIEW, at, k).set_z_index(-9)
        self.slide(T.start("glass") - 0.5, self.scales_all + [self.src], [room, scr, film_bg, still0, edge, cal, *heads, src], [],
                   run_time=0.6, what="to the second room")
        self.src = src
        self.drop(still0)
        self.add(cars)
        # 150 students watched one crash (the same picture; nothing breaks)
        self.play(self.replay(u, 1.3), LaggedStart(*[pop(h_, 1.03) for h_ in heads], lag_ratio=0.2, run_time=1.2))
        # fifty were asked with "hit", fifty with "smashed", fifty were not asked about speed
        cy = 772
        none_card = VGroup(RoundedRectangle(width=px(150), height=px(58), corner_radius=px(12), fill_color=mix(GREY, PANEL, 0.4),
                                            fill_opacity=1, stroke_color=INK, stroke_width=sw(5)),
                           Line(LEFT * px(34), RIGHT * px(34), stroke_color=INK, stroke_width=sw(7))).move_to(P(G_X[0] + 150, cy))
        hit_card = verb_card(VERBS[1], w=262, h=58, size=34).move_to(P(G_X[1] + 150, cy))
        smash_card = verb_card(VERBS[4], w=298, h=58, size=33).move_to(P(G_X[2] + 150, cy))
        for c_, word_ in ((hit_card, "խփվեցին"), (smash_card, "ջախջախվեցին"), (none_card, "չհարցրին")):
            self.play_at(T.word("glass", word_) - 0.05, FadeIn(c_, shift=DOWN * px(50)), run_time=0.3, rate_func=rate_functions.ease_out_back)
        # one week later (the film is not shown again): everyone is asked about broken glass
        dark = rrect(*SCR2, DARK, INK, line_px=5, radius_px=0).set_z_index(-6)
        week = lab(W_WEEK, 32, INK, 850).move_to(P(894, 636))
        t_week = T.word("glass", "Մեկ") - 0.05
        self.at(t_week, "a week")
        for n in range(7):
            leaf = rrect(810, 496, 932, 598, PANEL, INK, line_px=3, radius_px=6).set_z_index(-5)
            self.add(leaf)
            self.play(leaf.animate(rate_func=rate_functions.ease_in_quad).stretch(0.05, 1, about_edge=UP).set_opacity(0.3), run_time=0.105)
            self.drop(leaf)
        self.play(FadeIn(dark), FadeIn(week, shift=UP * px(8)), run_time=0.3)
        ask = VGroup(RoundedRectangle(width=px(700), height=px(64), corner_radius=px(16), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                      stroke_width=sw(5)), label(W_GLASS_Q, size=42, weight=900)).move_to(P(540, 700)).set_z_index(6)
        self.play_at(T.word("glass", "կոտրված") - 0.15, FadeIn(ask, scale=0.6), LaggedStart(*[pop(h_, 1.03) for h_ in heads], lag_ratio=0.15),
                     run_time=0.45)
        # there was no glass: the still, whole headlamps
        no_glass = chip(W_NO_GLASS, TEAL, PANEL, size=36, line=INK).move_to(P(540, 630)).set_z_index(8)
        self.play_at(T.word("glass", "Ապակի") - 0.1, FadeOut(dark), FadeIn(no_glass, scale=0.5), run_time=0.35)
        (tx, ty, _), _, _ = crash_state(1.0)
        Q = view_map(FILM_VIEW, at, k)
        rings = VGroup(*[Circle(radius=px(11), stroke_color=TEAL, stroke_width=sw(5), fill_opacity=0).move_to(Q(tx + 88, ty + dy)) for dy in (-27, 27)])
        self.play(LaggedStart(*[r_.animate(rate_func=there_and_back).scale(2.2) for r_ in rings], lag_ratio=0.3), run_time=0.7)
        self.drop(rings)
        # "yes": 6 of the 50 not asked, 7 of the 50 who heard "hit", 16 of the 50 who heard "smashed"
        marks, counts = [], []
        for g_, (n, word_) in enumerate(zip(YES, ("6-ը", "7-ը", "16-ը"))):
            idx = sorted(int(v) for v in rng.choice(50, n, replace=False))
            ms = VGroup()
            for i in idx:
                _, x, y = where[g_ * 50 + i]
                ms.add(VGroup(Circle(radius=px(17), stroke_color=PINK, stroke_width=sw(4.5), fill_color=PINK, fill_opacity=0.22).move_to(P(x, y)),
                              shard_m(17).move_to(P(x + 10, y - 13))))
            ms.set_z_index(3)
            last = g_ == 2
            cnt = lab(W_OF50[g_], 52 if last else 44, PINK if last else INK, 900).move_to(P(G_X[g_] + 150, 834))
            t = T.word("glass", word_)
            self.play_at(t - 0.75, LaggedStart(*[FadeIn(m, scale=0.3) for m in ms], lag_ratio=0.5 / n), run_time=0.75)
            self.play(FadeIn(cnt, scale=1.5), run_time=0.25, rate_func=rate_functions.ease_out_back)
            if last:
                self.sfx("chime")
            marks.append(ms)
            counts.append(cnt)
        # after one word more of them "remembered" glass: answers counted, to one scale (each bar is the fifty)
        bars = VGroup()
        for g_, n in enumerate(YES):
            x0 = G_X[g_]
            bars.add(VGroup(rrect(x0, 868, x0 + 300, 898, PANEL, INK, line_px=4, radius_px=7),
                            rrect(x0, 868, x0 + 6 * n, 898, PINK if g_ == 2 else GREY, INK, line_px=4, radius_px=7)))
        tick = DashedLine(P(G_X[2] + 42, 860), P(G_X[2] + 42, 906), dash_length=px(7), stroke_color=INK, stroke_width=sw(4)).set_z_index(6)
        bars.set_z_index(5)
        self.play_at(T.word("glass", "Մեկ", 1) - 0.1, LaggedStart(*[AnimationGroup(FadeIn(b[0]), GrowFromEdge(b[1], LEFT)) for b in bars], lag_ratio=0.3),
                     run_time=1.0)
        self.play_at(T.word("glass", "ավելի") - 0.1, Create(tick), pop(bars[2][1], 1.15), pop(counts[2], 1.12), run_time=0.6)
        self.room2 = [room, scr, film_bg, cars, edge, cal, *heads, none_card, hit_card, smash_card, week, ask, no_glass, *marks, *counts, bars, tick, u]

    # ---------------------------------------------------------------- two_sources: what you saw and what you heard afterwards
    def two_sources(self):
        T = self.T
        room = rrect(56, 400, 1024, 1172, PANEL, FAINT, line_px=12, radius_px=150).set_z_index(-10)
        hyp = chip(W_HYP, MINT, INK, size=46, weight=900).move_to(P(540, 254))
        src = src_line(SRC["hyp"], y=SRC_Y)
        lx, rx, ry, rr = 240, 840, 548, 92
        reel_l, reel_r = reel_m(lx, ry, rr, FAINT, True).set_z_index(-4), reel_m(rx, ry, rr, FAINT, False).set_z_index(-4)
        base = film_base().set_z_index(-3)
        lead = curve([(lx - 60, ry + 70), (150, 660), (120, 730), (140, FR_Y - 60)], FILM, 16).set_z_index(-5)
        brain = Brain(width_px=190, pose="stand", face="smile", z=2.0).place(P(540, 1160))

        def swap():
            self.drop(*self.room2, self.src)
            self.src = src
            self.add(room, hyp, src, lead, reel_l, reel_r, base, brain)
            brain.idle()

        focus = P(G_X[2] + 150, 1000)
        self.cut(T.start("two_sources") + 0.02, swap, focus=focus, zoom=2.4, what="to the diagram of the hypothesis")
        # two kinds of information can get mixed
        self.play_at(T.word("two_sources", "երկու") - 0.1, pop(reel_l, 1.1), pop(reel_r, 1.1), brain.pose_to("shrug", face="think", look=(0.0, 0.8)),
                     run_time=0.6)
        # what you saw: the film, frames of the plain crash
        teal_soft = mix(TEAL, PANEL, 0.45)
        c_seen = chip(W_SEEN, teal_soft, INK, size=38).move_to(P(lx, ry + 132))
        lit_l = reel_m(lx, ry, rr, TEAL, True).set_z_index(-4)
        frames = [self.mini_film(x - 450 * FR_K, FR_Y - 280 * FR_K, FR_K, u=u_, z=0) for x, u_ in zip(FR_X, FR_U)]
        self.play_at(T.word("two_sources", "այն,") - 0.1, Transform(reel_l, lit_l), FadeIn(c_seen, scale=0.6),
                     brain.pose_to("point_l", face="smile", look=(-0.8, 0.6)), run_time=0.35)
        self.play(LaggedStart(*[FadeIn(f, shift=RIGHT * px(120)) for f in frames], lag_ratio=0.25), run_time=1.0)
        # what you heard afterwards: no picture at all, only the word
        c_heard = chip(W_HEARD, YELLOW, INK, size=38).move_to(P(rx, ry + 132))
        lit_r = reel_m(rx, ry, rr, YELLOW, False).set_z_index(-4)
        word = verb_card(VERBS[4], w=300, h=70, size=38).move_to(P(rx - 20, ry)).set_z_index(Z_TEXT)
        self.play_at(T.word("two_sources", "այն,", 1) - 0.1, Transform(reel_r, lit_r), FadeIn(c_heard, scale=0.6),
                     brain.pose_to("point_r", look=(0.8, 0.6)), run_time=0.35)
        self.play(FadeIn(word, scale=0.4), run_time=0.35, rate_func=rate_functions.ease_out_back)
        # in time they may merge: the word laid on the film like a filter; the tinted frames look faster, and at the last
        # one a dashed outline of shards with a question mark: an inference nobody supplied
        tints = VGroup(*[rrect(x - 450 * FR_K, FR_Y - 280 * FR_K, x + 450 * FR_K, FR_Y + 280 * FR_K, YELLOW, None, radius_px=0, opacity=0.34)
                         for x in FR_X[1:]]).set_z_index(3)
        Qs = [view_map(FILM_VIEW, (x - 450 * FR_K, FR_Y - 280 * FR_K), FR_K) for x in FR_X]
        lines = VGroup()
        for Q, u_ in zip(Qs[1:], FR_U[1:]):
            (tx, ty, _), _, _ = crash_state(u_)
            a_ = Q(tx - 100, ty)
            lines.add(VGroup(*[Line(a_ + np.array([-px(34), px(dy), 0]), a_ + np.array([-px(6), px(dy), 0]), stroke_color=INK,
                                    stroke_width=sw(3.5)) for dy in (-5, 0, 5)]))
        lines.set_z_index(4)
        sh_at = Qs[3](HIT[0] + 20, HIT[1] - 60)
        shards = shards_m(sh_at, 0.9).set_z_index(5)
        qm = lab("?", 84, PINK, 900).move_to(P(988, FR_Y - 6))
        self.play_at(T.word("two_sources", "դրանք") - 0.1, word.animate.move_to(P(643, FR_Y - 112)),
                     brain.pose_to("reach_up", face="think", look=(0.3, 0.8)), run_time=0.5)
        self.play_at(T.word("two_sources", "ձուլվել") - 0.15, FadeIn(tints), word.animate.set_opacity(0.0).shift(DOWN * px(60)),
                     LaggedStart(*[Create(l_) for l_ in lines], lag_ratio=0.2), run_time=0.5)
        self.drop(word)
        self.play(Create(shards), FadeIn(qm, scale=0.4), run_time=0.3)
        # and it gets hard to tell which is from where: the tint is gone, the frames look alike; the question mark stays
        self.play_at(T.word("two_sources", "դժվար") - 0.1, FadeOut(tints), brain.pose_to("think", face="think", look=(-0.6, 0.7)), run_time=0.5)
        self.play_at(T.word("two_sources", "տարբերել") - 0.1, brain.pose_to("point_l", look=(-0.8, 0.6)), run_time=0.3)
        self.play(brain.pose_to("point_r", look=(0.8, 0.6)), run_time=0.3)
        self.play_at(T.word("two_sources", "որը") - 0.1, brain.pose_to("shrug", face="flat", look=(0.0, 0.0)), pop(qm, 1.3), run_time=0.5)
        self.cut_room = [room, hyp, lead, reel_l, reel_r, base, brain, c_seen, c_heard, *frames, lines, shards, qm]

    # ---------------------------------------------------------------- court: the form of the question (Burnett's invented example)
    def court(self):
        T = self.T
        cr = courtroom_m()
        made_up = chip(W_MADE_UP, MINT, INK, size=40, weight=900).move_to(P(540, 256))
        src = src_line(SRC["book"], y=SRC_Y)
        judge = Guy(height_px=220, hs=1.45, hair_style="slick", hair=SILVER, torso=DARK, legs=False, face="flat", z=-7.0).place(P(540, 628))
        gavel = gavel_m().set_z_index(-5)
        rest = P(684, 478)
        judge.hold["r"] = rest
        judge.refresh()
        gavel.add_updater(lambda m: m.move_to(judge.hand_point("r"), aligned_edge=DR))
        gavel.update()
        lawyer = Guy(height_px=380, hs=1.4, outfit="suit", hair_style="slick", hair=INK, face="talk").place(P(170, 1150))
        wit = Guy(height_px=350, hs=1.4, hair_style="messy", hair=BROWN, torso=MINT, legs=False, face="flat", look=(-0.6, 0.0)).place(P(880, 1134))

        def swap():
            self.drop(*self.cut_room, self.src)
            self.src = src
            self.add(cr["room"], cr["wall"], judge, cr["bench"], gavel, lawyer, wit, cr["box"], made_up, src)
            for g in (judge, lawyer, wit):
                g.idle(blink=True)

        self.cut(T.start("court") + 0.02, swap, zoom=0.5, settle=0.86, what="to the courtroom")
        # the witness's memory: the cheese shop from the street, nobody in the picture
        tb = thought_bubble(*TB, tail=[(948, 798, 9)], radius_px=44).set_z_index(6)
        out = shop_out().set_z_index(8)
        self.play_at(T.word("court", "ձևն") - 0.1, lawyer.act(pose="present", look=(0.8, 0.0)), FadeIn(VGroup(tb, out), scale=0.4),
                     wit.act(face="think", look=(0.0, 0.8)), run_time=0.5)
        # "Where in the cheese shop was the defendant?"
        sb = speech_bubble(46, 612, 520, 786, tip=(236, 818)).set_z_index(-1)
        q1 = lab(W_COURT_Q[0], 36, INK, 850).move_to(P(283, 648))
        q2 = verb_card(W_COURT_Q[1], w=260, h=58, size=38).move_to(P(283, 700)).set_z_index(Z_TEXT)
        q3 = lab(W_COURT_Q[2], 36, INK, 850).move_to(P(283, 752))
        self.play_at(T.word("court", "Պանրի") - 0.15, FadeIn(VGroup(sb, q1, q3), scale=0.5), lawyer.act(pose="point", face="talk", look=(1.0, 0.0)),
                     wit.act(face="flat", look=(-1.0, 0.0)), run_time=0.4)
        self.play_at(T.word("court", "ո՞ր") - 0.1, FadeIn(q2, scale=1.6), run_time=0.3)
        self.play(Wiggle(q2, scale_value=1.1, rotation_angle=0.012 * TAU, n_wiggles=3), run_time=0.6)
        # the question already asserts that he was there: the shop opens like a doll's house, and someone is inside
        inside = shop_in().set_z_index(7)
        fig_y = SHOP[3] - 48
        fig = figure_m(92, False).shift(P(SHOP[0] + 220, fig_y)).set_z_index(9)
        self.add(inside, fig)
        self.play_at(T.word("court", "արդեն") - 0.1, out.animate(rate_func=rate_functions.ease_in_out_sine).stretch(0.02, 0, about_edge=LEFT),
                     wit.act(face="surprised", look=(0.0, 0.8)), run_time=0.55)
        self.drop(out)
        self.play_at(T.word("court", "այնտեղ") - 0.1, Wiggle(fig, scale_value=1.15, rotation_angle=0.01 * TAU, n_wiggles=3), run_time=0.6)
        # and the witness may sincerely "remember": by the gorgonzola
        to = P(SHOP[2] - 140, fig_y)
        self.play_at(T.word("court", "անկեղծորեն") - 0.1, fig.animate(rate_func=rate_functions.ease_in_out_sine).shift(to - P(SHOP[0] + 220, fig_y)),
                     wit.act(face="think", look=(0.3, 0.9)), run_time=0.8)
        solid = figure_m(92, True).shift(to).set_z_index(9)
        self.play_at(T.word("court", "հիշել") - 0.1, FadeIn(solid), FadeOut(fig), run_time=0.4)
        say = VGroup(poly([(742, 876), (742, 916), (800, 884)], PANEL, INK), rrect(560, 836, 750, 950, PANEL, INK, radius_px=40),
                     poly([(738, 880), (754, 880), (754, 912), (738, 912)], PANEL, None)).set_z_index(6)
        say_c = cheese_m("veined", 42).move_to(P(655, 893)).set_z_index(8)
        self.play_at(T.word("court", "գորգոնզոլայի") - 0.1, wit.act(pose="point_left", face="talk", look=(-1.0, 0.0)),
                     FadeIn(VGroup(say, say_c), scale=0.4), run_time=0.4)
        # the gavel
        t_hit = T.word("court", "կողքին") + 0.25
        self.play_at(t_hit - 0.4, judge.act(r=P(700, 430)), run_time=0.24)
        self.play_at(self.now, judge.act(r=rest, rate_func=rate_functions.ease_in_quad), run_time=0.14, sfx="thud", sfx_when="end")
        self.court_all = [cr["room"], cr["wall"], judge, cr["bench"], gavel, lawyer, wit, cr["box"], made_up, tb, inside, solid, sb, q1, q2, q3,
                          say, say_c]

    # ---------------------------------------------------------------- known: a witness's memory as evidence from the scene
    BAG_Y = (478, 1010)

    def bag(self, x0: float, w: float = 450) -> VGroup:
        """A clear evidence bag from x0: VGroup(hanger hole, body, zip strip)."""
        y0, y1 = self.BAG_Y
        body = rrect(x0, y0, x0 + w, y1, mix(GLASS, PANEL, 0.5), INK, radius_px=24, opacity=0.6)
        zip_ = rrect(x0 + 16, y0 + 20, x0 + w - 16, y0 + 48, FAINT, INK, line_px=4, radius_px=9)
        hole = circ(x0 + w / 2, y0 - 10, 14, BG, INK, 4)
        return VGroup(hole, body, zip_)

    def bag_tag(self, x0: float, words: tuple, w: float = 450) -> VGroup:
        t = VGroup(*[label(w_, size=36, weight=850) for w_ in words]).arrange(DOWN, buff=px(8))
        box = RoundedRectangle(width=px(w - 60), height=t.height + px(38), corner_radius=px(14), fill_color=PANEL, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(4.5))
        g = VGroup(box, t).move_to(P(x0 + w / 2, 898))
        string = Line(P(x0 + 70, self.BAG_Y[0] + 48), g.get_corner(UL) + RIGHT * px(36), stroke_color=INK, stroke_width=sw(3))
        return VGroup(string, g)

    def known(self):
        T = self.T
        c = self.court_all
        made_up, tb, inside, solid, sb, q1, q2, q3, say, say_c = c[8:]
        dim = rrect(33, 399, 1047, 1169, PANEL, None, radius_px=26, opacity=0.78).set_z_index(10)
        pic = shop_out().scale(1.7).move_to(P(540, 640)).set_z_index(14)
        back = RoundedRectangle(width=pic.width + px(56), height=pic.height + px(56), corner_radius=px(50), fill_color=PANEL, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(6)).move_to(pic).set_z_index(13)
        first = VGroup(back, pic)
        # it does not mean witnesses cannot be believed: the first memory (the shop front, nobody there) comes forward
        self.play_at(T.start("known") + 0.05, FadeIn(dim), FadeOut(VGroup(made_up, sb, q1, q2, q3, say, say_c, tb, inside, solid)),
                     FadeIn(first, scale=0.3, target_position=P(790, 690)), *self.new_src("wixted"), run_time=0.5)
        self.play_at(T.word("known", "չի", 1) - 0.1, Wiggle(first, scale_value=1.04, rotation_angle=0.006 * TAU, n_wiggles=2), run_time=0.7)
        # like evidence taken from the scene: into a clear bag
        dim2 = rrect(33, 399, 1047, 1169, PANEL, None, radius_px=26).set_z_index(11)
        b1 = self.bag(70).set_z_index(12)
        zip1 = b1[2]
        b1_front = rrect(70, self.BAG_Y[0], 520, self.BAG_Y[1], mix(GLASS, PANEL, 0.5), INK, radius_px=24, opacity=0.22).set_z_index(16)
        self.play_at(T.word("known", "հանցանքի") - 0.2, FadeIn(dim2), FadeIn(b1, shift=UP * px(40)), run_time=0.4)
        for g in c[:8]:
            g.clear_updaters()
        self.drop(*c[1:8], dim)
        self.play_at(T.word("known", "ապացույցի") - 0.2, first.animate.scale(0.56).move_to(P(295, 690)), run_time=0.5)
        self.add(b1_front)
        # valuable if collected properly: an early statement, without leading questions; a gloved hand seals the bag
        tag1 = self.bag_tag(70, W_BAG1).set_z_index(17)
        self.play_at(T.word("known", "արժեքավոր") - 0.1, FadeIn(tag1, shift=UP * px(14)), run_time=0.35)
        col = mix(TEAL, PANEL, 0.55)
        glove = VGroup(RoundedRectangle(width=px(96), height=px(124), corner_radius=px(38), fill_color=col, fill_opacity=1, stroke_color=INK,
                                        stroke_width=sw(5)),
                       RoundedRectangle(width=px(38), height=px(72), corner_radius=px(18), fill_color=col, fill_opacity=1, stroke_color=INK,
                                        stroke_width=sw(5)).rotate(0.6).shift(LEFT * px(52) + DOWN * px(6)),
                       RoundedRectangle(width=px(104), height=px(34), corner_radius=px(11), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                        stroke_width=sw(5)).shift(UP * px(66))).rotate(PI).move_to(P(96, 470)).set_z_index(18)
        sealed = rrect(86, self.BAG_Y[0] + 20, 504, self.BAG_Y[0] + 48, TEAL, INK, line_px=4, radius_px=9).set_z_index(12)
        self.play_at(T.word("known", "ճիշտ") - 0.15, FadeIn(glove, shift=DOWN * px(50)), run_time=0.25)
        self.play_at(self.now, glove.animate(rate_func=rate_functions.ease_in_out_sine).shift(RIGHT * px(400)), Transform(zip1, sealed),
                     run_time=0.6, sfx="ding", sfx_when="end", sfx_gain=0.7)
        self.play(FadeOut(glove, shift=UP * px(50)), run_time=0.25)
        # ... and not contaminated by leading questions: the same picture with two word cards pushed in and a pink smear
        b2 = self.bag(560).set_z_index(12)
        pic2 = VGroup(back.copy(), pic.copy()).move_to(P(785, 690)).set_z_index(14)
        smear = VMobject(fill_color=PINK, fill_opacity=0.5, stroke_width=0)
        smear.set_points_smoothly([P(x, y) for x, y in ((690, 640), (770, 606), (880, 640), (920, 710), (840, 766), (730, 744), (676, 700), (690, 640))])
        smear.set_z_index(15)
        words = VGroup(*[RoundedRectangle(width=px(140), height=px(46), corner_radius=px(10), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                                          stroke_width=sw(4)).rotate(a_).move_to(P(x, y)) for x, y, a_ in ((690, 626, 0.25), (880, 762, -0.2))]).set_z_index(16)
        b2_front = rrect(560, self.BAG_Y[0], 1010, self.BAG_Y[1], mix(GLASS, PANEL, 0.5), INK, radius_px=24, opacity=0.22).set_z_index(16)
        tag2 = self.bag_tag(560, W_BAG2).set_z_index(17)
        self.play_at(T.word("known", "չեն") - 0.15, FadeIn(VGroup(b2, pic2, b2_front), shift=UP * px(40)), run_time=0.35)
        self.play_at(T.word("known", "հուշող") - 0.1, LaggedStart(*[FadeIn(w_, shift=DOWN * px(70)) for w_ in words], lag_ratio=0.4), run_time=0.5)
        self.play(FadeIn(smear, scale=0.3), FadeIn(tag2, shift=UP * px(14)), run_time=0.45)
        # but even without prompts a witness can be wrong: the clean picture was never sharp (dusk, far away)
        ghost = pic.copy().set_z_index(15)
        for sub in ghost.family_members_with_points():
            sub.set_fill(opacity=sub.get_fill_opacity() * 0.4)
            sub.set_stroke(opacity=0.45)
        moon = VGroup(circ(112, 436, 26, YELLOW, INK, 4.5), circ(125, 427, 23, BG, None)).set_z_index(12)
        far = VGroup(DashedLine(P(180, 438), P(470, 438), dash_length=px(10), stroke_color=INK, stroke_width=sw(4)),
                     ln((180, 422), (180, 454), INK, 5), ln((470, 422), (470, 454), INK, 5)).set_z_index(12)
        self.add(ghost)
        self.play_at(T.word("known", "Բայց") - 0.05, ghost.animate.shift(RIGHT * px(10) + UP * px(7)), FadeIn(moon, scale=0.4), Create(far[0]),
                     FadeIn(far[1:]), run_time=0.6)
        still = chip(W_STILL, mix(GREY, PANEL, 0.3), INK, size=36).move_to(P(295, 1082))
        self.play_at(T.word("known", "կարող") - 0.1, FadeIn(still, shift=UP * px(12)), run_time=0.35)
        self.bags = [c[0], dim2, first, b1, b1_front, tag1, b2, pic2, smear, words, b2_front, tag2, ghost, moon, far, still]

    # ---------------------------------------------------------------- long_pointer: what only the long video has
    def long_pointer(self):
        T = self.T
        veil_ = rrect(-20, 150, 1100, 1184, BG, None, radius_px=0).set_z_index(20)
        # card 1: a man greets his doctor as a stranger, twice (an illustration)
        c1 = card(900, 540, radius_px=30).move_to(P(540, 700)).set_z_index(21)
        man = Guy(height_px=400, hs=1.4, hair_style="short", hair=DIM, torso=MINT, face="smile", z=22.0).place(P(330, 950))
        doc = Guy(height_px=400, hs=1.4, hair_style="slick", hair=INK, torso=PANEL, face="smile", z=23.0).place(P(1010, 950))
        doc.alpha = 0.0
        doc.refresh()
        tag_ = tag(W_DRAWN, size=30).move_to(P(222, 472)).set_z_index(24)
        g1 = Group(c1, man, tag_)
        self.play_at(T.start("long_pointer") + 0.05, FadeIn(veil_), FadeIn(g1, shift=LEFT * px(200)), run_time=0.4,
                     rate_func=rate_functions.ease_out_cubic)
        self.drop(*self.bags, self.src)
        self.src = None
        self.add(doc)
        grip = P(470, 792)
        t0 = T.word("long_pointer", "մարդ") - 0.1
        for n in range(2):
            t = t0 + 2.1 * n
            spark = VGroup(*[Line(ORIGIN, UP * px(22), stroke_color=YELLOW, stroke_width=sw(7)).shift(UP * px(26)).rotate(a, about_point=ORIGIN)
                             for a in (-0.9, -0.3, 0.3, 0.9)]).shift(grip + UP * px(30)).set_z_index(25)
            self.play_at(t, doc.fade_to(1.0, run_time=0.2), doc.walk_to(P(610, 950), steps=3, run_time=0.55), man.act(face="surprised", look=(1.0, 0.0), run_time=0.3))
            self.play(man.act(r=grip, face="grin", run_time=0.25), doc.act(l=grip, face="grin", run_time=0.25))
            self.play(FadeIn(spark, scale=0.4, run_time=0.15), man.act(r=grip + UP * px(14), run_time=0.15), doc.act(l=grip + UP * px(14), run_time=0.15))
            self.play(FadeOut(spark, run_time=0.2), man.act(r=grip, run_time=0.2), doc.act(l=grip, run_time=0.2))
            if n == 0:
                self.play(man.act(r=None, face="smile", look=(0.0, 0.0), run_time=0.25), doc.act(l=None, face="smile", run_time=0.25))
                self.play(doc.walk_to(P(1010, 950), steps=3, run_time=0.5), doc.fade_to(0.0, run_time=0.5))
        g1.add(doc)
        # card 2: a star drawn while looking only into a mirror: day after day the line gets cleaner
        c2 = card(900, 540, radius_px=30).move_to(P(540, 700)).set_z_index(26)
        rng = np.random.default_rng(509)

        def star(cx, cy, r_out, r_in):
            return [P(cx + (r_out if i % 2 == 0 else r_in) * np.sin(TAU * i / 10), cy - (r_out if i % 2 == 0 else r_in) * np.cos(TAU * i / 10))
                    for i in range(10)]

        sheets, traces, days = [], [], []
        for n, (cx, amp) in enumerate(((250, 13.0), (540, 6.5), (830, 1.5))):
            cy = 740
            paper = rrect(cx - 122, cy - 150, cx + 122, cy + 130, PANEL, INK, line_px=5, radius_px=10)
            rails = VGroup(*[Polygon(*star(cx, cy, r_out, r_in), stroke_color=FAINT, stroke_width=sw(4), fill_opacity=0)
                             for r_out, r_in in ((104, 44), (72, 27))])
            mid = star(cx, cy, 88, 35.5)
            pts = []
            for i in range(10):
                a_, b_ = mid[i], mid[(i + 1) % 10]
                for f in (0.0, 0.33, 0.66):
                    pts.append(a_ + (b_ - a_) * f + np.array([px(rng.normal(0, amp)), px(rng.normal(0, amp)), 0.0]))
            tr = VMobject(stroke_color=INK, stroke_width=sw(5))
            tr.set_points_smoothly(pts + pts[:1]) if amp > 3 else tr.set_points_as_corners(pts + pts[:1])
            sheets.append(VGroup(paper, rails).set_z_index(27))
            traces.append(tr.set_z_index(28))
            days.append(chip(str(n + 1), PANEL, INK, size=34, pad=(18, 8)).move_to(P(cx, cy - 150)).set_z_index(29))
        mirror = VGroup(rrect(150, 462, 250, 548, GLASS, INK, line_px=5, radius_px=12), ln((200, 548), (200, 566), INK, 6),
                        ln((170, 568), (230, 568), INK, 6), ln((172, 482), (196, 468), PANEL, 5)).set_z_index(27)
        g2 = Group(c2, mirror, *sheets, *days)
        self.play_at(T.word("long_pointer", "բայց") - 0.15, FadeIn(g2, shift=LEFT * px(200)), run_time=0.4, rate_func=rate_functions.ease_out_cubic)
        t_day = T.word("long_pointer", "օրեցօր") - 0.05
        for n, tr in enumerate(traces):
            self.play_at(t_day + 0.74 * n, Create(tr), run_time=0.66, rate_func=linear)
        g2.add(*traces)
        ask = VGroup(circ(930, 520, 44, PANEL, INK, 5), circ(884, 566, 9, PANEL, INK, 4), lab("?", 60, PINK, 900).move_to(P(930, 520))).set_z_index(29)
        self.play_at(T.word("long_pointer", "աստղ") - 0.05, FadeIn(ask, scale=0.3), run_time=0.3, rate_func=rate_functions.ease_out_back)
        g2.add(ask)
        # see the long video
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 740))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, g1.animate.scale(0.36).move_to(P(300, 492)),
                     g2.animate.scale(0.36).move_to(P(780, 492)), run_time=0.45, rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeIn(pill[0], scale=0.5), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(pill[1], shift=UP * px(14)), run_time=0.3)
        hold = T.start("takeaway") - 0.1 - self.now
        if hold > 0.6:
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.04), run_time=hold / 2)
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.04), run_time=hold / 2)
        self.pointer = Group(g1, g2, pill)
        self.veil2 = veil_

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        c = self.crossing()
        u = ValueTracker(1.0)
        cars = self.film(u, c["view"], (34, 400), 1.0, z=-7)
        who = c["who"]
        self.add(c["bg"], cars, c["extras"], c["frame"], who)
        self.play_at(T.start("takeaway") + 0.02, FadeOut(self.pointer, shift=UP * px(140) + RIGHT * px(160)), FadeOut(self.veil2), run_time=0.35)
        who.idle()
        # your memory is not a recording: a camera over the witness's head, crossed out
        l1 = lab(W_END[0], 54, INK, 900).move_to(P(540, 202))
        l2 = lab(W_END[1], 46, INK, 900).move_to(P(540, 268))
        l3 = lab(W_END[2], 46, INK, 900).move_to(P(540, 328))
        h2, h3 = hilite(l2, pad=(18, 6)), hilite(l3, pad=(18, 6))
        cam = VGroup(rrect(70, 796, 176, 866, DARK, INK, radius_px=12), poly([(176, 818), (214, 798), (214, 864), (176, 844)], DARK, INK),
                     circ(102, 830, 16, GLASS, INK, 4), circ(152, 814, 6, PINK, None)).set_z_index(6)
        cross = cross_mark(104, PINK, 14).move_to(P(140, 830)).set_z_index(7)
        self.play_at(T.word("takeaway", "Հիշողությունդ") + 0.45, Write(l1, run_time=0.75), FadeIn(cam, scale=0.4, run_time=0.35))
        self.play_at(T.word("takeaway", "չէ") - 0.05, FadeIn(cross, scale=2.2), run_time=0.22)
        self.play(Wiggle(cam, scale_value=1.08, rotation_angle=0.012 * TAU, n_wiggles=3), run_time=0.5)
        # on recall the details may be put together again: the film in the head comes apart into six frames and reassembles
        tb = thought_bubble(52, 596, 572, 862, tail=[(196, 878, 12), (180, 902, 8)], radius_px=50).set_z_index(8)
        fk = 0.16
        spots = [(150 + 162 * i, 676 + 106 * j) for j in range(2) for i in range(3)]
        us = (0.0, 0.25, 0.45, 0.55, 0.75, 1.0)
        frames = [self.mini_film(x - 450 * fk, y - 280 * fk, fk, u=u_, z=9) for (x, y), u_ in zip(spots, us)]
        self.play_at(T.word("takeaway", "Վերհիշելիս") - 0.1, FadeOut(VGroup(cam, cross)), FadeIn(VGroup(tb, *frames), scale=0.4), who.act(look=(0.0, 0.8)),
                     run_time=0.45)
        rng = np.random.default_rng(509)
        offs = [np.array([px(rng.uniform(-36, 36)), px(rng.uniform(-26, 26)), 0.0]) for _ in frames]
        rots = [float(rng.uniform(-0.3, 0.3)) for _ in frames]
        order = (2, 0, 3, 1, 5, 4)
        self.play_at(T.word("takeaway", "կարող") - 0.1, *[f.animate.shift(o).rotate(r_) for f, o, r_ in zip(frames, offs, rots)], run_time=0.35)
        self.play_at(T.word("takeaway", "նորից") - 0.05, *[f.animate.rotate(-r_).move_to(P(*spots[k_])) for f, r_, k_ in zip(frames, rots, order)],
                     run_time=0.5)
        # and the word in the question: the yellow card slips in between the frames
        word = verb_card(VERBS[4], w=292, h=62, size=36).move_to(P(820, 470)).set_z_index(Z_TEXT + 2)
        self.play_at(T.word("takeaway", "հարցի") - 0.1, FadeIn(h2, scale=0.7), Write(l2), run_time=0.5)
        self.play(FadeIn(word, scale=0.5), run_time=0.2)
        self.play(word.animate(rate_func=rate_functions.ease_in_out_sine).scale(0.62).rotate(-0.12).move_to(P(312, 729)), run_time=0.45)
        # ... can change what you tell: a speech bubble with the film as it is told now
        sb = VGroup(poly([(318, 968), (318, 1010), (246, 990)], PANEL, INK), rrect(300, 912, 1022, 1128, PANEL, INK, radius_px=44),
                    poly([(296, 972), (312, 972), (312, 1006), (296, 1006)], PANEL, None)).set_z_index(10)
        sk = 0.15
        sx = (410, 570, 730, 890)
        strip = [self.mini_film(x - 450 * sk, 1020 - 280 * sk, sk, u=u_, z=11) for x, u_ in zip(sx, (0.25, 0.45, 0.75, 1.0))]
        tint = rrect(sx[2] - 450 * sk, 1020 - 280 * sk, sx[2] + 450 * sk, 1020 + 280 * sk, YELLOW, None, radius_px=0, opacity=0.36).set_z_index(12)
        qm = lab("?", 60, PINK, 900).move_to(P(sx[3] + 48, 958))
        self.play_at(T.word("takeaway", "փոխել") - 0.1, FadeIn(VGroup(sb, *strip), scale=0.3, target_position=who.head_c()), FadeIn(h3, scale=0.7),
                     Write(l3), who.act(pose=dict(la=0.3, le=0.4, ra=1.3, re=0.9)), run_time=0.5)
        self.play_at(T.word("takeaway", "պատմում") - 0.1, FadeIn(tint), FadeIn(qm, scale=0.3), run_time=0.35)
        # back to the first frame for the loop, under the end card: the cars roll back a car's length
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(tb, *frames, word, sb, *strip, tint, qm, l1, l2, l3, h2, h3)),
                     FadeIn(VGroup(c["hl"], c["l1"], c["l2"], c["tag"])), u.animate(rate_func=rate_functions.ease_in_out_sine).set_value(0.0),
                     who.act(pose=dict(la=0.9, le=1.5, ra=0.9, re=1.5), look=(0.0, 0.0)), run_time=0.8)

    BEATS = ["hook", "word", "speed", "only_number", "glass", "two_sources", "court", "known", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
        if getattr(self, "partial", False):  # a stretch does not reach finish(): say what was late here
            for what, by in self.late:
                log.warning("late by %.2f s: %s", by, what)
