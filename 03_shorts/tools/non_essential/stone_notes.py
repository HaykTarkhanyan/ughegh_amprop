"""The stones of stone_symphony play: stone1.wav .. stone8.wav (one struck stone each, going up), stones.wav (the quick run of the opening) stone_end.wav (the last chord) and saw.wav (an electric saw in stone).
Own synthesis of a stone bar (a lithophone): a short knock, a tone and the overtones of a free bar (2.76 and 5.40 times the tone), which die quickly, in a small echo of a gorge.
Usage (from 03_shorts/): python tools/non_essential/stone_notes.py      (~2 s) -> render/public/sfx/
"""
import wave
from pathlib import Path

import numpy as np

SR, OUT = 48000, Path(__file__).resolve().parents[2] / "render" / "public" / "sfx"
NOTES = [62, 65, 67, 69, 72, 74, 77, 79]  # D minor pentatonic from D4: D F G A C D F G
rng = np.random.default_rng(509)


def note(midi: int, dur: float, hard: float = 1.0) -> np.ndarray:
    t, f = np.arange(int(SR * dur)) / SR, 440 * 2 ** ((midi - 69) / 12)
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5) + 0.34 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 15) + 0.13 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 34)
    knock = np.convolve(rng.normal(size=len(t)), np.ones(9) / 9, "same") * np.exp(-t * 210) * 0.9
    return (tone + hard * knock) * np.minimum(1, t / 0.0015)


def write(name: str, mix: np.ndarray, peak: float = 0.8) -> None:
    wet = mix.copy()
    for d, g in ((0.071, 0.22), (0.127, 0.16), (0.211, 0.11), (0.34, 0.07), (0.53, 0.04)):  # the walls of a gorge
        k = int(SR * d)
        wet[k:] += g * mix[:-k]
    n = len(wet)
    wet *= np.minimum(1, (n - np.arange(n)) / SR / 0.25)
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((wet / np.abs(wet).max() * peak * 32767).astype("<i2").tobytes())
    print(name, f"{n / SR:.1f} s")


def seq(length: float, notes: list[tuple[float, int, float]]) -> np.ndarray:
    mix = np.zeros(int(SR * length))
    for at, m, g in notes:
        a = int(SR * at)
        mix[a:] += g * note(m, length)[: len(mix) - a]
    return mix


if __name__ == "__main__":
    for i, m in enumerate(NOTES, 1):
        write(f"stone{i}.wav", seq(1.4, [(0, m, 1)]))
    write("stones.wav", seq(2.2, [(0.0, 62, 0.8), (0.14, 65, 0.8), (0.28, 69, 0.85), (0.42, 67, 0.85), (0.56, 72, 0.95), (0.70, 74, 1.0)]))
    t = np.arange(int(SR * 0.72)) / SR  # an electric saw through stone: the motor's hum and the teeth, a rise and a fall
    f = 190 + 60 * np.minimum(1, t / 0.12) - 40 * np.exp(-((t - 0.4) / 0.16) ** 2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    grit = np.convolve(rng.normal(size=len(t)), np.ones(5) / 5, "same")
    saw = (0.5 * np.sign(np.sin(ph)) + 0.35 * np.sin(3.02 * ph) + grit * (0.9 + 0.5 * np.sin(ph * 2))) * np.minimum(1, t / 0.05) * np.minimum(1, (0.72 - t) / 0.09)
    write("saw.wav", saw, 0.6)
    write("stone_end.wav", seq(3.0, [(0.0, 50, 0.9), (0.0, 62, 0.7), (0.09, 69, 0.7), (0.18, 74, 0.8), (0.27, 77, 0.7)]))
