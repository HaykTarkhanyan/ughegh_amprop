"""Find flat (non-gliding) tonal partials that last >= min_ms: candidate SFX tones, not voice.
usage: python tones.py <audio.wav> [min_ms]
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft

wav = sys.argv[1]
min_ms = float(sys.argv[2]) if len(sys.argv) > 2 else 200
sr, x = wavfile.read(wav)
x = x.astype(np.float64).mean(axis=1) / 32768.0
f, t, Z = stft(x, fs=sr, nperseg=8192, noverlap=8192 - 480)
P = 20 * np.log10(np.abs(Z) + 1e-12)
band = (f > 250) & (f < 6000)
idx = np.where(band)[0]
# peak mask: bin exceeds the mean of bins +-4..8 away by 12 dB, and above -95 dB
pk = np.zeros_like(P, dtype=bool)
for i in idx:
    nb = np.r_[P[i - 8:i - 3], P[i + 4:i + 9]]
    pk[i] = (P[i] > nb.mean(axis=0) + 12) & (P[i] > -95) & (P[i] >= P[i - 1]) & (P[i] >= P[i + 1])
# allow +-1 bin wobble
pk2 = pk | np.roll(pk, 1, axis=0) | np.roll(pk, -1, axis=0)
dt = t[1] - t[0]
need = int(min_ms / 1000 / dt)
events = []
for i in idx:
    run = 0
    for j in range(len(t)):
        if pk2[i, j]:
            run += 1
        else:
            if run >= need:
                events.append((t[j - run], t[j - 1], f[i], P[i, j - run:j].max()))
            run = 0
# merge duplicates from neighbouring bins
events.sort(key=lambda e: (round(e[0], 1), e[2]))
merged = []
for e in events:
    if merged and abs(merged[-1][0] - e[0]) < 0.06 and abs(merged[-1][2] - e[2]) < 30:
        if e[3] > merged[-1][3]:
            merged[-1] = e
        continue
    merged.append(e)
for s, e, fr, lv in sorted(merged):
    print(f"{s:6.2f}-{e:6.2f} ({(e-s)*1000:4.0f} ms)  {fr:6.0f} Hz  peak {lv:6.1f} dB")
print(len(merged), "flat partials")
