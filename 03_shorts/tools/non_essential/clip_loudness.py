"""Integrated loudness and sample peak of every narration clip of each short (ffmpeg ebur128), to see the spread
between beats before and after levelling (build_timeline levels to TARGET_LUFS, DECISIONS #29).

Usage (from 03_shorts/): python tools/non_essential/clip_loudness.py <short> [<short> ...]
Reads <short>/audio/manifest.json. Runtime: about 0.3 s per clip.
"""
import json
import re
import subprocess
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402


def measure(path: Path) -> tuple[float, float]:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=sample", "-f", "null",
                        "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise RuntimeError(f"ffmpeg failed on {path}: {r.stderr[-300:]}")
    return (float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1]),
            float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)[-1]))


def main() -> None:
    names = sys.argv[1:]
    if not names:
        raise SystemExit(__doc__)
    log = setup("clip_loudness")
    t0 = time.time()
    for name in names:
        audio = SHORTS / name / "audio"
        manifest = json.loads((audio / "manifest.json").read_text(encoding="utf-8"))
        vals = {key: measure(audio / m["file"]) for key, m in manifest["beats"].items()}
        lo, hi = min(v[0] for v in vals.values()), max(v[0] for v in vals.values())
        log.info(f"{name:22s} {len(vals):2d} clips  loudness {lo:6.1f} .. {hi:6.1f} LUFS (spread {hi - lo:4.1f})  "
                 f"max peak {max(v[1] for v in vals.values()):5.1f} dBFS")
    log.info(f"done in {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
