"""Every S.at(beat, prefix[, nth]) of the studio scenes against the scripts: a missing or ambiguous word stops all of them at once in the browser.
Usage (from 03_shorts/render/): python check_cues.py [<short>]     (under 1 s)"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
bad = 0
for f in sorted((HERE / "src" / "three").glob("*.tsx")):
    src = f.read_text(encoding="utf-8")
    m = re.search(r'from "\.\./data/(\w+)\.json"', src)
    if not m or "StudioDef" not in src or f.name == "StudioShort.tsx" or (sys.argv[1:] and m.group(1) != sys.argv[1]):
        continue
    beats = {b["key"]: b["text"].split() for b in json.loads((HERE.parent / m.group(1) / "beats.hy.json").read_text(encoding="utf-8"))}
    n = 0
    for key, prefix, nth in re.findall(r'S\.at\("(\w+)", "([^"]+)"(?:, (\d+))?\)', src):
        n += 1
        hits = [w for w in beats.get(key, []) if re.sub(r'^[«"(]+', "", w).startswith(prefix)]
        if len(hits) == 0 or (nth == "" and len(hits) > 1) or (nth and int(nth) >= len(hits)):
            bad += 1
            print(f"{f.name}: S.at({key!r}, {prefix!r}) matches {hits}")
    print(f"{f.name}: {n} cue words")
sys.exit(1 if bad else 0)
