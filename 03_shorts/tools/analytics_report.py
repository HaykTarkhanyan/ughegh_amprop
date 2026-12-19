"""Channel analytics: collect the numbers of every published video on the four platforms, then build one report page.

Answers "how are the videos doing?" the same way every time (Hayk, 2026-12-06: "check analytics of the videos on the
4 platforms ... create a template page which ull use to answer to this question with plots ... make it reusable").

collect  Reads every <short>/published.json and saves analytics/snapshots/<YYYY-MM-DD-HHMM>.json (the record; the page
         is derived from the snapshots and can be rebuilt any time):
           YouTube    views, likes, comments        YouTube Data API (publish.py's token)
           Facebook   views, likes, comments        Graph API, the reel or video id from the URL (publish.py's Page token)
           Instagram  views, likes, comments,       Graph API: media list + media insights (instagram_manage_insights,
                      saves, shares, avg watch      added to the token on 9 Dec 2026, DECISIONS #51)
           TikTok     views, likes, comments,       the public video page over plain HTTP, no login, no browser: it embeds
                      saves, shares                 the counts as JSON (__UNIVERSAL_DATA_FOR_REHYDRATION__; DECISIONS #50)
         --manual FILE: {"<short>": {"<platform>": {"views": 82, "likes": 3, "comments": 0, "saves": 1}}} for numbers
         typed in by hand; they override the automatic ones. Nothing needs it any more; it is kept for an API that
         stops answering (then read the page by hand, PUBLISHING.md "Analytics").
         --skip PLATFORM=REASON (repeatable): leave out a platform whose API or page cannot be reached; the snapshot
         keeps its entries with no numbers and the reason (added 2026-12-06: the Instagram account was held at a
         "confirm you're human" check and the Graph API no longer found it).
         Also (added 2026-12-11, Hayk: "show in analytics when we get comments and also ... the follower count"):
           followers  per platform into the snapshot: YouTube subscribers (Data API), Facebook Page and Instagram
                      followers (Graph API), TikTok followers (the public profile page)
           comments   every comment the APIs list, with replies, into analytics/comments.json, which is git-ignored
                      (viewers' names and words stay out of this public repo; DECISIONS #62): YouTube through the
                      public API key YOUTUBE_DATA_API_KEY (the OAuth token's readonly scope cannot list comments),
                      Facebook and Instagram through the Page token (Instagram gives no commenter names without
                      instagram_manage_comments; the channel's own replies are recognised), TikTok only as counts
                      (the public page has no comment texts). Each comment keeps the time it was first seen.
report  analytics/report.html from all snapshots plus the early hand counts in views_log.json (layout of 9 Dec 2026,
         Hayk: "improve the ui ux of the analytics mini dashboard"): tiles per platform with the views gained since the
         newest snapshot at least 3 h older; one row per video (newest first) with views, change and likes per
         platform, each number linking to its post; views per video stacked by platform; growth since posting, one
         panel per video, x = days since it went up; growth speed (still growing, slowing or plateaued, from the
         snapshots); absolute likes with each post's views written under them; the full table;
         what is still missing. Standalone (Plotly inline), sections with a table of contents. Open it with html-review.

Usage (from 03_shorts/):
    python tools/analytics_report.py collect --manual analytics/manual.json
    python tools/analytics_report.py report
Runtime: collect ~3-5 s for the API calls plus ~1.5 s per TikTok video (8 s with four), report ~2 s.
"""
import argparse
import html
import json
import re
import statistics
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import plotly.graph_objects as go

SHORTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

log = setup("analytics_report")
OUT = SHORTS / "analytics"
SNAPS = OUT / "snapshots"
COMMENTS = OUT / "comments.json"   # git-ignored: viewers' names and words (DECISIONS #62)
TIKTOK_PROFILE = "https://www.tiktok.com/@ugheghamprop"
YT_API = "https://www.googleapis.com/youtube/v3"
YT_CHANNEL = "UCflbCf38rkyrOaRH8ZiloTg"   # public data is read with the API key: the OAuth token expires every 7 days
PLATFORMS = ["youtube", "facebook", "instagram", "tiktok"]
NAMES = {"youtube": "YouTube", "facebook": "Facebook", "instagram": "Instagram", "tiktok": "TikTok"}
# flag colours for the first three series (red, blue, orange), dark grey for the fourth
COLOURS = {"youtube": "#D90012", "facebook": "#0033A0", "instagram": "#F2A800", "tiktok": "#3C4043"}
METRICS = ["views", "likes", "comments", "saves", "shares"]


def published_videos():
    out = {}
    for f in sorted(SHORTS.glob("*/published.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        out[f.parent.name] = {p: d[p] for p in PLATFORMS if p in d}
    return out


TIKTOK_HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
                                "Chrome/131.0 Safari/537.36", "Accept-Language": "en-US,en;q=0.9"}


def tiktok_page_data(url):
    """The JSON a public TikTok page embeds (__DEFAULT_SCOPE__), read without login or browser. Raises if TikTok
    changes the page, rather than recording a wrong 0."""
    import requests

    r = requests.get(url, headers=TIKTOK_HEADERS, timeout=20)
    r.raise_for_status()
    m = re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', r.text, re.S)
    if not m:
        raise SystemExit(f"TikTok {url}: no __UNIVERSAL_DATA_FOR_REHYDRATION__ in the page (HTTP {r.status_code}, "
                         f"{len(r.text)} chars): the page changed or TikTok served a check page")
    return json.loads(m.group(1))["__DEFAULT_SCOPE__"]


def tiktok_stats(url):
    """Counts from a public TikTok video page."""
    item = tiktok_page_data(url).get("webapp.video-detail", {}).get("itemInfo", {}).get("itemStruct")
    if not item or "stats" not in item:
        raise SystemExit(f"TikTok {url}: the page has no video stats (deleted, private, or the JSON layout changed)")
    st = item["stats"]
    return {"views": int(st["playCount"]), "likes": int(st["diggCount"]), "comments": int(st["commentCount"]),
            "saves": int(st["collectCount"]), "shares": int(st["shareCount"])}


def yt_id(info):
    """The YouTube video id: publish.py records it as "id"; records added by hand (the webinar-1 long video) only
    have the URL."""
    if info.get("id"):
        return info["id"]
    m = re.search(r"(?:v=|youtu\.be/|/shorts/|/live/)([\w-]{11})", info.get("url", ""))
    if not m:
        raise SystemExit(f"no YouTube video id in {info}")
    return m.group(1)


def posted_time(info):
    """When the post went public: `public_at` for a scheduled or private-first post (its time may be followed by a
    note in brackets), otherwise `at`, when it was posted. Before 2026-12-11 a scheduled post counted from its upload
    (spicy_food: 02:01 instead of 10:00, Hayk Q5). A YouTube upload scheduled by publish.py has its release time in
    `publish_at`, so it needs no `public_at`."""
    pub = info.get("public_at")
    return pub.split()[0] if pub else info.get("publish_at") or info.get("at")


def is_public(info, now=None):
    """False while a scheduled post (`publish_at`) waits for its release time: it has no views to count yet."""
    if info.get("public_at") or not info.get("publish_at"):
        return True
    return parse_time(info["publish_at"]) <= (now or datetime.now(timezone.utc))


def parse_time(s):
    t = datetime.fromisoformat(s.replace("Z", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def followers(P, token, skip):
    """Follower count per platform (YouTube: subscribers)."""
    out = {}
    if "youtube" not in skip:
        st = yt_get("channels", P.secret("YOUTUBE_DATA_API_KEY"), part="statistics", id=YT_CHANNEL)["items"][0]["statistics"]
        out["youtube"] = int(st["subscriberCount"])
    if "facebook" not in skip:
        out["facebook"] = P.graph("GET", f"{P.GRAPH}/{P.secret('META_PAGE_ID')}",
                                  params={"fields": "followers_count", "access_token": token})["followers_count"]
    if "instagram" not in skip:
        out["instagram"] = P.graph("GET", f"{P.GRAPH}/{P.secret('META_IG_USER_ID')}",
                                   params={"fields": "followers_count", "access_token": token})["followers_count"]
    if "tiktok" not in skip:
        out["tiktok"] = int(tiktok_page_data(TIKTOK_PROFILE)["webapp.user-detail"]["userInfo"]["stats"]["followerCount"])
    return out


def yt_get(path, key, **params):
    """A YouTube Data API GET with the API key in a header, so no error message or log line can show it."""
    import requests

    try:
        r = requests.get(f"{YT_API}/{path}", params=params, headers={"X-goog-api-key": key}, timeout=20)
    except requests.RequestException as e:
        raise SystemExit(f"YouTube {path}: {type(e).__name__}") from None
    if not r.ok:
        raise SystemExit(f"YouTube {path} failed {r.status_code}: {r.text[:300]}")
    return r.json()


def graph_all(P, url, params):
    """Every item of a paged Graph API list."""
    out, d = [], P.graph("GET", url, params=params)
    while True:
        out += d.get("data", [])
        nxt = d.get("paging", {}).get("next")
        if not nxt:
            return out
        d = P.graph("GET", nxt)


def collect_comments(P, token, videos, yt_ids, ig_by_code, skip):
    """Every comment and reply the APIs list. One dict per comment: platform, video (episode folder or None for a
    channel video we do not track), video_url, at, author (None when the API withholds it), ours, text, likes,
    reply_to (the parent's id or None)."""
    found = []
    if "youtube" not in skip:
        by_id = {v: k for k, v in yt_ids.items()}
        cid = YT_CHANNEL
        key = P.secret("YOUTUBE_DATA_API_KEY")

        def yt_row(c, parent):
            s = c["snippet"]
            vid = s.get("videoId")
            return dict(id=f"yt:{c['id']}", platform="youtube", video=by_id.get(vid),
                        video_url=f"https://www.youtube.com/watch?v={vid}&lc={c['id']}", at=s["publishedAt"],
                        author=s["authorDisplayName"], ours=s.get("authorChannelId", {}).get("value") == cid,
                        text=s["textOriginal"], likes=s.get("likeCount", 0), reply_to=parent and f"yt:{parent}")

        page = None
        while True:
            d = yt_get("commentThreads", key, part="snippet,replies", allThreadsRelatedToChannelId=cid, maxResults=100,
                       **({"pageToken": page} if page else {}))
            for t in d["items"]:
                top = t["snippet"]["topLevelComment"]
                top["snippet"].setdefault("videoId", t["snippet"].get("videoId"))
                replies = t.get("replies", {}).get("comments", [])
                if t["snippet"]["totalReplyCount"] > len(replies):   # the thread holds only the first few replies
                    replies, rp = [], None
                    while True:
                        rd = yt_get("comments", key, part="snippet", parentId=top["id"], maxResults=100,
                                    **({"pageToken": rp} if rp else {}))
                        replies += rd["items"]
                        rp = rd.get("nextPageToken")
                        if not rp:
                            break
                found.append(yt_row(top, None))
                for c in replies:
                    c["snippet"].setdefault("videoId", top["snippet"]["videoId"])
                    found.append(yt_row(c, top["id"]))
            page = d.get("nextPageToken")
            if not page:
                break
    if "facebook" not in skip:
        page_id = P.secret("META_PAGE_ID")
        for k, plats in videos.items():
            info = plats.get("facebook")
            vid = re.search(r"/(?:reel|videos)/(\d+)", (info or {}).get("url") or "")
            if not vid:
                continue
            for c in graph_all(P, f"{P.GRAPH}/{vid.group(1)}/comments", {
                    "fields": "id,created_time,message,from,like_count,parent{id}", "filter": "stream", "limit": 100,
                    "access_token": token}):
                who = c.get("from") or {}
                found.append(dict(id=f"fb:{c['id']}", platform="facebook", video=k, video_url=info["url"],
                                  at=c["created_time"], author=who.get("name"), ours=who.get("id") == page_id,
                                  text=c.get("message", ""), likes=c.get("like_count", 0),
                                  reply_to=f"fb:{c['parent']['id']}" if c.get("parent") else None))
    if "instagram" not in skip:
        ig_user = P.secret("META_IG_USER_ID")
        for k, plats in videos.items():
            info = plats.get("instagram")
            code = re.search(r"/(?:reel|p)/([^/]+)", (info or {}).get("url") or "")
            m = ig_by_code.get(code.group(1)) if code else None
            if m is None:
                continue
            fields = "id,timestamp,text,like_count,user"
            for c in graph_all(P, f"{P.GRAPH}/{m['id']}/comments", {
                    "fields": f"{fields},replies{{{fields}}}", "limit": 100, "access_token": token}):
                for x, parent in [(c, None)] + [(r, c["id"]) for r in c.get("replies", {}).get("data", [])]:
                    found.append(dict(id=f"ig:{x['id']}", platform="instagram", video=k, video_url=info["url"],
                                      at=x["timestamp"], author=None, ours=(x.get("user") or {}).get("id") == ig_user,
                                      text=x.get("text", ""), likes=x.get("like_count", 0),
                                      reply_to=parent and f"ig:{parent}"))
    return found


def save_comments(found, at, skip):
    """Merge into analytics/comments.json: keep when each comment was first seen, keep a skipped platform's old
    comments as they were, and mark comments that no longer come back (deleted or hidden) as gone."""
    old = json.loads(COMMENTS.read_text(encoding="utf-8"))["comments"] if COMMENTS.exists() else []
    first = {c["id"]: c["first_seen"] for c in old}
    ids = {c["id"] for c in found}
    for c in found:
        c["first_seen"] = first.get(c["id"], at)
    kept = [c for c in old if c["platform"] in skip]
    gone = [dict(c, gone_since=c.get("gone_since") or at) for c in old if c["platform"] not in skip and c["id"] not in ids]
    allc = sorted(found + kept + gone, key=lambda c: parse_time(c["at"]), reverse=True)
    OUT.mkdir(exist_ok=True)
    COMMENTS.write_text(json.dumps({"at": at, "comments": allc}, ensure_ascii=False, indent=1), encoding="utf-8")
    new = [c for c in found if c["first_seen"] == at and c["id"] not in first]
    log.info(f"comments: {len(found)} listed ({len(new)} new since the last collect, {len(gone)} gone) -> {COMMENTS}")


def collect(manual_path, skip):
    import publish as P  # the API clients and tokens (imported here: report needs no credentials)

    for p, reason in skip.items():
        log.warning(f"{NAMES[p]} skipped: {reason}")
    videos = {}
    for key, plats in published_videos().items():
        live = {p: info for p, info in plats.items() if is_public(info)}
        if live:
            videos[key] = live
        else:
            log.info(f"{key}: scheduled, not public yet, left out")
    manual = json.loads(Path(manual_path).read_text(encoding="utf-8")) if manual_path else {}
    for key in manual:
        if key not in videos:
            raise SystemExit(f"--manual names {key!r}, which has no published.json")
    snap = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "videos": {}}
    yt_ids = {k: yt_id(v["youtube"]) for k, v in videos.items() if "youtube" in v}
    yt_stats = {}
    if yt_ids and "youtube" not in skip:
        r = yt_get("videos", P.secret("YOUTUBE_DATA_API_KEY"), part="statistics,snippet", id=",".join(yt_ids.values()))
        yt_stats = {it["id"]: it for it in r["items"]}
    token = P.secret("META_PAGE_TOKEN")
    ig_media = [] if "instagram" in skip else P.graph(
        "GET", f"{P.GRAPH}/{P.secret('META_IG_USER_ID')}/media",
        params={"fields": "id,permalink,like_count,comments_count,timestamp", "limit": 100, "access_token": token})["data"]
    ig_by_code = {re.search(r"/reel/([^/]+)", m["permalink"]).group(1): m for m in ig_media if "/reel/" in m.get("permalink", "")}
    for key, plats in videos.items():
        row = {}
        for p, info in plats.items():
            e = {"url": info.get("url"), "posted_at": posted_time(info)}
            if p in skip:
                e.update(unavailable=skip[p], source=f"unavailable: {skip[p]}")
            elif p == "youtube":
                it = yt_stats.get(yt_id(info))
                if it is None:
                    raise SystemExit(f"{key}: YouTube video {yt_id(info)} not returned by the API")
                e["posted_at"] = e["posted_at"] or it["snippet"]["publishedAt"]  # records made by hand have no "at"
                st = it["statistics"]
                e.update(views=int(st.get("viewCount", 0)), likes=int(st.get("likeCount", 0)), comments=int(st.get("commentCount", 0)),
                         title=it["snippet"]["title"], source="YouTube Data API")
            elif p == "facebook":
                vid = re.search(r"/(?:reel|videos)/(\d+)", info["url"])
                if not vid:
                    raise SystemExit(f"{key}: no video id in the Facebook URL {info['url']}")
                r = P.graph("GET", f"{P.GRAPH}/{vid.group(1)}", params={"fields": "views,comments.summary(true).limit(0),likes.summary(true).limit(0)", "access_token": token})
                e.update(views=r.get("views"), likes=r["likes"]["summary"]["total_count"], comments=r["comments"]["summary"]["total_count"], source="Graph API")
            elif p == "instagram":
                code = re.search(r"/(?:reel|p)/([^/]+)", info["url"]).group(1)   # a copied post link is /p/<code>/
                m = ig_by_code.get(code)
                if m is None:
                    raise SystemExit(f"{key}: Instagram reel {code} not in the account's media list")
                ins = P.graph("GET", f"{P.GRAPH}/{m['id']}/insights",
                              params={"metric": "views,saved,shares,ig_reels_avg_watch_time", "access_token": token})
                iv = {x["name"]: x["values"][0]["value"] for x in ins["data"]}
                e.update(views=iv["views"], likes=m.get("like_count"), comments=m.get("comments_count"), saves=iv["saved"],
                         shares=iv["shares"], avg_watch_s=round(iv["ig_reels_avg_watch_time"] / 1000, 1),
                         source="Graph API (insights)")
            elif p == "tiktok":
                e.update(tiktok_stats(info["url"]), source="TikTok public page (HTTP, no login)")
                time.sleep(6)  # a pause between page loads: with 11 videos and 1 s, TikTok served a check page (20 Dec 2026)
            man = manual.get(key, {}).get(p)
            if man:
                for k, v in man.items():
                    if k not in METRICS:
                        raise SystemExit(f"--manual {key}/{p}: unknown metric {k!r}")
                    e[k] = v
                e["source"] = (e.get("source", "") + " + typed in (--manual)").lstrip(" +")
            row[p] = e
        snap["videos"][key] = row
    snap["followers"] = followers(P, token, skip)
    save_comments(collect_comments(P, token, videos, yt_ids, ig_by_code, skip), snap["at"], skip)
    SNAPS.mkdir(parents=True, exist_ok=True)
    name = datetime.now().strftime("%Y-%m-%d-%H%M") + ".json"
    (SNAPS / name).write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    log.info(f"snapshot {SNAPS / name}: {len(snap['videos'])} videos")
    missing = [f"{k}/{p}" for k, row in snap["videos"].items() for p, e in row.items() if e.get("views") is None]
    if missing:
        log.warning(f"no views for: {', '.join(missing)} (pass them with --manual)")


# published videos that have no entry in episodes.json (records added by hand, newer Shorts)
LABEL_OVERRIDES = {
    "idiot_brain_ep1": "Webinar 1: body control (Long)",
    "motion_sickness": "Carsickness (Short)",
}
HIDDEN = {"idiot_brain_ep1"}   # collected (the Shorts' long-video link reads it) but not shown (Hayk, 2026-12-09)
GROWTH_WINDOW_H = 6       # growth speed: views gained since the newest point at least this many hours older
PLATEAU_PER_H = 0.5       # under this many views an hour (or under 5% of the average since posting): plateaued
BASELINE_MIN_HOURS = 3    # changes are shown against the newest snapshot at least this much older than the last one


def short_label(key):
    """A short English label: the episode's title before any bracket or comma, plus Short or Long (episodes.json)."""
    if key in LABEL_OVERRIDES:
        return LABEL_OVERRIDES[key]
    eps = json.loads((SHORTS / "episodes.json").read_text(encoding="utf-8"))
    eps = eps if isinstance(eps, list) else eps.get("episodes", [])
    e = next((x for x in eps if x["folder"] == key), None)
    if e is None:
        return key.replace("_", " ").capitalize()
    topic = re.sub(r"^Long video:\s*", "", e["title"]).split("(")[0].split(",")[0].strip()
    return f"{topic} ({'Long' if e['layout'] == 'landscape' else 'Short'})"


def local(t, fmt="%d %b %H:%M"):
    return t.astimezone().strftime(fmt).lstrip("0")


def age(hours):
    return f"{hours:.0f} h ago" if hours < 48 else f"{hours / 24:.0f} days ago"


def fig_html(fig, first):
    fig.update_layout(template="plotly_white", font=dict(family="system-ui, Segoe UI, sans-serif", size=13),
                      hoverlabel=dict(font_size=13), paper_bgcolor="rgba(0,0,0,0)")
    return fig.to_html(full_html=False, include_plotlyjs="inline" if first else False,
                       config={"displaylogo": False, "responsive": True})


def report():
    from plotly.subplots import make_subplots

    snaps = [json.loads(f.read_text(encoding="utf-8")) for f in sorted(SNAPS.glob("*.json"))]
    if not snaps:
        raise SystemExit("no snapshots yet: run collect first")
    last = snaps[-1]
    now = parse_time(last["at"])
    older = [s for s in snaps[:-1] if (now - parse_time(s["at"])).total_seconds() >= BASELINE_MIN_HOURS * 3600]
    base = older[-1] if older else None

    def first_posted(row):
        ts = [parse_time(e["posted_at"]) for e in row.values() if e.get("posted_at")]
        return min(ts) if ts else now

    keys = sorted((k for k in last["videos"] if k not in HIDDEN), key=lambda k: first_posted(last["videos"][k]),
                  reverse=True)   # newest first
    label = {k: short_label(k) for k in keys}

    def views(k, p, s=last):
        return s["videos"].get(k, {}).get(p, {}).get("views")

    def delta(k, p):
        """Views gained since the baseline snapshot. A post that went up after it counts from 0; a post that existed
        but was not tracked yet (a record added later) has no known change."""
        v = views(k, p)
        if v is None or base is None:
            return None
        if p not in base["videos"].get(k, {}):
            posted = last["videos"][k][p].get("posted_at")
            return v if posted and parse_time(posted) > parse_time(base["at"]) else None
        b = views(k, p, base)
        return None if b is None else v - b

    def dspan(d):
        if d is None:
            return ""
        cls = "up" if d > 0 else ("down" if d < 0 else "flat")
        return f'<span class="d {cls}">{"+" if d > 0 else ("±" if d == 0 else "")}{d:,}</span>'

    since = f"since {local(parse_time(base['at']))}" if base else ""

    # ---- KPI tiles
    def tile(name, colour, total, d, foot):
        return (f'<div class="tile" style="--c:{colour}"><div class="tname">{name}</div><div class="tval">{total}</div>'
                f'<div class="tfoot">{dspan(d)} {foot}</div></div>')

    cells = [(k, p) for k in keys for p in PLATFORMS if p in last["videos"][k]]
    measured = [(k, p) for k, p in cells if views(k, p) is not None]
    ds = [delta(k, p) for k, p in measured]
    tiles = [tile("All platforms", "#1d1d1f", f"{sum(views(k, p) for k, p in measured):,}",
                  sum(d for d in ds if d is not None) if base else None, since)]
    for p in PLATFORMS:
        mine = [(k, q) for k, q in cells if q == p]
        got = [(k, q) for k, q in mine if views(k, q) is not None]
        if not got:
            tiles.append(tile(NAMES[p], COLOURS[p], '<span class="q">not measured</span>', None,
                              f"{len(mine)} posts, views need an API permission"))
            continue
        dd = [delta(k, q) for k, q in got]
        foot = since + ("" if len(got) == len(mine) else f" · {len(got)} of {len(mine)} posts measured")
        tiles.append(tile(NAMES[p], COLOURS[p], f"{sum(views(k, q) for k, q in got):,}",
                          sum(d for d in dd if d is not None) if base else None, foot))

    # ---- followers per platform (stored from 11 Dec 2026; Hayk: "also i guess the follower count")
    fol = last.get("followers") or {}
    fbase = (base or {}).get("followers") or {}
    ftiles = []
    if fol:
        ftiles.append(tile("All platforms", "#1d1d1f", f"{sum(fol.values()):,}",
                           sum(fol[p] - fbase[p] for p in fol if p in fbase) if fbase else None, since if fbase else ""))
        for p in PLATFORMS:
            if p in fol:
                ftiles.append(tile(NAMES[p] + (" subscribers" if p == "youtube" else ""), COLOURS[p], f"{fol[p]:,}",
                                   fol[p] - fbase[p] if p in fbase else None, since if p in fbase else ""))
    followers_html = (f'<div class="tiles">{"".join(ftiles)}</div><p class="note">Followers of the channel on each '
                      f'platform (YouTube: subscribers). Counted from 11 Dec 2026; the change pill appears once an older '
                      f'snapshot has the counts too. The chart over time is further down.</p>'
                      if fol else '<p>No follower counts yet: run <code>collect</code>.</p>')

    # ---- comments (Hayk, 2026-12-11: "show in analytics when we get comments")
    prev = snaps[-2] if len(snaps) > 1 else None
    prev_at = parse_time(prev["at"]) if prev else None
    allc = json.loads(COMMENTS.read_text(encoding="utf-8"))["comments"] if COMMENTS.exists() else None

    def is_new(c):
        return prev_at is not None and parse_time(c["at"]) > prev_at

    def who(c):
        if c["ours"]:
            return "<b>you (the channel)</b>"
        if c.get("author"):
            return html.escape(c["author"])
        return ('<span class="q" title="Instagram gives no commenter names to our app">a viewer</span>'
                if c["platform"] == "instagram" else '<span class="q">name not given</span>')

    def crow(c, reply):
        new = ' <span class="badge new">new</span>' if is_new(c) else ""
        gone = ' <span class="badge gone">deleted or hidden</span>' if c.get("gone_since") else ""
        name = short_label(c["video"]) if c["video"] else "another video on the channel"
        t = parse_time(c["at"])
        when = local(t, "%d %b %H:%M" if t.year == now.year else "%d %b %Y")
        return (f'<tr{" class=reply" if reply else ""}><td>{when}{new}</td>'
                f'<td><span class="dot" style="background:{COLOURS[c["platform"]]}"></span>{NAMES[c["platform"]]}</td>'
                f'<td><a href="{html.escape(c["video_url"])}" target="_blank" rel="noopener">{html.escape(name)}</a></td>'
                f'<td>{"&#8627; " if reply else ""}{who(c)}</td>'
                f'<td class="ctext">{html.escape(c["text"]).replace(chr(10), "<br>")}{gone}</td><td class="n">{c["likes"]}</td></tr>')

    tt_new, tt_parts = 0, []
    for k in sorted(last["videos"], key=lambda k: first_posted(last["videos"][k]), reverse=True):
        n = last["videos"][k].get("tiktok", {}).get("comments")
        if not n:
            continue
        before = (prev or {}).get("videos", {}).get(k, {}).get("tiktok", {}).get("comments")
        grew = n - before if before is not None and n > before else 0
        tt_new += grew
        tt_parts.append(f'<a href="{html.escape(last["videos"][k]["tiktok"]["url"])}" target="_blank" rel="noopener">'
                        f'{html.escape(short_label(k))}</a> {n}' + (f' <span class="badge new">+{grew} new</span>' if grew else ""))
    tt_line = (("TikTok: " + ", ".join(tt_parts) + ". TikTok's public page gives only the count: read them in TikTok "
                "Studio &gt; Comments.") if tt_parts else
               "TikTok: no comments yet (its public page gives only counts, so TikTok comments appear here as a number).")
    n_new = tt_new
    if allc is None:
        comments_html = f"<p>No comment list yet: run <code>collect</code>.</p><p>{tt_line}</p>"
    else:
        ids = {c["id"] for c in allc}
        kids = {}
        for c in allc:
            if c.get("reply_to") in ids:
                kids.setdefault(c["reply_to"], []).append(c)
        tops = sorted((c for c in allc if c.get("reply_to") not in ids), key=lambda c: parse_time(c["at"]), reverse=True)
        crows = []
        for c in tops:
            crows.append(crow(c, False))
            crows += [crow(r, True) for r in sorted(kids.get(c["id"], []), key=lambda r: parse_time(r["at"]))]
        n_new += sum(is_new(c) for c in allc)
        live = [c for c in allc if not c.get("gone_since")]
        per = ", ".join(f"{NAMES[p]} {sum(c['platform'] == p for c in live)}" for p in ("youtube", "facebook", "instagram"))
        ccols = ('<colgroup><col style="width:13%"><col style="width:11%"><col style="width:17%"><col style="width:16%">'
                 '<col style="width:37%"><col style="width:6%"></colgroup>')
        comments_html = (
            f'<p><b>{n_new} new</b> since the previous check'
            + (f' ({local(prev_at)})' if prev_at else '') + f'. Listed: {per} (replies included). {tt_line}</p>'
            + (f'<table class="ct">{ccols}<tr><th>When</th><th>Platform</th><th>Video</th><th>Who</th><th>Comment</th>'
               f'<th class="n">Likes</th></tr>{"".join(crows)}</table>' if crows else "<p>No comments yet.</p>")
            + '<p class="note">Newest thread first, replies under their comment. "new" = written after the previous '
              'snapshot. Click the video to open the post. The texts come from <code>analytics/comments.json</code>, '
              'which stays out of git (viewers\' names and words, public repo).</p>')

    # ---- the videos table: one row per video, one column per platform; each ROW heat-scaled around its own median
    # (Hayk, 2026-12-09: "color coding per video pls, otherwise one viral video ruins the scale")
    rowvals = {k: [views(k, p) for p in PLATFORMS if views(k, p) is not None] for k in keys}

    def heat(v, vals):
        """Diverging background: green above the row's median, red below, white at it; alpha at most 0.4."""
        if v is None or len(vals) < 2:
            return ""
        med, lo, hi = statistics.median(vals), min(vals), max(vals)
        if v > med and hi > med:
            rgb, a = "10,125,50", 0.4 * (v - med) / (hi - med)
        elif v < med and med > lo:
            rgb, a = "217,0,18", 0.4 * (med - v) / (med - lo)
        else:
            return ""
        return f' style="background:rgba({rgb},{a:.2f})"'

    def vcell(k, p):
        e = last["videos"][k].get(p)
        if not e:
            return '<td class="n na">not posted</td>'
        tip = (", ".join(f"{m} {e[m]:,}" for m in METRICS if e.get(m) is not None)
               + (f", average watch {e['avg_watch_s']} s" if e.get("avg_watch_s") is not None else "") + f" · {e.get('source', '')}")
        v = e.get("views")
        num = (f'<a href="{html.escape(e["url"])}" target="_blank" rel="noopener">{v:,}</a>' if v is not None
               else f'<a class="q" href="{html.escape(e["url"])}" target="_blank" rel="noopener">?</a>')
        likes = "" if e.get("likes") is None else f'<div class="sub">{e["likes"]} like{"" if e["likes"] == 1 else "s"}</div>'
        return f'<td class="n" title="{html.escape(tip)}"{heat(v, rowvals[k])}>{num} {dspan(delta(k, p))}{likes}</td>'

    rows = []
    for k in keys:
        row = last["videos"][k]
        t0 = first_posted(row)
        kind = "Long" if label[k].endswith("(Long)") else "Short"
        name = re.sub(r"\s*\((Long|Short)\)$", "", label[k])
        tot = sum(views(k, p) or 0 for p in PLATFORMS)
        tot_d = [d for d in (delta(k, p) for p in PLATFORMS) if d is not None]
        rows.append(f'<tr><td><b>{html.escape(name)}</b> <span class="badge {kind.lower()}">{kind}</span>'
                    f'<div class="sub">posted {local(t0)} · {age((now - t0).total_seconds() / 3600)}</div></td>'
                    + "".join(vcell(k, p) for p in PLATFORMS)
                    + f'<td class="n tot">{tot:,} {dspan(sum(tot_d) if tot_d else None)}</td></tr>')
    cols = '<colgroup><col style="width:30%">' + '<col style="width:13%">' * 4 + '<col style="width:18%"></colgroup>'
    heads = "".join(f'<th class="n"><span class="dot" style="background:{COLOURS[p]}"></span>{NAMES[p]}</th>' for p in PLATFORMS)
    videos_table = (f'<table class="vt">{cols}<tr><th>Video</th>{heads}<th class="n">All platforms</th></tr>{"".join(rows)}</table>'
                    f'<p class="note">Newest first. Cell colour compares the platforms within each video: green above that '
                    f'video\'s own median, red below it, white at it (so a viral video does not wash out the others). '
                    f'The small pill = views gained {since or "(no older snapshot yet)"}. '
                    f'Click a number to open the post; '
                    f'hover it for comments, saves, shares and where the number came from. ? = not measured.</p>')

    figs, first = [], True

    # ---- 1. views per video, platforms stacked
    ylab = [label[k] for k in keys]
    f1 = go.Figure()
    for p in PLATFORMS:
        xs = [views(k, p) for k in keys]
        f1.add_bar(name=NAMES[p], y=ylab, x=[x or 0 for x in xs], orientation="h", marker_color=COLOURS[p],
                   text=[f"{x:,}" if x else "" for x in xs], textposition="inside", insidetextanchor="middle",
                   textfont=dict(color="#1d1d1f" if p == "instagram" else "white"),
                   hovertemplate=f"{NAMES[p]}: %{{x:,}} views<extra>%{{y}}</extra>")
    totals = [sum(views(k, p) or 0 for p in PLATFORMS) for k in keys]
    f1.add_scatter(x=totals, y=ylab, mode="text", text=[f"  <b>{t:,}</b>" for t in totals], textposition="middle right",
                   showlegend=False, hoverinfo="skip")
    f1.update_layout(barmode="stack", height=110 + 62 * len(keys), margin=dict(l=10, r=20, t=40, b=40),
                     yaxis=dict(autorange="reversed", automargin=True), xaxis=dict(title="views", range=[0, max(totals) * 1.14]),
                     uniformtext=dict(minsize=10, mode="hide"), legend=dict(orientation="h", y=1.02, yanchor="bottom", x=0, traceorder="normal"))
    figs.append(("views", "Views per video", fig_html(f1, first),
                 "Each bar is one video, split by platform; the bold number is the total."))
    first = False

    # ---- 2. growth since posting: one small panel per video
    points = {}
    for s in snaps:
        t = parse_time(s["at"])
        for k, row in s["videos"].items():
            for p, e in row.items():
                # only counts of the post that is up now (the survivorship Facebook Reel was deleted and posted again)
                if e.get("views") is not None and e.get("url") == last["videos"].get(k, {}).get(p, {}).get("url"):
                    points.setdefault((k, p), []).append((t, e["views"]))
    vlog = SHORTS / "views_log.json"
    if vlog.exists():
        for e in json.loads(vlog.read_text(encoding="utf-8")).get("entries", []):
            k, p = e["key"], e["platform"]
            posted = last["videos"].get(k, {}).get(p, {}).get("posted_at")
            if len(e["at"]) == 10 and posted:  # a date only ("about 1-2 h after posting"): placed 1.5 h after posting
                t = parse_time(posted) + timedelta(hours=1.5)
            else:
                t = parse_time(e["at"] if len(e["at"]) > 10 else e["at"] + "T12:00:00+00:00")
            points.setdefault((k, p), []).append((t, e["views"]))
    ncol = 2
    nrow = -(-len(keys) // ncol)
    f2 = make_subplots(rows=nrow, cols=ncol, subplot_titles=ylab, horizontal_spacing=0.07,
                       vertical_spacing=min(0.12, 0.5 / max(1, nrow - 1)))
    shown = set()
    for i, k in enumerate(keys):
        r, c = i // ncol + 1, i % ncol + 1
        for p in PLATFORMS:
            e = last["videos"][k].get(p, {})
            pts = sorted(points.get((k, p), []))
            if not pts or not e.get("posted_at"):
                continue
            t0 = parse_time(e["posted_at"])
            pts = [(t, v) for t, v in pts if t >= t0]   # hand counts from before a re-upload belong to the old post
            xs = [0.0] + [(t - t0).total_seconds() / 86400 for t, _ in pts]
            ys = [0] + [v for _, v in pts]
            f2.add_scatter(x=xs, y=ys, mode="lines+markers", line=dict(color=COLOURS[p], width=2.5), marker=dict(size=6),
                           name=NAMES[p], legendgroup=p, showlegend=p not in shown, row=r, col=c,
                           hovertemplate=f"{NAMES[p]}: %{{y:,}} views after %{{x:.1f}} days<extra></extra>")
            shown.add(p)
    f2.update_xaxes(ticksuffix=" d", rangemode="tozero", showgrid=True)
    f2.update_yaxes(rangemode="tozero")
    f2.update_layout(height=290 * nrow + 60, margin=dict(l=50, r=20, t=70, b=40),
                     legend=dict(orientation="h", y=1 + 40 / (290 * nrow), yanchor="bottom", x=0))
    for i, a in enumerate(f2.layout.annotations):   # panel titles, left-aligned over their panel
        a.update(font_size=14, xanchor="left", x=f2.layout[f"xaxis{'' if i == 0 else i + 1}"].domain[0])
    figs.append(("growth", "Growth since posting", fig_html(f2, first),
                 "One panel per video: views against days since it went up, so videos posted on different days compare "
                 "fairly. Each panel has its own scale. Dots are the snapshots (and the early hand counts in views_log.json); "
                 "the line starts at 0 when the post went up. A flat line means the platform stopped showing it."))

    # ---- 3. likes: the absolute count per post, its views written under it (Hayk, 2026-12-09)
    f3 = go.Figure()
    top = 1
    for p in PLATFORMS:
        ys, txt = [], []
        for k in keys:
            e = last["videos"][k].get(p, {})
            lk, vw = e.get("likes"), e.get("views")
            ys.append(lk)
            top = max(top, lk or 0)
            txt.append("" if lk is None else f"<b>{lk}</b>" + ("" if vw is None else f"<br>{vw:,} views"))
        f3.add_bar(name=NAMES[p], x=ylab, y=ys, marker_color=COLOURS[p], text=txt, textposition="outside",
                   textfont=dict(size=11), cliponaxis=False,
                   hovertemplate=f"{NAMES[p]}: %{{y}} likes<extra>%{{x}}</extra>")
    f3.update_layout(barmode="group", height=460, margin=dict(l=50, r=20, t=40, b=60), yaxis_title="likes",
                     yaxis=dict(range=[0, top * 1.45]), legend=dict(orientation="h", y=1.02, yanchor="bottom", x=0))
    figs.append(("likes", "Likes", fig_html(f3, first),
                 "Likes on each post (bold); the small number under it is that post's views. Hover for the exact count."))

    # ---- followers over time (the snapshots that have them)
    fsnaps = [s for s in snaps if s.get("followers")]
    f4 = go.Figure()
    for p in PLATFORMS:
        pts = [(parse_time(s["at"]).astimezone().replace(tzinfo=None), s["followers"][p]) for s in fsnaps if p in s["followers"]]
        if pts:
            f4.add_scatter(x=[t for t, _ in pts], y=[v for _, v in pts], mode="lines+markers+text", name=NAMES[p],
                           line=dict(color=COLOURS[p], width=2.5), marker=dict(size=7), text=[f"{v:,}" for _, v in pts],
                           textposition="top center", hovertemplate=f"{NAMES[p]}: %{{y:,}} followers, %{{x|%d %b %H:%M}}<extra></extra>")
    f4.update_layout(height=380, margin=dict(l=50, r=20, t=40, b=40), yaxis=dict(title="followers", rangemode="tozero"),
                     legend=dict(orientation="h", y=1.02, yanchor="bottom", x=0))
    figs.append(("followers_time", "Followers over time", fig_html(f4, first),
                 f"One dot per snapshot ({len(fsnaps)} so far; counted from 11 Dec 2026), in your local time. "
                 "YouTube shows subscribers."))

    # ---- growth speed: which posts still grow and which have plateaued (Hayk, 2026-12-09)
    def growth(k, p):
        e = last["videos"][k].get(p, {})
        pts = sorted(points.get((k, p), []))
        if not pts or not e.get("posted_at"):
            return None
        t_now, v_now = pts[-1]
        hours_up = max(1.0, (t_now - parse_time(e["posted_at"])).total_seconds() / 3600)
        life = v_now / hours_up
        earlier = [(t, v) for t, v in pts if (t_now - t).total_seconds() >= GROWTH_WINDOW_H * 3600]
        tol = max(2.0, 0.01 * v_now)
        flat_since = next(t for t, v in pts if v >= v_now - tol)
        if not earlier:
            return dict(status="new", gained=v_now, hours=hours_up, rate=life, life=life, flat_since=None)
        t0, v0 = earlier[-1]
        h = (t_now - t0).total_seconds() / 3600
        rate = (v_now - v0) / h
        if rate < max(PLATEAU_PER_H, 0.05 * life):
            status = "plateaued"
        elif rate < 0.5 * life:
            status = "slowing"
        else:
            status = "growing"
        return dict(status=status, gained=v_now - v0, hours=h, rate=rate, life=life, flat_since=flat_since)

    WORD = {"growing": "growing", "slowing": "slowing", "plateaued": "plateaued", "new": "too new"}
    grow_rows, still = [], []
    for k in keys:
        cells = []
        for p in PLATFORMS:
            if p not in last["videos"][k]:
                cells.append('<td class="na">not posted</td>')
                continue
            g = growth(k, p)
            if g is None:
                cells.append('<td class="na">no data</td>')
                continue
            if g["status"] in ("growing", "slowing", "new"):
                still.append(f"{html.escape(label[k])} on {NAMES[p]}")
            flat = (f'<div class="sub">flat at least since {local(g["flat_since"])}</div>'
                    if g["status"] == "plateaued" and g["flat_since"] else "")
            cells.append(f'<td class="g {g["status"]}"><b>{WORD[g["status"]]}</b>'
                         f'<div class="sub">{g["gained"]:+,} in {g["hours"]:.0f} h · {g["rate"]:.1f}/h '
                         f'(avg {g["life"]:.1f}/h)</div>{flat}</td>')
        grow_rows.append(f'<tr><td><b>{html.escape(label[k])}</b></td>{"".join(cells)}</tr>')
    gcols = '<colgroup><col style="width:24%">' + '<col style="width:19%">' * 4 + '</colgroup>'
    gheads = "".join(f'<th><span class="dot" style="background:{COLOURS[p]}"></span>{NAMES[p]}</th>' for p in PLATFORMS)
    growth_html = (f'<p>{"Still getting views: " + ", ".join(still) + "." if still else "Every post has plateaued."}</p>'
                   f'<table class="gt">{gcols}<tr><th>Video</th>{gheads}</tr>{"".join(grow_rows)}</table>'
                   f'<p class="note">Speed = views gained since the newest snapshot at least {GROWTH_WINDOW_H} h older, '
                   f'per hour; avg = views per hour since posting. Plateaued: under {PLATEAU_PER_H} views an hour or under 5% '
                   f'of its average; slowing: under half its average; growing: otherwise. "Flat at least since" is the first '
                   f'snapshot at today\'s count (within 1% or 2 views, since YouTube\'s counts wobble): the plateau began '
                   f'there or earlier, between snapshots. A post younger than '
                   f'{GROWTH_WINDOW_H} h shows "too new" with its average.</p>')

    # ---- the raw table
    raw = []
    for k in keys:
        for p in PLATFORMS:
            e = last["videos"][k].get(p)
            if not e:
                continue
            nums = "".join(f"<td class=n>{'-' if e.get(m) is None else f'{e[m]:,}'}</td>" for m in METRICS)
            aw = e.get("avg_watch_s")
            nums += f"<td class=n>{'-' if aw is None else f'{aw} s'}</td>"
            posted = local(parse_time(e["posted_at"])) if e.get("posted_at") else "-"
            raw.append(f'<tr><td>{html.escape(label[k])}</td><td><a href="{html.escape(e["url"])}" target="_blank" rel="noopener">{NAMES[p]}</a></td>'
                       f'{nums}<td>{posted}</td><td class="src">{html.escape(e.get("source", ""))}</td></tr>')
    rcols = '<colgroup><col style="width:22%"><col style="width:9%">' + '<col style="width:7%">' * (len(METRICS) + 1) + '<col style="width:11%"><col></colgroup>'
    missing = [f"{label[k]} on {NAMES[p]}" + (f" ({e['unavailable']})" if e.get("unavailable") else "")
               for k in keys for p, e in last["videos"][k].items() if e.get("views") is None]

    sections = [("overview", "Overview", f'<div class="tiles">{"".join(tiles)}</div>'),
                ("comments", "Comments", comments_html),
                ("followers", "Followers", followers_html),
                ("videos", "Every video", videos_table),
                ("speed", "Growth speed: still growing or plateaued?", growth_html)]
    sections += [(i, t, body + f'<p class="note">{note}</p>') for i, t, body, note in figs]
    sections.append(("table", "All numbers", f'<table class="raw">{rcols}<tr><th>Video</th><th>Platform</th>'
                     f'{"".join(f"<th class=n>{m}</th>" for m in METRICS)}<th class=n>avg watch</th><th>Posted</th><th>Source</th></tr>{"".join(raw)}</table>'))
    sections.append(("missing", "Not measured yet", f"""<ul>
      <li>{'Views missing for: ' + ', '.join(missing) if missing else 'Every post has a view count.'}</li>
      <li>Instagram reach and total watch time: the API gives them too (not stored yet); average watch time is in the table.</li>
      <li>YouTube watch time, average view duration, retention, traffic sources: need the YouTube Analytics API scope (<code>yt-analytics.readonly</code>), one re-consent in the browser.</li>
      <li>TikTok watch time and traffic sources: only in TikTok Studio (the public page gives views, likes, comments, saves and shares).</li>
      <li>Facebook watch time: needs <code>read_insights</code> on the Meta app.</li>
      <li>Instagram commenters' names: not collected (Hayk, 11 Dec: not needed; it would take <code>instagram_manage_comments</code> and a new token). The channel's own replies are recognised.</li>
      <li>TikTok comment texts: not on the public page (only the count); read them in TikTok Studio.</li>
      <li>YouTube's public counts move while it filters views (the survivorship Short read 304, then 243 five minutes later on 6 Dec): read one snapshot as rough, the trend as real.</li></ul>"""))
    toc = "".join(f'<a href="#{i}">{html.escape(t)}</a>' for i, t, _ in sections)
    body = "".join(f'<details open id="{i}"><summary>{html.escape(t)}</summary>{b}</details>' for i, t, b in sections)
    meta = (f"Numbers from <b>{local(now, '%d %b %Y, %H:%M')}</b> (your local time) · {len(snaps)} snapshots since "
            f"{local(parse_time(snaps[0]['at']), '%d %b')} · changes shown {since or 'once there is an older snapshot'}"
            + (f' · <a href="#comments"><b>{n_new} new comment{"" if n_new == 1 else "s"}</b></a>' if n_new else ""))
    page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ուղեղ Ամպրոպ · analytics {local(now, '%d %b %Y')}</title><style>
:root{{--ink:#1d1d1f;--muted:#6b6f76;--line:#e8e8ec;--bg:#f5f5f7;--card:#fff;--up:#0a7d32;--down:#b3261e}}
*{{box-sizing:border-box}} body{{margin:0;font:15px/1.5 system-ui,'Segoe UI',sans-serif;color:var(--ink);background:var(--bg)}}
nav{{position:fixed;left:0;top:0;bottom:0;width:210px;padding:24px 14px;background:var(--card);border-right:1px solid var(--line);overflow-y:auto}}
nav b{{display:block;margin:0 0 12px 10px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}}
nav a{{display:block;color:var(--ink);text-decoration:none;padding:7px 10px;border-radius:8px;border-left:3px solid transparent;font-size:14px}}
nav a:hover{{background:var(--bg)}} nav a.on{{background:#eef2fb;border-left-color:#0033A0;color:#0033A0;font-weight:600}}
main{{margin-left:210px;padding:22px 32px 70px;max-width:1240px}}
header h1{{margin:4px 0 2px;font-size:26px}} header p{{margin:0 0 6px;color:var(--muted)}}
@media (max-width:900px){{nav{{position:static;width:auto;border:0;border-bottom:1px solid var(--line)}} nav a{{display:inline-block}} main{{margin-left:0;padding:14px}}}}
details{{background:var(--card);border-radius:14px;padding:14px 20px 16px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06);scroll-margin-top:12px}}
summary{{font-size:18px;font-weight:700;cursor:pointer;margin-bottom:6px}} .note{{color:var(--muted);font-size:13px;margin:8px 0 0}}
.tiles{{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:6px}}
.tile{{border:1px solid var(--line);border-top:4px solid var(--c);border-radius:12px;padding:12px 14px}}
.tname{{font-size:13px;color:var(--muted);font-weight:600}} .tval{{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.25}}
.tfoot{{font-size:12.5px;color:var(--muted)}} .tile .q{{font-size:17px;font-weight:600}}
.d{{font-size:12.5px;font-weight:700;padding:1px 6px;border-radius:999px;white-space:nowrap}}
.d.up{{color:var(--up);background:#e6f4ea}} .d.flat{{color:var(--muted);background:#f0f0f3}} .d.down{{color:var(--down);background:#fce8e6}}
table{{border-collapse:collapse;width:100%;table-layout:fixed}} td,th{{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}}
th{{color:var(--muted);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}} .n{{text-align:right;font-variant-numeric:tabular-nums}}
.vt td{{font-size:15px}} .vt td.n a{{font-size:17px;font-weight:600}} .vt tr:hover td{{background:#fafafb}} .vt .tot{{font-weight:700;font-size:17px}}
a{{color:#0033A0;text-decoration:none}} a:hover{{text-decoration:underline}}
.sub{{font-size:12.5px;color:var(--muted);font-weight:400}} .na{{color:#b0b3b8;font-size:13px}} .q{{color:#9aa0a6}}
.dot{{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:1px}}
.badge{{font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;vertical-align:2px}} .badge.short{{background:#fff3d6;color:#8a5a00}} .badge.long{{background:#e8edf8;color:#0033A0}}
.raw td{{font-size:13.5px}} .gt td{{font-size:14px}} .g.growing{{background:#e6f4ea}} .g.slowing{{background:#fff4d6}}
.g.plateaued{{background:#f0f0f3;color:var(--muted)}} .g.new{{background:#e8edf8}} .src{{color:var(--muted);font-size:12.5px}}
.badge.new{{background:#e6f4ea;color:var(--up)}} .badge.gone{{background:#fce8e6;color:var(--down)}}
.ct td{{font-size:14px}} .ct tr.reply td{{background:#fafafb}} .ctext{{overflow-wrap:anywhere}}
</style></head><body><nav><b>Analytics</b>{toc}</nav><main><header><h1>Ուղեղ Ամպրոպ · how the videos are doing</h1><p>{meta}</p></header>{body}</main>
<script>
const links=[...document.querySelectorAll('nav a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));}}),{{rootMargin:'-15% 0px -75% 0px'}});
document.querySelectorAll('main details').forEach(d=>{{io.observe(d);d.addEventListener('toggle',()=>window.dispatchEvent(new Event('resize')));}});
</script></body></html>"""
    OUT.mkdir(exist_ok=True)
    (OUT / "report.html").write_text(page, encoding="utf-8")
    log.info(f"{OUT / 'report.html'}: {len(keys)} videos, {len(snaps)} snapshots, {(OUT / 'report.html').stat().st_size / 1e6:.1f} MB")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("collect")
    c.add_argument("--manual", help="JSON with numbers typed in by hand (now only Instagram views); they override the automatic ones")
    c.add_argument("--skip", action="append", default=[], metavar="PLATFORM=REASON",
                   help="leave out a platform that cannot be reached; the snapshot records the reason")
    sub.add_parser("report")
    args = ap.parse_args()
    t0 = time.time()
    if args.cmd == "collect":
        skip = {}
        for s in args.skip:
            p, _, reason = s.partition("=")
            if p not in PLATFORMS or not reason.strip():
                raise SystemExit(f"--skip {s!r}: give PLATFORM=REASON, PLATFORM one of {PLATFORMS}")
            skip[p] = reason.strip()
        collect(args.manual, skip)
    else:
        report()
    log.info(f"done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
