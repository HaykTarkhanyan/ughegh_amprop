"""Gemini text-to-speech for the shorts' narration (standard library only, no SDK). Copied from
sample_problems_qysu/animations on 2026-11-25 and adapted for 03_shorts.

Usage (from 03_shorts/):
    python tools/tts_gemini.py --key-name GEMINI_API_KEY beats <short>/beats.hy.json <short>/audio
    python tools/tts_gemini.py say TEXT_FILE OUT.wav [--voice Sadaltager] [--style "..."]
    python tools/tts_gemini.py voices [--lang hy-AM]
    python tools/tts_gemini.py --key-name GEMINI_API_KEY batch-submit <short>/beats.hy.json <short>/audio [--force KEY ...]
    python tools/tts_gemini.py --key-name GEMINI_API_KEY batch-fetch <short>/audio [--wait]

`batch-submit` sends every beat that needs a new clip (the same reuse rule as `beats`) as one Gemini Batch API job, at
half the price; Google promises results within 24 h, and the 28-clip job in sample_problems_qysu came back in under
3 minutes (2026-12-11). It writes <short>/audio/batch.json. `batch-fetch` checks the job once (or every 30 s with
--wait, for a background run) and, when it has succeeded, writes the clips and the manifest like `beats` does, one
ledger row per clip with the model marked "(batch)", and renames batch.json to batch_done_<time>.json. The batch call
needs a key whose project has billing: GEMINI_API_KEY worked, GEMINI_API_KEY_VOICE got HTTP 400 FAILED_PRECONDITION.
For one re-voiced line `beats` is simpler: the saving is a fraction of a cent (DECISIONS #67).

`beats` checks the script first (tools/validate_episode.py) and stops before any paid call if it has problems.
Then it makes one clip per beat, <short>/audio/<key>.wav, and keeps <short>/audio/manifest.json up to date: text,
seconds, and the voice / model / style each clip was made with. A clip whose text, voice, model and style are
unchanged, and whose WAV is still readable and audible, is reused without a call. The manifest is written
atomically after every new clip and keeps the entries of beats not visited yet, so an interrupted run loses no
paid clip (Codex review X1, 2026-11-26). Clips of beats no longer in the script move to "unused".
Default voice: Sadaltager with no style prompt (DECISIONS.md #20; Codex review X7). LECTURER_STYLE is the old
qysu prompt, kept as a preset to pass with --style.

The API key is read from the environment variable named by --key-name (default GEMINI_API_KEY_VOICE) or, if
unset, from the line KEY=... in ~/OneDrive/Desktop/00_notes/.secrets/api_keys.env. The key is never printed.
Every synthesis call appends one row to 03_shorts/tts_ledger.csv (tools/ledger.py: film, beat, which take and why,
tokens, estimated USD); `python tools/non_essential/spend.py` adds it up per film.

Runtime: about 5-20 s per clip of 20-40 s audio (network bound). Prices used for the estimate are the ones on
Google's price page from 2027-01-01 (read that day): Flash TTS $1 per 1M input tokens and $18 per 1M audio tokens,
Flash-Lite TTS $12 per 1M audio tokens. Until 2026-12-31 they were half of that.
"""
import argparse
import base64
import io
import json
import logging
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENV_FILE = Path.home() / "OneDrive/Desktop/00_notes/.secrets/api_keys.env"
LEDGER = Path(__file__).resolve().parents[1] / "tts_ledger.csv"
API = "https://generativelanguage.googleapis.com/v1beta"
# Hayk's choice for the shorts (DECISIONS.md #20): Sadaltager on 3.8 Flash TTS with no style prompt
DEFAULT_VOICE = "Sadaltager"
DEFAULT_MODEL = "gemini-3.8-flash-tts"
DEFAULT_STYLE = ""
LECTURER_STYLE = "Calm, clear university lecturer explaining mathematics to students, moderate pace"
PRICES = {  # USD per 1M tokens: (text input, audio output)
    "gemini-3.8-flash-tts": (1.00, 18.0),
    "gemini-3.8-flash-lite-tts": (1.00, 12.0),
}
# Batch API: half price (Google's price page, 2027-01-01: 3.8 Flash TTS batch $0.50 text / $9 audio per 1M tokens)
PRICES_BATCH = {m: (p_in / 2, p_out / 2) for m, (p_in, p_out) in PRICES.items()}
AUDIO_TOKENS_PER_S = 25  # ledger: 312 audio tokens for 12.5 s
CHARS_PER_S = 14.0       # ledger 25 Nov - 12 Dec: 123,214 characters, 146.4 min of speech

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ledger  # noqa: E402
from runlog import setup as setup_logging  # noqa: E402
from validate_episode import audible, check_script_file  # noqa: E402
log = logging.getLogger("tts_gemini")


def api_key(name):
    key = os.environ.get(name)
    if not key and ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith(name + "="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not key:
        raise SystemExit(f"API key {name} not found in the environment or in {ENV_FILE}")
    return key


def request(method, url, key, body=None, retries=6):
    """One API call. 429 (rate limit) and 5xx are retried with growing waits, honouring the server's
    suggested retryDelay; any other error, or running out of retries, raises."""
    data = json.dumps(body).encode("utf-8") if body is not None else None
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, data=data, method=method,
                                     headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if (e.code == 429 or e.code >= 500) and attempt < retries:
                wait = 10 * 2 ** attempt
                m = re.search(r'"retryDelay":\s*"(\d+(?:\.\d+)?)s"', text)
                if m:
                    wait = max(wait, float(m.group(1)) + 1)
                if wait > 300:
                    # a daily quota (2026-11-24: the free tier gave a 44156 s delay after about 10 TTS calls)
                    log.error("HTTP %s with a %.0f s retry delay: quota exhausted for this key, try --key-name "
                              "with another project's key or wait. %s", e.code, wait, text[:300])
                    raise
                log.warning("HTTP %s, retry %d/%d in %.0f s", e.code, attempt + 1, retries, wait)
                time.sleep(wait)
                continue
            log.error("HTTP %s from %s: %s", e.code, url.split("?")[0], text[:800])
            raise


def to_wav(audio, mime):
    """The API returns a WAV by default; wrap raw 16-bit PCM (24 kHz mono) if that is what came back."""
    if audio[:4] == b"RIFF":
        return audio
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(24000)
        w.writeframes(audio)
    log.info("wrapped raw PCM (%s) into WAV", mime)
    return buf.getvalue()


def tts_body(text, voice, style):
    part = {"text": text}
    if style:
        part["speech_metadata"] = {"style": style}
    return {"contents": [{"role": "user", "parts": [part]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"voice": voice}}}}


def wav_seconds(path):
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def write_ledger(model, voice, text, tin, tout, seconds, usd, out, key, price):
    rows, film, beat = ledger.read(LEDGER), ledger.film_of(out), Path(out).stem
    n, why = ledger.take(rows, film, beat, text)
    ledger.add(LEDGER, ledger.TTS_FIELDS, {
        "datetime": ledger.now(), "model": model, "voice": voice, "chars": len(text), "tokens_in": tin, "tokens_audio": tout, "audio_s": f"{seconds:.1f}",
        "usd_est": f"{usd:.5f}", "out": Path(out).name, "film": film, "beat": beat, "take": n, "why": why, "text_id": ledger.text_id(text),
        "usd_per_m_audio": price, "key": key, "session": ledger.session()})


def say(args):
    if not getattr(args, "now", True):
        raise SystemExit("a single sentence at once costs twice the batch price: put it into a beats file, or add --now if Aik wants it at once (DECISIONS #112)")
    key = api_key(args.key_name)
    text = Path(args.text_file).read_text(encoding="utf-8").strip()
    t0 = time.time()
    resp = request("POST", f"{API}/models/{args.model}:generateContent", key, tts_body(text, args.voice, args.style))
    inline = resp["candidates"][0]["content"]["parts"][0]["inlineData"]
    wav = to_wav(base64.b64decode(inline["data"]), inline.get("mimeType", "?"))
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(wav)
    seconds = wav_seconds(out)
    usage = resp.get("usageMetadata", {})
    tin, tout = usage.get("promptTokenCount", 0), usage.get("candidatesTokenCount", 0)
    p_in, p_out = PRICES.get(args.model, (0.0, 0.0))
    usd = tin * p_in / 1e6 + tout * p_out / 1e6
    log.info("%s | voice %s | %d chars | tokens in %d, audio %d | %.1f s audio | ~$%.4f | %.1f s wall | %s",
             args.model, args.voice, len(text), tin, tout, seconds, usd, time.time() - t0, out)
    write_ledger(args.model, args.voice, text, tin, tout, seconds, usd, out, args.key_name, p_out)


def write_json_atomic(path: Path, data) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    for k in range(6):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            # a virus scanner or indexer holds the file for a moment (twice on 2026-12-22, each time after a paid call)
            if k == 5:
                raise
            time.sleep(0.4 * (k + 1))


def checked_spec(beats_file):
    spec, errs = check_script_file(Path(beats_file))
    if errs:
        for e in errs:
            log.error("%s", e)
        raise SystemExit(f"{beats_file}: {len(errs)} problem(s); nothing was synthesized")
    return spec


def load_entries(man_path: Path) -> dict:
    """Every clip entry of an existing manifest, the script's beats and the unused ones, each with its own voice,
    model and style."""
    old = json.loads(man_path.read_text(encoding="utf-8")) if man_path.exists() else {}
    if old.get("narrator", "gemini-tts") != "gemini-tts":
        raise SystemExit(f"{man_path} holds clips cut from a {old['narrator']} recording; use another out_dir")
    # manifests before 2026-11-26 kept voice / model / style once at the top; every entry now carries its own
    top = {k: old.get(k) for k in ("voice", "model", "style")}
    return {k: {**top, **v} for k, v in {**old.get("unused", {}), **old.get("beats", {})}.items()}


def is_current(entry, text, want, wav: Path) -> bool:
    """True when the clip on disk can be reused: same text, voice, model and style, and the WAV is audible."""
    if entry and entry.get("recorded"):  # somebody else's voice (the metro's announcer in batman_metro): never made again, never silently replaced
        ok, why = audible(wav) if wav.exists() else (False, f"{wav.name} is missing")
        if entry.get("text") != text or not ok:
            raise SystemExit(f"{wav.name} is a recording ({entry['recorded']}), not our voice: {why or 'its text in the script has changed'}. Cut it again by hand")
        return True
    if not (entry and entry.get("text") == text and all(entry.get(k) == v for k, v in want.items()) and wav.exists()):
        return False
    ok, why = audible(wav)
    if not ok:
        log.warning("cached clip unusable, making it again: %s", why)
    return ok


def save_manifest(man_path: Path, want, entries, keys) -> dict:
    """The manifest with the script's beats in script order and every other entry under "unused"."""
    manifest = {"narrator": "gemini-tts", **want, "beats": {k: entries[k] for k in keys if k in entries}}
    unused = {k: v for k, v in entries.items() if k not in manifest["beats"]}
    if unused:
        manifest["unused"] = unused
    write_json_atomic(man_path, manifest)
    return manifest


def beats(args):
    """The normal way: every missing clip in one batch at half price (DECISIONS #112), and wait for it. A batch that is still open from an interrupted run is fetched first.
    `--now` is the old way, at once and at full price."""
    if args.now:
        log.warning("--now: full price, twice the batch")
        return beats_now(args)
    args.wait = True
    if (Path(args.out_dir) / "batch.json").exists():
        batch_fetch(args)
    batch_submit(args)
    if (Path(args.out_dir) / "batch.json").exists():
        batch_fetch(args)
    else:
        beats_now(args)   # nothing was missing: only writes the manifest for the script as it is now, no call


def beats_now(args):
    """One clip per beat of a beats JSON into OUT_DIR, with OUT_DIR/manifest.json (cache rules: module docstring)."""
    spec = checked_spec(args.beats_file)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    man_path = out_dir / "manifest.json"
    entries = load_entries(man_path)
    want = {"voice": args.voice, "model": args.model, "style": args.style}
    manifest = {"narrator": "gemini-tts", **want, "beats": entries}
    for b in spec:
        wav = out_dir / f"{b['key']}.wav"
        if is_current(entries.get(b["key"]), b["text"], want, wav):
            log.info("reuse %s (%.1f s)", b["key"], entries[b["key"]]["seconds"])
            continue
        txt = out_dir / f"{b['key']}.txt"
        txt.write_text(b["text"], encoding="utf-8")
        say(argparse.Namespace(key_name=args.key_name, text_file=str(txt), out=str(wav), voice=args.voice,
                               model=args.model, style=args.style))
        entries[b["key"]] = {"text": b["text"], "file": wav.name, "seconds": round(wav_seconds(wav), 3), **want}
        write_json_atomic(man_path, manifest)  # after every paid clip, with the unvisited entries still in it
    keys = [b["key"] for b in spec]
    manifest = save_manifest(man_path, want, entries, keys)
    total = sum(v["seconds"] for v in manifest["beats"].values())
    log.info("manifest %s: %d beats, %.1f s of speech, %d unused clip(s) kept", man_path, len(keys), total,
             len(manifest.get("unused", {})))


def batch_submit(args):
    """Submit every beat that needs a new clip as ONE Batch API job at half price (module docstring)."""
    spec = checked_spec(args.beats_file)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    pend_path = out_dir / "batch.json"
    if pend_path.exists():
        raise SystemExit(f"{pend_path} exists: a batch is still open; run batch-fetch first")
    entries = load_entries(out_dir / "manifest.json")
    want = {"voice": args.voice, "model": args.model, "style": args.style}
    force = set(args.force)
    unknown = force - {b["key"] for b in spec}
    if unknown:
        raise SystemExit(f"--force names beats that are not in {args.beats_file}: {sorted(unknown)}")
    todo = [b for b in spec if b["key"] in force
            or not is_current(entries.get(b["key"]), b["text"], want, out_dir / f"{b['key']}.wav")]
    if not todo:
        log.info("all %d beats have a current clip, nothing to submit", len(spec))
        return
    chars = sum(len(b["text"]) for b in todo)
    est_s = chars / CHARS_PER_S
    p_in, p_out = PRICES_BATCH.get(args.model, (0.0, 0.0))
    est = est_s * AUDIO_TOKENS_PER_S * p_out / 1e6 + chars / 4 * p_in / 1e6
    log.info("submitting %d of %d beats, %d characters, about %.0f s of speech, about $%.3f at batch prices",
             len(todo), len(spec), chars, est_s, est)
    body = {"batch": {"display_name": f"tts-{out_dir.parent.name}-{datetime.now():%Y%m%d-%H%M}",
                      "input_config": {"requests": {"requests": [
                          {"request": tts_body(b["text"], args.voice, args.style), "metadata": {"key": b["key"]}}
                          for b in todo]}}}}
    resp = request("POST", f"{API}/models/{args.model}:batchGenerateContent", api_key(args.key_name), body)
    name = resp.get("name") or resp.get("metadata", {}).get("name")
    if not name:
        raise SystemExit(f"no batch name in the response: {json.dumps(resp)[:500]}")
    write_json_atomic(pend_path, {"name": name, "submitted": datetime.now().isoformat(timespec="seconds"), **want,
                                  "beats": {b["key"]: b["text"] for b in todo}, "order": [b["key"] for b in spec]})
    log.info("batch %s submitted; collect with: tools/tts_gemini.py --key-name %s batch-fetch %s --wait",
             name, args.key_name, out_dir)


def find_inlined(obj):
    """The list of inlined responses wherever the batch status puts it (response.inlinedResponses[.inlinedResponses]
    or dest.inlinedResponses)."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == "inlinedResponses":
                return v.get("inlinedResponses", v) if isinstance(v, dict) else v
            got = find_inlined(v)
            if got is not None:
                return got
    return None


def batch_fetch(args):
    """Check the open batch of OUT_DIR once, or every 12 s with --wait; when it has succeeded, write the clips and
    the manifest and add one ledger row per clip at batch prices."""
    out_dir = Path(args.out_dir)
    pend_path = out_dir / "batch.json"
    if not pend_path.exists():
        raise SystemExit(f"no open batch in {out_dir}")
    pend = json.loads(pend_path.read_text(encoding="utf-8"))
    key = api_key(args.key_name)
    t0 = time.time()
    while True:
        st = request("GET", f"{API}/{pend['name']}", key)
        state = st.get("metadata", {}).get("state") or st.get("state") or "?"
        log.info("batch %s: %s, done=%s, %.0f s since this check started", pend["name"], state, st.get("done"),
                 time.time() - t0)
        if state.endswith(("_FAILED", "_CANCELLED", "_EXPIRED")):
            raise SystemExit(f"batch ended in {state}: {json.dumps(st.get('error', st))[:800]}")
        if st.get("done") or state.endswith("_SUCCEEDED"):
            break
        if not args.wait:
            return
        time.sleep(12)
    items = find_inlined(st)
    if items is None:
        (out_dir / "batch_status.json").write_text(json.dumps(st, indent=2)[:200000], encoding="utf-8")
        raise SystemExit(f"batch done but no inlined responses (a responses file is not handled); status saved in "
                         f"{out_dir / 'batch_status.json'}")
    man_path = out_dir / "manifest.json"
    entries = load_entries(man_path)
    want = {k: pend[k] for k in ("voice", "model", "style")}
    p_in, p_out = PRICES_BATCH.get(pend["model"], (0.0, 0.0))
    got, failed, total_usd = set(), [], 0.0
    for it in items:
        k = (it.get("metadata") or {}).get("key")
        if k not in pend["beats"]:
            raise SystemExit(f"a response without a known metadata key: {json.dumps(it)[:300]}")
        if "error" in it or "response" not in it:
            failed.append((k, json.dumps(it.get("error", it))[:300]))
            continue
        resp = it["response"]
        inline = resp["candidates"][0]["content"]["parts"][0]["inlineData"]
        wav = out_dir / f"{k}.wav"
        wav.write_bytes(to_wav(base64.b64decode(inline["data"]), inline.get("mimeType", "?")))
        seconds = wav_seconds(wav)
        text = pend["beats"][k]
        (out_dir / f"{k}.txt").write_text(text, encoding="utf-8")
        entries[k] = {"text": text, "file": wav.name, "seconds": round(seconds, 3), **want}
        usage = resp.get("usageMetadata", {})
        tin, tout = usage.get("promptTokenCount", 0), usage.get("candidatesTokenCount", 0)
        usd = tin * p_in / 1e6 + tout * p_out / 1e6
        total_usd += usd
        write_ledger(f"{pend['model']} (batch)", pend["voice"], text, tin, tout, seconds, usd, wav, args.key_name, p_out)
        save_manifest(man_path, want, entries, pend["order"])  # after every clip, like `beats`
        got.add(k)
        log.info("%s: %.1f s, tokens in %d, audio %d, ~$%.4f", k, seconds, tin, tout, usd)
    missing = sorted(set(pend["beats"]) - got)
    log.info("batch: %d clips written, ~$%.4f at batch prices; manifest %s", len(got), total_usd, man_path)
    if failed or missing:
        for k, e in failed:
            log.error("beat %s failed: %s", k, e)
        log.error("beats without a clip: %s; batch.json kept: move it aside and run batch-submit again for them",
                  missing)
        raise SystemExit(1)
    pend_path.rename(out_dir / f"batch_done_{datetime.now():%Y%m%d-%H%M%S}.json")


def voices(args):
    key = api_key(args.key_name)
    q = {"page_size": 1000}
    if args.lang:
        q["language_code"] = args.lang
    resp = request("GET", f"{API}/voices?{urllib.parse.urlencode(q)}", key)
    vs = resp.get("voices", [])
    for v in vs:
        log.info("%s | %s | %s | %s | %s | %s", v.get("id"), v.get("displayName") or v.get("display_name"),
                 v.get("languageCode") or v.get("language_code"), v.get("gender"), v.get("pitch"),
                 (v.get("description") or "")[:90])
    log.info("%d voices%s", len(vs), f" for {args.lang}" if args.lang else "")


def main():
    setup_logging("tts_gemini")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--key-name", default="GEMINI_API_KEY_VOICE")
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("say", "beats", "batch-submit"):
        p = sub.add_parser(name)
        if name == "say":
            p.add_argument("text_file")
            p.add_argument("out")
        else:
            p.add_argument("beats_file")
            p.add_argument("out_dir")
        p.add_argument("--voice", default=DEFAULT_VOICE)
        p.add_argument("--model", default=DEFAULT_MODEL)
        p.add_argument("--style", default=DEFAULT_STYLE)
        if name != "batch-submit":
            p.add_argument("--now", action="store_true", help="at once and at FULL price; only when Aik asks for it (DECISIONS #112)")
        if name != "say":
            p.add_argument("--force", nargs="*", default=[],
                           help="beats to voice again even if their text is unchanged (a glitch in the old take)")
    f = sub.add_parser("batch-fetch")
    f.add_argument("out_dir")
    f.add_argument("--wait", action="store_true", help="poll every 12 s until the batch ends (run in the background)")
    v = sub.add_parser("voices")
    v.add_argument("--lang", default="")
    args = ap.parse_args()
    t0 = time.time()
    {"say": say, "beats": beats, "voices": voices, "batch-submit": batch_submit,
     "batch-fetch": batch_fetch}[args.cmd](args)
    log.info("done in %.1f s", time.time() - t0)


if __name__ == "__main__":
    main()
