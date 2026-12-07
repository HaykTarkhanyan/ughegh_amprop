"""Waiting Short (03_shorts/waiting): why waiting feels longer than it is, the Houston baggage story, Maister's rules,
posted waits and folded queues. The picture, timed from waiting/build/timeline.json (DECISIONS #42).

Facts and their sources: waiting/PLAN.md. Icons: OpenMoji (waiting/assets/openmoji, credits.json there).

Render from 03_shorts/manim/ (one core; a preview is 540x960, see paper.py):
  uv run manim --disable_caching -o waiting_preview scenes/waiting.py Waiting
  SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o waiting scenes/waiting.py Waiting
"""
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403

ICONS = SHORTS / "waiting" / "assets" / "openmoji"
SEED = 509


def ic(code: str, h: float) -> VMobject:
    return icon(ICONS / f"{code}.svg", h)


def pill(text: str, fill: str, ink: str = INK, size: float = 30, weight: int = 750, line: str | None = None) -> VGroup:
    t = label(text, size=size, color=ink, weight=weight)
    box = RoundedRectangle(width=t.width + px(36), height=t.height + px(26), corner_radius=px(22),
                           fill_color=fill, fill_opacity=1, stroke_color=line or fill, stroke_width=sw(4))
    return VGroup(box, t.move_to(box))


def bar(x0: float, y: float, length: float, color: str, h: float = 54) -> Rectangle:
    """A bar in Remotion px starting at x0, centred on y."""
    return Rectangle(width=px(length), height=px(h), fill_color=color, fill_opacity=1, stroke_color=INK,
                     stroke_width=sw(4)).move_to(P(x0 + length / 2, y))


def stamp(text: str, color: str = PINK) -> VGroup:
    t = label(text, size=48, weight=900, color=color)
    box = RoundedRectangle(width=t.width + px(70), height=px(116), corner_radius=px(16), stroke_color=color,
                           stroke_width=sw(8), fill_color=PANEL, fill_opacity=0.9)
    return VGroup(box, t).rotate(-6 * DEGREES)


class Waiting(ShortScene):
    SHORT = "waiting"

    # ---------------------------------------------------------------- hook: the same 8 minutes
    def hook_frame(self) -> VGroup:
        top = label("Նույն 8 րոպեն", size=78, weight=900).move_to(P(540, 240))
        left_clock = Clock(95, minutes=40).move_to(P(290, 450))
        right_clock = Clock(95, minutes=40).move_to(P(790, 450))
        stand = ic("1F9CD", 300).move_to(P(290, 760))
        walk = ic("1F6B6", 300).move_to(P(790, 760))
        l1 = label("կանգնած", size=40, weight=850, color=PINK).move_to(P(290, 950))
        l2 = label("քայլելով", size=40, weight=850, color=TEAL).move_to(P(790, 950))
        self.h = {"top": top, "lc": left_clock, "rc": right_clock, "stand": stand, "walk": walk, "l1": l1, "l2": l2}
        return VGroup(top, left_clock, right_clock, stand, walk, l1, l2)

    def hook(self):
        T = self.T
        first = self.hook_frame()
        self.add(first)
        h = self.h
        self.wait(1 / config.frame_rate)
        # "long": the standing clock stretches and crawls; "short": the walking clock shrinks and races
        self.play_at(T.word("hook", "երկար"), h["lc"].dial.animate.stretch(1.3, 1),
                     h["lc"].minutes.animate.increment_value(4), run_time=0.9, rate_func=rate_functions.ease_out_back)
        self.play_at(T.word("hook", "կարճ"), h["rc"].dial.animate.scale(0.82),
                     h["rc"].minutes.animate.increment_value(60), run_time=0.9)
        ring = SurroundingRectangle(VGroup(h["lc"], h["stand"], h["l1"]), color=PINK, buff=px(22),
                                    corner_radius=px(24), stroke_width=sw(7))
        self.play_at(T.word("hook", "կանգնած"), Create(ring), run_time=0.6)
        self.play(Wiggle(h["stand"], scale_value=1.04, rotation_angle=0.04 * TAU, n_wiggles=4), run_time=1.0)
        icons = [ic(c, 150).move_to(P(x, 1100)) for c, x in (("2708", 250), ("1F3F0", 540), ("1F6D2", 830))]
        for c, word in zip(icons, ("օդանավակայաններում", "Դիսնեյում", "խանութում")):
            self.play_at(T.word("hook", word), FadeIn(c, scale=0.5, shift=UP * px(20)), run_time=0.45,
                         rate_func=rate_functions.ease_out_back)
        self.hook_stuff = VGroup(first, ring, *icons)

    # ---------------------------------------------------------------- the Houston story
    def houston(self):
        T = self.T
        self.play_at(T.start("houston") + 0.05, FadeOut(self.hook_stuff, shift=UP * px(40)), run_time=0.5)
        tag = pill("պատմում են", YELLOW, size=30, weight=850).move_to(P(540, 200))
        plane = ic("2708", 130).move_to(P(150, 430))
        name = label("Հյուսթոն", size=44, weight=900).move_to(P(540, 275))
        belt = VGroup(RoundedRectangle(width=px(230), height=px(120), corner_radius=px(60), fill_color=FAINT,
                                       fill_opacity=1, stroke_color=INK, stroke_width=SW),
                      RoundedRectangle(width=px(150), height=px(44), corner_radius=px(22), fill_color=PANEL,
                                       fill_opacity=1, stroke_color=INK, stroke_width=sw(4)))
        belt.move_to(P(890, 440))
        bags = VGroup(*[ic("1F9F3", 46).move_to(belt[0].point_from_proportion(p)) for p in (0.1, 0.35, 0.6, 0.85)])
        self.play_at(T.word("houston", "Հյուսթոնի"), FadeIn(tag, shift=DOWN * px(10)), FadeIn(name),
                     FadeIn(plane, shift=RIGHT * px(30)),
                     FadeIn(belt), FadeIn(bags), run_time=0.6)
        crowd_pos = [P(820 + 40 * (i % 4), 545 + 38 * (i // 4)) for i in range(8)]
        crowd = VGroup(*[dot(13, PANEL, stroke=INK, stroke_px=3).move_to(p) for p in crowd_pos])
        angry = VGroup(*[ic("1F620", 64).move_to(P(x, y)) for x, y in ((760, 340), (900, 330), (1010, 360))])
        self.play_at(T.word("houston", "բողոքում"), FadeIn(crowd),
                     LaggedStart(*[FadeIn(a, scale=0.4, rate_func=rate_functions.ease_out_back) for a in angry],
                                 lag_ratio=0.3), run_time=0.9, sfx="pop")
        # timelines: 8 minutes = 800 px, before and after
        x0, y_before, y_after = 140, 790, 930
        lab_b = label("առաջ", size=30, color=DIM, weight=750).move_to(P(x0, y_before - 56), aligned_edge=LEFT)
        lab_a = label("հետո", size=30, color=DIM, weight=750).move_to(P(x0, y_after - 56), aligned_edge=LEFT)
        frame_b = Rectangle(width=px(800), height=px(54), stroke_color=FAINT, stroke_width=sw(4)).move_to(
            P(x0 + 400, y_before))
        frame_a = frame_b.copy().move_to(P(x0 + 400, y_after))
        short_path = DashedLine(P(225, 440), P(765, 440), stroke_color=DIM, stroke_width=sw(5), dash_length=px(16))
        walker = dot(16, TEAL, stroke=INK, stroke_px=3).move_to(P(225, 440))
        self.play_at(T.word("houston", "Ինքնաթիռից"), Create(short_path), FadeIn(lab_b), Create(frame_b),
                     FadeIn(walker), run_time=0.6)
        walk1 = bar(x0, y_before, 100, TEAL)
        t1 = label("1", size=30, weight=900, color=PANEL).move_to(walk1)
        self.play_at(T.word("houston", "քայլում"), MoveAlongPath(walker, Line(P(225, 440), P(765, 470))),
                     GrowFromEdge(walk1, LEFT), run_time=1.2, rate_func=rate_functions.linear)
        self.add(t1)
        stand1 = bar(x0 + 100, y_before, 700, PINK)
        t7 = label("7 րոպե կանգնած", size=30, weight=850, color=PANEL).move_to(stand1)
        clock = Clock(46).move_to(P(700, 560))
        self.play_at(T.word("houston", "յոթ"), GrowFromEdge(stand1, LEFT), FadeIn(clock),
                     clock.minutes.animate.increment_value(7 * 60), run_time=1.6,
                     rate_func=rate_functions.linear)
        self.play(FadeIn(t7), Wiggle(angry, scale_value=1.25, rotation_angle=0.03 * TAU), run_time=0.7)
        # the airport makes the walk six times longer
        legs, y = [], 335
        pts = [P(225, 440)]
        xs = (300, 760)
        for k in range(6):
            yk = 335 + 55 * k
            a, b = (xs[0], xs[1]) if k % 2 == 0 else (xs[1], xs[0])
            pts += [P(a, yk), P(b, yk)]
        pts.append(P(765, 470))
        long_path = VMobject(stroke_color=TEAL, stroke_width=sw(6))
        long_path.set_points_as_corners(pts)
        long_dash = DashedVMobject(long_path, num_dashes=80)
        self.play_at(T.word("houston", "Այն"), FadeOut(short_path), Create(long_dash), FadeOut(angry),
                     walker.animate.move_to(P(225, 440)), FadeIn(lab_a), Create(frame_a), run_time=1.0, sfx="whoosh",
                     sfx_when="mid")
        walk6 = bar(x0, y_after, 600, TEAL)
        t6 = label("6 րոպե քայլել", size=30, weight=850, color=PANEL).move_to(walk6)
        self.play_at(T.word("houston", "վեց"), MoveAlongPath(walker, long_path), GrowFromEdge(walk6, LEFT),
                     run_time=2.4, rate_func=rate_functions.linear)
        self.add(t6)
        stand2 = bar(x0 + 600, y_after, 200, PINK)
        t2 = label("2", size=30, weight=900, color=PANEL).move_to(stand2)
        self.play_at(T.word("houston", "երկու"), GrowFromEdge(stand2, LEFT),
                     clock.minutes.animate.increment_value(2 * 60), run_time=0.8, rate_func=rate_functions.linear)
        self.add(t2)
        end_line = DashedLine(P(x0 + 800, y_before - 50), P(x0 + 800, y_after + 50), stroke_color=INK,
                              stroke_width=sw(5), dash_length=px(12))
        same = label("8 = 8 րոպե", size=40, weight=900).move_to(P(x0 + 400, y_after + 92))
        self.play_at(T.word("houston", "Ընդհանուր"), Create(end_line), FadeIn(same, shift=UP * px(12)),
                     run_time=0.7, sfx="ding", sfx_when="end")
        smile = VGroup(*[ic("1F642", 64).move_to(P(x, y)) for x, y in ((760, 340), (900, 330), (1010, 360))])
        self.play_at(T.word("houston", "բողոքները"),
                     LaggedStart(*[FadeIn(s, scale=0.4, rate_func=rate_functions.ease_out_back) for s in smile],
                                 lag_ratio=0.3), run_time=0.9, sfx="chime", sfx_when="end")
        self.story = VGroup(tag, name, plane, belt, bags, crowd, long_dash, walker, clock, smile)
        self.bars = VGroup(lab_b, lab_a, frame_b, frame_a, walk1, t1, stand1, t7, walk6, t6, stand2, t2, end_line,
                           same)

    def honest(self):
        T = self.T
        all_ = VGroup(self.story, self.bars)
        self.play_at(T.word("honest", "կրկնում"), all_.animate.set_opacity(0.25), run_time=0.6)
        st = stamp("չստուգված պատմություն").move_to(P(540, 560))
        self.play_at(T.word("honest", "հաստատել"), FadeIn(st, scale=1.8), run_time=0.35,
                     rate_func=rate_functions.ease_out_cubic, sfx="thud", sfx_when="end")
        q1 = ic("2753", 110).move_to(P(250, 330))
        q2 = ic("2753", 110).move_to(P(830, 330))
        self.play_at(T.word("honest", "օդանավակայանն"), FadeIn(q1, scale=0.5, rate_func=rate_functions.ease_out_back),
                     run_time=0.4)
        self.play_at(T.word("honest", "երբ"), FadeIn(q2, scale=0.5, rate_func=rate_functions.ease_out_back),
                     run_time=0.4)
        book = ic("1F4D6", 260).move_to(P(540, 620))
        self.play_at(T.word("honest", "Սակայն"), FadeOut(VGroup(all_, st, q1, q2), shift=DOWN * px(30)),
                     run_time=0.5)
        self.play(FadeIn(book, scale=0.6, rate_func=rate_functions.ease_out_back), run_time=0.6)
        ck = VGroup(Circle(radius=px(48), fill_color=TEAL, fill_opacity=1, stroke_color=INK, stroke_width=SW),
                    check_mark(52, PANEL, 12)).move_to(P(700, 520))
        self.play_at(T.word("honest", "ուսումնասիրված"), GrowFromCenter(ck), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        self.book = VGroup(book, ck)

    # ---------------------------------------------------------------- empty time vs busy time
    def empty(self):
        T = self.T
        ttl = title("Դեյվիդ Մայստեր, 1985", size=60).move_to(P(560, 215))
        self.play_at(T.start("empty") + 0.05, self.book.animate.scale(0.38).move_to(P(110, 210)),
                     FadeIn(ttl[0], scale=0.7), Write(ttl[1]), run_time=0.8)
        # busy (right): reading, the clock runs normally
        rc = Clock(80).move_to(P(790, 420))
        phone = ic("1F4D6", 190).move_to(P(790, 690))
        busy = label("զբաղված", size=42, weight=900, color=TEAL).move_to(P(790, 850))
        self.play_at(T.word("empty", "զբաղված"), FadeIn(rc), FadeIn(phone, shift=UP * px(20)), FadeIn(busy),
                     run_time=0.5)
        rc.minutes.add_updater(lambda m, dt: m.increment_value(dt * 12))
        self.add(rc.minutes)
        # empty (left): staring at the clock, it crawls
        lc = Clock(80).move_to(P(290, 420))
        person = ic("1F9CD", 260).move_to(P(290, 690))
        idle = label("դատարկ", size=42, weight=900, color=PINK).move_to(P(290, 850))
        self.play_at(T.word("empty", "դատարկը"), FadeIn(lc), FadeIn(person, shift=UP * px(20)), FadeIn(idle),
                     run_time=0.5)
        lc.minutes.add_updater(lambda m, dt: m.increment_value(dt * 1.2))
        self.add(lc.minutes)
        eye = DashedLine(person.get_top() + DOWN * px(20), lc.get_bottom(), stroke_color=PINK, stroke_width=sw(5),
                         dash_length=px(12))
        self.play_at(T.word("empty", "ժամացույցի"), Create(eye), run_time=0.6)
        self.play_at(T.word("empty", "ձգվում"), lc.dial.animate.stretch(1.35, 1), run_time=1.0,
                     rate_func=rate_functions.ease_out_back)
        # people overestimate how long they waited
        real = bar(200, 960, 420, TEAL, h=50)
        felt = bar(200, 1040, 420, PINK, h=50)
        lr = label("իրական", size=28, color=DIM, weight=750).next_to(real, LEFT, buff=px(10))
        lf = label("թվացող", size=28, color=DIM, weight=750).next_to(felt, LEFT, buff=px(10))
        schem1 = label("սխեմա", size=24, color=DIM, weight=650).move_to(P(930, 1000))
        self.play_at(T.word("empty", "Հետազոտություններում"), GrowFromEdge(real, LEFT), FadeIn(lr),
                     GrowFromEdge(felt, LEFT), FadeIn(lf), FadeIn(schem1), run_time=0.7)
        felt_long = bar(200, 1040, 620, PINK, h=50)
        self.play_at(T.word("empty", "գերագնահատում"), Transform(felt, felt_long), run_time=1.0,
                     rate_func=rate_functions.ease_out_back, sfx="ding", sfx_when="end")
        self.empty_stuff = VGroup(ttl, self.book, rc, phone, busy, lc, person, idle, eye, real, felt, lr, lf, schem1)
        self.clocks = (rc, lc)

    # ---------------------------------------------------------------- the other rules, as pairs of bars
    def rules(self):
        T = self.T
        for c in self.clocks:
            c.minutes.clear_updaters()
        rows = [
            ("2753", "անորոշ", "հայտնի", ("անորոշ", 0), ("հայտնի", 0)),
            ("1F4AC", "չբացատրված", "բացատրված", ("Չբացատրված", 0), ("բացատրվածը", 0)),
            (None, "անարդար", "արդար", ("Անարդար", 0), ("ավելի", 2)),
            ("1F464", "մենակ", "ընկերներով", ("մենակ", 0), ("ընկերների", 0)),
        ]
        ttl = title("Մյուս կանոնները", size=64).move_to(P(540, 200))
        schem2 = label("սխեմա", size=24, color=DIM, weight=650).move_to(P(980, 1180 - 24))
        self.play_at(T.start("rules") + 0.02, FadeOut(self.empty_stuff, shift=UP * px(40)), FadeIn(ttl[0], scale=0.7),
                     Write(ttl[1]), FadeIn(schem2), run_time=0.7)
        self.rule_rows = VGroup(ttl, schem2)
        for k, (code, bad, good, w_bad, w_good) in enumerate(rows):
            y = 300 + 205 * k
            if code:
                ico = ic(code, 96).move_to(P(115, y))
            else:  # a line of people with one cutting in
                ico = VGroup(*[dot(11, PANEL, stroke=INK, stroke_px=3).move_to(P(70 + 26 * i, y + 12)) for i in range(4)])
                cut = dot(11, PINK, stroke=INK, stroke_px=3).move_to(P(160, y + 12))
                ico.add(cut)
            pb = bar(200, y - 32, 720, PINK, h=56)
            gb = bar(200, y + 32, 430, TEAL, h=56)
            tb = label(bad, size=32, weight=850, color=PANEL).move_to(pb.get_left() + RIGHT * px(20), aligned_edge=LEFT)
            tg = label(good, size=32, weight=850, color=PANEL).move_to(gb.get_left() + RIGHT * px(20), aligned_edge=LEFT)
            self.play_at(T.word("rules", *w_bad), FadeIn(ico, scale=0.6), GrowFromEdge(pb, LEFT), run_time=0.6,
                         sfx=f"pluck{k + 1}", sfx_when="end")
            self.add(tb)
            if code is None:  # the pink dot jumps to the front of the line
                self.play(MoveAlongPath(cut, ArcBetweenPoints(P(160, y + 12), P(44, y + 12), angle=-PI * 0.8)),
                          run_time=0.6)
            self.play_at(T.word("rules", *w_good), GrowFromEdge(gb, LEFT), run_time=0.5)
            self.add(tg)
            self.rule_rows.add(VGroup(ico, pb, gb, tb, tg))

    # ---------------------------------------------------------------- posted waits
    def disney_posted(self):
        T = self.T
        self.play_at(T.start("disney_posted") + 0.05, FadeOut(self.rule_rows, shift=UP * px(40)), run_time=0.5)
        castle = ic("1F3F0", 260).move_to(P(250, 400))
        self.play(FadeIn(castle, shift=UP * px(30)), run_time=0.5)
        post = Rectangle(width=px(22), height=px(220), fill_color="#B98A5E", fill_opacity=1, stroke_color=INK,
                         stroke_width=sw(4)).move_to(P(720, 600))
        board = RoundedRectangle(width=px(380), height=px(220), corner_radius=px(22), fill_color=YELLOW,
                                 fill_opacity=1, stroke_color=INK, stroke_width=SW).move_to(P(720, 420))
        wait_t = label("սպասում", size=36, weight=750).move_to(P(720, 365))
        sixty = label("60 րոպե", size=76, weight=900).move_to(P(720, 450))
        example = label("օրինակ", size=26, color=DIM, weight=750).move_to(P(720, 288))
        sign = VGroup(post, board, wait_t, sixty, example)
        self.play_at(T.word("disney_posted", "գրված"), FadeIn(sign, shift=DOWN * px(40)), run_time=0.6,
                     rate_func=rate_functions.ease_out_back)
        # what fans measured: about two thirds
        x0, y1, y2 = 200, 860, 960
        posted = DashedVMobject(Rectangle(width=px(720), height=px(60), stroke_color=INK, stroke_width=sw(5)),
                                num_dashes=40).move_to(P(x0 + 360, y1))
        lp = label("գրված՝ 60", size=30, weight=850).move_to(P(x0 + 360, y1))
        actual = bar(x0, y2, 480, TEAL, h=60)
        clock = Clock(70).move_to(P(250, 680))
        v = ValueTracker(0)
        # the count rides in the middle of the growing bar (12 px per minute), once the bar is wide enough
        cnt = always_redraw(lambda: label(f"{int(round(v.get_value()))} րոպե", size=34, weight=900, color=PANEL)
                            .move_to(P(x0 + 6 * v.get_value(), y2)).set_opacity(1 if v.get_value() > 14 else 0))
        src = label("TouringPlans, միջին ցուցանիշ", size=26, color=DIM, weight=650).move_to(P(x0 + 360, 1050))
        self.play_at(T.word("disney_posted", "Երկրպագուների"), Create(posted), FadeIn(lp), FadeIn(src),
                     FadeOut(castle), FadeIn(clock), run_time=0.6)
        self.at(T.word("disney_posted", "իրականում"))
        self.add(cnt)
        self.play(GrowFromEdge(actual, LEFT), v.animate.set_value(40), clock.minutes.animate.increment_value(40),
                  run_time=2.0, rate_func=rate_functions.linear)
        two3 = label("մոտ 2/3", size=48, weight=900, color=TEAL).move_to(P(x0 + 610, y2))
        self.play_at(T.word("disney_posted", "երկու"), FadeIn(two3, shift=LEFT * px(20)), run_time=0.5, sfx="ding",
                     sfx_when="end")
        smile = ic("1F642", 150).move_to(P(250, 680))
        self.play_at(T.word("disney_posted", "ուրախ"), FadeOut(clock), FadeIn(smile, scale=0.4), run_time=0.5,
                     rate_func=rate_functions.ease_out_back)
        self.posted_stuff = VGroup(sign, posted, lp, actual, cnt, two3, smile, src)

    # ---------------------------------------------------------------- the folded queue
    def disney_queue(self):
        T = self.T
        self.play_at(T.start("disney_queue") + 0.05, FadeOut(self.posted_stuff, shift=UP * px(40)), run_time=0.5)
        # a switchback queue, top view: 7 lanes between hedges
        lanes, x_l, x_r, top, gap = 7, 150, 930, 300, 112
        pts = []
        for k in range(lanes):
            y = top + gap * k
            a, b = (x_r, x_l) if k % 2 == 0 else (x_l, x_r)
            pts += [P(a, y), P(b, y)]
        path = VMobject()
        path.set_points_as_corners(pts)
        hedges = VGroup(*[RoundedRectangle(width=px(x_r - x_l + 40), height=px(26), corner_radius=px(13),
                                           fill_color=MINT, fill_opacity=1, stroke_color=INK, stroke_width=sw(3)
                                           ).move_to(P((x_l + x_r) / 2 + (20 if k % 2 == 0 else -20),
                                                       top + gap * (k + 0.5))) for k in range(lanes - 1)])
        frame_box = RoundedRectangle(width=px(x_r - x_l + 120), height=px(gap * (lanes - 1) + 110),
                                     corner_radius=px(30), stroke_color=INK, stroke_width=SW).move_to(
            P((x_l + x_r) / 2, top + gap * (lanes - 1) / 2))
        n = 84
        offset = ValueTracker(0.0)
        you_k = 60
        people = VGroup()
        for i in range(n):
            col, r = (PINK, 17) if i == you_k else (PANEL, 12)
            people.add(dot(r, col, stroke=INK, stroke_px=3))

        def place(group):
            o = offset.get_value()
            for i, d in enumerate(group):
                d.move_to(path.point_from_proportion(min(0.999, max(0.0, (i + o) / (n + 6)))))

        place(people)
        people.add_updater(place)
        castle = ic("1F3F0", 120).move_to(P(x_r + 10, top - 70))
        queue = VGroup(frame_box, hedges, castle)
        you = people[you_k]
        cam = self.camera.frame
        self.add(queue, people)
        cam.save_state()
        cam.scale(0.36).move_to(you.get_center() + UP * px(40))
        you_tag = pill("դու", PINK, PANEL, size=30, weight=900).scale(0.6).next_to(you, UP, buff=px(8))
        you_tag.add_updater(lambda m: m.next_to(you, UP, buff=px(8)))
        self.play(FadeIn(you_tag), offset.animate.increment_value(0.2), run_time=0.3)
        self.play_at(T.word("disney_queue", "ոլորվում"), offset.animate.increment_value(0.8), run_time=1.0,
                     rate_func=rate_functions.linear)
        self.play_at(T.word("disney_queue", "ամբողջ"), cam.animate.restore(), FadeOut(you_tag),
                     offset.animate.increment_value(1.5), run_time=1.6, rate_func=rate_functions.ease_in_out_sine,
                     sfx="whoosh", sfx_when="mid")
        # decorated, with games along the way
        deco = VGroup(*[Star(n=5, outer_radius=px(16), inner_radius=px(7), fill_color=YELLOW, fill_opacity=1,
                             stroke_color=INK, stroke_width=sw(3)).move_to(h.point_from_proportion(p))
                        for h in hedges for p in (0.2, 0.55, 0.85)])
        self.play_at(T.word("disney_queue", "զարդարված"), LaggedStart(*[GrowFromCenter(s) for s in deco],
                                                                      lag_ratio=0.05),
                     offset.animate.increment_value(0.8), run_time=0.9, rate_func=rate_functions.linear)
        games = VGroup(*[ic(c, 84).move_to(path.point_from_proportion(p) + UP * px(52))
                         for c, p in (("1F3AE", 0.2), ("1F4F1", 0.5), ("1F3AE", 0.8))])
        self.play_at(T.word("disney_queue", "խաղերով"), LaggedStart(*[FadeIn(g, scale=0.4) for g in games],
                                                                    lag_ratio=0.25),
                     offset.animate.increment_value(1.0), run_time=1.2, rate_func=rate_functions.linear, sfx="pop")
        people.clear_updaters()
        self.queue_stuff = VGroup(queue, people, deco, games)

    # ---------------------------------------------------------------- takeaway and loop
    def takeaway(self):
        T = self.T
        self.play_at(T.start("takeaway") + 0.05, self.queue_stuff.animate.set_opacity(0.12), run_time=0.6)
        l1 = label("Սպասումը մասամբ", size=72, weight=900).move_to(P(540, 330))
        l2 = label("ժամացույցն է,", size=72, weight=900).move_to(P(540, 440))
        l3 = label("մասամբ՝ զգացողությունը", size=72, weight=900).move_to(P(540, 550))
        hl2 = Rectangle(width=l2.width + px(26), height=l2.height + px(20), fill_color=MINT, fill_opacity=1,
                        stroke_width=0).move_to(l2).set_z_index(-1)
        hl3 = Rectangle(width=l3.width + px(26), height=l3.height + px(20), fill_color=YELLOW, fill_opacity=1,
                        stroke_width=0).move_to(l3).set_z_index(-1)
        self.play(FadeIn(l1, shift=UP * px(16)), run_time=0.4)
        self.play_at(T.word("takeaway", "ժամացույցն"), FadeIn(l2, shift=UP * px(16)), GrowFromEdge(hl2, LEFT),
                     run_time=0.5)
        self.play_at(T.word("takeaway", "մասամբ", 1), FadeIn(l3, shift=UP * px(16)), run_time=0.4)
        self.play_at(T.word("takeaway", "զգացողությունը"), GrowFromEdge(hl3, LEFT), run_time=0.5, sfx="ding",
                     sfx_when="end")
        tip1 = VGroup(ic("1F4D6", 90), label("զբաղեցրու ժամանակդ", size=38, weight=850)).arrange(RIGHT, buff=px(20))
        prog_bg = RoundedRectangle(width=px(260), height=px(40), corner_radius=px(20), fill_color=PANEL,
                                   fill_opacity=1, stroke_color=INK, stroke_width=sw(4))
        prog = RoundedRectangle(width=px(180), height=px(28), corner_radius=px(14), fill_color=TEAL,
                                fill_opacity=1, stroke_width=0)
        prog.move_to(prog_bg.get_left() + RIGHT * px(96))
        tip2 = VGroup(VGroup(prog_bg, prog), label("իմացիր՝ որքան է մնացել", size=38, weight=850)).arrange(
            RIGHT, buff=px(20))
        tip1.move_to(P(540, 760))
        tip2.move_to(P(540, 880))
        self.play_at(T.word("takeaway", "զբաղեցրու"), FadeIn(tip1, shift=UP * px(16)), run_time=0.5)
        self.play_at(T.word("takeaway", "իմացիր"), FadeIn(tip2[1], shift=UP * px(16)), FadeIn(prog_bg),
                     GrowFromEdge(prog, LEFT), run_time=0.7)
        # back to the first frame for the loop, while Remotion plays the end card over it
        first = self.hook_frame()
        self.play_at(T.end_card + 0.2, FadeOut(VGroup(self.queue_stuff, l1, l2, l3, hl2, hl3, tip1, tip2)),
                     FadeIn(first), run_time=0.8)

    BEATS = ["hook", "houston", "honest", "empty", "rules", "disney_posted", "disney_queue", "takeaway"]

    def construct(self):
        self.run_beats(self.BEATS)
