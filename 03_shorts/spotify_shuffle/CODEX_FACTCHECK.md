# Codex fact-check (2026-12-20)

gpt-6.1-sol, xhigh, live web search, neutral brief (problems only, no edits). It read the script as merged from the pull request, so quoted lines and line numbers are the old ones. Every finding was checked by Claude against the source or the code before anything changed.

## Outcome

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: sounds as if the 2014 method ran until 2025; Premium not named | medium | Spotify Engineering 2025: "For the last 5 years, Spotify's Shuffle was exactly that - random"; Newsroom: the setting is for Premium | fixed (`spread` in the past tense, new first sentence in `today`) |
| 2: the three candidate orders hold different songs | medium | counted in the scene code | fixed, and the scene now stops if the orders or the clocks differ |

## Codex's report

**spotify_shuffle-1 — MEDIUM — Misleading chronology and missing Premium restriction**

**Where:** `03_shorts/spotify_shuffle/beats.hy.json:53`, beat `spread`: «Ամեն երգչի երգերը շարում են մոտավորապես հավասար քայլով»; line 66, `today`: «2025-ին Սփոթիֆայը մի քայլ էլ արեց»։ Also `FACTS.md:52` and `PLAN.md:14`.

**Problem:** The present tense and “another step” imply that the 2014 artist-spacing algorithm continued into the 2025 update. Spotify says its preceding five years used ordinary randomization. The narration also omits that the described choice between Fewer Repeats and Standard concerns Premium users.

**Evidence:** [Spotify Engineering, 2025](https://engineering.atspotify.com/2025/11/shuffle-making-random-feel-more-human): “For the last 5 years, Spotify's Shuffle was exactly that – random.” [Spotify Newsroom](https://newsroom.spotify.com/2025-11-13/shuffle-update-fewer-repeats/): “Premium users who prefer our previous version of Shuffle can switch to Standard Shuffle in their settings.”

**Exact fix:** In `spread`, change «շարում են» → «շարում էին», «տարբեր է» → «տարբեր էր», and «միացնում են» → «միացնում էին»։ Replace the opening of `today` with:

«Սփոթիֆայի 2025-ի հրապարակման համաձայն՝ նախորդ հինգ տարիներին խառնումը սովորական պատահական էր։ Այդ տարի Պրեմիումի համար ավելացրին «Ավելի քիչ կրկնություններ» տարբերակը»։

Continue with the existing explanation of candidate sequences. Add «Premium» to the settings illustration and update the corresponding PLAN text.

**spotify_shuffle-2 — MEDIUM — The three candidate orders contain different playlists**

**Where:** `03_shorts/manim/scenes/spotify_shuffle.py:704`, beat `today`, `orders` and `recent`; narration at `03_shorts/spotify_shuffle/beats.hy.json:66`: «մի քանի պատահական հերթականություն է ստեղծում»։

**Problem:** These should be rearrangements of the same songs. Instead, artist counts change, and the clocks identify songs by different artists in different candidates. Two recently heard A songs become a D and a B, then a B and an A.

**Evidence:** Independently counted from the code:

| Candidate | A | B | C | D | Artists under the clocks |
|---|---:|---:|---:|---:|---|
| `CAABDBCADC` | 3 | 2 | 3 | 2 | A, A |
| `BDCADABCCB` | 2 | 3 | 3 | 2 | D, B |
| `DACBABCDBA` | 3 | 3 | 2 | 2 | B, A |

[Spotify’s described procedure](https://engineering.atspotify.com/2025/11/shuffle-making-random-feel-more-human) generates candidate orders of **your playlist**, preserving its songs.

**Exact fix:** Replace the artist strings with:

```python
orders = ["CABADBABDC", "DBCDAABCBA", "DACBABCDBA"]
```

Keep `recent = [{1, 2}, {4, 6}, {8, 9}]`, but give tiles persistent song identities. These exact identity orders preserve the same ten songs and place clocks consistently on A1 and B1:

```text
C1 A1 B1 A2 D1 B2 A3 B3 D2 C2
D1 B2 C1 D2 A1 A2 B1 C2 B3 A3
D1 A2 C1 B2 A3 B3 C2 D2 B1 A1
```

**Verdict: fix first.** Checked: launch-era Fisher–Yates, complaints, dithering inspiration and artist spacing — [archived original Spotify post](https://web.archive.org/web/20230410041435id_/https://engineering.atspotify.com/2014/02/how-to-shuffle-songs/); Fiedler’s 2007 date — [original post](https://keyj.emphy.de/balanced-shuffle/); iTunes 5/Smart Shuffle in September 2005 — [Apple](https://www.apple.com/newsroom/2005/09/07Apple-Introduces-iTunes-5/), Jobs paraphrase — [contemporary BetaNews report](https://betanews.com/article/apple-introduces-itunes-5/); approximately 60% preferred alternation — [Falk–Konold, pp. 302–303](https://srri.umass.edu/sites/srri/files/FalkKonold1997/index.pdf); freshness scoring and Standard’s disregard of recent plays — [Spotify 2025](https://engineering.atspotify.com/2025/11/shuffle-making-random-feel-more-human). Independently recomputed: 11,732,745,024 artist orders; 134,631,576 without adjacent repeats; probability 1/87.147; expected adjacent repeats 4; displayed sequences’ counts and seed-509 provenance. The live 2014 Spotify URL returned 404; its archived original was read. The Jobs recording itself was not played.
