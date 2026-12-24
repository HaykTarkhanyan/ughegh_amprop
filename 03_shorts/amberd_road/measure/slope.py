"""amberd_road: mean slope of the road to Amberd before (km 1.90-2.40 after the turn-off) and at the "gravity hill" (km 2.45-2.70), from four height models, and with the SRTM map shifted by up to one cell.
Run in this folder: python slope.py   (~20 s; needs numpy, fetches 14 MB of SRTM once into the temp folder). Road: OpenStreetMap way 187998840. Writes slope.json."""
import gzip, json, math, sys, time, urllib.request
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
g = json.load(open("road_osm.json"))["elements"][0]["geometry"]; R = 111320.0; cx = math.cos(math.radians(40.4))
X, Y = np.array([p["lon"] for p in g])*R*cx, np.array([p["lat"] for p in g])*R; s = np.r_[0, np.cumsum(np.hypot(np.diff(X), np.diff(Y)))]; D = np.arange(1700., 2760., 10.)
lon, lat = np.interp(D, s, X)/(R*cx), np.interp(D, s, Y)/R
import tempfile, os
hgt = os.path.join(tempfile.gettempdir(), "n40e044.hgt.gz")
if not os.path.exists(hgt): urllib.request.urlretrieve("https://elevation-tiles-prod.s3.amazonaws.com/skadi/N40/N40E044.hgt.gz", hgt)
a = np.frombuffer(gzip.open(hgt).read(), ">i2").astype(float).reshape(3601, 3601)
def srtm(dx=0., dy=0.):
    c, r = (lon-44)*3600+dx, (41-lat)*3600+dy; i, j = np.floor(r).astype(int), np.floor(c).astype(int); u, v = r-i, c-j
    return (1-u)*(1-v)*a[i,j]+(1-u)*v*a[i,j+1]+u*(1-v)*a[i+1,j]+u*v*a[i+1,j+1]
def slope(h, k0, k1): q = (D >= k0*1000) & (D <= k1*1000); return 100*np.polyfit(D[q], h[q], 1)[0]
A, B = (1.90, 2.40), (2.45, 2.70)
k = np.interp(2550, D, np.arange(len(D))); k = int(k); print(f"spot at km 2.55: {lat[k]:.4f}, {lon[k]:.4f}, height {srtm()[k]:.0f} m; heights every 100 m from km 1.7:", [int(round(x)) for x in srtm()[::10]])
res = {"spot": {"lat": round(float(lat[k]), 5), "lon": round(float(lon[k]), 5), "height_m": round(float(srtm()[k]))}, "km_before": A, "km_spot": B, "slope_percent": {"SRTM 30 m": [round(slope(srtm(), *A), 1), round(slope(srtm(), *B), 1)]}}
print(f"SRTM: before {slope(srtm(), *A):+.1f}%, at the spot {slope(srtm(), *B):+.1f}%")
S = [(slope(srtm(x, y), *A), slope(srtm(x, y), *B)) for x in (-1, -.5, 0, .5, 1) for y in (-1, -.5, 0, .5, 1)]; S = np.array(S)
print("shifted maps (25): before %.1f to %.1f%%, spot %.1f to %.1f%%, spot goes down in %d of 25, always flatter than before: %s" % (S[:,0].min(), S[:,0].max(), S[:,1].min(), S[:,1].max(), (S[:,1] < 0).sum(), bool((S[:,1] > S[:,0]).all())))
res["srtm_shifted_25"] = {"before_min_max": [round(S[:,0].min(), 1), round(S[:,0].max(), 1)], "spot_min_max": [round(S[:,1].min(), 1), round(S[:,1].max(), 1)], "spot_down_in": int((S[:,1] < 0).sum())}
def topo(n):
    out = []
    for i in range(0, len(D), 100):
        loc = "|".join(f"{lat[k]:.6f},{lon[k]:.6f}" for k in range(i, min(i+100, len(D)))); out += [p["elevation"] for p in json.loads(urllib.request.urlopen(urllib.request.Request(f"https://api.opentopodata.org/v1/{n}?interpolation=bilinear&locations={loc}", headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read())["results"]]; time.sleep(1.2)
    return np.array(out, float)
for n in ("aster30m", "srtm90m"):
    h = topo(n); res["slope_percent"][n] = [round(slope(h, *A), 1), round(slope(h, *B), 1)]; print(f"{n}: before {slope(h, *A):+.1f}%, at the spot {slope(h, *B):+.1f}%", [int(round(x)) for x in h[::10]])
ks = range(0, len(D), 2); r = json.loads(urllib.request.urlopen("https://api.open-meteo.com/v1/elevation?latitude="+",".join(f"{lat[i]:.5f}" for i in ks)+"&longitude="+",".join(f"{lon[i]:.5f}" for i in ks), timeout=40).read()); h = np.interp(D, D[::2], r["elevation"]); print(f"Copernicus 90 m: before {slope(h, *A):+.1f}%, at the spot {slope(h, *B):+.1f}%", [int(x) for x in h[::10]])
res["slope_percent"]["Copernicus 90 m"] = [round(slope(h, *A), 1), round(slope(h, *B), 1)]; json.dump(res, open("slope.json", "w", encoding="utf-8"), indent=1); print(res)
