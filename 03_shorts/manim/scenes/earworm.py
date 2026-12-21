"""Earworm Short (03_shorts/earworm): why a song keeps playing in your head. Frame 0: the title over the brain mascot
next to a music player that has stopped (a struck-out speaker), while a thought bubble above the brain holds the
teal loop of notes, still circling. Then the name (involuntary musical imagery, «ականջի որդ», a teal worm with
headphones) and how common it is (10 people, 9 get a loop; 89,2%), the gap study (two song strips with a silence:
in the familiar one the brain fills the gap with dashed, imagined bars and its hearing area lights; in the unknown
one nothing), the chorus (a song as blocks, the three choruses stack and bend into the loop), what switches it on
(a shelf of songs: the recently, often heard one; a word, a person, a place), sticky tunes (an invented melody:
faster, an up-then-down arch, a leap and repeated notes on the highlighter), gum against tapping (a shared "mouth
planner" gear), a task that is absorbing but not too hard (a slider and the loop's size), and the close.
Timed from earworm/build/timeline.json (DECISIONS #42, #44, #53). Facts: earworm/FACTS.md, plan: earworm/PLAN.md.

Hayk, 2026-12-20: keep key text and drawings off the right edge (a platform sidebar sits there): below the title zone
everything stays inside x 70-930, so the picture is centred on x 505, not 540; sources as src_pill cards; captions
a bit lower: this scene sets overlay.CAP_TOP 60 px lower (1270) for itself only, the shared default stays.

Colours (one meaning each): teal = music, heard or imagined (the loop of notes, sound bars, the worm); pink = the
brain (the mascot and the schematic brain); yellow = the highlighter (the thing to remember); mint = title brushes.
Solid bars = sound that is there, dashed bars = sound only in the head.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py earworm-try -- uv run manim --disable_caching -o earworm_try scenes/earworm.py Earworm
  python lock.py earworm-preview -- uv run manim --disable_caching -o earworm_preview scenes/earworm.py Earworm
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py earworm --preview
Scaffolded by new_scene.py on 2026-12-20.
"""
import math
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head  # noqa: E402
from props import note, pictogram, house, gear, heart  # noqa: E402
import overlay as _overlay  # noqa: E402

_overlay.CAP_TOP = 1270  # Hayk 2026-12-20: "I'd prefer the subtitles to be a bit lower" (shared default 1210)

# ---------------------------------------------------------------- words on screen (from the beats)
W_T1, W_T2 = "Ինչո՞ւ է երգը", "գլխումդ պտտվում"
W_TERM = "ակամա երաժշտական պատկերացում"
W_FOLK = "«ականջի որդ»"
W_EN = "earworm"
W_PCT = "89,2%"
W_PCT_SUB = "մոտ 10-ից 9"
W_WEEKLY = "գոնե շաբաթը մեկ անգամ"
SRC_NAME = "Liikkanen, 2012 · 12 519 հարցվող, Ֆինլանդիա"
W_NOSOUND = "Երգ՝ առանց ձայնի"
W_FAMILIAR, W_UNKNOWN = "ծանոթ", "անծանոթ"
W_SILENCE = "լռություն"
W_HEARD = "լսում են"
W_NOTHING = "ոչինչ"
W_SCHEME = "սխեմա"
SRC_GAP = "Kraemer et al., Nature, 2005"
W_VERSE, W_CHORUS = "տուն", "կրկներգ"
W_X3 = "3 անգամ"
SRC_CHORUS = "Williamson et al., 2014 · Liikkanen & Jakubowski, 2020"
W_WHAT = "Ի՞նչն է միացնում"
W_MEMORY = "հիշողություն"
W_RECENT = "վերջերս, հաճախ"
W_WORD, W_PERSON, W_PLACE = "բառ", "մարդ", "վայր"
SRC_TRIGGER = "Williamson et al., 2012"
W_PEOPLE = "3000 մարդ"
W_FAST = "ավելի արագ"
W_SHAPE = "ծանոթ ձև"
W_LEAP = "անսովոր թռիչք"
W_REPEAT = "կրկնվող նոտաներ"
W_INVENTED = "հորինված մեղեդի"
SRC_STICKY = "Jakubowski et al., 2017"
W_HOW = "Ինչպե՞ս ազատվել"
W_GUM, W_TAP = "մաստակ", "մատներով թխկթխկոց"
W_PLANNER = "բերանի շարժումների պլանավորում"
W_INNER = "ներքին երգ"
W_CHEW = "ծամել"
SRC_GUM = "Beaman et al., 2015"
W_EASY, W_MID, W_HARD = "հեշտ", "կլանող", "չափից դժվար"
SRC_TASK = "Hyman et al., 2013"
W_TAKE1, W_TAKE2 = "Ուղեղը նվագում է առանց ձայնի", "ու մոռանում է կանգնեցնել"

# ---------------------------------------------------------------- colours of this video (all from paper.py)
RING = mix(TEAL, PANEL, 0.45)      # the loop's track
SOFT_TEAL = mix(TEAL, PANEL, 0.55)
BRAINC = mix(PINK, PANEL, 0.45)    # the schematic brain
GREYB = mix(INK, PANEL, 0.78)      # grey song blocks, dim things
TEAL_T = mix(TEAL, INK, 0.35)      # teal words: darker for contrast on the cream paper

CX = 505  # the picture's centre line: the right 150 px stay free for the platforms' sidebar


# ---------------------------------------------------------------- the loop of notes (the earworm's symbol)
class NoteLoop(VGroup):
    """A ring with n notes that circle it clockwise (the tune playing in the head). The notes follow the ring, so
    moving or scaling the whole group keeps them on it. spin() starts the circling; .speed in radians per second."""

    def __init__(self, c: np.ndarray, r: float = 110, n: int = 6, speed: float = 1.4):
        super().__init__()
        h = max(24.0, r * 0.38)
        self.ring = Circle(radius=px(r), stroke_color=RING, stroke_width=sw(max(5.0, r / 11))).move_to(c)
        self.heads = VGroup()
        for a in (PI / 2 + 0.6, -PI / 2 + 0.6):
            p = c + px(r) * np.array([math.cos(a), math.sin(a), 0])
            d = np.array([math.sin(a), -math.cos(a), 0])  # clockwise tangent
            tri = Triangle(fill_color=RING, fill_opacity=1, stroke_width=0).scale(px(max(10.0, r / 6)))
            tri.rotate(math.atan2(d[1], d[0]) - PI / 2).move_to(p)
            self.heads.add(tri)
        self.notes = VGroup()
        for _ in range(n):
            disc = Circle(radius=px(h * 0.62), fill_color=PANEL, fill_opacity=1, stroke_color=TEAL,
                          stroke_width=sw(max(2.5, h / 14)))
            nt = note(h, TEAL).move_to(disc)
            self.notes.add(remember(VGroup(disc, nt)))
        self.n, self.phase, self.speed = n, 0.6, speed
        self.add(self.ring, self.heads, self.notes)
        self.place()

    def place(self):
        c, r = self.ring.get_center(), self.ring.width / 2
        for i, nt in enumerate(self.notes):
            a = self.phase + TAU * i / self.n
            nt.move_to(c + r * np.array([math.cos(a), math.sin(a), 0]))

    def spin(self, on: bool = True) -> "NoteLoop":
        self.clear_updaters()
        if on:
            def upd(m, dt):
                m.phase -= m.speed * dt
                m.place()
            self.add_updater(upd)
        return self

    def fade_notes(self, idx, to: float, **kw) -> Animation:
        """Fade some notes to `to` (0-1) while the loop keeps circling."""
        state = {"cur": None}

        def upd(m, a):
            if state["cur"] is None:
                state["cur"] = {i: m.notes[i].submobjects[0].get_fill_opacity() for i in idx}
            for i in idx:
                c0 = state["cur"][i]
                set_alpha(m.notes[i], c0 + (to - c0) * a)
        return UpdateFromAlphaFunc(self, upd, suspend_mobject_updating=False, **kw)


# ---------------------------------------------------------------- small drawings
def speaker(h: float = 56, color: str = INK) -> VGroup:
    """A loudspeaker sign (box and cone), centred on ORIGIN."""
    s = h
    box = poly([(-0.5 * s, -0.18 * s), (-0.2 * s, -0.18 * s), (-0.2 * s, 0.18 * s), (-0.5 * s, 0.18 * s)], color, None, 0)
    cone = poly([(-0.2 * s, -0.18 * s), (0.12 * s, -0.45 * s), (0.12 * s, 0.45 * s), (-0.2 * s, 0.18 * s)], color, None, 0)
    return VGroup(box, cone).move_to(ORIGIN)


def player_card(x0: float, y0: float, x1: float, y1: float) -> VGroup:
    """A music player that has stopped: cover with a note, two title lines, a full progress bar, a speaker (.spk)."""
    card_ = rrect(x0, y0, x1, y1, PANEL, INK, LINE_W, 30)
    cov = rrect(x0 + 24, y0 + 24, x0 + 124, y0 + 124, TEAL, INK, 5, 18)
    cn = note(58, PANEL).move_to(cov)
    l1 = rrect(x0 + 146, y0 + 44, x1 - 30, y0 + 64, FAINT, None, 0, 10)
    l2 = rrect(x0 + 146, y0 + 82, x0 + 146 + (x1 - x0 - 176) * 0.6, y0 + 98, mix(FAINT, PANEL, 0.4), None, 0, 8)
    ty = y0 + 165
    fill = rrect(x0 + 24, ty - 7, x1 - 110, ty + 7, TEAL, None, 0, 7)
    knob = dot(13, TEAL, INK, 3).move_to(P(x1 - 110, ty))
    spk = speaker(44).move_to(P(x1 - 66, ty))
    g = VGroup(card_, cov, cn, l1, l2, fill, knob, spk)
    g.spk = spk
    return g


def worm(h: float = 150) -> VGroup:
    """The earworm: a teal worm with an ink outline, a face and headphones, centred on ORIGIN."""
    pts = [np.array([px(x), px(math.sin(x / 38.0) * 18), 0]) for x in np.linspace(-150, 70, 16)]
    out = VMobject(stroke_color=INK, stroke_width=sw(46)).set_points_smoothly(pts)
    body = VMobject(stroke_color=TEAL, stroke_width=sw(34)).set_points_smoothly(pts)
    for m in (out, body):
        m.joint_type = LineJointType.ROUND
        m.cap_style = CapStyleType.ROUND
    hc = pts[-1] + np.array([px(34), px(10), 0])
    head = Circle(radius=px(40), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(hc)
    eye = dot(6, INK).move_to(hc + np.array([px(12), px(10), 0]))
    smile = Arc(radius=px(14), start_angle=-0.85 * PI, angle=0.6 * PI, stroke_color=INK, stroke_width=sw(4)).move_to(
        hc + np.array([px(16), px(-12), 0]))
    band = Arc(radius=px(46), start_angle=0.1 * PI, angle=0.8 * PI, stroke_color=INK, stroke_width=sw(8)).move_to(
        hc + np.array([0, px(26), 0]))
    cup = RoundedRectangle(width=px(22), height=px(34), corner_radius=px(8), fill_color=INK, fill_opacity=1,
                           stroke_width=0).move_to(hc + np.array([px(-38), px(4), 0]))
    g = VGroup(out, body, head, eye, smile, band, cup)
    return g.scale(h / 150).move_to(ORIGIN)


def brain_side(h: float = 130) -> VGroup:
    """A schematic brain seen from the side (front to the right): body, folds, cerebellum, and .area, the hearing
    region low on the side (lit by filling it teal)."""
    w = h * 1.35
    pts = []
    for t in np.linspace(0, TAU, 40, endpoint=False):
        x, y = math.cos(t) * w / 2, math.sin(t) * h / 2
        if y < 0:
            y *= 0.75  # flatter bottom
        pts.append(np.array([px(x), px(y), 0]))
    body = VMobject(fill_color=BRAINC, fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
    body.set_points_smoothly(pts + [pts[0]])
    cer = Ellipse(width=px(w * 0.3), height=px(h * 0.24), fill_color=mix(PINK, PANEL, 0.3), fill_opacity=1,
                  stroke_color=INK, stroke_width=sw(4)).move_to(np.array([px(-w * 0.3), px(-h * 0.36), 0]))
    folds = VGroup(*[Arc(radius=px(h * r), start_angle=a, angle=0.5 * PI, stroke_color=mix(INK, BRAINC, 0.45),
                         stroke_width=sw(3)).move_to(np.array([px(x), px(y), 0]))
                     for r, a, x, y in ((0.22, 0.2, -w * 0.12, h * 0.2), (0.18, 1.6, w * 0.18, h * 0.18),
                                        (0.16, 3.0, w * 0.02, h * 0.02))])
    area = Ellipse(width=px(w * 0.42), height=px(h * 0.2), fill_color=BRAINC, fill_opacity=1, stroke_color=INK,
                   stroke_width=sw(3)).rotate(-0.12).move_to(np.array([px(w * 0.06), px(-h * 0.2), 0]))
    g = VGroup(cer, body, folds, area)
    g.area = area
    return g


def bar_heights(n: int, seed: int) -> list[float]:
    rng = np.random.default_rng(seed)
    v = rng.uniform(0.25, 1.0, n)
    v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")
    return list(0.25 + 0.75 * (v - v.min()) / (v.max() - v.min()))


def song_strip(x0: float, x1: float, y: float, g0: float, g1: float, seed: int, h: float = 110):
    """Sound bars from x0 to x1 around y with a silence from g0 to g1. Returns (solid bars, dashed ghost bars in the
    gap, the gap's dashed frame with its label)."""
    xs = list(np.arange(x0 + 6, x1, 20))
    hs = bar_heights(len(xs), seed)
    solid, ghost = VGroup(), VGroup()
    for x, k in zip(xs, hs):
        bh = h * k
        if g0 - 6 <= x <= g1 + 6:
            r = rrect(x - 5, y - bh / 2, x + 5, y + bh / 2, None, TEAL, 3, 5)
            ghost.add(DashedVMobject(r, num_dashes=6, dashed_ratio=0.55))
        else:
            solid.add(rrect(x - 5, y - bh / 2, x + 5, y + bh / 2, TEAL, None, 0, 5))
    frame = DashedVMobject(rrect(g0 - 14, y - h / 2 - 18, g1 + 14, y + h / 2 + 18, None, DIM, 3, 16),
                           num_dashes=40, dashed_ratio=0.5)
    lbl = lab(W_SILENCE, 34, DIM, 750).move_to(P((g0 + g1) / 2, y - h / 2 - 40))
    return solid, ghost, VGroup(frame, lbl)


def playhead(x: float, y: float, h: float = 160) -> VGroup:
    line = Line(P(x, y - h / 2), P(x, y + h / 2), stroke_color=INK, stroke_width=sw(5))
    tri = Triangle(fill_color=INK, fill_opacity=1, stroke_width=0).scale(px(12)).rotate(PI).move_to(P(x, y - h / 2 - 8))
    return VGroup(line, tri).set_z_index(Z_TEXT - 2)


def block(x0: float, x1: float, y: float, fill: str, h: float = 84) -> RoundedRectangle:
    return rrect(x0, y - h / 2, x1, y + h / 2, fill, INK, 5, 16)


def song_card(x: float, y: float) -> VGroup:
    """A song on the memory shelf: a standing card with a note and two lines."""
    c = rrect(x - 52, y - 72, x + 52, y + 72, PANEL, INK, 5, 16)
    n = note(46, TEAL).move_to(P(x, y - 22))
    l1 = rrect(x - 32, y + 28, x + 32, y + 38, FAINT, None, 0, 5)
    l2 = rrect(x - 32, y + 48, x + 12, y + 56, mix(FAINT, PANEL, 0.4), None, 0, 4)
    return VGroup(c, n, l1, l2)


def word_bubble(x: float, y: float) -> VGroup:
    b = speech_bubble(x - 74, y - 48, x + 74, y + 34, (x - 30, y + 66))
    t = lab("«...»", 40, INK, 900).move_to(P(x, y - 8))
    return VGroup(b, t)


def metronome(x: float, y: float, h: float = 200) -> VGroup:
    """A metronome standing on (x, y); its arm swings (an updater), .speed sets the tempo."""
    body = poly([(x - h * 0.32, y), (x + h * 0.32, y), (x + h * 0.14, y - h), (x - h * 0.14, y - h)], PANEL, INK, 5)
    face = poly([(x - h * 0.2, y - h * 0.18), (x + h * 0.2, y - h * 0.18), (x + h * 0.09, y - h * 0.9),
                 (x - h * 0.09, y - h * 0.9)], mix(YELLOW, PANEL, 0.6), None, 0)
    pivot = P(x, y - h * 0.18)
    arm = Line(pivot, pivot + UP * px(h * 0.78), stroke_color=INK, stroke_width=sw(6))
    wt = RoundedRectangle(width=px(h * 0.16), height=px(h * 0.1), corner_radius=px(4), fill_color=TEAL,
                          fill_opacity=1, stroke_color=INK, stroke_width=sw(3)).move_to(pivot + UP * px(h * 0.55))
    swing = VGroup(arm, wt)
    g = VGroup(body, face, swing)
    g.swing, g.pivot, g.ang, g.t, g.speed = swing, pivot, 0.0, 0.0, 1.0

    def upd(m, dt):
        m.t += dt * m.speed
        a = 0.42 * math.sin(m.t * PI)
        m.swing.rotate(a - m.ang, about_point=m.pivot)
        m.ang = a
    g.tick = upd
    return g


def hand(x: float, y: float, s: float = 1.0) -> VGroup:
    """A hand seen from the side, fingers down on a table at y; .tapper is the updater that makes the fingers tap."""
    palm = rrect(x - 90 * s, y - 150 * s, x + 70 * s, y - 70 * s, SKIN, INK, 5, 30)
    thumb = rrect(x + 50 * s, y - 120 * s, x + 110 * s, y - 88 * s, SKIN, INK, 5, 16)
    fingers = VGroup(*[rrect(x + (-80 + 36 * i) * s, y - 92 * s, x + (-52 + 36 * i) * s, y - 4 * s, SKIN, INK, 5, 14)
                       for i in range(4)])
    table = Line(P(x - 150 * s, y), P(x + 150 * s, y), stroke_color=INK, stroke_width=sw(6))
    g = VGroup(table, fingers, palm, thumb)
    g.fingers, g.t, g.lift = fingers, 0.0, [0.0] * 4

    def upd(m, dt):
        m.t += dt
        for i, f in enumerate(m.fingers):
            v = max(0.0, math.sin(m.t * 9 - i * 1.1)) * 16
            f.shift(UP * px(v - m.lift[i]))
            m.lift[i] = v
    g.tapper = upd
    return g


def chewer(x: float, y: float, size: float = 150) -> Head:
    """A face; .chew is the updater that opens and closes the mouth."""
    h = Head(size, face="flat").move_to(P(x, y))
    h.tt = 0.0

    def upd(m, dt):
        m.tt += dt
        k = abs(math.sin(m.tt * 6))
        m.face = dict(m.face, o=1.0 + 9.0 * k, w=18.0 + 6 * k)
        m.refresh()
    h.chew = upd
    return h


def gum_stick(x: float, y: float) -> VGroup:
    st = rrect(x - 70, y - 20, x + 70, y + 20, PANEL, INK, 5, 10)
    band = rrect(x - 24, y - 20, x + 24, y + 20, SOFT_TEAL, INK, 5, 0)
    return VGroup(st, band)


def sudoku(cx: float, cy: float, size: float = 230) -> VGroup:
    c = size / 4
    g = VGroup(rrect(cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2, PANEL, INK, 6, 10))
    for i in range(1, 4):
        w = 5 if i == 2 else 2.5
        g.add(Line(P(cx - size / 2 + c * i, cy - size / 2), P(cx - size / 2 + c * i, cy + size / 2),
                   stroke_color=INK, stroke_width=sw(w)))
        g.add(Line(P(cx - size / 2, cy - size / 2 + c * i), P(cx + size / 2, cy - size / 2 + c * i),
                   stroke_color=INK, stroke_width=sw(w)))
    for (r, k, d) in ((0, 0, "1"), (0, 3, "4"), (1, 1, "3"), (2, 2, "2"), (3, 0, "4"), (3, 2, "1")):
        g.add(lab(d, 40, INK, 850).move_to(P(cx - size / 2 + c * (k + 0.5), cy - size / 2 + c * (r + 0.5))))
    return g


def stop_button(x: float, y: float) -> VGroup:
    b = dot(44, PANEL, INK, 5)
    sq = Square(side_length=px(30), fill_color=PINK, fill_opacity=1, stroke_width=0)
    return VGroup(b, sq).move_to(P(x, y)).set_z_index(Z_TEXT)


# melody of the sticky beat: an invented tune (pitch steps). Up, then down (the arch), a leap 4 -> 8 at notes 4-5,
# three repeated notes at 6-8.
MELODY = [1, 2, 3, 3, 4, 8, 6, 6, 6, 5, 4, 3, 2, 1]
LEAP = (4, 5)
REPS = (6, 7, 8)


# ---------------------------------------------------------------- the scene
class Earworm(KitScene):
    SHORT = "earworm"
    BEATS = ["hook", "name", "gap", "chorus", "trigger", "sticky", "gum", "task", "takeaway"]
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)

    def construct(self):
        self.src = None
        self.on = []  # what is on screen in the picture zone, dropped at the next cut
        self.run_beats(self.BEATS)

    # ---- helpers (as in spotify_shuffle)
    def show(self, t: float, *mobs, run_time: float = 0.4, what: str = "show", shift=None, scale=None, sfx=None,
             sfx_when="end"):
        kw = {k_: v for k_, v in (("shift", shift), ("scale", scale)) if v is not None}
        self.play_at(t, *[FadeIn(m, **kw) for m in mobs], run_time=run_time, what=what, sfx=sfx, sfx_when=sfx_when)
        self.on += list(mobs)

    def keep(self, *mobs):
        self.add(*mobs)
        self.on += list(mobs)

    def set_src(self, t: float, text: str | None, y: float = 1150, now: bool = False):
        old = self.src
        new = src_pill(text, y=y, x=CX) if text else None
        if now:
            self.drop(old)
            if new is not None:
                self.add(new)
        else:
            anims = ([FadeOut(old)] if old is not None else []) + ([FadeIn(new, shift=DOWN * px(10))] if new else [])
            if anims:
                self.play_at(t, *anims, run_time=0.35, what="source")
            self.drop(old)
        self.src = new

    def clear(self):
        self.drop(*self.on)
        self.on = []

    def cut_to(self, t: float, build, src: str | None = None, what: str = "cut"):
        def swap():
            self.clear()
            self.set_src(0, src, now=True)
            build()

        self.soft_cut(t, swap, y0=150, what=what)

    def headline(self, text: str, y: float = 230, size: float = 64) -> VGroup:
        t = lab(text, size, INK, 900).move_to(P(540, y))
        return VGroup(hilite(t, MINT), t)

    # ---- frame 0 (the thumbnail, and the loop's last picture)
    def frame0(self) -> list:
        t = two_lines(W_T1, W_T2, size1=76, size2=72, y1=205, y2=295)
        pl = player_card(80, 420, 470, 630)
        cross = cross_mark(34).move_to(pl.spk.get_center() + RIGHT * px(40)).set_z_index(Z_TEXT)
        bub = thought_bubble(520, 400, 925, 790, tail=[(470, 845, 20), (430, 890, 13)])
        loop = NoteLoop(P(722, 595), r=125, n=6).spin()
        br = Brain(width_px=290, face="worried", look=(0.6, 0.6)).place(P(330, 1110))
        br.idle()
        self.f0 = dict(t=t, pl=pl, cross=cross, bub=bub, loop=loop, br=br)
        return [pl, cross, bub, loop, br, t]

    # ---- 1. hook
    def hook(self):
        T, k = self.T, "hook"
        parts = self.frame0()
        self.add(*parts)
        self.on += parts
        f = self.f0
        self.wait(1 / config.frame_rate)
        self.play_at(T.word(k, "հնչում"), pop(f["loop"].ring, 1.08), f["br"].face_to("surprised", look=(0.7, 0.8)),
                     run_time=0.5, what="still playing")
        self.at(T.word(k, "նորից"), "again")
        f["loop"].speed = 3.4
        self.play_at(T.word(k, "նորից", 1), pop(f["bub"], 1.03), run_time=0.45, what="again 2", sfx="swish")
        f["loop"].speed = 1.4
        self.play_at(T.word(k, "Ինչո՞ւ"), f["br"].pose_to("shrug", face="worried", look=(0, 0)), run_time=0.5,
                     what="why")

    # ---- 2. name
    def name(self):
        T, k = self.T, "name"
        term = chip(W_TERM, PANEL, INK, size=42, weight=850, line=INK, pad=(26, 16), radius=24).move_to(P(CX, 430))
        w = worm(170).move_to(P(CX - 215, 660))
        folk = lab(W_FOLK, 54, INK, 900).move_to(P(CX + 190, 630))
        en = chip(W_EN, SOFT_TEAL, INK, size=32, weight=850, line=None, pad=(18, 8), radius=16).move_to(P(CX + 190, 710))

        self.cut_to(T.start(k) - 0.4, lambda: None, src=None, what="to name")
        self.show(T.word(k, "ակամա"), term, shift=UP * px(14), what="term")
        self.play_at(T.word(k, "ականջի"), FadeIn(w, shift=RIGHT * px(40)), FadeIn(folk), FadeIn(en, shift=UP * px(10)),
                     run_time=0.5, what="earworm", sfx="pop", sfx_when="end")
        self.on += [w, folk, en]
        self.play(Wiggle(w, scale_value=1.05, rotation_angle=0.02 * TAU), run_time=0.6)
        # «Ֆինլանդիայում»: the words leave; a crowd of 10
        people = VGroup(*[pictogram(110, INK) for _ in range(10)])
        for i, p in enumerate(people):
            p.move_to(P(CX - 300 + 150 * (i % 5), 800 + 230 * (i // 5)))
        small = VGroup(term, w, folk, en)
        self.play_at(T.word(k, "Ֆինլանդիայում"), FadeOut(small),
                     LaggedStart(*[FadeIn(p, shift=UP * px(16)) for p in people], lag_ratio=0.06), run_time=0.9,
                     what="crowd")
        self.drop(small)
        self.on = [people]
        self.set_src(self.now, SRC_NAME)
        # «10-ից 9»: nine of them get a loop over the head
        loops = [NoteLoop(p.get_top() + UP * px(52), r=32, n=3, speed=2.2) for p in people[:9]]
        self.play_at(T.word(k, "10-ից"), LaggedStart(*[FadeIn(l_, scale=0.4) for l_ in loops], lag_ratio=0.12),
                     *[p.animate.set_fill(TEAL) for p in people[:9]], run_time=0.5, what="nine",
                     sfx="pluck2", sfx_when="mid")
        for l_ in loops:
            l_.spin()
        self.on += loops
        pct = VGroup(rrect(CX - 230, 380, CX + 230, 540, PANEL, INK, LINE_W, 28),
                     lab(W_PCT, 80, INK, 900).move_to(P(CX, 440)),
                     lab(W_PCT_SUB, 34, DIM, 750).move_to(P(CX, 507))).set_z_index(Z_TEXT + 3)
        self.show(T.word(k, "9-ն"), pct, scale=0.8, run_time=0.45, what="89,2%", sfx="ding")
        weekly = chip(W_WEEKLY, YELLOW, INK, size=32, weight=850, line=None, pad=(20, 10), radius=18).move_to(P(CX, 590))
        self.show(T.word(k, "գոնե"), weekly, shift=UP * px(10), what="weekly")

    # ---- 3. gap
    def gap(self):
        T, k = self.T, "gap"
        hl = self.headline(W_NOSOUND)
        ya, yb = 580, 900
        x0, x1, g0, g1 = 110, 740, 400, 560
        sa, ga, fa = song_strip(x0, x1, ya, g0, g1, 509)
        sb, gb, fb = song_strip(x0, x1, yb, g0, g1, 510)
        ca = chip(W_FAMILIAR, PANEL, INK, size=32, weight=850, line=INK, pad=(16, 8), radius=16,
                  icon=heart(30)).move_to(P(x0 + 95, ya - 120))
        cb = chip(W_UNKNOWN, PANEL, INK, size=32, weight=850, line=INK, pad=(16, 8), radius=16).move_to(P(x0 + 95, yb - 120))
        ba = brain_side(110).move_to(P(845, ya))
        bb = brain_side(110).move_to(P(845, yb))
        tag_ = tag(W_SCHEME).move_to(P(845, yb + 110))

        self.cut_to(T.start(k) - 0.4, lambda: self.keep(hl), src=SRC_GAP, what="to gap")
        self.play_at(T.word(k, "հետազոտության"),
                     LaggedStart(*[FadeIn(m, shift=UP * px(8)) for m in sa], lag_ratio=0.02),
                     LaggedStart(*[FadeIn(m, shift=UP * px(8)) for m in sb], lag_ratio=0.02),
                     FadeIn(ca), FadeIn(cb), FadeIn(ba), FadeIn(bb), FadeIn(tag_), run_time=1.0, what="strips")
        self.on += [sa, sb, ca, cb, ba, bb, tag_]
        self.show(T.word(k, "լռություն"), fa, fb, scale=0.9, what="silences")
        # familiar: the playhead runs; in the gap the dashed bars appear and the hearing area lights
        pa = playhead(x0, ya)
        self.play_at(T.word(k, "Ծանոթ") - 0.1, FadeIn(pa), run_time=0.2, what="playhead a")
        self.on.append(pa)
        sp = 260.0  # px per second
        self.play(pa.animate(rate_func=linear).move_to(P(g0, ya)), run_time=(g0 - x0) / sp)
        self.play(pa.animate(rate_func=linear).move_to(P(g1, ya)),
                  LaggedStart(*[Create(gh) for gh in ga], lag_ratio=1.0, rate_func=linear), run_time=1.0)
        self.on.append(ga)
        heard = lab(W_HEARD, 34, TEAL_T, 850).move_to(P((g0 + g1) / 2, ya + 95))
        self.show(T.word(k, "լսում"), heard, shift=UP * px(8), what="heard")
        glow = ba.area.copy().set_fill(TEAL, 1).set_z_index(1)
        self.play_at(T.word(k, "լսողական"), FadeIn(glow), pop(ba, 1.12), run_time=0.5, what="area lights",
                     sfx="chime", sfx_when="end")
        self.on.append(glow)
        self.play(pa.animate(rate_func=linear).move_to(P(x1, ya)), run_time=0.7)
        # unknown: the same run, the gap stays empty, nothing lights
        pb = playhead(x0, yb)
        self.play_at(T.word(k, "Անծանոթների") - 0.1, FadeIn(pb), run_time=0.15, what="playhead b")
        self.on.append(pb)
        self.play(pb.animate(rate_func=linear).move_to(P(g1 + 20, yb)), run_time=1.0)
        nothing = lab(W_NOTHING, 34, DIM, 850).move_to(P((g0 + g1) / 2, yb))
        self.show(T.word(k, "ոչինչ"), nothing, what="nothing")
        self.play(pb.animate(rate_func=linear).move_to(P(x1, yb)), run_time=0.5)

    # ---- 4. chorus
    def chorus(self):
        T, k = self.T, "chorus"
        y = 520
        parts = [("V", 138), ("C", 110), ("V", 138), ("C", 110), ("B", 92), ("C", 110)]
        total = sum(w for _, w in parts) + 10 * (len(parts) - 1)
        x = CX - total / 2
        blocks, kinds = [], []
        for kind, w in parts:
            blocks.append(block(x, x + w, y, GREYB, h=104))
            kinds.append(kind)
            x += w + 10
        choruses = [b for b, kd in zip(blocks, kinds) if kd == "C"]
        rest = [b for b in blocks if b not in choruses]
        lv = lab(W_VERSE, 32, DIM, 750).move_to(blocks[0].get_bottom() + DOWN * px(32))
        lcs = VGroup(*[lab(W_CHORUS, 30, TEAL_T, 850).move_to(b.get_bottom() + DOWN * px(32)) for b in choruses])

        self.cut_to(T.start(k) - 0.4, lambda: None, src=SRC_CHORUS, what="to chorus")
        self.play_at(T.word(k, "ամբողջ"), LaggedStart(*[FadeIn(b, shift=UP * px(14)) for b in blocks], lag_ratio=0.1),
                     run_time=0.7, what="song")
        self.on += blocks
        self.show(T.word(k, "կարճ"), lv, what="verse label")
        self.play_at(T.word(k, "կրկներգը"), *[b.animate.set_fill(TEAL) for b in choruses], FadeIn(lcs), run_time=0.45,
                     what="choruses")
        self.on.append(lcs)
        # «մի քանի անգամ»: the three choruses come down and stack
        stack_y = 830
        x3 = lab(W_X3, 34, INK, 850).move_to(P(CX + 170, stack_y))
        self.play_at(T.word(k, "անգամ"), *[c.animate.move_to(P(CX, stack_y - 28 + 28 * i)) for i, c in enumerate(choruses)],
                     FadeOut(lcs), run_time=0.7, what="stack", sfx="swish")
        self.drop(lcs)
        self.on.remove(lcs)
        self.show(self.now, x3, what="x3", run_time=0.3)
        # «հիշողությունն»: the stack becomes one thick block
        thick = block(CX - 70, CX + 70, stack_y, TEAL, h=150)
        self.play_at(T.word(k, "հիշողությունն"), *[Transform(c, thick.copy()) for c in choruses], run_time=0.6,
                     what="one block")
        self.drop(*choruses[1:])
        one = choruses[0]
        # the rest fades; «Կտորը վերջանում»: the block bends into the loop
        lc = P(CX, 780)
        loop = NoteLoop(lc, r=175, n=6, speed=1.6)
        ring_t = Circle(radius=px(175), stroke_color=RING, stroke_width=sw(14), fill_opacity=0).move_to(lc)
        self.play_at(T.word(k, "Կտորը"), *[FadeOut(b) for b in rest], FadeOut(lv), FadeOut(x3),
                     Transform(one, ring_t), run_time=0.8, what="bend")
        self.drop(*rest, lv, x3, one)
        self.on = []
        loop.notes.set_opacity(0)
        self.add(loop)
        self.on.append(loop)
        self.play(loop.notes.animate.set_opacity(1), run_time=0.3)
        loop.spin()
        self.sfx("ding")
        # «սկզբից»: a yellow dot runs round once and starts again
        dot_ = dot(22, YELLOW, INK, 4).set_z_index(Z_TEXT).move_to(lc + UP * px(175))
        path = Circle(radius=px(175), arc_center=lc).rotate(PI / 2, about_point=lc)
        path.reverse_direction()
        self.play_at(T.word(k, "սկզբից") - 0.5, FadeIn(dot_), run_time=0.15, what="dot")
        self.play(MoveAlongPath(dot_, path, rate_func=linear), run_time=0.9)
        self.play(pop(dot_, 1.6), run_time=0.25)
        self.on.append(dot_)

    # ---- 5. trigger
    def trigger(self):
        T, k = self.T, "trigger"
        shelf_y = 700
        xs = [180, 300, 420, 540, 660]
        cards = [song_card(x, shelf_y - 76) for x in xs]
        shelf = rrect(100, shelf_y, 740, shelf_y + 22, mix(YELLOW, INK, 0.25), INK, 5, 6)
        mem = chip(W_MEMORY, PANEL, DIM, size=28, weight=850, line=DIM, pad=(16, 8), radius=16).move_to(P(420, 768))
        loop = NoteLoop(P(820, 450), r=80, n=5, speed=1.5)
        q = self.headline(W_WHAT)

        self.cut_to(T.start(k) - 0.4, lambda: self.keep(shelf, *cards, mem), src=SRC_TRIGGER, what="to trigger")
        self.show(T.word(k, "ի՞նչն"), q, shift=UP * px(10), what="question")
        # «վերջերս ... շատ անգամ»: the middle card steps out; plays tick up
        rc = cards[2]
        ticks = VGroup(*[rrect(382 + 16 * i, shelf_y - 200, 392 + 16 * i, shelf_y - 178, TEAL, None, 0, 4)
                         for i in range(5)])
        recent = lab(W_RECENT, 32, TEAL_T, 850).move_to(P(420, shelf_y - 228))
        self.play_at(T.word(k, "վերջերս"), rc.animate.shift(UP * px(16)), rc[0].animate.set_stroke(TEAL, width=sw(7)),
                     FadeIn(recent), run_time=0.4, what="recent")
        self.play_at(T.word(k, "շատ"), LaggedStart(*[FadeIn(t_, scale=0.3) for t_ in ticks], lag_ratio=0.25),
                     run_time=0.6, what="often")
        self.on += [ticks, recent]
        arr = arc_arrow(P(475, shelf_y - 180), P(735, 470), color=TEAL, angle=-0.35 * PI)
        self.play_at(T.word(k, "լսելը"), Create(arr), FadeIn(loop, scale=0.5), run_time=0.6, what="into the loop",
                     sfx="ding", sfx_when="end")
        loop.spin()
        self.on += [arr, loop]
        # three cues: a word, a person, a place, each bound to a song on the shelf
        cy = 960
        cues = [("բառ", W_WORD, word_bubble(200, cy - 14), cards[0]),
                ("մարդ", W_PERSON, Head(96, face="smile").move_to(P(420, cy)), cards[3]),
                ("վայր", W_PLACE, house(110).move_to(P(640, cy - 4)), cards[4])]
        for i, (wd, txt, ic, card_) in enumerate(cues):
            lbl = lab(txt, 34, INK, 850).move_to(P((200, 420, 640)[i], 1055))
            ln = DashedLine(ic.get_top() + UP * px(8), card_.get_bottom() + DOWN * px(34), stroke_color=TEAL,
                            stroke_width=sw(4), dash_length=px(12))
            self.play_at(T.word(k, wd), FadeIn(ic, scale=0.6), FadeIn(lbl), Create(ln),
                         card_[0].animate.set_stroke(TEAL, width=sw(7)), run_time=0.35, what=txt)
            self.on += [ic, lbl, ln]
        self.play_at(T.word(k, "միանում"), *[pop(c[3], 1.08) for c in cues], pop(loop, 1.12), run_time=0.5,
                     what="starts by itself")
        loop.speed = 2.6

    # ---- 6. sticky
    def sticky(self):
        T, k = self.T, "sticky"
        gx0, gx1, gy0, gy1 = 150, 900, 470, 880
        n = len(MELODY)
        step_x = (gx1 - gx0 - 60) / (n - 1)

        def pitch_y(p):
            return gy1 - 40 - (p - 1) * (gy1 - gy0 - 80) / 7

        pts = [(gx0 + 30 + i * step_x, pitch_y(p)) for i, p in enumerate(MELODY)]
        grid = VGroup(*[Line(P(gx0, pitch_y(p)), P(gx1, pitch_y(p)), stroke_color=FAINT,
                             stroke_width=sw(2.5)) for p in range(1, 9)])
        dots_ = VGroup(*[dot(17, TEAL, INK, 4).move_to(P(x, y)).set_z_index(3) for x, y in pts])
        inv = tag(W_INVENTED).move_to(P(260, gy1 + 50))
        people = chip(W_PEOPLE, PANEL, INK, size=40, weight=850, line=INK, pad=(20, 12), radius=20,
                      icon=pictogram(44, INK)).move_to(P(540, 235))

        self.cut_to(T.start(k) - 0.4, lambda: None, src=SRC_STICKY, what="to sticky")
        self.show(T.word(k, "3000"), people, shift=UP * px(10), what="3000")
        self.play_at(T.word(k, "Այդ"), FadeIn(grid), LaggedStart(*[FadeIn(d, scale=0.3) for d in dots_], lag_ratio=0.08),
                     FadeIn(inv), run_time=0.8, what="melody")
        self.on += [grid, dots_, inv]
        # «արագ»: a metronome; the notes play left to right, quickly
        met = metronome(830, 1095, 160)
        fast = lab(W_FAST, 32, INK, 850).move_to(P(650, 1030))
        self.play_at(T.word(k, "արագ"), FadeIn(met), FadeIn(fast, shift=LEFT * px(10)),
                     LaggedStart(*[pop(d, 1.5) for d in dots_], lag_ratio=0.18), run_time=1.0, what="fast")
        met.speed = 2.6
        met.add_updater(met.tick)
        self.on += [met, fast]
        # «բարձրանում ... իջնում»: the overall arch
        peak = 5
        smooth = [P(pts[0][0], pts[0][1] - 55), P(pts[3][0], pitch_y(5) - 60), P(pts[peak][0], pitch_y(8) - 70),
                  P(pts[9][0], pitch_y(6) - 60), P(pts[-1][0], pts[-1][1] - 55)]
        arch = VMobject(stroke_color=INK, stroke_width=sw(6)).set_points_smoothly(smooth)
        arch_d = DashedVMobject(arch, num_dashes=34, dashed_ratio=0.6)
        shape = lab(W_SHAPE, 32, INK, 850).move_to(P(845, pitch_y(6.6)))
        up_half, down_half = VGroup(*arch_d[:17]), VGroup(*arch_d[17:])
        self.show(T.word(k, "ծանոթ"), shape, shift=UP * px(8), what="shape")
        self.play_at(T.word(k, "բարձրանում"), Create(up_half, lag_ratio=0.5), run_time=0.7, what="up")
        self.play_at(T.word(k, "իջնում"), Create(down_half, lag_ratio=0.5), run_time=0.7, what="down")
        self.on += [up_half, down_half]
        # «թռիչքներ»: the leap on the highlighter; «կրկնվող»: the repeated notes
        a, b = dots_[LEAP[0]], dots_[LEAP[1]]
        leap_bar = Line(a.get_center(), b.get_center(), stroke_color=YELLOW, stroke_width=sw(26)).set_z_index(1)
        leap_l = chip(W_LEAP, PANEL, INK, size=32, weight=850, line=YELLOW, pad=(14, 6), radius=14).next_to(leap_bar, LEFT, buff=px(16)).shift(UP * px(40))
        self.play_at(T.word(k, "թռիչքներ"), Create(leap_bar), FadeIn(leap_l), run_time=0.45, what="leap",
                     sfx="ding", sfx_when="end")
        rr = VGroup(*[dots_[i] for i in REPS])
        rep_bar = RoundedRectangle(width=rr.width + px(30), height=px(48), corner_radius=px(20), fill_color=YELLOW,
                                   fill_opacity=1, stroke_width=0).move_to(rr).set_z_index(1)
        rep_l = chip(W_REPEAT, PANEL, INK, size=32, weight=850, line=YELLOW, pad=(14, 6), radius=14).move_to(P(700, pitch_y(8) - 95))
        self.play_at(T.word(k, "կրկնվող"), FadeIn(rep_bar), FadeIn(rep_l), run_time=0.4, what="repeats")
        self.on += [leap_bar, leap_l, rep_bar, rep_l]

    # ---- 7. gum
    def gum(self):
        T, k = self.T, "gum"
        hl = self.headline(W_HOW)
        self.cut_to(T.start(k) - 0.4, lambda: self.keep(hl), src=SRC_GUM, what="to gum")
        pa = rrect(80, 380, 485, 1080, PANEL, INK, 5, 30)
        pb = rrect(525, 380, 930, 1080, PANEL, INK, 5, 30)
        face = chewer(282, 790, 170)
        gs = gum_stick(282, 945)
        hd = hand(727, 930, 0.95)
        la = NoteLoop(P(282, 545), r=88, n=6, speed=1.6)
        lb = NoteLoop(P(727, 545), r=88, n=6, speed=1.6)
        ta = lab(W_GUM, 32, INK, 850).move_to(P(282, 1035))
        tb = lab(W_TAP, 29, INK, 850).move_to(P(727, 1035))
        self.play_at(T.word(k, "մաստակ"), FadeIn(pa), FadeIn(pb), FadeIn(face), FadeIn(gs), FadeIn(la), FadeIn(ta),
                     run_time=0.45, what="panels")
        la.spin()
        self.on += [pa, pb, face, gs, la, ta]
        self.play_at(T.word(k, "ծամելիս"), FadeOut(gs, shift=UP * px(80), scale=0.4), run_time=0.4, what="gum in")
        self.drop(gs)
        self.on.remove(gs)
        face.add_updater(face.chew)
        # «քիչ»: the gum loop thins out and slows
        self.play_at(T.word(k, "քիչ"), la.fade_notes([1, 2, 4, 5], 0.0), run_time=0.8, what="fewer")
        la.speed = 0.7
        chk = check_mark(54).move_to(P(440, 425)).set_z_index(Z_TEXT)
        self.show(self.now, chk, scale=0.4, run_time=0.25, what="check", sfx="ding")
        # «մատներով»: the tapping hand; its loop stays full
        self.play_at(T.word(k, "մատներով"), FadeIn(hd), FadeIn(lb), FadeIn(tb), run_time=0.4, what="tapping")
        lb.spin()
        hd.add_updater(hd.tapper)
        self.on += [hd, lb, tb]
        crs = cross_mark(44).move_to(P(885, 425)).set_z_index(Z_TEXT)
        self.show(T.word(k, "չէր"), crs, scale=0.4, run_time=0.25, what="no help", sfx="thud")
        # «Կարծես»: one shared planner: the inner song and chewing both need it
        gr = gear(170, teeth=9, fill=mix(YELLOW, PANEL, 0.4)).move_to(P(CX, 540))
        gl = chip(W_PLANNER, PANEL, INK, size=32, weight=850, line=INK, pad=(16, 8), radius=16).move_to(P(CX, 670))
        loop2 = NoteLoop(P(250, 920), r=82, n=5, speed=1.6)
        face2 = chewer(760, 920, 150)
        li = lab(W_INNER, 34, TEAL_T, 850).move_to(P(250, 1050))
        lc = lab(W_CHEW, 34, INK, 850).move_to(P(760, 1050))
        sch = tag(W_SCHEME).move_to(P(820, 420))
        l1 = Line(P(CX - 60, 700), P(300, 815), stroke_color=TEAL, stroke_width=sw(7))
        l2 = Line(P(CX + 60, 700), P(715, 825), stroke_color=GREYB, stroke_width=sw(7))

        def swap():
            self.clear()
            self.keep(gr, gl, loop2, face2, li, lc, sch, l1, l2)
            loop2.spin()
            gr.add_updater(lambda m, dt: m.rotate(-1.4 * dt))

        self.soft_cut(T.word(k, "Կարծես") - 0.25, swap, y0=340, what="planner")
        self.play_at(T.word(k, "օգտվում"), l1.animate.set_stroke(width=sw(12)), Indicate(gl, color=TEAL, scale_factor=1.04),
                     run_time=0.6, what="song uses it")
        face2.add_updater(face2.chew)
        self.play_at(T.word(k, "ծամելն"), l2.animate.set_stroke(INK, width=sw(12)),
                     l1.animate.set_stroke(GREYB, width=sw(7)), li.animate.set_fill(GREYB),
                     loop2.fade_notes([0, 1, 2, 3, 4], 0.2), run_time=0.6, what="chewing takes it")
        loop2.speed = 0.25

    # ---- 8. task
    def task(self):
        T, k = self.T, "task"
        sd = sudoku(270, 560, 240)
        loop = NoteLoop(P(720, 560), r=120, n=6, speed=1.6)
        ty = 880
        tx0, tx1 = 150, 860
        track = rrect(tx0, ty - 10, tx1, ty + 10, FAINT, None, 0, 10)
        pos = [(W_EASY, tx0 + 40), (W_MID, (tx0 + tx1) / 2), (W_HARD, tx1 - 60)]
        ticks = VGroup(*[Line(P(x, ty - 26), P(x, ty + 26), stroke_color=INK, stroke_width=sw(4)) for _, x in pos])
        labs = VGroup(*[lab(t_, 34, DIM if t_ == W_EASY else INK, 850).move_to(P(x, ty + 62)) for t_, x in pos])
        knob = dot(26, TEAL, INK, 5).move_to(P(pos[0][1], ty)).set_z_index(Z_TEXT)
        sch = tag(W_SCHEME).move_to(P(830, 380))

        def build():
            self.keep(sd, loop, track, ticks, labs, knob, sch)
            loop.spin()

        self.cut_to(T.start(k) - 0.4, build, src=SRC_TASK, what="to task")
        self.play_at(T.word(k, "կլանող"), knob.animate.move_to(P(pos[1][1], ty)), loop.animate.scale(0.55),
                     Indicate(labs[1], color=TEAL), run_time=0.7, what="absorbing", sfx="ding", sfx_when="end")
        self.play_at(T.word(k, "Չափից"), knob.animate.move_to(P(pos[2][1], ty)), loop.animate.scale(2.3),
                     Indicate(labs[2], color=PINK), run_time=0.8, what="too hard")
        loop.speed = 2.8
        self.play_at(T.word(k, "ականջի"), pop(loop, 1.08), Wiggle(sd, scale_value=1.04, rotation_angle=0.015 * TAU),
                     run_time=0.6, what="more earworms")

    # ---- 9. takeaway
    def takeaway(self):
        T, k = self.T, "takeaway"
        tl = two_lines(W_TAKE1, W_TAKE2, size1=58, size2=58, y1=205, y2=290, fit=900)
        bub = thought_bubble(520, 420, 925, 790, tail=[(470, 845, 20), (430, 890, 13)])
        lc = P(722, 605)
        loop = NoteLoop(lc, r=125, n=6)
        br = Brain(width_px=290, face="smile", look=(0.6, 0.6)).place(P(330, 1110))

        def build():
            self.keep(bub, loop, br)
            loop.spin()
            br.idle()

        self.cut_to(T.start(k) - 0.75, build, src=None, what="to takeaway")
        self.show(T.word(k, "Ուղեղդ"), tl[0], shift=UP * px(12), what="line 1")
        stop = stop_button(722, 605)
        self.play_at(T.word(k, "մոռանում"), FadeIn(tl[1]), FadeIn(tl[2], shift=UP * px(12)), FadeIn(stop, scale=0.5),
                     br.pose_to("shrug", face="grin", look=(0, 0)), run_time=0.5, what="line 2", sfx="chime",
                     sfx_when="end")
        self.on += [tl, stop]

        # the loop: after the end card starts, fade back to the frame-0 picture
        def to_frame0():
            self.clear()
            parts = self.frame0()
            self.add(*parts)
            self.on += parts

        self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6, what="loop")
