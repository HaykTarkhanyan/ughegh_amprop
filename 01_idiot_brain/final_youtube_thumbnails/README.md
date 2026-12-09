# Final YouTube thumbnails

Approved thumbnails for the Idiot Brain webinar recordings, ready to upload (1920x1080 PNG, under YouTube's 2 MB limit). Only files Hayk has approved go here.

| File | Webinar | Status |
|---|---|---|
| `idiot_brain_webinar1_youtube_thumbnail.png` | 1 (intro + chapter 1, «Մարմնի կառավարում») | Final, approved by Hayk 2026-10-27 |
| `idiot_brain_webinar2_youtube_thumbnail.png` | 2 (chapter 2, «Հիշողություն») | Final, Hayk's pick (take T3 of four) 2026-11-28, set on https://youtu.be/snuVWhMQwX8 |

Webinars 3-8: drafts only, not reviewed yet, in `../banner/out/thumbnails/webinar0N_thumbnail.png`. Copy one here under the same naming (`idiot_brain_webinarN_youtube_thumbnail.png`) once it is approved.

How they are made: `uv run 01_idiot_brain/banner/build_banner.py --thumbnails [--webinar N]` writes to `banner/out/thumbnails/`; each webinar's topic, mascot mood, background, emoji and speech bubble are in the `THUMBS` table in that script (DECISIONS.md #16).

Webinar 2's take T3 was rendered with `build_banner.thumbnail()` from a one-off script, with this `THUMBS[2]` entry (not yet written into `build_banner.py`, which had another session's uncommitted changes on 2026-11-28): `dict(hero="series", topic=["Հիշողություն"], mood="thinking", bg=MINT, bubble=["Ինչի՞ համար", "էի եկել"], props=["door", "key", "magnifier"], props_at=THUMBS[1]["props_at"])`. The four takes are in `banner/out/thumbnails/webinar02_takes/`.
