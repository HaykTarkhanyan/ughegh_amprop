"""Compare scripts side by side for tics a batch tends to share: sentence count and length, sentences over 150
characters, years and other numerals, Latin letters in the voice text, counts of phrases that got overused in
batch 1 (PHRASES), how the last beat opens, and the longest sentence. Read-only.

Usage (from 03_shorts/): python tools/non_essential/script_stats.py <short> [<short> ...]
Runtime: well under a second.
"""
import json
import re
import sys
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

# Phrases that came up too often across the batch 1 scripts (2026-11-26 review); extend as new tics show up.
PHRASES = ["Այնպես որ", "հարցրու", "Կարճ ասած", "Նույն", "Հետաքրքիր", "վիճ", "գրեթե", "համարյա",
           "դրական պատասխան", "միջինում", "սովորաբար", "հետազոտ", "թվականի", "թվականին", "ականներ",
           "Պատմում են", "Ասում են", "ասում են", "իսկ ", "Իսկ ", "Բայց ", "հենց", "ավելի "]


def main() -> None:
    names = sys.argv[1:]
    if not names:
        raise SystemExit(__doc__)
    log = setup("script_stats")
    for name in names:
        beats = json.loads((SHORTS / name / "beats.hy.json").read_text(encoding="utf-8"))
        full = " ".join(b["text"] for b in beats)
        years = re.findall(r"\b(1[89]\d\d|20\d\d)\b", full)
        nums = re.findall(r"\d+", full)
        latin = re.findall(r"[A-Za-z]+", full)
        sents = [s.strip() for s in full.split("։") if s.strip()]
        longest = max(sents, key=len)
        log.info(f"== {name}: sentences={len(sents)} avg={sum(map(len, sents)) / len(sents):.0f} "
                 f"over150={sum(len(s) > 150 for s in sents)} years={years} numerals={len(nums)} latin={latin}")
        log.info("   " + ", ".join(f"{p.strip()}={full.count(p)}" for p in PHRASES if full.count(p)))
        log.info(f"   last beat starts: {beats[-1]['text'][:40]!r}")
        log.info(f"   longest sentence ({len(longest)}): {longest}")


if __name__ == "__main__":
    main()
