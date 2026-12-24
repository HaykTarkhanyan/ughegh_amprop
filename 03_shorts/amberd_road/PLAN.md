# Short: the road to Amberd where cars roll uphill

Started 24 Dec 2026 (Aik: "i like 2"). Topic AM3 of `TOPIC_IDEAS_2026-12-22.md`. 3D studio, scene `render/src/three/AmberdRoad3D.tsx`, composition `AmberdRoad3D`.

## The idea in one paragraph

A place every Armenian has heard of, a trick everybody can see through: the car rolls down, only the eye is wrong. The channel's own contribution: we found the place on the satellite photo and read the
heights from four maps. The one picture of the Short: the whole frame turns until the true horizon lies level, and the same rolling car goes downhill.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,281 characters (1,304 with numbers spelled out): ~89 s of speech, ~1:35 with pauses and the end tail, 3.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Արագածի լանջին՝ Ամբերդի ճանապարհին, մեքենան դնում ես նեյտրալի վրա, ու այն սկսում է գլորվել։ Դեպի վեր։ *[pause 1 s]*

**2. magnet.** Շիշն էլ է վեր գլորվում, ջուրն էլ է վեր հոսում։ Ասում են՝ գետնի տակ մագնիս կա։ Բայց մագնիսը չի քաշում ո՛չ պլաստիկե շիշը, ո՛չ էլ ջուրը։

**3. map.** Այդ տեղը գտանք արբանյակային քարտեզի վրա ու նայեցինք բարձրությունները։ Սկզբում ճանապարհը կտրուկ իջնում է՝ 100 մետրի վրա մոտ 6 մետր։ Իսկ հենց այդ տեղում՝ մոտ 1 մետր։ 4 քարտեզից ոչ մեկը վերելք ցույց չի տալիս։

**4. turn.** Ուրեմն մեքենան դեպի ներքև է գլորվում։ Սխալվում է աչքդ։ *[pause 1 s]*

**5. lab.** Իտալացի հոգեբանները սեղանի վրա նույնպիսի ճանապարհ սարքեցին՝ կտրուկ, մեղմ ու նորից կտրուկ։ Ամբողջն իջնում էր։ Բայց 20 հոգուց 16-ին թվաց, թե մեղմ մասը բարձրանում է, իսկ մյուս 4-ին՝ թե հարթ է։ Որ իջնում է, ոչ ոք չտեսավ։

**6. tape.** Հետո այդ «վերելքին» կպչուն ժապավենի գլանակ դրեցին, ու այն «բարձրացավ»։ Մարդիկ զարմանում էին, ոմանք՝ նույնիսկ վախենում։

**7. why.** Ինչո՞ւ է այդպես։ Ուղեղդ թեքությունը չափում է հորիզոնով, իսկ սարերում այն չի երևում։ Կտրուկ զառիվայրը քեզ ավելի հարթ է թվում, քան կա։ Դրա համար կողքի մեղմ զառիվայրն արդեն վերելք է թվում։

**8. tilt.** Հիմա նկարը թեքենք այնքան, որ հորիզոնն ուղիղ լինի։ Տեսնո՞ւմ ես։ Ճանապարհն իջնում է։ *[pause 1.5 s]*

**9. others.** Այսպիսի տեղեր աշխարհում 20-ից ավելի են հաշվել։ Որտեղ թեքությունը չափել են, այն միշտ հակառակն է եղել։

**10. closing.** Ամբերդ գնալիս ստուգիր հեռախոսիդ հարթաչափով։ Ջուրը գիտի, թե որն է ներքևը։ Աչքդ՝ ոչ միշտ։

<!-- script:end -->

## The picture

One world for the hook, the bottle, the water and the tilt: everything in it goes down to the right, 13 degrees around and 3.5 degrees at the spot. The whole picture is turned by 11 degrees round the
line of sight, as the eye does when it takes the slope for the floor; then the gentle part climbs. In the tilt beat the finished picture is turned back by the same 11 degrees, and Ararat, which stood
crooked, stands upright. Orange = what the eye sees, blue = what is really so.

| Beat | Picture | Measured or drawn |
|---|---|---|
| hook, magnet | cabriolet Zhiguli in neutral, bottle, water; magnet under the road; the magnet lifts nails, not the bottle, not the water | drawn, the tag says the slope is enlarged (really about 6 % and 1 %) |
| map | relief round the place, contour lines every 20 m, the road and its height profile; four maps with their numbers | measured: SRTM grid and profile (`measure/relief.py`), heights x6 (tag); slopes from `measure/slope.json` |
| turn | the car on the real profile; the eye blushes | profile measured |
| lab, tape | three boards, 3 / 1.5 / 3 % downhill drawn five times steeper (tag); 16 up, 4 level, 0 down; the tape through the hole | numbers from the paper (Experiment 1), people and room drawn |
| why | the brain with a level at the horizon, mountains hide it; blue = as it is, orange = as it seems, both turned by 11 degrees | possible explanation of the authors, drawn |
| tilt | the hook's picture in a frame, turned 11 degrees | same model, nothing changed but the hills sink away |
| others | 22 pins = the 22 places of the paper's first footnote; a spirit level turns the arrows | places real (rounded), slopes drawn |
| closing | phone level, water and the eye on a wall by the road, Amberd behind | drawn |

## Aik's review of v1 (24 Dec 2026)

"the video is good, great job", with two changes: «նեյտրալի վրա» instead of «չեզոք փոխանցման վրա» (AR2), and Aragats named at the start («Արագածի լանջին՝ Ամբերդի ճանապարհին»). Only the first clip was
recorded again; the car now drives up and stops while the voice says it, and a pin on the slope says «Արագած». The final is rendered from this. Posting texts: `publish.json` (proposal).

## Questions for Aik

- **AR1:** we say "we found the place on a satellite map" (our own identification from two videos, FACTS.md). Have you been there, and does 2.5 km after the turn-off to Amberd sound right?
- **AR2:** «չեզոք փոխանցման վրա դնել» for "put it in neutral", or simply «չեզոքի վրա»?
- **AR3:** the closing line «Ջուրը գիտի, թե որն է ներքևը։ Աչքդ՝ ոչ միշտ։»: keep?
