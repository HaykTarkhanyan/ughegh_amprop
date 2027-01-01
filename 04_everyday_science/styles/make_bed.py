"""The sound under the style samples: the suitcase rolls over tiles, goes silent when it is lifted, comes down with a thud, and the steps get heavier while it hangs. Our own synthesis, the same for all four looks.
    python 04_everyday_science/styles/make_bed.py        writes 03_shorts/render/public/everyday_science/bed.wav   (~1 s)
The moments come from render/src/everyday/hook.json; the walk is the one of common.tsx (table of phases), written here a second time."""
import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2] / "03_shorts/render"
SR, DUR = 48000, 9.7
H = json.loads((ROOT / "src/everyday/hook.json").read_text(encoding="utf-8"))["phrases"]
UP, DOWN, ASK = H[1]["from"], H[4]["from"], H[5]["from"]
t = np.arange(int(SR * DUR)) / SR
rng = np.random.default_rng(509)


def seg(a: float, b: float) -> np.ndarray:
    q = np.clip((t - a) / (b - a), 0, 1)
    return q * q * (3 - 2 * q)


def band(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    f = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f * np.exp(-((np.log(np.maximum(fr, 1) / np.sqrt(lo * hi))) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), len(x))


def hit(out: np.ndarray, at: float, f: float, length: float, gain: float, noise: float = 0.4) -> None:
    i, n = int(at * SR), int(length * 6 * SR)
    if at < 0 or i + n > len(out):
        return
    q = np.arange(n) / SR
    out[i:i + n] += gain * np.exp(-q / length) * (np.sin(2 * np.pi * f * q * (1 + 0.6 * np.exp(-q / 0.008))) + noise * rng.standard_normal(n) * np.exp(-q / (length * 0.3)))


lifted = seg(UP + 0.05, UP + 0.4) * (1 - seg(DOWN + 0.1, DOWN + 0.32)) + seg(ASK + 0.15, ASK + 0.55)
strain = seg(UP + 0.2, UP + 1.0) * (1 - seg(DOWN + 0.2, DOWN + 0.75))
f = 0.92 + (0.66 - 0.92) * strain
ph = 0.12 + np.cumsum(f) / SR
dist = np.cumsum(f * (1.3 + (0.72 - 1.3) * strain)) / SR
roll = band(rng.standard_normal(len(t)), 180, 900)
roll = roll / np.abs(roll).max() * (0.7 + 0.3 * np.sin(2 * np.pi * dist / 0.11)) * 0.30 * (1 - lifted)
out = roll.copy()
for k in range(1, int(dist[-1] / 0.42) + 1):                      # the joints between the tiles, two wheels one after the other
    i = int(np.searchsorted(dist, k * 0.42))
    for d in (0, int(0.055 * SR)):
        if i + d < len(t) and lifted[i + d] < 0.1:
            hit(out, (i + d) / SR, 420, 0.012, 0.22)
for k in range(1, int(ph[-1] * 2) + 1):                           # a heel comes down twice in a cycle
    i = int(np.searchsorted(ph, k / 2))
    if i < len(t):
        hit(out, i / SR, 95 - 25 * strain[i], 0.03 + 0.02 * strain[i], 0.16 + 0.3 * strain[i], 0.25)
hit(out, DOWN + 0.30, 70, 0.07, 0.75, 0.5)
fade = np.clip(t / 0.05, 0, 1) * np.clip((DUR - t) / 0.35, 0, 1)
out = np.tanh(out * 1.1) * 0.8 * fade
with wave.open(str(ROOT / "public/everyday_science/bed.wav"), "wb") as w:
    w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print(f"bed.wav, {DUR} s, peak {np.abs(out).max():.2f}")
