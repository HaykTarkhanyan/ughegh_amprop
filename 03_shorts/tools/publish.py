"""Post a finished video to YouTube, the Facebook Page and Instagram through their official APIs (PUBLISHING.md,
DECISIONS #27; TikTok stays a hand upload in TikTok Studio, Q34).

Written 2026-12-05 from the publishing research (_knowledge/short_videos/publishing_research_2026-11-26.md, Graph API
v27.0) and NOT yet tested against the live APIs (Hayk, Q14: "code all three, test later"). The first real run per
platform goes to a private / test post.

Usage (from 03_shorts/):
    python tools/publish.py plan <short>                       # dry run: what each platform would get (default)
    python tools/publish.py post <short> [--privacy private|unlisted|public]      # YouTube; Meta by hand (DECISIONS #86)
                                         [--schedule 2026-12-10T19:00+04:00] --yes
    python tools/publish.py cover <short>                       # set the YouTube cover (again) and check that the upright version is there
    python tools/publish.py auth youtube                        # one-time OAuth as the channel Gmail (opens a browser)
    python tools/publish.py check                               # YouTube: is the token alive, has every published Short its upright cover? Sends nothing to Meta
    python tools/publish.py check facebook                      # also asks Meta whether the Page's key works
    python tools/publish.py post <short> --platforms facebook --draft --yes       # a draft on the Page, seen by its own people only (DECISIONS #111)
    python tools/publish.py post <short> --platforms tiktok --schedule ... [--draft] --yes   # through Buffer (tools/buffer_api.py, DECISIONS #111)
    python tools/publish.py tiktok <short>                      # hand-off folder for the upload in TikTok Studio
    python tools/publish.py texts <short>                       # paste-ready texts + checklist for hand uploads
    python tools/publish.py record <short> <platform> <url> [--privacy unlisted]   # log a hand upload
Runtime: plan and check a few seconds; post = upload time (a 77 MB long video ~1-3 min per platform); texts and
record under a second.

Hand uploads (2026-12-05: no OAuth client or Meta token yet, so the zero-knowledge videos went up in the browser):
`texts` writes every platform's text to render/out/handoff/<short>/texts/ with a checklist of what each site needs;
`record` puts the resulting URL into published.json, so a Short's texts can link its long video on each platform.

Per episode, <short>/publish.json (no secrets, tracked in git):
    {"video": "render/out/final/ZkShort.mp4", "title": "...", "caption": "...", "hashtags": ["#..."],
     "long_video": "zero_knowledge", "ai_voice": true, "ai_label": false, "made_for_kids": false,
     "youtube_category": 27,
     "chapters": [["beat_key", "title"], ...], "links": [["label", "https://..."], ...],
     "thumbnail": "covers/zero_knowledge_short.jpg"}   (the cover on every platform; a vertical video without a 1080x1920 one is
     refused before anything is uploaded, DECISIONS #85: tools/make_covers.py makes it)
Results go to <short>/published.json (ids, URLs, times). A Short points to its long video from
<long_video>/published.json: on YouTube its YouTube URL, on Facebook the Facebook copy (YouTube if there is none), on
Instagram and TikTok, where caption links are not clickable, «Երկար տեսանյութը մեր էջում է։» if the long video is
there too (Hayk, Q47, 2026-12-05).

Secrets (never printed, never in the repo), in ~/OneDrive/Desktop/00_notes/.secrets/:
    api_keys.env: META_PAGE_ID, META_PAGE_TOKEN (a Page token from a long-lived user token; does not expire),
                  META_IG_USER_ID (the Instagram professional account linked to the Page)
    youtube_oauth_client_ugheghamprop.json (OAuth client of the Google Cloud project owned by the channel Gmail, Q13)
    youtube_token_ugheghamprop.json (written by `auth youtube`)
"""
import argparse
import json
import logging
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

import requests
from PIL import Image

SHORTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SHORTS / "tools"))
import lang  # noqa: E402
from runlog import setup  # noqa: E402

log = logging.getLogger("publish")

SECRETS = Path.home() / "OneDrive/Desktop/00_notes/.secrets"
ENV_FILE = SECRETS / "api_keys.env"
YT_CLIENT = SECRETS / "youtube_oauth_client_ugheghamprop.json"
YT_TOKEN = SECRETS / "youtube_token_ugheghamprop.json"
CHANNELS = SHORTS / "channels.json"   # one channel per language (DECISIONS #100): {"hy": {"name", "youtube": channel id or null}, "en": ...}; ids are public
YT_SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
GRAPH = "https://graph.facebook.com/v27.0"
GRAPH_VIDEO = "https://graph-video.facebook.com/v27.0"
REELS_MAX_S = 90          # Facebook video_reels accepts 3-90 s; longer videos go to /{page}/videos (no AI flag)
REELS_SCHEDULE_MAX_DAYS = 29   # Reels: 10 min to 29 days ahead; /videos: 10 min to 6 months (docs, 2026-12-05)
IG_POLLS, IG_POLL_S = 5, 60    # Meta: check a container "once per minute, for no more than 5 minutes"
IG_HASHTAGS_MAX = 5       # Instagram is rolling out a 5-hashtag cap
IG_CAPTION_MAX = 2200
TIKTOK_CAPTION_MAX = 4000
YT_TITLE_MAX = 100
PLATFORMS = ("youtube", "facebook", "instagram", "tiktok")
LONG_LINK = "Երկար տեսանյութը՝"      # Shorts point to their long video (DECISIONS #27)
LONG_ON_PAGE = "Երկար տեսանյութը մեր էջում է։"   # Instagram / TikTok: caption links are not clickable (Q47)
LONG_ON_YOUTUBE = "Երկար տեսանյութը մեր YouTube ալիքում է։"  # Hayk, Q49 (2026-12-08): where links are not clickable and the long video is only on YouTube
CLICKABLE = ("youtube", "facebook")   # platforms where a link in the text works
CREDITS_HEAD = "Նկարներ՝"
LINKS_HEAD = "Աղբյուրներ ու ավելին (անգլերեն)՝"   # YouTube and Facebook only: links are not clickable on IG
# fact-check points the video kept as they are, told in the description instead (Hayk, 2026-12-06: "regarding factual
# claims that didn't go into the video u can put some in the descriptions"); every platform, they hold no links
NOTES_HEAD = "Ճշգրտումներ՝"
ENGLISH = {LONG_LINK: "The long video:", LONG_ON_PAGE: "The long video is on our page.", LONG_ON_YOUTUBE: "The long video is on our YouTube channel.",
           CREDITS_HEAD: "Pictures:", LINKS_HEAD: "Sources and more:", NOTES_HEAD: "Notes:"}


def said(m, line):
    """One of the fixed lines above in the language of the film."""
    return line if m.get("lang", "hy") == "hy" else ENGLISH[line]


# ---------- inputs ----------
def secret(name):
    """A value from the environment or api_keys.env; the value is never logged."""
    val = os.environ.get(name)
    if not val and ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith(name + "="):
                val = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not val:
        raise SystemExit(f"{name} not found in the environment or in {ENV_FILE}")
    return val


def load_meta(short):
    p = SHORTS / short / "publish.json"
    if not p.exists():
        raise SystemExit(f"{p} missing: write the episode's publish metadata first (see this tool's docstring)")
    m = json.loads(p.read_text(encoding="utf-8"))
    for k in ("video", "title", "caption"):
        if not m.get(k):
            raise SystemExit(f"{p}: '{k}' is required")
    if len(m["title"]) > YT_TITLE_MAX:
        raise SystemExit(f"{p}: title is {len(m['title'])} characters, YouTube allows {YT_TITLE_MAX}")
    video = (SHORTS / m["video"]).resolve()
    if not video.exists():
        raise SystemExit(f"{p}: video {video} does not exist")
    m["video_path"] = video
    m["short"] = short
    m["lang"] = lang.channel_of(SHORTS / short)
    if m.get("thumbnail"):
        th = (SHORTS / m["thumbnail"]).resolve()
        if not th.exists() or th.stat().st_size > 2_000_000:
            raise SystemExit(f"{p}: thumbnail {th} is missing or over YouTube's 2 MB limit")
        m["thumbnail_path"] = th
    m.setdefault("hashtags", [])
    m.setdefault("ai_voice", True)        # every video so far is narrated by the Gemini TTS voice
    m.setdefault("ai_label", False)       # no AI label on any platform since 2026-12-12 (Hayk, DECISIONS #68)
    m.setdefault("made_for_kids", False)
    m.setdefault("youtube_category", 27)  # Education
    return m


def probe(video):
    """Duration in seconds, width and height (ffprobe)."""
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-show_entries", "format=duration", "-of", "json", str(video)],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    return float(j["format"]["duration"]), j["streams"][0]["width"], j["streams"][0]["height"]


def need_cover(m, w, h):
    """Every Short goes out with its own cover, made for the profile grids (DECISIONS #85). Called before anything is uploaded or handed off."""
    if h <= w:
        return  # a landscape long video: its thumbnail is optional here
    how = (f"add {m['short']} to covers/covers.json, run `python tools/make_covers.py {m['short']}`, show it to Aik, "
           f"then put \"thumbnail\": \"covers/{m['short']}.jpg\" into publish.json (PUBLISHING.md, Covers)")
    if not m.get("thumbnail_path"):
        raise SystemExit(f"{m['short']}: no cover. {how}")
    with Image.open(m["thumbnail_path"]) as im:
        if im.size != (1080, 1920):
            raise SystemExit(f"{m['short']}: the cover {m['thumbnail_path'].name} is {im.width}x{im.height}, a Short needs 1080x1920. {how}")


def published(short):
    p = SHORTS / short / "published.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def record(short, platform, entry):
    """Write one platform's entry. The same post (same link, or an entry that had no link yet, e.g. a scheduled one)
    keeps its other fields; another link is another post, so the old entry is replaced and logged."""
    p = SHORTS / short / "published.json"
    data = published(short)
    old = data.get(platform) or {}
    if old.get("url") and entry.get("url") and old["url"] != entry["url"]:
        log.warning(f"{short}/{platform}: replacing the entry of another post, {json.dumps(old, ensure_ascii=False)}")
        old = {}
    data[platform] = {**old, **entry}
    tmp = p.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, p)
    log.info(f"recorded {platform} in {p}")


def chapters(m):
    """YouTube chapter lines from publish.json "chapters" ([[beat key, title], ...]) and the beat start times in
    render/src/data/<short>.json. YouTube needs the first at 0:00, at least 3, each at least 10 s long."""
    spec = m.get("chapters")
    if not spec:
        return None
    tl = json.loads((SHORTS / "render" / "src" / "data" / f"{m['short']}.json").read_text(encoding="utf-8"))
    starts = {b["key"]: b["start"] for b in tl["beats"]}
    missing = [k for k, _ in spec if k not in starts]
    if missing:
        raise SystemExit(f"chapters: beats {missing} are not in the {m['short']} timeline")
    times = [0.0 if i == 0 else starts[k] for i, (k, _) in enumerate(spec)]
    if starts[spec[0][0]] > 1.0:
        raise SystemExit(f"chapters: the first chapter's beat {spec[0][0]} starts at {starts[spec[0][0]]:.1f} s, not 0:00")
    ends = times[1:] + [tl["duration"]]
    short = [spec[i][1] for i in range(len(spec)) if ends[i] - times[i] < 10]
    if len(spec) < 3 or short or times != sorted(times):
        raise SystemExit(f"chapters: need >= 3 in order, each >= 10 s (too short: {short})")
    return "\n".join(f"{int(t // 60)}:{int(t % 60):02d} {title}" for t, (_, title) in zip(times, spec))


def long_line(long_short, platform):
    """How a Short points to its long video on one platform: a link to the platform's own copy where links are
    clickable (Facebook falls back to the YouTube link), «... մեր էջում է» where they are not, and only when the long
    video is really there. None (with a warning) when there is nothing true to say yet."""
    pub = published(long_short)
    if platform in CLICKABLE:
        own = pub.get(platform) or pub.get("youtube")
        if own:
            return f"{LONG_LINK} {own['url']}"
    elif pub.get(platform):
        return LONG_ON_PAGE
    elif pub.get("youtube"):
        return LONG_ON_YOUTUBE
    log.warning(f"long video {long_short} is not on {platform} yet; the pointer to it is left out")
    return None


def text_for(m, platform):
    """The description / caption: the episode caption, YouTube chapters, the long-video link (Shorts), the image
    credits, hashtags."""
    parts = [m["caption"].strip()]
    ch = chapters(m) if platform == "youtube" else None
    if ch:
        parts.append(ch)
    if m.get("long_video"):
        line = long_line(m["long_video"], platform)
        if line:
            parts.append(line)
    if m.get("notes"):
        parts.append(said(m, NOTES_HEAD) + "\n" + "\n".join(f"- {n}" for n in m["notes"]))
    if m.get("links") and platform in CLICKABLE:
        parts.append(said(m, LINKS_HEAD) + "\n" + "\n".join(f"{label}{'՝' if m.get('lang', 'hy') == 'hy' else ':'} {url}" for label, url in m["links"]))
    credits = SHORTS / m["short"] / "assets" / "credits.txt"   # written by tools/fetch_commons.py
    if credits.exists():
        ctext = credits.read_text(encoding="utf-8").strip()
        if platform not in CLICKABLE:
            # links are not clickable there: drop the URLs, keep author, licence and changes (2026-12-06: with the
            # URLs the survivorship caption was 2,334 characters, over Instagram's 2,200)
            ctext = re.sub(r" \(https?://(?:[^()\s]|\([^()\s]*\))*\)", "", ctext)   # a URL may hold "(cropped)"
        parts.append(said(m, CREDITS_HEAD) + "\n" + ctext)
    tags = [h for h in m["hashtags"] if platform == "youtube" or h.lower() != "#shorts"]   # a YouTube-only tag
    tags = tags[:IG_HASHTAGS_MAX] if platform == "instagram" else tags
    if tags:
        parts.append(" ".join(tags))
    text = "\n\n".join(parts)
    if platform == "instagram" and len(text) > IG_CAPTION_MAX:
        raise SystemExit(f"Instagram caption is {len(text)} characters, the limit is {IG_CAPTION_MAX}")
    return text


def schedule_ts(s):
    """ISO time with an offset -> unix seconds; refuses naive times (the zone must be explicit)."""
    if not s:
        return None
    dt = datetime.fromisoformat(s)
    if dt.tzinfo is None:
        raise SystemExit(f"--schedule {s}: give the time zone, e.g. 2026-12-10T19:00+04:00")
    if dt.timestamp() < time.time() + 15 * 60:
        raise SystemExit(f"--schedule {s} is less than 15 minutes ahead (Facebook needs 10 min to 6 months)")
    return int(dt.timestamp())


def fb_route(duration, width, height):
    return "reels" if duration <= REELS_MAX_S and height > width else "videos"


# ---------- YouTube ----------
def yt_token(code):
    """The login of the channel for this language: a file each, so that one can never stand in for the other."""
    return YT_TOKEN if code == "hy" else YT_TOKEN.with_name(f"youtube_token_{code}.json")


def right_channel(yt, code):
    """Stop unless this login belongs to the channel of this language. Both channels hang on one Google account, and the login page asks which one: one wrong click there would send English films to
    the Armenian channel."""
    c = json.loads(CHANNELS.read_text(encoding="utf-8")).get(code) or {}
    if not c.get("youtube"):
        raise SystemExit(f"there is no {lang.LANGUAGES[code].name} channel in {CHANNELS.name} yet: nothing is sent. Make the channel, then `publish.py auth youtube --lang {code}`")
    got = yt.channels().list(part="snippet", mine=True).execute()["items"]
    if [g["id"] for g in got] != [c["youtube"]]:
        raise SystemExit(f"this login belongs to {[g['snippet']['title'] for g in got]}, the {lang.LANGUAGES[code].name} films go to {c['name']!r}: nothing is sent. Log in again: `publish.py auth youtube --lang {code}`")
    return got[0]["snippet"]["title"]


def yt_service(code="hy"):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    file = yt_token(code)
    if not file.exists():
        raise SystemExit(f"{file} missing: run `python tools/publish.py auth youtube{'' if code == 'hy' else ' --lang ' + code}` once (as the channel Gmail)")
    creds = Credentials.from_authorized_user_file(str(file), YT_SCOPES)
    if not creds.valid:
        if not (creds.expired and creds.refresh_token):
            raise SystemExit("YouTube token is invalid and cannot be refreshed: run `auth youtube` again")
        creds.refresh(Request())
        file.write_text(creds.to_json(), encoding="utf-8")
    yt = build("youtube", "v3", credentials=creds)
    right_channel(yt, code)
    return yt


def yt_auth(code="hy"):
    from google_auth_oauthlib.flow import InstalledAppFlow
    if not YT_CLIENT.exists():
        raise SystemExit(f"{YT_CLIENT} missing: create a Desktop OAuth client in the channel Gmail's Google Cloud project")
    creds = InstalledAppFlow.from_client_secrets_file(str(YT_CLIENT), YT_SCOPES).run_local_server(port=0)
    yt_token(code).write_text(creds.to_json(), encoding="utf-8")
    log.info(f"YouTube token saved to {yt_token(code)} (not printed)")
    from googleapiclient.discovery import build
    got = build("youtube", "v3", credentials=creds).channels().list(part="snippet", mine=True).execute()["items"]
    log.info(f"this login belongs to: {[(g['snippet']['title'], g['id']) for g in got]}. The id has to stand in {CHANNELS.name} under {code!r}")


def yt_body(m, privacy, sched):
    status = {"privacyStatus": "private" if sched else privacy, "selfDeclaredMadeForKids": m["made_for_kids"],
              # YouTube's altered-or-synthetic disclosure (a real person, event or realistic scene): off since DECISIONS #68
              "containsSyntheticMedia": bool(m["ai_label"])}
    if sched:
        status["publishAt"] = datetime.fromtimestamp(sched).astimezone().isoformat()
    return {"snippet": {"title": m["title"], "description": text_for(m, "youtube"),
                        "tags": [h.lstrip("#") for h in m["hashtags"]], "categoryId": str(m["youtube_category"]),
                        "defaultLanguage": m.get("lang", "hy"), "defaultAudioLanguage": m.get("lang", "hy")},
            "status": status,
            # since 2026-11-16 an omitted value no longer means "no paid placement": send false explicitly
            "paidProductPlacementDetails": {"hasPaidProductPlacement": False}}


def yt_cover(yt, vid, m, wait_s=1800):
    """Set the cover and prove that it is there. YouTube takes a Short's upright cover only once the video is processed (API, 3 November 2026);
    set earlier, it keeps just the wide version and the Shorts tab shows a frame of its own (amberd_road, 27 December 2026)."""
    from googleapiclient.http import MediaFileUpload
    path = m["thumbnail_path"]
    again = f"YouTube video {vid} is up and recorded, but its cover is not right. Run: python tools/publish.py cover {m['short']}"
    with Image.open(path) as im:
        upright = im.height > im.width

    def state():
        items = yt.videos().list(part="snippet,processingDetails", id=vid).execute().get("items", [])
        if not items:
            raise SystemExit(f"{again} (YouTube does not return the video)")
        return items[0]["processingDetails"]["processingStatus"], items[0]["snippet"].get("thumbnails", {})

    t0 = time.time()
    while (status := state()[0]) != "succeeded":
        if status != "processing" or time.time() - t0 > wait_s:
            raise SystemExit(f"{again} (processing: {status} after {time.time() - t0:.0f} s)")
        log.info(f"YouTube is still processing the video, {time.time() - t0:.0f} s; the cover comes after that")
        time.sleep(15)
    try:
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(path), mimetype="image/png" if path.suffix.lower() == ".png" else "image/jpeg")).execute()
    except Exception as e:  # the video is up and recorded; say so instead of losing that
        raise SystemExit(f"{again} (a custom thumbnail needs a verified channel): {e}") from e
    for _ in range(12):
        if not upright or "shortsAspectRatio" in state()[1]:
            log.info(f"YouTube cover set from {path.name}" + (", upright version confirmed" if upright else ""))
            return
        time.sleep(5)
    raise SystemExit(f"{again} (no upright version after 60 s)")


def yt_covers_missing(yt):
    """The published Shorts whose upright cover YouTube does not have."""
    ids = {}
    for p in SHORTS.glob("*/published.json"):
        if lang.channel_of(p.parent) != "hy":  # `check` asks the Armenian channel
            continue
        y, spec = json.loads(p.read_text(encoding="utf-8")).get("youtube"), p.parent / "publish.json"
        cover = json.loads(spec.read_text(encoding="utf-8")).get("thumbnail") if y and spec.exists() else None
        if cover:
            with Image.open(SHORTS / cover) as im:
                if im.height > im.width:
                    ids[y.get("id") or youtube_id(y["url"])] = p.parent.name
    have = {v["id"] for i in range(0, len(ids), 50) for v in yt.videos().list(part="snippet", id=",".join(list(ids)[i:i + 50])).execute()["items"] if "shortsAspectRatio" in v["snippet"]["thumbnails"]}
    return sorted(s for vid, s in ids.items() if vid not in have)


def yt_post(short, m, privacy, sched):
    from googleapiclient.http import MediaFileUpload
    yt = yt_service(m["lang"])
    req = yt.videos().insert(part="snippet,status,paidProductPlacementDetails", body=yt_body(m, privacy, sched),
                             media_body=MediaFileUpload(str(m["video_path"]), mimetype="video/mp4",
                                                        chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st:
            log.info(f"YouTube upload {st.progress() * 100:.0f}%")
    vid = resp["id"]
    record(short, "youtube", {"id": vid, "url": f"https://www.youtube.com/watch?v={vid}", "privacy": resp["status"]["privacyStatus"],
                              "publish_at": resp["status"].get("publishAt"), "at": datetime.now().astimezone().isoformat()})
    if m.get("thumbnail_path"):
        yt_cover(yt, vid, m)


# ---------- Meta: Facebook Page and Instagram ----------
def graph(method, url, **kw):
    r = requests.request(method, url, timeout=600, **kw)
    if r.status_code >= 400:
        # Graph errors carry no token; still never log the request (its params hold the token)
        raise SystemExit(f"Graph API {method} {url.split('?')[0]} failed {r.status_code}: {r.text[:500]}")
    return r.json()


def ai_flag(m):
    """Meta's AI label field, sent only when the label is on; left out otherwise, never sent as "false"."""
    return {"is_ai_generated": "true"} if m["ai_label"] else {}


def fb_state(sched, draft):
    """What a Page video is right after the upload. A draft is seen only by people who run the Page (Business Suite > Content > Drafts)."""
    if draft and sched:
        raise SystemExit("--draft and --schedule exclude each other")
    if draft:
        return {"published": "false", "unpublished_content_type": "DRAFT"}
    return {"published": "false", "scheduled_publish_time": str(sched)} if sched else {"published": "true"}


def fb_look(vid):
    """What the Page says about one of its videos: to see that a draft is a draft and has our cover."""
    d = graph("GET", f"{GRAPH}/{vid}", params={"fields": "id,title,length,published,status,permalink_url,format,created_time,scheduled_publish_time", "access_token": secret("META_PAGE_TOKEN")})
    th = graph("GET", f"{GRAPH}/{vid}/thumbnails", params={"access_token": secret("META_PAGE_TOKEN")}).get("data", [])
    d["format"] = [(f.get("width"), f.get("height")) for f in d.get("format", [])]
    d["covers"] = [(t.get("width"), t.get("height"), "chosen" if t.get("is_preferred") else "") for t in th]
    return d


def fb_post(short, m, sched, draft=False):
    page, token = secret("META_PAGE_ID"), secret("META_PAGE_TOKEN")
    dur, w, h = probe(m["video_path"])
    desc = text_for(m, "facebook")
    size = m["video_path"].stat().st_size
    if fb_route(dur, w, h) == "reels":
        if sched and sched > time.time() + REELS_SCHEDULE_MAX_DAYS * 86400:
            raise SystemExit(f"Facebook Reels can be scheduled at most {REELS_SCHEDULE_MAX_DAYS} days ahead")
        start = graph("POST", f"{GRAPH}/{page}/video_reels", data={"upload_phase": "start", "access_token": token})
        vid = start["video_id"]
        upload_url = start.get("upload_url") or f"https://rupload.facebook.com/video-upload/v27.0/{vid}"
        with open(m["video_path"], "rb") as f:
            graph("POST", upload_url,
                  headers={"Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size)}, data=f)
        fin = {"upload_phase": "finish", "video_id": vid, "description": desc, "access_token": token, **ai_flag(m)}
        fb_state(sched, draft)  # refuses a draft with a time
        fin.update({"video_state": "DRAFT"} if draft else {"video_state": "SCHEDULED", "scheduled_publish_time": str(sched)} if sched else {"video_state": "PUBLISHED"})
        graph("POST", f"{GRAPH}/{page}/video_reels", data=fin)
        route = "reels"
    else:
        # longer than 90 s or landscape: a regular Page video, simple upload (Graph documents up to 1 GB this way);
        # /videos documents no AI flag, so the label must be added by hand in Meta Business Suite if it exists there
        if m["ai_label"]:
            log.warning("Facebook /videos has no documented AI-label parameter: add the label by hand if Meta offers it")
        data = {"title": m["title"], "description": desc, "access_token": token, **fb_state(sched, draft)}
        cover = m.get("thumbnail_path")
        with open(m["video_path"], "rb") as f:
            files = {"source": (m["video_path"].name, f, "video/mp4")}
            if cover:
                files["thumb"] = (cover.name, cover.read_bytes(), "image/jpeg")   # goes up with the film: needs no further permission
            vid = graph("POST", f"{GRAPH_VIDEO}/{page}/videos", data=data, files=files)["id"]
        route = "videos"
    if draft:
        log.info(f"Facebook draft {vid} ({route}): nobody but the Page's own people can see it; nothing is written into published.json")
        return vid
    record(short, "facebook", {"id": vid, "route": route, "url": f"https://www.facebook.com/{page}/videos/{vid}",
                               "scheduled": sched, "at": datetime.now().astimezone().isoformat()})
    if route == "reels" and m.get("thumbnail_path"):
        with m["thumbnail_path"].open("rb") as f:
            graph("POST", f"{GRAPH}/{vid}/thumbnails", data={"is_preferred": "true", "access_token": token},
                  files={"source": (m["thumbnail_path"].name, f, "image/jpeg")})
        log.info(f"Facebook cover set from {m['thumbnail_path'].name}")
    return vid


def ig_post(short, m):
    ig, token = secret("META_IG_USER_ID"), secret("META_PAGE_TOKEN")
    size = m["video_path"].stat().st_size
    cont = graph("POST", f"{GRAPH}/{ig}/media", data={
        "media_type": "REELS", "upload_type": "resumable", "caption": text_for(m, "instagram"), "share_to_feed": "true",
        **ai_flag(m), "access_token": token})
    cid, uri = cont["id"], cont["uri"]
    with open(m["video_path"], "rb") as f:
        graph("POST", uri, headers={"Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size)}, data=f)
    for _ in range(IG_POLLS):
        time.sleep(IG_POLL_S)
        st = graph("GET", f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": token})
        log.info(f"Instagram container {cid}: {st.get('status_code')}")
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise SystemExit(f"Instagram container {cid} {st.get('status_code')}: {st.get('status')}")
    else:
        raise SystemExit(f"Instagram container {cid} not FINISHED after {IG_POLLS} checks; it stays publishable for 24 h: "
                         f"POST /{ig}/media_publish with creation_id={cid} once it is FINISHED")
    mid = graph("POST", f"{GRAPH}/{ig}/media_publish", data={"creation_id": cid, "access_token": token})["id"]
    link = graph("GET", f"{GRAPH}/{mid}", params={"fields": "permalink", "access_token": token}).get("permalink")
    record(short, "instagram", {"id": mid, "url": link, "at": datetime.now().astimezone().isoformat()})


def tiktok_post(short, m, sched, draft=False):
    """Through Buffer, with our cover as the film's last picture (DECISIONS #111). The link is recorded after it is out: `buffer_api.py posts` shows it."""
    import buffer_api
    if not m.get("thumbnail_path"):
        raise SystemExit("TikTok: no cover")
    out = SHORTS / "render" / "out" / "handoff" / short / "tiktok_with_cover.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    if len(text_for(m, "tiktok")) > buffer_api.BUFFER_TEXT_MAX:
        raise SystemExit(f"TikTok through Buffer takes {buffer_api.BUFFER_TEXT_MAX} characters, the text has {len(text_for(m, 'tiktok'))}")
    ch = buffer_api.channel("tiktok")
    buffer_api.with_cover(m["video_path"], m["thumbnail_path"], out)
    ms = int((probe(out)[0] - 0.5 / buffer_api.FPS) * 1000) - 30
    post = buffer_api.create(channel_id=ch["id"], text=text_for(m, "tiktok"), asset=buffer_api.upload(out, ch["organization"]), cover_ms=ms, due=sched, draft=draft, ai=m["ai_label"])
    log.info(f"TikTok: {post['status']} at Buffer for @{ch['name']}, {post.get('dueAt')}, id {post['id']}. When it is out: buffer_api.py posts, then publish.py record {short} tiktok <link>")
    return post


# ---------- TikTok: a hand-off folder, uploaded by Hayk in TikTok Studio (Q34) ----------
TIKTOK_STEPS = """Upload in TikTok Studio (web), about 2 minutes:
1. tiktok.com/tiktokstudio/upload, choose {video}.
2. Cover: Edit cover > Upload cover > cover.jpg. Now, not later: after posting TikTok takes no picture of ours (DECISIONS #85).
3. Description: paste caption.txt (links are not clickable on TikTok; the video's own pointer beat names the long video).
4. Content disclosure > "AI-generated content": {ai}.
5. Schedule if wanted (up to 10 days ahead), otherwise post.
6. Afterwards: put the TikTok link into {short}/published.json under "tiktok" (url, at), by hand or ask Claude.
Video: {w}x{h}, {dur:.0f} s, {mb:.1f} MB.
"""


def armenian_only(short, what):
    if lang.channel_of(SHORTS / short) != "hy":
        raise SystemExit(f"{short} is an English film: {what} belongs to the Armenian channel (DECISIONS #100)")


def tiktok_handoff(short):
    armenian_only(short, "the TikTok account")
    m = load_meta(short)
    dur, w, h = probe(m["video_path"])
    need_cover(m, w, h)
    text = text_for(m, "tiktok")
    if len(text) > TIKTOK_CAPTION_MAX:
        raise SystemExit(f"TikTok caption is {len(text)} characters, the limit is {TIKTOK_CAPTION_MAX}")
    out = SHORTS / "render" / "out" / "handoff" / short / "tiktok"
    out.mkdir(parents=True, exist_ok=True)
    video = out / f"{short}.mp4"
    shutil.copy2(m["video_path"], video)
    if m.get("thumbnail_path"):
        shutil.copy2(m["thumbnail_path"], out / "cover.jpg")
    (out / "caption.txt").write_text(text + "\n", encoding="utf-8")
    ai = "ON" if m["ai_label"] else "leave it OFF (DECISIONS #68)"
    (out / "README.txt").write_text(TIKTOK_STEPS.format(video=video.name, ai=ai, short=short, w=w, h=h, dur=dur,
                                                        mb=video.stat().st_size / 1e6), encoding="utf-8")
    log.info(f"TikTok hand-off ready: {out} (video, cover.jpg, caption.txt, README.txt)")


HAND_CHECKLIST = """Hand upload of {short}: {video} ({kind}, {dur:.0f} s, {w}x{h}). AI label: {ai}.
The cover, on every platform and while posting: {thumb} (Instagram and TikTok take none afterwards, DECISIONS #85).
Upload the long video first, so Shorts can point to it; after each upload log the link with
    python tools/publish.py record {short} <youtube|facebook|instagram|tiktok> <url> [--privacy unlisted]
and run `texts` again for the next Short. What each site needed on 2026-12-05 (PUBLISHING.md, "Published videos"):

YouTube Studio (Create > Upload videos)
- Title: youtube_title.txt. Description: youtube_description.txt. Thumbnail: {thumb}.
- Audience: not made for kids. Show more: no paid promotion; AI use "Yes" if the AI label is on; category
  Education; video language Armenian.
- A Short: Video elements > Related video = its long video (settable during the upload).
- Make it public only after "Checks complete. No issues found." (Studio: publishing during the check
  "may be limited or removed").

Facebook Page (always https://business.facebook.com/latest/reels_composer/?asset_id=1558681767321520 ,
never facebook.com/reels/create: that one posts to the personal profile unless you switch first, DECISIONS #101)
- "Post to" must name the Page «Ուղեղ Ամպրոպ». Untick Instagram there if Instagram goes up by hand.
- Add Video, facebook.txt as the text, Thumbnail > Upload image > the cover above, then Next, Next, Publish.
- No AI label in this form; if the AI label is on, add it afterwards: the reel > ... > Edit reel.

Instagram (instagram.com > New post > Post; Business Suite's trim tool caps Instagram videos at 60 s)
- Crop: Original. Edit step: Cover photo > the cover above (it cannot be changed on a computer later). Caption: instagram.txt.
- "Add AI label" only if the AI label is on. End the caption with a space so a hashtag suggestion cannot replace the last tag, and check it.
- Escape inside the composer asks "Discard post?": answer Cancel.

TikTok (tiktok.com/tiktokstudio/upload; log in with "Continue with Google" as the channel Gmail, no password)
- Caption: tiktok.txt, but type each hashtag by hand: the editor turns "#" into a picker, and pasted hashtags vanish.
- Show more > "AI-generated content" (confirm "Turn on") if the AI label is on.
- Cover: Edit cover > Upload cover > the cover above; the profile grid crops it to a 3:4 centre, so a 16:9 thumbnail loses its edges.
- Post after "Content check lite" finishes (about 10 minutes).
"""


def write_texts(short):
    """Paste-ready texts for every platform plus the hand-upload checklist, in render/out/handoff/<short>/texts/."""
    m = load_meta(short)
    dur, w, h = probe(m["video_path"])
    need_cover(m, w, h)
    texts = {"youtube_title.txt": m["title"], "youtube_description.txt": text_for(m, "youtube"),
             "facebook.txt": text_for(m, "facebook"), "instagram.txt": text_for(m, "instagram"),
             "tiktok.txt": text_for(m, "tiktok")}
    if len(texts["tiktok.txt"]) > TIKTOK_CAPTION_MAX:
        raise SystemExit(f"TikTok caption is {len(texts['tiktok.txt'])} characters, the limit is {TIKTOK_CAPTION_MAX}")
    out = SHORTS / "render" / "out" / "handoff" / short / "texts"
    out.mkdir(parents=True, exist_ok=True)
    for name, text in texts.items():
        (out / name).write_text(text + "\n", encoding="utf-8")
    kind = "vertical Short" if h > w else "landscape long video"
    thumb = str(m["thumbnail_path"]) if m.get("thumbnail_path") else "none in publish.json (pick a frame)"
    (out / "CHECKLIST.txt").write_text(HAND_CHECKLIST.format(
        short=short, video=m["video_path"], kind=kind, dur=dur, w=w, h=h, thumb=thumb,
        ai="ON" if m["ai_label"] else "OFF (DECISIONS #68)"), encoding="utf-8")
    log.info(f"{short}: {len(texts)} texts and CHECKLIST.txt in {out}")
    return out


def youtube_id(url):
    """The video id in a youtu.be/ID, youtube.com/shorts/ID or watch?v=ID link."""
    for marker in ("youtu.be/", "/shorts/", "v="):
        if marker in url:
            return url.split(marker, 1)[1].split("?")[0].split("&")[0].strip("/")
    raise SystemExit(f"no YouTube video id in {url}")


def record_hand_upload(short, platform, url, privacy=None):
    """Log a video uploaded by hand in a browser, in the same shape the API posts use."""
    if platform not in PLATFORMS + ("tiktok",):
        raise SystemExit(f"record: unknown platform {platform!r}")
    if not url.startswith("https://"):
        raise SystemExit(f"record: {url!r} is not an https link")
    if not (SHORTS / short / "publish.json").exists():
        raise SystemExit(f"record: {short}/publish.json missing (wrong episode folder?)")
    entry = {"url": url, "via": "hand upload", "at": datetime.now().astimezone().isoformat()}
    if platform == "youtube":
        entry["id"] = youtube_id(url)
    if privacy:
        entry["privacy"] = privacy
    if platform == "instagram":  # a git-ignored file: this public repo describes how the old account was disabled (DECISIONS #86), so the new one's links stay on this PC
        f = SHORTS / "analytics" / "instagram_links.json"
        links = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        links[short] = entry
        f.parent.mkdir(exist_ok=True)
        f.write_text(json.dumps(links, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        log.info(f"recorded instagram in {f} (git-ignored)")
        return entry
    record(short, platform, entry)
    return entry


# ---------- commands ----------
def plan(short, platforms, privacy, sched, draft=False):
    m = load_meta(short)
    dur, w, h = probe(m["video_path"])
    need_cover(m, w, h)
    if m.get("thumbnail_path"):
        log.info(f"cover: {m['thumbnail_path'].name}")
    log.info(f"{short}: {m['video_path'].name}, {w}x{h}, {dur:.1f} s, {m['video_path'].stat().st_size / 1e6:.1f} MB, "
             f"AI voice {m['ai_voice']}, AI label {m['ai_label']}")
    for p in platforms:
        log.info(f"--- {p} ---")
        if p == "youtube":
            body = yt_body(m, privacy, sched)
            log.info(json.dumps({k: v for k, v in body.items() if k != "snippet"}, ensure_ascii=False))
            log.info(f"title: {body['snippet']['title']}")
            log.info(f"thumbnail: {m['thumbnail_path'].name if m.get('thumbnail_path') else 'none (YouTube picks a frame)'}")
            log.info(f"description:\n{body['snippet']['description']}")
        elif p == "facebook":
            log.info(f"route: {fb_route(dur, w, h)} ({'Reel' if fb_route(dur, w, h) == 'reels' else 'ordinary video: the Reels route ends at 90 s'})"
                     f", {'a DRAFT, seen by the people of the Page only' if draft else 'scheduled ' + str(sched) if sched else 'published at once'}")
            log.info(f"description:\n{text_for(m, 'facebook')}")
        elif p == "tiktok":
            log.info(f"through Buffer, {'a DRAFT there' if draft else 'scheduled ' + str(sched)}; our cover as the last picture; text:\n{text_for(m, 'tiktok')}")
        elif p == "instagram":
            if sched:
                raise SystemExit("Instagram's publishing API cannot schedule: post it without --schedule at the time")
            if m.get("thumbnail_path"):
                log.warning("Instagram's API route cannot send our cover (it wants a public link): Aik posts it by hand (DECISIONS #85, #86)")
            log.info(f"Reel, share to feed, AI label {m['ai_label']}; caption:\n{text_for(m, 'instagram')}")
    return m


def check(what=None):
    """YouTube; `check facebook` also the Page's key. The Instagram account of the old Meta app is disabled and is never asked (DECISIONS #86, #111)."""
    ok = True
    try:
        yt = yt_service()
        ch = yt.channels().list(part="snippet", mine=True).execute()
        log.info(f"YouTube token OK: channel '{ch['items'][0]['snippet']['title']}'")
        if missing := yt_covers_missing(yt):
            ok = False
            log.error(f"YouTube has no upright cover for: {', '.join(missing)}. Run `publish.py cover <short>` for each")
        else:
            log.info("YouTube has the upright cover of every published Short")
    except SystemExit as e:
        ok = False
        log.error(f"YouTube: {e}")
    if what == "facebook":
        try:
            page = graph("GET", f"{GRAPH}/{secret('META_PAGE_ID')}", params={"fields": "name,fan_count,followers_count", "access_token": secret("META_PAGE_TOKEN")})
            log.info(f"Facebook key OK: Page '{page['name']}', {page.get('followers_count')} followers")
        except SystemExit as e:
            ok = False
            log.error(f"Facebook: {e}")
    if not ok:
        raise SystemExit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("command", choices=["plan", "post", "cover", "auth", "check", "tiktok", "texts", "record"])
    ap.add_argument("target", nargs="?", help="the episode folder (plan, post, texts, record) or 'youtube' (auth)")
    ap.add_argument("extra", nargs="*", help="record: <platform> <url>")
    ap.add_argument("--platforms", default="youtube", help="default youtube: Facebook and Instagram go up by hand (DECISIONS #86)")
    ap.add_argument("--privacy", choices=["private", "unlisted", "public"], default="private")
    ap.add_argument("--schedule", help="publish time with a zone, e.g. 2026-12-10T19:00+04:00")
    ap.add_argument("--lang", choices=list(lang.LANGUAGES), default="hy", help="auth: which channel this login is for")
    ap.add_argument("--draft", action="store_true", help="Facebook: a draft that only the Page's own people see")
    ap.add_argument("--yes", action="store_true", help="really post (without it, post only prints the plan)")
    a = ap.parse_args()
    setup("publish")
    t0 = time.time()
    if a.command == "auth":
        if a.target != "youtube":
            raise SystemExit("auth: only 'youtube' (Meta tokens are made in the Graph API Explorer, see PUBLISHING.md)")
        yt_auth(a.lang)
    elif a.command == "check":
        if a.target not in (None, "facebook"):
            raise SystemExit("check: nothing after it, or 'facebook'")
        check(a.target)
    elif a.command == "cover":
        y = published(a.target or "").get("youtube") if a.target else None
        if not y:
            raise SystemExit("cover: give the folder of a Short that is on YouTube")
        yt_cover(yt_service(lang.channel_of(SHORTS / a.target)), y.get("id") or youtube_id(y["url"]), load_meta(a.target))
    elif a.command == "tiktok":
        if not a.target:
            raise SystemExit("tiktok: give the episode folder")
        tiktok_handoff(a.target)
    elif a.command == "texts":
        if not a.target:
            raise SystemExit("texts: give the episode folder")
        write_texts(a.target)
    elif a.command == "record":
        if not a.target or len(a.extra) != 2:
            raise SystemExit("record: give <short> <platform> <url>")
        privacy = a.privacy if "--privacy" in sys.argv else None
        record_hand_upload(a.target, a.extra[0], a.extra[1], privacy)
    else:
        if not a.target:
            raise SystemExit(f"{a.command}: give the episode folder")
        platforms = [p.strip() for p in a.platforms.split(",") if p.strip()]
        bad = [p for p in platforms if p not in PLATFORMS]
        if bad:
            raise SystemExit(f"unknown platform(s) {bad}")
        if lang.channel_of(SHORTS / a.target) != "hy" and platforms != ["youtube"]:
            raise SystemExit("the English films go to YouTube only for now (DECISIONS #100); Meta and TikTok hold the Armenian channel's accounts")
        sched = schedule_ts(a.schedule)
        if a.draft and not set(platforms) <= {"facebook", "tiktok"}:
            raise SystemExit("--draft is for facebook and tiktok")
        if "tiktok" in platforms and not sched and not a.draft:
            raise SystemExit("TikTok: give --schedule or --draft")
        m = plan(a.target, platforms, a.privacy, sched, a.draft)
        if a.command == "post":
            if not a.yes:
                log.info("dry run: add --yes to post")
            elif "instagram" in platforms and m.get("thumbnail_path"):
                raise SystemExit("nothing posted: Instagram's API route would lose the cover, and Instagram takes none afterwards. "
                                 "Use --platforms youtube; Aik posts on Facebook and Instagram by hand (DECISIONS #85, #86)")
            else:
                for p in platforms:
                    log.info(f"posting to {p}")
                    {"youtube": lambda: yt_post(a.target, m, a.privacy, sched),
                     "facebook": lambda: fb_post(a.target, m, sched, a.draft),
                     "instagram": lambda: ig_post(a.target, m),
                     "tiktok": lambda: tiktok_post(a.target, m, sched, a.draft)}[p]()
    log.info(f"done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
