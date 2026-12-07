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
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOCK = HERE / ".render.lock"
RBOX = HERE / ".rbox"


def remote_manim_args(cmd: list[str]) -> list[str] | None:
    """The manim arguments when this command should go to the render box, else None."""
    if not RBOX.exists() or os.environ.get("SHORTS_REMOTE", "1") == "0" or os.environ.get("SHORTS_CUES_ONLY") == "1":
        return None
    if "manim" not in cmd or not any(a.endswith(".py") and "scenes" in a.replace("\\", "/") for a in cmd):
        return None
    return cmd[cmd.index("manim") + 1:]


def alive(pid: int) -> bool:
    # os.kill(pid, 0) would terminate the process on Windows, so ask tasklist instead
    out = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/NH"], capture_output=True, text=True).stdout
    return str(pid) in out


def acquire(label: str) -> None:
    last_note = 0.0
    t0 = time.time()
    while True:
        try:
            fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            os.write(fd, f"{os.getpid()} {label} {time.strftime('%H:%M:%S')}".encode())
            os.close(fd)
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
                print(f"[lock] removing a stale lock: {' '.join(holder)}", flush=True)
                LOCK.unlink(missing_ok=True)
                continue
            if time.time() - last_note > 60:
                print(f"[lock] waiting for: {' '.join(holder)}", flush=True)
                last_note = time.time()
            time.sleep(3)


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
    exe = shutil.which(cmd[0])
    if exe is None:
        raise SystemExit(f"command not found: {cmd[0]}")
    acquire(label)
    try:
        return subprocess.run([exe, *cmd[1:]]).returncode
    finally:
        LOCK.unlink(missing_ok=True)


if __name__ == "__main__":
    sys.exit(main())
