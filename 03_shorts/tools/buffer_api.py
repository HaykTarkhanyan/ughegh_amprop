"""TikTok and Instagram through Buffer, a service that both have approved (DECISIONS #111, #113). A scripted browser is against their terms.

    python tools/buffer_api.py who                 which accounts are connected (reads only)
    python tools/buffer_api.py posts               what is planned and what went wrong (reads only)
    python tools/buffer_api.py stats               views and average watch time of every post that is out, saved in analytics/buffer/ (reads only; Instagram's links are left out of that public file)
    python tools/buffer_api.py release <id> --at 2027-01-05T19:00+04:00 --yes   a draft gets its hour and goes out as Aik saw it
Posting itself: `python tools/publish.py post <short> --platforms tiktok,instagram --schedule 2027-01-05T19:00+04:00 [--draft] --yes`.

Key: BUFFER_API_KEY in 00_notes/.secrets/api_keys.env, made by Aik at https://publish.buffer.com/settings/api with the scopes for posts, account and assets. It is never printed.
Buffer takes no cover picture of ours, only a moment of the film. So our cover becomes the film's very last picture (TAIL frames), and that moment is chosen.
Documentation read on 1 January 2027: https://developers.buffer.com/guides/hosting-media.md , .../posts-and-scheduling.md , .../reference.md . Runtime: a 77 MB film about 20 s.
"""
import argparse
import base64
import json
import logging
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
from runlog import setup  # noqa: E402

log = logging.getLogger("buffer")
API, UPLOADS, PART = "https://api.buffer.com", "https://uploads.buffer.com/uploads", 48 * 1024 * 1024
TAIL, FPS = 3, 30
BUFFER_TEXT_MAX = 2200   # TikTok's text through Buffer (its help page, 2 January 2027); Instagram's own limit is the same


def key() -> str:
    import publish
    return publish.secret("BUFFER_API_KEY")


def ask(query: str, **variables) -> dict:
    r = requests.post(API, json={"query": query, "variables": variables}, headers={"Authorization": f"Bearer {key()}"}, timeout=60)
    if r.status_code != 200 or r.json().get("errors"):
        raise SystemExit(f"Buffer {r.status_code}: {r.text[:500]}")
    return r.json()["data"]


def channels() -> list[dict]:
    """Every connected account: organization, id, service, name."""
    orgs = ask("query { account { organizations { id } } }")["account"]["organizations"]
    q = "query C($o: OrganizationId!) { channels(input: {organizationId: $o}) { id name service type isDisconnected } }"
    return [{**c, "organization": o["id"]} for o in orgs for c in ask(q, o=o["id"])["channels"]]


def channel(service: str) -> dict:
    c = [x for x in channels() if x["service"] == service]
    if len(c) != 1:
        raise SystemExit(f"Buffer has {len(c)} accounts of {service}, need exactly one")
    if c[0].get("isDisconnected"):
        raise SystemExit(f"Buffer has lost the connection to {service}: Aik connects it again on publish.buffer.com")
    return c[0]


def with_cover(film: Path, cover: Path, out: Path) -> Path:
    """The film with our cover as its last TAIL pictures. The film itself is copied, not encoded again."""
    run = lambda *c: subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *map(str, c)], check=True)
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.ts", Path(d) / "b.ts"
        run("-i", film, "-c", "copy", "-bsf:v", "h264_mp4toannexb", a)
        run("-loop", 1, "-framerate", FPS, "-i", cover, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-frames:v", TAIL, "-t", TAIL / FPS, "-vf", "scale=1080:1920,format=yuv420p",
            "-c:v", "libx264", "-crf", 14, "-color_range", "tv", "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", "-c:a", "aac", "-b:a", "256k", b)
        run("-i", f"concat:{a}|{b}", "-c", "copy", "-bsf:a", "aac_adtstoasc", "-movflags", "+faststart", out)
    return out


def upload(film: Path, organization: str) -> str:
    """Send a film in parts (tus); returns the id by which a post names it."""
    size, h = film.stat().st_size, {"Authorization": f"Bearer {key()}", "Tus-Resumable": "1.0.0"}
    meta = ",".join(f"{k} {base64.b64encode(v.encode()).decode()}" for k, v in (("filename", film.name), ("organizationId", organization)))
    r = requests.post(UPLOADS, headers={**h, "Upload-Length": str(size), "Upload-Metadata": meta}, timeout=60)
    if r.status_code != 201:
        raise SystemExit(f"Buffer refuses the upload, {r.status_code}: {r.text[:300]}")
    url, at = requests.compat.urljoin(UPLOADS, r.headers["Location"]), 0
    with film.open("rb") as f:
        while at < size:
            part = f.read(PART)
            r = requests.patch(url, data=part, headers={**h, "Content-Type": "application/offset+octet-stream", "Upload-Offset": str(at)}, timeout=600)
            at += len(part)
            if r.status_code != (200 if at == size else 204):
                raise SystemExit(f"Buffer upload stopped at {at} of {size} bytes, {r.status_code}: {r.text[:300]}")
            log.info("%.0f of %.0f MB at Buffer", at / 1e6, size / 1e6)
    d = r.json()
    if d["status"] != "ready":
        raise SystemExit(f"Buffer cannot use the film: {d['status']}")
    return d["id"]


CREATE = """mutation P($i: CreatePostInput!) { createPost(input: $i) {
  ... on PostActionSuccess { post { id status dueAt } }
  ... on MutationError { message } } }"""


def post_input(service: str, channel_id: str, text: str, asset: str, cover_ms: int, due: int | None, draft: bool, ai: bool) -> dict:
    """What is sent to Buffer. Without an hour it has to be a draft: nothing goes out at once by mistake."""
    if not due and not draft:
        raise SystemExit(f"{service}: give --schedule (or --draft); posting at once is not built in on purpose")
    d = {"channelId": channel_id, "text": text, "schedulingType": "automatic", "mode": "customScheduled" if due else "addToQueue", "saveToDraft": draft,
         "assets": [{"video": {"id": asset, "metadata": {"thumbnailOffset": cover_ms}}}]}
    if due:
        d["dueAt"] = datetime.fromtimestamp(due, timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    meta = {**({"type": "reel", "shouldShareToFeed": True} if service == "instagram" else {}), **({"isAiGenerated": True} if ai else {})}
    if meta:
        d["metadata"] = {service: meta}
    return d


def create(**k) -> dict:
    d = ask(CREATE, i=post_input(**k))["createPost"]
    if "post" not in d:
        raise SystemExit(f"Buffer did not take the post: {d.get('message')}")
    return d["post"]


RELEASE = """mutation R($i: EditPostInput!) { editPost(input: $i) {
  ... on PostActionSuccess { post { id status dueAt channelService } }
  ... on MutationError { message } } }"""


def release(draft: str, due: int) -> dict:
    """Give a draft its hour: what Aik looked at goes out, without a second upload. Text, film, cover and kind of post stay as they are."""
    d = ask("query P($i: PostId!) { post(input: {id: $i}) { status } }", i=draft)["post"]
    if d["status"] != "draft":
        raise SystemExit(f"{draft} is no draft any more: {d['status']}")
    at = datetime.fromtimestamp(due, timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    r = ask(RELEASE, i={"id": draft, "mode": "customScheduled", "schedulingType": "automatic", "dueAt": at, "saveToDraft": False})["editPost"]
    if "post" not in r:
        raise SystemExit(f"Buffer did not take the change: {r.get('message')}")
    return r["post"]


def posts() -> list[dict]:
    q = """query L($o: OrganizationId!) { posts(first: 30, input: {organizationId: $o}) { edges { node { id status dueAt channelService externalLink error { message } text } } } }"""
    return [e["node"] for o in {c["organization"] for c in channels()} for e in ask(q, o=o)["posts"]["edges"]]


def stats() -> Path:
    """Numbers of every post that is out, also of those that were posted before Buffer: views, reactions, comments, shares, average seconds watched. Buffer fetches them once a day."""
    q = """query L($o: OrganizationId!) { posts(first: 50, input: {organizationId: $o}) { edges { node { status sentAt channelService externalLink metricsUpdatedAt metrics { type value } text } } } }"""
    rows = [{"service": n["channelService"], "sent": n["sentAt"], "url": "" if n["channelService"] == "instagram" else (n["externalLink"] or "").split("?")[0], "updated": n["metricsUpdatedAt"], "text": (n["text"] or "")[:60], **{m["type"]: m["value"] for m in n["metrics"] or []}}
            for o in {c["organization"] for c in channels()} for n in (e["node"] for e in ask(q, o=o)["posts"]["edges"]) if n["status"] == "sent"]
    out = Path(__file__).resolve().parents[1] / "analytics" / "buffer" / f"{datetime.now():%Y-%m-%d-%H%M}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(sorted(rows, key=lambda r: r["sent"]), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for r in sorted(rows, key=lambda r: -r.get("views", 0)):
        log.info("%s %s  %6.0f views  %5.1f s watched on average  %4.0f reactions  %3.0f shares  %s", r["service"], r["sent"][:10], r.get("views", 0), r.get("averageTimeWatched", 0), r.get("reactions", 0), r.get("shares", 0), r["text"][:34].replace("\n", " "))
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["who", "posts", "stats", "release"])
    ap.add_argument("draft", nargs="?", help="release: the draft's id, from `posts`")
    ap.add_argument("--at", help="release: the hour with a zone, e.g. 2027-01-05T19:00+04:00")
    ap.add_argument("--yes", action="store_true", help="release: really, with Aik's word")
    a = ap.parse_args()
    setup("buffer")
    if a.command == "release":
        at = datetime.fromisoformat(a.at or "1970-01-01T00:00+00:00")
        if not (a.draft and a.yes and at.tzinfo and at.timestamp() > datetime.now().timestamp() + 60):
            raise SystemExit("release: give the draft's id, --at with a zone and at least a minute ahead, and --yes")
        return log.info("released: %s", release(a.draft, int(at.timestamp())))
    if a.command == "stats":
        return log.info("saved: %s", stats())
    for x in channels() if a.command == "who" else posts():
        log.info(json.dumps(x, ensure_ascii=False)[:300])


if __name__ == "__main__":
    main()
