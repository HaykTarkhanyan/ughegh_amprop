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
- **No cover of our own through the API**, only a moment of the video. Way around it, not tried: our cover as the film's very last picture, and that moment chosen. TikTok's AI label can be set (`isAiGenerated`); ours is off (DECISIONS #68).
- **Corrected on 2 January, after connecting:** it does give watch time. `buffer_api.py stats` returned views, reactions, shares and the average seconds watched for all 17 TikToks that were already out, posted long before Buffer.
- Instagram has to be a professional account (ours is a Creator account).

Sources: Instagram: https://developers.facebook.com/documentation/instagram-platform/content-publishing , https://developers.facebook.com/documentation/instagram-platform/app-review ; TikTok: https://developers.tiktok.com/doc/content-sharing-guidelines ; Buffer: https://buffer.com/pricing , https://support.buffer.com/articles/what-is-buffers-api-GtIYIQilz5 , https://developers.buffer.com/guides/hosting-media.md , https://developers.buffer.com/guides/posts-and-scheduling.md

## Second opinion: Codex, without my view (same evening; gpt-6.1-sol, it got the requirements and the history, not this page)

**Its recommendation:** stop the robot browser on TikTok at once and plan TikTok by hand in TikTok Studio; build our own official publisher for Facebook first, then Instagram; no waiting period by the age of the account, but one supervised post after it is clear that the new account may exist at all.

**What it added, and what a check at the source gave**

| Claim | Checked |
|---|---|
| Instagram's terms: "We must not have previously disabled your account for violation of law or any of our policies." So the new account can be taken away for that alone, however we post | The sentence stands in a copy of the terms published by a US court (https://www.lb7.uscourts.gov/documents/19-1861URL1Termsofuse.pdf, no date). The live page was not opened (no automation on Meta's sites) |
| Buffer: no cover picture of our own for Instagram, TikTok or Facebook | Buffer's own article: "You can't supply your own thumbnail image for a video post" (API) |
| Facebook's Reels route of the API ends at 90 s, longer films go up as ordinary videos | Publer's specification says the same ("Reels: 3-90 s"); how a longer upright film then looks on the Page has to be tried |
| Publer takes our own covers for Instagram and Facebook; TikTok only one of 5 generated pictures | True (Publer's help). But Codex missed that **Publer's API is "available exclusively to Business and Enterprise customers"**: on the free plan somebody has to click |
| Metricool free: 20 posts a month, each platform counted | True (Metricool's help); we need about 26 |
| TikTok has a second official way, the Organic Accounts API, with an application form and watch time | Not confirmed: the page needs a browser, a search found no conditions |
| Meta's own API gives average watch time for Instagram and Facebook | We used it on the old Instagram account in December |

**Where the two views differ:** I had proposed Buffer for all three. After this I would use it for TikTok only: covers and watch time on Instagram and Facebook speak for Meta's own API. Codex wants Instagram's permission for the new account settled first. That is hardly possible in practice, and the danger is the same when Aik posts by hand.

**Tried the same night:** a 98.8 s film sent to Facebook's `/videos` as a draft became `/reel/...`, with our cover to the last pixel: the 90 seconds are no obstacle. What was decided: DECISIONS #111.
