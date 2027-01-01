"""How long a film goes on after its last spoken word, read from the render code, so that nobody computes it a second time.

The frame of a 3D Short adds 0.6 s and the old subscribe card (END_CARD_S in render/src/series/kit.tsx), or, with `card: "over"` in the
film's StudioDef, only OVER.after (render/src/three/parts/subscribe.tsx, DECISIONS #104). Used by render/cloud/finals.py (and t4.py through
it) and analytics_report.py.
"""
import re
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "render" / "src"


def _number(pattern: str, file: str) -> float:
    m = re.search(pattern, (SRC / file).read_text(encoding="utf-8"))
    if not m:
        raise RuntimeError(f"{pattern!r} not found in {file}: the subscribe card's timing has moved")
    return float(m[1])


def card_over(short: str) -> bool:
    """Does the film's StudioDef ask for the card over the last words?"""
    for f in (SRC / "three").glob("*.tsx"):
        for line in f.read_text(encoding="utf-8").splitlines():
            if "StudioDef = {" in line and f'short: "{short}"' in line:
                return 'card: "over"' in line
    return False  # a Manim or an older Remotion film


def tail(short: str) -> float:
    """Seconds from the end of the last word to the end of the film."""
    if card_over(short):
        return _number(r"OVER = \{ before: [\d.]+, after: ([\d.]+) \}", "three/parts/subscribe.tsx")
    return 0.6 + _number(r"END_CARD_S = ([\d.]+)", "series/kit.tsx")
