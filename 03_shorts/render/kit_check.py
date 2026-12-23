"""Did a change of the 3D kit change any finished Short? Renders the same frames of every studio Short before and after, and compares pixels.

Usage (from 03_shorts/render/, one job at a time through manim/lock.py):
    python kit_check.py before        # then change the kit
    python kit_check.py after         # renders again and compares; exit 1 if a frame differs
"after" renders only the Shorts that "before" has, so new ones do not disturb it. Runtime: about 5 min each for nine Shorts (a frame every 8 s) on the
laptop's GPU.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
OUT = HERE / "out" / "kit_check"


def main() -> None:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    if which not in ("before", "after"):
        raise SystemExit(__doc__)
    ids = [",".join(sorted({f.name.rsplit("_", 1)[0] for f in (OUT / "before").glob("*.png")}))] if which == "after" else []
    r = subprocess.run([sys.executable, "../manim/lock.py", f"kit-{which}", "--", "node", "kit_check.mjs", str(OUT / which), *ids], cwd=HERE)
    if r.returncode or which == "before":
        raise SystemExit(r.returncode)
    a, b = ({f.name: f for f in (OUT / w).glob("*.png")} for w in ("before", "after"))
    if set(a) != set(b):
        raise SystemExit(f"different frames: only before {sorted(set(a) - set(b))[:5]}, only after {sorted(set(b) - set(a))[:5]}")
    bad, slight = [], []
    for name in sorted(a):
        d = ImageChops.difference(Image.open(a[name]).convert("RGB"), Image.open(b[name]).convert("RGB"))
        worst = max(hi for _, hi in d.getextrema())
        share = sum(d.convert("L").histogram()[9:]) / (d.width * d.height)
        # the browser rounds the edges of HTML labels differently now and then: a hairline of up to 0.1% (2026-12-23: 1 frame of 93)
        if worst > 8:
            (bad if share > 0.001 else slight).append(f"{name}: worst pixel {worst}, {share:.2%} of the picture")
    print(f"{len(a)} frames compared: {len(bad)} differ, {len(slight)} by a hairline, {len(a) - len(bad) - len(slight)} the same")
    print("\n".join([*bad, *(f"(hairline) {x}" for x in slight)]))
    raise SystemExit(1 if bad else 0)


if __name__ == "__main__":
    main()
