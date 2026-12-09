"""Channel analytics: collect the numbers of every published video on the four platforms, then build one report page.

Answers "how are the videos doing?" the same way every time (Hayk, 2026-12-06: "check analytics of the videos on the
4 platforms ... create a template page which ull use to answer to this question with plots ... make it reusable").

collect  Reads every <short>/published.json and saves analytics/snapshots/<YYYY-MM-DD-HHMM>.json (the record; the page
         is derived from the snapshots and can be rebuilt any time):
           YouTube    views, likes, comments        YouTube Data API (publish.py's token)
           Facebook   views, likes, comments        Graph API, the reel or video id from the URL (publish.py's Page token)
           Instagram  likes, comments               Graph API; views are not given without the instagram_manage_insights
                                                    permission, so they come from --manual (the profile's Reels grid)
           TikTok     views, likes, comments,       the public video page over plain HTTP, no login, no browser: it embeds
                      saves, shares                 the counts as JSON (__UNIVERSAL_DATA_FOR_REHYDRATION__; DECISIONS #50)
         --manual FILE: {"<short>": {"<platform>": {"views": 82, "likes": 3, "comments": 0, "saves": 1}}} for numbers
         typed in by hand; they override the automatic ones. Now only Instagram views need it (Hayk reads them in the
         app, or one light load of the Reels grid, PUBLISHING.md "Analytics"), until the token has
         instagram_manage_insights.
         --skip PLATFORM=REASON (repeatable): leave out a platform whose API or page cannot be reached; the snapshot
         keeps its entries with no numbers and the reason (added 2026-12-06: the Instagram account was held at a
         "confirm you're human" check and the Graph API no longer found it).
report  analytics/report.html from all snapshots plus the early hand counts in views_log.json: totals, views per video
         and platform, views per hour since posting, likes per 100 views, views over time, the full table, and what
         is still missing. Standalone (Plotly inline), sections with a table of contents. Open it with html-review.

Usage (from 03_shorts/):
    python tools/analytics_report.py collect --manual analytics/manual.json
    python tools/analytics_report.py report
Runtime: collect ~3-5 s for the API calls plus ~1.5 s per TikTok video (8 s with four), report ~2 s.
"""
import argparse
import html
import json
import re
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


def tiktok_stats(url):
    """Counts from a public TikTok video page: the page embeds them as JSON, so no login and no browser are needed.
    Raises if TikTok changes the page, rather than recording a wrong 0."""
    import requests

    r = requests.get(url, headers=TIKTOK_HEADERS, timeout=20)
    r.raise_for_status()
    m = re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', r.text, re.S)
    if not m:
        raise SystemExit(f"TikTok {url}: no __UNIVERSAL_DATA_FOR_REHYDRATION__ in the page (HTTP {r.status_code}, "
                         f"{len(r.text)} chars): the page changed or TikTok served a check page")
    item = json.loads(m.group(1))["__DEFAULT_SCOPE__"].get("webapp.video-detail", {}).get("itemInfo", {}).get("itemStruct")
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


def parse_time(s):
    t = datetime.fromisoformat(s.replace("Z", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def collect(manual_path, skip):
    import publish as P  # the API clients and tokens (imported here: report needs no credentials)

    for p, reason in skip.items():
        log.warning(f"{NAMES[p]} skipped: {reason}")
    videos = published_videos()
    manual = json.loads(Path(manual_path).read_text(encoding="utf-8")) if manual_path else {}
    for key in manual:
        if key not in videos:
            raise SystemExit(f"--manual names {key!r}, which has no published.json")
    snap = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "videos": {}}
    yt_ids = {k: yt_id(v["youtube"]) for k, v in videos.items() if "youtube" in v}
    yt_stats = {}
    if yt_ids and "youtube" not in skip:
        r = P.yt_service().videos().list(part="statistics,snippet", id=",".join(yt_ids.values())).execute()
        yt_stats = {it["id"]: it for it in r["items"]}
    token = P.secret("META_PAGE_TOKEN")
    ig_media = [] if "instagram" in skip else P.graph(
        "GET", f"{P.GRAPH}/{P.secret('META_IG_USER_ID')}/media",
        params={"fields": "id,permalink,like_count,comments_count,timestamp", "limit": 100, "access_token": token})["data"]
    ig_by_code = {re.search(r"/reel/([^/]+)", m["permalink"]).group(1): m for m in ig_media if "/reel/" in m.get("permalink", "")}
    for key, plats in videos.items():
        row = {}
        for p, info in plats.items():
            e = {"url": info.get("url"), "posted_at": info.get("at")}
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
                e.update(likes=m.get("like_count"), comments=m.get("comments_count"), source="Graph API")
            elif p == "tiktok":
                e.update(tiktok_stats(info["url"]), source="TikTok public page (HTTP, no login)")
                time.sleep(1)  # a pause between page loads, so a handful of videos never looks like a burst
            man = manual.get(key, {}).get(p)
            if man:
                for k, v in man.items():
                    if k not in METRICS:
                        raise SystemExit(f"--manual {key}/{p}: unknown metric {k!r}")
                    e[k] = v
                e["source"] = (e.get("source", "") + " + typed in (--manual)").lstrip(" +")
            row[p] = e
        snap["videos"][key] = row
    SNAPS.mkdir(parents=True, exist_ok=True)
    name = datetime.now().strftime("%Y-%m-%d-%H%M") + ".json"
    (SNAPS / name).write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    log.info(f"snapshot {SNAPS / name}: {len(snap['videos'])} videos")
    missing = [f"{k}/{p}" for k, row in snap["videos"].items() for p, e in row.items() if e.get("views") is None]
    if missing:
        log.warning(f"no views for: {', '.join(missing)} (pass them with --manual)")


def short_label(key):
    """A short English label: the episode's title before any bracket or comma, plus Short or Long (episodes.json)."""
    eps = json.loads((SHORTS / "episodes.json").read_text(encoding="utf-8"))
    eps = eps if isinstance(eps, list) else eps.get("episodes", [])
    e = next((x for x in eps if x["folder"] == key), None)
    if e is None:
        return key
    topic = re.sub(r"^Long video:\s*", "", e["title"]).split("(")[0].split(",")[0].strip()
    return f"{topic} ({'Long' if e['layout'] == 'landscape' else 'Short'})"


def fig_html(fig, first):
    fig.update_layout(template="plotly_white", margin=dict(l=60, r=40, t=40, b=60), font=dict(family="system-ui, Segoe UI, sans-serif", size=13), height=430)
    return fig.to_html(full_html=False, include_plotlyjs="inline" if first else False)


def report():
    snaps = [json.loads(f.read_text(encoding="utf-8")) for f in sorted(SNAPS.glob("*.json"))]
    if not snaps:
        raise SystemExit("no snapshots yet: run collect first")
    last = snaps[-1]
    keys = list(last["videos"])
    label = {k: short_label(k) for k in keys}
    now = parse_time(last["at"])
    figs, first = [], True

    # 1. views per video and platform
    f1 = go.Figure()
    for p in PLATFORMS:
        ys = [last["videos"][k].get(p, {}).get("views") for k in keys]
        f1.add_bar(name=NAMES[p], x=[label[k] for k in keys], y=[y or 0 for y in ys], marker_color=COLOURS[p],
                   text=[("?" if y is None else f"{y:,}") for y in ys], textposition="outside")
    f1.update_layout(barmode="group", yaxis_title="views", title=f"Views on {now.astimezone().strftime('%d %b %H:%M')}")
    figs.append(("views", "Views per video and platform", fig_html(f1, first), "Bars marked ? have no number (no API and none typed in).")); first = False

    # 2. views per hour since posting (fair across videos posted at different times)
    f2 = go.Figure()
    for p in PLATFORMS:
        ys = []
        for k in keys:
            e = last["videos"][k].get(p, {})
            if e.get("views") is None or not e.get("posted_at"):
                ys.append(None)
                continue
            hours = max(1.0, (now - parse_time(e["posted_at"])).total_seconds() / 3600)
            ys.append(round(e["views"] / hours, 1))
        f2.add_bar(name=NAMES[p], x=[label[k] for k in keys], y=[y or 0 for y in ys], marker_color=COLOURS[p],
                   text=[("?" if y is None else f"{y}") for y in ys], textposition="outside")
    f2.update_layout(barmode="group", yaxis_title="views per hour since posting")
    figs.append(("rate", "Views per hour since posting", fig_html(f2, first), "Divides by the hours each video has been up, so a video posted later is not penalised."))

    # 3. likes per 100 views
    f3 = go.Figure()
    for p in PLATFORMS:
        ys = []
        for k in keys:
            e = last["videos"][k].get(p, {})
            ys.append(round(100 * e["likes"] / e["views"], 1) if e.get("views") and e.get("likes") is not None else None)
        f3.add_bar(name=NAMES[p], x=[label[k] for k in keys], y=[y or 0 for y in ys], marker_color=COLOURS[p],
                   text=[("?" if y is None else f"{y}") for y in ys], textposition="outside")
    f3.update_layout(barmode="group", yaxis_title="likes per 100 views")
    figs.append(("engagement", "Likes per 100 views", fig_html(f3, first), "With tens of views, one like moves this a lot: read it as rough."))

    # 4. views over time: every snapshot, plus the early hand counts in views_log.json
    points = {}
    for s in snaps:
        t = parse_time(s["at"])
        for k, row in s["videos"].items():
            for p, e in row.items():
                if e.get("views") is not None:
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
    f4 = go.Figure()
    dashes = ["solid", "dot", "dash", "dashdot"]
    for i, k in enumerate(keys):
        for p in PLATFORMS:
            pts = sorted(points.get((k, p), []))
            if pts:
                f4.add_scatter(name=f"{NAMES[p]} · {label[k]}", x=[t.astimezone() for t, _ in pts], y=[v for _, v in pts], mode="lines+markers+text",
                               text=[f"{v}" for _, v in pts], textposition="top center", line=dict(color=COLOURS[p], dash=dashes[i % 4]))
    f4.update_layout(yaxis_title="views", xaxis_title="local time")
    figs.append(("time", "Views over time", fig_html(f4, first), "One line per video and platform (line style = video). Early points from the hand counts in views_log.json."))

    # 5. totals and the table
    tot = {p: sum((last["videos"][k].get(p, {}).get("views") or 0) for k in keys) for p in PLATFORMS}
    tot_rows = "".join(f"<tr><td>{NAMES[p]}</td><td class=n>{tot[p]:,}</td></tr>" for p in PLATFORMS)
    rows = []
    for k in keys:
        for p in PLATFORMS:
            e = last["videos"][k].get(p)
            if not e:
                continue
            cells = "".join(f"<td class=n>{'-' if e.get(m) is None else e[m]}</td>" for m in METRICS)
            posted = parse_time(e["posted_at"]).astimezone().strftime("%d %b %H:%M") if e.get("posted_at") else "-"
            rows.append(f"<tr><td>{html.escape(label[k])}</td><td>{NAMES[p]}</td>{cells}<td>{posted}</td><td>{html.escape(e.get('source', ''))}</td></tr>")
    missing = [f"{label[k]} on {NAMES[p]}" + (f" ({e['unavailable']})" if e.get("unavailable") else "")
               for k in keys for p, e in last["videos"][k].items() if e.get("views") is None]
    sections = [("summary", "Summary", f"""<p>{len(keys)} videos, {sum(tot.values()):,} views in all, numbers from {now.astimezone().strftime('%d %b %Y %H:%M')} (your local time).
      {len(snaps)} snapshot(s) so far. YouTube's public counts move while it filters views (the Short read 304, then
      243 five minutes later on 6 Dec), so one reading is rough; the trend over several snapshots is what counts.</p><table class=s><tr><th>Platform</th><th>Views</th></tr>{tot_rows}</table>""")]
    sections += [(i, t, body + f"<p class=note>{note}</p>") for i, t, body, note in figs]
    cols = '<colgroup><col style="width:24%"><col style="width:11%">' + '<col style="width:7%">' * len(METRICS) + '<col style="width:11%"><col></colgroup>'
    sections.append(("table", "All numbers", f"""<table>{cols}<tr><th>Video</th><th>Platform</th>{''.join(f'<th>{m}</th>' for m in METRICS)}<th>Posted</th><th>Source</th></tr>{''.join(rows)}</table>"""))
    sections.append(("missing", "Not measured yet", f"""<ul>
      <li>{'Views missing for: ' + ', '.join(missing) if missing else 'Every video has a view count.'}</li>
      <li>Instagram views and reach, watch time: need the <code>instagram_manage_insights</code> permission on the Meta app (now read from the profile's Reels grid).</li>
      <li>YouTube watch time, average view duration, retention, traffic sources: need the YouTube Analytics API scope (<code>yt-analytics.readonly</code>), one re-consent in the browser.</li>
      <li>TikTok watch time and traffic sources: only in TikTok Studio (no usable API).</li>
      <li>Facebook watch time: needs <code>read_insights</code> on the Meta app.</li></ul>"""))
    toc = "".join(f'<a href="#{i}">{html.escape(t)}</a>' for i, t, _ in sections)
    body = "".join(f'<details open id="{i}"><summary>{html.escape(t)}</summary>{b}</details>' for i, t, b in sections)
    page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ուղեղ Ամպրոպ · analytics {now.astimezone().strftime('%d %b %Y')}</title><style>
body{{margin:0;font:15px/1.5 system-ui,'Segoe UI',sans-serif;color:#1d1d1f;background:#f5f5f7}}
nav{{position:fixed;left:0;top:0;bottom:0;width:220px;padding:22px 16px;background:#fff;border-right:1px solid #e2e2e5;box-sizing:border-box}}
nav b{{display:block;margin-bottom:10px}} nav a{{display:block;color:#0033A0;text-decoration:none;padding:5px 0}}
main{{margin-left:240px;padding:20px 28px 60px;max-width:1150px}}
@media (max-width:900px){{nav{{position:static;width:auto;border:0}} main{{margin-left:0}}}}
details{{background:#fff;border-radius:12px;padding:12px 18px;margin:14px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}}
summary{{font-size:18px;font-weight:700;cursor:pointer}} .note{{color:#6b6f76;font-size:13px}}
table{{border-collapse:collapse;width:100%;table-layout:fixed}} table.s{{width:auto}} td,th{{padding:6px 10px;border-bottom:1px solid #eee;text-align:left;font-size:14px}}
td.n{{text-align:right;font-variant-numeric:tabular-nums}} th{{color:#6b6f76;font-size:12px}}
</style></head><body><nav><b>Analytics</b>{toc}</nav><main><h1>Ուղեղ Ամպրոպ · how the videos are doing</h1>{body}</main></body></html>"""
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
