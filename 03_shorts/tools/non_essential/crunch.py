"""A bite of chocolate for qr_code: crunch.wav (one snap, then a handful of small breaks and crumbs). Own synthesis: short resonances and filtered noise.
Usage (from 03_shorts/): python tools/non_essential/crunch.py      (~1 s) -> render/public/sfx/crunch.wav
"""
import wave
from pathlib import Path

import numpy as np

SR, OUT, LENGTH = 48000, Path(__file__).resolve().parents[2] / "render" / "public" / "sfx", 0.62
rng = np.random.default_rng(509)


def crack(f: float, dur: float, noise: float) -> np.ndarray:
    """One break: two ringing tones of a stiff plate and a puff of bright noise."""
    t = np.arange(int(SR * dur)) / SR
    ring = np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * 2.63 * f * t + 1)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(9) / 9, "same")  # only the high part
    return (ring * np.exp(-t * 95) + noise * n * np.exp(-t * 130)) * np.minimum(1, t / 0.0006)


def main() -> None:
    mix = np.zeros(int(SR * LENGTH))

    def put(at: float, x: np.ndarray, g: float) -> None:
        a = int(SR * at)
        b = min(len(mix), a + len(x))
        mix[a:b] += g * x[: b - a]

    put(0.0, crack(620, 0.09, 1.3), 1.0)
    put(0.012, crack(980, 0.08, 1.1), 0.8)
    for at in np.sort(rng.uniform(0.04, 0.2, 9)):
        put(at, crack(rng.uniform(900, 2400), 0.05, 1.5), rng.uniform(0.25, 0.6))
    for at in np.sort(rng.uniform(0.2, 0.52, 12)):
        put(at, crack(rng.uniform(2200, 4800), 0.025, 1.2), rng.uniform(0.05, 0.16))
    mix *= 10 ** (-10 / 20) / np.abs(mix).max()  # peak -10 dBFS like the other effects
    with wave.open(str(OUT / "crunch.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    main()
