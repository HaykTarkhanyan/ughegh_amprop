"""Helpers from the background-music search (2026-11-27, _knowledge/short_videos/music_research_2026-11-27.md):
read saved web pages and measure candidate tracks. Pages are saved first (Playwright or curl), then read here.

    bandcamp <album.html> [--urls]      tracks of a saved Bandcamp album page: number, length, title, link, stream?
    drive <folder.html>                 (id, type, name) of the files in a saved public Google Drive folder page
    text <page.html> [--max N] [--grep REGEX]   visible text of a page (with one line of context around matches)
    loudness <audio> [<audio> ...]      short-term loudness every 10 s (to spot quiet intros and loud drops)

Usage (from 03_shorts/): python tools/non_essential/music_research.py <command> ...
Runtime: under a second per page; about 1 s per minute of audio for loudness.
"""
import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402


def bandcamp(log, page: Path, urls: bool) -> None:
    t = page.read_text(encoding="utf-8", errors="replace")
    m = re.search(r'data-tralbum="([^"]+)"', t)
    if not m:
        raise ValueError(f"no data-tralbum in {page}: not a saved Bandcamp album page")
    d = json.loads(html.unescape(m.group(1)))
    cur = d.get("current", {})
    kw = re.search(r'<meta name="keywords" content="([^"]*)"', t)
    log.info(f"album: {cur.get('title')} | artist: {d.get('artist')} | minimum_price: {cur.get('minimum_price')} | "
             f"freeDownloadPage: {d.get('freeDownloadPage')} | keywords: {html.unescape(kw.group(1)) if kw else '-'}")
    for tr in d.get("trackinfo", []):
        dur = tr.get("duration") or 0
        stream = (tr.get("file") or {}).get("mp3-128")
        tail = stream if urls else f"stream={'yes' if stream else 'no'}"
        log.info(f"{tr.get('track_num')}\t{int(dur // 60)}:{int(dur % 60):02d}\t{tr.get('title')}\t{tr.get('title_link')}\t{tail}")


def drive(log, page: Path) -> None:
    t = page.read_text(encoding="utf-8", errors="replace")
    t = t.replace("\\x22", '"').replace("\\/", "/").replace("\\u0026", "&").replace('\\"', '"')
    # each entry: [null,"<id>"],null,null,null,"<mime>", ... and later [[["<name>",null,1]]]
    starts = [(m.start(), m.group(1), m.group(2)) for m in
              re.finditer(r'\[null,"([A-Za-z0-9_-]{20,60})"\],null,null,null,"([^"]{1,80})"', t)]
    for i, (pos, fid, mime) in enumerate(starts):
        seg = t[pos:starts[i + 1][0] if i + 1 < len(starts) else len(t)]
        nm = re.search(r'\[\[\["([^"]{1,200})",null,1\]\]\]', seg)
        log.info(f"{fid}\t{mime}\t{nm.group(1) if nm else '?'}")
    log.info(f"{len(starts)} entries")


def text(log, page: Path, maxc: int, grep: str | None) -> None:
    t = page.read_text(encoding="utf-8", errors="replace")
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S | re.I)
    lines = [ln.strip() for ln in html.unescape(re.sub(r"<[^>]+>", "\n", t)).split("\n") if ln.strip()]
    if grep:
        rx = re.compile(grep, re.I)
        lines = [" | ".join(lines[max(0, i - 1):i + 2]) for i, ln in enumerate(lines) if rx.search(ln)]
    log.info("\n".join(lines)[:maxc])


def loudness(log, files: list[Path]) -> None:
    for path in files:
        p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=framelog=info", "-f",
                            "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace", check=True)
        pts = {}
        for m in re.finditer(r"t:\s*([\d.]+)\s+TARGET.*?S:\s*(-?[\d.]+|-inf)", p.stderr):
            sec = int(float(m.group(1)))
            if sec % 10 == 0 and sec not in pts:
                pts[sec] = m.group(2)
        log.info(f"{path.name}: " + " ".join(f"{k}s:{v}" for k, v in sorted(pts.items())))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("bandcamp")
    b.add_argument("page", type=Path)
    b.add_argument("--urls", action="store_true", help="print the mp3-128 stream URLs")
    sub.add_parser("drive").add_argument("page", type=Path)
    t = sub.add_parser("text")
    t.add_argument("page", type=Path)
    t.add_argument("--max", type=int, default=9000)
    t.add_argument("--grep")
    sub.add_parser("loudness").add_argument("files", type=Path, nargs="+")
    a = ap.parse_args()
    log = setup("music_research")
    if a.cmd == "bandcamp":
        bandcamp(log, a.page, a.urls)
    elif a.cmd == "drive":
        drive(log, a.page)
    elif a.cmd == "text":
        text(log, a.page, a.max, a.grep)
    else:
        loudness(log, a.files)


if __name__ == "__main__":
    main()
