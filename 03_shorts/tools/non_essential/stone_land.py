"""The land round Garni for stone_symphony, from measured heights: map.jpg (the relief), map_z.jpg (which way it faces), map_elev.png (when the lava gets there).
Heights: open terrain tiles on AWS (terrarium; here NASA's SRTM and others), zoom 12, about 29 m a pixel; from Ararat to Sevan. 140 small files, kept in stone_symphony/maps/land/ (not in git).
The path of the lava, from the Geghama mountains down the Azat valley, is laid by hand along the valley that the heights show: the paper gives the source area and the length, no exact line.
    python tools/non_essential/stone_land.py        (~20 s, the first time ~60 s, from 03_shorts/)
"""
import math, sys, time, urllib.request, pathlib, cv2, numpy as np, concurrent.futures as cf
HERE = pathlib.Path(__file__).resolve().parents[2]; D, OUT = HERE / "stone_symphony" / "maps" / "land", HERE / "render" / "public" / "stone_symphony"; D.mkdir(parents=True, exist_ok=True); Z = 12
def xy(lat, lon): n = 2 ** Z; r = math.radians(lat); return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(r)) / math.pi) / 2 * n
cx, cy = xy(40.16, 44.76); NX, NY = 10, 14; x0, y0 = round(cx - NX / 2), round(cy - NY / 2)
def get(a):
    i, j = a; f = D / f"{Z}_{x0+i}_{y0+j}.png"
    for k in range(4):
        if f.exists(): break
        try: f.write_bytes(urllib.request.urlopen(urllib.request.Request(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x0+i}/{y0+j}.png", headers={"User-Agent": "shorts-map/1.0"}), timeout=40).read())
        except Exception: time.sleep(2 + 3 * k)
    t = cv2.imdecode(np.fromfile(f, np.uint8), 1).astype(np.float32); return t[..., 2] * 256 + t[..., 1] + t[..., 0] / 256 - 32768
with cf.ThreadPoolExecutor(4) as ex: T = list(ex.map(get, [(i, j) for j in range(NY) for i in range(NX)]))
h = np.vstack([np.hstack(T[j * NX:(j + 1) * NX]) for j in range(NY)])
P = {n: [round((xy(a, b)[0] - x0) * 256), round((xy(a, b)[1] - y0) * 256)] for n, a, b in (("stones", 40.1147, 44.7408), ("temple", 40.11242, 44.73028), ("yerevan", 40.1777, 44.5126), ("azhdahak", 40.2269, 44.9458), ("sevan", 40.50, 45.0), ("ararat", 39.7024, 44.2991))}
print(h.shape, P)

H, W = h.shape
g = cv2.GaussianBlur(h, (0, 0), 1.1)
gy, gx = np.gradient(g)
shade = lambda x, y, k: np.clip(0.5 - (gx * x + gy * y) * k, 0, 1)
s = 0.55 * shade(0.7, 0.7, 0.022) + 0.25 * shade(1, 0, 0.022) + 0.20 * shade(0, 1, 0.022)
flat = (np.abs(cv2.GaussianBlur(np.hypot(gx, gy), (0, 0), 4)) < 0.05) & (h > 1890) & (h < 1906)  # the water of Sevan
water = cv2.GaussianBlur(cv2.morphologyEx(flat.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 2)[..., None]
k = np.clip((h - 850) / 2700, 0, 1)[..., None]
tone = (1 - k) * np.float32([104, 116, 122]) + k * np.float32([196, 205, 214])  # BGR, warm grey
im = tone * (0.18 + 1.45 * s[..., None] ** 1.35)
im = im * (1 - water) + np.float32([92, 58, 24]) * water
cv2.imwrite(str(OUT / "map.jpg"), np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
e = lambda q: np.clip(0.5 - q * 0.018, 0, 1)
z = (np.dstack([e(gy), e(gx), np.clip((h - 800) / 3000, 0, 1)]) * 255).astype(np.uint8)
cv2.imwrite(str(OUT / "map_z.jpg"), cv2.resize(z, None, fx=0.7, fy=0.7, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 92])
# the lava: how far along its path the nearest point lies, for ground near the path that is not much higher than it
path = np.float32([[1872, 1650], [1800, 1752], [1715, 1838], [1620, 1892], [1535, 1930], [1470, 1958], [1400, 1988], [1340, 2016], [1293, 2037], [1240, 2050], [1170, 2058], [1100, 2092], [1030, 2140], [960, 2190], [900, 2228]])
seg = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
u = np.linspace(0, seg[-1], 900)
q = np.stack([np.interp(u, seg, path[:, 0]), np.interp(u, seg, path[:, 1])], 1)
for _ in range(3):  # down to the bottom of the valley: the lowest ground within a few pixels, then smoothed
    q = np.float32([min(((h[int(y) + b, int(x) + a], x + a, y + b) for a in range(-9, 10, 3) for b in range(-9, 10, 3)))[1:] for x, y in q])
    q = np.stack([cv2.GaussianBlur(q[:, i:i + 1], (1, 0) if False else (1, 61), 14)[:, 0] for i in (0, 1)], 1)
on, lab_s, lab_h = np.ones((H, W), np.uint8), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
ph = np.minimum.accumulate([h[int(y), int(x)] for x, y in q])
for (x, y), v, hp in zip(q, u / u[-1], ph):
    on[int(y), int(x)], lab_s[int(y), int(x)], lab_h[int(y), int(x)] = 0, v, hp
d, lab = cv2.distanceTransformWithLabels(on, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
S, HH = np.zeros(lab.max() + 1, np.float32), np.zeros(lab.max() + 1, np.float32)
S[lab[on == 0]], HH[lab[on == 0]] = lab_s[on == 0], lab_h[on == 0]
along, low = S[lab], h - HH[lab]
here = (d < 17 + 9 * np.sin(along * 23) * 0.4 + 8 * along) & (low < 125)
here = cv2.GaussianBlur(cv2.morphologyEx(here.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.3) > 0.5
elev = np.where(here, 0.02 + 0.90 * along + 0.0016 * d, 1.0)
cv2.imwrite(str(OUT / "map_elev.png"), (np.clip(elev, 0, 1) * 255).astype(np.uint8))
v = cv2.resize(cv2.imread(str(OUT / "map.jpg")), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
m = cv2.resize(elev.astype(np.float32), None, fx=0.5, fy=0.5) < 0.97
v[m] = (0, 110, 255)
cv2.imwrite(str(D / "look.jpg"), v[700:1250, 250:1100])
