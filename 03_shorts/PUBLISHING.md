# Publishing: YouTube, TikTok, Instagram, Facebook

Set up on 2026-11-26 (DECISIONS #27). Name «Ուղեղ Ամպրոպ», handle `ugheghamprop` everywhere, matching the Telegram
group `t.me/ugheghamprop`. All four platforms at launch, with the zero-knowledge video. Research and sources:
`../_knowledge/short_videos/lit_review.md`, section 10.3.

## What holds now (1 January 2027)

The rest of this file is a history in order of writing; where it differs from this table, the table wins.

| Platform | Who | How | Decision |
|---|---|---|---|
| YouTube | Claude | `publish.py post <short> --schedule ... --yes`, then `publish.py check` | #36 |
| TikTok | Claude, after one test film | `publish.py post <short> --platforms tiktok --schedule ... --yes`: through Buffer, our cover as the film's last picture, AI label off. Waits for `BUFFER_API_KEY`; until then Aik plans by hand in TikTok Studio (`publish.py tiktok <short>` makes the folder). No scripted browser any more | #68, #111 |
| Facebook | Claude, after Aik has looked at the draft of 1 January | `publish.py post <short> --platforms facebook --schedule ... --yes`; `--draft` shows it to the Page's people only. Until Aik's yes by hand: Claude prepares files and texts, opens the pages in Aik's own browser (Facebook always in Business Suite: https://business.facebook.com/latest/reels_composer/?asset_id=1558681767321520 , never `facebook.com/reels/create`, #101) | #101, #111 |
| Instagram | Aik, by hand, until the key is there | then Meta's own API (`tools/instagram_api.py`); what runs at the planned hour and where the film lies for Instagram to fetch is open (Q7). Links go into `analytics/instagram_links.json`, which git ignores | #95, #111 |
| LinkedIn | nobody for now | paused by Aik: no texts, no pages to open | #97 |

Aik picks the day and the hour. No post without a cover (#85).

## Two keys that only Aik can make (1 January 2027, DECISIONS #111)

Aik does this in the browser of every day. When a key is copied, Aik says so, and Claude stores it at once: `python tools/non_essential/store_key.py <NAME>` **through PowerShell**, never Bash; it prints only the length.

**Buffer, for TikTok (done on 2 January 2027 except the last step):** account with the channel's Gmail, free plan, no card; login and password in `key_info.toml` (`logins.buffer_login`, `logins.buffer_password`). API key "shorts posting tool" with six permissions only (account:read, posts:read, posts:write, assets:read, assets:write, insights:read; no comments), **valid until 2 January 2028**, stored as `BUFFER_API_KEY`. Made in Playwright; the "are you human" puzzle was solved by Aik. The key's field shows dots: only the page's own "Copy key" button gives the key.
- Last step, by Aik in Aik's own browser, never in Playwright (the permission page is TikTok's): https://publish.buffer.com/channels/connect > TikTok > allow as @ugheghamprop. Then `python tools/buffer_api.py who` has to show it.

**Meta app, for Instagram (about 15 minutes):**
1. https://developers.facebook.com/apps with Aik's own Facebook profile: Create app, use case "Manage messaging & content on Instagram", no business portfolio (the old account hung on ours).
2. In the app: Instagram > API setup with Instagram login. Permissions: `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_insights`.
3. There "Generate access tokens": add the account, sign in to Instagram as the new account, allow. If it asks for a tester: accept the invitation on Instagram under Settings > Website permissions > Apps and websites > Tester invites.
4. Generate token, copy it (it is shown once, good for 60 days) and tell Claude ("Instagram token copied") -> `INSTAGRAM_TOKEN`, then `python tools/instagram_api.py who`.
5. Before the first real post the app has to be switched to Live with the privacy page https://hayktarkhanyan.github.io/ughegh_amprop/privacy.html : posts of an app in development are seen only by its own people.
The names in Meta's menus come from its documentation of today; if a menu looks different, a screenshot helps.

## How videos get posted

Official APIs everywhere, because they are free and reliable (Hayk, 2026-11-26: "APIs are also fine I don't care as
long as its free and reliable"); the Playwright co-pilot is only a bridge while an API is not usable yet.

| Platform | Route | What the research found (2026-11-27, `../_knowledge/short_videos/publishing_research_2026-11-26.md`) |
|---|---|---|
| Instagram (Reels) | Meta Content Publishing API from `tools/publish.py` (to build) | Reels 3 s to 15 min, at most 300 MB; `is_ai_generated=true` sets "AI info". **The Meta app must be switched to Live** (done 2026-12-05): in Development mode, posts it makes are visible only to people with a role on the app (check from a logged-out browser). Keep captions to 5 hashtags (a cap is rolling out) |
| Facebook Page | Meta Graph API, same tool | The Reels endpoint takes **3 to 90 s only**, with the AI flag. Longer Shorts (most of ours: 1:40-2:50) and the long videos go through `/{page-id}/videos`, which documents no AI flag: label them by hand in Business Suite, or test Instagram's "share to Facebook" (whether the shared copy keeps the label: unverified). How a `/videos` upload shows on the Page is undocumented: one test post |
| YouTube | YouTube Data API from the same tool | Free; each upload is 1 unit in its own bucket (100 a day). **Since 2026-11-02 unaudited uploads are no longer forced private, and an omitted `status.privacyStatus` now means public**: the tool always sends it (`private` + `publishAt` to schedule). Since 2026-11-16 `hasPaidProductPlacement` must be sent (`false`). OAuth: the new "Personal" app audience avoids the 7-day token expiry of "Testing" (whether it works for a Brand Account channel: test). Shorts up to 3 min, but a Short over 1 min with any Content ID claim is blocked. The "Related video" link cannot be set by API (manual, needs advanced features) |
| TikTok | **Not the official API**: TikTok's Content Sharing Guidelines say "Not acceptable: A utility tool to help upload contents to the account(s) you or your team manages", and App Review rejects apps "for private or personal use" (checked on TikTok's page 2026-11-27) | **Decided (Hayk, Q34, 2026-11-27): by hand in TikTok Studio**, fully allowed: each video gets a folder with the file, the caption and a note whether to tick the AI label; Hayk uploads and schedules (up to 10 days ahead), about 2 minutes a video. Every account can post 3 min; 5-10 min only for some (`max_video_post_duration_sec`) |

The co-pilot (Playwright on TikTok Studio / YouTube Studio) fills the file, caption, AI label and schedule, then stops
for Hayk to press the final button. Driving these websites by script is against the letter of their terms, so it
stays supervised, low-volume and temporary.

**Analytics no longer needs the YouTube login (2026-12-20):** the OAuth token expired after 7 days and `collect` stopped, so
`analytics_report.py` reads views, subscribers and comments (all public) with `YOUTUBE_DATA_API_KEY`. The token is now needed only
for uploads: run `python tools/publish.py auth youtube` before the next `post`.

**YouTube API ready (2026-12-05, DECISIONS #36):** Google Cloud project `ugheghamprop-publish` owned by the channel
Gmail (terms accepted with country Germany, no billing), YouTube Data API v3 enabled, Google Auth Platform: app
"ugheghamprop publish", External, **Testing** status with the channel Gmail as the only test user, a Desktop OAuth
client in `00_notes/.secrets/youtube_oauth_client_ugheghamprop.json`, the token from `publish.py auth youtube` in
`youtube_token_ugheghamprop.json`; `publish.py check`: "YouTube token OK: channel 'Ուղեղ Ամպրոպ'". In Testing the
refresh token expires after 7 days: run `auth youtube` again when `check` fails (the browser asks the channel account;
"Google hasn't verified this app" > the small Continue, not the big "Back to safety", which ends the login). Publishing the app (no weekly expiry) needs a home page, a privacy
policy link and their domain as an authorized domain on the Branding page. Gotcha: the "Add users" panel's Save did
nothing on a mouse click; focus + Enter saved it (check the list after a reload).

**Meta API ready (2026-12-05, DECISIONS #36):** developer app "ugheghamprop publish" (id 1082759874781542) in the
«Ուղեղ Ամպրոպ» business portfolio, use cases "Manage everything on your Page" and "Manage messaging & content on
Instagram", Standard Access, no App Review. Permissions: `pages_show_list`, `pages_read_engagement`,
`pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management` (needed because the Page
sits in a business portfolio). Token from the Graph API Explorer through the Facebook Login for Business consent:
"current Pages only" with only «Ուղեղ Ամպրոպ» (1558681767321520) ticked, not the old «Ուղեղամպրոպ» Page or the
faculty Page; the one business; Instagram @ugheghamprop (17841456636077115). The Access Token Debugger's "Extend"
gave a long-lived user token (until 2027-02-03), and `/me/accounts` the Page token: type PAGE, **never expires**,
data access until 2027-03-05 (it may stop working then; `check` will show it). **2026-12-09:** `instagram_manage_insights`
added (app dashboard > Use cases > "Manage messaging & content on Instagram" > Customize > Add: "Ready for testing",
Standard Access) and a new token made the same way (Explorer > Generate, same Page / business / Instagram picks;
the Debugger's Extend asked for the password again): user token "expires never", Page token never expires;
saved with `tools/non_essential/swap_meta_token.py`, which checks scopes, `/me/accounts` and one insights call first. Careful: the Debugger's
"Debug" button puts the token into the page URL. `META_PAGE_ID`, `META_PAGE_TOKEN`,
`META_IG_USER_ID` are in `api_keys.env`; `publish.py check`: "Meta Page token OK", "Instagram account OK:
@ugheghamprop". **Live since 2026-12-05 19:43 CET** (Q52): in Development mode, posts an app makes are visible only
to people with a role on the app (Meta docs), and Live needed only a privacy policy URL:
https://hayktarkhanyan.github.io/ughegh_amprop/privacy.html (`docs/privacy.html`, GitHub Pages from `main` / `docs`).
`check` still passed after the switch; whether a Live app on Standard Access posts publicly for its own admin is
proven only by the first API post (check it from a logged-out browser). Switch back: the Publish page's Unpublish
button. The same privacy URL can serve Google's Branding page, which also needs a home page and a verified domain
before the YouTube app can leave Testing (untested for a github.io address). To renew the
token: Explorer > this app > the six permissions > Generate Access Token > the same choices > Debugger > Extend >
`/me/accounts`, with the token kept inside the browser script and saved through a scratch file, never printed.
Gotchas: with Facebook acting as the Page, the consent popup first shows "Switching accounts" (Continue switches to
Hayk's profile); adding `pages_read_engagement` in one use case asks to add it to the other too (Add); the
dashboard's welcome box blocks every click until its X is clicked.

**Hand uploads until the API tokens exist (since 2026-12-05):** `python tools/publish.py texts <short>` writes every
platform's text to `render/out/handoff/<short>/texts/` with `CHECKLIST.txt` (what each site needs: Related video, AI
labels, crop, covers, the hashtag and Escape traps); after each upload `python tools/publish.py record <short>
<platform> <url>` logs the link in `published.json`, so the next Short's texts point to the long video on each platform
(Facebook copy on Facebook, «Երկար տեսանյութը մեր էջում է։» on Instagram and TikTok).

## Shorts point to their long video

Every Short with a long companion says so in the video and links it on each platform (Hayk, 2026-11-26):

- **In the video:** one pointer beat right before the closing beat, naming what only the long video has, with the
  orange pill «▶ երկար տեսանյութ» on screen (`zero_knowledge_short` beat `tease`, `crypto_paint` beat
  `long_pointer`). The voice says «տե՛ս երկար տեսանյութում», not "below", because where the link sits differs per
  platform.
- **YouTube:** the Short's "Related video" set to the long video (YouTube Studio, desktop: Content -> the Short ->
  Related video; one per Short, same channel; it shows as a link under the Short's title). The API does not appear to
  set it, so it is one click per Short, done by hand or by the co-pilot. The long video's description links back.
- **Facebook:** the long video is posted on the Page too, and the Short's post text links it (links in post text are
  clickable).
- **Instagram:** caption links are not clickable, so the caption says the long video is linked in the profile, and the
  bio link (or one of its link slots) points to it; the long video can also go up on Instagram itself.
- **TikTok:** caption links are not clickable; a pinned comment and the profile link point to it, and TikTok also
  takes long horizontal uploads, so the long video can be posted there as well.

**AI label rules found (2026-11-27):** Meta requires the label for "realistic-sounding audio that was digitally
created" (high); YouTube does not require it for a voice that is not a real person's, and has `containsSyntheticMedia`
if we want it (medium); TikTok's own text says realistic audio must be labelled, third-party guides say generic TTS is
exempt (conflicting). Hayk's rule (Q31) labels every TTS video anyway.

**No AI label on new videos since 2026-12-12 (Hayk, DECISIONS #68);** `publish.json` `"ai_label": true` turns it on for one
video. The rule before that, for the record:

**AI label:** videos with the TTS narrator (`narrator: gemini-tts` in the manifest) get each platform's label
(TikTok's AI-generated content toggle, Meta's `is_ai_generated` / "AI info", YouTube's altered or synthetic content
setting). Videos Hayk narrates (`narrator: hayk`) are not labelled. The tools read the narrator from the manifest, so
the label cannot be forgotten.

## Handle check (2026-11-26, logged out, read-only)

| Platform | `ugheghamprop` | How it was checked |
|---|---|---|
| YouTube | free (404); our channel uses the Armenian handle `@Ուղեղամպրոպ` (kept by Hayk, 2026-12-05) | page status |
| TikTok | free ("Couldn't find this account") | page text |
| Instagram | very likely free ("Profile isn't available"; a real account shows its name) | page title |
| Facebook | **taken by us**: the Page's username, set 2026-12-05 ("Username is available", saved) | Page settings |

`ughegh_amprop` and `ughegh.amprop` were also free on YouTube. Facebook usernames allow letters, digits and dots only,
which `ugheghamprop` satisfies.

## Accounts done

- **Facebook Page** (2026-12-05, made from Hayk's profile in the Playwright browser): «Ուղեղ Ամպրոպ»,
  https://www.facebook.com/ugheghamprop (Page id 61596987880899), categories Education + Digital creator (Facebook
  has no "Video creator"), bio in Hayk's words: «Մտքիս որ ինչ-որ թեմա փչում ա Claude Code-ի հետ վիդեո ենք սարքում։
  Հուսամ օգտակար ա :^)». No contact details, location or WhatsApp; no friends invited; Meta marketing emails off.
  Profile picture since 2026-12-05 14:34 CET: `assets/brand/profile_logo.png` (800 x 800; logo option 1 of
  `assets/brand/logo_options.html`: «ՈՒՂԵՂ» / «ԱՄՊՐՈՊ» in Glazz in the characters' colours above the brain; Hayk wants
  the name on top), the same file on YouTube. Before that (first hours): `assets/brand/profile_picture.jpg` (612 x 612, the smiling
  pink brain with a light bulb, copied from `misc/06_ugheghapmrop/logo_3.jpg`, May 2025); use the same file on every
  platform. Cover (2026-12-05, live): `assets/brand/banner/cover.png` (1640 x 624) from `assets/brand/cover.html`, in
  the feel of Hayk's «Սովորենք» logo (`assets/brand/reference/`): «Ուղեղ Ամպրոպ» in Glazz, letter by letter in the
  characters' colours (brain pink, triangle green, square yellow; «Ու» counts as one letter), dark outline, on a mint
  brush stroke; his two doodles (green triangle, yellow square) and the logo mascot on a butter stroke. Rounds: 4
  designs (`banner_designs.html`), cover v1-v2, 8 options (`cover_options.html`; option 8 was live first), bigger
  variants (`cover_v3.html`), Glazz colour schemes (`cover_v4.html`, scheme 3 chosen). The overlays (profile-picture
  circle, phone crop) are drawn only on the review pages, behind a toggle, never in the image. Other platforms get
  their own sizes. Links (About > Links, 2026-12-05): Telegram https://t.me/ugheghamprop and YouTube
  https://www.youtube.com/channel/UCflbCf38rkyrOaRH8ZiloTg (Facebook's social-link list has no Telegram, and its
  YouTube entry wants a username, while our handle is in Armenian letters).
- **YouTube channel** (existed before; channel id UCflbCf38rkyrOaRH8ZiloTg; 21 subscribers, 10 videos on 2026-12-05;
  owner: the channel Gmail, login in `key_info.toml` `logins.ugheghamprop_google_login` / `_password`). Changed
  2026-12-05: name «Ուղեղամպրոպ» -> «Ուղեղ Ամպրոպ» (two words, as on Facebook); description = Hayk's bio line, then
  Telegram, Facebook and the feedback form («Թեմայի առաջարկ, կարծիք կամ սխալ», https://forms.gle/z81Y7DbTpZQmVBdp7:
  suggest a topic, opinions, report a mistake; the Notion materials link removed); Links: Telegram, Facebook. Kept:
  the handle `@Ուղեղամպրոպ` in Armenian letters (Hayk, Q27; so `@ugheghamprop` stays free on YouTube), the profile
  picture until 2026-12-05 14:32 CET, then `assets/brand/profile_logo.png` (as on Facebook). Banner (2026-12-05 14:38 CET):
  `assets/brand/banner/yt_banner.png` (2560 x 1440) from `assets/brand/yt_banner.html`, the Facebook cover's design
  with the title and the three characters inside YouTube's 1546 x 423 safe strip, the strokes wider for computers. Hayk's Facebook login: `key_info.toml` `logins.facebook_login` /
  `facebook_password`.
- **Instagram** (2026-12-05, made from the Facebook Page: Page settings > Linked accounts > Instagram > Connect
  account > Sign up): https://www.instagram.com/ugheghamprop/, name «Ուղեղ Ամպրոպ», signed up with the channel Gmail,
  login in `key_info.toml` `logins.ugheghamprop_instagram_login` / `_password` (generated). Creator account (not
  Business: Creator keeps the full Reels music library, Business only the licensed commercial one; both can publish
  by API; switchable in settings), category Education, hidden on the profile. Linked to the Page: Meta put both into a
  business portfolio «Ուղեղ Ամպրոպ» (Business Suite lists Hayk and two "ugheghamprop" entries as Business Admins; no other people) with an empty ad account (no payment method).
  Not added to Hayk's personal Accounts Center ("Connect to Facebook" > Not now), so his profile and the channel stay
  apart. Picture `assets/brand/profile_logo.png`, bio = the Facebook line. **Links (YouTube, Telegram, Facebook) only
  in the phone app:** Instagram's web edit page says "Editing your links is only available on mobile".
  Gotchas met: the post-signup cookie screen broke the hand-off to Facebook (connect again once logged in); the new
  account made Facebook ask for Hayk's password again, which voided the pending link ("CSRF nonce is invalid"; switch
  into the Page and connect once more).
  **Locked and restored (6 Dec):** "Confirm you're human" (email at 01:22, the profile hidden from everyone); Hayk's
  SMS code to his German number, then a face photo uploaded as an appeal (15:14, "usually about an hour"); back by
  15:48. Likely trigger: a day-old account, two posts made with the automated browser (not the API, corrected 29 December; see `via` in `published.json`) and an automated read of the Reels grid; since then
  Instagram is never read with Playwright (Analytics section). A second lock can be final ("you won't be able to
  appeal again").
  **Permanently disabled (24 December 2026, 17:08 Yerevan):** second "Confirm you're human" at 16:03, then "your account has been permanently disabled" (account integrity, no post named). What happened before it:
  `_learnings/2026-12-24-1740_instagram_disabled_after_automated_visit.md`.
- **Channel Gmail forwarding** (2026-12-05): Settings > Forwarding and POP/IMAP forwards a copy of all incoming mail to
  Hayk's main Gmail and keeps the copy in the channel inbox (Google asked for a phone confirmation first).
- **Old accounts found on the channel Gmail (2026-12-05):** a person-type Facebook profile «Ուղեղ Ամպրոպ», warned
  30 Mar 2026 and permanently disabled (final notice 28 Sep 2026, no review left); the new Instagram shares the email,
  kept anyway and watched (DECISIONS #34). A TikTok account `@user9746359968330` (display name «ՈւղեղԱմպրոպ», 0
  videos, 0 followers), made on 28 Feb 2026 by logging in through that Facebook profile.
- **TikTok (2026-12-05):** https://www.tiktok.com/@ugheghamprop, a **new account made by Hayk with "Continue with
  Google" as the channel Gmail** (17:10): log in the same way, no password (the generated `ugheghamprop_tiktok_password`
  in key_info is marked unused). Personal account (DECISIONS #34). Name «Ուղեղ Ամպրոպ» (TikTok then locks it for 7
  days), picture `profile_logo.png`, bio = the first sentence of Hayk's bio line (TikTok allows 80 characters, the whole
  line is about 86). How we got there: the email sign-up said "You've already signed up" (the old empty
  `@user9746359968330`, made through the disabled Facebook login, holds the email); taking it over by password reset
  failed twice with "Maximum number of attempts reached", the second time after an hour with one fresh code, so not
  the request rate; Google login is a separate identity, so it made a fresh account. The old one stays orphaned.
- **Every channel names the others (2026-12-24, Aik: "mention all platforms and to not mention notion"):** YouTube: description and Links now have Instagram («Ինստագրամ»), TikTok («Թիքթոք», spelling not confirmed),
  Telegram, Facebook and the feedback form; Facebook: About > Links has YouTube, Telegram, TikTok, Instagram. TikTok: unchanged, 65 of the 80 characters are Aik's sentence, no room for links. Telegram: its channel
  description names the four platforms, no Notion (changed once through the Telethon session with Aik's OK for this one change, Q6; the code stays read-only). Instagram: links only in the phone app, so left out (Aik does nothing on the phone). Six videos of 2025 still link to Notion in their own descriptions: 8SLsOBWbuGs,
  5MtsvgpeOHU, rzH59KVBhHw, O2jyzAW0RoQ, yIoV0wVEw98, 1EaplK9GonY.
- **2026-12-27:** the link to the disabled Instagram is gone from YouTube's description and Links (checked after a reload). Facebook's About > Links still has it: by hand.
- **Website (2026-12-27, DECISIONS #89):** https://hayktarkhanyan.github.io/ughegh_amprop/ . After every post or schedule: `python website/build.py`, commit `docs/`, push (`website/README.md`).
- **LinkedIn (2026-12-27, DECISIONS #88):** a Page for the channel, made and posted to by hand (never with Playwright: LinkedIn forbids automation). Form: Company, "0-1 employees", "Self-employed". Cover 4200 x 700: the
  middle strip of `yt_banner.png` (`ffmpeg -vf "crop=2560:426:0:507,scale=4200:700"`), logo `profile_logo.png`.

## Covers (DECISIONS #85, checked on 2026-12-24)

`covers/covers.json` -> `python tools/make_covers.py <short>` -> `covers/<short>.jpg` (and `render/out/covers/grid.jpg`, the profile as the grids show it). `publish.json` gets `"thumbnail": "covers/<short>.jpg"`. A 3D Short's bare picture (`cover_raw.sh`) needs 12 GB of free disk space, as every render; with less, use a picture of the finished film
(`video`, `at`, `crop` between y 385 and 1240, under the title and above the source card), as for the ten covers of 2026-12-27.

**No Short goes out without its cover** (Aik, 24 December: "in future all shorts get a cover image"): `publish.py` (plan, post, tiktok, texts) refuses a vertical video without a 1080 x 1920 cover before anything is
uploaded, puts `cover.jpg` into the TikTok hand-off folder, and `shorts.py next` lists "make its cover" between the final and the schedule. Aik sees the cover together with the final.

| Platform | While posting | After posting |
|---|---|---|
| YouTube | `publish.py post` waits until YouTube has processed the video, sets `thumbnail` and checks that the upright version (`shortsAspectRatio`) is there; it stops with an error if not. `publish.py cover <short>` does the same later, `publish.py check` names every Short without it | Studio > the Short > Details > Thumbnail > Upload file (tall JPEG accepted); check `i.ytimg.com/vi/<id>/hqdefault.jpg` (`oardefault.jpg` keeps YouTube's own frame) |
| Facebook | Business Suite: Thumbnail > Upload image (tried on 24 December up to the preview, then discarded) | any time: `python tools/set_facebook_covers.py <short>` (Graph API, reads the result back) |
| Instagram | the same field of the same composer; look at the grid after the first post, the Instagram half is not proven yet | only in the phone app: the reel > ... > Edit > Cover. Business Suite has "Edit reel" switched off for Instagram; instagram.com > the reel > ... > Manage post > Edit has caption, tags, location, collaborators and the AI label, **no cover** (looked once on 24 December with Aik's OK, one reel, nothing changed, no warning) |
| TikTok | Edit cover > Upload cover | "once a day and within the first 7 days of posting" (its own words), and on the web only another frame of the film plus stickers, no upload |

Done on 2026-12-24 for the 11 Shorts published until then: YouTube and Facebook (all compared with our files). TikTok and Instagram keep their old covers: Aik likes the new ones "but i dont wanna do anything on the phone" (24 December), and the only other way,
deleting and posting again, would lose views and likes. So no step of ours may need the phone app: a cover goes up with the video, in Business Suite.

## Published videos

- **Zero-knowledge proofs, long video (YouTube, uploaded 2026-12-05 15:34 CET, public 15:45):**
  https://youtu.be/rNuMDW--NIo. Unlisted first (Q43), made public once YouTube's checks passed (Hayk: "once all good
  make public"). Uploaded by Claude in YouTube Studio (Playwright):
  `publish.py` has no YouTube OAuth client or token yet (`publish.py check`). Title and description exactly as
  `publish.py` builds them (`text_for`; drafts approved by Hayk, Q42): 10 chapters, 7 source links, hashtags.
  Thumbnail `render/out/thumbnails/zero_knowledge/thumb_3_gossip.jpg` («Գիտեմ, բայց չեմ ասի», Hayk's pick). Not made
  for kids, no paid promotion, AI use "Yes" (the TTS narrator; Q31: every TTS video is labelled), category Education,
  video language Armenian, remixing left at the default. YouTube's initial check: no issues. Recorded in
  `zero_knowledge/published.json`.
- **Zero-knowledge proofs, Short (YouTube, uploaded 2026-12-05 15:35 CET, public 15:44):**
  https://youtube.com/shorts/GjzwYAUwfsg; Related video = the long one (it can be set during the upload: Video
  elements > Related video; no need to wait for the edit page), description links the long video («Երկար
  տեսանյութը՝ ...»), same settings as the long video. Kept private while YouTube's check ran (about 9 minutes; Studio
  warns that publishing during the check "may be limited or removed"), then public. Checked logged out: both play,
  the Short shows the AI label and the ▶ link chip to the long video, the long video shows the AI label and its
  chapters. Recorded in `zero_knowledge_short/published.json`.
- **Zero-knowledge proofs, long video (Facebook Page, 2026-12-05 16:19 CET):**
  https://www.facebook.com/reel/29425674113710054/ (Business Suite > Create post, Page only; Facebook posts every
  video as a Reel now). Text: the YouTube description without chapters, with the 7 sources and hashtags (Q47). The
  composer offers no AI label for Facebook. The desktop preview showed a link card for the first source link, but
  the Link preview button was disabled with a video attached, and the post went up as the video (checked in Posts &
  reels).
- **Zero-knowledge proofs, long video (Instagram, 2026-12-05):** shared from instagram.com, not Business Suite: the
  Business Suite trim tool says "Instagram videos can't be longer than 60 seconds", while instagram.com took all
  296 s as a Reel, crop "Original" (16:9), cover `thumb_3_gossip.jpg`, "Add AI label" on (Hayk, Q45).
  Gotchas: Escape inside the Instagram composer asks "Discard post?" (press Cancel); hashtag suggestions replace
  the last tag (end the caption with a space, then check it).
  Link: https://www.instagram.com/ugheghamprop/reel/DgkmKinh9Tj/
- **The Facebook long video got its AI label afterwards** (16:30): Business Suite's composer has no AI-label switch,
  but facebook.com > the reel > ... > Edit reel has "Add AI label" (and "Choose a thumbnail": set to
  `thumb_3_gossip.jpg`); checked after a reload. Rule from now on: post Facebook videos from facebook.com's own
  composers (`facebook.com/reels/create`), which offer the label up front. (Replaced on 31 December 2026: always Business Suite, #101.)
- **Zero-knowledge proofs, Short (Facebook Page, 16:39):** https://www.facebook.com/reel/2590804164747523/, posted from
  facebook.com/reels/create (caption on the Edit step, then Settings: "Add AI label" on); caption = the Short's text
  with «Երկար տեսանյութը՝» + the Facebook long video's link. Posted while Facebook's copyright check was still
  running after ~4 min (original narration and visuals, no music).
- **Zero-knowledge proofs, Short (Instagram, 16:43):** https://www.instagram.com/ugheghamprop/reel/DgkoCD0hndA/, from
  instagram.com, crop Original, AI label on, caption with «Երկար տեսանյութը մեր էջում է։» instead of an unclickable
  link (Q47).
- **Facebook text post (16:46):** Hayk's pick, option 1 of `zero_knowledge/text_post_options.md` (Q46: short, no
  greeting): «Ինչպե՞ս համոզել, որ գաղտնիքը գիտես, ու ոչինչ ավել չասել։ Նոր վիդեո՝ զրոյական գիտելիքով ապացույցների
  մասին։» + the long video's Facebook link,
  https://www.facebook.com/ugheghamprop/posts/pfbid0BUSE2VsEAtY9r25isLugvW6xeV3i1NaCfvPcg3Q7qZ5z8jNVBmp7MRejLV3QEnssl
- **TikTok (17:35 and 17:38):** long https://www.tiktok.com/@ugheghamprop/video/7715859575764782358 (cover
  `thumb_3_gossip.jpg`, AI-generated content on), Short https://www.tiktok.com/@ugheghamprop/video/7715860209461218582
  (caption with «Երկար տեսանյութը մեր էջում է։», made by `publish.py texts` after `record` logged the long one). Both
  "Content under review" right after posting (normal for a new account). TikTok's optional "Content check lite"
  failed on its side for the long video after 16 minutes ("Something went wrong"); the Short was posted with "Post
  now" while its check ran.
- All links are in `zero_knowledge/published.json` and `zero_knowledge_short/published.json`: the zero-knowledge
  videos are on all four platforms.
- **Survivorship Short «Փրկվածի մոլորություն» (2026-12-06, the first posts through `publish.py`'s APIs):** final render
  `render/out/final/Survivorship.mp4` (1080x1920, 80.7 s, crf 16); texts in `pilot_survivorship/publish.json` (Q22
  title, Q23 sources, and «Ճշգրտումներ» notes from the kept fact-check points, CONVENTIONS).
  - YouTube: uploaded by the API as private at 17:02, public at 17:12 in YouTube Studio (the token's scopes are
    `youtube.upload` + `youtube.readonly`, so the API cannot change visibility; a wider scope needs a new consent).
    Studio showed altered content «Yes» (the API's `containsSyntheticMedia` works; `videos.list` does not echo it),
    not made for kids, no paid promotion. https://youtube.com/shorts/-rPxR5qp7hk
  - Facebook: Reel by the API at 17:03 (AI flag sent), published, copyright check complete with no matches.
    https://www.facebook.com/reel/1753463039682037/ . **It got 0 impressions** (Business Suite, 22:08; 4 views after
    ~20 h), while the hand-posted zero-knowledge reels got 58 and 157, all from the Reels tab. Page status was
    "Recommendable", nothing flagged. Deleted through the Graph API on 7 Dec 13:32 (Hayk, Q5) and **posted again by
    hand at 13:35** from facebook.com/reels/create, acting as the Page: a slightly changed render
    (`SurvivorshipFb`: 4% drift-in per scene, light grade, blue spoken word, Q3), same caption (Q6), AI label on.
    https://www.facebook.com/reel/29316714307980844/ . One re-upload is not a clean API-vs-hand test (different day,
    changed picture, same sound, a repeat of a deleted video, and reach on a 0-follower Page is noisy).
  - Instagram: **the API upload failed 3 of 3 times**: the container is created, then the resumable upload to
    `rupload.facebook.com/ig-api-upload/v27.0/<id>` answers 400 `ProcessingFailedError` ("retriable": false), also
    with a spec-clean copy (no edit lists, 128 kbps audio: `render/out/final/Survivorship_ig.mp4`). Not the file.
    Untested guesses: the upload wants the user token rather than the Page token, or the account restored at 15:48
    was still restricted. Next try: the hosted `video_url` route or a user token, on a later day. **Hand upload by
    Hayk from instagram.com at 17:28** (Reel, the API's permalink https://www.instagram.com/reel/DgnR6aohcr6/; the
    copied link was the `/p/` form of the same post, which `analytics_report.py` now accepts too).
  - TikTok: uploaded by Hayk in TikTok Studio from the hand-off folder (Q34), hashtags typed by hand:
    https://www.tiktok.com/@ugheghamprop/video/7716228668204387606 . All four links are in
    `pilot_survivorship/published.json`: survivorship is on every platform.

- **Kids' TV Short «Ինչո՞ւ է երեխան «անջատվում» մուլտֆիլմ նայելիս» (2026-12-09, not from a book, no long video):**
  final `render/out/final/KidsTv.mp4` (1080x1920, 179.1 s; YouTube rounds it to 3:00 and still files it as a Short),
  rendered on GCP (Manim on the render box in 295 s, Remotion on a second VM in 467 s). Texts in `kids_tv/publish.json`
  (title in Hayk's wording, the rest approved as drafted).
  - YouTube: API upload as private at 16:22, public at 16:29 in Studio after processing: https://youtube.com/shorts/qWFYf_1B6fI
  - Facebook: by hand at facebook.com/reels/create acting as the Page, AI label on, "Your reel is safe to publish":
    https://www.facebook.com/reel/1857237085492491/
  - Instagram and TikTok: uploaded by Hayk from `render/out/handoff/kids_tv/tiktok/` (upload pages and folder opened,
    caption on his clipboard, the new hand-off rule): https://www.instagram.com/p/Dgu6czEBInj/ ,
    https://www.tiktok.com/@ugheghamprop/video/7717328435697224982 . All four in `kids_tv/published.json`.

- **Carsickness Short «Ինչո՞ւ է ճանապարհին սիրտդ խառնում» (2026-12-08, Idiot Brain chapter 1):** final render
  `render/out/final/MotionSickness.mp4` (1080x1920, 146.7 s, crf 16; 15 min on the laptop with nothing else running:
  Manim 7.3 + Remotion 7.6). Texts in `motion_sickness/publish.json` (Q43/Q47 title, Q48 caption, Q49).
  - YouTube: API upload as private at 12:34, public at 12:43 in Studio after processing (no notices); Related video =
    webinar 1 «#1 Մարմնի կառավարում | Ապուշ ուղեղը» (same channel, set in Studio's edit page).
    https://youtube.com/shorts/eaxxjuX892k
  - Facebook: by hand from facebook.com/reels/create at 12:39 after switching the browser from Hayk's profile to the
    Page (the composer had opened as the personal profile: check the avatar first); caption = `texts/facebook.txt`,
    AI label on, copyright check passed. https://www.facebook.com/reel/3406566519686483/
  - Instagram and TikTok: uploaded by Hayk at about 12:48 from `render/out/handoff/motion_sickness/` (captions end with
    «Երկար տեսանյութը մեր YouTube ալիքում է։», the new `publish.py` line where links are not clickable):
    https://www.instagram.com/p/Dgr7jpLh7p5/ , https://www.tiktok.com/@ugheghamprop/video/7716898130297490721 .
    All four links are in `motion_sickness/published.json`: the carsickness Short is on every platform.

**TikTok's AI rule, read on its help page "About AI-generated content" (2026-12-12; it loads only in a browser):** AI-generated
content "includes images, video and/or audio"; "We also require creators to label all AI-generated content that contains
realistic images, audio, and video"; a creator can also disclose "by adding text, a hashtag sticker, or context in the
post's description"; the switch "won't affect the distribution". The Community Guidelines: "Unlabeled content may be removed,
restricted, or labeled by our team, depending on the harm it could cause." Neither page names text-to-speech over
cartoons. So a post that went out without the switch can still be disclosed in its caption: TikTok Studio > Posts > pencil.
**Captions can be edited once a day and only within 7 days of posting.** The caption box (Draft.js) lags behind fast typing:
after typing by script, wait until the counter shows the full length, and only then press Save in a separate step (on
spicy_food the last two characters were lost that way). The public page shows an edit after a minute or two ("Under
review" in Studio meanwhile).

**Facebook limits posts with links (seen 2026-12-12 in facebook.com/reels/create, acting as the Page):** the composer
shows a "1 link left" chip; its popup says "You can still add links to 1 post or comments this month. Your limit resets
January 1. With Meta One, keep sharing links" (a paid plan). Links to Meta's own sites stay unlimited, so a Short can
still link its long video on Facebook. Rule: a Facebook reel's text goes without outside links by default, i.e.
`texts/instagram.txt` (notes and credits without URLs), also without bare domains such as "openmoji.org", which
Facebook may turn into links; the link post left in a month goes to a Short whose sources matter. First used on
bulls_cows: the chip still said "1 link left" with that text in the box.

- **Two cubes Short «Երկու խորանարդ, 31 օր» (2026-12-23, the first published 3D Short, no long video):** final
  `render/out/final/TwoCubes_final.mp4` (1080x1920, 134.3 s, 38.6 MB), rendered on the laptop's GPU in about 13 min. Aik saw the v3 draft and
  said "publush it now everywhere"; posted by Claude in Playwright on all four between 13:06 and 13:12 Yerevan time.
  - **Colour range:** a render with `--image-format=jpeg` comes out as full-range `yuvj420p` (bt470bg); converted before the upload with ffmpeg
    (`scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p`, tags bt709 / tv, crf 15, faststart) to what the earlier finals are.
  - YouTube: in YouTube Studio's upload window (`/videos/upload?d=ud`), since the API token had expired. Studio asked "Verify it's you": the
    channel password, then "Tap Yes" with a number on Aik's phone. Checks took about 5 min, then Public. The AI question now names four cases (a real
    person, altered real footage, a realistic scene, AI music): "No"; its small print also mentions "realistic sounds". https://youtube.com/shorts/SUQyYyiCqeU
  - TikTok: hashtags typed by keyboard and picked from the list, all four; check "No issues found"; posted at once.
    https://www.tiktok.com/@ugheghamprop/video/7722423717002857750
  - Facebook and Instagram: one reel in Business Suite, "Share now", first suggested thumbnail (frame 0); live after 2-3 min; links from the Graph API
    (`/{page}/video_reels`, `/{ig}/media`). https://www.facebook.com/reel/2569461006910076/ , https://www.instagram.com/reel/DhSRo6vMpDK/
- **The road to Amberd (2026-12-27):** the full-height final (DECISIONS #87), no AI label.
  - TikTok, 14:36 Yerevan time, by Claude in Playwright; all four hashtags picked from the list, "No issues found" in about 3 min, public after about 1 min: https://www.tiktok.com/@ugheghamprop/video/7723930794611199254
  - YouTube, 14:41, `publish.py post` after a new `auth youtube`; upload and cover 72 s: https://www.youtube.com/watch?v=hXumAX7PH1E
  - LinkedIn, by Aik: https://www.linkedin.com/feed/update/urn:li:activity:7542899671417946112
  - Facebook, by Aik as a Reel from the Page: https://www.facebook.com/reel/1052760397883222/ (record the /reel/ address, not the "share" link: the statistics tool stops on that one)
- **snow_quiet «Ո՞վ գողացավ փողոցի ձայնը» (2026-12-29):** posted at once on Aik's "right now", no AI label.
  - YouTube, 20:10 Yerevan time, `publish.py post --privacy public`: https://www.youtube.com/watch?v=ALzgtW8YiiI . The connection broke after the upload, before the cover;
    the link was already in `published.json`, so `publish.py cover snow_quiet` finished it. After such an error look there first and never run `post` again.
  - TikTok, 20:18, by Claude in Playwright, "No issues found" and public within minutes: https://www.tiktok.com/@ugheghamprop/video/7724760983620685078 .
    The hashtag list's rows are `.hashtag-suggestion-item`, "#tag 264 posts"; type and pick them after the upload has finished. "Upload cover" opens a file chooser: answer it with the file-upload tool.
  - Facebook, by Aik as a Reel: https://www.facebook.com/reel/1153408693992795/ ; Instagram, by Aik.
- **year_theme «Տարվան անուն տուր» (2026-12-31):** posted at once ("Now", Aik), no AI label. The first film in the cloth look.
  - YouTube, 12:12 Yerevan time, `publish.py post --privacy public`, cover set 50 s later: https://www.youtube.com/watch?v=f-DkM5fVE3g
  - TikTok, 12:09, by Claude in Playwright, "Content under review" for a few minutes, then public: https://www.tiktok.com/@ugheghamprop/video/7725377268536593686 .
    Hashtags typed while the file still uploads get no suggestion list and stay plain text: type them after "Uploaded".
  - Facebook, by Aik as a Reel from the Page: https://www.facebook.com/reel/2436249520448071/ ; Instagram, by Aik. The first Facebook try from `reels/create` landed on the personal profile and was deleted; since then always Business Suite (#101).
- **hangover «Խումհար (պախմել)՝ ի՞նչն է օգնում» (2027-01-01):** posted at once (Aik: "post"), no AI label. Version 6, after Aik's five changes of the same day; the first cover drawn for itself in the 3D studio (#103).
  - YouTube, 14:13 Yerevan time, `publish.py post --privacy public`, cover set 50 s later: https://www.youtube.com/watch?v=plJc4vwE0nM
  - TikTok, 14:20, by Claude in Playwright; all four hashtags picked from the list after the upload, "No issues found": https://www.tiktok.com/@ugheghamprop/video/7725781698528562454
  - Facebook, by Aik as a Reel from Business Suite: https://www.facebook.com/reel/1741593480965953/ ; Instagram, by Aik.

## Hayk's steps (about an hour; phone checks and captchas need a person)

1. A dedicated channel email with two-step login (its address and passwords go into `key_info.toml`, never into this
   public repo).
2. YouTube: a channel named «Ուղեղ Ամպրոպ», handle `@ugheghamprop`.
3. Facebook: a Page «Ուղեղ Ամպրոպ», username `ugheghamprop`.
4. Instagram: account `ugheghamprop`, switched to a professional account (Creator or Business), linked to the Page.
5. TikTok: account `ugheghamprop`, a Personal account for now (DECISIONS #34: Business only if we want TikTok's
   web scheduler or the bio link before 1,000 followers).
6. Log in to TikTok Studio and YouTube Studio once in the Playwright browser, so the co-pilot can use that session.

## My steps

1. Profile picture, banner and Armenian bios (made with the video code; bios through the style guide).
2. `tools/publish.py`, one tool for the official APIs: Meta (a developer app with the Instagram product, a long-lived
   token in `00_notes/.secrets/api_keys.env`, never printed), the YouTube Data API (a Google Cloud project with
   OAuth), and TikTok's Content Posting API once audited. A dry run, the AI label from the manifest, the long-video
   link from the episode metadata, and a confirmation before anything is posted. Meta first (Hayk's steps 3-4).
   **Status 2026-12-05 (DECISIONS #33): written, dry run works, 6 offline tests; no live call yet.** Later that day:
   YouTube and Meta tokens set up and `check` passes (see the two "API ready" paragraphs at the top); still no post
   through the API; the Meta app went Live at 19:43 (Q52). `plan <short>`
   prints what each platform gets; `post <short> --platforms ... --yes` posts; `check` tests the tokens. One-time setup
   before the first live test:
   - YouTube (Q13): as the channel Gmail, a new Google Cloud project, the YouTube Data API v3 enabled, an OAuth consent
     screen (audience "Personal" if offered, else External with the channel Gmail as test user), a Desktop OAuth
     client saved as `00_notes/.secrets/youtube_oauth_client_ugheghamprop.json`; then `python tools/publish.py auth
     youtube` and log in as the channel Gmail (the token lands next to the client file).
   - Meta: once Instagram exists and is linked to the Page, a Meta developer app (Facebook Login for Business,
     permissions `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`,
     `instagram_content_publish`), a long-lived user token, then the Page token; `META_PAGE_ID`, `META_PAGE_TOKEN`,
     `META_IG_USER_ID` into `api_keys.env`; switch the app to Live (in Development mode posts are visible only to app
     roles).
   - First posts: YouTube `--privacy private`; Facebook and Instagram have no private mode, so test with a throwaway
     clip and delete it, or test straight with the first real video.
   - Same day: the Meta endpoint details were re-read on the live docs (Graph API v27.0, newest; 2026-12-05) and three
     fixes applied: Reels upload to the `upload_url` the start call returns; Reels scheduling at most 29 days ahead
     (regular Page videos 6 months); Instagram container checked once a minute for at most 5 minutes (a container
     stays publishable for 24 h). Confirmed: Instagram `upload_type=resumable` returns `id` and `uri`
     (rupload.facebook.com/ig-api-upload/v27.0/<id>, headers `Authorization: OAuth`, `offset`, `file_size`);
     `is_ai_generated` on Instagram containers and Facebook Reels; Reels 3-90 s; `/videos` takes the file as `source`.
   - `publish.json` can also hold `chapters` ([[beat key, title], ...]: YouTube chapter lines from the timeline's beat
     starts; >= 3, first at 0:00, each >= 10 s) and `links` ([[label, url], ...]: a sources list on YouTube and
     Facebook only, where links are clickable). `#Shorts` goes to YouTube only.
3a. **TikTok hand-off (done 2026-12-05):** `python tools/publish.py tiktok <short>` writes
   `render/out/handoff/<short>/tiktok/` with the video, `caption.txt` (no links, no `#Shorts`) and `README.txt` (the
   TikTok Studio steps, AI-generated label ON for the TTS voice, scheduling up to 10 days).

**Thumbnails (2026-12-05):** `python tools/make_thumbnail.py <video> --at <s> --text "line 1|line 2" --out <jpg>`: a frame plus a Glazz title, the caption strip blacked out; refuses characters Glazz lacks (no ՝). Drafts for the zero-knowledge long video in `render/out/thumbnails/zero_knowledge/` (review page there). The chosen one goes into the episode folder and `publish.json` `thumbnail`; `publish.py` sets it after the upload. YouTube allows custom thumbnails only on a verified channel (phone check in YouTube Studio > Settings > Channel > Feature eligibility).

**After the first YouTube upload: check the yellow glow on YouTube itself at 1080p** (the takeaway, the dark glows).
The file is clean (PNG frames, crf 16; DECISIONS #30), but YouTube re-encodes every upload and a 1080p upload gets
a lower-bitrate encode, which can bring the banding back. If it bands: upload a 1440p render (YouTube then uses its
better codec for 1080p viewers too; `--scale` on the VM, about twice the render time), or add the faint grain layer
tested on 2026-12-04 (DECISIONS #30, option C).
3. A TikTok hand-off folder per video (file, caption, AI-label note) for Hayk's upload in TikTok Studio (Q34). The
   Playwright co-pilot was dropped for TikTok then and is back since 2026-12-12 (DECISIONS #69); the YouTube "Related video" field stays a manual Studio step.
   When his turn comes (Instagram and TikTok), open the two upload pages in his normal browser
   (https://www.tiktok.com/tiktokstudio/upload , https://www.instagram.com/), that folder in Explorer, and put
   `caption.txt` on the clipboard, unasked (CONVENTIONS, Hayk 2026-12-09).
4. Per video: Armenian caption, hashtags, the link to the long video for the Shorts, the photo credits
   (`<short>/assets/credits.txt`), chosen from one metadata file per episode.
5. Apply for the TikTok Content Posting API audit (and the YouTube API audit) once the accounts are live.

## Posting schedule (DECISIONS #40, 2026-12-06)

- **4 Shorts a week** (Hayk, Q9), on all four platforms the same day: **Monday, Wednesday, Friday, Sunday** (the days
  are a default; change them freely). Release order: the tracker's release plan.
- **19:00 Yerevan** (UTC+4) by default (Hayk, Q10), with a light test for the first 4 weeks (16 posts): each week two
  posts at 19:00 and two at 13:00, the slot of each day swapping every week so every day gets both. Log each post's
  views at 24 h and 7 days per platform in the tracker. After the 16 posts compare the median 7-day views of the two
  slots, per platform; switch only for a clear gap (1.5x or more on at least 3 of the 4 platforms), otherwise keep
  19:00. Once the channel has viewers, use YouTube Studio's "When your viewers are on YouTube" and Instagram's
  "Most active times" instead of guesses.
- **Why so little weight on the hour:** in Buffer's TikTok study (11.4M posts, 150k accounts, each account compared
  with itself) frequency mattered (2-5 a week: up to +17% views per post over 1 a week; 6-10: up to +29%) while the
  median post barely moved (489 -> 506 -> 487 views): more posts mostly add breakout chances. The best-time studies
  (Buffer: Shorts Friday 4-7 pm, TikTok Saturday and evenings 6-11 pm, Instagram Thursday 9 am; Sprout Social: TikTok
  Tuesday to Thursday afternoons) contradict each other except that early evening beats the afternoon; all are
  correlational, mostly US accounts. Buffer says publish time matters less for Shorts, which keep being shown for
  days. Peer-reviewed work found only small, context-specific time effects in single organisations.
  With video-to-video spread this large (TikTok's top 10% of posts reach 7-31x the median), 16 posts can only show
  a large difference between the slots; that is the point of the 1.5x rule.
- Sources: https://buffer.com/resources/how-often-should-you-post-on-tiktok/ ,
  https://buffer.com/resources/best-time-to-post-on-youtube/ , https://buffer.com/resources/best-time-to-post-social-media/ ,
  https://doi.org/10.1108/intr-02-2022-0121 , https://doi.org/10.15847/obsobs15420211856

## Scheduling a Short (first done 2026-12-11, spicy_food)

Hayk wanted the first scheduled release to teach the process ("lets schedule - so we also lern the process behind
scheduling"). One slot, four platforms, three ways:

1. **YouTube (API):** `python tools/publish.py post <short> --platforms youtube --schedule 2026-12-11T13:00+04:00 --yes`.
   The video uploads now as `private` with `status.publishAt`; YouTube makes it public by itself at that moment. Until
   then it shows in YouTube Studio as "Scheduled"; change or cancel the time there.
2. **Facebook and Instagram (by hand, one Create reel in Meta Business Suite):** Facebook Shorts go by hand as Reels
   with the AI label (decided after the survivorship API Reel got 0 impressions; and the API's Reels endpoint takes
   only 3-90 s, so longer Shorts would go the `/videos` route as regular videos without the label). The Graph API
   also cannot schedule Instagram. In Business Suite: Create reel, the hand-off file, the caption (TikTok's
   `caption.txt`), **Facebook and Instagram both ticked**, Schedule. If the composer offers no AI label, add it once
   the Reel is live: facebook.com > the reel > ... > Edit reel > "Add AI label". (On spicy_food a session first
   scheduled Facebook through the API by mistake; the copy was deleted unpublished. Business Suite's reel composer showed no AI-label
   toggle on 2026-12-11, so the label is added after the Reel is live.)
3. **TikTok (in TikTok Studio; by Claude since 2026-12-12, steps below):** `python tools/publish.py tiktok <short>` makes the hand-off folder; upload,
   paste `caption.txt`, AI-generated content OFF since #68 (it was ON before), Schedule (up to 10 days ahead).
   **Check the AI switch again right before pressing Schedule: it cannot be added once the post is live.** TikTok
   Studio's edit page for a posted video has no AI-generated content setting (only caption, cover, location and
   privacy), and TikTok's help page "About AI-generated content" gives steps only for before posting. On spicy_food
   (2026-12-11) the label was meant to be on, but the live post went out without it: its public page has no
   `aigcLabelType`, while all four earlier TikToks show `aigcLabelType: "1"` (the creator's AI label). Whether
   scheduling dropped it or the switch was off is unknown. After it goes live, check the public page (logged out) for
   `aigcLabelType`; the only fix is to delete and repost (Hayk left spicy_food unlabelled, Q2).

**PAUSED since 24 December 2026, Instagram disabled, Facebook waits for Aik's word (DECISIONS #86).** **Facebook + Instagram by Claude in Business Suite (DECISIONS #70, first done 2026-12-12 for four Shorts):** first look at
`business.facebook.com/latest/posts/scheduled_posts?asset_id=1558681767321520`, so nothing is scheduled twice; then the reel composer, per video:
1. "Post to" already holds the Page and @ugheghamprop. "Add Video" opens the file chooser (Playwright's file-upload tool takes it).
2. Text: a synthetic `paste` event on the textbox keeps line breaks and recognises every hashtag; press Space to close the suggestions.
   No links (Facebook's monthly limit). **Thumbnail: "Upload image" (the tab), then "Upload image" inside it, `covers/<short>.jpg`, until it shows with a blue tick** (DECISIONS #85);
   it cannot be added to an Instagram reel later.
3. Next (Edit: change nothing; the length must be the full video) > Next (Share). There is no AI-label switch here.
4. Schedule: separate date and time fields for Facebook and Instagram, with the PC's zone next to them ("Europe/Vienna" = Munich
   time on 12 Dec; in Armenia enter Yerevan time as it is). Date as mm/dd/yyyy + Enter, then
   hours, minutes, A or P. Read both rows back, then Schedule; the dialog "Reel scheduled" confirms, and the scheduled list shows two rows per video.

**TikTok by Claude in Playwright (DECISIONS #69, first done 2026-12-12 for four Shorts):** `tiktokstudio/upload`, one video at a time.
1. Set the file on `input[type=file]`, wait for "Uploaded". **Then the cover: Edit cover > Upload cover > `covers/<short>.jpg`** (DECISIONS #85), and check it in the profile preview: later TikTok takes no picture of ours.
2. Description: select all, delete, then a synthetic `paste` event (a `DataTransfer` with the text) on `.public-DraftEditor-content`;
   the counter must equal the text's length. Not the Windows clipboard: Hayk may be pasting from it.
3. Hashtags with the keyboard, about 170 ms per letter (typed at full speed, letters get lost). When the suggestion list offers exactly
   that tag, click it (it turns bold, a real hashtag); otherwise press Space and leave it as text.
4. Schedule: the day in the calendar, hour and minute (steps of 5) in the time list; the zone box shows the PC's own zone ("(GMT+1) Local Time"
   on 12 Dec), so read it first: in Armenia enter Yerevan time as it is, in Munich Yerevan minus 3 h in winter.
5. Show more: "AI-generated content" off (#68). Read back file, time, text and switches, wait for "No issues found" (1-10 min), then Schedule.
   If the check hangs (own_voice: over 10 min), switch "Content check lite" off and press Schedule. Never press "Post now" in the
   "Continue to post?" prompt: it is unclear whether it keeps the schedule.
6. Reload Posts: a new scheduled post can take some seconds to appear, so never upload again before a reload.
**A scheduled TikTok post cannot be edited**, not even its time: delete it and upload again.

**A week at once (first done 2026-12-12 for 14-19 Dec):** `post <short> --platforms youtube --schedule ...` for each, then one
folder `render/out/handoff/_week_<first day>/` with `<n>_<day>_<HHMM Munich>_<short>.mp4`, its cover as `.jpg` and the caption as `.txt`, all captions
on the clipboard history (Win+V), and the Business Suite reel composer
(`https://business.facebook.com/latest/reels_composer/?asset_id=1558681767321520`, Facebook and Instagram preselected) and
TikTok Studio's upload page opened for Hayk. Analytics leaves a scheduled YouTube video out until its `publish_at`.

Times: `--schedule` needs the zone; the series' slots are in Yerevan time (+04:00). Business Suite and TikTok Studio
show the browser's local time, so convert (13:00 Yerevan = 10:00 in Munich in winter). After the posts are live, put the
Instagram and TikTok links into `<short>/published.json` (`python tools/publish.py record <short> <platform> <url>`).

## Analytics: how the videos are doing (tools/analytics_report.py, 2026-12-06)

Hayk: "check analytics of the videos on the 4 platforms ... create a template page which ull use to answer to this
question with plots ... make it reusable". The steps, every time:

1. Nothing is read by hand any more (since 2026-12-09, DECISIONS #50 and #51): `python tools/analytics_report.py
   collect` reads YouTube and Facebook from the APIs, Instagram from the Graph API's media insights (views, saves,
   shares, average watch time) and each TikTok video's public page over plain HTTP (no login, no browser; the page
   embeds views, likes, comments, saves and shares as JSON). Everything goes into `analytics/snapshots/<time>.json`
   (the record, committed). **When it matters:** once about 24 h and once about 7 days after every post (at most 6 h and 24 h off): the
   posting-time test and the comparison of Shorts need those counts, and a missed one cannot be recovered. TikTok serves a check page after
   about ten page loads; since 2026-12-22 that costs only TikTok's remaining posts (exit code 2, an ERROR line; the page shows their last
   known counts with the date). Since 2026-12-11 it also stores the follower count per platform in the snapshot and
   every comment (with replies) in `analytics/comments.json`, git-ignored because it holds viewers' names and words
   (DECISIONS #62); TikTok comments only as counts. If a source stops answering, `collect` stops with an error instead of writing 0; then
   read that platform by hand and pass it with `--manual` (step 2). TikTok by hand: profile grid
   `[data-e2e="video-views"]`, video page `like-count`, `comment-count`, `favorite-count`, `share-count`.
   Instagram by hand, only if the API fails:
   - Instagram: **never with Playwright.** The account was locked ("Confirm you're human", email at 01:22 on 6 Dec)
     about 25 minutes after the first automated read of its Reels grid, in a Playwright browser logged in as the
     channel. Not proven as the cause (the account was a day old and had posted twice through the same automated browser), but a second
     lock can mean a permanent ban with no appeal. Hayk reads the reel views in the app, or the Meta app gets
     `instagram_manage_insights` so the API gives them.
     **Never again, not even one page (DECISIONS #86): the account was permanently disabled on 24 December 2026 after an automated visit.** What was allowed from 8 to 24 December (Hayk, after the account was verified: "for insta - u can check it
     as well now we verified"): one load of the profile's Reels tab, https://www.instagram.com/ugheghamprop/reels/ ,
     where each thumbnail link (`a[href*="/reel/"]`) carries the view count as its text; no scrolling while every
     reel fits on screen, no clicking through reels, no repeated reads in one session. The reel viewer itself
     (`/reel/<id>/`) shows likes but no views. Seen on 8 Dec: Instagram labels the survivorship reel «AI content».
2. Only when step 1 could not read a platform: put its numbers in `03_shorts/analytics/manual_<YYYY-MM-DD-HHMM>.json`
   (`{"<short>": {"<platform>": {"views": ..}}}`), then `collect --manual <that file>` (the file's numbers override
   the automatic ones; `--skip PLATFORM=REASON` leaves out a platform that cannot be reached).
3. Write the comment for this snapshot, `analytics/notes/<snapshot name>.md`: what the situation is, what is interesting, what to do
   next, every claim checked against the numbers, no viewers' names (it is committed). It opens the page (DECISIONS #76). Then
   `python tools/analytics_report.py report`, open `analytics/report.html` with html-review: per-platform tiles with
   the change since the last snapshot at least 3 h older, which Short did better (same age, likes and shares per 100 views, part watched),
   the posting-time test so far, a row per video (newest first, numbers link to the posts),
   views per video stacked by platform, growth since posting (one panel per video), likes per 100 views (posts with
   50+ views), the full table.

Not measured yet: YouTube watch time and retention (needs the `yt-analytics.readonly` scope), Facebook watch time
(`read_insights`), TikTok watch time (only in TikTok Studio). Instagram reach and total watch time are offered by the
API but not stored.

## Money and links (research, 2026-11-27)

- **YouTube Partner Program:** available in Armenia since 2026-05-11, the full tier only (1,000 subscribers), not the
  500-subscriber tier (high).
- **TikTok Creator Rewards:** Armenia is not listed (medium-high). **Facebook / Instagram programs:** official lists
  could not be loaded (low).
- **Bio links:** TikTok needs 1,000 followers or a Business account for a clickable bio link; an Instagram bio holds 5
  links; Instagram caption links are not clickable (outside a paid Meta Verified test).

## Open

- Posting time and cadence: decided, see "Posting schedule" above (DECISIONS #40).
- Which video goes first on each platform: the zero-knowledge Short everywhere, the long video on YouTube and
  Facebook.
