"""Cuts the three photographs of the style «Կտրոն» into paper pieces: the man in Marey's black suit (1883, the joints are sewn on in white), a suitcase, a wheel of a roller skate of 1910.
    python 04_everyday_science/styles/make_cutouts.py      -> 03_shorts/render/public/everyday_science/cut/*.png and src/everyday/cut.json (where the joints of each piece are)   ~6 s
No model of any kind: the outlines are traced by hand, the rest is scissors, contrast and a raster."""
import json
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
RENDER = HERE.parents[1] / "03_shorts/render"
OUT = RENDER / "public/everyday_science/cut"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(509)
META: dict = {}


def read(name: str) -> np.ndarray:
    return cv2.imdecode(np.fromfile(HERE / "photos" / name, np.uint8), cv2.IMREAD_COLOR)


def write(name: str, img: np.ndarray) -> None:
    cv2.imencode(".png", img, [cv2.IMWRITE_PNG_COMPRESSION, 9])[1].tofile(OUT / f"{name}.png")


def raster(g: np.ndarray, period: float, k: float = 1.0) -> np.ndarray:
    """a printed photograph: grey becomes dots at 45 degrees; k mixes it with the plain picture"""
    y, x = np.mgrid[:g.shape[0], :g.shape[1]].astype(np.float32)
    u, v = (x + y) * np.pi / period / np.sqrt(2) * np.sqrt(2), (x - y) * np.pi / period
    screen = (np.cos(u) * np.cos(v) + 1) / 2
    dots = np.clip((g / 255 - screen) * 6 + 0.5, 0, 1) * 255
    return np.clip(dots * k + g * (1 - k), 0, 255)


def piece(name: str, img: np.ndarray, poly: list, border: int, **pivots) -> None:
    """scissors: the outline a little uneven, a white edge of paper around it; the joints are kept in the piece's own pixels"""
    p = np.array(poly, np.float32)
    x0, y0 = np.floor(p.min(0)).astype(int) - border - 6
    x1, y1 = np.ceil(p.max(0)).astype(int) + border + 6
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(m, [np.round((p - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    m = cv2.GaussianBlur(m, (0, 0), 1.6)
    m = np.clip((m.astype(np.float32) - 110) * 6, 0, 255).astype(np.uint8)
    e = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * border + 1, 2 * border + 1)))
    wob = cv2.GaussianBlur(rng.standard_normal(m.shape).astype(np.float32), (0, 0), 14)
    e = np.clip((cv2.GaussianBlur(e, (0, 0), 2.2).astype(np.float32) - 128 + 900 * wob) * 3 + 128, 0, 255)
    pad = 2000
    big = cv2.copyMakeBorder(img, pad, pad, pad, pad, cv2.BORDER_REPLICATE)[pad + y0:pad + y1, pad + x0:pad + x1].astype(np.float32)
    a = (m / 255.0)[..., None]
    rgb = big * a + np.array([236, 244, 247], np.float32) * (1 - a)
    write(name, np.dstack([rgb, np.maximum(e, m)]).clip(0, 255).astype(np.uint8))
    META[name] = {"w": int(x1 - x0), "h": int(y1 - y0), **{k: [round(float(v[0] - x0), 1), round(float(v[1] - y0), 1)] for k, v in pivots.items()}}


# ------------------------------------------------ the man of 1883, turned to walk to the right
src = read("marey_suit_1883.jpg")
# the white hand on the hip goes away from the trunk: filled from the cloth around it (cv2.inpaint, a classical method)
hole = np.zeros(src.shape[:2], np.uint8)
cv2.fillPoly(hole, [np.array([(664, 582), (700, 574), (752, 574), (792, 590), (800, 664), (740, 676), (684, 668), (660, 636)])], 255)
body = cv2.inpaint(src, hole, 9, cv2.INPAINT_TELEA)
W = src.shape[1]


def tone(img: np.ndarray) -> np.ndarray:
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    soft = cv2.createCLAHE(6.0, (28, 28)).apply(g.astype(np.uint8)).astype(np.float32) * 0.72 + 40
    dark = np.clip((g - 14) * 2.1, 0, 255) ** 0.82 * 255 ** 0.18
    hand = cv2.GaussianBlur(cv2.fillPoly(np.zeros_like(g), [np.array([(660, 578), (768, 578), (778, 668), (660, 668)])], 1.0), (0, 0), 4)
    g = dark * (1 - hand) + soft * hand
    g = raster(cv2.GaussianBlur(g, (0, 0), 0.8), 7.0, 0.42)
    return cv2.cvtColor(g.astype(np.uint8), cv2.COLOR_GRAY2BGR)


flip = lambda im: im[:, ::-1].copy()
A, B = flip(tone(src)), flip(tone(body))
m = lambda pts: [(W - 1 - x, y) for x, y in pts]
q = lambda x, y: (W - 1 - x, y)
E = 7
# his head is hidden under a black hood in 1883, so he borrows the one of the skater of 1910, half as large again
sk = cv2.cvtColor(read("skates_1910.jpg"), cv2.COLOR_BGR2GRAY)
fc = cv2.resize(sk[90:430, 370:670], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC).astype(np.float32)
fc = np.clip((cv2.GaussianBlur(fc, (0, 0), 0.7) - 26) * 1.22, 0, 255)
fc = raster(fc, 7.0, 0.3)[:, ::-1]
fq = lambda x, y: (fc.shape[1] - 1 - x / 2, y / 2)
piece("head", cv2.cvtColor(fc.astype(np.uint8), cv2.COLOR_GRAY2BGR), [fq(*v) for v in ((92, 350), (110, 290), (160, 215), (250, 160), (300, 125), (440, 108), (540, 82), (620, 86), (690, 115), (725, 170), (745, 240), (755, 320), (750, 390), (745, 450), (768, 480), (765, 530), (745, 570), (735, 650), (785, 715), (735, 830), (690, 890), (600, 990), (555, 1040), (510, 1000), (465, 960), (425, 945), (425, 880), (395, 860), (340, 780), (295, 690), (265, 610), (240, 530), (225, 470), (170, 460), (165, 430), (130, 415), (95, 395))], E, neck=fq(600, 930), top=fq(520, 90))
piece("trunk", B, m([(560, 345), (640, 330), (720, 320), (790, 318), (812, 345), (790, 430), (770, 500), (757, 560), (770, 640), (797, 690), (813, 745), (806, 800), (760, 830), (660, 842), (590, 812), (520, 764), (532, 700), (526, 640), (527, 420), (545, 380)]), E, neck=q(660, 345), shoulder=q(770, 350), hip=q(672, 770))
piece("upper", A, m([(752, 322), (800, 312), (834, 330), (880, 370), (930, 440), (957, 490), (944, 530), (900, 512), (858, 498), (790, 440), (757, 380)]), E, a=q(790, 345), b=q(903, 492))
piece("fore", A, m([(930, 444), (957, 490), (950, 528), (900, 590), (845, 640), (782, 660), (742, 663), (692, 656), (670, 628), (673, 603), (690, 589), (746, 588), (770, 594), (792, 582), (840, 520), (878, 476)]), E, a=q(908, 500), b=q(706, 624))
piece("thigh1", A, m([(655, 770), (700, 735), (812, 740), (812, 800), (807, 900), (808, 1040), (824, 1084), (770, 1104), (722, 1078), (708, 1040), (705, 990), (685, 930), (662, 870)]), E, a=q(752, 775), b=q(768, 1060))
piece("shin1", A, m([(706, 1030), (735, 1086), (746, 1102), (755, 1180), (763, 1318), (824, 1322), (826, 1240), (842, 1150), (838, 1098), (820, 1050), (806, 1016), (750, 1006)]), E, a=q(768, 1060), b=q(792, 1306))
piece("thigh2", A, m([(526, 740), (600, 742), (668, 800), (662, 880), (620, 950), (585, 1010), (582, 1056), (540, 1068), (494, 1050), (479, 1010), (489, 970), (508, 900), (518, 800)]), E, a=q(596, 790), b=q(533, 1024))
piece("shin2", A, m([(478, 992), (530, 976), (584, 1000), (590, 1080), (586, 1140), (568, 1200), (557, 1268), (490, 1266), (496, 1150), (495, 1070)]), E, a=q(533, 1024), b=q(524, 1256))
piece("foot", A, m([(491, 1244), (556, 1250), (559, 1298), (575, 1320), (572, 1356), (520, 1357), (440, 1347), (385, 1343), (369, 1328), (385, 1314), (440, 1307), (480, 1290)]), E, a=q(524, 1262), toe=q(372, 1330))

# ------------------------------------------------ the suitcase: its front straightened, in colour, the only thing with colour
b = read("belber_suitcase.jpg").astype(np.float32)
f = b.shape[1] / 1354
quad = np.array([(411, 318), (1003, 284), (999, 724), (426, 879)], np.float32) * f
cw, ch = 1180, 800
flat = cv2.warpPerspective(b, cv2.getPerspectiveTransform(quad, np.array([(0, 0), (cw, 0), (cw, ch), (0, ch)], np.float32)), (cw, ch), flags=cv2.INTER_AREA)
page = np.full((ch + 260, cw + 80, 3), 245, np.float32)
page[220:220 + ch, 40:40 + cw] = np.clip((flat - 20) * 1.16, 0, 255)
hx0, hy0, hx1, hy1 = [int(v * f) for v in (594, 194, 758, 296)]
handle = np.clip((b[hy0:hy1, hx0:hx1] - 20) * 1.1, 0, 255)
handle = cv2.resize(handle, None, fx=1.15, fy=1.0)
hh, hw = handle.shape[:2]
lx = 40 + cw // 2 - hw // 2
ly = 232 - hh
white = (handle.min(2) > 205)[..., None]
page[ly:ly + hh, lx:lx + hw] = np.where(white, page[ly:ly + hh, lx:lx + hw], handle)
c = lambda *a: [(x, y) for x, y in a]
r = 34
body_poly = c((40 + r, 222), (lx + 12, 222), (lx + 14, ly + 92), (lx + 44, ly + 34), (lx + 110, ly + 6), (lx + hw - 120, ly + 4), (lx + hw - 50, ly + 34), (lx + hw - 16, ly + 88), (lx + hw - 8, 222), (40 + cw - r, 222), (40 + cw - 2, 222 + r), (40 + cw - 2, 218 + ch - r), (40 + cw - r, 218 + ch), (40 + r, 218 + ch), (42, 218 + ch - r), (42, 222 + r))
piece("case", page.astype(np.uint8), body_poly, 9, grip=(40 + cw // 2, ly + 22), w1=(40 + 170, 218 + ch), w2=(40 + cw - 170, 218 + ch), mid=(40 + cw // 2, 220 + ch // 2))

# ------------------------------------------------ the wheel: a skate of 1910, small; and once more as a coarse print for the close-up
s = read("skates_1910.jpg")
cx, cy, rx, ry = 140 + 204 / 2, 1180 + 322 / 2, 162 / 2, 174 / 2
for name, R, per, k in (("wheel", 150, 6.0, 0.25), ("wheel_big", 520, 17.0, 0.9)):
    M = np.array([[R / rx, 0, R + 14 - cx * R / rx], [0, R / ry, R + 14 - cy * R / ry]], np.float32)
    w = cv2.warpAffine(s, M, (2 * R + 28, 2 * R + 28), flags=cv2.INTER_CUBIC)
    g = cv2.cvtColor(w, cv2.COLOR_BGR2GRAY).astype(np.float32)
    g = raster(np.clip((g - 40) * 1.5, 0, 255), per, k)
    im = cv2.cvtColor(g.astype(np.uint8), cv2.COLOR_GRAY2BGR)
    t = np.linspace(0, 2 * np.pi, 90, endpoint=False)
    piece(name, im, [(R + 14 + (R - 3) * np.cos(a), R + 14 + (R - 3) * np.sin(a)) for a in t], 6 if R < 300 else 14, c=(R + 14, R + 14), rim=(R + 14, 2 * R + 11))

# ------------------------------------------------ scenery out of the same photograph of 1883: the bushes and the gravel path, coarse
g = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY).astype(np.float32)
bush = raster(np.clip((g[40:640, 25:480] - 20) * 1.7, 0, 255), 9.0, 0.8)
piece("bush", cv2.cvtColor(bush.astype(np.uint8), cv2.COLOR_GRAY2BGR), [(5, 596), (4, 190), (30, 120), (90, 30), (150, 24), (170, 70), (230, 100), (300, 96), (330, 130), (420, 140), (452, 230), (440, 330), (452, 450), (430, 596)], 10, foot=(225, 596))
path = raster(np.clip((cv2.resize(g[960:1460, 850:1250], None, fx=2.6, fy=1.4) - 70) * 1.5, 0, 255), 8.0, 0.75)
path = np.hstack([path, path[:, ::-1]])
ph, pw = path.shape
top = [(x, 26 + 9 * np.sin(x / 61) + 7 * rng.random()) for x in np.linspace(0, pw - 1, 130)]
piece("path", cv2.cvtColor(path.astype(np.uint8), cv2.COLOR_GRAY2BGR), [*top, (pw - 1, ph - 1), (0, ph - 1)], 8)

n = np.clip(232 + 9 * cv2.GaussianBlur(rng.standard_normal((960, 540)).astype(np.float32), (0, 0), 0.8) + 26 * cv2.GaussianBlur(rng.standard_normal((960, 540)).astype(np.float32), (0, 0), 30) * 8, 190, 255)
write("paper", np.dstack([n, n, n]).astype(np.uint8))
(RENDER / "src/everyday/cut.json").write_text(json.dumps(META, indent=1), encoding="utf-8")
print(json.dumps(META))
