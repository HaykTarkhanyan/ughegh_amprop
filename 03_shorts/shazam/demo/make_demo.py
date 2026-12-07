"""The computed demo behind every dot of the Shazam Short (shazam/PLAN.md, "Nothing invented: the computed demo").

A synthetic 60 s melody in a duduk-like tone (our own tune, not a real song), its spectrogram, its peaks (the "stars"),
peak pairs (the fingerprints), a noisy cafe version, the phone's clip, two other synthetic songs for stray votes, and a
"live" rendition with slightly moved notes. The scene (manim/scenes/shazam.py) draws only what this script writes.

Method as in Avery Wang, 2003: 8 kHz audio, spectrogram window 1024 / hop 256 (6 dB/kHz pre-emphasis), peaks = local
maxima in a 15-bin x 0.67 s neighbourhood, the 5 strongest per 2 s block (a density criterion), pairs = each anchor with up to four peaks 0.2-1.5 s ahead, a match = many pairs agreeing on
one song and one time offset.

Run from 03_shorts/ (about 3 s, numpy + scipy from the Manim environment, seed 509):
  manim/.venv/Scripts/python.exe shazam/demo/make_demo.py
Writes shazam/build/demo.json and shazam/build/spectrogram.png (the card's 18 s, for the picture beat).
"""
import json
import logging
import sys
import time
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter
from scipy.signal import stft

HERE = Path(__file__).resolve().parent
SHAZAM = HERE.parent
REPO = SHAZAM.parents[1]
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "shazam_make_demo.log", encoding="utf-8")])
log = logging.getLogger("shazam_demo")

SEED = 509
SR = 8000                      # Hz, as in the paper
NFFT, HOP = 1024, 256          # 128 ms window, 32 ms hop
FMAX = 2500.0                  # Hz shown on the card
CARD = (40.0, 58.0)            # seconds of the song the card shows
CLIP = (47.0, 52.4)            # the phone's few seconds (the film is this slice of the card)
NBHD = (15, 21)                # local-maximum neighbourhood: 15 bins (117 Hz) x 21 frames (0.67 s), so a long note
                               # gives one or two stars, not a row of them (15 x 31 lost the match in the noise)
BLOCK, PER_BLOCK = 62, 5      # the strongest 5 local maxima per 2 s block (about 45 on the card's 18 s)
PRE_EMPH = 9.0                 # dB per kHz added before peak picking (and in the picture)
TOL_T, TOL_F = 1, 3            # frames, bins: "the same star" (32 ms, 23 Hz; a drawn dot is wider)
FAN = 4                        # pairs per anchor
DT_MIN, DT_MAX = 0.2, 1.5      # s, the target zone ahead of the anchor
CLINKS = (44.3, 53.1)          # s, two cup clinks in the cafe noise
NOISE_DB = float(sys.argv[1]) if len(sys.argv) > 1 else -10.0  # cafe noise power relative to the music's
TOL_VIS = (4, 5)               # frames, bins: on the 18 s card a star moved this little still looks in place

FRAME_S = HOP / SR
BIN_HZ = SR / NFFT


def melody(rng: np.random.Generator, seconds: float = 60.0, base: float = 220.0, tempo: float = 1.0,
           steps=(0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17)) -> list[tuple[float, float, float]]:
    """(onset s, duration s, frequency Hz): a stepwise tune with a few rests (default: A harmonic minor, A3-D5)."""
    scale = [base * 2 ** (k / 12) for k in steps]
    notes, t, k = [], 0.3, 4
    while t < seconds - 0.5:
        dur = tempo * float(rng.choice([0.3, 0.45, 0.6, 0.9, 1.2], p=[0.2, 0.3, 0.25, 0.15, 0.1]))
        k = int(np.clip(k + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(scale) - 1))
        notes.append((t, dur, scale[k]))
        t += dur + (float(rng.uniform(0.15, 0.5)) if rng.random() < 0.12 else 0.0)
    return notes


def synth(notes, seconds: float = 60.0, cents=None, shifts=None) -> np.ndarray:
    """A duduk-like tone: fundamental plus six overtones, 5 Hz vibrato, soft attack and release."""
    n = int(seconds * SR)
    out = np.zeros(n)
    amps = [1.0, 0.62, 0.45, 0.3, 0.2, 0.13, 0.08]
    for i, (t0, dur, f) in enumerate(notes):
        if shifts is not None:
            t0 += shifts[i]
        if cents is not None:
            f *= 2 ** (cents[i] / 1200)
        a, b = int(t0 * SR), min(n, int((t0 + dur) * SR))
        if b <= a:
            continue
        tt = np.arange(b - a) / SR
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.0 * tt) * np.clip(tt / 0.25, 0, 1)
        phase = 2 * np.pi * np.cumsum(f * vib) / SR
        env = np.clip(tt / 0.06, 0, 1) * np.clip((dur - tt) / 0.08, 0, 1)
        sig = sum(am * np.sin((h + 1) * phase) for h, am in enumerate(amps) if (h + 1) * f < SR / 2)
        out[a:b] += env * sig
    return out / np.max(np.abs(out))


def cafe_noise(rng: np.random.Generator, seconds: float = 60.0) -> np.ndarray:
    """Babble (band-limited noise in syllable bursts with drifting formants) plus two glass clinks."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    white = rng.standard_normal(n)
    spec = np.fft.rfft(white)
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.exp(-((fr - 900) / 700) ** 2) + 0.3 * np.exp(-((fr - 2000) / 500) ** 2)
    babble = np.fft.irfft(spec, n)
    syll = np.clip(np.sin(2 * np.pi * 4.3 * t + 2.0 * np.sin(2 * np.pi * 0.37 * t)), 0, None) ** 2
    babble *= 0.4 + syll
    formants = np.zeros(n)
    for _ in range(6):  # talking voices' strongest harmonics, wandering
        f0 = rng.uniform(300, 1800)
        drift = 120 * np.sin(2 * np.pi * rng.uniform(0.1, 0.4) * t + rng.uniform(0, 6))
        gate = (np.sin(2 * np.pi * rng.uniform(1.5, 3.5) * t + rng.uniform(0, 6)) > 0.3).astype(float)
        formants += gate * np.sin(2 * np.pi * np.cumsum(f0 + drift) / SR)
    clinks = np.zeros(n)
    for tc in CLINKS:
        a = int(tc * SR)
        tt = np.arange(int(0.5 * SR)) / SR
        for fc in (1650.0, 2210.0, 2380.0):
            clinks[a:a + len(tt)] += 7.0 * np.exp(-tt / 0.12) * np.sin(2 * np.pi * fc * tt)
    babble /= np.std(babble)
    formants /= np.std(formants)
    return babble + 0.8 * formants + clinks


def spectrogram(x: np.ndarray) -> np.ndarray:
    """dB magnitudes, rows = frequency bins up to FMAX, columns = frames."""
    _, _, z = stft(x, fs=SR, window="hann", nperseg=NFFT, noverlap=NFFT - HOP, boundary=None, padded=False)
    nb = int(FMAX / BIN_HZ)
    tilt = PRE_EMPH * (np.arange(nb) * BIN_HZ / 1000.0)[:, None]  # pre-emphasis: overtones compete with the fundamental
    return 20 * np.log10(np.abs(z[:nb]) + 1e-9) + tilt


def peaks(S: np.ndarray, level) -> list[tuple[int, int]]:
    """(frame, bin) of local maxima in a NBHD x NBHD neighbourhood above `level` dB (one number, or one per block)."""
    m = maximum_filter(S, size=NBHD, mode="nearest")
    b, f = np.nonzero(S == m)
    lv = np.asarray(level)
    keep = S[b, f] > (lv if lv.ndim == 0 else lv[np.minimum(f // BLOCK, len(lv) - 1)])
    return sorted(zip(f[keep].tolist(), b[keep].tolist()))


def block_levels(S: np.ndarray) -> np.ndarray:
    """Per block of BLOCK frames, the level that keeps its PER_BLOCK strongest local maxima (a density criterion,
    so quiet passages keep stars too)."""
    m = maximum_filter(S, size=NBHD, mode="nearest")
    nblk = S.shape[1] // BLOCK + 1
    out = np.full(nblk, np.inf)
    for k in range(nblk):
        w = S[:, k * BLOCK:(k + 1) * BLOCK]
        v = np.sort(w[w == m[:, k * BLOCK:(k + 1) * BLOCK]])[::-1]
        if len(v) > PER_BLOCK:
            out[k] = (v[PER_BLOCK - 1] + v[PER_BLOCK]) / 2
        elif len(v):
            out[k] = v[-1] - 1e-6
    return out


def pairs(pk: list[tuple[int, int]]) -> list[tuple[tuple[int, int, int], int, int]]:
    """((f1, f2, dt) hash, anchor frame, target index) for each anchor and up to FAN peaks in its target zone."""
    out = []
    lo, hi = int(DT_MIN / FRAME_S), int(DT_MAX / FRAME_S)
    for i, (t1, f1) in enumerate(pk):
        zone = [(j, t2, f2) for j, (t2, f2) in enumerate(pk) if lo <= t2 - t1 <= hi]
        for j, t2, f2 in zone[:FAN]:
            out.append(((f1, f2, t2 - t1), t1, j))
    return out


def near(p, pool, tol=(TOL_T, TOL_F)) -> bool:
    return any(abs(p[0] - q[0]) <= tol[0] and abs(p[1] - q[1]) <= tol[1] for q in pool)


def in_window(pk, w) -> list:
    a, b = int(w[0] / FRAME_S), int(w[1] / FRAME_S)
    return [p for p in pk if a <= p[0] < b]


def main():
    t0 = time.time()
    rng = np.random.default_rng(SEED)
    notes_b = melody(rng)
    song_b = synth(notes_b)
    # two other songs in other keys and tempos (the stray votes come from them)
    song_a = synth(melody(np.random.default_rng(SEED + 1), tempo=1.13))
    song_c = synth(melody(np.random.default_rng(SEED + 2), base=196.0, tempo=0.87, steps=(0, 3, 5, 6, 7, 10, 12, 15, 17)))
    S_b = spectrogram(song_b)
    # "the brightest points": per 2 s block, the level that keeps the clean song's 5 strongest peaks; the noisy version
    # is thinned with the same levels, so noise can add dots and push some stars out
    level = block_levels(S_b)
    pk_b = peaks(S_b, level)
    card_b = in_window(pk_b, CARD)
    log.info("song B: %d notes, %d peaks in 60 s, %d on the card (%.0f-%.0f s); cafe noise %.0f dB", len(notes_b),
             len(pk_b), len(card_b), *CARD, NOISE_DB)

    # the cafe: noise of equal power over the card's stretch
    noise = cafe_noise(np.random.default_rng(SEED + 3))
    a, b = int(CARD[0] * SR), int(CARD[1] * SR)
    noise *= np.sqrt(np.mean(song_b[a:b] ** 2) / np.mean(noise[a:b] ** 2) * 10 ** (NOISE_DB / 10))
    S_n = spectrogram(song_b + noise)
    card_n = in_window(peaks(S_n, level), CARD)
    kept = [p for p in card_b if near(p, card_n, TOL_VIS)]
    lost = [p for p in card_b if not near(p, card_n, TOL_VIS)]
    spurious = [p for p in card_n if not near(p, card_b, TOL_VIS)]
    cup = [p for p in spurious if any(abs(p[0] * FRAME_S - tc) < 0.25 for tc in CLINKS)]
    chatter = [p for p in spurious if p not in cup]
    log.info("noise: %d of %d stars kept, %d lost, %d extra dots (%d from chatter, %d from the cups)", len(kept),
             len(card_b), len(lost), len(spurious), len(chatter), len(cup))

    # the phone's clip: that stretch of the noisy song
    clip_song = in_window(card_b, CLIP)
    clip_rings = [p for p in in_window(card_n, CLIP) if near(p, card_b)]
    clip_grey = [p for p in in_window(card_n, CLIP) if not near(p, card_b)]
    hit = [p for p in clip_song if near(p, clip_rings)]
    log.info("clip %.1f-%.1f s: %d song stars there, the film's rings land on %d; %d grey dots", *CLIP, len(clip_song),
             len(hit), len(clip_grey))

    # fingerprints: an index of all three songs, then the clip's own pairs vote for (song, offset)
    index = {}
    for name, x in (("Ա", song_a), ("Բ", song_b), ("Գ", song_c)):
        S = S_b if name == "Բ" else spectrogram(x)
        for h, ta, _ in pairs(peaks(S, block_levels(S))):
            index.setdefault(h, []).append((name, ta))
    clip_pk = in_window(peaks(S_n, level), CLIP)
    c0 = int(CLIP[0] / FRAME_S)
    clip_pairs = pairs(clip_pk)
    votes = {}
    tagged = []
    for h, ta, _ in clip_pairs:
        hits = index.get(h, [])
        for song, tdb in hits:
            off = round((tdb - (ta - c0)) * FRAME_S)
            votes[(song, off)] = votes.get((song, off), 0) + 1
        if hits:
            tagged.append({"hash": list(h), "t": round(ta * FRAME_S, 3),
                           "hits": [[s, round((tdb - (ta - c0)) * FRAME_S)] for s, tdb in hits]})
    best = max(votes.items(), key=lambda kv: kv[1])
    board = {}
    for (song, off), n in votes.items():
        if song not in board or n > board[song][1]:
            board[song] = [off, n]
    log.info("board (best offset per song): %s", board)
    log.info("clip: %d pairs, %d with a hit in the index; best (song, offset s) = %s with %d votes; all bins: %s",
             len(clip_pairs), len(tagged), best[0], best[1], dict(sorted(votes.items(), key=lambda kv: -kv[1])[:6]))
    shown = tagged[:8]
    shown_votes = [v for t in shown for v in t["hits"]]
    n_best = sum(1 for v in shown_votes if (v[0], v[1]) == best[0])
    log.info("the 8 tags shown: %d votes, %d of them for %s", len(shown_votes), n_best, best[0])

    # the live rendition: the same notes, onsets moved up to 60 ms, pitch up to 15 cents
    lr = np.random.default_rng(SEED + 4)
    shifts = lr.uniform(-0.06, 0.06, len(notes_b))
    cents = lr.uniform(-15, 15, len(notes_b))
    S_l = spectrogram(synth(notes_b, shifts=shifts, cents=cents))
    level_l = block_levels(S_l)  # a different recording, thinned the same way
    card_l = in_window(peaks(S_l, level_l), CARD)
    live_clip = in_window(card_l, CLIP)
    live_hit = [q for q in live_clip if near(q, clip_rings)]  # live stars a ring lands on
    log.info("live: %d stars on the live card, %d in the clip stretch; the film's %d rings land on %d of them",
             len(card_l), len(live_clip), len(clip_rings), len(live_hit))

    # the song's pairs on the card, for the fan and the ledger
    card_pairs = [(list(h), ta, j) for h, ta, j in pairs(card_b)]

    # other constellations for the wall of cards (songs A and C, other stretches)
    wall = []
    for x in (song_a, song_c):
        Sx = spectrogram(x)
        pk = peaks(Sx, block_levels(Sx))
        for w0 in (0.0, 9.0, 18.0, 27.0, 36.0):
            wall.append([[round(t * FRAME_S - w0, 3), round(f * BIN_HZ, 1)]
                         for t, f in in_window(pk, (w0, w0 + CARD[1] - CARD[0]))])

    def tf(pk):
        return [[round(t * FRAME_S, 3), round(f * BIN_HZ, 1)] for t, f in pk]

    out = {
        "about": "computed by shazam/demo/make_demo.py (seed 509): a synthetic melody, not a recording",
        "card": list(CARD), "clip": list(CLIP), "fmax": FMAX, "frame_s": FRAME_S, "bin_hz": BIN_HZ,
        "stars": tf(card_b), "kept": tf(kept), "lost": tf(lost), "chatter": tf(chatter), "cup": tf(cup),
        "clip_song": tf(clip_song), "clip_rings": tf(clip_rings), "clip_grey": tf(clip_grey), "clip_hit": tf(hit),
        "live_stars": tf(card_l), "live_hit": tf(live_hit),
        "pairs": [{"f1": round(h[0] * BIN_HZ, 1), "f2": round(h[1] * BIN_HZ, 1), "dt": round(h[2] * FRAME_S, 3),
                   "t": round(ta * FRAME_S, 3), "target": j} for h, ta, j in card_pairs],
        "tags": shown, "best": {"song": best[0][0], "offset": best[0][1], "votes": best[1]}, "board": board,
        "noise_db": NOISE_DB,
        "shown_votes_best": n_best, "shown_votes": len(shown_votes), "wall": wall,
        "counts": {"stars": len(card_b), "kept": len(kept), "lost": len(lost), "chatter": len(chatter),
                   "cup": len(cup), "clip_song": len(clip_song), "clip_hit": len(hit), "clip_grey": len(clip_grey),
                   "clip_pairs": len(clip_pairs), "clip_pairs_hit": len(tagged), "live_clip": len(live_clip),
                   "live_hit": len(live_hit)},
    }
    build = SHAZAM / "build"
    build.mkdir(exist_ok=True)
    (build / "demo.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")

    # the card's spectrogram as an RGBA image: mint, toward yellow where louder, transparent where quiet
    a, b = int(CARD[0] / FRAME_S), int(CARD[1] / FRAME_S)
    from scipy.ndimage import gaussian_filter
    S = gaussian_filter(S_b[:, a:b], sigma=(1.6, 0.6))  # a little thicker for a phone screen (display only)
    e = np.clip((S - (np.max(S) - 45.0)) / 45.0, 0, 1)
    mint, yellow = np.array([179, 227, 212]), np.array([255, 212, 59])
    w = np.clip((e - 0.55) / 0.45, 0, 1)[..., None]
    rgb = (mint * (1 - w) + yellow * w).astype(np.uint8)
    alpha = (255 * np.clip(e * 1.15, 0, 1) ** 1.2).astype(np.uint8)
    img = np.dstack([rgb, alpha])[::-1]  # low frequencies at the bottom
    from PIL import Image
    Image.fromarray(img, "RGBA").save(build / "spectrogram.png")
    log.info("wrote %s and spectrogram.png (%dx%d) in %.1f s", build / "demo.json", img.shape[1], img.shape[0],
             time.time() - t0)


if __name__ == "__main__":
    main()
