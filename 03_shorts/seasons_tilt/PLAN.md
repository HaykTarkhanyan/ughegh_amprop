# Short: Seasons come from the tilt, not the distance (the winter Sun is not far, it is low) - script and plan

Draft for Hayk's review, 2026-12-06 (topic W3 of `TOPIC_PLAN.md`, his comment there: "good"). Script source:
`beats.hy.json`. No voice yet. To be drawn in Manim (DECISIONS #42, #44); the `visual` field of every beat is the
storyboard, the "Animation plan" below has the layout. Facts: `FACTS.md` (NASA and USNO read directly, the Yerevan
numbers calculated and checked with an ephemeris).

## The idea in one paragraph

When is Earth nearest the Sun: July or January? January, in the middle of Yerevan's winter, so summer cannot be about
being near. The orbit is almost a circle (147 million km in January, 152 in July, a 3% difference), and if distance
made the seasons the whole planet would have summer at once, while Australia has summer when Yerevan has winter. The
real cause is the tilt: the axis leans 23.5° and keeps pointing the same way all year, so in June the northern
hemisphere leans toward the Sun and in December the southern one does. Seen from Yerevan that means a noon Sun 73°
high in June and only 26° in December. Low sunlight falls at a slant and the same bundle of rays covers more than
twice the ground, so every square metre gets less than half (a one-metre stick throws a 30 cm shadow in June and a
2 m shadow in December), and the day is 15 hours long instead of a little over 9. The doubt beat: does distance do
nothing? A little: about 7% more sunlight in January than in July, against a factor of more than two from the tilt.
The winter Sun is not far. It is low.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,482 characters (1,559 with numbers spelled out): ~105 s of speech, ~1:53 with pauses and the end tail, 6 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ե՞րբ է Երկիրն Արեգակին ամենամոտը՝ հուլիսի՞ն, թե՞ հունվարին։ *[pause 1.5 s]*

**2. answer.** Հունվարի սկզբին։ Հենց այն ժամանակ, երբ Երևանում ձմեռ է։ Ուրեմն ամառն Արեգակին մոտ լինելուց չէ։

**3. distance.** Երկրի ուղեծիրը գրեթե շրջան է։ Հունվարին Արեգակից 147 միլիոն կիլոմետր ենք հեռու, հուլիսին՝ 152 միլիոն։ Տարբերությունն ընդամենը մոտ 3 տոկոս է։

**4. australia.** Եվ եթե պատճառը հեռավորությունը լիներ, ամբողջ Երկրում միաժամանակ ամառ կլիներ։ Մինչդեռ երբ Երևանում ձմեռ է, Ավստրալիայում ամառ է։ *[pause 1 s]*

**5. tilt.** Իրական պատճառը թեքությունն է։ Երկրի առանցքը թեքված է մոտ 23 ու կես աստիճանով և ամբողջ տարին նայում է նույն կողմ։ Դրա համար հունիսին հյուսիսային կիսագունդն է թեքված դեպի Արեգակը, իսկ դեկտեմբերին՝ հարավայինը։

**6. yerevan.** Տեսնենք, թե դա ինչ է փոխում Երևանում։ Հունիսի կեսօրին Արեգակը հորիզոնից 73 աստիճան բարձր է, դեկտեմբերին՝ ընդամենը 26։ *[pause 1 s]*

**7. spread.** Ցածր Արեգակի լույսը թեք է ընկնում, և ճառագայթների նույն փունջը փռվում է երկու անգամից ավելի մեծ մակերեսի վրա։ Ուրեմն ամեն քառակուսի մետրին կեսից քիչ լույս ու ջերմություն է հասնում։ Ստվերն էլ է դա ցույց տալիս՝ մեկ մետրանոց փայտի ստվերը հունիսի կեսօրին 30 սանտիմետր է, դեկտեմբերին՝ 2 մետր։ *[pause 1.5 s]*

**8. daylight.** Երկրորդ հետևանքը ցերեկվա տևողությունն է։ Հունիսին Երևանում ցերեկը 15 ժամ է, դեկտեմբերին՝ 9 ժամից քիչ ավելի։ Ավելի թույլ լույս, այն էլ՝ ավելի քիչ ժամ։

**9. doubt.** Ուրեմն հեռավորությունը ոչինչ չի՞ փոխում։ Փոխում է, բայց քիչ։ Հունվարին Երկրին հասնող արևի լույսը մոտ 7 տոկոսով ավելի ուժեղ է, քան հուլիսին։ Իսկ թեքության պատճառով Երևանի կեսօրվա լույսը փոխվում է ավելի քան երկու անգամ։ *[pause 1 s]*

**10. takeaway.** Դեկտեմբերի կեսօրին չափիր ստվերդ, հունիսին՝ նորից։ Ձմռանն Արեգակը հեռու չէ։ Այն ցածր է։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints.

## Facts (checked)

Full sheet with quotes, formulas, confidence and retellings to avoid: `FACTS.md`. In short:

- **Nearest in early January:** USNO, "Perihelion 2027 January 3 02:33" UT (2026: January 3, 2028: January 5), so the
  voice says «հունվարի սկզբին». https://aa.usno.navy.mil/calculated/seasons?year=2027&tz=0&tz_sign=-1&tz_label=false&dst=false&submit=Get+Data
- **147 and 152 million km, tilt 23.44°, eccentricity 0.0167:** NASA Earth Fact Sheet,
  https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html
- **The misconception, the fixed direction of the axis, opposite seasons:** NASA Space Place, "What Causes the
  Seasons?", https://spaceplace.nasa.gov/seasons/en/ ("Many people believe that Earth is closer to the Sun in the
  summer"; "its tilted axis always points in the same direction").
- **Yerevan (40.18° N), calculated here and confirmed with the `astral` package:** noon Sun 73.26° on 21 June,
  26.38° on 21 December; a beam's footprint 1.04 and 2.25 times its width (ratio 2.16); a 1 m stick's shadow 0.30 m
  and 2.02 m; daylight 15 h 02 min (05:32-20:34) and 9 h 18 min (08:20-17:38).
- **About 7% more sunlight in January:** (152.100 / 147.095)² = 1.069, from NASA's distances.
- **Medium or lower rows used:** none. The "less than half per square metre" and "more than twice" statements are
  noon geometry without the atmosphere, and are presented that way on screen («Երևան, կեսօր»).
- **Left out:** the whole-day energy ratio (about 3.1 at Yerevan's latitude), the 1987 film "A Private Universe",
  the slow drift of the axis.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-330. Source line at y 352 (28 px, grey).

**Two worlds, joined by camera moves.** (A) **Space**: the Sun at (540, 660), radius 70, with short rays that turn
slowly through the whole video; Earth's orbit as one ink ring, seen at a slant (ellipse 860 x 340 px) or from above
(a circle 760 px across); Earths of radius 46 with a tilted axis rod. (B) **Ground**: Yerevan at noon, horizon at
y 1010, Ararat's two peaks (white caps) and a line of roofs in ink behind it, a protractor arc centred at (540, 1010)
with radius 430 and ticks every 10°, a person at x 250, the Sun (radius 46) on the arc. Every change between the two
is a push-in or pull-back through the pin «Երևան» on the globe, never a plain cut.

**Colours (one meaning each).** Yellow = the Sun and its light (paler = less light per square metre). Pink = June,
summer, the hemisphere leaning toward the Sun. Teal = December, winter. Mint = sea; white = land; grey = the night
side. Dashed = a ghost: the wrong idea, or the other season kept for comparison.

**True proportions where it matters.** The orbit from above is drawn with its real eccentricity (the Sun 6 px off
the centre of a 380 px radius), which is the point of the distance beat. The slanted view and the size of the Sun and
Earth are schematic and carry a small tag «սխեմա» (24 px, grey, bottom right of the orbit). The protractor angles
(73° and 26°), the beam footprints, the shadow lengths and the 24-hour bars are drawn to their computed values.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest (the map Short's plan uses this). The frame scales in the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates, about 14.5 characters a second with numbers spelled out):

1. **hook (about 4 s + 1.5 s pause). Frame 0 = thumbnail.** Title: «Ե՞րբ ենք Արեգակին» (ink, 76 px, y 185-255) and
   «ամենամոտը» (ink on a yellow highlighter bar, 84 px, y 260-335). Slanted orbit with the Sun; the July Earth at the
   left end (120, 660), the January Earth at the right end (960, 660), month labels under them (44 px), a white chip
   with a question mark above each. Bottom strip y 980-1170: beach umbrella icon under July, snowman icon under
   January (110 px). Each Earth bobs on its word with a dashed line to the Sun; in the pause the two chips tick
   alternately, once a half second.
2. **answer (about 8 s).** The January chip flips to «3 հունվարի» with a teal check, a pink ring around that Earth,
   ding; the July chip flips to «5 հուլիսի» and dims; source line «USNO՝ 3 հունվարի 2027». Push-in on the January
   Earth (whoosh) to the pin «Երևան»; a round vignette (radius 200, centred (380, 880)) opens: a person in hat and
   scarf (`Person`, casual, about 260 px tall, hat and scarf drawn in the scene, face worried, a small shiver),
   snowflakes falling, Ararat behind. Thought bubble (centred (760, 520)): a dashed big Sun beside a small Earth with
   a beach umbrella; a pink cross mark stamps on it at «մոտ լինելուց չէ», thud.
3. **distance (about 11 s).** Camera eases out; the ring swings from the slanted ellipse to the top view (1 s). A
   dashed perfect circle overlays it on «գրեթե շրջան». Ruler lines with tickers: «147 մլն կմ» to the January Earth,
   «152 մլն կմ» to the July Earth (48 px labels). The two rulers swing down to y 1080 and 1130 as bars from x 160:
   735 and 760 px long (5 px per million km), a bracket on the 25 px difference, «մոտ 3%», ding. Source line «NASA,
   Earth Fact Sheet».
4. **australia (about 10 s + 1 s pause).** Push-in (whoosh) until the January Earth is a globe of radius 270 at
   (540, 660): orthographic view centred on 85°E, 10°N with Natural Earth coastlines; pin «Երևան» upper left, the
   equator as a dashed line. Hypothesis: the whole globe tinted pink at 40% with a dashed outline and four small sun
   icons on «միաժամանակ ամառ»; it drops away on «Մինչդեռ». Then the truth: northern half teal at 35% with a snowflake
   by «Երևան»; southern half pink at 35% with a sun icon and the pin «Ավստրալիա», ding. Hold.
5. **tilt (about 16 s).** The tints fade; the globe rolls to a side view (north up): an ink axis rod through the
   poles, leaning 23,5° to the right of a dashed vertical; angle arc and «23,5°» (56 px); the coastlines slide to
   show the spin, which continues to the end of the beat. Source line «NASA՝ 23,44°». Zoom out (whoosh) to the
   slanted orbit; the Earth runs one lap counter-clockwise in 5 s with the rod parallel to itself, ghost Earths at
   the four quarter points, the sunward half of each lit and the far half grey. At the left point: label «հունիս»,
   pink cap north; at the right point: «դեկտեմբեր», pink cap south, teal cap north. All rods lean right, so at the
   left point the north end leans toward the Sun and at the right point away from it.
6. **yerevan (about 9 s + 1 s pause).** Push-in on the June Earth's pin, match cut at the peak of the zoom (whoosh)
   to the ground scene. The Sun climbs the protractor arc from the right end to 73° with a degree ticker; label
   «հունիս · 73°» (pink, 52 px), ding; the person in a T-shirt shades their eyes; shadow 0,3 of the person's height.
   A dashed ghost Sun stays at 73°; the Sun slides down to 26°; label «դեկտեմբեր · 26°» (teal), no sound; the T-shirt
   becomes a coat and scarf; the shadow stretches to twice the person's height while the Sun moves. Source line
   «հաշվարկ՝ Երևան, 40,18° հս. լ.».
7. **spread (about 20 s + 1.5 s pause). The showcase.** Push-in to 0.7 on the ground at x 420-1000. Ground tiles of
   1 m (120 px) along y 1010-1040. The beam: five parallel yellow rays, the band exactly 120 px wide measured across
   the rays, a small tick mark across it. At 73° its footprint is 125 px («1,04 մ»); it swings to 26° in 1.2 s and
   the footprint grows to 270 px («2,25 մ»), the June band left as a dashed ghost; the lit tiles go from strong
   yellow to pale yellow. Chip «×2,2», ding. One tile framed in ink with a small gauge that drops below half on
   «կեսից քիչ». Then the stick: 120 px tall at x 620; June shadow 36 px to the left («30 սմ», pink, pluck1);
   December shadow 242 px («2 մ», teal, pluck2), each with a ruler under it.
8. **daylight (about 10 s).** Camera back to the whole ground scene. Two Sun paths over the skyline: the June arc
   (pink, 5 px, from x 110 to x 970 on the horizon, peak at the 73° height) and the December arc (teal, from x 300 to
   x 780, peak at the 26° height), a small Sun riding each in 2 s. Two 24-hour bars under the horizon (x 150-930,
   y 1060-1090 and y 1120-1150, 32,5 px per hour): June lit from 05:32 to 20:34 («15 ժ»), December from 08:20 to
   17:38 («9 ժ 18 ր»). Source line «հաշվարկ՝ 15 ժ 02 ր և 9 ժ 18 ր». The arcs are a schematic of height against time
   of day (not compass directions).
9. **doubt (about 16 s + 1 s pause).** Pull up and back to the top-view orbit (no sound), the two rulers shown again
   for half a second; the orbit shrinks into the top left corner (x 80-340, y 190-450). Columns from a baseline at
   y 1120: left pair «հեռավորություն» at x 150-420: «հուլիս» 300 px and «հունվար» 321 px, bracket and «+7%» (no sound);
   right pair «թեքություն · Երևան, կեսօր» at x 620-930: «դեկտեմբեր» 300 px and «հունիս» 647 px (to y 473), chip
   «×2,2», **chime** into the pause. Dashed lines carry each short column's height across to its partner.
10. **takeaway (about 6 s).** Drop back into the December ground scene (no sound): Sun at 26°, dashed June Sun at 73°,
    the person in the coat, snowflakes. A ruler unrolls along the long teal shadow on «չափիր ստվերդ»; the short pink
    June shadow flashes beside it on «հունիսին». Screen line «Ձմռանն Արեգակը հեռու չէ։ Այն ցածր է» (two lines,
    64 px) in the title zone. Loop: after `T.end_card + 0.2` the camera pulls out to the slanted orbit and the two
    question chips of frame 0.

## Sound plan

13 cues, reveals only:

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | answer | the chip flips to «3 հունվարի» | ding |
| 2 | answer | push-in to Yerevan's winter | whoosh |
| 3 | answer | the cross on the wrong idea | thud |
| 4 | distance | «մոտ 3%» lands | ding |
| 5 | australia | push-in to the big globe | whoosh |
| 6 | australia | the pink southern half and the pin «Ավստրալիա» | ding |
| 7 | tilt | zoom out to the orbit for the lap | whoosh |
| 8 | yerevan | match cut to the ground | whoosh |
| 9 | yerevan | the Sun stops at 73° | ding |
| 10 | spread | «×2,2» lands | ding |
| 11-12 | spread | the two shadows | pluck1, pluck2 |
| 13 | doubt | the June column passes twice its partner, into the pause | chime |

Deliberately silent: the Sun stopping at 26° (the spread beat explains it), «+7%» (the small effect stays small),
the pull-back of the doubt beat and the drop into the last scene.

## Assets

- **Drawn in the scene file:** the Sun, the orbit, Earths with axis rods and day/night halves, the pins, the
  protractor, the skyline (Ararat as two peaks with white caps, the bigger on the right as seen from Yerevan, a row
  of plain roofs; our own drawing), the beam and tiles, the stick and rulers, the 24-hour bars, the columns, the hat,
  scarf and coat on the character, snowflakes (six-armed ink stars, a slow fall with drift).
- **Characters (`manim/characters.py`):** one `Person` (casual), used in the vignette and the ground scene; pose
  "think" in the thought-bubble moment, a hand raised to the brow in June.
- **Globe coastlines:** Natural Earth 110m land (public domain), the same source as the map Short; one orthographic
  view (85°E, 10°N) for the australia beat and a side view for the tilt beat.
- **OpenMoji:** snowman `26C4`, beach with umbrella `1F3D6`, snowflake `2744`, sun `2600`, into
  `seasons_tilt/assets/openmoji/` with a `credits.json` in the format of `waiting/assets/credits.json`.
- **Computed values:** all in `FACTS.md`; the animator recomputes the angles and footprints in the scene file from
  latitude 40,18° and tilt 23,44° instead of typing them.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «Ե՞րբ ենք
  Արեգակին ամենամոտը», «հուլիս», «հունվար», «3 հունվարի», «5 հուլիսի», «Երևան», «Ավստրալիա», «147 մլն կմ», «152 մլն
  կմ», «մոտ 3%», «հունիս», «դեկտեմբեր», «հունիս · 73°», «դեկտեմբեր · 26°», «1,04 մ», «2,25 մ», «30 սմ», «2 մ»,
  «15 ժ», «9 ժ 18 ր», «հեռավորություն», «թեքություն · Երևան, կեսօր», «սխեմա».

## Questions for Hayk

- **ST1, the hook as a question** («Ե՞րբ է Երկիրն Արեգակին ամենամոտը՝ հուլիսի՞ն, թե՞ հունվարին») with 1.5 s to
  choose, or the claim first («Հունվարին Երկիրն Արեգակին ամենամոտն է, իսկ մեզ մոտ ձմեռ է»)?
- **ST2, «23 ու կես աստիճանով»** in the voice (the screen shows «23,5°», the source line NASA's 23,44°): fine?
- **ST3, «ճառագայթների նույն փունջը փռվում է»** for "the same bundle of rays spreads": natural, or another wording?
- **ST4, the try-it line** («Դեկտեմբերի կեսօրին չափիր ստվերդ, հունիսին՝ նորից»): solar noon in Yerevan is about
  13:00 by the clock. Say «ժամը մեկին» instead of «կեսօրին», or leave it?
- **ST5, publishing date:** the hook is strongest around 3 January (perihelion) or 21-22 December (the solstice).
  The source line names 3 January 2027; it changes with the year.
- **ST6, Ararat in the skyline:** drawn as two plain peaks behind the roofs. Fine, or a more recognisable Yerevan
  landmark as well (the Cascade, the TV tower)?
- ST7 (24 Dec): the video goes out on 3 January, but the call says «Դեկտեմբերի կեսօրին չափիր ստվերդ», which would be eleven months away. «Ձմռան կեսօրին» would fit (one sentence of new voice, under 1 cent)?

## Animation plan (v5, 3D studio, 2026-12-24)

One hero, his dog and a Sun with a face lead through the whole Short; space has a Milky Way, the night side of the Earth has city lights. Every angle, footprint, shadow and hour is computed and was checked against FACTS.md again.
- **0-12 s:** two small planets beside the Sun, the July hero under a parasol, the January hero with a snowman; the page "3 հունվար"; a snowy street in Yerevan.
- **12-23 s:** the Earth draws its orbit; an astronaut on the Moon compares 147 and 152 million km: 3 percent.
- **23-34 s:** if distance made the summer, there would be parasols everywhere; instead snow in Yerevan and summer in Australia.
- **34-53 s:** a school globe is pulled over by 23.44 degrees; eight Earths, all tilted the same way; the hero stands at noon on Yerevan's real place.
- **53-82 s:** June and December as two different days (73 and 26 degrees); 14 x 7 drops of light fall on 1.04 m or on 2.25 m, a sunflower between them; the dog and the stick (30 cm, 2 m).
- **82-94 s:** a street from sunrise to sunset, 15 h 02 min against 9 h 18 min.
- **94-118 s:** two glass tubes of light (+7 %, x 2.2); the dog runs a tape along the noon shadow.
Weakest by the director's own judgement: 12.5-14 s is sparse; the hero is small and sideways at 45-50 s.

## Publishing text (draft by Claude, 23 Dec 2026, not approved)

- **When:** 3 January, the day the Earth is nearest to the Sun (USNO: 3 Jan 2027, 02:33 UT = 06:33 in Yerevan).
- **Title:** «Ե՞րբ ենք Արեգակին ամենամոտը»
- **Caption, only if it goes out on 3 January:** Այսօր՝ հունվարի 3-ին, Երկիրն Արեգակին ավելի մոտ է, քան տարվա ցանկացած այլ օր։ Բայց Երևանում ձմեռ է։ Ինչպե՞ս է դա հնարավոր՝ տեսանյութում։ Կեսօրին չափիր ստվերդ, հունիսին՝ նորից։
- **Caption for any other day:** Ե՞րբ է Երկիրն Արեգակին ամենամոտը՝ հուլիսի՞ն, թե՞ հունվարին։ Պատասխանը շատերին է զարմացնում։ Կեսօրին չափիր ստվերդ, հունիսին՝ նորից։
- **Hashtags:** #Shorts #ուղեղամպրոպ #տարվաեղանակներ #աստղագիտություն #ձմեռ
- **Links:** Ինչո՞ւ են փոխվում եղանակները (NASA Space Place) https://spaceplace.nasa.gov/seasons/en/ ; Երկրի տվյալները (NASA) https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html ; Երբ ենք ամենամոտը (USNO) https://aa.usno.navy.mil/calculated/seasons?year=2027&tz=0&tz_sign=-1&tz_label=false&dst=false&submit=Get+Data
- **Notes:** Երևանի անկյունների, ստվերի ու ցերեկվա տևողության հաշվարկը մերն է։ Լույսի համեմատությունը կեսօրվա համար է և մթնոլորտը հաշվի չի առնում։
