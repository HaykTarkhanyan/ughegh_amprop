# Posting in English too: what it takes

Research of 31 December 2026, asked for by Aik ("from some point i want to post in english as well (to a different channel), pls see what wed need for that"). The code part was built the same night (DECISIONS #100, "Built" below); no channel exists and nothing is posted.

## Why the English films must be films of their own

- YouTube can hold several audio tracks on one Short, uploaded by us, for channels with "advanced features" ([help page](https://support.google.com/youtube/answer/13338784)). But our pictures carry Armenian: captions, titles, labels, source cards, the end card. An English voice over them would be half a film.
- YouTube's automatic dubbing has no Armenian ([list](https://support.google.com/youtube/answer/15569972)).
- So: a second channel, and each film rendered a second time with English in the picture.

## What is tied to Armenian today (counted in the code)

| Part | Now | For English |
|---|---|---|
| Script | `<short>/beats.hy.json`, read by 20 tools | `beats.en.json` with the same parts in the same order; written new, not translated word for word |
| Voice | Gemini, Sadaltager, about $0.03 a film | the same voice speaks English; one short sample first |
| Word timing | aligner reads Armenian numbers and letters (`hy_numbers.py`, `lcode="hye"`) | an English way through the same tool (simpler: Latin letters, a number speller) |
| Picture timing | every movement hangs on an Armenian word, `S.at("hook", "Սպորտով")`: 52 per film in the middle, up to 123 | a list per film: Armenian cue word -> English cue word |
| Words in the picture | 22 per film in the middle, up to 85 | a list per film: Armenian text -> English text, applied in `Tag`, `Title`, `Words`, `Txt`; widths need a look |
| Shared pieces | «Բաժանորդագրվիր», the check of scripts, covers, `published.json`, the website, analytics | a language switch in each |
| Posting | one YouTube token, one list of accounts | a second token (same Google project), `published.en.json` |

**Way to build it:** one language layer, `<short>/en.json` (script, cue words, picture texts), read when a film is rendered with `lang=en`. The scenes stay as they are, so a fix in a picture reaches both languages. Rejected: a copy of every scene file (80 films, every fix twice).

## Built (31 December 2026)

`tools/lang.py` (which language a folder is in), `tools/new_english.py` (starts an English version), `render/src/lang.tsx` (one scene in two languages), `render/check_cues.py <short>_en` (what is missing), `channels.json` and the lock in
`tools/publish.py`. First film through it: `hand_warmer_en` (voice, word times, draft). An English version takes: the script, about 20 to 90 cue words, 10 to 60 texts, a look at the frames.
Not built yet: covers with English titles need nothing new (`covers.json` takes any text); the website and the analytics show the Armenian channel only; a logo for the shirt and the end card (the brain is the same) once the
English channel has a name; an English scene that needs a wider label than the Armenian one is moved by hand.

## Which films

116 scripts: 12 are about Armenia (Amberd, Ararat, the Yerevan winter ...), 104 are not, 32 of those name something local once or twice (dram, Yerevan) and need another example.
Not a good start for English: `year_theme`. The idea is CGP Grey's, and an English audience knows his film.

Cheapest honest test: **hand_warmer** (20 cue words, 11 texts, no local mention, facts checked twice, a winter topic). Next ones like it: first_second (18, 18), brown_light (16, 8), sewing_machine (15, 9), headphone_knots (19, 18).

## Accounts

- **YouTube:** a second channel in the same Google account (a Brand Account), made by Aik; phone check for covers and advanced features; `publish.py auth` once for it.
- **TikTok:** a second account. Our account's public pages are blocked for some visitors by country, so whether an account run from Armenia reaches English speakers is open: a test of its own, later.
- **Instagram, Facebook:** not now. The old Instagram account was disabled on 24 December and the new one is still young (DECISIONS #86); a second one beside it is a needless risk.

## Rules to keep in mind

- YouTube pays only for channels without "generic or repetitive content", and looks at the whole channel ([policy](https://support.google.com/youtube/answer/1311392)). It names AI content made from templates. Our films are drawn one by one; the risk grows with the pace, not with the language.
- The same page calls content "reused" when it is already on YouTube and not much changed. It says nothing about one's own film in a second language. Safe habit: name the other channel in both channel descriptions.

## Open for Aik

Name of the channel; the same mascot and look or not; who checks the English; whether the best Armenian films get an English version or every new film gets both.
