"""Compare background presets (backgrounds.py) on real frames of finished Manim scenes: one still per scene, beat
and preset, with a mock of that moment's caption drawn on top, all on one page to open with html-review.

Usage (from 03_shorts/manim/):
  python non_essential/bg_options.py --scene noise_cancelling:NoiseCancelling:chain,minibus \
      --scene kids_tv:KidsTv:study [--presets flat paper dots ...] [--full] [--out <page.html>]
Each still is `manim -s` with SHORTS_UNTIL=<beat> (the picture at the end of that beat), through lock.py, so it
waits for any other render. Runtime: about 10 s per still at 540x960 (--full: 1080x1920, about 15 s); 3 frames x 10
presets is about 5 minutes. Stills that already exist are reused (delete the folder to redo them).
Output: render/out/bg_options/<short>/<beat>__<preset>.png (+ _cap.jpg with the caption mock) and the page
(default render/out/bg_options/bg_options.html).

The caption mock is the beat's last caption page in Noto Sans Armenian 750 at 80 px, x 160-920 from y 1210, the last
word on a yellow highlighter swipe: close to CaptionsV2, enough to judge contrast, not a Remotion render.
"""
import argparse
import base64
import html
import io
import json
import logging
import os
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
MANIM = HERE.parent
SHORTS = MANIM.parent
REPO = SHORTS.parent
sys.path.insert(0, str(MANIM))
from backgrounds import PRESETS  # noqa: E402

(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "bg_options.log", encoding="utf-8")])
log = logging.getLogger("bg_options")

OUT = SHORTS / "render" / "out" / "bg_options"
NOTO = SHORTS / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf"


def render_still(short: str, cls: str, beat: str, preset: str, full: bool) -> Path:
    out = OUT / short / f"{beat}__{preset}{'_full' if full else ''}.png"
    if out.exists():
        return out
    out.parent.mkdir(parents=True, exist_ok=True)
    name = f"bgopt_{beat}_{preset}"
    env = {**os.environ, "SHORTS_BG": preset, "SHORTS_UNTIL": beat, "SHORTS_AUDIO": "0", "SHORTS_REMOTE": "0",
           "SHORTS_FINAL": "1" if full else "0"}
    cmd = [sys.executable, str(MANIM / "lock.py"), f"bgopt-{short}", "--", "uv", "run", "manim", "--disable_caching",
           "-s", "-o", name, f"scenes/{short}.py", cls]
    t0 = time.time()
    r = subprocess.run(cmd, cwd=MANIM, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    made = MANIM / "media" / "images" / short / f"{name}.png"
    if r.returncode != 0 or not made.exists():
        log.error("manim failed for %s %s %s:\n%s", short, beat, preset, (r.stdout + r.stderr)[-3000:])
        raise SystemExit(1)
    made.replace(out)
    log.info("%s / %s / %s: %.1f s", short, beat, preset, time.time() - t0)
    return out


def caption_lines(short: str, beat: str) -> list[str]:
    """The last caption page of the beat. `beat` is the scene's method name (SHORTS_UNTIL takes those); most scenes
    name methods like the timeline's keys, some merge or rename beats (simpson: crowds for crowd), so a key that
    starts the name, or that the name starts, is taken when there is exactly one."""
    tl = json.loads((SHORTS / short / "build" / "timeline.json").read_text(encoding="utf-8"))
    keys = [x["key"] for x in tl["beats"]]
    hits = [k for k in keys if k == beat] or [k for k in keys if beat.startswith(k) or k.startswith(beat)]
    if len(hits) != 1:
        raise SystemExit(f"{short}: no single timeline beat for scene method {beat!r} (timeline keys: {keys})")
    b = tl["beats"][keys.index(hits[0])]
    return [b["pages"][-1]["text"]]


def font(size: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(NOTO), size)
    f.set_variation_by_axes([750, 100])
    return f


def cap_colours(preset: str) -> tuple:
    """Caption ink and highlighter for a preset: its palette's INK and YELLOW (light ink on chalk), else the paper
    look's (looks.ts)."""
    pal = PRESETS[preset].palette

    def rgb(h):
        return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

    return rgb(pal.get("INK", "#2E2933")), rgb(pal.get("YELLOW", "#FFD43B"))


def with_caption(still: Path, text: str, preset: str = "flat") -> Image.Image:
    ink, hi = cap_colours(preset)
    im = Image.open(still).convert("RGB")
    s = im.width / 1080
    f = font(round(80 * s))
    d = ImageDraw.Draw(im)
    words, lines, cur = text.split(), [], ""
    for w in words:  # greedy wrap inside x 160-920, at most two lines like CaptionsV2
        trial = f"{cur} {w}".strip()
        if d.textlength(trial, font=f) <= 760 * s or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    lines = lines[-2:]
    y = 1210 * s
    for i, line in enumerate(lines):
        width = d.textlength(line, font=f)
        x = 540 * s - width / 2
        if i == len(lines) - 1:  # highlighter under the last word, as when it is spoken
            last = line.split()[-1]
            lw = d.textlength(last, font=f)
            lx = x + width - lw
            d.rounded_rectangle([lx - 10 * s, y + 0.50 * 92 * s, lx + lw + 10 * s, y + 0.92 * 92 * s],
                                radius=10 * s, fill=hi)
        d.text((x, y), line, font=f, fill=ink)
        y += 92 * s
    return im


def b64_jpeg(im: Image.Image, width: int = 360) -> str:
    im = im.resize((width, width * 16 // 9), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=86)
    return base64.b64encode(buf.getvalue()).decode()


CSS = """
:root { --bg:#fafaf7; --ink:#1d1d1f; --muted:#6b6b70; --line:#e2e2dc; }
body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 system-ui,"Segoe UI",Arial,sans-serif; }
nav { position:fixed; top:0; left:0; width:210px; height:100vh; overflow:auto; padding:18px 14px;
      border-right:1px solid var(--line); box-sizing:border-box; background:var(--bg); }
nav a { display:block; color:var(--ink); text-decoration:none; padding:3px 0; font-size:14px; }
nav a.on { font-weight:700; }
main { margin-left:230px; padding:20px 24px 80px; }
@media (max-width:900px) { nav { position:static; width:auto; height:auto; border:0; } main { margin-left:0; } }
h1 { margin:0 0 6px; font-size:1.5rem; }
.intro { color:var(--muted); max-width:900px; }
summary { font-size:1.15rem; font-weight:700; cursor:pointer; margin:22px 0 10px; }
.row { display:flex; flex-wrap:wrap; gap:14px; }
figure { margin:0; width:240px; }
figure img { width:240px; border-radius:10px; box-shadow:0 1px 6px rgba(0,0,0,.18); display:block; }
figcaption { font-size:13px; margin-top:5px; }
figcaption b { font-size:14px; }
table { border-collapse:collapse; margin-top:8px; }
td, th { border-bottom:1px solid var(--line); padding:4px 10px 4px 0; text-align:left; vertical-align:top; }
code { background:#eee; padding:1px 4px; border-radius:4px; }
"""

JS = """
const links=[...document.querySelectorAll('nav a')];
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
addEventListener('scroll',()=>{let k=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<120)k=i;});
links.forEach((a,i)=>a.classList.toggle('on',i===k));});
"""


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--scene", action="append", required=True, help="short:Class:beat1,beat2")
    ap.add_argument("--presets", nargs="*", default=list(PRESETS))
    ap.add_argument("--full", action="store_true", help="1080x1920 stills (default 540x960)")
    ap.add_argument("--out", type=Path, default=OUT / "bg_options.html")
    ap.add_argument("--extra", action="append", default=[],
                    help="PATH=caption: a PNG/JPG still or a short MP4 shown in an 'Extras' section (e.g. real Remotion "
                         "stills with captions on a test paper)")
    ap.add_argument("--extra-title", default="Extras")
    a = ap.parse_args()
    t0 = time.time()
    frames = []
    for spec in a.scene:
        short, cls, beats = spec.split(":")
        frames += [(short, cls, b) for b in beats.split(",")]
    total, done = len(frames) * len(a.presets), 0
    texts = {(short, beat): caption_lines(short, beat)[0] for short, _, beat in frames}  # fail before any render
    cells: dict[tuple, list] = {}
    for short, cls, beat in frames:
        text = texts[(short, beat)]
        for p in a.presets:
            png = render_still(short, cls, beat, p, a.full)
            im = with_caption(png, text, p)
            im.save(png.with_name(png.stem + "_cap.jpg"), quality=90)
            cells.setdefault((short, beat), []).append((p, b64_jpeg(im)))
            done += 1
            el = time.time() - t0
            log.info("%d/%d, %.0f s elapsed, ~%.0f s left", done, total, el, el / done * (total - done))

    nav, body = ['<a href="#use">How to use</a>', '<a href="#list">The presets</a>'], []
    rows = "".join(f"<tr><td><code>{n}</code></td><td>{html.escape(p.about)}</td></tr>" for n, p in PRESETS.items())
    body.append(f'<details open id="list"><summary>The presets</summary><table>{rows}</table></details>')
    for (short, beat), items in cells.items():
        sid = f"{short}-{beat}"
        nav.append(f'<a href="#{sid}">{short} / {beat}</a>')
        figs = "".join(f'<figure><img src="data:image/jpeg;base64,{b}" alt="{p}"><figcaption><b>{p}</b><br>'
                       f'{html.escape(PRESETS[p].about)}</figcaption></figure>' for p, b in items)
        body.append(f'<details open id="{sid}"><summary>{short}: end of the "{beat}" beat</summary>'
                    f'<div class="row">{figs}</div></details>')
    if a.extra:
        nav.insert(2, '<a href="#extras">' + html.escape(a.extra_title) + "</a>")
        figs = []
        for spec in a.extra:
            path, _, cap = spec.partition("=")
            f = Path(path)
            if f.suffix.lower() == ".mp4":
                data = base64.b64encode(f.read_bytes()).decode()
                media = (f'<video controls loop muted autoplay playsinline style="width:240px;border-radius:10px" '
                         f'src="data:video/mp4;base64,{data}"></video>')
            else:
                im = Image.open(f).convert("RGB")
                media = f'<img src="data:image/jpeg;base64,{b64_jpeg(im)}" alt="{html.escape(f.stem)}">'
            figs.append(f"<figure>{media}<figcaption>{html.escape(cap or f.stem)}</figcaption></figure>")
        body.insert(1, f'<details open id="extras"><summary>{html.escape(a.extra_title)}</summary>'
                       f'<div class="row">{"".join(figs)}</div></details>')
    use = ("<p>A Short picks its paper in its scene file, above <code>from paper import *</code>: "
           "<code>os.environ.setdefault(\"SHORTS_BG\", \"notebook\")</code>. For a one-off preview: "
           "<code>SHORTS_BG=dots python lock.py ... uv run manim ...</code>. The default stays <code>flat</code>, "
           "so finished Shorts look exactly as before when re-rendered.</p>"
           "<p>The caption under each frame is a mock (Pillow, Noto Sans Armenian 750, last word highlighted), "
           "close to CaptionsV2 but not a Remotion render.</p>"
           "<p>Some papers change a few colours so they still read: kraft, cool, mint, dusk and sky darken the grey "
           "(<code>DIM</code>) and the faint lines (<code>FAINT</code>), notebook and lined the faint lines; that is "
           "why grey bars look browner on kraft. Everything else (ink, pink, teal, yellow, white cards) stays.</p>"
           "<p>The light papers keep the dark ink, so the captions and the end card work unchanged. "
           "<code>chalk</code> (a test) swaps every colour: chalk-white lines and text, dark cards, a gold "
           "highlighter, and its own caption look in Remotion (chalk-white captions with a gold swipe), picked "
           "automatically from the scene's paper. People keep their skin, but their lines, eyes and default hair "
           "turn light.</p>")
    page = (f"<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>Background options</title>"
            f"<style>{CSS}</style></head><body><nav><b>Contents</b>{''.join(nav)}</nav><main>"
            f"<h1>Background options for the Manim Shorts</h1>"
            f"<p class='intro'>Real frames of finished scenes, redrawn on each background preset "
            f"(<code>03_shorts/manim/backgrounds.py</code>). Built {time.strftime('%Y-%m-%d %H:%M')}.</p>"
            f'<details open id="use"><summary>How to use</summary>{use}</details>{"".join(body)}'
            f"</main><script>{JS}</script></body></html>")
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(page, encoding="utf-8")
    log.info("page %s (%.1f MB), %d stills, %.0f s in all", a.out, a.out.stat().st_size / 1e6, total,
             time.time() - t0)


if __name__ == "__main__":
    main()
