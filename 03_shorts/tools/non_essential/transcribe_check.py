"""Ask Gemini to transcribe TTS clips verbatim, to catch words the voice mangles (numbers, names, rare words):
compare HEARD with SCRIPT for each beat. Paid: gemini flash, about $0.001 per clip; each call goes to
gemini_ledger.csv.

Usage (from 03_shorts/): python tools/non_essential/transcribe_check.py <beats.hy.json> <clip_dir> [--out FILE]
Clips: <clip_dir>/manifest.json "beats" -> "file" if present, else <clip_dir>/<key>.wav.
Writes <clip_dir>/transcripts.json unless --out is given. Runtime: a few seconds per clip.
"""
import argparse
import base64
import csv
import json
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
import gemini_batch  # noqa: E402
import ledger  # noqa: E402
from runlog import setup  # noqa: E402
from tts_gemini import api_key, request  # noqa: E402

API = "https://generativelanguage.googleapis.com/v1beta"
MODEL = "gemini-3.8-flash"
P_IN, P_OUT = 0.75, 3.75  # USD per 1M tokens, as in tools/gemini_review.py
PROMPT = ("Transcribe this Armenian speech exactly as heard, in Armenian script. Write every number as words, exactly "
          "as pronounced. Do not correct or normalise anything: if a word is mispronounced, write what you hear. "
          "Output only the transcription.")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("beats", type=Path)
    ap.add_argument("clips", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--now", action="store_true", help="at once and at full price; only when Aik asks for it (DECISIONS #112)")
    args = ap.parse_args()
    log = setup("transcribe_check")
    beats = {b["key"]: b["text"] for b in json.loads(args.beats.read_text(encoding="utf-8"))}
    manifest = args.clips / "manifest.json"
    files = ({k: m["file"] for k, m in json.loads(manifest.read_text(encoding="utf-8"))["beats"].items()}
             if manifest.exists() else {k: f"{k}.wav" for k in beats})
    out, total, t0, bodies = {}, 0.0, time.time(), {}
    for key in beats:
        wav = args.clips / files[key]
        bodies[key] = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/wav",
                                                         "data": base64.b64encode(wav.read_bytes()).decode()}},
                                        {"text": PROMPT}]}], "generationConfig": {"temperature": 0}}
    answers = {k: request("POST", f"{API}/models/{MODEL}:generateContent", api_key("GEMINI_API_KEY"), b) for k, b in bodies.items()} if args.now else gemini_batch.ask(MODEL, bodies, "GEMINI_API_KEY", "listen")
    for i, (key, text) in enumerate(beats.items(), 1):
        wav, resp = args.clips / files[key], answers[key]
        heard = "".join(p.get("text", "") for p in resp["candidates"][0]["content"]["parts"]).strip()
        u = resp.get("usageMetadata", {})
        usd = (1 if args.now else 0.5) * (u.get("promptTokenCount", 0) / 1e6 * P_IN + u.get("candidatesTokenCount", 0) / 1e6 * P_OUT)
        total += usd
        ledger.add(ledger.GEMINI, ledger.GEMINI_FIELDS, {
            "datetime": ledger.now(), "model": MODEL + ("" if args.now else " (batch)"), "video": f"tts_check_{wav.name}", "tokens_in": u.get("promptTokenCount", 0), "tokens_out": u.get("candidatesTokenCount", 0),
            "usd_est": round(usd, 4), "film": ledger.film_of(wav), "what": "check of the voice", "key": "GEMINI_API_KEY", "session": ledger.session()})
        out[key] = {"script": text, "heard": heard}
        log.info(f"{i}/{len(beats)} {key}\nSCRIPT: {text}\nHEARD:  {heard}")
    dest = args.out or args.clips / "transcripts.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    log.info(f"wrote {dest}; {len(beats)} clips, ${total:.4f}, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
