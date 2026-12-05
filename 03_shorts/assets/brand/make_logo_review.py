"""Review page for the logo options: each logo cropped to a circle as YouTube and Facebook show it, at 176 px (the
channel page) and 48 px (next to comments and posts), beside the full square; the current YouTube picture first.

Usage (from 03_shorts/): python assets/brand/make_logo_review.py   ->  assets/brand/logo/review.html (~1 s)
"""
import base64
from pathlib import Path

HERE = Path(__file__).resolve().parent
NAMES = {
    "current": "Now on YouTube (for comparison)",
    "logo_1": "Glazz in the characters' colours, two lines, the brain below (the cover's style)",
    "logo_2": "The same on a mint disc",
    "logo_3": "«Սովորենք»-style badge: thin ring, the name curved along the top, the brain on mint and butter strokes",
    "logo_4": "A heavy plain font in the characters' colours, on white (closest to the current picture)",
}
items = [("current", HERE / "reference" / "youtube_avatar_2026-12.jpg")] + [(p.stem, p) for p in sorted((HERE / "logo").glob("logo_*.png"))]
cards, toc = [], []
for key, path in items:
    mime = "image/png" if path.suffix == ".png" else "image/jpeg"
    src = f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()
    label = key.split("_")[-1] if key != "current" else "now"
    toc.append(f'<li><a href="#{key}">{label}. {NAMES.get(key, key)}</a></li>')
    cards.append(f"""
<details open id="{key}"><summary><h2>{label}. {NAMES.get(key, key)}</h2></summary>
<div class="row"><img class="c176" src="{src}"><img class="c48" src="{src}"><span class="dark"><img class="c48" src="{src}"></span>
<img class="sq" src="{src}"></div></details>""")

html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Logo options, «Ուղեղ Ամպրոպ»</title>
<style>
body{{font-family:Segoe UI,Arial,sans-serif;background:#f3f3f3;color:#222;max-width:1100px;margin:20px auto;padding:0 16px}}
h1{{font-size:24px}} h2{{display:inline;font-size:18px}} summary{{cursor:pointer;margin:20px 0 8px}} a{{color:#1a5fd0}}
.row{{display:flex;align-items:center;gap:28px;flex-wrap:wrap}}
.c176{{width:176px;height:176px;border-radius:50%;box-shadow:0 0 0 1px #ccc}} .c48{{width:48px;height:48px;border-radius:50%;box-shadow:0 0 0 1px #ccc}}
.dark{{background:#181818;padding:10px;border-radius:10px;line-height:0}} .sq{{width:260px;height:260px;box-shadow:0 0 0 1px #ccc}}
.note{{color:#555;font-size:14px}}
</style></head><body>
<h1>Profile-picture options for «Ուղեղ Ամպրոպ»</h1>
<p class="note">Each row: the round crop at 176 px (channel page), at 48 px (next to comments and posts; also on a dark
background), and the full square. The first row is the picture on YouTube now.</p>
<nav><ul>{''.join(toc)}</ul></nav>
{''.join(cards)}
</body></html>"""
out = HERE / "logo" / "review.html"
out.write_text(html, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
