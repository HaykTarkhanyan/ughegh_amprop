# Blind spots of the channel, 1 January 2027

Aik: "overall check about what blind spots we may have to which we'll stumble on in the future". Every point was looked up in the repo, in a log or at the platform on this day; what is a guess says so. Sorted by how much it would hurt and how soon.

## 1. Far more films are made than go out

- 18 films are out. 67 items wait for a decision by Aik (`python tools/shorts.py next`): 9 finished films since 26 December, and more than 50 drafts. In Rainbows and Batman came on top today.
- At two posts a week that is over half a year, without a single new film. Two more channels are in preparation.
- **What to do:** choose ten, shelve the rest without guilt (the shortlist of 31 December waits for a yes), and let new films start only when one goes out.

## 2. The films live on one laptop

- 36 finished video files (2.8 GB, older versions included) and 821 voice clips of 87 films (0.5 GB) are kept out of git and exist only here. A few early finals also lie in the Google bucket, which goes away with the trial.
- The voices cost $2 to make again, but a new recording has other pauses: every timeline and every film would have to be made again.
- The disk is 94% full (33 GB free).
- **What to do:** copy finals and voices (3.3 GB) to Google Drive or an outside disk once a week. Which one is Aik's choice.

## 3. Google Cloud ends on 19 February, and its web page is already locked

- Since 20 December Google asks for two-step verification on that account; the console shows "access blocked" until it is switched on. The command line still works today. Whether it will go on is unknown.
- The trial ends on 19 February 2027. Then the machines, the bucket and the overnight renders are gone.
- From then on free Colab is the only place to render, and it promises nothing: no graphics chip on a busy day means no film that day.
- **What to do:** Aik switches on two-step verification; before 19 February everything worth keeping comes out of the bucket; for a day without Colab the laptop needs a yes in advance, or a small budget for a rented machine.

## 4. One login each, and nobody else has a key

- YouTube's permission for our tool runs out every 7 days as long as the Google app is in "Testing". It works today; the next post after a quiet week fails until Aik signs in again.
- Facebook's key never expires, but its permission to read data does: 5 March 2027 was noted for the key of 5 December; the key in use is four days younger, so probably about 9 March.
- Not checked, because only Aik can see it: does the Facebook Page have a second administrator, do the channel's Gmail, TikTok and Instagram have two-step verification and saved backup codes? The first Instagram account was lost within a day and did not come back.

## 5. TikTok is posted by a robot browser

- TikTok's terms do not allow it (told to Aik on 12 December, DECISIONS #69), and the first Instagram account was disabled after automated visits. TikTok counts as much as Instagram now, so this is the largest single risk to an account that works.
- The official way for a tool of one's own is closed: "Not acceptable: A utility tool to help upload contents to the account(s) you or your team manages" (TikTok's Content Sharing Guidelines). An approved service such as Buffer posts through the official way.

## 6. We don't see what we work for

- How long people watch was collected only on the old Instagram account, through Meta's official API: 19 to 28 seconds on average for eight of ten films, whatever their length (`03_shorts/analytics/notes/2026-12-22-0150.md`). Since that account was disabled on 24 December nothing collects it anywhere, and the five rules for holding viewers can't be tested.
- YouTube would give it for one more permission (`yt-analytics.readonly`), Instagram through the official API again, TikTok only in TikTok Studio. Facebook and Instagram numbers are typed by hand now.
- **Better since 2 January:** TikTok's average watch time comes officially through Buffer (`tools/buffer_api.py stats`), for all films that are out.
- **What to do:** the same four numbers for every film after one day and after seven: views, average watch time, share of people who swipe away, new followers.

## 7. Prices and models change under us

- Google's voice price doubled today; nothing in our tools noticed, a comment in the code did. At 3 to 6 cents a film it doesn't matter.
- It matters that all films speak with one voice of one model (`gemini-3.8-flash-tts`, Sadaltager). If Google retires it, the channel's voice changes.
- **What to do:** once a month compare the price page, and keep the clips (point 2).

## 8. A flaw that only the cloud makes

- Drafts 2 and 3 of the Symphony of Stones had dark rectangles that the laptop never showed, and the first explanation was wrong. Finals are looked at in small pictures; faint flaws are easy to miss there.
- **What to do:** the check of every cloud film now includes the sheet with the contrast turned up (learning 2027-01-01-2312).

## 9. The repo is public and carries the website

- The full texts of two books lie in it. If GitHub acts on a complaint about them, the repo and the website go offline together.
- **What to do:** move the two book folders to a private repo, if Aik wants that.

## 10. The tools know one Armenian channel

- `channels.json`, `shorts.py`, `publish.py` and the website have one channel per language. Films of the two new channels would be listed, and could be posted, under «Ուղեղ Ամպրոպ».
- **What to do:** a channel name in every film's folder, before the first film of a new channel is finished.
