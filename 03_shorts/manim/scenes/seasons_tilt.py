"""Seasons Short (03_shorts/seasons_tilt): Earth is nearest the Sun in early January, in Yerevan's winter; the orbit is
almost a circle (147 vs 152 million km, about 3%); Australia has summer when Yerevan has winter; the cause is the 23.44°
tilt, which keeps its direction; in Yerevan the noon Sun stands 73° high in June and 26° in December, so the same beam
covers more than twice the ground, a 1 m stick throws 30 cm and 2 m shadows, and the day lasts 15 h vs 9 h 18 min;
distance changes sunlight by only about 7%. The picture, timed from seasons_tilt/build/timeline.json (DECISIONS #42).

Facts and the formulas: seasons_tilt/FACTS.md. Every angle, footprint, shadow, distance bar and column here is computed
from latitude 40.18° and tilt 23.44° (and NASA's 147.095 / 152.100 million km), not typed. The slanted orbit and the
Sun's and Earth's sizes are schematic (tag «սխեմա»); the top view uses the real eccentricity. Coastlines: Natural
Earth 110m land via world-atlas (seasons_tilt/assets/land-110m.json); icons: OpenMoji (seasons_tilt/assets/credits.json).

Colours: yellow = the Sun and its light (paler = less light per square metre), pink = June / summer / the hemisphere
leaning to the Sun, teal = December / winter, mint = sea, white = land, grey = the night side, dashed = a ghost.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o seasons_tilt_preview scenes/seasons_tilt.py SeasonsTilt
"""
import json
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from characters import POSES, Person  # noqa: E402
from brain_kit import src_pill  # noqa: E402

ASSETS = SHORTS / "seasons_tilt" / "assets"
SEED = 509
SRC_Y = 352
LAT, TILT = 40.18, 23.44                       # Yerevan, Earth's obliquity (NASA)
H_JUN, H_DEC = 90 - LAT + TILT, 90 - LAT - TILT  # noon Sun height, 73.26° and 26.38°
PERI, APH, AU = 147.095, 152.100, 149.598       # million km (NASA)
FOOT_J, FOOT_D = 1 / np.sin(np.radians(H_JUN)), 1 / np.sin(np.radians(H_DEC))  # beam footprint per unit width
SHAD_J, SHAD_D = 1 / np.tan(np.radians(H_JUN)), 1 / np.tan(np.radians(H_DEC))  # shadow of a 1 m stick
DAY_J, DAY_D = ((5 + 32 / 60), (20 + 34 / 60)), ((8 + 20 / 60), (17 + 38 / 60))  # sunrise and sunset (astral)
SUN_C = (540, 660)
GROUND = 1010
ARC_C, ARC_R = (540, GROUND), 430
WOOL = "#5D6F8E"   # the winter coat, object colour
MAN_X = 330        # where the person stands in the ground scene (their shadow starts here)


# ---------------------------------------------------------------- helpers
def remember(m: Mobject) -> Mobject:
    for sub in m.family_members_with_points():
        sub._op = (sub.get_fill_opacity(), sub.get_stroke_opacity())
    return m


def set_alpha(m: Mobject, a: float) -> Mobject:
    for sub in m.family_members_with_points():
        f, st = getattr(sub, "_op", (sub.get_fill_opacity(), sub.get_stroke_opacity()))
        sub.set_fill(opacity=f * a)
        sub.set_stroke(opacity=st * a)
    return m


def ic(code: str, h: float) -> VMobject:
    return icon(ASSETS / "openmoji" / f"{code}.svg", h)


def label_src(text: str, y: float = SRC_Y) -> VGroup:
    return src_pill(text, y=y)  # the source as a card, not grey text (Aik on several Shorts; 2026-12-22)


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


def deg(x: float, nd: int = 0) -> str:
    return (f"{x:.{nd}f}" if nd else f"{round(x)}").replace(".", ",")


def sun_m(r: float = 70, rays: bool = True) -> VGroup:
    disc = Circle(radius=px(r), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    g = VGroup()
    if rays:
        g.add(VGroup(*[Line(UP * px(r * 1.18), UP * px(r * 1.45), stroke_color=YELLOW, stroke_width=sw(8))
                       .rotate(k * TAU / 12, about_point=ORIGIN) for k in range(12)]))
    g.add(disc)
    return g


def snowflake(s: float = 22, color: str = INK) -> VGroup:
    return VGroup(*[Line(LEFT * px(s / 2), RIGHT * px(s / 2), stroke_color=color, stroke_width=sw(3))
                    .rotate(k * PI / 3) for k in range(3)])


def earth_icon(r: float = 46, sun_dir: np.ndarray | None = None, tilt_deg: float = TILT, rod: bool = True) -> VGroup:
    """A small Earth: mint sea, two white land shapes, an axis rod leaning right by the tilt, the far half in shade."""
    sea = Circle(radius=px(r), fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    land = VGroup(Ellipse(width=px(r * 0.9), height=px(r * 0.6), fill_color=PANEL, fill_opacity=1, stroke_width=0)
                  .move_to(LEFT * px(r * 0.25) + UP * px(r * 0.3)).rotate(0.4),
                  Ellipse(width=px(r * 0.55), height=px(r * 0.75), fill_color=PANEL, fill_opacity=1, stroke_width=0)
                  .move_to(RIGHT * px(r * 0.35) + DOWN * px(r * 0.3)).rotate(-0.3))
    g = VGroup(sea, land)
    if sun_dir is not None:
        a = np.arctan2(sun_dir[1], sun_dir[0])
        shade = AnnularSector(inner_radius=0, outer_radius=px(r), angle=PI, start_angle=a + PI / 2,
                              fill_color=INK, fill_opacity=0.42, stroke_width=0)
        g.add(shade)
    if rod:
        ax = rotate_vector(UP, -np.radians(tilt_deg))
        g.add(Line(-ax * px(r * 1.45), ax * px(r * 1.45), stroke_color=INK, stroke_width=sw(5)))
    g.add(Circle(radius=px(r), stroke_color=INK, stroke_width=sw(4)))
    return g


def cap(r: float, north: bool, color: str, tilt_deg: float = TILT, opacity: float = 0.55) -> AnnularSector:
    """The northern or southern half of a small Earth (relative to its tilted axis), tinted."""
    base = np.pi / 2 - np.radians(tilt_deg)  # direction of the north pole
    start = base - PI / 2 if north else base + PI / 2
    return AnnularSector(inner_radius=0, outer_radius=px(r), angle=PI, start_angle=start, fill_color=color,
                         fill_opacity=opacity, stroke_width=0)


def chip(text: str, w: float | None = None, size: float = 34) -> VGroup:
    t = label(text, size, weight=900)
    box = RoundedRectangle(width=max(w or 0, t.width / (1 / PX) * 0 + t.width + px(30)), height=t.height + px(24),
                           corner_radius=px(16), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def pin_m(h: float = 60, color: str = PINK) -> VGroup:
    r = px(h * 0.34)
    c = UP * (px(h) - r)
    head = Circle(radius=r).move_to(c)
    tri = Polygon(ORIGIN, c + LEFT * r * 0.86 + DOWN * r * 0.5, c + RIGHT * r * 0.86 + DOWN * r * 0.5)
    shape = Union(head, tri, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    inner = Circle(radius=r * 0.38, fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(c)
    return VGroup(shape, inner)


def bracket(x0: float, x1: float, y: float, color: str = INK, down: bool = True, w: float = 4) -> VGroup:
    d = 14 if down else -14
    return VGroup(Line(P(x0, y), P(x1, y), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x0, y), P(x0, y - d), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x1, y), P(x1, y - d), stroke_color=color, stroke_width=sw(w)))


# ---------------------------------------------------------------- the globe (Natural Earth 110m, orthographic)
def _decode_land() -> list[list[list[tuple[float, float]]]]:
    topo = json.loads((ASSETS / "land-110m.json").read_text(encoding="utf-8"))
    sc, tr = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            pts.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(pts)
    polys = []
    for geom in topo["objects"]["land"]["geometries"]:
        mp = geom["arcs"] if geom["type"] == "MultiPolygon" else [geom["arcs"]]
        for poly in mp:
            rings = []
            for ring_ in poly:
                pts = []
                for ai in ring_:
                    a = arcs[ai] if ai >= 0 else arcs[~ai][::-1]
                    pts.extend(a if not pts else a[1:])
                rings.append(pts)
            polys.append(rings)
    return polys


LAND = _decode_land()


def ortho(lon, lat, lon0, lat0):
    l, p, l0, p0 = np.radians(lon), np.radians(lat), np.radians(lon0), np.radians(lat0)
    cosc = np.sin(p0) * np.sin(p) + np.cos(p0) * np.cos(p) * np.cos(l - l0)
    x = np.cos(p) * np.sin(l - l0)
    y = np.cos(p0) * np.sin(p) - np.sin(p0) * np.cos(p) * np.cos(l - l0)
    return x, y, cosc


def globe_land(lon0: float, lat0: float, R: float, c: tuple, tilt: float = 0.0) -> VGroup:
    """White land on the visible half; points behind the limb are pushed onto it (a cheap clip)."""
    out = VGroup()
    rot = np.radians(tilt)
    cr, sr = np.cos(rot), np.sin(rot)
    for poly in LAND:
        ring_ = np.array(poly[0])
        if len(ring_) < 4:
            continue
        x, y, cosc = ortho(ring_[:, 0], ring_[:, 1], lon0, lat0)
        if np.all(cosc <= 0):
            continue
        n = np.hypot(x, y)
        back = cosc <= 0
        x = np.where(back, x / np.maximum(n, 1e-9), x)
        y = np.where(back, y / np.maximum(n, 1e-9), y)
        xr, yr = x * cr - y * sr, x * sr + y * cr
        pts = [P(c[0] + R * a, c[1] - R * b) for a, b in zip(xr[::2], yr[::2])]
        if len(pts) < 3:
            continue
        m = VMobject(fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(2.2))
        m.set_points_as_corners([*pts, pts[0]])
        out.add(m)
    return out


def globe(lon0: float, lat0: float, R: float, c: tuple, tilt: float = 0.0) -> VGroup:
    sea = Circle(radius=px(R), fill_color=MINT, fill_opacity=1, stroke_width=0).move_to(P(*c))
    rim = Circle(radius=px(R), stroke_color=INK, stroke_width=sw(5)).move_to(P(*c))
    return VGroup(sea, globe_land(lon0, lat0, R, c, tilt), rim)


def on_globe(lon: float, lat: float, lon0: float, lat0: float, R: float, c: tuple, tilt: float = 0.0) -> np.ndarray:
    x, y, _ = ortho(lon, lat, lon0, lat0)
    rot = np.radians(tilt)
    xr, yr = x * np.cos(rot) - y * np.sin(rot), x * np.sin(rot) + y * np.cos(rot)
    return P(c[0] + R * xr, c[1] - R * yr)


def hemisphere(north: bool, lon0: float, lat0: float, R: float, c: tuple, color: str, opacity: float) -> VMobject:
    """The visible part of one hemisphere: the equator's visible arc closed by the limb."""
    lons = np.linspace(lon0 - 90, lon0 + 90, 61)
    eq = [on_globe(l, 0.0, lon0, lat0, R, c) for l in lons]
    angs = np.linspace(0, PI, 40) if north else np.linspace(0, -PI, 40)
    limb = [P(c[0] + R * np.cos(a), c[1] - R * np.sin(a)) for a in angs]
    pts = eq + (limb[::-1] if north else limb[::-1])
    m = VMobject(fill_color=color, fill_opacity=opacity, stroke_width=0)
    m.set_points_as_corners([*pts, pts[0]])
    return m


# ---------------------------------------------------------------- people
class Cast(Person):
    """Person with a winter hat and scarf (props drawn here, not in characters.py)."""

    def __init__(self, *args, pose="stand", **kw):
        named = pose if isinstance(pose, str) else "stand"
        super().__init__(*args, pose=named, **kw)
        if not isinstance(pose, str):
            self.pose = dict(pose)
            self.refresh()

    def _prop(self, name: str, j: dict) -> VGroup:
        k, a = self.k, self.prop_alpha[name]
        hc, ha = j["head"], j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        if name == "hat":
            base = hc + ha * 30
            dome = Polygon(*[self._P(base + hp * x + ha * y) for x, y in ((-42, 0), (42, 0), (34, 30), (0, 44), (-34, 30))],
                           fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            dome.round_corners(radius=px(10 * k))
            band = Polygon(*[self._P(base + hp * x + ha * y) for x, y in ((-46, -8), (46, -8), (46, 8), (-46, 8))],
                           fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            bob = Circle(radius=px(10 * k), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(4 * k)).move_to(self._P(base + ha * 48))
            g = VGroup(dome, band, bob)
        elif name == "scarf":
            n = j["neck"]
            axis = (n - j["hip"]) / np.linalg.norm(n - j["hip"])
            perp = np.array([axis[1], -axis[0]])
            wrap = Polygon(*[self._P(n + perp * x + axis * y) for x, y in ((-40, -6), (40, -6), (36, 12), (-36, 12))],
                           fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            wrap.round_corners(radius=px(6 * k))
            tail = Polygon(*[self._P(n + perp * x + axis * y) for x, y in ((14, -4), (30, -4), (34, -56), (18, -56))],
                           fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * k))
            g = VGroup(tail, wrap)
        else:
            return super()._prop(name, j)
        if a < 1:
            for sub in g.family_members_with_points():
                if sub.get_fill_opacity() > 0:
                    sub.set_fill(opacity=sub.get_fill_opacity() * a)
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(opacity=sub.get_stroke_opacity() * a)
        return g


POSE_SHADE = dict(POSES["stand"], la=2.35, le=2.1, tilt=-0.08)   # a hand at the brow against the (left) Sun
POSE_LOOK_DOWN = dict(POSES["stand"], tilt=0.18)


def sun_xy(h_deg: float) -> tuple:
    """Where the Sun sits on the protractor arc (the Sun is on the left: south, seen from Yerevan)."""
    a = np.radians(h_deg)
    return (ARC_C[0] - ARC_R * np.cos(a), ARC_C[1] - ARC_R * np.sin(a))


class SeasonsTilt(ShortScene):
    SHORT = "seasons_tilt"
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64, #65)
    HOUSE_LAYOUT = True  # captions from y 1270 (layout.py); the picture keeps its own layout, seen through SHRINK
    SHRINK = 1.12  # the camera's resting frame: everything 11% smaller, further from the platforms' buttons

    # ---------------------------------------------------------------- space: the slanted orbit
    def make_space(self) -> dict:
        s = {}
        s["sun"] = sun_m(70).move_to(P(*SUN_C))
        s["orbit"] = Ellipse(width=px(860), height=px(340), stroke_color=INK, stroke_width=sw(4)).move_to(P(*SUN_C))
        s["jul"] = earth_icon(46).move_to(P(110, 660))
        s["jan"] = earth_icon(46).move_to(P(970, 660))
        s["l_jul"] = label("հուլիս", 44, weight=900).move_to(P(140, 760))
        s["l_jan"] = label("հունվար", 44, weight=900).move_to(P(940, 760))
        s["q_jul"] = chip("?", size=44).move_to(P(110, 560))
        s["q_jan"] = chip("?", size=44).move_to(P(970, 560))
        s["umb"] = ic("1F3D6", 120).move_to(P(150, 1090))
        s["snow"] = ic("26C4", 120).move_to(P(930, 1090))
        s["tag"] = tag("սխեմա").move_to(P(930, 880))
        return s

    def hook_frame(self) -> dict:
        h = self.make_space()
        h["t1"] = label("Ե՞րբ ենք Արեգակին", 76, weight=900).move_to(P(540, 222))
        h["t2"] = label("ամենամոտը", 84, weight=900).move_to(P(540, 312))
        h["hl"] = hilite(h["t2"])
        return h

    def space_group(self, h: dict) -> VGroup:
        return VGroup(h["orbit"], h["sun"], h["jul"], h["jan"], h["l_jul"], h["l_jan"], h["q_jul"], h["q_jan"],
                      h["umb"], h["snow"], h["tag"])

    def spin_rays(self, sun: VGroup):
        rays = sun[0]
        rays.add_updater(lambda m, dt: m.rotate(dt * 0.25, about_point=sun[-1].get_center()))

    # ---------------------------------------------------------------- hook
    def hook(self):
        T = self.T
        h = self.hook_frame()
        self.h = h
        self.add(h["hl"], h["t1"], h["t2"], self.space_group(h))
        self.wait(1 / config.frame_rate)
        self.spin_rays(h["sun"])
        for e, word in ((h["jul"], "հուլիսի՞ն"), (h["jan"], "հունվարին")):
            ln = DashedLine(e.get_center(), h["sun"][-1].get_center(), stroke_color=DIM, stroke_width=sw(4),
                            dash_length=px(12)).set_z_index(-1)
            self.play_at(T.word("hook", word), e.animate(rate_func=there_and_back).shift(UP * px(22)), Create(ln),
                         run_time=0.5)
            self.play(FadeOut(ln), run_time=0.3)
        # the pause: the two question chips tick in turn
        for i in range(3):
            q = h["q_jul"] if i % 2 == 0 else h["q_jan"]
            self.play(q.animate(rate_func=there_and_back).scale(1.25), run_time=0.45)

    # ---------------------------------------------------------------- answer: early January, in Yerevan's winter
    def answer(self):
        T = self.T
        h = self.h
        src = label_src("USNO՝ 3 հունվարի 2027")
        jan_ok = VGroup(chip("3 հունվարի", size=34), check_mark(40, TEAL, 10))
        jan_ok[1].next_to(jan_ok[0], RIGHT, buff=px(8))
        jan_ok.move_to(P(905, 560))
        jul_dim = chip("5 հուլիսի", size=34).move_to(P(170, 560))
        ring_ = Circle(radius=px(64), stroke_color=PINK, stroke_width=sw(7)).move_to(h["jan"])
        self.play_at(T.word("answer", "Հունվարի"), FadeOut(VGroup(h["t1"], h["t2"], h["hl"]), shift=UP * px(20)),
                     Transform(h["q_jan"], jan_ok), Transform(h["q_jul"], jul_dim), Create(ring_), FadeIn(src),
                     run_time=0.6, sfx="ding", sfx_when="end")
        self.play(h["q_jul"].animate.set_opacity(0.45), Wiggle(h["snow"], scale_value=1.1, n_wiggles=4),
                  h["umb"].animate.stretch(0.3, 0), run_time=0.7)
        # push in to Yerevan's winter (aimed so nothing reaches the caption band; the bottom strip fades)
        cam = self.camera.frame
        cam.save_state()
        S = 0.5
        CC = (835, 790)

        def W(sx, sy):  # a screen point while zoomed in
            return (CC[0] + (sx - 540) * S, CC[1] + (sy - 960) * S)

        quick = lambda t: min(1.0, t / 0.35)  # noqa: E731
        low = remember(VGroup(h["umb"], h["snow"], h["tag"], src, h["q_jul"], h["q_jan"], h["l_jul"], h["l_jan"]))
        pin = pin_m(26).shift(h["jan"].get_center() + UP * px(6) + LEFT * px(10))
        yer = label("Երևան", 18, weight=900).next_to(pin, UP, buff=px(2))
        self.play_at(T.word("answer", "Երևանում"), cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(S)
                     .move_to(P(*CC)), UpdateFromAlphaFunc(low, lambda m, a: set_alpha(m, 1 - quick(a))),
                     FadeIn(pin, shift=DOWN * px(10)), FadeIn(yer), run_time=0.8, sfx="whoosh", sfx_when="mid")
        # the vignette: cold Yerevan, Ararat behind, snow falling
        vc, vr = W(380, 880), 200 * S
        win = Circle(radius=px(vr), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(P(*vc))
        ground_y = vc[1] + vr * 0.55
        ararat = VGroup(Polygon(P(vc[0] - vr * 0.75, ground_y), P(vc[0] - vr * 0.32, ground_y - vr * 0.55),
                                P(vc[0] + 0.05 * vr, ground_y), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(2)),
                        Polygon(P(vc[0] - vr * 0.25, ground_y), P(vc[0] + vr * 0.32, ground_y - vr * 0.8),
                                P(vc[0] + vr * 0.85, ground_y), fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                                stroke_width=sw(2)))
        caps = VGroup(Polygon(P(vc[0] - vr * 0.32, ground_y - vr * 0.55), P(vc[0] - vr * 0.42, ground_y - vr * 0.42),
                              P(vc[0] - vr * 0.22, ground_y - vr * 0.42), fill_color=PANEL, fill_opacity=1,
                              stroke_width=0),
                      Polygon(P(vc[0] + vr * 0.32, ground_y - vr * 0.8), P(vc[0] + vr * 0.17, ground_y - vr * 0.58),
                              P(vc[0] + vr * 0.47, ground_y - vr * 0.58), fill_color=PANEL, fill_opacity=1,
                              stroke_width=0))
        gline = Line(P(vc[0] - vr * 0.83, ground_y), P(vc[0] + vr * 0.83, ground_y), stroke_color=INK, stroke_width=sw(2))
        person = Cast(height_px=125, outfit="casual", props=("hat", "scarf"), face="worried", line_px=3.5,
                      z=0.5).place(P(vc[0] - vr * 0.05, ground_y))
        flakes = VGroup(*[snowflake(9).move_to(P(vc[0] + x * vr, vc[1] + y * vr))
                          for x, y in ((-0.5, -0.6), (0.1, -0.7), (0.55, -0.35), (-0.25, -0.15), (0.4, 0.1),
                                       (-0.6, 0.0))])
        vign = VGroup(win, ararat, caps, gline, flakes)
        self.play(GrowFromCenter(win), FadeIn(VGroup(ararat, caps, gline)), run_time=0.5)
        self.add(person, flakes)
        person.idle()
        flakes.add_updater(lambda m, dt: [f.shift(DOWN * px(16 * dt)) for f in m])
        self.play(person.pose_to("stand", face="worried", run_time=0.4), FadeIn(flakes), run_time=0.4)
        # the wrong idea, in a thought bubble: a big Sun right beside a small Earth with a beach umbrella
        bc = W(760, 520)
        bub = VGroup(Ellipse(width=px(330 * S), height=px(220 * S), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                             stroke_width=sw(3)).move_to(P(*bc)),
                     *[Circle(radius=px(r * S), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
                       .move_to(P(*W(sx, sy))) for r, sx, sy in ((18, 630, 660), (11, 590, 720))])
        big_sun = DashedVMobject(Circle(radius=px(62 * S), stroke_color=INK, stroke_width=sw(3)), num_dashes=16)
        big_sun.move_to(P(*W(705, 520)))
        sun_fill = Circle(radius=px(62 * S), fill_color=YELLOW, fill_opacity=0.5, stroke_width=0).move_to(big_sun)
        small = earth_icon(26 * S, rod=False).move_to(P(*W(825, 535)))
        umb = ic("1F3D6", 50 * S).move_to(P(*W(825, 470)))
        idea = VGroup(sun_fill, big_sun, small, umb)
        self.play_at(T.word("answer", "Ուրեմն"), FadeIn(bub, scale=0.7), FadeIn(idea), person.pose_to(
            "think", face="flat", run_time=0.5), run_time=0.5)
        no = cross_mark(80 * S, PINK, 14 * S).move_to(P(*bc))
        self.play_at(T.word("answer", "լինելուց"), FadeIn(no, scale=1.8), run_time=0.3,
                     rate_func=rate_functions.ease_out_cubic, sfx="thud", sfx_when="end")
        self.ans = dict(ring=ring_, pin=pin, yer=yer, vign=vign, person=person, flakes=flakes, bub=bub, idea=idea, no=no,
                        low=low, src=src)

    # ---------------------------------------------------------------- distance: almost a circle, 147 vs 152
    def distance(self):
        T = self.T
        h, a = self.h, self.ans
        cam = self.camera.frame
        a["person"].clear_updaters()
        a["flakes"].clear_updaters()
        R = 380.0
        k = R / AU                         # px per million km in the top view
        sun_x = SUN_C[0]
        cxo = sun_x - (APH - PERI) / 2 * k  # the circle's centre: the Sun sits at a focus, 6 px off
        jan_xy = (sun_x + PERI * k, 660)
        jul_xy = (sun_x - APH * k, 660)
        top = Ellipse(width=px(2 * R), height=px(2 * R * np.sqrt(1 - 0.0167 ** 2)), stroke_color=INK,
                      stroke_width=sw(4)).move_to(P(cxo, 660))
        src = label_src("NASA, Earth Fact Sheet", 215)
        self.play_at(T.start("distance") + 0.03, cam.animate(rate_func=rate_functions.ease_in_out_sine).restore(),
                     FadeOut(VGroup(a["vign"], a["person"], a["bub"], a["idea"], a["no"], a["pin"], a["yer"], a["ring"],
                                    h["q_jul"], h["q_jan"], h["umb"], h["snow"], h["tag"], a["src"])),
                     FadeIn(src), Transform(h["orbit"], top), h["jan"].animate.move_to(P(*jan_xy)),
                     h["jul"].animate.move_to(P(*jul_xy)), run_time=0.85)
        self.remove(a["person"])
        set_alpha(h["l_jan"], 1.0).move_to(P(jan_xy[0] - 10, 760))
        set_alpha(h["l_jul"], 1.0).move_to(P(jul_xy[0] + 20, 760))
        circ = DashedVMobject(Circle(radius=px(R), stroke_color=PINK, stroke_width=sw(4)), num_dashes=70).move_to(P(sun_x, 660))
        self.play_at(T.word("distance", "գրեթե"), Create(circ), FadeIn(h["l_jan"]), FadeIn(h["l_jul"]), run_time=0.8)
        # the two distances, with tickers
        rulers = {}
        for key_, word, xy, dist in (("jan", "147", jan_xy, PERI), ("jul", "152", jul_xy, APH)):
            ln = Line(P(sun_x, 660), P(*xy), stroke_color=PINK if key_ == "jul" else TEAL, stroke_width=sw(7))
            v = ValueTracker(0.0)
            yl = 600
            lx = (sun_x + xy[0]) / 2
            lab = always_redraw(lambda v=v, lx=lx: label(f"{int(round(v.get_value()))} մլն կմ", 44, weight=900)
                                .move_to(P(lx, 600)))
            self.at(T.word("distance", word))
            self.add(lab)  # a counting label changes its glyph count: no FadeIn on it
            self.play(Create(ln), v.animate.set_value(round(dist)), run_time=0.8)
            rulers[key_] = (ln, lab, v, dist)
        # the rulers swing down into two bars, 5 px per million km
        bars = VGroup()
        labs = VGroup()
        for i, (key_, color) in enumerate((("jan", TEAL), ("jul", PINK))):
            ln, lab, v, dist = rulers[key_]
            L = dist * 5
            y = 1080 + 52 * i
            bar = Rectangle(width=px(L), height=px(34), fill_color=color, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(3)).move_to(P(160 + L / 2, y))
            bars.add(bar)
            labs.add(label(f"{round(dist)} մլն կմ", 30, weight=900, color=PANEL).move_to(P(160 + 110, y)))
        self.play(*[ReplacementTransform(rulers[k_][0], bars[i]) for i, k_ in enumerate(("jan", "jul"))],
                  FadeOut(rulers["jan"][1]), FadeOut(rulers["jul"][1]), FadeIn(labs), run_time=0.8)
        for k_ in ("jan", "jul"):
            rulers[k_][1].clear_updaters()
        x0, x1 = 160 + PERI * 5, 160 + APH * 5
        br = bracket(x0, x1, 1040, down=False)
        pct = label(f"մոտ {round((APH - PERI) / AU * 100)}%", 40, weight=900).move_to(P((x0 + x1) / 2 - 20, 1000))
        self.play_at(T.word("distance", "3"), Create(br), FadeIn(pct, shift=UP * px(10)), run_time=0.5,
                     sfx="ding", sfx_when="end")
        self.dist = dict(top=top, circ=circ, bars=bars, labs=labs, br=br, pct=pct, src=src, jan_xy=jan_xy, jul_xy=jul_xy)

    # ---------------------------------------------------------------- australia: two seasons on one planet
    def australia(self):
        T = self.T
        h, d = self.h, self.dist
        L0, P0, R, C = 85.0, 10.0, 270.0, (540, 660)
        g = globe(L0, P0, R, C)
        self.play_at(T.start("australia") + 0.03, FadeOut(VGroup(d["circ"], d["bars"], d["labs"], d["br"], d["pct"], d["src"],
                                                                  h["orbit"], h["sun"], h["jul"], h["l_jul"], h["l_jan"])),
                     h["jan"].animate.scale(R / 46).move_to(P(*C)), run_time=0.7, sfx="whoosh", sfx_when="mid")
        self.remove(h["jan"])
        self.add(g)
        eq = DashedVMobject(VMobject(stroke_color=INK, stroke_width=sw(3)).set_points_smoothly(
            [on_globe(l, 0.0, L0, P0, R, C) for l in np.linspace(L0 - 89, L0 + 89, 40)]), num_dashes=30)
        yer_p = pin_m(52).shift(on_globe(44.51, 40.18, L0, P0, R, C))
        yer_l = pill("Երևան", PANEL, INK, 28, 900, INK).next_to(yer_p, UP, buff=px(4)).shift(LEFT * px(40))
        self.play(FadeIn(yer_p, shift=DOWN * px(20)), FadeIn(yer_l), run_time=0.4)
        # the 'if it were distance' picture: summer everywhere
        all_ = Circle(radius=px(R), fill_color=PINK, fill_opacity=0.4, stroke_width=0).move_to(P(*C))
        dash = DashedVMobject(Circle(radius=px(R + 14), stroke_color=PINK, stroke_width=sw(5)), num_dashes=50).move_to(P(*C))
        suns = VGroup(*[ic("2600", 70).move_to(P(x, y)) for x, y in ((360, 470), (720, 470), (380, 860), (700, 860))])
        self.play_at(T.word("distance", "ամբողջ") if False else T.word("australia", "ամբողջ"), FadeIn(all_), Create(dash),
                     LaggedStart(*[FadeIn(s, scale=0.4) for s in suns], lag_ratio=0.15), run_time=0.8)
        self.play_at(T.word("australia", "Մինչդեռ"), FadeOut(all_), FadeOut(dash), FadeOut(suns, shift=DOWN * px(30)),
                     run_time=0.5)
        north = hemisphere(True, L0, P0, R, C, TEAL, 0.35)
        flake = snowflake(46, INK).move_to(yer_p.get_center() + RIGHT * px(70) + DOWN * px(10))
        self.play_at(T.word("australia", "Երևանում"), FadeIn(north), FadeIn(flake, scale=0.5), run_time=0.5)
        south = hemisphere(False, L0, P0, R, C, PINK, 0.35)
        au_p = pin_m(52).shift(on_globe(134.0, -25.0, L0, P0, R, C))
        au_l = pill("Ավստրալիա", PANEL, INK, 28, 900, INK).next_to(au_p, DOWN, buff=px(30))
        au_s = ic("2600", 64).next_to(au_p, RIGHT, buff=px(8))
        self.play_at(T.word("australia", "Ավստրալիայում"), FadeIn(south), FadeIn(au_p, shift=DOWN * px(20)), FadeIn(au_l),
                     FadeIn(au_s, scale=0.4), Create(eq), run_time=0.6, sfx="ding", sfx_when="end")
        self.aus = dict(g=g, eq=eq, yer_p=yer_p, yer_l=yer_l, north=north, south=south, flake=flake, au=VGroup(au_p, au_l, au_s))

    # ---------------------------------------------------------------- tilt: the axis leans and keeps its direction
    def tilt(self):
        T = self.T
        h, a = self.h, self.aus
        R, C = 270.0, (540, 660)
        spin = ValueTracker(85.0)
        side = always_redraw(lambda: globe(spin.get_value(), 0.0, R, C, tilt=-TILT))
        src = label_src("NASA՝ 23,44°", 1110)  # below the globe: the angle arc crosses y 352
        self.play_at(T.word("tilt", "թեքությունն"), FadeOut(VGroup(a["north"], a["south"], a["flake"], a["au"], a["yer_p"],
                                                                   a["yer_l"], a["eq"], a["g"])),
                     FadeIn(side), FadeIn(src), run_time=0.7)
        spin.add_updater(lambda m, dt: m.increment_value(dt * 30))
        self.add(spin)
        ax = rotate_vector(UP, -np.radians(TILT))
        rod = Line(P(*C) - ax * px(R + 90), P(*C) + ax * px(R + 90), stroke_color=INK, stroke_width=sw(7))
        vert = DashedLine(P(C[0], C[1] + R + 90), P(C[0], C[1] - R - 90), stroke_color=DIM, stroke_width=sw(4),
                          dash_length=px(14))
        arc = Arc(radius=px(R + 50), start_angle=PI / 2, angle=-np.radians(TILT), stroke_color=PINK,
                  stroke_width=sw(6)).move_arc_center_to(P(*C))
        ang = label(f"{deg(23.5, 1)}°", 56, color=PINK, weight=900).move_to(P(C[0] + 230, C[1] - R - 50))
        self.play_at(T.word("tilt", "առանցքը"), Create(vert), Create(rod), run_time=0.6)
        self.play_at(T.word("tilt", "23"), Create(arc), FadeIn(ang, scale=0.7), run_time=0.6)
        # zoom out to the orbit: the Earth runs one lap, its axis parallel to itself
        quick = lambda t: min(1.0, t / 0.4)  # noqa: E731
        sun = sun_m(70).move_to(P(*SUN_C))
        orbit = Ellipse(width=px(860), height=px(340), stroke_color=INK, stroke_width=sw(4)).move_to(P(*SUN_C))
        spin.clear_updaters()
        # freeze the redrawn globe before fading it: in a cue-only run (skipped animations) it rebuilt itself with a
        # different number of parts than the fade's start copy, and the fade crashed (zip() argument 2 is shorter)
        side.clear_updaters()
        self.play_at(T.word("tilt", "նայում"), FadeOut(VGroup(side, rod, vert, arc, ang), scale=0.15),
                     FadeIn(orbit), FadeIn(sun), run_time=0.7, sfx="whoosh", sfx_when="mid")
        self.tl_pre = (orbit, sun)
        self.remove(side)
        self.spin_rays(sun)
        th = ValueTracker(PI)  # angle on the orbit; PI = the left point (June), 0 = the right point (December)

        def opos(t):
            return P(SUN_C[0] + 430 * np.cos(t), SUN_C[1] - 170 * np.sin(t))

        def moving():
            p = opos(th.get_value())
            d = (P(*SUN_C) - p)
            return earth_icon(46, sun_dir=d).move_to(p)

        ghosts = VGroup(*[earth_icon(40, sun_dir=P(*SUN_C) - opos(t)).move_to(opos(t)).set_opacity(0.35)
                          for t in (0, PI / 2, PI, 3 * PI / 2)])
        e = always_redraw(moving)
        self.add(e)
        self.play(th.animate.set_value(PI + TAU), FadeIn(ghosts, run_time=0.4),
                  run_time=max(1.2, T.word("tilt", "հունիսին") - 0.15 - self.now),
                  rate_func=rate_functions.linear)
        e.clear_updaters()
        jun_e = earth_icon(46, sun_dir=P(*SUN_C) - opos(PI)).move_to(opos(PI))
        self.remove(e)
        self.add(jun_e)
        jun_cap = cap(46, True, PINK).move_to(jun_e[0]).shift(rotate_vector(UP, -np.radians(TILT)) * px(46) * 0.0)
        jun_cap = self.half_cap(jun_e[0].get_center(), True, PINK)
        l_jun = label("հունիս", 44, color=PINK, weight=900).move_to(opos(PI) + DOWN * px(110))
        self.play_at(T.word("tilt", "հունիսին"), FadeIn(jun_cap), FadeIn(l_jun, shift=UP * px(10)), run_time=0.5)
        dec_e = earth_icon(46, sun_dir=P(*SUN_C) - opos(0)).move_to(opos(0))
        dec_s = self.half_cap(dec_e[0].get_center(), False, PINK)
        dec_n = self.half_cap(dec_e[0].get_center(), True, TEAL)
        l_dec = label("դեկտեմբեր", 44, color=TEAL, weight=900).move_to(opos(0) + DOWN * px(110) + LEFT * px(40))
        trav = ValueTracker(PI)
        mover = always_redraw(lambda: earth_icon(46, sun_dir=P(*SUN_C) - opos(trav.get_value())).move_to(
            opos(trav.get_value())))
        self.add(mover)
        self.play(trav.animate.set_value(TAU), run_time=max(1.0, T.word("tilt", "դեկտեմբերին") - self.now - 0.05),
                  rate_func=rate_functions.ease_in_out_sine)
        mover.clear_updaters()
        self.remove(mover)
        self.add(dec_e)
        self.play(FadeIn(dec_s), FadeIn(dec_n), FadeIn(l_dec, shift=UP * px(10)), run_time=0.5)
        self.tl = dict(sun=sun, orbit=orbit, ghosts=ghosts, jun_e=jun_e, jun_cap=jun_cap, l_jun=l_jun, dec_e=dec_e,
                       dec_s=dec_s, dec_n=dec_n, l_dec=l_dec, src=src, opos=opos)

    def half_cap(self, c: np.ndarray, north: bool, color: str, r: float = 46) -> AnnularSector:
        base = np.pi / 2 - np.radians(TILT)
        start = base - PI / 2 if north else base + PI / 2
        return AnnularSector(inner_radius=0, outer_radius=px(r), angle=PI, start_angle=start, fill_color=color,
                             fill_opacity=0.6, stroke_width=0).shift(c)

    # ---------------------------------------------------------------- the ground scene
    def make_ground(self) -> dict:
        g = {}
        g["sky_line"] = Line(P(40, GROUND), P(1040, GROUND), stroke_color=INK, stroke_width=sw(5))
        g["earth"] = Rectangle(width=px(1000), height=px(140), fill_color=FAINT, fill_opacity=1, stroke_width=0).move_to(
            P(540, GROUND + 70))
        # Ararat (the bigger peak on the right, as seen from Yerevan) and a line of roofs
        ar = VGroup(Polygon(P(560, GROUND - 40), P(720, GROUND - 200), P(820, GROUND - 40), fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)),
                    Polygon(P(700, GROUND - 40), P(880, GROUND - 300), P(1060, GROUND - 40), fill_color=PANEL,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(4)))
        snowcap = VGroup(Polygon(P(720, GROUND - 200), P(690, GROUND - 170), P(752, GROUND - 168), fill_color=PANEL,
                                 fill_opacity=1, stroke_color=INK, stroke_width=sw(3)),
                         Polygon(P(880, GROUND - 300), P(838, GROUND - 240), P(925, GROUND - 238), fill_color=PANEL,
                                 fill_opacity=1, stroke_color=INK, stroke_width=sw(3)))
        ar.set_fill(FAINT)
        roofs = VGroup()
        for i, x in enumerate(range(470, 1050, 70)):
            hgt = 40 + (i * 23) % 35
            roofs.add(VGroup(Rectangle(width=px(60), height=px(hgt), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                       stroke_width=sw(3)).move_to(P(x, GROUND - hgt / 2)),
                             Polygon(P(x - 34, GROUND - hgt), P(x, GROUND - hgt - 22), P(x + 34, GROUND - hgt),
                                     fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))))
        g["back"] = VGroup(ar, snowcap, roofs)
        ticks = VGroup()
        for k_ in range(0, 181, 10):
            a = np.radians(k_)
            p1 = P(ARC_C[0] - ARC_R * np.cos(a), ARC_C[1] - ARC_R * np.sin(a))
            p2 = P(ARC_C[0] - (ARC_R - (22 if k_ % 30 == 0 else 12)) * np.cos(a),
                   ARC_C[1] - (ARC_R - (22 if k_ % 30 == 0 else 12)) * np.sin(a))
            ticks.add(Line(p1, p2, stroke_color=DIM, stroke_width=sw(3)))
        arc = Arc(radius=px(ARC_R), start_angle=0, angle=PI, stroke_color=DIM, stroke_width=sw(3)).move_arc_center_to(P(*ARC_C))
        g["proto"] = VGroup(arc, ticks)
        g["person"] = Cast(height_px=250, outfit="casual", props=("hat", "scarf"), face="smile", z=0.5).place(P(MAN_X, GROUND))
        g["person"].prop_alpha["hat"] = 0.0
        g["person"].prop_alpha["scarf"] = 0.0
        g["person"].refresh()
        return g

    # ---------------------------------------------------------------- yerevan: 73° in June, 26° in December
    def yerevan(self):
        T = self.T
        t = self.tl
        cam = self.camera.frame
        cam.save_state()
        # push into the June Earth and cut to the ground at the peak
        jp = t["jun_e"][0].get_center()
        self.play_at(T.word("yerevan", "Երևանում"), cam.animate(rate_func=rate_functions.ease_in_sine).scale(0.2).move_to(jp),
                     run_time=0.55, sfx="whoosh", sfx_when="end")
        self.remove(*[m for m in t.values() if isinstance(m, Mobject)])
        g = self.make_ground()
        self.g = g
        src = label_src("հաշվարկ՝ Երևանի համար")
        sun = sun_m(46, rays=False).move_to(P(*sun_xy(0)))
        cam.restore()
        g["person"].alpha = 0.0
        g["person"].refresh()
        self.add(g["earth"], g["back"], g["sky_line"], g["proto"], g["person"], sun, src)
        self.play(FadeIn(VGroup(g["earth"], g["back"], g["sky_line"], g["proto"], sun, src)), g["person"].fade_to(1.0),
                  run_time=0.4)
        g["person"].idle()
        h = ValueTracker(0.0)
        sun.add_updater(lambda m: m.move_to(P(*sun_xy(h.get_value()))))
        H = 250.0  # the person's height in px

        def shadow():
            hh = max(h.get_value(), 3.0)
            L = H / np.tan(np.radians(hh))
            L = min(L, 760)
            return Line(P(MAN_X, GROUND + 4), P(MAN_X + L, GROUND + 4), stroke_color=INK, stroke_width=sw(12),
                        stroke_opacity=0.35)

        shad = always_redraw(shadow)
        ticker = always_redraw(lambda: label(f"{round(h.get_value())}°", 40, weight=900).move_to(
            P(*sun_xy(h.get_value())) + RIGHT * px(84) + UP * px(10)))
        self.add(shad, ticker)
        self.play_at(T.word("yerevan", "Հունիսի"), h.animate.set_value(H_JUN),
                     run_time=max(1.0, T.word("yerevan", "73") + 0.45 - self.now), rate_func=rate_functions.ease_out_cubic)
        l_jun = label(f"հունիսի 21 · {round(H_JUN)}°", 46, color=PINK, weight=900).move_to(P(*sun_xy(H_JUN)) + UP * px(80) + RIGHT * px(40))
        self.play(FadeIn(l_jun, shift=UP * px(10)), FadeOut(ticker), g["person"].pose_to(POSE_SHADE, face="smile", run_time=0.5),
                  run_time=0.5)
        self.sfx("ding", at=self.now - 0.5)
        ghost = DashedVMobject(Circle(radius=px(46), stroke_color=INK, stroke_width=sw(4)), num_dashes=14).move_to(
            P(*sun_xy(H_JUN)))
        ghost_fill = Circle(radius=px(46), fill_color=YELLOW, fill_opacity=0.25, stroke_width=0).move_to(ghost)
        self.play_at(T.word("yerevan", "դեկտեմբերին"), FadeIn(ghost), FadeIn(ghost_fill), h.animate.set_value(H_DEC),
                     g["person"].pose_to("stand", face="flat", run_time=1.2), run_time=1.2,
                     rate_func=rate_functions.ease_in_out_sine)
        person = g["person"]
        person.style["torso"] = person.style["sleeve"] = WOOL
        person.prop_alpha["hat"] = person.prop_alpha["scarf"] = 1.0
        person.refresh()
        l_dec = label(f"դեկտեմբերի 21 · {round(H_DEC)}°", 46, color=TEAL, weight=900).move_to(
            P(*sun_xy(H_DEC)) + UP * px(90) + RIGHT * px(120))
        self.play_at(T.word("yerevan", "26"), FadeIn(l_dec, shift=UP * px(10)), Flash(person.get_center(), color=TEAL,
                                                                                      line_length=px(20), flash_radius=px(120)),
                     run_time=0.5)
        sun.clear_updaters()
        shad.clear_updaters()
        self.yv = dict(sun=sun, ghost=VGroup(ghost_fill, ghost), shad=shad, l_jun=l_jun, l_dec=l_dec, src=src)

    # ---------------------------------------------------------------- spread: the same beam on twice the ground
    def spread(self):
        T = self.T
        g, y = self.g, self.yv
        cam = self.camera.frame
        cam.save_state()
        X0 = 560  # where the beam's middle meets the ground
        TILE = 120

        tiles = VGroup(*[Rectangle(width=px(TILE), height=px(28), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(3)).move_to(P(320 + TILE * i + TILE / 2, GROUND + 16))
                         for i in range(6)])
        h_tr = ValueTracker(H_JUN)

        def beam():
            hh = h_tr.get_value()
            a = np.radians(hh)
            d = np.array([np.cos(a), np.sin(a)])         # direction of travel: down-right (y down), from the left Sun
            n = np.array([-np.sin(a), np.cos(a)])        # across the band
            foot = TILE / np.sin(a)
            rays = VGroup()
            for k_ in np.linspace(-0.5, 0.5, 5):
                end = np.array([X0 + k_ * foot, GROUND])
                start = end - d * 520
                rays.add(Line(P(*start), P(*end), stroke_color=YELLOW, stroke_width=sw(7)))
            lit = Rectangle(width=px(foot), height=px(26), fill_color=YELLOW,
                            fill_opacity=0.95 * np.sin(a) / np.sin(np.radians(H_JUN)), stroke_width=0).move_to(P(X0, GROUND + 16))
            br = bracket(X0 - foot / 2, X0 + foot / 2, GROUND + 44, down=True)
            lab = label(f"{deg(foot / TILE, 2)} մ", 34, weight=900).move_to(P(X0, GROUND + 70))
            tick = Line(P(*(np.array([X0, GROUND]) - d * 300 - n * 60)), P(*(np.array([X0, GROUND]) - d * 300 + n * 60)),
                        stroke_color=INK, stroke_width=sw(4))
            return VGroup(lit, rays, tick, br, lab)

        self.play_at(T.start("spread") + 0.03, FadeOut(VGroup(y["shad"], y["l_jun"], y["l_dec"])),
                     cam.animate(rate_func=rate_functions.ease_in_out_sine).scale(0.85).move_to(P(620, 905)),
                     FadeIn(tiles), run_time=0.8)
        b = always_redraw(beam)
        self.add(b)
        self.play(FadeIn(b), run_time=0.01)
        self.wait(0.25)
        # the light falls at a slant: the band swings down to December's height
        jg = VGroup(*[DashedLine(r.get_start(), r.get_end(), stroke_color=YELLOW, stroke_width=sw(4), dash_length=px(12))
                      for r in beam()[1]])
        self.play_at(T.word("spread", "թեք"), FadeIn(jg), h_tr.animate.set_value(H_DEC), run_time=1.2,
                     rate_func=rate_functions.ease_in_out_sine)
        x22 = pill(f"×{deg(FOOT_D / FOOT_J, 1)}", PINK, PANEL, 40, 900, INK).move_to(P(X0, GROUND - 70))
        self.play_at(T.word("spread", "երկու"), FadeIn(x22, scale=1.5), run_time=0.4, rate_func=rate_functions.ease_out_back,
                     sfx="ding", sfx_when="end")
        # less than half on each square metre: one tile framed, a gauge drops below half
        frame_ = Rectangle(width=px(TILE), height=px(30), stroke_color=INK, stroke_width=sw(7)).move_to(P(X0 + 60 - 0, GROUND + 16))
        gx, gy0, gy1 = 1010, 700, 950
        gauge = RoundedRectangle(width=px(50), height=px(gy1 - gy0), corner_radius=px(12), fill_color=PANEL, fill_opacity=1,
                                 stroke_color=INK, stroke_width=sw(4)).move_to(P(gx, (gy0 + gy1) / 2))
        half = DashedLine(P(gx - 40, (gy0 + gy1) / 2), P(gx + 40, (gy0 + gy1) / 2), stroke_color=INK, stroke_width=sw(3),
                          dash_length=px(8))
        lv = ValueTracker(1.0)
        fill = always_redraw(lambda: Rectangle(width=px(38), height=px(max(2, (gy1 - gy0 - 10) * lv.get_value())),
                                               fill_color=YELLOW, fill_opacity=1, stroke_width=0)
                             .align_to(P(gx, gy1 - 5), DOWN).set_x(P(gx, 0)[0]))
        self.play_at(T.word("spread", "կեսից"), Create(frame_), FadeIn(gauge), FadeIn(half), FadeIn(fill), run_time=0.4)
        self.play(lv.animate.set_value(float(np.sin(np.radians(H_DEC)) / np.sin(np.radians(H_JUN)))), run_time=0.8)
        # the stick and its shadows
        stick = Line(P(620, GROUND), P(620, GROUND - TILE), stroke_color=INK, stroke_width=sw(9))
        b.clear_updaters()
        self.play_at(T.word("spread", "մեկ"), b[1].animate.set_opacity(0.25), b[0].animate.set_opacity(0.25),
                     FadeOut(VGroup(b[2], b[3], b[4])), jg.animate.set_opacity(0.2), FadeOut(x22),
                     FadeOut(VGroup(frame_, gauge, half, fill)), GrowFromEdge(stick, DOWN), run_time=0.5)
        sj = Line(P(620, GROUND + 6), P(620 + SHAD_J * TILE, GROUND + 6), stroke_color=PINK, stroke_width=sw(12))
        lj = label(f"{round(SHAD_J * 100)} սմ", 36, color=PINK, weight=900).move_to(P(650, GROUND + 68))
        self.play_at(T.word("spread", "30"), Create(sj), FadeIn(lj), run_time=0.4, sfx="pluck1")
        sd = Line(P(620, GROUND + 22), P(620 + SHAD_D * TILE, GROUND + 22), stroke_color=TEAL, stroke_width=sw(12))
        ld = label(f"{round(SHAD_D)} մ", 36, color=TEAL, weight=900).move_to(P(620 + SHAD_D * TILE - 20, GROUND + 68))
        self.play_at(T.word("spread", "2"), Create(sd), FadeIn(ld), run_time=0.5, sfx="pluck2")
        self.sp = dict(tiles=tiles, beam=b, jg=jg, stick=stick, sj=sj, lj=lj, sd=sd, ld=ld)

    # ---------------------------------------------------------------- daylight: 15 h against 9 h 18 min
    def daylight(self):
        T = self.T
        g, y, s = self.g, self.yv, self.sp
        cam = self.camera.frame
        src = label_src("հաշվարկ՝ Երևան, 2026")
        paths_note = label("Արևի ուղիները՝ սխեմատիկ", 24, color=DIM, weight=650).move_to(P(540, 392))
        self.play_at(T.start("daylight") + 0.03, cam.animate(rate_func=rate_functions.ease_in_out_sine).restore(),
                     FadeOut(VGroup(*s.values(), y["src"], y["sun"], y["ghost"])), FadeIn(src), run_time=0.8)

        def path(x0, x1, hgt):
            xs = np.linspace(x0, x1, 40)
            m = VMobject(stroke_width=sw(6))
            m.set_points_smoothly([P(x, GROUND - hgt * np.sin(PI * (x - x0) / (x1 - x0))) for x in xs])
            return m

        hj = ARC_R * np.sin(np.radians(H_JUN))
        hd = ARC_R * np.sin(np.radians(H_DEC))
        pj = path(110, 970, hj).set_stroke(PINK)
        pd = path(300, 780, hd).set_stroke(TEAL)
        sj = sun_m(26, rays=False).move_to(P(110, GROUND))
        sd = sun_m(26, rays=False).move_to(P(300, GROUND))
        # 24-hour bars under the horizon
        X0, X1 = 150, 930
        ph = (X1 - X0) / 24

        def bar24(y_, rise, sets, color):
            base = Rectangle(width=px(X1 - X0), height=px(30), fill_color=INK, fill_opacity=0.85, stroke_color=INK,
                             stroke_width=sw(3)).move_to(P((X0 + X1) / 2, y_))
            ticks = VGroup(*[Line(P(X0 + ph * k_, y_ - 15), P(X0 + ph * k_, y_ + 15), stroke_color=FAINT,
                                  stroke_width=sw(2)) for k_ in range(1, 24)])
            lit = Rectangle(width=px(ph * (sets - rise)), height=px(30), fill_color=YELLOW, fill_opacity=1,
                            stroke_width=0).move_to(P(X0 + ph * (rise + sets) / 2, y_))
            return base, ticks, lit

        bj, tj, lj_ = bar24(1062, *DAY_J, PINK)
        bd, td, ld_ = bar24(1122, *DAY_D, TEAL)
        hrs_j = int(DAY_J[1] - DAY_J[0])
        mins_d = round(((DAY_D[1] - DAY_D[0]) % 1) * 60)
        lab_j = label(f"{hrs_j} ժ", 30, weight=900).move_to(lj_)
        lab_d = label(f"{int(DAY_D[1] - DAY_D[0])} ժ {mins_d} ր", 30, weight=900).move_to(ld_)
        self.play(FadeIn(VGroup(bj, tj, bd, td)), run_time=0.4)
        self.play_at(T.word("daylight", "Հունիսին"), Create(pj), MoveAlongPath(sj, pj.copy()), FadeIn(paths_note),
                     run_time=1.6)
        self.play_at(T.word("daylight", "15"), GrowFromEdge(lj_, LEFT), FadeIn(lab_j), run_time=0.6)
        self.play_at(T.word("daylight", "դեկտեմբերին"), Create(pd), MoveAlongPath(sd, pd.copy()), run_time=0.85)
        self.play_at(T.word("daylight", "9"), GrowFromEdge(ld_, LEFT), FadeIn(lab_d), run_time=0.6)
        self.play_at(T.word("daylight", "Ավելի"), sd[-1].animate.set_fill(YELLOW, opacity=0.35), run_time=0.5)
        ends = VGroup(Rectangle(width=px(ph * DAY_D[0]), height=px(30), fill_color=INK, fill_opacity=1, stroke_color=TEAL,
                                stroke_width=sw(5)).move_to(P(X0 + ph * DAY_D[0] / 2, 1122)),
                      Rectangle(width=px(ph * (24 - DAY_D[1])), height=px(30), fill_color=INK, fill_opacity=1,
                                stroke_color=TEAL, stroke_width=sw(5)).move_to(P(X1 - ph * (24 - DAY_D[1]) / 2, 1122)))
        self.play_at(T.word("daylight", "ավելի", 1), FadeIn(ends), run_time=0.3)
        self.play(ends.animate(rate_func=there_and_back).scale(1.06), run_time=0.5)
        self.dl = VGroup(pj, pd, sj, sd, bj, tj, lj_, bd, td, ld_, lab_j, lab_d, ends, src, paths_note)

    # ---------------------------------------------------------------- doubt: 7% against more than twice
    def doubt(self):
        T = self.T
        g, y = self.g, self.yv
        self.g["person"].clear_updaters()
        ground = VGroup(g["earth"], g["back"], g["sky_line"], g["proto"], g["person"], y["sun"], y["ghost"], self.dl)
        R = 380.0
        k = R / AU
        sun_x = SUN_C[0]
        cxo = sun_x - (APH - PERI) / 2 * k
        sun = sun_m(70).move_to(P(*SUN_C))
        orb = Ellipse(width=px(2 * R), height=px(2 * R), stroke_color=INK, stroke_width=sw(4)).move_to(P(cxo, 660))
        ej = earth_icon(46).move_to(P(sun_x + PERI * k, 660))
        ew = earth_icon(46).move_to(P(sun_x - APH * k, 660))
        rj = Line(P(sun_x, 660), ej.get_center(), stroke_color=TEAL, stroke_width=sw(7))
        rw = Line(P(sun_x, 660), ew.get_center(), stroke_color=PINK, stroke_width=sw(7))
        lj = label(f"{round(PERI)} մլն կմ", 40, weight=900).move_to(P(sun_x + 190, 600))
        lw = label(f"{round(APH)} մլն կմ", 40, weight=900).move_to(P(sun_x - 190, 600))
        orbit = VGroup(orb, sun, ej, ew, rj, rw, lj, lw)
        self.play_at(T.start("doubt") + 0.03, FadeOut(ground), FadeIn(orbit), run_time=0.8)
        self.play(orbit.animate.scale(260 / 900).move_to(P(210, 320)), FadeOut(VGroup(lj, lw)), run_time=0.8,
                  rate_func=rate_functions.ease_in_out_sine)
        base_y = 1120
        U = 300.0

        def column(x, hgt, color, txt):
            col = Rectangle(width=px(110), height=px(hgt), fill_color=color, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(4)).move_to(P(x, base_y - hgt / 2))
            lab = label(txt, 28, weight=900).move_to(P(x, base_y + 28))
            return col, lab

        base = Line(P(100, base_y), P(980, base_y), stroke_color=INK, stroke_width=sw(5))
        ratio_d = (APH / PERI) ** 2
        ratio_t = np.sin(np.radians(H_JUN)) / np.sin(np.radians(H_DEC))
        cjul, ljul = column(215, U, PINK, "հուլիս")
        cjan, ljan = column(355, U * ratio_d, TEAL, "հունվար")
        cdec, ldec = column(680, U, TEAL, "դեկտեմբեր")
        cjun, ljun = column(860, U * ratio_t, PINK, "հունիս")
        t_left = label("հեռավորություն", 32, weight=900).move_to(P(285, base_y - U * ratio_d - 50))
        t_right = label("թեքություն · Երևան, կեսօր", 32, weight=900).move_to(P(735, 352))
        self.play_at(T.word("doubt", "Փոխում"), Create(base), GrowFromEdge(cjul, DOWN), GrowFromEdge(cjan, DOWN),
                     FadeIn(ljul), FadeIn(ljan), FadeIn(t_left), run_time=0.7)
        g1 = DashedLine(P(160, base_y - U), P(410, base_y - U), stroke_color=INK, stroke_width=sw(3), dash_length=px(10))
        p7 = label(f"+{round((ratio_d - 1) * 100)}%", 40, weight=900).move_to(P(355, base_y - U * ratio_d - 0) + UP * px(0))
        p7.move_to(P(445, base_y - U * ratio_d + 4))
        self.play_at(T.word("doubt", "7"), Create(g1), FadeIn(p7, shift=LEFT * px(10)), run_time=0.5)
        self.play_at(T.word("doubt", "Իսկ"), GrowFromEdge(cdec, DOWN), FadeIn(ldec), FadeIn(cjun.copy().stretch_to_fit_height(px(U)).align_to(cdec, DOWN).set_x(cjun.get_x()).set_opacity(0)),
                     FadeIn(t_right), run_time=0.6)
        jun_h = ValueTracker(U)
        jun_col = always_redraw(lambda: Rectangle(width=px(110), height=px(jun_h.get_value()), fill_color=PINK, fill_opacity=1,
                                                  stroke_color=INK, stroke_width=sw(4)).move_to(P(860, base_y - jun_h.get_value() / 2)))
        g2 = DashedLine(P(605, base_y - U), P(925, base_y - U), stroke_color=INK, stroke_width=sw(3), dash_length=px(10))
        self.add(jun_col)
        self.play(FadeIn(ljun), Create(g2), run_time=0.4)
        x22 = pill(f"×{deg(ratio_t, 1)}", PINK, PANEL, 40, 900, INK).move_to(P(860, base_y - U * ratio_t - 50))
        self.play_at(T.word("doubt", "ավելի", 1) - 0.3, jun_h.animate.set_value(U * ratio_t), run_time=0.9,
                     rate_func=rate_functions.ease_out_cubic)
        geo_note = VGroup(label("միայն երկրաչափություն,", 26, color=DIM, weight=750),
                          label("առանց մթնոլորտի", 26, color=DIM, weight=750)).arrange(DOWN, buff=px(8)).move_to(P(640, 620))
        self.play(FadeIn(x22, scale=1.5), FadeIn(geo_note), run_time=0.4, rate_func=rate_functions.ease_out_back)
        self.sfx("chime")
        self.db = VGroup(orbit, base, cjul, ljul, cjan, ljan, cdec, ldec, jun_col, ljun, t_left, t_right, g1, g2, p7, x22, geo_note)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        g = self.make_ground()
        person = g["person"]
        person.style["torso"] = person.style["sleeve"] = WOOL
        person.prop_alpha["hat"] = person.prop_alpha["scarf"] = 1.0
        person.face = dict(person.face)
        person.refresh()
        sun = sun_m(46, rays=False).move_to(P(*sun_xy(H_DEC)))
        ghost = VGroup(Circle(radius=px(46), fill_color=YELLOW, fill_opacity=0.25, stroke_width=0),
                       DashedVMobject(Circle(radius=px(46), stroke_color=INK, stroke_width=sw(4)), num_dashes=14)).move_to(
            P(*sun_xy(H_JUN)))
        shadow = Line(P(MAN_X, GROUND + 6), P(MAN_X + 250 * SHAD_D, GROUND + 6), stroke_color=TEAL, stroke_width=sw(12),
                      stroke_opacity=0.8)
        flakes = VGroup(*[snowflake(22).move_to(P(x, y)) for x, y in ((120, 420), (380, 520), (640, 380), (900, 480),
                                                                       (220, 700), (760, 640), (480, 760))])
        self.play_at(T.start("takeaway") + 0.03, FadeOut(self.db),
                     FadeIn(VGroup(g["earth"], g["back"], g["sky_line"], g["proto"], sun, ghost, shadow, flakes)),
                     run_time=0.8)
        self.add(person)
        person.idle()
        flakes.add_updater(lambda m, dt: [f.shift(DOWN * px(30 * dt) + RIGHT * px(8 * np.sin(f.get_y() * 3) * dt)) for f in m])
        rule = VGroup(Line(P(MAN_X, GROUND + 34), P(MAN_X + 250 * SHAD_D, GROUND + 34), stroke_color=INK, stroke_width=sw(4)),
                      *[Line(P(MAN_X + x, GROUND + 26), P(MAN_X + x, GROUND + 42), stroke_color=INK, stroke_width=sw(3))
                        for x in np.linspace(0, 250 * SHAD_D, 9)])
        self.play_at(T.word("takeaway", "չափիր"), person.pose_to(POSE_LOOK_DOWN, run_time=0.5), Create(rule), run_time=0.8)
        jshad = Line(P(MAN_X, GROUND + 6), P(MAN_X + 250 * SHAD_J, GROUND + 6), stroke_color=PINK, stroke_width=sw(14))
        self.play_at(T.word("takeaway", "հունիսին"), FadeIn(jshad), run_time=0.3)
        self.play(jshad.animate(rate_func=there_and_back).set_stroke(width=sw(22)), run_time=0.6)
        l1 = label("Ձմռանն Արեգակը հեռու չէ։", 64, weight=900).move_to(P(540, 222))
        l2 = label("Այն ցածր է", 72, weight=900).move_to(P(540, 312))
        hl = hilite(l2)
        self.play_at(T.word("takeaway", "Ձմռանն"), Write(l1), person.pose_to("stand", run_time=0.5), run_time=0.8)
        l26 = label(f"{round(H_DEC)}°", 44, color=TEAL, weight=900).move_to(sun.get_center() + UP * px(80))
        self.play_at(T.word("takeaway", "ցածր"), Write(l2), GrowFromEdge(hl, LEFT), sun.animate(rate_func=there_and_back).scale(1.3),
                     FadeIn(l26), run_time=0.6)
        # back to the first frame for the loop, while Remotion plays the end card over it
        flakes.clear_updaters()
        person.clear_updaters()
        hf = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(g["earth"], g["back"], g["sky_line"], g["proto"], sun, ghost, shadow,
                                                      flakes, rule, jshad, l1, l2, hl, l26, person)),
                     FadeIn(VGroup(hf["hl"], hf["t1"], hf["t2"], self.space_group(hf))), run_time=0.8)

    BEATS = ["hook", "answer", "distance", "australia", "tilt", "yerevan", "spread", "daylight", "doubt", "takeaway"]

    def construct(self):
        # every camera move in this scene is relative to this frame (scale, save_state, restore)
        self.camera.frame.set(width=config.frame_width * self.SHRINK).move_to(P(540, 1023))
        self.run_beats(self.BEATS)
