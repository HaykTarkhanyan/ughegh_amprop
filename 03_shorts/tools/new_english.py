"""Start the English version of an Armenian film (DECISIONS #100): <short>_en/ with an empty script beside the Armenian one, and the list of what the picture needs in English.

    python tools/new_english.py <short>            makes  <short>_en/beats.en.json, episode.json, PLAN.md, FACTS.md  and  render/src/data/<short>_en.picture.json
    (then, in render/)  python check_cues.py <short>_en            says what is still missing or does not fit

Fill in: `text` (written for the ear, not translated word for word; the Armenian stands under "hy"), `screen`, and in the picture file every cue ("hook|պնդանում": the word of the English script on which
that movement starts; "back|1" is the second word that starts with "back") and every text ("# փորձ": "# tries", where # is a number). Then the usual way: voice, build_timeline.py, sync_short.py, look, draft,
always with the name <short>_en; the composition is called <Id>En.
Only for the 3D studio films (render/src/three/). A film that will exist in English only needs none of this: give it beats.en.json and write its scene in English (`lang: "en"` in the StudioDef).
Runtime: under 1 s. No network, no paid calls.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lang  # noqa: E402
from runlog import setup  # noqa: E402

SHORTS = Path(__file__).resolve().parents[1]
DATA, THREE = SHORTS / "render/src/data", SHORTS / "render/src/three"
AT = re.compile(r'S\.at\(\s*"(\w+)",\s*"([^"]+)"(?:,\s*(\d+))?\s*\)')


def scene_of(short: str) -> Path:
    hits = [f for f in sorted(THREE.glob("*.tsx")) if f'from "../data/{short}.json"' in (t := f.read_text(encoding="utf-8")) and re.search(r"export const \w+: StudioDef", t)]
    if len(hits) != 1:
        raise SystemExit(f"{len(hits)} scenes in render/src/three/ belong to {short}; exactly one is needed")
    return hits[0]


def cue_words(src: str) -> list[str]:
    """Every S.at("hook", "պնդանում") as "hook|պնդանում", with "|0" when an occurrence is given."""
    return list(dict.fromkeys("|".join(x for x in m if x) for m in AT.findall(src)))


def texts(src: str) -> list[str]:
    """Every Armenian text a scene puts into the picture; a number that is counted is a #."""
    src = re.sub(r"/\*.*?\*/", "", re.sub(r"(?m)(^|\s)//.*$", "", src), flags=re.S)
    src = AT.sub("", src)
    found = [re.sub(r"\$\{[^{}]*\}", "#", a or b) for a, b in re.findall(r'"((?:[^"\\\n]|\\.)*)"|`([^`]*)`', src)]
    found += [re.sub(r"\{[^{}]*\}", "#", t).strip() for t in re.findall(r">([^<>]*)</", src) if '"' not in t and "`" not in t]
    return list(dict.fromkeys(t for t in found if lang.ARMENIAN.search(t)))


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    log, short = setup("new_english"), sys.argv[1]
    base, new = SHORTS / short, SHORTS / f"{short}_en"
    if lang.lang_of(base) != "hy":
        raise SystemExit(f"{short} is not an Armenian film")
    picture = DATA / f"{short}_en.picture.json"
    if new.exists() or picture.exists():
        raise SystemExit(f"{new.name} exists already; nothing was changed")
    src = scene_of(short).read_text(encoding="utf-8")
    beats = json.loads(lang.beats_path(base).read_text(encoding="utf-8"))
    out = []
    for b in beats:
        e = {"key": b["key"], "text": "", "hy": b["text"]}
        for k in ("screen", "screen_small"):
            if b.get(k):
                e[k] = "" if lang.ARMENIAN.search(b[k]) else b[k]
                if not e[k]:
                    e[f"hy_{k}"] = b[k]
        out.append(e | {k: b[k] for k in ("visual", "pause_after") if k in b})
    new.mkdir()
    dump = lambda p, x: p.write_text(json.dumps(x, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")  # noqa: E731
    dump(new / "beats.en.json", out)
    dump(new / "episode.json", json.loads((base / "episode.json").read_text(encoding="utf-8")))
    (new / "PLAN.md").write_text(f"# {short}, the English version\n\nThe scene is the Armenian film's (`{scene_of(short).name}`); the English for its cue words and texts is in `render/src/data/{short}_en.picture.json`.\n\n"
                                 "## Script\n\n<!-- script:start -->\n<!-- script:end -->\n", encoding="utf-8", newline="\n")
    (new / "FACTS.md").write_text(f"# Facts\n\nThe same film as `{short}/`: the claims, sources and checks are in `../{short}/FACTS.md`. Only what the English script says differently stands here.\n", encoding="utf-8", newline="\n")
    dump(picture, {"of": short, "cues": dict.fromkeys(cue_words(src), ""), "texts": dict.fromkeys(texts(src), "")})
    (SHORTS / "render/public" / new.name).mkdir(parents=True, exist_ok=True)
    log.info("%s: %d parts to write, %d cue words and %d texts for the picture", new.name, len(out), len(cue_words(src)), len(texts(src)))


if __name__ == "__main__":
    main()
