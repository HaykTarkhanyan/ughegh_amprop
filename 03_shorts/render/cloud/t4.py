"""Full-size (or draft) render of a studio Short on a Colab T4, the fastest way there is (measured 2026-12-28, DECISIONS #92): 2.9 to 3.4 frames a second at 1080 x 1920, a 2:14 film in 21 min plus 4 min around it.

    python -u cloud/t4.py <short>:<Id>:<Name>                 -> out/final/<Name>_final.mp4      e.g. waiting:Waiting3D:Waiting
    python -u cloud/t4.py --scale 0.6 <short>:<Id>:<Name>     a draft                            -> out/drafts/<short>/<Name>.mp4
    python -u cloud/t4.py --parts <folder> <the same>         goes on with the pieces that an interrupted run left in out/final/parts/<Name>_t4_<time> (only if the scene has not changed since)
    python -u cloud/t4.py --frames 90 <short>:<Id>:<Name>     a test of the way itself: the first 90 frames, no joining

This PC must stay on: it fetches the pieces as they get done, makes the sound and joins. The Colab CLI lives in WSL (skill colab-gpu); it forgets a session after 60 min, so a film over about 8,000 frames is refused.
Free Colab: a T4 is not guaranteed; if none is given or Colab does not answer, try once more, then the box without a graphics chip (cloud/finals.py); the laptop only with Aik's OK (DECISIONS #96). Log: logs/t4.log.
"""
import argparse
import re
import subprocess
import sys
import tarfile
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import finals  # noqa: E402
import nbox  # noqa: E402
import ledger  # noqa: E402
from runlog import setup  # noqa: E402

log = setup("t4")
HERE, SESSION, PIECE = nbox.HERE, "ughegh", 504
SETUP = r'''import subprocess, os
def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: raise SystemExit(f"SETUP FAILED: {c[:80]}: {(r.stdout + r.stderr)[-600:]}")
    return r.stdout
print(sh("nvidia-smi --query-gpu=name --format=csv,noheader"))
sh("curl -fsSL https://nodejs.org/dist/v26.13.0/node-v26.13.0-linux-x64.tar.xz | tar -xJ -C /usr/local --strip-components=1")
sh("apt-get update -qq; apt-get install -y -qq ffmpeg fonts-noto-core libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2t64 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 libatk-bridge2.0-0 libegl1 libgles2")
os.makedirs("/content/w", exist_ok=True); os.makedirs("/content/out", exist_ok=True); os.chdir("/content/w")
sh("tar xzf ../job.tar.gz && npm ci --no-audit --no-fund && npx remotion browser ensure")
# without this file and LD_LIBRARY_PATH (in cmd.sh) Chrome does not find the NVIDIA driver
os.makedirs("/usr/share/glvnd/egl_vendor.d", exist_ok=True)
open("/usr/share/glvnd/egl_vendor.d/10_nvidia.json", "w").write('{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}')
subprocess.Popen("nohup bash cmd.sh > /content/cmd.txt 2>&1 &", shell=True, start_new_session=True); print("SETUP DONE")
'''
POLL = r'''import glob, os
print(open("/content/out/done.txt").read() if os.path.exists("/content/out/done.txt") else "")
L = sorted(glob.glob("/content/out/log_*.txt"))
if L: print("NOW", os.path.basename(L[-1]), " ".join(open(L[-1]).read().replace("\r", "\n").split("\n")[-3:])[-400:])
'''


class ColabError(RuntimeError):
    """The Colab CLI answered with an error."""


def colab(cmd: str, timeout: int = 300) -> str:
    r = subprocess.run(["wsl", "-d", "Ubuntu", "-e", "bash", "-lc", f"colab {cmd}"], stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    out = "\n".join(x for x in (r.stdout + r.stderr).splitlines() if not re.search("new version of Colab|colab update|silence this check", x)).strip()
    if r.returncode:
        raise ColabError(f"colab {cmd[:80]}: {out[-600:]}")
    return out


def new_session(notebook: str) -> None:
    """A T4 under the name SESSION; cloud/colab_new.py asks again when Colab's answer gets lost."""
    r = subprocess.run(["wsl", "-d", "Ubuntu", "-e", "bash", "-lc", f"~/.local/share/uv/tools/google-colab-cli/bin/python '{wsl(HERE / 'cloud/colab_new.py')}' {SESSION} {notebook}"],
                       stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=700)
    if r.returncode:
        raise RuntimeError(f"no T4: {(r.stdout + r.stderr)[-900:]}")


def wsl(p: Path) -> str:
    return "/mnt/" + p.drive[0].lower() + p.as_posix()[2:]


def main() -> None:
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("film", help="<short>:<Id>:<Name>")
    a.add_argument("--scale", type=float, default=1)
    a.add_argument("--frames", type=int, help="only the first N frames, to test the way itself")
    a.add_argument("--parts", type=Path, help="a folder of an interrupted run: only the missing pieces are rendered")
    a.add_argument("--notebook", default="", help="take over a machine whose answer was lost: the id after nbh= in the Colab CLI's log (cloud/colab_new.py)")
    a = a.parse_args()
    short, cid, name = a.film.split(":")
    n = a.frames or finals.frames_planned(short)
    if n > 8000:
        raise SystemExit(f"{n} frames take over 45 min, and the Colab CLI forgets a session after 60: split the film or use cloud/finals.py")
    out = HERE / (f"out/final/{name}_final.mp4" if a.scale == 1 else f"out/drafts/{short}/{name}.mp4")
    k = -(-n // PIECE)
    have: set[int] = set()
    if a.parts:
        d = a.parts.resolve()
        for f in sorted(d.glob("part_*.mp4")):
            i = int(f.stem[5:])
            if i >= k or finals.frames_of(f) != min((i + 1) * PIECE, n) - i * PIECE:
                raise SystemExit(f"{f} has {finals.frames_of(f)} frames, piece {i} of {k} should have {min((i + 1) * PIECE, n) - i * PIECE}: not from this film's length")
            have.add(i)
        if not have:
            raise SystemExit(f"no pieces in {d}")
        log.info("%s: %d of %d pieces are there already", short, len(have), k)
    else:
        d = HERE / "out/final/parts" / f"{name}_t4_{time.strftime('%m%d%H%M')}"
        d.mkdir(parents=True)
    cmd = "export LD_LIBRARY_PATH=/usr/lib64-nvidia:$LD_LIBRARY_PATH\n" + "".join(
        f"npx remotion render src/one.tsx {cid} /content/out/tmp_{i}.mp4 --frames={i * PIECE}-{min((i + 1) * PIECE, n) - 1} --muted --image-format=jpeg --jpeg-quality=95 --crf=16 --concurrency=2 --gl=angle-egl "
        f"--timeout=120000 --bundle-cache=false --scale={a.scale} > /content/out/log_{i:03d}.txt 2>&1 && mv /content/out/tmp_{i}.mp4 /content/out/part_{i:03d}.mp4; echo \"{i} rc $?\" >> /content/out/done.txt\n" for i in range(k) if i not in have)
    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        x = Path(tmp)
        nbox.pack(short, x / "src.tar.gz", cmd)
        with tarfile.open(x / "src.tar.gz") as s, tarfile.open(x / "job.tar.gz", "w:gz") as t:
            for m in s:
                t.addfile(m, s.extractfile(m) if m.isfile() else None)
            for f in ("package.json", "package-lock.json"):
                t.add(HERE / f, f)
        (x / "setup.py").write_text(SETUP, encoding="utf-8")
        (x / "poll.py").write_text(POLL, encoding="utf-8")
        new_session(a.notebook)
        try:
            colab(f"upload -s {SESSION} '{wsl(x / 'job.tar.gz')}' /content/job.tar.gz")
            o = colab(f"exec -s {SESSION} --timeout 400 -f '{wsl(x / 'setup.py')}'", 420)
            if "SETUP DONE" not in o:
                raise RuntimeError(o[-900:])
            log.info("%s: %d frames in %d pieces on %s, ready after %.0f s", short, n, k, "a T4" if "T4" in o else o.split()[0], time.time() - t0)
            snd = None if a.frames else subprocess.Popen([sys.executable, "-X", "utf8", "-c", f"import sys; from pathlib import Path; sys.path.insert(0, 'cloud'); import finals; finals.sound({short!r}, {cid!r}, Path({str(d)!r}))"], cwd=HERE)
            t1 = time.time()
            missed = 0  # one check hung for five minutes and ended a render that went well (2026-12-29): the machine works on without us, so ask again
            while len(got := sorted(d.glob("part_*.mp4"))) < k:
                time.sleep(20)
                try:
                    o = colab(f"exec -s {SESSION} --timeout 60 -f '{wsl(x / 'poll.py')}'", 100)
                    if bad := re.findall(r"^(\d+) rc [1-9]\d*", o, re.M):
                        raise RuntimeError(f"piece {bad} failed: {o[-700:]}")
                    for i in re.findall(r"^(\d+) rc 0", o, re.M):
                        f = d / f"part_{int(i):03d}.mp4"
                        if not f.exists():
                            colab(f"download -s {SESSION} /content/out/{f.name} '{wsl(f)}.tmp'")
                            f.with_name(f.name + ".tmp").replace(f)
                except (ColabError, subprocess.TimeoutExpired) as e:
                    missed += 1
                    log.warning("Colab did not answer (%d of 8 in a row): %s", missed, str(e)[-160:].replace("\n", " "))
                    if missed == 8:
                        raise
                    continue
                missed = 0
                now = re.findall(r"NOW log_(\d+)\.txt.*?Rendered (\d+)/", o, re.S)
                fr = int(now[-1][0]) * PIECE + int(now[-1][1]) if now else 0
                log.info("%d of %d frames, %d of %d pieces here%s", fr, n, len(list(d.glob("part_*.mp4"))), k, f", ~{(n - fr) * (time.time() - t1) / fr / 60:.0f} min left" if fr else "")
        finally:
            log.info(colab(f"stop -s {SESSION}").splitlines()[-1])
            here = len(list(d.glob("part_*.mp4")))
            ledger.colab(short, "test" if a.frames else f"{'final' if a.scale == 1 else 'draft'}, {k - len(have)} of {k} pieces", (time.time() - t0) / 60, "ok" if here == k else f"stopped with {here} of {k} pieces")
    if a.frames:
        return log.info("test: %s, %d frames, %.0f s in all", got[0], sum(map(finals.frames_of, got)), time.time() - t0)
    if snd.wait():
        raise SystemExit(f"the pieces are in {d}, but the sound failed (exit {snd.returncode})")
    if out.exists():
        out.replace(out.with_name(f"{out.stem}_before_{time.strftime('%m%d%H%M')}.mp4"))
    finals.join(name, d, got, n, out)
    log.info("%s: %s, %.0f min in all", short, out.relative_to(HERE), (time.time() - t0) / 60)


if __name__ == "__main__":
    main()
