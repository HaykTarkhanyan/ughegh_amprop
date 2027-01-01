"""What things cost: the three ledgers of 03_shorts and the only code that writes them (DECISIONS #110). `tools/non_essential/spend.py` adds them up.

tts_ledger.csv     one row per voice clip: film, beat, which take of that beat it was, why it was made ("first", "new text", "same text again"), tokens, price, dollars
gemini_ledger.csv  one row per call that listens or looks (voice checks, reviews of a draft): film, what for
render_ledger.csv  one row per cloud machine: where, minutes, dollars at list price, films. Google Cloud comes out of the trial credit, Colab is free

The dollars are estimates from the list prices in the tools, no bill. New columns go to the end: old rows leave them empty.
"""
import csv
import hashlib
import os
from datetime import datetime
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[1]
TTS, GEMINI, RENDER = SHORTS / "tts_ledger.csv", SHORTS / "gemini_ledger.csv", SHORTS / "render_ledger.csv"
TTS_FIELDS = "datetime model voice chars tokens_in tokens_audio audio_s usd_est out film beat take why text_id usd_per_m_audio key session".split()
GEMINI_FIELDS = "datetime model video tokens_in tokens_out usd_est film what key session".split()
RENDER_FIELDS = "start where machine name minutes usd_est films what result".split()
USD_PER_HOUR = {"c2d-highcpu-16": 0.66, "c2d-highcpu-8": 0.33, "colab-t4": 0.0}   # europe-west1, list price, December 2026


def now() -> str:
    return datetime.now().isoformat(timespec="seconds")


def session() -> str:
    return os.environ.get("CLAUDE_CODE_SESSION_ID", "")[:8]


def read(path: Path) -> list[dict]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def add(path: Path, fields: list[str], row: dict) -> None:
    extra = set(row) - set(fields)
    if extra:
        raise ValueError(f"{path.name} has no column {sorted(extra)}")
    new = not path.exists()
    with path.open("a", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fields, restval="")
        if new:
            w.writeheader()
        w.writerow(row)


def rewrite(path: Path, fields: list[str], rows: list[dict]) -> None:
    tmp = path.with_suffix(".tmp")
    with tmp.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fields, restval="")
        w.writeheader()
        w.writerows(rows)
    tmp.replace(path)


def film_of(clip: Path) -> str:
    """03_shorts/<film>/audio/<beat>.wav -> film; a clip anywhere else is a test."""
    p = Path(clip).resolve()
    return p.parents[1].name if p.parent.name.startswith("audio") and p.parents[2] == SHORTS else "(test)"


def text_id(text: str) -> str:
    return hashlib.sha1(text.strip().encode("utf-8")).hexdigest()[:8]


def take(rows: list[dict], film: str, beat: str, text: str) -> tuple[int, str]:
    """Which recording of this beat is it, and why was it made again? Old rows have no text_id: there the length has to do."""
    old = [r for r in rows if r.get("film") == film and r.get("beat") == beat]
    if not old or film == "(test)":
        return 1, "first" if film != "(test)" else "test"
    last = old[-1]
    same = last["text_id"] == text_id(text) if last.get("text_id") else int(last["chars"]) == len(text)
    return len(old) + 1, "same text again" if same else "new text"


def render_start(name: str, machine: str, what: str = "") -> None:
    add(RENDER, RENDER_FIELDS, {"start": now(), "where": "google cloud", "machine": machine, "name": name, "what": what})


def render_film(name: str, film: str) -> None:
    rows = read(RENDER)
    for r in rows:
        if r["name"] == name and film not in r["films"].split():
            r["films"] = " ".join([*r["films"].split(), film])
            rewrite(RENDER, RENDER_FIELDS, rows)


def render_end(name: str, minutes: float) -> None:
    rows = read(RENDER)
    for r in rows:
        if r["name"] == name and not r["minutes"]:
            r["minutes"], r["usd_est"] = f"{minutes:.1f}", f"{USD_PER_HOUR[r['machine']] * minutes / 60:.3f}"
    rewrite(RENDER, RENDER_FIELDS, rows)


def colab(films: str, what: str, minutes: float, result: str) -> None:
    add(RENDER, RENDER_FIELDS, {"start": now(), "where": "colab", "machine": "colab-t4", "name": "", "minutes": f"{minutes:.1f}", "usd_est": "0.000", "films": films, "what": what, "result": result})
