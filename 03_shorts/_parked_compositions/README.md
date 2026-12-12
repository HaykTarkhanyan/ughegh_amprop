# Parked compositions

Remotion compositions for 9 drafts whose code is written but whose narration is not generated yet (2026-11-27).
They sit here, outside `render/`, because `render/tsconfig.json` compiles every `.tsx` under `render/` and these
import timeline data (`render/src/data/<short>.json`) that only exists after the voice step.

Labels linted (0 errors); the cue words (`S.at(...)`) are not yet checked against real timelines.

| File | Draft folder | Note |
|---|---|---|
| Regression.tsx | regression/ | 3 of its clips already voiced |
| Dmanisi.tsx | dmanisi/ | 1 clip voiced; photos in dmanisi/assets |
| IkeaEffect.tsx | ikea_effect/ | 5 clips voiced |
| KidsTv.tsx | kids_tv/ | |
| Simpson.tsx | simpson/ | formula labels use «Ա՝» |
| MinuteSixty.tsx | minute_60/ | photos in minute_60/assets |
| LuggageWheels.tsx | luggage_wheels/ | |
| Waiting.tsx | waiting/ | |
| Qwerty.tsx | qwerty/ | |
| MontyHall.tsx | monty_hall/ | written by Codex 2026-11-29 (brief `codex_briefs/animation.md`); new on screen: «Մնալ՝ 1/3», «փոխել՝ 2/3», «մնալիս՝ 1/2», «փոխելիս՝ 1/2» |
| LondonBombs.tsx | london_bombs/ | Codex 2026-11-29; new: «0 հարված», «576 քառակուսի», «229 դատարկ», «35-ը՝ 3 հարվածով» |
| AnchoringWheel.tsx | anchoring_wheel/ | Codex 2026-11-29; new: «պայմանական գործ», «միջինը», «3 → միջինը՝ 5,28 ամիս», «9 → միջինը՝ 7,81 ամիս», «֏» |
| BlindSpot.tsx | blind_spot/ | Codex 2026-11-29; new: «լույսի ազդանշան չկա» |
| Microwave.tsx | microwave/ | Codex 2026-11-29; new: wavelength / frequency labels, «մոդելավորում», «նկարազարդում» |
| GpsEinstein.tsx | gps_einstein/ | Codex 2026-11-29; new: 10 labels (metres per microsecond, «Շարժում՝ դանդաղ», «չուղղված ժամացույց», ...) |
| LeapYears.tsx | leap_years/ | Codex 2026-11-29; new: 9 labels («նահանջ տարի», «Մոտ 10 օր · հենակետ՝ Նիկիայի ժողով», computed minutes/seconds per year, ...) |
| AreniShoe.tsx | areni_shoe/ | Codex 2026-11-29; photos in areni_shoe/assets (shoe CC BY 2.5, cave CC BY 3.0, credits.json); new: 13 labels (eyelet pairs, «վերակազմություն», «Արենի-1 · Վայոց ձոր», ...) |
| Mashtots.tsx | mashtots/ | Codex 2026-11-29; the plan had only "Visuals", Codex drafted the showcase (Greek and Armenian letter rows, the letters Greek lacks, the numeral rows); new: 34 strings, mostly single letters; the voice says 405, the screen «մոտ 405» (the facts give 404-406) |
| CryptoLong.tsx | crypto_long/ | the 16:9 long video (1920 x 1080, 20 beats), Codex 2026-11-29: paint mixing on two workbenches, then the same exchange with clock arithmetic; reuses CryptoPaint's look; new: «Եվայի խառնուրդը», «Անիի և Արամի գույնը», «նկարազարդում» |

The 2026-11-29 rows passed `python tools/non_essential/check_parked.py <Comp>`: every cue matches exactly one word of
its beat (as `timeline.ts` will check), every Armenian string lints with 0 errors, and `tsc --noEmit` passes on a
copy of `render/src` with a stub timeline. The new labels still need Hayk's approval (they are in neither the
script's screen lines nor the narration).

To finish one: generate its narration (`tools/tts_gemini.py`), `tools/build_timeline.py`, `render/sync_short.py`,
then move the file into `render/src/series/`, register it in `render/src/Root.tsx`, run tsc/eslint, check each cue
word against the timeline, take stills, render, build the review page. On hold since 2026-11-28 03:05 (Hayk
cancelled the scheduled run, Q42); waiting for his go.

## 2026-12-08: eight moved out (Hayk, Q31: voice them and render low-quality drafts)

`AnchoringWheel.tsx`, `AreniShoe.tsx`, `Dmanisi.tsx`, `IkeaEffect.tsx`, `LeapYears.tsx`, `LuggageWheels.tsx`, `Mashtots.tsx`, `Regression.tsx` were voiced, timed and moved to `render/src/series/`, registered in `render/src/Root.tsx`. Their rows above are kept as the record of what was checked before voicing.
| BullsCows.tsx | bulls_cows/ | the v1 draft (dark look, secret 1023), parked 2026-12-11 when v2 moved to a Manim picture (Hayk's v1 review); it reads the v1 timeline, which the v2 script replaced |
| Decoy.tsx | decoy_popcorn/ | the Remotion drafts v1-v6, parked 2026-12-12 when v7 (all-Manim, `manim/scenes/decoy_popcorn.py`) was approved (DECISIONS #65) |
| OwnVoice.tsx | own_voice/ | the Remotion drafts v1-v7, parked 2026-12-12 when v9 (all-Manim, `manim/scenes/own_voice.py`) was approved (DECISIONS #65) |
| Yawning.tsx | yawning/ | the Remotion drafts v1-v4, parked 2026-12-12 when v5 (all-Manim, `manim/scenes/yawning.py`) was approved (DECISIONS #65) |
