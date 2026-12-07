# Short: Carsick because the brain thinks it was poisoned - script and plan

Draft for Hayk's review, 2026-12-07. First of five Shorts from chapter 1 of Dean Burnett's "The Idiot Brain" (webinar 1,
«Ապուշ ուղեղը», «Մարմնի կառավարում», slides 17-23). Script source: `beats.hy.json`. No voice yet. To be drawn in Manim
(DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the layout.
Facts: `FACTS.md` (every claim read in its source; the book's loose points are listed there).

## The idea in one paragraph

On the road to Sevan, in the back seat with a phone, your eyes report "we are standing still" and your inner ear
reports "we are moving, fast". The best known explanation of what follows (Treisman, 1977, the one the book tells)
is that old systems of the brain know one cause for senses that disagree, poison, and one answer to poison, getting
it out: hence the nausea. That part is a hypothesis and the script says so. What is solid is the inner ear's role,
and the extension shows it: in a 1960s experiment researchers took 30 people into a North Atlantic storm; 15 of the
20 with a healthy inner ear vomited and the other 5 felt ill, while the 10 whose inner ear did not work were
frightened, tied themselves to chairs and tried to play cards. The sea is worst because a cabin's walls look still
while the waves give the slow up-and-down swing that sickens most. Spike Milligan's cure, "sit under a tree", leads
to the practical one: put the phone away and look at the road ahead, so the eyes see what the ear feels.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,713 characters (1,738 with numbers spelled out): ~119 s of speech, ~2:03 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ուղեղդ կարծում է, թե քեզ թունավորել են։ Դրա համար է ճանապարհին սիրտդ խառնում։

**2. eyes.** Գնում ես Սևան։ Նստած ես հետևի նստարանին ու նայում ես հեռախոսիդ։ Աչքերդ տեսնում են անշարժ էկրան ու անշարժ նստարան և ուղեղիդ հայտնում են՝ տեղում ենք։

**3. ear.** Իսկ ներքին ականջդ զգում է ամեն շրջադարձ, ամեն արգելակում ու ամեն փոս։ Այն հայտնում է հակառակը՝ շարժվում ենք, այն էլ արագ։

**4. poison.** Երկու զգայարան իրար հակասում են։ Ամենահայտնի բացատրությամբ՝ ուղեղի հին համակարգերը դրանից մեկ եզրակացություն են անում՝ թույն։ Բնության մեջ զգայարաններն այդպես խառնվում էին, երբ թունավոր բան էիր կերել։ Իսկ թույնի դեմ մեկ միջոց կա՝ դուրս հանել։ Ահա և սրտխառնոցը։

**5. doubt.** Թույնի մասն ապացուցվա՞ծ է։ Ոչ, դա վարկած է, թեև ամենահայտնին։ Իսկ ներքին ականջի դերը ստուգել են փոթորկի մեջ։

**6. storm.** Հետազոտողները 30 մարդու նավով տարան Հյուսիսային Ատլանտիկա ու սպասեցին փոթորկի։ Ալիքները հասնում էին մոտ 12 մետրի։ Առողջ ներքին ականջ ունեցող 20 հոգուց 15-ը փսխեց, մնացած 5-ն էլ վատացավ։ Իսկ այն 10-ը, որոնց ներքին ականջը չէր գործում, վախեցած էին, բայց ծովախտ չունեցան։ Նրանք իրենց կապել էին աթոռներին ու փորձում էին թուղթ խաղալ։ *[pause 1 s]*

**7. sea.** Ծովում ամենավատն է, և ահա թե ինչու։ Նավախցում աչքերդ տեսնում են անշարժ պատեր, իսկ ալիքները քեզ դանդաղ վեր ու վար են տանում։ Հենց այդպիսի դանդաղ ճոճքն է ամենից շատ սիրտ խառնում։ Սփայք Միլիգանի պատերազմական հուշերում ծովախտից տանջվող ուղեկիցը հարցնում է՝ սրա դեմ դեղ չկա՞։ Կա, պատասխանում է Միլիգանը՝ նստիր ծառի տակ։

**8. advice.** Ծառ չկա՞։ Հեռախոսը դիր գրպանդ ու նայիր առջևի ճանապարհին կամ հորիզոնին։ Երբ աչքերդ տեսնում են այն, ինչ զգում է ականջդ, վեճը հանդարտվում է։

**9. long_pointer.** Իսկ ինչպես է մեկ փչացած տորթը տարիներով զզվեցնում բոլոր տորթերից և ինչու աղանդերի համար միշտ տեղ կա, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**10. takeaway.** Հաջորդ անգամ, երբ ճանապարհին սիրտդ խառնի, հիշիր՝ ստամոքսդ մեղավոր չէ։ Վիճում են աչքերդ ու ականջդ։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints. One hint of the first run was applied (house style «-ն» before a vowel: «մասն
ապացուցվա՞ծ է»). `python tools/validate_episode.py motion_sickness --stage script`: OK.

## Facts (checked)

Full sheet with quotes, confidence, the book's corrections and retellings to avoid: `FACTS.md`. In short:

- **Conflict of the senses as the leading explanation:** Lackner, Experimental Brain Research, 2014,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC4112051/ ("the most widely accepted theory"; "A fully adequate theory of
  motion sickness is not presently available"); CDC Yellow Book 2026,
  https://www.cdc.gov/yellow-book/hcp/travel-air-sea/motion-sickness.html
- **The poison hypothesis:** Treisman, Science, 1977, https://doi.org/10.1126/science.301659 (ingested toxins "would
  be the important cause in nature"; vomiting in response to motion "an accidental by product"). **Not proven:** Oman,
  2012, https://pubmed.ncbi.nlm.nih.gov/23000611/ ("supporting evidence is equivocal, and contradictory evidence
  exists").
- **The storm experiment** (10 people without inner-ear function, 20 controls; waves estimated at 40 feet; 15 of 20
  vomited, 5 more ill; none of the 10 seasick; "secured themselves to chairs in the salon and tried to play cards"):
  Kennedy, Graybiel, McDonough, Beckwith, Acta Oto-Laryngologica, 1968, read in full as the 1965 NASA report,
  https://ntrs.nasa.gov/citations/19650024320
- **The slow swing:** Lackner, 2014 ("For vertical oscillation, the most nauseogenic frequency is circa .2 Hz");
  Bertolini & Straumann, 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC4753518/
- **Looking ahead helps:** Griffin & Newman, 2004, https://pubmed.ncbi.nlm.nih.gov/15460624/ (a forward view reduced
  sickness in car journeys; no forward view was as bad as a blindfold).
- **Spike Milligan:** Quote Investigator, https://quoteinvestigator.com/?p=440706 (the exchange is in his 1971
  memoir; the joke is older, 1900).
- **Medium-confidence rows used:** the phone in the back seat as "eyes see a still scene" (the studies tested the
  view from the car, not a phone); "old systems of the brain" (brainstem reflexes, Oman's wording); the cabin's
  still walls (the conflict account applied to a cabin, no study read).
- **Left out:** the dogs experiment (Money & Cheung, 1983), who is susceptible, why drivers rarely get sick, the
  book's nystagmus hypothesis. All in `FACTS.md`.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the road with the car, the close view
of the passenger, the control room, the ship. Bottom strip y 960-1170: road surface, sea, counters.

**Colours (one meaning each).** Teal = what the eyes report («տեղում ենք», the pins on things that look still,
sight lines). Yellow = what the inner ear reports (the fluid, the pebbles, the pulses, «շարժվում ենք») and the
highlighter. Pink = the brain and its alarm (the brain character, the lever, the lamp, the question marks). Mint =
the car, the lake, and the hedge chip «վարկած». Green tint on a face = nausea (mint mixed into SKIN). Grey = neutral.

**The place and the people.** One road and one passenger carry the whole video, as the reference analysis asks
(`_reference_interleaved_books/ANALYSIS.md`, sections 4 and 9): the car on the Sevan road is the wide shot, the back
seat the close shot, the control room in the head and the storm ship are the two worlds the camera goes into and
comes back from. The passenger is a `Person` (casual), seen from the chest up through the cut-away window (about
260 px in the wide shot, head about 170 px in the close shot). **The brain** is the channel mascot redrawn in the
paper look inside the scene file (pink body with a few fold lines, dot eyes, a mouth that takes the `FACES` shapes,
stick arms and legs), about 300 px wide in the control room. There is one brain, with an old rule book in its
drawer: the picture does not split it into a reptile and a neocortex.

**Camera.** Seven changes of scale, each a camera move with a whoosh where marked: into the rear window (eyes), into
the head and back out (poison), out to the sea (doubt, a morph without a whoosh), into the hull (storm), back to the
ship and the cabin (sea, eased, no whoosh), into the car again (advice). Everything else is the same objects moving.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption
band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim
the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its
floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest. The frame scales in
the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 5 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Ուղեղդ կարծում է» (ink,
   80 px) and «քեզ թունավորել են» (ink on a yellow highlighter bar, 80 px). Source line «ամենահայտնի վարկածը ·
   Treisman, 1977» at y 352 from frame 0. The car (620 px long, mint, ink outline, wheels 90 px) at x 120-740,
   y 640-900 on a road line at y 900; three round hills behind; the thought bubble (x 560-1000, y 410-700) with the
   brain (190 px) holding the flask (skull label drawn, not an emoji). Hills and posts slide left for the whole
   beat; the flask shakes on «թունավորել»; the car leans into a bend on «ճանապարհին»; the face goes green on
   «սիրտդ խառնում».
2. **eyes (about 10 s).** Road sign «Սևան» and the lake strip slide in on «Սևան». Push-in to the rear window
   (0.6 s, whoosh): passenger big, the seat back, the phone (90 x 150). Teal dashed sight lines, teal outlines and
   pins on the phone and the seat back; the window view dims to 35%. Chip «տեղում ենք» (teal card, eye icon, 44 px
   words) at x 90-470, y 420-520.
3. **ear (about 8 s).** The lens (radius 190 at (790, 700)) with the inner ear: three loops with yellow fluid, a sac
   with five pebbles. Turn, braking, bump: each moves the whole close-up (lean 7 degrees, tip 20 px, hop 16 px), the
   fluid or the pebbles answer, a yellow pulse runs to the head (pluck1, pluck2, pluck3). Chip «շարժվում ենք, արագ»
   (yellow card, ear icon) at x 610-1000, y 420-520. End state: two chips arguing over one head.
4. **poison (about 18 s).** Push into the head (whoosh), match cut to the control room (porthole card x 90-990,
   y 400-1150): the brain at a desk, a teal screen and a yellow screen with the two messages. The drawer, the old
   book «հին կանոններ» (cover label 34 px), its single page: eye, 'not equal' (drawn), ear, arrow, flask. The flask
   stamps out to the centre (220 px) with «թույն» (64 px), thud; source line «Դին Բըրնեթ, «Ապուշ ուղեղը» ·
   վարկած՝ Treisman, 1977». Memory bubble at the top left (berries, tag «նկարազարդում»). Lever «դուրս հանել» and
   the turning alarm lamp. Pull back out (whoosh) to the green passenger, hand over the mouth.
5. **doubt (about 7 s).** The flask over the car roof with a pink question mark; the mint chip «վարկած» lands on it
   (thud); five book spines with the same flask; source line «Oman, 2012 · Lackner, 2014». The ear lens returns
   with a yellow rim. On «փոթորկի մեջ» the road becomes waves and the car a ship (same objects, 1.2 s morph) while
   the camera eases to scale 1.
6. **storm (about 23 s + 1 s pause). The showcase.** The ship (hull 520 px) at (540, 700) on a calm sea; thirty
   heads (40 px) along the rail: twenty with a solid yellow ear badge, ten with a dashed grey one; labels «20 ·
   առողջ ներքին ականջ» and «10 · ներքին ականջը չի գործում» (30 px) under the hull. The sea rises (waves 20 -> 260
   px, roll 25 degrees each way, rain); ruler «մոտ 12 մ» beside a wave with a person silhouette for scale. Push into
   the hull cutaway (whoosh): two rooms swinging with the ship. Left room: faces turn green in a wave, fifteen bend
   over buckets seen from behind, counter «15-ը 20-ից» (72 px, pink), ding; five slide down the wall, pale. Right
   room: ten worried faces of normal colour, counter «0-ն 10-ից» (72 px, teal), **chime** into the pause. Closer
   framing on one table of four: belts to the chair backs, cards sliding, a card caught in the air, the lamp
   swinging. Source line «Kennedy et al., 1968 · 20 և 10 մարդ». The viewer's task in the pause: read the two
   counters against each other.
7. **sea (about 22 s).** Back to the whole ship, then the cabin below deck (bunk, lamp, picture, no window) with
   teal outlines and pins and the chip «տեղում ենք». The cabin rides a slow wave: 150 px up and down, one cycle in
   5 s, a yellow dot tracing the path; the pebbles in the lens follow; stopwatch chip «մոտ 5 վայրկյանը մեկ»; source
   line «Lackner, 2014՝ մոտ 0,2 Հց · Spike Milligan, 1971». The traced wave turns pink, the face green. The deck:
   two soldiers at the rail (helmet and greatcoat outlines, tag «նկարազարդում»), a bubble with a question mark and a
   medicine bottle, a bubble with a tree; the tree plants itself on an island that does not move; ding.
8. **advice (about 9 s).** The island's tree becomes a roadside poplar; the car returns; push-in to the passenger
   (eased, silent). The phone goes into the pocket, the head turns to the windscreen band (x 120-960, y 430-640) with the
   road curving and the lake line. On the next bend the road in the windscreen and the fluid in the lens move in
   step. The teal chip's words change to «շարժվում ենք»; the two chips click into one with a check mark, ding; the
   alarm lamp goes dark; the face returns to skin colour. Source line «Griffin & Newman, 2004 · CDC Yellow Book,
   2026».
9. **long_pointer (about 9 s + 1 s pause).** Two white cards (the cake that puts you off all cakes; the full belly
   and the gata that still gets in), then the pill «▶ երկար տեսանյութ» (yellow rounded card x 250-830, y 640-760,
   ink outline, drawn play triangle, 56 px) and the small card «Վեբինար 1 · «Ապուշ ուղեղը»» (30 px).
10. **takeaway (about 7 s).** The frame 0 layout without the thought bubble; the stomach character (110 px) shrugs
    and gets a teal check; the eye and ear icons bump over the car roof; the screen line in two lines at y 185-340
    (64 px): «Ստամոքսդ մեղավոր չէ։» and «Վիճում են աչքերդ ու ականջդ» on the highlighter. Loop: after `T.end_card +
    0.2` the screen line crossfades to the hook title and the bubble with the brain and the flask returns.

## Sound plan

13 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | eyes | push-in to the rear window | whoosh |
| 2-4 | ear | the turn, the braking, the bump (three pulses from the ear) | pluck1, pluck2, pluck3 |
| 5 | poison | push into the head, match cut to the control room | whoosh |
| 6 | poison | the flask stamps out with «թույն» | thud |
| 7 | poison | pull back out to the green passenger | whoosh |
| 8 | doubt | the chip «վարկած» lands on the flask | thud |
| 9 | storm | push into the hull | whoosh |
| 10 | storm | the counter lands on «15-ը 20-ից» | ding |
| 11 | storm | the counter lands on «0-ն 10-ից», into the pause | chime |
| 12 | sea | the tree plants itself on firm ground | ding |
| 13 | advice | the two chips click into one | ding |

The push-in of the advice beat stays silent (we have been in that shot before). Nothing on the hook, on the sea's slow wave (silence fits it), on labels, the pill or the takeaway. If it feels
busy, drop cue 7 first.

## Assets

- **Drawn in the scene file:** the car, road, hills, lake strip and road sign; the phone; the chips and pins; the
  inner-ear lens (loops, sac, pebbles); the control room, desk, two screens, the old book, the lever and lamp; the
  flask with a skull label; the ship, waves, rain, ruler; the hull cutaway, buckets, table, belts, playing cards;
  the cabin; the troopship rail and the two soldiers; the island and the tree; the stomach character; the pill.
- **Characters (`manim/characters.py`):** the passenger (`Person`, casual; a nausea face made in the scene file:
  FACES 'worried' with a mint-green skin tint and puffed cheeks); thirty `Head`s for the ship (a green and a pale
  variant); four seated card players (`Person` with a sitting pose dict in the scene file) and the cabin passenger;
  the two soldiers (`Person`, torso recoloured grey, helmet drawn in the scene file).
- **The brain mascot:** used as "the brain" character in the hook bubble and the control room, redrawn in the paper
  look in the scene file after `render/public/brand/mascot.png` (the PNG itself is not placed in the picture, so
  the face can change). It appears alone: no second "old brain" character.
- **No photos, no data files.** Every number on screen is in `FACTS.md`.
- **OpenMoji (optional, only if a drawing reads worse):** playing cards `1F0CF`, deciduous tree `1F333`. Saved to
  `motion_sickness/assets/openmoji/` with a `credits.json` in the format of `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):**
  «տեղում ենք», «շարժվում ենք, արագ», «շարժվում ենք», «հին կանոններ», «թույն», «դուրս հանել», «վարկած»,
  «նկարազարդում», «20 · առողջ ներքին ականջ», «10 · ներքին ականջը չի գործում», «15-ը 20-ից», «0-ն 10-ից», «մոտ
  12 մ», «մոտ 5 վայրկյանը մեկ», «Սևան», «Վեբինար 1 · «Ապուշ ուղեղը»».

## Questions for Hayk

- **MS1, the anchor road:** the script says «Գնում ես Սևան». The Dilijan bends would fit carsickness even better
  («Դիլիջանի ոլորաններով ես իջնում»). Which one?
- **MS2, «սիրտդ խառնում է» and «սրտխառնոց»:** used for nausea all through, «ծովախտ» only at sea («ծովախտ
  չունեցան», «ծովախտից տանջվող»). The webinar uses «ծովախտ» for motion sickness in general. Keep the split?
- **MS3, «ուղեղի հին համակարգերը»:** chosen instead of the book's "reptile brain", which the webinar marks as
  outdated. Natural, or would you say «ուղեղի հին մասերը», «ուղեղաբունը»?
- **MS4, «վախեցած էին, բայց ծովախտ չունեցան»** and **«փորձում էին թուղթ խաղալ»:** wording of the storm result. Any
  word you would change («նրանց սիրտը չխառնեց», «խաղաթուղթ»)?
- **MS5, the hook states the hypothesis as a claim** («Ուղեղդ կարծում է, թե քեզ թունավորել են») and carries the tag
  «ամենահայտնի վարկածը · Treisman, 1977» on screen from the first frame; the doubt beat comes fifth. Enough, or
  should the voice itself hedge earlier?
- **MS6, the vomiting in the storm beat:** drawn from behind, people bent over buckets, nothing graphic, green faces.
  Acceptable for the channel, or only green faces?
- **MS7, the webinar 1 recording:** its YouTube link is not in the repository. It is needed for the description and
  for the Short's "Related video" (PUBLISHING.md); the small card under the pill says «Վեբինար 1 · «Ապուշ ուղեղը»».
  Is that the title you want shown?
- **MS8, Spike Milligan:** introduced only as «Սփայք Միլիգանի պատերազմական հուշերում». Add «բրիտանացի կատակերգու»?
  It costs about 2 seconds.
- **MS9, length:** the estimate is in the middle of the 1:45-2:30 range. If a cut is needed, the Milligan sentences
  go first (they are the book's joke, not part of the argument).
