# The website

https://hayktarkhanyan.github.io/ughegh_amprop/ (GitHub Pages, branch `main`, folder `docs/`; DECISIONS #89)

- `build.py` writes the finished pages into `docs/`. Never edit those by hand, except `docs/privacy.html`: that page is written by hand, and the Meta app links to its address.
- `site.json`: the groups, the planned videos ("Դեռ անելիք") with their short titles, the webinars, the links.
- `site.css`, `site.js`: look, player, share button. Copied into `docs/`.

**After every post or schedule** (a new `published.json` entry): `python website/build.py` (~5 s), commit `docs/`, push. Live after about a minute.

**A planned video gets its `publish.json`:** move its folder from `todo` to `videos` in `site.json`. While its `approved` line says "NOT YET" it stays in `todo`: no cover on the site before Aik has seen it. The build stops and names it until that is done, and also when an episode is in no group.

Every video page tells Google that it is there to watch a video (`video_facts` in `build.py`, DECISIONS #105); nothing to do by hand.

What shows as what:
- on YouTube and public: cover, own page, player. The newest one is on top of the home page
- scheduled (`publish_at` in the future): greyed out with "Շուտով"; `site.js` opens it by itself at that moment, without a new build
- `publish.json` but no YouTube link yet: greyed out with "Շուտով"
- everything else: a line in the folded to-do list of its group on the page with all videos
- on the home page, a group whose only published video is the big one on top is left out until it has a second

Reviewed by Codex on 2026-12-27 (UX). Left as it is on purpose: the player grows from 3:4 to 9:16 on tap (a steady frame would make a Short a quarter smaller on a phone); the webinar PDFs are not tagged for screen readers.

Needs Pillow, fonttools and brotli (built with Pillow from the main Python, fonttools 4.68.0). To look at it before pushing, serve `docs/` under `/ughegh_amprop/`; only `404.html` uses absolute addresses.
