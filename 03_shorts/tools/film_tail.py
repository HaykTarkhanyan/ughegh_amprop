"""How long a film goes on after its last spoken word, read from the render code, so that nobody computes it a second time.

The frame of a 3D Short adds 0.6 s and the old subscribe card (END_CARD_S in render/src/series/kit.tsx), or, with `card: "over"` in the
film's StudioDef, only OVER.after (render/src/three/parts/subscribe.tsx, DECISIONS #104) plus the film's own `hold`. Used by render/cloud/finals.py (and t4.py through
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


def studio_def(short: str) -> str:
    """The line of the film's StudioDef, empty for a Manim or an older Remotion film."""
    for f in (SRC / "three").glob("*.tsx"):
        for line in f.read_text(encoding="utf-8").splitlines():
            if "StudioDef = {" in line and f'short: "{short}"' in line:
                return line
    return ""


def tail(short: str) -> float:
    """Seconds from the end of the last word to the end of the film."""
    line = studio_def(short)
    if 'card: "over"' in line:
        hold = re.search(r"\bhold: ([\d.]+)", line)
        return (float(hold[1]) if hold else 0.0) + _number(r"OVER = \{ before: [\d.]+, after: ([\d.]+) \}", "three/parts/subscribe.tsx")
    return 0.6 + _number(r"END_CARD_S = ([\d.]+)", "series/kit.tsx")
