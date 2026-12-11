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

Added for the Idiot Brain Shorts (2026-12-07), all optional, the defaults draw the people as before:
  Person(legs=False)            only the upper body (a passenger behind a car door, a guest behind a table)
  person.rot = PI / 2           the whole figure turned about its anchor (a sleeper lying in bed, a fall)
  pose keys th (thigh length factor: 0.3 = sitting, seen from the front) and nod (the face lower on the head)
  face keys e (eyes: 1 open, 0 shut) and p (puffed cheeks); faces "sleep", "sick", "sad", "yum", "ouch"
  person.look / face_to(look=(x, y))   where the eyes look; skin_to(colour) (a face that turns green)
  person.under / person.over    lists of functions (person, joints) -> Mobject drawn under the arms / on top of
                                everything (a belt, a helmet, a blanket: props that live in a scene file)
  idle(blink=True)              the eyes shut for a moment every few seconds
  Brain                         the channel's mascot (a pink brain on stick legs) with poses, faces and idle
"""
import numpy as np
from manim import (DOWN, LEFT, ORIGIN, RIGHT, UP, Circle, CapStyleType, Ellipse, LineJointType, ManimColor, Polygon,
                   VGroup, VMobject, UpdateFromAlphaFunc, interpolate_color, rate_functions)

from paper import DIM, FAINT, HEAD, INK, MINT, PANEL, PINK, SKIN, YELLOW, px, sw
from paper import BG_DARK, PAPER_PALETTE

if BG_DARK:
    # On a dark board (backgrounds.py chalk) people keep the paper look's colours: dark lines, eyes, brows and hair,
    # light shirts, so they read as the same characters stuck onto the board. Hayk on the chalk test, 2026-12-10: "the
    # guy in the airplane became weird". Must stay above every def: default arguments read these names.
    DIM, FAINT, HEAD, INK, MINT, PANEL, PINK, SKIN, YELLOW = (PAPER_PALETTE[k] for k in (
        "DIM", "FAINT", "HEAD", "INK", "MINT", "PANEL", "PINK", "SKIN", "YELLOW"))
# Except trousers and the default hair: paper ink on the dark board measured 1.3:1 (non_essential/contrast_check.py,
# glasses_lenses, 2026-12-11), so on a dark board they are light blue-grey and brown (DECISIONS #61). On paper both
# stay exactly as before.
LEGS_ON_DARK, HAIR_ON_DARK = "#8C97B8", "#B5824A"
HAIR_DEFAULT = HAIR_ON_DARK if BG_DARK else INK

# The channel's logo on every Person's shirt (DECISIONS #63): its width in model px (a 400 px person) and its height on
# the torso, from the hips (0) to the neck (1). Mid-chest, lower than spicy_food's first try (0.64): "not too high".
LOGO_W, LOGO_UP = 56.0, 0.55  # 66 in bulls_cows v4; Hayk: "pls make the t thirt logo a bit smaller"
LOGO_HIDE, LOGO_SHOW = 26.0, 38.0  # an arm this close to the logo's centre (model px) hides it / leaves it whole
_LOGO_RGBA = None


def _seg_dist(p: np.ndarray, a: np.ndarray, b: np.ndarray) -> float:
    """Distance from point p to the segment a-b (2-D model coordinates)."""
    ab = b - a
    t = float(np.clip(np.dot(p - a, ab) / max(float(np.dot(ab, ab)), 1e-9), 0.0, 1.0))
    return float(np.linalg.norm(p - (a + ab * t)))


def _shirt_logo() -> np.ndarray:
    global _LOGO_RGBA
    if _LOGO_RGBA is None:
        from shirt_logo import logo_rgba
        _LOGO_RGBA = logo_rgba()
    return _LOGO_RGBA

# ---------------------------------------------------------------- poses and faces
# Angles in radians. Arms and legs: measured from pointing straight down, positive = away from the body (outward);
# the forearm (shin) angle is added to the upper arm (thigh) angle. lean tilts the upper body (positive leans to the
# viewer's right), tilt tilts the head, bob lifts the whole body (model px).
# th: thigh length factor (a person sitting, seen from the front: about 0.3, with a negative bob so the feet stay on
# the ground); nod: the face sits lower on the head (looking down at a phone), model px / 9.
NEUTRAL = dict(la=0.16, le=0.06, ra=0.16, re=0.06, lh=0.06, lk=0.0, rh=0.06, rk=0.0, lean=0.0, tilt=0.0, bob=0.0,
               th=1.0, nod=0.0)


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
    # sitting, seen from the front (the feet stay on the ground: bob lowers the hips by what the short thighs take)
    "sit": _pose(th=0.3, bob=-53.0, lh=0.12, rh=0.12, la=0.2, le=-0.5, ra=0.2, re=-0.5),
    "phone": _pose(la=0.32, le=-1.85, ra=0.32, re=-1.85, nod=1.0),  # both hands at the chest, the face turned down
    "belly": _pose(ra=0.5, re=-2.0, la=0.2, le=0.1, lean=-0.05),  # the viewer's-right hand on the belly
    "mouth": _pose(ra=-1.4, re=4.15, la=0.3, le=-1.0, tilt=0.06),  # a hand over the mouth, the other on the lap
    "arms_crossed": _pose(la=0.55, le=-2.1, ra=0.55, re=-2.1),
    "wave": _pose(ra=2.3, re=0.6),
    "reach": _pose(ra=1.2, re=0.25, lean=0.1),  # the viewer's-right hand held out
    "fall": _pose(la=2.3, le=0.5, ra=2.4, re=0.4, lh=0.75, lk=-0.5, rh=0.6, rk=-0.9),  # limbs flung wide
}

# mouth: w = width, c = curve (+ smile, - frown), o = how open; brows: r = raise, s = slant (+ worried, - cross);
# e = eyes (1 open, 0 shut), p = puffed cheeks (0..1). A face without e / p has open eyes and flat cheeks.
FACE_DEFAULTS = dict(e=1.0, p=0.0)
FACES = {
    "smile": dict(w=26.0, c=7.0, o=1.5, r=0.0, s=0.0),
    "grin": dict(w=30.0, c=8.0, o=11.0, r=3.0, s=0.0),
    "talk": dict(w=20.0, c=3.0, o=8.0, r=2.0, s=0.0),
    "flat": dict(w=20.0, c=0.0, o=1.0, r=0.0, s=0.0),
    "worried": dict(w=18.0, c=-5.0, o=1.5, r=4.0, s=5.0),
    "surprised": dict(w=12.0, c=0.0, o=12.0, r=7.0, s=0.0),
    "sleep": dict(w=12.0, c=2.0, o=1.0, r=-2.0, s=0.0, e=0.0),
    "sick": dict(w=13.0, c=-4.0, o=1.0, r=4.0, s=6.0, e=0.5, p=1.0),  # cheeks puffed, eyes half shut
    "sad": dict(w=20.0, c=-7.0, o=1.0, r=2.0, s=6.0),
    "yum": dict(w=28.0, c=9.0, o=6.0, r=4.0, s=0.0, e=0.0),  # eyes shut with pleasure
    "ouch": dict(w=22.0, c=-2.0, o=9.0, r=5.0, s=-4.0, e=0.0),
    "full": dict(w=16.0, c=-1.0, o=1.0, r=1.0, s=3.0, e=0.6, p=0.7),  # stuffed
}

OUTFITS = {
    # torso, sleeves, trousers, hair style, extras
    "suit": dict(torso=DIM, sleeve=DIM, legs=DIM, hair="slick", shirt=True, bow=True),
    "casual": dict(torso=MINT, sleeve=MINT, legs=INK, hair="messy", shirt=False, bow=False),
}
if BG_DARK:
    for _o in OUTFITS.values():
        _o["legs"] = LEGS_ON_DARK

L_THIGH, L_SHIN, L_UPPER, L_FORE = 76.0, 74.0, 64.0, 60.0
HIP_Y, TORSO_H, HEAD_R = 150.0, 120.0, 40.0


_KEY_DEFAULTS = dict(NEUTRAL, **FACE_DEFAULTS)


def _lerp(a: dict, b: dict, t: float) -> dict:
    """Blend two pose or face dicts. A key that one of them lacks (a dict written before th, nod, e, p existed) counts
    as its neutral value."""
    out = {}
    for k in set(a) | set(b):
        va = a.get(k, _KEY_DEFAULTS.get(k, b.get(k)))
        vb = b.get(k, _KEY_DEFAULTS.get(k, va))
        out[k] = va + (vb - va) * t
    return out


def _mix(c1, c2, t: float) -> ManimColor:
    return interpolate_color(ManimColor(c1), ManimColor(c2), t)


SICK_SKIN = _mix(SKIN, MINT, 0.62)  # a face that has turned green
PALE_SKIN = _mix(SKIN, PANEL, 0.7)


def _eye(c: np.ndarray, ax: np.ndarray, up: np.ndarray, r: float, e: float, line: float) -> VMobject:
    """One eye at Manim point c: a dot (e = 1) that flattens as e falls and becomes a small shut-eye arc under 0.22.
    ax, up: unit vectors of the face (Manim units), r: radius, line: stroke width of the shut eye."""
    m = VMobject()
    if e > 0.22:
        ts = np.linspace(0, 2 * np.pi, 13)[:-1]
        pts = [c + ax * r * np.cos(t) + up * r * min(1.0, e) * np.sin(t) for t in ts]
        m.set_points_smoothly(pts + pts[:1])
        m.set_fill(INK, opacity=1).set_stroke(INK, width=0)
    else:
        us = np.linspace(-1, 1, 7)
        m.set_points_smoothly([c + ax * r * 1.5 * u - up * r * 0.75 * (1 - u * u) + up * r * 0.2 for u in us])
        m.set_fill(INK, opacity=0).set_stroke(INK, width=line)
    return m


def _fade(g, a: float):
    """Scale the opacity of every drawn part of g by a."""
    if a < 1:
        for sub in g.family_members_with_points():
            if sub.get_fill_opacity() > 0:
                sub.set_fill(opacity=sub.get_fill_opacity() * a)
            if sub.get_stroke_width() > 0:
                sub.set_stroke(opacity=sub.get_stroke_opacity() * a)
    return g


def _rot(v: np.ndarray, ang: float) -> np.ndarray:
    c, s = np.cos(ang), np.sin(ang)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]])


class Person(VGroup):
    """A cartoon person; see the module docstring. Keep its state in pose/face/anchor and call refresh()."""

    _count = 0

    def __init__(self, height_px: float = 300, outfit: str = "casual", props: tuple = (), pose: str | dict = "stand",
                 face: str | dict = "smile", torso: str | None = None, hair: str = HAIR_DEFAULT, line_px: float = 5.0,
                 z: float = 0.0, legs: bool = True, skin=SKIN, rot: float = 0.0, look: tuple = (0.0, 0.0),
                 logo: bool = True):
        super().__init__()
        self.z = z  # drawing layer; kept across redraws (become() would reset it)
        self.k = height_px / 400.0
        self.style = dict(OUTFITS[outfit])
        if torso:
            self.style["torso"] = self.style["sleeve"] = torso
        self.hair_color = hair
        self.line_px = line_px
        self.props = tuple(props)
        self.pose = dict(POSES[pose]) if isinstance(pose, str) else dict(NEUTRAL, **pose)
        self.face = dict(FACES[face]) if isinstance(face, str) else dict(face)
        self.anchor = ORIGIN.copy()
        self.alpha = 1.0
        self.t = 0.0
        self.breath_amp = 1.0
        self.walk_phase = None
        self.prop_alpha = {p: 1.0 for p in self.props}
        self.show_legs = legs
        self.skin = ManimColor(skin)
        self.rot = rot  # the whole figure turned about its anchor (radians, counterclockwise)
        self.look = np.array(look, dtype=float)  # where the eyes look: (1, 0) the viewer's right, (0, -1) down
        self.under: list = []  # functions (person, joints) -> Mobject, drawn over the torso and under the arms
        self.over: list = []   # the same, drawn on top of everything
        self.blink = False
        Person._count += 1
        self.blink_off = 1.37 * Person._count
        self.refresh()
        self.logo = None
        self.companions: list = []  # mobjects that live beside the person; ShortScene adds and removes them with it
        if logo:
            self._add_logo()

    def _add_logo(self):
        """The channel's logo printed mid-chest (Hayk, 2026-12-11: "add ugheghamprop logo to the guys shirts - lets make
        it a default, pls palec it well not too high"; DECISIONS #63). An image cannot sit inside a VGroup, so the logo
        is an ImageMobject beside the person that follows the chest every frame and fades with the person's outline;
        ShortScene.add / remove take it along (self.companions). It is drawn just above the person (z + 0.5): over the
        arms when they cross the chest, and over anything in front of the person that sits at the person's own z;
        such a scene raises that thing's z or passes logo=False."""
        from manim import ImageMobject
        lg = ImageMobject(_shirt_logo())
        lg.set(width=px(LOGO_W * self.k))
        lg.set_z_index(self.z + 0.5)

        def follow(m, p=self):
            m.move_to(p.body_point(0, LOGO_UP))
            pts = p.family_members_with_points()
            m.set_opacity(p.alpha * (pts[0].get_stroke_opacity() if pts else 1.0) * p.logo_clear())

        follow(lg)
        lg.add_updater(follow)
        self.logo = lg
        self.companions = [lg]

    def logo_clear(self) -> float:
        """How much of the shirt logo shows: 1 when no arm lies across it, 0 when one does (as a print under an arm), a
        ramp between. The logo is drawn over the person, so without this it would sit on top of a crossed arm.
        Measured 2026-12-11 (model px from the logo's centre to the nearest arm): arms at rest 44-57, «mic» 37,
        «think», «arms_crossed», «phone», «belly» 19-23."""
        j = self._joints()
        c = j["hip"] + (j["neck"] - j["hip"]) * LOGO_UP
        d = min(_seg_dist(c, j[s + "_" + a], j[s + "_" + b]) for s in ("l", "r") for a, b in (("sh", "el"), ("el", "hand")))
        return float(np.clip((d - LOGO_HIDE) / (LOGO_SHOW - LOGO_HIDE), 0.0, 1.0))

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

    def idle(self, on: bool = True, amp: float = 1.0, blink: bool = False) -> "Person":
        """A slow breathing bob (about 2 px), so a standing person never looks frozen. blink: the eyes shut for a
        moment every few seconds."""
        self.clear_updaters()
        self.blink = False
        if on:
            self.breath_amp = amp

            def upd(m, dt):
                m.t += dt
                m.blink = blink and ((m.t + m.blink_off) % 3.9) < 0.13
                m.refresh()

            self.add_updater(upd)
        return self

    # ---------------------------------------------------------------- animations
    def pose_to(self, pose: str | dict, face: str | dict | None = None, look: tuple | None = None,
                **kw) -> UpdateFromAlphaFunc:
        a_pose = dict(self.pose)
        b_pose = dict(POSES[pose]) if isinstance(pose, str) else dict(pose)
        a_face = dict(self.face)
        b_face = a_face if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
        a_look = self.look.copy()
        b_look = a_look if look is None else np.array(look, dtype=float)

        def upd(m, t):
            m.pose = _lerp(a_pose, b_pose, t)
            m.face = _lerp(a_face, b_face, t)
            m.look = a_look + (b_look - a_look) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def face_to(self, face: str | dict | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        return self.pose_to(dict(self.pose), face=face, look=look, **kw)

    def skin_to(self, color, **kw) -> UpdateFromAlphaFunc:
        """The skin changes colour (SICK_SKIN: a face that turns green; SKIN: back to normal)."""
        a, b = ManimColor(self.skin), ManimColor(color)

        def upd(m, t):
            m.skin = interpolate_color(a, b, t)
            m.refresh()

        return UpdateFromAlphaFunc(self, upd, **kw)

    def turn_to(self, rot: float, point: np.ndarray | None = None, **kw) -> UpdateFromAlphaFunc:
        """Turn the whole figure about its anchor to `rot` radians (and move the anchor to `point`, if given)."""
        r0, a = self.rot, np.array(self.anchor, dtype=float)
        b = a if point is None else np.array(point, dtype=float)

        def upd(m, t):
            m.rot = r0 + (rot - r0) * t
            m.anchor = a + (b - a) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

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
        x, y = v[0] * self.k, v[1] * self.k
        if self.rot:
            c, s = np.cos(self.rot), np.sin(self.rot)
            x, y = c * x - s * y, s * x + c * y
        return self.anchor + np.array([px(x), px(y), 0.0])

    def _D(self, v) -> np.ndarray:
        """A model direction as a Manim unit vector (follows rot)."""
        d = self._P(v) - self._P((0.0, 0.0))
        n = np.linalg.norm(d)
        return d / n if n else d

    def head_point(self, dx: float = 0.0, dy: float = 0.0) -> np.ndarray:
        """A point on the head now (Manim point): model px right (dx) and up (dy) of the head's centre along the
        head's own axes: (0, 0) the centre, (38, 0) the viewer's-right ear, (0, 46) the top of the skull."""
        j = self._joints()
        ha = j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        return self._P(j["head"] + hp * dx + ha * dy)

    def body_point(self, dx: float = 0.0, up: float = 0.5) -> np.ndarray:
        """A point on the torso now: `up` from the hips (0) to the neck (1), dx model px to the viewer's right."""
        j = self._joints()
        hip, neck = j["hip"], j["neck"]
        axis = (neck - hip) / np.linalg.norm(neck - hip)
        perp = np.array([axis[1], -axis[0]])
        return self._P(hip + (neck - hip) * up + perp * dx)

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
            knee = h + d1 * L_THIGH * p.get("th", 1.0)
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
        skin = self.skin
        # legs and shoes
        legs = VGroup()
        for side, sx in (("l", -1), ("r", 1)) if self.show_legs else ():
            legs.add(self._limb([j[side + "_hip"], j[side + "_knee"], j[side + "_foot"]], st["legs"], 26))
            shoe = Ellipse(width=px(40 * k), height=px(18 * k), fill_color=INK, fill_opacity=1, stroke_width=0)
            if self.rot:
                shoe.rotate(self.rot)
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
                             fill_color=skin, fill_opacity=1, stroke_color=INK, stroke_width=sw(lw * 0.7 * k)))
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
        out.add(VGroup(*[fn(self, j) for fn in self.under]))
        # arms (over the torso) and hands
        arms = VGroup()
        for side in ("l", "r"):
            arms.add(self._limb([j[side + "_sh"], j[side + "_el"], j[side + "_hand"]], st["sleeve"], 22))
            arms.add(Circle(radius=px(12 * k), fill_color=skin, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(lw * 0.8 * k)).move_to(P(j[side + "_hand"])))
        out.add(arms)
        # head, hair, face
        hc, ha = j["head"], j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        head = Circle(radius=px(HEAD_R * k), fill_color=skin, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(lw * k)).move_to(P(hc))
        ears = VGroup(*[Circle(radius=px(8 * k), fill_color=skin, fill_opacity=1, stroke_color=INK,
                               stroke_width=sw(lw * 0.8 * k)).move_to(P(hc + hp * sx * (HEAD_R - 2)))
                        for sx in (-1, 1)])
        # puffed cheeks: two bumps low on the sides of the face (radius 0 when the face has none)
        puff = max(0.0, self.face.get("p", 0.0))
        bumps = VGroup(*[Circle(radius=px(max(0.01, 15 * puff) * k), fill_color=skin, fill_opacity=1 if puff > 0.03 else 0,
                                stroke_color=INK, stroke_width=sw(lw * 0.8 * k) if puff > 0.03 else 0).move_to(
            P(hc + hp * sx * (HEAD_R - 9) - ha * 15)) for sx in (-1, 1)])
        cover = Circle(radius=px((HEAD_R - lw * 0.5) * k), fill_color=skin, fill_opacity=1 if puff > 0.03 else 0,
                       stroke_width=0).move_to(P(hc))  # hides the bumps' inner outline
        hair = self._hair(hc, ha, hp)
        face = self._face(hc, ha, hp)
        out.add(VGroup(ears, head, bumps, cover, hair, face))
        # props
        props = VGroup()
        for name in self.props:
            props.add(self._prop(name, j))
        out.add(props)
        out.add(VGroup(*[fn(self, j) for fn in self.over]))
        _fade(out, self.alpha)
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
        hc = hc - ha * 9.0 * self.pose.get("nod", 0.0)  # looking down: the whole face sits lower on the head
        lx, ly = self.look[0] * 5.0, self.look[1] * 4.0
        e = 0.0 if self.blink else f.get("e", 1.0)
        ax, up = self._D(hp), self._D(ha)
        eyes = VGroup(*[_eye(self._P(hc + hp * (sx * 14 + lx) + ha * (3 + ly)), ax, up, px(4.6 * k), e, sw(3.4 * k))
                        for sx in (-1, 1)])
        brows = VGroup()
        for sx in (-1, 1):
            inner = hc + hp * (sx * 7 + lx * 0.5) + ha * (17 + f["r"] + f["s"] + ly * 0.5)
            outer = hc + hp * (sx * 21 + lx * 0.5) + ha * (17 + f["r"] - f["s"] * 0.4 + ly * 0.5)
            b = VMobject(stroke_color=INK, stroke_width=sw(3.6 * k))
            b.set_points_as_corners([self._P(inner), self._P(outer)])
            b.cap_style = CapStyleType.ROUND
            brows.add(b)
        # mouth: the area between an upper and a lower curve, filled ink
        w, c, o = f["w"], f["c"], f["o"]
        m0 = hc - ha * 16 + hp * lx * 0.4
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
        return _fade(g, a)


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

    def __init__(self, size_px: float = 68, hair: str = HAIR_DEFAULT, style: str = "messy", face: str = "smile",
                 look: tuple = (0.0, 0.0), line_px: float = 4.5, skin=SKIN):
        super().__init__()
        self.hair_color, self.style, self.line_px = hair, style, line_px
        self.skin = ManimColor(skin)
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

    def skin_to(self, color, face: str | dict | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        """The skin changes colour (SICK_SKIN, PALE_SKIN, SKIN), with a change of face and look if given."""
        a, b = ManimColor(self.skin), ManimColor(color)
        a_face, a_look = dict(self.face), self.look.copy()
        b_face = a_face if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
        b_look = a_look if look is None else np.array(look, dtype=float)

        def upd(m, t):
            m.skin = interpolate_color(a, b, t)
            m.face = _lerp(a_face, b_face, t)
            m.look = a_look + (b_look - a_look) * t
            m.refresh()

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
        skull = Circle(radius=px(r * k), fill_color=self.skin, fill_opacity=1, stroke_color=INK,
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
        eyes = VGroup(*[_eye(Pm(sx * 14 + lx, 3 + ly), RIGHT, UP, px(4.8 * k), f.get("e", 1.0),
                             sw(max(1.5, 3.4 * k))) for sx in (-1, 1)])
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
        puff = max(0.0, f.get("p", 0.0))  # puffed cheeks grow and darken the blush
        cheeks = VGroup(*[Circle(radius=px((6 + 5 * puff) * k), fill_color=PINK, fill_opacity=0.25 + 0.2 * puff,
                                 stroke_width=0).move_to(Pm(sx * (24 + 2 * puff), -8 - 3 * puff)) for sx in (-1, 1)])
        return VGroup(ring, skull, hair, cheeks, eyes, brows, mouth)


# ---------------------------------------------------------------- the channel's mascot: a brain on stick legs
BRAIN_PINK = _mix(PANEL, PINK, 0.5)
# hand targets (model px from the body's centre, x to the viewer's right, y up), tilt of the body (radians), bob (the
# whole figure lifted), squash (body height factor: a jump lands with < 1), step (legs: -1..1 walk phase)
B_NEUTRAL = dict(lx=-188.0, ly=-70.0, rx=188.0, ry=-70.0, tilt=0.0, bob=0.0, squash=1.0, step=0.0)


def _bpose(**kw) -> dict:
    p = dict(B_NEUTRAL)
    p.update(kw)
    return p


BRAIN_POSES = {
    "stand": _bpose(),
    "cheer": _bpose(lx=-192.0, ly=118.0, rx=192.0, ry=118.0, bob=8.0),
    "hold_r": _bpose(rx=176.0, ry=92.0),            # the viewer's-right hand up, holding something
    "hold_l": _bpose(lx=-176.0, ly=92.0),
    "hold_front": _bpose(lx=-70.0, ly=-96.0, rx=70.0, ry=-96.0),  # both hands low in front (a book, a tray)
    "think": _bpose(rx=52.0, ry=-86.0, lx=-150.0, ly=-96.0, tilt=0.05),
    "shrug": _bpose(lx=-205.0, ly=26.0, rx=205.0, ry=26.0, bob=5.0),
    "panic": _bpose(lx=-118.0, ly=148.0, rx=118.0, ry=148.0, bob=6.0),  # both hands on the head
    "point_r": _bpose(rx=222.0, ry=22.0),
    "point_l": _bpose(lx=-222.0, ly=22.0),
    "hips": _bpose(lx=-128.0, ly=-58.0, rx=128.0, ry=-58.0),
    "reach_up": _bpose(rx=150.0, ry=168.0, bob=6.0),
    "press": _bpose(rx=110.0, ry=-118.0, tilt=-0.06, squash=0.96),  # a hand pressed down on a button in front
}
B_W, B_H, B_CY, B_LEG = 300.0, 226.0, 208.0, 96.0  # body width and height, centre above the ground, leg length
# the outline: the points where two lobes meet, around an ellipse (angle in degrees, radius factor); between two
# of them the edge bulges outward (a scalloped, cloud-like edge, as on the mascot)
_B_LOBES = [(-14, 0.97), (20, 0.95), (52, 0.96), (84, 0.95), (112, 0.96), (146, 0.95), (180, 0.97), (212, 0.95),
            (246, 0.97), (270, 0.99), (296, 0.97), (328, 0.95)]
# fold lines on the body (model px around the centre): start, end, bend (ArcBetweenPoints angle)
_B_FOLDS = [((-6, 106), (4, 40), 0.5), ((-96, 70), (-52, 92), -1.3), ((-118, 20), (-84, 52), 1.2),
            ((52, 96), (98, 66), -1.2), ((84, 44), (124, 14), 1.3), ((-40, 52), (-70, 18), -1.1),
            ((38, 58), (66, 26), 1.1), ((-122, -40), (-92, -66), 1.0), ((96, -66), (126, -38), 1.0),
            ((-28, -84), (30, -86), 0.7)]


class Brain(VGroup):
    """The channel's mascot in the paper look: a pink brain with a face, stick arms with three-finger hands and stick
    legs. It stands on its anchor (the ground between the feet), like Person.

        b = Brain(width_px=300, pose="stand", face="smile").place(P(540, 1060))
        self.add(b); b.idle()
        self.play(b.pose_to("panic", face="surprised", look=(1, 0)))
        self.play(b.walk_to(P(700, 1060)))
        b.hold["r"] = lever_knob.get_center   # a function or a point: that hand goes there until set back to None

    Poses: BRAIN_POSES. Faces: FACES (the same as Person). legs=False hides the legs (behind a desk)."""

    def __init__(self, width_px: float = 300, pose: str | dict = "stand", face: str | dict = "smile",
                 line_px: float = 5.0, z: float = 0.0, legs: bool = True, look: tuple = (0.0, 0.0)):
        super().__init__()
        self.z = z
        self.k = width_px / B_W
        self.line_px = line_px
        self.pose = dict(BRAIN_POSES[pose]) if isinstance(pose, str) else dict(B_NEUTRAL, **pose)
        self.face = dict(FACES[face]) if isinstance(face, str) else dict(face)
        self.look = np.array(look, dtype=float)
        self.anchor = ORIGIN.copy()
        self.alpha = 1.0
        self.t = 0.0
        self.breath_amp = 1.0
        self.show_legs = legs
        self.blink = False
        self.tint = BRAIN_PINK  # (not .color: that is manim's own property and become() overwrites it)
        self.hold = {"l": None, "r": None}
        self.over: list = []  # functions (brain) -> Mobject drawn on top (something in a hand)
        self.refresh()

    # ---------------------------------------------------------------- state
    def place(self, point: np.ndarray) -> "Brain":
        self.anchor = np.array(point, dtype=float)
        self.refresh()
        return self

    def set_width(self, width_px: float) -> "Brain":
        self.k = width_px / B_W
        self.refresh()
        return self

    def refresh(self) -> "Brain":
        self.become(self._build())
        if self.z:
            self.set_z_index(self.z)
        return self

    def idle(self, on: bool = True, amp: float = 1.0, blink: bool = True) -> "Brain":
        """Breathing (the body swells a little) and blinking, so the brain is never frozen."""
        self.clear_updaters()
        self.blink = False
        if on:
            self.breath_amp = amp

            def upd(m, dt):
                m.t += dt
                m.blink = blink and ((m.t + 0.9) % 3.3) < 0.13
                m.refresh()

            self.add_updater(upd)
        return self

    # ---------------------------------------------------------------- animations
    def pose_to(self, pose: str | dict | None = None, face: str | dict | None = None, look: tuple | None = None,
                **kw) -> UpdateFromAlphaFunc:
        a_pose = dict(self.pose)
        b_pose = a_pose if pose is None else (dict(BRAIN_POSES[pose]) if isinstance(pose, str)
                                              else dict(B_NEUTRAL, **pose))
        a_face = dict(self.face)
        b_face = a_face if face is None else (dict(FACES[face]) if isinstance(face, str) else dict(face))
        a_look = self.look.copy()
        b_look = a_look if look is None else np.array(look, dtype=float)

        def upd(m, t):
            m.pose = {k: a_pose[k] + (b_pose[k] - a_pose[k]) * t for k in a_pose}
            m.face = _lerp(a_face, b_face, t)
            m.look = a_look + (b_look - a_look) * t
            m.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def face_to(self, face: str | dict | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        return self.pose_to(None, face=face, look=look, **kw)

    def walk_to(self, point: np.ndarray, steps: int = 3, **kw) -> UpdateFromAlphaFunc:
        a, b = np.array(self.anchor, dtype=float), np.array(point, dtype=float)
        base = dict(self.pose)

        def upd(m, t):
            m.anchor = a + (b - a) * t
            p = dict(base)
            p["step"] = np.sin(np.pi * steps * t) * np.sin(np.pi * t) ** 0.5
            p["bob"] = base["bob"] + 7.0 * abs(np.sin(np.pi * steps * t))
            m.pose = p
            m.refresh()
            if t >= 1:
                m.pose = base

        kw.setdefault("rate_func", rate_functions.linear)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def hop(self, height: float = 40.0, **kw) -> UpdateFromAlphaFunc:
        """A startled hop: up `height` model px and down, landing with a small squash."""
        base = dict(self.pose)

        def upd(m, t):
            p = dict(base)
            p["bob"] = base["bob"] + height * 4 * t * (1 - t)
            p["squash"] = base["squash"] * (1 + 0.08 * np.sin(np.pi * t) - 0.1 * max(0.0, t - 0.85) / 0.15
                                            * (1 - max(0.0, t - 0.85) / 0.15) * 4)
            m.pose = p
            m.refresh()
            if t >= 1:
                m.pose = base

        kw.setdefault("rate_func", rate_functions.linear)
        return UpdateFromAlphaFunc(self, upd, **kw)

    def move_to_size(self, point: np.ndarray, width_px: float, **kw) -> UpdateFromAlphaFunc:
        a, b = np.array(self.anchor, dtype=float), np.array(point, dtype=float)
        k0, k1 = self.k, width_px / B_W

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

    # ---------------------------------------------------------------- geometry
    def _frame(self) -> tuple:
        """Body centre (model px above the anchor), its right and up unit vectors (the body's tilt)."""
        p = self.pose
        c = np.array([0.0, B_CY + p["bob"]])
        up = _rot(np.array([0.0, 1.0]), -p["tilt"])
        right = np.array([up[1], -up[0]])
        return c, right, up

    def _P(self, v) -> np.ndarray:
        return self.anchor + np.array([px(v[0] * self.k), px(v[1] * self.k), 0.0])

    def _B(self, x: float, y: float) -> np.ndarray:
        """Body coordinates (px around the body's centre, following tilt and squash) -> Manim point."""
        c, right, up = self._frame()
        breath = 1.0 + 0.012 * np.sin(self.t * 2 * np.pi / 2.8) * self.breath_amp
        return self._P(c + right * x + up * y * self.pose["squash"] * breath)

    def body_point(self, x: float = 0.0, y: float = 0.0) -> np.ndarray:
        """A point of the body now (model px around its centre; (0, 113) is the top)."""
        return self._B(x, y)

    def _hand(self, side: str) -> np.ndarray:
        h = self.hold[side]
        if h is not None:
            return np.array(h() if callable(h) else h, dtype=float)
        p = self.pose
        sway = 3.0 * np.sin(self.t * 2 * np.pi / 2.8 + (0 if side == "l" else 1.3)) * self.breath_amp
        return self._B(p[side + "x"], p[side + "y"] + sway)

    def hand_point(self, side: str = "r") -> np.ndarray:
        """Where a hand is now (Manim point)."""
        return self._hand(side)

    def _build(self) -> VGroup:
        k, lw = self.k, self.line_px
        out = VGroup()
        line = sw(lw * max(0.55, min(1.0, k)))
        # legs: sticks with a curled foot
        legs = VGroup()
        c, right, up = self._frame()
        step = self.pose["step"]
        for sx in (-1, 1) if self.show_legs else ():
            top = self._B(sx * 44, -B_H / 2 + 12)
            foot = self._P(np.array([sx * 48 + sx * 16 * step * sx, 4.0 + 16.0 * max(0.0, sx * step)]))
            leg = VMobject(stroke_color=INK, stroke_width=line)
            toe = foot + np.array([px(sx * 26 * k), 0.0, 0.0])
            curl = toe + np.array([px(sx * 4 * k), px(13 * k), 0.0])
            leg.set_points_smoothly([top, (top + foot) / 2 + np.array([px(sx * 5 * k), 0, 0]), foot, toe, curl])
            leg.cap_style = CapStyleType.ROUND
            legs.add(leg)
        out.add(legs)
        # body: a lobed outline, fold lines
        pts = []
        for deg, f in _B_LOBES:
            a = np.radians(deg)
            pts.append(np.array([np.cos(a) * B_W / 2 * f, np.sin(a) * B_H / 2 * f]))
        body = VMobject(fill_color=self.tint, fill_opacity=1, stroke_color=INK, stroke_width=line)
        body.start_new_path(self._B(*pts[0]))
        for q0, q1 in zip(pts, pts[1:] + pts[:1]):
            mid = (q0 + q1) / 2
            out_dir = mid / (np.linalg.norm(mid) or 1.0)
            bulge = 0.34 if mid[1] > -60 else 0.2  # flatter lobes underneath
            ctrl = mid + out_dir * np.linalg.norm(q1 - q0) * bulge
            body.add_quadratic_bezier_curve_to(self._B(*ctrl), self._B(*q1))
        body.joint_type = LineJointType.ROUND
        folds = VGroup()
        for a, b, bend in _B_FOLDS:
            pa, pb = self._B(*a), self._B(*b)
            mid = (pa + pb) / 2
            d = pb - pa
            n = np.array([-d[1], d[0], 0.0])
            f = VMobject(stroke_color=PINK, stroke_width=line * 0.75)
            f.set_points_smoothly([pa, mid + n * 0.22 * bend, pb])
            f.cap_style = CapStyleType.ROUND
            folds.add(f)
        out.add(VGroup(body, folds))
        # face
        f = self.face
        lx, ly = self.look[0] * 8.0, self.look[1] * 6.0
        e = 0.0 if self.blink else f.get("e", 1.0)
        ax = (self._B(1, 0) - self._B(0, 0))
        ax = ax / np.linalg.norm(ax)
        upv = np.array([-ax[1], ax[0], 0.0])
        eyes = VGroup(*[_eye(self._B(sx * 40 + lx, -14 + ly), ax, upv, px(9.5 * k), e, line * 0.8) for sx in (-1, 1)])
        brows = VGroup()
        for sx in (-1, 1):
            b = VMobject(stroke_color=INK, stroke_width=line * 0.8)
            b.set_points_as_corners([self._B(sx * 26 + lx * 0.5, 12 + (f["r"] + f["s"]) * 1.4 + ly * 0.5),
                                     self._B(sx * 54 + lx * 0.5, 12 + (f["r"] - f["s"] * 0.4) * 1.4 + ly * 0.5)])
            b.cap_style = CapStyleType.ROUND
            b.set_stroke(opacity=1.0 if abs(f["r"]) + abs(f["s"]) > 1.5 else 0.0)  # a calm face shows no brows
            brows.add(b)
        w, cc, o = f["w"] * 1.5, f["c"] * 1.5, f["o"] * 1.5
        xs = np.linspace(-w / 2, w / 2, 9)
        top = [self._B(x + lx * 0.4, -52 - cc * (1 - (2 * x / w) ** 2)) for x in xs]
        bot = [self._B(x + lx * 0.4, -52 - (cc + o) * (1 - (2 * x / w) ** 2)) for x in xs[::-1]]
        mouth = VMobject(fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=line * 0.75)
        mouth.set_points_smoothly(top + bot + top[:1])
        mouth.joint_type = LineJointType.ROUND
        puff = max(0.0, f.get("p", 0.0))
        cheeks = VGroup(*[Circle(radius=px((11 + 6 * puff) * k), fill_color=PINK, fill_opacity=0.3 + 0.2 * puff,
                                 stroke_width=0).move_to(self._B(sx * 68, -38)) for sx in (-1, 1)])
        out.add(VGroup(cheeks, eyes, brows, mouth))
        # arms: a bent stick from the side of the body to the hand, three fingers
        arms = VGroup()
        for side, sx in (("l", -1), ("r", 1)):
            sh = self._B(sx * (B_W / 2 - 10), 6)
            hand = self._hand(side)
            d = hand - sh
            n = np.array([-d[1], d[0], 0.0]) * sx * -0.16  # the elbow bends down / outward
            arm = VMobject(stroke_color=INK, stroke_width=line)
            arm.set_points_smoothly([sh, (sh + hand) / 2 + n, hand])
            arm.cap_style = CapStyleType.ROUND
            arms.add(arm)
            u = d / (np.linalg.norm(d) or 1.0)
            for ang in (-0.6, 0.0, 0.6):
                cs, sn = np.cos(ang), np.sin(ang)
                fd = np.array([cs * u[0] - sn * u[1], sn * u[0] + cs * u[1], 0.0])
                fg = VMobject(stroke_color=INK, stroke_width=line * 0.9)
                fg.set_points_as_corners([hand, hand + fd * px(17 * k)])
                fg.cap_style = CapStyleType.ROUND
                arms.add(fg)
        out.add(arms)
        out.add(VGroup(*[fn(self) for fn in self.over]))
        _fade(out, self.alpha)
        return out


for _f in FACES.values():  # every named face has the eye and cheek keys
    for _k, _v in FACE_DEFAULTS.items():
        _f.setdefault(_k, _v)

