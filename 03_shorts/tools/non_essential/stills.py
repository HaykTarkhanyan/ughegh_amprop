"""Render stills of a draft at word-timed moments, plus contact sheets of six, to check a composition's look
without a full render. Moments come from the timeline (render/src/data/<short>.json): a beat key and the prefix
of a word in it (nth occurrence), plus an offset in seconds; beat key "@" means the offset is absolute seconds.

shots.json: [[name, beat_key, word_prefix, offset_s, nth], ...]   (nth optional, word_prefix "" = beat start)
Usage (from 03_shorts/): python tools/non_essential/stills.py <Composition> <short> <shots.json> [only_name ...]
Output: render/out/drafts/<short>/<name>.png and sheet_<i>.jpg. Runtime: ~20 s per still (remotion still).
"""
import json
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

RENDER = SHORTS / "render"
FPS, PER_SHEET = 30, 6


def main() -> None:
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    comp, short, spec = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    only = set(sys.argv[4:])
    log = setup("stills")
    out = RENDER / "out" / "drafts" / short
    out.mkdir(parents=True, exist_ok=True)
    beats = {b["key"]: b for b in json.loads((RENDER / "src" / "data" / f"{short}.json").read_text(encoding="utf-8"))["beats"]}

    def at(key, prefix, off=0.0, nth=0):
        if key == "@":
            return off
        if not prefix:
            return beats[key]["start"] + off
        return [w for w in beats[key]["words"] if w["w"].lstrip("«").startswith(prefix)][nth]["start"] + off

    shots = [(s[0], at(s[1], s[2], s[3], s[4] if len(s) > 4 else 0)) for s in json.loads(spec.read_text(encoding="utf-8"))]
    todo = [s for s in shots if not only or s[0] in only]
    t0 = time.time()
    for i, (name, sec) in enumerate(todo, 1):
        r = subprocess.run(["npx.cmd", "remotion", "still", "src/index.ts", comp, str(out / f"{name}.png"),
                            f"--frame={int(sec * FPS)}", "--log=error"], cwd=RENDER, capture_output=True, text=True,
                           encoding="utf-8")
        el = time.time() - t0
        log.info(f"{i}/{len(todo)} {name} @{sec:.1f}s rc={r.returncode} | {el:.0f} s elapsed, ~{el / i * (len(todo) - i):.0f} s left")
        if r.returncode:
            log.error(r.stderr[-2500:])
            raise SystemExit(1)
    ims = [Image.open(out / f"{n}.png").convert("RGB").resize((270, 480)) for n, _ in shots if (out / f"{n}.png").exists()]
    for h in range((len(ims) + PER_SHEET - 1) // PER_SHEET):
        sheet = Image.new("RGB", (270 * PER_SHEET, 480))
        for k, im in enumerate(ims[h * PER_SHEET:(h + 1) * PER_SHEET]):
            sheet.paste(im, (k * 270, 0))
        sheet.save(out / f"sheet_{h}.jpg", quality=88)
    log.info(f"{len(todo)} stills and {(len(ims) + PER_SHEET - 1) // PER_SHEET} sheets in {out}, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
