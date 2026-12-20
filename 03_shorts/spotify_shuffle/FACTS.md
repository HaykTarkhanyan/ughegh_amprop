# Spotify shuffle: fact sheet

Checked on 2026-12-20 by the thread that wrote the script. Every web source was read on its own page (not a search
snippet); the numbers marked CALC were computed here with exact integers (scripts quoted below). The script uses only
rows rated high.

## Verdict on the premise

**True.** Spotify used a plain random shuffle (Fisher-Yates) from launch, listeners complained that it was not
random because one artist's songs came in a row, and in February 2014 Spotify replaced it with an algorithm that
spreads each artist's songs across the playlist on purpose. In November 2025 it added a second, "fresher" mode as
the Premium default. The "brains see patterns" part rests on a long line of studies summarised in Falk & Konold 1997.

## Sources

- **SPOT14**: Spotify Engineering, "How to shuffle songs?", 28 Feb 2014.
  https://engineering.atspotify.com/2014/02/how-to-shuffle-songs
- **SPOT25**: Ludvig Borgne and Chidem Sahiner, "Shuffle: Making Random Feel More Human", Spotify Engineering,
  13 Nov 2025. https://engineering.atspotify.com/2025/11/shuffle-making-random-feel-more-human
- **NEWS25**: Spotify Newsroom, "Shuffle update: fewer repeats", 13 Nov 2025.
  https://newsroom.spotify.com/2025-11-13/shuffle-update-fewer-repeats/
- **FIED07**: Martin Fiedler, "The art of shuffling music", 2007 (named and linked by SPOT14 as the starting point;
  the 2007 date is from PopSci, below; Fiedler's page itself was not opened).
- **BETA05**: BetaNews, "Apple Introduces iTunes 5", 7 Sep 2005. https://betanews.com/article/apple-introduces-itunes-5/
- **HN19**: Hacker News comment quoting the 2005 keynote, with the video link https://youtu.be/lg188Ebas9E?t=719
  https://news.ycombinator.com/item?id=20346977 (the video itself was not watched).
- **POPSCI**: Popular Science, "A brief history of shuffling your songs, from Apple to Adele".
  https://www.popsci.com/technology/shuffle-play-history/
- **FK97**: Ruma Falk and Clifford Konold, "Making sense of randomness: Implicit encoding as a basis for judgment",
  *Psychological Review* 104(2), 1997, pp. 301-318. https://srri.umass.edu/sites/srri/files/FalkKonold1997/index.pdf
- **CALC**: exact counts in Python (`/home/claude/scratch/exact.py`, reproduced in PLAN.md "Numbers"), seed 509.

## Claims

| # | Beat | Claim | Source | Rating |
|---|------|-------|--------|--------|
| 1 | hook, dither | In 2014 Spotify changed its shuffle so that it is less random on purpose (artists spread out). | SPOT14 | high |
| 2 | complaint | Users complained that shuffle played several songs by one artist in a row and was not random; Spotify first answered that it was random; "both sides were partly right". | SPOT14 | high |
| 3 | complaint | The old shuffle was Fisher-Yates, a truly random order. | SPOT14 | high |
| 4 | quiz, answer, why | 20 songs, 4 artists x 5: a uniform random order has on average exactly 4 same-artist neighbours (19 joins x 4/19); only 134,631,576 of the 11,732,745,024 distinct orders have none, 1 in 87.1. | CALC | high |
| 5 | why | After a song by one artist, 4 of the 19 remaining songs are that artist's: 4/19 = 0.21, about 1 in 5. | CALC | high |
| 6 | quiz | The bottom row is the first seed-509 shuffle, DADCABACDDCCBDBAABBC (4 repeats); the top row ABCDBADCACBDACDBDCAB is written by hand (0 repeats). Shown as an example. | CALC | high |
| 7 | brain | In a random coin sequence the side changes with probability 0.5; people judge sequences with a change rate of about 0.6 most random, "stable over many studies"; sequences people make up alternate too often (mean P(A) about .56-.63 in the generation studies). | FK97 | high |
| 8 | dither | The idea came from image dithering, which spreads black and white dots evenly instead of letting them cluster; based on Fiedler's post, simplified. | SPOT14 | high |
| 9 | spread | Each artist's songs are spaced evenly (4 songs: about every 25%), the step varies randomly (about 20%-30%), each artist gets a random offset, songs within an artist are shuffled, then all are merged. | SPOT14 | high |
| 10 | jobs | In September 2005 (iTunes 5) Apple added Smart Shuffle after complaints that shuffle was not random enough; Jobs: "We've actually added Smart Shuffle to make it less random. But it seems more random." | BETA05, HN19, POPSCI | high (wording from BETA05; the voice paraphrases it) |
| 11 | today | Since 13 Nov 2025 "Fewer Repeats" is the default shuffle for Premium: it makes several random orders and picks the one where recently played songs come latest ("freshest"). | SPOT25, NEWS25 | high |
| 12 | today | "Standard" shuffle stays in the settings; it gives each track a random value (Mersenne Twister) and sorts, ignoring recent plays, so repeats can happen. | SPOT25, NEWS25 | high |

## Not used (kept out on purpose)

- When or why the 2014 spread was dropped: neither post says. SPOT25 does say "For the last 5 years, Spotify's Shuffle was
  exactly that - random", so since 2026-12-20 the script puts the 2014 method in the past tense and says that line,
  instead of "one more step", which sounded as if the 2014 method ran until 2025 (Codex, CODEX_FACTCHECK.md).
- "You can never hear five Billie Eilish songs in a row" (POPSCI): a journalist's gloss, not in SPOT14.
- Adele's 2021 request to drop shuffle as the album default (POPSCI): true, but about albums, not randomness.
- The video's spread demo uses 4 artists with 5 songs each, so the merged row looks rather regular; real playlists
  have uneven artist counts. The PLAN says so; the scene tags the demo «օրինակ».
