"""Frame-level audio features for SFX / music hunting.
usage: python audio_feats.py <audio.wav> <out_dir>
Writes feats.csv (20 ms hop) and prints summaries.
"""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

wav, out = sys.argv[1], Path(sys.argv[2])
sr, x = wavfile.read(wav)
x = x.astype(np.float64) / 32768.0
L, R = x[:, 0], x[:, 1]
mid, side = (L + R) / 2, (L - R) / 2
print(f"sr={sr} dur={len(L)/sr:.2f}s")
corr = np.corrcoef(L, R)[0, 1]
print(f"L/R correlation={corr:.5f}")
def db(v):
    return 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-12)
print(f"mid RMS {db(mid):.1f} dB, side RMS {db(side):.1f} dB")

hop = int(0.02 * sr)
win = int(0.04 * sr)
n = (len(mid) - win) // hop
w = np.hanning(win)
freqs = np.fft.rfftfreq(win, 1 / sr)
rows = []
prev = None
for i in range(n):
    s = i * hop
    seg = mid[s:s + win]
    sseg = side[s:s + win]
    spec = np.abs(np.fft.rfft(seg * w)) + 1e-12
    p = spec ** 2
    tot = p.sum()
    cen = (freqs * p).sum() / tot
    flat = np.exp(np.mean(np.log(p))) / np.mean(p)
    low = p[freqs < 150].sum() / tot
    high = p[freqs > 5000].sum() / tot
    flux = 0.0 if prev is None else np.sum(np.maximum(np.log(spec) - np.log(prev), 0))
    prev = spec
    rows.append((s / sr, db(seg), db(sseg), cen, flat, low, high, flux))
a = np.array(rows)
np.savetxt(out / "feats.csv", a, delimiter=",", fmt="%.4f",
           header="t,mid_db,side_db,centroid,flatness,low_frac,high_frac,flux", comments="")
print("frames", len(a))
print("side_db max", a[:, 2].max().round(1), "frames with side>-50dB:", int((a[:, 2] > -50).sum()))
# summary per 1 s
for sec in range(0, int(a[-1, 0]) + 1):
    m = (a[:, 0] >= sec) & (a[:, 0] < sec + 1)
    b = a[m]
    print(f"{sec:3d}s mid {b[:,1].mean():6.1f} min {b[:,1].min():6.1f} | cen {np.median(b[:,3]):6.0f} | flat {np.median(b[:,4]):.3f} | low {b[:,5].mean():.3f} high {b[:,6].mean():.3f}")
