# Birthday paradox: fact sheet

Checked on 2026-12-06 by the scriptwriting agent. The probabilities were recomputed here with exact fractions; the
papers were read in their own text; the World Cup tally was recounted from the squad tables. The script may use only
rows rated high or medium. An earlier Codex sheet covers the same topic
(`_knowledge/short_videos/facts_codex_1_statistics_2026-11-28.md`, section T1); it agrees on every number it shares
with this one.

## Verdict on the premise

**True under the standard model** (365 equally likely days, independent birthdays, month and day only): with 23
people the chance that at least two share a birthday is 50.73%. It is a probability, not a guarantee, and it is not
about one particular person's birthday.

## Sources

- **CALC**: exact calculation, P(n) = 1 - (365/365)(364/365)...((365-n+1)/365), done with Python fractions on
  2026-12-06 (the formula is the textbook one; it is also printed in MIN24 below).
- **BER80**: Geoffrey C. Berresford, "The Uniformity Assumption in the Birthday Problem", *Mathematics Magazine* 53(5),
  Nov. 1980, pp. 286-288. https://stat.ethz.ch/education/semesters/as2011/bio/birthday.pdf (read in full).
- **MIN24**: Ա. Ի. Մինասյան (ՀՊՄՀ), «Դիտարկումներ մաթեմատիկայի դասընթացում ստոխաստիկական նյութի բովանդակային
  առանձնահատկությունների մասին», «Մաթեմատիկան դպրոցում», 2024, pp. 43-45.
  https://mathinschool.aspu.am/index.php/mathinschool/article/download/37/33/70 (the birthday passage read).
- **WIKI-WC18**: Wikipedia, "2018 FIFA World Cup squads" (the 32 squad tables with birth dates), wikitext fetched
  through the API on 2026-12-06 and counted by script. https://en.wikipedia.org/wiki/2018_FIFA_World_Cup_squads
- **TRM19**: Kai Laddiman, "Birthday Paradox: England Football Team, 2018 World Cup", Tom Rocks Maths (the outreach
  site of the Oxford mathematician Tom Crawford), 15 Feb 2019.
  https://tomrocksmaths.com/2019/02/15/birthday-paradox-england-football-team-2018-world-cup/
- **BBC14**: BBC News Magazine, "The birthday paradox at the World Cup", June 2014 (bbc.com could not be fetched; its
  key sentence was read in the Longreads excerpt:
  https://longreads.com/2014/06/16/why-so-many-teams-at-the-world-cup-have-players-who-share-a-birthday/).

## Claims

| # | Claim (as the script uses it) | Source and what it says | Confidence |
|---|---|---|---|
| 1 | With 23 people the chance that at least two were born on the same day of the year is more than half | CALC: 50.7297%. BER80, Table 1: "23 ... .5073". MIN24: «Եթե խմբում կա 23 (կամ ավել շատ թվով) մարդ, ապա հավանականությունը, որ նրանցից առնվազն երկու հոգի ծնվել են նույն ամսի նույն օրը գերազանցում է 50%-ը»; «Երբ n = 23, ապա համընկնման հավանականությունը լինում է 50,7 %». | high |
| 2 | 23 is the first group size above one half | CALC: 22 people 47.57%, 23 people 50.73%. BER80: "the probability of a shared birthday reaches 1/2 as soon as the size of the group reaches 23". | high |
| 3 | The chance that someone among the other 22 shares YOUR birthday is about 6% | CALC: 1 - (364/365)^22 = 5.86%. | high |
| 4 | For that chance to pass one half you need 253 more people | CALC: 1 - (364/365)^252 = 49.91%, 1 - (364/365)^253 = 50.05%. So 253 others is the first number above one half. | high |
| 5 | 23 people make exactly 253 pairs (22 + 21 + ... + 1) | CALC: 23 x 22 / 2 = 253. MIN24: «նման զույգերի ընդհանուր թիվը հավասար է ... = 253». | high |
| 6 | "The same 253 tries, with only 23 people" | Claims 4 and 5 give the same number; this is no accident (both are close to 365 x ln 2 = 253.0), but the 253 pairs are not fully independent tries: treating them so gives 1 - (364/365)^253 = 50.05%, the exact value is 50.73%. The script uses it as an intuition and then does the exact count in the next beat. | medium (an intuition, labelled as such in the plan) |
| 7 | Entering one by one: 364 of 365 days left for the second, 363 for the third, 362 for the fourth; after the 23rd the chance that all differ is 49%, so 51% for at least one match | CALC: running product 99.73%, 99.18%, 98.36% ... 49.27% after 23; 1 - 0.4927 = 50.73%. Rounded 49 and 51 in the voice. | high |
| 8 | A class of 30: 435 pairs, 71% | CALC: 30 x 29 / 2 = 435; 70.63%. | high |
| 9 | 50 people: 97% | CALC: 97.04% (1,225 pairs). | high |
| 10 | 70 people: a match is almost unavoidable | CALC: 99.92% (2,415 pairs). On screen `99,9%`. | high |
| 11 | At the World Cup in Russia: 32 squads of 23 players, and exactly 16 squads had two players born on the same day | WIKI-WC18, counted here: 32 squads, all of 23; 16 with at least one shared month-and-day: Russia; Portugal, Spain, Morocco, Iran; France, Australia, Peru; Croatia, Nigeria; Brazil, Costa Rica; Germany, South Korea; England; Poland. TRM19, an independent count: "there are 16 squads with a shared birthday pair", and "at least one team in every group", which matches the list above. FIFA's own squad PDF could not be downloaded, so both counts rest on published birth dates, not on FIFA's file. | medium-high |
| 12 | In one of the 16 squads the two were twin brothers | WIKI-WC18: Russia's pair is Aleksei Miranchuk and Anton Miranchuk, both born 17 October 1995 (twins, both in the 2018 squad). Twins break the model's assumption of independent birthdays; without them the tally would be 15 of 32. The voice says so in one sentence. | high |
| 12b | On-screen example: Portugal, Ronaldo and a teammate, 5 February | WIKI-WC18: Cristiano Ronaldo (5 February 1985) and Manuel Fernandes (5 February 1986), both in Portugal's 2018 squad. Another checked pair, not shown: England, Kyle Walker (28 May 1990) and John Stones (28 May 1994); TRM19: "Kyle Walker and John Stones also share the same birthday!" | high |
| 13 | The calculation assumes all days equally likely; in reality some days have more births, which makes a match only slightly more likely | BER80: "In a group of n people, the probability of a shared birthday is least for the uniform distribution." With the 239,762 live births of New York State in 1977 (daily probabilities from .002135 to .003478, "a variation of almost 27% from the mean"), Table 1 gives for 23 people .5073 uniform against .5101 non-uniform: "a group size of 23 is still required". One state, one year: an example, not a law for every population. | high |
| 14 | The name «ծննդյան օրերի պարադոքս» | Plain Armenian for "birthday paradox". MIN24 calls it «տարեդարձի պարադոքս» and speaks of «ծննդյան օրերի համընկնում». The skill's glossary has no row. A wording choice for Hayk (question B1 in the plan). | medium (wording) |

## Numbers on screen and where they come from

`51%`, `6%`, `253`, `22 + 21 + ...`, `364/365`, `363/365`, `362/365`, `49%`, `435`, `71%`, `97%`, `99,9%`, `1 225`,
`2 415`: CALC. `16 / 32`, the 16 named squads, `5 փետրվարի`, `17 հոկտեմբերի`: claims 11-12b. `50,7%` and `51,0%` in the honesty beat: BER80
Table 1 (.5073 and .5101). The 23 seeded birthdays on the year grid (seed 509) and any collision among them are a
simulation and are drawn as such; whether a collision appears is whatever the seed gives.

## Other World Cups (checked, not in the script)

Counted the same way from Wikipedia's squad tables on 2026-12-06: 2010: 18 of 32; 2014: 18 of 32; 2018: 16 of 32;
2022 (squads of 26, one of 25): 19 of 32 (the model gives 59.8% for 26 people, about 19 of 32). For 2014 the BBC
counted 16 of 32 "using the birthdays from Fifa's official squad lists as of Tuesday 10 June" (BBC14); the difference
from 18 comes from the data (later squad changes, birth dates that differ between FIFA and Wikipedia). That is why
the script uses 2018, where two independent counts agree, and why the row is rated medium-high, not high. Across the
three 23-player tournaments the Wikipedia count is 52 of 96 squads (54%); the model predicts 50.7%.

## Retellings to avoid

- **"In any group of 23 two people share a birthday."** It is a little better than a coin flip, not a certainty.
- **"There is a 50% chance someone shares YOUR birthday."** That needs 253 other people (claim 4); with 22 it is 6%.
- **"The answer is 253/365."** 253 x (1/365) = 0.69 is the expected number of matching pairs, not a probability.
- **"Same birthday" meaning the same year.** Only the month and the day.
- **"Half the World Cup squads proves it."** One tournament is an illustration; 16 of 32 is the single most likely
  outcome but happens only about 14% of the time even if the model is exactly right (binomial, n = 32, p = 0.507).
- **"Real birthdays are evenly spread."** They are not (BER80); the effect on this question is small.
- **"Von Mises discovered it in 1939"** as a spoken fact: BER80 says the problem "occurred frequently in the
  literature since having been proposed in 1939 by von Mises", but earlier claims exist and the history is not what
  the Short is about. Left out.

## Local anchor

- **Used:** «30 հոգանոց դասարան» (a class of 30 gives 71%), and the try-it-yourself closing. No claim is made about
  the typical size of an Armenian class.
- **Not used, needs Hayk's call (question B4):** Wikipedia's current Armenia squad list (called up for the Nations
  League matches of 12 and 15 November 2026, 28 players) shows two players born on 29 January. This was read only on
  Wikipedia, not on ffa.am, and a squad of 28 is not the 23 of the video. Low confidence, not in the script.

## Open points

- No Armenian birth-date statistics were checked, so the Short claims nothing about Armenian birthdays.
- Leap day (29 February) and twins are ignored by the model; the source line says «365 օր».
