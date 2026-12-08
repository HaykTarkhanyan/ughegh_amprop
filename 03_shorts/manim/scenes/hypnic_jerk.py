"""Hypnic jerk Short (03_shorts/hypnic_jerk): the picture, timed from hypnic_jerk/build/timeline.json (DECISIONS
#42, #44). Third of the Shorts from chapter 1 of Dean Burnett's "The Idiot Brain".

Home base is a bed in side view with one sleeper, a whole person (class Bed: the head on a propped pillow, neck,
shoulders, an arm on the blanket, the blanket following the body), who jolts awake under a night window. From there:
a loose crowd (it is common; no count), a slope from waking to sleep with a body whose muscle tone drains and a
spark that makes it jerk, three cards for three explanations that are not equal (a night tree with an early
ancestor, the brain at its heart monitor over the sleeper, two lamps over an empty desk), a doctor's clipboard, and
back to bed. Facts and their checks: hypnic_jerk/FACTS.md; what the fact-check changed: PLAN.md.

v2 (2026-12-08, Hayk's review of v1): the sleeper is a whole person everywhere (v1 drew a head on a pillow next to a
blanket); the hook is the jolt (no fall; the title is «Քնելիս հանկարծ ցնցվում ես»); the small scenes for bed, class
and minibus, the deep-origin head section and Burnett's objection are gone with their sentences; the claim card
shows the heart slowing, the muscles letting go, the brain misreading it and sending the signal.

Colours: yellow = the jolt (the zigzag, the spark, the waking lamp), teal = the calm slide into sleep (the slope,
muscle tone, the slider, the sleep lamp, the heart trace, «սովորաբար անվնաս»), mint = only a hypothesis or a hedge
(the chips, the brush under «3 բացատրություն», the band «պատճառը դեռ հայտնի չէ»), pink = the open question, the
brain and the heart it watches, an ink card = the night scene, grey = a claim without evidence.

Shared pieces: brain_kit.py, characters.py (Person, Head, Brain).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py hypnic_jerk-preview -- uv run manim --disable_caching -o hypnic_jerk_preview scenes/hypnic_jerk.py HypnicJerk
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py hypnic_jerk-final -- uv run manim --disable_caching -o hypnic_jerk scenes/hypnic_jerk.py HypnicJerk
Runtime: see the log line "scene time"; the 30 fps preview took the time given in the round's report.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, HAIR_STYLES, POSES, Brain, Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (all in PLAN.md, linted)
W_TITLE = ("Քնելիս հանկարծ", "ցնցվում ես")
W_FAMILIAR = "ծանո՞թ է"
W_AWAKE, W_ASLEEP = "արթուն", "քուն"
W_TERM = "հիպնիկ ցնցում"
W_PASS = "անցում"
W_ZZZ, W_Z = "զզզ", "զ"
W_SOMETIMES = "երբեմն"
W_THREE = "3 բացատրություն"
W_ILLUSTR = "նկարազարդում"
W_UNTESTED, W_CLAIM, W_MODEL = "չստուգված վարկած", "տարածված պնդում", "ենթադրվող մոդել"
W_WAKING = "արթնություն"
W_CAUSE = "պատճառը դեռ հայտնի չէ"
W_LINK, W_SOME = "հնարավոր կապ", "որոշ մարդկանց"
W_COFFEE, W_STRESS, W_SPORT = "շատ սուրճ", "սթրես", "ծանր մարզում"
W_HARMLESS = "սովորաբար անվնաս"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "Վեբինար 1 · «Ապուշ ուղեղը»"
W_END = ("Քնելիս ցնցվում են շատ-շատերը։", "Իսկ թե ինչու, դեռ չգիտենք")
SRC_COMMON = "հաճախ նշվող գնահատական՝ մարդկանց 60-70%-ը · Chiaro et al., 2016"
SRC_WHAT = "Sathe et al., 2015 · Chiaro et al., 2016՝ հիվանդների խումբ"
SRC_TREE = "չստուգված վարկած · Coolidge & Wynn, 2006 · նկարազարդում"
# the "՝ սիրտը և մկանները" suffix made the line 1112 px wide (limit 1040); the source names suffice
SRC_DYING = "տարածված պնդում · Դին Բըրնեթ, «Ապուշ ուղեղը» · Shinar et al., 2006"
SRC_HANDOVER = "ենթադրություն · Sathe et al., 2015 · Grünberger et al., 2026"
SRC_KNOWN = "Sathe et al., 2015՝ կլինիկական նկարագրություն"

WOOD = mix(SKIN, DIM, 0.5)
PYJAMA = mix(MINT, PANEL, 0.15)
FUR = mix(SKIN, DIM, 0.62)
NIGHT_LEAF = mix(TEAL, INK, 0.62)
PALE = mix(FAINT, PANEL, 0.55)


def setz(m: Mobject, z: float) -> Mobject:
    for sub in m.family_members_with_points():
        sub.set_z_index(z)
    return m


def limb(points: list, color, width: float, line: float = 5.0) -> VGroup:
    """A limb through Manim points: a coloured stroke on an ink outline, round ends (as Person draws arms)."""
    out = VMobject(stroke_color=INK, stroke_width=sw(width + 2 * line))
    fill = VMobject(stroke_color=color, stroke_width=sw(width))
    for m in (out, fill):
        m.set_points_as_corners(points)
        m.joint_type = LineJointType.ROUND
        m.cap_style = CapStyleType.ROUND
    return VGroup(out, fill)


def jolt(a: tuple, b: tuple, n: int = 5, amp: float = 22, width_px: float = 10) -> VGroup:
    """The jolt: a yellow zigzag on an ink outline, from a to b (Remotion px)."""
    return zigzag(a, b, n=n, amp=amp, color=YELLOW, width_px=width_px)


def stripes_fn(p: Person, j: dict) -> VGroup:
    """Pyjama stripes across the torso."""
    hip, neck = j["hip"], j["neck"]
    axis = (neck - hip) / np.linalg.norm(neck - hip)
    perp = np.array([axis[1], -axis[0]])
    g = VGroup()
    for f in (0.25, 0.5, 0.75):
        c = hip + (neck - hip) * f
        w = 34 + 10 * f
        ln = VMobject(stroke_color=mix(TEAL, PANEL, 0.35), stroke_width=sw(7 * p.k))
        ln.set_points_as_corners([p._P(c - perp * w), p._P(c + perp * w)])
        g.add(ln)
    return g


def faller(height: float = 300) -> Person:
    """The sleeper as they fall: pyjamas, limbs flung wide, a surprised face."""
    p = Person(height_px=height, pose="fall", face="surprised", torso=PYJAMA, z=4, line_px=4.6)
    p.style["legs"] = PYJAMA
    p.under.append(stripes_fn)
    return p


# ---------------------------------------------------------------- the bed and the sleeper (home base)
BED = (120, 930, 992)   # x from, x to, the mattress top
TORSO, THIGH, SHIN, UPPER, FORE, HEAD_PX = 200.0, 165.0, 160.0, 86.0, 76.0, 128.0   # the sleeper at full size


def aim(deg: float) -> np.ndarray:
    """A unit vector in Remotion px (y down): 0 points to the foot of the bed, -90 straight up, 90 down."""
    a = np.radians(deg)
    return np.array([np.cos(a), np.sin(a)])


def blend(v: float, *steps) -> float:
    """blend(a, (b, t), (c, s)): a moved towards b by t, then the result towards c by s."""
    for target, t in steps:
        v = v + (target - v) * t
    return v


class Bed(VGroup):
    """A bed in side view with one sleeper, drawn as a whole person: the head on a wedge of pillow, a neck, the
    shoulders and chest in striped pyjamas, one arm lying on the blanket, and a mint blanket whose edge follows the
    belly, the knees and the feet. Everything hangs on one skeleton (skel()), so the head can never leave the body.

    Trackers: jolt (0..1) throws both arms and one leg out and lifts the blanket; sit (0..1) sits the sleeper up;
    pull (0..1) draws the blanket up to the chin; limp (0..1) lets the arm slide off the bed and the head sink
    (muscles letting go); tone (-1: plain striped pyjamas; 0..1: the pyjamas show muscle tone in teal, as the body
    diagram does). face / look: the head's. rebuild() after changing them (live() does it every frame, and breathes).
    frame=False: no bedstead, a pad on runners (the sleeper as a sledge); head_k: a bigger head for small copies.
    Drawn at full size around BED and then scaled / moved as one group with place(scale, center)."""

    def __init__(self, face: str = "sleep", hair: str = INK, z: float = 0.0, frame: bool = True, head_k: float = 1.0):
        super().__init__()
        self.jolt, self.sit, self.pull = ValueTracker(0.0), ValueTracker(0.0), ValueTracker(0.0)
        self.limp, self.tone = ValueTracker(0.0), ValueTracker(-1.0)
        self.k, self.at, self.z = 1.0, None, z
        self.hair, self.frame, self.head_k = hair, frame, head_k
        self.face, self.look = dict(FACES[face]), np.zeros(2)
        self.t = 0.0
        self.rebuild()

    def live(self) -> "Bed":
        """Rebuild every frame (while the trackers or the face change); the sleeper breathes."""
        self.clear_updaters()

        def upd(m, dt):
            m.t += dt
            m.rebuild()

        self.add_updater(upd)
        return self

    def face_to(self, face: str | None = None, look: tuple | None = None, **kw) -> UpdateFromAlphaFunc:
        a_face, a_look = dict(self.face), self.look.copy()
        b_face = a_face if face is None else dict(FACES[face])
        b_look = a_look if look is None else np.array(look, dtype=float)

        def upd(m, t):
            m.face = {k: a_face[k] + (b_face[k] - a_face[k]) * t for k in a_face}
            m.look = a_look + (b_look - a_look) * t
            m.rebuild()

        return UpdateFromAlphaFunc(self, upd, **kw)

    def place(self, scale: float, center: np.ndarray) -> "Bed":
        self.k, self.at = scale, np.array(center, dtype=float)
        return self.rebuild()

    def base_center(self) -> np.ndarray:
        x0, x1, y = BED
        return np.array(P((x0 + x1) / 2, y - 40))

    def spot(self, x: float, y: float) -> np.ndarray:
        """A point of the full-size bed drawing (Remotion px) -> where it is now."""
        p = np.array(P(x, y))
        if self.at is None:
            return p
        return self.at + (p - self.base_center()) * self.k

    def set_face(self, face: str, look: tuple = (0.0, 0.0)) -> "Bed":
        """Change the sleeper's face at once."""
        self.face, self.look = dict(FACES[face]), np.array(look, dtype=float)
        return self.rebuild()

    def skel(self) -> dict:
        """The sleeper's joints at full size (Remotion px, y down)."""
        x0, x1, y = BED
        jt, st, pl, lp = (v.get_value() for v in (self.jolt, self.sit, self.pull, self.limp))
        breath = 3.0 * np.sin(self.t * TAU / 3.6) * (1 - jt) * (1 - st)
        th = 13 + 50 * st + 9 * jt - 2 * lp           # the torso's angle above the mattress
        hip = np.array([x0 + 392.0, y - 42.0])
        u = -aim(th)                                   # hip -> neck
        front = np.array([-u[1], u[0]])                # the body's front: up when lying, towards the feet when sitting
        neck = hip + u * TORSO
        thh = min(90.0, th + (18 - 7 * lp) * (1 - st))   # the pillow props the head a little more than the back
        hr = HEAD_PX * self.head_k / 2
        hc = neck - aim(thh) * (hr + 12)
        tilt = np.radians(90 - thh) * 0.5 + 0.1 * lp   # the head leans back onto the pillow (counterclockwise)
        sn, sf = neck - u * 24 - front * 6, neck - u * 24 + front * 18
        # the near arm: on the blanket, the hand on the belly -> up at the chin (pull) -> off the bed (limp) -> flung
        ne = sn + aim(blend(th + 8, (th + 16, pl), (58, lp), (-66, jt))) * UPPER
        nh = ne + aim(blend(th - 34, (th - 150, pl), (88, lp), (-88, jt))) * FORE
        fe = sf + aim(blend(th + 2, (-122, jt))) * UPPER
        fh = fe + aim(blend(th - 36, (-104, jt))) * FORE
        # the legs: the far one stays under the blanket, the near one kicks out of it
        fk = hip + aim(-6) * THIGH
        ff = fk + aim(9) * SHIN
        shin = blend(5, (-16, jt))
        nk = hip + aim(blend(2, (-54, jt))) * THIGH
        nf = nk + aim(shin) * SHIN
        return dict(jt=jt, st=st, pl=pl, breath=breath, hip=hip, u=u, front=front, neck=neck, hc=hc, hr=hr, tilt=tilt,
                    sn=sn, sf=sf, ne=ne, nh=nh, fe=fe, fh=fh, fk=fk, ff=ff, nk=nk, nf=nf, shin=shin)

    def pt(self, name: str) -> np.ndarray:
        """A place on the sleeper now (Manim point): head, neck, chest, belly, hand, feet."""
        j = self.skel()
        v = {"head": j["hc"], "neck": j["neck"], "chest": j["hip"] + j["u"] * TORSO * 0.75 + j["front"] * 4,
             "belly": j["hip"] + np.array([20.0, -44.0]), "hand": j["nh"], "feet": j["ff"] + np.array([0.0, -34.0])}[name]
        return self.spot(v[0], v[1])

    def rp(self, name: str) -> tuple:
        """pt(name) in Remotion px (for helpers that take pixel positions)."""
        p = self.pt(name)
        return (p[0] * PX + 540, 960 - p[1] * PX)

    def rebuild(self) -> "Bed":
        x0, x1, y = BED
        j = self.skel()
        jt, st, pl = j["jt"], j["st"], j["pl"]
        hip, u, front, hk = j["hip"], j["u"], j["front"], self.head_k
        tn = self.tone.get_value()
        pj = PYJAMA if tn < 0 else mix(PANEL, TEAL, 0.2 + 0.8 * tn)

        def Q(v):
            return P(v[0], v[1])

        def hand(v):
            return Circle(radius=px(14), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(Q(v))

        g = VGroup()
        # the bedstead (for the sledge: a pad on runners), the mattress, a wedge of pillow against the headboard
        if self.frame:
            g.add(rrect(x0 + 20, y + 54, x0 + 44, y + 78, WOOD, INK, line_px=4, radius_px=5),
                  rrect(x1 - 44, y + 54, x1 - 20, y + 78, WOOD, INK, line_px=4, radius_px=5),
                  rrect(x0 - 24, y - 204, x0 + 12, y + 62, WOOD, INK, radius_px=14),
                  rrect(x1 - 12, y - 70, x1 + 24, y + 62, WOOD, INK, radius_px=14))
        else:
            g.add(curve([(x0 - 6, y + 80), (x1 - 40, y + 80), (x1 + 14, y + 62), (x1 + 26, y + 28)], INK, 10),
                  curve([(x0 + 70, y + 52), (x0 + 70, y + 80)], INK, 9, smooth=False),
                  curve([(x1 - 90, y + 52), (x1 - 90, y + 80)], INK, 9, smooth=False))
        g.add(rrect(x0, y, x1, y + 56, PANEL, INK, radius_px=16))
        g.add(poly([(x0 + 14, y + 2), (x0 + 12, y - 30 - 68 * hk), (x0 + 62, y - 34 - 80 * hk), (x0 + 268, y - 20),
                    (x0 + 262, y + 2)], PANEL, INK, line_px=5, radius_px=24))
        # the far arm (it shows when it is flung up), the torso in pyjamas, the neck
        g.add(limb([Q(j["sf"]), Q(j["fe"]), Q(j["fh"])], pj, 22), hand(j["fh"]))
        g.add(limb([Q(hip), Q(j["neck"] - u * 30)], pj, 78))
        if tn < 0:
            for f in (0.3, 0.44, 0.58, 0.72, 0.86):
                c = hip + u * TORSO * f
                g.add(Line(Q(c - front * 33), Q(c + front * 33), stroke_color=mix(TEAL, PANEL, 0.35), stroke_width=sw(7)))
        g.add(limb([Q(j["neck"] - u * 26), Q(j["hc"])], SKIN, 30, line=4.5))
        # the blanket: its top edge runs over the chest, the belly, the knees and the toes; the jolt lifts it
        lift, br = 18 * jt, j["breath"]
        f = min(0.93, 0.5 - 0.4 * st + 0.42 * pl)
        b_top = hip + u * TORSO * f + front * (45 + 0.6 * br + 0.5 * lift)
        top = [b_top, hip + u * TORSO * min(0.24, f * 0.5) + front * (48 + br + lift),
               hip + np.array([14 + 22 * st, -47 - lift]),
               (hip + j["fk"]) / 2 + np.array([0.0, -41 - 1.2 * lift]),
               j["fk"] + np.array([0.0, -44 - 0.9 * lift]),
               (j["fk"] + j["ff"]) / 2 + np.array([0.0, -36 - 0.6 * lift]),
               j["ff"] + np.array([-16.0, -40 - 0.4 * lift]),
               j["ff"] + np.array([8.0, -64 - 0.3 * lift]),
               np.array([x1 - 20.0, y - 6.0])]
        pts = [top[0]]
        for q in top[1:]:   # sitting up, the edge lies on the lap: drop a point that crowds the one before it
            if np.linalg.norm(q - pts[-1]) > 22:
                pts.append(q)
        bl = VMobject(fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=SW)
        bl.set_points_smoothly([Q(q) for q in pts])
        bl.add_points_as_corners([P(x1 - 12, y + 30), P(b_top[0] - 16, y + 30), Q(b_top)])
        bl.joint_type = LineJointType.ROUND
        d = (pts[1] - pts[0]) / np.linalg.norm(pts[1] - pts[0])
        hem = Polygon(Q(b_top), Q(b_top + d * 40), P(b_top[0] + 26, y + 30), P(b_top[0] - 16, y + 30),
                      fill_color=mix(MINT, PANEL, 0.55), fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
        hem.joint_type = LineJointType.ROUND
        g.add(bl, hem)
        # the near leg, kicked out of the blanket by the jolt (calm, it lies under the blanket's edge)
        if jt > 0.08:
            toes = Ellipse(width=px(52), height=px(28), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
            toes.rotate(-np.radians(j["shin"] - 80)).move_to(Q(j["nf"] + aim(j["shin"] - 80) * 16))
            g.add(limb([Q(hip + np.array([10.0, -6.0])), Q(j["nk"]), Q(j["nf"])], pj, 30), toes)
        # the near arm on top of the blanket, and the head on its neck
        g.add(limb([Q(j["sn"]), Q(j["ne"]), Q(j["nh"])], pj, 24), hand(j["nh"]))
        head = Head(HEAD_PX * hk, hair=self.hair, style="messy")
        head.face, head.look = dict(self.face), self.look.copy()
        head.refresh()
        c = Q(j["hc"])
        head.shift(c - head.submobjects[1].get_center())
        head.rotate(j["tilt"], about_point=c)
        g.add(head)
        if self.at is not None:
            g.scale(self.k, about_point=self.base_center()).shift(self.at - self.base_center())
            for sub in g.family_members_with_points():
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(width=sub.get_stroke_width() * max(self.k, 0.55))
        self.submobjects = list(g.submobjects)
        setz(self, self.z)
        return self


def sleep_slider(x: float = 1006, y0: float = 700, y1: float = 960) -> dict:
    """A small teal slider from «արթուն» (top) to «քուն» (bottom); knob follows the tracker `v` (0..1)."""
    v = ValueTracker(0.0)
    track = curve([(x, y0), (x, y1)], FAINT, 12, smooth=False)
    done = VMobject()
    knob = Circle(radius=px(19), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    top = lab(W_AWAKE, size=30, weight=850).move_to(P(x - 4, y0 - 40))
    bot = lab(W_ASLEEP, size=30, color=TEAL, weight=900).move_to(P(x, y1 + 42))

    def upd(m):
        yy = y0 + (y1 - y0) * v.get_value()
        knob.move_to(P(x, yy))
        redraw(done, curve([(x, y0), (x, max(yy, y0 + 1))], TEAL, 12, smooth=False))

    upd(None)
    knob.add_updater(upd)
    return {"v": v, "all": VGroup(track, done, knob, top, bot), "knob": knob}


def jolt_line(bed: Bed, sit: float = 0.0, n: int = 7, amp: float = 22, width_px: float = 10) -> VGroup:
    """The yellow zigzag through the sleeper, from the chest to the feet, where the body is at the top of the jolt."""
    twin = Bed(frame=bed.frame, head_k=bed.head_k)
    twin.jolt.set_value(1.0)
    twin.sit.set_value(sit)
    if bed.at is not None:
        twin.k, twin.at = bed.k, bed.at
    return jolt(twin.rp("chest"), twin.rp("feet"), n=n, amp=amp * bed.k, width_px=width_px * max(bed.k, 0.6))


def night_window(x0: float = 130, y0: float = 440, x1: float = 330, y1: float = 620) -> VGroup:
    """A window onto the night over the head of the bed: a dark pane, a thin moon, a few stars."""
    w, h = x1 - x0, y1 - y0
    frame = rrect(x0 - 14, y0 - 14, x1 + 14, y1 + 14, WOOD, INK, radius_px=16)
    pane = rrect(x0, y0, x1, y1, INK, INK, line_px=4, radius_px=8)
    stars = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=0.85, stroke_width=0).move_to(P(x0 + fx * w, y0 + fy * h))
                     for fx, fy, r in ((0.18, 0.22, 4), (0.34, 0.62, 3), (0.14, 0.8, 3), (0.8, 0.78, 4), (0.56, 0.16, 3))])
    mx, my = x0 + 0.66 * w, y0 + 0.4 * h
    moon = VGroup(Circle(radius=px(34), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(P(mx, my)),
                  Circle(radius=px(31), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(mx + 16, my - 10)))
    bars = VGroup(curve([((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1)], WOOD, 8, smooth=False),
                  curve([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)], WOOD, 8, smooth=False))
    sill = rrect(x0 - 30, y1 + 12, x1 + 30, y1 + 34, WOOD, INK, line_px=5, radius_px=8)
    return VGroup(frame, pane, stars, moon, bars, sill).set_z_index(-8)


Z_RISE = ((352, 742, 40, 0.0), (430, 668, 56, 0.0), (522, 578, 74, 0.0))      # x, y, size, turn: sleep rising from the head
Z_FLY = ((488, 668, 40, 0.7), (640, 560, 56, -0.6), (520, 470, 74, 0.4))       # knocked away by the jolt


def z_letters(spots: tuple) -> VGroup:
    return VGroup(*[lab(W_Z, size=s, color=DIM, weight=900, z=-2).rotate(r).move_to(P(x, y)) for x, y, s, r in spots])


def jolt_marks() -> VGroup:
    """Short strokes around the head, the hands and the kicked foot of the jolting sleeper (the bed at full size)."""
    segs = [((204, 742), (166, 724)), ((222, 706), (192, 676)), ((444, 700), (474, 676)), ((420, 742), (458, 730)),
            ((812, 730), (842, 704)), ((832, 772), (872, 762)), ((780, 716), (788, 678))]
    return VGroup(*[curve([a, b], DIM, 7, smooth=False) for a, b in segs]).set_z_index(-3)


# ---------------------------------------------------------------- the crowd
def crowd_spots(n: int = 18, seed: int = 509) -> list:
    """Where the heads of a loose crowd stand (Remotion px, size): on purpose not a grid."""
    rng = np.random.default_rng(seed)
    out = []
    cols, rows = 6, 3
    for i in range(n):
        cx = 150 + (i % cols) * 156 + rng.uniform(-34, 34) + (40 if (i // cols) % 2 else 0)
        cy = 468 + (i // cols) * 118 + rng.uniform(-22, 22)
        out.append((cx, cy, rng.uniform(84, 106)))
    return out


def crowd_heads(spots: list) -> list:
    hairs = (INK, DIM, mix(INK, SKIN, 0.35), INK, mix(DIM, YELLOW, 0.3))
    faces = ("smile", "flat", "smile", "sleep", "flat")
    return [Head(s, hair=hairs[i % 5], style=HAIR_STYLES[(i * 2 + i // 3) % 5], face=faces[(i * 3) % 5]).move_to(P(x, y))
            for i, (x, y, s) in enumerate(spots)]


def bow_m(w: float = 50) -> VGroup:
    s = px(w)
    wings = VGroup(*[Polygon(ORIGIN, np.array([sx * s * 0.5, s * 0.28, 0]), np.array([sx * s * 0.5, -s * 0.28, 0]),
                             fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)) for sx in (-1, 1)])
    knot = Circle(radius=s * 0.12, fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
    return VGroup(wings, knot)


def glasses_m(w: float = 70) -> VGroup:
    s = px(w)
    return VGroup(*[Circle(radius=s * 0.2, stroke_color=INK, stroke_width=sw(4), fill_color=PANEL, fill_opacity=0.35).shift(
        RIGHT * sx * s * 0.25) for sx in (-1, 1)], Line(LEFT * s * 0.05, RIGHT * s * 0.05, stroke_color=INK, stroke_width=sw(4)))


def beard_m(w: float = 80, color: str = INK) -> VMobject:
    s = px(w)
    pts = [(-0.5, 0.12), (-0.42, -0.28), (-0.2, -0.52), (0.0, -0.58), (0.2, -0.52), (0.42, -0.28), (0.5, 0.12), (0.3, -0.06),
           (0.0, -0.14), (-0.3, -0.06)]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5))
    P_ = [np.array([x * s, y * s, 0.0]) for x, y in pts]
    m.set_points_smoothly(P_ + P_[:1])
    return m


# ---------------------------------------------------------------- the slope and the body
SLOPE = [(110, 492), (300, 492), (380, 520), (620, 900)]   # awake and level, the bend, down into sleep
BODY_AT = (846, 900)   # the body figure's feet
BODY_H = 400


def slope_path() -> VMobject:
    m = VMobject()
    m.set_points_smoothly([P(*q) for q in SLOPE])
    return m


class BodyFig(VGroup):
    """A plain body for the diagram: head, trunk, arms and legs. tone (0..1) is muscle tone: the teal of the trunk
    and limbs, and how firmly the arms are held; snap (0..1) throws the limbs wide; only: "all" or "leg" (one leg
    alone answers); flash (0..1) turns the answering limbs yellow."""

    def __init__(self, feet: tuple = BODY_AT, height: float = BODY_H, only: str = "all", z: float = 0.0):
        super().__init__()
        self.feet, self.h, self.only, self.z = feet, height, only, z
        self.tone, self.snap, self.flash = ValueTracker(1.0), ValueTracker(0.0), ValueTracker(0.0)
        self.rebuild()

    def pt(self, x: float, up: float) -> np.ndarray:
        """Body coordinates (fractions of the height: x right of the middle, up from the feet) -> Manim point."""
        return np.array(P(self.feet[0] + x * self.h, self.feet[1] - up * self.h))

    def rebuild(self) -> "BodyFig":
        t, s, f = self.tone.get_value(), self.snap.get_value(), self.flash.get_value()
        col = mix(PANEL, TEAL, 0.25 + 0.75 * t)
        hot = mix(col, YELLOW, f)
        h = self.h
        w = h * 0.075
        sag = (1 - t) * 0.05
        g = VGroup()
        all_ = self.only == "all"
        for sx in (-1, 1):
            kick = s if (all_ or sx == 1) else 0.0
            hip = self.pt(sx * 0.07, 0.47)
            knee = self.pt(sx * (0.08 + 0.12 * kick), 0.24 + 0.05 * kick)
            foot = self.pt(sx * (0.09 + 0.26 * kick), 0.0 + 0.1 * kick)
            g.add(limb([hip, knee, foot], hot if (all_ or sx == 1) else col, w))
        trunk = RoundedRectangle(width=px(h * 0.25), height=px(h * 0.36), corner_radius=px(h * 0.07), fill_color=col,
                                 fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(self.pt(0, 0.62 - sag * 0.5))
        for sx in (-1, 1):
            throw = s if all_ else 0.0
            sh = self.pt(sx * 0.13, 0.77 - sag)
            el = self.pt(sx * (0.19 + 0.12 * throw), 0.62 - sag + 0.1 * throw)
            hand = self.pt(sx * (0.2 + 0.26 * throw + 0.02 * (1 - t)), 0.47 - sag * 1.5 + 0.3 * throw)
            g.add(limb([sh, el, hand], hot if all_ else col, w * 0.82))
        g.add(trunk)
        self.head_c = self.pt(0, 0.9 - sag)
        head = Circle(radius=px(h * 0.095), fill_color=mix(PANEL, FAINT, 0.5), fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(5)).move_to(self.head_c)
        g.add(head)
        self.submobjects = list(g.submobjects)
        setz(self, self.z)
        return self

    def spark_lines(self) -> VGroup:
        """The spark's way: from the head down the middle line and out into both arms and both legs."""
        c = self.head_c
        neck, hip = self.pt(0, 0.78), self.pt(0, 0.47)
        paths = [[c, neck, hip]]
        for sx in (-1, 1):
            paths.append([neck, self.pt(sx * 0.19, 0.62), self.pt(sx * 0.2, 0.47)])
            paths.append([hip, self.pt(sx * 0.08, 0.24), self.pt(sx * 0.09, 0.02)])
        g = VGroup()
        for pts in paths:
            m = VMobject(stroke_color=YELLOW, stroke_width=sw(8))
            m.set_points_as_corners(pts)
            m.cap_style = CapStyleType.ROUND
            m.joint_type = LineJointType.ROUND
            g.add(m)
        return g


# ---------------------------------------------------------------- the three cards
CARD_X, CARD_Y, CARD_W, CARD_H = (200, 540, 880), 712, 280, 380
BIG = (150, 420, 930, 940)   # a card that has come forward


def card_frame(i: int, x0: float, y0: float, x1: float, y1: float) -> VMobject:
    """Three different frames, so the three explanations never look like three equal theories: 1 a solid mint
    frame (a speculative hypothesis), 2 a grey dashed one (a popular claim), 3 a thin teal one (a proposal)."""
    r = rrect(x0 - 9, y0 - 9, x1 + 9, y1 + 9, None, MINT, line_px=14, radius_px=34)
    if i == 0:
        return r
    if i == 1:
        return DashedVMobject(r.set_stroke(DIM, width=sw(9)), num_dashes=30, dashed_ratio=0.55)
    return r.set_stroke(TEAL, width=sw(6))


def card_back(i: int) -> VGroup:
    """A card face down: a question mark and its number: VGroup(card, mark, number)."""
    x, y = CARD_X[i], CARD_Y
    c = rrect(x - CARD_W / 2, y - CARD_H / 2, x + CARD_W / 2, y + CARD_H / 2, PANEL, INK, radius_px=28)
    q = label("?", size=150, color=PINK, weight=900).move_to(P(x, y + 10))
    n = label(str(i + 1), size=52, weight=900).move_to(P(x - CARD_W / 2 + 44, y - CARD_H / 2 + 50))
    return VGroup(c, q, n)


def card_face(i: int) -> VGroup:
    """A card face up, small: a thumbnail of its picture: VGroup(card, picture)."""
    x, y = CARD_X[i], CARD_Y
    if i == 0:   # the night tree
        c = rrect(x - CARD_W / 2, y - CARD_H / 2, x + CARD_W / 2, y + CARD_H / 2, INK, INK, radius_px=28)
        trunk = poly([(x - 76, y + 186), (x - 34, y + 186), (x - 44, y - 120), (x - 66, y - 120)], WOOD, BG, line_px=3)
        branch = poly([(x - 50, y + 12), (x + 122, y - 4), (x + 122, y + 14), (x - 50, y + 34)], WOOD, BG, line_px=3)
        crown = VGroup(*[Circle(radius=px(r), fill_color=NIGHT_LEAF, fill_opacity=1, stroke_color=BG, stroke_width=sw(3)).move_to(
            P(x + dx, y + dy)) for dx, dy, r in ((-70, -120, 56), (0, -138, 50), (-30, -80, 44))])
        moon = VGroup(Circle(radius=px(22), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(P(x + 86, y - 130)),
                      Circle(radius=px(20), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(x + 96, y - 136)))
        ape_ = Ellipse(width=px(56), height=px(70), fill_color=FUR, fill_opacity=1, stroke_color=BG, stroke_width=sw(3)).move_to(
            P(x + 4, y - 24))
        pic = VGroup(trunk, crown, branch, moon, ape_)
    elif i == 1:  # the brain at its heart monitor: a claim, drawn pale
        c = rrect(x - CARD_W / 2, y - CARD_H / 2, x + CARD_W / 2, y + CARD_H / 2, PALE, INK, radius_px=28)
        blob = Ellipse(width=px(120), height=px(92), fill_color=mix(PANEL, PINK, 0.5), fill_opacity=1, stroke_color=INK,
                       stroke_width=sw(4)).move_to(P(x - 40, y + 10))
        mon = rrect(x + 26, y - 60, x + 116, y + 10, INK, DIM, line_px=4, radius_px=8)
        flat = curve([(x + 38, y - 24), (x + 62, y - 24), (x + 68, y - 46), (x + 75, y - 14), (x + 80, y - 24), (x + 104, y - 24)],
                     TEAL, 4, smooth=False)
        btn = AnnularSector(inner_radius=0, outer_radius=px(24), angle=PI, start_angle=0, fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)).move_to(P(x + 40, y + 78))
        desk = rrect(x - 110, y + 90, x + 110, y + 124, PALE, DIM, line_px=4, radius_px=8)
        pic = VGroup(mon, flat, blob, desk, btn)
    else:         # two lamps over an empty desk
        c = rrect(x - CARD_W / 2, y - CARD_H / 2, x + CARD_W / 2, y + CARD_H / 2, PANEL, INK, radius_px=28)
        lamps = VGroup()
        for dx, col in ((-62, YELLOW), (62, TEAL)):
            lamps.add(curve([(x + dx, y - 150), (x + dx, y - 96)], INK, 4, smooth=False),
                      Circle(radius=px(40), fill_color=col, fill_opacity=0.45, stroke_width=0).move_to(P(x + dx, y - 50)),
                      poly([(x + dx - 20, y - 96), (x + dx + 20, y - 96), (x + dx + 38, y - 60), (x + dx - 38, y - 60)], DIM, INK,
                           line_px=4, radius_px=5))
        desk = rrect(x - 112, y + 40, x + 112, y + 96, DIM, INK, line_px=4, radius_px=10)
        pic = VGroup(lamps, desk)
    return VGroup(c, pic)


def card_chip(i: int, size: float = 24) -> VGroup:
    """What each card is: an untested hypothesis, a widespread claim, a proposed model."""
    if i == 0:
        ch = chip(W_UNTESTED, MINT, INK, size=size, weight=900, line=INK, pad=(12, 8), radius=16)
    elif i == 1:
        ch = chip(W_CLAIM, PANEL, DIM, size=size, weight=900, line=DIM, pad=(12, 8), radius=16)
    else:
        ch = chip(W_MODEL, MINT, INK, size=size, weight=900, line=INK, pad=(12, 8), radius=16)
    return ch


# ---------------------------------------------------------------- card 1: the night tree and the early ancestor
NIGHT = (60, 400, 1020, 1168)
SEAT = (392, 740)    # where the ancestor sits on the branch


def night_set() -> dict:
    x0, y0, x1, y1 = NIGHT
    sky = rrect(x0, y0, x1, y1, INK, INK, radius_px=40).set_z_index(-10)
    stars = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=0.8, stroke_width=0).move_to(P(x, y))
                     for x, y, r in ((640, 470, 4), (760, 600, 3), (940, 720, 4), (700, 760, 3), (560, 540, 3), (900, 440, 3))])
    moon = VGroup(Circle(radius=px(46), fill_color=YELLOW, fill_opacity=1, stroke_width=0).move_to(P(868, 520)),
                  Circle(radius=px(42), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(890, 506)))
    trunk = poly([(176, y1 - 4), (300, y1 - 4), (282, 470), (214, 470)], WOOD, BG, line_px=4)
    branch = poly([(270, 748), (930, 722), (940, 764), (272, 804)], WOOD, BG, line_px=4, radius_px=14)
    crown = VGroup(*[Circle(radius=px(r), fill_color=NIGHT_LEAF, fill_opacity=1, stroke_color=BG, stroke_width=sw(4)).move_to(
        P(x, y)) for x, y, r in ((170, 512, 96), (330, 506, 98), (480, 520, 86), (250, 570, 80), (600, 586, 84))])
    grass = poly([(x0 + 6, 1112), (x1 - 6, 1112), (x1 - 6, y1 - 6), (x0 + 6, y1 - 6)], mix(NIGHT_LEAF, INK, 0.3), None,
                 radius_px=30)
    tufts = VGroup(*[curve([(x, 1114), (x + 8, 1092), (x + 16, 1114)], NIGHT_LEAF, 5, smooth=False) for x in range(120, 980, 86)])
    back = VGroup(stars, moon, grass, tufts).set_z_index(-9)
    tree = VGroup(trunk, crown).set_z_index(-8)
    branch.set_z_index(-6)
    return {"sky": sky, "back": back, "tree": tree, "branch": branch}


def ape_m(tip: float = 0.0, hold: float = 1.0, hug: float = 0.0, awake: float = 0.0, tone: float = 1.0,
          alpha: float = 1.0) -> VGroup:
    """The early ancestor on the branch (an illustration): a furry body leaning on the trunk, long arms. tip: how far
    it has tipped off the branch (radians, about the seat); hold: the arm that holds the trunk (1) or hangs (0);
    hug: both arms thrown around the branch; awake: the eyes (0 shut, 1 wide); tone: the teal patch of muscle tone."""
    sx, sy = SEAT
    line = BG

    def L(pts, w):
        out = VMobject(stroke_color=line, stroke_width=sw(w + 8))
        fill = VMobject(stroke_color=FUR, stroke_width=sw(w))
        for m in (out, fill):
            m.set_points_smoothly([P(x, y) for x, y in pts])
            m.cap_style = CapStyleType.ROUND
        return VGroup(out, fill)

    legs = VGroup(L([(sx - 26, sy - 6), (sx - 34, sy + 70), (sx - 20, sy + 132)], 26),
                  L([(sx + 30, sy - 6), (sx + 40, sy + 74), (sx + 58, sy + 130)], 26))
    body = Ellipse(width=px(150), height=px(196), fill_color=FUR, fill_opacity=1, stroke_color=line,
                   stroke_width=sw(5)).move_to(P(sx, sy - 100))
    chest = Ellipse(width=px(84), height=px(110), fill_color=TEAL, fill_opacity=0.15 + 0.75 * tone, stroke_width=0).move_to(
        P(sx + 4, sy - 96))
    hx, hy = sx + 6, sy - 236
    head = Circle(radius=px(56), fill_color=FUR, fill_opacity=1, stroke_color=line, stroke_width=sw(5)).move_to(P(hx, hy))
    ears = VGroup(*[Circle(radius=px(17), fill_color=FUR, fill_opacity=1, stroke_color=line, stroke_width=sw(4)).move_to(
        P(hx + d, hy - 6)) for d in (-56, 56)])
    muzzle = Ellipse(width=px(76), height=px(60), fill_color=mix(SKIN, FUR, 0.35), fill_opacity=1, stroke_width=0).move_to(
        P(hx, hy + 16))
    eyes = VGroup()
    for d in (-20, 20):
        if awake > 0.5:
            eyes.add(Circle(radius=px(9), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(P(hx + d, hy - 6)),
                     Circle(radius=px(4), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(hx + d, hy - 6)))
        else:
            eyes.add(curve([(hx + d - 9, hy - 6), (hx + d, hy - 1), (hx + d + 9, hy - 6)], INK, 4))
    mouth = curve([(hx - 12, hy + 28), (hx, hy + 32 + 8 * awake), (hx + 12, hy + 28)], INK, 4)
    # the viewer's-left arm: on the trunk (hold) -> hanging -> around the branch (hug)
    hang_l = [(sx - 56, sy - 150), (sx - 84, sy - 70), (sx - 80, sy + 10)]
    hold_l = [(sx - 56, sy - 150), (sx - 110, sy - 170), (sx - 132, sy - 110)]
    hug_l = [(sx - 56, sy - 150), (sx - 96, sy - 40), (sx - 40, sy + 34)]
    hang_r = [(sx + 58, sy - 150), (sx + 92, sy - 76), (sx + 86, sy - 4)]
    hug_r = [(sx + 58, sy - 150), (sx + 104, sy - 40), (sx + 48, sy + 36)]

    def blend(a, b, t):
        return [(ax + (bx - ax) * t, ay + (by - ay) * t) for (ax, ay), (bx, by) in zip(a, b)]

    left = blend(blend(hang_l, hold_l, hold), hug_l, hug)
    right = blend(hang_r, hug_r, hug)
    arms = VGroup(L(left, 24), L(right, 24))
    g = VGroup(legs, body, chest, ears, head, muzzle, eyes, mouth, arms)
    if tip:
        g.rotate(-tip, about_point=P(sx, sy))
    if alpha < 1:
        soften(g, alpha)
    return g


def nest_m(center: tuple = (470, 452)) -> VGroup:
    """A round nest of bent branches with a chimpanzee curled up asleep in it (observed today)."""
    cx, cy = center
    chimp = VGroup(Ellipse(width=px(120), height=px(70), fill_color=mix(FUR, INK, 0.35), fill_opacity=1, stroke_color=BG,
                           stroke_width=sw(4)).move_to(P(cx, cy - 6)),
                   Circle(radius=px(26), fill_color=mix(FUR, INK, 0.35), fill_opacity=1, stroke_color=BG, stroke_width=sw(4)).move_to(
                       P(cx - 44, cy - 24)),
                   curve([(cx - 54, cy - 24), (cx - 44, cy - 20), (cx - 36, cy - 24)], BG, 3))
    twigs = VGroup(*[ArcBetweenPoints(P(cx - 86 + 8 * i, cy + 4 + 3 * i), P(cx + 86 - 8 * i, cy + 2 + 3 * i), angle=1.5 - 0.12 * i,
                                      stroke_color=mix(WOOD, PANEL, 0.25), stroke_width=sw(7)) for i in range(4)])
    return VGroup(chimp, twigs)


# ---------------------------------------------------------------- card 2: the claim (the brain at its heart monitor)
CLAIM = (110, 404, 970, 1166)     # the claim's big card: taller than BIG, the sleeper's bed lies under the control room
ROOM = (150, 452, 930, 776)       # the control room, drawn as a bubble over the sleeper's head
ROOM_TAIL = [(436, 806, 17), (398, 846, 12), (366, 880, 8)]
SCREEN = (612, 502, 880, 652)     # the monitor's glass
BEAT = ((-14, 0), (-9, -9), (-5, 7), (0, -70), (5, 34), (10, 0))   # one heartbeat on the trace (px around its place)


def heart_m(size: float = 40, color=PINK) -> VMobject:
    """A small heart, `size` px wide."""
    ts = np.linspace(0, TAU, 49)
    pts = [np.array([16 * np.sin(t) ** 3, 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t), 0.0])
           for t in ts]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    m.set_points_as_corners(pts)
    m.joint_type = LineJointType.ROUND
    return m.scale(px(size) / m.width).move_to(ORIGIN)


class Pulse:
    """The sleeper's heartbeat. A beat comes every gap seconds (the gap grows as the heart slows); the monitor's
    trace scrolls left and shows the beats of the last seconds; hearts swell on each beat. Schematic: no numbers.
    step(dt) advances it; trace() and swell() draw from its state."""

    SPEED = 150.0   # the trace scrolls this many px a second

    def __init__(self, gap: float = 0.42):
        self.gap = ValueTracker(gap)
        self.t, self.next, self.beats = 0.0, 0.0, []
        self.driver = Mobject()
        self.driver.add_updater(lambda m, dt: self.step(dt))

    def step(self, dt: float):
        self.t += dt
        if self.t - self.next > 3.0:   # a skipped stretch arrives as one long step
            self.next = self.t
        while self.next <= self.t:
            self.beats.append(self.next)
            self.next += self.gap.get_value()
        self.beats = [b for b in self.beats if self.t - b < 2.4]

    def swell(self) -> float:
        """1 just before a beat, a quick swell right after it."""
        if not self.beats:
            return 1.0
        return 1.0 + 0.38 * float(np.exp(-(self.t - self.beats[-1]) / 0.1))

    def trace(self) -> VMobject:
        x0, y0, x1, y1 = SCREEN
        base = y0 + 0.66 * (y1 - y0)
        pts = [(x0, base)]
        for b in self.beats:
            x = x1 - 12 - (self.t - b) * self.SPEED
            if x - 14 > x0 + 2:
                pts += [(x + dx, base + dy) for dx, dy in BEAT]
        pts.sort(key=lambda q: q[0])
        return curve(pts + [(x1, base)], TEAL, 6, smooth=False)


def claim_set() -> dict:
    """The claim as one picture: the sleeper in bed, and over the head a bubble with the brain at a desk, watching
    the heart on a monitor, a yellow button under its hand. Everything is drawn at rest; dying() runs it."""
    x0, y0, x1, y1 = CLAIM
    card_ = rrect(x0, y0, x1, y1, PALE, INK, radius_px=36).set_z_index(-10)
    floor = curve([(x0 + 12, 1130), (x1 - 12, 1130)], DIM, 5, smooth=False).set_z_index(-9.8)
    room = setz(thought_bubble(*ROOM, tail=ROOM_TAIL), -9.6)
    mon = VGroup(rrect(SCREEN[0] - 20, SCREEN[1] - 20, SCREEN[2] + 20, SCREEN[3] + 20, INK, DIM, line_px=7, radius_px=18),
                 rrect(726, SCREEN[3] + 20, 766, 706, PALE, DIM, line_px=5, radius_px=4)).set_z_index(-9)
    pulse = Pulse()
    trace = pulse.trace().set_z_index(-8.5)
    m_heart = heart_m(34).move_to(P(SCREEN[0] + 34, SCREEN[1] + 32)).set_z_index(-8.4)
    desk = rrect(196, 704, 892, 750, PALE, DIM, line_px=6, radius_px=12).set_z_index(-4)
    button = VGroup(rrect(430, 692, 530, 710, DIM, INK, line_px=4, radius_px=6),
                    AnnularSector(inner_radius=0, outer_radius=px(38), angle=PI, start_angle=0, fill_color=YELLOW, fill_opacity=1,
                                  stroke_color=INK, stroke_width=sw(5)).move_to(P(480, 674))).set_z_index(-3.5)
    brain = Brain(width_px=220, legs=False, z=-6, pose="stand", face="smile", look=(1, 0.2)).place(P(305, 628 + 208 * 220 / 300))
    bed = Bed(face="sleep", z=-4).place(0.8, P(540, 1034))
    bed.tone.set_value(1.0)
    bed.rebuild()
    c_heart = heart_m(40).move_to(bed.pt("chest")).set_z_index(-3.4)
    # the signal's way: from the button down through the desk and along the bubble's tail into the sleeper's head
    way = VMobject()
    way.set_points_smoothly([P(480, 700), P(476, 760), *[P(x, y) for x, y, _ in ROOM_TAIL], bed.pt("head")])
    return {"card": card_, "floor": floor, "room": room, "mon": mon, "pulse": pulse, "trace": trace, "m_heart": m_heart,
            "desk": desk, "button": button, "brain": brain, "bed": bed, "c_heart": c_heart, "way": way}


# ---------------------------------------------------------------- card 3: two lamps over an empty desk (a model)
LAMP_L, LAMP_R = (360, 560), (720, 560)


def lamp_m(at: tuple, color, level: float) -> VGroup:
    """A hanging lamp: cord, shade, and its glow (level 0..1)."""
    x, y = at
    cord = curve([(x, BIG[1] + 6), (x, y - 44)], INK, 5, smooth=False)
    glow = Circle(radius=px(118), fill_color=color, fill_opacity=0.5 * level, stroke_width=0).move_to(P(x, y + 30))
    bulb = Circle(radius=px(22), fill_color=mix(PANEL, color, level), fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
        P(x, y + 14))
    shade = poly([(x - 34, y - 44), (x + 34, y - 44), (x + 70, y + 12), (x - 70, y + 12)], DIM, INK, line_px=5, radius_px=8)
    return VGroup(glow, cord, bulb, shade)


def model_set() -> dict:
    x0, y0, x1, y1 = BIG
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=36).set_z_index(-10)
    lv = {"y": ValueTracker(1.0), "t": ValueTracker(0.0)}
    lamps = VGroup(lamp_m(LAMP_L, YELLOW, 1.0), lamp_m(LAMP_R, TEAL, 0.0)).set_z_index(-8)
    lamps.add_updater(lambda m: redraw(m, VGroup(lamp_m(LAMP_L, YELLOW, lv["y"].get_value()),
                                                 lamp_m(LAMP_R, TEAL, lv["t"].get_value()))))
    l_wake = lab(W_WAKING, size=32, weight=900, z=-6).move_to(P(LAMP_L[0], 676))
    l_sleep = lab(W_ASLEEP, size=32, weight=900, color=TEAL, z=-6).move_to(P(LAMP_R[0], 676))
    desk = VGroup(rrect(226, 716, 854, 760, mix(DIM, PANEL, 0.4), INK, line_px=5, radius_px=12),
                  rrect(250, 760, 830, 820, DIM, INK, line_px=5, radius_px=10),
                  *[Circle(radius=px(9), fill_color=c, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(P(x, 738))
                    for x, c in ((290, YELLOW), (322, PANEL), (760, TEAL), (792, PANEL))]).set_z_index(-5)
    cable = curve([(540, 820), (540, 846), (470, 858), (470, 876)], DIM, 6).set_z_index(-5.5)
    bed = Bed(z=-4, head_k=1.25).place(0.3, P(560, 902))
    return {"card": card_, "lamps": lamps, "lv": lv, "l_wake": l_wake, "l_sleep": l_sleep, "desk": desk, "cable": cable,
            "bed": bed}


# ---------------------------------------------------------------- the doctor's clipboard
CLIP = (70, 420, 840, 900)
ICON_X = (206, 452, 696)


def coffee_m(h: float = 120) -> VGroup:
    s = px(h)
    cup = Polygon(np.array([-0.36 * s, 0.2 * s, 0]), np.array([0.36 * s, 0.2 * s, 0]), np.array([0.28 * s, -0.42 * s, 0]),
                  np.array([-0.28 * s, -0.42 * s, 0]), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    cup.round_corners(radius=s * 0.06)
    drink = Ellipse(width=s * 0.6, height=s * 0.12, fill_color=WOOD, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).shift(
        UP * s * 0.19)
    ear = Arc(radius=s * 0.16, start_angle=-PI / 2, angle=PI, stroke_color=INK, stroke_width=sw(5)).shift(RIGHT * s * 0.34 + DOWN * s * 0.1)
    steam = VGroup()
    for i in range(3):
        ys = np.linspace(0, 1, 7)
        m = VMobject(stroke_color=DIM, stroke_width=sw(5))
        m.set_points_smoothly([np.array([s * 0.18 * (i - 1) + s * 0.04 * np.sin(y * 7 + i), s * (0.3 + 0.3 * y), 0]) for y in ys])
        m.cap_style = CapStyleType.ROUND
        steam.add(m)
    return VGroup(ear, cup, drink, steam)


def dumbbell_m(w: float = 150) -> VGroup:
    s = px(w)
    bar = Line(LEFT * s * 0.4, RIGHT * s * 0.4, stroke_color=INK, stroke_width=sw(10))
    plates = VGroup(*[RoundedRectangle(width=s * 0.12, height=s * h_, corner_radius=s * 0.04, fill_color=DIM, fill_opacity=1,
                                       stroke_color=INK, stroke_width=sw(4)).shift(RIGHT * sx * s * d)
                      for sx in (-1, 1) for d, h_ in ((0.34, 0.5), (0.46, 0.34))])
    return VGroup(bar, plates)


def clipboard_set() -> dict:
    x0, y0, x1, y1 = CLIP
    board = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=30).set_z_index(-10)
    clip = VGroup(rrect(390, y0 - 14, 520, y0 + 26, INK, None, radius_px=12),
                  rrect(424, y0 - 26, 486, y0 - 2, DIM, INK, line_px=4, radius_px=10)).set_z_index(-9)
    head = lab(W_LINK, size=46, weight=900, z=-8).move_to(P((x0 + x1) / 2, 492))
    brush = brush_stroke(head.width + px(60), head.height * 0.8, MINT).move_to(head.get_center() + DOWN * px(8)).set_z_index(-8.5)
    note = lab(W_SOME, size=30, color=DIM, weight=750, z=-8).move_to(P((x0 + x1) / 2, 552))
    icons = [coffee_m(120).move_to(P(ICON_X[0], 690)),
             VGroup(Head(112, hair=INK, style="bob", face="worried").move_to(P(ICON_X[1], 700)),
                    jolt((ICON_X[1] - 50, 616), (ICON_X[1] + 50, 616), n=5, amp=12, width_px=7)),
             dumbbell_m(150).move_to(P(ICON_X[2], 700))]
    for ic in icons:
        setz(ic, -8)
    names = [lab(t, size=31, weight=900, z=-8).move_to(P(x, 812)) for x, t in zip(ICON_X, (W_COFFEE, W_STRESS, W_SPORT))]
    return {"board": board, "clip": clip, "head": head, "brush": brush, "note": note, "icons": icons, "names": names}


def doctor_m() -> Person:
    """A doctor: the suit recoloured as a white coat."""
    p = Person(height_px=330, outfit="suit", pose="stand", face="smile", z=-6, line_px=4.8)
    p.style.update(torso=PANEL, sleeve=PANEL, legs=DIM, bow=False)
    return p.refresh()


def fish_on_bike() -> VGroup:
    """A dream: a fish on a bicycle."""
    wheels = VGroup(*[VGroup(Circle(radius=px(54), stroke_color=INK, stroke_width=sw(6), fill_opacity=0),
                             Circle(radius=px(8), fill_color=INK, fill_opacity=1, stroke_width=0)).shift(RIGHT * px(dx))
                      for dx in (-92, 92)])
    frame = VGroup(Line(LEFT * px(92), UP * px(70) + LEFT * px(30)), Line(UP * px(70) + LEFT * px(30), RIGHT * px(92)),
                   Line(LEFT * px(92), RIGHT * px(10) + UP * px(6)), Line(UP * px(70) + LEFT * px(30), RIGHT * px(60) + UP * px(96)),
                   Line(RIGHT * px(60) + UP * px(96), RIGHT * px(92))).set_stroke(INK, width=sw(6))
    body = Ellipse(width=px(170), height=px(86), fill_color=mix(TEAL, PANEL, 0.35), fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(5)).shift(UP * px(128) + LEFT * px(6))
    tail = Polygon(LEFT * px(86) + UP * px(128), LEFT * px(140) + UP * px(170), LEFT * px(140) + UP * px(90),
                   fill_color=mix(TEAL, PANEL, 0.35), fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    eye = Circle(radius=px(8), fill_color=INK, fill_opacity=1, stroke_width=0).shift(UP * px(140) + RIGHT * px(46))
    fin = Line(UP * px(110) + RIGHT * px(20), RIGHT * px(60) + UP * px(96), stroke_color=INK, stroke_width=sw(6))
    return VGroup(wheels, frame, tail, body, eye, fin)


def fill_to(m: Mobject, a0: float, a1: float, **kw) -> UpdateFromAlphaFunc:
    """Change only a fill's opacity (no points are touched)."""
    return UpdateFromAlphaFunc(m, lambda mob, al: mob.set_fill(opacity=a0 + (a1 - a0) * al), **kw)


ZB = 20.0                                 # a card that has come forward: its layers lie this much higher
BED_SMALL = (0.66, (540, 1064))           # the bed under the crowd


# ================================================================ the scene
class HypnicJerk(KitScene):
    SHORT = "hypnic_jerk"

    # ---------------------------------------------------------------- hook: sleep is taking you, and the jolt
    def hook_frame(self) -> dict:
        """Frame 0 (the thumbnail, and where the loop lands): the title, and the sleeper at the top of the jolt."""
        ttl = two_lines(*W_TITLE, size1=76, size2=92, y1=204, y2=292)
        fam = chip(W_FAMILIAR, MINT, INK, size=34, weight=900, line=INK).rotate(-4 * DEGREES).move_to(P(904, 364))
        bed = Bed(face="surprised", z=-4)
        bed.jolt.set_value(1.0)
        bed.sit.set_value(0.22)
        bed.look = np.array([0.5, 0.4])
        bed.rebuild()
        zz = setz(jolt_line(bed, sit=0.22), -3)
        return {"ttl": ttl, "fam": fam, "win": night_window(), "bed": bed, "zz": zz, "marks": jolt_marks(),
                "zs": z_letters(Z_FLY)}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h0 = h
        bed = h["bed"]
        self.add(h["ttl"], h["fam"], h["win"], bed, h["zz"], h["marks"], h["zs"])
        self.wait(1 / config.frame_rate)
        bed.live()
        # sleep is just taking you: the body settles, the eyes shut, the slider glides from awake toward sleep
        sl = sleep_slider()
        self.play(FadeOut(VGroup(h["zz"], h["marks"], h["zs"])), bed.jolt.animate.set_value(0.0), bed.sit.animate.set_value(0.0),
                  bed.face_to("sleep", look=(0, 0), run_time=0.4), FadeIn(sl["all"]), run_time=0.4)
        zs = z_letters(Z_RISE)
        self.play_at(T.word("hook", "նոր"), sl["v"].animate(rate_func=rate_functions.ease_in_out_sine).set_value(0.85),
                     LaggedStart(*[FadeIn(z, shift=UP * px(46) + RIGHT * px(24)) for z in zs], lag_ratio=0.5), run_time=1.5)
        # with the whole body: a yellow charge runs from the chest to the feet ...
        zz = setz(jolt(bed.rp("chest"), bed.rp("feet"), n=7, amp=20), -3)
        self.play_at(T.word("hook", "ամբողջ") + 0.05, Create(zz), run_time=0.75, rate_func=linear)
        # ... and you jerk: both arms and a leg at once, the blanket jumps, the sleep is knocked away
        t_j = T.word("hook", "ցնցվում")
        self.sfx("thud", at=t_j)
        marks = jolt_marks()
        self.play_at(t_j, Transform(zz, setz(jolt_line(bed, sit=0.22), -3)), bed.jolt.animate.set_value(1.0),
                     bed.sit.animate.set_value(0.22), bed.face_to("ouch", run_time=0.15), FadeIn(marks, scale=0.7),
                     *[z.animate.move_to(P(x, y)).rotate(r) for z, (x, y, _, r) in zip(zs, Z_FLY)], run_time=0.15)
        self.play(bed.jolt.animate(rate_func=there_and_back).set_value(0.8), run_time=0.3)
        # and you wake: the eyes snap open, the slider jumps back to awake
        self.play_at(T.word("hook", "արթնանում") - 0.05, bed.face_to("surprised", look=(0.5, 0.4), run_time=0.2),
                     sl["v"].animate(rate_func=rate_functions.ease_out_back).set_value(0.0), FadeOut(zs, shift=UP * px(30)),
                     FadeOut(marks), run_time=0.2)
        self.slider = sl
        self.hook_zz = zz

    # ---------------------------------------------------------------- common: it has a name, and you are not alone
    def common(self):
        T, h = self.T, self.h0
        bed = h["bed"]
        self.play_at(T.start("common") + 0.03, FadeOut(VGroup(h["ttl"], h["fam"], self.hook_zz, self.slider["all"])),
                     bed.sit.animate.set_value(1.0), bed.jolt.animate.set_value(0.0), bed.face_to("worried", look=(-1, 0), run_time=0.4),
                     run_time=0.4)
        self.drop(self.slider["all"])
        self.play(bed.face_to("worried", look=(1, 0), run_time=0.35), run_time=0.35)
        term = lab(W_TERM, size=76, weight=900).move_to(P(540, 236))
        under = setz(jolt((380, 312), (700, 312), n=7, amp=11, width_px=8), Z_TEXT - 1)
        self.play_at(T.word("common", "հիպնիկ") - 0.1, Write(term), Create(under), run_time=0.6)
        # the bed goes small to the bottom; a loose crowd comes in over it (no count)
        spots = crowd_spots(18)
        heads = crowd_heads(spots)
        k0, a0 = 1.0, bed.base_center()
        k1, a1 = BED_SMALL[0], np.array(P(*BED_SMALL[1]))

        def shrink(m, a):
            m.place(k0 + (k1 - k0) * a, a0 + (a1 - a0) * a)

        self.play_at(T.word("common", "մենակ") - 0.3, UpdateFromAlphaFunc(bed, shrink), bed.sit.animate.set_value(0.8),
                     bed.face_to("flat", look=(0.3, 1), run_time=0.5), FadeOut(h["win"]), run_time=0.5)
        self.play(LaggedStart(*[FadeIn(hd, scale=0.3) for hd in heads], lag_ratio=0.06), run_time=0.8)
        # very common: small zigzags flash over many of them, in a wave from the left
        src = src_line(SRC_COMMON, size=24)
        many = sorted([i for i in range(18) if i % 3 != 1], key=lambda i: spots[i][0])
        flashes = []
        for i in many:
            x, y, s = spots[i]
            z = setz(jolt((x - s * 0.42, y - s * 0.72), (x + s * 0.42, y - s * 0.72), n=5, amp=9, width_px=7), 6)
            flashes.append(Succession(Create(z, run_time=0.14), FadeOut(z, run_time=0.3)))
        self.play_at(T.word("common", "շատ") - 0.05, LaggedStart(*flashes, lag_ratio=0.16),
                     LaggedStart(*[heads[i].face_to("surprised", run_time=0.3) for i in many], lag_ratio=0.16), FadeIn(src),
                     bed.face_to("smile", look=(0.3, 1), run_time=1.35), run_time=1.35)
        # at every age: a child's bow, grey hair and glasses, a beard
        kid, old, man_ = heads[2], heads[9], heads[14]
        old.hair_color = FAINT
        extras = VGroup(bow_m(spots[2][2] * 0.5).move_to(kid.get_top() + DOWN * px(8) + RIGHT * px(20)),
                        glasses_m(spots[9][2] * 0.72).move_to(old.get_center() + UP * px(4)),
                        beard_m(spots[14][2] * 0.84, heads[14].hair_color).move_to(man_.get_center() + DOWN * px(spots[14][2] * 0.3)))
        setz(extras, 5)
        self.play_at(T.word("common", "բոլոր") - 0.05, LaggedStart(*[FadeIn(e, scale=0.3) for e in extras], lag_ratio=0.3),
                     old.face_to("smile", run_time=0.7), run_time=0.8)
        crowd = VGroup(*heads, extras)
        self.common_bits = [term, under, src, crowd, bed]

    # ---------------------------------------------------------------- what: muscles let go, a short signal, a jerk
    def what(self):
        T = self.T
        path = slope_path()
        line = path.copy().set_stroke(TEAL, width=sw(15)).set_z_index(-6)
        line.cap_style = CapStyleType.ROUND
        l_awake = lab(W_AWAKE, size=36, weight=900).move_to(P(176, 546))
        l_sleep = lab(W_ASLEEP, size=36, color=TEAL, weight=900).move_to(P(706, 904))
        # the sleeper rides the slope like a sledge: the whole person on a pad with runners
        sled = Bed(frame=False, head_k=1.5, z=-4)
        pos = ValueTracker(0.1)
        hop = ValueTracker(0.0)

        def ride(m, dt):
            m.t += dt
            m.place(0.27, path.point_from_proportion(pos.get_value()) + UP * px(36 + hop.get_value()))

        ride(sled, 0.0)
        body = BodyFig(z=-5)
        body.add_updater(lambda m: m.rebuild())
        src = src_line(SRC_WHAT, size=24)
        old = self.common_bits
        old[-1].clear_updaters()
        self.play_at(T.start("what") + 0.03, FadeOut(VGroup(*old)), run_time=0.4)
        self.drop(*old)
        self.play(Create(line), FadeIn(l_awake), FadeIn(sled, scale=0.4), run_time=0.6)
        sled.add_updater(ride)
        self.play(FadeIn(l_sleep), FadeIn(body, shift=UP * px(30)), FadeIn(src), run_time=0.4)
        # falling asleep, the muscles let go little by little: the sledge glides, the body's teal drains
        self.play_at(T.word("what", "մկաններդ") - 0.1, pos.animate.set_value(0.36), body.tone.animate.set_value(0.45),
                     run_time=1.9, rate_func=rate_functions.ease_in_out_sine)
        # just at the passage from waking to sleep
        band = VGroup(DashedLine(P(290, 420), P(290, 620), dash_length=px(12), stroke_color=DIM, stroke_width=sw(5)),
                      DashedLine(P(420, 420), P(420, 620), dash_length=px(12), stroke_color=DIM, stroke_width=sw(5)),
                      rrect(290, 420, 420, 620, YELLOW, None, radius_px=0, opacity=0.18)).set_z_index(-7)
        l_pass = lab(W_PASS, size=34, weight=900).move_to(P(356, 392))
        self.play_at(T.word("what", "արթնությունից") - 0.1, FadeIn(band), FadeIn(l_pass, shift=DOWN * px(12)), run_time=0.4)
        self.play_at(T.word("what", "անցնելու") - 0.1, pos.animate.set_value(0.47), run_time=0.7)
        # a short signal reaches them: a spark in the head (where in it, the picture does not say), down into the limbs
        haze = Circle(radius=px(BODY_H * 0.085), fill_color=DIM, fill_opacity=0.0, stroke_width=0).move_to(body.head_c).set_z_index(-4.6)
        spark = Circle(radius=px(13), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            body.head_c).set_z_index(-4.4)
        self.play_at(T.word("what", "կարճ") - 0.15, fill_to(haze, 0.0, 0.55), FadeIn(spark, scale=0.2), run_time=0.3)
        rays = setz(body.spark_lines(), -4.5)
        self.play_at(T.word("what", "ազդանշան") + 0.1, LaggedStart(Create(rays[0]), AnimationGroup(*[Create(r) for r in rays[1:]]),
                                                                  lag_ratio=0.5), run_time=0.3)
        # and they contract: the limbs snap wide and back; the sleeper on the sledge jerks, hops and lands higher, awake
        self.sfx("thud", at=T.word("what", "կծկվում"))
        self.play_at(T.word("what", "կծկվում"), body.snap.animate(rate_func=there_and_back).set_value(1.0),
                     body.flash.animate(rate_func=there_and_back).set_value(1.0), FadeOut(rays), FadeOut(spark),
                     sled.jolt.animate(rate_func=there_and_back).set_value(1.0),
                     hop.animate(rate_func=there_and_back).set_value(56.0), pos.animate.set_value(0.38), run_time=0.5)
        sled.set_face("surprised")
        self.play(body.tone.animate.set_value(0.8), run_time=0.5)
        # it can also be in one part of the body only, and it does not always wake you
        small = BodyFig(feet=(214, 900), height=250, only="leg", z=-5)
        small.add_updater(lambda m: m.rebuild())
        self.at(T.word("what", "Ցնցումը") - 0.1)
        sled.clear_updaters()
        self.play(FadeOut(VGroup(line, l_awake, l_sleep, band, l_pass, haze)), FadeOut(sled), run_time=0.4)
        self.drop(sled)
        self.play(FadeIn(small, shift=UP * px(30)), run_time=0.35)
        self.play_at(T.word("what", "միայն") - 0.05, small.snap.animate(rate_func=there_and_back).set_value(1.0),
                     small.flash.animate(rate_func=there_and_back).set_value(1.0), run_time=0.45)
        self.play(small.snap.animate(rate_func=there_and_back).set_value(0.8),
                  small.flash.animate(rate_func=there_and_back).set_value(1.0), run_time=0.4)
        # ... the sleeper sleeps on: a small jerk of the leg under the blanket, the eyes stay shut
        dozer = Bed(frame=False, head_k=1.3, z=-4).place(0.36, P(520, 846))
        zzz = lab(W_ZZZ, size=40, color=DIM, weight=850).move_to(P(488, 728))
        self.play_at(T.word("what", "միշտ") - 0.1, FadeIn(dozer, shift=UP * px(20)), run_time=0.35)
        dozer.live()
        self.play_at(T.word("what", "արթնացնում") - 0.1, FadeIn(zzz, shift=UP * px(20)),
                     dozer.jolt.animate(rate_func=there_and_back).set_value(0.3), run_time=0.4)
        self.play(zzz.animate(rate_func=there_and_back).shift(UP * px(16)), run_time=0.5)
        # sometimes: a feeling of falling, a flash of light, a loud noise
        some = chip(W_SOMETIMES, MINT, INK, size=38, weight=900, line=INK).rotate(-4 * DEGREES).move_to(P(170, 474))
        self.play_at(T.word("what", "Երբեմն") - 0.05, FadeIn(some, shift=DOWN * px(30), scale=1.4), run_time=0.35)

        def bubble(x, fill=PANEL):
            return Circle(radius=px(72), fill_color=fill, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(x, 478))

        b1 = bubble(384)
        tiny = faller(108)
        tiny.z = 0.0
        tiny.rot = -0.5
        tiny.place(P(370, 520))
        g1 = setz(VGroup(b1, tiny), 3)
        b2 = bubble(546, INK)
        star = Star(n=8, outer_radius=px(52), inner_radius=px(19), fill_color=PANEL, fill_opacity=1, stroke_color=YELLOW,
                    stroke_width=sw(5)).move_to(b2)
        g2 = setz(VGroup(b2, star), 3)
        b3 = bubble(708)
        bang = Star(n=10, outer_radius=px(42), inner_radius=px(24), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(5)).move_to(b3.get_center() + LEFT * px(14))
        arcs = VGroup(*[Arc(radius=px(r), start_angle=-0.7, angle=1.4, stroke_color=INK, stroke_width=sw(5)).move_arc_center_to(
            b3.get_center() + LEFT * px(14)) for r in (50, 60)])
        g3 = setz(VGroup(b3, bang, arcs), 3)
        self.play_at(T.word("what", "ընկնելու") - 0.1, FadeIn(g1, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("what", "լույսի") - 0.1, FadeIn(g2, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(star.animate(rate_func=there_and_back).scale(1.25), run_time=0.4)
        self.play_at(T.word("what", "բարձր") - 0.1, FadeIn(g3, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(bang.animate(rate_func=there_and_back).scale(1.25), run_time=0.35)
        body.clear_updaters()
        small.clear_updaters()
        dozer.clear_updaters()
        self.what_bits = [body, small, dozer, zzz, some, g1, g2, g3, src]

    # ---------------------------------------------------------------- why: we do not know; three explanations
    def why(self):
        T = self.T
        q = lab("?", size=330, color=PINK, weight=900).move_to(P(540, 660))
        self.play_at(T.word("why", "Ինչո՞ւ") + 0.02, FadeOut(VGroup(*self.what_bits)), FadeIn(q, scale=0.2), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        self.drop(*self.what_bits)
        self.play_at(T.word("why", "Ազնիվ"), q.animate(rate_func=there_and_back).scale(1.08), run_time=0.6)
        backs = [setz(card_back(i), -5) for i in range(3)]
        for i, b in enumerate(backs):
            b.shift(DOWN * px(760)).rotate((i - 1) * 0.3)
        self.play_at(T.word("why", "չգիտենք") - 0.3, q.animate.scale(0.36).move_to(P(540, 432)),
                     LaggedStart(*[b.animate(rate_func=rate_functions.ease_out_back).shift(UP * px(760)).rotate(-(i - 1) * 0.3)
                                   for i, b in enumerate(backs)], lag_ratio=0.18), run_time=0.7, sfx="swish", sfx_when="mid")
        three = lab(W_THREE, size=80, weight=900).move_to(P(540, 252))
        brush = brush_stroke(three.width + px(70), three.height * 0.8, MINT).move_to(three.get_center() + DOWN * px(10))
        brush.set_z_index(Z_TEXT - 1)
        self.play_at(T.word("why", "երեք") - 0.1, FadeIn(brush, scale=0.6), Write(three), FadeOut(q), run_time=0.5)
        frames = [setz(card_frame(i, CARD_X[i] - CARD_W / 2, CARD_Y - CARD_H / 2, CARD_X[i] + CARD_W / 2, CARD_Y + CARD_H / 2), -5.5)
                  for i in range(3)]
        self.play_at(T.word("why", "հավասարազոր") - 0.1, LaggedStart(*[FadeIn(f, scale=1.12) for f in frames], lag_ratio=0.35),
                     run_time=0.9)
        self.play(LaggedStart(*[Wiggle(VGroup(b, f), scale_value=1.03, rotation_angle=0.008 * TAU, n_wiggles=2)
                                for b, f in zip(backs, frames)], lag_ratio=0.2), run_time=0.4)
        self.cards = {"backs": backs, "frames": frames, "faces": [None, None, None], "chips": [None, None, None]}
        self.three = VGroup(brush, three)

    def flip(self, i: int, t: float, run: float = 0.4):
        """Turn card i face up (its back squeezes shut, its face opens)."""
        k = self.cards
        face = setz(card_face(i), -5)
        k["faces"][i] = face
        face.stretch(0.02, 0)
        self.play_at(t, k["backs"][i].animate(rate_func=rate_functions.ease_in_quad).stretch(0.02, 0), run_time=run / 2)
        self.drop(k["backs"][i])
        self.add(face)
        self.play(face.animate(rate_func=rate_functions.ease_out_quad).stretch(50.0, 0), run_time=run / 2)

    def shown(self) -> list:
        """What stands on the table of cards right now."""
        k = self.cards
        out = [*k["frames"], self.three]
        for i in range(3):
            out.append(k["faces"][i] if k["faces"][i] is not None else k["backs"][i])
            if k["chips"][i] is not None:
                out.append(k["chips"][i])
        return out

    def put_chip(self, i: int) -> VGroup:
        c = setz(card_chip(i).move_to(P(CARD_X[i], CARD_Y - CARD_H / 2 + 6)), -4.8)
        self.cards["chips"][i] = c
        return c

    # ---------------------------------------------------------------- tree: the prettiest, and untested
    def tree(self):
        T = self.T
        self.flip(0, T.word("tree", "Առաջինն") + 0.02)
        n = night_set()
        tip, hold, hug, awake, tone = (ValueTracker(v) for v in (0.0, 1.0, 0.0, 0.0, 1.0))
        ape = always_redraw(lambda: setz(ape_m(tip.get_value(), hold.get_value(), hug.get_value(), awake.get_value(),
                                               tone.get_value()), -5))
        ill = tag(W_ILLUSTR, size=26).move_to(P(884, 1130))
        src = src_line(SRC_TREE, size=24)
        table = self.shown()

        def swap():
            self.remove(*[m for g in table for m in g.get_family()])
            self.add(n["sky"], n["back"], n["tree"], n["branch"], ape, ill, src)

        self.cut(T.word("tree", "ամենագեղեցիկն") - 0.05, swap, focus=P(CARD_X[0], CARD_Y), zoom=2.6, what="into card 1")
        unt = chip(W_UNTESTED, MINT, INK, size=34, weight=900, line=INK).rotate(-4 * DEGREES).move_to(P(820, 452))
        self.play_at(T.word("tree", "ստուգված") - 0.1, FadeIn(unt, shift=DOWN * px(36), scale=1.4), run_time=0.4)
        # our distant ancestors slept in trees
        zzz = lab(W_ZZZ, size=40, color=BG, weight=850).move_to(P(SEAT[0] + 104, SEAT[1] - 290))
        self.play_at(T.word("tree", "նախնիները") - 0.1, FadeIn(zzz, shift=UP * px(24)), tip.animate(rate_func=there_and_back).set_value(0.04),
                     run_time=0.9)
        # as chimpanzees do today (the one thing here that is observed)
        nest = setz(nest_m((604, 590)), -7)
        ck = check_mark(46, TEAL, 11).move_to(P(730, 560)).set_z_index(-4)
        self.play_at(T.word("tree", "ինչպես") - 0.05, FadeIn(nest, scale=0.5), run_time=0.5)
        self.play_at(T.word("tree", "շիմպանզեները") - 0.05, Create(ck), pop(nest, 1.08), run_time=0.45)
        # muscles going slack could mean: you are falling off the branch
        self.play_at(T.word("tree", "Թուլացող") - 0.05, tone.animate.set_value(0.1), FadeOut(zzz), run_time=0.8)
        self.play_at(T.word("tree", "կարող") - 0.05, hold.animate.set_value(0.0), tip.animate.set_value(0.33), run_time=0.5)
        ghost = ape_m(1.3, 0.0, 0.0, 0.0, 0.1, alpha=0.4).shift(RIGHT * px(170) + DOWN * px(250))
        setz(ghost, -5.5)
        self.play_at(T.word("tree", "ընկնում") - 0.1, tip.animate.set_value(0.6), FadeIn(ghost, shift=DOWN * px(120)), run_time=0.6)
        # and the jolt woke them
        zz = setz(jolt((SEAT[0] - 40, SEAT[1] - 250), (SEAT[0] + 110, SEAT[1] + 30), n=6, amp=18), -3)
        self.sfx("thud", at=T.word("tree", "ցնցումն"))
        self.play_at(T.word("tree", "ցնցումն"), Create(zz, run_time=0.14), hug.animate.set_value(1.0), tip.animate.set_value(0.12),
                     awake.animate.set_value(1.0), tone.animate.set_value(1.0), FadeOut(ghost), run_time=0.2)
        self.play(FadeOut(zz), tip.animate.set_value(0.0), run_time=0.35)
        # back out to the three cards: the first lies face up now, with its chip
        chip0 = self.put_chip(0)

        def back():
            ape.clear_updaters()
            self.drop(n["sky"], n["back"], n["tree"], n["branch"], ape, ill, nest, ck, unt, src)
            self.add(*self.shown())

        self.cut(T.start("dying") - 0.74, back, zoom=0.5, settle=0.84, sfx=None, what="back to the cards")

    # ---------------------------------------------------------------- dying: a widespread claim (heart, muscles, the brain's alarm)
    def come_forward(self, i: int, t: float, parts: list, people: list):
        """Card i turns face up and its picture comes forward as a big card; the small cards wait behind a veil."""
        self.flip(i, t, run=0.3)
        v = veil(1100, 640, P(540, 720), opacity=0.86, z=5)
        big = VGroup(*parts)
        for m in parts:
            if hasattr(m, "rebuild"):
                m.z += ZB
                m.rebuild()
            else:
                for sub in m.get_family():
                    sub.set_z_index(sub.z_index + ZB, family=False)
        for p in people:
            p.z += ZB
            p.alpha = 0.0
            p.refresh()
            self.add(p)
        self.play(FadeIn(v), FadeIn(big, scale=0.4), *[p.fade_to(1.0, run_time=0.4) for p in people], run_time=0.4)
        return v

    def go_back(self, t: float, v: Mobject, parts: list, people: list, run: float = 0.4):
        self.play_at(t, FadeOut(v), FadeOut(VGroup(*parts), scale=0.4), *[p.fade_to(0.0, run_time=run) for p in people],
                     run_time=run)
        self.drop(v, *parts, *people)

    def dying(self):
        T = self.T
        c = claim_set()
        br, bed, pulse = c["brain"], c["bed"], c["pulse"]
        parts = [c["card"], c["floor"], c["room"], c["mon"], c["trace"], c["m_heart"], c["desk"], c["button"], bed, c["c_heart"]]
        src = src_line(SRC_DYING, size=24)
        if src.width > px(1040):
            raise ValueError(f"the claim's source line is {src.width * PX:.0f} px wide")
        v = self.come_forward(1, T.word("dying", "Երկրորդը") + 0.05, parts, [br])
        # from here the picture lives: the brain breathes, the sleeper breathes, the heart beats on the monitor
        br.idle()
        bed.live()
        self.add(pulse.driver)
        c["trace"].add_updater(lambda m: redraw(m, pulse.trace()))
        at_m = c["m_heart"].get_center()
        c["m_heart"].add_updater(lambda m: redraw(m, heart_m(34 * pulse.swell()).move_to(at_m)))
        c["c_heart"].add_updater(lambda m: redraw(m, heart_m(34 * pulse.swell()).move_to(bed.pt("chest"))))
        # a widespread claim: the grey tag lands on the card's corner and stays
        tagc = chip(W_CLAIM, PANEL, DIM, size=36, weight=900, line=DIM).rotate(-5 * DEGREES).move_to(P(770, 430))
        self.play_at(T.word("dying", "պնդում") - 0.25, FadeIn(tagc, shift=DOWN * px(40), scale=1.5), FadeIn(src), run_time=0.4)
        # falling asleep, the heart slows: a ring marks the two hearts, then the beats on the monitor come further apart
        rings = VGroup(*[Circle(radius=px(30), stroke_color=PINK, stroke_width=sw(6), fill_opacity=0).move_to(m.get_center())
                         for m in (c["c_heart"], c["m_heart"])]).set_z_index(-3 + ZB)
        self.play_at(T.word("dying", "սրտի") - 0.1, FadeIn(rings, scale=0.5), br.face_to("smile", look=(1, 0.3), run_time=0.25),
                     run_time=0.25)
        self.play(rings.animate.scale(1.9).set_stroke(opacity=0), run_time=0.3)
        self.drop(rings)
        self.play_at(T.word("dying", "դանդաղում") - 0.15, pulse.gap.animate.set_value(1.15),
                     br.face_to("flat", look=(1, 0.3), run_time=1.0), run_time=1.0)
        # the muscles let go: the teal drains from the pyjamas, the arm slides off the bed, the head sinks
        self.play_at(T.word("dying", "մկանները") - 0.1, bed.tone.animate.set_value(0.05), bed.limp.animate.set_value(1.0),
                     br.face_to("flat", look=(-0.2, -1), run_time=1.1), run_time=1.1, rate_func=rate_functions.ease_in_out_sine)
        # the brain takes this for dying: a question mark, then a skull, and it jumps
        qm = lab("?", size=72, color=PINK, weight=900, z=-5 + ZB).move_to(P(548, 512))
        sk = setz(skull(30), -5 + ZB).move_to(P(490, 520))
        self.play_at(T.word("dying", "ուղեղը") - 0.05, br.pose_to("think", face="worried", look=(-0.2, -1), run_time=0.4), run_time=0.4)
        self.play_at(T.word("dying", "շփոթում") - 0.05, FadeIn(qm, scale=0.3), br.face_to("worried", look=(1, -0.2), run_time=0.3),
                     run_time=0.3, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("dying", "մեռնելու") - 0.05, FadeIn(sk, scale=0.3),
                     br.pose_to("panic", face="surprised", look=(0.2, -1), run_time=0.2), run_time=0.2, sfx="pop")
        self.play(br.hop(40.0, run_time=0.3), run_time=0.3)
        # and sends a signal to wake you: it slams the yellow button, a spark runs down into the sleeper
        br.hold["r"] = c["button"][1].get_top() + DOWN * px(6)
        spark = Circle(radius=px(15), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            c["way"].get_start()).set_z_index(-3 + ZB)
        self.play_at(T.word("dying", "ազդանշան") - 0.05, br.pose_to("press", face="ouch", look=(0.3, -1), run_time=0.2),
                     c["button"][1].animate.stretch(0.6, 1, about_edge=DOWN), run_time=0.2)
        self.play(FadeIn(spark, scale=0.2), c["button"][1].animate.stretch(1 / 0.6, 1, about_edge=DOWN), run_time=0.2)
        t_go, t_hit = T.word("dying", "ուղարկում") - 0.03, T.word("dying", "արթնացնելու")
        self.play_at(t_go, MoveAlongPath(spark, c["way"]), run_time=t_hit - t_go - 0.02, rate_func=rate_functions.ease_in_quad)
        # the body jolts awake: the zigzag, both arms and a leg, the eyes open; the heart races
        zz = setz(jolt_line(bed, n=6, amp=20, width_px=10), -3 + ZB)
        self.sfx("thud", at=t_hit)
        self.play_at(t_hit, FadeOut(spark, scale=2.5), Create(zz), bed.jolt.animate.set_value(1.0), bed.limp.animate.set_value(0.0),
                     bed.tone.animate.set_value(1.0), bed.face_to("surprised", look=(0.4, 0.5), run_time=0.15),
                     pulse.gap.animate.set_value(0.3), run_time=0.15)
        br.hold["r"] = None
        self.play(br.pose_to("stand", face="smile", look=(-0.2, -1), run_time=0.35), FadeOut(VGroup(sk, qm)), FadeOut(zz),
                  bed.jolt.animate.set_value(0.3), bed.sit.animate.set_value(0.3), run_time=0.35)
        self.claim = {"v": v, "parts": parts + [tagc, src], "people": [br], "set": c}

    # ---------------------------------------------------------------- handover: an unstable moment (a model)
    def handover(self):
        T = self.T
        cl = self.claim
        chip1 = self.put_chip(1)
        self.at(T.word("handover", "Երրորդն") - 0.02)
        for m in (cl["set"]["bed"], cl["set"]["trace"], cl["set"]["m_heart"], cl["set"]["c_heart"]):
            m.clear_updaters()   # a drawing that redraws itself every frame would not fade
        self.remove(cl["set"]["pulse"].driver)
        self.go_back(self.now, cl["v"], cl["parts"], cl["people"], run=0.35)
        self.add(chip1)
        m = model_set()
        bed = m["bed"]
        parts = [m["card"], m["lamps"], m["l_wake"], m["l_sleep"], m["desk"], m["cable"], bed]
        src = src_line(SRC_HANDOVER, size=24)
        v = self.come_forward(2, self.now + 0.02, parts, [])
        bed.live()
        self.play(FadeIn(src), run_time=0.3)
        mod = chip(W_MODEL, MINT, INK, size=36, weight=900, line=INK).rotate(-5 * DEGREES).move_to(P(770, 452))
        self.play_at(T.word("handover", "բժշկական") - 0.1, FadeIn(mod, shift=DOWN * px(40), scale=1.5), run_time=0.4)
        # the passage from waking to sleep is an unstable moment: the lamps cross-fade and flicker
        lv = m["lv"]

        def cross(mob, a):
            win = np.exp(-((a - 0.55) / 0.13) ** 2)
            fl = 0.3 * win * np.sin(a * 90.0)
            lv["y"].set_value(float(np.clip(1.0 - 0.7 * a + fl, 0.05, 1.0)))
            lv["t"].set_value(float(np.clip(0.75 * a - fl, 0.0, 1.0)))

        t0 = T.word("handover", "Արթնությունից")
        self.play_at(t0, UpdateFromAlphaFunc(m["l_wake"], cross, rate_func=linear), run_time=T.word("handover", "ենթադրվում") - t0)
        # a chance signal reaches the muscles: a spark appears by itself on the cable and runs down to the bed
        spark = Circle(radius=px(14), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            m["cable"].get_start()).set_z_index(-3 + ZB)
        halo = Circle(radius=px(30), stroke_color=YELLOW, stroke_width=sw(6), fill_opacity=0).move_to(spark).set_z_index(-3 + ZB)
        self.play_at(T.word("handover", "պատահական") - 0.05, FadeIn(spark, scale=0.2), FadeIn(halo, scale=0.2), run_time=0.3)
        self.play(halo.animate.scale(1.8).set_opacity(0), run_time=0.3)
        t_hit = T.word("handover", "հասնում")
        self.play_at(t_hit - 0.4, MoveAlongPath(spark, m["cable"]), run_time=0.4, rate_func=rate_functions.ease_in_quad)
        self.sfx("thud", at=t_hit)
        self.play(FadeOut(spark, scale=2.5), bed.jolt.animate.set_value(1.0), run_time=0.15)
        bed.set_face("surprised")
        # this too is unproven: the three stand side by side, each with its own frame and chip; the cause is not known
        chip2 = self.put_chip(2)
        self.at(T.word("handover", "Սա") - 0.05)
        bed.clear_updaters()   # a drawing that redraws itself every frame would not fade
        self.go_back(self.now, v, parts + [mod, src, halo], [], run=0.3)
        self.add(chip2)
        self.play(LaggedStart(*[pop(c, 1.15) for c in self.cards["chips"]], lag_ratio=0.2), run_time=0.3)
        band = VGroup(rrect(56, 922, 1024, 1004, MINT, INK, radius_px=30),
                      label(W_CAUSE, size=46, weight=900).move_to(P(540, 963))).set_z_index(Z_TEXT - 2)
        setz(band[1], Z_TEXT)
        q = lab("?", size=120, color=PINK, weight=900).move_to(P(540, 420))
        self.play_at(T.word("handover", "ապացուցված") - 0.05, FadeIn(band, shift=UP * px(40)), run_time=0.4, sfx="ding",
                     sfx_when="end")
        self.play(FadeIn(q, scale=0.3), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.band, self.q = band, q

    # ---------------------------------------------------------------- known: what doctors have noticed
    def known(self):
        T = self.T
        k = self.cards
        table = VGroup(*[m for i in range(3) for m in (k["frames"][i], k["faces"][i], k["chips"][i])])
        cb = clipboard_set()
        src = src_line(SRC_KNOWN)
        self.play_at(T.start("known") + 0.03, table.animate.scale(0.34).move_to(P(540, 262)),
                     FadeOut(VGroup(self.three, self.band, self.q)), FadeIn(VGroup(cb["board"], cb["clip"]), shift=UP * px(40)),
                     run_time=0.55)
        self.play_at(T.word("known", "նկատել") - 0.1, FadeIn(cb["brush"], scale=0.6), Write(cb["head"]), FadeIn(src), run_time=0.5)
        self.play_at(T.word("known", "Որոշ") - 0.05, Write(cb["note"]), run_time=0.45)
        # three reported links, side by side and equal (no meter, no sum)
        for word, i in (("սուրճից", 0), ("սթրեսից", 1), ("ծանր", 2)):
            self.play_at(T.word("known", word) - 0.15, FadeIn(cb["icons"][i], scale=0.4), FadeIn(cb["names"][i], shift=UP * px(12)),
                         run_time=0.35, rate_func=rate_functions.ease_out_back)
        # ordinary jerks are harmless: the bed in the strip, the sleeper asleep
        bed = Bed(face="sleep", z=-4).place(0.46, P(290, 1070))
        ck = check_mark(52, TEAL, 12).move_to(P(548, 1040)).set_z_index(Z_TEXT)
        fine = lab(W_HARMLESS, size=38, color=TEAL, weight=900)
        fine.next_to(ck, RIGHT, buff=px(20))
        if fine.get_right()[0] > P(1050, 0)[0]:
            raise ValueError("the 'usually harmless' line runs off the frame")
        self.play_at(T.word("known", "Սովորական") - 0.1, FadeIn(bed, shift=UP * px(30)), run_time=0.4)
        bed.live()
        self.play_at(T.word("known", "անվնաս") - 0.1, Create(ck), FadeIn(fine, shift=LEFT * px(16)), run_time=0.4)
        # but if they disturb your sleep: three jolts in a row, a clock that runs from eleven to two
        clock = Clock(radius_px=52, minutes=660.0)
        clock.move_to(P(566, 1112))
        setz(clock, -3)
        self.play_at(T.word("known", "խանգարում") - 0.15, FadeOut(VGroup(ck, fine)), FadeIn(clock, scale=0.5), run_time=0.25)
        for n in range(3):
            self.play(bed.jolt.animate(rate_func=there_and_back).set_value(1.0), clock.minutes.animate.set_value(720.0 + 60.0 * n),
                      run_time=0.3)
            if n == 0:
                bed.face, bed.look = dict(FACES["surprised"]), np.array([0.5, 0.5])
        # are unusual
        odd = VGroup()
        pts = [P(690 + 26 * i + 18 * np.sin(i * 2.1), 1060 + 34 * np.cos(i * 1.3) * (1 if i % 2 else -1)) for i in range(9)]
        for col, w in ((INK, 16), (YELLOW, 9)):
            m = VMobject(stroke_color=col, stroke_width=sw(w))
            m.set_points_smoothly(pts)
            m.cap_style = CapStyleType.ROUND
            odd.add(m)
        setz(odd, -3)
        oq = lab("?", size=80, color=PINK, weight=900).move_to(P(946, 1050))
        self.play_at(T.word("known", "անսովոր") - 0.05, Create(odd), FadeIn(oq, scale=0.3), run_time=0.4)
        # or worry you
        self.play_at(T.word("known", "անհանգստացնում") - 0.05, bed.face_to("worried", look=(1, 0.4), run_time=0.4),
                     bed.sit.animate.set_value(0.6), run_time=0.4)
        # it is worth asking a doctor
        doc = doctor_m()
        doc.place(P(1190, 900))
        self.add(doc)
        self.play_at(T.word("known", "արժե") - 0.1, doc.walk_to(P(962, 900), steps=3, run_time=0.6), run_time=0.6)
        self.play(doc.pose_to("point_left", face="talk", run_time=0.35), run_time=0.35)
        doc.idle(blink=True)
        clock.big.clear_updaters()
        clock.small.clear_updaters()
        self.known_bits = [cb["board"], cb["clip"], cb["brush"], cb["head"], cb["note"], *cb["icons"], *cb["names"], src, bed, clock,
                           odd, oq, doc]
        self.mini_table = table

    # ---------------------------------------------------------------- the pointer to the long video
    def long_pointer(self):
        T = self.T
        Z = 10
        frame = (110, 404, 970, 900)

        def card_bg(z):
            return rrect(*frame, PANEL, INK, radius_px=40).set_z_index(z)

        # card 1: why dreams are so strange (a fish rides a bicycle past a school desk)
        c1 = card_bg(Z)
        bub = setz(thought_bubble(164, 440, 916, 800, tail=[(236, 838, 16), (204, 868, 10)]), Z + 1)
        fish = setz(fish_on_bike(), Z + 2).scale(0.92).move_to(P(410, 642))
        desk = setz(VGroup(rrect(650, 650, 850, 676, WOOD, INK, line_px=5, radius_px=8),
                           rrect(670, 676, 690, 760, WOOD, INK, line_px=4, radius_px=5),
                           rrect(810, 676, 830, 760, WOOD, INK, line_px=4, radius_px=5),
                           rrect(700, 622, 790, 650, PANEL, INK, line_px=4, radius_px=4)), Z + 2)
        old = self.known_bits
        for m in old:
            m.clear_updaters()
        self.play_at(T.word("long_pointer", "երազներն") - 0.3, FadeIn(VGroup(c1, bub), shift=LEFT * px(160)),
                     FadeOut(self.mini_table, shift=UP * px(40)), FadeOut(VGroup(*old[:-1])), old[-1].fade_to(0.0, run_time=0.35),
                     run_time=0.35)
        self.drop(*old)
        fish2, desk2 = fish, desk   # the pieces drift in from two corners, like shuffled photographs
        self.play(FadeIn(fish2, shift=RIGHT * px(260) + DOWN * px(150)), FadeIn(desk2, shift=LEFT * px(220) + UP * px(120)),
                  run_time=0.5)
        self.play_at(T.word("long_pointer", "տարօրինակ") - 0.1, fish2.animate.shift(RIGHT * px(130)), Rotate(fish2[0][0], -TAU),
                     Rotate(fish2[0][1], -TAU), run_time=0.6)
        mini1 = VGroup(c1, bub, fish2, desk2)
        # card 2: why we sleep at all (six signs around a bed turn over, and show another question mark)
        c2 = card_bg(Z + 4)
        bed = Bed(face="sleep", z=Z + 5).place(0.5, P(540, 668))
        signs = VGroup()
        for i in range(6):
            x, y = 250 + 290 * (i % 3), (500 if i < 3 else 824)
            signs.add(setz(VGroup(rrect(x - 52, y - 44, x + 52, y + 44, PANEL, INK, line_px=5, radius_px=14),
                                  label("?", size=64, color=DIM, weight=900).move_to(P(x, y))), Z + 5))
        self.play_at(T.word("long_pointer", "ինչու", 1) - 0.2, mini1.animate.scale(0.42).move_to(P(290, 290)),
                     FadeIn(VGroup(c2, signs), shift=LEFT * px(160)), FadeIn(bed, shift=LEFT * px(160)), run_time=0.35)
        def turn(sg):
            start = sg.copy()

            def upd(m, a):
                m.become(start.copy().stretch(max(0.05, abs(np.cos(PI * a))), 0))
                if a > 0.5:
                    m[1].set_fill(PINK)
                m.set_z_index(Z + 5)

            return UpdateFromAlphaFunc(sg, upd)

        self.play_at(T.word("long_pointer", "ինչի") - 0.15, LaggedStart(*[turn(sg) for sg in signs], lag_ratio=0.4),
                     run_time=1.1)
        mini2 = VGroup(c2, signs, bed)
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
        bed = h["bed"]
        bed.jolt.set_value(0.0)
        bed.sit.set_value(0.0)
        bed.set_face("sleep")
        sl = sleep_slider()
        sl["v"].set_value(0.2)
        self.play_at(T.start("takeaway") + 0.02, pill.animate.shift(RIGHT * px(700) + UP * px(420)).set_opacity(0),
                     FadeOut(m1, shift=UP * px(60)), FadeOut(m2, shift=UP * px(60)), FadeIn(bed), FadeIn(h["win"]),
                     FadeIn(sl["all"]), run_time=0.45)
        self.drop(pill)
        bed.live()
        # tonight too you may "fall": the feeling of falling, in a bubble over the head; then the jolt once more
        bub = setz(thought_bubble(400, 440, 640, 690, tail=[(372, 722, 16), (326, 754, 10)]), 2)
        tiny = faller(190)
        tiny.z = 3.0
        tiny.rot = 0.3
        tiny.place(P(506, 636))
        tiny.alpha = 0.0
        tiny.refresh()
        self.add(tiny)
        self.play_at(T.word("takeaway", "գուցե") - 0.3, sl["v"].animate.set_value(0.85), run_time=0.3)
        self.play_at(T.word("takeaway", "ընկնես") - 0.2, FadeIn(bub, scale=0.4), tiny.fade_to(1.0, run_time=0.3), run_time=0.3)
        self.play(tiny.turn_to(-0.5, P(520, 650), run_time=0.3, rate_func=rate_functions.ease_in_quad), run_time=0.3)
        zz = setz(jolt_line(bed, sit=0.22), -3)
        self.play(Create(zz, run_time=0.14), bed.jolt.animate.set_value(1.0), bed.sit.animate.set_value(0.22),
                  FadeOut(bub, scale=1.3), tiny.fade_to(0.0, run_time=0.15), run_time=0.15)
        self.drop(tiny)
        bed.face, bed.look = dict(FACES["surprised"]), np.array([0.5, 0.4])
        # do not be afraid: the face after it is a smile, a hand waves it off
        self.play_at(T.word("takeaway", "Մի") - 0.1, FadeOut(zz), bed.face_to("grin", look=(0.4, 0.6), run_time=0.3),
                     bed.jolt.animate.set_value(0.5), bed.sit.animate.set_value(0.1), run_time=0.3)
        self.play(bed.jolt.animate(rate_func=there_and_back).set_value(0.85), run_time=0.25)
        self.play(bed.jolt.animate.set_value(0.0), bed.sit.animate.set_value(0.0), bed.face_to("smile", look=(0, 0), run_time=0.25),
                  run_time=0.25)
        # falling asleep, very many people jerk: the loose crowd again, small (still no count)
        rng = np.random.default_rng(509)
        spots = [(466 + 88 * (i % 5) + rng.uniform(-14, 14) + (30 if (i // 5) % 2 else 0), 452 + 88 * (i // 5) + rng.uniform(-10, 10),
                  rng.uniform(62, 74)) for i in range(15)]
        heads = crowd_heads(spots)
        end = two_lines(*W_END, size1=60, size2=72, y1=206, y2=290, fit=1000)
        self.play_at(T.word("takeaway", "քնելիս") - 0.1, LaggedStart(*[FadeIn(hd, scale=0.3) for hd in heads], lag_ratio=0.05),
                     run_time=0.5)
        flashes = []
        for i in sorted([i for i in range(15) if i % 3 != 1], key=lambda i: spots[i][0]):
            x, y, s = spots[i]
            z = setz(jolt((x - s * 0.42, y - s * 0.74), (x + s * 0.42, y - s * 0.74), n=5, amp=7, width_px=6), 6)
            flashes.append(Succession(Create(z, run_time=0.12), FadeOut(z, run_time=0.25)))
        self.play_at(T.word("takeaway", "ցնցվում") - 0.05, LaggedStart(*flashes, lag_ratio=0.12), run_time=0.55)
        self.play_at(T.word("takeaway", "շատ-շատերը") - 0.05, FadeIn(end[0], shift=DOWN * px(16)), run_time=0.35)
        # and why, we do not know yet: the three cards, small, under the crowd
        minis = VGroup()
        for i in range(3):
            x0, y0 = 546 + 126 * i, 760
            mini = VGroup(card_frame(i, CARD_X[i] - CARD_W / 2, CARD_Y - CARD_H / 2, CARD_X[i] + CARD_W / 2, CARD_Y + CARD_H / 2),
                          card_face(i)).scale(0.3).move_to(P(x0, y0))
            minis.add(mini)
        why = chip(W_CAUSE, MINT, INK, size=28, weight=900, line=INK, pad=(14, 9), radius=16).move_to(P(672, 852))
        setz(minis, 2)
        self.play_at(T.word("takeaway", "Իսկ") - 0.1, LaggedStart(*[FadeIn(m, shift=UP * px(20)) for m in minis], lag_ratio=0.2),
                     run_time=0.5)
        self.play_at(T.word("takeaway", "դեռ") - 0.1, FadeIn(why, scale=0.6), FadeIn(end[1], scale=0.6), FadeIn(end[2]),
                     run_time=0.35)
        # the sleeper pulls the blanket up and settles
        self.play(bed.pull.animate.set_value(1.0), bed.face_to("sleep", run_time=0.4), sl["v"].animate.set_value(1.0), run_time=0.4)
        # back to the first frame for the loop, while Remotion plays the end card over it
        first = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(end, why, minis, *heads, sl["all"])),
                     FadeIn(VGroup(first["ttl"], first["fam"], first["zz"], first["marks"], first["zs"])),
                     bed.pull.animate.set_value(0.0), bed.jolt.animate.set_value(1.0), bed.sit.animate.set_value(0.22),
                     bed.face_to("surprised", look=(0.5, 0.4), run_time=0.8), run_time=0.8)

    BEATS = ["hook", "common", "what", "why", "tree", "dying", "handover", "known", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
