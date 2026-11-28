"""Audition background music under a narration: mix each candidate track UNDER LU below the voice (one gain per
track, from its whole-track loudness) for the first DUR seconds, plus a no-music reference, as MP3s for a
comparison page (media_gallery.py). Music research: _knowledge/short_videos/music_research_2026-11-27.md.

Usage (from 03_shorts/):
    python tools/non_essential/music_mix.py <narration.wav> <music_dir> <out_dir> [--under 20] [--dur 36] [--offset 30]
--offset skips the track's slow intro. Writes <out_dir>/00_no_music.mp3, one <track>.mp3 per candidate and
mix_log.json. Runtime: about 2 s per track.
"""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402


def lufs(path: Path, seconds: float | None = None) -> float:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *(["-t", str(seconds)] if seconds else []), "-i", str(path),
                        "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8",
                       errors="replace")
    if r.returncode:
        raise RuntimeError(f"ffmpeg failed on {path}: {r.stderr[-300:]}")
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("narration", type=Path)
    ap.add_argument("music_dir", type=Path)
    ap.add_argument("out_dir", type=Path)
    ap.add_argument("--under", type=float, default=20, help="music level below the voice, in LU")
    ap.add_argument("--dur", type=float, default=36, help="excerpt length, s")
    ap.add_argument("--offset", type=float, default=30, help="where the music excerpt starts, s")
    a = ap.parse_args()
    log = setup("music_mix")
    t0 = time.time()
    a.out_dir.mkdir(parents=True, exist_ok=True)
    voice = lufs(a.narration, a.dur)
    target = voice - a.under
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-t", str(a.dur), "-i", str(a.narration),
                    "-b:a", "96k", str(a.out_dir / "00_no_music.mp3")], check=True)
    tracks = []
    for f in sorted(a.music_dir.glob("*.mp3")):
        gain = target - lufs(f)
        fc = (f"[1:a]atrim={a.offset}:{a.offset + a.dur},asetpts=PTS-STARTPTS,volume={gain:.1f}dB,"
              f"afade=t=out:st={a.dur - 2}:d=2[m];[0:a]atrim=0:{a.dur},asetpts=PTS-STARTPTS[v];"
              f"[v][m]amix=inputs=2:duration=first:normalize=0")
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(a.narration), "-i", str(f),
                        "-filter_complex", fc, "-b:a", "96k", str(a.out_dir / f"{f.stem}.mp3")], check=True)
        tracks.append({"track": f.stem, "gain_db": round(gain, 1)})
        log.info(f"{f.stem}: gain {gain:+.1f} dB")
    (a.out_dir / "mix_log.json").write_text(json.dumps({"voice_lufs": voice, "target_lufs": target, "tracks": tracks},
                                                       indent=1), encoding="utf-8")
    log.info(f"{len(tracks)} tracks mixed into {a.out_dir}, {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
