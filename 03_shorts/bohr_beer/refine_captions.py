"""Episode-only post-build caption grouping; run before render/sync_short.py.

Combine two rapid pairs at a measured fitting font size. Audio, words and their times
are untouched. Shared tooling intentionally remains unchanged.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
import build_timeline as bt


def main():
    path = HERE / "build/timeline.json"
    tl = json.loads(path.read_text(encoding="utf-8"))
    bt.use_profile("portrait")
    adjustments = []
    for key, first, second in [
        ("retelling", "Գուցե հենց այս", "հիշվող պատկերն է"),
        ("yerevan", "կարող ես մի", "պահ կանգ առնել։"),
    ]:
        beat = next(b for b in tl["beats"] if b["key"] == key)
        pages = beat["pages"]
        combined = first + " " + second
        if any(p["text"] == combined for p in pages):
            continue
        i = next(i for i, p in enumerate(pages) if p["text"] == first)
        assert pages[i + 1]["text"] == second
        a, b = pages[i:i + 2]
        words = a["words"] + b["words"]
        size = bt.page_size(words)
        assert bt.fits(words, size)
        pages[i:i + 2] = [{"text": combined, "start": a["start"], "end": b["end"],
                          "words": words, "size": size}]
        adjustments.append({"beat": key, "text": combined, "size": size,
                            "measured_lines": bt.n_lines(words, size),
                            "seconds": round(b["end"] - a["start"], 3)})
    # Recalculate actual display durations, including the shared caption component's hold.
    all_pages = [p for beat in tl["beats"] for p in beat["pages"]]
    short = []
    for i, p in enumerate(all_pages):
        end = min(all_pages[i + 1]["start"], p["end"] + .5) if i + 1 < len(all_pages) else tl["duration"] + .9
        if end - p["start"] < .6:
            short.append({"text": p["text"], "shown_s": round(end - p["start"], 3)})
    assert not short, short
    tl["warnings"]["short_pages"] = short
    tl["caption_refinement"] = "bohr_beer/refine_captions.py: measured two-line grouping; word times unchanged"
    path.write_text(json.dumps(tl, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if adjustments:
        (HERE / "build/caption_adjustments.json").write_text(json.dumps(adjustments, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"BohrBeer captions: {len(adjustments)} pairs combined, {len(all_pages)} pages, 0 under 0.6 s; word times unchanged")


if __name__ == "__main__":
    main()
