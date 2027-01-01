# Posting through the official ways only: what each platform allows (1 January 2027)

Aik: "please also work on making the stuff work with the official APIs. I don't like our current setup, and if official API is allowed, then we should use it." Read today; the longer research is `publishing_research_2026-11-26.md`.

| Platform | A tool of our own | What it needs | Our cover | Plans the hour |
|---|---|---|---|---|
| YouTube | allowed, in use | sign-in every 7 days while the Google app is in "Testing" | yes | yes |
| Facebook Page | allowed, code is there (`publish.py`, switched off by DECISIONS #86) | the key of 9 December; over 90 s the video goes to `/videos` instead of Reels | yes | yes |
| Instagram | allowed without App Review for an account of one's own ("My app is only for a business I own or manage ... Not required") | a new Meta app made by Aik; with Instagram's own login the video has to lie at a public address (only `graph.instagram.com` is listed for it, the upload host `rupload.facebook.com` only for the Facebook login); a key that is renewed every 60 days | yes (`cover_url`, also a public address) | no, something of ours must run at the hour |
| TikTok | **not allowed**: "Not acceptable: A utility tool to help upload contents to the account(s) you or your team manages"; without TikTok's audit every post stays private | an approved service | | |

## An approved service: Buffer (read on buffer.com and developers.buffer.com today)

- Free plan: 3 channels, 10 planned posts per channel at a time, the API included (1,000 requests a month per channel). It posts to TikTok, Instagram and Facebook Pages through their official ways, at an hour we set, also with this PC off.
- Videos go up straight from the disk, up to 1 GB.
- **No cover of our own through the API**, only a moment of the video. Way around it, not tried: our cover as the film's very last picture, and that moment chosen. TikTok's AI label can't be set either (ours is off, DECISIONS #68).
- It doesn't give watch time in a reliable way ("experimental").
- Instagram has to be a professional account (ours is a Creator account).

Sources: Instagram: https://developers.facebook.com/documentation/instagram-platform/content-publishing , https://developers.facebook.com/documentation/instagram-platform/app-review ; TikTok: https://developers.tiktok.com/doc/content-sharing-guidelines ; Buffer: https://buffer.com/pricing , https://support.buffer.com/articles/what-is-buffers-api-GtIYIQilz5 , https://developers.buffer.com/guides/hosting-media.md , https://developers.buffer.com/guides/posts-and-scheduling.md
