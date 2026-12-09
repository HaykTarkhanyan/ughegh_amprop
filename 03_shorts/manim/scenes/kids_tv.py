"""Kids' TV Short (03_shorts/kids_tv): why small children get glued to CoComelon-style shows. The picture, timed
from kids_tv/build/timeline.json (DECISIONS #42, #44). Facts: kids_tv/PLAN.md.

One room carries the video: a toddler on a sofa and a TV on the left; the room is dim and the screen glows, and the
lights come back on at the end. The camera goes into the TV (a made-up show, not a copy of any real one: an orange
round creature with antennae, colour blocks, notes), into an ancestor's world (the old reflex) and onto a few diagram
panels (the 1981 and 2011 experiments, the WHO numbers, the tips), and comes back to the room.

Colours: yellow = the screen's glow (and a chorus that lights up), pink = the alert, what grabs the eye, the fast
cartoon; teal = understanding and attention, the slow cartoon; mint = hedges («վարկած», «գուցե») and title brushes;
grey = the control group (drawing). Inside the made-up show the colour blocks are only bright: that is the point.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py kids_tv-try -- uv run manim --disable_caching -o kids_tv_try scenes/kids_tv.py KidsTv
  python lock.py kids_tv-preview -- uv run manim --disable_caching -o kids_tv_preview scenes/kids_tv.py KidsTv
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, POSES, Head, Person, _fade, _lerp  # noqa: E402

# ---------------------------------------------------------------- words on screen (voice, beat fields, PLAN.md; linted)
W_Q = "Ինչո՞ւ են փոքրերն այդպես կպչում"
W_BRAND = "CoComelon"
W_HYP = "վարկած"
W_OLD = "շատ հին ռեֆլեքս"
W_CHANGES = ("նոր կադր", "հանկարծակի ձայն", "շարժում")
W_WHAT = "սա ի՞նչ է"
W_FEATS = ("վառ գույներ", "մեծ դեմքեր ու աչքեր", "պարզ երաժշտություն", "անընդհատ շարժում", "կադրերի հաճախակի փոփոխություն")
W_SIGNAL = "նոր ազդանշան"
W_LOOK = "որքան երկար են նայում"
W_HARDER = "այնքան ավելի դժվար է կտրվելը"
W_SAME = ("նույն երգերը", "նույն կերպարները", "նույն կառուցվածքը")
W_PREDICT = "կանխատեսելին հաճելի է"
W_HYPNO = "հիպնոսացված"
W_CLEAR, W_GARBLED = "հասկանալի խոսք", "անհասկանալի խոսք"
W_ATTN = "ուշադրություն"
W_UNDERSTAND = "որքան են հասկանում"
W_GRAB, W_EASY, W_MAYBE = "աչքը գրավող", "հասկանալի", "գուցե"
W_STUDY_Q = ("Արդյո՞ք արագ մուլտֆիլմները", "վնասում են")
W_KIDS, W_AGE, W_MIN = "60 երեխա", "4 տարեկան", "9 րոպե"
W_GROUPS = ("արագ մուլտ", "դանդաղ մուլտ", "նկարում են")
W_TASKS = "առաջադրանքներ · անմիջապես հետո"
W_SCHEMA = "սխեմա"
W_FANTASY = "ֆանտաստիկ իրադարձություններ"
W_Y1, W_Y2 = "2011", "2020"
W_FAST_FANT, W_ONLY_FANT = "արագ + ֆանտաստիկ", "միայն ֆանտաստիկ"
W_NOT_ONLY = "միայն արագ կադրերը չեն"
W_COCO = "Քոքոմելոն"
W_UNSTUDIED = "համարյա ուսումնասիրված չեն"
W_YEARS = "տարեկան"
W_NO_SCREEN = "նստած էկրան՝ ոչ"
W_HOUR = ("օրական առավելագույնը", "1 ժամ")
W_LESS = "որքան քիչ, այնքան լավ"
W_MINUTES = "րոպեներ"
W_CONTENT = ("բովանդակություն", "ու համատեքստ")
W_EXPERTS = "որոշ մասնագետներ"
W_WHAT_TO_DO = "Ի՞նչ անել"
W_TIP1 = ("ավելի դանդաղ", "պատմություն ունեցող")
W_TIP2 = "ավտոմատ միացում"
W_TIP3 = "դիտել երեխայի հետ"
W_EXAMPLE = "օրինակ"
W_REC1 = "հին սովետական կամ հայկական մուլտֆիլմներ"
W_REC2 = "Ֆիքսիկներ"
W_NO_ARM = "հայերենով չկա"
W_END = ("Ուղեղն արձագանքում է նորին", "և վայելում ծանոթը")
SRC_1981 = "Anderson et al., 1981: նախադպրոցականներ"
SRC_CONTROL = "Rueda, Posner & Rothbart, 2005 · Anderson et al., 1987"
SRC_2011 = "Lillard & Peterson, Pediatrics, 2011"
SRC_2020 = "Li et al., Frontiers in Psychology, 2020"
SRC_WHO = "WHO, 2019"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
WALL = mix(BG, FAINT, 0.45)
FLOOR = mix(FAINT, BG, 0.3)
SOFA = mix(DIM, PANEL, 0.5)
SOFA_SEAT = mix(DIM, PANEL, 0.4)
CABINET = mix(FAINT, DIM, 0.35)
TV_BODY = mix(INK, DIM, 0.35)
SKY = mix(TEAL, PANEL, 0.72)
ORANGE = mix(YELLOW, PINK, 0.42)       # the made-up show's creature
LILAC = mix(PINK, PANEL, 0.55)
SHOW_COLS = [YELLOW, LILAC, TEAL, MINT, ORANGE, SKY, PINK]
HAIR = mix(INK, PINK, 0.22)
GLOW_SKIN = mix(SKIN, YELLOW, 0.5)
HIDE = mix(YELLOW, INK, 0.5)            # the ancestor's clothes
BUSH = mix(TEAL, INK, 0.35)
GROUND = mix(MINT, PANEL, 0.35)
GLUED = dict(w=12.0, c=0.0, o=7.0, r=3.0, s=0.0)   # a small open mouth, brows up: staring

SCREEN = (102, 542, 448, 768)          # the room TV's screen, Remotion px
KID_SEAT = (810, 892)                  # the toddler's seat point on the sofa


# ---------------------------------------------------------------- the made-up show
def creature_m(c: np.ndarray, R: float, eyes: float = 1.0, wink: float = 0.0, lw: float = 5.0) -> VGroup:
    """A round orange creature with antennae and big eyes (R in Manim units, centre c). Not any real show's character."""
    g = VGroup()
    for sx in (-1, 1):
        stalk = Line(c + np.array([sx * 0.32 * R, 0.8 * R, 0]), c + np.array([sx * 0.5 * R, 1.35 * R, 0]),
                     stroke_color=INK, stroke_width=sw(lw))
        ball = Circle(radius=0.14 * R, fill_color=YELLOW if sx < 0 else TEAL, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(lw * 0.8)).move_to(c + np.array([sx * 0.5 * R, 1.42 * R, 0]))
        foot = Ellipse(width=0.55 * R, height=0.26 * R, fill_color=mix(ORANGE, INK, 0.25), fill_opacity=1,
                       stroke_color=INK, stroke_width=sw(lw)).move_to(c + np.array([sx * 0.42 * R, -0.95 * R, 0]))
        g.add(stalk, ball, foot)
    g.add(Circle(radius=R, fill_color=ORANGE, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw)).move_to(c))
    for sx in (-1, 1):
        ec = c + np.array([sx * 0.36 * R, 0.14 * R, 0])
        shut = sx > 0 and wink > 0.5
        open_eye = VGroup(
            Ellipse(width=0.6 * R * eyes, height=0.78 * R * eyes, fill_color=PANEL, fill_opacity=1,
                    stroke_color=INK, stroke_width=sw(lw)).move_to(ec),
            Circle(radius=0.18 * R * eyes, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
                ec + np.array([-sx * 0.04 * R, -0.06 * R, 0])),
            Circle(radius=0.06 * R * eyes, fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(
                ec + np.array([-sx * 0.04 * R + 0.06 * R, 0.02 * R, 0])))
        arc = ArcBetweenPoints(ec + LEFT * 0.24 * R, ec + RIGHT * 0.24 * R, angle=0.9 * PI / 2,
                               stroke_color=INK, stroke_width=sw(lw * 1.1))
        if shut:
            open_eye.set_opacity(0)
        else:
            arc.set_stroke(opacity=0)
        g.add(open_eye, arc)
    g.add(ArcBetweenPoints(c + np.array([-0.3 * R, -0.4 * R, 0]), c + np.array([0.3 * R, -0.4 * R, 0]),
                           angle=PI / 2.2, stroke_color=INK, stroke_width=sw(lw * 1.1)))
    return g


def note_m(c: np.ndarray, h: float, color: str = INK) -> VGroup:
    """A music note (h = its height in Manim units)."""
    head = Ellipse(width=0.55 * h, height=0.4 * h, fill_color=color, fill_opacity=1, stroke_width=0).rotate(0.35).move_to(c)
    stem = Line(c + np.array([0.24 * h, 0.05 * h, 0]), c + np.array([0.24 * h, 0.95 * h, 0]), stroke_color=color,
                stroke_width=sw(max(3.0, h * PX * 0.09)))
    flag = Line(c + np.array([0.24 * h, 0.95 * h, 0]), c + np.array([0.52 * h, 0.7 * h, 0]), stroke_color=color,
                stroke_width=sw(max(3.0, h * PX * 0.09)))
    return VGroup(head, stem, flag)


def star_m(c: np.ndarray, r: float, fill: str = YELLOW, lw: float = 5.0) -> Polygon:
    pts = [c + r * (1.0 if i % 2 == 0 else 0.45) * np.array([np.sin(i * PI / 5), np.cos(i * PI / 5), 0]) for i in range(10)]
    s = Polygon(*pts, fill_color=fill, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw))
    s.joint_type = LineJointType.ROUND
    return s


class Show(VGroup):
    """The made-up kids' show inside a screen rectangle (Remotion px): a background colour, a ground band, colour blocks,
    the creature, notes. Every 'shot' is another seeded arrangement; cut() moves to the next one. Rebuilt every frame
    (bounce, notes), so it lives on its own updater."""

    def __init__(self, rect: tuple, shot: int = 0, z: float = 6, period: float | None = None, calm: bool = False,
                 blocks: float = 1.0, creature: float = 1.0, notes: float = 0.0, bounce: float = 0.0):
        super().__init__()
        self.rect, self.shot, self.z, self.period, self.calm = rect, shot, z, period, calm
        self.blocks, self.creature, self.notes, self.bounce = blocks, creature, notes, bounce
        self.eyes, self.wink, self.stars, self.t, self.since = 1.0, 0.0, 0, 0.0, 0.0
        self.refresh()
        self.add_updater(lambda m, dt: m.step(dt))

    def step(self, dt: float):
        self.t += dt
        if self.period:
            self.since += dt
            if self.since >= self.period:
                self.since = min(self.since - self.period, self.period)
                self.shot += 1
        self.refresh()

    def cut(self):
        self.shot += 1
        self.since = 0.0
        self.refresh()

    def refresh(self):
        self.become(self._build())
        self.set_z_index(self.z)
        return self

    def _build(self) -> VGroup:
        x0, y0, x1, y1 = self.rect
        w, h = x1 - x0, y1 - y0
        lw = float(np.clip(h * 0.014, 3.0, 7.0))
        rng = np.random.default_rng(509 + 13 * self.shot)
        g = VGroup()
        if self.calm:
            bg, ground = mix(SKY, PANEL, 0.35), mix(MINT, PANEL, 0.25)
        else:
            bg, ground = SHOW_COLS[self.shot % 7], SHOW_COLS[(self.shot + 3) % 7]
        bg_i, ground_i = self.shot % 7, (self.shot + 3) % 7
        g.add(rrect(x0, y0, x1, y1, bg, None, radius_px=min(12, h * 0.05)))
        gy = y0 + h * 0.74
        g.add(rrect(x0, gy, x1, y1, ground, None, radius_px=0))
        g.add(Line(P(x0, gy), P(x1, gy), stroke_color=INK, stroke_width=sw(lw * 0.8)))
        if self.calm:  # a quiet story picture: a little house, a tree, a slow cloud
            hx = x0 + w * 0.3
            g.add(rrect(hx - w * 0.1, gy - h * 0.22, hx + w * 0.1, gy, PANEL, INK, line_px=lw, radius_px=2))
            g.add(poly([(hx - w * 0.13, gy - h * 0.21), (hx + w * 0.13, gy - h * 0.21), (hx, gy - h * 0.4)],
                       LILAC, INK, line_px=lw))
            tx = x0 + w * 0.72
            g.add(Line(P(tx, gy), P(tx, gy - h * 0.18), stroke_color=INK, stroke_width=sw(lw * 1.6)))
            g.add(Circle(radius=px(h * 0.12), fill_color=MINT, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(lw)).move_to(P(tx, gy - h * 0.27)))
            cxs = x0 + w * (0.25 + 0.08 * np.sin(self.t * 0.25))
            g.add(cloud(w * 0.28, PANEL).move_to(P(cxs, y0 + h * 0.2)))
            return g
        blocks_g = VGroup()
        if True:
            for i in range(3):
                bw, bh = rng.uniform(0.11, 0.2) * w, rng.uniform(0.14, 0.32) * h
                bx = rng.uniform(x0 + bw / 2 + 8, x1 - bw / 2 - 8)
                ci = (self.shot + i + 1) % 7
                if ci in (bg_i, ground_i):
                    ci = (self.shot + i + 5) % 7
                col = SHOW_COLS[ci]
                b = rrect(bx - bw / 2, gy - bh, bx + bw / 2, gy, col, INK, line_px=lw, radius_px=6)
                blocks_g.add(b.scale(max(self.blocks, 0.02), about_point=P(bx, gy)))
            sx_ = x0 + w * (0.12 if self.shot % 2 else 0.88)
            blocks_g.add(star_m(P(sx_, y0 + h * 0.16), px(h * 0.08) * max(self.blocks, 0.02),
                                PANEL if bg_i == 0 else YELLOW, lw))
        if self.blocks <= 0.01:
            blocks_g.set_opacity(0)
        g.add(blocks_g)
        cx = x0 + w * (0.32, 0.5, 0.68)[self.shot % 3]
        cr = max(self.creature, 0.02)
        R = px(h * 0.19) * cr
        hop = abs(np.sin(self.t * PI * 2.6)) * h * 0.07 * self.bounce
        c = P(cx, gy - h * 0.19 * cr - hop + h * 0.02)
        crea = creature_m(c, R, self.eyes, self.wink, lw)
        if self.creature <= 0.01:
            crea.set_opacity(0)
        g.add(crea)
        for i in range(2):
            nx = x0 + w * (0.16 + 0.42 * i)
            ny = y0 + h * (0.22 + 0.05 * np.sin(self.t * 3.0 + i * 2.0))
            g.add(note_m(P(nx, ny), px(h * 0.14), INK).set_opacity(self.notes))
        for i in range(5):
            ang = i * TAU / max(1, self.stars) + 0.3
            c = P(x0 + w * 0.5 + np.cos(ang) * w * 0.32, y0 + h * 0.35 + np.sin(ang) * h * 0.18)
            st = star_m(c, px(h * 0.07), YELLOW, lw)
            if i >= self.stars:
                st.set_opacity(0)
            g.add(st)
        return g


# ---------------------------------------------------------------- the toddler
TPOSE = {
    "sit": dict(la=0.3, le=0.55, ra=0.3, re=0.55, bob=0.0, tilt=0.0),
    "lean": dict(la=0.4, le=0.85, ra=0.4, re=0.85, bob=-5.0, tilt=0.0),
    "cheer": dict(la=2.45, le=0.3, ra=2.45, re=0.3, bob=9.0, tilt=0.0),
    "reach": dict(la=0.3, le=0.55, ra=1.35, re=0.15, bob=0.0, tilt=-0.12),   # the viewer's-right hand out (a toy)
    "turn": dict(la=0.3, le=0.55, ra=0.5, re=0.6, bob=0.0, tilt=0.12),       # the head tilted toward the viewer's left
}


class Toddler(VGroup):
    """A small child sitting, seen from the front: a big head (characters.Head, bob hair), a short body, short arms.
    Model: 1 unit = 1 px of a 400 px tall sitting child, y up, origin on the seat. legs: "hang" (on a sofa),
    "floor" (sitting on the floor, feet toward the viewer), "none" (a close-up, cut at the waist)."""

    def __init__(self, height_px: float = 380, face: str | dict = "flat", look: tuple = (0.0, 0.0), z: float = 8,
                 legs: str = "hang", pj: str = PANEL):
        super().__init__()
        self.k, self.z, self.legs, self.pj = height_px / 400.0, z, legs, pj
        self.pose = dict(TPOSE["sit"])
        self.face = dict(FACES[face]) if isinstance(face, str) else dict(face)
        self.look = np.array(look, dtype=float)
        self.anchor = ORIGIN.copy()
        self.glow, self.alpha, self.t, self.blink, self.spiral = 0.0, 1.0, 0.0, False, 0.0
        self.refresh()

    def place(self, point: np.ndarray) -> "Toddler":
        self.anchor = np.array(point, dtype=float)
        self.refresh()
        return self

    def refresh(self) -> "Toddler":
        self.become(self._build())
        self.set_z_index(self.z)
        return self

    def idle(self, on: bool = True, blink: bool = True) -> "Toddler":
        self.clear_updaters()
        if on:
            def upd(m, dt):
                m.t += dt
                m.blink = blink and ((m.t + 0.7) % 4.3) < 0.13
                m.refresh()
            self.add_updater(upd)
        return self

    def to(self, pose: str | None = None, face: str | dict | None = None, look: tuple | None = None,
           glow: float | None = None, spiral: float | None = None, **kw) -> UpdateFromAlphaFunc:
        a = (dict(self.pose), dict(self.face), self.look.copy(), self.glow, self.spiral)
        b = (a[0] if pose is None else dict(TPOSE[pose]),
             a[1] if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face)),
             a[2] if look is None else np.array(look, dtype=float),
             a[3] if glow is None else glow, a[4] if spiral is None else spiral)

        def upd(m, t):
            m.pose, m.face = _lerp(a[0], b[0], t), _lerp(a[1], b[1], t)
            m.look = a[2] + (b[2] - a[2]) * t
            m.glow, m.spiral = a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def _P(self, x: float, y: float) -> np.ndarray:
        return self.anchor + np.array([px(x * self.k), px(y * self.k), 0.0])

    def head_c(self) -> np.ndarray:
        p = self.pose
        breath = 1.6 * np.sin(self.t * 2 * PI / 2.4)
        return self._P(-p["tilt"] * 30.0, 262.0 + p["bob"] + breath)

    def top(self, gap: float = 60.0) -> np.ndarray:
        """A point above the head (Manim): where the alert lamp sits."""
        return self.head_c() + UP * px((105.0 + gap) * self.k)

    def _limb(self, pts, color, width: float, lw: float) -> VGroup:
        P_ = [self._P(*q) for q in pts]
        out = VGroup()
        for col, w_ in ((INK, width + 2 * lw), (color, width)):
            m = VMobject(stroke_color=col, stroke_width=sw(w_ * self.k))
            m.set_points_as_corners(P_)
            m.joint_type = LineJointType.ROUND
            m.cap_style = CapStyleType.ROUND
            out.add(m)
        return out

    def _build(self) -> VGroup:
        k, lw, p = self.k, 5.0, self.pose
        skin = interpolate_color(ManimColor(SKIN), ManimColor(GLOW_SKIN), self.glow)
        g = VGroup()
        legs = VGroup()
        if self.legs == "hang":
            for sx in (-1, 1):
                legs.add(self._limb([(sx * 38, 6), (sx * 41, -40)], self.pj, 28, lw))
                legs.add(Ellipse(width=px(48 * k), height=px(28 * k), fill_color=INK, fill_opacity=1,
                                 stroke_width=0).move_to(self._P(sx * 45, -50)))
                legs.add(Ellipse(width=px(74 * k), height=px(54 * k), fill_color=self.pj, fill_opacity=1, stroke_color=INK,
                                 stroke_width=sw(lw * k)).move_to(self._P(sx * 37, 18)))
        elif self.legs == "floor":
            for sx in (-1, 1):
                legs.add(Ellipse(width=px(74 * k), height=px(52 * k), fill_color=self.pj, fill_opacity=1, stroke_color=INK,
                                 stroke_width=sw(lw * k)).move_to(self._P(sx * 44, 10)))
                legs.add(Ellipse(width=px(46 * k), height=px(32 * k), fill_color=INK, fill_opacity=1,
                                 stroke_width=0).move_to(self._P(sx * 66, -14)))
        g.add(legs)
        torso = Polygon(self._P(-72, 0), self._P(72, 0), self._P(60, 152), self._P(-60, 152), fill_color=self.pj,
                        fill_opacity=1, stroke_color=INK, stroke_width=sw(lw * k))
        torso.round_corners(radius=px(22 * k))
        stripe = Line(self._P(-66, 70), self._P(66, 70), stroke_color=FAINT, stroke_width=sw(10 * k))
        neck = Polygon(self._P(-16, 150), self._P(16, 150), self._P(0, 132), fill_color=skin, fill_opacity=1,
                       stroke_color=INK, stroke_width=sw(lw * 0.7 * k))
        g.add(torso, stripe, neck)
        breath = 1.6 * np.sin(self.t * 2 * PI / 2.4)
        for side, sx in (("l", -1), ("r", 1)):
            s = np.array([sx * 56.0, 130.0 + breath * 0.5])
            a = p[side + "a"]
            el = s + np.array([sx * np.sin(a), -np.cos(a)]) * 50
            a2 = a + p[side + "e"]
            hand = el + np.array([sx * np.sin(a2), -np.cos(a2)]) * 46
            g.add(self._limb([tuple(s), tuple(el), tuple(hand)], self.pj, 24, lw))
            g.add(Circle(radius=px(13 * k), fill_color=skin, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(lw * 0.8 * k)).move_to(self._P(*hand)))
        hc = self.head_c()
        h = Head(size_px=210 * k, hair=HAIR, style="bob", face="flat", skin=skin, line_px=6.0 * k)
        h.face = dict(self.face)
        if self.blink:
            h.face["e"] = 0.0
        h.look = self.look.copy()
        h.shift(hc - h.submobjects[1].get_center())
        h.refresh()
        if p["tilt"]:
            h.rotate(p["tilt"], about_point=hc)
        g.add(h)
        if True:  # hypnosis spirals over the eyes, always built (opacity = spiral) so the structure never changes
            for sx in (-1, 1):
                ec = hc + np.array([px(sx * 14 * 210 * k / 80.0), px(3 * 210 * k / 80.0), 0])
                sp = VMobject(stroke_color=INK, stroke_width=sw(4 * k))
                ts = np.linspace(0, 3.2 * TAU, 60)
                rr = px(16 * k)
                sp.set_points_smoothly([ec + rr * (t / ts[-1]) * np.array([np.cos(t), np.sin(t), 0]) for t in ts])
                disc = Circle(radius=rr * 1.15, fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                              stroke_width=sw(3 * k)).move_to(ec)
                g.add(_fade(VGroup(disc, sp), self.spiral))
        return _fade(g, self.alpha)


# ---------------------------------------------------------------- small drawings
def alert_m(r: float = 34) -> VGroup:
    """The alert: a pink disc with a white exclamation mark; rays (hidden) flash when it fires. VGroup(rays, disc, mark)."""
    R = px(r)
    rays = VGroup(*[Line(R * 1.4 * np.array([np.cos(a), np.sin(a), 0]), R * 1.85 * np.array([np.cos(a), np.sin(a), 0]),
                         stroke_color=PINK, stroke_width=sw(7), stroke_opacity=0.0)
                    for a in np.linspace(0, TAU, 9)[:-1] + PI / 8])
    disc = Circle(radius=R, fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    bar = RoundedRectangle(width=R * 0.3, height=R * 0.95, corner_radius=R * 0.15, fill_color=PANEL, fill_opacity=1,
                           stroke_width=0).shift(UP * R * 0.18)
    dt = Circle(radius=R * 0.16, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(DOWN * R * 0.55)
    return VGroup(rays, disc, VGroup(bar, dt)).set_z_index(9)


def fire(lamp: VGroup, run_time: float = 0.45, k: float = 1.28) -> UpdateFromAlphaFunc:
    """The lamp pops and its rays flash."""
    base = lamp.copy()
    c = base[1].get_center()

    def upd(m, a):
        s = 1 + (k - 1) * np.sin(PI * a)
        z = m.z_index
        m.become(base.copy().scale(s, about_point=c))
        m.set_z_index(z)
        for ray in m[0]:
            ray.set_stroke(opacity=np.sin(PI * a))

    return UpdateFromAlphaFunc(lamp, upd, run_time=run_time, rate_func=rate_functions.linear)


def ball_m(r: float = 42) -> VGroup:
    R = px(r)
    b = Circle(radius=R, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    band = Polygon(*[R * 0.98 * np.array([np.cos(a), np.sin(a), 0]) for a in np.linspace(-0.6, 0.6, 8)],
                   *[R * 0.98 * np.array([np.cos(a), np.sin(a), 0]) for a in np.linspace(PI + 0.6, PI - 0.6, 8)],
                   fill_color=PINK, fill_opacity=1, stroke_width=0)
    return VGroup(b, band, Circle(radius=R, stroke_color=INK, stroke_width=sw(5), fill_opacity=0))


def tv_m(x0: float, y0: float, x1: float, y1: float, legs: bool = True) -> VGroup:
    """A TV set around a screen rectangle (the screen itself is drawn by a Show or a fill)."""
    pad = (x1 - x0) * 0.055
    body = rrect(x0 - pad, y0 - pad, x1 + pad, y1 + pad, TV_BODY, INK, radius_px=pad * 1.4)
    g = VGroup(body)
    if legs:
        cx = (x0 + x1) / 2
        g.add(poly([(cx - 30, y1 + pad), (cx + 30, y1 + pad), (cx + 48, y1 + pad + 30), (cx - 48, y1 + pad + 30)],
                   TV_BODY, INK, line_px=5))
    return g


def toy_blocks(x: float, y: float, s: float = 60) -> VGroup:
    cols = (TEAL, YELLOW, LILAC)
    g = VGroup()
    for i, (dx, dy) in enumerate(((-0.55, 0), (0.55, 0), (0, -1.0))):
        g.add(rrect(x + dx * s - s / 2, y + dy * s - s, x + dx * s + s / 2, y + dy * s, cols[i], INK, line_px=5,
                    radius_px=6))
    return g


def bubble_lines(x0: float, y0: float, x1: float, y1: float, garbled: bool, color: str = INK) -> VGroup:
    """The words inside a speech bubble: three neat lines, or a tangled scribble."""
    g = VGroup()
    if not garbled:
        for i in range(3):
            y = y0 + (y1 - y0) * (0.25 + 0.25 * i)
            g.add(Line(P(x0, y), P(x1 - (x1 - x0) * (0.25 if i == 2 else 0), y), stroke_color=color, stroke_width=sw(6)))
        return g
    rng = np.random.default_rng(11)
    pts = [(x0 + (x1 - x0) * rng.uniform(0, 1), y0 + (y1 - y0) * rng.uniform(0, 1)) for _ in range(12)]
    g.add(curve(pts, color, 5))
    return g


def bush_m(cx: float, cy: float, w: float = 330) -> VGroup:
    s = px(w)
    parts = [(-0.32, -0.02, 0.24), (-0.08, 0.16, 0.28), (0.24, 0.06, 0.26), (0.04, -0.08, 0.3)]
    blobs = VGroup(*[Circle(radius=s * r, fill_color=BUSH, fill_opacity=1, stroke_color=INK, stroke_width=SW).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts])
    fill = VGroup(*[Circle(radius=s * r * 0.93, fill_color=BUSH, fill_opacity=1, stroke_width=0).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts])
    leaves = VGroup(*[ArcBetweenPoints(np.array([x * s - s * 0.05, y * s, 0]), np.array([x * s + s * 0.05, y * s + s * 0.03, 0]),
                                       angle=-1.2, stroke_color=MINT, stroke_width=sw(5))
                      for x, y in ((-0.3, 0.05), (-0.05, 0.25), (0.22, 0.12), (0.08, -0.05))])
    return VGroup(blobs, fill, leaves).move_to(P(cx, cy))


def beast_eyes(cx: float, cy: float) -> VGroup:
    g = VGroup()
    for sx in (-1, 1):
        c = P(cx + sx * 34, cy)
        g.add(Ellipse(width=px(44), height=px(28), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(4)).move_to(c))
        g.add(Ellipse(width=px(8), height=px(24), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(c))
    return g


def toggle_m(cx: float, cy: float, on: float) -> VGroup:
    """An on/off switch: a pill and a knob; on = 1 teal with the knob right, on = 0 grey with the knob left."""
    w, h = 210, 100
    pill = rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, mix(FAINT, TEAL, on), INK, radius_px=h / 2)
    kx = cx - w / 2 + h / 2 + (w - h) * on
    knob = Circle(radius=px(h * 0.38), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(kx, cy))
    return VGroup(pill, knob)


def question_m(cx: float, cy: float, size: float = 200, color: str = PINK) -> VGroup:
    """A drawn question mark (a hook and a dot)."""
    s = size
    hook = curve([(cx - 0.32 * s, cy - 0.28 * s), (cx - 0.22 * s, cy - 0.46 * s), (cx, cy - 0.52 * s),
                  (cx + 0.24 * s, cy - 0.44 * s), (cx + 0.3 * s, cy - 0.24 * s), (cx + 0.12 * s, cy - 0.06 * s),
                  (cx, cy + 0.04 * s), (cx, cy + 0.18 * s)], color, s * 0.13)
    d = Circle(radius=px(s * 0.075), fill_color=color, fill_opacity=1, stroke_width=0).move_to(P(cx, cy + 0.42 * s))
    return VGroup(hook, d)


def folder_m(cx: float, cy: float, w: float = 300, h: float = 210) -> VGroup:
    """An empty folder with a dashed outline: nothing filed."""
    back = poly([(cx - w / 2, cy - h / 2), (cx - w / 2 + w * 0.32, cy - h / 2), (cx - w / 2 + w * 0.4, cy - h / 2 + 28),
                 (cx + w / 2, cy - h / 2 + 28), (cx + w / 2, cy + h / 2), (cx - w / 2, cy + h / 2)], PANEL, None)
    edge = DashedVMobject(poly([(cx - w / 2, cy - h / 2), (cx - w / 2 + w * 0.32, cy - h / 2),
                                (cx - w / 2 + w * 0.4, cy - h / 2 + 28), (cx + w / 2, cy - h / 2 + 28),
                                (cx + w / 2, cy + h / 2), (cx - w / 2, cy + h / 2)], None, DIM, line_px=6),
                          num_dashes=40, dashed_ratio=0.55)
    return VGroup(back, edge)


def room_set() -> dict:
    """The living room: wall, floor, window, TV on a cabinet (left), a sofa (right), a ball, the dimming veil, the
    screen's halo and the glow beam. Everything above the veil (z 4) stays bright when the room dims."""
    r = {}
    r["wall"] = rrect(-30, 170, 1110, 990, WALL, None, radius_px=0).set_z_index(-10)
    r["floor"] = rrect(-30, 990, 1110, 1180, FLOOR, None, radius_px=0).set_z_index(-10)
    r["skirt"] = Line(P(-30, 990), P(1110, 990), stroke_color=INK, stroke_width=sw(5)).set_z_index(-9)
    win = VGroup(rrect(590, 380, 780, 560, SKY, INK, radius_px=10),
                 Line(P(685, 380), P(685, 560), stroke_color=INK, stroke_width=sw(5)),
                 Line(P(590, 470), P(780, 470), stroke_color=INK, stroke_width=sw(5)),
                 poly([(578, 372), (622, 372), (610, 570), (572, 570)], LILAC, INK, line_px=5),
                 poly([(748, 372), (792, 372), (798, 570), (760, 570)], LILAC, INK, line_px=5))
    r["window"] = win.set_z_index(-8)
    cab = VGroup(rrect(60, 830, 500, 990, CABINET, INK, radius_px=12),
                 Line(P(280, 846), P(280, 974), stroke_color=INK, stroke_width=sw(5)),
                 dot(7, INK).move_to(P(262, 910)), dot(7, INK).move_to(P(298, 910)))
    r["cabinet"] = cab.set_z_index(-6)
    r["tv"] = tv_m(*SCREEN).set_z_index(-4)
    r["sofa"] = VGroup(rrect(560, 650, 1060, 900, SOFA, INK, radius_px=40),
                       rrect(590, 860, 1030, 990, SOFA_SEAT, INK, radius_px=24),
                       rrect(530, 760, 620, 990, SOFA, INK, radius_px=30),
                       rrect(1000, 760, 1090, 990, SOFA, INK, radius_px=30),
                       Line(P(810, 690), P(810, 860), stroke_color=mix(SOFA, INK, 0.3), stroke_width=sw(4))).set_z_index(-2)
    r["ball"] = ball_m().move_to(P(1180, 1120)).set_z_index(3)
    r["veil"] = Rectangle(width=px(1160), height=px(1010), fill_color=INK, fill_opacity=0.0,
                          stroke_width=0).move_to(P(540, 675)).set_z_index(4)
    x0, y0, x1, y1 = SCREEN
    r["halo"] = rrect(x0 - 30, y0 - 30, x1 + 30, y1 + 30, YELLOW, None, radius_px=44, opacity=0.0).set_z_index(5)
    r["beam"] = poly([(x1, y0 + 20), (735, 590), (735, 735), (x1, y1 - 20)], YELLOW, None, opacity=0.0).set_z_index(5)
    return r


ROOM_ORDER = ("wall", "floor", "skirt", "window", "cabinet", "tv", "sofa", "ball", "veil", "halo", "beam")


# Sound effects: series levels (render/src/series/sfx.tsx GAIN) raised by about 4 dB for this Short (Hayk, 2026-12-09:
# "background voice effects can be a bit louder"); a cue's own gain overrides the series level there.
SFX_BASE = {"pop": 0.18, "pluck": 0.2, "pluck1": 0.2, "pluck2": 0.2, "pluck3": 0.2, "pluck4": 0.22, "tick": 0.15, "click": 0.2,
            "ding": 0.3, "chime": 0.3, "swish": 0.12, "thud": 0.2, "whoosh": 0.1}
SFX_BOOST = 1.6


# ---------------------------------------------------------------- the scene
class KidsTv(KitScene):
    SHORT = "kids_tv"
    BEATS = ["hook", "reflex", "features", "control", "repetition", "not_hypnosis", "combo", "study", "caveat",
             "guidelines", "tips", "takeaway"]

    def sfx(self, name: str, at: float | None = None, gain: float | None = None):
        super().sfx(name, at=at, gain=round(SFX_BASE[name] * SFX_BOOST, 3) if gain is None else gain)

    def construct(self):
        self._dummy = Mobject()
        self.add(self._dummy)
        self.run_beats(self.BEATS)

    # ---- helpers
    def tween(self, t: float, fn, run_time: float = 0.6, rate_func=rate_functions.ease_in_out_sine, what: str = "",
              extra: tuple = (), sfx: str | None = None, sfx_when: str = "start"):
        """Run fn(alpha) over run_time from time t (alongside the animations in extra)."""
        self.play_at(t, UpdateFromAlphaFunc(self._dummy, lambda m, a: fn(a), rate_func=rate_func), *extra,
                     run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def dim(self, t: float, level: float, run_time: float = 0.8, glow: float | None = None, what: str = "dim",
            extra: tuple = ()):
        r = self.room
        v0, h0, b0 = r["veil"].get_fill_opacity(), r["halo"].get_fill_opacity(), r["beam"].get_fill_opacity()
        h1 = 0.4 * level / 0.5 if glow is None else glow
        b1 = 0.2 * level / 0.5 if glow is None else glow * 0.5

        def fn(a):
            r["veil"].set_fill(opacity=v0 + (level - v0) * a)
            r["halo"].set_fill(opacity=h0 + (h1 - h0) * a)
            r["beam"].set_fill(opacity=b0 + (b1 - b0) * a)

        self.tween(t, fn, run_time, what=what, extra=extra)

    def chip_swap(self, t: float, text: str, y: float = 262, fill: str = PANEL, size: float = 40,
                  run_time: float = 0.35, what: str = "chip", extra: tuple = ()):
        """The single chip in the title zone changes its words."""
        new = chip(text, fill, INK, size=size).move_to(P(540, y))
        old = getattr(self, "slot", None)
        anims = [FadeIn(new, shift=UP * px(14)), *extra]
        if old is not None:
            anims.append(FadeOut(old, shift=UP * px(14)))
        self.play_at(t, *anims, run_time=run_time, what=what)
        if old is not None:
            self.drop(old)
        self.slot = new
        return new

    def clear_slot(self, t: float | None = None):
        old = getattr(self, "slot", None)
        if old is None:
            return
        if t is not None:
            self.play_at(t, FadeOut(old), run_time=0.25, what="slot out")
        self.drop(old)
        self.slot = None

    def add_room(self, level: float = 0.42, period: float | None = 0.9, shot: int = 0):
        """The room, the TV show and the toddler on the sofa, the room dimmed to `level`."""
        self.room = room_set()
        for key in ROOM_ORDER:
            self.add(self.room[key])
        self.room["veil"].set_fill(opacity=level)
        self.room["halo"].set_fill(opacity=0.4 * level / 0.5)
        self.room["beam"].set_fill(opacity=0.2 * level / 0.5)
        self.tv = Show(SCREEN, shot=shot, period=period)
        self.kid = Toddler(380, face=GLUED, look=(-1.0, -0.05)).place(P(*KID_SEAT))
        self.kid.glow = min(1.0, level * 2)
        self.kid.idle()
        self.lamp = alert_m(34).move_to(self.kid.top())
        self.add(self.tv, self.kid)

    def drop_room(self):
        self.drop(*[self.room[k] for k in ROOM_ORDER], self.tv, self.kid, self.lamp)

    def hook_title(self) -> VGroup:
        return two_lines(W_Q, W_BRAND, size1=58, size2=104, y1=226, y2=326, fit=1000)

    # ---- 1. hook: frame 0 is the thumbnail
    def hook(self):
        T = self.T
        self.add_room(level=0.42)
        self.title = self.hook_title()
        self.add(self.title)
        self.wait(1 / config.frame_rate)
        r = self.room
        # the world goes on around the child: a ball rolls in and stops at the sofa; the child does not look
        ball = r["ball"]

        def roll(m, a):
            x = 1180 + (700 - 1180) * a
            m.move_to(P(x, 1120))
            m.rotate(px(-480) / px(42) / 30.0 * 0.0)  # (the roll is in the band turning below)

        self.play_at(T.word("hook", "երեխայի"), ball.animate(rate_func=rate_functions.ease_out_cubic).move_to(P(705, 1122)).rotate(2.6 * PI),
                     run_time=1.5, what="ball")
        self.dim(T.word("hook", "անջատվում"), 0.58, run_time=1.0, what="switch off",
                 extra=(self.kid.to("lean", glow=1.0),))
        self.play_at(T.word("hook", "Քոքոմելոնի"), pop(self.title[1], 1.08), pop(self.title[2], 1.08), run_time=0.5,
                     what="brand")

    # ---- 2. reflex: an old reflex, an ancestor and a bush, then the TV pulls the same trigger
    def reflex(self):
        T = self.T
        k = "reflex"
        self.play_at(T.start(k), FadeOut(self.title), run_time=0.4, what="title out")
        self.drop(self.title)
        hyp = tag(W_HYP).move_to(P(890, 300))
        self.play_at(T.word(k, "պատճառներից"), GrowFromCenter(self.lamp), FadeIn(hyp), run_time=0.45, what="lamp")
        self.play(fire(self.lamp))

        def to_world():
            self.drop_room()
            self.drop(hyp)
            self.world = VGroup(
                rrect(-30, 170, 1110, 990, BG, None, radius_px=0),
                Ellipse(width=px(900), height=px(300), fill_color=mix(MINT, PANEL, 0.5), fill_opacity=1,
                        stroke_color=INK, stroke_width=sw(5)).move_to(P(250, 990)),
                Ellipse(width=px(800), height=px(240), fill_color=mix(MINT, PANEL, 0.3), fill_opacity=1,
                        stroke_color=INK, stroke_width=sw(5)).move_to(P(900, 1000)),
                rrect(-30, 990, 1110, 1180, GROUND, None, radius_px=0),
                Line(P(-30, 990), P(1110, 990), stroke_color=INK, stroke_width=sw(5)),
                *[curve([(x - 14, 1060 + dy), (x, 1030 + dy), (x + 14, 1060 + dy)], mix(TEAL, INK, 0.2), 5)
                  for x, dy in ((120, 40), (470, 70), (980, 30), (640, 100))]).set_z_index(-10)
            self.bush = bush_m(800, 930)
            self.man = Person(height_px=440, outfit="casual", torso=HIDE, hair=INK, face="smile").place(P(330, 1110))
            self.man.idle()
            self.mlamp = alert_m(34).move_to(self.man.head_point(0, 46) + UP * px(70))
            self.add(self.world, self.bush, self.man, self.mlamp)
            self.old = chip(W_OLD, PANEL, INK, size=44).move_to(P(540, 262))
            self.hyp2 = tag(W_HYP).move_to(P(540, 336))
            self.add(self.old, self.hyp2)

        self.cut(T.word(k, "հին"), to_world, focus=self.kid.head_c(), zoom=2.2, what="to the ancestor")
        # three sudden changes, each fires the alert (a rising pluck each)
        chips = VGroup(*[chip(w, PANEL, INK, size=34) for w in W_CHANGES]).arrange(RIGHT, buff=px(22)).move_to(P(540, 430))
        base = self.bush.copy()
        bc = base.get_bottom()

        def shake(m, a):
            m.become(base.copy().rotate(0.07 * np.sin(a * PI * 6) * (1 - a), about_point=bc))

        waves = VGroup(*[ArcBetweenPoints(P(850 + 34 * i, 740 - 20 * i), P(930 + 34 * i, 790 - 20 * i), angle=-0.9,
                                          stroke_color=DIM, stroke_width=sw(6)) for i in range(3)])
        for i, (word, sfx) in enumerate(((("նոր", 0), "pluck1"), (("հանկարծակի", 0), "pluck2"), (("շարժում", 0), "pluck3"))):
            extra = []
            if i == 1:
                extra.append(LaggedStart(*[Create(w) for w in waves], lag_ratio=0.25))
            if i == 2:
                extra.append(UpdateFromAlphaFunc(self.bush, shake))
            self.play_at(T.word(k, word[0]), FadeIn(chips[i], scale=0.8), fire(self.mlamp), *extra, run_time=0.5,
                         what=f"change {i}", sfx=sfx)
        self.play(FadeOut(waves), run_time=0.3)
        self.drop(waves)
        # the automatic "what's that?"
        bub = speech_bubble(450, 520, 760, 620, tip=(400, 650))
        what = lab(W_WHAT, size=44, weight=850).move_to(P(605, 570))
        self.play_at(T.word(k, "ուղեղում"), self.man.pose_to("stand", face="surprised", look=(1.0, 0.0)),
                     run_time=0.5, what="turn")
        self.play_at(T.word(k, "սա"), FadeIn(bub, scale=0.85), FadeIn(what, scale=0.85), fire(self.mlamp), run_time=0.45,
                     what="what is it")
        # it helped: there was something in the bush
        eyes = beast_eyes(800, 905)
        self.play_at(T.word(k, "նախնիներին"), FadeOut(bub), FadeOut(what), FadeOut(chips), run_time=0.35, what="clear")
        self.drop(bub, what, chips)
        self.play(FadeIn(eyes, scale=0.6), run_time=0.3)
        self.play_at(T.word(k, "գոյատևել"), self.man.walk_to(P(180, 1110), steps=2),
                     self.man.pose_to("stand", face="worried"), run_time=0.8, what="step back")

        def back_home():
            self.drop(self.world, self.bush, self.man, self.mlamp, eyes, self.old, self.hyp2)
            self.add_room(level=0.5, period=None, shot=3)
            self.lamp.move_to(self.kid.top())
            self.add(self.lamp)

        self.cut(T.word(k, "էկրանները") - 0.25, back_home, zoom=0.5, settle=0.86, sfx=None, what="back to the room")
        for word in ("կարող", "չարաշահել"):
            self.at(T.word(k, word), "tv cut")
            self.tv.cut()
            self.play(fire(self.lamp), run_time=0.45)

    # ---- 3. features: into the TV
    def features(self):
        T = self.T
        k = "features"
        self.big = None

        def into_tv():
            self.drop_room()
            frame = rrect(36, 376, 1044, 1172, TV_BODY, INK, radius_px=40).set_z_index(5)
            self.big = Show((60, 400, 1020, 1148), shot=0, z=6, blocks=0.0, creature=0.0, notes=0.0)
            self.blamp = alert_m(40).move_to(P(950, 470)).set_z_index(9)
            self.frame = frame
            self.add(frame, self.big)

        self.cut(T.word(k, "Այսպիսի"), into_tv, focus=P(275, 655), zoom=2.6, what="into the TV")
        big = self.big
        def grow(attr, rf=rate_functions.ease_out_back):
            return UpdateFromAlphaFunc(self._dummy, lambda m, a: setattr(big, attr, a), rate_func=rf)

        self.chip_swap(T.word(k, "վառ"), W_FEATS[0], what="bright", run_time=0.6, extra=(grow("blocks"),))
        self.chip_swap(T.word(k, "մեծ"), W_FEATS[1], what="faces", run_time=0.6, extra=(grow("creature"),))
        self.tween(T.word(k, "աչքեր"), lambda a: setattr(big, "eyes", 1.0 + 0.35 * a), run_time=0.45,
                   rate_func=rate_functions.ease_out_back, what="eyes")
        self.chip_swap(T.word(k, "պարզ"), W_FEATS[2], what="music", run_time=0.5,
                       extra=(grow("notes", rate_functions.ease_in_out_sine),))
        self.chip_swap(T.word(k, "անընդհատ"), W_FEATS[3], what="motion", run_time=0.5,
                       extra=(grow("bounce", rate_functions.ease_in_out_sine),))
        self.chip_swap(T.word(k, "կադրերի"), W_FEATS[4], size=38, what="cuts")
        self.play(GrowFromCenter(self.blamp), run_time=0.25)
        t0 = T.word(k, "փոփոխություն")
        for i in range(4):
            self.at(t0 + i * 0.25, "cut")
            big.cut()
            self.play(fire(self.blamp, run_time=0.22), run_time=0.22)

        def out_of_tv():
            self.clear_slot()
            self.drop(self.frame, big, self.blamp)
            self.add_room(level=0.5, period=None, shot=5)
            self.lamp.move_to(self.kid.top())
            self.add(self.lamp)
            self.strip = VGroup(rrect(100, 1072, 1010, 1172, PANEL, INK, radius_px=22),
                                Line(P(390, 1124), P(990, 1124), stroke_color=INK, stroke_width=sw(5)),
                                lab(W_SIGNAL, size=32, color=PINK, weight=850).move_to(P(245, 1122))).set_z_index(12)
            self.add(self.strip)

        self.cut(T.word(k, "Ուղեղը"), out_of_tv, zoom=0.45, settle=0.86, run_out=0.25, run_in=0.3, sfx=None,
                 what="out of the TV")
        spikes = VGroup()
        t0, t1 = T.word(k, "ազդանշան"), T.speech_end(k) - 0.1
        n = 6
        for i in range(n):
            x = 440 + i * 98
            sp = zigzag((x - 30, 1124), (x + 30, 1124), n=3, amp=26, color=PINK, width_px=7, outline=False).set_z_index(13)
            self.at(t0 + (t1 - t0) * i / n, "signal")
            self.tv.cut()
            self.play(fire(self.lamp, run_time=0.26), Create(sp), run_time=0.26)
            spikes.add(sp)
        self.spikes = spikes

    # ---- 3b. control: very young children cannot yet pull their attention away on their own
    def control(self):
        T = self.T
        k = "control"
        r = self.room
        self.play_at(T.start(k), FadeOut(self.strip), FadeOut(self.spikes), run_time=0.3, what="strip out")
        self.drop(self.strip, self.spikes)
        src = chip(SRC_CONTROL, PANEL, DIM, size=24, weight=650, line=None, pad=(18, 8)).move_to(P(540, 206))
        ball = r["ball"]
        ball.move_to(P(1180, 1122))
        self.play_at(T.word(k, "երեխաների"), FadeIn(src),
                     ball.animate(rate_func=rate_functions.ease_out_cubic).move_to(P(985, 1122)).rotate(2.4 * PI),
                     run_time=1.0, what="ball comes")
        # twice she starts to turn to the ball; each time a cut fires the alert and pulls her eyes back
        for turn, back in (("գիտակցաբար", "զբաղվելու"), ("հաջորդում", "ինքնուրույն")):
            self.play_at(T.word(k, turn), self.kid.to(face="smile", look=(0.75, -0.65)), run_time=0.45,
                         what="turns away")
            self.at(T.word(k, back), "pulled back")
            self.tv.cut()
            self.play(fire(self.lamp, run_time=0.35), self.kid.to(face=GLUED, look=(-1.0, -0.05)), run_time=0.35)
        # the longer she looks, the harder it gets: a growing bar, the ball's pull fading
        card_ = rrect(140, 236, 940, 366, PANEL, INK, radius_px=26).set_z_index(Z_TEXT - 2)
        look_l = lab(W_LOOK, size=36, weight=850).move_to(P(540, 276)).set_z_index(Z_TEXT)
        frame_ = rrect(200, 312, 880, 344, PANEL, INK, radius_px=16).set_z_index(Z_TEXT - 1)
        fill0 = rrect(203, 315, 213, 341, TEAL, None, radius_px=13).set_z_index(Z_TEXT)
        pull = DashedVMobject(ArcBetweenPoints(P(975, 1078), P(895, 735), angle=0.5, stroke_color=PINK,
                                               stroke_width=sw(7)), num_dashes=14).set_z_index(9)
        self.play_at(T.word(k, "որքան"), FadeIn(card_), FadeIn(look_l), FadeIn(frame_), FadeIn(fill0), Create(pull),
                     run_time=0.4, what="looking bar")
        t_end = T.word(k, "այնքան")   # the chip comes on «այնքան», so it stays readable to the end of the beat
        grow_to = rrect(203, 315, 877, 341, TEAL, None, radius_px=13).set_z_index(Z_TEXT)
        self.play(Transform(fill0, grow_to, rate_func=rate_functions.linear),
                  pull.animate(rate_func=rate_functions.linear).set_stroke(opacity=0.12),
                  self.kid.to("lean", glow=1.0), run_time=max(0.6, t_end - self.now - 0.05))
        harder = chip(W_HARDER, PINK, PANEL, size=34, line=INK).move_to(P(540, 430))
        self.play_at(t_end, FadeIn(harder, scale=0.85), run_time=0.35, what="harder")
        self.ctrl = VGroup(card_, src, look_l, frame_, fill0, pull, harder)

    # ---- 4. repetition: the same song, three times; the child guesses the chorus
    def repetition(self):
        T = self.T
        k = "repetition"
        xs = ((60, 340), (400, 680), (740, 1020))

        def to_cards():
            self.drop_room()
            self.drop(self.strip, self.spikes, self.ctrl)
            self.cards = VGroup(*[rrect(a, 310, b, 570, PANEL, INK, radius_px=24) for a, b in xs])
            self.kid2 = Toddler(600, face="smile", look=(-0.6, 0.5), legs="none").place(P(540, 1190))
            self.kid2.idle()
            self.add(self.cards, self.kid2)

        self.soft_cut(T.start(k), to_cards, y0=150)
        # the same song: a little staff, four notes and a star (the chorus) on every card
        staffs, notes_, stars, faces, blocks = VGroup(), VGroup(), VGroup(), VGroup(), VGroup()
        for a, b in xs:
            for j in range(3):
                staffs.add(Line(P(a + 22, 350 + 22 * j), P(b - 22, 350 + 22 * j), stroke_color=FAINT, stroke_width=sw(4)))
            for j in range(4):
                notes_.add(note_m(P(a + 45 + 44 * j, 410 - 12 * j - 30), px(44), INK))
            stars.add(star_m(P(b - 46, 365), px(30), FAINT))
            faces.add(creature_m(P(a + 66, 488), px(34), lw=4))
            seg = (b - a - 150) / 3
            for j, col in enumerate((FAINT, FAINT, YELLOW)):
                blocks.add(rrect(a + 120 + seg * j + 4, 470, a + 120 + seg * (j + 1) - 4, 512, col, INK, line_px=4,
                                 radius_px=8))
        self.chip_swap(T.word(k, "երգերը"), W_SAME[0], y=240, what="songs")
        self.play(LaggedStart(*[Create(s) for s in staffs], lag_ratio=0.03), LaggedStart(*[FadeIn(n_) for n_ in notes_],
                                                                                         lag_ratio=0.06),
                  FadeIn(stars), run_time=0.7)
        self.chip_swap(T.word(k, "կերպարները"), W_SAME[1], y=240, what="characters")
        self.play(LaggedStart(*[GrowFromCenter(f) for f in faces], lag_ratio=0.25), run_time=0.6)
        self.chip_swap(T.word(k, "կառուցվածքը"), W_SAME[2], y=240, what="structure")
        self.play(LaggedStart(*[FadeIn(b_, shift=UP * px(10)) for b_ in blocks], lag_ratio=0.08), run_time=0.7)
        # the playhead runs; a beat before each chorus the child's face lights up
        head = Line(P(82, 330), P(82, 550), stroke_color=PINK, stroke_width=sw(6)).set_z_index(3)
        self.chip_swap(T.word(k, "Փոքր"), W_PREDICT, y=240, fill=MINT, what="predictable", run_time=0.25,
                       extra=(FadeIn(head),))
        e0 = T.word(k, "կանխատեսելին") + 0.45
        e1 = T.word(k, "կրկնությամբ") + 0.35
        e2 = T.word(k, "թե")
        plan = ((0, T.word(k, "Փոքր") + 0.25, e0, -0.7, None), (1, e0 + 0.9, e1, 0.0, None),
                (2, e1 + 0.65, e2, 0.7, "ding"))
        for i, s, e, lookx, sfx in plan:
            a, b = xs[i]
            head.move_to(P(a + 22, 440))
            self.play_at(s, head.animate(rate_func=rate_functions.linear).move_to(P(b - 70, 440)),
                         self.kid2.to(face="smile", look=(lookx, 0.5)), run_time=(e - s) - 0.35, what=f"play {i}")
            self.play(self.kid2.to(face="grin", look=(lookx, 0.5)), run_time=0.3)
            self.play_at(e, stars[i].animate.set_fill(YELLOW).scale(1.25), head.animate.move_to(P(b - 46, 440)),
                         run_time=0.3, what=f"chorus {i}", sfx=sfx, sfx_when="end")
        self.play(self.kid2.to("cheer", face="grin"), run_time=0.45)
        self.rep = VGroup(staffs, notes_, stars, faces, blocks, head)

    # ---- 5. not hypnosis: the 1981 experiment, two TVs
    def not_hypnosis(self):
        T = self.T
        k = "not_hypnosis"
        self.chip_swap(T.word(k, "հիպնոսացված"), W_HYPNO, y=240, what="hypnosis")
        self.play(self.kid2.to("sit", face=GLUED, look=(0.0, 0.0), spiral=1.0), run_time=0.45)
        x = cross_mark(70, PINK, 14).move_to(self.slot).set_z_index(Z_TEXT + 1)
        self.play_at(T.word(k, "չեն"), Create(x), self.kid2.to(face="grin", spiral=0.0), run_time=0.35,
                     what="not hypnotized", sfx="thud", sfx_when="end")
        tvs = ((70, 360, 500, 600), (580, 360, 1010, 600))

        def to_tvs():
            self.clear_slot()
            self.drop(self.cards, self.kid2, self.rep, x)
            self.shows = [Show(r_, shot=1, z=6, period=None) for r_ in tvs]
            self.tvsets = VGroup(*[tv_m(*r_, legs=False) for r_ in tvs]).set_z_index(5)
            self.kids = [Toddler(300, face=GLUED, look=(0.2, 0.7), legs="floor").place(P(285, 942)),
                         Toddler(300, face=GLUED, look=(-0.2, 0.7), legs="floor").place(P(795, 942))]
            for kd in self.kids:
                kd.idle()
            self.toy = toy_blocks(985, 985, 44)
            self.bubbles = VGroup()
            self.words = []
            for i, (x0, y0, x1, y1) in enumerate(tvs):
                bb = speech_bubble(x0 + 175, y0 + 18, x1 - 18, y0 + 112, tip=(x0 + 175, y0 + 140))
                self.bubbles.add(bb)
                self.words.append(bubble_lines(x0 + 200, y0 + 36, x1 - 44, y0 + 94, garbled=False))
            self.bubbles.set_z_index(7)
            for wd in self.words:
                wd.set_z_index(8)
            self.bars = []
            for cx in (285, 795):
                frame_ = rrect(cx - 175, 1056, cx + 175, 1096, PANEL, INK, radius_px=20).set_z_index(3)
                fill_ = rrect(cx - 172, 1059, cx - 172 + 344 * 0.85, 1093, TEAL, None, radius_px=17).set_z_index(4)
                fill_.base_w = 344
                self.bars.append((frame_, fill_))
            self.add(self.tvsets, *self.shows, *self.kids, self.toy, self.bubbles, *self.words,
                     *[b for pair in self.bars for b in pair])
            self.attn = VGroup(*[lab(W_ATTN, size=28, color=DIM, weight=750).move_to(P(cx, 1020)) for cx in (285, 795)])
            self.add(self.attn)

        self.soft_cut(T.word(k, "Մի"), to_tvs, y0=150)
        src = src_line(SRC_1981, y=228)
        lbl_l = lab(W_CLEAR, size=32, weight=850, color=TEAL).move_to(P(285, 300))
        self.play_at(T.word(k, "Սեզամ"), FadeIn(src), FadeIn(lbl_l), run_time=0.4, what="source")
        garbled = bubble_lines(tvs[1][0] + 200, tvs[1][1] + 36, tvs[1][2] - 44, tvs[1][1] + 94, garbled=True).set_z_index(8)
        lbl_r = lab(W_GARBLED, size=32, weight=850, color=PINK).move_to(P(795, 300))
        self.play_at(T.word(k, "անհասկանալի"), Transform(self.words[1], garbled), FadeIn(lbl_r), run_time=0.6,
                     what="garbled")
        right = self.kids[1]
        self.play_at(T.word(k, "նախադպրոցականները"), right.to("reach", face="smile", look=(1.0, -0.4)), run_time=0.8,
                     what="looks away")
        fr, fl = self.bars[1]
        new = rrect(795 - 172, 1059, 795 - 172 + 344 * 0.3, 1093, TEAL, None, radius_px=17).set_z_index(4)
        self.play_at(T.word(k, "քիչ"), Transform(fl, new), run_time=0.6, what="attention drops")
        link = chip(W_UNDERSTAND, TEAL, PANEL, size=30, line=INK).move_to(P(540, 680))
        ring = SurroundingRectangle(self.bubbles[0], color=TEAL, buff=px(8), corner_radius=px(30)).set_stroke(width=sw(7))
        ring.set_z_index(9)
        self.play_at(T.word(k, "որքան"), FadeIn(link, scale=0.85), Create(ring), run_time=0.45, what="understand")
        self.play_at(T.word(k, "հասկանում"), pop(link, 1.12), pop(self.bars[0][1], 1.06), run_time=0.4,
                     what="reveal", sfx="chime")
        self.tv_panel = VGroup(src, lbl_l, lbl_r, link, ring, garbled)

    # ---- 6. combo: grabs the eye + easy to understand
    def combo(self):
        T = self.T
        k = "combo"

        def to_venn():
            self.drop(self.tvsets, *self.shows, *self.kids, self.toy, self.bubbles, *self.words,
                      *[b for pair in self.bars for b in pair], self.attn, self.tv_panel)
            self.easy = Circle(radius=px(250), fill_color=TEAL, fill_opacity=0.16, stroke_color=TEAL,
                               stroke_width=sw(9)).move_to(P(660, 720))
            self.easy_l = lab(W_EASY, size=40, color=TEAL, weight=850).move_to(P(760, 420))
            self.add(self.easy, self.easy_l)

        self.soft_cut(T.start(k), to_venn, y0=150, run_out=0.18, run_in=0.22)
        note = note_m(P(640, 650), px(110), INK)
        ok = check_mark(80, TEAL, 14).move_to(P(780, 800))
        self.play_at(T.word(k, "պարզ"), FadeIn(note, shift=UP * px(20)), run_time=0.5, what="simple song")
        self.play_at(T.word(k, "հասկանալ"), Create(ok), run_time=0.4, what="easy")
        self.chip_swap(T.word(k, "Գուցե"), W_MAYBE, y=262, fill=MINT, what="maybe")
        grab = Circle(radius=px(250), fill_color=PINK, fill_opacity=0.16, stroke_color=PINK,
                      stroke_width=sw(9)).move_to(P(-300, 720))
        grab_l = lab(W_GRAB, size=40, color=PINK, weight=850).move_to(P(300, 420))
        glamp = alert_m(30).move_to(P(250, 560))
        self.add(grab)
        self.play_at(T.word(k, "համադրությունն"), grab.animate(rate_func=rate_functions.ease_out_cubic).move_to(P(430, 720)),
                     note.animate.move_to(P(740, 650)), ok.animate.move_to(P(830, 800)), FadeIn(grab_l),
                     run_time=0.7, what="grab slides in")
        lens = Intersection(Circle(radius=px(250)).move_to(P(430, 720)), Circle(radius=px(250)).move_to(P(660, 720)),
                            fill_color=YELLOW, fill_opacity=0.75, stroke_width=0).set_z_index(1)
        face = Toddler(300, face=GLUED, look=(0.0, 0.0), legs="none").place(P(545, 900))
        face.glow = 1.0
        face.set_z_index(3)
        face.idle()
        self.play_at(T.word(k, "գրավիչ"), FadeIn(lens), FadeIn(face, scale=0.8), run_time=0.5, what="the mix")
        self.play_at(T.word(k, "ամեն"), GrowFromCenter(glamp), run_time=0.3, what="grab lamp")
        self.play_at(T.word(k, "գրավում"), fire(glamp), pop(grab, 1.04), run_time=0.45, what="grabs")
        self.play_at(T.word(k, "դժվար"), pop(self.easy, 1.04), ok.animate.scale(1.25), run_time=0.45, what="nothing hard")
        self.venn = VGroup(self.easy, self.easy_l, grab, grab_l, glamp, lens, note, ok)
        self.vface = face

    # ---- 7. study: 60 four-year-olds, three groups, a lower score after the fast cartoon
    def study(self):
        T = self.T
        k = "study"

        def to_study():
            self.clear_slot()
            self.drop(self.venn, self.vface)

        self.soft_cut(T.start(k) - 0.45, to_study, y0=150)
        q = two_lines(*W_STUDY_Q, size1=62, size2=62, y1=226, y2=306, fit=1000)
        self.play_at(T.word(k, "Արդյո՞ք"), FadeIn(q[0], shift=UP * px(12)), run_time=0.4, what="question")
        self.play_at(T.word(k, "վնասում"), FadeIn(q[1]), FadeIn(q[2]), run_time=0.35, what="question 2")
        src = src_line(SRC_2011, y=372)
        self.play_at(T.word(k, "Մի"), FadeIn(src), run_time=0.3, what="source")
        grid = [P(250 + 64 * (i % 10) + 32, 440 + 64 * (i // 10) + 32) for i in range(60)]
        dots_ = VGroup(*[dot(20, PANEL, INK, 4).move_to(pt) for pt in grid])
        age = chip(W_AGE, PANEL, INK, size=32).move_to(P(330, 870))
        cnt = chip(W_KIDS, PANEL, INK, size=32).move_to(P(750, 870))
        self.play_at(T.word(k, "չորս"), FadeIn(age, shift=UP * px(10)), run_time=0.3, what="age")
        self.play_at(T.word(k, "60"), LaggedStart(*[GrowFromCenter(d) for d in dots_], lag_ratio=0.012),
                     FadeIn(cnt, shift=UP * px(10)), run_time=0.7, what="60 kids")
        cols = (PINK, TEAL, DIM)
        centres = (200, 540, 880)
        targets = []
        for i in range(60):
            gi, j = i // 20, i % 20
            targets.append(P(centres[gi] - 78 + 52 * (j % 4) + 0, 450 + 52 * (j // 4)))
        clock = VGroup(Clock(30, minutes=0.0), lab(W_MIN, size=32, weight=850)).arrange(RIGHT, buff=px(14))
        clock.move_to(P(540, 870))
        self.play_at(T.word(k, "խումբը"), *[d.animate.move_to(targets[i]) for i, d in enumerate(dots_)],
                     FadeOut(age), FadeOut(cnt), run_time=0.6, what="three groups")
        self.play_at(T.word(k, "9"), FadeIn(clock), clock[0].minutes.animate.set_value(9), run_time=0.8, what="9 min")
        labels = VGroup(*[lab(W_GROUPS[i], size=32, color=cols[i] if i < 2 else INK, weight=850).move_to(P(centres[i], 745))
                          for i in range(3)])
        for i, word in enumerate(("մուլտֆիլմ,", "դանդաղ,", "նկարեց։")):
            w0 = T.word(k, word.rstrip(",։")) if i else T.word(k, "արագ", nth=1)
            grp = dots_[20 * i: 20 * (i + 1)]
            self.play_at(w0, FadeIn(labels[i], shift=UP * px(8)), *[d.animate.set_fill(cols[i]) for d in grp],
                         run_time=0.4, what=f"group {i}")
        tasks = lab(W_TASKS, size=30, color=DIM, weight=750).move_to(P(540, 800))
        base_y = 1140
        heights = (110, 220, 230)
        bars = VGroup(*[rrect(centres[i] - 70, base_y - heights[i], centres[i] + 70, base_y, cols[i], INK, radius_px=10)
                        for i in range(3)])
        floor_ = Line(P(90, base_y), P(990, base_y), stroke_color=INK, stroke_width=sw(5))
        schema = tag(W_SCHEMA).move_to(P(200, 975))
        self.play_at(T.word(k, "Արագ", nth=0), FadeOut(clock), FadeIn(tasks), Create(floor_), FadeIn(schema),
                     run_time=0.4, what="tasks")
        self.play_at(T.word(k, "երեխաներն"),
                     *[GrowFromEdge(b, DOWN) for b in bars[1:]], run_time=0.6, what="slow bars")
        self.play_at(T.word(k, "վատ"), GrowFromEdge(bars[0], DOWN), run_time=0.5, what="fast bar lower",
                     sfx="ding", sfx_when="end")
        self.play(Indicate(bars[0], color=PINK, scale_factor=1.06), run_time=0.6)
        self.studyset = VGroup(q, src, dots_, labels, tasks, bars, floor_, schema)

    # ---- 8. caveat: fantastical events too; the 2020 experiments; this kind of show barely studied
    def caveat(self):
        T = self.T
        k = "caveat"
        cards_x = ((60, 510), (570, 1020))

        def to_caveat():
            self.drop(self.studyset)
            self.cv_cards = VGroup(*[rrect(a, 400, b, 830, PANEL, INK, radius_px=28) for a, b in cards_x])
            self.cv_years = VGroup(*[lab(y, size=40, weight=900).move_to(P((a + b) / 2, 450))
                                     for y, (a, b) in zip((W_Y1, W_Y2), cards_x)])
            self.cv_shows = [Show((a + 50, 500, b - 50, 700), shot=4 + i, z=6, period=0.45 if i == 0 else None,
                                  bounce=1.0 if i == 0 else 0.0) for i, (a, b) in enumerate(cards_x)]
            self.cv_tv = VGroup(*[tv_m(a + 50, 500, b - 50, 700, legs=False) for a, b in cards_x]).set_z_index(5)
            self.add(self.cv_cards, self.cv_years, self.cv_tv, *self.cv_shows)
            zz = zigzag((88, 760), (168, 760), n=4, amp=16, color=PINK, width_px=8).set_z_index(7)
            self.cv_fast = VGroup(zz, lab(W_FAST_FANT, size=30, weight=850).move_to(P(338, 762)))
            self.cv_only = lab(W_ONLY_FANT, size=30, weight=850).move_to(P(795, 762))
            self.add(self.cv_fast)

        self.soft_cut(T.start(k), to_caveat, y0=150)
        left, right = self.cv_shows
        self.chip_swap(T.word(k, "ֆանտաստիկ"), W_FANTASY, y=262, size=38, what="fantastical", run_time=0.6,
                       extra=(UpdateFromAlphaFunc(self._dummy, lambda m, a: setattr(left, "stars", int(round(4 * a)))),))
        src = src_line(SRC_2020, y=345)
        self.play_at(T.word(k, "Հետագա"), FadeIn(src), FadeIn(self.cv_only), run_time=0.4, what="2020")
        for i, (word, n) in enumerate((("միայն", 1), ("դրանց", 3), ("քանակը", 5))):
            self.at(T.word(k, word), f"stars {n}")
            right.stars = n
            right.refresh()
            self.play(pop(self.cv_cards[1], 1.02), run_time=0.25)
        bars = []
        for i, (a, b) in enumerate(cards_x):
            fr = rrect(a + 60, 880, b - 60, 924, PANEL, INK, radius_px=22)
            fl = rrect(a + 63, 883, b - 63, 921, TEAL, None, radius_px=19)
            bars.append((fr, fl))
            self.add(fr, fl)
        self.play_at(T.word(k, "նույն"), *[FadeIn(VGroup(*p_)) for p_ in bars], run_time=0.3, what="bars")
        dips = []
        for i, (a, b) in enumerate(cards_x):
            w = (b - 63) - (a + 63)
            dips.append(Transform(bars[i][1], rrect(a + 63, 883, a + 63 + w * 0.62, 921, PINK, None, radius_px=19)))
        self.play_at(T.word(k, "ազդեցությունը"), *dips, run_time=0.5, what="dips", sfx="ding", sfx_when="end")
        self.chip_swap(T.word(k, "Ուրեմն"), W_NOT_ONLY, y=262, size=40, what="not only")
        cv_all = VGroup(self.cv_cards, self.cv_years, self.cv_tv, self.cv_fast, self.cv_only,
                        *[VGroup(*p_) for p_ in bars])
        coco = lab(W_COCO, size=96, weight=900).move_to(P(470, 560))
        qm = question_m(870, 520, 230, PINK)
        folder = folder_m(540, 900)
        unst = lab(W_UNSTUDIED, size=40, weight=850).move_to(P(540, 760))
        self.play_at(T.word(k, "Իսկ"), FadeOut(cv_all), *[s.animate.set_opacity(0) for s in self.cv_shows],
                     run_time=0.35, what="clear cards")
        self.drop(cv_all, *self.cv_shows)
        self.play(FadeIn(coco, scale=0.9), run_time=0.35)
        self.play_at(T.word(k, "շոուներն"), FadeIn(qm, scale=0.6), run_time=0.35, what="question")
        self.play_at(T.word(k, "համարյա"), FadeIn(unst), FadeIn(folder, shift=UP * px(14)), run_time=0.45,
                     what="unstudied")
        self.cvset = VGroup(src, coco, qm, folder, unst)

    # ---- 9. guidelines: WHO's age line, then the minutes vs content balance
    def guidelines(self):
        T = self.T
        k = "guidelines"

        def to_who():
            self.clear_slot()
            self.drop(self.cvset)

        self.soft_cut(T.start(k) - 0.5, to_who, y0=150)
        src = src_line(SRC_WHO, y=228)
        line_ = Line(P(120, 620), P(960, 620), stroke_color=INK, stroke_width=sw(7))
        ticks = VGroup(*[Line(P(x, 600), P(x, 640), stroke_color=INK, stroke_width=sw(7)) for x in (120, 540, 960)])
        nums = VGroup(*[lab(t, size=40, weight=900).move_to(P(x, 680)) for t, x in (("0", 120), ("2", 540), ("4", 960))])
        yrs = lab(W_YEARS, size=30, color=DIM, weight=750).move_to(P(900, 722))
        self.play_at(T.word(k, "Առողջապահության"), FadeIn(src), Create(line_), FadeIn(ticks), FadeIn(nums), FadeIn(yrs),
                     run_time=0.6, what="age line")
        band1 = rrect(124, 586, 536, 612, PINK, None, radius_px=8)
        tv_small = VGroup(tv_m(250, 400, 410, 500, legs=True), rrect(250, 400, 410, 500, mix(INK, DIM, 0.5), None, radius_px=6),
                          cross_mark(70, PINK, 14).move_to(P(330, 450)))
        no_l = lab(W_NO_SCREEN, size=32, weight=850).move_to(P(320, 562))
        self.play_at(T.word(k, "մինչև"), GrowFromEdge(band1, LEFT), FadeIn(tv_small[:2]), run_time=0.5, what="under 2")
        self.play_at(T.word(k, "չանցկացնեն"), Create(tv_small[2]), FadeIn(no_l), run_time=0.4, what="no screen",
                     sfx="thud", sfx_when="end")
        band2 = rrect(544, 586, 956, 612, TEAL, None, radius_px=8)
        clock = Clock(58, minutes=0.0).move_to(P(760, 425))
        hour = VGroup(lab(W_HOUR[0], size=30, weight=850).move_to(P(760, 517)),
                      lab(W_HOUR[1], size=40, weight=900).move_to(P(760, 557)))
        self.play_at(T.word(k, "2-ից"), GrowFromEdge(band2, LEFT), FadeIn(clock), run_time=0.5, what="2 to 4")
        self.play_at(T.word(k, "առավելագույնը"), clock.minutes.animate.set_value(60), FadeIn(hour), run_time=1.0,
                     what="one hour")
        less = chip(W_LESS, MINT, INK, size=32).move_to(P(750, 790))
        self.play_at(T.word(k, "որքան"), clock.minutes.animate.set_value(35), FadeIn(less, shift=UP * px(10)),
                     run_time=0.8, what="less is better")
        # some experts: content and context matter more than minutes
        piv = P(540, 965)
        beam_len = 300
        state = {"ang": 0.0}
        beam = Line(LEFT, RIGHT)
        pans = VGroup()
        left_c = VGroup(Clock(26, minutes=20.0), lab(W_MINUTES, size=28, weight=850)).arrange(RIGHT, buff=px(10))
        right_c = VGroup(lab(W_CONTENT[0], size=28, weight=850), lab(W_CONTENT[1], size=28, weight=850)).arrange(DOWN, buff=px(4))
        tri = poly([(540, 970), (505, 1045), (575, 1045)], CABINET, INK)
        base = Line(P(470, 1047), P(610, 1047), stroke_color=INK, stroke_width=sw(7))

        def build_balance():
            a = state["ang"]
            d = np.array([np.cos(a), np.sin(a), 0.0]) * px(beam_len)
            l_end, r_end = piv - d, piv + d
            b = Line(l_end, r_end, stroke_color=INK, stroke_width=sw(9))
            g = VGroup(b)
            for end, content in ((l_end, left_c), (r_end, right_c)):
                drop_ = px(max(70, content.height * PX + 22))
                rope = Line(end, end + DOWN * drop_, stroke_color=INK, stroke_width=sw(4))
                pan = ArcBetweenPoints(end + DOWN * drop_ + LEFT * px(130), end + DOWN * drop_ + RIGHT * px(130),
                                       angle=PI / 4, stroke_color=INK, stroke_width=sw(6))
                content.move_to(end + DOWN * drop_ + UP * (content.height / 2 + px(6)))
                g.add(rope, pan)
            return g

        beam = build_balance()
        experts = tag(W_EXPERTS).move_to(P(540, 870))
        self.play_at(T.word(k, "Թեև"), FadeIn(tri), FadeIn(base), FadeIn(beam), FadeIn(left_c), FadeIn(right_c),
                     FadeIn(experts), run_time=0.5, what="balance")

        def tip(m, a):
            state["ang"] = -0.16 * a
            m.become(build_balance())

        self.play_at(T.word(k, "կարևոր"), UpdateFromAlphaFunc(beam, tip, rate_func=rate_functions.ease_out_back),
                     run_time=0.7, what="content weighs more", sfx="swish")
        self.whoset = VGroup(src, line_, ticks, nums, yrs, band1, tv_small, no_l, band2, clock, hour, less, beam, left_c,
                             right_c, tri, base, experts)

    # ---- 10. tips: three cards, then the room: watching together
    def tips(self):
        T = self.T
        k = "tips"

        def to_tips():
            self.drop(self.whoset)

        self.soft_cut(T.start(k) - 0.45, to_tips, y0=150)
        ttl = lab(W_WHAT_TO_DO, size=84, weight=900).move_to(P(540, 262))
        bar = hilite(ttl)
        self.play_at(T.word(k, "Ի՞նչ"), FadeIn(bar), FadeIn(ttl), run_time=0.35, what="what to do")
        xs = ((40, 352), (384, 696), (728, 1040))
        cards = VGroup(*[rrect(a, 380, b, 780, PANEL, INK, radius_px=26) for a, b in xs])

        def fit(text, size, weight=850, maxw=284):
            t = lab(text, size=size, weight=weight)
            return lab(text, size=size * maxw / (t.width * PX), weight=weight) if t.width * PX > maxw else t
        calm = Show((95, 440, 325, 590), calm=True, z=6)
        calm_tv = tv_m(95, 440, 325, 590, legs=False).set_z_index(5)
        t1 = VGroup(fit(W_TIP1[0], 30), fit(W_TIP1[1], 28, 750)).arrange(DOWN, buff=px(8))
        t1.move_to(P(196, 690))
        self.play_at(T.word(k, "Ընտրել"), FadeIn(cards[0], shift=UP * px(16)), FadeIn(calm_tv), FadeIn(calm), FadeIn(t1),
                     run_time=0.5, what="tip 1")
        tg = toggle_m(540, 530, 1.0)
        t2 = fit(W_TIP2, 30).move_to(P(540, 690))
        rec_tag = tag(W_EXAMPLE).move_to(P(540, 808))
        rec1 = chip(W_REC1, PANEL, INK, size=32).move_to(P(540, 864))
        rec2 = chip(W_REC2, MINT, INK, size=40).move_to(P(310, 990))
        no_arm = tag(W_NO_ARM).move_to(P(310, 1064))
        # the show itself (picture provided by Hayk, 2026-12-09; kids_tv/assets/credits.json)
        fixiki = ImageMobject(str(SHORTS / self.SHORT / "assets" / "fixiki.png")).set_height(px(236)).move_to(P(770, 1024))
        fixiki.set_z_index(Z_TEXT - 2)
        fixiki_frame = rrect(652, 906, 888, 1142, None, INK, radius_px=14).set_z_index(Z_TEXT - 1)
        self.play_at(T.word(k, "Օրինակ"), FadeIn(rec_tag), run_time=0.3, what="example")
        self.play_at(T.word(k, "սովետական"), FadeIn(rec1, shift=UP * px(12)), run_time=0.4, what="old cartoons")
        self.play_at(T.word(k, "Ֆիքսիկներն"), FadeIn(rec2, shift=UP * px(12)),
                     FadeIn(Group(fixiki, fixiki_frame), scale=0.8), run_time=0.45, what="Fixiki")
        self.play_at(T.word(k, "չկա"), FadeIn(no_arm, scale=0.85), run_time=0.3, what="not in Armenian")
        self.play_at(T.word(k, "Անջատել") - 0.3, FadeIn(cards[1], shift=UP * px(16)), FadeIn(tg), FadeIn(t2),
                     run_time=0.3, what="tip 2")
        st = {"on": 1.0}

        def flip(m, a):
            st["on"] = 1.0 - a
            m.become(toggle_m(540, 530, st["on"]))

        self.play_at(T.word(k, "Անջատել") + 0.05, UpdateFromAlphaFunc(tg, flip), run_time=0.4, what="autoplay off",
                     sfx="swish")
        mini_tv = VGroup(tv_m(800, 430, 940, 520, legs=False), rrect(800, 430, 940, 520, SKY, None, radius_px=6))
        ph = Head(110, hair=INK, style="short", face="talk").move_to(P(810, 610))
        kh = Head(84, hair=HAIR, style="bob", face="smile", look=(-0.6, 0.2)).move_to(P(920, 625))
        t3 = fit(W_TIP3, 30).move_to(P(884, 700))
        self.play_at(T.word(k, "դիտել"), FadeIn(cards[2], shift=UP * px(16)), FadeIn(mini_tv), FadeIn(ph), FadeIn(kh),
                     FadeIn(t3), run_time=0.45, what="tip 3")
        tipset = VGroup(ttl, bar, cards, calm_tv, t1, tg, t2, mini_tv, ph, kh, t3, rec_tag, rec1, rec2, no_arm)

        def to_room():
            self.drop(tipset, calm, fixiki, fixiki_frame)
            self.add_room(level=0.32, period=1.6, shot=2)
            self.kid.place(P(880, KID_SEAT[1]))
            self.kid.look = np.array([-1.0, 0.0])
            self.parent = Person(height_px=560, outfit="casual", torso=TEAL, hair=INK, face="talk",
                                 pose=dict(POSES["sit"], la=1.5, le=0.05)).place(P(712, 1004))
            self.parent.z = 7.5
            self.parent.set_z_index(7.5)
            self.parent.idle()
            self.add(self.parent)

        self.cut(T.word(k, "խոսել") - 0.2, to_room, focus=P(870, 640), zoom=2.0, what="to the room")
        self.play_at(T.word(k, "մասին"), self.kid.to(face="smile", look=(-1.0, 0.0)),
                     self.parent.pose_to(dict(POSES["sit"], la=1.55, le=0.05, tilt=0.06), face="smile", look=(-1.0, 0.0)),
                     run_time=0.5, what="talk")
        self.play_at(T.word(k, "տեսնում"), self.kid.to(face="grin", look=(-0.6, 0.0)), run_time=0.4, what="kid smiles")

    # ---- 11. takeaway: the lights come back on; then back to frame 0 for the loop
    def takeaway(self):
        T = self.T
        k = "takeaway"
        r = self.room
        v0 = r["veil"].get_fill_opacity()

        def lights(a):
            r["veil"].set_fill(opacity=v0 * (1 - a))
            r["halo"].set_fill(opacity=0.25 * (1 - a))
            r["beam"].set_fill(opacity=0.12 * (1 - a))
            self.kid.glow = 0.6 * (1 - a)

        self.tween(T.word(k, "ուղեղն"), lights, run_time=1.4, what="lights on")
        end = two_lines(*W_END, size1=64, size2=64, y1=226, y2=310, fit=1000)
        self.play_at(T.word(k, "արձագանքում"), FadeIn(end[0], shift=UP * px(12)), run_time=0.4, what="end 1")
        self.lamp.move_to(self.kid.top())
        self.at(T.word(k, "նորին"), "new")
        self.tv.cut()
        self.play(GrowFromCenter(self.lamp), run_time=0.25)
        self.play(fire(self.lamp), run_time=0.4)
        self.play_at(T.word(k, "վայելում"), FadeIn(end[1]), FadeIn(end[2]), FadeOut(self.lamp), run_time=0.4, what="end 2")
        self.play_at(T.word(k, "ծանոթը"), self.kid.to("cheer", face="grin"), run_time=0.45, what="familiar")
        tv = self.tv
        tv.period = None

        def wink(a):
            tv.wink = 1.0 if 0.15 < a < 0.75 else 0.0

        self.tween(T.word(k, "գիտի"), wink, run_time=0.8, rate_func=rate_functions.linear, what="the show winks")

        # the loop: back to frame 0 under the end card
        def to_frame0():
            self.drop_room()
            self.drop(self.parent, end)
            self.add_room(level=0.42, period=0.9, shot=0)
            self.title = self.hook_title()
            self.add(self.title)

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6)
