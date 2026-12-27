# Short: why the arm taps at 110 and goes quiet at 70 - script and plan

First silent draft for Aik's review, 2026-12-26 (his request of the same day, with a photo of an old set: cuff, dial, bulb, stethoscope). Script source:
`beats.hy.json`. Facts: `FACTS.md`. Drawn in the 3D studio (DECISIONS #77, #87): `render/src/three/BloodPressure3D.tsx` with the parts in
`render/src/three/parts/pressure.tsx`, composition `BloodPressure3D` of `render/src/studio_index.tsx`.

## The idea in one paragraph

The dial falls, at 110 something in the arm starts to tap, at 70 it stops. The arm opens and shows why: the cuff has squeezed an artery shut, and the
heart pushes against it. Above 110 the cuff always wins, below 70 the heart always wins. In between they take turns, and every turn is one tap.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,652 characters (1,715 with numbers spelled out): ~116 s of speech, ~1:58 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Տատիկիդ հին ճնշաչափի սլաքն իջնում է, ու 110-ի վրա ձեռքիդ մեջ ինչ-որ բան սկսում է թխկալ։ 70-ի վրա լռում է։ Ի՞նչն է այնտեղ թխկում։

**2. squeeze.** Բազկիդ միջով մեծ զարկերակ է անցնում։ Սրտի ամեն զարկից դրա մեջ արյան ալիք է գալիս։ Թևկապը փաթաթում են ձեռքիդ ու փչում, մինչև այն զարկերակը լրիվ սեղմի։ Արյունն այլևս չի անցնում։ Բժիշկը ստետոսկոպով լսում է՝ լռություն։

**3. release.** Հետո օդը կամաց բաց են թողնում։ Մի պահի սրտի հրումն ուժեղ է գտնվում թևկապից։ Զարկերակը մի ակնթարթ բացվում է, մի կում արյուն անցնում է, ու այն նորից փակվում է։ Այդ ցնցումը բժշկի ականջին հասնում է որպես թխկոց։ Եթե սլաքն այդ պահին 110-ի վրա է, վերին ճնշումդ 110 է։

**4. between.** Դրանից հետո ամեն զարկի հետ նույնն է կրկնվում։ Սիրտը հրում է, զարկերակը բացվում է։ Սիրտը հանգստանում է, թևկապը նորից փակում է։ Թխկ, թխկ, թխկ։

**5. silence.** Իսկ 70-ի վրա թևկապն արդեն այնքան թույլ է, որ զարկերակը չի փակում նույնիսկ երկու զարկի արանքում։ Այն անընդհատ բաց է, արյունը հանգիստ հոսում է, ու թխկոցը կորչում է։ Դա ստորին ճնշումն է։

**6. numbers.** Ուրեմն վերին թիվը ճնշումն է, երբ սիրտը հրում է, ստորինը՝ երբ հանգստանում է։ Չափում են սնդիկի միլիմետրերով. 110-ը նշանակում է, որ այդ ճնշումը սնդիկի սյունը 11 սանտիմետր կբարձրացնի։ Իսկ ջուրը՝ մեկուկես մետր։

**7. surgeon.** Այս թխկոցը բժշկության մեջ բերել է մի ռուս վիրաբույժ, ավելի քան հարյուր տարի առաջ։ Մինչ այդ թևկապով միայն վերին թիվն էին գտնում։ Նրա զեկույցը մեկ էջից էլ կարճ էր։

**8. doubt.** Բայց թե կոնկրետ ինչն է այդ ձայնը ծնում, մինչև հիմա վիճում են։ Շատերը կարծում էին, թե արյան հոսքն է աղմկում։ Վերջերս գերարագ ուլտրաձայնով նայեցին ու տեսան, որ ցնցվում է հենց զարկերակի պատը, ու ցնցումը մաշկին է հասնում հյուսվածքի միջով։ Բայց ուսումնասիրել են ընդամենը 15 առողջ մարդու։

**9. closing.** Հաջորդ անգամ նայիր սլաքին ու հիշիր. թխկաց՝ սիրտդ հաղթեց, լռեց՝ թևկապը հանձնվեց։

<!-- script:end -->

## The pictures

One course of pressures (`courseOf`) drives everything: the needle, how far the artery is open, the blood cells and the taps are all read from it, so a tap
can only happen while the needle is between the two numbers. A long distance between two beats is slow motion.
Colours: navy = the cuff's push, red = blood and the heart, violet = the tap.

1. **hook**: the set from Aik's photo on an arm. The needle falls, taps at 110, silence at 70; on the question the arm opens.
2. **squeeze**: the artery with blood running; the doctor's room, the cuff is blown up; the artery is squeezed shut; silence in the room.
3. **release**: slow motion at 110: the artery opens, a gulp of blood passes, it shuts; the shake runs to the bell and up to the ears.
4. **between**: once more slowly (heart pushes, cuff squeezes), then three taps at normal speed on the three words.
5. **silence**: the needle passes 70, the artery stays open, no more taps.
6. **numbers**: the pressure in the artery as a wave between two lines with a beating heart; then 11 cm of mercury by a ruler and 1.5 m of water by a person, to scale.
7. **surgeon**: the same room in 1905, upper 110, lower "?"; then the report, 281 words.
8. **doubt**: "is it the blood?"; an ultrasound probe replaces the stethoscope, the shake goes from the wall to the skin; 15 people.
9. **closing**: the set again, one tap at 110, quiet at 70; the first picture returns for the loop.

Sound: one soft thud for every tap, since the taps are the subject, so there are more cues than the usual 8 to 14. The silent draft has its sound raised by 12 dB, only so the taps can be
heard without a voice; the project itself keeps the usual levels.

## Not done yet

- The voice. The times are planned (`plan_timeline.py`), so all word-by-word cues will move with the real recording by themselves.
- The Armenian lint was not run (its tool is not in the repo), so the text needs a native read.
- No cover (DECISIONS #85), no entry in `plan_board.json` or `episodes.json`.

## Questions for Aik

- **BP1:** «թևկապ» for the cuff, or «մանժետ»?
- **BP2:** the "doubt" beat says the common explanation (noisy blood flow) is in doubt. Keep it, or end after the surgeon?
- **BP3:** the taps as a real sound under the voice: right level, or too much?
- **BP4:** who reads it: you or the usual voice?
