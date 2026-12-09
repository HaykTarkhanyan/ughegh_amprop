"""Grid of zoomed spectrograms (0-fmax Hz, fine freq resolution) for given windows.
usage: python zoom_spec.py <audio.wav> <out.png> <fmax> a1-b1 a2-b2 ...
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import spectrogram
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

wav, out, fmax = sys.argv[1], sys.argv[2], float(sys.argv[3])
wins = [tuple(map(float, w.split("-"))) for w in sys.argv[4:]]
sr, x = wavfile.read(wav)
x = x.astype(np.float64).mean(axis=1) / 32768.0
cols = 3
rows = (len(wins) + cols - 1) // cols
fig, axes = plt.subplots(rows, cols, figsize=(18, 3.6 * rows))
axes = np.atleast_1d(axes).ravel()
for ax, (a, b) in zip(axes, wins):
    seg = x[int((a - 0.2) * sr):int((b + 0.2) * sr)]
    f, t, S = spectrogram(seg, fs=sr, nperseg=4096, noverlap=4096 - 240)
    t = t + a - 0.2
    m = f <= fmax
    ax.pcolormesh(t, f[m], 10 * np.log10(S[m] + 1e-14), shading="auto", cmap="magma", vmin=-125, vmax=-45)
    ax.set_xlim(a, b)
    ax.set_title(f"{a:.1f}-{b:.1f} s", fontsize=10)
    ax.set_xticks(np.arange(np.ceil(a * 10) / 10, b, 0.1), minor=True)
    ax.grid(alpha=0.25, which="both", color="white")
for ax in axes[len(wins):]:
    ax.axis("off")
fig.tight_layout()
fig.savefig(out, dpi=80)
print(out)
