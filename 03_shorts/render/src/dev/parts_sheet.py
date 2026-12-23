"""out/nbox/parts39/t*.jpg (frames of src/dev/parts.tsx) -> parts.jpg, the picture catalogue of PARTS.md. Run from 03_shorts/render/. Under 2 s."""
from pathlib import Path

from PIL import Image

COLS, W = 8, 270
fs = sorted(Path("out/nbox/parts39").glob("t*.jpg"), key=lambda f: float(f.stem[1:]))
ims = [Image.open(f) for f in fs]
h = int(ims[0].height * W / ims[0].width)
top, bottom = int(h * 0.1), int(h * 0.8)
sheet = Image.new("RGB", (COLS * W + (COLS - 1) * 4, ((len(ims) + COLS - 1) // COLS) * (bottom - top + 4)), "#2E2933")
for i, im in enumerate(ims):
    sheet.paste(im.resize((W, h), Image.LANCZOS).crop((0, top, W, bottom)), ((i % COLS) * (W + 4), (i // COLS) * (bottom - top + 4)))
sheet.save("parts.jpg", quality=86)
print(len(ims), "parts", sheet.size)
