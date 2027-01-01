"""The photographs of stone_symphony, cut for a page of 9:16, with the maps that parts/rocklight.tsx needs.

For every photo: <name>.jpg, <name>_z.jpg (red: how near, green and blue: which way the stone faces). For the column ends also _id.png (which stone is which, 0 = none),
and _line.png (red: the cracks, green: their glow), for the valley _elev.png (how high the ground is, 0 the river, 1 the old top of the lava).
The depth (Depth Anything V2 Large) and the outlines of the stones (SAM ViT-H) come from Colab's GPU once: <maps>/<photo>_depth.png, <photo>_masks.json.
    python tools/non_essential/stone_assets.py <maps>        (~40 s, from 03_shorts/) -> render/public/stone_symphony/, render/src/data/stone_columns.json
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parents[2]
SRC, OUT = HERE / "stone_symphony" / "assets", HERE / "render" / "public" / "stone_symphony"
# name: (photo, x0, y0, x1, y1 of the cut in the photo's pixels, width of the result)
CUTS = {"ends": ("garni_ends", 0, 0, 2640, 2560, 2640), "bands": ("garni_bands", 1180, 0, 3260, 2560, 2080), "valley": ("garni_terrace", 0, 0, 1920, 2880, 1920), "road": ("garni_road", 0, 0, 1920, 3413, 1920), "up": ("garni_up", 0, 0, 1920, 2880, 1920), "temple": ("garni_temple", 700, 0, 2560, 2160, 1860)}


def depth(maps: Path, photo: str, full: tuple[int, int], box: tuple[int, int, int, int], w: int, h: int) -> np.ndarray:
    if photo == "garni_temple":  # no map was made of this one: the hills far away, the rock below the edge of the cape coming nearer
        y = np.arange(h, dtype=np.float32)[:, None].repeat(w, 1)
        edge = cape(w)
        return np.where(y < edge, 0.15, 0.45 + 0.55 * np.clip((y - edge) / (h - edge), 0, 1)).astype(np.float32)
    d = cv2.imread(str(maps / f"{photo}_depth.png"), cv2.IMREAD_UNCHANGED)
    if d is None:
        raise SystemExit(f"no depth map of {photo} in {maps}")
    d = cv2.resize(d.astype(np.float32) / 65535, full, interpolation=cv2.INTER_CUBIC)[box[1]:box[3], box[0]:box[2]]
    d = cv2.resize(d, (w, h), interpolation=cv2.INTER_AREA)
    lo, hi = np.percentile(d, (1, 99))
    return np.clip((d - lo) / (hi - lo), 0, 1)


def cape(w: int) -> np.ndarray:
    """The upper edge of the rock the temple stands on, in the cut of garni_temple.jpg."""
    return np.interp(np.arange(w, dtype=np.float32) + 700, (0, 213, 427, 640, 1025, 1409, 1857, 2562, 3840), (2007, 1793, 1537, 1473, 1418, 1392, 1392, 1392, 1324))[None, :]


def facing(d: np.ndarray, grey: np.ndarray) -> np.ndarray:
    """Depth in red; the slope of the stone in green and blue: the big shape from the depth, the small one from the photo's own light and shade."""
    f = cv2.GaussianBlur(d, (0, 0), 5) * 34 + (cv2.GaussianBlur(grey, (0, 0), 1.6) - cv2.GaussianBlur(grey, (0, 0), 9)) * 5
    f = f.astype(np.float32)
    gx, gy = cv2.Sobel(f, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(f, cv2.CV_32F, 0, 1, ksize=3) / 8
    e = lambda g: np.clip(0.5 - g * 1.1, 0, 1)
    return (np.dstack([e(gy), e(gx), cv2.GaussianBlur(d, (0, 0), 3)]) * 255).round().astype(np.uint8)  # BGR: blue y, green x, red depth


def lines(path: Path, sharp: np.ndarray) -> None:
    glow = sum(cv2.GaussianBlur(sharp, (0, 0), s) * w for s, w in ((5, 1.6), (16, 1.7), (44, 1.4)))
    cv2.imwrite(str(path), (np.dstack([sharp * 0, np.clip(glow, 0, 1), np.clip(sharp, 0, 1)]) * 255).astype(np.uint8))


def height(w: int, h: int, grey: np.ndarray) -> np.ndarray:
    """How high the ground in garni_terrace.jpg lies, painted by eye: far hills above the lava, the far cliff, the terrace, its own cliff, trees at the river."""
    x = np.arange(w, dtype=np.float32)
    yy = np.repeat(np.arange(h, dtype=np.float32)[:, None], w, 1)
    at = lambda *p: np.interp(x, [a for a, _ in p], [b for _, b in p])[None, :]
    hills, rim, foot = at((0, 480), (640, 515), (1280, 560), (1920, 585)), at((0, 690), (320, 645), (560, 660), (760, 720), (1000, 700), (1280, 650), (1600, 645), (1920, 640)), at((0, 1100), (160, 1085), (480, 1180), (800, 1295), (1280, 1305), (1440, 1430), (1600, 1420), (1760, 1330), (1920, 1230))
    e = np.where(yy < hills, 1.0, np.where(yy < rim, 0.97, 0.97 - 0.80 * np.clip((yy - rim) / (foot - rim), 0, 1)))
    def area(pts, value, soft=5):
        nonlocal e
        m = np.zeros((h, w), np.uint8)
        cv2.fillPoly(m, [np.array(pts, np.int32)], 255)
        m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)
        e = e * (1 - m) + value * m
    area([(1440, 1420), (1560, 1400), (1700, 1330), (1920, 1250), (1920, 2000), (1740, 2160), (1740, 2560), (1920, 2560), (1920, 2880), (0, 2880), (0, 1300), (120, 1440), (60, 1700), (200, 2080), (1420, 2240)], 0.04, 16)
    area([(1600, 1420), (1760, 1330), (1920, 1230), (1920, 1420), (1760, 1440)], 0.30, 20)
    area([(1560, 1780), (1700, 1810), (1860, 1930), (1920, 1980), (1920, 2330), (1790, 2330), (1740, 2060), (1720, 1900)], 0.42, 14)
    top = [(150, 1070), (480, 1180), (800, 1297), (1100, 1290), (1300, 1310), (1395, 1350), (1410, 1440), (1560, 1560), (1600, 1650), (1670, 1790), (1735, 1920), (1480, 1880), (1290, 1880), (1180, 1900), (960, 1930), (840, 1850), (640, 1780), (230, 1760), (330, 1640), (420, 1560), (330, 1470), (160, 1470), (60, 1250)]
    cliff = [(230, 1750), (640, 1775), (840, 1845), (960, 1925), (1180, 1895), (1290, 1875), (1735, 1915), (1760, 2200), (1770, 2470), (1480, 2420), (1420, 2240), (800, 2350), (560, 2200), (200, 2080)]
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.array(cliff, np.int32)], 255)
    edge = at((0, 1750), (230, 1750), (640, 1775), (840, 1845), (960, 1925), (1290, 1875), (1735, 1915), (1920, 1950))
    bottom = at((0, 2080), (200, 2085), (560, 2200), (800, 2350), (1420, 2250), (1480, 2430), (1770, 2470), (1920, 2470))
    e = np.where(m > 0, 0.86 - 0.80 * np.clip((yy - edge) / (bottom - edge), 0, 1), e)
    left = np.zeros((h, w), np.uint8)
    cv2.fillPoly(left, [np.array([(130, 1460), (330, 1470), (415, 1560), (330, 1640), (235, 1745), (200, 1830), (30, 1850), (80, 1640)], np.int32)], 255)
    e = np.where(left > 0, 0.86 - 0.75 * np.clip((yy - 1470) / 380, 0, 1), e)
    area(top, 0.90, 4)
    # stones and bushes stand out of the level: a ragged edge instead of a cut one
    return np.clip(np.where(e > 0.985, 1, e + 0.05 * (cv2.GaussianBlur(grey, (0, 0), 2) - cv2.GaussianBlur(grey, (0, 0), 24))), 0, 1)


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    maps = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (photo, x0, y0, x1, y1, w) in CUTS.items():
        im = cv2.imread(str(SRC / f"{photo}.jpg"))
        full = (im.shape[1], im.shape[0])
        h = round((y1 - y0) * w / (x1 - x0))
        im = cv2.resize(im[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA)
        grey = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
        d = depth(maps, photo, full, (x0, y0, x1, y1), w, h)
        cv2.imwrite(str(OUT / f"{name}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
        z = facing(d, grey)
        cv2.imwrite(str(OUT / f"{name}_z.jpg"), cv2.resize(z, None, fx=0.7, fy=0.7, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 92, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
        if name == "valley":
            cv2.imwrite(str(OUT / f"{name}_elev.png"), (height(w, h, grey) * 255).round().astype(np.uint8))
        if name == "temple":
            y = np.arange(h, dtype=np.float32)[:, None].repeat(w, 1)
            e = np.where(y < cape(w), 1, 0.95 - 0.9 * np.clip((y - cape(w)) / (h - cape(w)), 0, 1) + 0.25 * (cv2.GaussianBlur(grey, (0, 0), 2) - cv2.GaussianBlur(grey, (0, 0), 20)))
            cv2.imwrite(str(OUT / f"{name}_elev.png"), (np.clip(np.where(y < cape(w), 1, np.minimum(e, 0.97)), 0, 1) * 255).round().astype(np.uint8))
        if name == "ends":
            ends(maps, photo, (x0, y0), w, h, w / (x1 - x0), d, grey)
        print(name, w, h, flush=True)
    mud = cv2.imread(str(SRC / "mud.jpg"))
    cv2.imwrite(str(OUT / "mud.jpg"), mud, [cv2.IMWRITE_JPEG_QUALITY, 88])


def ends(maps, photo, off, w, h, k, d, grey) -> None:
    """The ends of the columns: SAM's outlines that are dark, compact and do not hold each other; numbered from the middle outwards."""
    M = json.loads((maps / f"{photo}_masks.json").read_text(encoding="utf-8"))["masks"]
    got, rough = [], np.abs(grey - cv2.GaussianBlur(grey, (0, 0), 4))
    # the twenty we counted by hand come first, with their own corners (count_sides.json is in the pixels of garni_columns.jpg, an older cut of the same photo)
    for c in json.loads((HERE / "stone_symphony" / "count_sides.json").read_text(encoding="utf-8"))["columns"]:
        p = ((np.array(c["corners"], np.float32) * 1.03219 + (10.3, 0.23) - off) * k).astype(np.float32)
        one = np.zeros((h, w), np.uint8)
        cv2.fillPoly(one, [p.round().astype(np.int32)], 1)
        got.append((one, cv2.contourArea(p), p, float(d[one > 0].mean()), c["sides"]))
    for m in sorted(M, key=lambda m: -m["score"]):
        p = ((np.array(m["pts"], np.float32) - off) * k).astype(np.float32)
        a = cv2.contourArea(p)
        hull = cv2.convexHull(p)
        if not 9000 < a < 150000 or a / max(1, cv2.contourArea(hull)) < 0.9 or cv2.arcLength(p, True) > 1.06 * cv2.arcLength(hull, True):  # the second: a ragged edge
            continue
        if cv2.pointPolygonTest(p.reshape(-1, 1, 2), (1641.0, 1472.0), False) > 0:  # half of this one is behind a bush, its outline is the bush's
            continue
        x, y, bw, bh = cv2.boundingRect(p)
        if x < 2 or y < 2 or x + bw > w - 2 or y + bh > h - 2 or not 0.5 < bw / bh < 2.0:
            continue
        one = np.zeros((h, w), np.uint8)
        cv2.fillPoly(one, [p.round().astype(np.int32)], 1)
        sel = one[y:y + bh, x:x + bw] > 0
        if grey[y:y + bh, x:x + bw][sel].mean() > 0.42:  # the pale sides of the columns are not their ends
            continue
        if rough[y:y + bh, x:x + bw][sel].mean() > 0.034:  # a bush
            continue
        if any((one[y:y + bh, x:x + bw] & o[y:y + bh, x:x + bw]).sum() > 0.25 * min(a, b) for o, b, *_ in got):
            continue
        got.append((one, a, p, float(d[y:y + bh, x:x + bw][sel].mean()), 0))
    got.sort(key=lambda g: float(np.hypot(*(g[2].mean(0) - (w / 2, h * 0.42)))))
    got = got[:254]
    ids, sharp, out = np.zeros((h, w), np.uint8), np.zeros((h, w), np.float32), []
    for i, (one, a, p, z, sides) in enumerate(got, 1):
        ids[one > 0] = i
        q = p if sides else cv2.approxPolyDP(p.reshape(-1, 1, 2), 0.022 * cv2.arcLength(p.reshape(-1, 1, 2), True), True)[:, 0]
        cv2.polylines(sharp, [(p * 16).round().astype(np.int32)], True, 1.0, 5, cv2.LINE_AA, 4)
        out.append({"id": i, "c": [round(float(v), 1) for v in p.mean(0)], "z": round(z, 3), "area": round(a), **({"sides": sides} if sides else {}), "pts": [[round(float(a), 1), round(float(b), 1)] for a, b in q]})
    cv2.imwrite(str(OUT / "ends_id.png"), ids)
    lines(OUT / "ends_line.png", cv2.GaussianBlur(sharp, (0, 0), 1.0))
    (HERE / "render" / "src" / "data" / "stone_columns.json").write_text(json.dumps({"size": [w, h], "columns": out}), encoding="utf-8")
    print(len(out), "column ends")


if __name__ == "__main__":
    main()
