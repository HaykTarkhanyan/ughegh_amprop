"""Run a command while holding the one render lock, so two renders (Manim or Remotion) never run at the same time on
this 16 GB laptop, even when two agents work on Shorts in parallel.

Usage (any folder; standard library only):
  python <path>/manim/lock.py <label> -- <command> [args ...]
  python ../manim/lock.py monty-preview -- uv run manim --disable_caching -o monty_hall_preview scenes/monty_hall.py MontyHall
The command's output passes through unchanged and its exit code is returned. While another render holds the lock this
waits (a line every 60 s says who holds it). A lock left by a process that no longer runs is removed.
Runtime: the command's own, plus the wait.

Render box (DECISIONS #47): while the file manim/.rbox exists (the GCE render box is up), a Manim render
(`uv run manim ... scenes/<short>.py <Class>`) is sent to the box by remote/remote_render.py instead of running here,
without taking the local lock (the box renders several at once). SHORTS_CUES_ONLY=1 runs, SHORTS_REMOTE=0, and
every other command (Remotion, timelines) stay local and take the lock as before.
"""
import ctypes
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOCK = HERE / f".{os.environ.get('LOCK_NAME', 'render')}.lock"  # LOCK_NAME=types: a second queue, for type checks (1 GB of RAM each)
RBOX = HERE / ".rbox"
GCLOUD = r"C:\Users\hayk_\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
GONE = {"STOPPING", "STOPPED", "TERMINATED", "SUSPENDING", "SUSPENDED"}


def box_running() -> bool:
    """True while the render box VM runs. A stopped or deleted box (idle shutdown, 6 h limit) removes manim/.rbox
    with a message, so renders go back to the laptop instead of waiting on a queue nobody serves; any other gcloud
    error stops the render."""
    box = json.loads(RBOX.read_text(encoding="utf-8"))
    r = subprocess.run([GCLOUD, "compute", "instances", "describe", box["vm"], "--zone", box["zone"],
                        "--format=value(status)"], capture_output=True, text=True)
    status = r.stdout.strip()
    if r.returncode == 0 and status == "RUNNING":
        return True
    if (r.returncode == 0 and status in GONE) or "was not found" in r.stderr:
        print(f"[lock] render box {box['vm']} is {status or 'deleted'}: removed manim/.rbox, rendering on the laptop "
              f"(start a new box to render remotely again)", flush=True)
        RBOX.unlink(missing_ok=True)
        return False
    raise SystemExit(f"[lock] could not check the render box {box['vm']}: status {status!r}, {r.stderr.strip()[-300:]}")


def remote_manim_args(cmd: list[str]) -> list[str] | None:
    """The manim arguments when this command should go to the render box, else None."""
    if not RBOX.exists() or os.environ.get("SHORTS_REMOTE", "1") == "0" or os.environ.get("SHORTS_CUES_ONLY") == "1":
        return None
    if "manim" not in cmd or not any(a.endswith(".py") and "scenes" in a.replace("\\", "/") for a in cmd):
        return None
    if not box_running():
        return None
    return cmd[cmd.index("manim") + 1:]


def alive(pid: int) -> bool:
    # os.kill(pid, 0) would terminate the process on Windows. Until 2026-12-24 this asked tasklist: half a second of CPU for every waiter, every three seconds
    k = ctypes.windll.kernel32
    h = k.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return False
    code = ctypes.c_ulong()
    ok = k.GetExitCodeProcess(h, ctypes.byref(code))
    k.CloseHandle(h)
    return bool(ok) and code.value == 259  # STILL_ACTIVE


def first_in_line(me: Path) -> bool:
    """Tickets are files `<rank>_<time>_<pid>` in a folder beside the lock: the smallest name of a living process goes next (RANK=0..9, default 5)."""
    for f in sorted(me.parent.glob("*_*_*")):
        if f == me:
            return True
        if alive(int(f.name.rsplit("_", 1)[1])):
            return False
        f.unlink(missing_ok=True)
    return True


def release(pid: str) -> bool:
    """Remove the lock, but only if this process holds it."""
    try:
        if LOCK.read_text(encoding="utf-8").split()[:1] != [pid]:
            return False
        LOCK.unlink()
        return True
    except FileNotFoundError:
        return False


def acquire(label: str) -> None:
    last_note = 0.0
    t0 = time.time()
    line = LOCK.with_suffix(".line")
    line.mkdir(exist_ok=True)
    # a piece of a draft (draft_parts.sh, 3-4 min) stands in line as if it had come six minutes earlier: drafts get on, and the looks of others get in between
    piece = re.search(r"-draft\d+$", label) is not None
    ticket = line / f"{'5' if piece else os.environ.get('RANK', '5')}_{time.time_ns() - (360 * 10**9 if piece else 0)}_{os.getpid()}"
    ticket.touch()
    while True:
        if not first_in_line(ticket):
            if time.time() - last_note > 60:
                print(f"[lock] number {sorted(x.name for x in line.iterdir()).index(ticket.name) + 1} in line", flush=True)
                last_note = time.time()
            time.sleep(1.5)
            continue
        try:
            fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            os.write(fd, f"{os.getpid()} {label} {time.strftime('%H:%M:%S')}".encode())
            os.close(fd)
            ticket.unlink(missing_ok=True)
            if time.time() - t0 > 1:
                print(f"[lock] got it after {time.time() - t0:.0f} s", flush=True)
            return
        except (FileExistsError, PermissionError):
            # PermissionError: on Windows the lock file can be in use or pending deletion for a moment while another
            # process writes or removes it (a timeline build crashed on this on 2026-12-07); just try again
            try:
                holder = LOCK.read_text(encoding="utf-8").split()
            except (FileNotFoundError, PermissionError):
                time.sleep(0.5)
                continue
            if holder and holder[0].isdigit() and not alive(int(holder[0])):
                # another waiter may have cleared this lock and taken a new one meanwhile, so
                # remove it only if it is still the same (two renders ran at once on 2026-12-23)
                if release(holder[0]):
                    print(f"[lock] removed a stale lock: {' '.join(holder)}", flush=True)
                continue
            if time.time() - last_note > 60:
                print(f"[lock] waiting for: {' '.join(holder)}", flush=True)
                last_note = time.time()
            time.sleep(3)


def cloud_look(label: str, cmd: list[str]) -> int | None:
    """Pictures of a studio Short (look_local.sh) are drawn on the cloud box while render/cloud/.nbox exists (DECISIONS #83): the laptop stays cool and nobody waits in line.
    None = not such a job, no box, or the box gave no answer in 75 minutes: then the laptop does it as before."""
    render = HERE.parent / "render"
    # The laptop's graphics chip draws a picture in about 1 s at low load, the box (no such chip) in 14 s: so the box only takes what would have to wait here behind more than six others (six looks here take about 10 minutes, one look there takes 10).
    # look_local.sh asks twice, first for the types, then for the pictures: the first answer decides for both.
    where = HERE / f".cloud-{label.rsplit('-', 1)[0]}"
    if label.endswith("-types"):
        waiting = [f for f in (HERE / ".render.line").glob("*_*_*") if alive(int(f.name.rsplit("_", 1)[1]))]
        where.unlink(missing_ok=True)
        if len(waiting) > 6 and os.environ.get("SHORTS_REMOTE") != "0" and (render / "cloud" / ".nbox").exists():
            where.touch()
    if label.endswith(("-types", "-look")) and not where.exists():
        return None
    if label.endswith("-types"):
        return 0  # look_local.sh checks the types before it draws; on the box that is the first line of the same job (types.sh alone has the label -tsc and stays here)
    m = re.search(r"node stills3\.mjs (.*?) --out (\S+) --entry src/one_\w+\.tsx (.+?) 2>&1", cmd[-1]) if label.endswith("-look") else None
    if m is None or os.environ.get("SHORTS_REMOTE") == "0" or not (render / "cloud" / ".nbox").exists():
        return None
    sys.path.insert(0, str(render / "cloud"))
    import nbox
    out, nbox.TIMEOUT_S = render / m[2], 75 * 60  # the wait in the box's own line counts too
    types = (out / "log.txt").read_text(encoding="utf-8", errors="replace") if (out / "log.txt").exists() else ""  # look_local.sh has put the type errors there
    if (out / "sheet.jpg").exists():
        (out / "sheet.jpg").replace(out / "sheet_before.jpg")
    line = f"npx tsc --noEmit -p tsconfig.one.json | head -20; node stills3.mjs {m[1].replace('--gl angle', '--gl swangle')} --out res --entry src/one.tsx {m[3]} 2>&1 | grep -v -e Clock -e swiftshader -e three.core; exit ${{PIPESTATUS[0]}}"
    print(f"[lock] {label}: drawn on the cloud box", flush=True)
    try:
        rc = nbox.run(label.removesuffix("-look"), out, ["bash", "-c", line])
    except Exception as e:  # said aloud and done here instead: a look must not get lost because the box is gone
        print(f"[lock] ERROR {label}: the cloud box failed ({e}); the laptop draws it", flush=True)
        return None
    (out / "log.txt").write_text(types + (out / "log.txt").read_text(encoding="utf-8", errors="replace"), encoding="utf-8")
    return rc


MIN_FREE_GB = 7.0  # Aik, 2026-12-24: "make sure that storage doesnt get full" (12); 2026-12-28: "u can go down to 10gb i allow it"; 2026-12-29: "make it 7 gb (instead of 10)"


def enough_disk(label: str) -> None:
    """No render starts on a disk that is nearly full: a draft needs up to 0.5 GB, a bundle of the whole public/ 0.7 GB."""
    free = shutil.disk_usage(HERE).free / 1e9
    if free < MIN_FREE_GB:
        raise SystemExit(f"[lock] ERROR {label}: only {free:.1f} GB of disk space free, a render needs {MIN_FREE_GB:.0f}. Nothing was rendered. Tell the main session; do not delete anything yourself.")


def main() -> int:
    if "--" not in sys.argv or sys.argv.index("--") != 2:
        raise SystemExit(__doc__)
    label, cmd = sys.argv[1], sys.argv[3:]
    if not cmd:
        raise SystemExit("no command after --")
    remote = remote_manim_args(cmd)
    if remote is not None:
        print(f"[lock] {label}: render box is up, rendering there (no local lock)", flush=True)
        return subprocess.run([sys.executable, str(HERE / "remote" / "remote_render.py"), *remote]).returncode
    rc = cloud_look(label, cmd)
    if rc is not None:
        return rc
    exe = shutil.which(cmd[0])
    if exe is None:
        raise SystemExit(f"command not found: {cmd[0]}")
    if label.endswith("-sound"):  # the sound of a draft needs no graphics chip: it stands in the line of the type checks
        global LOCK
        LOCK = HERE / ".types.lock"
    acquire(label)
    try:
        enough_disk(label)
        if re.search(r"-(draft\d*|sound)$", label):
            # draft_parts.sh starts this with low priority, for the wait. The render itself gets the normal one: when other programs fill the processor, a low one leaves it half a frame a
            # second instead of 3 (2026-12-24), and it needs only about 16% of the PC
            k = ctypes.windll.kernel32
            k.GetCurrentProcess.restype = ctypes.c_void_p
            k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()), 0x20)
        return subprocess.run([exe, *cmd[1:]]).returncode
    finally:
        release(str(os.getpid()))


if __name__ == "__main__":
    sys.exit(main())
