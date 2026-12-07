"""Render box server: runs on the GCE VM (started by rbox_startup.sh), standard library only.

Polls gs://<bucket>/rbox/jobs/ for job archives written by remote_render.py (on the laptop), renders up to MAX_JOBS of
them at once, each in its own copy of the files, and uploads for each job: results/<id>.tar.gz (the rendered videos
and the scene's sound-cue file), results/<id>.log (the full Manim output) and, last, results/<id>.done (the exit
code). Shuts the VM down after IDLE_MIN minutes without a job.

Usage on the VM: python3 rbox_server.py <bucket> <max jobs> <idle minutes>
"""
import json
import os
import shutil
import subprocess
import sys
import tarfile
import threading
import time
from pathlib import Path

BUCKET, MAX_JOBS, IDLE_MIN = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
ROOT = f"gs://{BUCKET}/rbox"
WORK = Path("/w")
VENV = "/opt/venv"


def log(msg: str) -> None:
    print(f"==== {time.strftime('%H:%M:%S')} {msg}", flush=True)


def gs(*args: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["gcloud", "storage", *args], capture_output=True, text=True, check=check)


def list_jobs() -> list[str]:
    r = gs("ls", f"{ROOT}/jobs/", check=False)
    if r.returncode != 0:
        return []  # an empty folder lists as an error
    return [line.rsplit("/", 1)[-1][:-7] for line in r.stdout.split() if line.endswith(".tar.gz")]


def run_job(job_id: str) -> None:
    d = WORK / job_id
    t0 = time.time()
    code, logtext = 1, ""
    try:
        if d.exists():
            shutil.rmtree(d)
        d.mkdir(parents=True)
        gs("cp", f"{ROOT}/jobs/{job_id}.tar.gz", str(d / "job.tar.gz"))
        gs("rm", f"{ROOT}/jobs/{job_id}.tar.gz", check=False)
        with tarfile.open(d / "job.tar.gz") as tf:
            tf.extractall(d / "repo", filter="data")
        job = json.loads((d / "repo" / "job.json").read_text(encoding="utf-8"))
        env = {**os.environ, **job["env"], "PYTHONUTF8": "1", "UV_PROJECT_ENVIRONMENT": VENV}
        manim_dir = d / "repo" / "03_shorts" / "manim"
        r = subprocess.run([f"{VENV}/bin/manim", *job["args"]], cwd=manim_dir, env=env, capture_output=True,
                           text=True, encoding="utf-8", errors="replace")
        code, logtext = r.returncode, r.stdout + r.stderr
        # results: the videos (not Manim's partial files) and the cue file of a full run
        with tarfile.open(d / "result.tar.gz", "w:gz") as tf:
            media = manim_dir / "media" / "videos"
            if media.exists():
                for f in media.rglob("*.mp4"):
                    if "partial_movie_files" not in f.parts:
                        tf.add(f, arcname=str(f.relative_to(d / "repo")))
            cues = d / "repo" / "03_shorts" / job["short"] / "build" / "manim_sfx.json"
            if cues.exists():
                tf.add(cues, arcname=str(cues.relative_to(d / "repo")))
        gs("cp", str(d / "result.tar.gz"), f"{ROOT}/results/{job_id}.tar.gz")
    except Exception as e:  # report every failure to the client, never swallow it
        logtext += f"\n[rbox server] job failed: {type(e).__name__}: {e}\n"
        code = code or 1
    finally:
        (d.parent / f"{job_id}.log").write_text(logtext, encoding="utf-8")
        gs("cp", str(d.parent / f"{job_id}.log"), f"{ROOT}/results/{job_id}.log", check=False)
        (d.parent / f"{job_id}.done").write_text(json.dumps({"code": code, "seconds": round(time.time() - t0, 1)}),
                                                  encoding="utf-8")
        gs("cp", str(d.parent / f"{job_id}.done"), f"{ROOT}/results/{job_id}.done", check=False)
        shutil.rmtree(d, ignore_errors=True)
        log(f"job {job_id} finished with exit code {code} in {time.time() - t0:.0f} s")


def main() -> None:
    WORK.mkdir(exist_ok=True)
    running: dict[str, threading.Thread] = {}
    seen: set[str] = set()
    last_busy = time.time()
    log(f"serving {ROOT}, up to {MAX_JOBS} jobs at once, idle shutdown after {IDLE_MIN} min")
    while True:
        for jid in [j for j, t in running.items() if not t.is_alive()]:
            del running[jid]
        for jid in list_jobs():
            if jid in seen or len(running) >= MAX_JOBS:
                continue
            seen.add(jid)
            log(f"job {jid} started ({len(running) + 1} running)")
            t = threading.Thread(target=run_job, args=(jid,), daemon=True)
            t.start()
            running[jid] = t
        if running:
            last_busy = time.time()
        elif time.time() - last_busy > IDLE_MIN * 60:
            log("idle, shutting down")
            return
        time.sleep(3)


if __name__ == "__main__":
    main()
