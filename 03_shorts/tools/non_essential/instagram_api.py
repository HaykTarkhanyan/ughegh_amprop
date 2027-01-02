"""IN RESERVE, never used: Instagram goes through Buffer (DECISIONS #113).

Instagram through Meta's own API, "Instagram API with Instagram Login" (DECISIONS #111). Only our own films go out: no likes, comments, follows, no reading of other accounts.

    python tools/non_essential/instagram_api.py who              which account the key belongs to (reads only)
    python tools/non_essential/instagram_api.py watch <media id> views, reach and average watch time of one reel (reads only)
    python tools/non_essential/instagram_api.py renew            60 more days for the key. Run it through PowerShell, not Bash: Bash writes changed files into the session's transcript

Key: INSTAGRAM_TOKEN in 00_notes/.secrets/api_keys.env, made by Aik in the app's dashboard (Instagram > API setup with Instagram login > Generate token): 60 days, renewable when older than a day.
The film and the cover have to lie at public addresses; Instagram fetches them. A prepared post ("container") shows nowhere and dies after 24 hours; only `publish` makes it public. The API has no planned hour.
Documentation read on 1 January 2027: https://developers.facebook.com/documentation/instagram-platform/content-publishing . Never open instagram.com with a script (DECISIONS #86).
"""
import argparse
import json
import logging
import sys
import time
from pathlib import Path

import requests

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runlog import setup  # noqa: E402

log = logging.getLogger("instagram")
HOST = "https://graph.instagram.com"
API = f"{HOST}/v27.0"
ENV, CAPTION_MAX, TAGS_MAX = "INSTAGRAM_TOKEN", 2200, 5


def token() -> str:
    import publish
    return publish.secret(ENV)


def call(method: str, url: str, **fields) -> dict:
    """The key travels in the header, never in the address: addresses end up in logs."""
    r = requests.request(method, url, headers={"Authorization": f"Bearer {token()}"}, **({"params": fields} if method == "GET" else {"data": fields}), timeout=120)
    if r.status_code >= 400:
        raise SystemExit(f"Instagram {method} {url.rsplit('/', 1)[-1]} failed, {r.status_code}: {r.text[:400]}")
    return r.json()


def who() -> dict:
    return call("GET", f"{API}/me", fields="user_id,username,account_type")


def prepare(film_url: str, cover_url: str, caption: str, ai: bool = False) -> str:
    """A container: Instagram fetches film and cover, nothing is public."""
    if len(caption) > CAPTION_MAX or caption.count("#") > TAGS_MAX:
        raise SystemExit(f"Instagram: {len(caption)} characters and {caption.count('#')} hashtags, allowed are {CAPTION_MAX} and {TAGS_MAX}")
    return call("POST", f"{API}/{who()['user_id']}/media", media_type="REELS", video_url=film_url, cover_url=cover_url, caption=caption, share_to_feed="true", **({"is_ai_generated": "true"} if ai else {}))["id"]


def wait(container: str, polls: int = 10, every: int = 30) -> None:
    for _ in range(polls):
        d = call("GET", f"{API}/{container}", fields="status_code,status")
        log.info("container %s: %s", container, d["status_code"])
        if d["status_code"] == "FINISHED":
            return
        if d["status_code"] in ("ERROR", "EXPIRED"):
            raise SystemExit(f"Instagram cannot use the film: {d.get('status')}")
        time.sleep(every)
    raise SystemExit(f"container {container} is not ready after {polls * every} s")


def publish(container: str) -> dict:
    """From here on the reel is public."""
    wait(container)
    media = call("POST", f"{API}/{who()['user_id']}/media_publish", creation_id=container)["id"]
    return call("GET", f"{API}/{media}", fields="id,permalink,timestamp")


def watch(media: str) -> dict:
    d = call("GET", f"{API}/{media}/insights", metric="views,reach,ig_reels_avg_watch_time,ig_reels_video_view_total_time,likes,comments,shares,saved")
    return {m["name"]: m["values"][0]["value"] for m in d["data"]}


def renew() -> None:
    import publish as p
    d = call("GET", f"{HOST}/refresh_access_token", grant_type="ig_refresh_token")
    lines = p.ENV_FILE.read_text(encoding="utf-8").splitlines()
    hits = [i for i, l in enumerate(lines) if l.startswith(f"{ENV}=")]
    if len(hits) != 1:
        raise SystemExit(f"{ENV} stands {len(hits)} times in {p.ENV_FILE.name}")
    lines[hits[0]] = f"{ENV}={d['access_token']}"
    p.ENV_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    log.info("the key is good for %.0f more days", d["expires_in"] / 86400)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["who", "watch", "renew"])
    ap.add_argument("media", nargs="?")
    a = ap.parse_args()
    setup("instagram")
    if a.command == "renew":
        return renew()
    log.info(json.dumps(who() if a.command == "who" else watch(a.media), ensure_ascii=False))


if __name__ == "__main__":
    main()
