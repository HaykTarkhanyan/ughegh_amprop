"""Video tracker: a small local app for the channel's progress and plan (Hayk, 2026-12-05, Q53-Q55, DECISIONS #37).

Progress is read from the repo files on every page load, so it cannot drift:
  script   <folder>/beats.hy.json
  voiced   <folder>/audio/manifest.json (flagged when the clips no longer match the script)
  draft    render/out/drafts/<folder>/*_draft.mp4
  final    the file named by <folder>/publish.json "video"
  live     <folder>/published.json (link and time per platform)
The plan (ideas, priority, target week, next step, notes, release order) lives in plan_board.json and view counts in
views_log.json; both are edited from the page and versioned with git. YouTube views come from the Data API with
publish.py's token; Facebook, Instagram and TikTok views are typed in on the page.

Usage (from 03_shorts/): python tools/tracker.py [--port 8790] [--no-open]
Starts in under a second and serves http://127.0.0.1:8790 until Ctrl+C. Refreshing YouTube views takes about 1 s.
"""
import argparse
import hashlib
import json
import logging
import os
import re
import sys
import threading
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import episodes  # noqa: E402  (title, layout, length and voice state of an episode folder)
from runlog import setup as setup_logging  # noqa: E402

log = logging.getLogger("tracker")
SHORTS = Path(__file__).resolve().parents[1]
UI = Path(__file__).resolve().parent / "tracker_ui.html"
STAGES = ["idea", "script", "voiced", "draft", "final", "live"]
PLATFORMS = ["youtube", "facebook", "instagram", "tiktok"]
WEEK = re.compile(r"^\d{4}-W\d{2}$")
IDEA_ID = re.compile(r"^[A-Z]{1,3}\d{1,3}$")
FOLDER = re.compile(r"^[a-z0-9_]+$")
HEADER = "X-Tracker"   # browsers send a custom header cross-origin only after a CORS preflight, which this server never answers
LOCK = threading.Lock()


class PlanError(ValueError):
    """An edit that does not fit the schema (HTTP 400)."""


class Conflict(Exception):
    """plan_board.json changed on disk after the page loaded it (HTTP 409)."""


def plan_path():
    return SHORTS / "plan_board.json"


def views_path():
    return SHORTS / "views_log.json"


def now():
    return datetime.now().isoformat(timespec="minutes")


def read_json(p, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def write_json(p, data):
    tmp = p.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(tmp, p)


def file_hash(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:16] if p.exists() else "none"


def scan():
    """One row per folder that has a script, with its stage worked out from the files."""
    old = {e["folder"]: e for e in read_json(SHORTS / "episodes.json", [])}
    drafts_root = SHORTS / "render" / "out" / "drafts"
    rows = []
    for beats in sorted(SHORTS.glob("*/beats.hy.json")):
        folder = beats.parent
        name = folder.name
        e = episodes.episode(folder, old.get(name, {}))
        drafts = sorted((drafts_root / name).glob("*_draft.mp4"), key=lambda p: p.stat().st_mtime)
        final = read_json(folder / "publish.json", {}).get("video")
        final_ok = bool(final) and (SHORTS / final).exists()
        live = {k: {"url": v.get("url"), "at": v.get("at"), "id": v.get("id")}
                for k, v in read_json(folder / "published.json", {}).items() if k in PLATFORMS}
        if live:
            stage = "live"
        elif final_ok:
            stage = "final"
        elif drafts:
            stage = "draft"
        elif e["narration"]["narrator"]:
            stage = "voiced"
        else:
            stage = "script"
        rows.append({
            "key": name, "title": e["title"], "layout": e["layout"], "beats": e["beats"], "planned_s": e["planned_s"],
            "stage": stage, "approved": e["status"] == "approved",
            "voice_outdated": e["narration"]["matches_script"] is False,
            "draft": drafts[-1].relative_to(SHORTS).as_posix() if drafts else None,
            "draft_at": datetime.fromtimestamp(drafts[-1].stat().st_mtime).isoformat(timespec="minutes") if drafts else None,
            "final": final if final_ok else None, "published": live,
        })
    return rows


def latest_views(entries):
    """{key: {platform: newest entry}}; times are local ISO strings, so they sort as text."""
    out = {}
    for v in entries:
        cur = out.setdefault(v["key"], {}).get(v["platform"])
        if cur is None or v["at"] >= cur["at"]:
            out[v["key"]][v["platform"]] = v
    return out


def state():
    entries = read_json(views_path(), {"entries": []})["entries"]
    yt = [v["at"] for v in entries if v.get("source") == "youtube api"]
    return {"generated": now(), "stages": STAGES, "platforms": PLATFORMS, "episodes": scan(),
            "plan": read_json(plan_path(), {"ideas": [], "videos": {}, "release": []}),
            "plan_hash": file_hash(plan_path()), "views": latest_views(entries),
            "youtube_refreshed": max(yt) if yt else None}


def check_fields(d, where, extra=()):
    if not isinstance(d, dict):
        raise PlanError(f"{where}: expected an object")
    unknown = set(d) - {"priority", "target_week", "next_step", "notes", *extra}
    if unknown:
        raise PlanError(f"{where}: unknown fields {sorted(unknown)}")
    if d.get("priority") not in (None, 1, 2, 3):
        raise PlanError(f"{where}: priority must be 1, 2 or 3")
    if d.get("target_week") is not None and not WEEK.match(str(d["target_week"])):
        raise PlanError(f"{where}: target week must look like 2026-W50")
    for f in ("next_step", "notes", "title"):
        if f in d and not isinstance(d[f], str):
            raise PlanError(f"{where}: {f} must be text")


def validate_plan(plan, folders):
    if not isinstance(plan, dict) or set(plan) != {"ideas", "videos", "release"}:
        raise PlanError("the plan must have exactly: ideas, videos, release")
    ids = set()
    for i in plan["ideas"]:
        iid = i.get("id") if isinstance(i, dict) else None
        if not IDEA_ID.match(str(iid)):
            raise PlanError(f"bad idea id {iid!r} (letters then digits, like C3 or N1)")
        if iid in ids:
            raise PlanError(f"idea id {iid} is used twice")
        ids.add(iid)
        check_fields(i, f"idea {iid}", extra=("id", "title", "folder"))
        if not i.get("title", "").strip():
            raise PlanError(f"idea {iid} has no title")
        if i.get("folder") is not None and not FOLDER.match(str(i["folder"])):
            raise PlanError(f"idea {iid}: folder must be lowercase letters, digits and _")
    if not isinstance(plan["videos"], dict):
        raise PlanError("videos must be an object")
    for k, v in plan["videos"].items():
        if k not in folders:
            raise PlanError(f"videos: no episode folder {k}")
        check_fields(v, k)
    seen = set()
    for k in plan["release"]:
        if k not in folders | ids:
            raise PlanError(f"release plan: unknown item {k}")
        if k in seen:
            raise PlanError(f"release plan: {k} is listed twice")
        seen.add(k)


def save_plan(body):
    if not isinstance(body, dict) or set(body) != {"base", "plan"}:
        raise PlanError("expected {base, plan}")
    with LOCK:
        if body["base"] != file_hash(plan_path()):
            raise Conflict("plan_board.json changed on disk since this page loaded it: reload the page and redo the edit")
        validate_plan(body["plan"], {p.parent.name for p in SHORTS.glob("*/beats.hy.json")})
        write_json(plan_path(), body["plan"])
    log.info("plan saved: %d ideas, %d videos with notes, %d in the release plan",
             len(body["plan"]["ideas"]), len(body["plan"]["videos"]), len(body["plan"]["release"]))


def append_views(new):
    with LOCK:
        data = read_json(views_path(), {"entries": []})
        data["entries"].extend(new)
        write_json(views_path(), data)


def add_views(body):
    key, platform, n = body.get("key"), body.get("platform"), body.get("views")
    eps = {e["key"]: e for e in scan()}
    if key not in eps or platform not in eps[key]["published"]:
        raise PlanError(f"{key} is not published on {platform}")
    if not isinstance(n, int) or isinstance(n, bool) or n < 0:
        raise PlanError("views must be a whole number, 0 or more")
    entry = {"at": now(), "key": key, "platform": platform, "views": n, "source": "hand"}
    append_views([entry])
    log.info("views typed in: %s %s %d", key, platform, n)


def refresh_youtube():
    import publish   # here, not at the top: it pulls in the Google client only when needed
    ids = {}
    for e in scan():
        yt = e["published"].get("youtube")
        if yt:
            ids[yt.get("id") or publish.youtube_id(yt["url"])] = e["key"]
    if not ids:
        raise PlanError("no published.json has a YouTube link yet")
    try:
        service = publish.yt_service()
    except (SystemExit, Exception) as ex:   # yt_service exits on a missing or dead token
        raise RuntimeError(f"YouTube login failed ({ex}). Run: python tools/publish.py auth youtube "
                           "(tokens of an app in Testing last 7 days)") from None
    items = service.videos().list(part="statistics", id=",".join(ids)).execute().get("items", [])
    missing = set(ids) - {i["id"] for i in items}
    if missing:
        raise RuntimeError(f"YouTube returned no statistics for {sorted(missing)}; nothing saved")
    at = now()
    new = [{"at": at, "key": ids[i["id"]], "platform": "youtube", "views": int(i["statistics"]["viewCount"]),
            "source": "youtube api"} for i in items]
    append_views(new)
    log.info("YouTube views: %s", {v["key"]: v["views"] for v in new})


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        log.debug(fmt % args)

    def send(self, code, body, ctype="application/json; charset=utf-8"):
        data = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def host_ok(self):
        port = self.server.server_address[1]
        if self.headers.get("Host") in (f"127.0.0.1:{port}", f"localhost:{port}"):
            return True
        self.send(403, {"error": "wrong Host header"})   # blocks DNS-rebinding pages
        return False

    def guard(self, fn):
        try:
            self.send(200, fn())
        except PlanError as ex:
            log.error("refused: %s", ex)
            self.send(400, {"error": str(ex)})
        except Conflict as ex:
            log.error("conflict: %s", ex)
            self.send(409, {"error": str(ex)})
        except Exception as ex:
            log.exception("request failed")
            self.send(500, {"error": f"{type(ex).__name__}: {ex}"})

    def do_GET(self):
        if not self.host_ok():
            return
        if self.path == "/":
            return self.send(200, UI.read_bytes(), "text/html; charset=utf-8")
        if self.path == "/api/state":
            return self.guard(state)
        self.send(404, {"error": "not found"})

    def do_POST(self):
        if not self.host_ok():
            return
        if self.headers.get(HEADER) != "1":
            return self.send(403, {"error": f"missing {HEADER} header"})
        try:
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        except json.JSONDecodeError as ex:
            return self.send(400, {"error": f"bad JSON: {ex}"})
        routes = {"/api/plan": lambda: save_plan(body), "/api/views": lambda: add_views(body),
                  "/api/youtube": refresh_youtube}
        if self.path not in routes:
            return self.send(404, {"error": "not found"})
        self.guard(lambda: (routes[self.path](), state())[1])


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--port", type=int, default=8790)
    ap.add_argument("--no-open", action="store_true", help="do not open the browser")
    args = ap.parse_args()
    setup_logging("tracker")
    if not plan_path().exists():
        raise SystemExit(f"{plan_path()} is missing (it is kept in the repo)")
    s = state()   # fail now, not on the first page load, if a folder or file does not parse
    counts = {st: sum(e["stage"] == st for e in s["episodes"]) for st in STAGES[1:]}
    log.info("%d episodes %s, %d ideas", len(s["episodes"]), counts, len(s["plan"]["ideas"]))
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    url = f"http://127.0.0.1:{args.port}/"
    log.info("tracker on %s (Ctrl+C stops it)", url)
    if not args.no_open:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        log.info("stopped")


if __name__ == "__main__":
    main()
