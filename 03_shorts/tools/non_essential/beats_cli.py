"""Show or edit a short's script from the command line.

    show <short> [<short> ...]          every beat: [key] text || screen / screen_small / pause_after
    edit <short> <key> <old> <new>      replace text in one beat's voice text; <old> must occur exactly once

Usage (from 03_shorts/): python tools/non_essential/beats_cli.py show monty_hall
After an edit, rerun plan_script.py / check_scripts.py: the script's hash changes, so an approval no longer matches.
"""
import json
import sys
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
import lang  # noqa: E402
from runlog import setup  # noqa: E402


def main() -> None:
    if len(sys.argv) < 3 or sys.argv[1] not in ("show", "edit"):
        raise SystemExit(__doc__)
    log = setup("beats_cli")
    if sys.argv[1] == "show":
        for short in sys.argv[2:]:
            log.info(f"===== {short}")
            for b in json.loads(lang.beats_path(SHORTS / short).read_text(encoding="utf-8")):
                extra = " | ".join(f"{k}: {b[k]}" for k in ("screen", "screen_small", "pause_after") if k in b)
                log.info(f"[{b['key']}] {b['text']}" + (f"  || {extra}" if extra else ""))
        return
    if len(sys.argv) != 6:
        raise SystemExit(__doc__)
    short, key, old, new = sys.argv[2:6]
    path = lang.beats_path(SHORTS / short)
    beats = json.loads(path.read_text(encoding="utf-8"))
    beat = next((b for b in beats if b["key"] == key), None)
    if beat is None:
        raise KeyError(f"no beat {key!r} in {path}")
    count = beat["text"].count(old)
    if count != 1:
        raise ValueError(f"{old!r} occurs {count} times in {short}/{key}, not once")
    beat["text"] = beat["text"].replace(old, new)
    path.write_text(json.dumps(beats, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    log.info(f"edited {short}/{key}")


if __name__ == "__main__":
    main()
