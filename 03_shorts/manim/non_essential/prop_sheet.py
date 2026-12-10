"""The catalogue of ready drawings, as one still: every prop in props.py, the brain_kit pieces and the characters,
each on a tile with its name. Read the PNG before drawing something a scene needs; it may exist already.

Usage (from 03_shorts/manim/; SHORTS_BG=<preset> shows them on another paper):
  SHORTS_FINAL=1 python lock.py props -- uv run manim -s --disable_caching non_essential/prop_sheet.py PropSheet
Output: media/images/prop_sheet/PropSheet_ManimCE_v0.22.1.png (1080x1920). Runtime: about 10 s.
"""
import sys
from pathlib import Path

from manim import *  # noqa: F403

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402
import props as pr  # noqa: E402

TILE = 180          # px per tile
COLS = 6


class PropSheet(MovingCameraScene):
    def construct(self):
        items = [(n, getattr(pr, n)()) for n in pr.PROPS]
        items += [
            ("crowd", pr.crowd(10, 5, 50, [PINK] + [INK] * 9)),
            ("bars", pr.bars([12, 30, 54], ["Ա", "Բ", "Գ"], unit="%",
                             colors=[pr.FLAG_RED, pr.FLAG_BLUE, pr.FLAG_ORANGE])),
            ("chip", chip("չիպ", PANEL, INK)),
            ("tag", tag("նկարազարդում")),
            ("speech_bubble", speech_bubble(0, 0, 220, 120, tip=(60, 170))),
            ("thought_bubble", thought_bubble(0, 0, 220, 130, tail=[(40, 160, 16), (18, 192, 10)])),
            ("cloud", cloud(220)),
            ("skull", skull(60)),
            ("zigzag", zigzag((0, 0), (200, 0))),
            ("play_pill", play_pill("երկար տեսանյութ")),
            ("Clock", Clock(70, 130)),
            ("Person", Person(height_px=200)),
            ("Brain", Brain(width_px=200)),
            ("Head", Head(size_px=120)),
            ("check / cross", VGroup(check_mark(60), cross_mark(50)).arrange(RIGHT, buff=px(30))),
        ]
        title_ = lab("props.py, brain_kit.py, characters.py", 40, INK, 900).move_to(P(540, 70))
        self.add(title_)
        for i, (name, m) in enumerate(items):
            col, row = i % COLS, i // COLS
            cx, cy = 90 + col * 180, 200 + row * 240
            box = px(TILE - 30)
            if m.width > box or m.height > box:
                m.scale(min(box / m.width, box / m.height))
            m.move_to(P(cx, cy - 16))
            self.add(m, lab(name, 24, DIM, 750).move_to(P(cx, cy + 92)))
        self.wait(1 / config.frame_rate)
