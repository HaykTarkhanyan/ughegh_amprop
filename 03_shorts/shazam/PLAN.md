# Short: How Shazam recognises a song (every song is a starry sky) - script and plan

Draft for Hayk's review, 2026-12-06 (his idea of 6 Dec: audio fingerprints, spectrogram peaks hashed in pairs, matched
against a database). Script source: `beats.hy.json`. No voice yet. To be drawn in Manim (DECISIONS #42, #44); the
`visual` field of every beat is the storyboard, the "Animation plan" below has the layout. Facts: `FACTS.md` (every
claim read in Avery Wang's 2003 paper or on Apple's pages).

## The idea in one paragraph

Shazam does not compare sounds, it compares star maps. Any sound can be drawn as a picture (time, pitch, loudness: a
spectrogram); Shazam keeps only the brightest points of that picture and throws the rest away, which leaves a scatter
of dots that its inventor called a constellation map. Bright points are kept because noise can add dots and delete a
few, but cannot move the rest. To find where a few seconds of sky belong in nearly a billion seconds of music, the
stars are joined in pairs (two pitches and the time between them); a pair is about a million times rarer than a single
star, so it works as an address: this song, this second. When many pairs from your clip point to the same song and
the same moment, the clip's stars are laid there and they coincide. The extension: Shazam knows a recording, not a
song. A duduk player playing the same melody live puts the stars in slightly different places, and the paper itself
says that when Shazam did recognise songs at concerts, the singers were more plausibly miming to a recording.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,982 characters (1,994 with numbers spelled out): ~137 s of speech, ~2:21 with pauses and the end tail, 1.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Շազամի համար ամեն երգ աստղային երկինք է։ Դրա շնորհիվ այն մի քանի վայրկյանում, աղմկոտ սրճարանում գտնում է քո երգը միլիոնավորների մեջ։

**2. picture.** Ամեն ձայն կարելի է նկարել։ Ձախից աջ ժամանակն է, ցածր ձայները ներքևում են, բարձրերը՝ վերևում, իսկ ուժեղ ձայնն ավելի վառ հետք է թողնում։ Ահա դուդուկի մեղեդին այդպիսի նկարում։ Այդպիսի նկարը կոչվում է սպեկտրոգրամ։

**3. stars.** Շազամն այս նկարից պահում է միայն ամենավառ կետերը, մնացածը դեն է նետում։ Մնում են ցրված կետեր՝ աստղային երկնքի պես։ Մեթոդի հեղինակը դրանք հենց այդպես էլ անվանել է՝ համաստեղությունների քարտեզ։

**4. noise.** Ինչո՞ւ հենց ամենավառերը։ Որովհետև դրանք ամենից դժվար են կորչում աղմուկի մեջ։ Սրճարանի խոսակցությունները, բաժակների զնգոցը, հեռախոսի փոքրիկ խոսափողը նկարին ավելորդ կետեր են ավելացնում և մի քանի աստղ ջնջում։ Բայց մնացածներն իրենց տեղում են։

**5. search.** Հիմա պատկերացրու, որ քո մի քանի վայրկյանի աստղերը նկարված են թափանցիկ թաղանթի վրա։ Սահեցնում ես այն երգի աստղերի վրայով, և ճիշտ տեղում դրանք համընկնում են։ Բայց արդեն 2003 թվականին Շազամի շտեմարանում գրեթե մեկ միլիարդ վայրկյան երաժշտություն կար։ Ամեն տեղ փորձել չես հասցնի։

**6. pairs.** Դրա համար Շազամն աստղերը զույգ-զույգ է կապում։ Ամեն զույգը երեք թիվ է՝ առաջին ձայնի բարձրությունը, երկրորդինը և նրանց միջև անցած ժամանակը։ Նույն աստղը կա հազարավոր երգերում, իսկ այսպիսի զույգը մոտ միլիոն անգամ ավելի հազվադեպ է։ Այսպիսի զույգերը երգի մատնահետքերն են, և Շազամը նախապես գիտի, թե որ մատնահետքը որ երգի որ վայրկյանում է։

**7. match.** Հեռախոսդ քո հատվածից նույնպիսի մատնահետքեր է հանում։ Ամեն մեկը հուշում է՝ փորձիր այս երգի այս վայրկյանը։ Երբ շատ հուշումներ նույն երգն ու նույն պահն են ցույց տալիս, թաղանթը դրվում է հենց այնտեղ, և աստղերը համընկնում են։ *[pause 1.5 s]*

**8. live.** Ուրեմն Շազամը գիտի՞ այդ երգը։ Ոչ, այն գիտի ձայնագրությունը։ Եթե դուդուկահարը նույն մեղեդին կենդանի նվագի, աստղերը մի քիչ ուրիշ տեղերում կլինեն, և մեթոդը դրա համար նախատեսված չէ։ Իսկ երբ Շազամը մի քանի համերգի ժամանակ այնուամենայնիվ ճանաչեց երգը, հեղինակը գրեց՝ ավելի հավանական է, որ երգիչները ֆոնոգրամայով էին երգում։

**9. takeaway.** Շազամը երաժշտություն չի հասկանում։ Այն հիշում է աստղերի դասավորությունը։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints.

## Facts (checked)

Full sheet with quotes, confidence and retellings to avoid: `FACTS.md`. In short:

- **The method** (peaks, constellation map, pairs of peaks as hashes, match by a common time offset): Avery Li-Chun
  Wang, "An Industrial-Strength Audio Search Algorithm", ISMIR 2003,
  https://www.ee.columbia.edu/~dpwe/papers/Wang03-shazam.pdf (read in full). "We term the sparse coordinate lists
  'constellation maps' since the coordinate scatter plots often resemble a star field."
- **The transparent film** is Wang's own picture: the sample's constellation "on a transparent piece of plastic",
  slid over the song's until "a significant number of points will coincide".
- **Nearly a billion seconds, 1.8 million tracks** (2003): same paper, sections 1 and 2.1.
- **A pair is about a million times more specific than one point**: same paper, section 2.2 (his example: 30 bits
  against 10).
- **1-2% of the fingerprints are enough** (on screen only): section 3.1.
- **Recordings, not songs; not meant for live music; the lip-synching anecdote**: section 3.3.
- **Today's app makes the signature on the phone and matches recordings**: Apple, ShazamKit documentation,
  https://developer.apple.com/documentation/shazamkit ("the Shazam app converts the sound stream from a device's
  microphone into a query signature"; "Matches can occur even when the captured audio is noisy").
- **Medium-confidence rows used:** "the same star is in thousands of songs" (a safe understatement that follows from
  the paper's 10 bits per peak, not a quoted number) and "live playing puts the stars in slightly different places"
  (our explanation of the paper's "not expected to generalize to live recordings"; drawn as a simulation).
- **Left out:** the 2002 phone service (dial 2580, answer by SMS), the App Store and Apple dates, user counts, the
  decibel figures of the noise test. All verified, listed in `FACTS.md` for the description.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the **sky card**, an ink-filled rounded
card at x 70-1010 (940 x 540), time left to right, pitch bottom to top. Bottom strip y 960-1170: the cafe, the duduk,
the ledger, depending on the beat.

**Colours (one meaning each).** Yellow = the song's stars (what Shazam keeps). Pink = your clip: the phone, the film,
its ring-stars, its fingerprints. Grey (DIM) = noise. Teal = found (check mark, result chip). Mint = the spectrogram's
energy before it is thrown away. Ink card = the night sky. Stars: dots 9 px in radius with a 2 px white rim.

**Nothing invented: the computed demo.** Every dot in the video comes from one small script the animator writes
(`shazam/demo/make_demo.py`, numpy and scipy from the Manim environment, seed 509, a second or two to run, result in
`shazam/build/demo.json`): (1) a synthetic 60 s melody in a duduk-like tone (a fundamental with six overtones, 5 Hz
vibrato, soft attacks; our own tune, not a real song), sampled at 8 kHz as in the paper; (2) its spectrogram (window
1024, hop 256, 0-2.5 kHz shown); (3) peaks = local maxima in a 15 x 15 neighbourhood, thinned to about 45 in the 18 s
the card shows (seconds 40-58 of the song); (4) pairs: each peak with up to four peaks 0.2-1.5 s ahead of it; (5) the
clip = seconds 47-50 of the song mixed with noise of equal power, its peaks and pairs; (6) two other synthetic songs
for the stray votes; (7) a "live" rendition: the same notes with onsets moved by up to 60 ms and pitch by up to 15
cents. The counts on screen («համընկավ 11-ը 14-ից», «2-ը 14-ից», the 9 lost stars, the 20 + 6 noise dots, «0:47»)
are placeholders for what this script really gives. The tag «մոդելավորում» (24 px, grey) sits under the card's
bottom-right corner from the second beat on.

**Camera.** Five changes of scale, each a camera move with a whoosh: into the speaker (picture), out to the wall of
cards (search), back into one card (pairs), onto the landing film (match), and the easing out of the last beats.
Everything else is the same objects moving.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest (the map Short's plan uses this). The frame scales in the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 9 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Ամեն երգ» (ink, 84 px) and
   «աստղային երկինք է» (ink on a yellow highlighter bar, 84 px). Sky card with the song's 45 stars already on it. Cafe
   strip: a person (characters.py `Person`, casual, about 210 px tall, feet at y 1160, x 210) holding a pink phone
   (60 x 110 px) up at arm's length toward a wall speaker at (900, 1010); a neighbour table at x 560-760 with two head
   circles and two scribble speech bubbles; a cup on the person's table. Moves: stars twinkle left to right on
   «աստղային»; a ring timer sweeps around the phone on «մի քանի վայրկյանում»; bubbles shake and grey squiggles drift
   on «աղմկոտ»; a result chip (white card 150 x 70 with a teal check mark) pops from the phone on «գտնում է», ding;
   on «միլիոնավորների» the sky card slides back into a fan of 12 cards and returns. The person bobs with the music
   (idle) throughout.
2. **picture (about 14 s).** Push-in on the speaker (0.6 s, whoosh), which is the bell of a duduk when the camera
   eases back: the duduk lies along y 1010-1090, x 200-880 (ink outline, apricot fill = `SKIN`, nine holes, a wide
   flat reed at the left end), three sound arcs at its bell. The card is empty. A white playhead line sweeps the card
   left to right in 5 s painting the spectrogram: mint stripes (fundamental and overtones), brighter (toward yellow)
   where the demo's energy is higher. Labels on their words: «ժամանակ» with an arrow under the card (y 950); «ցածր»
   and «բարձր» with a vertical arrow at x 50; the screen word «սպեկտրոգրամ» (44 px, white on ink) at the card's top
   left. The duduk's arcs and a slight bob follow the note changes, so the eye links sound to picture.
3. **stars (about 14 s).** Yellow rings land on the 45 peaks left to right (1.2 s); the mint stripes drain downward
   like sand (0.8 s) and the ringed points become equal yellow dots; slow push-in to 0.92. Six stars are joined by
   thin white lines into a constellation figure on «աստղային երկնքի»; source line «Avery Wang, 2003» on
   «համաստեղությունների քարտեզ». End state = the frame 0 sky.
4. **noise (about 16 s).** Camera back to 1; the cafe strip slides in again. Scribble waves from the bubbles drop 20
   grey dots on the card; the cup clinks and 6 more land; the card shivers on «խոսափողը»; 9 stars fizzle to dashed
   ghost circles on «ջնջում»; on «Բայց մնացածներն» the survivors pulse and the constellation lines redraw through them.
   The grey dots are smaller (6 px) and flat grey so they never read as stars.
5. **search (about 20 s).** The clip's slice (280 px of the card, seconds 47-50) lifts off as the **film**: a rounded
   rectangle 280 x 540, white at 25%, pink outline, its stars turned into pink rings (14 px radius, hollow) plus its
   grey dots; it floats down to the phone, then slides across the card left to right (2.5 s), sits right for 0.5 s
   over its true place (rings exactly around 11 yellow stars, which flash white), and lifts off. On «Բայց արդեն» zoom
   out to frame scale 3.2 (whoosh): the card is one tile of a strip of cards, the strip one of nine rows: the wall.
   The other tiles are other seeded constellations. A counter above the wall (y 200-320 in screen terms, fixed to the
   camera) rolls to «մոտ 1 000 000 000 վայրկյան», ding; source line «Wang, 2003՝ 1,8 միլիոն երգ». The film, now tiny,
   hops tile to tile along the top row with a spinning clock hand beside it.
6. **pairs (about 24 s).** Push-in to frame scale 0.6 on seven stars of the home card (whoosh). The fan: anchor ring,
   dashed target box (200 x 260 px, to the right of the anchor), four pink lines, pluck1-4. Then all anchors fan
   silently (0.8 s). One pair stays bright: dashed leader lines to the left axis and chips «ձայն 1», «ձայն 2», a
   bracket and chip «ժամանակ»; the chips merge into the **tag**: a rounded pink-outlined label 120 x 56 with a small
   fingerprint icon. Three ghost cards with a star at the same height on «հազարավոր երգերում»; ticker ×1 -> ×1 000 000
   beside the tag, ding. Camera eases to 1; every pair becomes a tag and the tags stream into the **ledger** at
   y 970-1170: a white card with three readable rows «մատնահետք · երգ · վայրկյան» (schematic values from the demo)
   and more rows scrolling under a fade.
7. **match (about 16 s + 1.5 s pause). The showcase.** Tally board at y 190-380: three rows «երգ Ա», «երգ Բ», «երգ Գ»
   with bars growing to the right, one dot per vote. Eight pink tags leave the phone, each lights its ledger row and
   throws a dot to the board; six land on «երգ Բ · 0:47». The film flies to second 47 of the card while the camera
   pushes to 0.8 (whoosh); on «համընկնում են» the rings drop onto the stars: white flash on each of the 11, counter
   «համընկավ 11-ը 14-ից» above the film, **chime** ringing into the pause. In the pause: matched stars breathe, the
   phone shows the result chip, and a note under the card reads «բավական է մատնահետքերի 1-2%-ը · Wang, 2003» (26 px).
8. **live (about 23 s).** Same objects rearranged: the sky card shrinks to x 70-520, y 230-560 with the label
   «ձայնագրություն» and a loudspeaker under it; a second card at x 560-1010 with the label «կենդանի» and the duduk
   player under it (`Person`, casual, about 300 px tall, feet at y 1160; the ink duduk from beat 2 held at the mouth;
   idle sway; cheeks drawn as two small arcs). Its stars are the demo's live rendition, in pink. The film lands on
   the left card (rings on stars, teal check), hops to the right card (rings beside stars, counter «2-ը 14-ից», cross
   mark, thud). Source line «Wang, 2003». Then the concert: the duduk player walks off right, a singer walks in
   (`Person`, suit, prop mic, pose mic, face talk), two spotlight cones (yellow at 25%), a line of raised phones along
   y 1100-1170, one with the teal check; on «ֆոնոգրամայով» a tape reel (two circles and a strip) rolls out from behind
   the singer and the right card's stars snap onto the recording's pattern.
9. **takeaway (about 5 s).** Everything returns to the frame 0 layout; the screen line «Շազամը հիշում է աստղերի
   դասավորությունը» (two lines, 64 px) writes in where the title was; constellation lines redraw in the hook's
   left-to-right wave. Loop: after `T.end_card + 0.2` the screen line crossfades to the hook title.

## Sound plan

13 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | hook | the result chip pops («գտնում է») | ding |
| 2 | picture | push-in on the speaker that becomes the duduk | whoosh |
| 3 | search | zoom out to the wall of cards («Բայց արդեն») | whoosh |
| 4 | search | the counter lands on a billion seconds | ding |
| 5 | pairs | push-in on seven stars | whoosh |
| 6-9 | pairs | the four lines of the first fan | pluck1, pluck2, pluck3, pluck4 |
| 10 | pairs | the ticker lands on ×1 000 000 | ding |
| 11 | match | the film flies to its place | whoosh |
| 12 | match | the stars coincide («համընկնում են»), into the pause | chime |
| 13 | live | the cross mark on the live card | thud |

Nothing on the stars beat (the reveal there is visual and quiet), nothing on the tags, votes, labels or the takeaway.
The video is about sound, so a real duduk note under beat 2 would be the natural sound; it is not in the kit (see
question SZ4).

## Assets

- **Drawn in the scene file:** the sky card, stars, film, tags, ledger, tally board, the wall of cards; the phone;
  the cafe strip (table, cup, speaker, chat bubbles); the duduk (reused by the player in beat 8); the tape reel;
  spotlight cones; the fingerprint mark on the tag (four nested arcs).
- **Characters (`manim/characters.py`):** the cafe listener (casual), the duduk player (casual, the duduk as a scene
  prop at the mouth), the singer (suit, mic). The neighbour table is two plain head circles, not full characters.
- **Computed data:** `shazam/demo/make_demo.py` -> `shazam/build/demo.json` (see "the computed demo" above). No
  recording, no real song, no photo.
- **OpenMoji (optional, only if a drawing reads worse):** hot beverage `2615` for the cup, microphone `1F3A4`. Saved to
  `shazam/assets/openmoji/` with a `credits.json` in the format of `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):**
  «ժամանակ», «ցածր», «բարձր», «մոդելավորում», «ձայն 1», «ձայն 2», «մատնահետք · երգ · վայրկյան», «երգ Ա», «երգ Բ»,
  «երգ Գ», «համընկավ 11-ը 14-ից», «2-ը 14-ից», «մոտ 1 000 000 000 վայրկյան», «բավական է մատնահետքերի 1-2%-ը»,
  «ձայնագրություն», «կենդանի».

## Questions for Hayk

- **SZ1, «սպեկտրոգրամ»:** said once in the voice and shown on screen. Keep it, use another form («սպեկտրագիր»,
  «սպեկտրոգրամա»), or show the word only on screen?
- **SZ2, «ֆոնոգրամայով էին երգում»** for lip-synching: natural, or «ֆոնոգրամայի տակ», «բերանն էին բացում»?
- **SZ3, wording of the method's parts:** «թափանցիկ թաղանթ» (the transparent sheet), «մատնահետք» (the hash of a pair),
  «համաստեղությունների քարտեզ» (constellation map), «շտեմարան» (database), «հուշում» (a vote). Any you would say
  differently?
- **SZ4, a real duduk sound:** two or three seconds of a duduk note under the spectrogram beat would make the picture
  land (sound becomes picture). It needs a recording you own or record yourself, and a way to play it in the Remotion
  layer. Want it, or keep the kit sounds only?
- **SZ5, naming a recording:** the script names no song. If you want a real one («Դլե յաման», a Gasparyan track), it
  first has to be tried on a phone, because the claim "Shazam finds it" was not checked for any Armenian recording.
- **SZ6, the 2002 story** (dial 2580, hold the phone to the music, get an SMS): left for the description. It could
  replace the concert anecdote if you prefer history to the joke.
- **SZ7, length:** the estimate is close to the top of the 1:45-2:30 range. The first cut, if one is needed, is the
  noise beat's middle sentence or the «Նույն աստղը կա հազարավոր երգերում» clause.

## Animation plan (v5, 3D studio, 2026-12-23)

Aik, 23 Dec: more Shorts in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v4. Scene:
`render/src/three/Shazam3D.tsx`, composition `Shazam3D`.

Yellow = the song's stars, pink = the clip and its fingerprints, grey = noise, teal = found. **Computed** from the same synthetic duduk-like tune as before (`shazam/build/demo.json`, packed
into `render/src/data/shazam_demo.json`): the relief, 46 stars, the 12 that noise puts out, 28 grey dots, the clip, 100 pairs, the votes (19 against 2), 13 of 17 stars that coincide, live only 4 of 17.

- **hook**: a cafe at night, a phone held up, the song is the sky above it. **picture**: a duduk player before a board; loudness is height, so the melody becomes a mountain range with yellow ridges.
- **stars**: only the summits get a star, the mountains sink, the board becomes the night sky; a telescope; `համաստեղությունների քարտեզ`.
- **noise**: talk and a cup throw grey dots at the board, 12 stars go out, the others stay where they are. **search**: a sheet of glass with the clip's stars slides over the song and fits; then a library without end, a billion seconds.
- **pairs**: two stars and the time between them, three numbers; one star is in every song (`սխեմա`), the pair in one; fingerprints go into a card catalogue: song Բ, 0:47.
- **match**: fingerprints fly from the phone onto two piles; the glass lands at 0:47. **live**: the recording beside the live tune; the concert: behind the curtain a tape recorder turns (`նկարազարդում`).
- **takeaway**: the sky again.
