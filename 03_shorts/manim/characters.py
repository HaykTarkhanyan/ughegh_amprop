"""Cartoon people for the Shorts' Manim pictures, in the paper look (DECISIONS #38): ink outlines, flat fills from paper.py,
a simple face (eyes, brows, a mouth that changes) and a body built from a few joints, so poses interpolate joint by
joint instead of morphing outlines.

    from characters import Person
    host = Person(height_px=300, outfit="suit", props=("mic",)).place(P(190, 1150))
    self.add(host)
    host.idle()                                     # a gentle breathing bob, so a standing person is never frozen
    self.play(host.pose_to("mic", face="talk"))     # joint angles and face blend over the animation
    self.play(contestant.walk_to(P(545, 1150), run_time=1.0))
    self.play(host.fade_to(0))                      # use this, not FadeOut: the idle updater redraws every frame

Poses (POSES): stand, point (right arm out), point_left, present (right hand up, holding a card), mic (hand to the
mouth), think (hand to chin), shrug, cheer, lean. Faces (FACES): smile, grin, talk, flat, worried, surprised.
"Left"/"right" are the viewer's: a person faces the viewer, so their own right hand is on the viewer's left; the poses
are named by what the viewer sees.

Model: 1 model unit = 1 px of a 400 px tall person, y up, origin on the ground between the feet; height_px scales it.
Each drawing is rebuilt from the pose (a few dozen small shapes), which is cheap enough for every frame.
"""
import numpy as np
from manim import (DOWN, LEFT, ORIGIN, RIGHT, UP, Circle, CapStyleType, Ellipse, LineJointType, Polygon, VGroup,
                   VMobject, UpdateFromAlphaFunc, rate_functions)

from paper import DIM, FAINT, HEAD, INK, MINT, PANEL, PINK, SKIN, YELLOW, px, sw

# ---------------------------------------------------------------- poses and faces
# Angles in radians. Arms and legs: measured from pointing straight down, positive = away from the body (outward);
# the forearm (shin) angle is added to the upper arm (thigh) angle. lean tilts the upper body (positive leans to the
# viewer's right), tilt tilts the head, bob lifts the whole body (model px).
NEUTRAL = dict(la=0.16, le=0.06, ra=0.16, re=0.06, lh=0.06, lk=0.0, rh=0.06, rk=0.0, lean=0.0, tilt=0.0, bob=0.0)


def _pose(**kw) -> dict:
    p = dict(NEUTRAL)
    p.update(kw)
    return p


POSES = {
    "stand": _pose(),
    "point": _pose(ra=1.55, re=0.05),
    "point_left": _pose(la=1.55, le=0.05),
    "present": _pose(ra=2.05, re=0.35, tilt=-0.05),
    "mic": _pose(ra=0.24, re=3.41, la=0.22),  # the microphone just under the chin
    "think": _pose(ra=-1.13, re=3.97, la=0.35, le=-1.75, tilt=0.12),  # hand to chin, the other arm across
    "shrug": _pose(la=0.75, le=1.25, ra=0.75, re=1.25, tilt=0.14, bob=4.0),
    "cheer": _pose(la=2.55, le=0.25, ra=2.55, re=0.25, bob=10.0, lh=0.16, rh=0.16),
    "lean": _pose(lean=0.16, ra=0.5, re=0.9, la=0.1, tilt=0.08, rh=0.12),
    # the game-show host: the microphone in the viewer's-right hand, the knowledge card in the other
    "mic_card": _pose(ra=0.24, re=3.41, la=1.15, le=1.5),
    "point_card": _pose(ra=1.45, re=0.05, la=1.15, le=1.5),
}

# mouth: w = width, c = curve (+ smile, - frown), o = how open; brows: r = raise, s = slant (+ worried, - cross)
FACES = {
    "smile": dict(w=26.0, c=7.0, o=1.5, r=0.0, s=0.0),
    "grin": dict(w=30.0, c=8.0, o=11.0, r=3.0, s=0.0),
    "talk": dict(w=20.0, c=3.0, o=8.0, r=2.0, s=0.0),
    "flat": dict(w=20.0, c=0.0, o=1.0, r=0.0, s=0.0),
    "worried": dict(w=18.0, c=-5.0, o=1.5, r=4.0, s=5.0),
    "surprised": dict(w=12.0, c=0.0, o=12.0, r=7.0, s=0.0),
}

OUTFITS = {
    # torso, sleeves, trousers, hair style, extras
    "suit": dict(torso=DIM, sleeve=DIM, legs=DIM, hair="slick", shirt=True, bow=True),
    "casual": dict(torso=MINT, sleeve=MINT, legs=INK, hair="messy", shirt=False, bow=False),
}

L_THIGH, L_SHIN, L_UPPER, L_FORE = 76.0, 74.0, 64.0, 60.0
HIP_Y, TORSO_H, HEAD_R = 150.0, 120.0, 40.0


def _lerp(a: dict, b: dict, t: float) -> dict:
    return {k: a[k] + (b[k] - a[k]) * t for k in a}


def _rot(v: np.ndarray, ang: float) -> np.ndarray:
    c, s = np.cos(ang), np.sin(ang)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]])


class Person(VGroup):
    """A cartoon person; see the module docstring. Keep its state in pose/face/anchor and call refresh()."""

    def __init__(self, height_px: float = 300, outfit: str = "casual", props: tuple = (), pose: str = "stand",
                 face: str = "smile", torso: str | None = None, hair: str = INK, line_px: float = 5.0,
                 z: float = 0.0):
        super().__init__()
        self.z = z  # drawing layer; kept across redraws (become() would reset it)
        self.k = height_px / 400.0
        self.style = dict(OUTFITS[outfit])
        if torso:
            self.style["torso"] = self.style["sleeve"] = torso
        self.hair_color = hair
        self.line_px = line_px
        self.props = tuple(props)
        self.pose = dict(POSES[pose])
        self.face = dict(FACES[face])
        self.anchor = ORIGIN.copy()
        self.alpha = 1.0
        self.t = 0.0
        self.breath_amp = 1.0
        self.walk_phase = None
        self.prop_alpha = {p: 1.0 for p in self.props}
        self.refresh()

    # ---------------------------------------------------------------- state
    def place(self, point: np.ndarray) -> "Person":
        self.anchor = np.array(point, dtype=float)
        self.refresh()
        return self

    def set_height(self, height_px: float) -> "Person":
        self.k = height_px / 400.0
        self.refresh()
        return self

    def refresh(self) -> "Person":
        self.become(self._build())
        if self.z:
            self.set_z_index(self.z)
        return self

    def idle(self, on: bool = True, amp: float = 1.0) -> "Person":
        """A slow breathing bob (about 2 px), so a standing person never looks frozen."""
        self.clear_updaters()
        if on:
            self.breath_amp = amp

            def upd(m, dt):
                m.t += dt
                m.refresh()

            self.add_updater(upd)
        return self

    # ---------------------------------------------------------------- animations
    def pose_to(self, pose: str | dict, face: str | dict | None = None, **kw) -> UpdateFromAlphaFunc:
        a_pose = dict(self.pose)
        b_pose = dict(POSES[pose]) if isinstance(pose, str) else dict(pose)
        a_face = dict(self.face)
        b_face = a_face if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))

        def upd(m, t):
            m.pose = _lerp(a_pose, b_pose, t)
            m.face = _lerp(a_face, b_face, t)
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def face_to(self, face: str, **kw) -> UpdateFromAlphaFunc:
        return self.pose_to(dict(self.pose), face=face, **kw)

    def walk_to(self, point: np.ndarray, steps: int = 3, **kw) -> UpdateFromAlphaFunc:
        a, b = np.array(self.anchor, dtype=float), np.array(point, dtype=float)
        base = dict(self.pose)

        def upd(m, t):
            m.anchor = a + (b - a) * t
            ph = np.sin(np.pi * steps * t)
            swing = 0.32 * ph * np.sin(np.pi * t) ** 0.5
            p = dict(base)
            p["lh"], p["rh"] = base["lh"] - swing, base["rh"] + swing
            p["lk"], p["rk"] = max(0.0, swing) * 0.9, max(0.0, -swing) * 0.9
            p["la"], p["ra"] = base["la"] + swing * 0.6, base["ra"] - swing * 0.6
            p["bob"] = base["bob"] + 5.0 * abs(np.sin(np.pi * steps * t))
            m.pose = p
            m.refresh()
            if t >= 1:
                m.pose = base

        kw.setdefault("rate_func", rate_functions.linear)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def move_to_size(self, point: np.ndarray, height_px: float, **kw) -> UpdateFromAlphaFunc:
        a, b = np.array(self.anchor, dtype=float), np.array(point, dtype=float)
        k0, k1 = self.k, height_px / 400.0

        def upd(m, t):
            m.anchor = a + (b - a) * t
            m.k = k0 + (k1 - k0) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def fade_to(self, alpha: float, **kw) -> UpdateFromAlphaFunc:
        a0 = self.alpha

        def upd(m, t):
            m.alpha = a0 + (alpha - a0) * t
            m.refresh()

        return UpdateFromAlphaFunc(self, upd, **kw)

    def show_prop(self, name: str, alpha: float = 1.0, **kw) -> UpdateFromAlphaFunc:
        a0 = self.prop_alpha[name]

        def upd(m, t):
            m.prop_alpha[name] = a0 + (alpha - a0) * t
            m.refresh()

        return UpdateFromAlphaFunc(self, upd, **kw)

    # ---------------------------------------------------------------- geometry
    def hand_point(self, side: str = "r") -> np.ndarray:
        """Where a hand is now (Manim point)."""
        j = self._joints()
        return self._P(j[side + "_hand"])

    def _P(self, v) -> np.ndarray:
        return self.anchor + np.array([px(v[0] * self.k), px(v[1] * self.k), 0.0])

    def _joints(self) -> dict:
        p = self.pose
        breath = 2.0 * np.sin(self.t * 2 * np.pi / 2.6) * self.breath_amp
        lift = p["bob"]
        hip = np.array([0.0, HIP_Y + lift])
        j = {}
        for side, sx in (("l", -1), ("r", 1)):
            h = hip + np.array([sx * 16.0, 0.0])
            a = p[side + "h"]
            d1 = np.array([sx * np.sin(a), -np.cos(a)])
            knee = h + d1 * L_THIGH
            a2 = a - p[side + "k"]
            d2 = np.array([sx * np.sin(a2), -np.cos(a2)])
            foot = knee + d2 * L_SHIN
            j[side + "_hip"], j[side + "_knee"], j[side + "_foot"] = h, knee, foot
        # the feet stay on the ground when the body bobs: lift the legs' end back down
        up = np.array([0.0, TORSO_H + breath])
        neck = hip + _rot(up, -p["lean"])
        j["hip"], j["neck"] = hip, neck
        axis = (neck - hip) / np.linalg.norm(neck - hip)
        perp = np.array([axis[1], -axis[0]])  # points to the viewer's right
        shoulder_c = neck - axis * 14.0
        sway = 0.025 * np.sin(self.t * 2 * np.pi / 2.6) * self.breath_amp
        for side, sx in (("l", -1), ("r", 1)):
            s = shoulder_c + perp * sx * 40.0
            a = p[side + "a"] + sway
            d1 = _rot(np.array([sx * np.sin(a), -np.cos(a)]), -p["lean"])
            el = s + d1 * L_UPPER
            a2 = a + p[side + "e"]
            d2 = _rot(np.array([sx * np.sin(a2), -np.cos(a2)]), -p["lean"])
            hand = el + d2 * L_FORE
            j[side + "_sh"], j[side + "_el"], j[side + "_hand"] = s, el, hand
        head_axis = _rot(axis, -p["tilt"])
        j["head"] = neck + head_axis * (HEAD_R + 8.0)
        j["head_axis"] = head_axis
        return j

    def _limb(self, pts, color: str, width: float) -> VGroup:
        k, lw = self.k, self.line_px
        P = [self._P(q) for q in pts]
        outline = VMobject(stroke_color=INK, stroke_width=sw((width + 2 * lw) * k))
        fill = VMobject(stroke_color=color, stroke_width=sw(width * k))
        for m in (outline, fill):
            m.set_points_as_corners(P)
            m.joint_type = LineJointType.ROUND
            m.cap_style = CapStyleType.ROUND
        return VGroup(outline, fill)

    def _build(self) -> VGroup:
        k, lw, st = self.k, self.line_px, self.style
        j = self._joints()
        P = self._P
        out = VGroup()
        # legs and shoes
        legs = VGroup()
        for side, sx in (("l", -1), ("r", 1)):
            legs.add(self._limb([j[side + "_hip"], j[side + "_knee"], j[side + "_foot"]], st["legs"], 26))
            shoe = Ellipse(width=px(40 * k), height=px(18 * k), fill_color=INK, fill_opacity=1, stroke_width=0)
            shoe.move_to(P(j[side + "_foot"] + np.array([sx * 10.0, 2.0])))
            legs.add(shoe)
        out.add(legs)
        # torso: a rounded trapezoid along the body axis
        hip, neck = j["hip"], j["neck"]
        axis = (neck - hip) / np.linalg.norm(neck - hip)
        perp = np.array([axis[1], -axis[0]])
        corners = [hip - perp * 34 - axis * 6, hip + perp * 34 - axis * 6, neck + perp * 46 - axis * 6,
                   neck - perp * 46 - axis * 6]
        torso = Polygon(*[P(c) for c in corners], fill_color=st["torso"], fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(lw * k))
        torso.round_corners(radius=px(14 * k))
        body = VGroup(torso)
        if st["shirt"]:  # a white shirt V and a bow tie
            v = Polygon(P(neck - perp * 16 - axis * 4), P(neck + perp * 16 - axis * 4), P(neck - axis * 52),
                        fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw * 0.7 * k))
            body.add(v)
        else:  # a round neckline
            body.add(Polygon(P(neck - perp * 14 - axis * 4), P(neck + perp * 14 - axis * 4), P(neck - axis * 16),
                             fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw * 0.7 * k)))
        if st["bow"]:
            c = neck - axis * 12
            bow = VGroup(Polygon(P(c), P(c - perp * 14 + axis * 7), P(c - perp * 14 - axis * 7), fill_color=INK,
                                 fill_opacity=1, stroke_width=0),
                         Polygon(P(c), P(c + perp * 14 + axis * 7), P(c + perp * 14 - axis * 7), fill_color=INK,
                                 fill_opacity=1, stroke_width=0))
            body.add(bow)
        else:
            body.add(VGroup())
        out.add(body)
        # arms (over the torso) and hands
        arms = VGroup()
        for side in ("l", "r"):
            arms.add(self._limb([j[side + "_sh"], j[side + "_el"], j[side + "_hand"]], st["sleeve"], 22))
            arms.add(Circle(radius=px(12 * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(lw * 0.8 * k)).move_to(P(j[side + "_hand"])))
        out.add(arms)
        # head, hair, face
        hc, ha = j["head"], j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        head = Circle(radius=px(HEAD_R * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(lw * k)).move_to(P(hc))
        ears = VGroup(*[Circle(radius=px(8 * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(lw * 0.8 * k)).move_to(P(hc + hp * sx * (HEAD_R - 2)))
                        for sx in (-1, 1)])
        hair = self._hair(hc, ha, hp)
        face = self._face(hc, ha, hp)
        out.add(VGroup(ears, head, hair, face))
        # props
        props = VGroup()
        for name in self.props:
            props.add(self._prop(name, j))
        out.add(props)
        if self.alpha < 1:
            for sub in out.family_members_with_points():
                if sub.get_fill_opacity() > 0:
                    sub.set_fill(opacity=sub.get_fill_opacity() * self.alpha)
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(opacity=sub.get_stroke_opacity() * self.alpha)
        return out

    def _hair(self, hc, ha, hp) -> VMobject:
        k = self.k
        if self.style["hair"] == "slick":
            pts = [(-1.0, 0.05), (-1.02, 0.45), (-0.7, 0.92), (0.0, 1.12), (0.7, 0.95), (1.02, 0.5), (1.0, 0.1),
                   (0.82, 0.42), (0.35, 0.62), (-0.2, 0.55), (-0.62, 0.42), (-0.9, 0.2)]
        else:  # messy spikes
            pts = [(-1.02, 0.1), (-1.1, 0.55), (-0.85, 0.75), (-0.8, 1.05), (-0.45, 0.95), (-0.25, 1.22), (0.05, 1.0),
                   (0.35, 1.2), (0.5, 0.95), (0.85, 1.05), (0.85, 0.72), (1.1, 0.5), (1.02, 0.1), (0.8, 0.45),
                   (0.3, 0.55), (-0.3, 0.52), (-0.8, 0.42)]
        r = HEAD_R + 3
        P = [self._P(hc + hp * x * r + ha * y * r) for x, y in pts]
        hair = VMobject(fill_color=self.hair_color, fill_opacity=1, stroke_color=INK, stroke_width=sw(self.line_px * 0.8 * k))
        hair.set_points_smoothly(P + P[:1])
        return hair

    def _face(self, hc, ha, hp) -> VGroup:
        k, f = self.k, self.face
        eyes = VGroup(*[Circle(radius=px(4.6 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            self._P(hc + hp * sx * 14 + ha * 3)) for sx in (-1, 1)])
        brows = VGroup()
        for sx in (-1, 1):
            inner = hc + hp * sx * 7 + ha * (17 + f["r"] + f["s"])
            outer = hc + hp * sx * 21 + ha * (17 + f["r"] - f["s"] * 0.4)
            b = VMobject(stroke_color=INK, stroke_width=sw(3.6 * k))
            b.set_points_as_corners([self._P(inner), self._P(outer)])
            b.cap_style = CapStyleType.ROUND
            brows.add(b)
        # mouth: the area between an upper and a lower curve, filled ink
        w, c, o = f["w"], f["c"], f["o"]
        m0 = hc - ha * 16
        n = 9
        xs = np.linspace(-w / 2, w / 2, n)
        top = [m0 + hp * x - ha * (c * (1 - (2 * x / w) ** 2)) for x in xs]
        bot = [m0 + hp * x - ha * (c * (1 - (2 * x / w) ** 2) + o * (1 - (2 * x / w) ** 2)) for x in xs[::-1]]
        mouth = VMobject(fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.2 * k))
        mouth.set_points_smoothly([self._P(q) for q in top + bot + top[:1]])
        mouth.joint_type = LineJointType.ROUND
        cheeks = VGroup(*[Circle(radius=px(6 * k), fill_color=PINK, fill_opacity=0.25, stroke_width=0).move_to(
            self._P(hc + hp * sx * 24 - ha * 8)) for sx in (-1, 1)])
        return VGroup(cheeks, eyes, brows, mouth)

    def _prop(self, name: str, j: dict) -> VGroup:
        k, a = self.k, self.prop_alpha[name]
        if name == "mic":
            hand = j["r_hand"]
            d = hand - j["r_el"]
            d = d / np.linalg.norm(d)
            handle_end = hand + d * 26
            handle = VMobject(stroke_color=INK, stroke_width=sw(9 * k))
            handle.set_points_as_corners([self._P(hand - d * 6), self._P(handle_end)])
            handle.cap_style = CapStyleType.ROUND
            ball = Circle(radius=px(12 * k), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(4 * k)).move_to(self._P(handle_end + d * 8))
            g = VGroup(handle, ball)
        elif name == "card":  # held in the viewer's-left hand
            hand = j["l_hand"]
            c = hand + np.array([0.0, 40.0])
            body = Polygon(*[self._P(c + np.array(v)) for v in ((-30, -38), (30, -38), (30, 38), (-30, 38))],
                           fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            env = Polygon(*[self._P(c + np.array(v)) for v in ((-20, -22), (20, -22), (20, 4), (-20, 4))],
                          fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3 * k))
            eye = Ellipse(width=px(30 * k), height=px(14 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(3 * k)).move_to(self._P(c + np.array([0, 22])))
            pupil = Circle(radius=px(4 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(eye)
            g = VGroup(body, env, eye, pupil)
        else:
            raise ValueError(f"unknown prop {name!r}")
        if a < 1:
            for sub in g.family_members_with_points():
                if sub.get_fill_opacity() > 0:
                    sub.set_fill(opacity=sub.get_fill_opacity() * a)
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(opacity=sub.get_stroke_opacity() * a)
        return g


# ---------------------------------------------------------------- a head on its own (a crowd of faces)
FACES["think"] = dict(w=14.0, c=-1.0, o=1.0, r=5.0, s=-3.0)
HAIR_STYLES = ("messy", "slick", "bob", "bun", "short")


class Head(VGroup):
    """Just a face: a skull circle, hair in one of HAIR_STYLES, eyes that can look around, brows and a mouth from FACES,
    and an optional coloured ring (a highlight: 'you', 'a match'). Move or scale it like any mobject; a face change
    redraws it where it is now (its centre and size are read from the skull).

        h = Head(68, hair=DIM, style="bob").move_to(P(540, 700))
        self.play(h.face_to("surprised", look=(0.6, 0)))   # eyes to the viewer's right
        self.play(h.ring_to(PINK))                         # a pink ring appears around it
    """

    def __init__(self, size_px: float = 68, hair: str = INK, style: str = "messy", face: str = "smile",
                 look: tuple = (0.0, 0.0), line_px: float = 4.5):
        super().__init__()
        self.hair_color, self.style, self.line_px = hair, style, line_px
        self.face = dict(FACES[face])
        self.look = np.array(look, dtype=float)
        self.ring_color, self.ring_alpha = PINK, 0.0
        self._center, self._size = ORIGIN.copy(), float(size_px)
        self.add(*self._build().submobjects)  # become() into an empty group would leave bare points

    # the skull is submobject 1; centre and size are read from it so moves and scales are kept
    def _read(self):
        skull = self.submobjects[1]
        self._center = skull.get_center()
        self._size = skull.width / px(1)

    def refresh(self) -> "Head":
        self._read()
        self.become(self._build())
        return self

    def face_to(self, face: str | dict | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        a_face, a_look = dict(self.face), self.look.copy()
        b_face = a_face if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
        b_look = a_look if look is None else np.array(look, dtype=float)

        def upd(m, t):
            m.face = _lerp(a_face, b_face, t)
            m.look = a_look + (b_look - a_look) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def ring_to(self, color: str = PINK, alpha: float = 1.0, **kw) -> UpdateFromAlphaFunc:
        a0 = self.ring_alpha
        self.ring_color = color

        def upd(m, t):
            m.ring_alpha = a0 + (alpha - a0) * t
            m.refresh()

        return UpdateFromAlphaFunc(self, upd, **kw)

    def _build(self) -> VGroup:
        s = self._size  # skull diameter in px
        k = s / (2 * HEAD_R)  # model units of Person's head -> px
        c = self._center
        lw = self.line_px

        def Pm(x, y):  # model coordinates around the skull centre (y up) -> Manim point
            return c + np.array([px(x * k), px(y * k), 0.0])

        r = HEAD_R
        ring = Circle(radius=px((r + 9) * k), stroke_color=self.ring_color, stroke_width=sw(lw * 1.6),
                      stroke_opacity=self.ring_alpha, fill_opacity=0).move_to(c)
        skull = Circle(radius=px(r * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(lw)).move_to(c)
        # hair
        st = self.style
        if st == "slick":
            pts = [(-1.0, 0.05), (-1.02, 0.45), (-0.7, 0.92), (0.0, 1.12), (0.7, 0.95), (1.02, 0.5), (1.0, 0.1),
                   (0.82, 0.42), (0.35, 0.62), (-0.2, 0.55), (-0.62, 0.42), (-0.9, 0.2)]
        elif st == "bob":
            pts = [(-1.12, -0.55), (-1.15, 0.3), (-0.8, 0.95), (0.0, 1.15), (0.8, 0.95), (1.15, 0.3), (1.12, -0.55),
                   (0.88, -0.5), (0.86, 0.3), (0.4, 0.55), (-0.4, 0.55), (-0.86, 0.3), (-0.88, -0.5)]
        elif st == "bun":
            pts = [(-1.0, 0.1), (-0.95, 0.6), (-0.5, 0.98), (-0.25, 1.05), (-0.3, 1.35), (0.0, 1.5), (0.3, 1.35),
                   (0.25, 1.05), (0.5, 0.98), (0.95, 0.6), (1.0, 0.1), (0.7, 0.5), (0.0, 0.62), (-0.7, 0.5)]
        elif st == "short":
            pts = [(-0.98, 0.25), (-0.85, 0.72), (-0.4, 1.0), (0.4, 1.0), (0.85, 0.72), (0.98, 0.25), (0.6, 0.6),
                   (0.0, 0.7), (-0.6, 0.6)]
        else:  # messy
            pts = [(-1.02, 0.1), (-1.1, 0.55), (-0.85, 0.75), (-0.8, 1.05), (-0.45, 0.95), (-0.25, 1.22),
                   (0.05, 1.0), (0.35, 1.2), (0.5, 0.95), (0.85, 1.05), (0.85, 0.72), (1.1, 0.5), (1.02, 0.1),
                   (0.8, 0.45), (0.3, 0.55), (-0.3, 0.52), (-0.8, 0.42)]
        R = r + 3
        hair = VMobject(fill_color=self.hair_color, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw * 0.8))
        hp = [Pm(x * R, y * R) for x, y in pts]
        hair.set_points_smoothly(hp + hp[:1])
        # face
        f, lx, ly = self.face, self.look[0] * 5.0, self.look[1] * 4.0
        eyes = VGroup(*[Circle(radius=px(4.8 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            Pm(sx * 14 + lx, 3 + ly)) for sx in (-1, 1)])
        brows = VGroup()
        for sx in (-1, 1):
            b = VMobject(stroke_color=INK, stroke_width=sw(max(1.5, 3.6 * k)))
            b.set_points_as_corners([Pm(sx * 7 + lx * 0.5, 17 + f["r"] + f["s"]),
                                     Pm(sx * 21 + lx * 0.5, 17 + f["r"] - f["s"] * 0.4)])
            b.cap_style = CapStyleType.ROUND
            brows.add(b)
        w, cc, o = f["w"], f["c"], f["o"]
        xs = np.linspace(-w / 2, w / 2, 9)
        top = [Pm(x + lx * 0.4, -16 - cc * (1 - (2 * x / w) ** 2)) for x in xs]
        bot = [Pm(x + lx * 0.4, -16 - (cc + o) * (1 - (2 * x / w) ** 2)) for x in xs[::-1]]
        mouth = VMobject(fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(max(1.2, 3.2 * k)))
        mouth.set_points_smoothly(top + bot + top[:1])
        cheeks = VGroup(*[Circle(radius=px(6 * k), fill_color=PINK, fill_opacity=0.25, stroke_width=0).move_to(
            Pm(sx * 24, -8)) for sx in (-1, 1)])
        return VGroup(ring, skull, hair, cheeks, eyes, brows, mouth)
