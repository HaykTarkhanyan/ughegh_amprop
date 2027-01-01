"""The page on which Aik chooses name, look and first film: review.html, standalone, with the three samples inside.

Usage (from the repo root):  python -X utf8 05_book_lover/review_page.py      (about 3 s; then open it with html-review)
The films come from 03_shorts/render/out/books/ (made by film_books.sh there), the pictures from samples/. The script table is read from
03_shorts/habit_21/beats.hy.json, so the page never drifts from the script. review.html is not in git (about 30 MB); rerun this to get it back.
"""
import base64
import html
import json
import logging
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
FILMS = REPO / "03_shorts/render/out/books"
CONVERT = Path.home() / ".claude/skills/html-review/scripts/md_to_html.py"
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(), logging.FileHandler(REPO / "logs/book_review_page.log", encoding="utf-8")])
log = logging.getLogger("book_review_page")

CSS = """<style>
video { display: block; width: 380px; max-width: 100%; border-radius: 10px; background: #000; }
.film { display: flex; gap: 22px; align-items: flex-start; margin: 12px 0; }
.film > div { flex: 1; }
.q { border-left: 5px solid #C22A14; background: var(--soft); padding: 10px 16px; margin: 12px 0; border-radius: 0 8px 8px 0; }
td.hy { font-size: 1.08em; }
</style>"""


def video(name: str, side: str) -> str:
    data = base64.b64encode((FILMS / f"{name}.mp4").read_bytes()).decode()
    return f'<div class="film"><video controls loop playsinline preload="auto" src="data:video/mp4;base64,{data}"></video><div>{side}</div></div>'


def script_table() -> str:
    beats = json.loads((REPO / "03_shorts/habit_21/beats.hy.json").read_text(encoding="utf-8"))
    rows = "".join(f'<tr><td>{i}</td><td class="hy">{html.escape(b["text"])}</td><td>{html.escape(b["visual"])}<br><small>'
                   f'{"on screen: " + html.escape(b["screen"].replace("|", " / ")) + "; " if b.get("screen") else ""}'
                   f'{"source: " + html.escape(b["screen_small"]) if b.get("screen_small") else ""}</small></td></tr>' for i, b in enumerate(beats, 1))
    return f'<div class="table"><table><tr><th></th><th style="width:52%">The voice says</th><th>The picture</th></tr>{rows}</table></div>'


def main() -> None:
    t0 = time.time()
    md = HERE / "review.md"
    out = HERE / "review.html"
    subprocess.run([sys.executable, "-I", str(CONVERT), str(md), str(out)], check=True)
    page = out.read_text(encoding="utf-8")
    parts = {
        "SCRIPT": script_table(),
        "CARVED": video("BookCarved", "<p><b>A. The carved book.</b> The film happens inside one thick book. Pictures are cut into its pages sheet by sheet, or grow up out of them.</p><p>The 21 is cut 21 sheets deep, the 21 holes are the days.</p><p>Paper white, and one red for the thing the sentence is about.</p>"),
        "LETTERS": video("BookLetters", "<p><b>B. Letters that act.</b> No drawings at all, only type. The letters leave their line and become things.</p><p>The 1 is a nose, the 2 a mouth, two Օ the eyes, the question mark ՞ a brow.</p><p>Two inks; every film gets its own colour of paper.</p>"),
        "BIRDS": video("BookBirds", "<p><b>C. Bird letters.</b> An Armenian manuscript that is alive. The scribes built letters out of birds; here the birds leave the letter and act.</p><p>The swan is the 2, the heron the 1, the 21 flowers are the days.</p>"),
    }
    for key, value in parts.items():
        mark = f"<p>@@{key}@@</p>"
        if page.count(mark) != 1:
            raise ValueError(f"{mark} stands {page.count(mark)} times in {out.name}")
        page = page.replace(mark, value)
    page = page.replace("</head>", CSS + "</head>", 1)
    out.write_text(page, encoding="utf-8")
    log.info(f"{out}: {out.stat().st_size / 1e6:.1f} MB, {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
