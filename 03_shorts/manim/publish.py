"""Copy a rendered Manim picture into the Remotion project as render/public/<short>/manim.mp4 (DECISIONS #42).

Checks first that the video is 9:16 and as long as the composition (the timeline's last word + 0.6 s + the 3.8 s end
card, as kit.tsx endCardTiming computes it), so captions and picture cannot drift apart. A 540x960 preview is fine
for half-resolution review drafts; the final render needs the 1080x1920 file.

It also hands the scene's sound cues (<short>/build/manim_sfx.json, written by every full Manim run, or quickly with
SHORTS_CUES_ONLY=1) to Remotion: render/src/data/manim_sfx.json holds every Manim Short's cues, keyed by short. A scene
drawn on a dark background (backgrounds.py, e.g. chalk) also gets its caption look into render/src/data/manim_looks.json.

All-Manim Shorts (ALL_MANIM, DECISIONS #64; the cue file of the last full run says "all_manim": true): the render is
already the whole Short, so nothing goes to Remotion. The preview becomes the next review draft,
render/out/drafts/<short>/<Id>_v<N>_draft.mp4, and the final becomes render/out/final/<Id>_final.mp4 (what
<short>/publish.json "video" names), after the same size and length checks plus a sound check: an audio stream, its
loudness and true peak logged, a true peak above 0 dBTP refused (the mix clipped).

Usage (from 03_shorts/manim/):
  uv run python publish.py simpson --preview     media/videos/simpson/960p30/simpson_preview.mp4
  uv run python publish.py simpson               media/videos/simpson/1920p30/simpson.mp4
  uv run python publish.py simpson --cues        only the sound cues
  uv run python publish.py decoy_popcorn --preview --id Decoy   all-Manim: draft named Decoy_v<N>_draft.mp4
Runtime: under 2 s (an all-Manim final: about 5 s more for the loudness measurement).
"""
import argparse
import json
import logging
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHORTS = HERE.parent
REPO = SHORTS.parent
(REPO / "logs").mkdir(exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    handlers=[logging.StreamHandler(sys.stdout),
                              logging.FileHandler(REPO / "logs" / "manim_publish.log", encoding="utf-8")])
log = logging.getLogger("manim_publish")


def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True)
    j = json.loads(out.stdout)
    st = j["streams"][0]
    return {"w": st["width"], "h": st["height"], "fps": st["r_frame_rate"], "dur": float(j["format"]["duration"])}


def has_audio(path: Path) -> bool:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True)
    return bool(out.stdout.strip())


def loudness(path: Path) -> tuple[float, float]:
    """Integrated loudness (LUFS) and true peak (dBTP) of the file's sound, EBU R128 via ffmpeg."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"ffmpeg could not measure {path}: {r.stderr[-400:]}")
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    tp = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", r.stderr)
    if not i or not tp:
        raise SystemExit(f"no loudness summary from ffmpeg for {path}")
    return float(i[-1]), float(tp[-1])


DRAFT = re.compile(r"(?P<id>[A-Za-z0-9]+)_v(?P<n>\d+)(?:_[a-z0-9_]+)?_draft\.mp4")  # MamaWords_v2_voiced_draft.mp4 too


def draft_id(short: str, names: list[str]) -> str:
    """The id in a Short's file names: the one its drafts already use (decoy_popcorn -> Decoy), else CamelCase."""
    ids = {m["id"] for n in names if (m := DRAFT.fullmatch(n))}
    if len(ids) > 1:
        raise SystemExit(f"{short} has drafts under several ids {sorted(ids)}: pass --id")
    return ids.pop() if ids else "".join(p.capitalize() for p in short.split("_"))


def next_version(comp: str, names: list[str]) -> int:
    return max((int(m["n"]) for n in names if (m := DRAFT.fullmatch(n)) and m["id"] == comp), default=0) + 1


def publish_whole(short: str, src: Path, preview: bool, comp: str | None = None) -> None:
    """An all-Manim render is the Short itself: the next review draft, or the final. comp: the file names' id
    (default: draft_id)."""
    if not has_audio(src):
        raise SystemExit(f"{src.name} has no sound: an all-Manim Short needs its mix (render without SHORTS_AUDIO=0)")
    out = SHORTS / "render" / "out"
    folder = out / "drafts" / short
    folder.mkdir(parents=True, exist_ok=True)
    names = [f.name for f in folder.glob("*.mp4")]
    comp = comp or draft_id(short, names)
    if preview:
        dst = folder / f"{comp}_v{next_version(comp, names)}_draft.mp4"
    else:
        lufs, tp = loudness(src)
        log.info("sound of %s: %.1f LUFS integrated, true peak %.1f dBTP", src.name, lufs, tp)
        if tp > 0.0:
            raise SystemExit(f"true peak {tp} dBTP: the mix clips; lower the cue that lands on a loud word")
        dst = out / "final" / f"{comp}_final.mp4"
        dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
    log.info("all-Manim %s -> %s", "draft" if preview else "final", dst)


def publish_cues(short: str) -> None:
    src = SHORTS / short / "build" / "manim_sfx.json"
    if not src.exists():
        raise SystemExit(f"no cues at {src}: run the scene once in full (or with SHORTS_CUES_ONLY=1)")
    cues = json.loads(src.read_text(encoding="utf-8"))
    tl = json.loads((SHORTS / short / "build" / "timeline.json").read_text(encoding="utf-8"))
    total = tl["beats"][-1]["words"][-1]["end"] + 0.6 + 3.8
    if abs(cues["total"] - total) > 0.01:
        raise SystemExit(f"cues were made for a {cues['total']} s timeline, now {total:.3f} s: run the scene again")
    dst = SHORTS / "render" / "src" / "data" / "manim_sfx.json"
    allc = json.loads(dst.read_text(encoding="utf-8")) if dst.exists() else {}
    allc[short] = cues["cues"]
    dst.write_text(json.dumps(dict(sorted(allc.items())), indent=1) + chr(10), encoding="utf-8")
    log.info("%d sound cues for %s -> %s", len(cues["cues"]), short, dst)
    # The caption and end-card look: "paper" unless the scene was drawn on a dark background (backgrounds.py look);
    # data/manim_looks.json lists only the Shorts that need another look (ManimShort.tsx reads it).
    look = cues.get("look", "paper")
    looks_path = SHORTS / "render" / "src" / "data" / "manim_looks.json"
    looks = json.loads(looks_path.read_text(encoding="utf-8")) if looks_path.exists() else {}
    if look == "paper":
        looks.pop(short, None)
    else:
        looks[short] = look
    looks_path.write_text(json.dumps(dict(sorted(looks.items())), indent=1) + chr(10), encoding="utf-8")
    log.info("look for %s: %s (background %s)", short, look, cues.get("background", "flat"))


def main():
    t0 = time.time()
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("--preview", action="store_true", help="publish the 540x960 preview instead of the final")
    ap.add_argument("--cues", action="store_true", help="only hand over the sound cues, no video")
    ap.add_argument("--id", help="all-Manim: the draft and final file names' id (default: the one its drafts use, else CamelCase)")
    args = ap.parse_args()
    cue_file = SHORTS / args.short / "build" / "manim_sfx.json"
    whole = cue_file.exists() and json.loads(cue_file.read_text(encoding="utf-8")).get("all_manim", False)
    if whole and args.cues:
        raise SystemExit(f"{args.short} is all-Manim (its cue file says so): its cues are in the render, not in Remotion")
    if not whole:
        publish_cues(args.short)
    if args.cues:
        return
    folder, name = ("960p30", f"{args.short}_preview.mp4") if args.preview else ("1920p30", f"{args.short}.mp4")
    src = HERE / "media" / "videos" / args.short / folder / name
    if not src.exists():
        raise SystemExit(f"no render at {src}; render it first (see the scene file's docstring)")
    tl = json.loads((SHORTS / args.short / "build" / "timeline.json").read_text(encoding="utf-8"))
    total = tl["beats"][-1]["words"][-1]["end"] + 0.6 + 3.8
    v = probe(src)
    log.info("%s: %dx%d, %s fps, %.3f s (composition %.3f s)", src.name, v["w"], v["h"], v["fps"], v["dur"], total)
    if v["w"] * 16 != v["h"] * 9:
        raise SystemExit(f"not 9:16: {v['w']}x{v['h']}")
    if not args.preview and v["w"] != 1080:
        raise SystemExit(f"a final picture must be 1080 wide, got {v['w']}")
    if abs(v["dur"] - total) > 0.1:
        raise SystemExit(f"length {v['dur']:.3f} s differs from the composition's {total:.3f} s by more than 0.1 s: "
                         "the timeline changed after the render, render again")
    if whole:
        publish_whole(args.short, src, args.preview, args.id)
        log.info("done in %.1f s", time.time() - t0)
        return
    dst = SHORTS / "render" / "public" / args.short / "manim.mp4"
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
    log.info("copied to %s in %.1f s", dst, time.time() - t0)


if __name__ == "__main__":
    main()
