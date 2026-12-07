"""Sleep paralysis Short (03_shorts/sleep_paralysis): the picture, timed from sleep_paralysis/build/timeline.json
(DECISIONS #42, #44). Third of five Shorts from chapter 1 of "The Idiot Brain".

One bedroom and one sleeper carry the video. The room (Room) and the sleeper (Sleeper) are drawn here from a few numbers
(light, scale; eyelids, pupils, the lamp of consciousness, muscle tone, sitting up, ...), so every change is a blend of
those numbers and not a swap of pictures. The khipilik (imp) and the shadow are our own drawings, tagged «նկարազարդում»;
the one photograph is Fuseli's painting "The Nightmare" (1781, public domain, sleep_paralysis/assets/credits.json).
Facts and their checks: sleep_paralysis/FACTS.md and PLAN.md.

Colours (one meaning each): yellow = awake, conscious (the lamp on the head, the consciousness track) and the
highlighter; teal = muscles on; grey = muscles off (the body, the padlocks, the track); pink = fear and the presence
(the shadow's eyes, the mist, the heartbeat, the band of the paralysis, the students' bar). The ink card is the night,
the white card of the doctor beat the morning.

Camera: pushes onto the bed for the acting moments; a cream strip that follows the camera keeps the caption band
(screen y 1184 and below) empty at any zoom.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py sleep_paralysis-preview -- uv run manim --disable_caching -o sleep_paralysis_preview scenes/sleep_paralysis.py SleepParalysis
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py sleep_paralysis-final -- uv run manim --disable_caching -o sleep_paralysis scenes/sleep_paralysis.py SleepParalysis
Runtime (measured 2026-12-07, one core): the 30 fps preview about 10.5 min, a 15 fps try about 5.5 min; plus the wait for the lock.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import Head, Person  # noqa: E402

RUNTIME = "540x960 preview at 30 fps with the voice: about 10.5 min on the laptop (2026-12-07); 15 fps try: about 5.5 min"
ASSETS = SHORTS / "sleep_paralysis" / "assets"
ICONS = ASSETS / "openmoji"
PAINTING = ASSETS / "nightmare_fuseli_crop.jpg"
SRC_Y = 352
BAND_TOP = 1184  # the caption band starts here (screen px); nothing may show below it


def mix(a, b, t: float) -> ManimColor:
    return interpolate_color(ManimColor(a), ManimColor(b), float(np.clip(t, 0.0, 1.0)))


WALL_N = mix(INK, DIM, 0.2)  # the wall at night: a little lighter than ink, so ink outlines and the shadow show
SHADE = mix(INK, "#000000", 0.5)  # the shadow figure: denser than the night wall
WOOD_N, WOOD_D = mix(INK, DIM, 0.5), mix(FAINT, DIM, 0.3)
GREY_OFF = mix(FAINT, DIM, 0.5)  # muscles off


# ---------------------------------------------------------------- small helpers
def pill(text: str, fill, ink=INK, size: float = 30, weight: int = 750, line=None, pad: tuple = (36, 26)) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(pad[0]), height=t.height + px(pad[1]), corner_radius=px(20),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def source(text: str) -> VGroup:
    return label(text, size=26, color=DIM, weight=650).move_to(P(540, SRC_Y))


def pop(m: Mobject, k: float = 1.1):
    return m.animate(rate_func=there_and_back).scale(k)


def remember(g: Mobject) -> Mobject:
    """Store every part's opacities, so set_alpha() can fade the whole group and bring it back exactly."""
    for sub in g.family_members_with_points():
        sub.base_alpha = (sub.get_fill_opacity(), sub.get_stroke_opacity())
    return g


def set_alpha(g: Mobject, a: float) -> Mobject:
    for sub in g.family_members_with_points():
        f, st = getattr(sub, "base_alpha", (sub.get_fill_opacity(), sub.get_stroke_opacity()))
        sub.set_fill(opacity=f * a)
        sub.set_stroke(opacity=st * a)
    return g


def fade_to(g: Mobject, a0: float, a1: float, **kw) -> UpdateFromAlphaFunc:
    """Fade a remembered group between two alphas (keeps stroke-only parts stroke-only)."""
    return UpdateFromAlphaFunc(g, lambda m, t: set_alpha(m, a0 + (a1 - a0) * t), **kw)


def limb(points, color, width: float, line: float = 5.0, outline=INK, alpha: float = 1.0) -> VGroup:
    """A thick rounded line with an ink outline (widths in Manim stroke units already scaled by the caller)."""
    out = VMobject(stroke_color=outline, stroke_width=width + 2 * line, stroke_opacity=alpha)
    fill = VMobject(stroke_color=color, stroke_width=width, stroke_opacity=alpha)
    for m in (out, fill):
        m.set_points_as_corners(points)
        m.joint_type = LineJointType.ROUND
        m.cap_style = CapStyleType.ROUND
    return VGroup(out, fill)


def stroke_path(points, color, width: float, alpha: float = 1.0, smooth: bool = False) -> VMobject:
    m = VMobject(stroke_color=color, stroke_width=width, stroke_opacity=alpha)
    if smooth:
        m.set_points_smoothly(points)
    else:
        m.set_points_as_corners(points)
    m.joint_type = LineJointType.ROUND
    m.cap_style = CapStyleType.ROUND
    return m


def hilite(m: Mobject, color=YELLOW, pad: float = 22) -> VMobject:
    """A highlighter bar behind a line of text."""
    r = brush_stroke(m.width + px(2 * pad), m.height * 0.92, color).move_to(m.get_center() + DOWN * px(4))
    r.set_z_index(m.z_index - 1)
    return r


def cam_center(world: tuple, screen: tuple, s: float) -> np.ndarray:
    """Camera centre that shows the Remotion-px point `world` at screen position `screen` at frame scale s."""
    return P(world[0] + s * (540 - screen[0]), world[1] + s * (960 - screen[1]))


# ---------------------------------------------------------------- the bedroom
HOME = (540, 676)  # centre of the room card at its home place
CW, CH = 940, 560
X0, X1, Y0, Y1 = 70, 1010, 396, 956
FLOOR = 900
SWITCH_C = (790, 622)
CHAIR_X = 925
HEAD_PX = 75.0  # the sleeper's head radius


class Room:
    """The bedroom card: a static shell (wall, floor, window, curtains, picture, chair with a coat, bed, wall switch)
    drawn from a few numbers. Coordinates inside are Remotion px of the home placement (card x 70-1010, y 396-956);
    c and k move and scale the whole room, light blends night (0) into morning (1), sx squeezes it sideways (the card
    flip)."""

    def __init__(self):
        self.c = np.array(P(*HOME), dtype=float)
        self.k = 1.0
        self.sx = 1.0
        self.light = 0.0
        self.sw_a = 0.0  # the wall switch: how visible
        self.rocker = 1.0  # 1 = up (muscles on), 0 = down (off)
        self.lab_a = 1.0  # the switch label
        self.coat = 1.0
        self.shell = VGroup()
        self.refresh()

    # ---- mapping
    def R(self, x: float, y: float) -> np.ndarray:
        return self.c + np.array([px((x - HOME[0]) * self.k), px((HOME[1] - y) * self.k), 0.0])

    def col(self, night, day) -> ManimColor:
        return mix(night, day, self.light)

    def lit(self, c) -> ManimColor:
        """A bright thing, a little dimmer at night."""
        return mix(c, WALL_N, 0.16 * (1 - self.light))

    def refresh(self) -> "Room":
        g = self.build_shell()
        if self.sx != 1.0:
            g.stretch(max(self.sx, 1e-3), 0, about_point=self.c)
        g.set_z_index(-5)
        self.shell.submobjects = list(g.submobjects)
        return self

    def to(self, c=None, k=None, light=None, sx=None, rocker=None, sw_a=None, lab_a=None, coat=None,
           also=(), **kw) -> UpdateFromAlphaFunc:
        """Blend the room's numbers; `also` lists puppets (the sleeper) to redraw with it."""
        a = dict(c=self.c.copy(), k=self.k, light=self.light, sx=self.sx, rocker=self.rocker, sw_a=self.sw_a,
                 lab_a=self.lab_a, coat=self.coat)
        b = dict(a)
        for key, v in (("c", c), ("k", k), ("light", light), ("sx", sx), ("rocker", rocker), ("sw_a", sw_a),
                       ("lab_a", lab_a), ("coat", coat)):
            if v is not None:
                b[key] = np.array(v, dtype=float) if key == "c" else float(v)

        def upd(m, t):
            for key in a:
                setattr(self, key, a[key] + (b[key] - a[key]) * t)
            self.refresh()
            for p in also:
                p.refresh()

        kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self.shell, upd, **kw)

    # ---- drawing
    def build_shell(self) -> VGroup:
        k, R, c2 = self.k, self.R, self.col

        def L(n):
            return px(n * k)

        def W(n):
            return sw(n * k)

        wall = c2(WALL_N, PANEL)
        wood = c2(WOOD_N, WOOD_D)
        g = VGroup()
        # the card and the floor
        g.add(RoundedRectangle(width=L(CW), height=L(CH), corner_radius=L(30), fill_color=wall, fill_opacity=1,
                               stroke_color=INK, stroke_width=W(6)).move_to(self.c))
        pts = [(X0 + 3, FLOOR), (X1 - 3, FLOOR)]
        pts += [(X1 - 30 + 27 * np.cos(a), Y1 - 30 + 27 * np.sin(a)) for a in np.linspace(0, PI / 2, 7)]
        pts += [(X0 + 30 + 27 * np.cos(a), Y1 - 30 + 27 * np.sin(a)) for a in np.linspace(PI / 2, PI, 7)]
        g.add(Polygon(*[R(x, y) for x, y in pts], fill_color=c2(mix(INK, DIM, 0.36), FAINT), fill_opacity=1,
                      stroke_width=0))
        g.add(Line(R(X0 + 3, FLOOR), R(X1 - 3, FLOOR), stroke_color=INK, stroke_width=W(4)))
        # a small picture over the bed: two peaks
        g.add(Rectangle(width=L(150), height=L(104), fill_color=c2(mix(INK, DIM, 0.42), BG), fill_opacity=1,
                        stroke_color=wood, stroke_width=W(9)).move_to(R(232, 506)))
        g.add(stroke_path([R(176, 544), R(214, 492), R(236, 520), R(262, 478), R(288, 544)], c2(DIM, INK), W(3.5)))
        # the window: night sky with a thin moon, or morning with a sun
        wx0, wx1, wy0, wy1 = 396, 590, 446, 656
        pane = c2(mix(INK, DIM, 0.55), HEAD)
        g.add(Rectangle(width=L(wx1 - wx0), height=L(wy1 - wy0), fill_color=pane, fill_opacity=1,
                        stroke_width=0).move_to(R((wx0 + wx1) / 2, (wy0 + wy1) / 2)))
        g.add(Circle(radius=L(27), fill_color=mix(BG, pane, self.light), fill_opacity=1, stroke_width=0).move_to(
            R(540, 506)))
        g.add(Circle(radius=L(25), fill_color=pane, fill_opacity=1, stroke_width=0).move_to(R(553, 497)))
        sun = VGroup(Circle(radius=L(30), fill_color=YELLOW, fill_opacity=self.light, stroke_color=INK,
                            stroke_width=W(4), stroke_opacity=self.light).move_to(R(540, 512)))
        for i in range(8):
            a = i * TAU / 8
            d = np.array([np.cos(a), np.sin(a), 0.0])
            sun.add(Line(R(540, 512) + d * L(40), R(540, 512) + d * L(54), stroke_color=YELLOW, stroke_width=W(5),
                         stroke_opacity=self.light))
        g.add(sun)
        frame_c = c2(mix(DIM, FAINT, 0.35), INK)
        g.add(Line(R((wx0 + wx1) / 2, wy0), R((wx0 + wx1) / 2, wy1), stroke_color=frame_c, stroke_width=W(5)))
        g.add(Line(R(wx0, (wy0 + wy1) / 2), R(wx1, (wy0 + wy1) / 2), stroke_color=frame_c, stroke_width=W(5)))
        g.add(Rectangle(width=L(wx1 - wx0), height=L(wy1 - wy0), fill_opacity=0, stroke_color=frame_c,
                        stroke_width=W(8)).move_to(R((wx0 + wx1) / 2, (wy0 + wy1) / 2)))
        # curtains and the rod
        drape = c2(mix(INK, DIM, 0.68), mix(FAINT, PANEL, 0.3))
        for sx_, x_in in ((-1, wx0), (1, wx1)):
            xs = [x_in + sx_ * dx for dx in (-6, 26, 58)]
            pts = [(xs[0], 428), (xs[2], 428), (xs[2] - sx_ * 4, 540), (xs[2] + sx_ * 6, 684), (xs[1], 676),
                   (xs[0] + sx_ * 4, 686), (xs[0] + sx_ * 8, 560)]
            d = Polygon(*[R(x, y) for x, y in pts], fill_color=drape, fill_opacity=1, stroke_color=INK,
                        stroke_width=W(4))
            d.round_corners(radius=L(10))
            g.add(d)
            g.add(Line(R(xs[1], 436), R(xs[1] + sx_ * 2, 668), stroke_color=INK, stroke_width=W(3), stroke_opacity=0.35))
        g.add(Line(R(wx0 - 76, 426), R(wx1 + 76, 426), stroke_color=frame_c, stroke_width=W(7)))
        # the wall switch of the muscles (always built, so the shell keeps its structure; sw_a shows it)
        a = self.sw_a
        sc = SWITCH_C
        g.add(RoundedRectangle(width=L(124), height=L(190), corner_radius=L(18), fill_color=PANEL, fill_opacity=a,
                               stroke_color=INK, stroke_width=W(5), stroke_opacity=a).move_to(R(*sc)))
        g.add(RoundedRectangle(width=L(60), height=L(108), corner_radius=L(14), fill_color=FAINT, fill_opacity=a,
                               stroke_color=INK, stroke_width=W(4), stroke_opacity=a).move_to(R(*sc)))
        g.add(RoundedRectangle(width=L(50), height=L(50), corner_radius=L(11),
                               fill_color=mix(GREY_OFF, TEAL, self.rocker), fill_opacity=a, stroke_color=INK,
                               stroke_width=W(4), stroke_opacity=a).move_to(R(sc[0], sc[1] + (0.5 - self.rocker) * 54)))
        g.add(Circle(radius=L(9), fill_color=TEAL, fill_opacity=a, stroke_width=0).move_to(R(sc[0], sc[1] - 77)))
        g.add(Circle(radius=L(9), fill_color=GREY_OFF, fill_opacity=a, stroke_width=0).move_to(R(sc[0], sc[1] + 77)))
        for txt, dy in (("կամային", -196), ("մկանների", -160), ("մեծ մասը", -124)):  # most of the voluntary muscles
            lab = label(txt, size=30 * k, color=c2(PANEL, INK), weight=850).move_to(R(sc[0], sc[1] + dy))
            lab.set_fill(opacity=a * self.lab_a)
            g.add(lab)
        # the chair with a coat thrown over its back
        cx = CHAIR_X
        for x in (cx - 57, cx + 57):
            g.add(Rectangle(width=L(16), height=L(262), fill_color=wood, fill_opacity=1, stroke_color=INK,
                            stroke_width=W(4)).move_to(R(x, 769)))
        for y, h in ((652, 26), (724, 16)):
            g.add(Rectangle(width=L(114), height=L(h), fill_color=wood, fill_opacity=1, stroke_color=INK,
                            stroke_width=W(4)).move_to(R(cx, y)))
        g.add(Polygon(R(cx - 64, 792), R(cx + 64, 792), R(cx + 74, 818), R(cx - 74, 818), fill_color=wood,
                      fill_opacity=1, stroke_color=INK, stroke_width=W(4)))
        for x in (cx - 66, cx + 66):
            g.add(Rectangle(width=L(15), height=L(82), fill_color=wood, fill_opacity=1, stroke_color=INK,
                            stroke_width=W(4)).move_to(R(x, 859)))
        coat_c = c2(mix(INK, DIM, 0.9), DIM)
        ca = self.coat
        coat = VMobject(fill_color=coat_c, fill_opacity=ca, stroke_color=INK, stroke_width=W(4), stroke_opacity=ca)
        coat.set_points_smoothly([R(x, y) for x, y in ((cx - 30, 636), (cx + 20, 624), (cx + 68, 640), (cx + 78, 700),
                                                       (cx + 72, 790), (cx + 40, 800), (cx + 30, 730), (cx, 742),
                                                       (cx - 34, 722), (cx - 44, 668), (cx - 30, 636))])
        g.add(coat)
        g.add(stroke_path([R(cx + 22, 640), R(cx + 14, 690), R(cx + 30, 730)], INK, W(3), alpha=0.5 * ca, smooth=True))
        # the bed: headboard, footboard, rail, mattress (the pillow, the blanket and the sleeper are the Sleeper)
        g.add(RoundedRectangle(width=L(36), height=L(292), corner_radius=L(14), fill_color=wood, fill_opacity=1,
                               stroke_color=INK, stroke_width=W(5)).move_to(R(106, 754)))
        g.add(RoundedRectangle(width=L(28), height=L(136), corner_radius=L(10), fill_color=wood, fill_opacity=1,
                               stroke_color=INK, stroke_width=W(5)).move_to(R(716, 832)))
        g.add(Rectangle(width=L(580), height=L(24), fill_color=wood, fill_opacity=1, stroke_color=INK,
                        stroke_width=W(4)).move_to(R(412, 876)))
        g.add(RoundedRectangle(width=L(584), height=L(62), corner_radius=L(16), fill_color=self.lit(PANEL),
                               fill_opacity=1, stroke_color=INK, stroke_width=W(5)).move_to(R(412, 836)))
        return g


# ---------------------------------------------------------------- the sleeper
SLEEP0 = dict(open=1.0, lx=0.0, ly=0.0, lamp=1.0, awake=1.0, brain=0.0, tone=0.0, sit=0.0, stretch=0.0, drop=0.0,
              dent=0.0, breath=1.0, band=0.0, lid=0.0, turn=0.0, sweat=0.0, sweat_a=0.0, fing=0.0,
              w=16.0, c=-2.0, o=2.0, r=3.0, s=2.0)
FACE = {  # mouth w, c, o; brows r, s (as characters.FACES)
    "calm": dict(w=16.0, c=1.0, o=1.0, r=0.0, s=0.0),
    "asleep": dict(w=13.0, c=2.0, o=1.0, r=-1.0, s=0.0),
    "uneasy": dict(w=16.0, c=-2.0, o=2.0, r=3.0, s=2.0),
    "afraid": dict(w=15.0, c=-4.0, o=7.0, r=7.0, s=6.0),
    "strain": dict(w=20.0, c=-5.0, o=3.0, r=4.0, s=7.0),
    "smile": dict(w=24.0, c=7.0, o=1.5, r=1.0, s=0.0),
    "yawn": dict(w=15.0, c=1.0, o=13.0, r=5.0, s=0.0),
}


class Sleeper(VGroup):
    """The person in the bed, rebuilt from numbers (self.s) in the room's coordinates:
    open (eyelids 0-1), lx/ly (pupils), lamp/awake (the lamp of consciousness: shown / lit), brain (the pink brain
    badge), tone (-1 grey muscles off, 0 plain, 1 teal muscles on), sit, stretch (arms up), drop (the near hand hangs
    off the bed), dent (the blanket dents under the imp), breath (amplitude), band (teal band over the chest),
    lid (teal eyelids), turn (onto the side), sweat, fing (the hand waves), and the face (w, c, o, r, s)."""

    def __init__(self, room: Room, face: str = "uneasy", **state):
        super().__init__()
        self.room = room
        self.s = dict(SLEEP0)
        self.s.update(FACE[face])
        self.s.update(state)
        self.t = 0.0
        self.refresh()

    def refresh(self) -> "Sleeper":
        g = self._build()
        if self.room.sx != 1.0:
            g.stretch(max(self.room.sx, 1e-3), 0, about_point=self.room.c)
        g.set_z_index(-3)
        self.submobjects = list(g.submobjects)
        return self

    def idle(self, on: bool = True) -> "Sleeper":
        self.clear_updaters()
        if on:
            def upd(m, dt):
                m.t += dt
                m.refresh()

            self.add_updater(upd)
        return self

    def put(self, face: str | None = None, **kw) -> "Sleeper":
        if face:
            self.s.update(FACE[face])
        self.s.update(kw)
        return self.refresh()

    def to(self, face: str | None = None, **kw) -> UpdateFromAlphaFunc:
        a = dict(self.s)
        b = dict(a)
        if face:
            b.update(FACE[face])
        anim_kw = {k_: kw.pop(k_) for k_ in ("run_time", "rate_func", "lag_ratio") if k_ in kw}
        b.update(kw)

        def upd(m, t):
            m.s = {key: a[key] + (b[key] - a[key]) * t for key in a}
            m.refresh()

        anim_kw.setdefault("rate_func", rate_functions.ease_in_out_sine)
        return UpdateFromAlphaFunc(self, upd, **anim_kw)

    # ---- skeleton (room px, y down)
    def skel(self) -> dict:
        s = self.s
        th = np.radians(14 + 64 * s["sit"])  # the torso's angle above the bed
        hip = np.array([455.0, 784.0])
        u = np.array([-np.cos(th), -np.sin(th)])  # hip -> neck
        front = np.array([-u[1], u[0]])  # the body's front: up when lying, towards the feet when sitting
        breath = np.sin(self.t * TAU / 3.4) * 3.0 * s["breath"]
        neck = hip + u * 165
        thh = np.radians(min(90.0, np.degrees(th) + 22 * (1 - s["sit"])))
        hc = neck + np.array([-np.cos(thh), -np.sin(thh)]) * 64
        tilt = (PI / 2 - thh) * 0.5 * (1 - 0.55 * s["turn"])  # the head leans back onto the pillow
        ha = np.array([-np.sin(tilt), -np.cos(tilt)])  # head up
        hp = np.array([np.cos(tilt), -np.sin(tilt)])  # head right
        deg = np.degrees(th)

        def ang(base, stretch, drop=None):
            a = base + (stretch - base) * s["stretch"]
            if drop is not None:
                a = a + (drop - a) * s["drop"]
            return np.radians(a)

        def d(a):
            return np.array([np.cos(a), np.sin(a)])

        wave = 0.22 * np.sin(self.t * 11.0) * s["fing"]
        sn = neck - u * 22 - front * 6  # near shoulder
        sf = neck - u * 22 + front * 16  # far shoulder
        n_up, n_fo = ang(deg + 6, -66, 82), ang(deg - 30, -84, 93) + wave
        f_up, f_fo = ang(deg - 2, -112), ang(deg - 36, -98)
        ne = sn + d(n_up) * 70
        nh = ne + d(n_fo) * 62
        fe = sf + d(f_up) * 70
        fh = fe + d(f_fo) * 62
        f = 0.56 - 0.4 * s["sit"]  # where the blanket's top edge sits on the torso
        b_top = hip + u * 165 * f + front * (36 + breath * 0.7 + 10 * s["turn"])
        fc = min(0.24, f * 0.5)
        c1 = hip + u * 165 * fc + front * (39 + breath - 15 * s["dent"])
        hf = hip + front * 37 + np.array([8.0, 0.0])
        return dict(th=th, hip=hip, u=u, front=front, breath=breath, neck=neck, hc=hc, tilt=tilt, ha=ha, hp=hp,
                    sn=sn, sf=sf, ne=ne, nh=nh, fe=fe, fh=fh, b_top=b_top, c1=c1, hf=hf,
                    chest=hip + u * 165 * 0.74)

    def pt(self, name: str) -> np.ndarray:
        """A place on the sleeper now (Manim point): head, mouth, badge, chest (on the blanket), arm, leg, hand."""
        k_ = self.skel()
        kh = HEAD_PX / 40.0
        v = {"head": k_["hc"], "mouth": k_["hc"] - k_["ha"] * 17 * kh + k_["hp"] * 4, "badge": k_["hc"] + k_["ha"] * 34 * kh,
             "chest": k_["c1"] + np.array([6.0, -4.0]), "arm": (k_["ne"] + k_["nh"]) / 2, "leg": np.array([598.0, 742.0]),
             "hand": k_["nh"], "eyes": k_["hc"] + k_["ha"] * 3 * kh}[name]
        return self.room.R(v[0], v[1])

    def _build(self) -> VGroup:
        rm, s = self.room, self.s
        k, R = rm.k, rm.R
        j = self.skel()

        def L(n):
            return px(n * k)

        def W(n):
            return sw(n * k)

        def RP(v):
            return R(v[0], v[1])

        tone = s["tone"]
        tone_c = TEAL if tone >= 0 else GREY_OFF
        pj = mix(PANEL, TEAL, 0.8 * tone) if tone >= 0 else mix(PANEL, GREY_OFF, -tone)
        pj = rm.lit(pj)
        blanket = rm.lit(MINT if tone >= 0 else mix(MINT, mix(FAINT, DIM, 0.25), -tone * 0.85))
        skin = rm.lit(SKIN if tone >= 0 else mix(SKIN, mix(SKIN, GREY_OFF, 0.45), -tone))
        g = VGroup()
        # pillow, propped against the headboard
        pil = RoundedRectangle(width=L(124), height=L(218), corner_radius=L(40), fill_color=rm.lit(PANEL),
                               fill_opacity=1, stroke_color=INK, stroke_width=W(5)).rotate(0.3).move_to(R(196, 726))
        g.add(pil)
        # far arm, torso
        g.add(limb([RP(j["sf"]), RP(j["fe"]), RP(j["fh"])], pj, W(22), W(5)))
        g.add(Circle(radius=L(13), fill_color=skin, fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(
            RP(j["fh"])))
        g.add(limb([RP(j["hip"]), RP(j["neck"] - j["u"] * 30)], pj, W(64), W(5)))
        # the teal band over the chest (breathing stays on)
        ch = j["chest"]
        g.add(stroke_path([RP(ch + j["front"] * (30 + j["breath"])), RP(ch - j["front"] * 30)], TEAL, W(17),
                          alpha=s["band"]))
        # blanket: over the body from the chest to the feet, hanging down the side of the bed
        top = [j["b_top"], j["c1"], j["hf"], np.array([520.0, 750.0]), np.array([585.0, 741.0]),
               np.array([634.0, 751.0]), np.array([676.0, 733.0]), np.array([700.0, 752.0])]
        bl = VMobject(fill_color=blanket, fill_opacity=1, stroke_color=INK, stroke_width=W(5))
        bl.set_points_smoothly([RP(p) for p in top])
        bl.add_points_as_corners([R(706, 806), R(706, 884), R(j["b_top"][0] - 14, 884), RP(j["b_top"])])
        bl.joint_type = LineJointType.ROUND
        g.add(bl)
        g.add(stroke_path([R(486, 802), R(478, 872)], INK, W(3), alpha=0.22))
        g.add(stroke_path([R(612, 792), R(626, 874)], INK, W(3), alpha=0.22))
        # the body's outline on the blanket: teal = muscles on, grey = off
        glow = [p + np.array([0.0, 9.0]) for p in top[:-1]]
        g.add(stroke_path([RP(p) for p in glow], tone_c, W(9), alpha=abs(tone), smooth=True))
        # near arm, on top of the blanket
        g.add(limb([RP(j["sn"]), RP(j["ne"]), RP(j["nh"])], pj, W(24), W(5)))
        g.add(Circle(radius=L(14), fill_color=skin, fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(
            RP(j["nh"])))
        g.add(self._head(j, skin))
        return g

    def _head(self, j: dict, skin) -> VGroup:
        rm, s = self.room, self.s
        k = rm.k
        kh = HEAD_PX / 40.0
        hc, ha, hp, tilt = j["hc"], j["ha"], j["hp"], j["tilt"]

        def L(n):
            return px(n * k * kh)

        def W(n):
            return sw(n * k)

        def H(x, y):
            v = hc + (hp * x + ha * y) * kh
            return rm.R(v[0], v[1])

        g = VGroup()
        g.add(*[Circle(radius=L(8), fill_color=skin, fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(
            H(sx * 38, 0)) for sx in (-1, 1)])
        g.add(Circle(radius=L(40), fill_color=skin, fill_opacity=1, stroke_color=INK, stroke_width=W(5)).move_to(H(0, 0)))
        pts = [(-1.02, 0.1), (-1.1, 0.55), (-0.85, 0.75), (-0.8, 1.05), (-0.45, 0.95), (-0.25, 1.22), (0.05, 1.0),
               (0.35, 1.2), (0.5, 0.95), (0.85, 1.05), (0.85, 0.72), (1.1, 0.5), (1.02, 0.1), (0.8, 0.45),
               (0.3, 0.55), (-0.3, 0.52), (-0.8, 0.42)]
        hair = VMobject(fill_color=mix(INK, DIM, 0.12), fill_opacity=1, stroke_color=INK, stroke_width=W(4))
        hp_ = [H(x * 43, y * 43) for x, y in pts]
        hair.set_points_smoothly(hp_ + hp_[:1])
        g.add(hair)
        g.add(*[Circle(radius=L(6), fill_color=PINK, fill_opacity=0.25, stroke_width=0).move_to(H(sx * 25, -9))
                for sx in (-1, 1)])
        # eyes: white discs with pupils that look around; closed lids are arcs (teal when `lid`)
        o = float(np.clip(s["open"], 0.0, 1.0))
        shut = o < 0.14
        for sx in (-1, 1):
            ex, ey = sx * 15.5, 3.0
            white = Ellipse(width=L(23), height=L(max(23 * o, 0.6)), fill_color=PANEL, fill_opacity=0 if shut else 1,
                            stroke_color=INK, stroke_width=W(3.2), stroke_opacity=0 if shut else 1)
            white.rotate(tilt).move_to(H(ex, ey))
            pr = min(5.4, 11.5 * o * 0.8)
            pupil = Circle(radius=L(max(pr, 0.3)), fill_color=INK, fill_opacity=0 if shut else 1, stroke_width=0).move_to(
                H(ex + s["lx"] * 5.2, ey + s["ly"] * 4.4 * o))
            rip = s["lx"] * 3.0
            arc = [H(ex - 11, ey + 1), H(ex + rip, ey - 3.6), H(ex + 11, ey + 1)]
            g.add(white, pupil,
                  stroke_path(arc, TEAL, W(9), alpha=s["lid"] if shut else 0.0, smooth=True),
                  stroke_path(arc, INK, W(3.6), alpha=1.0 if shut else 0.0, smooth=True))
        for sx in (-1, 1):
            g.add(stroke_path([H(sx * 7, 19 + s["r"] + s["s"]), H(sx * 22, 19 + s["r"] - s["s"] * 0.4)], INK, W(4)))
        w_, c_, o_ = s["w"], s["c"], s["o"]
        xs = np.linspace(-w_ / 2, w_ / 2, 9)
        top = [H(x, -17 - c_ * (1 - (2 * x / w_) ** 2)) for x in xs]
        bot = [H(x, -17 - (c_ + o_) * (1 - (2 * x / w_) ** 2)) for x in xs[::-1]]
        mouth = VMobject(fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=W(3.4))
        mouth.set_points_smoothly(top + bot + top[:1])
        g.add(mouth)
        # a sweat drop down the temple
        drop = Ellipse(width=L(7), height=L(11), fill_color=HEAD, fill_opacity=s["sweat_a"], stroke_color=INK,
                       stroke_width=W(2.5), stroke_opacity=s["sweat_a"]).rotate(tilt).move_to(H(34, 16 - 40 * s["sweat"]))
        g.add(drop)
        # the badge on the head: the lamp of consciousness (yellow when awake) or the dreaming brain (pink)
        bc = (0.0, 35.0)
        la, aw = s["lamp"], s["awake"]
        rays = VGroup()
        for i in range(7):
            a = PI * (0.08 + 0.84 * i / 6)
            d0 = hp * np.cos(a) + ha * np.sin(a)
            p0 = hc + (hp * bc[0] + ha * bc[1]) * kh + d0 * 23 * kh
            p1 = p0 + d0 * 9 * kh
            rays.add(Line(rm.R(*p0), rm.R(*p1), stroke_color=YELLOW, stroke_width=W(5), stroke_opacity=la * aw))
        g.add(rays)
        g.add(Circle(radius=L(15), fill_color=mix(mix(FAINT, DIM, 0.3), YELLOW, aw), fill_opacity=la, stroke_color=INK,
                     stroke_width=W(4), stroke_opacity=la).move_to(H(*bc)))
        g.add(stroke_path([H(bc[0] - 6, bc[1] - 16), H(bc[0] + 6, bc[1] - 16)], INK, W(7), alpha=la))
        br = s["brain"]
        pulse = 1.0 + 0.1 * np.sin(self.t * 9.0) * (1 if br > 0 else 0)
        brain = VGroup(
            Ellipse(width=L(38 * pulse), height=L(30 * pulse), fill_color=PINK, fill_opacity=br, stroke_color=INK,
                    stroke_width=W(4), stroke_opacity=br).rotate(tilt).move_to(H(*bc)),
            stroke_path([H(bc[0], bc[1] + 13), H(bc[0] - 2, bc[1] + 4), H(bc[0] + 2, bc[1] - 4), H(bc[0], bc[1] - 13)],
                        INK, W(2.6), alpha=br, smooth=True),
            stroke_path([H(bc[0] - 13, bc[1] + 1), H(bc[0] - 8, bc[1] + 6), H(bc[0] - 5, bc[1])], INK, W(2.4), alpha=br,
                        smooth=True),
            stroke_path([H(bc[0] + 13, bc[1] - 1), H(bc[0] + 8, bc[1] - 6), H(bc[0] + 5, bc[1])], INK, W(2.4), alpha=br,
                        smooth=True))
        g.add(brain)
        return g


# ---------------------------------------------------------------- things in the room
def padlock(size: float = 62, opened: bool = False) -> VGroup:
    """A grey padlock (muscles off). opened: the shackle swung up."""
    s = px(size)
    body = RoundedRectangle(width=s * 0.8, height=s * 0.6, corner_radius=s * 0.11, fill_color=GREY_OFF, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(size * 0.075)).shift(DOWN * s * 0.2)
    pts = [np.array([-0.24 * s, 0.08 * s, 0])]
    pts += [np.array([-0.24 * s * np.cos(a), 0.2 * s + 0.24 * s * np.sin(a), 0]) for a in np.linspace(0, PI, 11)]
    pts += [np.array([0.24 * s, 0.08 * s, 0])]
    shackle = VMobject(stroke_color=INK, stroke_width=sw(size * 0.1))
    shackle.set_points_as_corners(pts)
    shackle.joint_type = LineJointType.ROUND
    if opened:
        shackle.rotate(-0.75, about_point=np.array([0.24 * s, 0.1 * s, 0])).shift(UP * s * 0.06)
    hole = Circle(radius=s * 0.07, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(body)
    return VGroup(shackle, body, hole)


def shadow_figure(room: Room, grow: float = 0.0, squat: float = 0.0, eyes: float = 1.0) -> VGroup:
    """The tall dark shape by the chair, two pink dots for eyes (room px). grow: 0-1 adds 60 px of height;
    squat: 1 = only a low heap on the chair (the coat's own shadow)."""
    top = 506 - 60 * grow + 250 * squat
    base = 894
    h = base - top
    prof = [(0.0, 10), (0.035, 28), (0.09, 41), (0.16, 44), (0.225, 37), (0.29, 60), (0.42, 66), (0.62, 70),
            (0.8, 73), (0.94, 75), (0.995, 70)]
    left = [(CHAIR_X - w, top + f * h) for f, w in prof]
    right = [(CHAIR_X + w, top + f * h) for f, w in reversed(prof)]
    body = VMobject(fill_color=SHADE, fill_opacity=0.97, stroke_width=0)
    pts = [room.R(x, y) for x, y in left + [(CHAIR_X - 36, base + 2), (CHAIR_X + 36, base + 2)] + right]
    body.set_points_smoothly(pts + pts[:1])
    ey = top + 0.125 * h
    es = VGroup(*[Circle(radius=px(6.5 * room.k), fill_color=PINK, fill_opacity=eyes, stroke_width=0).move_to(
        room.R(CHAIR_X + sx * 15, ey)) for sx in (-1, 1)])
    return VGroup(body, es)


def imp(h: float = 200, ghost: bool = False) -> VGroup:
    """The khipilik, our drawing after the folk description: short, shaggy, a pointed woolly cap. Feet on ORIGIN,
    about h px tall. ghost: only a dashed outline (it was never there)."""
    k = h / 262.0

    def Q(x, y):
        return np.array([px(x * k), px(y * k), 0.0])

    def W(n):
        return sw(max(2.0, n * k))

    fur = mix(DIM, INK, 0.12)
    face = mix(DIM, FAINT, 0.5)
    body = VMobject(fill_color=fur, fill_opacity=1, stroke_color=INK, stroke_width=W(5))
    n = 46
    pts = []
    for i in range(n):
        a = TAU * i / n
        r = 1.0 + 0.075 * np.sin(11 * a + 0.6)
        pts.append(Q(84 * r * np.cos(a), 64 + 60 * r * np.sin(a)))
    body.set_points_smoothly(pts + pts[:1])
    feet = VGroup(*[Ellipse(width=px(50 * k), height=px(24 * k), fill_color=mix(DIM, INK, 0.35), fill_opacity=1,
                            stroke_color=INK, stroke_width=W(4)).move_to(Q(sx * 38, 11)) for sx in (-1, 1)])
    arms = VGroup(*[limb([Q(sx * 58, 96), Q(sx * 66, 62), Q(sx * 44, 40)], fur, W(18), W(4)) for sx in (-1, 1)])
    ears = VGroup(*[Polygon(Q(sx * 40, 150), Q(sx * 70, 168), Q(sx * 42, 128), fill_color=face, fill_opacity=1,
                            stroke_color=INK, stroke_width=W(4)) for sx in (-1, 1)])
    head = Circle(radius=px(47 * k), fill_color=face, fill_opacity=1, stroke_color=INK, stroke_width=W(5)).move_to(
        Q(0, 140))
    eyes = VGroup(*[Circle(radius=px(9.5 * k), fill_color=PINK, fill_opacity=1, stroke_color=INK,
                           stroke_width=W(2.5)).move_to(Q(sx * 18, 144)) for sx in (-1, 1)])
    pupils = VGroup(*[Circle(radius=px(3.4 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        Q(sx * 18, 143)) for sx in (-1, 1)])
    brows = VGroup(*[stroke_path([Q(sx * 8, 158), Q(sx * 30, 164)], INK, W(4)) for sx in (-1, 1)])
    mouth = stroke_path([Q(-13, 120), Q(0, 115), Q(14, 121)], INK, W(3.5), smooth=True)
    cap = VMobject(fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=W(5))
    cap.set_points_smoothly([Q(-48, 170), Q(-30, 205), Q(0, 236), Q(30, 256), Q(46, 250), Q(40, 222), Q(48, 170),
                             Q(0, 176), Q(-48, 170)])
    band = RoundedRectangle(width=px(108 * k), height=px(24 * k), corner_radius=px(10 * k), fill_color=PANEL,
                            fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(Q(0, 172))
    wool = VGroup(*[Line(Q(x, 165), Q(x, 179), stroke_color=INK, stroke_width=W(2.5), stroke_opacity=0.5)
                    for x in range(-40, 41, 16)])
    pom = Circle(radius=px(11 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(
        Q(46, 254))
    if ghost:
        out = VGroup()
        for m, nd in ((body, 30), (head, 16), (cap, 18)):
            c = m.copy().set_fill(opacity=0).set_stroke(PANEL, width=W(4.5), opacity=0.9)
            out.add(DashedVMobject(c, num_dashes=nd, dashed_ratio=0.55))
        out.add(*[Circle(radius=px(8 * k), stroke_color=PINK, stroke_width=W(3.5), fill_opacity=0).move_to(Q(sx * 18, 144))
                  for sx in (-1, 1)])
        return out
    return VGroup(feet, body, arms, ears, head, eyes, pupils, brows, mouth, cap, band, wool, pom)


def ecg(u: float) -> float:
    """One heartbeat, u in 0-1: a small bump, the spike, a rounder bump. Returns -1..1 (up positive)."""
    u = u % 1.0
    if 0.10 < u < 0.20:
        return 0.12 * np.sin(PI * (u - 0.10) / 0.10)
    if 0.26 <= u < 0.30:
        return -0.22 * (u - 0.26) / 0.04
    if 0.30 <= u < 0.35:
        return -0.22 + 1.22 * (u - 0.30) / 0.05
    if 0.35 <= u < 0.41:
        return 1.0 - 1.35 * (u - 0.35) / 0.06
    if 0.41 <= u < 0.45:
        return -0.35 + 0.35 * (u - 0.41) / 0.04
    if 0.55 < u < 0.74:
        return 0.2 * np.sin(PI * (u - 0.55) / 0.19)
    return 0.0


class Heartbeat(VMobject):
    """A pink heartbeat line that scrolls; `rate` is beats per second, `amp` its height in px."""

    def __init__(self, x0: float = 120, x1: float = 960, y: float = 1062, amp: float = 46, rate: float = 0.9):
        super().__init__(stroke_color=PINK, stroke_width=sw(6))
        self.x0, self.x1, self.y0, self.amp, self.rate, self.phase, self.a = x0, x1, y, amp, rate, 0.0, 1.0
        self.target = rate
        self.joint_type = LineJointType.ROUND
        self.cap_style = CapStyleType.ROUND
        self.redraw()
        self.add_updater(lambda m, dt: m.step(dt))

    def step(self, dt: float):
        self.rate += (self.target - self.rate) * min(1.0, dt * 1.6)
        self.phase += dt * self.rate
        self.redraw()

    def fade(self, a0: float, a1: float, **kw) -> UpdateFromAlphaFunc:
        def upd(m, t):
            m.a = a0 + (a1 - a0) * t
            m.redraw()

        return UpdateFromAlphaFunc(self, upd, **kw)

    def redraw(self):
        period = 210.0  # px per beat on screen
        xs = np.arange(self.x0, self.x1 + 1, 5.0)
        self.set_points_as_corners([P(x, self.y0 - self.amp * ecg((x - self.x1) / period + self.phase)) for x in xs])
        self.set_stroke(PINK, width=sw(6), opacity=self.a)


def cloud(w: float, h: float, at: tuple, r: float = 44, gap: tuple | None = None) -> VGroup:
    """A thought cloud (px): outlined puffs around a white middle. gap = (a0, a1) leaves the puffs out between two
    angles (degrees, 0 = right, counter-clockwise): the torn edge."""
    cx, cy = at
    rx, ry = w / 2 - r, h / 2 - r
    puffs = VGroup()
    n = 16
    for i in range(n):
        a = TAU * i / n
        deg = np.degrees(a) % 360
        if gap and gap[0] <= (deg if deg <= 180 else deg - 360) <= gap[1]:
            continue
        rr = r * (0.86 + 0.2 * ((i * 7) % 5) / 4)
        puffs.add(Circle(radius=px(rr), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(
            P(cx + rx * np.cos(a), cy - ry * np.sin(a))))
    mid = Ellipse(width=px(2 * rx + 30), height=px(2 * ry + 30), fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(
        P(cx, cy))
    return VGroup(puffs, mid)


def runner(ph: float, h: float = 150) -> VGroup:
    """The dreamer running after the ball, seen from the side (feet near ORIGIN): legs spin with the phase ph."""
    k = h / 200.0

    def Q(v):
        return np.array([px(v[0] * k), px(v[1] * k), 0.0])

    def W(n):
        return sw(n * k)

    bob = 5 * abs(np.sin(ph))
    hip = np.array([0.0, 86.0 + bob])
    lean = 0.26
    neck = hip + 60 * np.array([np.sin(lean), np.cos(lean)])
    head = neck + 30 * np.array([np.sin(lean * 0.5), np.cos(lean * 0.5)])

    def leg(p):
        a = 0.95 * np.sin(p)
        b = 0.3 + 1.1 * max(0.0, -np.cos(p))
        knee = hip + 42 * np.array([np.sin(a), -np.cos(a)])
        foot = knee + 42 * np.array([np.sin(a - b), -np.cos(a - b)])
        return [Q(hip), Q(knee), Q(foot)]

    def arm(p):
        a = 0.85 * np.sin(p)
        sh = neck - 8 * np.array([np.sin(lean), np.cos(lean)])
        el = sh + 28 * np.array([np.sin(a), -np.cos(a)])
        hand = el + 26 * np.array([np.sin(a + 1.25), -np.cos(a + 1.25)])
        return [Q(sh), Q(el), Q(hand)]

    g = VGroup()
    g.add(limb(arm(ph), MINT, W(13), W(4)))
    g.add(limb(leg(ph + PI), DIM, W(17), W(4)))
    g.add(limb([Q(hip), Q(neck)], MINT, W(38), W(4)))
    g.add(limb(leg(ph), DIM, W(17), W(4)))
    g.add(limb(arm(ph + PI), MINT, W(13), W(4)))
    g.add(Circle(radius=px(26 * k), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=W(4)).move_to(Q(head)))
    hair = VMobject(fill_color=mix(INK, DIM, 0.12), fill_opacity=1, stroke_color=INK, stroke_width=W(3))
    hp_ = [Q(head + 28 * np.array(v)) for v in ((-1.0, 0.1), (-0.95, 0.7), (-0.4, 1.1), (0.3, 1.05), (0.85, 0.6),
                                                (0.5, 0.55), (-0.2, 0.5), (-0.7, 0.25))]
    hair.set_points_smoothly(hp_ + hp_[:1])
    g.add(hair)
    g.add(Circle(radius=px(3.6 * k), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(Q(head + np.array([12, 2]))))
    g.add(stroke_path([Q(head + np.array([8, -12])), Q(head + np.array([15, -10])), Q(head + np.array([20, -13]))], INK,
                      W(3), smooth=True))
    return g


def football(r: float, turn: float) -> VGroup:
    b = Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(max(2.5, r * 0.16)))
    pent = RegularPolygon(5, radius=px(r * 0.42), fill_color=INK, fill_opacity=1, stroke_width=0)
    spokes = VGroup(*[Line(px(r * 0.42) * np.array([np.cos(a), np.sin(a), 0]), px(r * 0.95) * np.array([np.cos(a), np.sin(a), 0]),
                           stroke_color=INK, stroke_width=sw(max(2.0, r * 0.11))) for a in PI / 2 + TAU * np.arange(5) / 5])
    return VGroup(b, VGroup(pent, spokes).rotate(-turn, about_point=ORIGIN))


def dream(ph: float, at: tuple, w: float = 400, k: float = 1.0) -> VGroup:
    """What the dream shows: the runner, the ball ahead of him, the ground rushing past (px, centred on `at`)."""
    cx, cy = at
    ground = cy + 78 * k
    g = VGroup()
    for i in range(4):
        x = cx + w / 2 - ((ph * 26 + i * w / 4) % w)
        ln = max(1.0, min(46.0, x - (cx - w / 2), cx + w / 2 - x))
        g.add(Line(P(x - ln / 2, ground + 8), P(x + ln / 2, ground + 8), stroke_color=FAINT, stroke_width=sw(6),
                   stroke_opacity=1.0 if ln > 6 else 0.0))
    g.add(runner(ph, 150 * k).shift(P(cx - 70 * k, ground) - ORIGIN))
    bx = cx + (88 + 12 * np.sin(ph * 0.5)) * k
    by = ground - 20 * k - 16 * k * abs(np.sin(ph * 0.5 + 0.8))
    g.add(football(20 * k, ph * 0.9).shift(P(bx, by) - ORIGIN))
    return g


def open_book(w: float = 420, h: float = 190) -> VGroup:
    """An old open book (px, centred on ORIGIN): two cream pages with lines of text."""
    W_, H_ = px(w), px(h)
    cover = RoundedRectangle(width=W_ + px(20), height=H_ + px(16), corner_radius=px(12), fill_color=mix(FAINT, DIM, 0.5),
                             fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).shift(DOWN * px(6))
    pages = VGroup()
    for sx in (-1, 1):
        pg = VMobject(fill_color=BG, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        pg.set_points_smoothly([np.array([0, H_ / 2 - px(8), 0]), np.array([sx * W_ * 0.25, H_ / 2 + px(4), 0]),
                                np.array([sx * W_ / 2, H_ / 2 - px(4), 0]), np.array([sx * W_ / 2, -H_ / 2, 0]),
                                np.array([sx * W_ * 0.25, -H_ / 2 + px(8), 0]), np.array([0, -H_ / 2 - px(4), 0]),
                                np.array([0, H_ / 2 - px(8), 0])])
        pages.add(pg)
    lines = VGroup()
    for sx in (-1, 1):
        for i in range(5):
            x0, x1 = sx * px(26), sx * (W_ / 2 - px(26) - (px(46) if i == 4 else 0))
            y = H_ / 2 - px(40 + 28 * i)
            lines.add(Line(np.array([x0, y, 0]), np.array([x1, y, 0]), stroke_color=mix(FAINT, DIM, 0.45),
                           stroke_width=sw(6)))
    spine = Line(np.array([0, H_ / 2 - px(6), 0]), np.array([0, -H_ / 2 - px(2), 0]), stroke_color=INK, stroke_width=sw(4))
    return VGroup(cover, pages, lines, spine)


def bulb_icon(size: float = 46, lit: float = 1.0) -> VGroup:
    """The lamp of consciousness, as on the sleeper's head."""
    r = px(size / 2)
    return VGroup(Circle(radius=r, fill_color=mix(mix(FAINT, DIM, 0.3), YELLOW, lit), fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(4)),
                  stroke_path([np.array([-0.4 * r, -1.08 * r, 0]), np.array([0.4 * r, -1.08 * r, 0])], INK, sw(6)))


def switch_icon(size: float = 50, on: float = 0.0) -> VGroup:
    s = px(size)
    plate = RoundedRectangle(width=s * 0.68, height=s, corner_radius=s * 0.14, fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(4))
    knob = RoundedRectangle(width=s * 0.36, height=s * 0.36, corner_radius=s * 0.08, fill_color=mix(GREY_OFF, TEAL, on),
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).shift(UP * s * (on - 0.5) * 0.4)
    return VGroup(plate, knob)


def hatch(x0: float, x1: float, y0: float, y1: float, step: float = 26, color=PINK, width: float = 5,
          alpha: float = 0.85) -> VGroup:
    """Diagonal hatching clipped to a rectangle (px)."""
    g = VGroup()
    hgt = y1 - y0
    c = x0 - hgt
    while c < x1:
        xa, ya = c, y1
        xb, yb = c + hgt, y0
        if xa < x0:
            ya -= (x0 - xa)
            xa = x0
        if xb > x1:
            yb += (xb - x1)
            xb = x1
        if xb - xa > 2:
            g.add(Line(P(xa, ya), P(xb, yb), stroke_color=color, stroke_width=sw(width), stroke_opacity=alpha))
        c += step
    return g


def mini_clock(r: float, minutes: float, ring=INK) -> VGroup:
    """A small clock face with hands at `minutes` past twelve (px radius)."""
    R_ = px(r)
    face = Circle(radius=R_, fill_color=PANEL, fill_opacity=1, stroke_color=ring, stroke_width=sw(max(3.0, r * 0.11)))
    ticks = VGroup(*[Line(UP * R_ * 0.84, UP * R_ * 0.68, stroke_color=INK, stroke_width=sw(max(2.0, r * 0.06))).rotate(
        -i * TAU / 4, about_point=ORIGIN) for i in range(4)])
    am = PI / 2 - (minutes / 60) * TAU
    ah = PI / 2 - (minutes / 720) * TAU
    big = Line(ORIGIN, R_ * 0.72 * np.array([np.cos(am), np.sin(am), 0]), stroke_color=INK, stroke_width=sw(max(2.5, r * 0.09)))
    small = Line(ORIGIN, R_ * 0.46 * np.array([np.cos(ah), np.sin(ah), 0]), stroke_color=PINK,
                 stroke_width=sw(max(3.0, r * 0.12)))
    return VGroup(face, ticks, big, small, Circle(radius=R_ * 0.08, fill_color=INK, fill_opacity=1, stroke_width=0))


def tiny_sleeper(roll: float) -> VGroup:
    """The advice card's small sleeper: on the back (roll 0, a pink cross) turning onto the side (roll 1, a teal check)."""
    def q(x, y):
        return np.array([px(x), px(y), 0.0])

    g = VGroup()
    g.add(RoundedRectangle(width=px(310), height=px(24), corner_radius=px(10), fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(4)).move_to(q(0, -44)))
    g.add(RoundedRectangle(width=px(78), height=px(26), corner_radius=px(12), fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(4)).rotate(0.12).move_to(q(-104, -22)))
    body = VMobject(fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    body.set_points_smoothly([q(-66, -32), q(-48, -2 + 20 * roll), q(0, 0 + 6 * roll), q(70, -6), q(126, 2), q(142, -32)])
    body.add_line_to(q(-66, -32))
    g.add(body)
    hc = np.array([-100.0, 2.0])
    g.add(Circle(radius=px(25), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(q(*hc)))
    hair = Sector(radius=px(27), start_angle=PI / 2 + (1 - roll) * PI / 2 - PI / 2.4, angle=PI / 1.2,
                  fill_color=mix(INK, DIM, 0.12), fill_opacity=1, stroke_width=0).shift(q(*hc))
    g.add(hair)
    a, b = 1 - roll, roll
    # on the back: the face looks up (one eye, a nose on top)
    g.add(stroke_path([q(hc[0] + 4, hc[1] + 10), q(hc[0] + 10, hc[1] + 7), q(hc[0] + 15, hc[1] + 10)], INK, sw(3), alpha=a, smooth=True))
    g.add(stroke_path([q(hc[0] + 12, hc[1] + 22), q(hc[0] + 18, hc[1] + 30), q(hc[0] + 21, hc[1] + 19)], INK, sw(3.5), alpha=a))
    # on the side: the face turns to us (two closed eyes, a smile)
    for sx in (-1, 1):
        g.add(stroke_path([q(hc[0] + sx * 9 - 5, hc[1] + 2), q(hc[0] + sx * 9, hc[1] - 1), q(hc[0] + sx * 9 + 5, hc[1] + 2)], INK,
                          sw(3), alpha=b, smooth=True))
    g.add(stroke_path([q(hc[0] - 7, hc[1] - 10), q(hc[0], hc[1] - 14), q(hc[0] + 7, hc[1] - 10)], INK, sw(3), alpha=b, smooth=True))
    arrow = Arc(radius=px(30), start_angle=PI * 0.9, angle=-PI * 0.75, stroke_color=TEAL, stroke_width=sw(6),
                stroke_opacity=min(1.0, 4 * a * b)).shift(q(-100, 34))
    g.add(arrow)
    return g


def mini_bed(shadow: bool = False) -> VGroup:
    """A small bed with a sleeper (centred on ORIGIN, about 230 px wide); shadow: a dark figure stands by it."""
    def q(x, y):
        return np.array([px(x), px(y), 0.0])

    g = VGroup()
    wood = WOOD_D
    g.add(RoundedRectangle(width=px(16), height=px(96), corner_radius=px(6), fill_color=wood, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(4)).move_to(q(-104, -8)))
    g.add(RoundedRectangle(width=px(196), height=px(26), corner_radius=px(8), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(4)).move_to(q(-2, -32)))
    g.add(Rectangle(width=px(196), height=px(10), fill_color=wood, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(
        q(-2, -50)))
    g.add(RoundedRectangle(width=px(46), height=px(24), corner_radius=px(10), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(3.5)).rotate(0.2).move_to(q(-76, -8)))
    body = VMobject(fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    body.set_points_smoothly([q(-46, -20), q(-30, 2), q(10, 0), q(60, -6), q(90, 0), q(96, -20)])
    body.add_line_to(q(-46, -20))
    g.add(body)
    g.add(Circle(radius=px(19), fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(q(-62, 8)))
    g.add(*[Circle(radius=px(3), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(q(-62 + sx * 7, 10)) for sx in (-1, 1)])
    hair = Sector(radius=px(21), start_angle=PI * 0.2, angle=PI * 0.8, fill_color=mix(INK, DIM, 0.12), fill_opacity=1,
                  stroke_width=0).shift(q(-62, 8))
    g.add(hair)
    if shadow:
        fig = VMobject(fill_color=SHADE, fill_opacity=0.97, stroke_width=0)
        pts = [q(x, y) for x, y in ((112, -54), (114, 0), (120, 44), (128, 62), (140, 70), (152, 62), (160, 44), (166, 0),
                                    (168, -54))]
        fig.set_points_smoothly(pts)
        fig.add_line_to(pts[0])
        g.add(fig)
        g.add(*[Circle(radius=px(4), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(q(140 + sx * 8, 50)) for sx in (-1, 1)])
    return g


class Doctor(Person):
    """A Person in a white coat with a stethoscope (drawn over the suit)."""

    def __init__(self, **kw):
        super().__init__(outfit="suit", **kw)
        self.style.update(torso=PANEL, sleeve=PANEL, legs=DIM, shirt=True, bow=False, hair="slick")
        self.refresh()

    def refresh(self) -> "Person":
        """Swap the drawing in (no become(): it keeps caps, joints and layers, and is quicker)."""
        g = self._build()
        if self.z:
            g.set_z_index(self.z)
        self.submobjects = list(g.submobjects)
        return self

    def _build(self) -> VGroup:
        out = super()._build()
        j = self._joints()
        k = self.k
        neck, hip = j["neck"], j["hip"]
        axis = (neck - hip) / np.linalg.norm(neck - hip)
        perp = np.array([axis[1], -axis[0]])
        a = self.alpha
        tube = VMobject(stroke_color=INK, stroke_width=sw(4.5 * k), stroke_opacity=a)
        tube.set_points_smoothly([self._P(neck + perp * 20 - axis * 2), self._P(neck + perp * 22 - axis * 40),
                                  self._P(neck + perp * 4 - axis * 66), self._P(neck - perp * 16 - axis * 44),
                                  self._P(neck - perp * 20 - axis * 2)])
        piece = Circle(radius=px(8 * k), fill_color=TEAL, fill_opacity=a, stroke_color=INK, stroke_width=sw(3.5 * k),
                       stroke_opacity=a).move_to(self._P(neck + perp * 4 - axis * 70))
        cross = VGroup(Line(self._P(hip + perp * 24 + axis * 78), self._P(hip + perp * 24 + axis * 96), stroke_color=TEAL,
                            stroke_width=sw(5 * k), stroke_opacity=a),
                       Line(self._P(hip + perp * 15 + axis * 87), self._P(hip + perp * 33 + axis * 87), stroke_color=TEAL,
                            stroke_width=sw(5 * k), stroke_opacity=a))
        out.add(VGroup(tube, piece, cross))
        return out


# ---------------------------------------------------------------- the scene
TX0, TX1, WAKE_X = 110, 970, 500  # the two tracks of the showcase and the moment of waking
LANE1, LANE2 = (470, 540), (630, 700)
MINI_K, MINI_C = 0.66, (540, 993)  # the bedroom under the tracks
BUBBLE_C, BUBBLE_WH = (386, 520), (440, 216)
BED_VIEW = dict(s=0.7, world=(70, 956), screen=(22, 1176))  # the close framing of the bed
SRC = {
    "khipilik": "Հ. Գալստյան, 2021 · Հենրի Ֆյուզելի, «Մղձավանջ», 1781",
    "switch": "Brooks & Peever, 2012 · REM քուն",
    "mismatch": "Sharpless & Barber, 2011 · NHS",
    "presence": "Cheyne et al., 1999՝ վարկած · Ղ. Ալիշան՝ ըստ Հ. Գալստյանի, 2021",
    "numbers": "Sharpless & Barber, 2011 · 35 հետազոտություն",
    "doctor": "NHS, 2026",
}


def lines(texts, size: float, at: tuple, gap: float = 1.2, **kw) -> VGroup:
    """Centred lines of text, the block centred on `at` (px)."""
    g = VGroup(*[label(t, size=size, **kw) for t in texts])
    for i, m in enumerate(g):
        m.move_to(P(at[0], at[1] + (i - (len(g) - 1) / 2) * size * gap))
    return g


def tracks_mini(x0: float, x1: float, y: float, wake: float, band_to: float, bottom_on: bool) -> VGroup:
    """The showcase in small: the consciousness track lit yellow from `wake`, the muscles track grey (or teal from
    band_to), the pink band between wake and band_to (px)."""
    g = VGroup()
    for i, (color, lit_from) in enumerate(((YELLOW, wake), (TEAL, band_to if bottom_on else x1 + 10))):
        yy = y + i * 50
        g.add(RoundedRectangle(width=px(x1 - x0), height=px(34), corner_radius=px(10), fill_color=FAINT, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(4)).move_to(P((x0 + x1) / 2, yy)))
        if lit_from < x1:
            g.add(Rectangle(width=px(x1 - 3 - lit_from), height=px(28), fill_color=color, fill_opacity=1, stroke_width=0).move_to(
                P((lit_from + x1 - 3) / 2, yy)))
    g.add(Rectangle(width=px(band_to - wake), height=px(100), fill_color=PINK, fill_opacity=0.2, stroke_width=0).move_to(
        P((wake + band_to) / 2, y + 25)))
    g.add(hatch(wake, band_to, y - 24, y + 74, step=20, width=4))
    return g


class SleepParalysis(ShortScene):
    SHORT = "sleep_paralysis"

    def setup(self):
        super().setup()
        if os.environ.get("SHORTS_LOOSE") == "1":  # a debugging aid before the final voice exists: a missing cue word falls mid-beat
            T, strict = self.T, self.T.word

            def loose(key, prefix, nth=0, end=False):
                try:
                    return strict(key, prefix, nth, end)
                except KeyError:
                    log.warning("no cue word %r (#%d) in %s", prefix, nth, key)
                    return (T.start(key) + T.end(key)) / 2

            T.word = loose

    # ---------------------------------------------------------------- camera, caption band, small machinery
    def get_moving_and_static_mobjects(self, animations):
        """Draw everything in every frame, in its layer order, from the scene's own list. Two reasons: Manim's split
        into a static background and moving mobjects goes by scene order, so a still drawing on a higher layer can end
        up under a redrawn lower one; and the puppets here swap their parts in on every redraw, so a list of parts
        taken at the start of an animation would show the old parts until it ends."""
        return list_update(self.mobjects, self.foreground_mobjects), []

    def drop(self, *mobs):
        """Take mobjects out of the scene with everything inside them (Scene.remove(group) leaves the group's parts
        in the scene when they were added one by one)."""
        self.remove(*[m for mob in mobs if mob is not None for m in mob.get_family()])

    def place_cover(self):
        """Keep the cream strip over the caption band (screen y BAND_TOP and below) at any camera zoom."""
        cam = self.camera.frame
        s = cam.width / 9.0
        c = cam.get_center()
        top = c[1] + (960 - BAND_TOP) / PX * s
        bottom = c[1] - 8.05 * s
        self.cover.stretch_to_fit_width(cam.width + 0.2)
        self.cover.stretch_to_fit_height(top - bottom)
        self.cover.move_to(np.array([c[0], (top + bottom) / 2, 0.0]))

    def cam_to(self, s: float, world: tuple, screen: tuple, **kw):
        return self.camera.frame.animate(**kw).set(width=9.0 * s).move_to(cam_center(world, screen, s))

    def cam_home(self, **kw):
        return self.camera.frame.animate(**kw).set(width=9.0).move_to(ORIGIN)

    def hud(self, m: Mobject) -> Mobject:
        """Place a mobject laid out for the resting camera so that it looks the same under the camera as it is now."""
        cam = self.camera.frame
        m.scale(cam.width / 9.0, about_point=ORIGIN).shift(cam.get_center())
        return m

    def locks(self, opened: bool = False) -> VGroup:
        k = self.room.k
        g = VGroup()
        for name, dy in (("arm", 6), ("chest", 26), ("leg", 14)):
            g.add(padlock(58 * k, opened).move_to(self.sl.pt(name) + UP * px(dy * k)))
        return g

    def snap(self, m: Mobject, **kw):
        kw.setdefault("rate_func", rate_functions.ease_out_back)
        return FadeIn(m, scale=2.0, **kw)

    def set_source(self, key: str, **kw):
        new = source(SRC[key])
        if getattr(self, "src", None) is not None and self.src in self.mobjects:
            return Transform(self.src, new, **kw)
        self.src = new
        return FadeIn(self.src, **kw)

    def start_dream(self, k: float = 1.0) -> Mobject:
        self.dream_ph = ValueTracker(0.0)
        self.dream_speed = 9.0
        self.dream_ph.add_updater(lambda m, dt: m.increment_value(dt * self.dream_speed))
        pic = always_redraw(lambda: dream(self.dream_ph.get_value(), (BUBBLE_C[0], BUBBLE_C[1] - 6), w=350, k=k))
        self.add(self.dream_ph)
        return pic

    def stop_dream(self, pic: Mobject):
        """Freeze the dream picture (a mobject that redraws itself must not be faded: its copies would redraw too)."""
        self.dream_ph.clear_updaters()
        pic.clear_updaters()
        self.drop(self.dream_ph)

    def bubble(self) -> dict:
        cl = cloud(*BUBBLE_WH, BUBBLE_C, r=40)
        tail = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5)).move_to(
            P(x, y)) for r, x, y in ((15, 318, 634), (9, 302, 656))])
        return {"cloud": cl, "tail": tail}

    # ---------------------------------------------------------------- hook
    def hook_frame(self) -> dict:
        t1 = label("Արթուն ես", size=84, weight=900).move_to(P(540, 214))
        t2 = label("բայց չես շարժվում", size=76, weight=900).move_to(P(540, 306))
        tag = pill("նկարազարդում", PANEL, DIM, size=26, weight=750, line=DIM, pad=(30, 20)).move_to(P(186, 929))
        return {"t1": t1, "t2": t2, "hl": hilite(t2), "tag": tag}

    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        self.room = Room()
        self.sl = Sleeper(self.room, face="uneasy")
        self.shadow = shadow_figure(self.room).set_z_index(-4)
        self.heart = Heartbeat(rate=0.9)
        self.cover = Rectangle(width=9.2, height=px(1920 - BAND_TOP) + 0.1, fill_color=BG, fill_opacity=1, stroke_width=0)
        self.cover.set_z_index(60)
        self.place_cover()
        self.cover.add_updater(lambda m: self.place_cover())
        self.tag = h["tag"]
        self.title = VGroup(h["hl"], h["t1"], h["t2"])
        self.add(self.room.shell, self.shadow, self.sl, self.heart, self.title, self.tag, self.cover)
        self.wait(1 / config.frame_rate)
        sl = self.sl
        sl.idle()
        # waking: a blink, the lids lift, the lamp of consciousness lights
        self.play(sl.to(open=0.0, awake=0.0, face="asleep", run_time=0.14, rate_func=linear))
        self.play_at(T.word("hook", "Արթնանում") + 0.2, sl.to(open=1.0, awake=1.0, face="uneasy", run_time=0.5))
        t = T.word("hook", "աչքերդ")
        for dt_, look in ((0.0, (-1, 0)), (0.33, (1, 0)), (0.66, (0, 1)), (1.0, (0, 0))):
            self.play_at(t + dt_, sl.to(lx=look[0], ly=look[1], run_time=0.2))
        # cannot move: the muscles are off (grey), three padlocks
        self.pads = self.locks()
        self.play_at(T.word("hook", "կարողանում"), sl.to(tone=-1.0, face="strain", run_time=0.45),
                     LaggedStart(self.snap(self.pads[0]), self.snap(self.pads[1]), lag_ratio=0.5, run_time=0.45))
        self.play_at(T.word("hook", "շարժվել") + 0.05, self.snap(self.pads[2]), run_time=0.28)
        self.play(sl.to(sweat_a=1.0, run_time=0.2))
        self.play(sl.to(sweat=1.0, run_time=0.7, rate_func=rate_functions.ease_in_sine))
        sl.put(sweat_a=0.0, sweat=0.0)
        # someone is in the room: the eyes go to the shadow, it grows, the heart races
        self.heart.target = 2.5
        self.play_at(T.word("hook", "սենյակում"), sl.to(lx=1.0, ly=0.15, face="afraid", run_time=0.25))
        tall = shadow_figure(self.room, grow=1.0).set_z_index(-4)
        self.play_at(T.word("hook", "ինչ-որ"), Transform(self.shadow, tall), run_time=0.6,
                     rate_func=rate_functions.ease_in_out_sine)
        eyes = self.shadow[1]
        self.play_at(T.word("hook", "կա։"), eyes.animate(rate_func=there_and_back).set_opacity(0.0), run_time=0.3)

    # ---------------------------------------------------------------- khipilik
    def khipilik(self):
        T = self.T
        sl, room = self.sl, self.room
        self.play_at(T.start("khipilik") + 0.02, FadeOut(self.title, shift=UP * px(30)), self.set_source("khipilik"),
                     self.heart.fade(1.0, 0.0), run_time=0.45)
        self.heart.target = 1.0
        # the shadow shrinks, hops onto the chest and takes a shape
        seat = sl.pt("chest")
        im = imp(200).shift(seat)
        hop = self.shadow.animate(path_arc=-0.9, rate_func=rate_functions.ease_in_out_sine).scale(0.38).move_to(
            seat + UP * px(90)).set_opacity(0.0)
        self.play_at(T.word("khipilik", "նրան") - 0.35, hop,
                     FadeIn(im, scale=0.5, rate_func=squish_rate_func(smooth, 0.55, 1.0)), FadeOut(self.pads),
                     sl.to(lx=0.75, ly=0.5, run_time=0.75), run_time=0.75)
        self.drop(self.shadow)
        name = pill("խիպիլիկ", INK, PANEL, size=46, weight=900, line=PANEL).move_to(seat + UP * px(246))
        self.play_at(T.word("khipilik", "խիպիլիկ") + 0.25, FadeIn(name, scale=0.5), run_time=0.35,
                     rate_func=rate_functions.ease_out_back)
        # closer: the bed fills the picture
        self.play_at(T.word("khipilik", "ասում"), self.cam_to(**BED_VIEW), FadeOut(self.src), run_time=0.8,
                     rate_func=rate_functions.ease_in_out_sine)
        src2 = self.hud(source(SRC["khipilik"]))
        self.play(FadeIn(src2), run_time=0.3)
        # it sits down heavily on the chest
        strokes = VGroup()
        for sx, ang in ((-1, 0.5), (-1, 0.05), (1, 0.05), (1, 0.5)):
            d = np.array([sx * np.cos(ang), np.sin(ang), 0.0])
            a0 = seat + np.array([sx * px(86), px(18), 0.0])
            strokes.add(Line(a0, a0 + d * px(46), stroke_color=PANEL, stroke_width=sw(7)))
        self.play_at(T.word("khipilik", "նստում"), im.animate(rate_func=rate_functions.ease_out_sine).shift(UP * px(44)),
                     run_time=0.22)
        self.play(im.animate(rate_func=rate_functions.ease_in_sine).shift(DOWN * px(56)), run_time=0.16)
        self.play(sl.to(dent=1.0, face="strain", breath=0.5, run_time=0.3),
                  im.animate(rate_func=there_and_back, run_time=0.3).stretch(0.9, 1, about_edge=DOWN),
                  LaggedStart(*[Create(s_) for s_ in strokes], lag_ratio=0.1, run_time=0.3))
        self.play(FadeOut(strokes), run_time=0.3)
        # the breath shrinks to a dot
        mouth = sl.pt("mouth")
        puff = VGroup(*[Circle(radius=px(r), fill_color=PANEL, fill_opacity=0.92, stroke_color=INK, stroke_width=sw(3)).move_to(
            mouth + np.array([px(x), px(y), 0.0])) for r, x, y in ((20, 66, 36), (14, 44, 14), (26, 96, 20))])
        self.play_at(T.word("khipilik", "չի") - 0.25, FadeIn(puff, scale=0.4), run_time=0.3)
        self.play_at(T.word("khipilik", "թողնում"), puff.animate.scale(0.12).move_to(mouth + RIGHT * px(16)),
                     sl.to(breath=0.12, o=5.0, run_time=0.9), run_time=0.9, rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeOut(puff), run_time=0.2)
        # another tradition's picture: push onto the imp and cut to Fuseli's painting, the demon where the imp sat
        frame_px = (110, 400, 970, 1034)  # the painting on screen: x0, y0, x1, y1
        inc = (611, 600)  # where the demon sits in it
        img = ImageMobject(str(PAINTING))
        img.stretch_to_fit_width(px(frame_px[2] - frame_px[0])).stretch_to_fit_height(px(frame_px[3] - frame_px[1]))
        img.move_to(P((frame_px[0] + frame_px[2]) / 2, (frame_px[1] + frame_px[3]) / 2))
        fr = Rectangle(width=img.width, height=img.height, stroke_color=INK, stroke_width=sw(7), fill_opacity=0).move_to(img)
        imp_c = im.get_center()
        s_push = 0.5
        target_c = imp_c + np.array([s_push * px(540 - inc[0]), -s_push * px(960 - inc[1]), 0.0])
        cam = self.camera.frame
        self.play_at(T.word("khipilik", "Իսկ"),
                     cam.animate(rate_func=rate_functions.ease_in_sine).set(width=9.0 * s_push).move_to(target_c),
                     FadeOut(src2), FadeOut(name), run_time=0.55, sfx="whoosh", sfx_when="end")
        veil = self.hud(Rectangle(width=9.2, height=16.2, fill_color=BG, fill_opacity=1, stroke_width=0)).set_z_index(20)
        img_h, fr_h = self.hud(img.copy()).set_z_index(21), self.hud(fr.copy()).set_z_index(22)
        self.play(FadeIn(veil), FadeIn(img_h), FadeIn(fr_h), run_time=0.3)
        sl.idle(False)
        self.drop(room.shell, sl, im, self.tag, veil, img_h, fr_h)
        cam.set(width=9.0).move_to(ORIGIN)
        self.place_cover()
        img.set_z_index(21)
        fr.set_z_index(22)
        self.src = source(SRC["khipilik"])
        self.add(img, fr)
        cap = pill("Հենրի Ֆյուզելի, «Մղձավանջ», 1781 · նկար", PANEL, INK, size=30, weight=750, line=INK).move_to(P(540, 1088))
        cap.set_z_index(23)
        other = pill("այլ ավանդույթ", MINT, INK, size=32, weight=850, line=INK, pad=(30, 20)).rotate(-0.05).move_to(P(252, 404))
        other.set_z_index(23)
        self.play_at(T.word("khipilik", "Ֆյուզելին"), FadeIn(cap, shift=UP * px(14)), FadeIn(self.src), run_time=0.4)
        self.play_at(T.word("khipilik", "կտավում"), FadeIn(other, scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        t_push = T.word("khipilik", "պատկերել")
        self.play_at(t_push, self.cam_to(0.9, inc, inc), run_time=max(0.5, T.end("khipilik") - t_push - 0.05),
                     rate_func=rate_functions.ease_out_sine)
        self.painting = Group(img, fr, cap, other)

    # ---------------------------------------------------------------- switch
    def switch(self):
        T = self.T
        sl, room = self.sl, self.room
        img, fr, cap, other = self.painting
        # the painting flips over like a card; on its back, our bedroom, lit a little
        self.play_at(T.start("switch") + 0.02, img.animate.stretch(0.02, 0), fr.animate.stretch(0.02, 0),
                     cap.animate.stretch(0.02, 0).set_opacity(0), other.animate.set_opacity(0), self.cam_home(),
                     FadeOut(self.src), run_time=0.24, rate_func=rate_functions.ease_in_sine)
        self.drop(img, fr, cap, other)
        room.light, room.sx, room.sw_a, room.rocker = 0.15, 0.02, 0.0, 1.0
        room.refresh()
        sl.put(face="asleep", open=0.0, lamp=0.0, awake=0.0, brain=0.0, tone=0.0, dent=0.0, breath=1.0, lx=0.0, ly=0.0)
        self.add(room.shell, sl)
        sl.idle()
        self.sfx("swish")
        self.play(room.to(sx=1.0, also=(sl,), run_time=0.26, rate_func=rate_functions.ease_out_sine))
        self.add(self.tag)
        # not a spirit: the imp is only a dashed outline, crossed out
        ghost = imp(200, ghost=True).shift(sl.pt("chest"))
        self.play_at(T.word("switch", "ոգի") + 0.04, FadeIn(ghost), run_time=0.25)
        x = cross_mark(96, PINK, 15).move_to(ghost)
        self.play_at(T.word("switch", "չէ"), Create(x[0]), Create(x[1]), run_time=0.3)
        term = label("քնի կաթված", size=74, weight=900).move_to(P(540, 252))
        brush = brush_stroke(term.width + px(60), term.height * 0.8, MINT).move_to(term.get_center() + DOWN * px(8))
        brush.set_z_index(-1)
        self.play_at(T.word("switch", "Դա", 0) - 0.1, FadeOut(VGroup(ghost, x)), run_time=0.3)
        self.play_at(T.word("switch", "քնի"), FadeIn(brush, scale=0.7), Write(term), self.set_source("switch"), run_time=0.6)
        self.term = VGroup(brush, term)
        # everything starts with a switch: most of the voluntary muscles; up = on = teal
        self.play_at(T.word("switch", "սկսվում"), room.to(sw_a=1.0, run_time=0.6), run_time=0.6)
        self.play_at(T.word("switch", "անջատիչից"), sl.to(tone=1.0, run_time=0.5))
        # REM sleep, when you often dream: the bubble with the runner, the brain busy
        rem = pill("REM քուն", MINT, INK, size=32, weight=850, line=INK, pad=(30, 20)).move_to(room.R(548, 842))
        self.play_at(T.word("switch", "Արագ"), FadeIn(rem, scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        b = self.bubble()
        pic = self.start_dream()
        head_top = sl.pt("badge")
        self.play_at(T.word("switch", "երազ") - 0.25, FadeIn(b["tail"], scale=0.3), GrowFromPoint(b["cloud"], head_top),
                     sl.to(brain=1.0, run_time=0.5), run_time=0.5)
        self.add(pic)
        self.bub, self.dream_pic = b, pic
        # the brain reaches for the switch and holds the muscles down
        a0 = sl.pt("badge") + RIGHT * px(26)
        knob = room.R(SWITCH_C[0] - 27, SWITCH_C[1] - 27)
        wire = VMobject(stroke_color=PINK, stroke_width=sw(7))
        wire.set_points_smoothly([a0, room.R(356, 654), room.R(560, 680), room.R(700, 660), knob])
        wire.cap_style = CapStyleType.ROUND
        t_press = T.word("switch", "ճնշում")
        self.play_at(t_press - 0.45, Create(wire), run_time=0.5, rate_func=rate_functions.ease_in_out_sine)
        self.play_at(t_press + 0.1, room.to(rocker=0.0, run_time=0.16, rate_func=rate_functions.ease_in_sine),
                     run_time=0.16, sfx="thud", sfx_when="end")
        self.play(sl.to(tone=-1.0, drop=1.0, run_time=0.6), Uncreate(wire), run_time=0.6)
        # most of them, not every one: a fingertip still twitches
        tw = Circle(radius=px(22), stroke_color=TEAL, stroke_width=sw(6), fill_opacity=0).move_to(sl.pt("hand"))
        self.play_at(T.word("switch", "մեծ"), sl.to(fing=1.0, run_time=0.15), FadeIn(tw, scale=0.4), run_time=0.15)
        self.play(sl.to(fing=0.0, run_time=0.35), tw.animate.scale(1.6).set_opacity(0), run_time=0.35)
        self.drop(tw)
        # ... which helps you not to play the dream out in bed: a dashed ghost leg kicks, and is crossed out
        kick = ValueTracker(0.0)

        def ghost_leg():
            a = kick.get_value()
            hip_ = np.array([476.0, 756.0])
            p1 = np.radians(-8 - 62 * a)
            p2 = p1 + np.radians(58) * (1 - min(1.0, a * 1.4))
            knee = hip_ + 84 * np.array([np.cos(p1), np.sin(p1)])
            foot = knee + 84 * np.array([np.cos(p2), np.sin(p2)])
            g = VGroup(DashedLine(room.R(*hip_), room.R(*knee), dash_length=px(16), stroke_color=PANEL, stroke_width=sw(13)),
                       DashedLine(room.R(*knee), room.R(*foot), dash_length=px(16), stroke_color=PANEL, stroke_width=sw(13)))
            bt = max(0.0, (a - 0.55) / 0.45)
            ball_p = foot + np.array([30.0, -20.0]) + bt * np.array([110.0, -120.0]) + np.array([0.0, 90.0 * bt * bt])
            g.add(DashedVMobject(Circle(radius=px(22), stroke_color=PANEL, stroke_width=sw(5)).move_to(room.R(*ball_p)),
                                 num_dashes=9))
            return g

        gl = always_redraw(ghost_leg)
        self.at(T.word("switch", "երազներդ"))
        self.add(gl)
        self.play(kick.animate.set_value(1.0), run_time=0.85, rate_func=rate_functions.ease_in_out_sine)
        gl.clear_updaters()
        x2 = cross_mark(110, PINK, 16).move_to(room.R(590, 660))
        self.play_at(T.word("switch", "չխաղաս"), Create(x2[0]), Create(x2[1]), run_time=0.3)
        self.play(FadeOut(VGroup(gl, x2)), run_time=0.35)
        # what stays on: the eyes (under the lids) and the breathing. Closer.
        self.play_at(T.word("switch", "Աչքերդ") - 0.5, self.cam_to(0.62, (243, 706), (400, 650)), FadeOut(self.term),
                     FadeOut(self.src), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        self.play_at(T.word("switch", "Աչքերդ") + 0.15, sl.to(lid=1.0, lx=-1.0, run_time=0.22))
        for lx in (1.0, -1.0, 1.0, -0.6):
            self.play(sl.to(lx=lx, run_time=0.22))
        self.play_at(T.word("switch", "շարունակում", 1), sl.to(band=1.0, breath=2.6, lx=0.0, run_time=0.4))
        self.rem = rem

    # ---------------------------------------------------------------- mismatch: the showcase
    def lanes(self) -> dict:
        g = {}
        for key, (y0, y1) in (("top", LANE1), ("bot", LANE2)):
            g[key] = RoundedRectangle(width=px(TX1 - TX0), height=px(y1 - y0), corner_radius=px(16), fill_color=FAINT,
                                      fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(
                P((TX0 + TX1) / 2, (y0 + y1) / 2))
        g["l_top"] = label("գիտակցություն", size=36, weight=850)
        g["l_top"].move_to(P(TX0, LANE1[1] + 34), aligned_edge=LEFT)
        g["l_bot"] = label("մկաններ", size=36, weight=850)
        g["l_bot"].move_to(P(TX0, LANE2[1] + 34), aligned_edge=LEFT)
        g["wake"] = DashedLine(P(WAKE_X, LANE1[0] - 22), P(WAKE_X, LANE2[1] + 16), dash_length=px(12), stroke_color=INK,
                               stroke_width=sw(4))
        g["l_wake"] = label("արթնացում", size=34, weight=850).move_to(P(WAKE_X, LANE1[0] - 44))
        return g

    def mismatch(self):
        T = self.T
        sl, room = self.sl, self.room
        # the bedroom goes down into the strip; two tracks: consciousness and muscles
        ln = self.lanes()
        head = ValueTracker(TX0)
        top_on = ValueTracker(0.0)
        bot_x = ValueTracker(TX1 + 100.0)
        self.trk = dict(head=head, top_on=top_on, bot_x=bot_x)

        def fill(y, color, x_from):
            x1 = min(head.get_value(), TX1 - 3)
            x0 = min(x_from, x1)
            w = max(x1 - x0, 0.5)
            return Rectangle(width=px(w), height=px(y[1] - y[0] - 6), fill_color=color, fill_opacity=1 if w > 1 else 0,
                             stroke_width=0).move_to(P(x0 + w / 2, (y[0] + y[1]) / 2))

        top_fill = always_redraw(lambda: fill(LANE1, YELLOW, WAKE_X if top_on.get_value() > 0.5 else TX1 + 100))
        bot_fill = always_redraw(lambda: fill(LANE2, TEAL, bot_x.get_value()))
        play = always_redraw(lambda: VGroup(
            Line(P(head.get_value(), LANE1[0] - 16), P(head.get_value(), LANE2[1] + 12), stroke_color=INK, stroke_width=sw(6)),
            Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).scale(px(13)).rotate(PI).move_to(
                P(head.get_value(), LANE1[0] - 24))))
        ic_top = always_redraw(lambda: bulb_icon(44, lit=1.0 if (top_on.get_value() > 0.5 and head.get_value() >= WAKE_X) else 0.0
                                                 ).move_to(P(TX1 - 40, (LANE1[0] + LANE1[1]) / 2)))
        ic_bot = always_redraw(lambda: switch_icon(50, on=1.0 if head.get_value() >= bot_x.get_value() else 0.0).move_to(
            P(TX1 - 40, (LANE2[0] + LANE2[1]) / 2)))
        frames = VGroup(*[ln[k_].copy().set_fill(opacity=0) for k_ in ("top", "bot")])
        t0 = T.start("mismatch") + 0.02
        self.stop_dream(self.dream_pic)
        self.play_at(t0, self.cam_home(), room.to(k=MINI_K, c=P(*MINI_C), lab_a=0.0, also=(sl,), run_time=0.6),
                     FadeOut(VGroup(self.bub["cloud"], self.bub["tail"], self.dream_pic, self.rem)),
                     sl.to(band=0.0, lid=0.0, breath=1.0, drop=0.0, brain=0.0, lamp=1.0, awake=0.0, run_time=0.6),
                     self.tag.animate.set_opacity(0), FadeIn(VGroup(ln["top"], ln["bot"]), shift=RIGHT * px(40)),
                     self.set_source("mismatch"), run_time=0.6)
        self.add(top_fill, bot_fill, frames, ic_top, ic_bot, play)
        self.play(FadeIn(VGroup(ln["l_top"], ln["l_bot"])), Create(ln["wake"]), FadeIn(ln["l_wake"]), run_time=0.4)
        # pass 1, the usual morning: both come on at the same moment
        t_wake = T.word("mismatch", "միասին")
        t_go = T.word("mismatch", "գիտակցությունդ")
        self.play_at(t_go, head.animate.set_value(WAKE_X), run_time=max(0.4, t_wake - t_go), rate_func=linear)
        top_on.set_value(1.0)
        bot_x.set_value(WAKE_X)
        ck = check_mark(64, TEAL, 14).move_to(P(WAKE_X + 46, (LANE1[1] + LANE2[0]) / 2))
        self.play(head.animate(rate_func=linear, run_time=1.45).set_value(TX1 - 60), room.to(rocker=1.0, run_time=0.2),
                  sl.to(open=1.0, awake=1.0, tone=1.0, sit=1.0, stretch=1.0, face="yawn", run_time=0.8),
                  Succession(Wait(0.3), Create(ck, run_time=0.3)))
        self.play(sl.to(face="smile", stretch=0.0, run_time=0.3))
        # but sometimes: wipe back, and consciousness gets ahead
        self.play_at(T.word("mismatch", "Բայց"), head.animate.set_value(TX0), FadeOut(ck), room.to(rocker=0.0, run_time=0.3),
                     sl.to(open=0.0, awake=0.0, tone=-1.0, sit=0.0, face="asleep", run_time=0.4), run_time=0.4, sfx="swish")
        top_on.set_value(0.0)
        bot_x.set_value(TX1 + 100.0)
        band_w0 = 120.0
        t_cross = T.word("mismatch", "ընկնում")
        self.play_at(T.word("mismatch", "գիտակցությունն"), head.animate.set_value(WAKE_X),
                     run_time=max(0.3, t_cross - T.word("mismatch", "գիտակցությունն")), rate_func=linear)
        top_on.set_value(1.0)
        band = always_redraw(lambda: VGroup(
            Rectangle(width=px(max(head.get_value() - WAKE_X, 1)), height=px(LANE2[1] - LANE1[0] + 16), fill_color=PINK,
                      fill_opacity=0.16, stroke_width=0).move_to(P((WAKE_X + head.get_value()) / 2, (LANE1[0] + LANE2[1]) / 2)),
            hatch(WAKE_X, max(head.get_value(), WAKE_X + 1), LANE1[0] - 8, LANE2[1] + 8)))
        self.add(band)
        self.bring_to_front(play)
        self.play(head.animate(rate_func=linear, run_time=0.6).set_value(WAKE_X + band_w0),
                  sl.to(open=1.0, awake=1.0, face="afraid", lx=0.6, run_time=0.4))
        brk_y = LANE2[1] + 26

        def bracket():
            x1 = head.get_value()
            return stroke_path([P(WAKE_X, brk_y - 10), P(WAKE_X, brk_y), P(x1, brk_y), P(x1, brk_y - 10)], PINK, sw(6))

        brk = always_redraw(bracket)
        name = label("քնի կաթված", size=46, weight=900, color=PINK)
        name.move_to(P(WAKE_X, brk_y + 48), aligned_edge=LEFT)
        self.sfx("chime")
        self.add(brk)
        self.play(FadeIn(name, shift=UP * px(12)), run_time=0.3)
        # awake, and the muscle switch still off: padlocks
        mini_pads = self.locks()
        self.play_at(T.word("mismatch", "արթուն"), sl.to(lx=-0.8, run_time=0.2))
        self.play(sl.to(lx=0.8, ly=0.2, run_time=0.2))
        self.play_at(T.word("mismatch", "մկանների"), LaggedStart(*[self.snap(m) for m in mini_pads], lag_ratio=0.3), run_time=0.6)
        # for a few seconds ... sometimes a few minutes
        mins = ValueTracker(0.0)
        watch = always_redraw(lambda: mini_clock(25, mins.get_value()).move_to(P(650, LANE1[0] - 44)))
        unit = label("վայրկյաններ", size=32, weight=850).move_to(P(686, LANE1[0] - 44), aligned_edge=LEFT)
        self.at(T.word("mismatch", "քանի", 0) - 0.1)
        self.add(watch)
        self.play(FadeIn(unit), run_time=0.3)
        t_min = T.word("mismatch", "քանի", 1)
        self.play(mins.animate(rate_func=linear).set_value(40), run_time=max(0.2, t_min - self.now - 0.02))
        unit2 = label("րոպեներ", size=32, weight=850).move_to(P(686, LANE1[0] - 44), aligned_edge=LEFT)
        self.play_at(t_min, head.animate.set_value(WAKE_X + 330), mins.animate(rate_func=linear).set_value(40 + 60 * 5),
                     Transform(unit, unit2), run_time=0.9, rate_func=rate_functions.ease_in_out_sine)
        # the pause: the gap closes: the muscles come on, the locks open
        bot_x.set_value(WAKE_X + 330)
        opened = self.locks(opened=True)
        self.play_at(T.speech_end("mismatch") + 0.05, head.animate(rate_func=linear, run_time=0.7).set_value(TX1 - 60),
                     room.to(rocker=1.0, run_time=0.2), sl.to(tone=1.0, face="smile", fing=1.0, lx=0.0, ly=0.0, run_time=0.5),
                     *[Transform(a, b_, run_time=0.4) for a, b_ in zip(mini_pads, opened)])
        self.play(mini_pads.animate.shift(DOWN * px(30)).set_opacity(0), run_time=0.25)
        self.drop(mini_pads)
        watch.clear_updaters()
        self.track_stuff = VGroup(ln["top"], ln["bot"], ln["l_top"], ln["l_bot"], ln["wake"], ln["l_wake"], frames, name, unit)
        self.track_live = [top_fill, bot_fill, play, ic_top, ic_bot, band, brk, watch]

    # ---------------------------------------------------------------- presence
    def presence(self):
        T = self.T
        sl, room = self.sl, self.room
        # and the someone? down into the bedroom again: awake, locked
        for m in self.track_live:
            m.clear_updaters()
        tracks = VGroup(self.track_stuff, *self.track_live)
        self.play_at(T.start("presence") + 0.02, FadeOut(tracks, shift=UP * px(80)),
                     room.to(k=1.0, c=P(*HOME), rocker=0.0, sw_a=0.0, also=(sl,), run_time=0.8),
                     sl.to(tone=-1.0, fing=0.0, face="afraid", lx=1.0, ly=0.1, run_time=0.8), self.set_source("presence"),
                     run_time=0.8, sfx="whoosh", sfx_when="mid")
        self.pads = self.locks()
        self.tag.set_opacity(1)
        self.play(FadeIn(self.pads), FadeIn(self.tag), run_time=0.3)
        # not everybody senses it: three beds, a shadow by one of them
        beds = VGroup(*[mini_bed(shadow=(i == 2)).move_to(P(250 + 290 * i, 1078)) for i in range(3)])
        self.play_at(T.word("presence", "Ոչ"), LaggedStart(*[FadeIn(b_, shift=UP * px(20)) for b_ in beds], lag_ratio=0.2),
                     run_time=0.7)
        q = label("?", size=170, weight=900, color=PINK).move_to(room.R(590, 540))
        self.play_at(T.word("presence", "պատճառը"), FadeIn(q, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        # one of the explanations: dream pictures mix with the real room
        maybe = pill("հնարավոր բացատրություն", MINT, INK, size=30, weight=850, line=INK, pad=(30, 20))
        maybe.move_to(P(X1 - 8, Y0 + 2), aligned_edge=RIGHT).set_z_index(3)
        b = self.bubble()
        pic = self.start_dream()
        self.play_at(T.word("presence", "Բացատրություններից") - 0.1, FadeOut(q), FadeOut(beds, shift=DOWN * px(20)),
                     FadeIn(maybe, scale=0.6), FadeIn(b["tail"], scale=0.3), GrowFromPoint(b["cloud"], sl.pt("badge")),
                     sl.to(lx=0.0, ly=0.9, run_time=0.45), run_time=0.45)
        self.add(pic)
        puffs = b["cloud"][0]
        cx, cy = BUBBLE_C
        torn = VGroup(*[p for p in puffs if (p.get_center()[0] > P(cx + 140, 0)[0])])
        self.play_at(T.word("presence", "երազի"), FadeOut(torn, shift=RIGHT * px(30)), run_time=0.35)
        rng = np.random.default_rng(509)
        start = P(cx + BUBBLE_WH[0] / 2 - 20, cy)
        blobs, moves = VGroup(), []
        for i in range(18):
            if i % 5 == 4:  # some settle on the curtain
                tx, ty = rng.uniform(610, 660), rng.uniform(450, 660)
            else:  # most gather over the chair and the coat
                tx, ty = rng.uniform(850, 992), rng.uniform(560, 860)
            bl = Circle(radius=px(rng.uniform(22, 48)), fill_color=PINK, fill_opacity=rng.uniform(0.14, 0.26),
                        stroke_width=0).move_to(start).set_z_index(1)
            blobs.add(bl)
            moves.append(Succession(FadeIn(bl, scale=0.3, run_time=0.15),
                                    bl.animate(path_arc=rng.uniform(-0.9, -0.2), rate_func=rate_functions.ease_out_sine,
                                               run_time=1.3).move_to(P(tx, ty))))
        self.dream_speed = 4.0
        t_mix = T.word("presence", "պատկերները")
        t_search = T.word("presence", "անշարժ")
        self.play_at(t_mix, LaggedStart(*moves, lag_ratio=0.1), run_time=max(1.2, t_search - t_mix - 0.15))
        self.blobs = blobs
        # the helpless brain looks for danger: a search beam from the head stops on the chair
        hc = np.array([243.0, 706.0])
        ang = ValueTracker(-128.0)

        def edge(a_deg):
            a = np.radians(a_deg)
            d = np.array([np.cos(a), np.sin(a)])
            ts = []
            for lim, i in ((X1 - 8, 0), (X0 + 8, 0), (Y0 + 8, 1), (FLOOR - 2, 1)):
                if abs(d[i]) > 1e-6:
                    t_ = (lim - hc[i]) / d[i]
                    if t_ > 0:
                        ts.append(t_)
            p = hc + d * min(ts)
            return room.R(p[0], p[1])

        def beam():
            a = ang.get_value()
            return VGroup(Polygon(room.R(*hc), edge(a - 7), edge(a + 7), fill_color=PINK, fill_opacity=0.24, stroke_width=0),
                          Line(room.R(*hc), edge(a), stroke_color=PINK, stroke_width=sw(3.5), stroke_opacity=0.8))

        bm = always_redraw(beam)
        self.at(t_search)
        self.stop_dream(pic)
        self.play(FadeOut(VGroup(b["cloud"], b["tail"], pic)), sl.to(lx=-0.6, ly=1.0, run_time=0.4), run_time=0.4)
        t_look = T.word("presence", "վտանգ")
        self.at(t_look - 1.05)
        self.add(bm)
        self.play(ang.animate.set_value(-6.0), sl.to(lx=1.0, ly=0.1, run_time=1.0), run_time=1.0,
                  rate_func=rate_functions.ease_in_out_sine)
        # there the shadow takes a shape (one form a presence can take)
        self.shadow = shadow_figure(room, squat=1.0, eyes=0.0).set_z_index(-4)
        tall = shadow_figure(room, grow=1.0, eyes=0.0).set_z_index(-4)
        self.heart.a = 0.0
        self.heart.target = 2.6
        self.play(FadeIn(self.shadow), run_time=0.2)
        self.play(Transform(self.shadow, tall), blobs.animate.set_opacity(0.3), sl.to(face="afraid", run_time=0.9),
                  self.heart.fade(0.0, 1.0), run_time=0.8, rate_func=rate_functions.ease_in_out_sine)
        bm.clear_updaters()
        eyes = VGroup(*[Circle(radius=px(6.5), fill_color=PINK, fill_opacity=1, stroke_width=0).move_to(e.get_center())
                        for e in tall[1]])
        self.play(FadeIn(eyes, scale=2.5), FadeOut(bm), run_time=0.3)
        # Alishan: also among the illnesses
        book = open_book(360, 150).move_to(P(300, 506))
        ribbon = pill("Ղևոնդ Ալիշան", MINT, INK, size=32, weight=850, line=INK, pad=(30, 18)).move_to(P(300, 424))
        bk = VGroup(book, ribbon).set_z_index(2)
        self.play_at(T.word("presence", "Ղևոնդ"), FadeIn(bk, shift=RIGHT * px(120)), run_time=0.5,
                     rate_func=rate_functions.ease_out_cubic)
        also = pill("նաև հիվանդություն", PANEL, INK, size=36, weight=850, line=INK).move_to(P(700, 468)).set_z_index(3)
        self.play_at(T.word("presence", "հիվանդությունների"), FadeIn(also, scale=0.6), run_time=0.4,
                     rate_func=rate_functions.ease_out_back)
        quote = pill("«երազախառն կարծում է»", YELLOW, INK, size=40, weight=900, line=INK).move_to(P(602, 606)).set_z_index(3)
        self.play_at(T.word("presence", "երազախառն") - 0.1, FadeIn(quote, scale=0.3, target_position=book.get_center() + RIGHT * px(80)),
                     run_time=0.5, rate_func=rate_functions.ease_out_cubic)
        # the figure goes back to what it was made of: a chair, a coat, thinning mist
        self.heart.target = 1.0
        self.play_at(T.word("presence", "թե") - 0.05, FadeOut(self.shadow), FadeOut(eyes), blobs.animate.set_opacity(0.07),
                     sl.to(face="uneasy", lx=0.0, ly=0.0, run_time=1.2), self.heart.fade(1.0, 0.0), run_time=1.2)
        self.presence_stuff = VGroup(bk, also, quote, blobs, maybe)

    # ---------------------------------------------------------------- numbers
    def numbers(self):
        T = self.T
        sl, room = self.sl, self.room
        self.play_at(T.start("numbers") + 0.02, FadeOut(self.presence_stuff), FadeOut(self.pads), FadeOut(self.tag),
                     room.to(c=P(HOME[0] - 1120, HOME[1]), also=(sl,), run_time=0.55, rate_func=rate_functions.ease_in_sine),
                     self.set_source("numbers"), run_time=0.55)
        sl.idle(False)
        self.drop(room.shell, sl)
        base, per = 800, 10.0
        ax_x = 150
        axis = VGroup(Line(P(ax_x, base), P(990, base), stroke_color=INK, stroke_width=sw(5)))
        ticks = VGroup()
        for v in (10, 20):
            axis.add(Line(P(ax_x, base - v * per), P(990, base - v * per), stroke_color=FAINT, stroke_width=sw(3)))
        for v in (0, 10, 20):
            ticks.add(label(f"{v}%" if v == 20 else str(v), size=28, color=DIM, weight=750).move_to(P(ax_x - 42, base - v * per)))
        head = pill("2011 թ. ամփոփում", PANEL, INK, size=36, weight=900, line=INK)
        head.move_to(P(110, 418), aligned_edge=LEFT)
        self.play(LaggedStart(*[Create(m) for m in axis], lag_ratio=0.15), FadeIn(ticks), run_time=0.6)
        self.play_at(T.word("numbers", "2011"), FadeIn(head, scale=0.6), run_time=0.4, rate_func=rate_functions.ease_out_back)
        note = VGroup(label("կյանքում գոնե", size=32, weight=750), label("մեկ անգամ", size=32, weight=750))
        note[0].move_to(P(116, 484), aligned_edge=LEFT)
        note[1].move_to(P(116, 524), aligned_edge=LEFT)
        self.play_at(T.word("numbers", "կյանքում"), FadeIn(note, shift=UP * px(10)), run_time=0.4)

        def bar(cx, value, color, text, names, people, t_name, t, sfx=None, dashed=False):
            x0, x1 = cx - 80, cx + 80
            v = ValueTracker(0.01)

            def col_():
                r = Rectangle(width=px(x1 - x0), height=px(max(v.get_value() * per, 1)), fill_color=color,
                              fill_opacity=0 if dashed else 1, stroke_color=DIM if dashed else INK, stroke_width=sw(5)).move_to(
                    P(cx, base - v.get_value() * per / 2))
                return DashedVMobject(r, num_dashes=max(8, int(4 + v.get_value() * 1.4)), dashed_ratio=0.6) if dashed else r

            col = always_redraw(col_)
            num = always_redraw(lambda: label(f"{v.get_value():.1f}%".replace(".", ","), size=54, weight=900,
                                              color=DIM if dashed else INK).move_to(P(cx, base - v.get_value() * per - 42)))
            nm = lines(names, 30, (cx, base + 30 + 18 * (len(names) - 1)), weight=850)
            who = label(people, size=28, weight=750, color=DIM).move_to(P(cx, base + 30 + 36 * len(names) + 4)) if people else VGroup()
            self.play_at(t_name, FadeIn(nm, shift=UP * px(10)), *([FadeIn(who, shift=UP * px(10))] if people else []), run_time=0.35)
            self.at(t)
            self.add(col, num)
            self.play(v.animate.set_value(value), run_time=0.8, rate_func=rate_functions.ease_out_cubic)
            if sfx:
                self.sfx(sfx)
            for m in (col, num):
                m.clear_updaters()
            fin = label(text, size=54, weight=900, color=DIM if dashed else INK).move_to(num)
            self.drop(num)
            self.add(fin)
            return VGroup(col, fin, nm, who)

        b1 = bar(280, 7.6, TEAL, "7,6%", ("ընդհանուր", "բնակչության", "խմբեր"), "18 330 մարդ", T.word("numbers", "ընդհանուր"),
                 T.word("numbers", "8") - 0.15)
        b2 = bar(580, 28.3, PINK, "28,3%", ("ուսանողների", "խմբեր"), "9 095 մարդ", T.word("numbers", "ուսանողների"),
                 T.word("numbers", "28") - 0.15, sfx="ding")
        # other studies give other numbers
        b3 = bar(880, 18.8, GREY_OFF, "18,8%", ("Նորվեգիա, 2026",), "", T.word("numbers", "Այլ") - 0.3,
                 T.word("numbers", "Այլ") + 0.1, dashed=True)
        differ = VGroup(RoundedRectangle(width=px(346), height=px(88), corner_radius=px(20), fill_color=MINT, fill_opacity=1,
                                         stroke_color=INK, stroke_width=sw(4)),
                        lines(("գնահատականները", "տարբեր են"), 30, (540, 960), gap=1.1, weight=850))
        differ.move_to(P(836, 414))
        self.play_at(T.word("numbers", "տարբեր"), FadeIn(differ, scale=0.6), run_time=0.4, rate_func=rate_functions.ease_out_back)
        # too little sleep and a mixed-up schedule go with the episodes
        c1 = card(900, 176, radius_px=22).move_to(P(540, 1080))
        mins = ValueTracker(23 * 60.0)
        clk = always_redraw(lambda: mini_clock(40, mins.get_value()).move_to(P(210, 1056)))
        l1 = label("քնի պակաս", size=30, weight=850).move_to(P(210, 1136))
        ys = (1066, 1028, 1078, 1040, 1060)
        dots_ = VGroup(*[dot(8, PINK, INK, 3).move_to(P(398 + 36 * i, y)) for i, y in enumerate(ys)])
        zig = stroke_path([d.get_center() for d in dots_], INK, sw(4))
        l2 = label("խառը ռեժիմ", size=30, weight=850).move_to(P(470, 1136))
        link = lines(("կապված են", "դրվագների հետ"), 36, (790, 1080), weight=900)
        self.play_at(T.word("numbers", "Քնի") - 0.15, FadeIn(c1, scale=0.8), FadeIn(l1), run_time=0.3)
        self.add(clk)
        self.play(mins.animate.set_value(28 * 60.0), run_time=0.6, rate_func=rate_functions.ease_in_out_sine)
        clk.clear_updaters()
        self.play_at(T.word("numbers", "խառը") - 0.05, FadeIn(l2), Create(zig), LaggedStart(*[FadeIn(d, scale=2) for d in dots_],
                                                                                           lag_ratio=0.2), run_time=0.5)
        self.play_at(T.word("numbers", "կապված"), FadeIn(link, shift=LEFT * px(20)), run_time=0.4)
        # ... but why the groups differ is not known
        q = label("?", size=150, weight=900, color=PINK).move_to(P(430, 640))
        self.play_at(T.word("numbers", "ինչու"), FadeIn(q, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("numbers", "հայտնի"), pop(b1[0], 1.08), pop(b2[0], 1.04), pop(q, 1.2), run_time=0.6)
        self.chart = VGroup(axis, ticks, head, note, b1, b2, b3, differ, c1, clk, l1, zig, dots_, l2, link, q)

    # ---------------------------------------------------------------- doctor
    def doctor(self):
        T = self.T
        sl, room = self.sl, self.room
        room.light, room.c, room.k, room.rocker, room.sw_a, room.lab_a = 1.0, np.array(P(HOME[0] + 1120, HOME[1])), 1.0, 0.0, 1.0, 1.0
        room.refresh()
        sl.put(face="calm", open=1.0, lamp=1.0, awake=1.0, tone=0.0, lx=0.0, ly=0.0, sit=0.0, stretch=0.0, turn=0.0, fing=0.0)
        self.add(room.shell, sl)
        sl.idle()
        self.play_at(T.start("doctor") + 0.02, FadeOut(self.chart, shift=LEFT * px(300)),
                     room.to(c=P(*HOME), also=(sl,), run_time=0.6, rate_func=rate_functions.ease_out_cubic),
                     self.set_source("doctor"), run_time=0.6)
        fl = VGroup(*[padlock(52, opened=True).rotate(a).move_to(room.R(x, 926)) for x, a in ((300, 0.5), (392, -0.35), (500, 0.2))])
        self.play(FadeIn(fl), run_time=0.25)
        ck = check_mark(86, TEAL, 17).move_to(room.R(106, 560))
        self.play_at(T.word("doctor", "վտանգավոր"), sl.to(face="smile", run_time=0.4), run_time=0.4)
        self.play_at(T.word("doctor", "չէ") - 0.05, Create(ck), FadeOut(fl, shift=DOWN * px(16)), run_time=0.3)
        self.play_at(T.word("doctor", "ինքն"), room.to(rocker=1.0, run_time=0.25), run_time=0.25)
        self.play(sl.to(tone=1.0, sit=0.45, stretch=0.6, face="yawn", run_time=0.6))
        self.play(sl.to(stretch=0.0, face="smile", run_time=0.4))
        # two things that may help (advice, not a promise: no check marks)
        may = pill("կարող է օգնել", MINT, INK, size=32, weight=850, line=INK, pad=(30, 18)).move_to(P(540, 980)).set_z_index(3)
        k1 = card(452, 176, radius_px=22).move_to(P(300, 1090))
        leaves = VGroup()
        for i in range(3):
            lf = VGroup(RoundedRectangle(width=px(70), height=px(78), corner_radius=px(10), fill_color=PANEL, fill_opacity=1,
                                         stroke_color=INK, stroke_width=sw(4)),
                        Rectangle(width=px(70), height=px(16), fill_color=TEAL, fill_opacity=1, stroke_color=INK,
                                  stroke_width=sw(4)).shift(UP * px(31)),
                        mini_clock(18, 23 * 60).shift(DOWN * px(8)))
            leaves.add(lf.move_to(P(266 + 86 * i, 1066)))
        clk1 = mini_clock(38, 23 * 60).move_to(P(146, 1066))
        l1 = label("կանոնավոր քուն", size=32, weight=850).move_to(P(300, 1148))
        self.play_at(T.word("doctor", "Կարող"), FadeIn(may, scale=0.6), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("doctor", "կանոնավոր") - 0.15, FadeIn(k1, scale=0.8), FadeIn(clk1), FadeIn(l1), run_time=0.35)
        self.play(LaggedStart(*[FadeIn(lf, shift=UP * px(16)) for lf in leaves], lag_ratio=0.3), run_time=0.6)
        k2 = card(452, 176, radius_px=22).move_to(P(780, 1090))
        l2 = label("ոչ մեջքի վրա", size=32, weight=850).move_to(P(780, 1148))
        roll = ValueTracker(0.0)
        tiny = always_redraw(lambda: tiny_sleeper(roll.get_value()).move_to(P(780, 1062)))
        self.play_at(T.word("doctor", "մեջքի") - 0.15, FadeIn(k2, scale=0.8), FadeIn(l2), run_time=0.3)
        self.add(tiny)
        self.play_at(T.word("doctor", "չքնելը"), roll.animate.set_value(1.0), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)
        tiny.clear_updaters()
        # if the episodes repeat or worry you: a doctor
        marks = VGroup(*[dot(11, PINK, INK, 3).move_to(lf.get_corner(UR) + LEFT * px(6) + DOWN * px(4)) for lf in leaves])
        self.play_at(T.word("doctor", "կրկնվում"), LaggedStart(*[FadeIn(m, scale=2.2) for m in marks], lag_ratio=0.3), run_time=0.6)
        worry = Head(64, hair=mix(INK, DIM, 0.12), style="messy", face="worried").move_to(P(482, 1066))
        self.play_at(T.word("doctor", "անհանգստացնում"), FadeIn(worry, scale=0.4), sl.to(face="uneasy", sit=0.3, run_time=0.4),
                     run_time=0.4)
        doc = Doctor(height_px=470, pose="stand", face="smile", z=0.5)
        doc.alpha = 0.0
        doc.place(room.R(1040, 904))
        self.add(doc)
        self.play_at(T.word("doctor", "արժե") - 0.2, doc.walk_to(room.R(878, 904), steps=3, run_time=0.9), doc.fade_to(1.0, run_time=0.9),
                     sl.to(lx=1.0, ly=0.3, sit=0.55, face="smile", run_time=0.9), run_time=0.9)
        doc.idle()
        hello = dict(doc.pose)
        hello.update(la=2.45, le=0.5, tilt=-0.06)
        self.play(doc.pose_to(hello, face="grin", run_time=0.4), run_time=0.4)
        self.doc = doc
        self.doctor_stuff = VGroup(ck, may, k1, leaves, clk1, l1, k2, tiny, l2, marks, worry)

    # ---------------------------------------------------------------- long_pointer
    def long_pointer(self):
        T = self.T
        sl, room = self.sl, self.room
        veil = Rectangle(width=9.2, height=px(BAND_TOP - 150), fill_color=BG, fill_opacity=1, stroke_width=0).move_to(
            P(540, (150 + BAND_TOP) / 2)).set_z_index(10)

        # card 1: a dolphin sleeps with one half of the brain at a time
        def brain_halves(a_left, at):
            g = VGroup()
            for sx, lit_ in ((-1, a_left), (1, 1 - a_left)):
                half = VMobject(fill_color=mix(mix(FAINT, DIM, 0.25), YELLOW, lit_), fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(5))
                pts = [np.array([sx * px(8), px(86), 0])]
                pts += [np.array([sx * px(8 + 104 * np.sin(t_)), px(86 * np.cos(t_)), 0]) for t_ in np.linspace(0.25, PI - 0.25, 9)]
                pts += [np.array([sx * px(8), -px(86), 0])]
                half.set_points_smoothly(pts)
                half.add_line_to(pts[0])
                g.add(half)
                for dy, w_ in ((38, 50), (-4, 64), (-44, 46)):
                    g.add(stroke_path([np.array([sx * px(26), px(dy), 0]), np.array([sx * px(26 + w_ * 0.5), px(dy + 12), 0]),
                                       np.array([sx * px(26 + w_), px(dy - 2), 0])], INK, sw(3.5), alpha=0.55, smooth=True))
            return g.move_to(at)

        c1 = card(900, 470, radius_px=30).move_to(P(540, 660)).set_z_index(11)
        dol = icon(ICONS / "1F42C.svg", 250).set_z_index(12)
        swim = ValueTracker(0.0)
        dol_c = P(300, 650)
        dol.move_to(dol_c + px(34) * RIGHT)
        side = ValueTracker(1.0)
        br = brain_halves(1.0, P(720, 650)).set_z_index(12)
        zz = label("զզզ", size=44, weight=900, color=DIM).set_z_index(12)
        zz.move_to(P(782, 512))
        g1 = Group(c1, dol, br, zz)
        self.play_at(T.start("long_pointer") + 0.02, FadeIn(veil), FadeIn(g1, shift=LEFT * px(200)), run_time=0.45,
                     rate_func=rate_functions.ease_out_cubic)
        dol.add_updater(lambda m: m.move_to(dol_c + px(34) * np.array([np.cos(swim.get_value()), np.sin(swim.get_value()), 0])))
        swim.add_updater(lambda m, dt: m.increment_value(dt * 1.6))
        zz.add_updater(lambda m: m.move_to(P(720 + (2 * side.get_value() - 1) * 62, 512)))

        def redraw_brain(m):
            new = brain_halves(side.get_value(), P(720, 650)).set_z_index(12)
            m.submobjects = list(new.submobjects)

        br.add_updater(redraw_brain)
        self.add(swim)
        sl.idle(False)
        self.doc.clear_updaters()
        self.drop(room.shell, sl, self.doc, self.doctor_stuff, self.src)
        self.src = None
        self.play_at(T.word("long_pointer", "հերթով") - 0.1, side.animate.set_value(0.0), run_time=0.5)
        # card 2: even a jellyfish, with no brain, has a sleep-like state
        c2 = card(900, 470, radius_px=30).move_to(P(540, 660)).set_z_index(13)
        jel_base = icon(ICONS / "1FABC.svg", 230).move_to(P(300, 630)).set_z_index(14)
        pulse = ValueTracker(0.0)
        jel = jel_base.copy()
        self.jel_rate = 6.0
        pulse.add_updater(lambda m, dt: m.increment_value(dt * self.jel_rate))
        state = pill("քնի նման վիճակ", MINT, INK, size=34, weight=850, line=INK, pad=(30, 18)).move_to(P(300, 836)).set_z_index(14)
        hollow = VGroup(*[DashedVMobject(m.copy().set_fill(opacity=0).set_stroke(DIM, width=sw(5)), num_dashes=16)
                          for m in brain_halves(0.0, P(720, 650))[0::4]]).set_z_index(14)
        qm = label("?", size=120, weight=900, color=DIM).move_to(P(720, 650)).set_z_index(14)
        g2 = Group(c2, jel)
        self.play_at(T.word("long_pointer", "ինչու") - 0.1, FadeIn(g2, shift=LEFT * px(200)), run_time=0.45,
                     rate_func=rate_functions.ease_out_cubic)
        jel.add_updater(lambda m: m.become(jel_base.copy().stretch(1 + 0.07 * np.sin(pulse.get_value()), 1, about_edge=UP).stretch(
            1 - 0.05 * np.sin(pulse.get_value()), 0)))
        self.add(pulse)
        self.jel_rate = 2.4
        self.play_at(T.word("long_pointer", "քնի"), FadeIn(state, scale=0.6), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("long_pointer", "որն"), FadeIn(hollow), FadeIn(qm, scale=0.4), run_time=0.4)
        # see the long video
        for m in (dol, br, zz, jel):
            m.clear_updaters()
        swim.clear_updaters()
        pulse.clear_updaters()
        self.drop(swim, pulse)
        g2.add(hollow, qm, state)
        tri = Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).rotate(-PI / 2).scale(px(24))
        words = label("երկար տեսանյութ", size=54, weight=900)
        row = VGroup(tri, words).arrange(RIGHT, buff=px(22))
        box = RoundedRectangle(width=px(690), height=px(124), corner_radius=px(44), fill_color=YELLOW, fill_opacity=1,
                               stroke_color=INK, stroke_width=sw(6)).move_to(P(540, 700))
        row.move_to(box)
        pill_ = VGroup(box, row).set_z_index(16)
        sub = pill("Վեբինար 1 · «Ապուշ ուղեղը»", PANEL, INK, size=32, weight=750, line=INK).move_to(P(540, 826)).set_z_index(16)
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, g1.animate.scale(0.36).move_to(P(310, 372)),
                     g2.animate.scale(0.36).move_to(P(770, 372)), run_time=0.5, rate_func=rate_functions.ease_in_out_sine)
        self.play(FadeIn(pill_, scale=0.5), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(sub, shift=UP * px(14)), run_time=0.3)
        hold = T.start("takeaway") - 0.1 - self.now
        if hold > 0.6:
            self.play(pill_.animate(rate_func=there_and_back).scale(1.05), run_time=hold / 2)
            self.play(pill_.animate(rate_func=there_and_back).scale(1.05), run_time=hold / 2)
        self.pointer = Group(g1, g2, pill_, sub)
        self.veil = veil

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        sl, room = self.sl, self.room
        # the night of frame 0 again: awake, locked, the tall shadow by the chair
        room.light, room.c, room.k, room.rocker, room.sw_a, room.lab_a = 0.0, np.array(P(*HOME)), 1.0, 0.0, 1.0, 0.0
        room.refresh()
        sl.put(face="afraid", open=1.0, lamp=1.0, awake=1.0, tone=-1.0, lx=0.6, ly=0.1, sit=0.0, stretch=0.0)
        self.shadow = shadow_figure(room, grow=1.0).set_z_index(-4)
        self.pads = self.locks()
        self.tag.set_opacity(1)
        self.add(room.shell, self.shadow, sl, self.pads, self.tag)
        sl.idle()
        self.heart.a = 0.0
        self.play_at(T.start("takeaway") + 0.02, FadeOut(self.pointer, shift=UP * px(120) + RIGHT * px(160)), FadeOut(self.veil),
                     run_time=0.5)
        self.play_at(T.word("takeaway", "արթնանալիս"), sl.to(lx=-0.8, run_time=0.2))
        self.play(sl.to(lx=1.0, ly=0.15, run_time=0.22))
        self.play_at(T.word("takeaway", "չկարողանաս"), LaggedStart(*[pop(m, 1.3) for m in self.pads], lag_ratio=0.25), run_time=0.7)
        # it may be sleep paralysis
        may = pill("կարող է", MINT, INK, size=34, weight=850, line=INK, pad=(28, 18))
        term = pill("քնի կաթված", PANEL, INK, size=44, weight=900, line=INK)
        row = VGroup(may, term).arrange(RIGHT, buff=px(12)).move_to(room.R(420, 470)).set_z_index(3)
        self.play_at(T.word("takeaway", "կարող"), FadeIn(may, scale=0.6), run_time=0.3, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("takeaway", "քնի"), FadeIn(term, scale=0.6), run_time=0.3, rate_func=rate_functions.ease_out_back)
        # there is no khipilik: the shadow is a dashed outline, crossed out; a chair and a coat are left
        ghost = imp(250, ghost=True).shift(room.R(CHAIR_X, 792))
        l1 = label("Խիպիլիկ չկա։", size=72, weight=900).move_to(P(540, 212))
        self.play_at(T.word("takeaway", "Խիպիլիկ"), FadeOut(self.shadow), FadeIn(ghost), Write(l1), FadeOut(row), run_time=0.5)
        x = cross_mark(110, PINK, 16).move_to(ghost)
        self.play_at(T.word("takeaway", "չկա։"), Create(x[0]), Create(x[1]), run_time=0.25)
        # there are muscles that come on a little late: the two tracks once more, small
        l2a = label("Կան մկաններ, որոնք", size=54, weight=900).move_to(P(540, 292))
        l2b = label("մի քիչ ուշ են միանում", size=54, weight=900).move_to(P(540, 356))
        hl = hilite(l2b)
        late = tracks_mini(160, 640, 470, 330, 520, False).set_z_index(3)
        on = tracks_mini(160, 640, 470, 330, 520, True).set_z_index(3)
        self.play_at(T.word("takeaway", "Կան"), FadeOut(VGroup(ghost, x)), FadeIn(late, shift=UP * px(16)), Write(l2a),
                     room.to(lab_a=1.0, run_time=0.5), sl.to(lx=0.0, ly=0.6, run_time=0.5), run_time=0.5)
        self.play_at(T.word("takeaway", "ուշ") - 0.15, FadeIn(hl, scale=0.7), Write(l2b), run_time=0.4)
        opened = self.locks(opened=True)
        self.play_at(T.word("takeaway", "միանում") + 0.1, room.to(rocker=1.0, run_time=0.18, rate_func=rate_functions.ease_in_sine),
                     FadeIn(on), run_time=0.18, sfx="ding", sfx_when="end")
        self.drop(late)
        self.play(sl.to(tone=1.0, face="smile", lx=0.0, ly=0.0, fing=1.0, run_time=0.3),
                  *[Transform(a, b_) for a, b_ in zip(self.pads, opened)], run_time=0.3)
        self.play(self.pads.animate.shift(DOWN * px(40)).set_opacity(0), sl.to(open=0.0, turn=1.0, fing=0.0, awake=0.0, breath=1.6, run_time=0.45),
                  run_time=0.45)
        self.drop(self.pads)
        # back to the first frame for the loop, under the end card
        first = self.hook_frame()
        t0 = VGroup(first["hl"], first["t1"], first["t2"])
        shadow0 = shadow_figure(room).set_z_index(-4)
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(l1, l2a, l2b, hl, on)), FadeIn(t0), FadeIn(shadow0),
                     room.to(sw_a=0.0, rocker=1.0, run_time=0.8),
                     sl.to(open=1.0, turn=0.0, tone=0.0, awake=1.0, face="uneasy", breath=1.0, run_time=0.8),
                     self.heart.fade(0.0, 1.0), run_time=0.8)

    BEATS = ["hook", "khipilik", "switch", "mismatch", "presence", "numbers", "doctor", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
