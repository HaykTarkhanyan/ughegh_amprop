"""Full-size renders of studio Shorts on the cloud box, without this PC (cloud/nbox.py up first; everything in full height, DECISIONS #87).

    python -u cloud/finals.py --send  <short>:<Id>:<Name> [...]     the sound and the picture in pieces of 300 frames, e.g. sound_direction:SoundDirection3D:SoundDirection
    python -u cloud/finals.py --join  <the same films>              after the last --send: the box joins and checks each film (cloud/join.sh). Now this PC can be switched off
    python -u cloud/finals.py --fetch <the same films>              out/final/<Name>_final.mp4, and in out/final/parts/<Name>/ a smaller copy for the review page, a sheet, the report

A draft with sound: the same three steps, the first one with --scale 0.6 and a Name of its own, e.g. waiting:Waiting3D:Waiting_v2_draft (Aik, 28 December 2026: drafts may go to the cloud too).
Runtime: about 1 frame a second on c2d-highcpu-16 with 4 jobs, so 40 to 90 minutes a film (measured on 25 December 2026 on five films). All pieces of a film are sent at once, so a later change of a scene cannot get
into half a film. The job ids are in out/final/parts/<Name>/jobs.json.
Without --send/--join/--fetch: the older way, in which this PC waits, makes the sound and joins; --collect brings pieces that are done first. Log: logs/finals_cloud.log.
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nbox  # noqa: E402

HERE = nbox.HERE
sys.path.insert(0, str(HERE.parent / "tools"))
from runlog import setup  # noqa: E402

log = setup("finals_cloud")
nbox.TIMEOUT_S = 7 * 3600  # the wait in the box's line counts too
FPS = 30
_lock = threading.Lock()
_done = {"frames": 0, "t0": 0.0, "all": 0}


def sh(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=HERE, **kw)
    if r.returncode:
        raise RuntimeError(f"{' '.join(cmd[:6])} failed ({r.returncode}): {(r.stderr or r.stdout)[-800:]}")
    return r


def frames_of(f: Path) -> int:
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(f)], capture_output=True, text=True)
    return int(r.stdout.strip().rstrip(",") or 0) if r.returncode == 0 else 0


def sound(short: str, cid: str, d: Path) -> int:
    """The film's sound as a wav file; returns the number of frames of the film."""
    wav = d / "sound.wav"
    if not wav.exists():
        (HERE / f"src/one_{short}.tsx").write_text(nbox.one_entry(short), encoding="utf-8")
        pub = sh([shutil.which("node"), "pub_one.mjs", short]).stdout.strip()
        (d / "sound.json").write_text('{"audioOnly": true}', encoding="utf-8")
        sh([sys.executable, "../manim/lock.py", f"{short}-sound", "--", "npx", "remotion", "render", f"src/one_{short}.tsx", cid, str(wav), f"--props={d / 'sound.json'}", "--codec=wav",
            "--config=remotion.audio.config.ts", "--concurrency=1", "--timeout=120000", f"--public-dir={pub}", "--bundle-cache=false"])
    s = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]).stdout)
    return round(s * FPS)


def piece(short: str, cid: str, d: Path, i: int, a: int, z: int) -> Path:
    f = d / f"part_{i:03d}.mp4"
    want = z - a + 1
    for n in (1, 2):
        if frames_of(f) == want:
            break
        tmp = d / f"job_{i:03d}"
        t = time.time()
        cmd = (f"npx remotion render src/one.tsx {cid} res/{f.name} --frames={a}-{z} --muted --image-format=jpeg --jpeg-quality=95 --crf=16 --concurrency=4 --gl=swangle "
               "--timeout=240000 --bundle-cache=false")
        rc = nbox.run(short, tmp, ["bash", "-c", cmd])
        if rc == 0 and (tmp / f.name).exists():
            shutil.move(tmp / f.name, f)
            got = frames_of(f)
            with _lock:
                _done["frames"] += got
                el = time.time() - _done["t0"]
                log.info("%s piece %d: frames %d-%d in %.0f min; %d of %d frames, %.2f a second, ~%.0f min left", short, i, a, z, (time.time() - t) / 60, _done["frames"], _done["all"],
                         _done["frames"] / el, (_done["all"] - _done["frames"]) / (_done["frames"] / el) / 60)
        else:
            log.error("%s piece %d failed (try %d, exit %s), see %s", short, i, n, rc, tmp / "log.txt")
    if frames_of(f) != want:
        raise RuntimeError(f"{short} piece {i}: {frames_of(f)} of {want} frames after two tries")
    return f


def join(name: str, d: Path, parts: list[Path], n: int, out: Path | None = None) -> None:
    (d / "parts.txt").write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    out = out or HERE / f"out/final/{name}_final.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = d / "joined.mp4"
    sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(d / "parts.txt"), "-i", str(d / "sound.wav"), "-map", "0:v", "-map", "1:a", "-vf",
        "scale=in_range=limited:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", str(tmp)])
    if frames_of(tmp) != n:
        raise RuntimeError(f"{name}: {frames_of(tmp)} of {n} frames after joining")
    shutil.move(tmp, out)
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(out), "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    s = [x.strip() for x in e[e.rfind("Summary:"):].splitlines() if x.strip().startswith(("I:", "Peak:"))]
    log.info("%s: %s, %d frames, %.0f MB, %s", name, out, n, out.stat().st_size / 1e6, " ".join(s))


def command(cid: str, name: str, a: int, z: int, scale: float = 1) -> list[str]:
    return ["bash", "-c", f"npx remotion render src/one.tsx {cid} res/{name} --frames={a}-{z} --muted --image-format=jpeg --jpeg-quality=95 --crf=16 --concurrency=4 --gl=swangle "
            f"--timeout=240000 --bundle-cache=false{f' --scale={scale}' if scale != 1 else ''}"]


def frames_planned(short: str) -> int:
    """The film's length as StudioShort.tsx computes it: the last word, 0.6 s, the end card (END_CARD_S in series/kit.tsx)."""
    end = float(re.search(r"END_CARD_S = ([\d.]+)", (HERE / "src/series/kit.tsx").read_text(encoding="utf-8"))[1])
    last = json.loads((HERE / f"src/data/{short}.json").read_text(encoding="utf-8"))["beats"][-1]["words"][-1]["end"]
    return math.ceil((last + 0.6 + end) * FPS - 1e-9)


SOUND = ("echo \"{\\\"audioOnly\\\":true}\" > s.json; npx remotion render src/one.tsx %s res/sound.wav --props=s.json --codec=wav --config=remotion.audio.config.ts --concurrency=2 "
         "--timeout=120000 --bundle-cache=false")


def send_join(films: list[str]) -> None:
    """The joining of each film as a job of its own; sent last, because it waits on the box for the pieces."""
    for x in films:
        short, _, name = x.split(":")
        d = HERE / "out/final/parts" / name
        j = json.loads((d / "jobs.json").read_text(encoding="utf-8"))
        j["join"] = nbox.send(short, ["bash", "join.sh", nbox.BUCKET, str(j["frames"]), j["sound"], *j["jobs"]])
        (d / "jobs.json").write_text(json.dumps(j, indent=1), encoding="utf-8")
        log.info("%s: the joining is sent (%s)", short, j["join"])


def fetch_final(films: list[str]) -> None:
    """What join.sh left: the final, a smaller copy for the review page, a sheet and the report."""
    for x in films:
        short, _, name = x.split(":")
        d = HERE / "out/final/parts" / name
        j = json.loads((d / "jobs.json").read_text(encoding="utf-8"))
        done = f"nbox/done/{j['join']}/"
        rc = nbox.get(done + "rc.txt", missing_ok=True)
        if rc is None or rc.strip() != b"0":
            log.warning("%s: %s", short, "not joined yet" if rc is None else f"the joining failed, see {done}log.txt")
            continue
        target = HERE / (f"out/final/{name}_final.mp4" if j.get("scale", 1) == 1 else f"out/drafts/{short}/{name}.mp4")
        target.parent.mkdir(parents=True, exist_ok=True)
        for a, b in (("final.mp4", target), ("review.mp4", d / "review.mp4"), ("sheet.jpg", d / "sheet.jpg"), ("report.txt", d / "report.txt")):
            b.write_bytes(nbox.get(done + a))
        log.info("%s: %s | %s", short, target.relative_to(HERE), " ".join((d / "report.txt").read_text(encoding="utf-8").split()))


def send_all(films: list[str], size: int, scale: float = 1) -> None:
    for x in films:
        short, cid, name = x.split(":")
        n = frames_planned(short)
        d = HERE / "out/final/parts" / name
        d.mkdir(parents=True, exist_ok=True)
        with ThreadPoolExecutor(6) as ex:
            ids = list(ex.map(lambda q: nbox.send(short, command(cid, f"part_{q[0]:03d}.mp4", q[1], min(q[1] + size, n) - 1, scale)), enumerate(range(0, n, size))))
        snd = nbox.send(short, ["bash", "-c", SOUND % cid])
        (d / "jobs.json").write_text(json.dumps({"frames": n, "piece": size, "scale": scale, "sound": snd, "jobs": ids}, indent=1), encoding="utf-8")
        log.info("%s: %d frames, the sound and %d pieces sent", short, n, len(ids))


def collect(short: str, d: Path) -> None:
    """Finished pieces of this Short from the bucket into its folder; a piece already here stays."""
    d.mkdir(parents=True, exist_ok=True)
    page, names = "", []
    while True:
        r = json.loads(nbox.api(f"{nbox.API}?prefix={nbox.quote('nbox/done/', safe='')}&fields=items(name),nextPageToken" + (f"&pageToken={page}" if page else "")))
        names += [i["name"] for i in r.get("items", [])]
        page = r.get("nextPageToken", "")
        if not page:
            break
    got = 0
    for n in sorted(x for x in names if f"-{short}-" in x and x.split("/")[-1].startswith("part_") and x.endswith(".mp4")):
        f = d / n.split("/")[-1]
        if not f.exists():
            f.write_bytes(nbox.get(n))
            got += 1
    log.info("%s: %d pieces brought from the bucket", short, got)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("films", nargs="+", help="<short>:<Id>:<Name>")
    p.add_argument("--piece", type=int, default=300, help="frames in a piece")
    p.add_argument("--scale", type=float, default=1, help="with --send: 0.6 makes a draft (648 x 1152); --fetch puts it in out/drafts/<short>/<Name>.mp4")
    p.add_argument("--send", action="store_true", help="only send the sound and the pieces; with --join afterwards this PC can be switched off")
    p.add_argument("--join", action="store_true", help="send the joining of films whose pieces are sent or done (after all --send); --fetch brings the finals")
    p.add_argument("--fetch", action="store_true")
    p.add_argument("--collect", action="store_true", help="bring the pieces that are finished on the box, before anything is sent again")
    a = p.parse_args()
    if a.send:
        return send_all(a.films, a.piece, a.scale)
    if a.join:
        return send_join(a.films)
    if a.fetch:
        return fetch_final(a.films)
    if a.collect:
        for x in a.films:
            collect(x.split(":")[0], HERE / "out/final/parts" / x.split(":")[2])
    films = []
    for x in a.films:
        short, cid, name = x.split(":")
        d = HERE / "out/final/parts" / name
        d.mkdir(parents=True, exist_ok=True)
        n = sound(short, cid, d)
        films.append((short, cid, name, d, n))
        log.info("%s: %d frames, the sound is there", short, n)
        cuts = [(i, s, min(s + a.piece, n) - 1) for i, s in enumerate(range(0, n, a.piece))]
        with _lock:
            _done["t0"] = _done["t0"] or time.time()
            _done["all"] += sum(z - s + 1 for i, s, z in cuts if frames_of(d / f"part_{i:03d}.mp4") != z - s + 1)
        ex = ThreadPoolExecutor(len(cuts))
        films[-1] += ([ex.submit(piece, short, cid, d, i, s, z) for i, s, z in cuts],)
        time.sleep(25)  # all pieces of this Short are on their way before the next one, whose names sort after them
    bad = []
    for short, cid, name, d, n, jobs in films:
        try:
            join(name, d, [j.result() for j in jobs], n)
        except Exception as e:  # the others still get finished; the failure is logged and ends in the exit code
            log.error("%s: %s", name, e)
            bad.append(name)
    log.info("all done in %.0f min%s", (time.time() - _done["t0"]) / 60, f"; FAILED: {json.dumps(bad)}" if bad else "")
    if bad:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
