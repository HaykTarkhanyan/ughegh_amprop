"""One HTML page with every composition's on-screen Armenian, split into 'from the script' (a screen / screen_small
field, or words the voice says) and 'new' (added in the animation, so not covered by script approval). The owner
reviews the new lines on this page (open it with html-review to comment).

A composition belongs to the short whose timeline it imports (render/src/series/<Comp>.tsx reads
data/<short>.json). Cue words passed to S.at(...) are skipped: they are not on screen. Strings with ${...} are
filled with numbers in the video.

Usage (from 03_shorts/): python tools/non_essential/labels_page.py [--out PATH] [<short> ...]
Default output: render/out/drafts/labels_review.html. Runtime: about a second.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

SERIES = SHORTS / "render" / "src" / "series"
ARM = re.compile(r"[Ա-֏]")
CUES = re.compile(r"(?:S\.at|at|r)\(\s*\"[^\"]*\"\s*,\s*\"[^\"]*\"(?:\s*,\s*\d+)?\s*\)")
STRINGS = re.compile(r"\"([^\"\n]*)\"|`([^`\n]*)`|>([^<>{}\n]+)<")


def norm(s: str) -> str:
    return re.sub(r"[«»\"՞՛։,՝.!?()]", "", s).strip().lower()


def on_screen(tsx: Path) -> list[str]:
    """Armenian string literals and JSX text of a composition, in order, without cue words."""
    src = CUES.sub("", tsx.read_text(encoding="utf-8"))
    found = []
    for m in STRINGS.finditer(src):
        s = next(g for g in m.groups() if g is not None).strip()
        if s and ARM.search(s) and "=>" not in s and s not in found:
            found.append(s)
    return found


def short_of(tsx: Path) -> str | None:
    for name in re.findall(r"data/([a-z0-9_]+)\.json", tsx.read_text(encoding="utf-8")):
        if (SHORTS / name / "beats.hy.json").exists():
            return name
    return None


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("shorts", nargs="*", help="limit to these shorts (default: every composition with a timeline)")
    ap.add_argument("--out", type=Path, default=SHORTS / "render" / "out" / "drafts" / "labels_review.html")
    args = ap.parse_args()
    log = setup("labels_page")
    sections = []
    for tsx in sorted(SERIES.glob("*.tsx")):
        short = short_of(tsx)
        if short is None or (args.shorts and short not in args.shorts):
            continue
        beats = json.loads((SHORTS / short / "beats.hy.json").read_text(encoding="utf-8"))
        screens = {norm(b[k]) for b in beats for k in ("screen", "screen_small") if b.get(k)}
        voice = norm(" ".join(b["text"] for b in beats))
        rows = []
        for s in on_screen(tsx):
            n = norm(re.sub(r"\$\{[^}]*\}", "", s))
            rows.append((s, "script" if (n in screens or (len(n) > 2 and n in voice)) else "new"))
        sections.append((short, rows))
    if not sections:
        raise SystemExit("no composition matched")
    toc = "".join(f'<li><a href="#{s}">{html.escape(s)}</a> ({sum(k == "new" for _, k in r)} new)</li>'
                  for s, r in sections)
    body = ""
    for short, rows in sections:
        new = [s for s, k in rows if k == "new"]
        old = [s for s, k in rows if k == "script"]
        body += (f'<details open id="{short}"><summary>{html.escape(short)}: {len(new)} new, {len(old)} from the '
                 f'script</summary><h3>New on screen (not in the approved script)</h3><ul>'
                 + "".join(f"<li class='new'>{html.escape(s)}</li>" for s in new)
                 + "</ul><h3>From the script (screen lines or voiced words)</h3><ul>"
                 + "".join(f"<li class='old'>{html.escape(s)}</li>" for s in old) + "</ul></details>")
    page = f"""<!doctype html><html lang="hy"><head><meta charset="utf-8"><title>On-screen Armenian</title>
<style>body{{font-family:'Noto Sans Armenian',system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;
background:#14161a;color:#eee}} summary{{font-size:20px;font-weight:700;cursor:pointer;margin:14px 0}}
li.new{{color:#ffd36b;font-size:18px;margin:4px 0}} li.old{{color:#9aa0aa}} h3{{font-size:15px;color:#aaa;margin:10px 0 4px}}
a{{color:#6fa8ff}}</style></head><body><h1>On-screen Armenian in the drafts</h1>
<p>Script approval covers the voice and the planned screen lines; the animations add titles, labels and tags.
Yellow lines are new text that only the style-guide lint has checked. Grey lines come from the script. Lines with
${{...}} are filled with numbers in the video.</p><ul>{toc}</ul>{body}</body></html>"""
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(page, encoding="utf-8")
    log.info(f"wrote {args.out}: {len(sections)} compositions, {sum(len(r) for _, r in sections)} labels, "
             f"{sum(k == 'new' for _, r in sections for _, k in r)} new")


if __name__ == "__main__":
    main()
