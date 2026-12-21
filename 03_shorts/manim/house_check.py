"""Catch what Aik keeps having to say in reviews, before the review (DECISIONS #74). On 11 Dec the open comments of four
Shorts said the same things: pauses too long, sources not in the current card style, things under the platforms' buttons.

Script   a pause longer than MAX_PAUSE_S.
Scene    not all-Manim, not on the shared layout, sources as grey text instead of the source card, too many or too few
         sound cues, cues that started late (from the scene's last run, <short>/build/manim_sfx.json).
Video    (with --video) drawings under the platforms' buttons; drawings in the gap above the captions, so probably
         running into them; for a scene on the shared layout also drawings outside its margins and beats off centre.
         Frames are compared with the scene's own background picture, two a second.

Findings are things to look at, not proof of a mistake: a camera push-in or a floor line may cross a margin on purpose.
The exit code is 0 either way; --strict makes it 1 when there are findings.

Usage (from 03_shorts/):
    python manim/house_check.py <short>                      script and scene, under 1 s
    python manim/house_check.py <short> --video <mp4>        plus the picture, about 5 s for a 2-min preview
Writes <short>/build/house_check.json (what make_short.py puts on the review page).
"""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SHORTS = HERE.parent
sys.path[:0] = [str(HERE), str(SHORTS / "tools")]
import backgrounds  # noqa: E402
import layout as L  # noqa: E402
from runlog import setup  # noqa: E402

MAX_PAUSE_S = 1.5       # the longest pause in the Shorts published by 22 Dec; 2.5 s, 5 s and 7 s were called too long
CUES = (8, 17)          # AUTHORING.md says about 8-14; yawning went out with 17
LATE_S = 0.15           # AUTHORING.md: no cue later than this
FPS, W, H = 2, 270, 480  # sampled frames
K = 1080 / W            # Remotion px per sampled px
DIFF = 28               # channel difference from the background that counts as drawn (video noise stays under ~10)
MIN_PX = 6              # sampled pixels that make a hit (about 100 Remotion px of area)
BACKDROP = 0.3          # a margin or the buttons' corner filled more than this holds a backdrop (a stage, a floor), not a drawing that sticks out
MARGIN_SLACK = 12       # Remotion px a drawing may cross a margin before it is reported


def check_script(beats: list[dict]) -> list[str]:
    return [f"{b['key']}: pause of {b['pause_after']:g} s (over {MAX_PAUSE_S:g} s; keep it only if the viewer has a real task)"
            for b in beats if b.get("pause_after", 0) > MAX_PAUSE_S]


def check_scene(src: str, cues: dict | None) -> list[str]:
    out = []
    code = "\n".join(line.split("#")[0] for line in src.splitlines())
    if not re.search(r"^\s*ALL_MANIM\s*(?::\s*bool\s*)?=\s*True", code, re.M):
        out.append("not all-Manim (ALL_MANIM = True, DECISIONS #65)")
    if not house_layout(src):
        out.append("not on the shared layout (HOUSE_LAYOUT = True, DECISIONS #73)")
    if re.search(r"\bsrc_line\(", code):
        out.append("a source as grey text (src_line); the series uses the source card (src_pill)")
    if cues:
        n = len(cues["cues"])
        if not CUES[0] <= n <= CUES[1]:
            out.append(f"{n} sound cues (the series has {CUES[0]}-{CUES[1]})")
        out += [f"late by {by:.2f} s: {what}" for what, by in cues.get("late", []) if by > LATE_S]
    return out


def house_layout(src: str) -> bool:
    return bool(re.search(r"^\s*HOUSE_LAYOUT\s*=\s*True", src, re.M))


def frames(video: Path, until: float):
    """(time, H x W x 3 array) twice a second up to `until`, streamed so nothing piles up in RAM."""
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-t", f"{until:.3f}", "-i", str(video), "-vf",
                          f"fps={FPS},scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    n = 0
    while len(buf := p.stdout.read(W * H * 3)) == W * H * 3:
        yield (n + 0.5) / FPS, np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        n += 1
    if p.wait() != 0 or n == 0:
        raise SystemExit(f"ffmpeg could not read {video}")


def background(name: str) -> np.ndarray:
    from PIL import Image
    im = Image.fromarray(backgrounds.render(name, 1080, 1920)[..., :3])
    return np.asarray(im.resize((W, H), Image.BOX)).astype(np.int16)


def spans(times: list[float]) -> str:
    """Sampled times as stretches: 0:12-0:15, 0:31."""
    out, start, prev = [], None, None
    for t in [*times, None]:
        if start is not None and (t is None or t - prev > 1.01 / FPS):
            a, b = (f"{int(x // 60)}:{int(x % 60):02d}" for x in (start, prev))
            out.append(a if a == b else f"{a}-{b}")
            start = None
        if t is not None and start is None:
            start = t
        prev = t
    return ", ".join(out[:6]) + (f" and {len(out) - 6} more" if len(out) > 6 else "")


def check_video(video: Path, tl: dict, cues: dict, on_layout: bool) -> list[str]:
    bg = background(cues.get("background", "flat"))
    cap_top = cues.get("cap_top", L.OLD_CAP_TOP)
    end_card = tl["beats"][-1]["words"][-1]["end"] + 0.6
    starts = [(b["start"], b["key"]) for b in tl["beats"]]

    def px(v: float) -> int:
        return round(v / K)

    zones = {"under the platforms' buttons": (slice(px(L.BUTTONS_Y0), px(L.PIC_Y1)), slice(px(L.BUTTONS_X0), W))}
    gap = (px(L.PIC_Y1 + 12), px(cap_top - 16))
    if gap[1] - gap[0] >= 8:  # only the lower captions leave a gap to look into
        zones["between the picture and the captions, so probably running into them"] = (slice(*gap), slice(0, W))
    if on_layout:
        zones["left of the picture's margin"] = (slice(px(L.PIC_Y0), px(L.PIC_Y1)), slice(0, px(L.PIC_X0 - MARGIN_SLACK)))
        zones["right of the picture's margin"] = (slice(px(L.PIC_Y0), px(L.PIC_Y1)), slice(px(L.PIC_X1 + MARGIN_SLACK), W))
    hits: dict[str, dict[str, list[float]]] = {z: {} for z in zones}
    centres: dict[str, list[float]] = {}
    for t, f in frames(video, end_card):
        beat = [k for s, k in starts if s <= t + 1e-6][-1] if t >= starts[0][0] else starts[0][1]
        drawn = np.abs(f.astype(np.int16) - bg).max(axis=2) > DIFF
        for z, area in zones.items():
            part = drawn[area]
            if part.sum() >= MIN_PX and not ("captions" not in z and part.mean() > BACKDROP):
                hits[z].setdefault(beat, []).append(t)
        cols = np.flatnonzero(drawn[px(L.PIC_Y0):px(L.PIC_Y1)].sum(axis=0) >= 2)
        if len(cols):
            centres.setdefault(beat, []).append((cols[0] + cols[-1] + 1) / 2 * K)
    out = [f"{beat}: something drawn {z} at {spans(ts)}" for z, per in hits.items() if "margin" not in z for beat, ts in per.items()]
    out += [f"something drawn {z} at {spans(sorted(t for ts in per.values() for t in ts))}" for z, per in hits.items() if "margin" in z and per]
    if on_layout:
        for beat, c in centres.items():
            off = float(np.median(c)) - L.CX
            if abs(off) > 40:
                out.append(f"{beat}: the picture sits {abs(off):.0f} px {'left' if off < 0 else 'right'} of the centre line")
    return out


def run(short: str, video: Path | None = None) -> dict:
    d = SHORTS / short
    beats = json.loads((d / "beats.hy.json").read_text(encoding="utf-8"))
    cue_path, scene = d / "build" / "manim_sfx.json", HERE / "scenes" / f"{short}.py"
    cues = json.loads(cue_path.read_text(encoding="utf-8")) if cue_path.exists() else None
    src = scene.read_text(encoding="utf-8") if scene.exists() else ""
    found = {"script": check_script(beats), "scene": check_scene(src, cues) if src else [], "video": None}
    if video:
        if not cues:
            raise SystemExit(f"no {cue_path}: run the scene once in full first (it names the background and the captions' place)")
        tl = json.loads((d / "build" / "timeline.json").read_text(encoding="utf-8"))
        found["video"] = check_video(video, tl, cues, house_layout(src))
    return found


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    ap.add_argument("--video", type=Path, help="a full render of the scene (preview or 15 fps try)")
    ap.add_argument("--strict", action="store_true", help="exit 1 when there are findings")
    a = ap.parse_args()
    log, t0 = setup("house_check"), time.time()
    found = run(a.short, a.video)
    n = 0
    for part, items in found.items():
        for x in items or []:
            log.warning("%s, %s: %s", a.short, part, x)
            n += 1
    out = SHORTS / a.short / "build" / "house_check.json"
    if out.parent.exists():
        out.write_text(json.dumps(found, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    log.info("%s: %d thing(s) to look at%s (%.1f s)", a.short, n, "" if a.video else ", picture not checked", time.time() - t0)
    return 1 if a.strict and n else 0


if __name__ == "__main__":
    sys.exit(main())
