"""Every S.at(beat, prefix[, nth]) of the studio scenes against the scripts: a missing or ambiguous word stops all of them at once in the browser.
For the English version of a film (<short>_en) also: every cue word and every Armenian text of the scene has its English in src/data/<short>_en.picture.json.
Usage (from 03_shorts/render/): python check_cues.py [<short>]     (under 1 s)"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
import lang  # noqa: E402
from new_english import AT, cue_words, texts  # noqa: E402

only, bad = sys.argv[1:], 0


def problem(name: str, why: str) -> None:
    global bad
    bad += 1
    print(f"{name}: {why}")


def words_of(short: str) -> dict[str, list[str]]:
    return {b["key"]: [re.sub(r'^[«"(\']+', "", w) for w in b["text"].split()] for b in json.loads(lang.beats_path(HERE.parent / short).read_text(encoding="utf-8"))}


def hit(words: dict, key: str, prefix: str, nth: str) -> str:
    """Why this cue does not point at exactly one word; empty when it does."""
    hits = [w for w in words.get(key, []) if w.startswith(prefix)]
    return "" if len(hits) > (int(nth) if nth else 0) and (nth or len(hits) == 1) else f"matches {hits}"


def english(short: str, base: str, src: str, name: str) -> None:
    pic = json.loads((HERE / f"src/data/{short}.picture.json").read_text(encoding="utf-8"))
    words, hy = words_of(short), words_of(base)
    if list(words) != list(hy):
        problem(short, f"the parts are {list(words)}, the Armenian film has {list(hy)}")
    for c in cue_words(src):
        to = pic["cues"].get(c)
        if not to:
            problem(short, f"no English cue word for {c!r}")
        elif why := hit(words, c.split("|")[0], *(to.split("|") + [""])[:2]):
            problem(short, f"cue {c!r} -> {to!r} {why}")
    for t in texts(src):
        e = pic["texts"].get(t)
        if not e:
            problem(short, f"no English for the text {t!r}")
        elif lang.ARMENIAN.search(e):
            problem(short, f"Armenian letters in the English of {t!r}")
        elif t.count("#") != e.count("#"):
            problem(short, f"{t!r} and {e!r} hold a different number of #")
    print(f"{short}: {len(cue_words(src))} cue words and {len(texts(src))} texts of {name}")


for f in sorted((HERE / "src" / "three").glob("*.tsx")):
    src = f.read_text(encoding="utf-8")
    m = re.search(r'from "\.\./data/(\w+)\.json"', src)
    if not m or "StudioDef" not in src or f.name == "StudioShort.tsx":
        continue
    short = m.group(1)
    if (HERE / f"src/data/{short}_en.picture.json").exists() and (not only or f"{short}_en" in only):
        english(f"{short}_en", short, src, f.name)
    if only and short not in only:
        continue
    words, cues = words_of(short), AT.findall(src)
    for key, prefix, nth in cues:
        if why := hit(words, key, prefix, nth):
            problem(f.name, f"S.at({key!r}, {prefix!r}) {why}")
    print(f"{f.name}: {len(cues)} cue words")
    # the hero wears the white shirt with the logo (DECISIONS #103); only a reminder, films that are out keep the old one
    if only and re.search(r"const HERO\w*: ToyLook = \{ top: INKY\.teal(?![^}]*tee)", src) and not (HERE.parent / short / "published.json").exists():
        print(f"{f.name}: REMINDER the hero has the old green shirt: add `tee: true` to HERO before the full-size render")
    if only and "StudioDef = {" in src and 'card: "over"' not in src and not (HERE.parent / short / "published.json").exists():
        print(f"{f.name}: REMINDER the old subscribe card: add `card: \"over\"` to the StudioDef (DECISIONS #104) and look at the last 3.5 s")
if only and not bad and not any((HERE / f"src/data/{s}.json").exists() or (HERE / f"src/data/{s}.picture.json").exists() for s in only):
    raise SystemExit(f"no scene for {', '.join(only)}")
sys.exit(1 if bad else 0)
