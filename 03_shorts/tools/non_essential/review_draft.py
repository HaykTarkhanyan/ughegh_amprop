"""Make a rendered draft ready for the owner's review: a contact sheet (every 2 s) and a review page
(media_gallery.py) that embeds the full-quality render itself, then open the page with html-review so the owner can
comment.

Hayk, 2026-12-04: review pages carry the full-quality video; the ~10 MB standalone-page rule does not apply to them
(the old 540x960 crf-30 preview made the gradients look blocky). A 1-min Short gives a ~40 MB page, the 5-min long
video ~170 MB.

Usage (from 03_shorts/):
    python tools/non_essential/review_draft.py <short> <name_draft.mp4> <page stem> "<title>" "<intro>" [--no-open]
The draft is render/out/drafts/<short>/<name_draft.mp4>.
Runtime: a few seconds plus the contact sheet (~20 s).

Since 2026-12-05 the page also carries the script next to the video (Hayk: "in this review pages pls show the transcript
as well so i can comment on it"), with a "General comments" line on top (Hayk: "pls also add a location for
general comment"): one row per beat with its start time (click it to jump the video there), the spoken
text, and the on-screen text and source line, read from <short>/build/timeline.json (what a Manim scene renders from),
or, for a Short without a local build (a planned three.js one), from render/src/data/<short>.json.
"""
import html
import json
import subprocess
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

REVIEW = Path.home() / ".claude" / "skills" / "html-review" / "scripts" / "review.py"


CSS = """<style>
body { max-width: 1280px; }
.duo { display: flex; gap: 18px; align-items: flex-start; }
.duo > #clip1 { flex: 0 0 440px; position: sticky; top: 8px; }
.duo > #script, .duo > #general { flex: 1; }
.duo .col { flex: 1; }
@media (max-width: 1000px) { .duo { display: block; } .duo > #clip1 { position: static; } }
.beat { border-top: 1px solid var(--line); padding: 10px 0; }
.beat .ts { font-variant-numeric: tabular-nums; color: var(--accent); text-decoration: none; font-weight: 600; margin-right: 8px; }
.beat .key { color: var(--muted); font-size: 0.85rem; }
.beat .said { font-size: 1.12rem; margin: 4px 0; }
.beat .screen { color: var(--muted); font-size: 0.92rem; }
</style>"""


def add_script(page: Path, short: str, log) -> None:
    """Put the script (from the synced timeline) beside the video: a click on a time jumps the video there."""
    tl_path = SHORTS / short / "build" / "timeline.json"
    if not tl_path.exists():
        tl_path = SHORTS / "render" / "src" / "data" / f"{short}.json"
    log.info(f"script from {tl_path.relative_to(SHORTS)}")
    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    rows = []
    for b in tl["beats"]:
        m, sec = divmod(b["start"], 60)
        extra = "".join(f'<div class="screen">{label}: {html.escape(b[k])}</div>' for k, label in (("screen", "on screen"), ("screen_small", "source line")) if b.get(k))
        rows.append(f'<div class="beat"><a class="ts" href="#" data-t="{b["start"]:.2f}">{int(m)}:{int(sec):02d}</a>'
                    f'<span class="key">{html.escape(b["key"])}</span><div class="said">{html.escape(b["text"])}</div>{extra}</div>')
    build = tl.get("build", {}).get("id", "?")
    general = ('<details open id="general"><summary>General comments</summary><p class="said">General comments on this '
               'video: select this line and press C.</p></details>')
    section = (f'{general}<details open id="script"><summary>Script</summary><div class="meta">from timeline build {build}; '
               f'click a time to jump there</div>{"".join(rows)}</details>')
    js = ("<script>document.querySelectorAll('.ts').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();"
          "const v=document.querySelector('video');v.currentTime=parseFloat(a.dataset.t);v.play();}));</script>")
    s = page.read_text(encoding="utf-8")
    if s.count('<details open id="clip1">') != 1 or s.count("</body>") != 1:
        raise ValueError(f"{page}: unexpected page layout, cannot add the script")
    s = s.replace("</head>", CSS + "</head>", 1)
    s = s.replace('<details open id="clip1">', '<div class="duo"><details open id="clip1">', 1)
    s = s.replace("</body>", '<div class="col">' + section + "</div></div>" + js + "</body>", 1)
    s = s.replace('<li><a href="#clip1">', '<li><a href="#general">General comments</a></li><li><a href="#script">Script</a></li><li><a href="#clip1">', 1)
    page.write_text(s, encoding="utf-8")
    log.info(f"script added: {len(rows)} beats from build {build}")


def main() -> None:
    argv = [a for a in sys.argv[1:] if a != "--no-open"]
    if len(argv) != 5:
        raise SystemExit(__doc__)
    short, draft, stem, title, intro = argv
    log = setup("review_draft")
    t0 = time.time()
    folder = SHORTS / "render" / "out" / "drafts" / short
    src = folder / draft
    if not src.exists():
        raise FileNotFoundError(src)
    log.info(f"embedding the full render, {src.stat().st_size / 1e6:.1f} MB")
    subprocess.run([sys.executable, "tools/contact_sheet.py", str(src), "--out", str(folder / "contact.png"), "--every", "2",
                    "--width", "180", "--cols", "14"], cwd=SHORTS, check=True)
    page = folder / f"{stem}.html"
    subprocess.run([sys.executable, "tools/media_gallery.py", str(src), "--out", str(page), "--title", title,
                    "--intro", intro], cwd=SHORTS, check=True)
    add_script(page, short, log)
    if "--no-open" in sys.argv:
        log.info(f"wrote {page} ({time.time() - t0:.0f} s)")
        return
    subprocess.run([sys.executable, "-I", str(REVIEW), "open", str(page)], check=True)
    log.info(f"opened {page} ({time.time() - t0:.0f} s)")


if __name__ == "__main__":
    main()
