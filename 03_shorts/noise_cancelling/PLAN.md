# Short: How noise-cancelling headphones make silence out of sound - script and plan

Draft for Hayk's review, 2026-12-09 (Hayk: "lets do one on noise canceling headphones next, u work on it"; topic I6 of
the broad picker, its note: "They play the noise back upside down"). Script source: `beats.hy.json`. Drawn in Manim by
the main session (DECISIONS #53); the `visual` field of every beat is the storyboard, the "Animation plan" below has the
layout. Facts: `FACTS.md`.

## The idea in one paragraph

You can make silence out of sound. Sound is the air being squeezed and thinned, and the eardrum moving with it. A second
sound that thins the air exactly where the noise squeezes it is the same wave upside down; ideally the two cancel and
the eardrum stays still. The headphones do this all the time: a microphone outside hears the noise, a chip computes what
it will be at your ear, the speaker plays the opposite wave with your music, and a microphone inside corrects what is
left. The extension is why it works so unevenly: the opposite wave has to meet the noise at the right moment and in the
right place. A low rumble has waves metres long, so an error of a centimetre does not matter; a high sound has waves a
few centimetres long, and the same centimetre leaves much of it. So in a Yerevan minibus the engine fades while the
passengers' chat and the driver's radio get through, and the soft cushions do the work against high sounds. It is never
perfect silence: in one study two models cut the noise by up to 20 dB (a hundredth of the power), most at low pitches.

## The script (Armenian)

<!-- script:start -->

8 beats, 2,004 characters (2,012 with numbers spelled out): ~138 s of speech, ~2:21 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Լռությունը կարելի է ստեղծել ձայնով։ Աղմուկը չեզոքացնող ականջակալներն ականջիդ մեջ ևս մի ձայն են հնչեցնում, և ինքնաթիռի դղրդյունը կտրուկ թուլանում է։ Ինչպե՞ս կարող է ավելի շատ ձայնից ավելի քիչ ձայն ստացվել։

**2. wave.** Ձայնն օդի ճնշման ալիք է։ Ինքնաթիռի շարժիչն օդը սեղմում է ու նոսրացնում, նորից ու նորից, և այդ ալիքները հասնում են քո թմբկաթաղանթին ու նրան առաջ ու հետ են շարժում։ Այդ շարժումն էլ լսում ես որպես ձայն։

**3. opposite.** Հիմա պատկերացրու երկրորդ ձայն, որն օդը նոսրացնում է հենց այն պահին, երբ աղմուկը սեղմում է, և սեղմում է, երբ աղմուկը նոսրացնում է։ Նույն ալիքն է, միայն գլխիվայր շրջված։ Իդեալական դեպքում երկուսը միասին իրար ջնջում են, և թմբկաթաղանթը մնում է անշարժ։

**4. chain.** Ականջակալն այդ շրջված ալիքը պատրաստում է ամեն պահի։ Դրսի փոքրիկ խոսափողը լսում է աղմուկը, չիպը հաշվում է, թե ինչպիսին այն կլինի ականջիդ մոտ, և բարձրախոսը հնչեցնում է հակառակ ալիքը քո երաժշտության հետ միասին։ Իսկ ներսի երկրորդ խոսափողը լսում է, թե ինչ է մնացել, և չիպն ուղղում է սխալը։

**5. precision.** Բայց ամեն ինչ կախված է ճշգրտությունից։ Եթե շրջված ալիքը մի փոքր ուշանա կամ աղմուկին հանդիպի մի քիչ այլ տեղում, աղմուկի մի մասը կմնա։ Դղրդյունը ցածր հաճախության ձայն է՝ օդը տատանվում է դանդաղ, և նրա ալիքները երկար են՝ մետրերով։ 1 սանտիմետր սխալը նրանց համար չնչին է։ Իսկ բարձր հաճախության ձայների ալիքները սանտիմետրերով են, և նույն սխալից աղմուկի զգալի մասը մնում է։

**6. minibus.** Դրա համար էլ երևանյան մարշրուտկայում ականջակալը շարժիչի դղրդյունը լավ է մարում, իսկ ուղևորների զրույցն ու վարորդի ռադիոն ավելի շատ են թափանցում։ Խոսքն արագ է փոխվում, և նրանում շատ են բարձր հաճախության ձայները։ Դրանց դեմ ականջակալն ուրիշ զենք ունի՝ փափուկ բարձիկները, որոնք ուղղակի փակում են ձայնի ճանապարհը։ Ցածր հաճախությունների դեմ՝ էլեկտրոնիկան, բարձրերի դեմ՝ բարձիկը։

**7. real.** Իսկ կատարյալ լռություն լինո՞ւմ է։ Ոչ։ Մի հետազոտությունում վաճառվող երկու մոդել աղմուկը թուլացրին մինչև 20 դեցիբելով, ամենից շատ՝ ցածր հաճախություններում։ Դա շատ է՝ ձայնի հզորությունը մինչև 100 անգամ պակաս, բայց զրո չէ։

**8. takeaway.** Հաջորդ անգամ, երբ ականջակալները միացնես, և աշխարհը լռի, իմացիր՝ այդ լռությունը երկու ձայն է, որոնք իրար ջնջում են։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen fields and every on-screen label of the scene):
0 errors, 0 hints after four fixes (three `-ն` before a vowel, and «գրեթե ոչինչ է» -> «չնչին է», a negative word
without a negative verb).

## Facts (checked)

Full sheet with quotes and confidence: `FACTS.md`. In short:

- **Anti-phase sound, outside and inside microphones, low frequencies:** Lo & McPherson 2013,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC3668193/ ("anti-noise signal of equal amplitude but 180° out-of-phase",
  microphones "outside the headset" and "inside the headset that input residual noise").
- **Steady noise easier; voices harder because they change quickly and cover a wider range; passive isolation from cups
  and padding:** Bose, https://www.bose.com/stories/how-do-noise-cancelling-headphones-work .
- **Up to 20 dB, more at low frequencies, 2 commercial models:** Byun et al., Hearing Research 2026,
  https://doi.org/10.1016/j.heares.2026.109569 .
- **The idea's patent:** Paul Lueg, US 2,043,416 (German application 1933, granted 1936),
  https://patents.google.com/patent/US2043416A/en .
- **Wavelengths and leftovers:** computed from 343 m/s; the 1 cm offset is our example (`FACTS.md` claim 8).
- **The minibus** is our illustration of claims 9-10, not a measurement.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (26 px, DIM). Main zone y 400-1180.

**Colours (one meaning each).** Pink = the noise. Teal = the headphones' opposite wave. Ink (thick) = the sum, what
actually reaches the eardrum. Yellow = the music (notes) and the highlighter. Grey (DIM / FAINT) = air particles, the
cushions. Mint = the brush under titles.

**Nothing invented.** Every wave is a computed sine: in `precision` the two panels use the real ratio of a 1 cm offset
to a 3.43 m and an 11.4 cm wavelength, so the leftover heights on screen are the 2% and 54% of `FACTS.md`. Tag
«մոդելավորում» (24 px, DIM) under the panels.

Beat by beat (words in « » start a move):

1. **hook. Frame 0 = thumbnail.** Title: «ձայն + ձայն» (ink) over «= լռություն» (yellow highlighter on «լռություն»).
   The equation row at y 470-640: a short pink wave, «+», the teal upside-down wave, «=», a flat ink line. Bottom: a
   plane cabin strip (oval window with an engine outside, a seat), a seated passenger (`Person`, sit pose) wearing big
   headphones; pink arcs from the engine. On «ևս մի ձայն» teal arcs leave the headphones; on «դղրդյունը» the pink arcs
   that reach the head shrink, the face relaxes (smile); on «Ինչպե՞ս» a question mark pops by the equation.
2. **wave.** Push-in (whoosh) through the headphone to the ear: a horizontal band of air dots (14 columns x 9 rows) from
   x 80 to an eardrum membrane at x 960 (y 700-1000). The dots move as a longitudinal wave (each column displaced by a
   sine), the pink pressure curve above the band (y 470-640) travelling with it. «սեղմում», «նոսրացում» on their words,
   «թմբկաթաղանթ» at the membrane, which bulges with the pressure.
3. **opposite.** The pink curve is copied and the copy flips upside down (y-scale 1 -> -1) turning teal, placed under
   the pink. On «իրար ջնջում են» both slide onto one axis, the ink sum is drawn and flattens (chime); the air dots even
   out; the membrane stops. «իդեալական դեպք» on the flat line; source line «Paul Lueg, 1936 (ԱՄՆ արտոնագիր)».
4. **chain.** Big cross-section of one ear cup filling the main zone: shell, grey cushion at the head side, speaker
   cone, chip, outside microphone (left), inside microphone (near the ear). Pink wave arrives from the left; the outside
   mic lights on «Դրսի», a dotted signal runs to the chip, the chip blinks on «հաշվում է», the speaker sends teal plus
   yellow notes on «բարձրախոսը»; a small pink leak through the shell meets the teal, the ink sum by the ear shrinks. On
   «ներսի» the inside mic lights, a small leftover ink wave returns to the chip, the sum flattens further.
5. **precision. The showcase.** One panel (pink, teal, ink sum on one axis). On «ուշանա» the teal slides right and the
   ink sum grows from flat. On «Ցածր» the panel splits: top «ցածր դղրդյուն» (one wavelength across 900 px, «343 մ/վ ÷
   100 Հց = մոտ 3,4 մ»), bottom «բարձր ձայն» (one wavelength across, «343 մ/վ ÷ 3000 Հց = մոտ 11 սմ»). A «1 սմ» bracket to
   scale in each (2.6 px on top, 79 px below). On «1 սանտիմետր» the top teal shifts by its 2.6 px: the ink stays flat,
   chip «մնացած ալիքի բարձրությունը՝ 2%» (ding). On «նույն սխալից» the bottom teal shifts by 79 px: the ink grows to 54%, chip «մնացած ալիքի
   բարձրությունը՝ 54%» (ding). The chips name the height on purpose: as power the 54% would be about 29%, and
   the `real` beat talks about power.
6. **minibus.** Whoosh to a drawn minibus (side view, white with a yellow stripe, windows): the passenger with
   headphones, two chatting passengers, the driver with a radio. Long slow pink waves from the engine at the front fade
   before the head; short fast squiggles from the chat bubbles and radio notes get through smaller. On «բարձիկները»
   close-up of the cup: the squiggles bounce off the cushion (swish), a long wave goes through and meets teal. Screen
   line at the end: «ցածրի դեմ՝ էլեկտրոնիկա, բարձրի դեմ՝ բարձիկ».
7. **real.** A grid of 100 pink squares («աղմուկի հզորությունը»). On «20 դեցիբելով» 99 fade, one stays (ding); the
   calculation «20 դԲ = 10 դԲ + 10 դԲ» / «10 × 10 = 100 անգամ» writes in (two lines: the font has no «→»). On «զրո չէ» the last square pulses. Source line
   «Byun et al., 2026».
8. **takeaway.** Back to the frame-0 layout (passenger, equation). The screen line «այդ լռությունը երկու ձայն է, որոնք
   իրար ջնջում են» writes in where the title was; after the end card starts it crossfades back to the hook title (loop).

## Sound plan

About 10 cues, reveals only (levels in `render/src/series/sfx.tsx`): whoosh into the ear (wave), chime on the flat sum
(opposite), whoosh into the ear cup (chain), ding when the sum by the ear goes flat (chain), whoosh to the split panels
and ding, ding on «մնաց 2%» and «մնաց 54%» (precision), whoosh to the minibus and swish on the bounce (minibus), ding on
the last square (real).

## Assets

All drawn in the scene file (plane window, seat, headphones, air band, eardrum, ear cup cross-section, chip,
microphones, minibus). People from `manim/characters.py`. No photos, no icons needed.

**New on-screen Armenian (not in the narration or the screen fields; linted):** «սեղմում», «նոսրացում»,
«թմբկաթաղանթ», «խոսափող», «չիպ», «բարձրախոս», «ճշգրտություն», «մոդելավորում», «ցածր դղրդյուն», «բարձր ձայն», «1 սմ»,
«մնացած ալիքի բարձրությունը՝ 2%» / «...54%», «աղմուկ», «շրջված ալիք», «օդի ճնշման ալիք», «բարձիկ», «աղմուկի
հզորությունը», the two wavelength lines («343 մ/վ ÷ 100 Հց = մոտ 3,4 մ»: Noto Sans Armenian has no «≈») and the two decibel
lines.

## Questions for Hayk

- **NC1, the name:** «աղմուկը չեզոքացնող ականջակալներ» in the hook. No Armenian usage was found online (the search
  returned only English pages). Fine, or another form (e.g. «աղմկամարիչ ականջակալներ»), or add «ANC» on screen?
- **NC2, «մարշրուտկա»** in the voice (what people say) or «միկրոավտոբուս» / «երթուղային տաքսի»?
- **NC3, terms:** «գլխիվայր շրջված ալիք» (the anti-phase wave), «խոսափող» (as in Shazam) vs «միկրոֆոն», «բարձիկներ»
  (ear cushions), «չիպ», «դղրդյուն» (engine rumble). Any you would say differently?
- **NC4, the decibel beat** (`real`): keep it (honest, a real number), or cut it if the video feels long?
- **NC5, the Bose story** (a 1978 flight, the 1986 Voyager prototypes): description only, as now, or worth a line?

## Checks before Hayk's review (2026-12-09)

- **Voice:** the Gemini first-viewer review (`review/gemini_review.json`, $0.021) heard «քսան մոդել» for «2 մոդել» in
  `real`; the transcription check (`review/transcribe_check.json`, $0.007) heard the same. The script now says
  «երկու մոդել» in words (two numbers in one sentence: `_learnings/2026-12-09-1924_tts_read_2_as_20_before_20.md`);
  the re-voiced clip was transcribed again and says «երկու». Every other clip matched the script word for word.
- **Small labels** in `precision` (Gemini, medium): the formula lines went from 28 to 33 px, the chips to 36-38 px.
- **Not changed:** "«Byun et al., 2026» is a future year" (Gemini's knowledge ends earlier; the paper is from March
  2026); "the opposite beat drags for 16 s" (the waves flip, merge and flatten in it; left for Hayk's judgement).
- **Hook:** Gemini: "Effective, would keep watching"; nothing confusing listed.

## Hayk's answers (2026-12-09, interview after draft v1)

- **NC1:** keep «աղմուկը չեզոքացնող ականջակալներ» (ARMENIAN_DECISIONS U6).
- **NC2:** keep «մարշրուտկա» (U7).
- **NC4:** keep the decibel beat.
- **NC5:** leave the Bose story out entirely (not in the video, not in the description).
- **NC3** (terms) and the video itself: on the review page.

## After Hayk's review of draft v1 (2026-12-09)

- **0:21:** «նոսրացում» sat on the canal wall's line: the riding labels now sit in the gap above the wall with a small
  pointer, and both fade when «թմբկաթաղանթ» appears.
- **«մերթ ... մերթ»** (Hayk: "whats even mert"): now «սեղմում է ու նոսրացնում, նորից ու նորից» (W1; style guide A91).
- **0:48:** the ear was an ellipse with a black oval that read as an eye: now a drawn ear (rim, fold, the canal's
  opening in skin shade), also in the cushion close-up.
- **1:01:** the leftover wire crossed «խոսափող»: the label moved beside the inner microphone, the wire runs below it.
- **1:34:** «անցնում» -> «թափանցում».
- **From 1:34, slow and frozen:** a real bug. The arcs, squiggles and notes were rebuilt as new submobjects every
  frame; manim lists the moving mobjects once per play(), so during a long wait (94-99 s, 102-105 s) the old pieces
  stood still. They now keep their submobjects and take the new shape with become() (`sync_parts`).
- **Pitch, not volume** (Hayk: "bardzr cacr its like its about volume not frequency"): «Դղրդյունը ցածր հաճախության ձայն
  է՝ օդը տատանվում է դանդաղ», «բարձր հաճախության ձայների», «նրանում շատ են բարձր հաճախության ձայները», «Ցածր
  հաճախությունների դեմ՝ էլեկտրոնիկան, բարձրերի դեմ՝ բարձիկը», «ցածր հաճախություններում»; chips «ցածր / բարձր
  հաճախություն» (W2; style guide A90).
- **Stills found by the same check** (freezedetect on the new picture): the wave panels held still for up to 5 s
  and the grid for about 3 s, as designed but likely to read as "frozen" too. The panel waves now sway slowly (55 px,
  0.9 rad/s; the 1 cm brackets ride the crest; the leftovers do not change, since all three curves move together),
  the 100 squares buzz each on its own beat, and the last square breathes.

## Final (2026-12-10)

- Hayk: "v2 is good, do the final on gcloud". Script approval recorded (`episodes.py --approve`).
- GCP as in DECISIONS #54, after a heads-up to the thesis session: Manim 1080x1920 on rbox-1210 (c2d-highcpu-16) in
  137 s, glyphs checked on a text-heavy frame; Remotion on ncfinal-1210 in 371 s at concurrency 12; every upload and
  the download MD5-checked; both VMs deleted (about 12 VM-minutes, about $0.13 of trial credit).
- `render/out/final/NoiseCancelling.mp4`: 1080x1920, 30 fps, 142.2 s, -14.1 LUFS integrated.
- `publish.json` drafted (title, caption, hashtags, three sources, two «Ճշգրտումներ» notes; lint 0 errors), waiting for
  Hayk's OK.
