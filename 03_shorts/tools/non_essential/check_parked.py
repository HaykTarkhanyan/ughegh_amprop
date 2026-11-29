"""Check a parked composition (_parked_compositions/<Comp>.tsx) before its short is voiced, the way the render will:

1. cues: every S.at("<beat>", "<prefix>"[, nth]) against the beat's words (whitespace tokens, as build_timeline.py
   splits them; leading «"( stripped, as timeline.ts does): the prefix must match exactly one word, or have an
   occurrence nth; every S.beat("<key>") must exist. S.at calls without literal arguments are counted, not checked.
2. on-screen Armenian: every Armenian string literal (cue words excluded) is linted; strings in neither the script's
   screen fields nor the narration are listed as "new on screen" for the owner's approval.
3. types: tsc --noEmit with render's tsconfig, on a temporary copy of render/src (1.4 MB) with the file dropped into
   src/series/ and a stub timeline (planned timings, the shape of a real one); node_modules are resolved from
   render/node_modules through tsconfig paths, so no link is created and nothing under render/ changes.

Usage (from 03_shorts/): python tools/non_essential/check_parked.py <Comp> [<Comp> ...]
Exits 1 on any problem. Runtime: ~15-25 s per composition (mostly tsc).
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from labels_page import norm, on_screen  # noqa: E402
from runlog import setup  # noqa: E402

RENDER = SHORTS / "render"
PARKED = SHORTS / "_parked_compositions"
LINT = Path.home() / ".claude" / "skills" / "armenian-style-guide" / "scripts" / "lint_armenian.py"
CUE = re.compile(r'S\.at\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*(?:,\s*(\d+))?\s*\)')
BEAT = re.compile(r'S\.beat\(\s*"([^"]+)"\s*\)')
CHARS_PER_S = 14.5  # ~870 characters a minute, the planning rate of plan_script.py


def stub_timeline(folder: str, beats: list, layout: str) -> dict:
    """A timeline with the shape of render/src/data/*.json and evenly spread planned word times."""
    out, t = [], 0.0
    for b in beats:
        words = b["text"].split()
        dur = max(1.0, len(b["text"]) / CHARS_PER_S)
        step = dur / len(words)
        ws = [{"w": w, "start": round(t + i * step, 3), "end": round(t + (i + 1) * step, 3)} for i, w in enumerate(words)]
        out.append({"key": b["key"], "text": b["text"], "visual": "", "start": round(t, 3), "end": round(t + dur, 3),
                    "words": ws, "pages": [{"text": b["text"], "start": round(t, 3), "end": round(t + dur, 3), "words": ws}]})
        t += dur + b.get("pause_after", 0)
    w, h = (1080, 1920) if layout == "portrait" else (1920, 1080)
    return {"fps": 30, "width": w, "height": h, "layout": layout, "narrator": "stub", "voice": "stub", "model": "stub",
            "audio": f"{folder}/narration_stub.wav", "beats": out, "duration": round(t, 3), "warnings": {},
            "build": {"id": "stub"}}


def check(comp: str, log) -> int:
    path = PARKED / f"{comp}.tsx"
    src = path.read_text(encoding="utf-8")
    m = re.search(r'loadTimeline\(\s*\w+\s*,\s*"([a-z0-9_]+)"\s*,\s*"(portrait|landscape)"', src)
    if not m:
        log.error(f"{comp}: no loadTimeline(TL, \"<folder>\", \"<layout>\") call")
        return 1
    folder, layout = m.groups()
    beats_list = json.loads((SHORTS / folder / "beats.hy.json").read_text(encoding="utf-8"))
    beats = {b["key"]: b["text"] for b in beats_list}
    bad = 0

    cues = CUE.findall(src)
    for key, prefix, nth in cues:
        if key not in beats:
            log.error(f"   cue beat missing: {key} ({prefix})")
            bad += 1
            continue
        hits = [w for w in beats[key].split() if re.sub(r'^[«"(]+', "", w).startswith(prefix)]
        if (nth == "" and len(hits) != 1) or (nth != "" and int(nth) >= len(hits)):
            log.error(f"   cue {key} / {prefix!r} nth={nth or '-'}: {len(hits)} matching words")
            bad += 1
    missing_beats = [k for k in BEAT.findall(src) if k not in beats]
    for k in missing_beats:
        log.error(f"   S.beat key missing: {k}")
    bad += len(missing_beats)
    unchecked = src.count("S.at(") - len(cues)
    if unchecked:
        log.warning(f"   {unchecked} S.at call(s) without literal arguments: not checked")
    log.info(f"   cues: {len(cues)} checked, {bad} problem(s)")

    strings = on_screen(path)
    screens = {norm(b[k]) for b in beats_list for k in ("screen", "screen_small") if b.get(k)}
    voice = norm(" ".join(beats.values()))
    new = [s for s in strings if not ((n := norm(re.sub(r"\$\{[^}]*\}", "", s))) in screens or (len(n) > 2 and n in voice))]
    with tempfile.TemporaryDirectory(prefix=f"check_parked_{comp}_") as tmp:
        txt = Path(tmp) / f"{comp}.txt"
        txt.write_text("\n\n".join(strings) + "\n", encoding="utf-8")
        lint = subprocess.run([sys.executable, str(LINT), "--style", str(txt)], capture_output=True, text=True,
                              encoding="utf-8")
    for ln in lint.stdout.strip().splitlines()[:-1]:
        log.info(f"   lint: {ln.split(': ', 1)[-1]}")
    (log.error if lint.returncode else log.info)(f"   lint: {len(strings)} strings, rc {lint.returncode}")
    bad += bool(lint.returncode)
    log.info(f"   new on screen ({len(new)}): " + " | ".join(new))

    with tempfile.TemporaryDirectory(prefix=f"check_parked_{comp}_tsc_") as tmp:
        t = Path(tmp)
        shutil.copytree(RENDER / "src", t / "src")
        shutil.copy2(path, t / "src" / "series" / path.name)
        data = t / "src" / "data" / f"{folder}.json"
        if not data.exists():
            data.write_text(json.dumps(stub_timeline(folder, beats_list, layout), ensure_ascii=False), encoding="utf-8")
        nm = (RENDER / "node_modules").as_posix()
        cfg = {"extends": (RENDER / "tsconfig.json").as_posix(),
               "compilerOptions": {"baseUrl": ".", "typeRoots": [f"{nm}/@types"],
                                   # @types first: react ships plain JS, its types are @types/react
                                   "paths": {"*": [f"{nm}/@types/*", f"{nm}/*"]}},
               "files": [f"src/series/{path.name}"]}
        (t / "tsconfig.json").write_text(json.dumps(cfg, indent=1), encoding="utf-8")
        tsc = subprocess.run(["node", str(RENDER / "node_modules" / "typescript" / "bin" / "tsc"), "-p",
                              str(t / "tsconfig.json")], capture_output=True, text=True, encoding="utf-8")
    diag = (tsc.stdout + tsc.stderr).strip().splitlines()
    for ln in diag[:15]:
        log.error(f"   tsc: {ln}")
    (log.error if tsc.returncode else log.info)(f"   tsc --noEmit: rc {tsc.returncode}, {len(diag)} diagnostic line(s)")
    bad += bool(tsc.returncode)
    return bad


def main() -> None:
    comps = sys.argv[1:]
    if not comps:
        raise SystemExit(__doc__)
    log = setup("check_parked")
    t0, failed = time.time(), 0
    for comp in comps:
        log.info(f"== {comp}")
        failed += bool(check(comp, log))
    log.info(f"{len(comps)} composition(s), {failed} with problems, {time.time() - t0:.0f} s")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
