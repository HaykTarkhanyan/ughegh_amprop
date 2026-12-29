"""Check script drafts before the owner reviews them: lint every Armenian string of each short (voice text and
screen lines), run validate_episode.py --stage script, and log the length line from PLAN.md and the planned pauses.
Exits 1 if any short has a lint error or fails validation.

Usage (from 03_shorts/): python tools/non_essential/check_scripts.py <short> [<short> ...]
Runtime: about 1 s per short.
"""
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

LINT = Path.home() / ".claude" / "skills" / "armenian-style-guide" / "scripts" / "lint_armenian.py"


def main() -> None:
    names = sys.argv[1:]
    if not names:
        raise SystemExit(__doc__)
    log = setup("check_scripts")
    if not LINT.exists():
        raise SystemExit(f"nothing checked: the Armenian lint is not on this machine ({LINT}). It is part of the "
                         "armenian-style-guide skill, which is not in this repo")
    t0, failed = time.time(), 0
    with tempfile.TemporaryDirectory() as tmp:
        for name in names:
            beats = json.loads((SHORTS / name / "beats.hy.json").read_text(encoding="utf-8"))
            strings = [b[f] for b in beats for f in ("text", "screen", "screen_small") if b.get(f)]
            txt = Path(tmp) / f"{name}.txt"
            txt.write_text("\n\n".join(strings) + "\n", encoding="utf-8")
            lint = subprocess.run([sys.executable, str(LINT), "--style", str(txt)], capture_output=True, text=True,
                                  encoding="utf-8")
            val = subprocess.run([sys.executable, "tools/validate_episode.py", name, "--stage", "script"], cwd=SHORTS,
                                 capture_output=True, text=True, encoding="utf-8")
            plan = SHORTS / name / "PLAN.md"
            length = "no PLAN.md"
            if plan.exists():
                length = next((ln.strip() for ln in plan.read_text(encoding="utf-8").splitlines()
                               if " beats, " in ln and "characters" in ln), "no length line in PLAN.md")
            pauses = sum(b.get("pause_after", 0) for b in beats)
            log.info(f"== {name}: {len(beats)} beats, pauses {pauses:.1f} s; {length[:170]}")
            lint_lines = lint.stdout.strip().splitlines()
            for ln in lint_lines[:-1]:
                log.info(f"   {ln.replace(str(txt), name)}")
            report = log.error if lint.returncode else log.info
            report(f"   lint rc {lint.returncode}: {(lint_lines or ['(no output)'])[-1][:150]}")
            val_lines = (val.stdout + val.stderr).strip().splitlines()
            report = log.error if val.returncode else log.info
            report(f"   validate rc {val.returncode}: {(val_lines or ['(no output)'])[-1][:150]}")
            failed += bool(lint.returncode or val.returncode)
    log.info(f"{len(names)} short(s), {failed} with problems, {time.time() - t0:.1f} s")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
