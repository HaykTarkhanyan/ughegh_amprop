"""Run one Manim render on the render box (a GCE VM, DECISIONS #47) instead of the laptop.

lock.py calls this automatically for `uv run manim ... scenes/<short>.py <Class>` while the box is up (the file
manim/.rbox exists), so callers keep their usual command. It packs the scene, every module in manim/ (paper.py, characters.py, brain_kit.py, ...), the Short's
build/ and assets/ folders, the two fonts, the sound effects and the mascot (all-Manim Shorts) into a job archive, uploads it to gs://<bucket>/rbox/jobs/, waits for
the server's results, prints the full Manim output, and unpacks the rendered video(s) and the scene's sound-cue file
into the same paths a local render writes. The exit code is the remote render's.

Usage (normally through lock.py): python remote/remote_render.py <manim args ...>
Runtime: the render itself (renders run in parallel on the box) plus ~20-40 s of upload, polling and download.
"""
import io
import json
import os
import secrets
import subprocess
import sys
import tarfile
import tempfile
import time
from pathlib import Path

MANIM = Path(__file__).resolve().parents[1]
SHORTS = MANIM.parent
REPO = SHORTS.parent
GCLOUD = r"C:\Users\hayk_\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
FONTS = [SHORTS / "assets" / "fonts" / "NotoSansArmenian-Variable.ttf",
         REPO / "01_idiot_brain" / "banner" / "assets" / "fonts" / "GlazzArm-Regular.ttf"]
# what an all-Manim render reads from the Remotion project (overlay.py, DECISIONS #64): the sound effects and the mascot
PUBLIC = SHORTS / "render" / "public"
MEDIA = [*sorted((PUBLIC / "sfx").glob("*.wav")), PUBLIC / "brand" / "mascot.png"]
TIMEOUT_S = 90 * 60


def say(msg: str) -> None:
    print(f"[rbox] {msg}", flush=True)


def gs(*args: str, check: bool = True) -> subprocess.CompletedProcess:
    r = subprocess.run([GCLOUD, "storage", *args], capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError(f"gcloud storage {' '.join(args)} failed: {r.stderr.strip()[-500:]}")
    return r


def cues_path(short: str) -> Path:
    return SHORTS / short / "build" / "manim_sfx.json"


def pack(args: list[str], short: str, scene: Path, job_id: str, out: Path) -> None:
    env = {k: v for k, v in os.environ.items() if k.startswith("SHORTS_")}
    # every shared module next to the scenes (paper.py, characters.py, brain_kit.py, ...), tracked or not
    files = [*sorted(MANIM.glob("*.py")), scene, *FONTS, *MEDIA]
    for sub in ("build", "assets"):
        d = SHORTS / short / sub
        if d.exists():
            files += [f for f in d.rglob("*") if f.is_file()]
    with tarfile.open(out, "w:gz") as tf:
        for f in files:
            if not f.exists():
                raise FileNotFoundError(f)
            tf.add(f, arcname=f.relative_to(REPO).as_posix())
        meta = json.dumps({"id": job_id, "short": short, "args": args, "env": env}, ensure_ascii=False).encode()
        info = tarfile.TarInfo("job.json")
        info.size = len(meta)
        tf.addfile(info, io.BytesIO(meta))


def main() -> int:
    args = sys.argv[1:]
    scenes = [a for a in args if a.endswith(".py")]
    if len(scenes) != 1:
        raise SystemExit(f"expected exactly one scene file among the arguments, got {scenes}")
    scene = (MANIM / scenes[0]).resolve()
    short = scene.stem
    if not (SHORTS / short).is_dir():
        raise SystemExit(f"no folder 03_shorts/{short} for scene {scene.name}")
    box = json.loads((MANIM / ".rbox").read_text(encoding="utf-8"))
    root = f"gs://{box['bucket']}/rbox"
    job_id = f"{short}-{time.strftime('%H%M%S')}-{secrets.token_hex(3)}"
    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        # the cue file as packed: the box sends it back even when a partial run did not touch it, and writing that copy
        # back could undo a newer full run that finished meanwhile, so it is written only when the box changed it
        packed_cues = cues_path(short).read_bytes() if cues_path(short).exists() else None
        pack(args, short, scene, job_id, tmp / "job.tar.gz")
        size = (tmp / "job.tar.gz").stat().st_size / 1e6
        gs("cp", str(tmp / "job.tar.gz"), f"{root}/jobs/{job_id}.tar.gz")
        say(f"job {job_id} uploaded ({size:.1f} MB) to the render box {box.get('vm', '')}; waiting for it")
        last_note = time.time()
        while gs("ls", f"{root}/results/{job_id}.done", check=False).returncode != 0:
            if time.time() - t0 > TIMEOUT_S:
                raise SystemExit(f"[rbox] no result for {job_id} after {TIMEOUT_S // 60} min: check the box "
                                 f"({root}/server.log, gcloud compute instances list)")
            if time.time() - last_note > 60:
                say(f"still rendering {job_id}, {time.time() - t0:.0f} s")
                last_note = time.time()
            time.sleep(4)
        # one download for the done marker, the log and the result archive (each gcloud call costs seconds here)
        res = tmp / "res"
        res.mkdir()
        gs("cp", f"{root}/results/{job_id}.*", str(res))
        done = json.loads((res / f"{job_id}.done").read_text(encoding="utf-8"))
        if (res / f"{job_id}.log").exists():
            print((res / f"{job_id}.log").read_text(encoding="utf-8", errors="replace"), flush=True)
        if (res / f"{job_id}.tar.gz").exists():
            cues_name = cues_path(short).relative_to(REPO).as_posix()
            with tarfile.open(res / f"{job_id}.tar.gz") as tf:
                for m in tf.getmembers():
                    if m.name == cues_name and tf.extractfile(m).read() == packed_cues:
                        continue  # unchanged on the box: keep the local file
                    tf.extract(m, REPO, filter="data")
                    say(f"got {m.name}")
        elif done["code"] == 0:
            raise SystemExit(f"[rbox] job {job_id} reported success but has no result archive")
    say(f"job {job_id}: exit code {done['code']}, {done['seconds']:.0f} s on the box, {time.time() - t0:.0f} s in all")
    return int(done["code"])


if __name__ == "__main__":
    sys.exit(main())
