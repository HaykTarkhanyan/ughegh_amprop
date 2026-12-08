"""Motion sickness Short (03_shorts/motion_sickness): the picture, timed from motion_sickness/build/timeline.json
(DECISIONS #42, #44). First of the Shorts from chapter 1 of Dean Burnett's "The Idiot Brain".

One road and one passenger carry the video: the car on the road to Sevan is the wide shot, the back seat the close
shot (a window panel in which the passenger is big), and the camera goes into two other worlds and back: the control
room in the head (the brain, the channel's mascot, with its old rule book) and a ship in a North Atlantic storm
(Kennedy et al., 1968). Facts and their checks: motion_sickness/FACTS.md; what the fact-check changed: PLAN.md.

Colours: teal = what the eyes report (chips, pins on things that look still, sight lines), yellow = what the inner
ear reports (the fluid, the pebbles, the pulses), pink = the brain and its alarm, mint = the car, the lake and
everything that is only a hypothesis (the chips «վարկած»), a green face = nausea.

Shared pieces: brain_kit.py (chips, bubbles, the rig that moves a drawing with its people, the camera cut through
paper), characters.py (Person, Head, Brain).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py), always through lock.py:
  python lock.py motion_sickness-preview -- uv run manim --disable_caching -o motion_sickness_preview scenes/motion_sickness.py MotionSickness
  SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py motion_sickness-final -- uv run manim --disable_caching -o motion_sickness scenes/motion_sickness.py MotionSickness
Runtime: see the log line "scene time"; the 30 fps preview took the time given in the round's report.
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import FACES, PALE_SKIN, POSES, SICK_SKIN, Brain, Head, Person  # noqa: E402

# ---------------------------------------------------------------- words on screen (all in PLAN.md, linted)
W_TITLE = ("Ուղեղդ կարծում է", "քեզ թունավորել են")
W_HYP = "վարկած"
W_STILL, W_MOVING = "մենք անշարժ ենք", "շարժվում ենք"   # (v2: Hayk's wording, as the voice says it)
W_SCHEMA = "սխեմա"
W_CONFLICT = "զգայարանների հակասություն"
W_BOOK = ("հին", "կանոններ")
W_POISON = "թո՞ւյն"
W_MEMORY_TAG = "վարկած · նկարազարդում"
W_LEVER = "դուրս հանել"
W_G20 = ("20 · առողջ", "ներքին ականջ")
W_G10 = ("10 · ներքին ականջները", "չեն գործում")
W_RULER = ("գնահատմամբ՝", "մոտ 12 մ")
W_C20, W_C10 = "փսխեց՝ {n}-ը 20-ից", "փսխեց՝ 0-ն 10-ից"
W_NOTE = "մեկը՝ թեթև սրտխառնոց"
W_LAB = "լաբորատոր փորձ"
W_PERIOD = "մոտ 5 վայրկյանը մեկ"
W_JOKE_TAG = "հին կատակ · նկարազարդում"
W_MAY_HELP = "կարող է օգնել"
W_EXAMPLE = "օրինակ"
W_PROBABLY = "հավանաբար"
W_SEVAN = "Սևան"
W_PILL = "երկար տեսանյութ"
W_PILL_SUB = "Վեբինար 1 · «Ապուշ ուղեղը»"
W_END = ("Սկիզբը ստամոքսդ չէ։", "Հավանաբար վիճում են աչքերդ ու ականջդ")
SRC_HOOK = "չապացուցված վարկած · Treisman, 1977"
SRC_POISON = "CDC, 2026 · վարկած՝ Treisman, 1977 · Դին Բըրնեթ, «Ապուշ ուղեղը»"
SRC_DOUBT = "Oman, 2012 · Lackner, 2014"
SRC_STORM = "Kennedy et al., 1968 · 20 և 10 մարդ"
SRC_SEA = "Lackner, 2014՝ լաբորատորիայում մոտ 0,2 Հց · Spike Milligan, 1971"
SRC_ADVICE = "Griffin & Newman, 2004 · CDC Yellow Book, 2026"

SEA = mix(MINT, DIM, 0.22)        # the sea: the lake's mint, greyer
SEA_DARK = mix(MINT, DIM, 0.5)    # in the storm
FLUID_PALE = mix(YELLOW, PANEL, 0.6)  # the inner ear's fluid (the stretch that is seen to travel is plain YELLOW)
POISON = mix(MINT, TEAL, 0.18)
GROUND = mix(HEAD, PANEL, 0.5)       # the roadside in the small view of the car from above
LIGHT_OFF = mix(PINK, INK, 0.5)      # a brake light that is not lit
BED = mix(YELLOW, INK, 0.3)         # the bed the inner ear's pebbles lie on


# ---------------------------------------------------------------- small drawings
def eye_icon(w: float = 70, color: str = INK, fill: str = PANEL, line_px: float = 5) -> VGroup:
    """A drawn eye: an almond, an iris, a glint."""
    W = px(w)
    top = ArcBetweenPoints(LEFT * W / 2, RIGHT * W / 2, angle=-1.7)
    bot = ArcBetweenPoints(RIGHT * W / 2, LEFT * W / 2, angle=-1.7)
    shape = VMobject(fill_color=fill, fill_opacity=1, stroke_color=color, stroke_width=sw(line_px))
    shape.append_points(top.points)
    shape.append_points(bot.points)
    shape.joint_type = LineJointType.ROUND
    iris = Circle(radius=W * 0.19, fill_color=color, fill_opacity=1, stroke_width=0)
    glint = Circle(radius=W * 0.055, fill_color=fill, fill_opacity=1, stroke_width=0).shift((UP + RIGHT) * W * 0.07)
    return VGroup(shape, iris, glint)


def ear_icon(h: float = 70, color: str = YELLOW, line_px: float = 9, dashed: bool = False) -> VGroup:
    """The inner ear as a snail: a spiral, coloured on an ink outline (dashed and grey: an inner ear that does
    not work)."""
    ts = np.linspace(0.55 * PI, 4.5 * PI, 70)
    core = VMobject()
    core.set_points_smoothly([np.array([np.cos(t) * t, np.sin(t) * t, 0.0]) for t in ts])
    core.scale_to_fit_height(px(h)).move_to(ORIGIN)
    core.cap_style = CapStyleType.ROUND
    if dashed:
        return VGroup(DashedVMobject(core.set_stroke(DIM, width=sw(line_px * 0.7)), num_dashes=22, dashed_ratio=0.55))
    back = core.copy().set_stroke(INK, width=sw(line_px + 6))
    return VGroup(back, core.set_stroke(color, width=sw(line_px)))


def pin_mark(size: float = 44, color: str = TEAL) -> VGroup:
    """A drawing pin: the thing it is stuck on does not move."""
    s = px(size)
    needle = Line(ORIGIN, DOWN * s * 0.55 + LEFT * s * 0.18, stroke_color=INK, stroke_width=sw(4))
    head = Circle(radius=s * 0.3, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    glint = Circle(radius=s * 0.08, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift((UP + LEFT) * s * 0.1)
    return VGroup(needle, head, glint).set_z_index(Z_TEXT - 2)


def skull(r: float, line_px: float = 3.5) -> VGroup:
    """A small skull label (radius r Remotion px): a white head, two eye holes, a jaw with teeth lines."""
    R = px(r)
    head = Circle(radius=R, fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(line_px))
    jaw = RoundedRectangle(width=R * 1.05, height=R * 0.7, corner_radius=R * 0.16, fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(line_px)).shift(DOWN * R * 0.95)
    patch = Rectangle(width=R * 0.9, height=R * 0.4, fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(DOWN * R * 0.72)
    eyes = VGroup(*[Circle(radius=R * 0.26, fill_color=INK, fill_opacity=1, stroke_width=0).shift(
        RIGHT * sx * R * 0.4 + DOWN * R * 0.05) for sx in (-1, 1)])
    teeth = VGroup(*[Line(DOWN * R * 0.78 + RIGHT * dx * R, DOWN * R * 1.22 + RIGHT * dx * R, stroke_color=INK,
                          stroke_width=sw(line_px * 0.7)) for dx in (-0.18, 0.18)])
    return VGroup(jaw, head, patch, eyes, teeth)


def flask(h: float = 200, question: bool = False) -> VGroup:
    """A flask with a skull label; question: a pink question mark stands on it (the poison is only a hypothesis)."""
    H = px(h)

    def pts(ps):
        return [np.array([x * H, y * H, 0.0]) for x, y in ps]

    glass = Polygon(*pts([(-0.11, 0.5), (0.11, 0.5), (0.11, 0.2), (0.38, -0.38), (0.3, -0.5), (-0.3, -0.5),
                          (-0.38, -0.38), (-0.11, 0.2)]), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(max(3.5, h / 40)))
    glass.round_corners(radius=H * 0.035)
    liquid = Polygon(*pts([(-0.185, 0.04), (0.185, 0.04), (0.345, -0.37), (0.285, -0.465), (-0.285, -0.465),
                           (-0.345, -0.37)]), fill_color=POISON, fill_opacity=1, stroke_width=0)
    liquid.round_corners(radius=H * 0.025)
    lip = RoundedRectangle(width=H * 0.32, height=H * 0.07, corner_radius=H * 0.03, fill_color=PANEL, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(max(3.5, h / 40))).shift(UP * H * 0.5)
    bubbles = VGroup(*[Circle(radius=H * r, fill_color=PANEL, fill_opacity=0.9, stroke_width=0).shift(
        np.array([x * H, y * H, 0])) for x, y, r in ((-0.2, -0.08, 0.026), (0.17, -0.02, 0.018))])
    sk = skull(h * 0.105, line_px=max(2.5, h / 60)).shift(DOWN * H * 0.2)
    g = VGroup(glass, liquid, bubbles, lip, sk)
    if question:
        q = label("?", size=h * 0.42, color=PINK, weight=900).move_to(np.array([H * 0.36, H * 0.42, 0]))
        g.add(q)
    return g


def phone_m(w: float = 100, h: float = 165) -> VGroup:
    """A phone seen from the front: an ink body, a white screen, three grey lines of text."""
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.16), fill_color=INK, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(3))
    screen = RoundedRectangle(width=px(w * 0.8), height=px(h * 0.8), corner_radius=px(w * 0.08), fill_color=PANEL,
                              fill_opacity=1, stroke_width=0)
    lines = VGroup(*[Line(LEFT * px(w * (0.3 if i < 2 else 0.16)), RIGHT * px(w * (0.3 if i < 2 else 0.0)),
                          stroke_color=FAINT, stroke_width=sw(max(3, w * 0.07))).shift(UP * px(h * (0.2 - 0.17 * i)))
                     for i in range(3)])
    return VGroup(body, screen, lines)


def alarm_lamp(r: float = 30) -> VGroup:
    """The brain's alarm lamp: VGroup(rays, dome, base). lamp_set() switches it."""
    R = px(r)
    dome = AnnularSector(inner_radius=0, outer_radius=R, angle=PI, start_angle=0, fill_color=FAINT, fill_opacity=1,
                         stroke_color=INK, stroke_width=sw(4.5))
    base = RoundedRectangle(width=R * 2.5, height=R * 0.42, corner_radius=R * 0.14, fill_color=INK, fill_opacity=1,
                            stroke_width=0).shift(DOWN * R * 0.16)
    rays = VGroup(*[Line(UP * R * 1.25, UP * R * 1.7, stroke_color=PINK, stroke_width=sw(6)).rotate(
        a, about_point=ORIGIN) for a in (-1.15, -0.58, 0.0, 0.58, 1.15)])
    for ln in rays:
        ln.cap_style = CapStyleType.ROUND
    rays.set_stroke(opacity=0)
    return VGroup(rays, dome, base)


def lamp_set(lamp: VGroup, level: float) -> VGroup:
    """level 0 = dark, 1 = alarm (pink dome, rays), 0.5 = dimmed."""
    lamp[1].set_fill(mix(FAINT, PINK, level), opacity=1)
    lamp[0].set_stroke(opacity=max(0.0, (level - 0.5) * 2))
    return lamp


def spiral_mark(r: float = 46, color: str = INK, width_px: float = 5) -> VMobject:
    """A wobbly spiral: a stomach that turns."""
    ts = np.linspace(0, 3.4 * PI, 50)
    m = VMobject(stroke_color=color, stroke_width=sw(width_px))
    m.set_points_smoothly([np.array([np.cos(t) * t, np.sin(t) * t * 0.82, 0.0]) * px(r) / (3.4 * PI) for t in ts])
    m.cap_style = CapStyleType.ROUND
    return m


def not_equal(size: float = 60, color: str = INK) -> VGroup:
    """A drawn 'not equal' sign: two bars and a slash."""
    s = px(size)
    g = VGroup(Line(LEFT * s / 2, RIGHT * s / 2).shift(UP * s * 0.17), Line(LEFT * s / 2, RIGHT * s / 2).shift(DOWN * s * 0.17),
               Line(LEFT * s * 0.22 + DOWN * s * 0.5, RIGHT * s * 0.22 + UP * s * 0.5))
    g.set_stroke(color, width=sw(max(5, size / 8)))
    for ln in g:
        ln.cap_style = CapStyleType.ROUND
    return g


def hyp_chip(size: float = 40, tilt_deg: float = -4) -> VGroup:
    """The mint chip «վարկած»: this is only a hypothesis."""
    return chip(W_HYP, MINT, INK, size=size, weight=900, line=INK, pad=(size * 0.5, size * 0.3)).rotate(
        tilt_deg * DEGREES)


def sense_chip(kind: str, words: str | None = None, size: float = 36) -> VGroup:
    """What a sense reports: teal with the eye, yellow with the inner ear. (36 px: «մենք անշարժ ենք» is 450 px
    wide with its icon, and the two chips stand side by side over the panel.)"""
    if kind == "eye":
        return chip(words or W_STILL, TEAL, PANEL, size=size, line=INK, icon=eye_icon(size * 1.5, INK, PANEL, 4))
    return chip(words or W_MOVING, YELLOW, INK, size=size, line=INK, icon=ear_icon(size * 1.15, PANEL, 6))


# ---------------------------------------------------------------- the wide shot: the car on the road to Sevan
CAR_X, G = 75, 1010          # the car's rear end; the road line under the wheels
ROAD_TOP, ROAD_BOT = 978, 1172
PASS_X = CAR_X + 300         # the passenger sits in the back seat
WIN_C = (CAR_X + 290, G - 250)  # the cut-away rear window: where the camera pushes in


def Q(x: float, h: float) -> tuple:
    """Car coordinates (x from the rear end, h above the road) -> Remotion px."""
    return (CAR_X + x, G - h)


def car_parts() -> dict:
    """The car, side view, driving to the right, the rear side window cut away so the passenger shows. Layers:
    inside (seat, driver; behind the passenger), shell (body with the two window holes), trim, wheels."""
    body = poly([Q(22, 64), Q(6, 150), Q(24, 214), Q(118, 234), Q(212, 392), Q(524, 400), Q(644, 232), Q(802, 206),
                 Q(846, 150), Q(850, 64)], MINT, INK, radius_px=26)
    rear = poly([Q(150, 242), Q(232, 368), Q(404, 372), Q(404, 124), Q(150, 124)], None, INK, radius_px=14)
    front = poly([Q(432, 372), Q(512, 374), Q(606, 244), Q(432, 244)], None, INK, radius_px=12)
    shell = Cutout(body, rear, front, fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=SW)
    shell.joint_type = LineJointType.ROUND
    cabin = poly([Q(128, 120), Q(136, 244), Q(222, 384), Q(520, 390), Q(628, 238), Q(628, 120)], PANEL, None)
    seat = poly([Q(156, 126), Q(172, 300), Q(216, 306), Q(240, 126)], DIM, INK, line_px=4, radius_px=12)
    drv_seat = poly([Q(440, 240), Q(446, 340), Q(476, 346), Q(486, 240)], DIM, INK, line_px=4, radius_px=10)
    drv_body = poly([Q(470, 240), Q(476, 286), Q(548, 286), Q(560, 240)], INK, None, radius_px=14)
    drv_head = Circle(radius=px(30), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(*Q(512, 318)))
    wheel_ = curve([Q(572, 250), Q(592, 290)], INK, 7, smooth=False)
    inside = VGroup(cabin, seat, drv_seat, drv_body, drv_head, wheel_).set_z_index(-3)
    seam = curve([Q(418, 384), Q(418, 72)], INK, 3, smooth=False).set_stroke(opacity=0.45)
    handle = rrect(*Q(338, 108), *Q(384, 96), INK, None, radius_px=5)
    light = Ellipse(width=px(30), height=px(46), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                    stroke_width=sw(4)).move_to(P(*Q(832, 172)))
    tail = Ellipse(width=px(20), height=px(42), fill_color=PINK, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(4)).move_to(P(*Q(14, 176)))
    bumpers = VGroup(rrect(*Q(-4, 98), *Q(60, 60), DIM, INK, line_px=4, radius_px=12),
                     rrect(*Q(802, 98), *Q(864, 60), DIM, INK, line_px=4, radius_px=12))
    trim = VGroup(seam, handle, light, tail, bumpers).set_z_index(-0.9)
    wheels = VGroup()
    for wx in (178, 684):
        c = P(*Q(wx, 62))
        tyre = Circle(radius=px(62), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(c)
        hub = Circle(radius=px(28), fill_color=DIM, fill_opacity=1, stroke_color=PANEL, stroke_width=sw(4)).move_to(c)
        bolts = VGroup(*[Circle(radius=px(5), fill_color=PANEL, fill_opacity=1, stroke_width=0).move_to(
            c + px(15) * np.array([np.cos(a), np.sin(a), 0])) for a in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3)])
        wheels.add(VGroup(tyre, hub, bolts))
    wheels.set_z_index(-0.8)
    shell.set_z_index(-1)
    shadow = Ellipse(width=px(800), height=px(26), fill_color=INK, fill_opacity=0.13, stroke_width=0).move_to(
        P(*Q(430, -2))).set_z_index(-5.5)
    return {"inside": inside, "shell": shell, "trim": trim, "wheels": wheels, "shadow": shadow}


def road_sign(text: str) -> VGroup:
    """A road sign on a post: a white card with an arrow and a name."""
    t = label(text, size=44, weight=900)
    arrow = Arrow(LEFT * px(34), RIGHT * px(34), buff=0, stroke_color=INK, stroke_width=sw(7),
                  max_tip_length_to_length_ratio=0.45)
    content = VGroup(t, arrow).arrange(RIGHT, buff=px(16))
    box = RoundedRectangle(width=content.width + px(48), height=px(92), corner_radius=px(16), fill_color=PANEL,
                           fill_opacity=1, stroke_color=INK, stroke_width=SW)
    content.move_to(box)
    post = Rectangle(width=px(14), height=px(120), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(4)).next_to(box, DOWN, buff=0)
    return VGroup(post, box, content)


def lake_strip(x0: float, y0: float, x1: float, y1: float) -> VGroup:
    """The lake: a flat mint strip with a horizon line and three white wave ticks."""
    band = rrect(x0, y0, x1, y1, MINT, None, radius_px=0)
    shore = curve([(x0, y0), (x1, y0)], INK, 4, smooth=False)
    w = x1 - x0
    ticks = VGroup(*[curve([(x0 + w * f, y0 + (y1 - y0) * g), (x0 + w * f + 46, y0 + (y1 - y0) * g)], PANEL, 6,
                           smooth=False) for f, g in ((0.2, 0.4), (0.52, 0.62), (0.78, 0.36))])
    return VGroup(band, shore, ticks)


def hill(w: float, h: float) -> VMobject:
    """A round hill: the upper half of an ellipse, w wide and h high, standing on its base."""
    ts = np.linspace(0, PI, 26)
    pts = [np.array([px(w / 2) * np.cos(t), px(h) * np.sin(t), 0.0]) for t in ts]
    m = VMobject(fill_color=HEAD, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    m.set_points_smoothly(pts)
    m.add_line_to(pts[0])
    return m


def roadside_post() -> VGroup:
    body = RoundedRectangle(width=px(16), height=px(62), corner_radius=px(5), fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(3.5))
    band = Rectangle(width=px(16), height=px(12), fill_color=PINK, fill_opacity=1, stroke_width=0).shift(UP * px(12))
    return VGroup(body, band)


# ---------------------------------------------------------------- the close shot: the back seat in a window panel
PX0, PY0, PX1, PY1 = 80, 344, 1000, 1130   # the panel (the rear window, seen close)
SRC_Y_CLOSE = 228                           # in the close shot the source line sits over the two reports
SILL_Y = 764
HEAD_C = (430, 640)                         # the passenger's head in the close shot
P_CLOSE_H = 850                             # Person height: a head about 170 px across
CHIP_L, CHIP_R = (270, 302), (806, 302)     # the two reports, over the top corners of the panel (x 45-495, 626-986)
POSE_PHONE = dict(POSES["phone"], la=0.3, le=-1.5, ra=0.3, re=-1.5)   # the phone low, in front of the belly
# the ear beat (v2): the back seat slides this far to the left and a schematic card opens beside it
EAR_SLIDE = 230
EAR_CARD = (404, 356, 1044, 1150)
EAR_VIEW = (424, 376, 1024, 650)            # the car from above on its road, in the card's upper part
EAR_ORGAN = (724, 867, 1.72)                # the inner ear under it: centre x, y and scale (543 x 409 px)


def panel_mask(x0=PX0, y0=PY0, x1=PX1, y1=PY1, radius: float = 50) -> tuple:
    """A cream sheet with a rounded hole (whatever moves behind it shows only inside the panel) and the ink frame."""
    hole = rrect(x0, y0, x1, y1, None, None, radius_px=radius)
    sheet = Cutout(Rectangle(width=px(3600), height=px(3600)).move_to(P(540, 760)), hole, fill_color=BG,
                   fill_opacity=1, stroke_width=0).set_z_index(2)
    frame = rrect(x0, y0, x1, y1, None, INK, line_px=9, radius_px=radius).set_z_index(2.1)
    return sheet, frame


def seat_back(x0: float, x1: float, top: float, bottom: float = PY1 + 16) -> Polygon:
    return poly([(x0, bottom), (x0 + 12, top + 44), (x0 + 50, top), (x1 - 50, top), (x1 - 12, top + 44), (x1, bottom)],
                DIM, INK, line_px=5, radius_px=34)


class EarOrgan(VGroup):
    """The inner ear as a schematic (v2: bigger and plainer than the first lens): three canals, round arches of
    tube full of fluid, standing on a sac that holds a few pebbles on a flat bed. Coordinates are ear units (px at
    scale 1, y down) around `center`; the drawing is about 316 units wide and 238 high, its middle 20 units under
    the centre. flow: how far the fluid has swung along the canals (-1..1: a darker stretch of fluid and the bubbles
    travel; the fluid lags when the head turns), slide / jump: the pebbles pushed sideways / thrown up (units).
    step() puts the fluid, the bubbles and the pebbles where they belong."""

    ARCHES = ((-82, 52, 40, 88, 40), (0, 34, 38, 122, 0), (82, 52, 40, 88, -40))  # base x, y, half width, height, lean
    PEBBLES = ((-54, 12), (-27, 15), (2, 11.5), (28, 14), (55, 12.5))             # x on the bed, radius
    BED_Y = 112.0

    def __init__(self, center: tuple, s: float = 1.0, z: float = 6):
        super().__init__()
        self.c, self.s = np.array(P(*center)), float(s)
        self.flow, self.slide, self.jump = ValueTracker(0.0), ValueTracker(0.0), ValueTracker(0.0)
        self.guides = [self._arch(*a) for a in self.ARCHES]
        fluid_w = 14 * s
        wall_w = fluid_w + max(8.5 * s, 8.0)
        walls = VGroup(*[g.copy().set_stroke(INK, width=sw(wall_w)) for g in self.guides])
        self.sac = Ellipse(width=px(230 * s), height=px(106 * s), fill_color=FLUID_PALE, fill_opacity=1,
                           stroke_color=INK, stroke_width=sw(max(4.6 * s, 4.0))).move_to(self.L(0, 84))
        fluid = VGroup(*[g.copy().set_stroke(FLUID_PALE, width=sw(fluid_w)) for g in self.guides])
        self.slugs = VGroup(*[VMobject() for _ in self.guides])
        for m in self.slugs:
            m.cap_style = CapStyleType.ROUND
        self.bubbles = VGroup(*[VGroup(*[Circle(radius=px(5.2 * s), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                                stroke_width=sw(2.4 * s)) for _ in range(4)]) for _ in self.guides])
        # a flat bed, not a pink smile under a row of white teeth: ochre, and the pebbles of different sizes
        self.bed = Line(self.L(-78, self.BED_Y + 5), self.L(78, self.BED_Y + 5), stroke_color=BED,
                        stroke_width=sw(10 * s))
        self.bed.cap_style = CapStyleType.ROUND
        self.pebbles = VGroup(*[Circle(radius=px(r * s), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                                       stroke_width=sw(max(3.2 * s, 2.4))) for _, r in self.PEBBLES])
        self.add(walls, self.sac, fluid, self.slugs, self.bubbles, self.bed, self.pebbles)
        self.set_z_index(z)
        self._key = None
        self.step()

    def L(self, x: float, y: float) -> np.ndarray:
        """Ear units (y down) -> Manim point."""
        return self.c + np.array([px(x * self.s), -px(y * self.s), 0.0])

    def _arch(self, bx: float, by: float, half: float, height: float, lean: float) -> VMobject:
        """The middle line of one canal: half an ellipse standing on (bx, by), leaning `lean` degrees to the left,
        its two legs running on into the sac."""
        ts = np.linspace(PI, 0, 23)
        local = [(-half, -24.0)] + [(half * np.cos(t), height * np.sin(t)) for t in ts] + [(half, -24.0)]
        a = lean * DEGREES
        m = VMobject(fill_opacity=0)
        m.set_points_smoothly([self.L(bx + x * np.cos(a) - y * np.sin(a), by - (x * np.sin(a) + y * np.cos(a)))
                               for x, y in local])
        return m

    def step(self, dt: float = 0.0):
        fl, sl, jp = self.flow.get_value(), self.slide.get_value(), self.jump.get_value()
        key = (round(fl, 4), self.s, float(self.c[0]), float(self.c[1]))
        if key != self._key:  # the fluid moved (or the whole organ did)
            self._key = key
            mid = 0.5 + 0.27 * float(np.clip(fl, -1.2, 1.2))
            for g, slug, row in zip(self.guides, self.slugs, self.bubbles):
                part = g.get_subcurve(max(0.02, mid - 0.17), min(0.98, mid + 0.17))
                part.set_stroke(YELLOW, width=sw(14 * self.s)).set_fill(opacity=0)
                redraw(slug, part)
                for j, b in enumerate(row):
                    b.move_to(g.point_from_proportion((0.14 + 0.24 * j + 0.2 * fl) % 1.0))
        for i, (p, (x, r)) in enumerate(zip(self.pebbles, self.PEBBLES)):
            p.move_to(self.L(x + sl, self.BED_Y - r - jp * (1.0 + 0.25 * ((i * 7) % 3))))

    def moved(self, by: np.ndarray, k: float = 1.0, about: np.ndarray | None = None):
        """The drawing was shifted by `by` (and then scaled k times about a point) from outside: take the canals'
        middle lines and the frame of reference along."""
        for g in self.guides:
            g.shift(by)
        self.c = self.c + by
        if k != 1.0:
            for g in self.guides:
                g.scale(k, about_point=about)
            self.c = about + (self.c - about) * k
            self.s *= k
        self._key = None


class EarLens(VGroup):
    """A round lens on the inner ear: the organ of EarOrgan, small. flow / slide / jump are the organ's (slide and
    jump about px at radius 180); step() puts the fluid and the pebbles where they belong."""

    def __init__(self, center: tuple = (800, 610), radius: float = 180, rim: str = INK):
        super().__init__()
        self.c, self.s = np.array(P(*center)), radius / 180.0
        self.disc = Circle(radius=px(radius), fill_color=PANEL, fill_opacity=1, stroke_color=rim,
                           stroke_width=sw(8)).move_to(self.c)
        k = 0.93 * self.s
        self.organ = EarOrgan((center[0], center[1] - 20 * k), k)
        self.flow, self.slide, self.jump = self.organ.flow, self.organ.slide, self.organ.jump
        self.add(self.disc, self.organ)
        self.set_z_index(6)

    def step(self, dt: float = 0.0):
        self.organ.step(dt)

    def move_lens(self, center: tuple, radius: float | None = None):
        """Put the whole lens somewhere else (and resize it)."""
        new_c = np.array(P(*center))
        k = (radius / 180.0) / self.s if radius else 1.0
        by = new_c - self.c
        self.shift(by)
        self.organ.moved(by)
        self.c = new_c
        if k != 1.0:
            self.scale(k, about_point=self.c)
            self.organ.moved(ORIGIN, k, self.c)
            self.s *= k
            for sub in self.family_members_with_points():
                if sub.get_stroke_width() > 0:
                    sub.set_stroke(width=sub.get_stroke_width() * k)
        self.organ.step()
        return self


class RoadView(VGroup):
    """The car seen from above on its road, driving to the right, in a small window (v2, the ear beat). The road
    runs under the car: a bend comes and the car follows it, the brake lights come on and the road slows, a pothole
    comes down the lane and the car is thrown up. show(run, brake, hop) redraws the moving parts: run = how far the
    road has run (px), brake and hop 0..1. bend_run / hole_run: the value of run at which the middle of the bend /
    the pothole is under the car."""

    A, W = 50.0, 230.0   # the bend: the road swings A px up and back over 2 W px
    HALF = 92.0          # half the road's width
    LANE = 64.0          # the lane marks, this far from the middle
    DASH = 92.0          # a dash and a gap

    def __init__(self, x0: float, y0: float, x1: float, y1: float, bend_run: float = 1e9, hole_run: float = 1e9,
                 z: float = 6.1):
        super().__init__()
        self.box = (x0, y0, x1, y1)
        self.xcar, self.yc = x0 + 205.0, y1 - 14.0 - self.HALF
        self.bend_run, self.hole_run = bend_run, hole_run
        ground = rrect(x0, y0, x1, y1, GROUND, None, radius_px=0)
        self.road = VMobject(fill_color=FAINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        self.road.joint_type = LineJointType.ROUND
        self.marks = VGroup(*[VMobject(fill_color=PANEL, fill_opacity=1, stroke_width=0) for _ in range(16)])
        self.hole = VMobject(fill_color=INK, fill_opacity=0, stroke_width=0)
        self.hole.set_points_as_corners([P(x0, y0), P(x0 + 2, y0), P(x0 + 2, y0 + 2), P(x0, y0)])
        self.car0 = self._car()
        self.car = self.car0.copy()
        cover = Cutout(rrect(x0 - 16, y0 - 16, x1 + 16, y1 + 16, None, None, radius_px=0),
                       rrect(x0, y0, x1, y1, None, None, radius_px=18), fill_color=PANEL, fill_opacity=1, stroke_width=0)
        frame = rrect(x0, y0, x1, y1, None, INK, line_px=5, radius_px=18)
        self.add(ground, self.road, self.marks, self.hole, self.car, cover, frame)
        self.set_z_index(z)
        self.show(0.0)

    def offset(self, xw: float) -> float:
        """How far (screen px, down) the road lies from its straight line at road position xw."""
        q = (xw - self.xcar - self.bend_run) / self.W
        return -self.A * float(np.cos(PI * q / 2) ** 2) if abs(q) < 1.0 else 0.0

    def heading(self, run: float) -> float:
        """The car's heading (radians, counterclockwise) when the road has run this far: along the road."""
        q = (run - self.bend_run) / self.W
        return float(np.arctan(-self.A * PI / (2 * self.W) * np.sin(PI * q))) if abs(q) < 1.0 else 0.0

    @property
    def max_heading(self) -> float:
        return float(np.arctan(self.A * PI / (2 * self.W)))

    def _car(self) -> VGroup:
        """The car from above, heading right, its middle on (xcar, yc): VGroup(shadow, skid marks, wheels and
        mirrors, body, roof, glass, lamps, glow, brake lights, rays)."""
        cx, cy = self.xcar, self.yc

        def R(xa, ya, xb, yb, fill, line=INK, lp=4.5, r=10):  # x forward, y to the car's left (up on screen)
            return rrect(cx + xa, cy - yb, cx + xb, cy - ya, fill, line, line_px=lp, radius_px=r)

        def G(pts, fill, lp=3.5, r=6):
            return poly([(cx + x, cy - y) for x, y in pts], fill, INK, line_px=lp, radius_px=r)

        shadow = rrect(cx - 110, cy - 48, cx + 110, cy + 48, INK, None, radius_px=32, opacity=0.16).shift(
            RIGHT * px(5) + DOWN * px(7))
        skid = VGroup(*[Line(P(cx - 116, cy - sy * 40), P(cx - 196, cy - sy * 40), stroke_color=INK, stroke_width=sw(9),
                             stroke_opacity=0.0) for sy in (-1, 1)])
        wheels = VGroup(*[R(sx * 66 - 22, sy * 47 - 9, sx * 66 + 22, sy * 47 + 9, INK, None, r=6)
                          for sx in (-1, 1) for sy in (-1, 1)],
                        *[R(31, sy * 54 - 8, 45, sy * 54 + 8, MINT, lp=3, r=4) for sy in (-1, 1)])
        body = R(-110, -48, 110, 48, MINT, r=32)
        roof = R(-48, -37, 28, 37, mix(MINT, PANEL, 0.45), lp=3.5, r=12)
        glass = VGroup(G([(30, 37), (66, 30), (66, -30), (30, -37)], PANEL),
                       G([(-76, 30), (-50, 37), (-50, -37), (-76, -30)], PANEL),
                       Circle(radius=px(9), fill_color=DIM, fill_opacity=1, stroke_width=0).move_to(P(cx + 47, cy - 15)),
                       Circle(radius=px(9), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(P(cx - 63, cy + 13)))
        lamps = VGroup(*[Ellipse(width=px(12), height=px(24), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                                 stroke_width=sw(3)).move_to(P(cx + 103, cy - sy * 29)) for sy in (-1, 1)])
        glow = VGroup(*[Circle(radius=px(26), fill_color=PINK, fill_opacity=0.0, stroke_width=0).move_to(
            P(cx - 108, cy - sy * 29)) for sy in (-1, 1)])
        lights = VGroup(*[R(-113, sy * 29 - 13, -100, sy * 29 + 13, LIGHT_OFF, lp=3, r=5) for sy in (-1, 1)])
        rays = VGroup()
        for sy in (-1, 1):
            for ang in (-0.65, 0.0, 0.65):
                d = np.array([-np.cos(ang), np.sin(ang), 0.0])
                c = P(cx - 110, cy - sy * 29)
                ln = Line(c + d * px(20), c + d * px(40), stroke_color=PINK, stroke_width=sw(5.5), stroke_opacity=0.0)
                ln.cap_style = CapStyleType.ROUND
                rays.add(ln)
        return VGroup(shadow, skid, wheels, body, roof, glass, lamps, glow, lights, rays)

    def show(self, run: float, brake: float = 0.0, hop: float = 0.0):
        x0, y0, x1, y1 = self.box
        # the road
        xs = np.linspace(x0, x1, 31)
        off = [self.offset(x + run) for x in xs]
        loop = ([P(x, self.yc - self.HALF + o) for x, o in zip(xs, off)]
                + [P(x, self.yc + self.HALF + o) for x, o in zip(xs[::-1], off[::-1])])
        self.road.set_points_as_corners(loop + loop[:1])
        # the lane marks run to the left with the road
        k0 = np.floor((x0 + run) / self.DASH)
        i = 0
        for side in (-1, 1):
            for j in range(8):
                xa = (k0 + j) * self.DASH - run
                a, b = max(xa, x0), min(xa + self.DASH * 0.5, x1)
                d = self.marks[i]
                i += 1
                if b - a < 2.0:
                    d.set_fill(PANEL, opacity=0.0)
                    continue
                ya, yb = (self.yc + side * self.LANE + self.offset(x + run) for x in (a, b))
                q = [P(a, ya - 4), P(b, yb - 4), P(b, yb + 4), P(a, ya + 4)]
                d.set_points_as_corners(q + q[:1])
                d.set_fill(PANEL, opacity=1.0)
        # the pothole, in the path of the right-hand wheels (cut off at the window's edges)
        hx = self.xcar + 60.0 + self.hole_run - run
        if x0 - 36 < hx < x1 + 36:
            hy = self.yc + 30 + self.offset(hx + run)
            pts = [P(float(np.clip(hx + 36 * np.cos(a), x0, x1)), hy + 22 * np.sin(a))
                   for a in np.linspace(0, TAU, 29)[:-1]]
            self.hole.set_points_as_corners(pts + pts[:1])
            self.hole.set_fill(INK, opacity=1.0)
        else:
            self.hole.set_fill(INK, opacity=0.0)
        # the car: follows the road, noses forward when it brakes, is thrown up by the hole (bigger, its shadow away)
        g = self.car0.copy()
        g[8].set_fill(mix(LIGHT_OFF, PINK, brake), opacity=1)
        g[7].set_fill(PINK, opacity=0.4 * brake)
        g[9].set_stroke(PINK, opacity=brake)
        g[1].set_stroke(INK, opacity=0.4 * brake)
        mid = P(self.xcar, self.yc)
        VGroup(*g[1:]).scale(1.0 + 0.13 * hop, about_point=mid)
        g[0].shift((RIGHT + DOWN) * px(16 * hop))
        g.rotate(self.heading(run) + 0.07 * hop, about_point=mid)
        g.shift(UP * px(-self.offset(self.xcar + run)) + RIGHT * px(12 * brake))
        redraw(self.car, g)


# ---------------------------------------------------------------- the two car shots as sets
def wide_set() -> dict:
    """The wide shot: scenery that slides past, the road, the car on its rig with the passenger and a phone.
    drive (0..1) scales the sliding and the wheels; lean is the car's lean in radians (a bend)."""
    drive, lean = ValueTracker(1.0), ValueTracker(0.0)
    car = car_parts()
    rig = Rig(P(*Q(430, 0)))
    person = Person(height_px=440, legs=False, pose="phone", face="flat", look=(0, -1), z=-2, line_px=4.4)
    person.place(P(*Q(300, -45)))
    phone = phone_m(40, 66).set_z_index(-1.5)
    rig.add(car["inside"], car["shell"], car["trim"], car["wheels"])
    rig.add_person(person)
    st = {"phone": True}

    def follow(dt):
        if st["phone"]:
            mid = (person.hand_point("l") + person.hand_point("r")) / 2
            phone.move_to(mid + person._D((0, 1)) * px(26))
        for w in car["wheels"]:
            w.rotate(-dt * 7.0 * drive.get_value(), about_point=w[0].get_center())

    rig.followers.append(follow)
    rig.fn = lambda t: (0.0, 3.5 * np.sin(t * TAU / 0.55) * drive.get_value(), lean.get_value())
    sc = Scroller(span=(-420, 1620), drive=drive)
    hills = VGroup(*[sc.add(hill(w, h).set_z_index(-8), x, ROAD_TOP + 8 - h / 2, 70) for w, h, x in
                     ((720, 300, 80), (540, 410, 590), (660, 250, 1090), (500, 350, 1560))])
    posts = VGroup(*[sc.add(roadside_post().set_z_index(-7), 150 + 340 * i, 948, 300) for i in range(6)])
    dashes = VGroup(*[sc.add(rrect(0, 0, 96, 14, PANEL, None, radius_px=7).set_z_index(-5.9), 255 * i, 1084, 520)
                      for i in range(8)])
    road = VGroup(rrect(-20, ROAD_TOP, 1100, ROAD_BOT, FAINT, None, radius_px=0),
                  curve([(-20, ROAD_TOP), (1100, ROAD_TOP)], INK, 5, smooth=False)).set_z_index(-6)
    lake = lake_strip(-20, 884, 1100, ROAD_TOP).set_z_index(-9.5)
    follow(0.0)
    return {"rig": rig, "sc": sc, "car": car, "person": person, "phone": phone, "hills": hills, "posts": posts,
            "dashes": dashes, "road": road, "lake": lake, "drive": drive, "lean": lean, "st": st}


def wide_add(scene: Scene, w: dict, lake: bool = False):
    """Put the wide shot on the scene and start it moving."""
    car = w["car"]
    scene.add(*([w["lake"]] if lake else []), w["hills"], w["posts"], w["road"], w["dashes"], car["shadow"],
              car["inside"], w["person"], w["phone"], car["shell"], car["trim"], car["wheels"])
    w["rig"].attach(scene)
    w["sc"].attach(scene)


def wide_drop(scene: KitScene, w: dict):
    car = w["car"]
    scene.drop(w["rig"], w["sc"], w["lake"], w["hills"], w["posts"], w["road"], w["dashes"], car["shadow"],
               car["inside"], w["person"], w["phone"], car["shell"], car["trim"], car["wheels"])


def hook_bubble() -> dict:
    """The thought over the car: the brain holds up a flask with a skull (and a question mark) and worries."""
    bub = thought_bubble(586, 398, 1012, 692, tail=[(522, 648, 15), (474, 676, 9)]).set_z_index(3)
    brain = Brain(width_px=196, pose=dict(rx=168.0, ry=44.0, lx=-150.0, ly=-96.0), face="worried", look=(1, 0.5),
                  z=3.5, line_px=4.6).place(P(724, 682))
    fl = flask(124, question=True).set_z_index(4)
    fl.move_to(brain.hand_point("r") + UP * px(44) + RIGHT * px(26))
    lamp = alarm_lamp(22).move_to(P(640, 396)).set_z_index(4)
    return {"bub": bub, "brain": brain, "flask": fl, "lamp": lamp}


def close_set(pose: str = "phone", face: str = "flat", skin=None) -> dict:
    """The close shot: the back seat seen through the rear window (a panel with a rounded frame). Behind the glass
    of the far window hills slide past; the passenger is big, a phone in both hands, the front seat at the right.
    Everything hangs on one rig, so the whole panel can lean (a bend), tip (braking) and hop (a pothole)."""
    drive = ValueTracker(1.0)
    lean, tip, hop = ValueTracker(0.0), ValueTracker(0.0), ValueTracker(0.0)
    rig = Rig(P(540, PY1))
    rig.fn = lambda t: (tip.get_value(), -hop.get_value(), lean.get_value())
    sky = rrect(PX0 - 30, PY0 - 30, PX1 + 30, SILL_Y + 10, PANEL, None, radius_px=0).set_z_index(-10)
    lake = lake_strip(PX0 - 40, 690, PX1 + 40, SILL_Y + 6).set_z_index(-9)
    sc = Scroller(span=(-320, 1400), rig=rig, drive=drive)
    hills = VGroup(*[sc.add(Circle(radius=px(r), fill_color=HEAD, fill_opacity=1, stroke_color=INK,
                                   stroke_width=sw(5)).set_z_index(-8), x, SILL_Y + r * 0.22, 250)
                     for r, x in ((230, 60), (170, 470), (270, 900), (190, 1280))])
    clouds = VGroup(*[sc.add(cloud(w, PANEL).set_z_index(-8.5), x, y, 70)
                      for w, x, y in ((230, 260, 452), (180, 820, 500), (210, 1330, 440))])
    dimmer = rrect(PX0 - 30, PY0 - 30, PX1 + 30, SILL_Y, BG, None, radius_px=0, opacity=0.0).set_z_index(-7.5)
    door = VGroup(rrect(PX0 - 30, SILL_Y, PX1 + 30, PY1 + 30, FAINT, None, radius_px=0),
                  curve([(PX0 - 30, SILL_Y), (PX1 + 30, SILL_Y)], INK, 6, smooth=False),
                  rrect(118, 900, 300, 944, DIM, INK, line_px=4, radius_px=20)).set_z_index(-7)
    rear = seat_back(236, 648, 716).set_z_index(-6)
    lap = rrect(312, 990, 552, PY1 + 30, INK, None, radius_px=40).set_z_index(-4.5)
    person = Person(height_px=P_CLOSE_H, legs=False, pose=POSE_PHONE if pose == "phone" else pose, face=face,
                    look=(0, -1) if pose == "phone" else (0, 0), z=-4, line_px=2.7,
                    skin=skin or SKIN).place(P(HEAD_C[0], HEAD_C[1] + 318 * P_CLOSE_H / 400))
    phone = phone_m(104, 170).set_z_index(-3)
    front = VGroup(seat_back(738, 978, 640), rrect(786, 512, 930, 652, DIM, INK, line_px=5, radius_px=36)).set_z_index(-2)
    mask, frame = panel_mask()
    lamp = alarm_lamp(26).move_to(P(540, PY0 - 4)).set_z_index(2.2)
    rig.add(sky, lake, dimmer, door, rear, lap, front, mask, frame, lamp)
    rig.add_person(person)
    st = {"phone": "hands"}  # "hands": in both hands; anything else: left where it is

    def follow(dt):
        if st["phone"] == "hands":
            mid = (person.hand_point("l") + person.hand_point("r")) / 2
            phone.move_to(mid + person._D((0, 1)) * px(66))

    rig.followers.append(follow)
    follow(0.0)
    return {"rig": rig, "sc": sc, "person": person, "phone": phone, "front": front, "hills": hills, "sky": sky,
            "clouds": clouds,
            "lake": lake, "dimmer": dimmer, "door": door, "rear": rear, "lap": lap, "mask": mask, "frame": frame,
            "lamp": lamp, "drive": drive, "lean": lean, "tip": tip, "hop": hop, "st": st}


def close_add(scene: Scene, c: dict):
    scene.add(c["sky"], c["clouds"], c["lake"], c["hills"], c["dimmer"], c["door"], c["rear"], c["lap"], c["person"],
              c["phone"],
              c["front"], c["mask"], c["frame"], c["lamp"])
    c["rig"].attach(scene)
    c["sc"].attach(scene)


def close_drop(scene: KitScene, c: dict, *extra):
    scene.drop(c["rig"], c["sc"], c["sky"], c["clouds"], c["lake"], c["hills"], c["dimmer"], c["door"], c["rear"],
               c["lap"],
               c["person"], c["phone"], c["front"], c["mask"], c["frame"], c["lamp"], *extra)


# ---------------------------------------------------------------- the control room in the head
ROOM = (70, 390, 1010, 1150)
SCR_L, SCR_R = (292, 532), (788, 532)
BRAIN_AT = (540, 1058)            # the brain stands behind the desk; its body's centre is 208 px higher
LEVER_PIVOT = (200, 832)
LEVER_LEN = 92


def screen_m(kind: str, center: tuple, w: float = 388, h: float = 220) -> VGroup:
    """A wall screen with what one sense reports: VGroup(bezel, icon, words)."""
    cx, cy = center
    eye = kind == "eye"
    bezel = rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, TEAL if eye else YELLOW, INK, line_px=8, radius_px=24)
    icon = (eye_icon(100, INK, PANEL, 5) if eye else ear_icon(78, PANEL, 8)).move_to(P(cx, cy - 42))
    words = label(W_STILL if eye else W_MOVING, size=34, color=PANEL if eye else INK, weight=850).move_to(P(cx, cy + 58))
    return VGroup(bezel, icon, words)


def lever_m(angle: float) -> VGroup:
    """The lever's arm and knob at `angle` (radians above the horizontal, toward the brain)."""
    c = np.array(P(*LEVER_PIVOT))
    tip = c + px(LEVER_LEN) * np.array([np.cos(angle), np.sin(angle), 0.0])
    arm = Line(c, tip, stroke_color=INK, stroke_width=sw(13))
    arm.cap_style = CapStyleType.ROUND
    knob = Circle(radius=px(25), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(tip)
    return VGroup(arm, knob)


def book_closed(w: float = 240, h: float = 262) -> VGroup:
    """The old rule book, shut: a grey cover with its title, a dark spine, page edges, the chip «վարկած» on it."""
    cover = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(14), fill_color=DIM, fill_opacity=1,
                             stroke_color=INK, stroke_width=SW)
    pages = Rectangle(width=px(10), height=px(h - 24), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                      stroke_width=sw(3)).move_to(cover.get_right() + LEFT * px(8))
    spine = Rectangle(width=px(22), height=px(h - 6), fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
        cover.get_left() + RIGHT * px(13))
    t1 = label(W_BOOK[0], size=34, color=PANEL, weight=850).move_to(cover.get_center() + UP * px(66) + RIGHT * px(10))
    t2 = label(W_BOOK[1], size=34, color=PANEL, weight=850).move_to(cover.get_center() + UP * px(22) + RIGHT * px(10))
    rule = Line(LEFT * px(54), RIGHT * px(54), stroke_color=PANEL, stroke_width=sw(4)).move_to(
        cover.get_center() + DOWN * px(16) + RIGHT * px(8))
    hyp = hyp_chip(30, tilt_deg=-6).move_to(cover.get_center() + DOWN * px(72) + RIGHT * px(10)).set_z_index(0)
    return VGroup(cover, spine, pages, t1, t2, rule, hyp)


def book_open(center: tuple = (540, 546), w: float = 640, h: float = 250) -> dict:
    """The book open on its only page: eye, a drawn 'not equal', ear, an arrow, the flask with a question mark."""
    cx, cy = center
    cover = rrect(cx - w / 2 - 14, cy - h / 2 - 10, cx + w / 2 + 14, cy + h / 2 + 14, DIM, INK, radius_px=18)
    page = rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, PANEL, INK, line_px=4, radius_px=10)
    fold = curve([(cx - 22, cy - h / 2), (cx - 22, cy + h / 2)], FAINT, 4, smooth=False)
    eye = eye_icon(112, INK, PANEL, 5).move_to(P(cx - 236, cy))
    neq = not_equal(58, PINK).move_to(P(cx - 128, cy))
    ear = ear_icon(92, YELLOW, 9).move_to(P(cx - 24, cy))
    arrow = Arrow(P(cx + 44, cy), P(cx + 138, cy), buff=0, stroke_color=INK, stroke_width=sw(8),
                  max_tip_length_to_length_ratio=0.32)
    fl = flask(170, question=True).move_to(P(cx + 228, cy - 4))
    return {"book": VGroup(cover, page, fold), "items": VGroup(eye, neq, ear, arrow), "flask": fl,
            "all": VGroup(cover, page, fold, eye, neq, ear, arrow, fl)}


def berry_bush(center: tuple) -> dict:
    cx, cy = center
    leaves = VGroup(*[Circle(radius=px(r), fill_color=HEAD, fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
                      .move_to(P(cx + dx, cy + dy)) for dx, dy, r in ((-34, 12, 44), (34, 14, 42), (0, -22, 50))])
    cover = Circle(radius=px(40), fill_color=HEAD, fill_opacity=1, stroke_width=0).move_to(P(cx, cy + 6))
    berries = VGroup(*[VGroup(Circle(radius=px(13), fill_color=DIM, fill_opacity=1, stroke_color=INK,
                                     stroke_width=sw(3.5)),
                              Circle(radius=px(3.5), fill_color=PANEL, fill_opacity=1, stroke_width=0).shift(
                                  (UP + LEFT) * px(4))).move_to(P(cx + dx, cy + dy))
                       for dx, dy in ((-30, -4), (16, -30), (30, 22))])
    return {"bush": VGroup(leaves, cover), "berries": berries}


def room_set() -> dict:
    """The control room: two wall screens with the two reports, the alarm lamp between them, the brain behind a
    desk with a drawer, a pink lever on the left wall."""
    x0, y0, x1, y1 = ROOM
    wall = rrect(x0, y0, x1, y1, PANEL, INK, line_px=8, radius_px=70).set_z_index(-10)
    floor = curve([(x0 + 8, 1082), (x1 - 8, 1082)], FAINT, 6, smooth=False).set_z_index(-9.9)
    scr_l, scr_r = screen_m("eye", SCR_L).set_z_index(-9), screen_m("ear", SCR_R).set_z_index(-9)
    lamp = alarm_lamp(34).move_to(P(540, 470)).set_z_index(-8.9)
    brain = Brain(width_px=300, legs=False, z=-5).place(P(*BRAIN_AT))
    desk_body = rrect(292, 962, 788, 1092, DIM, INK, radius_px=22)
    desk_top = rrect(276, 948, 804, 984, mix(DIM, PANEL, 0.4), INK, line_px=5, radius_px=14)
    lights = VGroup(*[Circle(radius=px(9), fill_color=c, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(
        P(x, 966)) for x, c in ((322, TEAL), (352, YELLOW), (728, PINK), (758, PANEL))])
    desk = VGroup(desk_body, desk_top, lights).set_z_index(-3)
    slot = rrect(442, 996, 638, 1024, INK, None, radius_px=8).set_z_index(-2.6)
    web = VGroup(*[curve(pts, PANEL, 2.2, smooth=False) for pts in (
        [(446, 1022), (476, 998)], [(446, 1010), (462, 998)], [(456, 1022), (470, 1008), (476, 1010)],
        [(446, 1016), (458, 1010), (466, 998)])]).set_z_index(-2.5)
    drawer = VGroup(rrect(440, 998, 640, 1066, mix(DIM, PANEL, 0.25), INK, line_px=5, radius_px=12),
                    rrect(510, 1024, 570, 1040, INK, None, radius_px=8)).set_z_index(-2)
    plate = VGroup(rrect(150, 738, 250, 926, mix(DIM, PANEL, 0.4), INK, line_px=5, radius_px=20),
                   curve([(200, 762), (200, 902)], INK, 9, smooth=False)).set_z_index(-9)
    lever = lever_m(1.05).set_z_index(-8.5)
    lever_tag = chip(W_LEVER, PANEL, PINK, size=34, weight=900, line=INK, pad=(18, 11)).move_to(P(214, 694))
    lever_tag.set_z_index(-8.4)
    return {"wall": wall, "floor": floor, "scr_l": scr_l, "scr_r": scr_r, "lamp": lamp, "brain": brain, "desk": desk,
            "slot": slot, "web": web, "drawer": drawer, "plate": plate, "lever": lever, "lever_tag": lever_tag}


def room_add(scene: Scene, r: dict):
    scene.add(r["wall"], r["floor"], r["scr_l"], r["scr_r"], r["lamp"], r["plate"], r["lever"], r["brain"], r["desk"],
              r["drawer"])
    r["brain"].idle()


# ---------------------------------------------------------------- the sea and the ship
SEA_Y = 884            # the calm sea's surface
DECK_Y = 762           # the ship's deck line at rest
SHIP_C = (500, 800)    # the point the ship rolls about


def swell(x: float, t: float, amp: float) -> float:
    """Height of the sea above its calm level at x (Remotion px) and time t, for wave amplitude amp (px)."""
    return amp * (0.72 * np.sin(TAU * (x / 780.0 - t / 3.3)) + 0.28 * np.sin(TAU * (x / 330.0 - t / 2.0) + 1.3))


def sea_shape(t: float, amp: float, y0: float = SEA_Y, color=SEA, phase: float = 0.0, bottom: float = 1180) -> VMobject:
    xs = np.arange(-60, 1141, 40)
    top = [P(x, y0 - swell(x + phase, t, amp)) for x in xs]
    m = VMobject(fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    m.set_points_smoothly(top)
    m.add_line_to(P(1140, bottom))
    m.add_line_to(P(-60, bottom))
    m.add_line_to(top[0])
    return m


def ship_m() -> dict:
    """A small research ship, side view, bow to the right: hull, deckhouse, bridge, funnel, mast, rail."""
    hull = poly([(118, DECK_Y - 4), (884, DECK_Y - 22), (828, 906), (166, 906)], DIM, INK, radius_px=16)
    stripe = curve([(128, DECK_Y + 30), (868, DECK_Y + 16)], PANEL, 7, smooth=False)
    house = rrect(336, 646, 650, DECK_Y, PANEL, INK, radius_px=12)
    ports = VGroup(*[Circle(radius=px(15), fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
        P(x, 690)) for x in (386, 446, 506, 566, 616)])
    bridge = rrect(420, 580, 590, 650, PANEL, INK, radius_px=10)
    glass = rrect(436, 596, 574, 624, MINT, INK, line_px=4, radius_px=6)
    funnel = poly([(476, 524), (536, 524), (546, 582), (466, 582)], INK, INK, radius_px=6)
    band = poly([(471, 548), (541, 548), (543, 562), (469, 562)], PANEL, None)
    mast = curve([(262, DECK_Y), (262, 592)], INK, 6, smooth=False)
    flag = poly([(262, 596), (318, 610), (262, 626)], DIM, INK, line_px=4)
    posts = VGroup(*[curve([(x, DECK_Y - 2 - (x - 118) * 0.0235), (x, DECK_Y - 40 - (x - 118) * 0.0235)], INK, 3.5,
                           smooth=False) for x in range(130, 880, 50)])
    bar = curve([(124, DECK_Y - 40), (878, DECK_Y - 58)], INK, 4.5, smooth=False)
    back = VGroup(mast, flag, funnel, band, bridge, glass, house, ports).set_z_index(-5)
    body = VGroup(hull, stripe).set_z_index(-3.5)
    rail = VGroup(posts, bar).set_z_index(-3.4)
    return {"back": back, "body": body, "rail": rail}


def deck_heads() -> tuple:
    """Thirty heads on the deck: twenty at the left (two rows of ten), ten at the right (two rows of five)."""
    styles = ("messy", "short", "bob", "slick", "bun")
    hairs = (INK, DIM, INK, mix(INK, SKIN, 0.35), DIM)
    left, right = [], []
    for i in range(20):
        row, col = i // 10, i % 10
        x = 150 + 37 * col + (18 if row == 0 else 0)
        y = DECK_Y - 56 - (0 if row == 1 else 34) - (x - 118) * 0.0235
        left.append(Head(40, hair=hairs[(i * 3) % 5], style=styles[(i * 2 + row) % 5], line_px=3).move_to(P(x, y)))
    for i in range(10):
        row, col = i // 5, i % 5
        x = 590 + 37 * col + (18 if row == 0 else 0)
        y = DECK_Y - 56 - (0 if row == 1 else 34) - (x - 118) * 0.0235
        right.append(Head(40, hair=hairs[(i * 2 + 1) % 5], style=styles[(i + 2 * row) % 5], line_px=3).move_to(P(x, y)))
    for h in left + right:
        h.set_z_index(-4)
    return left, right


def group_label(lines: tuple, working: bool, size: float = 32) -> VGroup:
    """A group's label: the inner-ear icon (yellow and solid: healthy; grey and dashed: not working) and two lines."""
    icon = ear_icon(60, YELLOW, 8) if working else ear_icon(60, DIM, 8, dashed=True)
    words = VGroup(*[label(t, size=size, weight=850) for t in lines]).arrange(DOWN, buff=px(8), aligned_edge=LEFT)
    content = VGroup(icon, words).arrange(RIGHT, buff=px(14))
    box = RoundedRectangle(width=content.width + px(40), height=content.height + px(28), corner_radius=px(22),
                           fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    content.move_to(box)
    return VGroup(box, content).set_z_index(Z_TEXT)


def cloud(w: float = 300, color=None) -> VGroup:
    color = color or mix(DIM, PANEL, 0.35)
    s = px(w)
    parts = [(-0.3, 0.0, 0.2), (-0.08, 0.07, 0.26), (0.18, 0.02, 0.22), (0.36, -0.03, 0.15)]
    blobs = VGroup(*[Circle(radius=s * r, fill_color=color, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts])
    base = RoundedRectangle(width=s * 0.92, height=s * 0.2, corner_radius=s * 0.1, fill_color=color, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5)).shift(DOWN * s * 0.12)
    fill = VGroup(*[Circle(radius=s * r * 0.9, fill_color=color, fill_opacity=1, stroke_width=0).shift(
        np.array([x * s, y * s, 0])) for x, y, r in parts],
        Rectangle(width=s * 0.8, height=s * 0.16, fill_color=color, fill_opacity=1, stroke_width=0).shift(DOWN * s * 0.11))
    return VGroup(blobs, base, fill)


def calendar_m(size: float = 120) -> VGroup:
    """A wall calendar with no date on it: VGroup(body, binding, leaf); the leaf flips."""
    s = px(size)
    body = RoundedRectangle(width=s, height=s * 1.08, corner_radius=s * 0.1, fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5))
    head = RoundedRectangle(width=s, height=s * 0.3, corner_radius=s * 0.1, fill_color=PINK, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(5)).move_to(body.get_top() + DOWN * s * 0.15)
    rings = VGroup(*[Line(UP * s * 0.1, DOWN * s * 0.06, stroke_color=INK, stroke_width=sw(6)).move_to(
        body.get_top() + RIGHT * dx * s) for dx in (-0.24, 0.24)])
    leaf = VGroup(Rectangle(width=s * 0.84, height=s * 0.62, fill_color=PANEL, fill_opacity=1, stroke_color=FAINT,
                            stroke_width=sw(3)),
                  *[Line(LEFT * s * 0.26, RIGHT * s * (0.26 if i < 2 else 0.04), stroke_color=FAINT,
                         stroke_width=sw(7)).shift(UP * s * (0.14 - 0.15 * i)) for i in range(3)])
    leaf.move_to(body.get_center() + DOWN * s * 0.17)
    return VGroup(body, VGroup(head, rings), leaf)


def tiny_person(h: float = 40, color: str = INK) -> VGroup:
    """A standing silhouette for scale."""
    s = px(h)
    return VGroup(Circle(radius=s * 0.13, fill_color=color, fill_opacity=1, stroke_width=0).shift(UP * s * 0.37),
                  RoundedRectangle(width=s * 0.26, height=s * 0.44, corner_radius=s * 0.1, fill_color=color,
                                   fill_opacity=1, stroke_width=0).shift(UP * s * 0.02),
                  Line(DOWN * s * 0.18 + LEFT * s * 0.06, DOWN * s * 0.5 + LEFT * s * 0.08, stroke_color=color,
                       stroke_width=sw(max(3, h * 0.11))),
                  Line(DOWN * s * 0.18 + RIGHT * s * 0.06, DOWN * s * 0.5 + RIGHT * s * 0.08, stroke_color=color,
                       stroke_width=sw(max(3, h * 0.11))))


def ship_set() -> dict:
    """The ship on the sea: a back and a front sea that follow swell(), the ship and its thirty passengers on a rig
    that rides the water and rolls with its slope, rain that falls when storm > 0."""
    amp, storm = ValueTracker(9.0), ValueTracker(0.0)
    clock = [0.0]
    sea_col = lambda: mix(SEA, SEA_DARK, storm.get_value())  # noqa: E731
    back_sea = sea_shape(0, amp.get_value(), SEA_Y - 26, mix(SEA, PANEL, 0.35), phase=260).set_z_index(-6)
    front_sea = sea_shape(0, amp.get_value()).set_z_index(-3)
    ship = ship_m()
    left, right = deck_heads()
    rig = Rig(P(*SHIP_C))
    rig.blink = False
    rig.add(ship["back"], ship["body"], ship["rail"], *left, *right)

    def ride(t):
        a = amp.get_value()
        h = swell(SHIP_C[0], t, a)
        slope = (swell(SHIP_C[0] + 90, t, a) - swell(SHIP_C[0] - 90, t, a)) / 180.0
        return (0.0, -0.9 * h, float(np.clip(np.arctan(slope) * 0.95, -0.42, 0.42)))

    rig.fn = ride
    rain = VGroup(*[Line(ORIGIN, px(46) * np.array([-0.34, -1.0, 0.0]), stroke_color=DIM, stroke_width=sw(4),
                         stroke_opacity=0.0) for _ in range(36)]).set_z_index(-2)
    rng = np.random.default_rng(509)
    drops = [[rng.uniform(0, 1300), rng.uniform(380, 1000), rng.uniform(0.8, 1.2)] for _ in rain]

    def step(dt):
        clock[0] += dt
        t = clock[0]
        a, s = amp.get_value(), storm.get_value()
        redraw(back_sea, sea_shape(t * 0.8, a * 0.8, SEA_Y - 26, mix(sea_col(), PANEL, 0.35), phase=260))
        redraw(front_sea, sea_shape(t, a, color=sea_col()))
        for ln, d in zip(rain, drops):
            d[0] -= 330 * dt * d[2]
            d[1] += 980 * dt * d[2]
            if d[1] > 1010:
                d[1] = 380 + (d[1] - 1010) % 630
                d[0] = (d[0] + 610) % 1300
            ln.move_to(P(d[0], d[1])).set_stroke(opacity=0.75 * s)

    rig.followers.append(step)
    return {"rig": rig, "amp": amp, "storm": storm, "back_sea": back_sea, "front_sea": front_sea, "ship": ship,
            "left": left, "right": right, "rain": rain, "clock": clock}


def ship_add(scene: Scene, s: dict, heads: bool = True):
    scene.add(s["back_sea"], s["ship"]["back"], *(s["left"] + s["right"] if heads else []), s["ship"]["body"],
              s["ship"]["rail"], s["front_sea"], s["rain"])
    s["rig"].attach(scene)


def ship_drop(scene: KitScene, s: dict, *extra):
    scene.drop(s["rig"], s["back_sea"], s["ship"]["back"], *s["left"], *s["right"], s["ship"]["body"],
               s["ship"]["rail"], s["front_sea"], s["rain"], *extra)


# ---------------------------------------------------------------- inside the hull: two rooms, then one card table
def cutaway_set() -> dict:
    """The hull cut open: the twenty in the left room, the ten in the salon at the right. Both rooms swing with the
    ship (one rig, about the keel)."""
    rig = Rig(P(540, 1124))
    rig.blink = False
    rig.fn = lambda t: (0.0, 0.0, 0.06 * np.sin(TAU * t / 3.4))
    hull = rrect(50, 440, 1030, 1124, DIM, INK, line_px=8, radius_px=64).set_z_index(-10)
    room_l = rrect(74, 466, 556, 1100, PANEL, INK, line_px=5, radius_px=40).set_z_index(-9)
    room_r = rrect(580, 466, 1006, 1100, PANEL, INK, line_px=5, radius_px=40).set_z_index(-9)
    styles = ("messy", "short", "bob", "slick", "bun")
    hairs = (INK, DIM, INK, mix(INK, SKIN, 0.35), DIM)
    left = [Head(74, hair=hairs[(i * 3) % 5], style=styles[(i * 2 + i // 5) % 5]).move_to(
        P(127 + 94 * (i % 5), 548 + 98 * (i // 5))).set_z_index(-8) for i in range(20)]
    right = [Head(74, hair=hairs[(i * 2 + 1) % 5], style=styles[(i + 2 * (i // 5)) % 5], face="flat").move_to(
        P(623 + 85 * (i % 5), 552 + 98 * (i // 5))).set_z_index(-8) for i in range(10)]
    table = VGroup(rrect(612, 716, 974, 748, FAINT, INK, line_px=5, radius_px=10),
                   rrect(650, 748, 672, 860, FAINT, INK, line_px=5, radius_px=6),
                   rrect(914, 748, 936, 860, FAINT, INK, line_px=5, radius_px=6)).set_z_index(-8.5)
    lab_l = group_label(W_G20, True, 28).move_to(P(315, 1010)).set_z_index(-7)
    lab_r = group_label(W_G10, False, 28).move_to(P(793, 1010)).set_z_index(-7)
    shade = rrect(580, 466, 1006, 1100, BG, None, radius_px=40, opacity=0.62).set_z_index(-6)
    rig.add(hull, room_l, room_r, *left, *right, table, lab_l, lab_r, shade)
    return {"rig": rig, "hull": hull, "room_l": room_l, "room_r": room_r, "left": left, "right": right,
            "table": table, "lab_l": lab_l, "lab_r": lab_r, "shade": shade}


def cutaway_add(scene: Scene, c: dict):
    scene.add(c["hull"], c["room_l"], c["room_r"], c["table"], *c["left"], *c["right"], c["lab_l"], c["lab_r"],
              c["shade"])
    c["rig"].attach(scene)


def cutaway_drop(scene: KitScene, c: dict, *extra):
    scene.drop(c["rig"], c["hull"], c["room_l"], c["room_r"], c["table"], *c["left"], *c["right"], c["lab_l"],
               c["lab_r"], c["shade"], *extra)


POSE_CARDS = dict(POSES["stand"], la=0.34, le=-1.8, ra=0.34, re=-1.8)     # both hands at the chest, holding cards
POSE_CATCH = dict(POSES["stand"], la=0.34, le=-1.8, ra=2.45, re=0.3, tilt=-0.1, bob=6.0)  # one arm thrown up
TABLE_X = (220, 434, 646, 860)


def play_card(w: float = 56, h: float = 78, pip: str = PINK) -> VGroup:
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.16), fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4))
    mark = Square(side_length=px(w * 0.34), fill_color=pip, fill_opacity=1, stroke_width=0).rotate(PI / 4)
    return VGroup(body, mark)


def belt_fn(p: Person, j: dict) -> VGroup:
    """A belt across the chest that runs on to the chair back at both sides; p.belt (0..1) draws it from the left."""
    b = getattr(p, "belt", 0.0)
    hip, neck = j["hip"], j["neck"]
    axis = (neck - hip) / np.linalg.norm(neck - hip)
    perp = np.array([axis[1], -axis[0]])
    c = hip + (neck - hip) * 0.5
    x0, x1 = -74.0, -74.0 + 148.0 * max(b, 0.001)
    band = Polygon(*[p._P(c + perp * x + axis * y) for x, y in ((x0, -9), (x1, -9), (x1, 9), (x0, 9))], fill_color=INK,
                   fill_opacity=1 if b > 0.01 else 0, stroke_width=0)
    buckle = Polygon(*[p._P(c + perp * x + axis * y) for x, y in ((-11, -13), (11, -13), (11, 13), (-11, 13))],
                     fill_color=YELLOW, fill_opacity=1 if b > 0.6 else 0, stroke_color=INK,
                     stroke_width=sw(3 * p.k) if b > 0.6 else 0)
    return VGroup(band, buckle)


def fan_fn(p: Person, j: dict) -> VGroup:
    """Three cards fanned in the hands at the chest (p.cards: 0 hides them)."""
    a = getattr(p, "cards", 1.0)
    mid = (j["l_hand"] + j["r_hand"]) / 2 + np.array([0.0, 16.0])
    g = VGroup()
    for i, ang in enumerate((0.38, 0.0, -0.38)):
        cs, sn = np.cos(ang), np.sin(ang)
        pts = [(-15, 0), (15, 0), (15, 44), (-15, 44)]
        card_ = Polygon(*[p._P(mid + np.array([cs * x - sn * y, sn * x + cs * y])) for x, y in pts], fill_color=PANEL,
                        fill_opacity=a, stroke_color=INK, stroke_width=sw(3 * p.k) if a > 0.05 else 0)
        g.add(card_)
    return g


def table_set() -> dict:
    """One table of four in the salon: the players belted to their chairs, cards in hand, cards on the table that
    slide as the room swings (one rig, hung from the ceiling like a pendulum), a lamp that swings wider."""
    rig = Rig(P(540, 396))
    ang = lambda t: 0.07 * np.sin(TAU * t / 3.2 + 0.6)  # noqa: E731
    rig.fn = lambda t: (0.0, 0.0, ang(t))
    wall = rrect(84, 404, 996, 1126, PANEL, INK, line_px=8, radius_px=50).set_z_index(-10)
    port = VGroup(Circle(radius=px(62), fill_color=SEA_DARK, fill_opacity=1, stroke_color=INK, stroke_width=sw(7)),
                  Circle(radius=px(74), stroke_color=INK, stroke_width=sw(5), fill_opacity=0)).move_to(P(196, 540))
    port.set_z_index(-9.5)
    chairs = VGroup(*[rrect(x - 82, 706, x + 82, 960, DIM, INK, line_px=5, radius_px=34) for x in TABLE_X]).set_z_index(-8)
    torsos = (MINT, PANEL, HEAD, mix(DIM, PANEL, 0.45))
    hair = (INK, DIM, mix(INK, SKIN, 0.35), INK)
    people = []
    for i, x in enumerate(TABLE_X):
        p = Person(height_px=420, legs=False, pose=POSE_CARDS, face="worried", torso=torsos[i], hair=hair[i], z=-6,
                   line_px=4.6, look=(0.4 if i < 2 else -0.4, -0.3))
        p.belt, p.cards = 0.0, 1.0
        p.under.append(belt_fn)
        p.over.append(fan_fn)
        p.place(P(x, 1066))
        people.append(p)
        rig.add_person(p)
    top = poly([(124, 904), (956, 904), (978, 1004), (102, 1004)], mix(FAINT, PANEL, 0.35), INK, radius_px=12)
    apron = rrect(116, 1000, 964, 1122, FAINT, INK, radius_px=16)
    table = VGroup(apron, top).set_z_index(-5)
    cards = [play_card(60, 40, PINK if i % 2 else INK).set_z_index(-4.5) for i in range(5)]
    card_x = [270, 410, 545, 680, 815]
    lamp = VGroup().set_z_index(-9)
    rig.add(wall, port, chairs, table)
    st = {"slide": 0.0}

    def follow(dt):
        a = ang(rig.t)
        slip = 1000.0 * 0.07 * np.sin(TAU * rig.t / 3.2 + 0.6 - 0.9) * st["slide"]
        for cd, x in zip(cards, card_x):
            cd.move_to(rig.T(P(x - slip, 954)))
        top_pt, la = rig.T(P(540, 404)), a - 2.1 * a
        d = np.array([np.sin(la), -np.cos(la), 0.0])
        n = np.array([d[1], -d[0], 0.0])
        end = top_pt + d * px(112)
        cord = Line(top_pt, end, stroke_color=INK, stroke_width=sw(5))
        shade = Polygon(end - n * px(28), end + n * px(28), end + n * px(64) + d * px(54), end - n * px(64) + d * px(54),
                        fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        bulb = Circle(radius=px(17), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
            end + d * px(58))
        redraw(lamp, VGroup(cord, bulb, shade))

    rig.followers.append(follow)
    follow(0.0)
    return {"rig": rig, "wall": wall, "port": port, "chairs": chairs, "people": people, "table": table,
            "cards": cards, "lamp": lamp, "st": st}


def table_add(scene: Scene, t: dict, cards: bool = False):
    scene.add(t["wall"], t["port"], t["lamp"], t["chairs"], *t["people"], t["table"], *(t["cards"] if cards else []))
    t["rig"].attach(scene)


def table_drop(scene: KitScene, t: dict, *extra):
    scene.drop(t["rig"], t["wall"], t["port"], t["lamp"], t["chairs"], *t["people"], t["table"], *t["cards"], *extra)


# ---------------------------------------------------------------- the cabin below deck, the laboratory seat
CABIN_X = 330


def cabin_set() -> dict:
    """A cabin below deck inside a piece of hull that rides a slow swell (one rig, up and down). The walls, the
    lamp and the picture are what the eyes see: they never move against each other."""
    amp, side = ValueTracker(0.0), ValueTracker(210.0)  # side: the cabin starts in the middle of the frame
    period = 4.4
    rig = Rig(P(CABIN_X, 820))
    lift = lambda t: amp.get_value() * np.sin(TAU * t / period)  # noqa: E731
    rig.fn = lambda t: (side.get_value(), -lift(t), 0.0)
    sea = VMobject().set_z_index(-11)
    hull = poly([(14, 596), (646, 596), (606, 1070), (54, 1070)], DIM, INK, line_px=8, radius_px=34).set_z_index(-10)
    room = rrect(84, 640, 576, 1012, PANEL, INK, radius_px=28).set_z_index(-9)
    floor = curve([(90, 968), (570, 968)], FAINT, 5, smooth=False).set_z_index(-8.9)
    bunk = VGroup(rrect(104, 890, 388, 968, DIM, INK, line_px=5, radius_px=14),
                  rrect(98, 858, 394, 898, PANEL, INK, line_px=5, radius_px=16),
                  rrect(108, 832, 196, 870, PANEL, INK, line_px=4.5, radius_px=18)).set_z_index(-8)
    pic = VGroup(rrect(108, 688, 222, 782, PANEL, INK, line_px=6, radius_px=6),
                 curve([(118, 770), (150, 724), (172, 750), (192, 716), (212, 770)], DIM, 4, smooth=False)).set_z_index(-8)
    lamp = VGroup(poly([(470, 700), (530, 700), (546, 752), (454, 752)], mix(DIM, PANEL, 0.4), INK, line_px=5, radius_px=6),
                  Circle(radius=px(15), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
                      P(500, 760)),
                  curve([(500, 644), (500, 700)], INK, 5, smooth=False)).set_z_index(-8)
    person = Person(height_px=360, pose="sit", face="flat", z=-7, line_px=4.6).place(P(300, 966))
    rig.add(hull, room, floor, bunk, pic, lamp)
    rig.add_person(person)

    def follow(dt):
        t = rig.t
        xs = np.arange(-60, 1141, 60)
        top = [P(x, 822 - amp.get_value() * np.sin(TAU * (t / period - (x - CABIN_X) / 1900.0))) for x in xs]
        m = VMobject(fill_color=SEA, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        m.set_points_smoothly(top)
        for q in (P(1140, 1180), P(-60, 1180), top[0]):
            m.add_line_to(q)
        redraw(sea, m)

    rig.followers.append(follow)
    follow(0.0)
    return {"rig": rig, "amp": amp, "sea": sea, "hull": hull, "room": room, "floor": floor, "bunk": bunk, "pic": pic,
            "lamp": lamp, "person": person, "lift": lift, "side": side}


def cabin_add(scene: Scene, c: dict):
    scene.add(c["sea"], c["hull"], c["room"], c["floor"], c["bunk"], c["pic"], c["lamp"], c["person"])
    c["rig"].attach(scene)


def cabin_drop(scene: KitScene, c: dict, *extra):
    scene.drop(c["rig"], c["sea"], c["hull"], c["room"], c["floor"], c["bunk"], c["pic"], c["lamp"], c["person"], *extra)


LAB = (566, 404, 1014, 790)


def lab_set() -> dict:
    """A separate card, «լաբորատոր փորձ»: a seat on a piston takes a seated figure up and down once in 5 s; a dot
    at the seat draws the line it has travelled."""
    x0, y0, x1, y1 = LAB
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=30).set_z_index(8)
    head = lab(W_LAB, size=34, weight=850).move_to(P((x0 + x1) / 2, y0 + 40))
    floor = curve([(x0 + 22, y1 - 34), (x1 - 22, y1 - 34)], INK, 5, smooth=False).set_z_index(8.1)
    base = rrect(846, y1 - 74, 966, y1 - 34, DIM, INK, line_px=5, radius_px=8).set_z_index(8.3)
    rod = VMobject().set_z_index(8.2)
    seat = VMobject().set_z_index(8.4)
    trace = VMobject().set_z_index(8.5)
    dot_ = Circle(radius=px(10), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(3.5)).set_z_index(8.6)
    person = Person(height_px=236, pose="sit", face="flat", z=9, line_px=5.6)
    st = {"t": 0.0, "on": False, "color": YELLOW}
    pen_x, speed, mid_y, amp = 800.0, 62.0, 612.0, 44.0

    def y_at(t):
        return mid_y - amp * np.sin(TAU * t / 5.0)

    def follow(dt):
        if st["on"]:
            st["t"] += dt
        t = st["t"]
        y = y_at(t)
        redraw(rod, curve([(906, y1 - 74), (906, y + 60)], INK, 12, smooth=False))
        redraw(seat, VGroup(rrect(852, y + 52, 960, y + 70, DIM, INK, line_px=5, radius_px=8),
                            rrect(950, y - 20, 966, y + 70, DIM, INK, line_px=5, radius_px=7)))
        person.anchor = P(902, y + 52 + 97 * 236 / 400)
        person.t += dt
        person.refresh()
        dot_.move_to(P(pen_x, y))
        back = min(t, (pen_x - (x0 + 26)) / speed)
        if back > 0.05:
            ts = np.linspace(t - back, t, max(3, int(back * 14)))
            m = VMobject(stroke_color=st["color"], stroke_width=sw(7))
            m.set_points_smoothly([P(pen_x - (t - u) * speed, y_at(u)) for u in ts])
            m.cap_style = CapStyleType.ROUND
            redraw(trace, m)

    driver = Mobject()
    driver.add_updater(lambda m, dt: follow(dt))
    follow(0.0)
    watch = VGroup(Circle(radius=px(15), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)),
                   Line(ORIGIN, UP * px(10), stroke_color=PINK, stroke_width=sw(4)),
                   Line(UP * px(15), UP * px(22), stroke_color=INK, stroke_width=sw(5)))
    period = chip(W_PERIOD, PANEL, INK, size=28, weight=850, line=INK, icon=watch, pad=(16, 10)).move_to(
        P((x0 + x1) / 2, y1 + 42))
    return {"card": card_, "head": head, "floor": floor, "base": base, "rod": rod, "seat": seat, "trace": trace,
            "dot": dot_, "person": person, "driver": driver, "st": st, "period": period}


# ---------------------------------------------------------------- the deck of the troopship (an old joke)
def helmet_fn(p: Person, j: dict) -> VGroup:
    hc, ha = j["head"], j["head_axis"]
    hp = np.array([ha[1], -ha[0]])
    dome = Polygon(*[p._P(hc + hp * x + ha * y) for x, y in ((-46, 18), (-40, 44), (-18, 58), (18, 58), (40, 44), (46, 18))],
                   fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * p.k))
    dome.round_corners(radius=px(9 * p.k))
    brim = Polygon(*[p._P(hc + hp * x + ha * y) for x, y in ((-56, 12), (56, 12), (52, 24), (-52, 24))],
                   fill_color=DIM, fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * p.k))
    brim.round_corners(radius=px(5 * p.k))
    return VGroup(dome, brim)


def coat_fn(p: Person, j: dict) -> VGroup:
    """A greatcoat: the skirt under the belt, a row of buttons."""
    hip, neck = j["hip"], j["neck"]
    axis = (neck - hip) / np.linalg.norm(neck - hip)
    perp = np.array([axis[1], -axis[0]])
    skirt = Polygon(*[p._P(hip + perp * x + axis * y) for x, y in ((-36, 4), (36, 4), (44, -62), (-44, -62))],
                    fill_color=p.style["torso"], fill_opacity=1, stroke_color=INK, stroke_width=sw(p.line_px * p.k))
    skirt.round_corners(radius=px(8 * p.k))
    belt = Polygon(*[p._P(hip + perp * x + axis * y) for x, y in ((-37, 4), (37, 4), (37, 16), (-37, 16))],
                   fill_color=INK, fill_opacity=1, stroke_width=0)
    buttons = VGroup(*[Circle(radius=px(4 * p.k), fill_color=YELLOW, fill_opacity=1, stroke_color=INK,
                              stroke_width=sw(2 * p.k)).move_to(p._P(hip + axis * y)) for y in (44, 72, 100)])
    return VGroup(skirt, belt, buttons)


def mug_fn(p: Person, j: dict) -> VGroup:
    h = j["r_hand"] + np.array([0.0, 14.0])
    body = Polygon(*[p._P(h + np.array(v)) for v in ((-15, -16), (15, -16), (15, 18), (-15, 18))], fill_color=PANEL,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(4 * p.k))
    body.round_corners(radius=px(4 * p.k))
    ear = Circle(radius=px(9 * p.k), stroke_color=INK, stroke_width=sw(4 * p.k), fill_opacity=0).move_to(
        p._P(h + np.array([19.0, 2.0])))
    return VGroup(ear, body)


def soldier(x: float, y: float, sick: bool) -> Person:
    p = Person(height_px=430, outfit="casual", torso=mix(DIM, MINT, 0.3), z=-6, line_px=4.6,
               pose=dict(POSES["stand"], lean=0.3, tilt=0.34, la=0.5, le=-0.2, ra=0.02, re=0.3) if sick
               else dict(POSES["stand"], ra=0.3, re=-1.75, la=0.3, le=1.2),
               face="sick" if sick else "smile", skin=SICK_SKIN if sick else SKIN)
    p.style["legs"] = DIM
    p.under.append(coat_fn)
    p.over.append(helmet_fn)
    if not sick:
        p.over.append(mug_fn)
    return p.place(P(x, y))


def tree_m(h: float = 300) -> VGroup:
    """A round tree: VGroup(trunk, crown)."""
    s = px(h)
    trunk = Polygon(np.array([-0.06 * s, 0, 0]), np.array([0.06 * s, 0, 0]), np.array([0.04 * s, 0.5 * s, 0]),
                    np.array([-0.04 * s, 0.5 * s, 0]), fill_color=mix(SKIN, DIM, 0.55), fill_opacity=1,
                    stroke_color=INK, stroke_width=sw(max(3.5, h / 60)))
    green = mix(HEAD, TEAL, 0.12)
    parts = ((-0.2, 0.56, 0.2), (0.2, 0.58, 0.2), (0.0, 0.76, 0.24), (0.0, 0.5, 0.18))
    crown = VGroup(*[Circle(radius=s * r, fill_color=green, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(max(3.5, h / 60))).shift(np.array([x * s, y * s, 0])) for x, y, r in parts],
                   *[Circle(radius=s * r * 0.9, fill_color=green, fill_opacity=1, stroke_width=0).shift(
                       np.array([x * s, y * s, 0])) for x, y, r in parts])
    return VGroup(trunk, crown)


def bottle_m(h: float = 90) -> VGroup:
    s = px(h)
    body = RoundedRectangle(width=s * 0.5, height=s * 0.66, corner_radius=s * 0.08, fill_color=PANEL, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(4)).shift(DOWN * s * 0.17)
    neck = Rectangle(width=s * 0.24, height=s * 0.16, fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(4)).shift(UP * s * 0.24)
    cap_ = RoundedRectangle(width=s * 0.3, height=s * 0.13, corner_radius=s * 0.04, fill_color=INK, fill_opacity=1,
                            stroke_width=0).shift(UP * s * 0.38)
    cross = VGroup(Line(LEFT * s * 0.11, RIGHT * s * 0.11), Line(DOWN * s * 0.11, UP * s * 0.11)).set_stroke(
        PINK, width=sw(6)).shift(DOWN * s * 0.17)
    return VGroup(neck, cap_, body, cross)


def deck_set() -> dict:
    """The open deck of a troopship: planks, a rail, two soldiers on a rig that heaves gently; a sea that keeps
    moving; at the right an island of firm ground that does not."""
    rig = Rig(P(320, 1100))
    rig.fn = lambda t: (0.0, -9.0 * np.sin(TAU * t / 3.6), 0.02 * np.sin(TAU * t / 3.6 + 1.0))
    sea = VMobject().set_z_index(-11)
    front = VMobject().set_z_index(-3)
    planks = VGroup(poly([(-30, 1056), (676, 1056), (700, 1180), (-30, 1180)], FAINT, INK, radius_px=8),
                    *[curve([(-30, y), (680 + (y - 1056) * 0.2, y)], INK, 2.5, smooth=False).set_stroke(opacity=0.3)
                      for y in (1096, 1136)]).set_z_index(-8)
    a, b = soldier(196, 1104, True), soldier(462, 1104, False)
    rail = VGroup(*[curve([(x, 948), (x, 1062)], INK, 6, smooth=False) for x in range(28, 680, 92)],
                  curve([(-30, 950), (672, 950)], INK, 8, smooth=False),
                  curve([(-30, 1004), (672, 1004)], INK, 5, smooth=False)).set_z_index(-5)
    island = VGroup(Ellipse(width=px(360), height=px(150), fill_color=mix(HEAD, FAINT, 0.45), fill_opacity=1,
                            stroke_color=INK, stroke_width=SW).move_to(P(852, 1056))).set_z_index(-4)
    rig.add(planks, rail)
    rig.add_person(a)
    rig.add_person(b)

    def follow(dt):
        t = rig.t
        redraw(sea, sea_shape(t, 26, 930, mix(SEA, PANEL, 0.3), phase=200))
        redraw(front, sea_shape(t * 1.1, 20, 1072, SEA, phase=40))

    rig.followers.append(follow)
    follow(0.0)
    return {"rig": rig, "sea": sea, "front": front, "planks": planks, "a": a, "b": b, "rail": rail, "island": island}


def deck_add(scene: Scene, d: dict):
    scene.add(d["sea"], d["island"], d["front"], d["planks"], d["a"], d["b"], d["rail"])
    d["rig"].attach(scene)


def deck_drop(scene: KitScene, d: dict, *extra):
    scene.drop(d["rig"], d["sea"], d["island"], d["front"], d["planks"], d["a"], d["b"], d["rail"], *extra)


# ---------------------------------------------------------------- the view ahead, the pointer cards, the stomach
BAND = (120, 362, 960, 562)   # the windscreen view, over the top of the panel


def windscreen(bend: float, underline: float = 0.0) -> VGroup:
    """The view through the windscreen: sky, far hills, the lake's flat line, the road running to a vanishing point
    that swings with `bend` (-1..1). underline (0..1): a teal line under the horizon."""
    x0, y0, x1, y1 = BAND
    hz = y0 + 92
    glass = rrect(x0, y0, x1, y1, PANEL, None, radius_px=30)
    far = VGroup(*[Ellipse(width=px(w), height=px(h), fill_color=HEAD, fill_opacity=1, stroke_color=INK,
                           stroke_width=sw(4)).move_to(P(x, hz + 6)) for x, w, h in ((250, 300, 110), (760, 380, 130))])
    lake = rrect(x0 + 4, hz - 4, x1 - 4, hz + 22, MINT, None, radius_px=0)
    shore = curve([(x0 + 4, hz - 4), (x1 - 4, hz - 4)], INK, 3.5, smooth=False)
    ground = rrect(x0 + 4, hz + 20, x1 - 4, y1 - 4, mix(HEAD, PANEL, 0.45), None, radius_px=0)
    vp = 540 + 250 * bend
    mid = 540 + 110 * bend
    half = 190

    def edge(sign):
        return [(540 + sign * half, y1 - 2), (mid + sign * half * 0.5, hz + 78), (vp + sign * 10, hz + 22)]

    left, right = edge(-1), edge(1)
    road = VMobject(fill_color=FAINT, fill_opacity=1, stroke_width=0)
    lp, rp = curve(left, INK, 5), curve(right, INK, 5)
    road.set_points_smoothly([P(*q) for q in left])
    road.add_line_to(P(*right[-1]))
    road.append_points(rp.copy().reverse_direction().points)
    road.add_line_to(P(*left[0]))
    dashes = VGroup()
    cm = VMobject().set_points_smoothly([P(540, y1 - 2), P(mid, hz + 78), P(vp, hz + 22)])
    for a, b, w in ((0.05, 0.2, 9), (0.33, 0.47, 7), (0.6, 0.7, 5), (0.82, 0.88, 3.5)):
        d = Line(cm.point_from_proportion(a), cm.point_from_proportion(b), stroke_color=PANEL, stroke_width=sw(w))
        dashes.add(d)
    line_ = curve([(x0 + 40, hz + 2), (x0 + 40 + (x1 - x0 - 80) * max(underline, 0.001), hz + 2)], TEAL, 9, smooth=False)
    line_.set_stroke(opacity=1 if underline > 0.01 else 0)
    cover = Cutout(Rectangle(width=px(x1 - x0 + 200), height=px(y1 - y0 + 200)).move_to(P((x0 + x1) / 2, (y0 + y1) / 2)),
                   rrect(x0, y0, x1, y1, None, None, radius_px=30), fill_color=BG, fill_opacity=0, stroke_width=0)
    frame = rrect(x0, y0, x1, y1, None, INK, line_px=8, radius_px=30)
    return VGroup(glass, ground, far, lake, shore, road, lp, rp, dashes, line_, cover, frame)


def cake_slice(w: float = 150, top: str = PINK) -> VGroup:
    """A slice of layer cake, side view: VGroup(body, layers, icing, cherry)."""
    s = px(w)
    body = Polygon(np.array([-0.5 * s, -0.3 * s, 0]), np.array([0.5 * s, -0.3 * s, 0]), np.array([0.5 * s, 0.22 * s, 0]),
                   np.array([-0.5 * s, 0.22 * s, 0]), fill_color=mix(SKIN, YELLOW, 0.25), fill_opacity=1,
                   stroke_color=INK, stroke_width=sw(5))
    body.round_corners(radius=s * 0.04)
    layers = VGroup(*[Line(np.array([-0.47 * s, y * s, 0]), np.array([0.47 * s, y * s, 0]), stroke_color=PANEL,
                           stroke_width=sw(max(5, w * 0.06))) for y in (-0.12, 0.05)])
    icing = RoundedRectangle(width=s * 1.06, height=s * 0.15, corner_radius=s * 0.07, fill_color=top, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5)).shift(UP * s * 0.25)
    cherry = Circle(radius=s * 0.085, fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).shift(
        UP * s * 0.4 + RIGHT * s * 0.12)
    return VGroup(body, layers, icing, cherry)


def party_hat(h: float = 90) -> VGroup:
    """A paper party hat (v2: the eater of the bad cake is a child at a party): a pink cone with two white stripes
    and a yellow pompom. Its base's middle is at the origin."""
    H = px(h)
    cone = Polygon(np.array([-0.36 * H, 0, 0]), np.array([0.36 * H, 0, 0]), np.array([0, H, 0]), fill_color=PINK,
                   fill_opacity=1, stroke_color=INK, stroke_width=sw(4.5))
    cone.round_corners(radius=H * 0.05)
    stripes = VGroup(*[Line(np.array([-0.3 * H * (1 - f), f * H, 0]), np.array([0.3 * H * (1 - f), f * H, 0]),
                            stroke_color=PANEL, stroke_width=sw(7)) for f in (0.26, 0.54)])
    pom = Circle(radius=H * 0.13, fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).move_to(
        np.array([0, H, 0]))
    return VGroup(cone, stripes, pom)


def stink(h: float = 90, n: int = 3) -> VGroup:
    """Wavy lines rising from something that has gone off."""
    g = VGroup()
    col = mix(MINT, TEAL, 0.45)
    for i in range(n):
        ys = np.linspace(0, 1, 9)
        m = VMobject(stroke_color=col, stroke_width=sw(6))
        m.set_points_smoothly([np.array([px(34 * (i - (n - 1) / 2)) + px(9) * np.sin(y * 9 + i), px(h) * y, 0]) for y in ys])
        m.cap_style = CapStyleType.ROUND
        g.add(m)
    return g


def gata_slice(w: float = 150) -> VGroup:
    """A wedge of gata: a yellow sector with the fork-drawn pattern."""
    s = px(w)
    wedge = AnnularSector(inner_radius=0, outer_radius=s, angle=0.9, start_angle=PI / 2 - 0.45, fill_color=YELLOW,
                          fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    arcs = VGroup(*[Arc(radius=s * r, start_angle=PI / 2 - 0.36, angle=0.72, stroke_color=INK, stroke_width=sw(3.5))
                    for r in (0.5, 0.74)])
    g = VGroup(wedge, arcs)
    return g.move_to(ORIGIN)


def belly_m(r: float = 150, level: float = 1.0) -> VGroup:
    """A round belly with a gauge inside: VGroup(belly, navel, gauge frame, gauge fill)."""
    R = px(r)
    shirt = RoundedRectangle(width=R * 1.9, height=R * 0.9, corner_radius=R * 0.3, fill_color=MINT, fill_opacity=1,
                             stroke_color=INK, stroke_width=SW).shift(UP * R * 0.78)
    trousers = RoundedRectangle(width=R * 1.8, height=R * 0.7, corner_radius=R * 0.2, fill_color=INK, fill_opacity=1,
                                stroke_width=0).shift(DOWN * R * 0.84)
    belly = VGroup(shirt, trousers, Circle(radius=R, fill_color=SKIN, fill_opacity=1, stroke_color=INK, stroke_width=SW))
    navel = Circle(radius=R * 0.05, stroke_color=INK, stroke_width=sw(4), fill_opacity=0).shift(DOWN * R * 0.76)
    gw, gh = R * 0.42, R * 1.15
    frame = RoundedRectangle(width=gw, height=gh, corner_radius=gw * 0.3, fill_color=PANEL, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(5)).shift(UP * R * 0.08)
    fill = RoundedRectangle(width=gw * 0.72, height=max(0.02, gh * 0.9 * level), corner_radius=gw * 0.2,
                            fill_color=TEAL, fill_opacity=1, stroke_width=0)
    fill.move_to(frame.get_bottom() + UP * (gh * 0.05 + fill.height / 2))
    return VGroup(belly, navel, frame, fill)


def stomach_m(h: float = 170, pointing: bool = False, tint: float = 0.45) -> VGroup:
    """The stomach as a small character: a bean-shaped bag with eyes and two short arms (a shrug, or one arm
    pointing up). tint: how green it still is."""
    s = px(h)
    col = mix(mix(SKIN, PINK, 0.18), SICK_SKIN, tint)
    pts = [(-0.3, 0.52), (-0.18, 0.52), (-0.14, 0.3), (0.12, 0.34), (0.4, 0.2), (0.5, -0.06), (0.4, -0.34), (0.12, -0.44),
           (-0.2, -0.4), (-0.42, -0.24), (-0.56, -0.3), (-0.58, -0.18), (-0.44, -0.06), (-0.4, 0.14), (-0.3, 0.3)]
    bag = VMobject(fill_color=col, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
    P_ = [np.array([x * s, y * s, 0.0]) for x, y in pts]
    bag.set_points_smoothly(P_ + P_[:1])
    eyes = VGroup(*[Circle(radius=s * 0.04, fill_color=INK, fill_opacity=1, stroke_width=0).shift(
        np.array([dx * s, 0.06 * s, 0])) for dx in (-0.04, 0.2)])
    mouth = ArcBetweenPoints(np.array([0.02 * s, -0.1 * s, 0]), np.array([0.16 * s, -0.1 * s, 0]), angle=-0.9,
                             stroke_color=INK, stroke_width=sw(4))
    if pointing:  # one arm points up to the left (at the head in the car), the other hangs
        arms = VGroup(curve_m([(-0.4, 0.1), (-0.58, 0.24), (-0.74, 0.46)], s), curve_m([(0.46, -0.14), (0.6, -0.26), (0.62, -0.4)], s))
    else:         # a shrug
        arms = VGroup(curve_m([(-0.44, 0.02), (-0.62, 0.04), (-0.72, 0.2)], s), curve_m([(0.48, -0.02), (0.64, 0.02), (0.72, 0.18)], s))
    return VGroup(bag, eyes, mouth, arms)


def curve_m(pts: list, s: float) -> VMobject:
    m = VMobject(stroke_color=INK, stroke_width=sw(5))
    m.set_points_smoothly([np.array([x * s, y * s, 0.0]) for x, y in pts])
    m.cap_style = CapStyleType.ROUND
    return m


def ease(t: float) -> float:
    return rate_functions.ease_in_out_sine(t)


def bump(t: float) -> float:
    """0 -> 1 -> 0, quick up, softer down (a jolt)."""
    return np.sin(PI * t ** 0.7)


def bell(u: float) -> float:
    """0 -> 1 -> 0 on 0..1, smooth at both ends; 0 outside."""
    return float(np.sin(PI * u) ** 2) if 0.0 < u < 1.0 else 0.0


def jolt(u: float) -> float:
    """bump() on 0..1; 0 outside."""
    return float(bump(u)) if 0.0 < u < 1.0 else 0.0


def swing(u: float, damp: float = 1.0) -> float:
    """A slosh on 0..1: out (1 near u = 0.2), back past the middle (about -0.36 near u = 0.73), rest. 0 outside."""
    if u <= 0.0 or u >= 1.0:
        return 0.0
    return float(np.exp(-damp * u) * np.sin(TAU * u) * np.sqrt(1.0 - u) / 0.69)


# ================================================================ the scene
class MotionSickness(KitScene):
    SHORT = "motion_sickness"

    # ---------------------------------------------------------------- hook: the car, the thought, the hypothesis chip
    def hook_frame(self) -> dict:
        ttl = two_lines(*W_TITLE, y1=206, y2=286)
        hyp = hyp_chip(40).move_to(P(912, 350))
        src = src_line(SRC_HOOK, size=24).move_to(P(430, 364))
        return {"ttl": ttl, "hyp": hyp, "src": src, "bubble": hook_bubble()}

    def add_bubble(self, b: dict):
        self.add(b["bub"], b["brain"], b["flask"], b["lamp"])

    def hook(self):
        T = self.T
        f = self.hook_frame()
        w = wide_set()
        self.f0, self.wide = f, w
        b = f["bubble"]
        self.add(f["ttl"], f["hyp"], f["src"])
        wide_add(self, w)
        self.add_bubble(b)
        self.wait(1 / config.frame_rate)
        b["brain"].idle()
        # the flask shakes, the alarm lamp on the bubble's rim blinks twice
        self.play_at(T.word("hook", "թունավորել"),
                     Wiggle(b["flask"], scale_value=1.12, rotation_angle=0.03 * TAU, n_wiggles=5),
                     UpdateFromAlphaFunc(b["lamp"], lambda m, a: lamp_set(m, abs(np.sin(TAU * a)))), run_time=0.9)
        lamp_set(b["lamp"], 0.0)
        # only a hypothesis: the chip pulses, the question mark on the flask grows
        self.play_at(T.word("hook", "չապացուցված"), pop(f["hyp"], 1.18), b["flask"][-1].animate.scale(1.2),
                     b["brain"].pose_to(None, face="think", look=(1, 0.8), run_time=0.6), run_time=0.6)
        # a bend: the whole car leans and comes back
        self.play_at(T.word("hook", "ճանապարհին") - 0.05, w["lean"].animate(rate_func=there_and_back).set_value(0.085),
                     run_time=0.6)
        # the face turns green
        p = w["person"]
        swirl = spiral_mark(34).move_to(p.body_point(0, 0.32)).set_z_index(0.5)
        self.play_at(T.word("hook", "սիրտդ"), p.skin_to(SICK_SKIN, run_time=0.6),
                     p.pose_to(dict(POSES["phone"], le=-1.45, re=-1.45, nod=0.5), face="sick", run_time=0.6),
                     Create(swirl), run_time=0.65)
        self.swirl = swirl

    # ---------------------------------------------------------------- eyes: into the back seat; a still screen
    def eyes(self):
        T, w, f = self.T, self.wide, self.f0
        b, p = f["bubble"], w["person"]
        # the story restarts: the thought goes, the face is fine again; the road sign and the lake
        sign = road_sign(W_SEVAN).set_z_index(-7)
        sign.move_to(P(1290, 0)).align_to(P(0, ROAD_TOP + 4), DOWN)
        sign[0].stretch_to_fit_height(px(250)).align_to(P(0, ROAD_TOP + 4), DOWN)
        VGroup(sign[1], sign[2]).next_to(sign[0], UP, buff=0)
        lake = w["lake"]
        self.add(sign)
        self.play_at(T.start("eyes") + 0.03, FadeOut(VGroup(b["bub"], b["flask"], b["lamp"])), b["brain"].fade_to(0, run_time=0.45),
                     FadeOut(VGroup(f["ttl"], f["hyp"], f["src"])), FadeOut(self.swirl),
                     p.skin_to(SKIN, run_time=0.45), p.pose_to("phone", face="flat", run_time=0.45), run_time=0.45)
        self.drop(b["brain"])
        self.play_at(T.word("eyes", "Սևան"), sign.animate(rate_func=linear).shift(LEFT * px(560)),
                     FadeIn(lake, shift=UP * px(30), run_time=0.8), run_time=1.38)
        # push in on the rear window: the passenger big, the phone in both hands
        c = close_set()
        self.c = c

        def swap():
            wide_drop(self, w)
            self.drop(sign)
            close_add(self, c)

        self.cut(T.word("eyes", "հետևի"), swap, focus=P(*WIN_C), zoom=2.3, what="push in on the window")
        cp, ph = c["person"], c["phone"]
        self.play_at(T.word("eyes", "հեռախոսիդ"), pop(ph, 1.14), run_time=0.5)
        # the eyes drop to the screen: two teal sight lines that stay on it
        g = ValueTracker(0.0)
        sight = VGroup(VMobject(), VMobject()).set_z_index(-2.5)

        def aim(dt):
            for sx, ln in zip((-1, 1), sight):
                a = cp.head_point(sx * 14, -18)
                bpt = ph.get_top() + DOWN * px(34) + RIGHT * sx * px(16)
                e = a + (bpt - a) * max(g.get_value(), 0.02)
                redraw(ln, DashedLine(a, e, dash_length=px(24), stroke_color=TEAL, stroke_width=sw(7)))

        c["rig"].followers.append(aim)
        aim(0)
        self.add(sight)
        self.play_at(T.word("eyes", "Աչքերդ"), g.animate.set_value(1.0), cp.face_to(look=(0, -1.6), run_time=0.5),
                     run_time=0.5)
        # a still screen: the phone gets the teal outline and a pin (they travel with it: nothing moves on it)
        ring = RoundedRectangle(width=ph.width + px(26), height=ph.height + px(26), corner_radius=px(26),
                                stroke_color=TEAL, stroke_width=sw(8), fill_opacity=0).set_z_index(-2.4)
        pin = pin_mark(46)
        hold = {"on": True}

        def stick(dt):
            if hold["on"]:
                ring.move_to(ph)
                pin.move_to(ph.get_corner(UR) + UP * px(4) + RIGHT * px(4))

        stick(0)
        c["rig"].followers.append(stick)
        hold["on"] = False  # (while they are drawn in; the car is steady here)
        self.play_at(T.word("eyes", "անշարժ"), Create(ring), FadeIn(pin, shift=DOWN * px(50), scale=1.6), run_time=0.5)
        hold["on"] = True
        # a still seat: the same outline and pin on the seat in front; the sliding hills dim (the eyes are not there)
        seat_ring = c["front"].copy().set_fill(opacity=0).set_stroke(TEAL, width=sw(8)).set_z_index(-1.9)
        seat_pin = pin_mark(46).move_to(P(866, 524))
        self.play_at(T.word("eyes", "անշարժ", 1), Create(seat_ring), FadeIn(seat_pin, shift=DOWN * px(50), scale=1.6),
                     c["dimmer"].animate.set_fill(opacity=0.62), run_time=0.6)
        c["rig"].add(seat_ring, seat_pin)
        # the eyes report: we are standing still
        chip_l = sense_chip("eye").move_to(P(*CHIP_L))
        note = Circle(radius=px(13), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).set_z_index(7)
        note.move_to(cp.head_point(0, -4))
        self.play_at(T.word("eyes", "ուղեղիդ"), FadeIn(note, scale=0.3), run_time=0.25)
        self.play(note.animate(path_arc=-1.0).move_to(cp.head_point(-60, 92)), run_time=0.5)
        self.play_at(T.word("eyes", "մենք"), GrowFromPoint(chip_l, note.get_center()), FadeOut(note, scale=0.3),
                     run_time=0.5, rate_func=rate_functions.ease_out_back)
        self.chip_l = chip_l
        self.eye_bits = {"sight": sight, "g": g, "ring": ring, "pin": pin, "hold": hold, "seat_ring": seat_ring,
                         "seat_pin": seat_pin, "aim": aim, "stick": stick}

    # ---------------------------------------------------------------- ear: every turn, braking, pothole
    def ear(self):
        """v2 (Hayk: "make the inner ear part a bit clearer and better animated"): the back seat makes room and a
        schematic card opens from the ear. On top the car seen from above: the road bends, the car brakes, a pothole
        comes down the lane. Under it the inner ear, big: the fluid in the canals swings with the bend, the pebbles
        in the sac slide when the car brakes and jump over the hole. Each of the three sends a signal to the head;
        together they become the report «շարժվում ենք»."""
        T, c = self.T, self.c
        cp = c["person"]
        t1, t2, t3 = T.word("ear", "շրջադարձ"), T.word("ear", "արգելակում"), T.word("ear", "փոս")

        def brake_at(t: float) -> float:  # quick on, held, released
            u = (t - t2) / 0.85
            return float(np.clip(min(u / 0.16, (1.0 - u) / 0.35), 0.0, 1.0)) if 0.0 < u < 1.0 else 0.0

        # how far the road has run at every moment of the beat (it slows to a quarter while the car brakes)
        grid = np.arange(T.start("ear") - 3.0, T.start("poison") + 5.0, 0.004)
        runs = np.cumsum([520.0 * (1.0 - 0.75 * brake_at(t)) for t in grid]) * 0.004

        def run_at(t: float) -> float:
            return float(np.interp(t, grid, runs))

        x0, y0, x1, y1 = EAR_CARD
        card_bg = rrect(x0, y0, x1, y1, PANEL, INK, radius_px=40).set_z_index(6)
        view = RoadView(*EAR_VIEW, bend_run=run_at(t1 + 0.46), hole_run=run_at(t3))
        view.show(run_at(self.now))
        organ = EarOrgan(EAR_ORGAN[:2], EAR_ORGAN[2], z=6.3)
        sch = tag(W_SCHEMA, size=26).move_to(P(EAR_VIEW[2] - 84, EAR_VIEW[1] + 36))
        for sub in sch.family_members_with_points():
            sub.set_z_index(6.5)
        slide = ValueTracker(0.0)

        def turn_now(lag: float = 0.0) -> float:
            """The bend at this moment, -1..1 (1: the car turns left as hard as it gets)."""
            return view.heading(run_at(self.now - lag)) / view.max_heading

        def seat(t):  # the back seat: slides aside, leans in the bend, tips forward when braking, hops over the hole
            now = self.now
            return (24.0 * jolt((now - t2) / 0.8) - slide.get_value(), -20.0 * jolt((now - t3) / 0.5),
                    0.085 * turn_now())

        c["rig"].fn = seat
        # the nerve leaves the sac and runs out of the card; a thin line ties the card to the passenger's ear
        s_pt, b_pt = organ.L(-104, 92), np.array(P(x0 + 3, EAR_ORGAN[1] + 150))
        stub = VGroup(*[Line(s_pt, b_pt, stroke_color=col, stroke_width=sw(w)) for col, w in ((INK, 14), (YELLOW, 6.5))])
        stub.set_z_index(6.2)
        link = Line(cp.head_point(40, 0), P(x0, 676), stroke_color=INK, stroke_width=sw(5)).set_z_index(5.5)
        ear_pt = cp.head_point(40, 0)
        gone = VGroup(c["lamp"], self.eye_bits["seat_pin"])  # (they would show over or beside the card)
        remember(gone)
        self.play_at(T.word("ear", "ներքին") - 0.15,
                     slide.animate(rate_func=rate_functions.ease_in_out_sine).set_value(EAR_SLIDE),
                     UpdateFromAlphaFunc(gone, lambda m, a: set_alpha(m, 1.0 - a)),
                     GrowFromPoint(card_bg, ear_pt), run_time=0.5)
        link.put_start_and_end_on(cp.head_point(40, 0), P(x0, 676))
        view.show(run_at(self.now + 0.3))
        inside = VGroup(view, organ, stub, sch)
        self.play(FadeIn(inside, scale=0.92), Create(link), run_time=0.3)
        self.remove(inside)
        self.add(view, organ, stub, sch)
        pulses: list = []  # [dot, where it is parked at the ear (None: free)]

        def park(n: int) -> tuple:  # beside the ear, off the face
            return 52 + 3 * n, -8 + 15 * n

        def drive(dt):
            now = self.now
            brake, hop = brake_at(now), jolt((now - t3) / 0.5)
            view.show(run_at(now), brake, hop)
            # the organ answers changes of motion only: the fluid lags in the bend and sloshes back, the pebbles
            # slide forward when the car brakes and jump over the hole; in between everything rests
            organ.flow.set_value(0.95 * turn_now(0.05) + 0.3 * swing((now - t1 - 0.95) / 0.7)
                                 + 0.3 * swing((now - t2) / 0.9) + 0.25 * swing((now - t3) / 0.8))
            organ.slide.set_value(30.0 * swing((now - t2 - 0.03) / 1.15))
            organ.jump.set_value(24.0 * hop + 8.0 * jolt((now - t3 - 0.5) / 0.3))
            organ.step()
            c["drive"].set_value(1.0 - 0.75 * brake)
            turn = turn_now()
            cp.pose = dict(POSE_PHONE, lean=-0.07 * turn, tilt=-0.08 * turn)
            link.put_start_and_end_on(cp.head_point(40, 0), P(x0, 676))
            for d, n in pulses:
                if n is not None:
                    d.move_to(cp.head_point(*park(n)))

        c["rig"].followers.append(drive)

        def pulse(n: int) -> Animation:
            """A signal: out of the sac along the nerve, then up to the ear."""
            d = Circle(radius=px(14), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=sw(4)).set_z_index(7)
            d.move_to(s_pt)
            rec = [d, None]
            pulses.append(rec)

            def fly(m, a):
                e = cp.head_point(*park(n))
                if a < 0.3:
                    m.move_to(s_pt + (b_pt - s_pt) * (a / 0.3))
                else:
                    u = ease((a - 0.3) / 0.7)
                    ctrl = (b_pt + e) / 2 + LEFT * px(70) + DOWN * px(20)
                    m.move_to((1 - u) ** 2 * b_pt + 2 * u * (1 - u) * ctrl + u ** 2 * e)
                if a >= 1.0:
                    rec[1] = n

            return UpdateFromAlphaFunc(d, fly, run_time=0.45, rate_func=linear)

        for n, (t, name) in enumerate(((t1, "pluck1"), (t2, "pluck2"), (t3, "pluck3"))):
            self.sfx(name, at=t)
            self.play_at(t + 0.14, pulse(n))
        # the three signals gather over the head and become the report: we are moving
        chip_r = sense_chip("ear").move_to(P(*CHIP_R))
        self.at(T.word("ear", "հակառակը"), "the signals gather")
        for rec in pulses:
            rec[1] = None
        dots = [rec[0] for rec in pulses]
        spots = [cp.head_point(-20 + 34 * i, 96) for i in range(3)]
        self.play(LaggedStart(*[d.animate.move_to(q) for d, q in zip(dots, spots)], lag_ratio=0.2), run_time=0.6)
        self.play_at(T.word("ear", "շարժվում"), *[d.animate.move_to(chip_r).set_opacity(0) for d in dots],
                     GrowFromPoint(chip_r, cp.head_point(10, 96)), run_time=0.5)
        self.remove(*dots)
        self.chip_r = chip_r
        self.ear_bits = [card_bg, view, organ, stub, link, sch]
        # two reports at once: they push at each other
        self.play(self.chip_l.animate(rate_func=wiggle).shift(RIGHT * px(26)),
                  chip_r.animate(rate_func=wiggle).shift(LEFT * px(26)), cp.face_to("worried", look=(0, -1), run_time=0.5),
                  run_time=0.8)

    # ---------------------------------------------------------------- poison: the control room and its old book
    def poison(self):
        T, c = self.T, self.c
        cp = c["person"]
        r = room_set()
        self.room = r
        e = self.eye_bits

        def swap():
            close_drop(self, c, e["sight"], e["ring"], e["pin"], e["seat_ring"], e["seat_pin"], *self.ear_bits,
                       self.chip_l, self.chip_r)
            room_add(self, r)

        self.cut(T.word("poison", "հակասում"), swap, focus=cp.head_point(0, 10), zoom=2.6, what="into the head")
        br = r["brain"]
        # the brain looks from one screen to the other
        for look, scr in (((-1, 0.9), r["scr_l"]), ((1, 0.9), r["scr_r"])):
            self.play(br.face_to("worried", look=look, run_time=0.13), pop(scr, 1.05), run_time=0.13)
        # the leading explanation: the two reports contradict each other
        ck = check_mark(46, TEAL, 10)
        conflict = chip(W_CONFLICT, PANEL, INK, size=37, weight=850, line=INK, icon=ck, pad=(22, 13)).move_to(P(540, 672))
        ties = VGroup(*[curve([(x, 644), (x, 656)], INK, 5, smooth=False) for x in (292, 788)]).set_z_index(Z_TEXT - 1)
        src = src_line(SRC_POISON, size=24)
        self.play_at(T.word("poison", "Ամենաընդունված") + 0.03, FadeIn(conflict, shift=UP * px(24)), FadeIn(ties),
                     FadeIn(src), br.face_to("flat", look=(0, 0.8), run_time=0.4), run_time=0.5)
        self.play_at(T.word("poison", "սրտխառնոցն"), br.face_to("worried", look=(-1, 0.9), run_time=0.3),
                     pop(r["scr_l"], 1.05), run_time=0.3)
        self.play(br.face_to("worried", look=(1, 0.9), run_time=0.3), pop(r["scr_r"], 1.05), run_time=0.3)
        self.play_at(T.word("poison", "հակասությունից"), pop(conflict, 1.07), br.face_to("flat", look=(0, 0.8), run_time=0.5),
                     run_time=0.5)
        # but why nausea, of all things?
        q = lab("?", size=120, color=PINK, weight=900, z=7).move_to(P(716, 742))
        self.play_at(T.word("poison", "ինչու"), FadeIn(q, scale=0.3), br.pose_to("think", face="think", look=(0.6, 0.8), run_time=0.45),
                     run_time=0.45, rate_func=rate_functions.ease_out_back)
        # a well-known hypothesis: an old book from a dusty drawer, the chip «վարկած» on its cover
        book = book_closed().scale(0.42).move_to(P(540, 1010)).set_z_index(-2.3)
        for sub in book[-1].family_members_with_points():
            sub.set_z_index(-2.3)
        dust = VGroup(*[Circle(radius=px(rr), fill_color=FAINT, fill_opacity=0.9, stroke_color=DIM, stroke_width=sw(2))
                        .move_to(P(x, y)) for x, y, rr in ((760, 700, 13), (820, 668, 9), (860, 716, 11), (800, 742, 7),
                                                           (880, 690, 8))]).set_z_index(8)
        t_book = T.word("poison", "հայտնի")
        self.play_at(t_book - 0.42, FadeIn(VGroup(r["slot"], r["web"])), r["drawer"].animate.shift(DOWN * px(34)),
                     FadeOut(q, scale=0.5), br.pose_to("stand", face="surprised", look=(0, -1), run_time=0.25), run_time=0.25)
        self.play(book.animate(rate_func=rate_functions.ease_out_cubic).scale(1 / 0.42).move_to(P(826, 806)),
                  br.pose_to("hold_r", face="surprised", look=(1, 0.2), run_time=0.45), FadeIn(dust, run_time=0.3),
                  run_time=0.45)
        for sub in book.family_members_with_points():
            sub.set_z_index(7)
        self.play(br.face_to("talk", look=(1, 0.2), run_time=0.2),
                  LaggedStart(*[d.animate.shift(RIGHT * px(170) + UP * px(40)).set_opacity(0) for d in dust], lag_ratio=0.1),
                  run_time=0.38)
        self.drop(dust)
        # it opens on its only page: eye and ear disagree -> poison?
        ob = book_open((540, 524), h=236)
        ob["all"].set_z_index(8)
        ob["flask"].set_z_index(9)
        self.play_at(T.word("poison", "ասում"), FadeOut(book, target_position=ob["book"], scale=1.6),
                     FadeIn(ob["book"], scale=0.5), FadeOut(VGroup(conflict, ties)),
                     br.pose_to("stand", face="flat", look=(0, 1), run_time=0.45), run_time=0.45)
        self.play(LaggedStart(*[FadeIn(m, scale=0.5) for m in ob["items"]], FadeIn(ob["flask"], scale=0.5), lag_ratio=0.2),
                  run_time=0.6)
        # in nature the senses could be mixed up like this by a poison that was eaten: a memory (illustration)
        mem = thought_bubble(92, 404, 512, 700, tail=[(470, 730, 13), (448, 760, 8)], dashed=True).set_z_index(10)
        bush = berry_bush((196, 574))
        VGroup(bush["bush"], bush["berries"]).set_z_index(11)
        eater = Head(128, hair=DIM, style="short", face="smile", look=(-0.8, -0.2)).move_to(P(402, 566)).set_z_index(11)
        dizzy = VGroup(eye_icon(54, INK, PANEL, 3.5).move_to(P(356, 466)), ear_icon(44, YELLOW, 6).move_to(P(446, 462)))
        dizzy.set_z_index(12)
        mtag = tag(W_MEMORY_TAG, size=24).move_to(P(300, 668)).set_z_index(12)
        small = ob["all"]
        self.play_at(T.word("poison", "զգայարաններն") - 0.02, small.animate.scale(0.6).move_to(P(772, 512)),
                     FadeIn(VGroup(mem, bush["bush"], bush["berries"], mtag), scale=0.7), FadeIn(eater, scale=0.7),
                     br.face_to("think", look=(-0.7, 1), run_time=0.45), run_time=0.45)
        # the berries go into the mouth one by one; then the senses spin and the face turns green
        mouth = eater.get_center() + DOWN * px(24)
        self.play_at(T.word("poison", "կարող") - 0.3,
                     LaggedStart(*[b.animate(path_arc=-1.2).move_to(mouth).scale(0.4) for b in bush["berries"]],
                                 lag_ratio=0.35), eater.face_to("talk", look=(-0.5, -0.4), run_time=0.5), run_time=0.55)
        self.remove(*bush["berries"])
        t_stamp = T.word("poison", "թույնը") - 0.12
        self.play_at(T.word("poison", "խառնել") - 0.1, FadeIn(dizzy, scale=0.5, run_time=0.2),
                     eater.skin_to(SICK_SKIN, face="sick", run_time=0.35), run_time=0.35)
        spin_t = max(0.2, t_stamp - self.now - 0.02)
        self.play(Rotate(dizzy, angle=-TAU * spin_t / 0.7, about_point=eater.get_center() + UP * px(84), rate_func=linear),
                  run_time=spin_t)
        # the flask lifts off the page, big: poison? (with the chip: a hypothesis)
        fl = ob["flask"]
        big = flask(206, question=True).move_to(P(540, 526)).set_z_index(13)
        word = lab(W_POISON, size=64, weight=900, z=13).move_to(P(540, 674))
        hyp = hyp_chip(34, tilt_deg=-8).move_to(P(634, 462)).set_z_index(14)
        for sub in hyp.family_members_with_points():
            sub.set_z_index(14)
        self.play_at(t_stamp, ReplacementTransform(fl, big),
                     FadeOut(VGroup(mem, bush["bush"], mtag, dizzy)), FadeOut(eater), FadeOut(ob["book"]),
                     FadeOut(ob["items"]), br.pose_to("shrug", face="surprised", look=(0, 1), run_time=0.3),
                     run_time=0.3, rate_func=rate_functions.ease_in_quad, sfx="thud", sfx_when="end")
        self.play(FadeIn(word, shift=UP * px(16)), FadeIn(hyp, scale=1.8), big.animate(rate_func=there_and_back).scale(1.06),
                  run_time=0.35)
        # the old systems try to get it out: the brain pulls the pink lever halfway; the alarm lamp starts
        ang = ValueTracker(1.05)
        lever = r["lever"]
        lever.add_updater(lambda m: m.become(lever_m(ang.get_value()).set_z_index(-8.5)))
        self.play_at(T.word("poison", "ուղեղի"), VGroup(big, hyp).animate.scale(0.55).move_to(P(828, 770)),
                     word.animate.scale(0.66).move_to(P(828, 868)), FadeIn(r["lever_tag"], shift=RIGHT * px(20)),
                     br.pose_to("point_l", face="worried", look=(-1, 0.1), run_time=0.5), run_time=0.5)
        br.hold["l"] = lambda: lever[1].get_center()
        lamp = r["lamp"]
        self.play_at(T.word("poison", "լուծում") - 0.2, ang.animate.set_value(0.0),
                     br.face_to("flat", look=(-1, -0.2), run_time=0.4), pop(r["lever_tag"], 1.12),
                     UpdateFromAlphaFunc(lamp, lambda m, a: lamp_set(m, a)), run_time=0.4)
        lamp.add_updater(lambda m, dt: lamp_set(m, 0.75 + 0.25 * np.sin(self.now * 9)))
        flash = rrect(ROOM[0], ROOM[1], ROOM[2], ROOM[3], PINK, None, radius_px=70, opacity=0.0).set_z_index(-9.8)
        self.add(flash)
        flash.add_updater(lambda m: m.set_fill(PINK, opacity=0.1 + 0.08 * np.sin(self.now * 9)))
        # (v2: the voice now names the way out, «արագ այն օրգանիզմից դուրս հանել»: the lever's label answers it)
        self.play_at(T.word("poison", "օրգանիզմից"), pop(r["lever_tag"], 1.14), run_time=0.45)
        self.room_bits = [big, hyp, word, src, flash]

    # ---------------------------------------------------------------- doubt: is the poison part proven? no
    def close_extra(self, c: dict):
        """Things the later close shots share."""

    def doubt(self):
        T, r = self.T, self.room
        # (the cut back out of the head belongs to the end of the poison beat: it lands on this beat's first frame)
        c = close_set(pose="mouth", face="sick", skin=SICK_SKIN)
        c["st"]["phone"] = "knee"
        c["phone"].rotate(-1.15).move_to(P(590, 1040))
        lamp_set(c["lamp"], 1.0)
        c["lamp"].add_updater(lambda m, dt: lamp_set(m, 0.75 + 0.25 * np.sin(self.now * 9)))
        self.c = c

        def swap():
            r["brain"].hold["l"] = None
            self.drop(r["wall"], r["floor"], r["scr_l"], r["scr_r"], r["lamp"], r["plate"], r["lever"], r["lever_tag"],
                      r["brain"], r["desk"], r["drawer"], r["slot"], r["web"], *self.room_bits)
            close_add(self, c)

        self.cut(T.word("poison", "դուրս") + 0.02, swap, zoom=0.5, settle=0.84, what="back out of the head")
        cp = c["person"]
        # the flask floats up beside the head with its question mark and its small chip
        bub = thought_bubble(600, 372, 986, 806, tail=[(566, 596, 14), (534, 612, 9)]).set_z_index(6)
        fl = flask(210, question=True).move_to(P(790, 548)).set_z_index(7)
        hyp = hyp_chip(26, tilt_deg=-8).move_to(P(860, 470))
        for sub in hyp.family_members_with_points():
            sub.set_z_index(8)
        self.play_at(T.word("doubt", "ապացուցվա՞ծ") - 0.15, FadeIn(bub, scale=0.6), FadeIn(fl, shift=UP * px(60)),
                     FadeIn(hyp, shift=UP * px(60)), cp.face_to(look=(1, 0.6), run_time=0.5), run_time=0.5)
        self.play(fl[-1].animate(rate_func=there_and_back).scale(1.3), run_time=0.5)
        # no: it is a hypothesis; the chip grows and lands across the flask
        src = src_line(SRC_DOUBT, y=SRC_Y_CLOSE)
        self.play_at(T.word("doubt", "վարկած") - 0.3, hyp.animate(rate_func=rate_functions.ease_in_quad).scale(2.1).move_to(
            P(790, 572)).rotate(-6 * DEGREES), FadeIn(src), run_time=0.3, sfx="thud", sfx_when="end")
        self.play(VGroup(fl, hyp).animate(rate_func=there_and_back).shift(DOWN * px(10)), run_time=0.2)
        # though a very well-known one: the same flask on five book spines
        spines = VGroup()
        for i, col in enumerate((DIM, mix(DIM, PANEL, 0.5), MINT, mix(PINK, PANEL, 0.6), FAINT)):
            sp = rrect(0, 0, 58, 88, col, INK, line_px=4, radius_px=7)
            mini = flask(46).move_to(sp)
            spines.add(VGroup(sp, mini).move_to(P(662 + 64 * i, 742)))
        spines.set_z_index(7)
        self.play_at(T.word("doubt", "շատ"), LaggedStart(*[FadeIn(s, shift=UP * px(26)) for s in spines], lag_ratio=0.15),
                     run_time=0.7)
        self.play(spines.animate.set_opacity(0.4), run_time=0.3)
        # what is solid is the inner ear's part: the lens comes back, its rim yellow
        lens = EarLens((800, 600), 172, rim=INK)
        self.play_at(T.word("doubt", "ներքին") - 0.1, FadeOut(VGroup(bub, fl, hyp, spines)), FadeIn(lens, scale=0.7),
                     cp.face_to(look=(1, 0.2), run_time=0.45), run_time=0.45)
        c["rig"].followers.append(lens.step)
        self.play_at(T.word("doubt", "ականջի"), lens.disc.animate.set_stroke(YELLOW, width=sw(12)),
                     lens.flow.animate(rate_func=there_and_back).set_value(0.8), run_time=0.6)
        self.doubt_bits = [src, lens]
        self.src = src
        self.to_sea(T.word("doubt", "փոթորկի") - 0.02)

    # ---------------------------------------------------------------- storm: thirty people, a ship, a storm
    def to_sea(self, t: float):
        """The end of the doubt beat: back out to the wide shot (the car on the road, the passenger green)."""
        c = self.c
        w = wide_set()
        w["person"].skin = SICK_SKIN
        w["person"].face = dict(FACES["sick"])
        self.wide = w

        def swap():
            close_drop(self, c, *self.doubt_bits)
            wide_add(self, w, lake=True)

        self.cut(t, swap, zoom=0.5, settle=0.84, sfx=None, what="out to the road")

    def storm(self):
        T, w = self.T, self.wide
        s = ship_set()
        self.ship = s
        ship, car = s["ship"], w["car"]
        # the same objects change: the road swells into the sea, the car's body stretches into a hull
        w["rig"].detach(self)
        w["sc"].detach(self)
        self.play_at(T.start("storm") + 0.04,
                     ReplacementTransform(car["shell"], ship["body"][0]), FadeIn(ship["body"][1]),
                     ReplacementTransform(w["road"][0], s["front_sea"]), FadeOut(w["road"][1]),
                     FadeOut(VGroup(w["dashes"], w["posts"], car["trim"], car["inside"], car["shadow"], w["phone"],
                                    w["lake"])),
                     w["person"].fade_to(0, run_time=0.5),
                     car["wheels"].animate.shift(DOWN * px(110)).set_opacity(0),
                     w["hills"].animate.shift(DOWN * px(170)).set_opacity(0),
                     FadeIn(s["back_sea"]), FadeIn(ship["back"], shift=UP * px(50)), FadeIn(ship["rail"]),
                     run_time=1.05, rate_func=rate_functions.ease_in_out_sine)
        self.drop(w["hills"], car["wheels"], w["person"], ship["body"], ship["back"], ship["rail"], s["back_sea"],
                  s["front_sea"])
        ship_add(self, s, heads=False)
        # thirty people come on deck: twenty with a healthy inner ear, ten whose inner ears do not work
        heads = s["left"] + s["right"]
        for h in heads:
            remember(h)
            set_alpha(h, 0.0)
        self.add(*heads)
        t0 = max(T.word("storm", "30"), self.now + 0.02)
        shown = {"done": False}

        def show(dt):
            if shown["done"]:
                return
            for i, h in enumerate(heads):
                set_alpha(h, float(np.clip((self.now - t0 - 0.035 * i) / 0.22, 0, 1)))
            if self.now - t0 > 0.035 * len(heads) + 0.3:
                shown["done"] = True

        s["rig"].followers.append(show)
        lab_l = group_label(W_G20, True, 32).move_to(P(250, 478))
        lab_r = group_label(W_G10, False, 32).move_to(P(778, 510))
        ties = VGroup(curve([(250, 534), (300, 640)], INK, 4, smooth=False),
                      curve([(690, 566), (670, 650)], INK, 4, smooth=False))
        ties.set_z_index(Z_TEXT - 1)
        self.play_at(T.word("storm", "մարդու") + 0.1, FadeIn(lab_l, shift=DOWN * px(20)), Create(ties[0]), run_time=0.45)
        self.play_at(T.word("storm", "տարան"), FadeIn(lab_r, shift=DOWN * px(20)), Create(ties[1]), run_time=0.45)
        # they waited for a storm: a calendar leaf flips twice, then the sea rises
        cal = calendar_m(118).move_to(P(900, 668)).set_z_index(Z_TEXT)
        t_wait = T.word("storm", "սպասեցին")
        self.play_at(t_wait - 0.3, FadeOut(VGroup(lab_l, lab_r, ties)), FadeIn(cal, scale=0.5), run_time=0.3)
        for _ in range(2):
            leaf = cal[2].copy()
            self.add(leaf)
            self.play(leaf.animate(rate_func=rate_functions.ease_in_quad).stretch(0.05, 1, about_edge=UP).set_opacity(0.3),
                      run_time=0.24)
            self.remove(leaf)
        clouds = VGroup(cloud(300).move_to(P(230, 486)), cloud(250).move_to(P(640, 468)), cloud(270).move_to(P(960, 500)))
        clouds.set_z_index(-7)
        self.play_at(T.word("storm", "փոթորկի"), FadeOut(cal, scale=0.5), FadeIn(clouds, shift=DOWN * px(70)),
                     s["amp"].animate.set_value(60.0), s["storm"].animate.set_value(0.7), run_time=1.0)
        self.play(s["amp"].animate.set_value(112.0), s["storm"].animate.set_value(1.0), run_time=0.9)
        # the waves were estimated at about 12 m: a dashed ruler (an estimate, not a measurement)
        top, bot = SEA_Y - 100, SEA_Y + 100
        ruler = VGroup(DashedLine(P(1012, top), P(1012, bot), dash_length=px(14), stroke_color=INK, stroke_width=sw(7)),
                       curve([(990, top), (1034, top)], INK, 7, smooth=False),
                       curve([(990, bot), (1034, bot)], INK, 7, smooth=False)).set_z_index(Z_TEXT)
        r1 = label(W_RULER[0], size=32, weight=750)
        r2 = label(W_RULER[1], size=48, weight=900)
        rtxt = VGroup(r1, r2).arrange(DOWN, buff=px(8))
        rbox = RoundedRectangle(width=rtxt.width + px(40), height=rtxt.height + px(30), corner_radius=px(22),
                                fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5))
        rlab = VGroup(rbox, rtxt.move_to(rbox)).move_to(P(840, 1092)).set_z_index(Z_TEXT)
        man = tiny_person(32).move_to(P(1050, bot - 16)).set_z_index(Z_TEXT)
        src = src_line(SRC_STORM)
        self.play_at(T.word("storm", "գնահատեցին") - 0.1, Create(ruler[0]), FadeIn(ruler[1:]), FadeIn(man), FadeIn(src),
                     run_time=0.5)
        self.play_at(T.word("storm", "12") - 0.1, FadeIn(rlab, shift=UP * px(20)), run_time=0.4)
        self.src = src
        # into the hull: two rooms that swing with the ship
        k = cutaway_set()
        self.cutaway = k

        def swap():
            ship_drop(self, s, clouds, ruler, rlab, man)
            cutaway_add(self, k)

        self.cut(T.word("storm", "Առողջ") - 0.1, swap, focus=P(500, 800), zoom=1.9, what="into the hull")
        left, right = k["left"], k["right"]

        def fill_to(m, a0, a1, **kw):
            return UpdateFromAlphaFunc(m, lambda mob, al: mob.set_fill(opacity=a0 + (a1 - a0) * al), **kw)

        self.play_at(T.word("storm", "20"), UpdateFromAlphaFunc(k["room_l"], lambda m, a: m.set_stroke(
            width=sw(5 + 5 * there_and_back(a)))), run_time=0.5)
        # fifteen of the twenty vomited: the faces turn green one after another, a counter runs up
        order = [7, 2, 12, 16, 5, 10, 0, 18, 9, 14, 3, 11, 6, 19, 1]
        rest = [i for i in range(20) if i not in order]
        c1_at = P(64, 222)

        def make1(n):
            m = lab(W_C20.format(n=n), size=60, color=PINK, weight=900)
            return m.shift(c1_at - m.get_left())

        cnt1 = make1(0)
        seen = [0]

        def run1(m, a):
            v = int(round(15 * rate_functions.ease_out_quad(a)))
            if v != seen[0]:
                seen[0] = v
                m.become(make1(v))

        t15 = T.word("storm", "15")
        self.add(cnt1)
        self.play_at(t15, LaggedStart(*[left[i].skin_to(SICK_SKIN, face="sick", run_time=0.3) for i in order],
                                      lag_ratio=0.27), UpdateFromAlphaFunc(cnt1, run1), run_time=1.35, sfx="ding",
                     sfx_when="end")
        cnt1.become(make1(15))
        # the other five felt ill too
        self.play_at(T.word("storm", "մնացած"), *[left[i].skin_to(PALE_SKIN, face="worried", run_time=0.5) for i in rest],
                     run_time=0.5)
        # the ten whose inner ears did not work: nobody vomited
        self.play_at(T.word("storm", "Իսկ"), fill_to(k["shade"], 0.62, 0.0), run_time=0.5)
        cnt2 = lab(W_C10, size=60, color=TEAL, weight=900)
        cnt2.shift(P(64, 300) - cnt2.get_left())
        self.play_at(T.word("storm", "չփսխեց") - 0.1, FadeIn(cnt2, shift=UP * px(20)),
                     UpdateFromAlphaFunc(k["room_r"], lambda m, a: m.set_stroke(TEAL, width=sw(5 + 5 * there_and_back(a)))),
                     run_time=0.5, sfx="chime", sfx_when="end")
        # they were frightened; one noted slight nausea; none had the typical signs of seasickness
        self.play_at(T.word("storm", "վախեցած"), *[h.face_to("worried", look=(0.3 * (i % 3 - 1), 0.4), run_time=0.4)
                                                   for i, h in enumerate(right)], run_time=0.4)
        one = right[8]
        note = chip(W_NOTE, PANEL, INK, size=28, weight=850, line=INK, pad=(16, 10))
        note.move_to(k["rig"].T(P(793, 806)))
        for sub in note.family_members_with_points():
            sub.set_z_index(-5)
        self.play_at(T.word("storm", "թեթև") - 0.15, one.skin_to(mix(SKIN, SICK_SKIN, 0.5), run_time=0.4),
                     FadeIn(note, scale=0.6), run_time=0.4)
        k["rig"].add(note)
        self.play_at(T.word("storm", "չունեցավ") - 0.1, pop(cnt2, 1.08), run_time=0.5)
        # one table of four: belted to their chairs
        tb = table_set()
        self.table = tb
        note2 = chip(W_NOTE, PANEL, INK, size=28, weight=850, line=INK, pad=(16, 10))
        note2.shift(P(672, 304) - note2.get_left())

        def swap2():
            cutaway_drop(self, k, note)
            table_add(self, tb)
            self.add(note2)

        self.soft_cut(T.word("storm", "իրենց") - 0.42, swap2, what="to the card table")
        belt = ValueTracker(0.0)
        deal = ValueTracker(0.0)
        fly = ValueTracker(0.0)
        people, cards = tb["people"], tb["cards"]
        self.add(*cards)

        def props(dt):
            for p in people:
                p.belt = belt.get_value()
            for i, cd in enumerate(cards):
                d = float(np.clip(deal.get_value() * 5 - i, 0, 1))
                cd.shift(LEFT * px(900) * (1 - rate_functions.ease_out_cubic(d)))
            f = fly.get_value()
            if f > 0:
                cd = cards[2]
                hand = people[2].hand_point("r") + UP * px(18)
                a = cd.get_center()
                cd.move_to(a + (hand - a) * f + UP * px(150) * np.sin(PI * f) * (1 - f * 0.4))

        tb["rig"].followers.append(props)
        self.play_at(T.word("storm", "կապել"), belt.animate.set_value(1.0), run_time=0.6)
        # they tried to play cards while the room swung
        tb["st"]["slide"] = 1.0
        self.play_at(T.word("storm", "փորձում") - 0.1, deal.animate.set_value(1.0), run_time=0.9, rate_func=linear)
        self.play_at(T.word("storm", "խաղալ"), fly.animate.set_value(1.0),
                     people[2].pose_to(POSE_CATCH, face="surprised", look=(0.4, 1), run_time=0.5), run_time=0.5)
        self.play(people[2].face_to("grin", run_time=0.3), people[1].face_to("surprised", look=(1, 0.5), run_time=0.3),
                  run_time=0.3)
        self.storm_bits = [cnt1, cnt2, note2]

    # ---------------------------------------------------------------- sea: still walls, a slow swell; the old joke
    def sea(self):
        T, tb = self.T, self.table
        cb = cabin_set()
        self.cabin = cb

        def swap():
            table_drop(self, tb, *self.storm_bits, self.src)
            cabin_add(self, cb)

        self.cut(T.start("sea") + 0.05, swap, zoom=0.55, settle=0.86, sfx=None, what="out to the cabin")
        cp = cb["person"]
        # below deck the eyes see walls that never move: teal outlines and pins, the report «տեղում ենք»
        rings = VGroup(cb["room"].copy().set_fill(opacity=0).set_stroke(TEAL, width=sw(9)),
                       cb["pic"][0].copy().set_fill(opacity=0).set_stroke(TEAL, width=sw(8)),
                       cb["lamp"][0].copy().set_fill(opacity=0).set_stroke(TEAL, width=sw(8))).set_z_index(-7.5)
        pins = VGroup(*[pin_mark(sz).move_to(cb["rig"].T(P(x, y))) for sz, x, y in ((44, 552, 652), (38, 222, 690), (38, 548, 702))])
        chip_l = sense_chip("eye").move_to(P(460, 468))
        self.play_at(T.word("sea", "աչքերդ"), cp.face_to(look=(0.8, 0.5), run_time=0.4), run_time=0.4)
        self.play_at(T.word("sea", "անշարժ") - 0.15, LaggedStart(*[Create(r_) for r_ in rings], lag_ratio=0.25),
                     LaggedStart(*[FadeIn(q, shift=DOWN * px(40), scale=1.5) for q in pins], lag_ratio=0.25), run_time=0.6)
        cb["rig"].add(rings, pins)
        self.play_at(T.word("sea", "պատեր"), GrowFromPoint(chip_l, cp.head_point(0, 0)), run_time=0.45,
                     rate_func=rate_functions.ease_out_back)
        # while the waves carry you slowly up and down: the whole cabin rides a swell; the pebbles feel it
        lens = EarLens((842, 610), 150, rim=YELLOW)
        lens.disc.set_stroke(width=sw(11))
        self.play_at(T.word("sea", "ալիքները"), cb["amp"].animate(run_time=1.6).set_value(86.0),
                     cb["side"].animate(run_time=0.6).set_value(0.0), chip_l.animate(run_time=0.6).shift(LEFT * px(180)),
                     FadeIn(lens, scale=0.6, run_time=0.6))

        def feel(dt):
            a = cb["amp"].get_value()
            v = cb["lift"](cb["rig"].t) / a if a > 1 else 0.0
            lens.jump.set_value(13 + 13 * v)
            lens.flow.set_value(0.5 * v)
            lens.step()

        cb["rig"].followers.append(feel)
        # in laboratory tests: a seat on a piston, once in five seconds
        lb = lab_set()
        src = src_line(SRC_SEA, size=24)
        lab_all = VGroup(lb["card"], lb["head"], lb["floor"], lb["base"], lb["rod"], lb["seat"], lb["dot"])
        t_lab = T.word("sea", "Լաբորատոր")
        self.at(t_lab - 0.32, "the lens steps aside")
        cb["rig"].followers.remove(feel)
        self.play(FadeOut(chip_l), FadeOut(lens), run_time=0.3)
        lens.move_lens((842, 990), 110)
        cb["rig"].followers.append(feel)
        self.add(lb["trace"])
        self.play(FadeIn(lab_all, scale=0.7), FadeIn(lens), FadeIn(src), run_time=0.4)
        self.add(lb["person"], lb["driver"])
        lb["st"]["on"] = True
        self.play_at(T.word("sea", "դանդաղ", 1), FadeIn(lb["period"], shift=UP * px(18)), run_time=0.4)
        # this is what sickens most: the traced line turns pink, the faces green
        t_sick = T.word("sea", "հատկապես")
        self.at(t_sick, "the line turns pink")
        lb["st"]["color"] = PINK
        lb["dot"].set_fill(PINK)
        self.play(lb["person"].skin_to(SICK_SKIN, run_time=0.5), lb["person"].face_to("sick", run_time=0.5), run_time=0.5)
        self.play(cp.skin_to(SICK_SKIN, run_time=0.5),
                  cp.pose_to(dict(POSES["sit"], la=0.3, le=-1.0, ra=0.3, re=-2.7, tilt=0.06), face="sick", run_time=0.5),
                  run_time=0.5)
        # Spike Milligan's war memoir (an old joke): two soldiers at the rail
        dk = deck_set()
        self.deck = dk
        jtag = tag(W_JOKE_TAG, size=26).move_to(P(250, 430))

        def swap2():
            cabin_drop(self, cb, rings, pins, lens, lab_all, lb["trace"], lb["person"], lb["driver"], lb["period"])
            deck_add(self, dk)
            self.add(jtag)

        self.soft_cut(T.word("sea", "Սփայք") - 0.25, swap2, y0=384, what="to the deck")
        a, b = dk["a"], dk["b"]
        self.play_at(T.word("sea", "ծովախտից"), a.pose_to(dict(a.pose, lean=0.42, tilt=0.44), face="sick", run_time=0.7,
                                                         rate_func=there_and_back), run_time=0.7)
        # the seasick one asks: is there no medicine for this?
        bub1 = speech_bubble(56, 470, 330, 648, tip=(214, 700)).set_z_index(4)
        bottle = bottle_m(104).move_to(P(150, 560)).set_z_index(5)
        q1 = lab("?", size=110, color=PINK, weight=900, z=5).move_to(P(262, 556))
        self.play_at(T.word("sea", "հարցնում") - 0.1, FadeIn(bub1, scale=0.5), FadeIn(bottle, scale=0.5),
                     a.face_to("sad", look=(1, 0.3), run_time=0.4), b.face_to("smile", look=(-1, 0), run_time=0.4),
                     run_time=0.45)
        self.play_at(T.word("sea", "դեղ"), FadeIn(q1, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        # there is: sit under a tree
        bub2 = speech_bubble(352, 452, 612, 648, tip=(470, 700)).set_z_index(4)
        self.play_at(T.word("sea", "Կա"), b.face_to("talk", look=(-1, 0), run_time=0.3), FadeIn(bub2, scale=0.5),
                     run_time=0.35)
        tree = tree_m(150).move_to(P(482, 550)).set_z_index(5)
        self.play_at(T.word("sea", "նստիր"), FadeIn(tree, scale=0.4), b.face_to("grin", look=(-1, 0), run_time=0.4),
                     run_time=0.4, rate_func=rate_functions.ease_out_back)
        big = tree_m(330).set_z_index(-3.5)
        big.shift(P(872, 1010) - big[0].get_bottom())
        ghost = Person(height_px=250, pose="sit", face="smile", torso=mix(DIM, MINT, 0.3), z=-3.4, line_px=5.2)
        ghost.style["legs"] = DIM
        ghost.alpha = 0.0
        ghost.place(P(790, 1012))
        self.add(ghost)
        self.play_at(T.word("sea", "ծառի") - 0.05, ReplacementTransform(tree, big, path_arc=-0.8), run_time=0.55,
                     rate_func=rate_functions.ease_in_out_sine, sfx="ding", sfx_when="end")
        self.play(ghost.fade_to(0.6, run_time=0.4), a.face_to("sick", look=(1, 0.2), run_time=0.4),
                  big.animate(rate_func=there_and_back).scale(1.04), run_time=0.4)
        self.deck_bits = [jtag, bub1, bottle, q1, bub2, big, ghost, src]

    # ---------------------------------------------------------------- advice: look at the road ahead
    def advice(self):
        T, dk = self.T, self.deck
        c = close_set(pose="phone", face="sick", skin=SICK_SKIN)
        lamp_set(c["lamp"], 1.0)
        level = ValueTracker(1.0)
        c["lamp"].add_updater(lambda m, dt: lamp_set(m, level.get_value() * (0.75 + 0.25 * np.sin(self.now * 9))))
        self.c = c
        chip_l, chip_r = sense_chip("eye").move_to(P(*CHIP_L)), sense_chip("ear").move_to(P(*CHIP_R))
        ph, cp = c["phone"], c["person"]
        ring = RoundedRectangle(width=ph.width + px(26), height=ph.height + px(26), corner_radius=px(26),
                                stroke_color=TEAL, stroke_width=sw(8), fill_opacity=0).set_z_index(-2.4)
        pin = pin_mark(46)
        hold = {"on": True}

        def stick(dt):
            if hold["on"]:
                ring.move_to(ph)
                pin.move_to(ph.get_corner(UR) + UP * px(4) + RIGHT * px(4))

        stick(0)
        c["rig"].followers.append(stick)
        src = src_line(SRC_ADVICE, y=SRC_Y_CLOSE)

        def swap():
            deck_drop(self, dk, *self.deck_bits)
            close_add(self, c)
            self.add(ring, pin, chip_l, chip_r, src)

        self.cut(T.start("advice") + 0.02, swap, zoom=1.7, settle=1.16, sfx=None, run_out=0.3, run_in=0.4,
                 what="back into the car")
        jit = {"on": True}

        def argue(dt):
            if jit["on"]:
                k = np.sin(self.now * 15)
                chip_l.move_to(P(CHIP_L[0] + 7 * k, CHIP_L[1]))
                chip_r.move_to(P(CHIP_R[0] - 7 * k, CHIP_R[1]))

        c["rig"].followers.append(argue)
        # put the phone in your pocket: it drops out of the hands, its pin pops off
        t_ph = T.word("advice", "Հեռախոսը")
        self.at(t_ph + 0.35, "the phone goes")
        hold["on"] = False
        c["st"]["phone"] = "pocket"
        self.play(ph.animate(rate_func=rate_functions.ease_in_quad).scale(0.5).move_to(cp.body_point(-34, 0.08)).set_opacity(0),
                  FadeOut(ring), pin.animate.shift(UP * px(120) + RIGHT * px(140)).set_opacity(0),
                  cp.pose_to(dict(POSES["stand"], la=0.26, le=-0.5, ra=0.26, re=-0.5), face="worried", look=(0, 0),
                             run_time=0.5), run_time=0.5)
        self.drop(ph, pin)
        # look at the road ahead: the view through the windscreen opens over the panel; the eyes go there
        bend, under = ValueTracker(0.0), ValueTracker(0.0)
        band = windscreen(0.0).set_z_index(3)
        self.play_at(T.word("advice", "առջևի") - 0.15, FadeIn(band, scale=0.8),
                     cp.face_to("flat", look=(0.3, 1.6), run_time=0.45), run_time=0.45)
        band.add_updater(lambda m: m.become(windscreen(bend.get_value(), under.get_value()).set_z_index(3)))
        g = ValueTracker(0.0)
        sight = VGroup(VMobject(), VMobject()).set_z_index(3.5)

        def aim(dt):
            for sx, ln in zip((-1, 1), sight):
                a = cp.head_point(sx * 14, 14)
                bpt = P(540 + 150 * bend.get_value() + sx * 30, BAND[3] - 96)
                redraw(ln, DashedLine(a, a + (bpt - a) * max(g.get_value(), 0.02), dash_length=px(20), stroke_color=TEAL,
                                      stroke_width=sw(8)))

        c["rig"].followers.append(aim)
        aim(0)
        self.add(sight)
        self.play_at(T.word("advice", "ճանապարհին"), g.animate.set_value(1.0), run_time=0.4)
        self.play_at(T.word("advice", "հորիզոնին"), under.animate.set_value(1.0), run_time=0.5)
        # the same bend as before: now the eyes see the swing that the inner ear feels
        lens = EarLens((850, 760), 122, rim=YELLOW)
        lens.disc.set_stroke(width=sw(10))
        t_when = T.word("advice", "Երբ")
        self.play_at(t_when - 0.3, FadeIn(lens, scale=0.6), run_time=0.3)
        c["rig"].followers.append(lens.step)
        t_end = T.word("advice", "սրտխառնոցը")

        def swing(dt):
            u = (self.now - t_when) / (t_end - t_when)
            v = np.sin(TAU * u) * np.sin(PI * u) ** 0.5 if 0 < u < 1 else 0.0
            bend.set_value(-v)
            cp.pose = dict(cp.pose, lean=-0.07 * v, tilt=-0.05 * v)
            lens.flow.set_value(v)

        c["rig"].followers.insert(0, swing)
        new_l = sense_chip("eye", W_MOVING).move_to(P(*CHIP_L))
        self.at(T.word("advice", "տեսնում"), "the eyes' report changes")
        jit["on"] = False
        self.play(FadeOut(chip_l, scale=0.8), FadeIn(new_l, scale=0.8), chip_r.animate.move_to(P(*CHIP_R)), run_time=0.35)
        self.play_at(T.word("advice", "զգում"), pop(new_l, 1.08), pop(chip_r, 1.08), run_time=0.5)
        # the nausea may ease: the reports settle side by side, the alarm dims to half, the green fades by half
        half = mix(SKIN, SICK_SKIN, 0.5)
        self.play_at(T.word("advice", "կարող"), new_l.animate.move_to(P(330, CHIP_L[1])),
                     chip_r.animate.move_to(P(742, CHIP_R[1])), level.animate.set_value(0.5),
                     cp.skin_to(half, run_time=0.7), cp.face_to("flat", look=(0.3, 1.6), run_time=0.7), run_time=0.7)
        # though it does not help everyone: «կարող է օգնել»; a second passenger who stays as green as before
        may = chip(W_MAY_HELP, MINT, INK, size=38, weight=900, line=INK, pad=(20, 12)).rotate(-4 * DEGREES).move_to(P(768, 600))
        other = Person(height_px=660, legs=False, pose="mouth", face="sick", skin=SICK_SKIN, z=-4.2, line_px=3.2)
        other.alpha = 0.0
        other.place(P(196, 1250))
        self.add(other)
        c["rig"].add_person(other)
        self.play_at(T.word("advice", "ոչ") - 0.1, FadeIn(may, shift=DOWN * px(40), scale=1.5),
                     other.fade_to(0.55, run_time=0.5), run_time=0.5)
        self.advice_bits = [new_l, chip_r, src, band, sight, lens, may, other]

    # ---------------------------------------------------------------- the pointer to the long video
    def long_pointer(self):
        """v2: the line now says the cake was eaten as a child, the disgust is for all cakes, and there is room for
        something sweet even when we are full. Card 1: a child in a party hat eats the cake that had gone off; the
        calendar runs, the child grows up and turns away from three different cakes. Card 2: the gauge in the belly
        is at the brim and the gata still gets in."""
        T, c = self.T, self.c
        w = wide_set()
        wp = w["person"]
        w["st"]["phone"] = False
        wp.pose = dict(POSES["stand"], la=0.26, le=-0.5, ra=0.26, re=-0.5)
        wp.face = dict(FACES["flat"])
        wp.look = np.array([1.0, 0.3])
        wp.skin = mix(SKIN, SICK_SKIN, 0.35)
        self.wide = w

        def swap():
            self.advice_bits[3].clear_updaters()
            close_drop(self, c, *self.advice_bits)
            wide_add(self, w, lake=True)
            self.drop(w["phone"])

        self.cut(T.start("long_pointer") + 0.02, swap, zoom=0.5, settle=0.84, sfx=None, what="out to the road")
        Z = 10
        frame = (110, 404, 970, 900)

        def card_bg():
            return rrect(*frame, PANEL, INK, radius_px=40).set_z_index(Z)

        # card 1 (one possible case): a child at a party and a cake that had gone off
        c1 = card_bg()
        ex = tag(W_EXAMPLE, size=28).move_to(P(196, 448))
        for sub in ex.family_members_with_points():
            sub.set_z_index(Z + 2)
        eater = Head(150, hair=INK, style="bob", face="smile", look=(1, -0.3)).move_to(P(310, 716)).set_z_index(Z + 1)
        hat = party_hat(92).rotate(-0.16).set_z_index(Z + 1.5)
        hat.move_to(eater.get_top() + UP * px(26) + RIGHT * px(10))
        cake = cake_slice(170).move_to(P(640, 720)).set_z_index(Z + 1)
        smell = stink(96).move_to(P(640, 588)).set_z_index(Z + 1)
        g1 = VGroup(c1, ex, cake, smell, hat)
        self.play_at(T.word("long_pointer", "երեխա") - 0.15, FadeIn(g1, shift=LEFT * px(160)),
                     FadeIn(eater, shift=LEFT * px(160)), run_time=0.35)
        self.play(Wiggle(smell, scale_value=1.15, rotation_angle=0.02 * TAU, n_wiggles=3), run_time=0.4)
        bite_at = eater.get_center() + DOWN * px(24) + RIGHT * px(30)
        self.play_at(T.word("long_pointer", "կերած") - 0.1, cake.animate.scale(0.36).move_to(bite_at), FadeOut(smell),
                     eater.face_to("talk", look=(0.6, -0.6), run_time=0.3), run_time=0.3)
        self.play_at(T.word("long_pointer", "փչացած"), FadeOut(cake, scale=0.3),
                     eater.skin_to(SICK_SKIN, face="sick", run_time=0.35), run_time=0.35)
        # a long time: the calendar runs, the hat goes, the child grows up
        cal = calendar_m(120).move_to(P(700, 560)).set_z_index(Z + 1)
        self.play_at(T.word("long_pointer", "երկար") - 0.1, FadeIn(cal, scale=0.5), FadeOut(hat, shift=UP * px(50)),
                     eater.skin_to(SKIN, face="flat", look=(1, 0), run_time=0.2), run_time=0.2)
        for _ in range(3):
            leaf = cal[2].copy().set_z_index(Z + 2)
            self.add(leaf)
            self.play(leaf.animate(rate_func=rate_functions.ease_in_quad).stretch(0.05, 1, about_edge=UP).set_opacity(0.3),
                      eater.animate(rate_func=linear).scale(1.4 ** (1 / 3), about_edge=DOWN), run_time=0.2)
            self.remove(leaf)
        # and now every cake is one too many: three different ones, and the grown-up leans away from all of them
        offers = VGroup()
        for x, top in ((566, PINK), (716, mix(SKIN, INK, 0.5)), (866, PANEL)):
            slice_ = cake_slice(128, top=top).move_to(P(x + 330, 736))
            plate = Ellipse(width=px(152), height=px(26), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                            stroke_width=sw(5)).move_to(slice_.get_bottom() + DOWN * px(6))
            offers.add(VGroup(plate, slice_))
        offers.set_z_index(Z + 1)
        for o in offers:
            o[0].set_z_index(Z + 0.9)
        self.play_at(T.word("long_pointer", "զզվել") - 0.1, FadeOut(cal),
                     LaggedStart(*[o.animate(rate_func=rate_functions.ease_out_cubic).shift(LEFT * px(330)) for o in offers],
                                 lag_ratio=0.25), run_time=0.5)
        self.play_at(T.word("long_pointer", "բոլոր") - 0.05,
                     eater.skin_to(mix(SKIN, SICK_SKIN, 0.6), face="sick", look=(-1, 0.2), run_time=0.3), run_time=0.3)
        self.play(eater.animate.shift(LEFT * px(56)).rotate(0.16), run_time=0.3)
        self.play_at(T.word("long_pointer", "տորթերից") + 0.1, LaggedStart(*[pop(o, 1.12) for o in offers], lag_ratio=0.3),
                     run_time=0.5)
        mini1 = VGroup(c1, ex, offers, eater)
        # card 2: a full belly, and the gata that is squeezed in all the same
        c2 = card_bg().set_z_index(Z + 4)
        belly = belly_m(176, 1.0).move_to(P(450, 690)).set_z_index(Z + 5)
        gata = gata_slice(190).move_to(P(760, 500)).set_z_index(Z + 5.5)  # (tip down: tip up it read as a party hat)
        t2 = T.word("long_pointer", "քաղցրի")
        self.play_at(t2 - 0.3, mini1.animate.scale(0.42).move_to(P(290, 290)),
                     FadeIn(VGroup(c2, belly), shift=LEFT * px(160)), run_time=0.35)
        self.play(FadeIn(gata, shift=DOWN * px(60)), belly[3].animate(rate_func=there_and_back).set_fill(mix(TEAL, PANEL, 0.3)),
                  run_time=0.4)
        self.play_at(T.word("long_pointer", "հաճախ"), gata.animate(rate_func=rate_functions.ease_in_out_sine).move_to(
            belly[0][2].get_top() + UP * px(70)), run_time=0.45)
        self.play(belly.animate(rate_func=there_and_back).scale(1.06), gata.animate.shift(DOWN * px(92)), run_time=0.4)
        # even when we are full: the gauge is at the brim
        self.play_at(T.word("long_pointer", "կուշտ") - 0.05, pop(VGroup(belly[2], belly[3]), 1.16), run_time=0.5)
        mini2 = VGroup(c2, belly, gata)
        # see the long video
        pill = play_pill(W_PILL, W_PILL_SUB, center=(540, 690))
        self.play_at(T.word("long_pointer", "տե՛ս") - 0.1, mini2.animate.scale(0.42).move_to(P(790, 290)), run_time=0.35)
        self.play(FadeIn(pill[0], scale=0.5), run_time=0.35, rate_func=rate_functions.ease_out_back)
        self.play(FadeIn(pill[1], shift=UP * px(16)), run_time=0.3)
        hold = T.start("takeaway") - 0.05 - self.now
        if hold > 0.4:
            self.play(pill[0].animate(rate_func=there_and_back).scale(1.045), run_time=hold)
        self.pointer_bits = [mini1, mini2, pill]

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T, w = self.T, self.wide
        wp = w["person"]
        m1, m2, pill = self.pointer_bits
        self.play_at(T.start("takeaway") + 0.03, pill.animate.shift(RIGHT * px(700) + UP * px(420)).set_opacity(0),
                     FadeOut(m1, shift=UP * px(60)), FadeOut(m2, shift=UP * px(60)), run_time=0.5)
        self.drop(pill)
        self.play_at(T.word("takeaway", "սիրտդ"), wp.skin_to(mix(SKIN, SICK_SKIN, 0.75), run_time=0.5),
                     wp.face_to("sick", look=(1, 0.2), run_time=0.5), run_time=0.5)
        # it does not start in the stomach (which does feel the result): it points up at the head
        st1 = stomach_m(176, pointing=False).move_to(P(806, 660)).set_z_index(4)
        st2 = stomach_m(176, pointing=True).move_to(P(806, 660)).set_z_index(4)
        t_st = T.word("takeaway", "սկիզբը")
        self.play_at(t_st - 0.1, FadeIn(st1, scale=0.3), run_time=0.4, rate_func=rate_functions.ease_out_back)
        head_pt = wp.head_point(40, 6)
        tie = DashedLine(st1.get_center() + UP * px(84) + LEFT * px(136), head_pt, dash_length=px(12), stroke_color=INK,
                         stroke_width=sw(5)).set_z_index(3.8)
        self.play_at(T.word("takeaway", "ստամոքսդ") + 0.1, Transform(st1, st2), Create(tie), run_time=0.5)
        # probably: the eyes and the inner ear argue
        prob = chip(W_PROBABLY, MINT, INK, size=40, weight=900, line=INK, pad=(20, 12)).rotate(4 * DEGREES).move_to(P(186, 470))
        self.play_at(T.word("takeaway", "Հավանաբար") - 0.05, FadeIn(prob, shift=DOWN * px(40), scale=1.5), run_time=0.35)
        eye = VGroup(Circle(radius=px(66), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                     eye_icon(92, INK, PANEL, 5)).move_to(P(386, 512)).set_z_index(4)
        ear = VGroup(Circle(radius=px(66), fill_color=YELLOW, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                     ear_icon(76, PANEL, 8)).move_to(P(600, 512)).set_z_index(4)
        self.play_at(T.word("takeaway", "վիճում") - 0.05, FadeIn(eye, shift=RIGHT * px(60)), FadeIn(ear, shift=LEFT * px(60)),
                     run_time=0.25)

        def clash():
            return (eye.animate(rate_func=there_and_back).shift(RIGHT * px(42)).rotate(-0.12),
                    ear.animate(rate_func=there_and_back).shift(LEFT * px(42)).rotate(0.12))

        self.play(*clash(), run_time=0.3)
        # the line to remember
        end = two_lines(*W_END, size1=66, size2=56, fit=1000)
        self.play_at(T.word("takeaway", "աչքերդ") - 0.1, FadeIn(end[0], shift=DOWN * px(16)), *clash(), run_time=0.35)
        self.play(FadeIn(end[1], scale=0.6), FadeIn(end[2]), run_time=0.4)
        self.play(*clash(), run_time=0.3)
        # back to the first frame for the loop, while Remotion plays the end card over it
        f = self.hook_frame()
        b = f["bubble"]
        b["brain"].alpha = 0.0
        b["brain"].refresh()
        self.add(b["brain"])
        b["brain"].idle()
        self.add(w["phone"])
        w["phone"].set_opacity(0)
        w["st"]["phone"] = True
        self.play_at(T.end_card + 0.2, FadeOut(end), FadeIn(VGroup(f["ttl"], f["hyp"], f["src"])),
                     FadeOut(VGroup(st1, tie, prob, eye, ear)), FadeOut(w["lake"]),
                     FadeIn(VGroup(b["bub"], b["flask"], b["lamp"])), b["brain"].fade_to(1.0, run_time=0.8),
                     wp.skin_to(SKIN, run_time=0.8), wp.pose_to("phone", face="flat", look=(0, -1), run_time=0.8),
                     UpdateFromAlphaFunc(w["phone"], lambda m, a: m.set_opacity(a)), run_time=0.8)

    BEATS = ["hook", "eyes", "ear", "poison", "doubt", "storm", "sea", "advice", "long_pointer", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
