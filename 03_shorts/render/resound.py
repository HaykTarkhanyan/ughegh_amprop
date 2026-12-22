"""New sound under a finished picture of a studio Short: renders only the audio (no 3D, on the laptop), puts it under the
MP4's video stream, checks that the picture is untouched and that the sound does not clip.

Usage (from 03_shorts/render/):  python resound.py <Id> <in.mp4> <out.mp4>
Runtime: about 1-2 min for a 75 s Short. Run `python sync_short.py <short>` first if the narration changed.
"""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
from runlog import setup  # noqa: E402

log = setup("resound")


def run(*a: str) -> subprocess.CompletedProcess:
    r = subprocess.run(a, cwd=HERE, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise RuntimeError(f"{' '.join(a[:4])} failed: {(r.stdout + r.stderr)[-900:]}")
    return r


def picture(f: Path) -> str:
    return hashlib.md5(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-map", "0:v", "-c", "copy", "-f", "h264", "-"], capture_output=True, check=True).stdout).hexdigest()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id")
    ap.add_argument("src", type=Path)
    ap.add_argument("dst", type=Path)
    a = ap.parse_args()
    t0 = time.time()
    with tempfile.TemporaryDirectory() as d:
        props, wav = Path(d) / "props.json", Path(d) / "sound.wav"
        props.write_text(json.dumps({"audioOnly": True}), encoding="utf-8")
        run(shutil.which("npx") or "npx", "remotion", "render", "src/studio_index.tsx", a.id, str(wav), "--codec=wav", "--config=remotion.audio.config.ts", f"--props={props}", "--concurrency=4")
        run("ffmpeg", "-v", "error", "-y", "-i", str(a.src.resolve()), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", str(a.dst.resolve()))
    if picture(a.src) != picture(a.dst):
        raise RuntimeError("the picture changed")
    e = run("ffmpeg", "-hide_banner", "-nostats", "-i", str(a.dst.resolve()), "-af", "ebur128=peak=true", "-vn", "-f", "null", "-").stderr
    e = e[e.rfind("Summary:"):]
    lufs, tp = float(re.search(r"I:\s+(\S+) LUFS", e).group(1)), float(re.search(r"Peak:\s+(\S+) dBFS", e).group(1))
    log.info("%s: picture identical, %.1f LUFS, true peak %.1f dBTP, %.0f s", a.dst.name, lufs, tp, time.time() - t0)
    if tp > 0:
        raise SystemExit(f"true peak {tp} dBTP: still clips")


if __name__ == "__main__":
    main()
