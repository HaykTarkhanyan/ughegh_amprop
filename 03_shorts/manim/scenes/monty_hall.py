"""Monty Hall Short (03_shorts/monty_hall): three doors, a prize and two goats; you pick door 1, the host, who knows, opens
a goat door and offers to switch; it feels like 1/2 against 1/2 and is not. Timed from monty_hall/build/timeline.json.

v4 (2026-12-22, Aik's comments of 11 Dec; script and picture redone, all-Manim on the shared layout, DECISIONS #65, #73): starts
with the doors (the letters story is out), the picked door is framed in yellow and named, the host opens door 3 and the
goat stands in it, the 1/2 trap is said and crossed out, and why switching wins is built in three steps: a wrong first
guess is twice as likely (a box twice as wide), opening a goat door changes nothing, then the three cases. The host who
opens at random stays as one short beat, then the pointer to the longer Armenian video.

The game is the thought game of Rosenthal (2008): three equally likely places, the host always opens an unchosen goat door
and always offers the switch. Facts: monty_hall/PLAN.md. Icons: OpenMoji (monty_hall/assets/openmoji, credits.json there).

Colours: yellow = your pick and staying with it (the envelope is yellow too: it is what you pick for), teal = switching and a
win, pink = a loss or a wrong idea.

Render: python tools/make_short.py monty_hall [--quick] (from 03_shorts/).
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import POSES, Person  # noqa: E402
from layout import CX, SOURCE_Y  # noqa: E402
from props import dice  # noqa: E402

ICONS = SHORTS / "monty_hall" / "assets" / "openmoji"
BIG_W, BIG_H, BIG_Y = 220, 370, 685      # the three doors of the game
BIG_X = (260, 540, 820)
FLOOR_Y, STAGE_Y0, STAGE_Y1 = 870, 330, 1118
FEET, TALL = 1098, 225                   # where people stand, below the doors, and how tall they are
GAME = "մտավոր խաղ · Rosenthal, 2008"
SHOWS = {**POSES["point_left"], "la": 2.45, "le": 0.15}  # the host's arm up to the door beside him
MINE = mix(YELLOW, PANEL, 0.62)          # the leaf of the picked door
IO = rate_functions.ease_in_out_sine
BACK = rate_functions.ease_out_back


def ic(code: str, h: float) -> VMobject:
    return icon(ICONS / f"{code}.svg", h)


def goat(h: float) -> VMobject:
    return ic("1F410", h)


def prize(w: float = 220, lw: float = 1.0) -> VGroup:
    """The prize: a yellow envelope sealed with the dram sign (no amount, no banknote). lw > 1 draws the lines of a
    w * lw envelope, scaled down (the stage copy that a camera push-in by lw turns into the big one)."""
    h = w * 0.64
    body = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(w * 0.06), fill_color=YELLOW, fill_opacity=1,
                            stroke_color=INK, stroke_width=sw(max(3, w * lw / 40) / lw))
    flap = VMobject(stroke_color=INK, stroke_width=sw(max(2.5, w * lw / 55) / lw))
    flap.set_points_as_corners([body.get_corner(UL) + RIGHT * px(w * 0.03), ORIGIN + UP * px(h * 0.02),
                                body.get_corner(UR) + LEFT * px(w * 0.03)])
    seal = Circle(radius=px(h * 0.25), fill_color=PANEL, fill_opacity=1, stroke_color=INK,
                  stroke_width=sw(max(2.5, w * lw / 55) / lw)).move_to(DOWN * px(h * 0.04))
    sign = label("֏", size=h * 0.36, weight=900).move_to(seal)
    return VGroup(body, flap, seal, sign)


class Door(VGroup):
    """A game-show door: the opening (what you see when it is open), what stands behind it, and the leaf, which swings
    on its left hinge (a pseudo-3D squeeze: the free edge moves left and grows a little, as if coming closer)."""

    OPEN = 1.32  # radians at openness 1: the open leaf covers the left quarter of the opening

    def __init__(self, num: int, w: float = BIG_W, h: float = BIG_H, line_px: float = LINE_W):
        super().__init__()
        W, H = px(w), px(h)
        rad = px(min(w, h) * 0.07)
        self.opening = RoundedRectangle(width=W, height=H, corner_radius=rad, fill_color=FAINT, fill_opacity=1,
                                        stroke_color=INK, stroke_width=sw(line_px))
        self.slot = VGroup()
        body = RoundedRectangle(width=W, height=H, corner_radius=rad, fill_color=PANEL, fill_opacity=1,
                                stroke_color=INK, stroke_width=sw(line_px))
        p1 = RoundedRectangle(width=W * 0.68, height=H * 0.36, corner_radius=rad * 0.6, stroke_color=FAINT,
                              stroke_width=sw(line_px * 0.7), fill_opacity=0).move_to(UP * H * 0.2)
        p2 = RoundedRectangle(width=W * 0.68, height=H * 0.3, corner_radius=rad * 0.6, stroke_color=FAINT,
                              stroke_width=sw(line_px * 0.7), fill_opacity=0).move_to(DOWN * H * 0.24)
        num_l = label(str(num), size=h * 0.25, weight=900).move_to(UP * H * 0.2)
        knob = Circle(radius=W * 0.05, fill_color=INK, fill_opacity=1, stroke_width=0).move_to(
            RIGHT * W * 0.36 + DOWN * H * 0.02)
        self.leaf = VGroup(body, p1, p2, num_l, knob)
        self.template = self.leaf.copy()
        self.openness = 0.0
        self.see_through = 1.0  # leaf opacity; < 1 lets you see what is behind (the case diagrams)
        self.add(self.opening, self.slot, self.leaf)

    def tint(self, color) -> Animation:
        """Colour the leaf (the picked door); the template too, so a later swing keeps it."""
        self.template[0].set_fill(color)
        return self.leaf[0].animate.set_fill(color)

    def put(self, m: Mobject, dy: float = 0.0) -> Mobject:
        """Place m behind the door, a bit right of centre so the open leaf does not cover it."""
        m.move_to(self.opening.get_center() + RIGHT * self.opening.width * 0.12 + UP * dy)
        self.slot.add(m)
        return m

    def leaf_at(self, t: float) -> VGroup:
        leaf = self.template.copy()
        k = self.opening.width / self.template[0].width
        leaf.scale(k, about_point=self.template[0].get_center())
        leaf.shift(self.opening.get_center() - leaf[0].get_center())
        hx = self.opening.get_left()[0]
        cy = self.opening.get_center()[1]
        w = self.opening.width
        th = t * self.OPEN
        c, s = np.cos(th), np.sin(th)
        leaf.apply_function(lambda p: np.array([hx + (p[0] - hx) * c,
                                                cy + (p[1] - cy) * (1 + 0.16 * ((p[0] - hx) / w) * s), p[2]]))
        a = self.see_through
        leaf[0].set_fill(opacity=a)
        leaf[1].set_stroke(opacity=a)
        leaf[2].set_stroke(opacity=a)
        leaf[3].set_fill(opacity=a)
        leaf[4].set_fill(opacity=a)
        return leaf

    def swing(self, to: float = 1.0, **kw) -> Animation:
        start = self.openness
        self.openness = to

        def upd(m, alpha):
            m.become(self.leaf_at(start + (to - start) * alpha))

        return UpdateFromAlphaFunc(self.leaf, upd, **kw)

    def xray(self, a: float = 0.16, **kw) -> Animation:
        """Make the leaf see-through, to show what is behind it (the case rows)."""
        start = self.see_through

        def upd(m, alpha):
            self.see_through = start + (a - start) * alpha
            m.become(self.leaf_at(self.openness))

        return UpdateFromAlphaFunc(self.leaf, upd, **kw)


def pick_frame(d: Door) -> VGroup:
    """The picked door: a thick yellow frame with ink edges, so it reads at a glance."""
    kw = dict(corner_radius=px(26), fill_opacity=0)
    o = d.opening
    return VGroup(RoundedRectangle(width=o.width + px(34), height=o.height + px(34), stroke_color=INK, stroke_width=sw(26), **kw),
                  RoundedRectangle(width=o.width + px(34), height=o.height + px(34), stroke_color=YELLOW, stroke_width=sw(17), **kw)
                  ).move_to(o).set_z_index(1)


def fraction(text: str, color=INK, size: float = 84) -> VGroup:
    return lab(text, size, color, 900)


def stage() -> VGroup:
    """The game-show stage behind the doors: a curtain with folds and a valance, and a wooden floor in front of them."""
    curtain = rrect(-20, STAGE_Y0, 1100, FLOOR_Y, DIM, None, radius_px=0)
    folds = VGroup(*[curve([(x + 7 * np.sin(y / 60), y) for y in range(STAGE_Y0 + 30, FLOOR_Y + 1, 45)], INK, 5).set_stroke(opacity=0.25)
                     for x in range(24, 1080, 56)])
    edge = [(1100 - 28 * i, STAGE_Y0 + 44 + (13 if i % 2 else 0)) for i in range(41)]
    valance = poly([(-20, STAGE_Y0), (1100, STAGE_Y0), *edge], INK, None)
    fringe = curve(edge, YELLOW, 6)
    floor = rrect(-20, FLOOR_Y, 1100, STAGE_Y1, FAINT, None, radius_px=0)
    planks = VGroup(*[Line(P(CX + (x - CX) * 0.72, FLOOR_Y), P(CX + (x - CX) * 1.25, STAGE_Y1), stroke_color=INK, stroke_width=sw(3),
                           stroke_opacity=0.2) for x in range(-60, 1200, 120)])
    lines = VGroup(Line(P(0, FLOOR_Y), P(1080, FLOOR_Y), stroke_color=INK, stroke_width=sw(5)),
                   Line(P(0, STAGE_Y1), P(1080, STAGE_Y1), stroke_color=INK, stroke_width=sw(7)))
    cones = VGroup(*[Polygon(P(x - 24, STAGE_Y0 + 50), P(x + 24, STAGE_Y0 + 50), P(x + 150, FLOOR_Y), P(x - 150, FLOOR_Y), fill_color=PANEL,
                             fill_opacity=0.13, stroke_width=0) for x in BIG_X])
    return VGroup(curtain, folds, cones, valance, fringe, floor, planks, lines).set_z_index(-5)


class MontyHall(KitScene):
    SHORT = "monty_hall"
    BEATS = ["hook", "host", "choose", "half", "first_guess", "no_news", "switch_lose", "switch_win", "count", "doubt", "more", "takeaway"]
    ALL_MANIM = True
    HOUSE_LAYOUT = True

    def construct(self):
        self.src = None
        self.run_beats(self.BEATS)

    def cite(self, text: str | None) -> list:
        """Animations that swap the source card (None: take it away)."""
        out = [FadeOut(self.src)] if self.src is not None else []
        self.src = src_pill(text, y=SOURCE_Y) if text else None
        return out + ([FadeIn(self.src)] if text else [])

    # ---------------------------------------------------------------- the opening stage (frame 0 and the loop)
    def opening(self) -> dict:
        doors = [Door(i + 1).move_to(P(BIG_X[i], BIG_Y)) for i in range(3)]
        guest = Person(height_px=TALL, outfit="casual", pose="think", face="flat", z=2).place(P(185, FEET))
        hst = Person(height_px=TALL, outfit="suit", props=("mic", "card"), pose="mic", face="talk", z=2)
        hst.prop_alpha["card"] = 0.0
        hst.place(P(895, FEET))
        ttl = lab("3 դուռ, 1 մրցանակ", 78, INK, 900).move_to(P(CX, 236))
        return {"stage": stage(), "doors": doors, "guest": guest, "host": hst, "title": VGroup(hilite(ttl), ttl)}

    def hook(self):
        T, k = self.T, "hook"
        o = self.opening()
        self.stage, self.d, self.guest, self.hst, self.ttl = o["stage"], o["doors"], o["guest"], o["host"], o["title"]
        self.src = src_pill("մտավոր խաղ", y=SOURCE_Y)
        self.add(self.stage, *self.d, self.guest, self.hst, self.ttl, self.src)
        self.wait(1 / config.frame_rate)
        self.guest.idle()
        self.hst.idle()
        self.play_at(T.word(k, "3"), LaggedStart(*[d.animate(rate_func=there_and_back).shift(UP * px(26)) for d in self.d],
                                                 lag_ratio=0.3), run_time=0.8)
        # one prize, two goats, shown over the doors
        spots = [P(x, 438) for x in BIG_X]
        disc = lambda p: Circle(radius=px(58), fill_color=PANEL, fill_opacity=1, stroke_color=INK, stroke_width=sw(5)).move_to(p)  # noqa: E731
        toks = [VGroup(disc(spots[1]), prize(84).move_to(spots[1])), VGroup(disc(spots[0]), goat(80).move_to(spots[0])),
                VGroup(disc(spots[2]), goat(80).move_to(spots[2]))]
        for m in toks:
            m.set_z_index(4)
        self.play_at(T.word(k, "մրցանակ"), GrowFromCenter(toks[0]), run_time=0.4, rate_func=BACK)
        self.play_at(T.word(k, "երկուսի"), LaggedStart(*[GrowFromCenter(m) for m in toks[1:]], lag_ratio=0.5), run_time=0.7,
                     rate_func=BACK)
        # they change places and go behind the doors: nobody sees which is where
        order = [1, 0, 2]
        self.at(T.word(k, "այծեր"))
        for a, b in ((0, 1), (1, 2), (0, 2)):
            ia, ib = order.index(a), order.index(b)
            order[ia], order[ib] = b, a
            self.play(toks[ia].animate(path_arc=2.4).move_to(spots[b]), toks[ib].animate(path_arc=2.4).move_to(spots[a]), run_time=0.24)
        qs = VGroup(*[lab("?", 96, DIM, 900).move_to(P(x, BIG_Y + 95)) for x in BIG_X]).set_z_index(3)
        self.play(*[m.animate.scale(0.2).move_to(P(BIG_X[order[i]], BIG_Y + 95)).set_opacity(0) for i, m in enumerate(toks)],
                  FadeIn(qs, scale=0.5), run_time=0.35)
        self.remove(*toks)
        self.qs = qs
        # you pick door 1
        self.frame1 = pick_frame(self.d[0])
        self.mine = chip("քո ընտրածը", YELLOW, INK, 34, 900, pad=(16, 10)).move_to(P(BIG_X[0], 478))
        self.play_at(T.word(k, "ընտրում"), self.guest.pose_to("cheer", face="grin", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "1-ին") - 0.1, Create(self.frame1), self.d[0].tint(MINE), FadeIn(self.mine, scale=1.6), run_time=0.45,
                     sfx="thud", sfx_when="end")

    # ---------------------------------------------------------------- host: he knows, opens a goat door, offers to switch
    def host(self):
        T, k = self.T, "host"
        d, hst = self.d, self.hst
        self.play_at(T.word(k, "Հաղորդավարը"), hst.pose_to("mic", face="grin", run_time=0.4),
                     self.guest.pose_to("stand", face="smile", run_time=0.4), run_time=0.4)
        knows = VGroup(speech_bubble(600, 925, 800, 1035, (842, 1000)),
                       VGroup(ic("1F441", 62), prize(78)).arrange(RIGHT, buff=px(14)).move_to(P(700, 980))).set_z_index(4)
        self.play_at(T.word(k, "գիտի"), FadeIn(knows, scale=0.5), *self.cite(GAME), run_time=0.45, rate_func=BACK)
        others = VGroup(*[DashedVMobject(RoundedRectangle(width=px(BIG_W + 34), height=px(BIG_H + 34), corner_radius=px(26),
                                                          stroke_color=PANEL, stroke_width=sw(9)), num_dashes=34).move_to(d[i].opening)
                          for i in (1, 2)])
        self.play_at(T.word(k, "չընտրած"), LaggedStart(*[Create(m) for m in others], lag_ratio=0.3), run_time=0.7)
        g = d[2].put(goat(132), dy=-px(62))
        self.play_at(T.word(k, "դռներից") + 0.15, FadeOut(knows), hst.pose_to(SHOWS, face="talk", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "բացում"), FadeOut(self.qs[2]), d[2].swing(1.0), run_time=1.1, rate_func=IO, sfx="swish")
        self.play_at(T.word(k, "այծ"), g.animate(rate_func=there_and_back).scale(1.3).shift(UP * px(18)),
                     self.guest.face_to("surprised", run_time=0.4), run_time=0.6, sfx="thud")
        self.offer = arc_arrow(P(BIG_X[0] + 60, 470), P(BIG_X[1] - 20, 482), PANEL, angle=-0.5 * PI, width_px=12, tip_px=38).set_z_index(5)
        self.play_at(T.word(k, "առաջարկում"), FadeOut(others), Create(self.offer), hst.pose_to("mic", face="talk", run_time=0.4), run_time=0.6)
        self.play_at(T.word(k, "փոխել"), pop(self.offer, 1.15), pop(d[1], 1.05), run_time=0.5)

    # ---------------------------------------------------------------- choose: stay or switch
    def choose(self):
        T, k = self.T, "choose"
        d = self.d
        q = lab("Մնա՞լ, թե՞ փոխել", 80, INK, 900).move_to(P(CX, 236))
        self.play_at(T.word(k, "Մնաց") - 0.05, FadeOut(self.ttl, shift=UP * px(20)), self.guest.pose_to("think", face="flat", run_time=0.4),
                     run_time=0.4)
        self.play_at(T.word(k, "2"), pop(d[1], 1.07), pop(VGroup(d[0], self.frame1), 1.07), run_time=0.6)
        stay = chip("մնալ", YELLOW, INK, 46, 900).move_to(P(BIG_X[0] + 70, 950)).set_z_index(5)
        move = chip("փոխել", TEAL, PANEL, 46, 900).move_to(P(BIG_X[1] + 20, 950)).set_z_index(5)
        self.play_at(T.word(k, "Կմնա՞ս"), FadeIn(q, shift=DOWN * px(16)), FadeIn(stay, scale=0.5), run_time=0.4)
        self.play_at(T.word(k, "կփոխես"), FadeIn(move, scale=0.5), run_time=0.35)
        # the pause: the two answers take turns, nothing is given away
        left = T.start("half") - 0.05 - self.now
        self.play(Succession(pop(VGroup(d[0], self.frame1, stay), 1.05), pop(VGroup(d[1], move), 1.05),
                             pop(VGroup(d[0], self.frame1, stay), 1.05)), run_time=left)
        self.choice = VGroup(stay, move)
        self.ttl = q

    # ---------------------------------------------------------------- half: the tempting answer, crossed out
    def half(self):
        T, k = self.T, "half"
        d = self.d
        self.play_at(T.word(k, "Շատերն"), self.guest.pose_to("shrug", face="talk", run_time=0.4), run_time=0.4)
        eq = lab("=", 130, PANEL, 900).move_to(P((BIG_X[0] + BIG_X[1]) / 2, BIG_Y + 90)).set_z_index(6)
        self.play_at(T.word(k, "տարբերություն"), FadeIn(eq, scale=0.4), FadeOut(self.offer), run_time=0.4)
        self.play_at(T.word(k, "2"), pop(d[0], 1.05), pop(d[1], 1.05), run_time=0.5)
        halves = VGroup(*[chip("1/2", PANEL, INK, 84, 900, pad=(22, 16)).move_to(P(BIG_X[i], BIG_Y + 90)) for i in (0, 1)]).set_z_index(6)
        self.play_at(T.word(k, "1/2") - 0.1, FadeOut(self.qs[0]), FadeOut(self.qs[1]), *[FadeIn(h, scale=1.7) for h in halves],
                     run_time=0.4)
        no = VGroup(*[cross_mark(150, PINK, 24).move_to(h) for h in halves]).set_z_index(7)
        self.play_at(T.word(k, "Բայց"), LaggedStart(*[Create(m) for m in no], lag_ratio=0.4), FadeOut(eq),
                     self.guest.pose_to("stand", face="surprised", run_time=0.4), run_time=0.55, sfx="thud", sfx_when="end")
        self.half_stuff = VGroup(halves, no)

    # ---------------------------------------------------------------- first_guess: wrong is twice as likely
    def boxes(self) -> tuple:
        """Your door alone in one box, the other two in a box exactly twice as wide."""
        y0, y1 = BIG_Y - 225, BIG_Y + 225
        a = rrect(140, y0, 395, y1, mix(YELLOW, BG, 0.62), YELLOW, line_px=9, radius_px=28).set_z_index(-2)
        b = rrect(430, y0, 940, y1, mix(TEAL, BG, 0.8), TEAL, line_px=9, radius_px=28).set_z_index(-2)
        return a, b

    def first_guess(self):
        T, k = self.T, "first_guess"
        d = self.d
        # the stage goes; the doors stay where they are and shut again
        self.play_at(T.start(k) + 0.25, FadeOut(self.stage), self.guest.fade_to(0, run_time=0.4), self.hst.fade_to(0, run_time=0.4),
                     FadeOut(VGroup(self.half_stuff, self.choice, self.mine, self.ttl)), run_time=0.45)
        self.drop(self.guest, self.hst, self.stage, self.half_stuff, self.choice)
        self.play(d[2].swing(0.0), run_time=0.4, rate_func=IO)
        d[2].slot.remove(*d[2].slot.submobjects)
        self.play_at(T.word(k, "3"), LaggedStart(*[pop(x, 1.06) for x in d], lag_ratio=0.25), run_time=0.7)
        self.play_at(T.word(k, "մեկն"), pop(VGroup(d[0], self.frame1), 1.08), run_time=0.5)
        a, b = self.boxes()
        third, two = fraction("1/3").move_to(P(267, 985)), fraction("2/3", TEAL, 100).move_to(P(685, 985))
        hit = VGroup(prize(110)).move_to(P(267, 395))
        miss = VGroup(goat(100), goat(100)).arrange(RIGHT, buff=px(180)).move_to(P(685, 395))
        self.play_at(T.word(k, "Մրցանակը"), FadeOut(self.frame1), FadeIn(a), FadeIn(hit, shift=DOWN * px(20)), run_time=0.5)
        self.play_at(T.word(k, "1/3"), FadeIn(third, scale=1.7), run_time=0.35, sfx="pluck1", sfx_when="end")
        self.play_at(T.word(k, "սխալվելունը"), FadeIn(b), FadeIn(miss, shift=DOWN * px(20)), run_time=0.5)
        self.play_at(T.word(k, "2/3"), FadeIn(two, scale=1.7), run_time=0.35, sfx="pluck3", sfx_when="end")
        # twice as wide: the yellow box fits into the other one twice
        ttl = two_lines("Սխալվելը՝", "2 անգամ ավելի հավանական", 64, 64, 200, 290, fit=780)
        self.play_at(T.word(k, "Այսինքն"), FadeIn(ttl[0]), run_time=0.3)
        ghost = a.copy().set_fill(YELLOW, opacity=0).set_stroke(YELLOW, width=sw(16)).set_z_index(3)
        self.play_at(T.word(k, "սխալ", 1), ghost.animate.move_to(P(430 + 127.5, BIG_Y)), run_time=0.6, rate_func=IO)
        ghost2 = ghost.copy()
        self.play_at(T.word(k, "2", 1) - 0.15, ghost2.animate.move_to(P(430 + 382.5, BIG_Y)), FadeIn(ttl[2]), GrowFromEdge(ttl[1], LEFT), run_time=0.6,
                     rate_func=IO, sfx="chime", sfx_when="end")
        self.play_at(T.word(k, "հավանական", 1), FadeOut(ghost), FadeOut(ghost2), pop(two, 1.25), run_time=0.5)
        self.a, self.b, self.third, self.two, self.icons, self.ttl = a, b, third, two, VGroup(hit, miss), ttl

    # ---------------------------------------------------------------- no_news: a goat door changes nothing
    def no_news(self):
        T, k = self.T, "no_news"
        d = self.d
        g = d[2].put(goat(132), dy=-px(62))
        self.play_at(T.word(k, "դուռ") - 0.2, FadeOut(self.icons), d[2].swing(1.0), run_time=0.8, rate_func=IO, sfx="swish")
        self.play_at(T.word(k, "չի"), pop(self.b, 1.03), pop(self.two, 1.2), run_time=0.6)
        # guessed right or wrong, there is always a goat to show
        marks = VGroup(VGroup(check_mark(56, TEAL, 13), goat(84)).arrange(RIGHT, buff=px(14)).move_to(P(267, 395)),
                       VGroup(cross_mark(48, PINK, 13), goat(84)).arrange(RIGHT, buff=px(14)).move_to(P(685, 395)))
        self.play_at(T.word(k, "ճիշտ"), FadeIn(marks[0], shift=DOWN * px(16)), run_time=0.4)
        self.play_at(T.word(k, "սխալ"), FadeIn(marks[1], shift=DOWN * px(16)), run_time=0.4)
        self.play_at(T.word(k, "միշտ"), pop(marks[0][1], 1.3), pop(marks[1][1], 1.3), pop(g, 1.15), run_time=0.7)
        # so the whole 2/3 now sits on door 2
        veil_ = veil(250, 425, P(BIG_X[2], BIG_Y), 0.66, z=4)
        self.play_at(T.word(k, "ցույց"), FadeIn(veil_), self.two.animate.move_to(P(BIG_X[1], 985)), run_time=0.6, rate_func=IO, sfx="ding",
                     sfx_when="end")
        self.old = VGroup(self.a, self.b, self.third, self.two, marks, veil_, self.ttl)

    # ---------------------------------------------------------------- the three cases
    ROW_Y, ROW_X, OUT_X = (440, 690, 940), (305, 435, 565), 790

    def outcome(self, r: int, win: bool) -> VGroup:
        y = self.ROW_Y[r]
        thing = prize(120) if win else goat(112)
        return VGroup(thing.move_to(P(self.OUT_X - 40, y)), (check_mark(74, TEAL, 17) if win else cross_mark(62, PINK, 17)).move_to(P(self.OUT_X + 75, y)))

    def switch_lose(self):
        T, k = self.T, "switch_lose"
        rows, frames, things = [], VGroup(), []
        for r, y in enumerate(self.ROW_Y):
            ds = [Door(i + 1, 112, 160, line_px=4.5).move_to(P(self.ROW_X[i], y + 14)) for i in range(3)]
            ds[0].template[0].set_fill(MINE)
            ds[0].leaf[0].set_fill(MINE)
            rows.append(ds)
            things.append([ds[i].put(prize(96) if i == r else goat(84), dy=-px(26)) for i in range(3)])
            frames.add(rrect(140, y - 112, 940, y + 112, PANEL, FAINT, line_px=5, radius_px=26).set_z_index(-2))
        rings = VGroup(*[RoundedRectangle(width=px(130), height=px(178), corner_radius=px(16), stroke_color=YELLOW, stroke_width=sw(11),
                                          fill_opacity=0).move_to(rows[r][0].opening).set_z_index(1) for r in range(3)])
        thirds = VGroup(*[lab("1/3", 40, INK, 900).move_to(P(193, y)) for y in self.ROW_Y])
        ttl = lab("Եթե փոխես", 72, INK, 900).move_to(P(CX, 236))
        ttl = VGroup(hilite(ttl, MINT), ttl)
        flat = [m for ds in rows for m in ds]
        self.soft_cut(T.start(k) - 0.05, lambda: (self.drop(self.old, *self.d), self.add(frames, *flat, rings, thirds)), y0=150, y1=1118)
        self.play_at(T.word(k, "եթե"), FadeIn(ttl, shift=DOWN * px(16)), run_time=0.4)
        shade = [veil(806, 230, P(CX, y), 0.78, z=8) for y in self.ROW_Y]
        # case 1: you had guessed the prize
        self.play_at(T.word(k, "Եթե"), FadeIn(shade[1]), FadeIn(shade[2]), run_time=0.3)
        self.play_at(T.word(k, "գուշակել"), *[x.xray(0.12, run_time=0.4) for x in rows[0]], run_time=0.4)
        self.play_at(T.word(k, "մրցանակը"), pop(things[0][0], 1.4), run_time=0.45)
        self.play(rows[0][2].swing(1.0), run_time=0.35)
        a0 = arc_arrow(P(self.ROW_X[0], 358), P(self.ROW_X[1], 358), PINK, angle=-0.5 * PI, width_px=9, tip_px=28).set_z_index(6)
        out = [self.outcome(0, False)]
        self.play_at(T.word(k, "փոխելիս"), Create(a0), run_time=0.45)
        self.play_at(T.word(k, "կպարտվես"), FadeIn(out[0][0], scale=0.5), Create(out[0][1]), run_time=0.45, sfx="thud", sfx_when="end")
        self.play_at(T.word(k, "մեկն"), pop(thirds[0], 1.5), pop(out[0], 1.08), run_time=0.5)
        self.rows, self.things, self.shade, self.out, self.thirds = rows, things, shade, out, thirds
        self.case = VGroup(frames, rings, thirds, ttl, a0, out[0])

    def switch_win(self):
        T, k = self.T, "switch_win"
        rows, things, shade = self.rows, self.things, self.shade
        self.play_at(T.word(k, "Բայց"), FadeOut(shade[1]), FadeOut(shade[2]), FadeIn(shade[0]), run_time=0.4)
        self.play_at(T.word(k, "սկզբում"), *[x.xray(0.12, run_time=0.4) for r in (1, 2) for x in rows[r]], run_time=0.4)
        self.play_at(T.word(k, "այծ"), pop(things[1][0], 1.4), pop(things[2][0], 1.4), run_time=0.5)
        self.play_at(T.word(k, "հաղորդավարն"), rows[1][2].swing(1.0), rows[2][1].swing(1.0), run_time=0.6, sfx="swish")
        self.play_at(T.word(k, "բացել"), pop(things[1][2], 1.3), pop(things[2][1], 1.3), run_time=0.45)
        self.play_at(T.word(k, "մրցանակը"), pop(things[1][1], 1.4), pop(things[2][2], 1.4), run_time=0.6)
        arrows = VGroup(*[arc_arrow(P(self.ROW_X[0], self.ROW_Y[r] - 82), P(self.ROW_X[to], self.ROW_Y[r] - 82), TEAL,
                                    angle=(-0.5 if to == 1 else -0.32) * PI, width_px=9, tip_px=28) for r, to in ((1, 1), (2, 2))]).set_z_index(6)
        self.play_at(T.word(k, "փոխելիս"), *[Create(m) for m in arrows], run_time=0.45)
        wins = [self.outcome(1, True), self.outcome(2, True)]
        self.play_at(T.word(k, "կշահես"), *[FadeIn(w[0], scale=0.5) for w in wins], *[Create(w[1]) for w in wins], run_time=0.5, sfx="ding",
                     sfx_when="end")
        self.play_at(T.word(k, "երկուսն"), FadeOut(shade[0]), pop(self.thirds[1], 1.5), pop(self.thirds[2], 1.5),
                     *[pop(w, 1.1) for w in wins], run_time=0.6)
        self.case.add(arrows, *wins)

    # ---------------------------------------------------------------- count: 1/3 against 2/3
    BAR_X0, UNIT = 140, 266.6

    def bar(self, y: float, thirds: float, color) -> RoundedRectangle:
        return rrect(self.BAR_X0, y - 52, self.BAR_X0 + self.UNIT * thirds, y + 52, color, INK, line_px=5, radius_px=20)

    def count(self):
        T, k = self.T, "count"
        ttl = lab("Մնա՞լ, թե՞ փոխել", 76, INK, 900).move_to(P(CX, 236))
        y1, y2 = 520, 800
        base = VGroup(*[rrect(self.BAR_X0, y - 52, 940, y + 52, FAINT, None, radius_px=20, opacity=0.5) for y in (y1, y2)])
        names = VGroup(lab("մնալ", 60, INK, 900).move_to(P(140, y1 - 100), aligned_edge=LEFT),
                       lab("փոխել", 60, INK, 900).move_to(P(140, y2 - 100), aligned_edge=LEFT))
        flat = [m for ds in self.rows for m in ds]
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.case, *flat, *self.shade), self.add(ttl, base, names[0])), y0=150, y1=1118)
        b1, b2 = self.bar(y1, 1, YELLOW), self.bar(y2, 2, TEAL)
        n1, n2 = fraction("1/3").move_to(P(860, y1 - 105)), fraction("2/3", TEAL).move_to(P(860, y2 - 105))
        self.play_at(T.word(k, "1/3") - 0.2, GrowFromEdge(b1, LEFT), FadeIn(n1, scale=1.5), run_time=0.5, sfx="pluck1", sfx_when="end")
        self.play_at(T.word(k, "փոխելիս"), FadeIn(names[1]), run_time=0.3)
        self.play_at(T.word(k, "2/3") - 0.2, GrowFromEdge(b2, LEFT), FadeIn(n2, scale=1.5), run_time=0.7, sfx="chime", sfx_when="end")
        # twice: the yellow bar fits into the teal one two times
        g1 = b1.copy().set_z_index(3)
        self.play_at(T.word(k, "Փոխելը"), g1.animate.move_to(P(self.BAR_X0 + self.UNIT / 2, y2)).set_fill(YELLOW, opacity=0).set_stroke(YELLOW, width=sw(15)), run_time=0.45)
        g2 = g1.copy()
        self.play_at(T.word(k, "կրկնապատկում"), g2.animate.shift(RIGHT * px(self.UNIT)), run_time=0.45, rate_func=IO)
        x2 = lab("× 2", 90, TEAL, 900).move_to(P(CX, 985))
        self.play(FadeIn(x2, scale=1.8), run_time=0.35)
        self.play(FadeOut(g1), FadeOut(g2), pop(x2, 1.15), run_time=0.5)
        self.bars = dict(b1=b1, b2=b2, n1=n1, n2=n2, base=base, names=names, x2=x2, ttl=ttl)

    # ---------------------------------------------------------------- doubt: a host who does not know
    def doubt(self):
        T, k = self.T, "doubt"
        B = self.bars
        # the bars move down, the host comes in above them
        low = VGroup(B["base"], B["names"], B["b1"], B["b2"], B["n1"], B["n2"])
        self.play_at(T.start(k) - 0.35, FadeOut(B["x2"]), FadeOut(B["ttl"]), low.animate.scale(0.74, about_point=P(CX, 660)).shift(DOWN * px(170)),
                     run_time=0.5, rate_func=IO)
        hst = Person(height_px=350, outfit="suit", props=("mic", "card"), pose="shrug", face="worried").place(P(330, 585))
        hst.prop_alpha["card"] = hst.prop_alpha["mic"] = 0.0
        hst.refresh()
        door = Door(3, 180, 300).move_to(P(740, 430))
        g = door.put(goat(112), dy=-px(50))
        self.play_at(T.word(k, "հաղորդավարը"), FadeIn(hst, shift=RIGHT * px(50)), FadeIn(door, shift=LEFT * px(50)), run_time=0.45)
        q = VGroup(*[lab("?", 74, PINK, 900).move_to(P(x, y)) for x, y in ((205, 300), (330, 215), (455, 300))])
        self.play_at(T.word(k, "չգիտենար"), LaggedStart(*[FadeIn(m, scale=0.4) for m in q], lag_ratio=0.3), run_time=0.6)
        die = dice(96, 5).move_to(P(535, 360))
        self.play_at(T.word(k, "պատահական"), FadeIn(die, scale=0.5), Rotate(die, 1.5 * PI), run_time=0.6)
        self.play_at(T.word(k, "բացեր"), door.swing(1.0), hst.pose_to("reach", face="surprised", run_time=0.5), run_time=0.55)
        self.play_at(T.word(k, "այծ"), pop(g, 1.25), run_time=0.4)
        # then the two doors really are equal
        b1, b2, n1, n2 = B["b1"], B["b2"], B["n1"], B["n2"]
        s1, s2, m1, m2 = b1.copy(), b2.copy(), n1.copy(), n2.copy()
        full = B["base"][0].width
        eq = [b.copy().stretch_to_fit_width(full / 2).align_to(b, LEFT) for b in (b1, b2)]
        h1, h2 = [fraction("1/2", INK, 84 * 0.74).move_to(n) for n in (n1, n2)]
        self.play_at(T.word(k, "կլիներ"), Transform(b1, eq[0]), Transform(b2, eq[1]), FadeOut(n1), FadeOut(n2), FadeIn(h1), FadeIn(h2),
                     run_time=0.6, rate_func=IO, sfx="thud", sfx_when="end")
        # the whole secret: he knows
        self.play_at(T.word(k, "Ամբողջ"), FadeOut(die), FadeOut(q), run_time=0.35)
        eye = VGroup(speech_bubble(470, 205, 690, 320, (385, 300)),
                     VGroup(ic("1F441", 66), prize(82)).arrange(RIGHT, buff=px(14)).move_to(P(580, 262)))
        self.play_at(T.word(k, "գաղտնիքն"), hst.pose_to("stand", face="grin", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "նա"), FadeIn(eye, scale=0.5), Transform(b1, s1), Transform(b2, s2), FadeOut(h1), FadeOut(h2), FadeIn(m1),
                     FadeIn(m2), run_time=0.45, sfx="ding", sfx_when="end")
        self.old = VGroup(low, m1, m2, eye, door)
        self.people = [hst]

    # ---------------------------------------------------------------- more: the longer video
    def more(self):
        T, k = self.T, "more"
        screen = rrect(180, 330, 900, 735, PANEL, INK, radius_px=34)
        minis = VGroup(*[Door(i + 1, 118, 200, line_px=5).move_to(P(x, 540)) for i, x in enumerate((330, 540, 750))])
        ring_ = Circle(radius=px(84), fill_color=PINK, fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(CX, 535)).set_z_index(4)
        tri = Polygon(P(515, 490), P(515, 580), P(592, 535), fill_color=PANEL, fill_opacity=1, stroke_width=0).set_z_index(5)
        name = VGroup(lab("Մոնթի Հոլի «պարադոքսը»", 54, INK, 900).move_to(P(CX, 830)))
        ch = chip("Համալսարանական մաթեմատիկա", MINT, INK, 38, 850).move_to(P(CX, 930))
        top = lab("Ավելի մանրամասն", 70, INK, 900).move_to(P(CX, 236))
        for p in self.people:
            p.clear_updaters()
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.old, *self.people), self.add(screen, minis)), y0=150, y1=1118)
        self.play_at(T.word(k, "մանրամասն"), *self.cite(None), FadeIn(top, shift=DOWN * px(16)), run_time=0.4)
        self.play_at(T.word(k, "գտի՛ր") - 0.2, GrowFromCenter(ring_), GrowFromCenter(tri), run_time=0.4, rate_func=BACK)
        self.play_at(T.word(k, "Համալսարանական"), FadeIn(name, shift=UP * px(16)), FadeIn(ch, shift=UP * px(16)), run_time=0.45)
        self.play_at(T.word(k, "ալիքի"), pop(VGroup(ring_, tri), 1.15), run_time=0.6)
        self.old = VGroup(screen, minis, ring_, tri, name, ch, top)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T, k = self.T, "takeaway"
        o = self.opening()
        d, guest, hst = o["doors"], o["guest"], o["host"]
        d[2].put(goat(132), dy=-px(62))
        d[2].openness = 1.0
        d[2].leaf.become(d[2].leaf_at(1.0))
        d[0].tint(MINE)
        d[0].leaf[0].set_fill(MINE)
        fr = pick_frame(d[0])
        self.soft_cut(T.start(k) - 0.1, lambda: (self.drop(self.old), self.add(o["stage"], *d, fr, guest, hst)), y0=150, y1=1118)
        guest.idle()
        hst.idle()
        same = VGroup(*[chip("1/2 ?", PANEL, DIM, 58, 900).move_to(P(BIG_X[i], BIG_Y + 90)) for i in (0, 1)]).set_z_index(6)
        self.play_at(T.word(k, "2"), LaggedStart(*[FadeIn(m, scale=0.5) for m in same], lag_ratio=0.3), run_time=0.5)
        self.play_at(T.word(k, "հավասար"), guest.pose_to("shrug", face="worried", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "հարցրո՛ւ"), FadeOut(same), guest.pose_to("point", face="talk", run_time=0.4), run_time=0.4)
        ttl = two_lines("Ինչպե՞ս", "բացվեց դուռը", 74, 74, 190, 280, fit=780)
        self.play_at(T.word(k, "ինչպե՞ս"), FadeIn(ttl[0], shift=DOWN * px(12)), hst.pose_to(SHOWS, face="grin", run_time=0.4), run_time=0.4)
        self.play_at(T.word(k, "բացվեց"), GrowFromEdge(ttl[1], LEFT), FadeIn(ttl[2]), d[2].swing(0.45, rate_func=there_and_back),
                     run_time=0.8, sfx="ding", sfx_when="end")
        d[2].openness = 1.0
        # back to the first frame for the loop, under the end card
        self.play_at(T.end_card + 0.2, FadeOut(ttl), FadeOut(fr), d[0].tint(PANEL), FadeIn(o["title"]), d[2].swing(0.0),
                     guest.pose_to("think", face="flat", run_time=0.8), hst.pose_to("mic", face="talk", run_time=0.8), run_time=0.8)
