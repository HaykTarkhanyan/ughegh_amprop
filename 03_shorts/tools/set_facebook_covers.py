"""Give our Facebook reels the covers of make_covers.py: POST /{video}/thumbnails with is_preferred, then read back that the new picture is the preferred one.
Works at any time after posting (YouTube: Studio > Details > Thumbnail > Upload file; TikTok: only while uploading; Instagram: while posting, later only in the phone app; PUBLISHING.md, "Covers").

Usage (from 03_shorts/): python tools/set_facebook_covers.py <short> [<short> ...]      (~4 s each; token from the secrets file, never printed)
"""
import json
import re
import sys
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SHORTS / "tools"))
import publish as P  # noqa: E402
from runlog import setup  # noqa: E402

log = setup("set_facebook_covers")


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    token = P.secret("META_PAGE_TOKEN")
    for s in sys.argv[1:]:
        rec = json.loads((SHORTS / s / "published.json").read_text(encoding="utf-8"))["facebook"]
        vid = re.search(r"/reel/(\d+)", rec["url"])[1]
        pic, live = SHORTS / "covers" / f"{s}.jpg", SHORTS / "render" / "out" / "covers" / "live"
        with pic.open("rb") as f:
            P.graph("POST", f"{P.GRAPH}/{vid}/thumbnails", data={"is_preferred": "true", "access_token": token}, files={"source": (pic.name, f, "image/jpeg")})
        d = P.graph("GET", f"{P.GRAPH}/{vid}/thumbnails", params={"access_token": token, "fields": "id,is_preferred,width,height,uri"})["data"]
        best = [x for x in d if x.get("is_preferred")]
        if len(best) != 1:
            raise SystemExit(f"{s}: {len(best)} preferred thumbnails, expected 1")
        r = P.requests.get(best[0]["uri"], timeout=60)
        r.raise_for_status()
        live.mkdir(parents=True, exist_ok=True)
        (live / f"fb_{s}.jpg").write_bytes(r.content)
        log.info(f"{s}: reel {vid}, preferred thumbnail {best[0]['id']} ({best[0].get('width')}x{best[0].get('height')}), saved to live/fb_{s}.jpg")


if __name__ == "__main__":
    main()
