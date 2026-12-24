# Short: Spotify shuffle, less random on purpose - script and plan

Written 2026-12-20 for Hayk's review. Script source: `beats.hy.json`. No voice yet (no Gemini key in the session that
wrote it): the draft is silent with captions on a planned timeline. Facts: `FACTS.md`.

## The idea in one paragraph

Spotify made its shuffle less random on purpose, because real randomness makes clumps and clumps look like a broken
shuffle. The viewer first plays the game: two orders of the same 20 songs, which one is random? Most pick the smooth
one, which a person wrote; the clumpy one is a real shuffle. A two-line calculation shows why clumps are normal
(after any song, about 1 in 5 of the rest is the same artist, so 4 repeats on average in 20 songs). Studies show the
same bias with coins (people find a 60% switch rate most random, not 50%). Then the fix: Spotify borrowed dithering
from images and spreads each artist's songs at a jittered, nearly even step; Apple had done something similar in
2005 ("less random, but seems more random"); in 2025 Spotify said its shuffle had been plain random for five
years, added a "fresher" default for Premium and kept pure random as "Standard". Close: clumps come from chance, patterns from us.

Strand: thinking error (after the "why is this thing the way it is" Shorts). Companion: `london_bombs/` tells the
clustering illusion with data; this one is its everyday version, so it avoids Poisson and maps.

## The script (Armenian)

<!-- script:start -->

11 beats, 1,963 characters (2,042 with numbers spelled out): ~138 s of speech, ~2:24 with pauses and the end tail, 3 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Սփոթիֆայը դիտմամբ դարձրեց իր խառնելու կոճակն ավելի քիչ պատահական։ Որովհետև իսկական պատահականը մեզ պատահական չի թվում։

**2. complaint.** Երգացանկը խառնում ես, ու նույն երգչի երգերը գալիս են իրար հետևից։ Օգտատերերը բողոքում էին՝ սա պատահական չէ։ Սփոթիֆայն սկզբում պատասխանում էր՝ պատահական է։ Իսկ իրականում երկուսն էլ մասամբ ճիշտ էին։

**3. quiz.** Ահա 20 երգ՝ 4 երգչից, 5-ական։ Մի շարքը մարդ է գրել, մյուսը համակարգիչն է պատահական խառնել։ Ո՞րն է քեզ ավելի պատահական թվում։ *[pause 3 s]*

**4. answer.** Պատահականը ներքևինն է՝ կույտերով։ Վերևում ոչ մի երգիչ իրար հետևից չի կրկնվում, ու հենց դա է կասկածելի։ Իսկական խառնման մեջ նման շարք ստացվում է մոտ 87 անգամից միայն 1-ում։

**5. why.** Ինչո՞ւ։ Ասենք՝ հնչում է վարդագույն երգչի երգը։ Մնացած 19 երգից 4-ը նույն երգչինն է։ Ուրեմն հաջորդն էլ նրանը լինելու հավանականությունը մոտ 1-ը 5-ից է։ Ամբողջ երգացանկում 19 անցում կա, ու միջինում 4 անգամ նույն երգիչը կրկնվում է։

**6. brain.** Բայց մեր ուղեղը պատահականից հավասար ցրվածություն է սպասում։ Մետաղադրամ նետելիս կողմը փոխվում է դեպքերի 50%-ում։ Իսկ հետազոտություններում մարդիկ ամենապատահականը համարում էին այն շարքերը, որտեղ կողմը փոխվում էր մոտ 60%-ում։ Կույտերում ուղեղը նախշ է տեսնում, նույնիսկ երբ նախշ չկա։

**7. dither.** 2014-ին Սփոթիֆայը փոխեց ալգորիթմը։ Գաղափարը վերցրին նկարներից։ Երբ մոխրագույնը պետք է նկարել միայն սև ու սպիտակ կետերով, կետերը հավասար են ցրում, որ կույտեր չառաջանան։

**8. spread.** Նույնն արեցին երգերի հետ։ Ամեն երգչի երգերը շարում էին մոտավորապես հավասար քայլով, բայց քայլը մի քիչ տարբեր էր, իսկ սկիզբը՝ պատահական։ Հետո բոլոր երգիչների շարքերը միացնում էին մեկ երգացանկի մեջ։

**9. jobs.** Էփլը նման բան արել էր դեռ 2005-ին։ Սթիվ Ջոբսն այն ժամանակ ասաց՝ նոր խառնումն ավելի քիչ պատահական է, բայց ավելի պատահական է թվում։

**10. today.** Երկու հազար քսանհինգ թվականին Սփոթիֆայը գրեց, որ վերջին 5 տարում խառնումը սովորական պատահական էր, ու Պրեմիումի համար նոր եղանակ ավելացրեց։ Նոր եղանակը մի քանի պատահական հերթականություն է ստեղծում ու ընտրում այն, որտեղ վերջերս լսածդ երգերն ավելի ուշ են։ Իսկ «Ստանդարտ» տարբերակը մնում է զուտ պատահական՝ կույտերով հանդերձ։

**11. takeaway.** Կույտերը պատահականից են, նախշը՝ մեզնից։

<!-- script:end -->

## Numbers (CALC)

- 4 artists x 5 songs = 20 songs, 20!/(5!^4) = 11,732,745,024 distinct orders. Orders with no artist twice in a row,
  counted by a dynamic program over (songs left per artist, last artist): 134,631,576, so 1 in 87.1 (1.15%).
- Expected same-artist neighbours in a uniform shuffle: each of the 19 joins has probability 4/19, so 19 x 4/19 = 4
  (in general songs per artist minus 1). Checked by 200,000 simulated shuffles with seed 509: mean 3.995.
- Rows on screen: the random row is the first `random.Random(509)` shuffle of AAAAABBBBBCCCCCDDDDD:
  DADCABACDDCCBDBAABBC (4 repeats). The hand-written row: ABCDBADCACBDACDBDCAB (0 repeats).
- Spread demo (SPOT14's rule on the same 20 songs): per artist a start in [0, 1/5), then steps of 1/5 x U(0.8, 1.2),
  `random.Random(509)`, merged by position: DBCADCBADCBADCABDCAB (0 repeats).

## Choices made without Hayk (he was away)

- **Manim, not three.js.** The picture is flat (tiles, dots, a meter); Manim is the series' default (DECISIONS #65),
  and three.js is only on the open PR 1.
- **Captions 60 px lower** than the shared default (Hayk, 2026-12-20: "I'd prefer the subtitles to be a bit lower"):
  set in this scene only (`overlay.CAP_TOP = 1270`), so no shared file changes while PR 1 reworks captions.
- **Right edge kept clear** (Hayk, 2026-12-20, and AUTHORING's rail note): the tile rows, numbers and source cards stay
  inside x 70-930; the right 150 px hold only background.
- **Sources as `src_pill` cards** (the custom citation box Hayk asked for).
- **Spotify as a word, never its logo**; Apple and Jobs as a quote card, no product drawing.
- **Artist colours:** pink, teal, yellow and a lavender (four artists need four colours; one meaning each: an artist).

## Open questions for Hayk (NS = this Short)

- **NS1.** Is the quiz order right (the human row on top, the random row below), or should the two swap per viewer
  expectation? Now: top = human.
- **NS2.** The jobs beat paraphrases the 2005 line from BetaNews. Keep it, or drop the beat to save ~10 s?
- **NS3.** Voice: TTS as usual, or your own reading?

## Animation plan (v3, 3D studio, 2026-12-24)

Songs are small singers (four artists with five songs each), the service is a jukebox with a face. Every random row comes from a seeded generator; the row of the quiz is the one of FACTS.md (Python, seed 509), rebuilt in the code.
- **0-22 s:** the listener on the sofa between three copies of one singer; an engineer turns the dial down; protest; the press; two halves of a record.
- **22-46 s:** the choir of 20; a row made by hand and one made by chance: which is random? The clumps give chance away; the brain as a detective; only about 1 of 87 shuffles has no repeat.
- **46-65 s:** the concert hall: with 19 neighbours four are the same singer on average; the same count on the rack.
- **65-84 s:** people want an even spread; coins that change sides too often; most take 60 percent of changes for the most random row; red strings on the wall: no pattern there.
- **84-109 s:** the workshop; grey painted with dots; each artist's songs spread out on running lanes, every step a little different.
- **109-139 s:** 2005: less random so that it feels more random; today: several orders, songs heard lately come later; pure chance can be switched on.
- **139-150 s:** clumps come from chance, the pattern from us: stars and their figures.
Weakest by the director's own judgement: four shots use similar racks; small figures in the pause of the quiz.

## Questions for Aik
- SP1-3D (24 Dec): labels to check: «հաջորդը՝ էլի՞ նա», «հավասար ցրված».
- SP2-3D (24 Dec): the voice says «երգերն ավելի ուշ են»; clearer: «ավելի ուշ են հնչում» (one sentence of new voice).

