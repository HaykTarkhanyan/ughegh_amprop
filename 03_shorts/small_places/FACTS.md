# Facts: Why the smallest places top both the best and the worst lists (small_places)

Collected on 29 December 2026.

From `_knowledge/short_videos/facts_codex_1_statistics_2026-11-28.md`, section 1, checked by Codex on 28 November 2026, with its warnings: death rates and not cases, one historical example, no story about the Gates Foundation.

| # | Claim | Source | How sure |
|---|---|---|---|
| 1 | US counties with the lowest age-standardised death rates of kidney cancer, men, 1980 to 1989, were mostly rural and thinly populated; so were those with the highest | Wainer 2007 (American Scientist); Wainer and Zwerling 2006; Gelman and Nolan 2002; Kahneman 2011 | high |
| 2 | 8 or more heads in 10 tosses: 5.5%; 800 or more in 1,000: 8 in 10 to the 86th | calculation (`places.py`) | certain |
| 3 | 100 invented places with the same risk of 30%, 50 with 20 people and 50 with 2,000: all of the best ten and the worst ten were small; so in 99.8% of 20,000 repetitions | own simulation, `places.py`, `places.json`, seed 509 | certain |
| 4 | 1,662 Pennsylvania schools, fifth-grade mathematics 2001-02: the 50 smallest were 3% of all, 12% of the 50 best and 18% of the 50 worst | Wainer and Zwerling 2006, pp. 301-302 | high |

Real differences between places exist too; the film speaks only about the ends of a list.

## Fact check by Codex (gpt-6.1-sol, high), 29 December 2026

It saw only the script and checked it from outside sources.

- F16 taken: the lists say nothing about air yet, and "do not hurry to find a cause". F17 taken: death rates and not deaths, white men, 1980 to 1989. F18, F20 taken: almost impossible, and the label names "8 or more". F19 taken: the lowest rate, not "first place". F21 taken: test scores, the 50 highest and the 50 lowest; the subject is not named, because the 2006 article says mathematics and the 2007 one reading.
- Codex ran `places.py` again and got the same.
