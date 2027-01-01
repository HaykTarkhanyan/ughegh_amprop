"""Join a short's narration clips into one WAV and write timeline.json (beats, words, caption pages) for any renderer.

Reads <short>/beats.<language>.json (tools/lang.py; key, text, optional screen / screen_small / visual / pause_after) and
<short>/audio/manifest.json (from tools/tts_gemini.py beats, or tools/import_recording.py for Hayk's own voice).
Everything is checked first (tools/validate_episode.py, stage "audio"), so nothing is built from a changed script.
Each clip's leading and trailing silence is cut down to LEAD_S / TAIL_S, its loudness is brought to TARGET_LUFS (gain
plus a look-ahead limiter, after the pause scan, so timing is untouched), the clips are joined with GAP_S (plus the
beat's pause_after) between them (`ring_after`: the beat is over after that many seconds of its clip, and what is
left of the clip rings on under the next beat: the metro's melody in batman_metro), and every word gets a start and end time spread over its beat in proportion to its
spoken length, with extra weight after punctuation (method B in _knowledge/short_videos/lit_review.md, section 5.1).
Then the pauses the voice really makes (-35 dB for 80 ms or more) are snapped onto the nearest word boundaries and
the words between them re-spread. Finally tools/align_words.py replaces these estimates with the times the MMS forced aligner
measures in the audio and regroups the caption pages (DECISIONS #41; skip with --no-align). Words are grouped into caption pages for the episode's layout (PROFILES):
portrait (the Shorts) or landscape (the 16:9 long video), chosen by <short>/episode.json {"layout": "landscape"}.

Caption guarantees (Codex review X2, X14, 2026-11-26): every page fits its box in at most max_lines lines at a size
no smaller than min_px, or the build stops and names the word (reword it in the script); pages are merged until each
is on screen for MIN_PAGE_S, and any that still are not are listed as warnings in the log and in the timeline.
The timeline's "build" block holds hashes of the script, the manifest and the joined audio plus a build id, so the
renderer copy can be checked for staleness (render/sync_short.py, tools/validate_episode.py --stage render).

Usage (from 03_shorts/):
    python tools/build_timeline.py pilot_survivorship
Output: <short>/build/narration.wav and <short>/build/timeline.json (times in seconds).
Runtime: about 2-4 s for 70 s of speech (the pause scan is plain Python). Needs Pillow (caption widths).
"""
import argparse
import hashlib
import json
import logging
import re
import subprocess
import sys
import time
import wave
from array import array
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import lang  # noqa: E402
from runlog import setup as setup_logging  # noqa: E402
from validate_episode import sha256, validate  # noqa: E402

log = logging.getLogger("build_timeline")

LEAD_S, TAIL_S, GAP_S = 0.05, 0.10, 0.12   # silence kept before / after each clip, and added between clips
THRESHOLD = 0.02                            # fraction of the clip's peak that counts as sound
PAUSE_WEIGHT = {"։": 4, ".": 4, "՝": 2, ",": 2, "»": 0, "«": 0}  # extra "characters" of time after punctuation (Armenian)
PAUSE_WEIGHT_EN = {".": 4, "?": 4, "!": 4, ",": 2, ":": 2, ";": 2}  # only at the end of a word: 3.5 and 1,000 hold none
ENDS = {"hy": (r"[։.?!]»?$", r"[,՝]»?$", r"[։.?!,՝]»?$"), "en": (r"[.?!][\"')]*$", r"[,;:][\"')]*$", r"[.?!,;:][\"')]*$")}  # a sentence's end, a comma, either
MIN_PAGE_S = 0.6                            # a caption page on screen shorter than this cannot be read
HOLD_S = 0.5                                # renderers keep a page up to this long after its last word
CAPTION_FONT = Path(__file__).resolve().parents[1] / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf"
# Caption layouts, matching the renderers: portrait = the Shorts (render/src/series/captions.tsx: box x 200-880, drawn
# at exactly this size and weight, top fixed at y 1190, up to three lines growing down into the empty bottom; until
# 2026-12-04 two lines measured at 68 px weight 800 and drawn at x0.82, so long pages shrank to ~43 px: DECISIONS #31);
# landscape = render/src/zk/Long.tsx Captions16 (box 1500 px, 46 px weight 650,
# 9 px margins). Landscape pages hold a phrase, not three words: the wide box was showing portrait-sized pages.
PROFILES = {
    "portrait": {"width": 1080, "height": 1920, "box": 680, "px": 68, "weight": 650, "gap": 24, "max_lines": 3,
                 "page_words": 3, "max_merged": 5, "min_px": 44},  # 44: one long word (X2)
    "landscape": {"width": 1920, "height": 1080, "box": 1500, "px": 46, "weight": 650, "gap": 18, "max_lines": 2,
                  "page_words": 7, "max_merged": 10, "min_px": 38},
    # portrait_v2 (captions.tsx CaptionsV2, own_voice options round 2026-12-05, Hayk: "bigger and more consistent
    # size"): one size for every page, at most two lines, box x 160-920, top fixed at y 1210; only a page whose
    # single word is wider than the box goes below 80 px («ձայնագրությունը» 78, «ձայնագրությունները,» 61,
    # «մեկնաբանություններում։» about 50)
    "portrait_v2": {"width": 1080, "height": 1920, "box": 760, "px": 80, "weight": 750, "gap": 28, "max_lines": 2,
                    "page_words": 4, "max_merged": 5, "min_px": 48},
}
P = dict(PROFILES["portrait"])               # the active profile; main() switches it
FPS = 30
PAUSE_RMS = 10 ** (-35 / 20) * 32768        # -35 dBFS, as in ffmpeg silencedetect noise=-35dB
MIN_PAUSE_S = 0.08                          # shorter dips are gaps between sounds, not pauses
SNAP_TOL_S = 0.8                            # how far a predicted word boundary may move onto a real pause
MIN_S_PER_UNIT = 0.035                      # half the normal pace (~0.07 s per spoken letter at 870 chars/min)
# Loudness (Hayk, 2026-11-27: "different audio segments come in different audio gains from gemini"). Measured: clips
# of one draft spread 1.7-5.4 LU (-20.8 to -14.4 LUFS) while Gemini already peaks every clip near -1 dBFS, so plain
# gain cannot lift the quiet ones. Each clip is brought to TARGET_LUFS with ffmpeg volume + a look-ahead limiter at
# LIMIT_DBFS (delay compensated, so the length and word times do not move). Applied after the pause scan.
TARGET_LUFS = -17.0
LIMIT_DBFS = -1.0


class CaptionError(ValueError):
    """A caption page that cannot fit its box at any allowed size."""


def use_profile(name):
    global _FONT
    P.clear()
    P.update(PROFILES[name])
    _FONT = None


def read_wav(path):
    with wave.open(str(path), "rb") as w:
        if w.getsampwidth() != 2 or w.getnchannels() != 1:
            raise SystemExit(f"{path}: expected 16-bit mono, got {w.getsampwidth() * 8}-bit x{w.getnchannels()} "
                             "(convert it with tools/import_recording.py)")
        sr = w.getframerate()
        samples = array("h", w.readframes(w.getnframes()))
    return sr, samples


def trim(samples, sr, key="?"):
    """Return (trimmed samples, seconds of speech start inside them, seconds of speech end inside them)."""
    if not samples:
        raise SystemExit(f"beat {key}: the clip has no samples")
    peak = max(abs(s) for s in samples)
    if peak < 330:  # about -40 dBFS: nothing was said
        raise SystemExit(f"beat {key}: the clip is silent (peak {peak})")
    thr = THRESHOLD * peak
    first = next(i for i, s in enumerate(samples) if abs(s) > thr)
    last = len(samples) - 1 - next(i for i, s in enumerate(reversed(samples)) if abs(s) > thr)
    a = max(0, first - int(LEAD_S * sr))
    b = min(len(samples), last + int(TAIL_S * sr))
    return samples[a:b], (first - a) / sr, (last - a) / sr


def loudness_lufs(path):
    """Integrated loudness of a WAV file (EBU R128, ffmpeg ebur128). Fails loudly if ffmpeg cannot measure it."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8")
    vals = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    if r.returncode or not vals:
        raise SystemExit(f"{path}: ffmpeg could not measure loudness ({r.stderr[-300:]})")
    return float(vals[-1])


def level(samples, sr, gain_db, key="?"):
    """The clip with gain_db applied and peaks held under LIMIT_DBFS by ffmpeg's look-ahead limiter, same length."""
    limit = 10 ** (LIMIT_DBFS / 20)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-af", f"volume={gain_db:.2f}dB,alimiter=limit={limit:.4f}:attack=5:release=60:level=false:latency=true",
                        "-f", "s16le", "-ar", str(sr), "-ac", "1", "-"], input=samples.tobytes(), capture_output=True)
    if r.returncode:
        raise SystemExit(f"beat {key}: ffmpeg could not level the clip ({r.stderr.decode(errors='replace')[-300:]})")
    out = array("h", r.stdout)
    if len(out) != len(samples):
        raise SystemExit(f"beat {key}: levelling changed the clip length ({len(samples)} -> {len(out)} samples)")
    return out


def weight(w, with_pause=True):
    # letters as spoken: «1983» is said «հազար ինը հարյուր ութսուներեք» (Fable review 2026-11-25: captions slipped
    # around digits when a 4-digit year weighed like a 4-letter word)
    letters = len(re.sub(r"[^\w]", "", LANG.spoken(w)))
    marks, weights = (w, PAUSE_WEIGHT) if LANG.code == "hy" else (re.sub(r".*\w", "", w), PAUSE_WEIGHT_EN)
    pause = sum(weights.get(ch, 0) for ch in marks if not ch.isalnum()) if with_pause else 0
    return max(letters, 1) + pause


def spread(words, t0, t1, last_pause=True):
    """Give the words consecutive times over [t0, t1] in proportion to their weight."""
    ws = [weight(w, with_pause=last_pause or i < len(words) - 1) for i, w in enumerate(words)]
    out, t = [], t0
    for w, wt in zip(words, ws):
        d = (t1 - t0) * wt / sum(ws)
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def word_times(text, t0, t1):
    """Spread [t0, t1] over the words of text by letter count plus pause weight after punctuation."""
    return spread(text.split(), t0, t1)


def pauses_in(samples, sr, t_from, t_to):
    """Pauses (start, end) in seconds between t_from and t_to: 10 ms windows whose RMS stays under PAUSE_RMS for at
    least MIN_PAUSE_S (the same rule as ffmpeg silencedetect noise=-35dB, d=0.08, used by tools/check_sync.py)."""
    win = int(sr * 0.01)
    out, run = [], None
    for k in range(int(t_from * sr) // win, int(t_to * sr) // win):
        seg = samples[k * win:(k + 1) * win]
        t = k * win / sr
        if (sum(s * s for s in seg) / len(seg)) ** 0.5 < PAUSE_RMS:
            run = t if run is None else run
        else:
            if run is not None and t - run >= MIN_PAUSE_S:
                out.append((run, t))
            run = None
    return out



def snap(words, pauses):
    """Move word boundaries onto the real pauses of the voice, then re-spread the words between those anchors by
    length. Each pause goes to the nearest boundary within SNAP_TOL_S (boundaries after punctuation are preferred);
    check_sync.py measured length-only timing at a 0.2 s median error and up to ~1 s on long beats."""
    n = len(words)
    if n < 2 or not pauses:
        return words, 0
    bounds = [words[i]["end"] for i in range(n - 1)]
    punct = [bool(re.search(ENDS[LANG.code][2], words[i]["w"])) for i in range(n - 1)]
    anchors = {}
    for ps, pe in pauses:
        i = min(range(n - 1), key=lambda j: abs(bounds[j] - ps) - (0.25 if punct[j] else 0))
        if abs(bounds[i] - ps) <= SNAP_TOL_S and i not in anchors:
            anchors[i] = (ps, pe)
    keep, last_end = [], words[0]["start"]
    for i in sorted(anchors):
        if anchors[i][0] > last_end:
            keep.append(i)
            last_end = anchors[i][1]
    # An anchor that leaves the words before it less than MIN_S_PER_UNIT per spoken letter is a wrong match (a dip
    # inside speech, not the pause after those words): drop it and re-check. 2026-11-27: «և էֆեկտը չգտավ։» got 0.17 s.
    changed = True
    while changed:
        changed = False
        a, t = 0, words[0]["start"]
        for idx, i in enumerate(keep):
            units = sum(weight(w["w"]) for w in words[a:i + 1])
            if anchors[i][0] - t < MIN_S_PER_UNIT * units:
                keep.pop(idx)
                changed = True
                break
            t, a = anchors[i][1], i + 1
    out, a, t = [], 0, words[0]["start"]
    for i in keep + [n - 1]:
        seg_end = anchors[i][0] if i < n - 1 else words[-1]["end"]
        out += spread([w["w"] for w in words[a:i + 1]], t, seg_end, last_pause=i == n - 1)
        if i < n - 1:
            t = anchors[i][1]
        a = i + 1
    return out, len(keep)


LANG = lang.LANGUAGES["hy"]


def use_language(code):
    """The language of the words that follow: how numbers are said, and which words must not open or close a caption page."""
    global LANG
    LANG = lang.LANGUAGES[code]


_FONT = None


def word_px(w):
    """Width in pixels of one caption word at the profile's size and weight (outline and zoom excluded)."""
    global _FONT
    if _FONT is None:
        from PIL import ImageFont
        if not CAPTION_FONT.exists():
            raise SystemExit(f"caption font missing: {CAPTION_FONT}")
        _FONT = ImageFont.truetype(str(CAPTION_FONT), P["px"])
        _FONT.set_variation_by_axes([P["weight"], 100])  # wght, wdth
    return _FONT.getlength(w["w"])


def n_lines(words, size=None):
    """How many lines the browser makes of these words in the profile's box: greedy wrapping, each inline-block word
    taking its width (at font size `size`, default the profile's) plus its margin, as the renderers do. A word wider
    than the box on its own counts as an overflow line, so it can never pass as fitting (X2)."""
    scale = (size or P["px"]) / P["px"]
    lines, cur = 1, 0.0
    for w in words:
        need = word_px(w) * scale + P["gap"]
        if need > P["box"]:
            return 99  # wider than the box on its own: never fits
        if cur > 0 and cur + need > P["box"]:
            lines, cur = lines + 1, need
        else:
            cur += need
    return lines


def fits(words, size=None):
    return n_lines(words, size) <= P["max_lines"]


def page_size(words):
    """The profile's size, or the largest smaller one (2 px steps, down to min_px) at which the page fits. Raises
    CaptionError when even min_px does not fit: reword the script (split the long word) instead of overflowing."""
    size = P["px"]
    while not fits(words, size):
        if size - 2 < P["min_px"]:
            widest = max(words, key=word_px)["w"]
            raise CaptionError(f"caption page «{' '.join(x['w'] for x in words)}» does not fit at {P['min_px']} px "
                               f"(widest word «{widest}»); reword it in the script")
        size -= 2
    return size


def ends_sentence(page):
    return bool(re.search(ENDS[LANG.code][0], page[-1]["w"]))


def shown_s(out, k, tail_hold):
    """Seconds page k is on screen with the renderers' rule: from its first word until the next page starts, but no
    longer than HOLD_S after its last word; the beat's last page holds over the gap after the beat (tail_hold)."""
    p = out[k]
    if k + 1 < len(out):
        end = min(out[k + 1][0]["start"], p[-1]["end"] + HOLD_S)
    else:
        end = p[-1]["end"] + tail_hold
    return end - p[0]["start"]


def pages(words, tail_hold=HOLD_S, key="?"):
    """Group words into caption pages of at most max_lines lines (wrapping simulated with the real font): a page
    closes when the next word would not fit, after page_words words, after a full stop, or after a comma once the
    page has two words. An auxiliary verb or a word that closes a quotation never opens a page, and a page never ends
    on a conjunction such as «որ». Then short pages are merged with a neighbour until each is on screen MIN_PAGE_S:
    first never across a sentence end (that made pages that read badly), then, for pages still too short, across one.
    Pages grouped by word count alone wrapped to 3-5 lines in portrait; strictly one line split most pages into
    single words that flashed for 0.1-0.3 s (both 2026-11-25)."""
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        bare = re.sub(r"[^\w]", "", w["w"])
        nxt_raw = words[i + 1]["w"] if i + 1 < len(words) else ""
        nxt = re.sub(r"[^\w]", "", nxt_raw)
        closes_quote = "»" in nxt_raw and "«" not in nxt_raw  # «... տարի» must not open a page (Gemini, 2026-11-25)
        end_mark = re.search(ENDS[LANG.code][0], w["w"])
        comma = re.search(ENDS[LANG.code][1], w["w"])
        punct = end_mark or (comma and len(cur) >= 2)  # a lone "Հա," would flash for 0.3 s
        may_break = nxt not in LANG.never_first and not closes_quote and bare not in LANG.never_last
        too_wide = bool(nxt_raw) and not fits(cur + [words[i + 1]])
        # the next word would not fit, but no break is allowed here («տեսնում ու | համտեսում էին»): break before
        # this word instead, if that is allowed, so the page does not grow past max_lines (portrait_v2, 2026-12-05)
        if too_wide and not may_break and len(cur) >= 2:
            prev_bare = re.sub(r"[^\w]", "", cur[-2]["w"])
            here_closes = "»" in w["w"] and "«" not in w["w"]
            if bare not in LANG.never_first and not here_closes and prev_bare not in LANG.never_last and not re.search(ENDS[LANG.code][2], cur[-2]["w"]):
                out.append(cur[:-1])
                cur = [w]
                punct = end_mark
                too_wide = bool(nxt_raw) and not fits(cur + [words[i + 1]])
        full =(len(cur) >= P["page_words"] or too_wide) and may_break
        if punct or full or len(cur) > P["page_words"] + 1:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)

    def merge_pass(across_sentences, extra=0):
        merged = True
        while merged:
            merged = False
            for k in range(len(out)):
                if shown_s(out, k, tail_hold) >= MIN_PAGE_S:
                    continue
                p = out[k]
                ok_end = lambda q: across_sentences or not ends_sentence(q)  # noqa: E731
                limit = P["max_merged"] + extra
                # a merged page may use the smaller of the two pages' sizes: next to a word that already forces a
                # small size («հավանականությունը» at 52 px), a short page can join it (2026-11-27: «հետո» was 0.26 s)
                can_next = (k + 1 < len(out) and ok_end(p) and len(p) + len(out[k + 1]) <= limit
                            and fits(p + out[k + 1], min(page_size(p), page_size(out[k + 1]))))
                can_prev = (k > 0 and ok_end(out[k - 1]) and len(out[k - 1]) + len(p) <= limit
                            and fits(out[k - 1] + p, min(page_size(out[k - 1]), page_size(p))))
                if can_prev and (ends_sentence(p) or not can_next):
                    out[k - 1:k + 1] = [out[k - 1] + p]
                elif can_next:
                    out[k:k + 2] = [p + out[k + 1]]
                else:
                    continue
                merged = True
                break

    try:
        merge_pass(across_sentences=False)
        merge_pass(across_sentences=True)
        merge_pass(across_sentences=False, extra=1)  # last resort: one word over the limit, if it still fits (X14)
    except CaptionError as e:
        raise SystemExit(f"beat {key}: {e}") from None
    result, short = [], []
    for k, p in enumerate(out):
        try:
            size = page_size(p)
        except CaptionError as e:
            raise SystemExit(f"beat {key}: {e}") from None
        shown = shown_s(out, k, tail_hold)
        if shown < MIN_PAGE_S:
            short.append({"beat": key, "text": " ".join(x["w"] for x in p), "shown_s": round(shown, 3)})
        result.append({"text": " ".join(x["w"] for x in p), "start": p[0]["start"], "end": p[-1]["end"], "words": p,
                       "size": size})
    return result, short


def ring_on(joined, tail, at):
    """Add the rest of a clip to what is already joined, from sample `at` on (the beat's `ring_after`)."""
    if at + len(tail) > len(joined):
        raise SystemExit(f"a clip would ring {(at + len(tail) - len(joined))} samples past the end of the narration")
    for i, v in enumerate(tail):
        joined[at + i] = max(-32768, min(32767, joined[at + i] + v))


def main():
    setup_logging("build_timeline")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short", type=Path, help="folder of the short, e.g. pilot_survivorship")
    ap.add_argument("--no-snap", action="store_true", help="length-only word times, no snapping to real pauses")
    ap.add_argument("--no-align", action="store_true", help="keep the estimated word times (skip tools/align_words.py)")
    args = ap.parse_args()
    t_start = time.time()
    errs = validate(args.short, "audio")
    if errs:
        for e in errs:
            log.error("%s", e)
        raise SystemExit(f"{args.short.name}: {len(errs)} problem(s); nothing was built")
    ep_path = args.short / "episode.json"
    layout = json.loads(ep_path.read_text(encoding="utf-8")).get("layout", "portrait") if ep_path.exists() else "portrait"
    if layout not in PROFILES:
        raise SystemExit(f"{ep_path}: layout {layout!r} is not one of {sorted(PROFILES)}")
    use_profile(layout)
    use_language(lang.lang_of(args.short))
    script = lang.beats_path(args.short)
    beats = json.loads(script.read_text(encoding="utf-8"))
    man_path = args.short / "audio" / "manifest.json"
    manifest = json.loads(man_path.read_text(encoding="utf-8"))
    out_dir = args.short / "build"
    out_dir.mkdir(exist_ok=True)

    joined, sr_all, t, snapped, short_pages, gains = array("h"), None, 0.0, 0, [], {}
    rings = []  # (sample, the rest of a clip): see ring_after
    lead = beats[0].get("lead", 0)  # seconds before the first word, for a sound or a movement that opens the film (stone_symphony: the stones play)
    timeline = {"fps": FPS, "width": P["width"], "height": P["height"], "layout": layout,
                "narrator": manifest.get("narrator", "gemini-tts"), "voice": manifest.get("voice"),
                "model": manifest.get("model"), "audio": "narration.wav", "beats": []}
    for b in beats:
        m = manifest["beats"][b["key"]]
        sr, samples = read_wav(args.short / "audio" / m["file"])
        if sr_all is None:
            sr_all = sr
            joined.extend(array("h", [0]) * int(lead * sr))
            t = int(lead * sr) / sr
        elif sr != sr_all:
            raise SystemExit(f"{m['file']}: sample rate {sr} differs from {sr_all}")
        clip, s0, s1 = trim(samples, sr, b["key"])
        start = t
        measured = loudness_lufs(args.short / "audio" / m["file"])  # the gate ignores silence, so trimming does not matter
        gains[b["key"]] = round(TARGET_LUFS - measured, 2)
        loud = level(clip, sr, TARGET_LUFS - measured, b["key"])
        if "ring_after" in b:
            cut = int(b["ring_after"] * sr)
            if not s0 * sr < cut < len(loud):
                raise SystemExit(f"{b['key']}: ring_after {b['ring_after']} s is outside its clip ({s0:.2f} to {len(loud) / sr:.2f} s)")
            rings.append((len(joined) + cut, loud[cut:]))
            clip, loud, s1 = clip[:cut], loud[:cut], min(s1, b["ring_after"])
        joined.extend(loud)
        t += len(clip) / sr
        words = word_times(b["text"], start + s0, start + s1)
        if not args.no_snap:
            found = [(start + a, start + z) for a, z in pauses_in(clip, sr, s0 + 0.05, s1 - 0.05)]
            words, n = snap(words, found)
            snapped += n
        # pause_after: seconds of silence for the picture after this beat (Fable review F122, 2026-11-25)
        gap_s = GAP_S + b.get("pause_after", 0)
        pg, short = pages(words, tail_hold=min(HOLD_S, (t - (start + s1)) + gap_s), key=b["key"])
        short_pages += short
        entry = {k: b[k] for k in ("key", "text", "screen", "screen_small", "visual", "pause_after") if k in b}
        entry.update({"start": round(start, 3), "end": round(t, 3), "words": words, "pages": pg})
        timeline["beats"].append(entry)
        gap = int(gap_s * sr)
        joined.extend(array("h", [0]) * gap)
        t += gap / sr
    for at, tail in rings:
        ring_on(joined, tail, at)
    timeline["duration"] = round(t, 3)
    timeline["warnings"] = {"short_pages": short_pages}

    with wave.open(str(out_dir / "narration.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr_all)
        w.writeframes(joined.tobytes())
    audio_sha = sha256(out_dir / "narration.wav")
    timeline["build"] = {"id": f"{datetime.now():%Y%m%d-%H%M%S}-{audio_sha[:8]}",
                         "script_sha": sha256(script), "manifest_sha": sha256(man_path),
                         "audio_sha": audio_sha,
                         "loudness": {"target_lufs": TARGET_LUFS, "limit_dbfs": LIMIT_DBFS, "gains_db": gains}}
    (out_dir / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1), encoding="utf-8")
    for s in short_pages:
        log.warning("caption page on screen only %.2f s (under %.1f s): %s «%s»", s["shown_s"], MIN_PAGE_S, s["beat"], s["text"])
    raw = sum(v["seconds"] for v in manifest["beats"].values())
    log.info("%s (%s): %d beats, %.1f s (clips were %.1f s before trimming), %d caption pages, %d short, %d word "
             "boundaries snapped to real pauses, build %s, %.2f s", out_dir, layout, len(beats), t, raw,
             sum(len(b["pages"]) for b in timeline["beats"]), len(short_pages), snapped, timeline["build"]["id"],
             time.time() - t_start)
    # measured word times replace the estimates (MMS forced aligner, its own Python via uv; DECISIONS #41)
    if not args.no_align:
        log.info("aligning the words with tools/align_words.py (about 1-2 min)")
        subprocess.run(["uv", "run", "--quiet", str(Path(__file__).resolve().parent / "align_words.py"), str(args.short)], check=True)


if __name__ == "__main__":
    main()
