# Short: why songs get stuck in your head (earworms) - script and plan

Written 2026-12-20 for Hayk's review (plan_board idea A3). Script source: `beats.hy.json`. No voice yet (no Gemini key
in the session that wrote it): the draft is silent with captions on a planned timeline. Facts: `FACTS.md`.

## The idea in one paragraph

A song ends and a piece of it keeps playing in your head. The one idea: the brain can play music without sound
(Kraemer 2005: in silent gaps of familiar songs people heard the continuation and the auditory cortex stayed more
active), and an earworm is that playback starting by itself, usually on a short, well-known piece (the chorus),
switched on by recent or repeated listening or by a cue (a word, a person, a place). Some tunes stick more (faster,
a familiar overall shape with an unusual leap inside). The extension: how to stop it, where the evidence is modest:
chewing gum reduced the intrusions and finger tapping did not (the inner song seems to need the mouth's motor
planning), and an absorbing but not too hard task helps while a too hard one makes it worse.

Strand: "why is this thing the way it is" (spotify_shuffle and horse_statue_legs are the other new Shorts of 20 Dec;
spotify_shuffle is a thinking-error one).

## The script (Armenian)

<!-- script:start -->

10 beats, 1,872 characters (1,889 with numbers spelled out): ~130 s of speech, ~2:12 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Երգը վերջացել է, իսկ գլխումդ դեռ հնչում է։ Նույն կտորը՝ նորից ու նորից։ Ինչո՞ւ է այդպես լինում։

**2. name.** Գիտնականներն այն անվանում են ակամա երաժշտական պատկերացում, իսկ ավելի հայտնի անունը «ականջի որդ» է։ Ֆինլանդիայում 12 հազարից ավելի մարդու հարցրել են, ու մոտ 10-ից 9-ն ասել է, որ սա իր հետ պատահում է գոնե շաբաթը մեկ անգամ։

**3. gap.** Ուղեղը կարող է երգ նվագել առանց ձայնի։ Մի հետազոտության մեջ ծանոթ ու անծանոթ երգերի մեջ մի քանի վայրկյան լռություն էին թողել։ Ծանոթ երգերի լռության ժամանակ մարդիկ ասում էին, որ շարունակությունը լսում են, ու ուղեղի լսողական կեղևն ավելի ակտիվ էր։ Անծանոթների դեպքում ոչինչ չէին լսում։

**4. chorus.** Ականջի որդը սովորաբար ամբողջ երգը չէ, այլ մի կարճ կտոր, ամենից հաճախ՝ կրկներգը։ Կրկներգը երգի մեջ մի քանի անգամ է հնչում, ու հիշողությունն այն ամենից լավ գիտի։ Կտորը վերջանում է, ու ուղեղը նորից սկզբից է սկսում։

**5. trigger.** Իսկ ի՞նչն է այն միացնում։ Ամենից հաճախ՝ երգը վերջերս կամ շատ անգամ լսելը։ Երբեմն էլ մի բառ, մարդ կամ վայր հիշեցնում է երգը, ու այն ինքն իրեն միանում է։

**6. sticky.** Որոշ երգեր ավելի հաճախ են կպչում։ Մի հետազոտության մեջ 3000 մարդ նշել է իր ականջի որդերը։ Այդ երգերն ավելի արագ էին, մեղեդին ընդհանուր առմամբ ծանոթ ձև ուներ, օրինակ՝ նախ բարձրանում էր, հետո իջնում, բայց ներսում անսովոր թռիչքներ կամ կրկնվող նոտաներ կային։

**7. gum.** Իսկ ինչպե՞ս ազատվել։ Մի հետազոտության մեջ մաստակ ծամելիս երգը գլխում ավելի քիչ էր հայտնվում, իսկ մատներով թխկթխկացնելը չէր օգնում։ Կարծես ներքին երգն օգտվում է այն նույն համակարգից, որը պլանավորում է բերանի շարժումները, իսկ ծամելն այն զբաղեցնում է։

**8. finish.** Շատերն էլ երգը երգում կամ լսում են մինչև վերջ ու ասում են, որ օգնում է։ Գուցե ուղեղը կիսատ բան չի սիրում։ Բայց երբ դա ստուգեցին, կիսատ լսած երգերն ավելի հաճախ չէին կպչում։ Ուրեմն փորձել արժե, իսկ պատճառը դեռ պարզ չէ։

**9. task.** Օգնում է նաև կլանող, բայց ոչ շատ դժվար զբաղմունքը։ Չափից դժվար սուդոկուն, ընդհակառակը, ավելի շատ ականջի որդ էր առաջացնում։

**10. takeaway.** Ուղեղդ երգ նվագել գիտի առանց ձայնի։ Ուղղակի երբեմն մոռանում է կանգնեցնել։

<!-- script:end -->

## Picture (Manim, all-Manim scene `scenes/earworm.py`)

- One symbol throughout: **the teal loop** (a ring of notes that circles) = the tune playing in the head. Teal = music
  (heard or imagined), pink = the brain mascot only, yellow = the highlighter (the thing to remember), mint = title brush.
- Real sound is drawn as solid teal bars, imagined sound as dashed teal bars: the gap beat turns on that difference.
- The melody in the sticky beat is invented (tag «հորինված մեղեդի»); no real song, lyric or recording is used.
- The brain side view in the gap beat and the U-curve in the task beat are schematic (tag «սխեմա»).

## Choices made without Hayk (he was away)

- **Manim** (series default, DECISIONS #65), drawn by this session.
- **Right edge kept clear** (Hayk, 2026-12-20): below the title zone the picture stays inside x 70-930, centred on
  x 505; the right ~150 px hold only background.
- **Sources as `src_pill` cards** (the repo's citation box).
- **Captions 60 px lower** (Hayk, 2026-12-20, "a bit lower"): `overlay.CAP_TOP = 1270`, set in this scene only, as
  spotify_shuffle, horse_statue_legs and karsh_portrait do; the shared default is untouched.
- **«ականջի որդ»** as the folk name: a word-for-word Armenian rendering of English "earworm" (German "Ohrwurm"). I found
  no established Armenian term, so the scientific term comes first and the English word is on screen.
- **No percentage for gum or tasks**: the studies report fewer intrusions, not a number worth showing.
- **The Zeigarnik story** ("the brain repeats it because it wants the ending") is left out: the test of it found
  incomplete songs did not get stuck more (FACTS E8). It can go into the description notes.
- **No Armenian anchor**: none was found (the 2026-11-28 fact sheet found none either). See NE1.

## Open questions for Hayk (NE = this Short)

- **NE1.** Local anchor: none in the script. One option is to draw the chorus beat's tune as an Armenian song everyone
  knows (only as an illustration, not as "the Armenian earworm"); that needs your pick of a song old enough to be
  free of copyright (a folk tune or Komitas).
- **NE2.** «ականջի որդ»: keep this calque, or use only the scientific term and "earworm" on screen?
- **NE3.** Voice: Gemini TTS as usual, or your own reading? Then re-time from the real narration.
- **NE4.** Length: the script runs about 2 minutes. If it should be shorter, the trigger beat (cues) is the easiest cut.

## Animation plan (v3, 3D studio, 2026-12-24)

The earworm is a green worm with headphones; the hair is the lid of a music box, and under it the worm lives on a record.
- **0-14 s:** 3:17 at night in bed; shower, bus; the scratch in the record; two names for it.
- **14-22 s:** Finland, a sauna: nine of ten lids are open.
- **22-40 s:** the silent library; bridges of piano keys with a gap: in a known song the brain walks on; the auditory cortex on the screen.
- **40-56 s:** a toy train: only a short piece of the song goes round and round.
- **56-68 s:** what wakes it: a song heard in a shop, one word on the street, nothing at all.
- **68-85 s:** 3,000 people; the arena; familiar shape, repeated notes (an invented melody).
- **85-110 s:** what helps: chewing gum, backgammon; a sudoku that is too hard brings it back.
- **110-120 s:** the brain has fallen asleep beside the stop button.
Weakest by the director's own judgement: at 1:03 he walks in front of the woman; the people in the back in Finland are plain figures.

## Questions for Aik
- NE-3D1 (24 Dec): the closing title says «Ուղեղդ մոռացել է կանգնեցնել երգը», the voice «երբեմն մոռանում է». Fine as a title?
- NE-3D2 (24 Dec): labels to check: «զբաղված է», «ծով» (the example word).

