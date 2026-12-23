# Short: Two cubes that show every day of the month - script and plan

Draft for Aik's review, 2026-12-21 (Aik: "i like that 2 cube calendar one, work on it pls"; idea N14 from his saved
notes, "2 cubes do a day"). Script source: `beats.hy.json`. Facts: `FACTS.md`; every number from
`tools/non_essential/two_cubes_check.py`. Picture: three.js in Remotion (`render/src/three/TwoCubes.tsx`, DECISIONS
#71), because the whole video is two solid cubes turning, opening and closing. Strand: a puzzle, closest to
bulls_cows (2,722 views by 20 Dec). Timely: a calendar, ten days before New Year, but nothing in it is dated.

## The idea in one paragraph

Two cubes show any day from 01 to 31, yet a cube has 6 faces and there are 10 digits. The left digit of a date is only
0-3, but the right one can be anything from 0 to 9, so if the cubes kept their places the right cube would need all 10
digits. First step of the solution: the cubes can change places, so the right digit can come from either cube and 12
faces serve 10 digits. Then 11 and 22 put 1 and 2 on both cubes, and 0 stands next to nine different digits (01-09),
more than one cube's six faces, so 0 is on both too. That leaves six faces for the seven digits 3-9: leaving out the 9
loses the 9th, 19th and 29th (28 days). The trick: a 6 upside down is a 9. The extension is ours: the twelve Armenian
month abbreviations (հնվ ... դեկ, as computers write them) need 18 different letters, exactly the 18 faces of three
cubes, and still no arrangement works; turning ս over into ո does it, the same trick in letters. Closing: there are 10
ways to number the two cubes; find another one.

## Draft history

- **v1 (21 Dec 00:20):** Aik: "u spoiled the coolest part about moving the cubes and ... you didnt spend enough time on
  the issue that a cube has 6 sides and needs to make for 9/10 digits pls make the hook and intro better, also in the
  parts where there are all options in squares and they move its somethimes too weird, its better to sometimes have less
  movement then a lot of pointless and artificial one".
- **v2 (21 Dec 00:55):** the hook ends on the problem (6 faces, 10 digits) and never moves the cubes' places; a new
  problem beat (the right digit needs all 10, the right cube has 6 faces) with the pause; the swap is its own beat, the
  first time the cubes change places (13 becomes 31 without a turn); doubles opens with «Բայց 12-ն էլ այդքան շատ չէ».
  Less motion: digits appear on the faces instead of flying from the row, the 9 stays in the row and turns red, chips
  and the month sheet fade in together, no flicking through the 10 ways, the month cubes never change places and are not
  re-dealt (the same cubes, read as printed, fail հոկ; turning their ս face over fixes it). The cubes' busy run of dates
  moved from the hook to the pause after the trick (09, 25, 30, 29, each outlined on the month sheet).

## The script (Armenian)

<!-- script:start -->

9 beats, 1,599 characters (1,737 with numbers spelled out): ~115 s of speech, ~2:02 with pauses and the end tail, 4.8 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Այս երկու խորանարդով կարելի է ցույց տալ ամսվա ցանկացած օրը՝ 1-ից մինչև 31-ը։ Բայց ամեն խորանարդ ունի ընդամենը 6 նիստ, իսկ թվանշանները 10 են։ Ինչպե՞ս։

**2. problem.** Ամեն նիստին մեկ թվանշան է գրված, ու օրը միշտ երկու թվանշանով է՝ 5-ը, օրինակ, զրո հինգ է։ Ձախ թվանշանը միայն 0, 1, 2 կամ 3 է, իսկ աջը կարող է լինել ցանկացածը՝ 0-ից 9-ը։ Ուրեմն աջ խորանարդի վրա պիտի լինեն բոլոր 10 թվանշանները, իսկ նիստ ունի միայն 6։ Կանգնեցրու ու մտածիր՝ ինչպե՞ս։ *[pause 2 s]*

**3. insight.** Լուծման առաջին քայլը՝ խորանարդները կարելի է տեղերով փոխել։ Այդ դեպքում աջ թվանշանը կարող է գալ երկու խորանարդից էլ, ու 10 թվանշանի համար արդեն 12 նիստ կա։

**4. doubles.** Բայց 12-ն էլ այդքան շատ չէ։ Սկսենք 11-ից ու 22-ից։ Նույն թվանշանը երկու անգամ է պետք, ուրեմն և՛ 1-ը, և՛ 2-ը պիտի լինեն երկու խորանարդի վրա էլ։

**5. zero.** Հիմա՝ զրոն։ Ամսի 1-ից մինչև 9-ը նրա կողքին 9 տարբեր թվանշան է կանգնում, իսկ մյուս խորանարդն ընդամենը 6 նիստ ունի։ Ուրեմն մեկ զրոն քիչ է, այն էլ պիտի լինի երկուսի վրա։

**6. stuck.** Մնաց 6 ազատ նիստ։ Իսկ թվանշան մնացել է 7 հատ՝ 3-ից մինչև 9-ը։ Մեկը դուրս է մնում։ Եթե դա 9-ն է, կորցնում ենք ամսի 9-ը, 19-ը և 29-ը, ու 31 օրից մնում է 28-ը։ Թվում է՝ փակուղի է։ *[pause 0.8 s]*

**7. trick.** Բայց նայիր 6-ին։ Գլխիվայր շրջիր, ու այն արդեն 9 է։ Նույն նիստը երկու թվանշան է ցույց տալիս, ու բոլոր 31 օրերը ստացվում են։ *[pause 2 s]*

**8. months.** Իսկ ամիսնե՞րը։ Եթե դրանք կրճատ գրենք երեք տառով, 18 տարբեր տառ է պետք, իսկ երեք խորանարդն ունի ուղիղ 18 նիստ։ Բայց ինչպես էլ դասավորես, որևէ ամսվա երկու տառ հայտնվում են նույն խորանարդի վրա։ Փրկում է նույն հնարքը՝ շրջիր սե տառը, ու այն կդառնա վո։

**9. close.** Երկու խորանարդի թվերը կարելի է դասավորել 10 ձևով, մենք մեկը ցույց տվեցինք։ Գտիր մյուսներից մեկը և գրիր մեկնաբանություններում։ Իսկ երբ տեղ չմնա, փորձիր գլխիվայր նայել։

<!-- script:end -->

Armenian lint: run on 2026-12-21, 0 errors (one hint left as it is: «մենք մեկը ցույց տվեցինք», where «մենք» carries
the contrast with «Գտիր»). Transcription check of the voice: every number and letter name heard as written
(`audio/transcripts.json`).

## Animation plan (v3, 3D studio, 2026-12-23)

Redrawn in the new 3D style (Aik, 23 Dec; DECISIONS #81). Script and voice are unchanged. Scene: `render/src/three/TwoCubes3D.tsx`, composition `TwoCubes3D`. The logic
of v2 is kept to the letter: every face has one glyph at a fixed place, and the code throws if a date cannot be shown. So are Aik's rules from v1: the cubes keep their
places until the swap, digits appear on the faces instead of flying, no motion that means nothing.

Painted wooden cubes on a desk by a snowy window, the mascot beside them (it thinks, despairs, jumps, and stands on its head at the end). Pink and teal are the two day
cubes, yellow is a face read upside down, red is what does not fit.

- **hook**: 25 on the stand, 01 on «1-ից»; on «6 նիստ» the right cube lifts off and turns once; ten digit tiles on «10».
- **problem**: four teal tiles under the left cube; six empty places under the right one, 0-5 fill them, 6 7 8 9 are left over in red. Then a still picture for the pause.
- **insight**: 13 becomes 31 by a swap alone; the cubes open on the desk, the camera goes above them: 12 empty faces.
- **doubles, zero, stuck**: from above; the paper sheet loses 9, 19 and 29, `31 - 3 = 28 օր`.
- **trick**: close to the 6, half a turn, a yellow 9; the sheet on an easel is full; 09, 25, 30, 29 as proof.
- **months**: three wooden cubes with letters, the 12 names on the easel; հսկ fails, ս turned over is ո: հոկ, 12 of 12.
- **close**: the open cubes with question marks; 06 becomes 09, and the mascot stands on its head.

## Open questions for Aik (NT1, NT2, ...)

- **NT1:** answered 21 Dec: keep the months part, with «հաշվարկը՝ մերը» on the source card (Aik: "Keep it").
- **NT2:** answered 21 Dec: keep the closing challenge (Aik: "Keep the challenge").
