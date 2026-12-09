"""Spectrogram + level + visual-change timeline with caption chunks, per time window.
usage: python av_timeline.py <audio.wav> <ydif.txt> <vtt> <out_dir>
"""
import re
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import spectrogram
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

wav, ydif_p, vtt, out = sys.argv[1], sys.argv[2], sys.argv[3], Path(sys.argv[4])
sr, x = wavfile.read(wav)
x = x.astype(np.float64).mean(axis=1) / 32768.0

t = None
yd = []
for line in open(ydif_p):
    m = re.search(r"pts_time:([0-9.]+)", line)
    if m:
        t = float(m.group(1))
    m = re.search(r"YDIF=([0-9.]+)", line)
    if m:
        yd.append((t, float(m.group(1))))
yd = np.array(yd)

txt = open(vtt, encoding="utf-8").read()
chunks = []
for m in re.finditer(r"(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)\n(.+?)\n", txt, re.S):
    s = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
    e = int(m[4]) * 3600 + int(m[5]) * 60 + float(m[6])
    chunks.append((s, e, m[7].strip()))

f, tt, S = spectrogram(x, fs=sr, nperseg=2048, noverlap=2048 - 480)
SdB = 10 * np.log10(S + 1e-14)
hop = int(0.01 * sr)
rms_t = np.arange(0, len(x) - hop, hop) / sr
rms = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + hop] ** 2)) + 1e-9) for i in range(0, len(x) - hop, hop)])

wins = [(0, 16.5), (16, 32.5), (32, 48.5), (48, 64.5)]
for k, (a, b) in enumerate(wins):
    fig, ax = plt.subplots(3, 1, figsize=(18, 9), sharex=True,
                           gridspec_kw={"height_ratios": [3, 1, 1]})
    m = (tt >= a) & (tt <= b)
    fm = f <= 12000
    ax[0].pcolormesh(tt[m], f[fm], SdB[np.ix_(fm, m)], shading="auto", cmap="magma", vmin=-120, vmax=-40)
    ax[0].set_ylabel("Hz")
    for s, e, w in chunks:
        if e < a or s > b:
            continue
        ax[0].axvline(s, color="cyan", lw=0.6, alpha=0.6)
        ax[0].text(s + 0.02, 11500, w.title(), color="cyan", fontsize=7, rotation=90, va="top")
    mr = (rms_t >= a) & (rms_t <= b)
    ax[1].plot(rms_t[mr], rms[mr], lw=0.7, color="#D90012")
    ax[1].set_ylim(-90, 0)
    ax[1].set_ylabel("dBFS (10 ms)")
    ax[1].grid(alpha=0.3)
    my = (yd[:, 0] >= a) & (yd[:, 0] <= b)
    ax[2].plot(yd[my, 0], yd[my, 1], lw=0.8, color="#0033A0")
    ax[2].set_ylabel("visual change (YDIF)")
    ax[2].set_xticks(np.arange(np.ceil(a), b, 0.5), minor=True)
    ax[2].set_xticks(np.arange(np.ceil(a), b, 1))
    ax[2].grid(alpha=0.3, which="both")
    ax[2].set_xlabel("seconds")
    ax[2].set_xlim(a, b)
    fig.tight_layout()
    p = out / f"timeline_{k+1}.png"
    fig.savefig(p, dpi=85)
    plt.close(fig)
    print(p)
