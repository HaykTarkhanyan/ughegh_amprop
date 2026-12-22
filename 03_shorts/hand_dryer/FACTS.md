# Why does the hand dryer feel cold first and warm later? Fact sheet

Checked on 2026-12-22 by Claude. The nearby idea CU4 (do not blow on your hand in a sauna, TOPIC_IDEAS_2026-12-22.md) is
kept out, see "Not in the script".

## Verdict on the premise

**It holds, and the usual excuse ("the heater has not warmed up yet") is not the main reason.** The air is warmer than
the body even from a dryer with no heater (39 °C measured, claims 1 and 2). While the hand is wet, water evaporates and
takes heat from the air and from the skin. By our own estimate it takes about 2.5 times more than air at 56 °C brings in,
so the skin loses heat. When the water is almost gone, the same air warms the skin.

How much each cause matters:

| Cause | How much | Based on |
|---|---|---|
| Evaporation | The main one. Same fan, same 40 °C air: dry skin 37.8 °C, wet skin 30.8 °C, 7 degrees apart | claim 6, measured on 9 people |
| Heater warming up | Short: averaged over a 20-second run, the air was already 55.6 °C. No warm-up curve found, so the script only says "at first, perhaps" | claim 1 |
| No heater at all (jet dryers) | Does not make the air cold: 39.2 °C in a room at 24.3 °C. But it brings little heat, so the hands stay cold for longer | claims 2 and 9 |

**Nobody seems to have published the skin temperature of hands under a hand dryer.** The measurement in claim 6 is on a
forearm in front of a fan. The script says so (a fan, a hot room) and must not turn it into a dryer test.

## Sources

"Full text" means the text was read (the passages used); "abstract" means only the abstract.

Dryers and water

- **RED08**: Redway K, Fawdar S. "A comparative study of three different hand drying methods: paper towel, warm air dryer,
  jet air dryer." University of Westminster, 2008. https://europeantissue.com/pdfs/090402-2008%20WUS%20Westminster%20University%20hygiene%20study,%20nov2008.pdf
  (full text). A report, not a journal paper, for the European Tissue Symposium, the paper towel makers. That matters for
  its hygiene results; we use only its thermometer readings and drying times.
- **PAT06**: Aisenberg S, Freedman G, Hed AZ, Pavelle R. "Method and apparatus for hand drying." US patent 7,039,301,
  granted 2006, Excel Dryer Inc. https://patents.google.com/patent/US7039301B1/en (full text). The maker of the Xlerator
  describing its own trials: number of people not given, not peer reviewed.
- **PAT00**: "Hand dryer." US patent 6,038,786, 2000. https://patents.google.com/patent/US6038786A/en (full text).
- **PATR97**: Patrick DR, Findon G, Miller TE. Epidemiol Infect 119:319-325, 1997. doi 10.1017/S0950268897008261
  (full text).
- **SNE10**: Snelling AM, Saville T, Stevens D, Beggs CB. J Appl Microbiol, 2010. doi 10.1111/j.1365-2672.2010.04838.x
  (full text; two of the authors worked at Dyson).
- **BLO25**: Blouch RA. Preprint, 2025. doi 10.5281/zenodo.15503698 (full text; one tester, not peer reviewed).
- **MOU25**: Moura IB et al. Front Public Health, 2025. doi 10.3389/fpubh.2025.1664322 (full text).

Wet skin in hot air

- **MCK25a**: McKenna ZJ et al. "Surface and intradermal temperature responses of adults to ambient heat stress with and
  without cooling." Physiol Rep 13:e70643, 2025. doi 10.14814/phy2.70643 (full text).
- **MCK25b**: McKenna ZJ et al. J Appl Physiol, 2025. doi 10.1152/japplphysiol.00390.2025 (full text).
- **WEI80**: Weiner JS, Khogali M. "A physiological body-cooling unit for treatment of heat stroke." Lancet 1:507-509,
  1980. doi 10.1016/S0140-6736(80)92764-6 (abstract).
- **BOU07**: Bouchama A, Dehbi M, Chaves-Carballo E. Crit Care, 2007. doi 10.1186/cc5910 (full text, review).
- **BOY22**: Boyce J, Martinello R. Antimicrob Steward Healthc Epidemiol 2 (Suppl 1):s48, 2022. doi 10.1017/ash.2022.148
  (conference abstract).
- **FIL14**: Filingeri D et al. "Why wet feels wet?" J Neurophysiol, 2014. doi 10.1152/jn.00120.2014 (abstract).

## Claims

| # | Claim | Source and the exact sentence | Confidence |
|---|---|---|---|
| 1 | The air of an ordinary warm-air dryer: 55.6 °C on average (50.5 to 59.1) over a 20-second run, room at 24.3 °C | RED08, Table 7: "WAD air flow temperature (oC) [20-second run]" 50.5, 59.1, 55.6 (minimum, maximum, mean, N = 10); "Laboratory ambient temperature (oC)" mean 24.3 | high for this model (World Dryer LE48); others differ |
| 2 | A jet dryer without a heater still blows air at 39.2 °C (36.6 to 40.7) | RED08, Table 7: "JAD air flow temperature (oC) [10-second run]" 36.6, 40.7, 39.2. Text: "The temperature of the air flow from the warm air dryer was higher than that from the jet air dryer which, unusually, uses unheated air (see Table 7)." SNE10: "so the air does not need to be heated" | high for this model (Dyson AB01) |
| 3 | About a teaspoon of water stays on washed hands: 6 g | PAT06: "the average water load on recently washed hands of average size is about 6 grams." BLO25: "Average across all units (n=21): 7.30g". Lower: PAT00: "the average amount of water on wet hands is three grams or less" | medium: 2.5 to 7.3 g depending on the source and on shaking; "about a teaspoon" (5 ml) fits the middle |
| 4 | Three quarters of it is loose and comes off without evaporating | PAT06: "on the average about 4.5 grams or about 75% of this is loose water, which is easily blown off using this invention. This leaves about 1.5 grams of water which is adherent to the hands" | medium (maker's figure; blown off, not shaken off) |
| 5 | Evaporating water takes a lot of heat: 1.7 ml takes 1 kcal | BOU07: "the conversion of 1.7 ml of water to a gaseous phase consumes 1 kcal of heat" | high |
| 6 | Same fan, same air at 40 °C: dry skin warms to about 38 °C, wet skin cools to about 31 °C | MCK25a (9 adults, forearm): "With the fan, intradermal temperature (36.9 ± 0.5°C) was lower than both skin surface (37.8 ± 0.7°C; p < 0.001)"; "With fan + water spray, intradermal temperature (32.3 ± 1.5°C) was higher than standard skin temperature (30.3 ± 2.2°C; p = 0.022), but not different from skin surface temperature (30.8 ± 1.7°C; p = 0.125)." Before the fan: "skin surface temperature (36.0 ± 0.7°C; p = 0.056)" | high for this study |
| 7 | How it was done | MCK25a: "participants were seated upright in a chair"; "The fan was positioned ~1 m away from the participant's right arm to supply an air velocity of ~2.5 m/s."; "we sprayed 5 g of 24°C water every 5 min on the instrumented arm"; "Nine participants (5 males and 4 females) completed the study." | high |
| 8 | Hands feel warm once about 0.2 g of water is left, a few drops | PAT06: "in-process comfort" is "a feeling of warmth during the drying cycle. Such comfort normally correlates to a residual water amount of 0.20 grams or less." | medium: the maker's trials, "a number of subjects", no table. The only source found on the moment of warmth |
| 9 | After a dryer with unheated air the hands stay cold for about half a minute | PAT06: "after using a conventional “blow-off” hand dryer, the hands feel cold and slightly moist"; "This discomfort is present during drying and for about 30 seconds after drying until the hands return to normal temperature." | medium (a competitor describing its rivals) |
| 10 | Drying takes about 47 s with warm air and 10 s with a jet (to 90% dry) | RED08, Table 2: WAD 47, JAD 10 (two volunteers). PATR97: "needed a drying time of 45 s to reduce residual water on the hands to 3 %" | high for "about 45 s"; the two roughly agree |
| 11 | Heatstroke patients were cooled with water spray and warm air | WEI80: "The high incidence of heat stroke during the Mecca pilgrimage in hot weather prompted the development of a new method"; "spraying patients with water at 15 degrees C and warm air, which reached the body surface at 30-35 degrees C." BOU07: "blowing of hot air at 45°C over the whole body surface to keep the wet skin temperature between 32°C and 33°C"; "The BCU has been used extensively during the Muslim pilgrimage to Makkah, Saudi Arabia" | high that it was done; see the next section for how good it is |
| 12 | Jet air leaves the slit at about 155 m/s | MOU25: "an outlet air velocity of 158 m/s"; "an air velocity of 153 m/s" | high (two Dyson models) |
| 13 | Drying alcohol gel also cools the hand: 11 of 12 people, up to 2.7 °C in the palm | BOY22: "In 11 of 12 volunteers, thermal imaging showed a significant decrease in mid-palm and middle finger skin temperatures"; "Immediate post-HH mid-palm temperature change ranged from +0.5 to −2.7°C" | medium (abstract, alcohol, not water) |

## Our own estimates (not for the voice or the screen)

Standard humid-air formulas; room 24.3 °C, 47% humidity (RED08), skin 32.5 °C.

- A wet surface with no heat from inside settles at about 25 °C in the 55.6 °C stream and about 21 °C in the 39.2 °C
  stream (the wet-bulb temperature). Both are colder than skin.
- Per second, evaporation takes about 60 units of heat where the 55.6 °C air brings 24 and the 39.2 °C air brings 7. The
  air would have to be about 90 °C to only break even on a wet hand. So a jet dryer cools a wet hand more, not less.
- Evaporating 5 g takes as much heat as warming a litre of water by 3 degrees (from claim 5). A possible picture.
- In claim 6 the sprayed water was cool (24 °C). Warming 5 g of it to skin temperature takes about 0.15 kJ, evaporating it
  about 12 kJ, so its coldness hardly counts over five minutes.

## Where sources disagree, and limits

- **Did the fan help in claim 6?** No: spray without the fan gave the same skin temperature ("water spray alone ... skin
  surface (30.6 ± 1.7°C"). The study shows that hot moving air does not warm wet skin. It does not show that the wind
  cools it. The order was fixed (dry, fan, fan and water, water), and the authors note that warmer water may cool less.
- **Hot air on wet people does not always cool the whole body.** MCK25b, 47 °C, adults of 66 to 84: the fan alone raised core
  temperature by 0.60 °C, spray alone lowered it by 0.24 °C, and "Water spray + fan had no effect on core temperature".
  They got a spray every 10 minutes; the hospital bed sprays all the time.
- **Is the Mecca bed the best treatment?** No. BOU07: evaporation methods "appeared to be less efficient than immersion in
  iced water in dissipating heat, but they were well tolerated". It had no untreated comparison group, so do not say that
  it saved lives.
- **How dry are the hands in practice?** BLO25 found 2.83 g left after 8 to 13 s under high-speed dryers, against makers' claims of
  0.1 and 0.25 g. One person's hands.

## Must not be said

- That the experiment with 9 people used a hand dryer, or that anyone measured hands under a dryer.
- That the skin falls "to 25 degrees" under a dryer: that is our estimate for a surface with no blood behind it.
- That the hot-air bed saved lives, or anything that sounds like first aid advice for heatstroke.
- That jet dryers blow cold air. That dryers have no heater in general: many do, the Xlerator too.

## Wording to watch

- "Moving air cools" is only true for wet skin here: on dry skin at 40 °C it warmed.
- "Warm means dry" is a rule of thumb from claim 8. After an unheated jet the hands can be nearly dry and still cold (9).
- "A few drops": 0.2 g is about four drops of 0.05 ml.
- "37.8" is said as "about 38", "30.8" as "31": skin surface averages.
- Mecca: say "warm air". 45 °C is at the machine, 30 to 35 °C at the body.

## Test at home

Wet one spot on your forearm and blow warm air on it from a hair dryer, from a distance. The skin around should warm up while
the wet spot stays cool until it dries. This is our expectation from claim 6, not a published test: **try it before
filming.** Safety: a dry hand holds the hair dryer, away from the bathtub and sink, not close to the skin.
In a public washroom: dry one hand with paper, leave the other wet, hold both under the same dryer.

## What could be shown

1. The spoon: 6 g, then 1.5 g after the loose water is gone, then 0.2 g (claims 3, 4, 8). To scale by weight.
2. The forearm of claim 6: chair, fan at 1 m, spray bottle, sensor on the top of the forearm; 36, 38, 31 on one scale.
3. Two dryers, 56 and 39, with body temperature at 37 as a line (claims 1, 2).
4. The bed of claim 11. No photo or drawing was seen, so mark it «վերակազմություն».

## Looked for and could not confirm

- Skin temperature of hands during drying (English and Japanese searches, OpenAlex, Europe PMC).
- How many seconds a dryer's heater needs.
- A peer-reviewed weight in grams of the water left on hands. PATR97 and RED08 weighed it but print only percentages.
- A measured air speed of an ordinary warm-air dryer.
- The full text of WEI80.

## Not in the script

- **CU4, the sauna.** The mirror image is real: at 47 °C a fan alone heats people (MCK25b). But CU4 rests on the still layer
  of air on dry skin, a second mechanism. It would be a second idea, so it stays its own Short.
- FIL14: people have no wetness sensor ("humans are not provided with specific skin receptors for sensing wetness") and
  partly read wetness from cold. A good Short of its own.
- Germs and dryers: another video.
