# Two cubes that show every day of the month: fact sheet

Checked on 2026-12-21 in a Claude Code session. Every number the voice says is either computed by
`tools/non_essential/two_cubes_check.py` (brute force, ~1 s, exit code 1 if a number changes) or read in the sources
below (pages read, not search snippets).

## Verdict on the premise

**True.** Two cubes with one digit a face can show 01 to 31, and only because one face is read as 6 or 9. Without
that, the best pair shows 28 days. Aik's note was "2 cubes do a day" (20 Dec); the calendar puzzle is our reading of
it, confirmed by Aik on 21 Dec ("i like that 2 cube calendar one, work on it pls").

## Sources

- **MG**: Martin Gardner's answer to the puzzle, reprinted as a Problem of the Week answer (read 2026-12-21):
  "The first cube consists of 0, 1, 2, 6, 7, and 8." "The second cube consists of 0, 1, 2, 3, 4, and 5." "The 6 on the
  first cube can also be used as a 9, which will give you all the combinations from 01 to 31."
  https://pleacher.com/handley/probweek/a022502.html
- **WP**: Wikipedia, "Two-cube calendar" (read 2026-12-21): 0 "needs to be combined with all other digits, so it also
  needs to be placed on both cubes"; "The solution is possible because digit 6 looks like inverted 9"; Gardner saw a
  two-cube desk calendar in a store window in New York (Wikipedia's paraphrase of *Mathematical Circus*, not checked in
  the book); the three-cube month version uses "lower-case letters u and n and also p and d"; a December 1977
  Scientific American column for the three cubes. https://en.wikipedia.org/wiki/Two-cube_calendar
- **GB**: British patent GB 831572, "Improvements in and relating to perpetual calendar devices", J. S. Singleton,
  application No. 21019/57 of 3 July 1957 (Google Patents lists publication 30 March 1960; the abstract header shows
  17 March 1958): "a pair of cubes each face of which bears a zero or a single numeral", "one symbol can represent 6
  or 9". https://patents.google.com/patent/GB831572A/en
- **CLDR**: Unicode CLDR, Armenian (hy), Gregorian months, stand-alone abbreviated (read 2026-12-21 from
  cldr-json `main/hy/ca-gregorian.json`): հնվ փտվ մրտ ապր մյս հնս հլս օգս սեպ հոկ նոյ դեկ. These are the short names
  computers and phones use when set to Armenian.
- **CALC**: `tools/non_essential/two_cubes_check.py` (output of 2026-12-21 in the session log).
- **FONT**: the video font, Noto Sans Armenian (`render/public/NotoSansArmenian-Variable.ttf`): its 6 turned half a
  turn matches its 9 (pixel overlap 0.99 of 1 at weight 800), and its ս turned half a turn matches its ո (1.00).

## Claims

| # | Claim (as the script uses it) | Source | Confidence |
|---|---|---|---|
| 1 | Two cubes can show every day of a month, 1 to 31 | MG, WP, GB, CALC | high |
| 2 | Each face carries one digit; both cubes are always shown (the 5th is 05); cubes may turn and swap places | MG (the puzzle's rules), GB | high |
| 2a | The left digit of a date is only 0, 1, 2 or 3; the right one can be any of 0-9 | dates 01-31: tens 0-3; units 0-9 (01-09, 10, 20, 30) | high |
| 2b | If the cubes kept their places, the right cube would need all 10 digits on 6 faces; swapping lets the right digit come from either cube (12 faces for 10 digits) | plain logic; every one of the 10 solutions (CALC) needs swaps, e.g. 03 and 30 put the 3's cube on different sides | high |
| 3 | 11 and 22 need 1 and 2 on both cubes | CALC (all 10 solutions have them); plain logic | high |
| 4 | 0 sits next to 9 different digits (01-09), one cube has only 6 faces, so 0 is on both cubes | WP, CALC | high |
| 5 | Then 6 free faces are left for the 7 digits 3-9 | arithmetic: 12 - 6 = 6 | high |
| 6 | Leaving out the 9 loses the 9th, 19th and 29th: 28 of 31 days | CALC: without the 6/9 face the best any pair does is 28 days (80 pairs reach it) | high |
| 7 | A 6 turned upside down is a 9; one face shows both, and all 31 days work | MG, WP, GB, FONT, CALC | high |
| 8 | Months in three-letter Armenian abbreviations need 18 different letters, and three cubes have 18 faces | CLDR, CALC | high |
| 9 | With one letter a face, no arrangement shows all 12; there is always a month with two letters on the same cube | CALC (exhaustive; no arrangement exists even when letters may repeat on several cubes) | high |
| 9a | The cubes drawn in the video, read as printed (ս on the first, ո on the second), miss հոկ, մյս, հնս, սեպ; the video shows հոկ, whose ո and կ sit on the same cube | CALC (`VIDEO_CUBES`) | high |
| 10 | With ս turned into ո (one face, both letters), all 12 fit | CALC, FONT | high |
| 11 | There are 10 ways to write the digits on the two cubes | CALC: with 0, 1, 2 on both cubes, 3-8 split 3 and 3 into two unlabelled cubes, C(6,3) / 2 = 10 | high |

## Not used on screen (for the description)

- Gardner made a puzzle of it after seeing a calendar in a New York shop window (WP, secondhand).
- English month names on three cubes need the same trick twice: lower-case n/u and d/p (WP, CALC).
- The patent's own words: one symbol for 6 or 9, and a third cube for day names with one symbol for M or W (GB).
- The month result is our own computation: we found no published source for Armenian month cubes. It depends on the
  CLDR abbreviations (another set of short names would be a different puzzle).
