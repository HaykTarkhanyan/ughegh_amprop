"""Make the Shorts' sound effects in render/public/sfx/ (2026-12-06, Hayk: "lets have some mre audio effects").

Most come from Kenney's "Interface Sounds" and "Impact Sounds" packs (CC0, kenney.nl; pass the folder the two zips
were unpacked into); the whoosh is synthesized here (filtered noise whose band sweeps up and down), since neither pack
has one. Every file is converted to 48 kHz mono 16-bit WAV and peak-normalized to -10 dBFS, so the per-effect gains
in render/src/series/sfx.tsx are the only level settings.
Usage (from 03_shorts/):  python tools/non_essential/make_sfx.py <folder with interface/ and impact/>
Runtime: about 2 s.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SHORTS = Path(__file__).resolve().parents[2]
LADDER = [2, 4, 7, 12]  # semitones above pluck.wav for pluck1..pluck4
OUT = SHORTS / "render" / "public" / "sfx"
SR = 48000
# name -> (pack, Kenney file stem): what each effect is for in the videos
PICKS = {
    "pop": ("interface", "drop_002"),          # something appears (a card, a bubble, a label)
    "pluck": ("interface", "pluck_001"),       # a small accent (bars growing, a star)
    "tick": ("interface", "tick_001"),         # counting, a timer
    "click": ("interface", "select_003"),      # a button is pressed (play, subscribe, like)
    "ding": ("interface", "confirmation_001"),  # a result, a reveal
    "chime": ("interface", "glass_002"),       # a softer reveal, the heart
    "swish": ("interface", "maximize_003"),    # a quick move, a flip
    "thud": ("impact", "impactSoft_medium_002"),  # something lands (a bucket, a stamp)
}


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def peak_norm(x, dbfs=-10.0):
    return x / max(1e-9, np.max(np.abs(x))) * 10 ** (dbfs / 20)


def whoosh(dur=0.42, seed=509):
    """White noise shaped frame by frame by a band whose centre goes 350 -> 2600 -> 700 Hz, with a soft swell."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    noise = rng.standard_normal(n + 2048)
    out = np.zeros(n + 2048)
    hop, win = 256, 1024
    window = np.hanning(win)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    for start in range(0, n, hop):
        k = start / n
        centre = 350 * (2600 / 350) ** (k / 0.55) if k < 0.55 else 2600 * (700 / 2600) ** ((k - 0.55) / 0.45)
        band = np.exp(-0.5 * (np.log(np.maximum(freqs, 1) / centre) / 0.45) ** 2)
        spec = np.fft.rfft(noise[start:start + win] * window) * band
        out[start:start + win] += np.fft.irfft(spec, win) * window
    out = out[:n]
    t = np.linspace(0, 1, n)
    env = np.where(t < 0.55, (t / 0.55) ** 1.6, ((1 - t) / 0.45) ** 1.2)
    return peak_norm(out * env)


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (pack, stem) in PICKS.items():
        hits = list((src / pack).rglob(f"{stem}.ogg"))
        if len(hits) != 1:
            raise SystemExit(f"{stem}.ogg: found {len(hits)} in {src / pack}")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(hits[0]), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        write_wav(OUT / f"{name}.wav", peak_norm(np.frombuffer(raw, dtype="<f4").astype(float)))
    write_wav(OUT / "whoosh.wav", whoosh())
    # a rising pitch ladder for escalation steps (the reference Short pitches its steps upward, ANALYSIS.md section 6)
    for n, semis in enumerate(LADDER, start=1):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(OUT / "pluck.wav"), "-af", f"asetrate={SR}*{2 ** (semis / 12):.6f},aresample={SR}",
                              "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        write_wav(OUT / f"pluck{n}.wav", peak_norm(np.frombuffer(raw, dtype="<f4").astype(float)))
    (OUT / "README.md").write_text(
        "# Sound effects\n\nMade by `tools/non_essential/make_sfx.py`. pop, pluck, tick, click, ding, chime, swish: Kenney "
        "\"Interface Sounds\" 1.0; thud: Kenney \"Impact Sounds\" 1.0 (both CC0, https://kenney.nl). whoosh: synthesized "
        "(filtered noise). 48 kHz mono WAV, peak -10 dBFS; levels are set in `render/src/series/sfx.tsx`.\n\n"
        + "\n".join(f"- `{n}.wav`: Kenney `{s}` ({p})" for n, (p, s) in PICKS.items()) + "\n- `whoosh.wav`: synthesized\n"
        + "- `pluck1.wav` .. `pluck4.wav`: pluck.wav pitched up 2, 4, 7, 12 semitones (an escalation ladder)\n",
        encoding="utf-8")
    print(f"{len(PICKS) + 1 + len(LADDER)} effects in {OUT}")


if __name__ == "__main__":
    main()
