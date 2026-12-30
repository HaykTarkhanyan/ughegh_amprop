"""Cover pictures for the Shorts (1080 x 1920 JPEG, under 2 MB) and a page that shows them as the platforms' grids do.

Instagram and TikTok cut a tall picture to its 3:4 middle in the profile grid (y 240-1680 of 1920), so title and picture stay inside it; YouTube and Facebook show nearly all of it.
Every cover comes from covers/covers.json: {"<short>": {"title": "line 1|line 2", "bg": "#hex", "video": "<file in render/out/final>", "at": seconds, "crop": [x, y, w, h]}}: a picture from the finished film on a card,
or {"title": ..., "raw": "<file in render/out/covers/raw>", "shift": 0}: a bare 3D scene that fills the cover (render it with the `cover` prop of StudioShort: render/cover_raw.sh).
or {"title": ..., "ready": "<file in render/out/covers>"}: a cover that was drawn whole, used as it is.
The last line of the title gets the highlighter.

Usage (from 03_shorts/): python tools/make_covers.py [<short> ...]      (~1 s a cover; no names: all) -> covers/<short>.jpg and render/out/covers/grid.jpg
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SHORTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

OUT, DONE = SHORTS / "render" / "out" / "covers", SHORTS / "covers"
FONT = SHORTS / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf"
W, H, TOP, BOTTOM = 1080, 1920, 288, 1640  # what must be read lies between TOP and BOTTOM
INK, YELLOW, CREAM = "#2E2933", "#FFD43B", "#FFF7EE"
log = setup("make_covers")


def font(size: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([100 if a["name"] in (b"Width", "Width") else 900 for a in f.get_variation_axes()])
    return f


def title(im: Image.Image, text: str, top: int, mark: str = YELLOW, halo: str | None = None) -> int:
    """Draw the title centred from `top` down; returns the y under it."""
    d, lines = ImageDraw.Draw(im), text.split("|")
    y = top
    for i, line in enumerate(lines):
        size = 146
        while font(size).getlength(line) > W - 150:
            size -= 2
        f = font(size)
        w, h = f.getlength(line), round(size * 1.24)
        x = (W - w) / 2
        if i == len(lines) - 1:
            d.rounded_rectangle((x - 30, y + size * 0.04, x + w + 30, y + h + size * 0.02), radius=22, fill=mark)
        d.text((x, y + h / 2), line, font=f, fill=INK, anchor="lm", **({"stroke_width": 13, "stroke_fill": halo} if halo and i < len(lines) - 1 else {}))
        y += h + 10
    return y


def frame(video: str, at: float) -> Image.Image:
    src = SHORTS / "render" / "out" / "final" / video
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(at), "-i", str(src), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True)
    if r.returncode or not r.stdout:
        raise SystemExit(f"no frame at {at} s of {src}: {r.stderr.decode(errors='replace')[-200:]}")
    from io import BytesIO
    return Image.open(BytesIO(r.stdout)).convert("RGB")


def cover(c: dict) -> Image.Image:
    if "ready" in c:  # drawn whole, title included (year_theme: src/three/YearThemeCovers.tsx)
        return Image.open(OUT / c["ready"]).convert("RGB").resize((W, H), Image.LANCZOS)
    if "raw" in c:
        raw = Image.open(OUT / "raw" / c["raw"]).convert("RGB")
        z = c.get("zoom", 1.0)
        k = W * z / raw.width
        raw = raw.resize((round(W * z), round(raw.height * k)), Image.LANCZOS)
        cx, cy = c.get("centre", [0.5, 0.5])
        x, y = round(min(max(raw.width * cx - W / 2, 0), raw.width - W)), round(min(max(raw.height * cy - H / 2, 0), raw.height - H))
        im = raw.crop((x, y, x + W, y + H))
        title(im, c["title"], TOP, halo=c.get("halo"))
        return im
    im = Image.new("RGB", (W, H), c["bg"])
    x, y, w, h = c["crop"]
    pic = frame(c["video"], c["at"]).crop((x, y, x + w, y + h))
    probe = title(Image.new("RGB", (W, H)), c["title"], 0)  # the title's height
    room_w, room_h = W - 110, BOTTOM - TOP - probe - 46
    k = min(room_w / w, room_h / h)
    pw, ph = round(w * k), round(h * k)
    top = TOP + max(0, (BOTTOM - TOP - probe - 46 - ph) // 2)
    y1 = title(im, c["title"], top, c.get("mark", YELLOW)) + 46
    x1, r = (W - pw) // 2, 46
    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), radius=r, fill=255)
    shade = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shade).rounded_rectangle((x1, y1 + 16, x1 + pw, y1 + ph + 16), radius=r, fill=90)
    im.paste(Image.new("RGB", (W, H), INK), (0, 0), shade.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(im).rounded_rectangle((x1 - 9, y1 - 9, x1 + pw + 8, y1 + ph + 8), radius=r + 9, fill=INK)
    im.paste(pic.resize((pw, ph), Image.LANCZOS), (x1, y1), mask)
    return im


def main() -> None:
    spec = json.loads((DONE / "covers.json").read_text(encoding="utf-8"))
    names = sys.argv[1:] or list(spec)
    unknown = [n for n in names if n not in spec]
    if unknown:
        raise SystemExit(f"not in covers/covers.json: {', '.join(unknown)}. Add an entry (title, and video + at + crop + bg, or raw); this tool's docstring shows both kinds")
    for n in names:
        im = cover(spec[n])
        im.save(DONE / f"{n}.jpg", quality=92)
        log.info(f"{n}: {(DONE / f'{n}.jpg').stat().st_size / 1e6:.2f} MB")
    ready = [n for n in spec if (DONE / f"{n}.jpg").exists()]
    cols, cw, ch = 3, 300, 400
    rows = -(-len(ready) // cols)
    g = Image.new("RGB", (cols * (cw + 4) - 4, rows * (ch + 4) - 4), "white")
    for i, n in enumerate(reversed(ready)):  # the newest first, as in a profile
        g.paste(Image.open(DONE / f"{n}.jpg").crop((0, 240, W, 1680)).resize((cw, ch), Image.LANCZOS), ((i % cols) * (cw + 4), (i // cols) * (ch + 4)))
    g.save(OUT / "grid.jpg", quality=92)
    log.info(f"{len(names)} covers, grid.jpg with {len(ready)}")


if __name__ == "__main__":
    main()
