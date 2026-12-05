"""One standalone review page with the cover designs (banner/design_*.png), each with Facebook's overlays drawn on
top: the profile-picture circle (bottom centre) and the phone crop (dashed lines). The overlays are not in the PNGs.

Usage (from 03_shorts/): python assets/brand/make_banner_review.py [glob] [out name]
    default: banner/design_*.png -> assets/brand/banner/review.html (~1 s); e.g. "cover*.png" cover_review.html
"""
import base64
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
NAMES = {
    "1": "Sunburst sticker (the webinar look: cream rays, Glazz title, sticker outlines)",
    "2": "Brainstorm sky (clouds, lightning, a hill; Mardoto title on the cloud)",
    "3": "Notebook page (lined paper, red margin, ink-blue title with a highlighter, pen marks)",
    "4": "Dark video look (near-black, orange glow, Noto Sans title with «Ամպրոպ» in orange)",
    "cover": "The chosen cover: design 1 with the title in the centre, the logo mascot, the doodles without outlines",
}
PATTERN = sys.argv[1] if len(sys.argv) > 1 else "design_*.png"
OUT_NAME = sys.argv[2] if len(sys.argv) > 2 else "review.html"
W, H = 1640, 624
# profile-picture circle as measured on the Page (desktop): ~27 % of the cover width, top at ~77 % of its height
CIRCLE_D, CIRCLE_TOP = 0.27 * W, 0.77 * H
PHONE_X0, PHONE_X1 = 266, 1375  # a 16:9 centre crop of the 1640 x 624 cover

cards, toc = [], []
for png in sorted((HERE / "banner").glob(PATTERN)):
    key = png.stem.split("_")[1] if "_" in png.stem else png.stem
    src = "data:image/png;base64," + base64.b64encode(png.read_bytes()).decode()
    pct = lambda v, tot: f"{100 * v / tot:.2f}%"
    toc.append(f'<li><a href="#d{key}">{key}. {NAMES.get(key, png.stem)}</a></li>')
    cards.append(f"""
<details open id="d{key}"><summary><h2>{key}. {NAMES.get(key, png.stem)}</h2></summary>
<div class="frame"><img src="{src}">
  <div class="phone" style="left:{pct(PHONE_X0, W)};width:{pct(PHONE_X1 - PHONE_X0, W)}"></div>
  <div class="circle" style="left:{pct(W / 2 - CIRCLE_D / 2, W)};top:{pct(CIRCLE_TOP, H)};width:{pct(CIRCLE_D, W)};aspect-ratio:1"></div>
</div>
<div class="clean"><img src="{src}"></div>
</details>""")

html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Cover designs, «Ուղեղ Ամպրոպ»</title>
<style>
body{{font-family:Segoe UI,Arial,sans-serif;background:#18191a;color:#e4e6eb;max-width:1240px;margin:20px auto;padding:0 16px}}
h1{{font-size:24px}} h2{{display:inline;font-size:18px}} summary{{cursor:pointer;margin:22px 0 8px}} a{{color:#8ab4f8}}
.frame{{position:relative;width:100%;line-height:0;border-radius:8px;overflow:hidden}} .frame img,.clean img{{width:100%}}
.phone{{position:absolute;top:0;bottom:0;border-left:3px dashed #ffeb3b;border-right:3px dashed #ffeb3b}}
.circle{{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);border:4px solid #fff}}
.clean{{margin-top:8px;width:50%;line-height:0}} .note{{color:#b0b3b8;font-size:14px}}
</style></head><body>
<h1>Facebook cover designs for «Ուղեղ Ամպրոպ» (1640 x 624)</h1>
<p class="note">Big image: with Facebook's overlays (white circle = where the profile picture covers the cover on desktop;
yellow dashed lines = roughly what a phone shows). Small image: the clean design. Pick one to develop further, or say
what to take from which.</p>
<nav><ul>{''.join(toc)}</ul></nav>
{''.join(cards)}
</body></html>"""
out = HERE / "banner" / OUT_NAME
out.write_text(html, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
