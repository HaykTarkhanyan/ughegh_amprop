"""Ten soft notes for in_rainbows (ten songs, ten lines of light): ten.wav (one every 0.13 s, as the days light up) and strum.wav (one every 0.045 s, the question mark).
Own synthesis: a struck bar (sine with two overtones that die faster) on a pentatonic scale on D, with a short echo. Nothing is taken from the album.
Usage (from 03_shorts/): python tools/non_essential/ten_notes.py      (~1 s) -> render/public/sfx/ten.wav, strum.wav
"""
import wave
from pathlib import Path

import numpy as np

SR, OUT = 48000, Path(__file__).resolve().parents[2] / "render" / "public" / "sfx"
NOTES = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83]  # D4 E4 F#4 A4 B4 and an octave higher


def note(midi: int, dur: float) -> np.ndarray:
    t, f = np.arange(int(SR * dur)) / SR, 440 * 2 ** ((midi - 69) / 12)
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.32 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 16)
    return tone * np.minimum(1, t / 0.004)


def run(step: float, name: str, length: float) -> None:
    mix = np.zeros(int(SR * length))
    for i, m in enumerate(NOTES):
        a = int(SR * step * i)
        n = note(m, length - step * i)
        mix[a:a + len(n)] += n * (0.8 + 0.02 * i)
    echo = mix.copy()
    for d, g in ((0.19, 0.25), (0.38, 0.12)):
        k = int(SR * d)
        echo[k:] += g * mix[:-k]
    echo *= np.minimum(1, (length - np.arange(len(echo)) / SR) / 0.4)
    pcm = (echo / np.abs(echo).max() * 0.8 * 32767).astype("<i2")
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(name, f"{length} s")


if __name__ == "__main__":
    run(0.13, "ten.wav", 3.0)
    run(0.045, "strum.wav", 2.4)
