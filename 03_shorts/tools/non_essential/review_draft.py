"""Make a rendered draft ready for the owner's review: a contact sheet (every 2 s) and a review page
(media_gallery.py) that embeds the full-quality render itself, then open the page with html-review so the owner can
comment.

Hayk, 2026-12-04: review pages carry the full-quality video; the ~10 MB standalone-page rule does not apply to them
(the old 540x960 crf-30 preview made the gradients look blocky). A 1-min Short gives a ~40 MB page, the 5-min long
video ~170 MB.

Usage (from 03_shorts/):
    python tools/non_essential/review_draft.py <short> <name_draft.mp4> <page stem> "<title>" "<intro>"
The draft is render/out/drafts/<short>/<name_draft.mp4>.
Runtime: a few seconds plus the contact sheet (~20 s).
"""
import subprocess
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

REVIEW = Path.home() / ".claude" / "skills" / "html-review" / "scripts" / "review.py"


def main() -> None:
    if len(sys.argv) != 6:
        raise SystemExit(__doc__)
    short, draft, stem, title, intro = sys.argv[1:6]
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
    subprocess.run([sys.executable, "-I", str(REVIEW), "open", str(page)], check=True)
    log.info(f"opened {page} ({time.time() - t0:.0f} s)")


if __name__ == "__main__":
    main()
