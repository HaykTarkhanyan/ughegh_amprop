"""Make a rendered draft ready for the owner's review: a 540x960 preview, a contact sheet (every 2 s) and a review
page (media_gallery.py), then open the page with html-review so the owner can comment.

Usage (from 03_shorts/):
    python tools/non_essential/review_draft.py <short> <name_draft.mp4> <page stem> "<title>" "<intro>"
The draft is render/out/drafts/<short>/<name_draft.mp4>; the preview is saved next to it as <name_preview.mp4>.
Runtime: about 30 s.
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
    preview = folder / draft.replace("_draft.mp4", "_preview.mp4")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), "-vf", "scale=540:960",
                    "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-c:a", "aac", "-b:a", "96k", str(preview)],
                   check=True)
    log.info(f"preview {preview.stat().st_size / 1e6:.1f} MB")
    subprocess.run([sys.executable, "tools/contact_sheet.py", str(src), "--out", str(folder / "contact.png"), "--every", "2",
                    "--width", "180", "--cols", "14"], cwd=SHORTS, check=True)
    page = folder / f"{stem}.html"
    subprocess.run([sys.executable, "tools/media_gallery.py", str(preview), "--out", str(page), "--title", title,
                    "--intro", intro], cwd=SHORTS, check=True)
    subprocess.run([sys.executable, "-I", str(REVIEW), "open", str(page)], check=True)
    log.info(f"opened {page} ({time.time() - t0:.0f} s)")


if __name__ == "__main__":
    main()
