"""From a script to a draft on a review page, in one command (DECISIONS #74). For Shorts drawn fully in Manim.

    1 script     lint of every Armenian string, structure, pauses        stops on a lint error
    2 voice      only reports what is missing; paid clips need --voice   (--silent: no voice, a planned timeline)
    3 timeline   build_timeline.py (word times measured by the aligner), check_sync.py
    4 scene      stops with the new_scene.py command when there is none; then the cue run: late cues, a missing word
    5 preview    960p with voice and sound (--quick: 15 fps, silent, for a first look, stops after step 6)
    6 checks     house_check.py on the picture, beat_sheet.py
    7 draft      manim/publish.py: the next render/out/drafts/<short>/<Id>_v<N>_draft.mp4
    8 page       the review page, opened with html-review

A step whose result is still current is skipped, so after a failure or an edit the same command goes on from there.
The first failing step stops the run with its own exit code and the end of its output; every step's full output is in
logs/make_short/<short>/<step>.log.

Usage (from 03_shorts/):
    python tools/make_short.py <short> [--voice | --silent] [--quick] [--no-open] [--title T] [--intro TEXT] [--dry-run]
Runtime (this laptop, a 2-min Short, measured 2026-12-22): about 18 min: timeline ~2 min, preview ~15 min (6-9 for simple scenes), the rest
under 1 min; --quick 4-8 min.
Paid: nothing without --voice; with it about $0.03 for a whole narration (tts_ledger.csv has the exact cost).
"""
import argparse
import csv
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[1]
REPO = SHORTS.parent
MANIM = SHORTS / "manim"
sys.path[:0] = [str(SHORTS / "tools"), str(MANIM)]
import lang  # noqa: E402
from runlog import setup  # noqa: E402
from validate_episode import check_audio, check_script, check_timeline, sha256  # noqa: E402

USD_PER_CHAR = 2.01 / 123_214  # the whole TTS ledger, 25 Nov - 12 Dec 2026 (DECISIONS #66); the price doubled on 1 January 2027, the batch halves it again (#112)
SHARED = ("paper", "backgrounds", "brain_kit", "characters", "props", "overlay", "layout", "shirt_logo", "live")


class Stop(Exception):
    """The run cannot go on; the message says what to do."""


class Runner:
    def __init__(self, short: str, log, dry: bool):
        self.short, self.log, self.dry, self.t0 = short, log, dry, time.time()
        self.logs = REPO / "logs" / "make_short" / short
        self.logs.mkdir(parents=True, exist_ok=True)

    def say(self, msg: str) -> None:
        self.log.info("[%4.0f s] %s", time.time() - self.t0, msg)

    def run(self, step: str, cmd: list, cwd: Path = SHORTS, env: dict | None = None, eta: str = "") -> str:
        """Run one command to the end, its output in the step's log. The command's own exit code decides."""
        cmd = [str(c) for c in cmd]
        if self.dry:
            self.say(f"{step}: would run {' '.join(cmd)}")
            return ""
        self.say(f"{step}{f' (about {eta})' if eta else ''}")
        path, t = self.logs / f"{step.replace(' ', '_')}.log", time.time()
        with path.open("w", encoding="utf-8") as fh:
            code = subprocess.run(cmd, cwd=cwd, stdin=subprocess.DEVNULL, stdout=fh, stderr=subprocess.STDOUT,
                                  env={**os.environ, "PYTHONUTF8": "1", **(env or {})}).returncode
        text = path.read_text(encoding="utf-8", errors="replace")
        if code != 0:
            tail = "\n".join(text.strip().splitlines()[-15:])
            raise Stop(f"{step} failed with exit code {code}. The end of {path}:\n{tail}")
        self.say(f"{step}: done in {time.time() - t:.0f} s")
        return text


def missing_clips(short: Path, beats: list) -> list[dict]:
    """The beats whose clip is missing, silent or made for other text."""
    bad = check_audio(short, beats)
    if any("manifest.json is missing" in e for e in bad):
        return beats
    return [b for b in beats if any(e.startswith(f"{b['key']}: ") for e in bad)]


def timeline_current(short: Path, beats: list, silent: bool) -> bool:
    path = short / "build" / "timeline.json"
    if not path.exists() or check_timeline(short, beats):
        return False
    tl = json.loads(path.read_text(encoding="utf-8"))
    build, wav = tl["build"], short / "build" / "narration.wav"
    if not wav.exists():
        return False
    if silent:
        return tl.get("narrator") == "planned"
    return (tl.get("narrator") != "planned" and "aligned" in build and build.get("audio_sha") == sha256(wav)
            and build.get("manifest_sha") == sha256(short / "audio" / "manifest.json"))


def scene_class(scene: Path) -> str:
    src = scene.read_text(encoding="utf-8")
    names = re.findall(r"^class (\w+)\((?:KitScene|ShortScene)\):", src, re.M)
    if len(names) != 1:
        raise Stop(f"{scene.name}: expected one KitScene class, found {names}")
    if not re.search(r"^\s*ALL_MANIM\s*(?::\s*bool\s*)?=\s*True", src, re.M):
        raise Stop(f"{scene.name} is not all-Manim: its captions and end card still come from Remotion. Set ALL_MANIM = "
                   "True on the class (DECISIONS #64, #65) and look at the first draft closely, or use the older steps in manim/README.md")
    return names[0]


def render_current(video: Path, short: Path, scene: Path) -> bool:
    """The video is newer than everything it is drawn from, so a failed render can never pass off an old file."""
    if not video.exists():
        return False
    sources = [scene, short / "build" / "timeline.json", short / "build" / "narration.wav",
               *(MANIM / f"{m}.py" for m in SHARED), *(p for p in (short / "assets").rglob("*") if p.is_file())]
    return video.stat().st_mtime > max(p.stat().st_mtime for p in sources if p.exists())


def ledger_total() -> float:
    with (SHORTS / "tts_ledger.csv").open(encoding="utf-8", newline="") as fh:
        return sum(float(r["usd_est"]) for r in csv.DictReader(fh))


def newest_draft(folder: Path) -> Path | None:
    return max(folder.glob("*_draft.mp4"), key=lambda p: p.stat().st_mtime, default=None)


def make(a, r: Runner) -> None:
    short, py = SHORTS / a.short, sys.executable
    beats, errs = check_script(short)
    if errs:
        raise Stop("; ".join(errs))

    # 1 script
    r.run("1 script", [py, "tools/non_essential/check_scripts.py", a.short])
    from house_check import check_script as pauses
    for w in pauses(beats):
        r.log.warning("script: %s", w)

    # 2 voice
    todo = [] if a.silent else missing_clips(short, beats)
    if todo:
        chars = sum(len(b["text"]) for b in todo)
        what = f"{len(todo)} of {len(beats)} clips missing or outdated ({', '.join(b['key'] for b in todo)}), {chars} characters, about ${chars * USD_PER_CHAR:.3f}"
        if not a.voice:
            raise Stop(f"2 voice: {what}. Run again with --voice to pay for them, or with --silent for a draft without a voice")
        before = ledger_total()
        r.say(f"2 voice: {what}")
        r.run("2 voice", [py, "tools/tts_gemini.py", "--key-name", "GEMINI_API_KEY", "beats", str(lang.beats_path(SHORTS / a.short).relative_to(SHORTS)), f"{a.short}/audio"])
        r.say(f"2 voice: spent ${ledger_total() - before:.3f}")
    else:
        r.say("2 voice: " + ("none, silent draft" if a.silent else "all clips current"))

    # 3 timeline
    if timeline_current(short, beats, a.silent):
        r.say("3 timeline: current")
    elif a.silent:
        r.run("3 timeline", [py, "tools/plan_timeline.py", a.short, "--manim"])
    else:
        r.run("3 timeline", [py, MANIM / "lock.py", f"{a.short}-timeline", "--", "python", "tools/build_timeline.py", a.short], eta="2 min")
        r.run("3 sync", [py, "tools/check_sync.py", a.short])

    # 4 scene
    scene = MANIM / "scenes" / f"{a.short}.py"
    if not scene.exists():
        raise Stop(f"4 scene: none yet. From manim/: uv run python new_scene.py {a.short} [--bg <preset>], draw it, then run this again")
    cls = scene_class(scene)
    manim = ["uv", "run", "--quiet", "manim", "--disable_caching", "--progress_bar", "none"]
    r.run("4 cues", [*manim, f"scenes/{a.short}.py", cls], cwd=MANIM, env={"SHORTS_CUES_ONLY": "1"})

    # 5 preview
    folder, stem, env = ("960p15", "try", {"SHORTS_FPS": "15", "SHORTS_AUDIO": "0"}) if a.quick else ("960p30", "preview", {})
    video = MANIM / "media" / "videos" / a.short / folder / f"{a.short}_{stem}.mp4"
    if render_current(video, short, scene):
        r.say(f"5 preview: current ({video.name})")
    else:
        r.run("5 preview", [py, "-u", "lock.py", f"{a.short}-{stem}", "--", *manim, "-o", f"{a.short}_{stem}", f"scenes/{a.short}.py", cls],
              cwd=MANIM, env=env, eta="4-8 min" if a.quick else "6-15 min")
        if not r.dry and not render_current(video, short, scene):
            raise Stop(f"5 preview: manim finished but {video} is missing or older than its sources")
    if r.dry:
        return

    # 6 checks
    r.run("6 beat sheet", [py, "beat_sheet.py", a.short, video], cwd=MANIM)
    from house_check import run as house
    found = house(a.short, video)
    (short / "build" / "house_check.json").write_text(json.dumps(found, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    flags = [x for part in found.values() for x in part or []]
    for x in flags:
        r.log.warning("check: %s", x)
    r.say(f"6 checks: {len(flags)} thing(s) to look at; frame sheets in render/out/drafts/{a.short}/sheets/")
    if a.quick:
        r.say(f"quick look done: {video}")
        return

    # 7 draft
    drafts = SHORTS / "render" / "out" / "drafts" / a.short
    draft = newest_draft(drafts)
    if draft and sha256(draft) == sha256(video):
        r.say(f"7 draft: {draft.name} is this render already")
    else:
        r.run("7 draft", ["uv", "run", "--quiet", "python", "publish.py", a.short, "--preview"], cwd=MANIM)
        draft = newest_draft(drafts)

    # 8 page
    v = re.search(r"_v(\d+)", draft.name)[1]
    title = a.title or f"{a.short.replace('_', ' ').capitalize()}, v{v}"
    kind = "Silent draft: planned timing, no voice yet." if a.silent else "Draft with voice, captions and sound."
    intro = a.intro or f"{kind} Half resolution. Automatic checks: {'; '.join(flags) if flags else 'nothing found'}."
    r.run("8 page", [py, "tools/non_essential/review_draft.py", a.short, draft.name, f"review_{a.short}_v{v}", title, intro,
                     *(["--no-open"] if a.no_open else [])])
    r.say(f"done: {draft.relative_to(SHORTS)}")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("short")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--voice", action="store_true", help="pay for missing or outdated clips (about $0.03 for a whole Short)")
    g.add_argument("--silent", action="store_true", help="a draft without a voice, on a planned timeline")
    ap.add_argument("--quick", action="store_true", help="15 fps without sound; stops after the checks")
    ap.add_argument("--no-open", action="store_true", help="write the review page but do not open it")
    ap.add_argument("--title", help="review page title (default: the short and the version)")
    ap.add_argument("--intro", help="review page intro (default: what the draft is and what the checks found)")
    ap.add_argument("--dry-run", action="store_true", help="say what would run; only the free local checks look at files")
    a = ap.parse_args()
    lang.lang_of(SHORTS / a.short)  # stops when there is no script
    log = setup("make_short")
    r = Runner(a.short, log, a.dry_run)
    try:
        make(a, r)
    except Stop as e:
        log.error("[%4.0f s] %s", time.time() - r.t0, e)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
