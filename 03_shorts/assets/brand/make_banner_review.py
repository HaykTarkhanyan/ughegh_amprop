"""One standalone review page with cover designs (banner/<glob>.png), shown clean; a toggle (off by default) draws
Facebook's overlays on top: the profile-picture circle (bottom centre, desktop) and the phone view (dashed lines).
The overlays are never part of the PNGs (round 2 showed them by default and they were taken for part of the design).

Usage (from 03_shorts/): python assets/brand/make_banner_review.py [glob] [out name]
    default: design_*.png -> assets/brand/banner/review.html (~1 s); e.g. "option_*.png" options_review.html
"""
import base64
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
NAMES = {
    "design_1": "Sunburst sticker (the webinar look: cream rays, Glazz title, sticker outlines)",
    "design_2": "Brainstorm sky (clouds, lightning, a hill; Mardoto title on the cloud)",
    "design_3": "Notebook page (lined paper, red margin, ink-blue title with a highlighter, pen marks)",
    "design_4": "Dark video look (near-black, orange glow, Noto Sans title with «Ամպրոպ» in orange)",
    "cover": "Cover v2: rays, title on top, mascot in the middle, the doodles at the sides",
    "option_1": "Rays (cover v2 without the sparkles)",
    "option_2": "Big two-line title on the left; mascot on a pink circle with the doodles, right",
    "option_3": "Pastel sky (peach to lavender); all three in a row on a cream stage",
    "option_4": "Turquoise from the old logo; white title",
    "option_5": "Graph paper: big mascot on the left; title with a pink marker line; doodles under it",
    "option_6": "Split: a pink panel with a big mascot; title and doodles on cream",
    "option_7": "«Սովորենք» feel: the mascot in a thin ring over mint and butter strokes, the doodles at the corners",
    "option_8": "«Սովորենք» feel: the title on a big mint stroke, the three in a row on a butter stroke",
    "option_9": "«Սովորենք» feel with option 1's layout: title on top, the mascot in a ring on strokes, doodles beside",
    "v3_1": "Bigger; bubble font, every letter in a colour from the characters (fun, least readable)",
    "v3_2": "Bigger; Glazz (the webinar title font), «Ուղեղ» pink and «Ամպրոպ» green, dark outline",
    "v3_3": "Bigger; Mardoto Black with gradient words (pink to orange, green to teal)",
    "v3_4": "Bigger; bubble font, «Ուղեղ» pink and «Ամպրոպ» yellow, dark outline",
    "v4_1": "Glazz with variant 1's letter colours (pink, green, yellow, orange, purple)",
    "v4_3": "Glazz with the characters' colours, letter by letter (brain pink, triangle green, square yellow)",
    "v4_4": "Glazz in candy colours, letter by letter (hot pink, teal, orange, violet)",
    "v4_6": "Glazz in rainbow colours, letter by letter (red, orange, yellow, green, blue, purple)",
    "v4_7": "Glazz in sweet colours, letter by letter (coral, tangerine, sunflower, mint green, indigo)",
}
PATTERN = sys.argv[1] if len(sys.argv) > 1 else "design_*.png"
OUT_NAME = sys.argv[2] if len(sys.argv) > 2 else "review.html"
W, H = 1640, 624
# profile-picture circle as measured on the Page (desktop): ~27 % of the cover width, top at ~77 % of its height
CIRCLE_D, CIRCLE_TOP = 0.27 * W, 0.77 * H
PHONE_X0, PHONE_X1 = 266, 1375  # a 16:9 centre crop of the 1640 x 624 cover (phones show about 640 x 360)
pct = lambda v, tot: f"{100 * v / tot:.2f}%"

cards, toc = [], []
for png in sorted((HERE / "banner").glob(PATTERN)):
    key = png.stem
    label = key.split("_")[-1] if "_" in key else key
    src = "data:image/png;base64," + base64.b64encode(png.read_bytes()).decode()
    toc.append(f'<li><a href="#{key}">{label}. {NAMES.get(key, key)}</a></li>')
    cards.append(f"""
<details open id="{key}"><summary><h2>{label}. {NAMES.get(key, key)}</h2></summary>
<div class="frame"><img src="{src}">
  <div class="ov phone" style="left:{pct(PHONE_X0, W)};width:{pct(PHONE_X1 - PHONE_X0, W)}"></div>
  <div class="ov circle" style="left:{pct(W / 2 - CIRCLE_D / 2, W)};top:{pct(CIRCLE_TOP, H)};width:{pct(CIRCLE_D, W)};aspect-ratio:1"></div>
</div>
</details>""")

html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Cover options, «Ուղեղ Ամպրոպ»</title>
<style>
body{{font-family:Segoe UI,Arial,sans-serif;background:#18191a;color:#e4e6eb;max-width:1240px;margin:20px auto;padding:0 16px}}
h1{{font-size:24px}} h2{{display:inline;font-size:18px}} summary{{cursor:pointer;margin:22px 0 8px}} a{{color:#8ab4f8}}
.frame{{position:relative;width:100%;line-height:0;border-radius:8px;overflow:hidden}} .frame img{{width:100%}}
.ov{{display:none}} body.show .ov{{display:block}}
.phone{{position:absolute;top:0;bottom:0;border-left:3px dashed #ffeb3b;border-right:3px dashed #ffeb3b}}
.circle{{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);border:4px solid #fff}}
.note{{color:#b0b3b8;font-size:14px}} button{{font-size:15px;padding:8px 14px;border-radius:8px;cursor:pointer}}
</style></head><body>
<h1>Facebook cover options for «Ուղեղ Ամպրոպ» (1640 x 624)</h1>
<p class="note">The images are shown as they are. <button onclick="document.body.classList.toggle('show')">Show / hide
Facebook overlays</button> draws what Facebook puts on top: the white circle is where the profile picture sits over the
cover on computers; the yellow dashed lines are roughly what a phone shows (Facebook uses this one image for both).</p>
<nav><ul>{''.join(toc)}</ul></nav>
{''.join(cards)}
</body></html>"""
out = HERE / "banner" / OUT_NAME
out.write_text(html, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
