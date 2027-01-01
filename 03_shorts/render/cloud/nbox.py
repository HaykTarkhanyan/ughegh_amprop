"""Run a Node render command of this folder on a cloud box (cloud/nbox_startup.sh) instead of the laptop (DECISIONS #77).

    python cloud/nbox.py fetch <job id> --out DIR        a watcher that died (the id is in its log): wait again, bring the files
    python cloud/nbox.py up [--machine c2d-highcpu-8] [--jobs 3] [--hours 5]     create the box (trial credit; deletes itself when idle or after 5 h)
    python cloud/nbox.py run --short <short> [--out DIR] -- <command>     e.g. -- node stills3.mjs --gl swangle --out res Luggage 0:90:5
    python cloud/nbox.py down                              delete the box

`run` packs src/ with an entry point for this Short alone (src/one.tsx), the .mjs files, public/brand, public/sfx, the font and public/<short>/, waits for the result, prints the command's log and
puts everything the command wrote to res/ into --out (default out/nbox/<short>). Its exit code is the command's.
Runtime: up ~2 min until the first job starts; run: the command plus 20-60 s for upload and download.
"""
import argparse
import http.client
import json
import re
import secrets
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE.parent / "tools"))
import ledger  # noqa: E402
from runlog import setup  # noqa: E402

GCLOUD = r"C:\Users\hayk_\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
BUCKET, ZONE, STATE = "ughegh-render-313180", "europe-west1-b", HERE / "cloud" / ".nbox"
TIMEOUT_S = 150 * 60
log = setup("nbox")


def g(*args: str, check: bool = True) -> subprocess.CompletedProcess:
    r = subprocess.run([GCLOUD, *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check and r.returncode:
        raise RuntimeError(f"gcloud {' '.join(args[:4])} failed: {r.stderr.strip()[-600:]}")
    return r


# Storage calls go straight to the JSON API: one gcloud call took 35 s on a busy laptop (2026-12-22), a request takes under 1 s.
_token = {"v": "", "t": 0.0}
TOKEN = Path(GCLOUD).parents[2] / "nbox_token.json"  # beside gcloud, which keeps its own tokens on this disk in the same way; valid for an hour


def token(fresh: bool = False) -> str:
    if not fresh and not _token["v"] and TOKEN.exists():
        try:
            _token.update(json.loads(TOKEN.read_text(encoding="utf-8")))
        except json.JSONDecodeError:
            log.warning("the token file was being written, asking gcloud")
    if fresh or time.time() - _token["t"] > 2400:
        _token.update(v=g("auth", "print-access-token").stdout.strip(), t=time.time())
        TOKEN.write_text(json.dumps(_token), encoding="utf-8")
    return _token["v"]


def api(url: str, data: bytes | None = None, missing_ok: bool = False) -> bytes | None:
    token()
    for k in range(5):
        req = urllib.request.Request(url, data=data, headers={"Authorization": f"Bearer {_token['v']}", "Content-Type": "application/octet-stream"})
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            if e.code == 404 and missing_ok:
                return None
            if e.code == 401 and k < 4:
                # gcloud hands out its cached token, which may have only minutes left (2026-12-22: five waiting drafts died at once)
                log.warning("the storage token has expired, asking for a new one (try %d)", k + 1)
                token(fresh=True)
                continue
            if e.code < 500 and e.code != 429:
                raise RuntimeError(f"storage {e.code}: {e.read()[:300]!r}") from e
            log.warning("storage %d, try %d", e.code, k + 1)
        except (urllib.error.URLError, TimeoutError, ConnectionError, http.client.IncompleteRead) as e:  # also a line that breaks in the middle of a file (2026-12-31, 227 MB)
            log.warning("storage: %s, try %d", e, k + 1)
        time.sleep(2 * (k + 1))
    raise RuntimeError(f"storage did not answer: {url[:120]}")


API = f"https://storage.googleapis.com/storage/v1/b/{BUCKET}/o"


def put(name: str, f: Path) -> None:
    api(f"https://storage.googleapis.com/upload/storage/v1/b/{BUCKET}/o?uploadType=media&name={quote(name, safe='')}", f.read_bytes())


def get(name: str, missing_ok: bool = False) -> bytes | None:
    return api(f"{API}/{quote(name, safe='')}?alt=media", missing_ok=missing_ok)


def up(machine: str, idle: int = 25, jobs: int = 3, hours: int = 5) -> None:
    if STATE.exists():
        raise SystemExit(f"{STATE} exists: a box is up ({STATE.read_text(encoding='utf-8').strip()}); run down first")
    with tempfile.TemporaryDirectory() as d:
        pkg = Path(d) / "pkg.tar.gz"
        with tarfile.open(pkg, "w:gz") as t:
            for f in ("package.json", "package-lock.json"):
                t.add(HERE / f, f)
        g("storage", "cp", str(pkg), f"gs://{BUCKET}/nbox/pkg.tar.gz")
    name = f"nbox-{time.strftime('%m%d%H%M')}"
    g("compute", "instances", "create", name, "--zone", ZONE, "--machine-type", machine, "--image-family", "debian-12", "--image-project", "debian-cloud",
      "--boot-disk-size", "30GB", "--scopes", "storage-rw,logging-write", "--metadata", f"bucket={BUCKET},jobs={jobs},idle={idle}",
      "--metadata-from-file", f"startup-script={HERE / 'cloud' / 'nbox_startup.sh'}", "--max-run-duration", f"{hours}h", "--instance-termination-action", "DELETE")
    STATE.write_text(json.dumps({"vm": name, "t": time.time()}), encoding="utf-8")
    ledger.render_start(name, machine)
    log.info("%s is starting (%s)", name, machine)


def down() -> None:
    s = json.loads(STATE.read_text(encoding="utf-8"))
    g("compute", "instances", "delete", s["vm"], "--zone", ZONE, "--quiet")
    STATE.unlink()
    ledger.render_end(s["vm"], (time.time() - s["t"]) / 60)
    log.info("%s deleted after %.0f min", s["vm"], (time.time() - s["t"]) / 60)


def run(short: str, out: Path, cmd: list[str]) -> int:
    t0 = time.time()
    return fetch_job(send(short, cmd), out, t0)


def pack(short: str, tar: Path, cmd: str) -> None:
    """One film alone as a package for another machine: src/ with its entry point, the .mjs files, brand, sounds, font, and cmd.sh. For the box here and for the T4 (cloud/t4.py)."""
    with tempfile.TemporaryDirectory() as d:
        (Path(d) / "cmd.sh").write_bytes(cmd.encode())
        with tarfile.open(tar, "w:gz") as t:
            # of src/data only this Short's timeline (the data is 95% of src/); src/one.tsx exists only on the other machine
            (Path(d) / "one.tsx").write_text(one_entry(short), encoding="utf-8")
            t.add(Path(d) / "one.tsx", "src/one.tsx")
            picture = picture_of(short)
            data = [f"src/data/{short}.json"] + data_of(short) + ([f"src/data/{short}.picture.json"] if picture else [])
            t.add(HERE / "src", "src", filter=lambda i: i if i.isdir() or not i.name.startswith("src/data/") or i.name in data else None)
            for f in HERE.glob("tsconfig*.json"):
                t.add(f, f.name)
            for f in ("remotion.config.ts", "remotion.audio.config.ts"):
                t.add(HERE / f, f)
            t.add(HERE / "cloud/join.sh", "join.sh")
            for f in HERE.glob("*.mjs"):
                t.add(f, f.name)
            for p in ("brand", "sfx", "NotoSansArmenian-Variable.ttf"):
                t.add(HERE / "public" / p, f"public/{p}")
            for f in [f for d in [short] + ([picture["of"]] if picture else []) for f in (HERE / "public" / d).glob("*")]:  # photographs and fonts of this film (without its font every piece of in_rainbows failed, 31 December 2026); voices go another way (send), Manim pictures are not for this machine
                if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".svg", ".json", ".otf", ".ttf", ".woff2"):
                    t.add(f, f"public/{f.parent.name}/{f.name}")
            t.add(Path(d) / "cmd.sh", "cmd.sh")


def send(short: str, cmd: list[str]) -> str:
    """Put a job on the box and return its id; the box does it also when this PC is switched off."""
    if not STATE.exists():
        raise SystemExit("no box is up: python cloud/nbox.py up")
    shorts = [short]
    t0, job = time.time(), f"z{time.strftime('%m%d%H%M%S')}-{short}-{secrets.token_hex(2)}"  # the box takes jobs in the order of their names: first come, first served
    with tempfile.TemporaryDirectory() as d:
        tar = Path(d) / "job.tar.gz"
        # narrations carry their build id in the name: each is uploaded once and fetched by the box
        fetch = ""
        for x in shorts:
            for f in sorted((HERE / "public" / x).glob("narration_*.wav")):
                name = f"nbox/public/{x}/{f.name}"
                if api(f"{API}/{quote(name, safe='')}", missing_ok=True) is None:
                    put(name, f)
                fetch += f"mkdir -p public/{x} && gcloud storage cp gs://{BUCKET}/{name} public/{x}/ --quiet 2>/dev/null\n"
        pack(short, tar, fetch + " ".join(f"'{c}'" for c in cmd) + "\n")
        size = tar.stat().st_size / 1e6
        put(f"nbox/jobs/{job}.tar.gz", tar)
    ledger.render_film(json.loads(STATE.read_text(encoding="utf-8"))["vm"], short)
    log.info("%s sent (%.1f MB, %.0f s)", job, size, time.time() - t0)
    return job


def fetch_job(job: str, out: Path, t0: float) -> int:
    """Wait for a job that is on the box and bring its files. Safe to run again: the job itself does not depend on the watcher."""
    done = f"nbox/done/{job}/"
    shown = time.time()
    while get(done + "rc.txt", missing_ok=True) is None:
        if time.time() - t0 > TIMEOUT_S:
            raise RuntimeError(f"{job}: no result after {TIMEOUT_S // 60} min")
        if time.time() - shown > 45:
            text = (get(done + "log.txt", missing_ok=True) or b"waiting").decode("utf-8", "replace")
            log.info("%s %.0f s: %s", job, time.time() - t0, text.replace("\r", "\n").strip().splitlines()[-1][:140])
            shown = time.time()
        if not STATE.exists() and time.time() - t0 > 60:
            raise RuntimeError(f"{job}: the box was deleted while this job waited; nobody will do it")  # 2026-12-24: an agent waited 70 minutes for a box that was gone
        time.sleep(5)
    out.mkdir(parents=True, exist_ok=True)
    for it in json.loads(api(f"{API}?prefix={quote(done, safe='')}&fields=items(name)"))["items"]:
        f = out / it["name"][len(done):]
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(get(it["name"]))
    rc = int((out / "rc.txt").read_text())
    text = (out / "log.txt").read_text(encoding="utf-8", errors="replace").replace("\r", "\n")
    lines = [x for x in text.splitlines() if x.strip() and "THREE.Clock" not in x and "Rendered " not in x and "Encoded " not in x]
    log.info("%s: exit %d, %.0f s in all -> %s\n%s", job, rc, time.time() - t0, out, "\n".join(lines[-25:]))
    return rc


def picture_of(short: str) -> dict | None:
    """The English words for the picture of a film in both languages (src/lang.tsx); None for a film with a scene of its own."""
    f = HERE / f"src/data/{short}.picture.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None


def data_of(short: str) -> list[str]:
    """Every src/data file the scene reaches through its imports (the globe's coastlines, a demo's numbers, another scene's timeline)."""
    todo, seen, out = [HERE / "src" / "three" / re.search(r'"\./three/([\w/]+)"', one_entry(short).split("StudioShort", 1)[1]).group(1)], set(), set()
    while todo:
        f = next((x for x in (todo[0].with_name(todo[0].name + e) for e in (".tsx", ".ts")) if x.exists()), None)
        todo.pop(0)
        if f is None or f in seen:
            continue
        seen.add(f)
        for i in re.findall(r'from "(\.[^"]+)"', f.read_text(encoding="utf-8")):
            q = (f.parent / i).resolve()
            if q.suffix == ".json":
                out.add(q.relative_to(HERE).as_posix())
            else:
                todo.append(q)
    return sorted(out)


def one_entry(short: str) -> str:
    """An entry point with this Short alone, so that a broken scene of another Short cannot stop it (several are drawn at once). The English version of a film uses the scene of the Armenian one."""
    picture = picture_of(short)
    scene = picture["of"] if picture else short
    for f in sorted((HERE / "src" / "three").glob("*.tsx")):
        text = f.read_text(encoding="utf-8")
        name = re.search(r"export const (\w+): StudioDef", text)
        if name and f'from "../data/{scene}.json"' in text:
            # the frame the film has in studio_index.tsx: some use the clear one (captions lower, StudioShortClear.tsx)
            clear = f"studioCompositionClear({name.group(1)})" in (HERE / "src/studio_index.tsx").read_text(encoding="utf-8")
            fn, file = ("studioCompositionClear", "StudioShortClear") if clear else ("studioComposition", "StudioShort")
            return (f'import {{ registerRoot }} from "remotion";\nimport "./theme";\nimport {{ {fn} }} from "./three/{file}";\n'
                    f'import {{ {name.group(1)} }} from "./three/{f.stem}";\n' + (f'import {{ inEnglish }} from "./lang";\nimport RAW from "./data/{short}.json";\nimport PICTURE from "./data/{short}.picture.json";\n' if picture else "")
                    + f'\nregisterRoot(() => <>{{{fn}({f"inEnglish({name.group(1)}, RAW, PICTURE)" if picture else name.group(1)})}}</>);\n')
    raise SystemExit(f"no scene in src/three/ exports a StudioDef for {short} (it must import ../data/{scene}.json)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="do", required=True)
    u = sub.add_parser("up")
    u.add_argument("--machine", default="c2d-highcpu-8")
    u.add_argument("--idle", type=int, default=25, help="minutes without a job before it powers off")
    u.add_argument("--jobs", type=int, default=3, help="jobs at once")
    u.add_argument("--hours", type=int, default=5, help="deletes itself after this long at the latest")
    sub.add_parser("down")
    w = sub.add_parser("fetch")
    w.add_argument("job")
    w.add_argument("--out", type=Path, required=True)
    r = sub.add_parser("run")
    r.add_argument("--short", required=True)
    r.add_argument("--out", type=Path)
    r.add_argument("cmd", nargs=argparse.REMAINDER)
    a = ap.parse_args()
    if a.do == "up":
        up(a.machine, a.idle, a.jobs, a.hours)
    elif a.do == "down":
        down()
    elif a.do == "fetch":
        raise SystemExit(fetch_job(a.job, a.out, time.time()))
    else:
        cmd = a.cmd[1:] if a.cmd[:1] == ["--"] else a.cmd
        raise SystemExit(run(a.short, a.out or HERE / "out" / "nbox" / a.short, cmd))


if __name__ == "__main__":
    main()
