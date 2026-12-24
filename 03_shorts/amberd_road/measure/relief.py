"""amberd_road: the relief around the "gravity hill", the road and its height profile for the 3D scene (SRTM 30 m; the SRTM file comes from slope.py).
Run in this folder: python relief.py   (~2 s) -> ../../render/src/data/amberd_relief.json. Units: metres from the spot, x east, z south, y height above it."""
import gzip, json, math, os, tempfile
import numpy as np
LAT, LON = 40.40094, 44.23055
R, CX = 111320.0, math.cos(math.radians(40.4))
a = np.frombuffer(gzip.open(os.path.join(tempfile.gettempdir(), "n40e044.hgt.gz")).read(), ">i2").astype(float).reshape(3601, 3601)
def height(lat, lon):
    c, r = (lon - 44) * 3600, (41 - lat) * 3600; i, j = np.floor(r).astype(int), np.floor(c).astype(int); u, v = r - i, c - j
    return (1-u)*(1-v)*a[i, j] + (1-u)*v*a[i, j+1] + u*(1-v)*a[i+1, j] + u*v*a[i+1, j+1]
xy = lambda lat, lon: ((lon - LON) * R * CX, -(lat - LAT) * R)
ll = lambda x, z: (LAT - z / R, LON + x / (R * CX))
N, HALF, CZ = 121, 1800.0, 350.0  # the square: 3.6 km wide, its middle 350 m south of the spot, so the fortress is on it
g = np.linspace(-HALF, HALF, N); X, Z = np.meshgrid(g, g + CZ); base = float(height(np.array([LAT]), np.array([LON]))[0]); Y = height(*ll(X, Z)) - base
way = json.load(open("road_osm.json"))["elements"][0]["geometry"]; P = np.array([xy(p["lat"], p["lon"]) for p in way]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
D = np.arange(0, s[-1], 25.0); rx, rz = np.interp(D, s, P[:, 0]), np.interp(D, s, P[:, 1]); h = height(*ll(rx, rz)) - base
h = np.convolve(np.pad(h, 2, mode="edge"), np.ones(5) / 5, "valid")  # 125 m mean, against the 1 m steps of the map
fx, fz = xy(40.38861, 44.22611)
out = {"n": N, "half": HALF, "cz": CZ, "base_m": round(base), "y": [int(round(v)) for v in Y.ravel()], "road": [[int(round(p)), round(float(q), 1), int(round(r))] for p, q, r in zip(rx, h, rz)], "step_m": 25,
       "spot_km": 2.55, "fort": [round(fx), round(float(height(*ll(np.array([fx]), np.array([fz])))[0] - base)), round(fz)]}
json.dump(out, open("../../render/src/data/amberd_relief.json", "w"), separators=(",", ":")); print(base, Y.min(), Y.max(), len(D), out["fort"], out["road"][76:110:4])
