"""Register a Manim Short in the Remotion project: the three lines every new Manim Short needed by hand.

  render/src/series/ManimShort.tsx   import <SHORT> from "../data/<short>.json";   and   <short>: make(<SHORT>, "<short>"),
  render/src/Root.tsx                <Composition id="<Id>" component={ManimShort} ... short: "<short>" ... />

Idempotent: a line that is already there is left alone, so it is safe after a hand edit. The composition id is the
short in CamelCase (kids_tv -> KidsTv) unless --id says otherwise. Needs render/src/data/<short>.json, which
`python render/sync_short.py <short>` writes. Then check the types: `npx tsc --noEmit` in render/ (or --tsc).

Usage (from 03_shorts/manim/):
  uv run python register.py <short> [--id CompositionId] [--dry-run] [--tsc] [--src <render/src folder>]
Runtime: under 1 s (with --tsc about 20-40 s).
"""
import argparse
import logging
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHORTS = HERE.parent
REPO = SHORTS.parent
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "manim_register.log", encoding="utf-8")])
log = logging.getLogger("register")


def insert_before(text: str, anchor: str, line: str, what: str) -> str:
    i = text.find(anchor)
    if i < 0:
        raise SystemExit(f"cannot find {anchor!r} for {what}: has the file's layout changed?")
    return text[:i] + line + "\n" + text[i:]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("--id", help="composition id (default: the short in CamelCase)")
    ap.add_argument("--dry-run", action="store_true", help="say what would change, write nothing")
    ap.add_argument("--tsc", action="store_true", help="run npx tsc --noEmit in render/ afterwards")
    ap.add_argument("--src", type=Path, default=SHORTS / "render" / "src", help="render/src (a copy, for tests)")
    a = ap.parse_args()
    t0 = time.time()
    short = a.short
    if not re.fullmatch(r"[a-z][a-z0-9_]*", short):
        raise SystemExit(f"{short!r} is not a short folder name (lower case, digits, _)")
    comp = a.id or "".join(p.capitalize() for p in short.split("_"))
    const = short.upper()
    if not (a.src / "data" / f"{short}.json").exists():
        raise SystemExit(f"no {a.src / 'data' / (short + '.json')}: run python render/sync_short.py {short} first")

    ms_path, root_path = a.src / "series" / "ManimShort.tsx", a.src / "Root.tsx"
    ms, root = ms_path.read_text(encoding="utf-8"), root_path.read_text(encoding="utf-8")
    # read_text turns CRLF into LF, so the line ends are read from the bytes
    nl_ms = "\r\n" if b"\r\n" in ms_path.read_bytes() else "\n"
    nl_root = "\r\n" if b"\r\n" in root_path.read_bytes() else "\n"
    ms, root = ms.replace("\r\n", "\n"), root.replace("\r\n", "\n")
    changes = []

    imp = f'import {const} from "../data/{short}.json";'
    if re.search(rf'^import {const} from "\.\./data/{short}\.json";$', ms, re.M):
        log.info("ManimShort.tsx already imports %s", const)
    else:
        ms = insert_before(ms, 'import MANIM_SFX from "../data/manim_sfx.json";', imp, "the import")
        changes.append(f"ManimShort.tsx: + {imp}")

    entry = f'  {short}: make({const}, "{short}"),'
    if re.search(rf"^\s*{short}: make\(", ms, re.M):
        log.info("MANIM_SHORTS already has %s", short)
    else:
        start = ms.find("export const MANIM_SHORTS = {")
        end = ms.find("\n};", start)
        if start < 0 or end < 0:
            raise SystemExit("cannot find the MANIM_SHORTS block in ManimShort.tsx")
        ms = ms[:end] + "\n" + entry + ms[end:]
        changes.append(f"ManimShort.tsx: + {entry.strip()}")

    line = (f'    <Composition id="{comp}" component={{ManimShort}} durationInFrames={{MANIM_SHORTS.{short}.frames}} '
            f'fps={{MANIM_FPS}} width={{1080}} height={{1920}} defaultProps={{{{ short: "{short}" as const }}}} />')
    if re.search(rf'short: "{short}" as const', root):
        log.info("Root.tsx already has a composition for %s", short)
    else:
        if re.search(rf'<Composition id="{comp}"', root):
            raise SystemExit(f"Root.tsx already has a composition called {comp} for another short: pass --id")
        last = [m.end() for m in re.finditer(r"^.*component=\{ManimShort\}.*$", root, re.M)]
        if not last:
            raise SystemExit("no ManimShort composition in Root.tsx to put the new one after")
        root = root[:last[-1]] + "\n" + line + root[last[-1]:]
        changes.append(f"Root.tsx: + Composition {comp}")

    if not changes:
        log.info("%s is registered already (composition id from Root.tsx unchanged); nothing to do", short)
    for c in changes:
        log.info("%s%s", "[dry run] " if a.dry_run else "", c)
    if changes and not a.dry_run:
        # newline="": no translation, so each file keeps its own line ends (CRLF in this Windows checkout)
        ms_path.write_text(ms.replace("\n", nl_ms), encoding="utf-8", newline="")
        root_path.write_text(root.replace("\n", nl_root), encoding="utf-8", newline="")
    if a.tsc:
        r = subprocess.run("npx tsc --noEmit", cwd=SHORTS / "render", shell=True, capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        if r.returncode != 0:
            log.error("tsc failed:\n%s", (r.stdout + r.stderr)[-4000:])
            raise SystemExit(1)
        log.info("tsc clean")
    log.info("done in %.1f s", time.time() - t0)


if __name__ == "__main__":
    main()
