# Short: The dressing gown that looks like an axe murderer (fear's two roads) - script and plan

Draft for Hayk's review, 2026-12-07. Fifth of five Shorts from chapter 1 of Dean Burnett's "The Idiot Brain" (webinar
1, «Ապուշ ուղեղը», «Մարմնի կառավարում», slides 49-56). Script source: `beats.hy.json`. No voice yet. To be drawn in
Manim (DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the
layout. Facts: `FACTS.md` (every claim read in its source; the book's loose points are listed there).

## The idea in one paragraph

At night a man with an axe stands by your door; your heart is already racing when you see it is your dressing gown.
Fear came first and understanding second because the signal travels two roads. In Burnett's city, everything you
see and hear arrives at the main station, the thalamus. A short road leads from there to the amygdala, the city's
alarm, which sees no detail, only "something the size of a man by the door", and goes off at once; the hypothalamus,
the taxi rank by the station, carries the order through the body (heart, breathing, muscles). Meanwhile the same
signal takes the long road to the cortex, the detective, who checks the details against memory and concludes "a
gown", after the alarm has rung. The checked source is Joseph LeDoux: rats without an auditory cortex still learned
to fear a sound, and the human amygdala answers a frightened face within 74 ms, before the visual cortex. The
extension is why a brain is built to be wrong this way: the two errors cost differently, so, like a smoke detector,
it is better to shriek a hundred times for nothing than to stay silent once. The doubt beat says the real map has
more than two roads and is still argued about; what stands is that the body answers before you understand.

## The script (Armenian)

<!-- script:start -->

11 beats, 1,838 characters (1,838 with numbers spelled out): ~127 s of speech, ~2:11 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Գիշերն արթնանում ես, ու դռան մոտ կացնով մարդ է կանգնած։ Սիրտդ արդեն թպրտում է, երբ հասկանում ես՝ դա քո խալաթն է։

**2. question.** Ինչո՞ւ նախ վախեցար ու հետո նոր հասկացար։ Որովհետև ուղեղումդ ազդանշանը երկու ճանապարհով է գնում։

**3. station.** Դին Բըրնեթն առաջարկում է ուղեղը պատկերացնել որպես քաղաք։ Այն ամենը, ինչ տեսնում ու լսում ես, նախ հասնում է գլխավոր կայարան։ Ուղեղում դա թալամուսն է։

**4. fast.** Կայարանից կարճ ճանապարհը տանում է նշաձև մարմին։ Դա քաղաքի ահազանգն է։ Այն մանրամասներ չի տեսնում, միայն ուրվագիծ՝ դռան մոտ մարդու չափ մի բան։ Ու անմիջապես միանում է։

**5. taxi.** Ահազանգը լսում է հիպոթալամուսը՝ կայարանի դիմացի տաքսիների կանգառը, և հրամանը ցրում է ամբողջ մարմնով։ Սիրտդ արագանում է, շնչառությունդ՝ նույնպես, մկաններդ լարվում են։

**6. slow.** Մինչ այդ նույն ազդանշանը երկար ճանապարհով նոր է հասնում կեղև։ Կեղևը խուզարկուն է։ Այն զննում է մանրամասները, համեմատում հիշողության հետ ու եզրակացնում՝ խալաթ է։ Բայց ահազանգն արդեն հնչել է։

**7. evidence.** Կարճ ճանապարհը գտել է Ջոզեֆ Լեդուն։ Առնետները, որոնց լսողական կեղևը հեռացված էր, այնուամենայնիվ սովորում էին վախենալ ձայնից։ Իսկ մարդու նշաձև մարմինը վախեցած դեմքին արձագանքում է վայրկյանի մեկ տասներորդից էլ շուտ՝ ավելի արագ, քան տեսողական կեղևը։ *[pause 1 s]*

**8. why.** Ինչո՞ւ է ուղեղն այսպես կառուցված։ Որովհետև երկու սխալի գինը տարբեր է։ Խալաթից վախենալով կորցնում ես մի րոպե հանգիստ, իսկ իսկական վտանգը չնկատելով՝ ամեն ինչ։ Ծխի տվիչն էլ է այդպես սարքված՝ ավելի լավ է հարյուր անգամ իզուր ճչա, քան մեկ անգամ լռի։

**9. doubt.** Իսկ իրական ուղեղում ամեն ինչ այսքան պա՞րզ է։ Ոչ։ Ճանապարհները երկուսից շատ են, և թե մարդու ուղեղում կարճ ճանապարհն ինչքան է կարևոր, դեռ վիճում են։ Բայց հիմնականը հաստատված է՝ մարմինդ արձագանքում է ավելի շուտ, քան հասցնում ես հասկանալ։

**10. long_pointer.** Իսկ ինչ է անում ադրենալինը մարմնիդ հետ և ինչու այն միանգամից չի անցնում, երբ պարզվում է, որ ընդամենը խալաթ էր, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**11. takeaway.** Խալաթից կամ պայթած փուչիկից վեր թռչելու համար մի ամաչիր։ Ահազանգդ սարքին է։ Ավելի լավ է ապահով, քան ափսոս։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints. `python tools/validate_episode.py fear_two_roads --stage script`: OK.

## Facts (checked)

Full sheet with quotes, confidence, the book's corrections and retellings to avoid: `FACTS.md`. In short:

- **The city, the station, the taxi rank, "better safe than sorry":** the book, chapter 1 ("If the brain were a city,
  the thalamus would be like the main station"; "the hypothalamus is the taxi rank outside it"). The siren and the
  detective are the webinar's labels (slide 52).
- **The short road, in rats:** LeDoux, Sakaguchi & Reis, Journal of Neuroscience, 1984,
  https://pubmed.ncbi.nlm.nih.gov/6707732/ ("Auditory cortex lesions did not affect the magnitude of the ...
  conditioned responses"; "subcortical rather than cortical efferents of MG sustain these responses"); Romanski &
  LeDoux, 1992, https://pubmed.ncbi.nlm.nih.gov/1331362/ (the two routes named).
- **In people:** Méndez-Bértolo et al., Nature Neuroscience, 2016, https://pubmed.ncbi.nlm.nih.gov/27294508/ ("fast
  amygdala responses, beginning 74-ms post-stimulus onset, to fearful ... facial expressions. These responses had
  considerably shorter latency than fear responses that we observed in visual cortex"; "limited to low spatial
  frequency components").
- **The body's alarm:** Harvard Health Publishing, 2024,
  https://www.health.harvard.edu/staying-healthy/understanding-the-stress-response (amygdala, hypothalamus,
  sympathetic nervous system, adrenaline; it starts "even before the brain's visual centers have had a chance to
  fully process what is happening").
- **Why false alarms are the right design:** Nesse, "The smoke detector principle", 2001,
  https://pubmed.ncbi.nlm.nih.gov/11411177/ ("the optimal system will express many false alarms").
- **The doubt:** Pessoa & Adolphs, Nature Reviews Neuroscience, 2010,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC3025529/ ("not ... a 'low road' versus a 'high road', but ... the
  'multiple roads'"); LeDoux & Pine, 2016, https://pubmed.ncbi.nlm.nih.gov/27609244/ (the body's defensive response
  and the conscious feeling of fear are two systems).
- **Medium-confidence rows used:** "the alarm sees only an outline" (shown for faces in people, argued from simple
  sounds in rats); the cortex as a detective who "compares with memory" (the book's description); tense muscles (the
  book; the Harvard page speaks of blood pushed to the muscles); how far the 74 ms finding generalises (recordings
  in a small group of patients, faces only).
- **Left out:** the balloon as an example of the amygdala's speed (the jump at a bang is a brainstem startle
  reflex, Davis et al., 1982; the balloon stays only in the closing line as an everyday case), travel times in
  milliseconds for the rat's two routes (not verifiable here). All in `FACTS.md`.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the **bedroom card** (ink at night,
cream when the lamp is on) and the **city map** (x 70-1010). Bottom strip y 960-1170: the **time strip** with its two
flags («վախ» first, «հասկացա» later), which stays from the second beat to the doubt beat and is the video's running
argument; for the taxi beat the three body stations take its place.

**Colours (one meaning each).** Pink = the alarm and the fast road (the siren, its rings, the pink flag, the organs
on alert, the heart). Teal = the calm second look and the slow road (the detective's stamp, the teal flag, the check
marks). Yellow = the signal itself (the tram and its picture, the taxis, the dot on the ruler) and the highlighter.
Mint = the dressing gown. Ink card = night. Grey = the "many roads" web.

**The place and the people.** Two places. The bedroom (door, gown on a hook, bed corner, lamp) opens and closes the
video and is where the person lives: a `Head` over a blanket in bed (150 px), a standing `Person` (320 px) in the
last beat. The city inside the head is the diagram, entered by a push into the person's head: the station
(thalamus) at the left with a small horseman statue in its square as a nod to Yerevan's station, the siren tower
(amygdala) above it, the taxi rank (hypothalamus) under it, the detective's office (cortex) at the top right, a
river and house blocks between. The detective is a `Person` (suit, 260 px) with a hat and a magnifying glass.
**No brain mascot in this Short**: the brain is the city, and its parts are buildings; a talking brain inside its
own map would confuse the picture.

**Camera.** Four moves with a whoosh or a tilt: the push into the head (question, whoosh), the tilt down to the body
stations and back (taxi, silent), the pan down to the kitchen (why, silent), the pull back up to the map (doubt,
whoosh). The lab cards of the evidence beat slide in over a shrunk map without a camera move.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption
band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim
the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its
floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest. The frame scales in
the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 8 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Դռան մոտ» (ink, 84 px) and
   «կացնով մարդ է» (ink on a yellow highlighter bar, 84 px). The night card: the door (x 400-700, y 430-930), the
   hooded figure (420 px) with two pink dots and the slanted 'axe'; the person in the bed corner at the bottom left,
   blanket to the chin; a pink heart icon. The eyes glint on «կացնով մարդ»; the heart races on «Սիրտդ արդեն
   թպրտում է»; on «խալաթն է» the lamp goes on (the card fades from ink to cream in 0.25 s, ding): a mint dressing
   gown with white dots on a hook, the 'axe' the end of its belt over a folded sleeve.
2. **question (about 7 s).** The time strip draws in the bottom strip (y 990-1080): the pink flag «վախ» near the
   left, the teal flag «հասկացա» well to the right, a bracket with a question mark between them. Push into the
   head (whoosh); the head's outline becomes the outline of the city; the short road draws pink, the long one teal.
3. **station (about 10 s).** House blocks pop up in a wave, trees, a river; a faint side outline of a brain around
   the map. Two tracks from the left edge, from an eye icon and an ear icon. The yellow tram (120 x 70) with the
   tiny hooded figure in its window stops at the station (x 110-390, y 590-800: arched front, clock, tower, the
   horseman statue on a plinth). Labels «գլխավոր կայարան» (34 px, under) and «թալամուս» (40 px, over, ink on a white
   chip). Source line «Դին Բըրնեթ, «Ապուշ ուղեղը» · սխեմա».
4. **fast (about 11 s).** The blocky copy of the picture (a dozen grey blocks) rides a pink scooter up the short
   road in 0.4 s to the siren tower (x 430-560, y 440-640), labels «նշաձև մարմին» and «ահազանգ». The siren's eye
   looks through a lens that only enlarges the blocks; a ruler and a dashed human outline fit the blocky figure; the
   siren goes off, pink rings across the map, thud; the pink flag on the time strip flashes.
5. **taxi (about 11 s).** The taxi rank under the station (x 150-420, y 820-920), labels «հիպոթալամուս» and
   «տաքսիների կանգառ»; three yellow taxis leave down three roads; tilt down 180 px to three body stations at
   y 1000-1150: heart (beats twice as fast, pluck1), lungs (pump, pluck2), arm (flexes, pluck3), each turning pink.
   Source line «Harvard Health, 2024». Tilt back up.
6. **slow (about 13 s).** The sharp copy of the picture leaves only now on the tram along the teal road: three
   bends, two stops, a bridge (2.5 s) to the office (x 720-980, y 430-640), labels «կեղև» and «խուզարկու». The
   magnifying glass rings the hook, the empty hood, the dotted cloth, the belt in teal; the photo album from the
   shelf; the teal stamp «խալաթ է» with a check mark, ding; a teal phone line to the siren, which stops shaking. In
   the strip the heart still pounds; the teal flag lands far to the right of the pink one.
7. **evidence (about 17 s + 1 s pause). The showcase.** The map shrinks to the top third (x 250-830, y 400-600).
   Left card (x 70-520, y 640-1150): the rat (220 px) under a loudspeaker; three boxes «թալամուս», «նշաձև մարմին»,
   «կեղև» with a short pink and a long teal arrow; the box «կեղև» crossed out, the teal arrow grey; three sound
   arcs, the signal along the pink arrow alone, the rat freezes, ding; label «առնետներ, 1984». Right card
   (x 560-1010): a human head with the small siren inside, the drawn frightened face (tag «նկարազարդում»), a time
   ruler 0-200 «մվ» with ticks every 50; a yellow dot runs; the pink flag at «74 մվ», **chime** into the pause; a
   dashed teal flag «կեղև» further right, without a number. Source line «LeDoux et al., 1984՝ առնետներ ·
   Méndez-Bértolo et al., 2016՝ 74 մվ». The viewer's task in the pause: read the two flags on the ruler.
8. **why (about 17 s).** Two columns: «իզուր վախեցա» (the gown) and «չնկատեցի» (a bush with two eyes and a striped
   tail, tag «նկարազարդում»). Price tags: a clock with one minute shaded and a 40 px pink bar; a bar that grows out
   of the top of the frame, thud. Source line «Nesse, 2001 · Դին Բըրնեթ, «Ապուշ ուղեղը»». Pan down to the kitchen:
   the smoke detector, the toaster with a burnt slice, the person with a towel; the detector shrieks while a counter
   runs to «100»; a dashed copy of the kitchen with real flames and a silent detector, crossed out.
9. **doubt (about 16 s).** Pull back to the map (whoosh). A dozen thin grey roads grow between the buildings until
   the pink and the teal road are only the two thickest lines of a web; label «սխեման պարզեցված է» (30 px). The
   pink road's width breathes, a human head icon and a question mark beside it. Source line «Pessoa & Adolphs,
   2010 · LeDoux & Pine, 2016». The web dims; the time strip comes forward large (y 980-1150): the pink flag with a
   small heart, the teal flag with a small magnifying glass, a teal check mark on the gap.
10. **long_pointer (about 9 s + 1 s pause).** Two white cards (a body outline with a ring of icons and a pink drop
    travelling through it; the person back in bed with the light on, hands still shaking while a clock moves five
    minutes and a pink level drains slowly), then the pill «▶ երկար տեսանյութ» (yellow rounded card x 250-830,
    y 640-760, drawn play triangle, 56 px) and the small card «Վեբինար 1 · «Ապուշ ուղեղը»» (30 px).
11. **takeaway (about 8 s).** The lit bedroom; the person standing pats the gown; a yellow balloon on the bedpost
    bursts, the person jumps (0.15 s pop, thud), lands and laughs, shrugs. The small siren tower over the head with
    a teal check and «սարքին է» (36 px). Screen line in two lines at y 185-340 (68 px): «Ավելի լավ է ապահով,» and
    «քան ափսոս» on the highlighter. The lamp goes off halfway; the gown stays a gown. Loop: after `T.end_card +
    0.2` the room goes dark and the hooded figure with pink eyes and the hook title return.

## Sound plan

12 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | hook | the lamp goes on: it is a gown | ding |
| 2 | question | push into the head, the city appears | whoosh |
| 3 | fast | the siren goes off | thud |
| 4-6 | taxi | heart, lungs, muscles go on alert | pluck1, pluck2, pluck3 |
| 7 | slow | the stamp «խալաթ է» | ding |
| 8 | evidence | the rat without its cortex still freezes | ding |
| 9 | evidence | the pink flag lands at «74 մվ», into the pause | chime |
| 10 | why | the cost bar leaves the top of the frame | thud |
| 11 | doubt | pull back to the map | whoosh |
| 12 | takeaway | the balloon bursts, the jump | thud |

No siren sound and no detector shriek: they are drawn (rings, arcs), the kit has no such sounds and they would fight
the voice. Nothing on labels, the tram, the pill.

## Assets

- **Drawn in the scene file:** the bedroom (door, hook, the gown in its night and day versions, bed corner, lamp,
  bedpost, balloon); the time strip and its flags; the city (station with clock, tower and horseman statue, siren
  tower, taxi rank and three taxis, office, river, bridge, house blocks, the brain outline around it); the tram, the
  scooter, the blocky and the sharp copy of the picture; the three body stations (heart, lungs, arm); the photo
  album and stamp; the rat, loudspeaker, boxes and arrows; the head with the time ruler and flags; the cost columns,
  price tags, the bush with eyes and a tail; the kitchen, toaster, smoke detector, counter; the web of grey roads;
  the pill.
- **Characters (`manim/characters.py`):** the person (`Head` in bed; `Person`, casual, about 320 px, standing in the
  last beat, poses 'shrug' and a jump made in the scene file; the same `Person` with a towel in the kitchen); the
  detective (`Person`, suit, a hat and a magnifying glass as props drawn in the scene file).
- **The brain mascot:** not used inside this Short (see "The place and the people"); it appears in the end card as
  always.
- **No photos, no data files.** The frightened face on the right lab card is our drawing (tag «նկարազարդում»), not
  a stimulus from the study.
- **OpenMoji (optional, only if a drawing reads worse):** taxi `1F695`, station `1F689`, balloon `1F388`, rat
  `1F400`. Saved to `fear_two_roads/assets/openmoji/` with a `credits.json` in the format of
  `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «Դռան
  մոտ», «կացնով մարդ է», «վախ», «հասկացա», «գլխավոր կայարան», «թալամուս», «նշաձև մարմին», «ահազանգ»,
  «հիպոթալամուս», «տաքսիների կանգառ», «կեղև», «խուզարկու», «խալաթ է», «առնետներ, 1984», «74 մվ», «մվ»,
  «նկարազարդում», «սխեմա», «իզուր վախեցա», «չնկատեցի», «սխեման պարզեցված է», «սարքին է», «Վեբինար 1 · «Ապուշ
  ուղեղը»».

## Questions for Hayk

- **FR1, «Ավելի լավ է ապահով, քան ափսոս»:** your webinar slide's title for "better safe than sorry", here the
  closing line and screen line. Keep it, or is there an Armenian saying you prefer?
- **FR2, the station as Yerevan's station:** drawn with a small horseman statue in front as a nod, nothing said.
  Do you want it said («Պատկերացրու, թե ուղեղդ Երևանն է») or the nod removed? Burnett's metaphor names no city.
- **FR3, «Ջոզեֆ Լեդուն»:** the spelling of Joseph LeDoux and the article on it. Correct as «Լեդու»?
- **FR4, «նշաձև մարմին»** (the webinar's term) is said twice in the voice; the screen has no Latin "amygdala". Add
  it in brackets on the label, as on the slide?
- **FR5, «ծխի տվիչ»** for a smoke detector, and **«իզուր ճչա»** for a false alarm. Would you say «ծխի
  դետեկտոր», «հրդեհի ազդանշանիչ»?
- **FR6, «թպրտում է»** for the racing heart in the hook. Natural, or «արագ-արագ խփում է»?
- **FR7, the balloon:** the brief asks for the book's popping balloon. The first jump at a bang is a brainstem
  startle reflex, not the amygdala's road, so it is only in the closing line («Խալաթից կամ պայթած փուչիկից վեր
  թռչելու համար մի ամաչիր») and has no route on the map. Fine, or drop the balloon?
- **FR8, the doubt beat** was cut to three sentences; the fuller version named LeDoux's present view (the amygdala
  starts the body's defence, the conscious feeling of fear is a separate system). It is on the source line and in
  `FACTS.md`. Put one sentence of it back into the voice (about 6 s)?
- **FR9, the webinar 1 recording:** its YouTube link is not in the repository (needed for the description and the
  "Related video").
