"""GPS and Einstein Short (03_shorts/gps_einstein): light covers about 300 m in a microsecond, the phone measures signal
travel times, the satellite clock runs about -7 + 45 = +38 microseconds/day off Earth time, four satellites give the
position and the receiver's clock offset, a common clock error is not a ready position error, real orbits add a
periodic correction. The picture, timed from gps_einstein/build/timeline.json (DECISIONS #42).

Facts and their sources: gps_einstein/PLAN.md (rounded NIST figures, IS-GPS-200N, Ashby 2003, Misra 2023). Every
drawing is schematic: no orbital altitude, speed, map route or measured position. Earth icon: OpenMoji (credits in
gps_einstein/assets/credits.json); the satellites, phone, clocks and rulers are drawn here.

Colours: yellow = the light signal, teal = Earth and the phone (Earth time), pink = the satellite clock and what makes
it run ahead, mint = the motion effect that slows it.

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o gps_einstein_preview scenes/gps_einstein.py GpsEinstein
  SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o gps_einstein scenes/gps_einstein.py GpsEinstein
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

ICONS = SHORTS / "gps_einstein" / "assets" / "openmoji"
SEED = 509
SRC_Y = 1160


# ---------------------------------------------------------------- small drawing helpers
def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def tag(text: str) -> VGroup:
    """The 'illustration / model' tag: quiet, but always readable."""
    return pill(text, PANEL, DIM, size=28, weight=750, line=FAINT)


def src(text: str) -> VGroup:
    return label(text, size=24, color=DIM, weight=650).move_to(P(540, SRC_Y))


def hilite(m: Mobject, color: str = YELLOW) -> Rectangle:
    r = Rectangle(width=m.width + px(24), height=m.height + px(18), fill_color=color, fill_opacity=1,
                  stroke_width=0).move_to(m)
    r.set_z_index(-1)
    return r


def earth(h_px: float) -> VMobject:
    """OpenMoji globe recoloured to the palette: sea mint, land teal."""
    e = icon(ICONS / "1F30D.svg", h_px)
    for sub in e.family_members_with_points():
        c = str(sub.get_fill_color()).lower()
        if sub.get_fill_opacity() > 0 and c.startswith("#92d3f5"):
            sub.set_fill(MINT)
        elif sub.get_fill_opacity() > 0 and c.startswith("#b1cc33"):
            sub.set_fill(TEAL)
    return e


def satellite(w_px: float = 200) -> VGroup:
    """A flat drawing of a navigation satellite: box body, two gridded solar panels, an antenna facing down."""
    s = px(w_px) / 1.08
    body = RoundedRectangle(width=0.30 * s, height=0.36 * s, corner_radius=0.04 * s, fill_color=PANEL,
                            fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    parts = VGroup()
    for sign in (-1, 1):
        cx = sign * 0.38 * s
        rod = Line(RIGHT * sign * 0.15 * s, RIGHT * sign * 0.22 * s, stroke_color=INK, stroke_width=sw(5))
        panel = Rectangle(width=0.32 * s, height=0.20 * s, fill_color=FAINT, fill_opacity=1, stroke_color=INK,
                          stroke_width=sw(4)).move_to(RIGHT * cx)
        grid = VGroup(*[Line(RIGHT * (cx + k * 0.08 * s) + UP * 0.1 * s, RIGHT * (cx + k * 0.08 * s) + DOWN * 0.1 * s,
                             stroke_color=INK, stroke_width=sw(2.5)) for k in (-1, 0, 1)],
                      Line(RIGHT * (cx - 0.16 * s), RIGHT * (cx + 0.16 * s), stroke_color=INK, stroke_width=sw(2.5)))
        parts.add(rod, panel, grid)
    dish = Polygon(DOWN * 0.18 * s + LEFT * 0.07 * s, DOWN * 0.18 * s + RIGHT * 0.07 * s, DOWN * 0.27 * s,
                   fill_color=INK, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    band = Line(LEFT * 0.15 * s + UP * 0.06 * s, RIGHT * 0.15 * s + UP * 0.06 * s, stroke_color=INK,
                stroke_width=sw(3))
    g = VGroup(parts, body, band, dish)
    g.antenna = dish  # the signal leaves from here
    return g


def pin(h_px: float = 90, color: str = TEAL) -> VGroup:
    """A map pin with its tip at ORIGIN (shift it to the spot it marks)."""
    h = px(h_px)
    r = h * 0.34
    c = UP * (h - r)
    head = Circle(radius=r).move_to(c)
    tri = Polygon(ORIGIN, c + LEFT * r * 0.86 + DOWN * r * 0.5, c + RIGHT * r * 0.86 + DOWN * r * 0.5)
    shape = Union(head, tri, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    inner = Circle(radius=r * 0.38, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(c)
    return VGroup(shape, inner)


def phone(w_px: float = 300, h_px: float = 540) -> VGroup:
    """A phone with a schematic street map (no real streets) on its screen."""
    body = RoundedRectangle(width=px(w_px), height=px(h_px), corner_radius=px(w_px * 0.14), fill_color=PANEL,
                            fill_opacity=1, stroke_color=INK, stroke_width=SW)
    sw_, sh_ = w_px - 40, h_px - 100
    screen = RoundedRectangle(width=px(sw_), height=px(sh_), corner_radius=px(w_px * 0.05), fill_color=BG,
                              fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).shift(DOWN * px(6))
    c = screen.get_center()
    park = RoundedRectangle(width=px(sw_ * 0.26), height=px(sh_ * 0.16), corner_radius=px(10), fill_color=MINT,
                            fill_opacity=1, stroke_width=0).move_to(c + np.array([px(sw_ * 0.19), px(sh_ * 0.31), 0]))
    streets = VGroup()
    for fx in (-0.30, 0.04, 0.34):
        streets.add(Line(c + np.array([px(sw_ * fx), px(sh_ * 0.47), 0]), c + np.array([px(sw_ * fx), -px(sh_ * 0.47), 0]),
                         stroke_color=FAINT, stroke_width=sw(9)))
    for fy in (-0.36, -0.08, 0.17, 0.42):
        streets.add(Line(c + np.array([-px(sw_ * 0.45), px(sh_ * fy), 0]), c + np.array([px(sw_ * 0.45), px(sh_ * fy), 0]),
                         stroke_color=FAINT, stroke_width=sw(9)))
    streets.add(Line(c + np.array([-px(sw_ * 0.45), -px(sh_ * 0.30), 0]), c + np.array([px(sw_ * 0.45), px(sh_ * 0.05), 0]),
                     stroke_color=FAINT, stroke_width=sw(12)))
    speaker = RoundedRectangle(width=px(w_px * 0.22), height=px(10), corner_radius=px(5), fill_color=INK,
                               fill_opacity=1, stroke_width=0).move_to(body.get_top() + DOWN * px(26))
    g = VGroup(body, screen, park, streets, speaker)
    g.screen = screen
    return g


def light_pulse(r_px: float = 17) -> VGroup:
    glow = Circle(radius=px(r_px * 2.0), fill_color=YELLOW, fill_opacity=0.35, stroke_width=0)
    core = Circle(radius=px(r_px), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3))
    return VGroup(glow, core)


def span(x0: float, x1: float, y: float, down: bool = True, color: str = INK, w: float = 5) -> VGroup:
    """A bracket line from x0 to x1 at y with short end ticks pointing down (or up)."""
    d = 18 if down else -18
    return VGroup(Line(P(x0, y), P(x1, y), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x0, y), P(x0, y + d), stroke_color=color, stroke_width=sw(w)),
                  Line(P(x1, y), P(x1, y + d), stroke_color=color, stroke_width=sw(w)))


def ruler(x0: float, x1: float, y: float, metres: int = 300, labels: bool = True, size: float = 30) -> VGroup:
    base = Line(P(x0, y), P(x1, y), stroke_color=INK, stroke_width=sw(5))
    ticks, labs = VGroup(), VGroup()
    for m in range(0, metres + 1, 25):
        x = x0 + (x1 - x0) * m / metres
        major = m % 100 == 0
        ticks.add(Line(P(x, y), P(x, y - (24 if major else 12)), stroke_color=INK, stroke_width=sw(5 if major else 3)))
        if labels and major:
            labs.add(label(f"{m} մ" if m == metres else str(m), size=size, color=DIM, weight=750).move_to(P(x, y + 34)))
    return VGroup(base, ticks, labs)


class Dial(VGroup):
    """A 24-hour dial (one turn of a hand = one notional day) with any number of hands; each hand's angle follows
    its own ValueTracker of turns, and the hands follow the face wherever it moves."""

    def __init__(self, r_px: float, ring: str, hands: list[tuple[str, float, float]]):
        super().__init__()
        r = px(r_px)
        self.face = Circle(radius=r, fill_color=PANEL, fill_opacity=1, stroke_color=ring, stroke_width=sw(9))
        self.ticks = VGroup(*[Line(UP * r * 0.86, UP * r * (0.66 if k % 6 == 0 else 0.76), stroke_color=INK,
                                   stroke_width=sw(6 if k % 6 == 0 else 3)).rotate(-k * TAU / 24, about_point=ORIGIN)
                              for k in range(24)])
        self.turns = [ValueTracker(0.0) for _ in hands]
        self.hands = VGroup()
        for (color, width_px, length), tr in zip(hands, self.turns):
            h = Line(ORIGIN, UP * r * length, stroke_color=color, stroke_width=sw(width_px))
            h.add_updater(lambda m, tr=tr, length=length: self._hand(m, length, tr.get_value()))
            self.hands.add(h)
        self.hub = Circle(radius=r * 0.08, fill_color=INK, fill_opacity=1, stroke_width=0)
        self.hub.add_updater(lambda m: m.move_to(self.face.get_center()))
        self.add(self.face, self.ticks, self.hands, self.hub)

    def _hand(self, m: Line, length: float, turns: float):
        c = self.face.get_center()
        r = self.face.width / 2
        ang = PI / 2 - turns * TAU
        m.put_start_and_end_on(c, c + np.array([np.cos(ang), np.sin(ang), 0.0]) * r * length)


def arrow(x0: float, x1: float, y: float, color: str, w: float = 14, outline: bool = False) -> VMobject:
    """A thick horizontal arrow; outline=True puts an ink edge under light colours (mint) so they read on cream."""
    def one(c, ww, tip):
        return Arrow(P(x0, y), P(x1, y), buff=0, stroke_color=c, stroke_width=sw(ww), fill_color=c,
                     max_tip_length_to_length_ratio=0.6, tip_length=px(tip), max_stroke_width_to_length_ratio=100)
    if not outline:
        return one(color, w, 36)
    under = Arrow(P(x0 + (4 if x1 > x0 else -4), y), P(x1 + (6 if x1 > x0 else -6), y), buff=0, stroke_color=INK,
                  stroke_width=sw(w + 7), fill_color=INK, max_tip_length_to_length_ratio=0.6, tip_length=px(46),
                  max_stroke_width_to_length_ratio=100)
    return VGroup(under, one(color, w, 36))


def edge_arrow(a: np.ndarray, b: np.ndarray, color: str = MINT, w: float = 10) -> VGroup:
    """An outlined arrow between two points (for the moving velocity arrow)."""
    under = Arrow(a, b + (b - a) / max(np.linalg.norm(b - a), 1e-6) * px(5), buff=0, stroke_color=INK,
                  stroke_width=sw(w + 6), fill_color=INK, tip_length=px(30), max_tip_length_to_length_ratio=0.5)
    over = Arrow(a, b, buff=0, stroke_color=color, stroke_width=sw(w), fill_color=color, tip_length=px(24),
                 max_tip_length_to_length_ratio=0.5)
    return VGroup(under, over)


def neq(size: float = 40, color: str = INK) -> VGroup:
    """A drawn not-equal sign (the Armenian font has no U+2260)."""
    eq = label("=", size=size, color=color, weight=850)
    slash = Line(eq.get_corner(DL) + LEFT * px(2) + DOWN * px(8), eq.get_corner(UR) + RIGHT * px(2) + UP * px(8),
                 stroke_color=color, stroke_width=sw(size / 9))
    return VGroup(eq, slash)


def pulse_card(m: Mobject, color: str = TEAL) -> Animation:
    """Draw attention to a card without recolouring it (Indicate would fill it)."""
    return Circumscribe(m, color=color, buff=px(8), stroke_width=sw(7), time_width=0.6)


# number line of the clock showcase: microseconds per day -> Remotion x
def NX(v: float) -> float:
    return 257 + v * 14.67


class GpsEinstein(ShortScene):
    SHORT = "gps_einstein"

    # ---------------------------------------------------------------- hook: light, 300 m, one microsecond
    def hook_frame(self) -> VGroup:
        h = {}
        h["t1"] = title("Լույսը", 118).move_to(P(540, 265))
        h["t2"] = label("մոտ 300 մ / միկրովայրկյան", 64, weight=850).move_to(P(540, 408))
        x0, x1 = 140, 940
        h["blab"] = label("1 միկրովայրկյան", 48, weight=850).move_to(P(540, 535))
        h["brk"] = span(x0, x1, 588, w=6)
        h["beam"] = Line(P(x0, 668), P(x1, 668), stroke_color=YELLOW, stroke_width=sw(24))
        h["pulse"] = light_pulse(21).move_to(P(x1, 668))
        h["ruler"] = ruler(x0, x1, 755, size=34)
        self.h = h
        return VGroup(h["t1"], h["t2"], h["blab"], h["brk"], h["beam"], h["pulse"], h["ruler"])

    def hook(self):
        T = self.T
        first = self.hook_frame()
        self.add(first)
        h = self.h
        self.wait(1 / config.frame_rate)
        s = src("IS-GPS-200N, 2022 · հաշվարկ՝ լույսի արագությունից")
        x0, x1, yb = 140, 940, 668
        # the pulse runs the 300 m again, on the words: the old beam fades, a new one grows behind the pulse
        new_beam = Line(P(x0, yb), P(x0 + 1, yb), stroke_color=YELLOW, stroke_width=sw(24))
        self.play_at(T.word("hook", "Լույսը") + 0.05, h["beam"].animate.set_stroke(opacity=0.22),
                     h["pulse"].animate.move_to(P(x0, yb)), FadeIn(s), run_time=0.6,
                     rate_func=rate_functions.ease_in_out_sine)
        self.add(new_beam, h["pulse"])
        new_beam.add_updater(lambda m: m.put_start_and_end_on(P(x0, yb), np.array(
            [max(h["pulse"].get_center()[0], P(x0 + 1, 0)[0]), P(0, yb)[1], 0.0])))
        marks = h["ruler"][2]
        self.play_at(T.word("hook", "300"), h["pulse"].animate.move_to(P(x1, yb)), run_time=1.9,
                     rate_func=rate_functions.linear, sfx="ding", sfx_when="end")
        self.play(LaggedStart(*[Indicate(m, color=INK, scale_factor=1.25) for m in marks], lag_ratio=0.15),
                  run_time=0.6)
        new_beam.clear_updaters()
        # a millionth of a second: the zeros type out
        mil = label("= 0,000001 վայրկյան", 60, weight=850).move_to(P(540, 878))
        self.play_at(T.word("hook", "վայրկյանի"), Write(mil), run_time=1.4)
        # your phone's GPS: the phone and its pin
        ph = phone(130, 232).move_to(P(540, 1028))
        pn = pin(46).shift(ph.screen.get_center() + DOWN * px(6))
        self.play_at(T.word("hook", "Հեռախոսիդ"), FadeIn(ph, shift=UP * px(30)), run_time=0.5)
        self.play_at(T.word("hook", "ջիփիէսի"), FadeIn(pn, shift=DOWN * px(40)), run_time=0.45,
                     rate_func=rate_functions.ease_out_bounce)
        hl = hilite(h["blab"])
        self.play_at(T.word("hook", "նշանակություն"), GrowFromEdge(hl, LEFT), run_time=0.5)
        self.hook_rest = VGroup(first, new_beam, mil, hl, s)
        self.ph, self.pn = ph, pn

    # ---------------------------------------------------------------- travel time -> distance
    def travel_time(self):
        T = self.T
        ph, pn = self.ph, self.pn
        big = phone(320, 570).move_to(P(790, 690))
        pin_tip = big.screen.get_center() + DOWN * px(30)
        tg = tag("նկարազարդում").move_to(P(890, 196))
        s = src("Neil Ashby, 2003 · ժամանակի ու դիրքի համատեղ հաշվարկ")
        self.play_at(T.start("travel_time") + 0.04, FadeOut(self.hook_rest, shift=UP * px(40)),
                     Transform(ph, big), FadeOut(pn), FadeIn(tg), FadeIn(s), run_time=0.8,
                     rate_func=rate_functions.ease_in_out_sine, sfx="whoosh", sfx_when="mid")
        # Yerevan: the pin drops onto the map
        pn2 = pin(100).shift(pin_tip)
        yer = pill("Երևան", PANEL, INK, size=36, weight=850, line=INK).move_to(pin_tip + DOWN * px(50))
        self.play_at(T.word("travel_time", "Երևանում"), FadeIn(pn2, shift=DOWN * px(120)), run_time=0.55,
                     rate_func=rate_functions.ease_out_bounce)
        self.play(FadeIn(yer, scale=0.8), run_time=0.3)
        # looking at the map: the live-location ripple
        ripple = [Circle(radius=px(30), stroke_color=TEAL, stroke_width=sw(6)).move_to(pin_tip) for _ in range(2)]
        self.play_at(T.word("travel_time", "քարտեզին"),
                     LaggedStart(*[r.animate.scale(4.5).set_stroke(opacity=0) for r in ripple], lag_ratio=0.5),
                     run_time=1.4)
        self.remove(*ripple)
        # the satellite and the time axis
        sat = satellite(300).move_to(P(255, 320))
        ya = 1062
        axis = Arrow(P(110, ya), P(975, ya), buff=0, stroke_color=INK, stroke_width=sw(6), tip_length=px(26),
                     max_tip_length_to_length_ratio=0.1)
        ax_l = label("ժամանակ", 30, color=DIM, weight=750).move_to(P(905, ya + 40))
        self.play_at(T.word("travel_time", "Տեղդ"), FadeIn(sat, shift=RIGHT * px(60) + DOWN * px(40)), run_time=0.7)
        self.play_at(T.word("travel_time", "համեմատում"), GrowArrow(axis), FadeIn(ax_l), run_time=0.6)
        # sent ... arrived: the pulse leaves on "sent" and lands on "arrived"
        xs, xr = 250, 760
        t_send, t_arr = T.word("travel_time", "ուղարկել"), T.word("travel_time", "հասել")
        tick_s = Line(P(xs, ya - 26), P(xs, ya + 26), stroke_color=PINK, stroke_width=sw(10))
        lab_s = label("ուղարկել է", 34, color=PINK, weight=900).move_to(P(xs, ya - 52))
        start = sat.antenna.get_bottom()
        end = pn2.get_top() + DOWN * px(34)
        pulse = light_pulse(18).move_to(start)
        trail = Line(start, start + DOWN * 0.001, stroke_color=YELLOW, stroke_width=sw(12))
        self.play_at(t_send, Create(tick_s), FadeIn(lab_s, shift=UP * px(10)), FadeIn(pulse, scale=0.4),
                     run_time=0.35)
        self.add(trail, pulse)
        trail.add_updater(lambda m: m.put_start_and_end_on(start, pulse.get_center() + 1e-4 * DOWN))
        self.play(pulse.animate.move_to(end), run_time=max(0.4, t_arr - self.now), rate_func=rate_functions.linear)
        trail.clear_updaters()
        tick_r = Line(P(xr, ya - 26), P(xr, ya + 26), stroke_color=TEAL, stroke_width=sw(10))
        lab_r = label("հասել է", 34, color=TEAL, weight=900).move_to(P(xr, ya - 52))
        self.play(Create(tick_r), FadeIn(lab_r, shift=UP * px(10)), Flash(end, color=YELLOW, line_length=px(26),
                                                                           flash_radius=px(44)), run_time=0.4)
        # travel time: the gap between the two ticks
        gap = Rectangle(width=px(xr - xs), height=px(30), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(3)).move_to(P((xs + xr) / 2, ya))
        gap_l = label("ազդանշանի ճանապարհի ժամանակ", 32, weight=900).move_to(P((xs + xr) / 2, ya + 46))
        self.play_at(T.word("travel_time", "Ճանապարհի"), GrowFromEdge(gap, LEFT), FadeOut(ax_l),
                     FadeIn(gap_l, shift=UP * px(8)), run_time=0.6)
        # ... becomes the distance along the signal's path
        d = end - start
        dist = DoubleArrow(start, end, buff=px(10), stroke_color=INK, stroke_width=sw(7), tip_length=px(26),
                           max_tip_length_to_length_ratio=0.1)
        dist_l = label("հեռավորություն", 42, weight=900)
        ang = np.arctan2(d[1], d[0])
        dist_l.rotate(ang).move_to((start + end) / 2 + rotate_vector(DOWN, ang) * px(46))
        bar = gap.copy()
        self.play_at(T.word("travel_time", "հեռավորությունը") - 0.15,
                     bar.animate.rotate(ang).scale_to_fit_width(abs(d[0]) * 0.9).move_to((start + end) / 2)
                     .set_opacity(0.0), FadeOut(trail), FadeIn(dist), FadeIn(dist_l, shift=UP * px(10)), run_time=0.8,
                     rate_func=rate_functions.ease_in_out_sine)
        self.remove(bar)
        self.travel = VGroup(ph, pn2, yer, tg, sat, axis, tick_s, lab_s, tick_r, lab_r, gap, gap_l, dist, dist_l,
                             pulse, s)

    # ---------------------------------------------------------------- orbit: two clocks, two opposite effects
    def orbit(self):
        T = self.T
        ec, er, orb_r = P(540, 880), 116, 225
        globe = earth(2 * er).move_to(ec)
        rings = VGroup(*[Circle(radius=px(er + 22 + 32 * k), stroke_color=TEAL, stroke_width=sw(5),
                                stroke_opacity=0.55 - 0.15 * k) for k in range(3)]).move_to(ec)
        orbit_c = DashedVMobject(Circle(radius=px(orb_r), stroke_color=INK, stroke_width=sw(4)), num_dashes=48)
        orbit_c.move_to(ec)
        home = pin(50).shift(ec + UP * px(er - 6))
        theta = ValueTracker(0.25 * PI)
        sat = satellite(116)
        badge = Circle(radius=px(16), fill_color=PANEL, fill_opacity=1, stroke_color=PINK, stroke_width=sw(6))
        sat_g = VGroup(sat, badge)

        def ride(m):
            a = theta.get_value()
            p = ec + np.array([np.cos(a), np.sin(a), 0.0]) * px(orb_r)
            m[0].move_to(p)
            m[1].move_to(p + RIGHT * px(74) + UP * px(8))

        ride(sat_g)
        s = src("Էյնշտեյնի հարաբերականության տեսություն · Neil Ashby, 2003 · NIST, 2025")
        self.play_at(T.start("orbit") + 0.04, FadeOut(self.travel, shift=DOWN * px(40)), FadeIn(globe, scale=0.8),
                     Create(orbit_c), FadeIn(home, shift=DOWN * px(20)), FadeIn(sat_g), FadeIn(s), run_time=0.8,
                     sfx="whoosh", sfx_when="mid")
        sat_g.add_updater(ride)
        theta.add_updater(lambda m, dt: m.increment_value(dt * 0.32))
        self.add(theta)
        # the two clocks
        de = Dial(110, TEAL, [(TEAL, 15, 0.80)]).move_to(P(240, 305))
        ds = Dial(110, PINK, [(PINK, 10, 0.70)]).move_to(P(840, 305))
        le = label("Երկրի ժամացույց", 36, color=TEAL, weight=900).move_to(P(240, 456))
        ls = label("արբանյակի ժամացույց", 36, color=PINK, weight=900).move_to(P(840, 456))
        self.play_at(T.word("orbit", "ժամացույցը"), FadeIn(ds, scale=0.7), FadeIn(ls), run_time=0.5)
        self.play_at(T.word("orbit", "Երկրի"), FadeIn(de, scale=0.7), FadeIn(le), run_time=0.5)
        for tr in (*de.turns, *ds.turns):
            tr.add_updater(lambda m, dt: m.increment_value(dt * 0.22))
            self.add(tr)
        # motion slows it (mint, to the left)
        mot_arrow = arrow(390, 110, 532, MINT, 16, outline=True)
        mot = pill("շարժում՝ դանդաղ", MINT, INK, size=30, weight=900, line=INK).move_to(P(250, 590))

        def vel_arrow():
            a = theta.get_value()
            p = ec + np.array([np.cos(a), np.sin(a), 0.0]) * px(orb_r)
            t = np.array([-np.sin(a), np.cos(a), 0.0])
            return edge_arrow(p + t * px(56), p + t * px(150))

        vel = vel_arrow()
        self.play_at(T.word("orbit", "Շարժումն"), GrowFromPoint(mot_arrow, P(390, 532)),
                     FadeIn(mot, shift=LEFT * px(20)), FadeIn(vel), run_time=0.6)
        vel.add_updater(lambda m: m.become(vel_arrow()))
        # the gravity difference speeds it up (pink, to the right)
        grav_arrow = arrow(690, 970, 532, PINK, 16)
        grav = pill("ձգողության տարբերություն՝ արագ", PINK, PANEL, size=29, weight=900, line=INK)
        grav.move_to(P(752, 590))
        # surface vs orbit: the field rings and the gap between the two places
        rdir = np.array([np.cos(0.83 * PI), np.sin(0.83 * PI), 0.0])
        radial = DoubleArrow(ec + rdir * px(er + 2), ec + rdir * px(orb_r - 2), buff=0, stroke_color=PINK,
                             stroke_width=sw(8), tip_length=px(24), max_tip_length_to_length_ratio=0.3)
        self.play_at(T.word("orbit", "ուղեծրի"), Indicate(orbit_c, color=PINK, scale_factor=1.04), run_time=0.7)
        self.play_at(T.word("orbit", "մակերևույթի"), Indicate(home, color=TEAL, scale_factor=1.4), run_time=0.5)
        self.play_at(T.word("orbit", "ձգողության"), FadeIn(rings), GrowFromCenter(radial), run_time=0.6)
        self.play(LaggedStart(*[Indicate(r, color=TEAL, scale_factor=1.06) for r in rings], lag_ratio=0.2),
                  run_time=0.7)
        self.play_at(T.word("orbit", "արագացնում"), GrowArrow(grav_arrow), FadeIn(grav, shift=RIGHT * px(20)),
                     run_time=0.6)
        # opposite: a tug of war
        self.play_at(T.word("orbit", "հակառակ"), mot_arrow.animate.shift(RIGHT * px(30)),
                     grav_arrow.animate.shift(LEFT * px(30)), run_time=0.35, rate_func=rate_functions.there_and_back)
        self.play(mot_arrow.animate.shift(RIGHT * px(30)), grav_arrow.animate.shift(LEFT * px(30)), run_time=0.35,
                  rate_func=rate_functions.there_and_back)
        self.orb = dict(globe=globe, rings=rings, orbit=orbit_c, home=home, sat=sat_g, theta=theta, vel=vel,
                        de=de, ds=ds, le=le, ls=ls, mot=mot, mot_arrow=mot_arrow, grav=grav, grav_arrow=grav_arrow,
                        src=s, radial=radial)

    # ---------------------------------------------------------------- the showcase: -7 + 45 = +38 per day
    def clock_showcase(self):
        T = self.T
        o = self.orb
        de, ds = o["de"], o["ds"]
        for tr in (*de.turns, *ds.turns):
            tr.clear_updaters()
        o["sat"].clear_updaters()
        o["theta"].clear_updaters()
        o["vel"].clear_updaters()
        scene_out = VGroup(o["globe"], o["rings"], o["orbit"], o["home"], o["sat"], o["vel"], o["mot"],
                           o["mot_arrow"], o["grav"], o["grav_arrow"], o["src"], o["le"], o["ls"], o["radial"])
        # the number line (microseconds per day) comes in while the Earth picture leaves
        y = 955
        nl = Line(P(NX(-11), y), P(NX(50), y), stroke_color=INK, stroke_width=sw(6))
        nt = VGroup(*[Line(P(NX(v), y - 14), P(NX(v), y + 14), stroke_color=INK, stroke_width=sw(6 if v == 0 else 3))
                      for v in range(-10, 51, 10)])
        n0 = label("0", 32, color=DIM, weight=850).move_to(P(NX(0), y + 38))
        unit = label("միկրովայրկյան / օր", 28, color=DIM, weight=750).move_to(P(NX(41), y + 38))
        s = src("NIST, 2025 · կլորացված թվեր · չուղղված ժամացույց")
        self.play_at(T.start("clock_showcase") + 0.04, FadeOut(scene_out, shift=DOWN * px(30)),
                     *[tr.animate.set_value(np.ceil(tr.get_value())) for tr in (*de.turns, *ds.turns)],
                     Create(nl), FadeIn(nt), FadeIn(n0), FadeIn(unit), FadeIn(s),
                     run_time=0.42, rate_func=rate_functions.ease_in_out_sine)
        # the two clocks become one dial with both hands (teal = Earth time, pink = unadjusted satellite clock)
        dc = P(290, 480)
        self.play(de.animate.scale(160 / 110).move_to(dc), ds.animate.scale(160 / 110).move_to(dc),
                  run_time=0.42, rate_func=rate_functions.ease_in_out_sine)
        ya = 885
        a7 = arrow(NX(0), NX(-7), ya, MINT, 22, outline=True)
        l7 = VGroup(label("-7", 46, weight=900), label("շարժում", 32, weight=850)).arrange(DOWN, buff=px(4))
        l7.move_to(P(NX(-3.5), ya - 78))
        self.play_at(T.word("clock_showcase", "7"), GrowFromPoint(a7, P(NX(0), ya)), FadeIn(l7, shift=LEFT * px(10)),
                     ds.face.animate.set_opacity(0), ds.ticks.animate.set_opacity(0), ds.hub.animate.set_opacity(0),
                     de.face.animate.set_stroke(INK), run_time=0.5, sfx="pluck1")
        self.bring_to_front(ds.hands, de.hub)
        leg = VGroup(Line(ORIGIN, RIGHT * px(46), stroke_color=TEAL, stroke_width=sw(15)),
                     label("Երկիր", 32, color=TEAL, weight=900),
                     Line(ORIGIN, RIGHT * px(46), stroke_color=PINK, stroke_width=sw(10)),
                     label("արբանյակ, չուղղված", 32, color=PINK, weight=900)).arrange(RIGHT, buff=px(12))
        leg[2].shift(RIGHT * px(26))
        leg[3].shift(RIGHT * px(26))
        leg.move_to(P(540, 700))
        day = label("1 օր", 32, color=DIM, weight=850).move_to(dc + DOWN * px(70))
        self.play(FadeIn(leg), FadeIn(day), run_time=0.3)
        a45 = arrow(NX(0), NX(45), ya, PINK, 22)
        l45 = VGroup(label("+45", 46, weight=900), label("ձգողության տարբերություն", 32, weight=850)).arrange(DOWN, buff=px(4))
        l45.move_to(P(NX(22.5), ya - 78))
        self.play_at(T.word("clock_showcase", "45"), GrowArrow(a45), FadeIn(l45, shift=RIGHT * px(10)), run_time=0.7,
                     sfx="pluck2")
        # add them: the -7 arrow moves to the tip of the +45 one
        a7_moved = arrow(NX(45), NX(38), ya - 60, MINT, 22, outline=True)
        self.play_at(T.word("clock_showcase", "տարբերությունից", end=True) - 0.1, Transform(a7, a7_moved),
                     l7.animate.arrange(RIGHT, buff=px(10)).move_to(P(NX(48), ya - 116), aligned_edge=RIGHT),
                     l45.animate.move_to(P(NX(3), ya - 78), aligned_edge=LEFT), run_time=0.8,
                     rate_func=rate_functions.ease_in_out_sine, sfx="pluck3")
        # look at the big hand: one notional day, the pink hand ends a hair ahead (magnified inset)
        ic_c, ic_r = P(815, 440), 135
        lens = Circle(radius=px(26), stroke_color=INK, stroke_width=sw(5)).move_to(dc + UP * px(140))
        inset = Circle(radius=px(ic_r), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(6))
        inset.move_to(ic_c)
        cone = VGroup(Line(lens.get_top(), inset.point_at_angle(PI * 0.66), stroke_color=FAINT, stroke_width=sw(5)),
                      Line(lens.get_bottom(), inset.point_at_angle(PI * 1.25), stroke_color=FAINT, stroke_width=sw(5)))
        rim = Arc(radius=px(900), start_angle=PI / 2 + 0.115, angle=-0.23, stroke_color=INK, stroke_width=sw(9))
        rim.move_arc_center_to(ic_c + DOWN * px(900 - 64))
        tick12 = Line(ic_c + UP * px(64), ic_c + UP * px(16), stroke_color=INK, stroke_width=sw(9))
        gapv = ValueTracker(0.0)

        def tips():
            gx = gapv.get_value()
            te = Line(ic_c + DOWN * px(124), ic_c + UP * px(40), stroke_color=TEAL, stroke_width=sw(28))
            tp = Line(ic_c + DOWN * px(122) + RIGHT * px(gx * 0.75), ic_c + UP * px(36) + RIGHT * px(gx),
                      stroke_color=PINK, stroke_width=sw(18))
            return VGroup(te, tp)

        hands_in = always_redraw(tips)
        mag = label("խոշորացված", 28, color=DIM, weight=750).move_to(ic_c + UP * px(ic_r + 26))
        cnt_v = ValueTracker(0.0)
        cnt = always_redraw(lambda: label(f"+{int(round(cnt_v.get_value()))} միկրովայրկյան", 38, color=PINK,
                                          weight=900).move_to(ic_c + DOWN * px(ic_r + 36)))
        self.play_at(T.word("clock_showcase", "Մեծ"), Create(lens), Create(cone), FadeIn(inset), FadeIn(rim),
                     FadeIn(tick12), FadeIn(hands_in), FadeIn(mag), run_time=0.5, sfx="whoosh", sfx_when="mid")
        self.add(cnt)
        # the day runs until the voice says 38
        sweep = max(2.0, T.word("clock_showcase", "38") - self.now)
        self.play(*[tr.animate.increment_value(1.0) for tr in (*de.turns, *ds.turns)],
                  gapv.animate.set_value(58), cnt_v.animate.set_value(38), run_time=sweep,
                  rate_func=rate_functions.ease_in_out_sine)
        self.sfx("chime")
        # +38: the net bar under the line and the equation on top
        yn = 1040
        net = Rectangle(width=px(NX(38) - NX(0)), height=px(38), fill_color=PINK, fill_opacity=1, stroke_color=INK,
                        stroke_width=sw(4)).move_to(P((NX(0) + NX(38)) / 2, yn))
        l38 = label("+38", 48, color=PINK, weight=900).move_to(P(NX(38) + 62, yn))
        guide = DashedLine(P(NX(38), ya - 60), P(NX(38), yn - 19), stroke_color=DIM, stroke_width=sw(4),
                           dash_length=px(10))
        eq = VGroup(label("Մոտ", 52, weight=850), label("-7", 52, weight=900), label("+", 52, weight=850),
                    label("45", 52, weight=900), label("=", 52, weight=850), label("+38", 52, color=PINK, weight=900),
                    label("միկրովայրկյան / օր", 40, weight=850))
        eq.arrange(RIGHT, buff=px(14)).move_to(P(540, 212))
        eq[6].align_to(eq[0], DOWN)
        self.play(Create(guide), GrowFromEdge(net, LEFT), FadeIn(l38, shift=LEFT * px(10)),
                  FadeIn(eq, shift=DOWN * px(14)), run_time=0.6)
        eq_hl = hilite(eq[5])
        self.play(GrowFromEdge(eq_hl, LEFT), run_time=0.4)
        # the signal's travel time: the hook's ruler comes back in its own panel
        yp = 1108
        panel = card(840, 74, radius_px=20, stroke_px=4).move_to(P(540, yp))
        mini_t = label("1 միկրովայրկյան · մոտ 300 մ", 30, weight=900).move_to(P(500, yp), aligned_edge=LEFT)
        mini_beam = Line(P(150, yp), P(151, yp), stroke_color=YELLOW, stroke_width=sw(16))
        mp = light_pulse(12).move_to(P(150, yp))
        self.play_at(T.word("clock_showcase", "ազդանշանի"), FadeIn(panel, shift=UP * px(20)),
                     FadeIn(mini_t, shift=UP * px(20)), FadeIn(mp), run_time=0.5)
        self.add(mini_beam, mp)
        mini_beam.add_updater(lambda m: m.put_start_and_end_on(P(150, yp), mp.get_center() + RIGHT * 1e-4))
        self.play(mp.animate.move_to(P(445, yp)), run_time=1.0, rate_func=rate_functions.linear)
        mini_beam.clear_updaters()
        # can't ignore it
        self.play_at(T.word("clock_showcase", "անտեսել"), Indicate(eq[5], color=PINK, scale_factor=1.25),
                     Indicate(mini_t, color=INK, scale_factor=1.08), run_time=0.8)
        # the 5 s pause: trace -7, +45, what is left
        t0 = max(self.now, T.speech_end("clock_showcase") + 0.3)
        self.play_at(t0, Indicate(a7, color=MINT, scale_factor=1.15), Indicate(l7, color=INK), run_time=1.1)
        self.play(Indicate(a45, color=PINK, scale_factor=1.08), Indicate(l45, color=INK), run_time=1.1)
        self.play(Indicate(net, color=PINK, scale_factor=1.12), Indicate(l38, color=PINK), run_time=1.1)
        self.show = VGroup(de, ds, leg, day, nl, nt, n0, unit, a7, l7, a45, l45, lens, inset, cone, rim, tick12,
                           hands_in, mag, cnt, net, l38, guide, eq, eq_hl, panel, mini_beam, mp, mini_t, s)

    # ---------------------------------------------------------------- receiver: 4 satellites -> place + clock offset
    def receiver_layout(self) -> dict:
        r = {}
        r["sats"] = VGroup(*[satellite(180).move_to(P(x, y)) for x, y in ((150, 305), (400, 255), (680, 265),
                                                                          (930, 315))])
        r["ph"] = phone(180, 320).move_to(P(540, 590))
        r["ph_pin"] = pin(56).shift(r["ph"].screen.get_center() + DOWN * px(14))
        r["clk"] = Dial(42, TEAL, [(INK, 8, 0.75)]).move_to(P(690, 462))
        # outputs
        r["pos_card"] = card(460, 280).move_to(P(270, 990))
        r["clk_card"] = card(460, 280).move_to(P(810, 990))
        r["pos_h"] = label("տեղիդ 3 կոորդինատ", 36, weight=900).move_to(P(270, 890))
        r["clk_h"] = label("ժամացույցիդ շեղում", 36, weight=900).move_to(P(810, 890))
        r["plus"] = label("+", 84, weight=900).move_to(P(540, 990))
        r["pos_pin"] = pin(92).shift(P(140, 1068))
        r["slots"] = VGroup(*[RoundedRectangle(width=px(72), height=px(72), corner_radius=px(12), fill_color=PANEL,
                                               fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
                              .move_to(P(258 + 86 * k, 1020)) for k in range(3)])
        r["oc"] = Dial(82, TEAL, [(FAINT, 13, 0.78), (INK, 10, 0.78)]).move_to(P(810, 1022))
        r["head4"] = label("4 արբանյակ", 40, weight=900).move_to(P(540, 178))
        r["paths"] = VGroup(*[DashedLine(s.antenna.get_bottom(), r["ph"].get_top() + DOWN * px(24),
                                         stroke_color=YELLOW, stroke_width=sw(9), dash_length=px(18))
                              for s in r["sats"]])
        r["to_pos"] = Arrow(r["ph"].get_bottom() + LEFT * px(30), P(330, 852), buff=px(6), stroke_color=INK,
                            stroke_width=sw(8), tip_length=px(26))
        r["to_clk"] = Arrow(r["ph"].get_bottom() + RIGHT * px(30), P(750, 852), buff=px(6), stroke_color=INK,
                            stroke_width=sw(8), tip_length=px(26))
        return r

    def flow(self, r: dict, run_time: float = 1.0, outputs: bool = True) -> list:
        """Yellow pulses along the four paths into the phone (and on to both outputs)."""
        anims = []
        for p in r["paths"]:
            d = light_pulse(13).move_to(p.get_start())
            anims.append(Succession(FadeIn(d, run_time=0.05), MoveAlongPath(d, Line(p.get_start(), p.get_end())),
                                    FadeOut(d, run_time=0.05)))
        if outputs:
            for a in (r["to_pos"], r["to_clk"]):
                d = light_pulse(13).move_to(a.get_start())
                anims.append(Succession(Wait(run_time * 0.55), FadeIn(d, run_time=0.05),
                                        MoveAlongPath(d, Line(a.get_start(), a.get_end())), FadeOut(d, run_time=0.05)))
        return anims

    def receiver(self):
        T = self.T
        r = self.receiver_layout()
        self.r = r
        # the phone's own clock is not perfect: its hand wobbles off the reference
        s = src("Neil Ashby, 2003 · հիմնական հաշվարկ")
        small_at = r["clk"].get_center()
        clk = Dial(130, TEAL, [(INK, 12, 0.75)]).move_to(P(540, 985))
        ghost = DashedLine(clk.face.get_center(), clk.face.get_center() + UP * px(104), stroke_color=TEAL,
                           stroke_width=sw(6), dash_length=px(12))
        clk_l = label("հեռախոսի ժամացույց", 38, color=TEAL, weight=900).move_to(P(540, 808))
        self.play_at(T.start("receiver") + 0.02, FadeOut(self.show, shift=UP * px(40)), FadeIn(r["ph"], shift=UP * px(20)),
                     FadeIn(r["ph_pin"]), FadeIn(clk, scale=0.6), FadeIn(ghost), FadeIn(clk_l), FadeIn(s), run_time=0.7)
        self.play_at(T.word("receiver", "կատարյալ"), clk.turns[0].animate.set_value(0.07), run_time=0.33,
                     rate_func=rate_functions.ease_out_back)
        self.play(clk.turns[0].animate.set_value(-0.04), run_time=0.33, rate_func=rate_functions.ease_in_out_sine)
        self.play(clk.turns[0].animate.set_value(0.05), run_time=0.32, rate_func=rate_functions.ease_in_out_sine)
        # the clock goes to its badge by the phone as the four satellites come in
        badge = VGroup(clk, ghost)
        self.play_at(T.word("receiver", "Հիմնական"), FadeOut(clk_l), badge.animate.scale(42 / 130).move_to(small_at),
                     LaggedStart(*[FadeIn(st, shift=DOWN * px(30), scale=0.7) for st in r["sats"]], lag_ratio=0.2),
                     run_time=0.9)
        r["clk"] = clk
        self.play_at(T.word("receiver", "4"), FadeIn(r["head4"]),
                     LaggedStart(*[Create(p) for p in r["paths"]], lag_ratio=0.15), run_time=0.7)
        # solved at the same time: both outputs
        self.play_at(T.word("receiver", "միաժամանակ"), *self.flow(r, outputs=False), run_time=0.9)
        self.play(GrowArrow(r["to_pos"]), GrowArrow(r["to_clk"]), FadeIn(r["pos_card"]), FadeIn(r["clk_card"]),
                  FadeIn(r["pos_h"]), FadeIn(r["clk_h"]), FadeIn(r["plus"]), run_time=0.5)
        self.play_at(T.word("receiver", "տեղդ"), FadeIn(r["pos_pin"], shift=DOWN * px(40)), FadeIn(r["slots"]),
                     run_time=0.4, rate_func=rate_functions.ease_out_cubic)
        self.play(LaggedStart(*[sl.animate.set_fill(TEAL, opacity=0.45) for sl in r["slots"]], lag_ratio=0.3),
                  run_time=0.6)
        oc = r["oc"]
        wedge = always_redraw(lambda: AnnularSector(
            inner_radius=0, outer_radius=oc.face.width / 2 * 0.78, start_angle=PI / 2,
            angle=-max(1e-3, (oc.turns[1].get_value() - oc.turns[0].get_value())) * TAU,
            fill_color=TEAL, fill_opacity=0.4, stroke_width=0).shift(oc.face.get_center()))
        self.play_at(T.word("receiver", "շեղումը"), FadeIn(oc, scale=0.7), run_time=0.4)
        self.add(wedge)
        self.bring_to_front(oc.hands, oc.hub)
        self.play(oc.turns[1].animate.set_value(0.09), run_time=0.6, rate_func=rate_functions.ease_out_back)
        self.sfx("ding")
        # not only the map point
        hl = hilite(r["clk_h"])
        self.play_at(T.word("receiver", "միայն"), Indicate(r["pos_pin"], color=TEAL), run_time=0.6)
        self.play_at(T.word("receiver", "չի"), GrowFromEdge(hl, LEFT), pulse_card(r["clk_card"], PINK), run_time=0.8)
        # the 4 s pause: follow the paths to both outputs, twice
        self.play_at(T.speech_end("receiver") + 0.3, *self.flow(r), run_time=1.6)
        self.play(*self.flow(r), run_time=1.6)
        self.r_extra = VGroup(ghost, wedge, hl, s)

    # ---------------------------------------------------------------- doubt: 38 is not your position error
    def doubt(self):
        T = self.T
        r = self.r
        chip = pill("+38", PINK, PANEL, size=46, weight=900, line=INK).move_to(P(540, 420))
        q = label("?", 96, color=PINK, weight=900).move_to(P(255, 800))
        self.play_at(T.word("doubt", "38") - 0.1, FadeIn(chip, scale=0.6), run_time=0.35)
        self.play(chip.animate.move_to(P(140, 800)), FadeIn(q), run_time=0.7, rate_func=rate_functions.ease_in_out_sine)
        no = cross_mark(76, PINK, 15).move_to(chip)
        self.play_at(T.word("doubt", "Ոչ"), Create(no), run_time=0.35, sfx="thud", sfx_when="end")
        self.play(FadeOut(VGroup(chip, no, q), shift=UP * px(30)), run_time=0.4)
        simp = tag("պարզեցված դեպք").move_to(P(880, 178))
        # a clock error shared by all four satellites
        badges = VGroup(*[Dial(25, PINK, [(PINK, 6, 0.75)]).move_to(s.get_corner(UR) + RIGHT * px(6) + DOWN * px(4))
                          for s in r["sats"]])
        for b in badges:
            b.turns[0].set_value(0.12)
        s = src("Pratap Misra, 2023 · ընդհանուր սխալի պարզեցված դեպք · Neil Ashby, 2003")
        self.play_at(T.word("doubt", "ընդհանուր"), FadeIn(simp), FadeOut(self.r_extra[3]), FadeIn(s),
                     LaggedStart(*[FadeIn(b, scale=0.5) for b in badges], lag_ratio=0.15), run_time=0.7)
        # the shared error flows in and ends up in the clock estimate; the position stays put
        oc = r["oc"]
        stay = label("անփոփոխ", 30, color=TEAL, weight=900).move_to(P(345, 1092))
        self.play_at(T.word("doubt", "հեռախոսի"), *self.flow(r), oc.turns[1].animate.set_value(0.21),
                     run_time=1.6)
        self.play(pulse_card(r["clk_card"], PINK), FadeIn(stay, shift=UP * px(8)), run_time=0.7)
        # the screen line, with a drawn not-equal sign, over the satellites' paths
        l1 = VGroup(label("Ժամացույցի սխալը", 42, weight=900), neq(46)).arrange(RIGHT, buff=px(16))
        l2 = label("տեղիդ սխալի պատրաստի չափ", 42, weight=900)
        stmt = VGroup(l1, l2).arrange(DOWN, buff=px(14))
        back = RoundedRectangle(width=stmt.width + px(50), height=stmt.height + px(40), corner_radius=px(22),
                                fill_color=PANEL, fill_opacity=1, stroke_color=PINK, stroke_width=sw(7))
        sg = VGroup(back, stmt.move_to(back)).move_to(P(540, 395))
        self.play_at(T.word("doubt", "Տեղիդ"), FadeIn(sg, scale=0.85), run_time=0.5)
        # corrections are still needed: each satellite clock gets its correction
        fixes = VGroup(*[check_mark(32, TEAL, 8).move_to(b) for b in badges])
        self.play_at(T.word("doubt", "Ճշգրիտ"), FadeOut(sg, shift=UP * px(20)), run_time=0.4)
        self.play_at(T.word("doubt", "ժամանակի"), pulse_card(r["clk_card"]), run_time=0.6)
        self.play_at(T.word("doubt", "տեղորոշման"), pulse_card(r["pos_card"]), run_time=0.6)
        self.play_at(T.word("doubt", "հարաբերականության"),
                     *[b.face.animate.set_stroke(TEAL) for b in badges], *[b.turns[0].animate.set_value(0) for b in badges],
                     run_time=0.6)
        self.play_at(T.word("doubt", "ուղղումները"), LaggedStart(*[Create(f) for f in fixes], lag_ratio=0.15),
                     run_time=0.6, sfx="ding", sfx_when="end")
        self.doubt_stuff = VGroup(simp, badges, fixes, stay, s)

    # ---------------------------------------------------------------- real orbits: a periodic correction too
    def corrections(self):
        T = self.T
        r = self.r
        old = VGroup(*[r[k] for k in ("sats", "ph", "ph_pin", "clk", "pos_card", "clk_card", "pos_h", "clk_h", "plus",
                                       "pos_pin", "slots", "oc", "head4", "paths", "to_pos", "to_clk")],
                     self.r_extra[0], self.r_extra[1], self.r_extra[2], self.doubt_stuff)
        s = src("IS-GPS-200N, 2022 · ESA Navipedia, 2011 · ուղեծրի պարբերական ուղղում")
        # a noncircular orbit, tagged as schematic: real GPS orbits are nearly circles, far rounder than this
        oc_, a, b = P(585, 442), 300, 270
        foc = oc_ + LEFT * px(np.sqrt(a * a - b * b))
        globe = earth(190).move_to(foc)
        sk = tag("սխեմատիկ պատկեր").move_to(P(905, 196))
        ell = DashedVMobject(Ellipse(width=px(2 * a), height=px(2 * b), stroke_color=INK, stroke_width=sw(5)),
                             num_dashes=60).move_to(oc_)
        sat = satellite(120)
        ph = ValueTracker(0.0)  # orbit phase, turns
        e = np.sqrt(1 - (b / a) ** 2)

        def kepler_pos(t):
            # mean anomaly -> eccentric anomaly (Newton steps): faster near Earth, slower far away
            M = TAU * t
            E = M
            for _ in range(6):
                E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
            return oc_ + np.array([px(a) * np.cos(E), px(b) * np.sin(E), 0.0])

        sat.add_updater(lambda m: m.move_to(kepler_pos(ph.get_value())))
        sat.move_to(kepler_pos(0))
        # the clock correction over time: a steady rate (ink) plus a periodic part (pink), one wave per orbit
        x0, x1, y0, periods = 140, 940, 1010, 2
        ax = Arrow(P(x0, y0), P(x1 + 30, y0), buff=0, stroke_color=INK, stroke_width=sw(6), tip_length=px(24),
                   max_tip_length_to_length_ratio=0.1)
        tl = label("ժամանակ", 30, color=DIM, weight=750).move_to(P(890, y0 + 36))
        self.play_at(T.start("corrections") + 0.04, FadeOut(old, shift=UP * px(40)), FadeIn(globe, scale=0.8),
                     Create(ell), FadeIn(sat), FadeIn(s), FadeIn(sk), GrowArrow(ax), FadeIn(tl), run_time=0.7)
        self.add(ph)
        orbit_rate = 0.42  # turns per second
        ph.add_updater(lambda m, dt: m.increment_value(dt * orbit_rate))
        rate = Line(P(x0, y0 - 20), P(x1, y0 - 260), stroke_color=INK, stroke_width=sw(7))
        rate_l = label("ընդհանուր տեմպ", 36, weight=900).move_to(P(820, 742))
        wave_t = ValueTracker(0.0)
        off = {"p": 0.0}  # orbit phase where the drawing starts; the drawn ellipse has its perigee at phase 0.5

        def wave_pts(upto):
            xs = np.linspace(x0, x0 + (x1 - x0) * upto, max(2, int(160 * upto) + 2))
            ph_x = [off["p"] + periods * (x - x0) / (x1 - x0) for x in xs]
            return [P(x, y0 - 20 - 240 * (x - x0) / (x1 - x0) + 36 * np.sin(TAU * q)) for x, q in zip(xs, ph_x)]

        wave = always_redraw(lambda: VMobject(stroke_color=PINK, stroke_width=sw(8)).set_points_smoothly(
            wave_pts(max(0.01, wave_t.get_value()))))
        wave_l = label("պարբերական ուղղում", 36, color=PINK, weight=900).move_to(P(400, 1052))
        self.at(T.word("corrections", "ժամանակային"))
        # the wave is drawn in step with the orbit: start where the satellite is now
        ph0 = ph.get_value()
        off["p"] = ph0
        wave_t.add_updater(lambda m: m.set_value(min(1.0, (ph.get_value() - ph0) / periods)))
        self.add(wave_t, wave)
        self.play_at(T.word("corrections", "ընդհանուր"), Create(rate), FadeIn(rate_l, shift=UP * px(8)),
                     run_time=0.6)
        self.play_at(T.word("corrections", "փոփոխությունները"), FadeIn(wave_l, shift=UP * px(8)), run_time=0.5)
        # behind the map point: everything slides behind the phone
        big = phone(300, 540).move_to(P(540, 690))
        pn = pin(92).shift(big.screen.get_center() + DOWN * px(30))
        yer = pill("Երևան", PANEL, INK, size=34, weight=850, line=INK).move_to(pn.get_bottom() + DOWN * px(48))
        wave_t.clear_updaters()
        wave.clear_updaters()
        behind = VGroup(globe, ell, sat, ax, tl, rate, rate_l, wave, wave_l, sk)
        self.play_at(T.word("corrections", "հետևում") - 0.2, behind.animate.set_opacity(0.18),
                     FadeIn(big, shift=UP * px(40)), run_time=0.7, sfx="whoosh", sfx_when="mid")
        self.play(FadeIn(pn, shift=DOWN * px(80)), FadeIn(yer), run_time=0.5, rate_func=rate_functions.ease_out_bounce)
        self.corr = dict(behind=behind, sat=sat, ph=ph, wave=wave, s=s, phone=big, pin=pn, yer=yer)

    # ---------------------------------------------------------------- closing and loop
    def closing(self):
        T = self.T
        c = self.corr
        de = Dial(90, TEAL, [(TEAL, 14, 0.80)]).move_to(P(160, 540))
        ds = Dial(90, PINK, [(PINK, 10, 0.72)]).move_to(P(920, 540))
        le = label("Երկիր", 34, color=TEAL, weight=900).move_to(P(160, 672))
        ls = label("արբանյակ", 34, color=PINK, weight=900).move_to(P(920, 672))
        self.play_at(T.start("closing") + 0.02, FadeOut(c["behind"]), FadeOut(c["s"]), FadeIn(de, scale=0.6),
                     FadeIn(ds, scale=0.6), FadeIn(le), FadeIn(ls), run_time=0.5)
        c["sat"].clear_updaters()
        c["ph"].clear_updaters()
        for d in (de, ds):
            d.turns[0].add_updater(lambda m, dt: m.increment_value(dt * 0.22))
            self.add(d.turns[0])
        line = title("Նույնիսկ ժամանակի", 76).move_to(P(540, 220))
        line2 = title("տեմպն են հաշվում", 76, brush=YELLOW).move_to(P(540, 330))
        self.play_at(T.word("closing", "նույնիսկ"), FadeIn(line[0], scale=0.7), Write(line[1]), run_time=0.6)
        self.play_at(T.word("closing", "տեմպն"), FadeIn(line2[0], scale=0.7), Write(line2[1]), run_time=0.6)
        # back to the first frame for the loop, while Remotion plays the end card over it
        first = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(de, ds, le, ls, line, line2, c["phone"], c["pin"], c["yer"])),
                     FadeIn(first), run_time=0.8)
        for d in (de, ds):
            d.turns[0].clear_updaters()

    BEATS = ["hook", "travel_time", "orbit", "clock_showcase", "receiver", "doubt", "corrections", "closing"]

    def construct(self):
        self.run_beats(self.BEATS)
