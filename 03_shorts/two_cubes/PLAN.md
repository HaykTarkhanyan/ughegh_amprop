# Short: Two cubes that show every day of the month - script and plan

Draft for Aik's review, 2026-12-21 (Aik: "i like that 2 cube calendar one, work on it pls"; idea N14 from his saved
notes, "2 cubes do a day"). Script source: `beats.hy.json`. Facts: `FACTS.md`; every number from
`tools/non_essential/two_cubes_check.py`. Picture: three.js in Remotion (`render/src/three/TwoCubes.tsx`, DECISIONS
#71), because the whole video is two solid cubes turning, opening and closing. Strand: a puzzle, closest to
bulls_cows (2,722 views by 20 Dec). Timely: a calendar, ten days before New Year, but nothing in it is dated.

## The idea in one paragraph

Two cubes show any day from 01 to 31. Work it out: 11 and 22 need 1 and 2 on both cubes; 0 stands next to nine
different digits (01-09), more than one cube's six faces, so 0 is on both too. That leaves six faces for the seven
digits 3-9: one does not fit, and leaving out the 9 loses the 9th, 19th and 29th (28 days). The trick: a 6 upside
down is a 9, so one face does both. The extension is ours: the twelve Armenian month abbreviations (հնվ ... դեկ, as
computers write them) need 18 different letters, exactly the 18 faces of three cubes, and still no arrangement works;
turning ս over into ո does it, the same trick in letters. Closing: there are 10 ways to number the two cubes; find
another one.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,305 characters (1,411 with numbers spelled out): ~94 s of speech, ~1:38 with pauses and the end tail, 2.8 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Այս երկու խորանարդը կարող են ցույց տալ ամսվա ցանկացած օր՝ 1-ից մինչև 31-ը։ Ընդամենը երկու խորանարդ, 12 նիստ։ Ինչպե՞ս։

**2. rules.** Ամեն նիստին մեկ թվանշան է գրված։ Խորանարդները կարելի է պտտել ու տեղերով փոխել, բայց միշտ երկուսն էլ դրված են, այնպես որ ամսի 5-ը զրո հինգ է։ Կանգնեցրու ու մտածիր՝ ո՞ր թվանշանը ո՞ր խորանարդին կգրեիր։ *[pause 2 s]*

**3. doubles.** Սկսենք 11-ից ու 22-ից։ Նույն թվանշանը երկու անգամ է պետք, ուրեմն և՛ 1-ը, և՛ 2-ը պիտի լինեն երկու խորանարդի վրա էլ։

**4. zero.** Հիմա՝ զրոն։ Ամսի 1-ից մինչև 9-ը նրա կողքին 9 տարբեր թվանշան է կանգնում, իսկ մյուս խորանարդն ընդամենը 6 նիստ ունի։ Ուրեմն մեկ զրոն քիչ է, այն էլ պիտի լինի երկուսի վրա։

**5. stuck.** Մնաց 6 ազատ նիստ։ Իսկ թվանշան մնացել է 7 հատ՝ 3-ից մինչև 9-ը։ Մեկը դուրս է մնում։ Եթե դա 9-ն է, կորցնում ենք ամսի 9-ը, 19-ը և 29-ը, ու 31 օրից մնում է 28-ը։ Թվում է՝ փակուղի է։ *[pause 0.8 s]*

**6. trick.** Բայց նայիր 6-ին։ Գլխիվայր շրջիր, ու այն արդեն 9 է։ Նույն նիստը երկու թվանշան է ցույց տալիս, ու բոլոր 31 օրերը ստացվում են։

**7. months.** Իսկ ամիսնե՞րը։ Եթե դրանք կրճատ գրենք երեք տառով, 18 տարբեր տառ է պետք, իսկ երեք խորանարդն ունի ուղիղ 18 նիստ։ Բայց ինչպես էլ դասավորես, որևէ ամսվա երկու տառ հայտնվում են նույն խորանարդի վրա։ Փրկում է նույն հնարքը՝ շրջիր սե տառը, ու այն կդառնա վո։

**8. close.** Երկու խորանարդի թվերը կարելի է դասավորել 10 ձևով, մենք մեկը ցույց տվեցինք։ Գտիր մյուսներից մեկը և գրիր մեկնաբանություններում։ Իսկ երբ տեղ չմնա, փորձիր գլխիվայր նայել։

<!-- script:end -->

Armenian lint: run on 2026-12-21, 0 errors (one hint left as it is: «մենք մեկը ցույց տվեցինք», where «մենք» carries
the contrast with «Գտիր»). Transcription check of the voice: every number and letter name heard as written
(`audio/transcripts.json`).

## Animation plan (three.js)

One scene, `render/src/three/TwoCubes.tsx`; the camera never moves, so labels in HTML and the 3D faces share page
coordinates. The cubes are modelled for real: every face has one glyph at a fixed place and orientation, a date is
shown by turning each cube to its face, and the code throws if a date cannot be shown (so the picture cannot cheat).

- **hook**: frame 0 = the title and two cubes on a wooden stand showing 31 (pink edges, teal edges). They turn and
  swap places through 12, 25, 01, 31, 17, 08 and back to 31 on the voice's words.
- **rules**: turn to 28 on «պտտել», swap places to 12 on «տեղերով», 05 on «զրո» (the 0 must come first, so the teal
  cube stands on the left). On «Կանգնեցրու» both cubes unfold into flat crosses with their digits gone, and the
  digits 0-9 wait in a tray under them. 2 s pause.
- **doubles**: chips 11 and 22 (a pink and a teal square each); a 1 flies to each cross, then a 2.
- **zero**: a 0 flies to the pink cross; nine small pairs 01 ... 09 appear; the teal cross's six faces pulse on «6
  նիստ»; a second 0 flies to the teal cross.
- **stuck**: the six free faces pulse; 3, 4, 5 fly to pink, 6, 7, 8 to teal; the 9 goes up, finds no face, shakes and
  turns red, parked between the crosses. A 31-day sheet comes in; 9, 19, 29 turn red and dashed; `31 − 3 = 28 օր`.
- **trick**: the crosses fold back into cubes showing 16; on «շրջիր» the teal cube turns half a turn in place, 16
  becomes 19, the 6/9 face turns yellow; 19 → 16 → 19 on «Նույն նիստը». On «բոլոր» 9, 19, 29 fill in yellow and the
  counter reads `28 + 3 = 31 օր`. Source card: the 1957 patent.
- **months**: three grey cubes on a longer stand run through դեկ, հնվ, օգս, մրտ, սեպ, ապր; the 12 names below; `18
  տառ`, then `18 տառ, 18 նիստ`. On «որևէ» the cubes stand for փտվ: the first shows փ, the second տ, the third goes
  blank with a red «վ ?» above it, and on «հայտնվում» the first cube turns to show վ on its own side face, both red.
  On «Փրկում» the cubes spin and are dealt anew (the second deal has one ս/ո face); they read հսկ, and on «կդառնա»
  the first cube turns half a turn: հոկ, yellow. `12 ամիս 12-ից`; the names read with the turned face go yellow.
- **close**: the day cubes come back open; on «10 ձևով» the six non-shared faces flick through the 10 ways with a
  `1 / 10 ... 10 / 10` counter, land on ours on «մեկը», and turn into question marks on «Գտիր». On «Իսկ» the cubes
  close on 06 and on «գլխիվայր» the 6 turns into 9 once more; they end on 31 as in frame 0.

Colours: pink and teal are the two day cubes, yellow is a face read upside down, red is what does not fit. Layout:
`kit3.tsx` (title y 190, source card y 300, picture y 420-1280, captions from y 1300); the picture is centred on
x 490, left of the frame's middle, and nothing reaches past x 940 (the right-hand rail).

## Open questions for Aik (NT1, NT2, ...)

- **NT1:** the months extension is our own computation (no published source found): fine to present it as «հաշվարկը՝
  մերը» on the source card, or cut the beat and keep the Short on days only (about 20 s shorter)?
- **NT2:** the closing asks viewers to find one of the other 9 ways in the comments. Keep the challenge, or end on the
  last line only?
