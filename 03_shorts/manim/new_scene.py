"""Start a Short's Manim scene from its script: writes scenes/<short>.py with the imports, the words that go on screen
(from the beats' `screen` and `screen_small` fields), the class with BEATS in order, and one method per beat whose
docstring holds the voice text, the storyboard (`visual`) and the beat's words (the prefixes T.word() takes).

Every beat starts as a storyboard card (its key, its screen text, its visual note) that appears on the beat's first
word, so the scaffold renders at once as an animatic with the real timing; replace each beat's `self.storyboard(k)`
with the drawing. Frame 0 (the thumbnail) and the loop back to it at the end are stubbed in hook / the last beat.

Usage (from 03_shorts/manim/; needs <short>/beats.hy.json and <short>/build/timeline.json):
  uv run python new_scene.py <short> [--cls ClassName] [--bg paper] [--force]
  then: SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py <short>-try -- uv run manim --disable_caching -o <short>_try scenes/<short>.py <Class>
Runtime: under 1 s. Refuses to overwrite an existing scene unless --force.
"""
import argparse
import json
import keyword
import logging
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHORTS = HERE.parent
REPO = SHORTS.parent
NOTO = SHORTS / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf"
sys.path.insert(0, str(HERE))
from backgrounds import PRESETS  # noqa: E402

(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "manim_new_scene.log", encoding="utf-8")])
log = logging.getLogger("new_scene")

TEMPLATE = '''"""{title} Short (03_shorts/{short}): <one paragraph: what the picture shows, beat by beat>. Timed from
{short}/build/timeline.json (DECISIONS #42, #44, #53). Facts and numbers: {short}/PLAN.md{facts}.

Colours (one meaning each): <pink = ..., teal = ..., yellow = the highlighter, mint = title brushes>.

Render from 03_shorts/manim/ (one core), always through lock.py:
  SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py {short}-try -- uv run manim --disable_caching -o {short}_try scenes/{short}.py {cls}
  python lock.py {short}-preview -- uv run manim --disable_caching -o {short}_preview scenes/{short}.py {cls}
The preview is the review draft as it is (captions, end card and sound included): uv run python publish.py {short} --preview
Scaffolded by new_scene.py on {date}.
"""
import os
import sys
from pathlib import Path

import numpy as np
from manim import *  # noqa: F403  (manim first: paper's colour names must win over manim's PINK, TEAL, YELLOW)

{bg_line}
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from paper import *  # noqa: E402,F403
from brain_kit import *  # noqa: E402,F403
from characters import Brain, Head, Person  # noqa: E402,F401
from layout import CX, PIC_X0, PIC_X1, SOURCE_Y  # noqa: E402,F401  (picture inside PIC_X0-PIC_X1, centred on CX)

# ---------------------------------------------------------------- words on screen (from the beats; lint new ones)
{words}

# ---------------------------------------------------------------- colours of this video (all from paper.py)
# e.g. SKY = mix(TEAL, PANEL, 0.75)


# ---------------------------------------------------------------- small drawings
# def thing_m(c: np.ndarray, h: float) -> VGroup: ...


# ---------------------------------------------------------------- the scene
class {cls}(KitScene):
    SHORT = "{short}"
    BEATS = {beats}
    ALL_MANIM = True  # captions, end card and sound drawn here, no Remotion step (overlay.py, DECISIONS #64)
    HOUSE_LAYOUT = True  # the layout every new Short shares (layout.py, DECISIONS #73)

    def construct(self):
        self.board = None  # the storyboard card on screen (scaffold only)
        self.run_beats(self.BEATS)

    # ---- scaffold: a card per beat until the beat is drawn; delete with the last storyboard() call
    def storyboard(self, k: str, screen: str = "", visual: str = ""):
        """A card with the beat's key, screen text and storyboard note, on the beat's first word."""
        T = self.T
        parts = [chip(k.replace("_", " "), YELLOW, INK, size=40, line=None)]
        if screen:
            parts.append(para(screen, 780, 48, INK, 850, max_lines=3))
        if visual:
            parts.append(para(visual, 780, 28, DIM, 650))
        card_ = VGroup(*parts).arrange(DOWN, buff=px(36)).move_to(P(CX, 690))
        if card_.height > px(960):
            card_.scale_to_fit_height(px(960))
        old, self.board = self.board, card_
        anims = [FadeIn(card_, shift=UP * px(16))] + ([FadeOut(old)] if old is not None else [])
        self.play_at(T.word(k, T.beats[k]["words"][0]["w"].lstrip("«(")), *anims, run_time=0.35, what=k)
        if old is not None:
            self.drop(old)

    # ---- beats
{methods}'''

METHOD = '''    def {name}(self):
        """{text}

        Visual: {visual}
        Words: {words}"""
        T, k = self.T, "{key}"
{body}
'''


def q(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


ASCII_FOR = {"→": "->", "←": "<-", "—": "-", "–": "-", "’": "'", "‘": "'",
             "“": '"', "”": '"', "…": "...", "×": "x", "≈": "~"}


def font_safe(text: str) -> str:
    """The storyboard note with every character Noto Sans Armenian lacks replaced (paper.label raises on them)."""
    from fontTools.ttLib import TTFont
    cmap = TTFont(NOTO).getBestCmap()
    out = []
    for c in text:
        if ord(c) in cmap or c == " ":
            out.append(c)
        else:
            out.append(ASCII_FOR.get(c, ""))
    return "".join(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("--cls", help="class name (default: the short in CamelCase)")
    ap.add_argument("--bg", choices=list(PRESETS), help="fix this background in the scene file")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--out", type=Path, help="write here instead of scenes/<short>.py (for testing the template)")
    a = ap.parse_args()
    t0 = time.time()
    short = a.short
    beats = json.loads((SHORTS / short / "beats.hy.json").read_text(encoding="utf-8"))
    tl_path = SHORTS / short / "build" / "timeline.json"
    if not tl_path.exists():
        raise SystemExit(f"no {tl_path}: voice and timeline first (03_shorts/README.md steps 2-3)")
    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    tl_keys = [b["key"] for b in tl["beats"]]
    keys = [b["key"] for b in beats]
    if keys != tl_keys:
        raise SystemExit(f"beats.hy.json {keys} and the timeline {tl_keys} differ: rebuild the timeline")
    out = a.out or HERE / "scenes" / f"{short}.py"
    if out.exists() and not a.force:
        raise SystemExit(f"{out} exists (use --force to overwrite it)")
    cls = a.cls or "".join(p.capitalize() for p in short.split("_"))

    words, methods = [], []
    for i, b in enumerate(beats):
        k = b["key"]
        up = k.upper()
        screen = b.get("screen") or ""
        small = b.get("screen_small") or ""
        if screen:
            words.append(f"W_{up} = {q(screen)}")
        if small:
            words.append(f"SRC_{up} = {q(small)}")
        tl_words = " ".join(w["w"] for w in tl["beats"][i]["words"])
        lines = []
        if i == 0:
            lines += ["        # Frame 0 is the thumbnail: the hook's key picture and words are on screen from the first frame.",
                      "        # frame0 = VGroup(...); self.add(frame0); self.wait(1 / config.frame_rate)"]
        lines.append(f"        self.storyboard(k, {('W_' + up) if screen else q('')}, {q(font_safe(b.get('visual', '')))})")
        if small:
            lines.append(f"        # self.play_at(T.word(k, ...), FadeIn(src_pill(SRC_{up}, y=SOURCE_Y)), run_time=0.4)")
        if i == len(beats) - 1:
            lines += ["        # The loop: after the end card starts, fade back to the frame-0 picture, e.g.",
                      "        # self.soft_cut(T.end_card + 0.2, to_frame0, y0=150, run_out=0.5, run_in=0.6)"]
        # a beat key that is a Python keyword ("try") becomes the method try_ (paper.run_beats looks for it)
        methods.append(METHOD.format(key=k, name=k + "_" if keyword.iskeyword(k) else k, text=b["text"].replace('"""', "'''"),
                                     visual=(b.get("visual") or "-").replace('"""', "'''"), words=tl_words,
                                     body="\n".join(lines)))
    bg_line = (f'os.environ.setdefault("SHORTS_BG", "{a.bg}")  # this Short\'s paper (backgrounds.py); '
               f'SHORTS_BG=... overrides' if a.bg else
               '# os.environ.setdefault("SHORTS_BG", "paper")  # another paper (backgrounds.py); default: flat cream')
    facts = ", FACTS.md" if (SHORTS / short / "FACTS.md").exists() else ""
    src = TEMPLATE.format(title=short.replace("_", " ").capitalize(), short=short, facts=facts, cls=cls,
                          date=time.strftime("%Y-%m-%d"), bg_line=bg_line,
                          words="\n".join(words) or "# W_HOOK = \"...\"", beats=q(keys),
                          methods="\n".join(methods))
    compile(src, str(out), "exec")  # a template bug fails here, before anything is written
    out.write_text(src, encoding="utf-8")
    log.info("%s: class %s, %d beats, %d screen lines -> %s (%.2f s)", short, cls, len(keys), len(words), out,
             time.time() - t0)


if __name__ == "__main__":
    main()
