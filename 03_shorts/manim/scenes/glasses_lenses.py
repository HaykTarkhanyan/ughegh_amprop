"""Glasses, contact lenses and age-related long sight (03_shorts/glasses_lenses), drawn on the chalk board
(DECISIONS #60). The first glasses (a rivet spectacle on an old book) and a contact lens on a fingertip; a ray of light
bending in glass, a convex lens gathering rays and a concave one spreading them; the eye as a cross-section whose focus
point slides off the retina when the eye is too long or too short and comes back with a concave or convex lens; plus
glasses that magnify the wearer's eyes; the inner lens rounding up for a near phone and stiffening with age; the word
«հեռատեսություն» split in two; a side-view eye looking through the top and bottom of a fixed bifocal lens, then a
contact lens that turns with the eye (the first soft ones made on a toy construction kit); the three compromise fixes;
the 46 % bar; the closing split. Timed from glasses_lenses/build/timeline.json (DECISIONS #42, #44, #53). Facts and
numbers: glasses_lenses/PLAN.md, FACTS.md.

Colours (one meaning each): chalk white = light rays and drawings; teal = far (the distance zone, the mountain, a
distance-only lens); gold (NEAR) = near (the reading zone, the book); pink = the problem (a focus off the retina, blur,
the stiff lens, a cross); gold highlighter (YELLOW) = titles only; retina green.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py glasses_lenses-try -- uv run manim --disable_caching -o glasses_lenses_try scenes/glasses_lenses.py GlassesLenses
  python lock.py glasses_lenses-preview -- uv run manim --disable_caching -o glasses_lenses_preview scenes/glasses_lenses.py GlassesLenses
Scaffolded by new_scene.py on 2026-12-10.
"""
import math
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

os.environ.setdefault("SHORTS_BG", "chalk")  # this Short's paper (backgrounds.py); SHORTS_BG=... overrides
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Head, Person, POSES  # noqa: E402,F401
from props import phone as phone_prop, bars as bars_prop  # noqa: E402

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
W_HOOK1, W_HOOK2 = "առաջին ակնոցները՝", "տարեցների համար"
SRC_HOOK = "Իտալիա, մոտ 1290 թ. (Giordano da Pisa, 1306)"
SRC_ZOOM = "Davies et al., 2024"
SRC_CONTACT = "Otto Wichterle, 1961"
SRC_TRICKS = "Morgan et al., 2024 (BCLA CLEAR)"
SRC_SURVEY = "Morgan et al., 2024: 21 326 նշանակում, 47 երկիր, 2018-2022"
W_CLOSE1, W_CLOSE2 = "աչքը շարժվում է ակնոցի հետևում,", "իսկ լինզան՝ աչքի հետ"
W_PLUS, W_MINUS = "+ ուռուցիկ", "- գոգավոր"
W_CORNEA, W_LENS, W_RETINA = "եղջերաթաղանթ", "ոսպնյակ", "ցանցաթաղանթ"
W_MYOPIA, W_HYPEROPIA = "կարճատեսություն", "հեռատեսություն"
W_MUSCLE = "մկան"
W_AGE = "տարեկան"
W_PRESBYOPIA = "տարիքային հեռատեսություն"
W_MYTH = "հեռատեսները լինզա կրել չեն կարող"
W_WORD = "հեռատեսություն"
W_SHORT_EYE, W_AGE_KIND = "կարճ աչք", "տարիքային"
W_LONG_EYE = "երկար աչք"
W_FAR, W_NEAR = "հեռու", "մոտ"
W_BARS = ["միայն հեռվի", "բազմաֆոկուս", "մի աչքը՝ մոտ"]  # multifocal: rings and other designs (MOR24)

# ---------------------------------------------------------------- colours of this video
RAY = INK                                  # chalk white: light
GLASS = mix(INK, BG, 0.72)                 # glass fill (used with some transparency)
FAR = TEAL                                 # far / distance
NEAR = mix("#B8891E", INK, 0.38)           # near / reading: the old chalk gold lightened (the final of 11 Dec)
BAD = PINK                                 # the problem
RETINA = mix(MINT, INK, 0.45)
STIFF = mix(PINK, PANEL, 0.35)
P_INK, P_DIM, P_PANEL, P_SKIN = (PAPER_PALETTE[k] for k in ("INK", "DIM", "PANEL", "SKIN"))  # on people
WOODC = "#C8955A"                          # the rivet spectacle's frame (bone and wood); 2.4:1 at #9A6A3A
BAR = "#E2B54A"                            # title highlighter and lit chips: dark text on light gold (white on the
BAR_INK = BG                               # chalk YELLOW measured 2.6-2.9:1, under WCAG's 3:1; contrast_check.py)
LEGS = "#8C97B8"                           # people's trousers: paper ink on the dark board measured 1.3:1
HAIR_BROWN = "#B5824A"                     # dark hair vanished on the board too
GREY_HAIR = "#D9D6D2"

# ---------------------------------------------------------------- the optics of the eye diagram (schematic)
CX, CY, ER = 560.0, 760.0, 250.0           # eyeball centre and half-height (Remotion px)
LENS_IN = 105.0                            # the inner lens sits this far behind the front of the eyeball
P_EYE = 1.0 / (2 * ER - LENS_IN)           # relaxed eye power: a normal eye focuses parallel light on the retina
A_MAX = 0.0007                             # accommodation at full bulge (1/px)
V_NEAR = -0.0007                           # vergence of the near phone (schematic, as if it were further away)
FIX_GAP = 120.0                            # the correcting lens sits this far in front of the eyeball
RAY_H = (-110.0, -45.0, 45.0, 110.0)


def src_pill(text: str, y: float = 1150) -> VGroup:
    """The source line as a small card with a paper icon (spicy_food's format, Hayk's v1 review of this Short R7)."""
    t = label(text, size=26, color=INK, weight=750)
    h = px(30)
    sheet_ = poly([(-11, -15), (5, -15), (11, -9), (11, 15), (-11, 15)], PANEL, TEAL, line_px=3)
    fold = poly([(5, -15), (5, -9), (11, -9)], mix(TEAL, PANEL, 0.5), TEAL, line_px=2)
    lines = VGroup(*[Line(P(-6, -3 + 6 * i), P(6, -3 + 6 * i), stroke_color=TEAL, stroke_width=sw(2.5)) for i in range(3)])
    ic = VGroup(sheet_, fold, lines)
    ic.set(height=h)
    content = VGroup(ic, t).arrange(RIGHT, buff=px(12))
    box = RoundedRectangle(width=content.width + px(40), height=max(content.height, h) + px(18), corner_radius=px(22),
                           fill_color=PANEL, fill_opacity=1, stroke_color=mix(TEAL, PANEL, 0.25), stroke_width=sw(3.5))
    content.move_to(box)
    tab = RoundedRectangle(width=px(10), height=box.height - px(10), corner_radius=px(5), fill_color=TEAL,
                           fill_opacity=1, stroke_width=0).move_to(box.get_left() + RIGHT * px(9))
    return VGroup(box, tab, content).move_to(P(540, y)).set_z_index(Z_TEXT)


def on_chalk(p):
    """Light trousers on a Person (paper ink legs disappear on the dark board); returns it."""
    p.style["legs"] = LEGS
    p.refresh()
    return p


def bar_lines(line1: str, line2: str, **kw) -> VGroup:
    """two_lines with the light gold bar and the second line in dark board colour."""
    t = two_lines(line1, line2, bar=BAR, **kw)
    t[2].set_fill(BAR_INK)
    return t


def eye_geom(st: dict) -> dict:
    a = ER * st["w"]
    xl, xr = CX - a, CX + a
    return dict(a=a, xl=xl, xr=xr, xL=xl + LENS_IN, xE=xl - FIX_GAP)


def bulge_eff(st: dict) -> float:
    return st["bulge"] * (1.0 - 0.85 * st["stiff"])


def fix_power(st: dict) -> float:
    """The correcting lens's power that puts a far object's focus on the retina, times st['fix']."""
    g = eye_geom(st)
    D = g["xr"] - g["xL"]
    V = 1.0 / D - P_EYE
    d = g["xL"] - g["xE"]
    return st["fix"] * V / (1.0 + d * V)


def retina_hit(g: dict, y0: float, u: float) -> tuple[float, float]:
    """Where the line from (xL, CY + y0) with slope u meets the back of the eyeball (ellipse, right half)."""
    a, b = g["a"], ER
    x0 = g["xL"] - CX
    # ((x0 + t)/a)^2 + ((y0 + u t)/b)^2 = 1
    A_ = 1 / a ** 2 + u ** 2 / b ** 2
    B_ = 2 * x0 / a ** 2 + 2 * y0 * u / b ** 2
    C_ = x0 ** 2 / a ** 2 + y0 ** 2 / b ** 2 - 1
    disc = max(0.0, B_ * B_ - 4 * A_ * C_)
    t = (-B_ + math.sqrt(disc)) / (2 * A_)
    return g["xL"] + t, CY + y0 + u * t


def lens_shape(cx: float, cy: float, h: float, power: float, fill=GLASS, line=INK, opacity: float = 0.55,
               line_px: float = 5) -> VMobject:
    """A lens seen from the side: power > 0 convex (thick middle), < 0 concave (thick edges), about -1..1."""
    c = 9 + max(0.0, power) * 30
    e = 9 + max(0.0, -power) * 30
    ys = np.linspace(-h / 2, h / 2, 15)
    half = [e + (c - e) * (1 - (2 * y / h) ** 2) for y in ys]
    right = [P(cx + t, cy + y) for t, y in zip(half, ys)]
    left = [P(cx - t, cy + y) for t, y in zip(half[::-1], ys[::-1])]
    m = VMobject(fill_color=fill, fill_opacity=opacity, stroke_color=line, stroke_width=sw(line_px))
    m.set_points_as_corners(right + left + right[:1])
    m.joint_type = LineJointType.ROUND
    return m


def phone_m(cx: float, cy: float, h: float = 120, sharp: float = 1.0) -> VGroup:
    ph = phone_prop(h)
    ph.move_to(P(cx, cy))
    scr = ph.screen
    rows = VGroup()
    for i in range(4):
        y = scr.get_top()[1] - px(h) * (0.18 + 0.15 * i)
        w = scr.width * (0.7 if i % 2 else 0.85)
        crisp = Line(np.array([scr.get_center()[0] - w / 2, y, 0]), np.array([scr.get_center()[0] + w / 2, y, 0]),
                     stroke_color=INK, stroke_width=sw(h / 40), stroke_opacity=sharp)
        fuzz = Line(crisp.get_start(), crisp.get_end(), stroke_color=DIM, stroke_width=sw(h / 12),
                    stroke_opacity=0.55 * (1 - sharp))
        rows.add(fuzz, crisp)
    return VGroup(ph, rows)


def eye_dia(st: dict) -> VGroup:
    """The eye cross-section with rays, the focus point, the optional correcting lens and the near phone."""
    g = eye_geom(st)
    a, xl, xr, xL, xE = g["a"], g["xl"], g["xr"], g["xL"], g["xE"]
    out = VGroup()
    ea = st["eye_a"]
    if ea <= 0.001:
        return out
    ball = Ellipse(width=px(2 * a), height=px(2 * ER), fill_color=PANEL, fill_opacity=0.55 * ea, stroke_color=INK,
                   stroke_width=sw(6), stroke_opacity=ea).move_to(P(CX, CY))
    cornea = Arc(radius=px(150), start_angle=PI - 0.42, angle=0.84, arc_center=P(xl + 120, CY), stroke_color=INK,
                 stroke_width=sw(6), stroke_opacity=ea)
    ret_pts = [P(CX + a * math.cos(t), CY - ER * math.sin(t)) for t in np.linspace(-0.95, 0.95, 24)]
    retina = VMobject(stroke_color=RETINA, stroke_width=sw(12), stroke_opacity=ea).set_points_smoothly(ret_pts)
    nerve = curve([(xr - 6, CY + 40), (xr + 50, CY + 70), (xr + 95, CY + 120)], RETINA, 16).set_stroke(opacity=ea)
    iris = VGroup(*[Line(P(xL - 16, CY + s * 82), P(xL - 16, CY + s * 150), stroke_color=DIM, stroke_width=sw(14),
                         stroke_opacity=ea) for s in (-1, 1)])
    be = bulge_eff(st)
    lens = Ellipse(width=px(46 + 38 * be), height=px(150), fill_color=mix(GLASS, STIFF, st["stiff"]),
                   fill_opacity=0.8 * ea, stroke_color=INK, stroke_width=sw(5), stroke_opacity=ea).move_to(P(xL, CY))
    hatch = VGroup()
    if st["stiff"] > 0.02:
        for i in range(-2, 3):
            y = CY + i * 26
            hatch.add(Line(P(xL - 14, y + 10), P(xL + 14, y - 10), stroke_color=BAD, stroke_width=sw(4),
                           stroke_opacity=st["stiff"] * ea))
    musc = VGroup()
    for s in (-1, 1):
        m = Ellipse(width=px(44 * (1 + 0.35 * st["muscle"])), height=px(40 * (1 + 0.35 * st["muscle"])),
                    fill_color=DIM, fill_opacity=0.9 * ea, stroke_color=INK, stroke_width=sw(4), stroke_opacity=ea)
        m.move_to(P(xL, CY + s * (182 - 6 * st["muscle"])))
        zon = Line(P(xL, CY + s * 76), P(xL, CY + s * (160 - 6 * st["muscle"])), stroke_color=INK, stroke_width=sw(2.5),
                   stroke_opacity=0.7 * ea)
        musc.add(zon, m)
    out.add(ball, retina, nerve, cornea, musc, iris, lens, hatch)
    ru = st.get("ruler", 0.0) * ea
    if ru > 0.01:
        ghost = DashedVMobject(Ellipse(width=px(2 * ER), height=px(2 * ER), stroke_color=DIM, stroke_width=sw(4)).move_to(
            P(CX, CY)), num_dashes=60, dashed_ratio=0.55).set_stroke(opacity=0.9 * ru)
        yr = CY + ER + 48
        arrow = DoubleArrow(P(xl, yr), P(xr, yr), buff=0, stroke_color=INK, stroke_width=sw(5),
                            tip_length=px(22), max_tip_length_to_length_ratio=0.1)
        arrow.set_opacity(ru)
        word = W_LONG_EYE if st["w"] > 1.02 else (W_SHORT_EYE if st["w"] < 0.98 else "")
        out.add(ghost, arrow)
        if word:
            out.add(lab(word, 44, INK, 850).move_to(P(CX, yr + 46)).set_opacity(ru))
    # ---- rays (paraxial trace through the correcting lens and the eye)
    Pc = fix_power(st)
    near = st["near"]
    A = be * A_MAX
    ra = st["rays_a"] * ea
    hits, xF = [], None
    rays = VGroup()
    for h in RAY_H:
        if near > 0.5:
            # from the phone to the lens (drawn geometry), then the schematic vergence behind the lens
            hL = h * 0.8
            seg1 = [P(150, CY), P(xL, CY + hL)]
            V_in = V_NEAR * near
            u_after = -hL * V_in - hL * (P_EYE + A)  # incoming slope -h*V (diverging), then the lens bends it
        else:
            if st["fix_a"] > 0.01 and abs(Pc) > 1e-9:
                u1 = -h * Pc
                hL = h + u1 * (xL - xE)
                seg1 = [P(40, CY + h), P(xE, CY + h), P(xL, CY + hL)]
                u_after = u1 - hL * (P_EYE + A)
            else:
                hL = h
                seg1 = [P(40, CY + h), P(xL, CY + h)]
                u_after = -hL * (P_EYE + A)
        xF = xL - hL / u_after if abs(u_after) > 1e-9 else 1e5
        xh, yh = retina_hit(g, hL, u_after)
        hits.append(yh)
        line = VMobject(stroke_color=RAY, stroke_width=sw(4.5), stroke_opacity=0.95 * ra)
        line.set_points_as_corners(seg1 + [P(xh, yh)])
        line.joint_type = LineJointType.ROUND
        rays.add(line)
        if xF > xr + 8 and xF < 1060:
            ext = DashedLine(P(xh, yh), P(xF, CY), dash_length=px(14), stroke_color=BAD, stroke_width=sw(3.5),
                             stroke_opacity=0.8 * ra)
            rays.add(ext)
    out.add(rays)
    # ---- the focus: a sharp dot on the retina, or a pink blur on the retina and a pink focus point
    sharp = xF is not None and abs(xF - xr) < 12
    if ra > 0.01:
        if sharp:
            out.add(Circle(radius=px(20), fill_color=INK, fill_opacity=0.25 * ra, stroke_width=0).move_to(P(xr, CY)),
                    dot(10, INK).set_opacity(ra).move_to(P(xr, CY)))
        else:
            lo, hi = min(hits), max(hits)
            if hi - lo < 8:
                lo, hi = CY - 4, CY + 4
            band = VMobject(stroke_color=BAD, stroke_width=sw(14), stroke_opacity=ra)
            ts = np.linspace(math.asin(max(-1.0, min(1.0, (CY - lo) / ER))), math.asin(max(-1.0, min(1.0, (CY - hi) / ER))), 8)
            band.set_points_smoothly([P(CX + a * math.cos(t), CY - ER * math.sin(t)) for t in ts])
            out.add(band)
            if xF is not None and xF < 1060:
                out.add(dot(10, BAD).set_opacity(ra).move_to(P(xF, CY)))
    # ---- the correcting lens in front of the eye
    if st["fix_a"] > 0.01:
        out.add(lens_shape(xE, CY, 330, 1.0 if Pc > 0 else -1.0, opacity=0.5 * st["fix_a"]).set_stroke(
            opacity=st["fix_a"]))
    if near > 0.01:
        out.add(phone_m(110, CY, 130).set_opacity(near))
    return out


# ---------------------------------------------------------------- the side-view eye (glasses, contact lens, tricks)
def side_eye(cx: float, cy: float, r: float, ang: float, lens: str = "none", alpha: float = 1.0,
             lens_dy: float = 0.0) -> VGroup:
    """The eye cross-section of the lens beat, small and turned to look along `ang` (radians, 0 = to the right,
    positive = up): cornea in front, iris, inner lens, retina at the back. lens='contact': a shell on the cornea that
    turns with the eye."""
    c = P(cx, cy)
    d = np.array([math.cos(ang), math.sin(ang), 0.0])
    n = np.array([-math.sin(ang), math.cos(ang), 0.0])
    ball = Circle(radius=px(r), fill_color=PANEL, fill_opacity=0.55 * alpha, stroke_color=INK, stroke_width=sw(6),
                  stroke_opacity=alpha).move_to(c)
    retina = Arc(radius=px(r), start_angle=ang + PI - 0.95, angle=1.9, arc_center=c, stroke_color=RETINA,
                 stroke_width=sw(11), stroke_opacity=alpha)
    nerve = Line(c - d * px(r * 0.98) - n * px(r * 0.12), c - d * px(r * 1.32) - n * px(r * 0.3), stroke_color=RETINA,
                 stroke_width=sw(14), stroke_opacity=alpha)
    cornea = Arc(radius=px(r * 0.44), start_angle=ang - 0.95, angle=1.9, arc_center=c + d * px(r * 0.66),
                 stroke_color=INK, stroke_width=sw(6), stroke_opacity=alpha)
    iris = VGroup(*[Line(c + d * px(r * 0.74) + n * px(s_ * r * 0.2), c + d * px(r * 0.74) + n * px(s_ * r * 0.5),
                         stroke_color=DIM, stroke_width=sw(12), stroke_opacity=alpha) for s_ in (-1, 1)])
    inner = Ellipse(width=px(r * 0.26), height=px(r * 0.56), fill_color=GLASS, fill_opacity=0.8 * alpha,
                    stroke_color=INK, stroke_width=sw(4), stroke_opacity=alpha).rotate(ang).move_to(c + d * px(r * 0.6))
    g = VGroup(ball, nerve, retina, inner, iris, cornea)
    if lens == "contact":
        g.add(Arc(radius=px(r * 0.5), start_angle=ang - 0.98, angle=1.96, arc_center=c + d * px(r * 0.66),
                  stroke_color=FAR, stroke_width=sw(10), stroke_opacity=alpha))
    return g


def gaze_line(cx: float, cy: float, r: float, ang: float, length: float, color=INK, alpha: float = 1.0) -> VMobject:
    d = np.array([math.cos(ang), math.sin(ang), 0.0])
    a = P(cx, cy) + d * px(r * 1.18)
    b = P(cx, cy) + d * px(length)
    return DashedLine(a, b, dash_length=px(18), stroke_color=color, stroke_width=sw(4), stroke_opacity=alpha)


def mountain_m(cx: float, cy: float, h: float = 150, sharp: float = 1.0) -> VGroup:
    body = poly([(cx - h * 0.75, cy + h / 2), (cx, cy - h / 2), (cx + h * 0.75, cy + h / 2)], FAR, INK, 5)
    cap = poly([(cx - h * 0.22, cy - h * 0.2), (cx, cy - h / 2), (cx + h * 0.22, cy - h * 0.2),
                (cx + h * 0.08, cy - h * 0.12), (cx, cy - h * 0.22), (cx - h * 0.1, cy - h * 0.1)], INK, None)
    g = VGroup(body, cap)
    return blurred(g, sharp)


def openbook_m(cx: float, cy: float, w: float = 200, sharp: float = 1.0, color=NEAR) -> VGroup:
    h = w * 0.62
    left = poly([(cx - w / 2, cy - h / 2 + 10), (cx, cy - h / 2), (cx, cy + h / 2), (cx - w / 2, cy + h / 2 + 10)],
                PANEL, INK, 4)
    right = poly([(cx, cy - h / 2), (cx + w / 2, cy - h / 2 + 10), (cx + w / 2, cy + h / 2 + 10), (cx, cy + h / 2)],
                 PANEL, INK, 4)
    cover = poly([(cx - w / 2 - 8, cy + h / 2 + 4), (cx, cy + h / 2 - 6), (cx + w / 2 + 8, cy + h / 2 + 4),
                  (cx + w / 2 + 8, cy + h / 2 + 18), (cx, cy + h / 2 + 8), (cx - w / 2 - 8, cy + h / 2 + 18)], color, INK, 4)
    rows = VGroup()
    for side in (-1, 1):
        for i in range(4):
            y = cy - h / 2 + 28 + i * (h - 50) / 4
            x0, x1 = (cx - w / 2 + 16, cx - 14) if side < 0 else (cx + 14, cx + w / 2 - 16)
            rows.add(Line(P(x0, y), P(x1 - (18 if i % 2 else 0), y), stroke_color=INK, stroke_width=sw(3.5)))
    return blurred(VGroup(cover, left, right, rows), sharp)


def blurred(g: VGroup, sharp: float) -> VGroup:
    """sharp = 1: the drawing as is; lower: faded with two offset ghost copies (out of focus)."""
    if sharp >= 0.999:
        return g
    out = VGroup()
    k = 1 - sharp
    for dx in (-1, 1):
        ghost = g.copy().shift(RIGHT * px(9 * dx * k) + UP * px(4 * dx * k))
        ghost.set_opacity(0.35 * k)
        out.add(ghost)
    g.set_opacity(0.45 + 0.55 * sharp)
    out.add(g)
    return out


def _rr_points(cx: float, cy: float, w: float, h: float, r: float, n: int = 6) -> list:
    """Corner points of a rounded rectangle (Remotion px), clockwise from the top left, each corner as n points."""
    pts = []
    for (ox, oy, a0) in ((cx - w / 2 + r, cy - h / 2 + r, PI), (cx + w / 2 - r, cy - h / 2 + r, 1.5 * PI),
                         (cx + w / 2 - r, cy + h / 2 - r, 0.0), (cx - w / 2 + r, cy + h / 2 - r, 0.5 * PI)):
        for i in range(n + 1):
            a = a0 + (PI / 2) * i / n
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


def _clip_y(pts: list, mid: float, keep_above: bool) -> list:
    """Sutherland-Hodgman clip of a polygon by the line y = mid (keep_above: keep y <= mid, the upper part)."""
    def inside(q):
        return q[1] <= mid if keep_above else q[1] >= mid
    out = []
    for i, cur in enumerate(pts):
        prev = pts[i - 1]
        if inside(cur):
            if not inside(prev):
                t = (mid - prev[1]) / (cur[1] - prev[1])
                out.append((prev[0] + t * (cur[0] - prev[0]), mid))
            out.append(cur)
        elif inside(prev):
            t = (mid - prev[1]) / (cur[1] - prev[1])
            out.append((prev[0] + t * (cur[0] - prev[0]), mid))
    return out


def glasses_front(cx: float, cy: float, split: float = 0.0, far: float = 0.0, near: float = 0.0) -> VGroup:
    """A pair of glasses seen from the front. split 0: reading glasses (both lenses near-gold); 1: each lens has a
    teal top part (far) and a gold bottom part (near). far / near: a small mountain in the top parts, text lines in
    the bottom parts (what each part is for)."""
    W, H, R = 300.0, 200.0, 46.0
    g = VGroup()
    for sx in (-1, 1):
        lx = cx + sx * 180
        pts = _rr_points(lx, cy, W, H, R)
        mid = cy + 10
        top = poly(_clip_y(pts, mid, True), mix(NEAR, FAR, split), None, opacity=0.6)
        bot = poly(_clip_y(pts, mid, False), NEAR, None, opacity=0.6)
        rim = poly(pts, None, INK, 9)
        div = Line(P(lx - W / 2 + 4, mid), P(lx + W / 2 - 4, mid), stroke_color=INK, stroke_width=sw(5),
                   stroke_opacity=split)
        mtn = mountain_m(lx, cy - 45, 70).set_opacity(far)
        rows = VGroup(*[Line(P(lx - 70, cy + 40 + i * 18), P(lx + 70 - (30 if i % 2 else 0), cy + 40 + i * 18),
                             stroke_color=INK, stroke_width=sw(5), stroke_opacity=near) for i in range(3)])
        temple = Line(P(lx + sx * W / 2, cy - H / 2 + 34), P(lx + sx * (W / 2 + 34), cy - H / 2 + 10),
                      stroke_color=INK, stroke_width=sw(9))
        g.add(top, bot, mtn, rows, div, rim, temple)
    g.add(ArcBetweenPoints(P(cx - 30, cy - 50), P(cx + 30, cy - 50), angle=-1.3, stroke_color=INK, stroke_width=sw(9)))
    return g


def bifocal_m(x: float, y0: float, y1: float, kind: str = "bifocal", alpha: float = 1.0) -> VGroup:
    """A spectacle lens seen from the side: top half FAR, bottom half NEAR (kind='reading': all NEAR)."""
    mid = (y0 + y1) / 2
    w = 34
    if kind == "reading":
        parts = [rrect(x - w / 2, y0, x + w / 2, y1, NEAR, INK, 5, 14, 0.75 * alpha)]
    else:
        parts = [rrect(x - w / 2, y0, x + w / 2, mid, FAR, INK, 5, 14, 0.75 * alpha),
                 rrect(x - w / 2, mid, x + w / 2, y1, NEAR, INK, 5, 14, 0.75 * alpha)]
    g = VGroup(*parts)
    g.set_stroke(opacity=alpha)
    return g


def rivet_specs(cx: float, cy: float, r: float = 70, color=WOODC, line=INK) -> VGroup:
    """The medieval rivet spectacle: two round lenses on handles joined by a rivet below them."""
    g = VGroup()
    for s in (-1, 1):
        c = (cx + s * r * 1.12, cy)
        glass = Circle(radius=px(r), fill_color=GLASS, fill_opacity=0.35, stroke_color=color, stroke_width=sw(16)).move_to(P(*c))
        rim = Circle(radius=px(r + 9), stroke_color=line, stroke_width=sw(3.5)).move_to(P(*c))
        shine = Arc(radius=px(r * 0.62), start_angle=1.9, angle=0.9, arc_center=P(*c), stroke_color=INK,
                    stroke_width=sw(5), stroke_opacity=0.8)
        a0 = c[0] - s * r * 0.55, c[1] + r * 0.88
        handle = Line(P(*a0), P(cx, cy + r * 2.15), stroke_color=color, stroke_width=sw(15))
        g.add(handle, glass, rim, shine)
    g.add(dot(11, INK).move_to(P(cx, cy + r * 2.15)))
    return g


def contact_finger(cx: float, cy: float, s: float = 1.0) -> VGroup:
    """A fingertip from the bottom right holding a contact lens up."""
    finger = poly([(cx - 46 * s, cy + 10 * s), (cx - 40 * s, cy - 30 * s), (cx, cy - 52 * s), (cx + 40 * s, cy - 30 * s),
                   (cx + 50 * s, cy + 10 * s), (cx + 120 * s, cy + 330 * s), (cx + 20 * s, cy + 360 * s)], P_SKIN,
                  P_INK, 5, radius_px=26)
    nail = poly([(cx - 22 * s, cy - 6 * s), (cx - 18 * s, cy - 30 * s), (cx + 18 * s, cy - 30 * s), (cx + 24 * s, cy - 6 * s),
                 (cx, cy + 4 * s)], mix(P_SKIN, PAPER_PALETTE["PANEL"], 0.5), P_INK, 3, radius_px=10)
    dome = Arc(radius=px(78 * s), start_angle=0.35, angle=PI - 0.7, arc_center=P(cx, cy - 2 * s),
               stroke_color=FAR, stroke_width=sw(9))
    fill = Ellipse(width=px(140 * s), height=px(54 * s), fill_color=GLASS, fill_opacity=0.35, stroke_width=0).move_to(
        P(cx, cy - 52 * s))
    shine = Arc(radius=px(54 * s), start_angle=1.9, angle=0.7, arc_center=P(cx, cy - 6 * s), stroke_color=INK,
                stroke_width=sw(5))
    return VGroup(finger, nail, fill, dome, shine)


def contact_eye(cx: float, cy: float, r: float) -> VGroup:
    """A big eye, front view, wearing a contact lens: the teal lens edge around the iris and a shine on it."""
    e = front_eye(cx, cy, r, FAR)
    shine = Arc(radius=px(r * 0.56), start_angle=1.75, angle=0.85, arc_center=P(cx, cy), stroke_color=INK,
                stroke_width=sw(6))
    lid = ArcBetweenPoints(P(cx - r * 1.15, cy - r * 0.2), P(cx + r * 1.15, cy - r * 0.2), angle=-0.9,
                           stroke_color=INK, stroke_width=sw(6))
    lashes = VGroup(*[Line(P(cx + r * dx, cy - r * 0.62 + abs(dx) * r * 0.25),
                           P(cx + r * dx * 1.12, cy - r * 0.8 + abs(dx) * r * 0.3), stroke_color=INK,
                           stroke_width=sw(5)) for dx in (-0.7, -0.35, 0.0, 0.35, 0.7)])
    return VGroup(e, shine, lid, lashes)


def reading_glasses_icon(cx: float, cy: float, s: float = 1.0) -> VGroup:
    g = VGroup()
    for sx in (-1, 1):
        g.add(RoundedRectangle(width=px(90 * s), height=px(58 * s), corner_radius=px(22 * s), fill_color=GLASS,
                               fill_opacity=0.35, stroke_color=NEAR, stroke_width=sw(9 * s)).move_to(P(cx + sx * 56 * s, cy)))
    g.add(ArcBetweenPoints(P(cx - 12 * s, cy - 8 * s), P(cx + 12 * s, cy - 8 * s), angle=-1.2, stroke_color=NEAR,
                           stroke_width=sw(8 * s)))
    return g


def cube_m(cx: float, cy: float, s: float, flat: float = 0.0) -> VGroup:
    """A wireframe cube that flattens into a square as flat goes 0 -> 1 (depth lost)."""
    d = s * 0.42 * (1 - flat)
    f = [(cx - s / 2, cy - s / 2), (cx + s / 2, cy - s / 2), (cx + s / 2, cy + s / 2), (cx - s / 2, cy + s / 2)]
    b = [(x + d, y - d) for x, y in f]
    col = mix(INK, BAD, flat)
    g = VGroup(poly(f, None, col, 5), poly(b, None, col, 5))
    for p_, q_ in zip(f, b):
        g.add(Line(P(*p_), P(*q_), stroke_color=col, stroke_width=sw(5)))
    return g


def ring_lens(cx: float, cy: float, r: float, n: int = 5, alpha: float = 1.0) -> VGroup:
    g = VGroup()
    for i in range(n, 0, -1):
        rr = r * i / n
        col = FAR if i % 2 else NEAR
        g.add(Circle(radius=px(rr), fill_color=col, fill_opacity=0.8 * alpha, stroke_color=INK, stroke_width=sw(3),
                     stroke_opacity=alpha).move_to(P(cx, cy)))
    g.add(Circle(radius=px(r), stroke_color=INK, stroke_width=sw(6), stroke_opacity=alpha).move_to(P(cx, cy)))
    return g


def front_eye(cx: float, cy: float, r: float, ring=None) -> VGroup:
    white = Ellipse(width=px(2.2 * r), height=px(1.3 * r), fill_color=INK, fill_opacity=0.92, stroke_color=INK,
                    stroke_width=sw(5)).move_to(P(cx, cy))
    iris = Circle(radius=px(r * 0.48), fill_color=mix(TEAL, PANEL, 0.4), fill_opacity=1, stroke_color=P_INK,
                  stroke_width=sw(4)).move_to(P(cx, cy))
    pupil = dot(r * 0.22, P_INK).move_to(P(cx, cy))
    shine = dot(r * 0.08, INK).move_to(P(cx + r * 0.14, cy - r * 0.14))
    g = VGroup(white, iris, pupil, shine)
    if ring is not None:
        g.add(Circle(radius=px(r * 0.66), stroke_color=ring, stroke_width=sw(9)).move_to(P(cx, cy)))
    return g


def lamp_m(cx: float, cy: float, halo: float = 0.0) -> VGroup:
    sky = rrect(cx - 170, cy - 130, cx + 170, cy + 130, mix(PANEL, BG, 0.5), INK, 4, 24)
    post = Line(P(cx, cy + 120), P(cx, cy - 70), stroke_color=DIM, stroke_width=sw(10))
    head = poly([(cx - 36, cy - 70), (cx + 36, cy - 70), (cx + 22, cy - 98), (cx - 22, cy - 98)], DIM, INK, 4)
    bulb = dot(16, NEAR).move_to(P(cx, cy - 60))
    rings = VGroup(*[Circle(radius=px(26 + 26 * i * halo), stroke_color=NEAR if i % 2 else BAD,
                            stroke_width=sw(7), stroke_opacity=max(0.0, halo * (0.9 - 0.2 * i))).move_to(P(cx, cy - 60))
                     for i in range(1, 4)])
    return VGroup(sky, post, head, rings, bulb)


def kit_rig(cx: float, cy: float, spin: float = 0.0, built: float = 1.0, s: float = 1.0) -> VGroup:
    """The home-made lens machine: perforated construction-kit strips, a bicycle dynamo wheel, a spinning mould.
    built 0..1 reveals the pieces one by one; s scales the whole machine about its centre."""
    metal = mix(DIM, PANEL, 0.25)
    pieces = []
    strips = [(cx - 230, cy + 80, cx + 230, cy + 108), (cx - 210, cy - 140, cx - 182, cy + 108),
              (cx + 182, cy - 140, cx + 210, cy + 108), (cx - 210, cy - 140, cx + 210, cy - 112)]
    for x0, y0, x1, y1 in strips:
        g = VGroup(rrect(x0, y0, x1, y1, metal, INK, 4, 8))
        horiz = (x1 - x0) > (y1 - y0)
        n = int(((x1 - x0) if horiz else (y1 - y0)) // 34)
        for i in range(n):
            hx = x0 + 17 + i * 34 if horiz else (x0 + x1) / 2
            hy = (y0 + y1) / 2 if horiz else y0 + 17 + i * 34
            g.add(dot(5, BG).move_to(P(hx, hy)))
        pieces.append(g)
    wheel = VGroup(Circle(radius=px(64), stroke_color=INK, stroke_width=sw(7)).move_to(P(cx + 120, cy + 10)))
    for i in range(6):
        t = spin + i * PI / 3
        wheel.add(Line(P(cx + 120, cy + 10), P(cx + 120 + 60 * math.cos(t), cy + 10 - 60 * math.sin(t)),
                       stroke_color=INK, stroke_width=sw(3)))
    dynamo = VGroup(rrect(cx + 40, cy - 70, cx + 90, cy - 20, NEAR, INK, 4, 10),
                    curve([(cx + 65, cy - 70), (cx + 20, cy - 110), (cx - 40, cy - 80)], INK, 3))
    mould = VGroup(poly([(cx - 90, cy - 30), (cx - 10, cy - 30), (cx - 24, cy + 20), (cx - 76, cy + 20)], metal, INK, 4),
                   Line(P(cx - 50, cy + 20), P(cx - 50, cy + 80), stroke_color=INK, stroke_width=sw(6)))
    whirl = VGroup(*[Arc(radius=px(46 + 12 * i), start_angle=spin * 2 + i, angle=1.4, arc_center=P(cx - 50, cy - 40),
                         stroke_color=INK, stroke_width=sw(3), stroke_opacity=0.6 if spin > 0 else 0)
                     for i in range(2)])
    pieces += [wheel, dynamo, VGroup(mould, whirl)]
    k = built * len(pieces)
    out = VGroup()
    for i, pc in enumerate(pieces):
        a = max(0.0, min(1.0, k - i))
        if a > 0.01:
            out.add(pc.set_opacity(a) if a < 0.999 else pc)
    if s != 1.0:
        out.scale(s, about_point=P(cx, cy))
    return out


# ---------------------------------------------------------------- per-frame drawings without become()
def live_redraw(fn) -> VGroup:
    """Like always_redraw, but the new drawing replaces the old one instead of become(): these drawings add and drop
    parts (a gaze line, a correcting lens, blur copies), and become() mis-styles a family whose size changes
    (_learnings/2026-12-09-0958_become_needs_constant_structure.md; here the mountain vanished while the gaze line
    was on)."""
    box = VGroup(fn())

    def upd(m):
        m.remove(*m.submobjects)
        m.add(fn())

    box.add_updater(upd)
    return box


# ---------------------------------------------------------------- people with glasses, books and phones
class Reader(Person):
    """A Person with glasses on the face and a book or phone in the viewer's-right hand."""

    def __init__(self, *a, specs: str | None = None, held: str | None = None, **kw):
        super().__init__(*a, **kw)
        self.specs, self.specs_a = specs, 1.0 if specs else 0.0
        self.held, self.sharp, self.lens_a, self.held_dx = held, 1.0, 0.0, 0.0
        self.over.append(Reader._extras)
        self.refresh()

    def set_attr(self, **kw) -> UpdateFromAlphaFunc:
        start = {k: getattr(self, k) for k in kw}

        def upd(m, t):
            for k, v in kw.items():
                setattr(m, k, start[k] + (v - start[k]) * t)
            m.refresh()

        return UpdateFromAlphaFunc(self, upd, rate_func=rate_functions.ease_in_out_sine)

    @staticmethod
    def _extras(p, j) -> VGroup:
        k = p.k
        Q = p._P
        out = VGroup()
        ha = j["head_axis"]
        hp = np.array([ha[1], -ha[0]])
        hc = j["head"] - ha * 9.0 * p.pose.get("nod", 0.0)
        eyes = [hc + hp * (sx * 14) + ha * 3 for sx in (-1, 1)]
        # held thing at the viewer's-right hand
        if getattr(p, "held", None):
            hand = j["r_hand"] + np.array([p.held_dx, 0.0])
            sharp = p.sharp
            if p.held == "book":
                w, h = 80.0, 50.0
                c = hand + np.array([0.0, 26.0])
                pages = VGroup(*[Polygon(Q(c + np.array([s * w / 2, h / 2 - 4])), Q(c + np.array([0, h / 2])),
                                         Q(c + np.array([0, -h / 2])), Q(c + np.array([s * w / 2, -h / 2 + 4])),
                                         fill_color=P_PANEL, fill_opacity=1, stroke_color=P_INK,
                                         stroke_width=sw(3 * k)) for s in (-1, 1)])
                rows = VGroup()
                for s in (-1, 1):
                    for i in range(3):
                        y = h / 2 - 14 - i * 12
                        a_, b_ = c + np.array([s * 8, y]), c + np.array([s * (w / 2 - 8), y])
                        rows.add(Line(Q(a_), Q(b_), stroke_color=P_INK, stroke_width=sw(2.4 * k), stroke_opacity=sharp))
                        rows.add(Line(Q(a_), Q(b_), stroke_color=P_DIM, stroke_width=sw(7 * k),
                                      stroke_opacity=0.5 * (1 - sharp)))
                out.add(pages, rows)
            elif p.held == "phone":
                c = hand + np.array([0.0, 20.0])
                body = RoundedRectangle(width=px(30 * k), height=px(56 * k), corner_radius=px(6 * k), fill_color=P_INK,
                                        fill_opacity=1, stroke_color=P_INK, stroke_width=sw(3 * k)).move_to(Q(c))
                scr = RoundedRectangle(width=px(24 * k), height=px(46 * k), corner_radius=px(3 * k), fill_color=P_PANEL,
                                       fill_opacity=1, stroke_width=0).move_to(Q(c))
                rows = VGroup()
                for i in range(4):
                    y = 15 - i * 10
                    a_, b_ = c + np.array([-8, y]), c + np.array([8 - (5 if i % 2 else 0), y])
                    rows.add(Line(Q(a_), Q(b_), stroke_color=P_INK, stroke_width=sw(2.2 * k), stroke_opacity=sharp))
                    rows.add(Line(Q(a_), Q(b_), stroke_color=P_DIM, stroke_width=sw(7 * k), stroke_opacity=0.5 * (1 - sharp)))
                out.add(body, scr, rows)
        a = getattr(p, "specs_a", 0.0)
        if getattr(p, "specs", None):  # always built, opacity a: Person.refresh() copies with become()
            col = WOODC if p.specs == "rivet" else P_INK
            g = VGroup()
            for e in eyes:
                if p.specs == "rivet":
                    g.add(Circle(radius=px(12 * k), fill_color=GLASS, fill_opacity=0.25 * a, stroke_color=col,
                                 stroke_width=sw(4.5 * k), stroke_opacity=a).move_to(Q(e)))
                else:
                    g.add(RoundedRectangle(width=px(25 * k), height=px(15 * k), corner_radius=px(5 * k), fill_color=GLASS,
                                           fill_opacity=0.25 * a, stroke_color=col, stroke_width=sw(3.5 * k),
                                           stroke_opacity=a).move_to(Q(e - ha * 2)))
            if p.specs == "rivet":
                for s, e in zip((-1, 1), eyes):
                    g.add(Line(Q(e - ha * 11 - hp * s * 4), Q(hc - ha * 26), stroke_color=col, stroke_width=sw(4 * k),
                               stroke_opacity=a))
            else:
                g.add(Line(Q(eyes[0] + hp * 12.5), Q(eyes[1] - hp * 12.5), stroke_color=col, stroke_width=sw(3 * k),
                           stroke_opacity=a))
            out.add(g)
        if True:  # the contact-lens shine, always built (opacity lens_a)
            for e in eyes:
                out.add(Circle(radius=px(8.5 * k), stroke_color=PAPER_PALETTE["TEAL"], stroke_width=sw(3.4 * k),
                               stroke_opacity=p.lens_a).move_to(Q(e)))
        return out


def face_specs(cx: float, cy: float, size: float) -> VGroup:
    """Reading glasses on a Head of `size` px centred at (cx, cy): ink frames over the eyes."""
    k = size / 80.0
    g = VGroup()
    for sx in (-1, 1):
        g.add(RoundedRectangle(width=px(24 * k), height=px(14 * k), corner_radius=px(5 * k), fill_color=GLASS,
                               fill_opacity=0.25, stroke_color=P_INK, stroke_width=sw(3.4 * k)).move_to(
            P(cx + sx * 14 * k, cy - 1 * k)))
    g.add(Line(P(cx - 2 * k, cy - 2 * k), P(cx + 2 * k, cy - 2 * k), stroke_color=P_INK, stroke_width=sw(3 * k)))
    return g


def plus_face(cx: float, cy: float, size: float, mag: float = 1.0, specs_a: float = 1.0, lens_a: float = 0.0,
              look: float = 0.0) -> VGroup:
    """A big face (Head) wearing plus glasses: the eyes behind the lenses drawn magnified by `mag`; look -1..1 moves
    the eyes left and right."""
    k = size / 80.0
    head = Head(size, hair=HAIR_BROWN, style="short", face="smile", look=(look, 0.0)).move_to(P(cx, cy))
    g = VGroup(head)
    for sx in (-1, 1):
        e = P(cx, cy) + np.array([px(sx * 14 * k), px(3 * k), 0])
        if specs_a > 0.01:
            big = VGroup(Circle(radius=px(13.5 * k), fill_color=P_SKIN, fill_opacity=specs_a, stroke_width=0).move_to(e),
                         Ellipse(width=px(9.6 * k * mag), height=px(9.6 * k * mag), fill_color=P_INK,
                                 fill_opacity=specs_a, stroke_width=0).move_to(e + RIGHT * px(look * 3.5 * k * mag)),
                         dot(1.6 * k * mag, INK).set_opacity(specs_a).move_to(
                             e + np.array([px(1.8 * k * mag + look * 3.5 * k * mag), px(1.8 * k * mag), 0])))
            rim = Circle(radius=px(14 * k), fill_color=GLASS, fill_opacity=0.18 * specs_a, stroke_color=P_INK,
                         stroke_width=sw(3.4 * k), stroke_opacity=specs_a).move_to(e)
            g.add(big, rim)
        if lens_a > 0.01:
            g.add(Circle(radius=px(8.5 * k), stroke_color=PAPER_PALETTE["TEAL"], stroke_width=sw(3.4 * k),
                         stroke_opacity=lens_a).move_to(e))
    if specs_a > 0.01:
        l = P(cx, cy) + np.array([px(-1.5 * k), px(5 * k), 0])
        r = P(cx, cy) + np.array([px(1.5 * k), px(5 * k), 0])
        g.add(ArcBetweenPoints(l + LEFT * px(1 * k), r + RIGHT * px(1 * k), angle=-1.4, stroke_color=P_INK,
                               stroke_width=sw(3 * k), stroke_opacity=specs_a))
        for sx in (-1, 1):
            g.add(Line(P(cx, cy) + np.array([px(sx * 28 * k), px(5 * k), 0]),
                       P(cx, cy) + np.array([px(sx * 39 * k), px(7 * k), 0]), stroke_color=P_INK,
                       stroke_width=sw(3 * k), stroke_opacity=specs_a))
    return g


# ---------------------------------------------------------------- the scene
class GlassesLenses(KitScene):
    SHORT = "glasses_lenses"
    BEATS = ["hook", "lens", "errors", "zoom", "myth", "glasses", "contact", "tricks", "survey", "closing"]
    SFX_GAIN = dict(pop=0.18, pluck1=0.2, pluck2=0.2, pluck3=0.2, pluck4=0.2, tick=0.15, click=0.15, ding=0.22,
                    chime=0.3, swish=0.12, thud=0.2, whoosh=0.1, pluck=0.2)
    SFX_BOOST = 2.0  # the spicy_food level (Hayk's R-notes: sound effects at twice the shared gain)

    def get_moving_and_static_mobjects(self, animations):
        """The top-level mobjects, not their parts: the camera expands the families every frame, so the drawings that
        live_redraw() replaces each frame are seen (KitScene's list of parts is taken once per animation and would
        keep drawing the old, detached parts)."""
        return list_update(self.mobjects, self.foreground_mobjects), []

    def sfx(self, name: str, at: float | None = None, gain: float | None = None):
        if gain is None:
            gain = round(min(1.0, self.SFX_GAIN[name] * self.SFX_BOOST), 3)
        super().sfx(name, at=at, gain=gain)

    def construct(self):
        self.st = dict(w=1.0, bulge=0.0, stiff=0.0, near=0.0, fix=0.0, fix_a=0.0, rays_a=1.0, eye_a=0.0, muscle=0.0,
                       ruler=0.0)
        self._dummy = Mobject()
        self.add(self._dummy)
        self.src = None
        self.eye = None
        self.run_beats(self.BEATS)

    # ---- helpers
    def tween(self, t: float, fn, run_time: float = 0.6, rate_func=rate_functions.ease_in_out_sine, what: str = "",
              extra: tuple = (), sfx: str | None = None, sfx_when: str = "end"):
        self.play_at(t, UpdateFromAlphaFunc(self._dummy, lambda m, a: fn(a), rate_func=rate_func), *extra,
                     run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def ramp(self, t: float, **targets):
        run_time = targets.pop("run_time", 0.6)
        what = targets.pop("what", "ramp")
        sfx = targets.pop("sfx", None)
        sfx_when = targets.pop("sfx_when", "end")
        extra = targets.pop("extra", ())
        rate = targets.pop("rate_func", rate_functions.ease_in_out_sine)
        start = {k: self.st[k] for k in targets}

        def fn(a):
            for k, v in targets.items():
                self.st[k] = start[k] + (v - start[k]) * a

        self.tween(t, fn, run_time, rate, what, extra, sfx, sfx_when)

    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end"):
        if scale is not None:
            anims = [FadeIn(m, scale=scale, rate_func=rate_functions.ease_out_back) for m in mobs]
        else:
            anims = [FadeIn(m, shift=shift) if shift is not None else FadeIn(m) for m in mobs]
        self.play_at(t, *anims, run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)

    def set_src(self, t: float, text: str | None, y: float = 1150):
        new = src_pill(text, y=y) if text else None
        if self.src is not None:
            self.play_at(t, FadeOut(self.src), run_time=0.2, what="source out")
            self.drop(self.src)
        if new is not None:
            self.play_at(t if self.src is None else self.now, FadeIn(new, shift=RIGHT * px(40),
                         rate_func=rate_functions.ease_out_back), run_time=0.4, what="source")
        self.src = new

    def flash(self, t: float, x: float, y: float, color, r: float = 95, what: str = "flash"):
        """A ring that grows and fades at a point: look here."""
        ring = Circle(radius=px(12), stroke_color=color, stroke_width=sw(11)).move_to(P(x, y))
        self.play_at(t, ring.animate(rate_func=rate_functions.ease_out_sine).scale(r / 12).set_stroke(opacity=0),
                     run_time=0.6, what=what)
        self.drop(ring)

    def eye_on(self):
        """Put the live eye diagram on screen (redrawn from self.st every frame)."""
        if self.eye is None:
            self.eye = live_redraw(lambda: eye_dia(self.st))
            self.add(self.eye)

    def eye_off(self):
        if self.eye is not None:
            self.drop(self.eye)
            self.eye = None

    def frame0(self) -> VGroup:
        title = bar_lines(W_HOOK1, W_HOOK2, size1=84, size2=100, y1=232, y2=338, fit=980)
        book = openbook_m(320, 900, 470, color=NEAR)
        specs = rivet_specs(320, 745, 70)
        finger = contact_eye(805, 820, 150)
        q = lab("?", 180, BAD, 900).move_to(P(935, 570))
        return VGroup(book, specs, finger, q, title)

    # ---- 1. hook: the first glasses were for older readers; why does a contact lens not do the same?
    def hook(self):
        T, k = self.T, "hook"
        f0 = self.frame0()
        self.add(f0)
        self.wait(1 / config.frame_rate)
        self.play_at(T.word(k, "տարեցների"), pop(f0[3], 1.25), run_time=0.45, what="the question mark")
        self.play_at(T.word(k, "էին"), pop(f0[2], 1.06), run_time=0.45, what="the contact lens")
        self.play_at(T.word(k, "700"), pop(f0[1], 1.08), run_time=0.5, what="the old spectacle")
        old = on_chalk(Reader(650, outfit="suit", hair=GREY_HAIR, pose="reach", face="worried", held="book").place(
            P(410, 1160)))
        old.face = dict(old.face, e=0.45)
        old.sharp = 0.0
        old.specs = "rivet"
        old.specs_a = 0.0
        old.refresh()
        old.idle()

        def to_reader():
            self.drop(f0[0], f0[1], f0[2], f0[3])
            self.add(old)

        self.soft_cut(T.word(k, "Իտալիայում") - 0.25, to_reader, y0=430, what="to the old reader")
        self.set_src(self.now, SRC_HOOK, y=420)
        old.clear_updaters()
        self.play_at(T.word(k, "ապակիներ"), old.set_attr(specs_a=1.0), run_time=0.45, what="spectacle on")
        old.idle()
        old.clear_updaters()
        self.play(old.set_attr(sharp=1.0), old.pose_to(dict(POSES["reach"], ra=0.95, re=0.95), face="smile"),
                  run_time=0.7)
        old.idle()
        # «Այսօր»: a person of fifty with reading glasses and a phone
        now = on_chalk(Reader(680, outfit="casual", hair=mix(HAIR_BROWN, GREY_HAIR, 0.45), pose="phone", face="smile",
                              held="phone", specs="reading").place(P(540, 1160)))
        now.idle()

        def to_now():
            self.drop(old, f0[4], self.src)
            self.src = None
            self.add(now)

        self.soft_cut(T.word(k, "Այսօր") - 0.25, to_now, y0=150, what="to today")
        ok_now = check_mark(70, INK, 12).move_to(P(800, 760))
        self.show(T.word(k, "հեշտությամբ"), ok_now, scale=0.3, run_time=0.3, what="glasses help")
        self.at(T.word(k, "կոնտակտային"), "lenses in")
        now.clear_updaters()
        self.play(now.set_attr(specs_a=0.0, lens_a=1.0), FadeOut(ok_now), run_time=0.5)
        self.play(now.set_attr(sharp=0.0), now.face_to("worried"), run_time=0.5)
        now.idle()
        q = lab("?", 190, BAD, 900).move_to(P(860, 520))
        self.show(T.word(k, "Ինչո՞ւ") - 0.3, q, scale=0.3, run_time=0.35, what="why")
        self.hook_left = (now, q)

    # ---- 2. lens: glass bends light; convex gathers rays, concave spreads them; the eye has lenses too
    def lens(self):
        T, k = self.T, "lens"
        slab = rrect(430, 590, 650, 910, GLASS, INK, 5, 14, 0.5)
        r_in = curve([(70, 520), (430, 700)], RAY, 6, smooth=False)
        r_mid = curve([(430, 700), (650, 750)], RAY, 6, smooth=False)
        r_out = curve([(650, 750), (1010, 930)], RAY, 6, smooth=False)
        ghost = DashedLine(P(430, 700), P(650, 810), dash_length=px(14), stroke_color=DIM, stroke_width=sw(3.5))

        def swap():
            self.drop(*self.hook_left)
            self.add(slab)

        self.cut(T.start(k) - 0.35, swap, zoom=1.6, settle=1.15, what="to the glass")
        self.play_at(T.word(k, "թեքում"), Create(r_in), run_time=0.5, rate_func=linear, what="ray in")
        self.play(Create(r_mid), Create(ghost), run_time=0.4, rate_func=linear)
        self.play(Create(r_out), run_time=0.5, rate_func=linear)
        # «Մեջտեղում հաստ՝ ուռուցիկ»: the slab becomes a convex lens; parallel rays meet in a point
        LX = 440
        convex = lens_shape(LX, CY, 380, 1.0)
        f_x = 790

        def conv_rays(spread: float) -> VGroup:
            g = VGroup()
            for h in (-130, -55, 55, 130):
                end = (f_x, CY) if spread == 0 else (1000, CY + h * (1000 - LX) / 320)
                if spread == 0:
                    # through the focus and a little beyond
                    end2 = (f_x + (f_x - LX) * 0.35, CY - h * 0.35)
                    g.add(curve([(60, CY + h), (LX, CY + h), end, end2], RAY, 5, smooth=False))
                else:
                    g.add(curve([(60, CY + h), (LX, CY + h), end], RAY, 5, smooth=False))
            return g

        rays_c = conv_rays(0)
        plus = lab(W_PLUS, 46, INK, 850).move_to(P(LX, 520))
        self.play_at(T.word(k, "Մեջտեղում"), FadeOut(VGroup(r_in, r_mid, r_out, ghost)), Transform(slab, convex),
                     run_time=0.6, what="slab to convex")
        self.show(T.word(k, "ուռուցիկ"), plus, run_time=0.35, what="plus label")
        self.play_at(T.word(k, "ճառագայթները"), LaggedStart(*[Create(r) for r in rays_c], lag_ratio=0.15),
                     run_time=1.0, rate_func=linear, what="rays converge")
        fdot = dot(13, INK).move_to(P(f_x, CY))
        self.show(T.word(k, "կետում"), fdot, scale=0.2, run_time=0.35, what="the point", sfx="ding")
        concave = lens_shape(LX, CY, 380, -1.0)
        rays_d = conv_rays(1)
        minus = lab(W_MINUS, 46, INK, 850).move_to(P(LX, 520))
        self.play_at(T.word(k, "գոգավորը"), Transform(slab, concave), Transform(rays_c, rays_d), FadeOut(fdot),
                     Transform(plus, minus), run_time=0.7, what="to concave")
        # «Աչքն էլ»: the eye cross-section, far light focused on the retina
        self.st.update(w=1.0, bulge=0.0, stiff=0.0, near=0.0, fix=0.0, fix_a=0.0, rays_a=0.0, eye_a=0.0)
        self.eye_on()
        self.play_at(T.word(k, "Աչքն"), FadeOut(VGroup(slab, rays_c, plus)),
                     UpdateFromAlphaFunc(self._dummy, lambda m, a: self.st.update(eye_a=a)), run_time=0.6,
                     what="the eye")
        g = eye_geom(self.st)
        l_lens = lab(W_LENS, 38, INK, 750).move_to(P(g["xL"], 455))
        lead_l = Line(P(g["xL"], 478), P(g["xL"], 600), stroke_color=INK, stroke_width=sw(3))
        l_cor = lab(W_CORNEA, 36, INK, 750).move_to(P(250, 1075))
        lead_c = Line(P(255, 1050), P(g["xl"] - 22, 840), stroke_color=INK, stroke_width=sw(3))
        self.play_at(T.word(k, "ոսպնյակները"), FadeIn(VGroup(l_lens, lead_l, l_cor, lead_c)), run_time=0.4,
                     what="lens labels")
        self.ramp(T.word(k, "պատկերը"), rays_a=1.0, run_time=0.9, what="rays in")
        l_ret = lab(W_RETINA, 38, RETINA, 800).move_to(P(840, 1075))
        lead_r = Line(P(840, 1050), P(g["xr"] - 30, 930), stroke_color=RETINA, stroke_width=sw(3))
        self.show(T.word(k, "ցանցաթաղանթին"), VGroup(l_ret, lead_r), run_time=0.4, what="retina label")
        self.eye_labels = VGroup(l_lens, lead_l, l_cor, lead_c, l_ret, lead_r)

    # ---- 3. errors: a long eye (myopia) and a short eye (hyperopia); concave and convex lenses fix them
    def errors(self):
        T, k = self.T, "errors"
        self.play_at(T.word(k, "Եթե") - 0.1, FadeOut(self.eye_labels), run_time=0.3, what="labels out")
        self.ramp(T.word(k, "երկար"), w=1.16, ruler=1.0, run_time=0.9, what="long eye")
        c1 = chip(W_MYOPIA, PANEL, INK, size=52).move_to(P(540, 330))
        self.flash(T.word(k, "առաջ"), 770, CY, BAD)
        self.show(T.word(k, "կարճատեսություն"), c1, shift=UP * px(14), run_time=0.4, what="myopia chip")
        self.ramp(T.word(k, "գոգավոր"), fix=1.0, fix_a=1.0, run_time=0.8, what="concave lens")
        ok1 = check_mark(70, INK, 12).move_to(P(950, 560))
        self.show(self.now, ok1, scale=0.3, run_time=0.3, what="check", sfx="ding")
        self.play_at(T.word(k, "Եթե", nth=1) - 0.15, FadeOut(c1), FadeOut(ok1), run_time=0.3, what="reset out")
        self.ramp(self.now, fix=0.0, fix_a=0.0, w=1.0, ruler=0.0, run_time=0.4, what="reset")
        self.ramp(T.word(k, "կարճ", nth=1), w=0.86, ruler=1.0, run_time=0.9, what="short eye")
        c2 = chip(W_HYPEROPIA, PANEL, INK, size=52).move_to(P(540, 330))
        self.flash(T.word(k, "հետևում"), 845, CY, BAD)
        self.show(T.word(k, "հեռատեսություն"), c2, shift=UP * px(14), run_time=0.4, what="hyperopia chip")
        self.ramp(T.word(k, "ուռուցիկը"), fix=1.0, fix_a=1.0, run_time=0.7, what="convex lens")
        ok2 = check_mark(70, INK, 12).move_to(P(950, 560))
        self.show(self.now, ok2, scale=0.3, run_time=0.25, what="check", sfx="ding")
        # «Ուռուցիկ ակնոցը նաև մեծացնում է»: a face with plus glasses, the eyes look big
        face = plus_face(540, 760, 380, mag=1.0, specs_a=1.0)
        self.face_st = dict(mag=1.0, specs=1.0, lens=0.0, look=0.0)
        live = live_redraw(lambda: plus_face(540, 760, 380, self.face_st["mag"], self.face_st["specs"],
                                               self.face_st["lens"], self.face_st["look"]))

        def to_face():
            self.eye_off()
            self.drop(c2, ok2)
            self.add(live)

        self.soft_cut(T.word(k, "Ուռուցիկ") - 0.1, to_face, y0=150, what="to the face")
        self.tween(T.word(k, "մեծացնում"), lambda a: self.face_st.update(mag=1.0 + 0.75 * a), run_time=0.8,
                   rate_func=rate_functions.ease_out_back, what="magnify")
        self.tween(T.word(k, "հեռատեսի"), lambda a: self.face_st.update(look=-math.sin(a * 2 * PI) * 0.8), run_time=0.9,
                   rate_func=linear, what="eyes look around")
        self.tween(T.word(k, "մեծ", nth=1), lambda a: self.face_st.update(mag=1.75 + 0.15 * there_and_back(a)), run_time=0.5,
                   what="big eyes")
        self.tween(T.word(k, "լինզայով"), lambda a: self.face_st.update(specs=1 - a, lens=a), run_time=0.6,
                   what="glasses off, lenses on")
        self.face_live = live

    # ---- 4. zoom: the inner lens rounds up for near; it stiffens with age; presbyopia
    def zoom(self):
        T, k = self.T, "zoom"
        self.st.update(w=1.0, bulge=0.0, stiff=0.0, near=0.0, fix=0.0, fix_a=0.0, rays_a=1.0, eye_a=1.0, muscle=0.0,
                       ruler=0.0)

        def swap():
            self.drop(self.face_live)
            self.eye_on()

        self.soft_cut(T.start(k) + 0.05, swap, y0=150, what="back to the eye")
        self.ramp(T.word(k, "նաև"), near=1.0, run_time=0.6, what="the phone comes near")
        g = eye_geom(self.st)
        l_m = VGroup(lab(W_MUSCLE, 38, INK, 800).move_to(P(205, 505)),
                     Line(P(250, 525), P(g["xL"] - 26, CY - 186), stroke_color=INK, stroke_width=sw(3)))
        self.show(T.word(k, "մկանը"), l_m, run_time=0.3, what="muscle label")
        self.ramp(T.word(k, "կծկվում"), muscle=1.0, bulge=1.0, run_time=1.0, what="accommodate")
        self.flash(T.word(k, "կլորանում"), eye_geom(self.st)["xL"], CY, INK, r=110)
        self.set_src(self.now, SRC_ZOOM)
        # «Տարիների հետ»: the age runs up and the lens stiffens; the same squeeze bulges it less and less
        age_chip = VGroup()

        def age(v: int) -> VGroup:
            return chip(f"{v} {W_AGE}", PANEL, INK, size=50)

        self.at(T.word(k, "Տարիների") - 0.05)
        start = self.now
        ac = age(20).move_to(P(540, 330))
        self.add(ac)
        last = [20]
        st0 = dict(self.st)

        def upd(m, a):
            v = int(round(20 + 25 * a))
            if v != last[0]:
                last[0] = v
                m.become(age(v).move_to(P(540, 330)))
            self.st["stiff"] = a

        self.play(UpdateFromAlphaFunc(ac, upd, rate_func=rate_functions.ease_in_out_sine), FadeOut(l_m),
                  run_time=T.word(k, "45") - start + 0.1)
        self.sfx("thud", at=T.word(k, "կարծրանում"))
        # «հեռախոսը հեռու պահել»: a person pushes the phone away
        p = on_chalk(Reader(600, outfit="casual", hair=mix(HAIR_BROWN, GREY_HAIR, 0.45), pose="phone", face="worried",
                            held="phone").place(P(430, 1125)))
        p.sharp = 0.3
        p.refresh()

        def to_person():
            self.eye_off()
            self.drop(self.src)
            self.src = None
            self.add(p)

        self.soft_cut(T.word(k, "սկսում") - 0.2, to_person, y0=380, what="to the phone at arm's length")
        self.play_at(T.word(k, "հեռու"), p.pose_to(dict(POSES["reach"], ra=1.45, re=0.02, lean=-0.06), face="worried"),
                     p.set_attr(sharp=1.0, held_dx=0.0), run_time=0.8, what="arm out")
        # «Սա տարիքային հեռատեսություն է»: five ages in a row; glasses appear from 45 on
        heads = VGroup()
        ages = (20, 30, 40, 50, 60)
        greys = (0.0, 0.1, 0.3, 0.6, 0.95)
        hx = [140 + i * 200 for i in range(5)]
        for x, g_ in zip(hx, greys):
            heads.add(Head(184, hair=mix(HAIR_BROWN, GREY_HAIR, g_), style="short", face="smile").move_to(P(x, 760)))
        age_labs = VGroup(*[lab(str(a_), 50, INK, 850).move_to(P(x, 905)) for a_, x in zip(ages, hx)])
        specs_row = VGroup(*[face_specs(x, 760, 184) for x in hx[3:]])

        def to_row():
            self.drop(p, ac)
            self.add(heads, age_labs)

        self.soft_cut(T.word(k, "Սա") - 0.2, to_row, y0=150, what="to the ages")
        title = chip(W_PRESBYOPIA, BAR, BAR_INK, size=54, line=None).move_to(P(540, 330))
        self.show(T.word(k, "տարիքային"), title, shift=UP * px(14), run_time=0.4, what="presbyopia title")
        self.show(T.word(k, "սպասում"), *specs_row, scale=0.3, run_time=0.4, what="glasses on the older heads")
        self.zoom_left = VGroup(heads, age_labs, specs_row, title)

    # ---- 5. myth: Armenian calls both «հեռատեսություն»; the short eye takes a convex lens, age needs two foci
    def myth(self):
        T, k = self.T, "myth"
        who = Head(170, hair=HAIR_BROWN, style="bob", face="talk").move_to(P(190, 940))
        bub = speech_bubble(90, 470, 1010, 760, tip=(220, 845))
        txt = para(W_MYTH, 820, 50, INK, 800).move_to(P(550, 615))
        lensx = VGroup(Arc(radius=px(60), start_angle=0.35, angle=PI - 0.7, arc_center=P(640, 960), stroke_color=FAR,
                           stroke_width=sw(9)), cross_mark(110, BAD, 14).move_to(P(640, 930)))

        def swap():
            self.drop(self.zoom_left)
            self.add(who, bub)

        self.soft_cut(T.start(k) + 0.05, swap, y0=150, what="to the claim")
        self.play_at(T.word(k, "հեռատեսները"), LaggedStart(*[FadeIn(line, shift=UP * px(10)) for line in txt],
                                                            lag_ratio=0.5), who.face_to("talk"), run_time=0.9,
                     what="the claim's text")
        self.show(T.word(k, "չեն"), lensx, scale=0.3, run_time=0.35, what="crossed lens")
        word = lab(W_WORD, 96, INK, 900).move_to(P(540, 640))

        def to_word():
            self.drop(who, bub, txt, lensx)
            self.add(word)

        self.soft_cut(T.word(k, "հայերենում") - 0.2, to_word, y0=150, what="to the word")
        cL = rrect(50, 560, 500, 1120, PANEL, INK, 5, 30)
        cR = rrect(580, 560, 1030, 1120, PANEL, INK, 5, 30)
        tL = lab(W_SHORT_EYE, 48, INK, 850).move_to(P(275, 620))
        tR = lab(W_AGE_KIND, 48, INK, 850).move_to(P(805, 620))
        self.play_at(T.word(k, "երկու"), word.animate.scale(0.62).move_to(P(540, 330)),
                     FadeIn(cL, shift=LEFT * px(30)), FadeIn(cR, shift=RIGHT * px(30)), FadeIn(tL), FadeIn(tR),
                     run_time=0.6, what="split in two", sfx="swish", sfx_when="start")
        # left card: a short eye with a convex contact lens
        mini = VGroup(Ellipse(width=px(210), height=px(250), fill_color=PANEL, fill_opacity=0.6, stroke_color=INK,
                              stroke_width=sw(5)).move_to(P(290, 850)),
                      Arc(radius=px(250 * 0.47), start_angle=-0.95, angle=1.9, arc_center=P(290, 850),
                          stroke_color=RETINA, stroke_width=sw(9)).stretch(0.84, 0, about_point=P(290, 850)))
        mini.add(DashedVMobject(Circle(radius=px(125), stroke_color=DIM, stroke_width=sw(4)).move_to(P(290, 850)),
                                num_dashes=40, dashed_ratio=0.55))
        mini_lens = lens_shape(150, 850, 150, 1.0, opacity=0.5)
        self.show(T.word(k, "Կարճ"), mini, run_time=0.4, what="short eye")
        okL = check_mark(64, INK, 12).move_to(P(420, 1050))
        self.show(T.word(k, "ուռուցիկ"), mini_lens, run_time=0.4, what="convex lens")
        self.show(self.now, okL, scale=0.3, run_time=0.3, what="check")
        # right card: the stiff lens and two foci, far and near
        stiff = VGroup(Ellipse(width=px(64), height=px(170), fill_color=STIFF, fill_opacity=0.9, stroke_color=INK,
                               stroke_width=sw(5)).move_to(P(700, 850)),
                       *[Line(P(686, 850 + i * 30 + 10), P(714, 850 + i * 30 - 10), stroke_color=BAD,
                              stroke_width=sw(4)) for i in range(-2, 3)])
        self.show(T.word(k, "տարիքայինի"), stiff, run_time=0.4, what="stiff lens")
        mtn = mountain_m(905, 740, 110)
        bk = openbook_m(905, 990, 150)
        ar1 = Arrow(P(745, 820), P(840, 760), buff=0, stroke_color=FAR, stroke_width=sw(7),
                    max_tip_length_to_length_ratio=0.3)
        ar2 = Arrow(P(745, 880), P(840, 960), buff=0, stroke_color=NEAR, stroke_width=sw(7),
                    max_tip_length_to_length_ratio=0.3)
        l_far = lab(W_FAR, 36, FAR, 850).move_to(P(905, 830))
        l_near = lab(W_NEAR, 36, NEAR, 850).move_to(P(905, 1085))
        self.show(T.word(k, "երկու", nth=1), mtn, bk, scale=0.4, run_time=0.4, what="two targets")
        self.play_at(T.word(k, "հեռվի"), GrowArrow(ar1), FadeIn(l_far), run_time=0.35, what="far focus")
        self.play_at(T.word(k, "մոտիկի"), GrowArrow(ar2), FadeIn(l_near), run_time=0.35, what="near focus")
        self.myth_left = VGroup(word, cL, cR, tL, tR, mini, mini_lens, okL, stiff, mtn, bk, ar1, ar2, l_far, l_near)

    # ---- 6. glasses: reading glasses, or a bifocal lens the eye looks through at different heights
    def glasses_set(self, lens_kind: str | None):
        """The side-view set: the eye on the left, the mountain far up right, the book down right."""
        self.gz = dict(ang=0.0, lens_a=1.0 if lens_kind else 0.0, kind=lens_kind or "bifocal", read_a=0.0)
        EX, EY, RR = 300.0, 760.0, 150.0
        self.gx = (EX, EY, RR)
        self.ang_m = math.atan2(240, 610)   # toward the mountain
        self.ang_b = -math.atan2(250, 600)  # toward the book

        def draw():
            ang = self.gz["ang"]
            g = VGroup(side_eye(EX, EY, RR, ang))
            down = self.gz["ang"] < -0.05
            on = self.gz["lens_a"] > 0.5
            reading = on and self.gz["kind"] == "reading"
            sharp_m = 0.35 if reading else 1.0          # a presbyope sees far fine, except through a reading lens
            sharp_b = 1.0 if (down and on) else 0.35    # near is sharp only through a near zone
            g.add(mountain_m(920, 515, 150, sharp_m), openbook_m(910, 1020, 200, sharp_b))
            if self.gz["lens_a"] > 0.01:
                g.add(bifocal_m(640, 560, 960, self.gz["kind"], self.gz["lens_a"]))
            if abs(ang) > 0.05:
                g.add(gaze_line(EX, EY, RR, ang, 560))
            return g

        return live_redraw(draw)

    def glasses(self):
        T, k = self.T, "glasses"
        # front view: reading glasses that go on and off, then two-part lenses (top far, bottom near)
        self.gf = dict(split=0.0, y=0.0, far=0.0, near=0.0)
        front = live_redraw(lambda: glasses_front(540, 700 + self.gf["y"], self.gf["split"], self.gf["far"],
                                                  self.gf["near"]))

        def swap():
            self.drop(self.myth_left)
            self.add(front)

        self.cut(T.start(k), swap, zoom=1.6, settle=1.15, what="to the glasses")
        self.tween(T.word(k, "կարդալիս"), lambda a: self.gf.update(y=-70 * math.sin(a * PI)), run_time=0.9,
                   what="on and off")
        self.tween(T.word(k, "ապակիները"), lambda a: self.gf.update(split=a), run_time=0.6, what="two parts")
        l_far = lab(W_FAR, 46, FAR, 850).move_to(P(540, 560))
        l_near = lab(W_NEAR, 46, NEAR, 850).move_to(P(540, 880))
        self.play_at(T.word(k, "վերևի"), FadeIn(l_far, shift=DOWN * px(10)), UpdateFromAlphaFunc(
            self._dummy, lambda m, a: self.gf.update(far=a)), run_time=0.5, what="the top part: far")
        self.play_at(T.word(k, "ներքևի"), FadeIn(l_near, shift=UP * px(10)), UpdateFromAlphaFunc(
            self._dummy, lambda m, a: self.gf.update(near=a)), run_time=0.5, what="the bottom part: near")
        # «Ակնոցը տեղում է»: the side view: the lens stays, the eye looks through its top, then its bottom
        live = self.glasses_set("bifocal")
        lt = lab(W_FAR, 38, FAR, 850).move_to(P(640, 520))
        lb = lab(W_NEAR, 38, NEAR, 850).move_to(P(640, 1000))

        def to_side():
            self.drop(front, l_far, l_near)
            self.add(live, lt, lb)

        self.soft_cut(T.word(k, "Ակնոցը") - 0.2, to_side, y0=380, what="to the side view")
        self.play_at(T.word(k, "տեղում"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.gz.update(
            ang=self.ang_m * a)), run_time=0.6, what="look up through the top")
        self.play_at(T.word(k, "նայում", nth=1), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.gz.update(
            ang=self.ang_m + (self.ang_b - self.ang_m) * a)), run_time=0.8, what="look down through the bottom")
        self.live = live
        self.glasses_labels = VGroup(lt, lb)

    # ---- 7. contact: the first soft lenses on a toy kit; the lens turns with the eye, no bottom part
    def contact(self):
        T, k = self.T, "contact"
        self.kit = dict(spin=0.0, built=0.0)
        KX, KY, KS = 680.0, 800.0, 1.3
        rig = live_redraw(lambda: kit_rig(KX, KY, self.kit["spin"], self.kit["built"], KS))
        table = Line(P(300, 945), P(1040, 945), stroke_color=DIM, stroke_width=sw(8))
        chem = on_chalk(Person(560, outfit="suit", torso=P_PANEL, hair=HAIR_BROWN, pose="stand", face="smile").place(
            P(190, 1160)))
        chem.idle()

        def swap():
            self.drop(self.live, self.glasses_labels)
            self.add(table, rig)

        self.soft_cut(T.start(k), swap, y0=150, what="to the kitchen table")
        self.play_at(T.word(k, "չեխ"), FadeIn(chem, shift=RIGHT * px(40)), run_time=0.45, what="the chemist")
        self.set_src(self.now, SRC_CONTACT)
        self.tween(T.word(k, "մանկական"), lambda a: self.kit.update(built=a), run_time=1.4, rate_func=linear,
                   what="the kit is built")
        self.tween(T.word(k, "հեծանիվի"), lambda a: self.kit.update(spin=a * 10), run_time=1.3, rate_func=linear,
                   what="the wheel spins")
        mx, my = KX + (-50) * KS, KY + (-40) * KS - 80
        soft = VGroup(Arc(radius=px(58), start_angle=0.35, angle=PI - 0.7, arc_center=P(mx, my + 38), stroke_color=FAR,
                          stroke_width=sw(9)),
                      Ellipse(width=px(104), height=px(36), fill_color=GLASS, fill_opacity=0.35, stroke_width=0).move_to(
                          P(mx, my)))
        spark = VGroup(*[Line(P(mx + 70 * math.cos(t), my + 8 - 70 * math.sin(t)),
                              P(mx + 100 * math.cos(t), my + 8 - 100 * math.sin(t)), stroke_color=NEAR,
                              stroke_width=sw(5)) for t in np.linspace(0.3, PI - 0.3, 5)])
        chem.clear_updaters()
        self.play_at(T.word(k, "սարքով"), FadeIn(soft, shift=UP * px(60), scale=0.5), FadeIn(spark, scale=0.6),
                     chem.pose_to("present", face="grin"), run_time=0.45, what="a soft lens", sfx="pop")
        # «Այդ ոսպնյակը նստում է հենց աչքի վրա»: the side view again, the lens on the cornea turns with the eye
        EX, EY, RR = 300.0, 760.0, 150.0
        self.cz = dict(ang=0.0)
        ang_m, ang_b = math.atan2(240, 610), -math.atan2(250, 600)

        def draw():
            ang = self.cz["ang"]
            g = VGroup(side_eye(EX, EY, RR, ang, lens="contact"))
            g.add(mountain_m(920, 515, 150, 1.0), openbook_m(910, 1020, 200, 0.35))  # a distance lens
            if abs(ang) > 0.05:
                g.add(gaze_line(EX, EY, RR, ang, 560))
            return g

        live = live_redraw(draw)

        def to_eye():
            self.drop(rig, table, soft, spark, chem, self.src)
            self.src = None
            self.add(live)

        self.soft_cut(T.word(k, "Այդ") - 0.2, to_eye, y0=150, what="to the contact lens")
        self.play_at(T.word(k, "շարժվում"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.cz.update(
            ang=ang_m * math.sin(a * PI) - 0.0)), run_time=0.9, what="up with the lens", sfx="chime",
            sfx_when="start")
        self.play_at(T.word(k, "նայես"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.cz.update(
            ang=ang_b * math.sin(a * PI / 2))), run_time=0.7, what="down with the lens")
        # «Ներքևի մաս չկա»: a dashed bottom zone under the lens, crossed out
        d = np.array([math.cos(ang_b), math.sin(ang_b), 0.0])
        c = P(EX, EY) + d * px(RR * 1.25)
        zone = DashedVMobject(RoundedRectangle(width=px(40), height=px(120), corner_radius=px(14), stroke_color=NEAR,
                                               stroke_width=sw(5)).move_to(c + DOWN * px(80)), num_dashes=14)
        x = cross_mark(80, BAD, 14).move_to(c + DOWN * px(80))
        self.play_at(T.word(k, "Ներքևի"), Create(zone), run_time=0.4, what="no bottom zone")
        self.show(self.now, x, scale=0.3, run_time=0.3, what="cross", sfx="thud")
        self.contact_left = VGroup(zone, x)
        self.contact_live = live

    # ---- 8. tricks: one eye far and one near; far and near rings; a rigid lens held by the lower lid
    def tricks(self):
        T, k = self.T, "tricks"
        nums = VGroup(*[chip(str(i + 1), PANEL, INK, size=60, pad=(30, 14), radius=40).move_to(P(380 + 160 * i, 330))
                        for i in range(3)])

        prev = VGroup(VGroup(front_eye(330, 700, 46, FAR), front_eye(450, 700, 46, NEAR)),
                      ring_lens(540 + 160 - 160, 700, 70).shift(RIGHT * px(0)),
                      VGroup(side_eye(700, 700, 64, 0.0), bifocal_m(800, 630, 770)))
        prev[0].move_to(P(250, 720))
        prev[1].move_to(P(540, 720))
        prev[2].move_to(P(830, 720))
        cost = VGroup(*[Line(P(x - 26, 860), P(x + 26, 860), stroke_color=BAD, stroke_width=sw(12))
                        for x in (250, 540, 830)])

        def swap():
            self.drop(self.contact_live, self.contact_left)

        self.soft_cut(T.word(k, "Լինզա") - 0.05, swap, y0=150, what="to the three tricks")
        self.play_at(T.word(k, "երեք"), LaggedStart(*[AnimationGroup(FadeIn(nums[i], scale=0.6), FadeIn(prev[i]))
                                                     for i in range(3)], lag_ratio=0.35), run_time=1.0,
                     what="three tricks")
        self.set_src(self.now, SRC_TRICKS)
        self.play_at(T.word(k, "զոհում"), LaggedStart(*[GrowFromCenter(c_) for c_ in cost], lag_ratio=0.25),
                     run_time=0.5, what="each costs something")

        def light(i):
            return ([nums[j][0].animate.set_fill(BAR if j == i else PANEL) for j in range(3)]
                    + [nums[j][1].animate.set_fill(BAR_INK if j == i else INK) for j in range(3)])

        # 1: one eye far, the other near; depth flattens
        eL, eR = front_eye(340, 720, 120, FAR), front_eye(740, 720, 120, NEAR)
        lL, lR = lab(W_FAR, 40, FAR, 850).move_to(P(340, 840)), lab(W_NEAR, 40, NEAR, 850).move_to(P(740, 840))
        self.soft_cut(T.word(k, "Առաջինը") - 0.2, lambda: self.drop(prev, cost), y0=380, what="to trick 1")
        self.play(*light(0), FadeIn(eL, scale=0.7), run_time=0.4)
        self.sfx("pluck1", at=self.now - 0.4)
        self.play_at(T.word(k, "հեռվի"), FadeIn(lL), run_time=0.3, what="far eye")
        self.play_at(T.word(k, "մյուսը"), FadeIn(eR, scale=0.7), FadeIn(lR), run_time=0.4, what="near eye")
        self.cube = dict(f=0.0)
        cube = live_redraw(lambda: cube_m(540, 990, 120, self.cube["f"]))
        self.show(T.word(k, "բայց", nth=1), cube, run_time=0.3, what="the cube")
        self.tween(T.word(k, "թուլանում"), lambda a: self.cube.update(f=a), run_time=0.7, what="depth lost")
        # 2: far and near rings; a ghost image; a halo at night
        ring = ring_lens(320, 740, 190)
        tr_sharp = mountain_m(780, 690, 160)
        tr_ghost = mountain_m(780, 690, 210).set_opacity(0.3)
        panel = rrect(620, 560, 940, 830, PANEL, INK, 4, 24)

        def to_two():
            self.drop(eL, eR, lL, lR, cube)
            self.add(ring)

        self.soft_cut(T.word(k, "Երկրորդը") - 0.2, to_two, y0=380, what="to trick 2")
        self.play(*light(1), run_time=0.3)
        self.sfx("pluck2", at=self.now - 0.3)
        self.play_at(T.word(k, "օղակներ"), ring.animate(rate_func=there_and_back).scale(1.08), run_time=0.6, what="the rings")
        self.play_at(T.word(k, "ուղեղն"), FadeIn(panel), FadeIn(tr_ghost), FadeIn(tr_sharp), run_time=0.4,
                     what="sharp and blurred together")
        self.play_at(T.word(k, "խամրում"), tr_sharp.animate.set_opacity(0.45), panel.animate.set_fill(
            mix(PANEL, BG, 0.4)), run_time=0.6, what="contrast drops")
        self.lamp = dict(h=0.0)
        lamp = live_redraw(lambda: lamp_m(780, 1000, self.lamp["h"]))
        self.show(T.word(k, "գիշերը"), lamp, run_time=0.3, what="night lamp")
        self.tween(T.word(k, "լուսապսակներ"), lambda a: self.lamp.update(h=a), run_time=0.8, what="halo")
        # 3: a rigid lens held by the lower lid; the eye turns down behind it; loose lids let it slip
        EX, EY, RR = 330.0, 720.0, 150.0
        self.rg = dict(ang=0.0, lid=0.0)

        def draw3():
            ang, lid = self.rg["ang"], self.rg["lid"]
            g = VGroup(side_eye(EX, EY, RR, ang))
            lens_y = EY + 110 * lid
            lens = VGroup(rrect(EX + RR + 24, lens_y - 120, EX + RR + 50, lens_y, FAR, INK, 4, 10, 0.85),
                          rrect(EX + RR + 24, lens_y, EX + RR + 50, lens_y + 110, NEAR, INK, 4, 10, 0.85))
            dy = 110 * lid
            pts = [(EX - 30, EY + RR + 18 + 0.4 * dy), (EX + 70, EY + RR + 6 + 0.7 * dy),
                   (EX + RR - 10, EY + 112 + 22 + dy), (EX + RR + 44, EY + 112 + 12 + dy)]
            lid_m = VGroup(curve(pts, INK, 40), curve(pts, mix(P_SKIN, PANEL, 0.2), 30))
            g.add(lid_m, lens)
            if abs(ang) > 0.05:
                g.add(gaze_line(EX, EY, RR, ang, 560))
            return g

        live3 = live_redraw(draw3)
        bk3 = openbook_m(900, 1010, 190)

        def to_three():
            self.drop(ring, panel, tr_ghost, tr_sharp, lamp)
            self.add(live3, bk3)

        self.soft_cut(T.word(k, "Երրորդը") - 0.2, to_three, y0=380, what="to trick 3")
        self.play(*light(2), run_time=0.3)
        self.sfx("pluck3", at=self.now - 0.3)
        self.play_at(T.word(k, "ներքև"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.rg.update(
            ang=-math.atan2(290, 570) * a)), run_time=0.8, what="look down through the near part")
        ok = check_mark(64, INK, 12).move_to(P(900, 880))
        self.show(T.word(k, "բռնում"), ok, scale=0.3, run_time=0.3, what="check")
        x3 = cross_mark(70, BAD, 14).move_to(P(560, 1060))
        self.play_at(T.word(k, "թուլանում", nth=1), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.rg.update(lid=a)),
                     FadeOut(ok), FadeIn(x3, scale=0.3, rate_func=rate_functions.ease_out_back), run_time=0.5,
                     what="the lid sags")
        self.tricks_left = VGroup(live3, bk3, x3, nums)

    # ---- 9. survey: almost half of the lenses fitted to people over 45 are distance-only
    def survey(self):
        T, k = self.T, "survey"
        ch = bars_prop([46, 44, 10], W_BARS, h=520, w=900, colors=[FAR, DIM, DIM], unit="%", label_size=34,
                       value_size=48).move_to(P(540, 760))
        for b in ch.bars:
            b.set_fill(opacity=0.9)

        def swap():
            self.drop(self.tricks_left, self.src)
            self.src = None
            self.add(ch.axis, ch.labels)

        self.soft_cut(T.start(k), swap, y0=150, what="to the chart")
        self.set_src(self.now, SRC_SURVEY)
        self.play_at(T.word(k, "մարդկանց"), LaggedStart(*[GrowFromEdge(b, DOWN) for b in ch.bars], lag_ratio=0.25),
                     run_time=0.8, what="bars")
        self.play(LaggedStart(*[FadeIn(v, shift=UP * px(10)) for v in ch.values], lag_ratio=0.2), run_time=0.4)
        self.play_at(T.word(k, "կեսը"), Indicate(ch.bars[0], color=FAR, scale_factor=1.06), Indicate(ch.values[0]),
                     run_time=0.6, what="almost half", sfx="ding", sfx_when="start")
        rg = reading_glasses_icon(0, 0, 0.9).move_to(ch.values[0].get_center() + UP * px(90))
        self.play_at(T.word(k, "ակնոց"), FadeIn(rg, shift=DOWN * px(80), rate_func=rate_functions.ease_out_bounce),
                     run_time=0.5, what="reading glasses on top")
        self.survey_left = VGroup(ch, rg)

    # ---- 10. closing: the eye moves behind glasses; a contact lens moves with the eye
    def closing(self):
        T, k = self.T, "closing"
        self.cl = dict(top=0.0, bot=0.0)
        RR, EX = 120.0, 300.0
        Y1, Y2 = 610.0, 960.0

        def row1():
            ang = self.cl["top"]
            g = VGroup(side_eye(EX, Y1, RR, ang), bifocal_m(EX + RR + 150, Y1 - 150, Y1 + 150))
            if abs(ang) > 0.03:
                g.add(gaze_line(EX, Y1, RR, ang, 520))
            return g

        def row2():
            ang = self.cl["bot"]
            g = VGroup(side_eye(EX, Y2, RR, ang, lens="contact"))
            if abs(ang) > 0.03:
                g.add(gaze_line(EX, Y2, RR, ang, 520))
            return g

        live1, live2 = live_redraw(row1), live_redraw(row2)
        div = DashedLine(P(80, 785), P(1000, 785), dash_length=px(18), stroke_color=DIM, stroke_width=sw(4))
        t = bar_lines(W_CLOSE1, W_CLOSE2, size1=58, size2=64, y1=236, y2=326, fit=1000)
        n700 = chip("700 տարի", PANEL, INK, size=50).move_to(P(840, 610))

        def swap():
            self.drop(self.survey_left, self.src)
            self.src = None
            self.add(live1)

        self.soft_cut(T.start(k), swap, y0=150, what="to the closing rows")
        self.show(T.word(k, "700"), n700, scale=0.4, run_time=0.35, what="700 years")
        swing = math.atan2(200, 600)
        self.play_at(T.word(k, "աչքը"), FadeIn(t[0], shift=UP * px(12)), FadeOut(n700), UpdateFromAlphaFunc(
            self._dummy, lambda m, a: self.cl.update(top=swing * math.sin(a * 2 * PI))), run_time=1.6,
            what="the eye moves behind the glasses")
        self.play_at(T.word(k, "Իսկ"), FadeIn(div), FadeIn(live2), run_time=0.3, what="the contact row")
        self.play_at(T.word(k, "շարժվում", nth=1), FadeIn(t[1]), FadeIn(t[2]), UpdateFromAlphaFunc(
            self._dummy, lambda m, a: self.cl.update(bot=swing * math.sin(a * 2 * PI))), run_time=1.4,
            what="the lens moves with the eye")
        self.play_at(T.word(k, "ուժը"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.cl.update(
            top=swing * 0.8 * math.sin(a * PI), bot=swing * 0.8 * math.sin(a * PI))), run_time=0.7, what="strength")
        self.play_at(T.word(k, "թուլությունը"), UpdateFromAlphaFunc(self._dummy, lambda m, a: self.cl.update(
            top=-swing * 0.8 * math.sin(a * PI), bot=-swing * 0.8 * math.sin(a * PI))), run_time=0.7,
            what="weakness")
        live = VGroup(live1, live2)

        # the loop: back to frame 0
        def to_frame0():
            self.drop(live, div, t)
            self.add(self.frame0())

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="to frame 0")
