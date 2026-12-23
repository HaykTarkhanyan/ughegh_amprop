# Short: The jolt of "falling" as you fall asleep (hypnic jerk) - script and plan

Draft for Hayk's review, 2026-12-07. Fourth of five Shorts from chapter 1 of Dean Burnett's "The Idiot Brain" (webinar
1, «Ապուշ ուղեղը», «Մարմնի կառավարում», slide 42). Script source: `beats.hy.json`. Voiced on 2026-12-07 and revised the same day after the Codex fact-check (the section near the end lists every change and the beats that need a new voice). To be drawn in Manim
(DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the layout.
Facts: `FACTS.md` (every claim read in its source; the book's loose points are listed there).

## The idea in one paragraph

Just as sleep takes you, you fall, jerk with the whole body and wake. It has a name, the hypnic jerk, it is very
common and happens at every age: in bed, in a lesson, in a minibus. What happens is known in outline: the muscles
relax as you slide from waking into sleep, and at the handover a short burst reaches them; recordings in one study
suggest it may arise below the cortex, but the exact place is not known. The jerk can be in one part of the body
only and need not wake you; a feeling of falling, a flash or a bang sometimes come with it. Why it happens is not
known, and the Short says so before it shows three explanations as three cards that are not equal: a speculative,
untested idea of a reflex left over from ancestors who slept in trees (as chimpanzees still do); a popular claim
that the brain mistakes sleep for dying, for which no scientific evidence was found (Burnett doubts it too); and
the modest proposal from the medical literature that the passage from waking to sleep is an unstable moment in
which a stray signal reaches the muscles. None is proven. The extension is what doctors have described: in some
people more jerks after a lot of coffee, stress and hard exercise; ordinary jerks are harmless; a doctor is worth
asking if they disturb sleep, are unusual or worry you.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,746 characters (1,746 with numbers spelled out): ~120 s of speech, ~2:04 with pauses and the end tail, 1 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Քունդ նոր է տանում, ու հանկարծ ընկնում ես։ Ամբողջ մարմնով ցնցվում ես ու արթնանում։

**2. common.** Դա կոչվում է հիպնիկ ցնցում, ու դու մենակ չես։ Այն շատ տարածված է և պատահում է բոլոր տարիքներում՝ անկողնում, դասին, երթուղայինում։

**3. what.** Ի՞նչ է կատարվում։ Քնելիս մկաններդ աստիճանաբար թուլանում են։ Ու հենց արթնությունից քուն անցնելու պահին նրանց հանկարծ հասնում է մի կարճ ազդանշան, և նրանք կծկվում են։ Մի հետազոտության գրանցումները հուշում են, որ այն կարող է ծնվել կեղևից խորը, բայց ճշգրիտ տեղը հայտնի չէ։ Ցնցումը կարող է լինել նաև մարմնի միայն մի մասում և միշտ չէ, որ արթնացնում է։ Երբեմն դրան միանում է ընկնելու զգացողությունը, լույսի բռնկում կամ բարձր ձայն։

**4. why.** Ինչո՞ւ։ Ազնիվ պատասխանը՝ չգիտենք։ Կա երեք բացատրություն, բայց դրանք հավասարազոր չեն։

**5. tree.** Առաջինն ամենագեղեցիկն է, բայց ստուգված չէ։ Մեր հեռավոր նախնիները քնում էին ծառերի վրա, ինչպես այսօր՝ շիմպանզեները։ Թուլացող մկանները կարող էին նշանակել՝ ընկնում ես ճյուղից, և ցնցումն արթնացնում էր։

**6. dying.** Երկրորդը տարածված պնդում է՝ ուղեղը քնելը շփոթում է մեռնելու հետ ու փորձում է քեզ արթնացնել։ Դրա օգտին գիտական տվյալ չգտանք, և Դին Բըրնեթն էլ է կասկածում՝ չէ՞ որ քունը հենց ուղեղն է սկսում։

**7. handover.** Երրորդն ամենահամեստն է և գալիս է բժշկական գրականությունից։ Արթնությունից քուն անցումն անկայուն պահ է, և ենթադրվում է, որ այդ պահին մկաններին պատահական ազդանշան է հասնում։ Սա էլ դեռ ապացուցված չէ։

**8. known.** Իսկ ահա թե ինչ են նկատել բժիշկները։ Որոշ մարդկանց ցնցումները հաճախանում են շատ սուրճից, սթրեսից ու ծանր մարզումից հետո։ Սովորական ցնցումներն անվնաս են։ Իսկ եթե խանգարում են քնիդ, անսովոր են կամ անհանգստացնում են քեզ, արժե բժշկի հարցնել։

**9. long_pointer.** Իսկ ինչու են երազներն այդքան տարօրինակ և ինչու մինչև հիմա չգիտենք, թե ինչի համար ենք քնում, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**10. takeaway.** Այս գիշեր էլ գուցե «ընկնես»։ Մի վախեցիր՝ քնելիս ցնցվում են շատ-շատերը։ Իսկ թե ինչու, դեռ չգիտենք։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints, also after the fact-check revision. Two hints of the first run were applied (house style «-ն» before a vowel:
«Առաջինն ամենագեղեցիկն է», «Երրորդն ամենահամեստն է»). `python tools/validate_episode.py hypnic_jerk --stage script`:
OK.

## Facts (checked)

Full sheet with quotes, confidence, the book's corrections and retellings to avoid: `FACTS.md`. In short:

- **What it is, how common, where it starts:** Chiaro et al., Sleep Medicine, 2016,
  https://pubmed.ncbi.nlm.nih.gov/28007358/ ("sudden contractions of one or more body segments occurring mostly at
  sleep onset ... affect all ages and both sexes with prevalence between 60% and 70% in the general population";
  "suggests a subcortical origin").
- **The sensations, the two clinical hypotheses, the triggers, the advice:** Sathe et al., Journal of Neurosciences
  in Rural Practice, 2015, https://pmc.ncbi.nlm.nih.gov/articles/PMC4481805/ (read in full: "the subjective
  impression of falling", a "blinding light", a "loud snapping noise"; "a natural step in the transition from
  alertness to sleep ... where some of the nerves of the hands and legs misfire"; "a basic protective reflex";
  "Excessive caffeine or other stimulant intake, prior intense physical work or exercise, and emotional stress can
  increase the frequency and severity"; "benign phenomena, but they need to be treated if they interfere with
  one's sleep").
- **The tree hypothesis and the "dying" idea:** the book, chapter 1 ("an evolutionary holdover from a time when we
  slept in trees"; "the brain mistaking falling asleep for 'dying' ... But this makes little sense as the brain
  needs to be complicit in us falling asleep"; "It could even be something else entirely").
- **Great apes nest in trees:** Fruth, Tagg & Stewart, American Journal of Physical Anthropology, 2018,
  https://doi.org/10.1002/ajpa.23373
- **Medium-confidence rows used:** the 60-70% (an often-quoted estimate whose survey could not be traced: since the
  fact-check it is on the source line only, labelled as such, and the voice says «շատ տարածված է»); "the muscles
  relax gradually" (general sleep physiology, no single quote); "may arise below the cortex" (one study of patients
  says "suggests a subcortical origin"; the voice adds «ճշգրիտ տեղը հայտնի չէ»); the triggers (a clinical
  description: «որոշ մարդկանց», «նկատել են»). The tree hypothesis is no longer second-hand: Coolidge & Wynn (2006)
  was read in the fact-check round.
- **Left out:** the book's "more in children" (the sources say all ages), the startle-like pattern in recordings
  (Chokroverty et al., 2013), Oswald's 1959 study. All in `FACTS.md`.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the bed and the fall, the crowd of heads, the slope diagram, the three cards. Bottom strip y 960-1170: the three small scenes, the bed of the last
beats.

**Colours (one meaning each).** Yellow = the jolt (the zigzag, the spark, the zigzags over the crowd, the waking
lamp) and the highlighter. Teal = the calm slide into sleep (the slope, the muscle-tone fill, the slider, the sleep
lamp, «սովորաբար անվնաս») and the frame of card 3. Mint = "not established" (the brush under «3 բացատրություն», the
frame of card 1, the chips «չստուգված վարկած», «ենթադրվող մոդել», «ճշգրիտ տեղը հայտնի չէ», «երբեմն», «հնարավոր
կապ», the band «պատճառը դեռ հայտնի չէ»). Grey = a claim without evidence (the dashed frame of card 2, its picture,
the chip «ապացույց չգտանք») and the haze in the head where the spark's birthplace is not shown. Pink = the open
question (the big question mark) and the brain character. Ink card = the night scene of the tree.

**The place and the people.** The bed in side view with one sleeper is home base: frame 0, the second beat, the
«known» beat and the last beat return to it. The sleeper is a `Person` in mint striped pyjamas when falling (about
300 px) and a head on a pillow with a blanket body when in bed. The three hypotheses are three cards that the camera
enters or that come forward, each a small place of its own: a night tree with an early ancestor, the control room in
the head with **the brain** (the channel mascot redrawn in the paper look in the scene file, 260 px), and a control
desk with two lamps and nobody at it (the two shift workers of the first version were removed in the fact-check
round: a person pressing a button told the proposal as an observed event). The three cards have three different
frames, so they never look like three equal theories. The mascot is used for the hypothesis in which "the
brain" is the actor.

**Camera.** Three moves: the upward push that opens the fall (hook, whoosh), the push into card 1 (tree, whoosh),
the eased return to the three cards (silent). Cards 2 and 3 come to the viewer instead, so the three hypotheses do
not look like three identical zooms.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption
band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim
the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its
floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest. The frame scales in
the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 6 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Քնելիս հանկարծ» (ink, 80 px)
   and «ընկնում ես» (ink on a yellow highlighter bar, 96 px); under the title a small mint chip «ծանո՞թ է» (34 px)
   for the whole beat (one familiar form of the jerk, not its definition). Upper half: the falling figure (about
   300 px, limbs wide, face 'surprised') in a cream sky, speed strokes, the mattress edge as a cliff at the top
   left. Lower half: the bed (x 120-960, y 760-920) with the sleeper, the yellow zigzag through the body, one leg
   kicked out. A dashed line joins the falling figure to the sleeper's head. In motion the beat starts on the bed
   alone (eyes closing, the teal slider from «արթուն» to «քուն»); the fall opens on «ընկնում ես» (whoosh); the jerk
   on «ցնցվում ես» (0.15 s pop, thud); the eyes snap open on «արթնանում».
2. **common (about 9 s).** Screen term «հիպնիկ ցնցում» (72 px) with a yellow zigzag under it. A loose crowd of
   about twenty heads (80-110 px, scattered over x 100-980, y 420-760, not a grid); on «շատ տարածված է» zigzags
   flash over many of them in a wave: no counter, no countable share. Source line «հաճախ նշվող գնահատական՝ մարդկանց
   60-70%-ը · Chiaro et al., 2016». A bow, grey hair and glasses, a beard on three heads. Three small scenes in the
   strip: the bed; the student whose pen flies; the minibus window where the dozing passenger jolts and grabs the
   seat in front. No sound.
3. **what (about 29 s).** The slope: a thick teal line from «արթուն» (150, 470) level, then down to «քուն»
   (930, 900); the sleeper as a sledge (110 px); the body outline at the right (360 px, x 760-940) with a teal fill
   that drains to half. The dashed band «անցում» at the bend. The yellow spark appears inside the head, which is
   filled with a grey haze (no birthplace shown), and runs through the centre line into the limbs in 0.3 s; the
   limbs snap, thud; the sledge hops 50 px and lands higher. On «կեղևից խորը» the head in section: the cortex
   dark, three pale yellow question marks at three depths under it, no spot marked; mint chip «ճշգրիտ տեղը հայտնի
   չէ» (30 px). On «միայն մի մասում» a second, smaller body outline (200 px) where only one leg kicks; its sleeper
   stays asleep with a small «զզզ». A mint chip «երբեմն» and three bubbles along the top: a falling figure, a white
   star burst on a dark disc, a jagged bang shape. Source line «Sathe et al., 2015 · Chiaro et al., 2016՝
   հիվանդների խումբ».
4. **why (about 6 s).** A pink question mark grows out of the spark; the slope dims to 30%. Three cards (280 x 380,
   backs up, numbered 1, 2, 3) fan in at x 60-340, 400-680, 740-1020, y 520-900, swish. Screen label «3
   բացատրություն» (80 px) at y 200-300 on a mint brush stroke. On «հավասարազոր չեն» three different frames: card 1
   solid mint (a speculative hypothesis), card 2 grey dashed (a popular claim), card 3 thin teal (a proposal from
   the medical literature); the frames stay to the end.
5. **tree (about 14 s).** Card 1 (mint frame) flips; push into it (whoosh): the night tree on an ink card, a branch
   at y 640, a moon. The ancestor (ape-like, long arms, 300 px, tag «նկարազարդում») dozing against the trunk; on
   «ստուգված չէ» the mint chip «չստուգված վարկած» in the top corner, staying; the nest with a sleeping chimpanzee
   higher up, small teal check (observed today). The teal fill drains, the arm lets go, the body tips 20, then 35
   degrees; a dashed ghost falls; the yellow zigzag, thud, both arms around the branch. Source line «չստուգված
   վարկած · Coolidge & Wynn, 2006 · նկարազարդում». Ease back to the three cards.
6. **dying (about 13 s).** Card 2 (grey dashed frame) comes forward (x 150-930, y 420-940), drawn in grey ink on
   a paler ground than the other two: the control room, the brain (260 px) at a monitor whose teal wave flattens;
   the brain jumps and slams a yellow button; the zigzag leaves through a cable. On «գիտական տվյալ չգտանք» the grey
   chip «ապացույց չգտանք» across the card's corner, staying. The book with a raised eyebrow; a rewind shows the
   brain's own hand on the light switch marked «քուն»; a shrug; a grey question mark on the card. Source line
   «տարածված պնդում · Դին Բըրնեթ, «Ապուշ ուղեղը»».
7. **handover (about 13 s).** Card 3 (thin teal frame) comes forward: one long control desk with two lamps and
   nobody at it, a yellow lamp «արթնություն» lit and a teal lamp «քուն» dark; mint chip «ենթադրվող մոդել» in the
   corner. On «անկայուն պահ» the lamps cross-fade and both flicker for half a second; on «պատահական ազդանշան» a
   yellow spark appears by itself on the cable under the desk (no hand, no button) and runs down to a small bed,
   where a leg kicks, thud. Source line «ենթադրություն · Sathe et al., 2015 · Grünberger et al., 2026». The three
   cards side by side, face up, each with its own frame and chip («չստուգված վարկած», «ապացույց չգտանք»,
   «ենթադրվող մոդել»); one wide mint band «պատճառը դեռ հայտնի չէ» (48 px) under all three, ding; the pink question
   mark returns above.
8. **known (about 16 s).** The cards shrink into the title zone (y 200-330). The clipboard (x 150-930, y 420-900)
   under the heading «հնարավոր կապ» on a mint brush stroke, the note «որոշ մարդկանց» at its top. Three rows side
   by side, equal, no meter and no sum: coffee cup «շատ սուրճ», a face with a zigzag «սթրես», a dumbbell «ծանր
   մարզում». Source line «Sathe et al., 2015՝ կլինիկական նկարագրություն». The bed in the strip: the sleeper asleep
   and smiling, teal check and «սովորաբար անվնաս»; then three jolts in a row and a clock running from eleven to
   two («խանգարում են քնիդ»), one jolt of an odd shape with a question mark («անսովոր են»), a worried face
   («անհանգստացնում են»); the doctor steps in. No sound.
9. **long_pointer (about 8 s + 1 s pause).** Two white cards (a fish on a bicycle passing a school desk, pieces
   drifting in like shuffled photographs; a bed with six signs that turn over to show only question marks), then
   the pill «▶ երկար տեսանյութ» (yellow rounded card x 250-830, y 640-760, drawn play triangle, 56 px) and the small
   card «Վեբինար 1 · «Ապուշ ուղեղը»» (30 px).
10. **takeaway (about 7 s).** The bed of frame 0; the fall and the jolt once more, the face after it 'smile'. The
    loose crowd of heads small at the top right (50 px), zigzags over many of them, no count; the three face-up
    cards small under it in their frames with the band «պատճառը դեռ հայտնի չէ». Screen line in two lines at
    y 185-340: «Քնելիս ցնցվում են շատ-շատերը։» (60 px) and «Իսկ թե ինչու, դեռ չգիտենք» (64 px, on the
    highlighter). Loop: after `T.end_card + 0.2` crossfade to the hook title and the falling figure.

## Sound plan

8 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | hook | the fall opens above the bed | whoosh |
| 2 | hook | the jerk | thud |
| 3 | what | the limbs of the body outline snap | thud |
| 4 | why | the three cards fan in | swish |
| 5 | tree | push into card 1 | whoosh |
| 6 | tree | the jolt that saves the ancestor | thud |
| 7 | handover | the leg in the small bed kicks | thud |
| 8 | handover | the band «պատճառը դեռ հայտնի չէ» lands under all three (the honest point of the video) | ding |

The thud is the jolt's own sound here and comes four times on purpose (one jolt in each world); if it reads as too
much in the draft, keep cues 2 and 6 and drop 3 and 7. Removed in the fact-check round: the ding on the «60-70%»
counter (the counter is gone) and the three rising plucks of the "jolt meter" (a rising scale told three reported
links as an additive effect). Nothing on card 2, on the labels, the pill or the takeaway.

## Assets

- **Drawn in the scene file:** the bed, pillow, blanket, the teal slider; the mattress cliff and speed strokes; the
  yellow zigzag; the slope diagram, the sledge, the body outlines with their fill, the head in section with its
  haze and question marks; the three bubbles (fall, flash, bang); the three cards and their three frames; the night
  tree, branch, nest, the ancestor and the chimpanzee; the control room, monitor, button and cable; the control desk
  with its two lamps and cable; the clipboard and its three icons; the minibus window and seats; the fish on a
  bicycle; the pill.
- **Characters (`manim/characters.py`):** the sleeper (`Person` in pyjamas for the fall, with a falling pose dict
  and a jerk pose dict in the scene file; a `Head` on the pillow in bed); about twenty `Head`s for the crowd (with
  a bow, grey hair and glasses, a beard added in the scene file); the student, the two minibus passengers; the
  doctor (suit recoloured white). No people on card 3 any more.
- **The brain mascot:** used as "the brain" in card 2 (the control room), redrawn in the paper look in the scene
  file after `render/public/brand/mascot.png`, so its face can change (surprised, then a shrug).
- **No photos, no data files.**
- **OpenMoji (optional, only if a drawing reads worse):** hot beverage `2615`, deciduous tree `1F333`, minibus
  `1F690`. Saved to `hypnic_jerk/assets/openmoji/` with a `credits.json` in the format of
  `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «Քնելիս
  հանկարծ», «ծանո՞թ է», «արթուն», «քուն», «անցում», «ճշգրիտ տեղը հայտնի չէ», «զզզ», «երբեմն», «չստուգված վարկած»,
  «նկարազարդում», «ապացույց չգտանք», «արթնություն», «ենթադրվող մոդել», «պատճառը դեռ հայտնի չէ», «հնարավոր կապ»,
  «որոշ մարդկանց», «շատ սուրճ», «սթրես», «ծանր մարզում», «սովորաբար անվնաս», «Վեբինար 1 · «Ապուշ ուղեղը»».

## After the Codex fact-check (2026-12-07)

Codex's report: `CODEX_FACTCHECK.md` (its Armenian quotes were lost to an encoding bug; each finding was located by
beat key). Every finding was checked against the source it cites before anything was changed. All six were accepted
(one with the hook's wording kept). Beats whose `text` changed and need a new voice: **common, what, why, tree,
dying, handover, known, takeaway**. Unchanged text: hook (its picture got a chip), long_pointer.

- **Finding 1 (Major, the recordings do not establish a brainstem origin): fixed.** Chiaro et al. say "suggests a
  subcortical origin", in patients with parkinsonism; Grünberger et al. (2026) call the mechanisms "incompletely
  understood" and name the brainstem reticular formation only as the proposed site. `what`: «Գրանցումները հուշում
  են, որ այն ծնվում է ուղեղի խորքում, ոչ թե կեղևում» became «Մի հետազոտության գրանցումները հուշում են, որ այն կարող
  է ծնվել կեղևից խորը, բայց ճշգրիտ տեղը հայտնի չէ». The pulsing dot and the label «ուղեղաբուն» are gone: the head
  shows three question marks at three depths and the chip «ճշգրիտ տեղը հայտնի չէ»; the source line says «հիվանդների
  խումբ».
- **Finding 2 (Major, three stories given equal standing): fixed.** `why`: «Կա երեք վարկած» became «Կա երեք
  բացատրություն, բայց դրանք հավասարազոր չեն» (screen: «3 բացատրություն»), and the three cards get three different
  frames. `tree`: «բայց ստուգված չէ» added (Coolidge & Wynn, read now: "Although the ultimate cause of the hypnic
  jerk is unknown, a common hypothesis is ..."). `dying`: «Երկրորդն ասում է» became «Երկրորդը տարածված պնդում է»,
  with «Դրա օգտին գիտական տվյալ չգտանք»; Burnett's objection stays as his doubt («էլ է կասկածում»), not as a
  refutation; the card is grey with the chip «ապացույց չգտանք». `handover`: the shift workers and the elbow on the
  button are gone (they told a proposal as an observed event); the voice says «ենթադրվում է», the picture is two
  flickering lamps and a spark that appears by itself, chip «ենթադրվող մոդել»; «Երեքից ոչ մեկն ապացուցված չէ»
  became «Սա էլ դեռ ապացուցված չէ», and the common band reads «պատճառը դեռ հայտնի չէ».
- **Finding 3 (Major, the prevalence and the falling sensation run together): fixed.** The 60-70% is quoted by
  Chiaro et al. and again by Grünberger et al. ("approximately 60-70% of individuals experience SS at least
  sporadically") without a traceable survey, and it is about jerks, not about the feeling of falling. `common`: the
  voice says «Այն շատ տարածված է», the number is on the source line only, labelled «հաճախ նշվող գնահատական»; the
  grid of ten heads and its counter were replaced by an uncounted crowd. `takeaway`, voice and screen: «քնելիս
  «ընկնում» է մարդկանց մեծ մասը» became «քնելիս ցնցվում են շատ-շատերը».
- **Finding 4 (Major, triggers drawn as additive causes): fixed.** Grünberger et al.: these assumptions "have not
  yet been systematically substantiated". `known`: «Որոշ մարդկանց ցնցումները հաճախանում են ...»; the rising "jolt
  meter" and its three plucks are gone; three equal icons under the heading «հնարավոր կապ», source line «կլինիկական
  նկարագրություն». (Codex cites the clinical list as "Sathe et al., 2015 scoping review, PMID 26329450"; that PMID
  is Cuellar, Whisenant & Stanton's scoping review. The list used here is from Sathe et al.'s case report, which
  quotes the clinical classification; both are in `FACTS.md`.)
- **Finding 5 (Minor, the hook describes one form as the definition): fixed without changing the hook's words.** The
  hook stays as a familiar scene in the second person (it defines nothing), with a chip «ծանո՞թ է» on screen; the
  qualification is spoken in `what`: «Ցնցումը կարող է լինել նաև մարմնի միայն մի մասում և միշտ չէ, որ արթնացնում է։
  Երբեմն դրան միանում է ընկնելու զգացողությունը ...» («Հաճախ» became «Երբեմն», Sathe et al.'s own "sometimes").
- **Finding 6 (Minor, the medical advice too narrow): fixed.** `known`: «Դրանք անվնաս են։ Միայն եթե ... չեն
  թողնում քնես» became «Սովորական ցնցումներն անվնաս են։ Իսկ եթե խանգարում են քնիդ, անսովոր են կամ անհանգստացնում
  են քեզ, արժե բժշկի հարցնել»; the label is «սովորաբար անվնաս».
- **From "Could not verify":** the pointer's «ինչու մինչև հիմա չգիտենք, թե ինչի համար ենք քնում» was kept. Codex's
  own note says no single definitive function of sleep is established, which is what the line says, and it is the
  webinar's slide title; the beat did not need a new voice for it.

## Questions for Hayk

- **HJ1, «հիպնիկ ցնցում»:** the webinar's term, on screen and in the voice once. Keep, or add «քնի ցնցում» as the
  plain name?
- **HJ2, «երթուղայինում»:** the local scene (dozing in a minibus). Natural, or «մարշրուտկայում», «ավտոբուսում»?
- **HJ3, the order and the verdicts of the three explanations** (reworded in the fact-check round): tree
  («ամենագեղեցիկն է, բայց ստուգված չէ»), dying («տարածված պնդում է ... Դրա օգտին գիտական տվյալ չգտանք»), the
  unstable passage («ամենահամեստն է և գալիս է բժշկական գրականությունից»). The book's third was "something else
  entirely"; I put in its place the explanation the clinical literature gives. Agree with that swap, and with
  «չգտանք» in the first person?
- **HJ4** (closed: «հերթափոխ են հանձնում» was cut in the fact-check round). New wording to check instead:
  «Արթնությունից քուն անցումն անկայուն պահ է, և ենթադրվում է, որ այդ պահին մկաններին պատահական ազդանշան է հասնում».
- **HJ5** (closed: Coolidge & Wynn, 2006, was read in the fact-check round; the paper calls the tree reflex "a
  common hypothesis" and the cause "unknown", so the source line names it with the tag «չստուգված վարկած»).
- **HJ6, where the signal starts** (reworded in the fact-check round): «Մի հետազոտության գրանցումները հուշում են,
  որ այն կարող է ծնվել կեղևից խորը, բայց ճշգրիտ տեղը հայտնի չէ։» Keep the sentence, or cut it? Without it and the
  next one the script is about 1,560 characters.
- **HJ7, «արժե բժշկի հարցնել»:** fine, or «արժե դիմել բժշկի» as in the sleep paralysis Short?
- **HJ8, the webinar 1 recording:** its YouTube link is not in the repository (needed for the description and the
  "Related video").
- **HJ9, the ancestor in the tree:** an ape-like figure tagged «նկարազարդում» inside a card tagged «վարկած 1». Is
  that enough distance from "this is how it was"?

## Animation plan (v3, 3D studio, 2026-12-23)

Aik, 23 Dec: more Shorts in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v2. Scene:
`render/src/three/Hypnic.tsx`, composition `HypnicJerk3D`.

Night blue, one sleeper in pyjamas, a cat on the blanket. The blanket is computed from the body under it, so it flies up with the jolt.

- **hook**: asleep, the jolt, the cat flies. **common**: a house cut open, a sleeper in every room, they jolt one after another.
- **what**: a phone falls on the face (the arm goes limp); day becomes night over the bed, a short signal runs through the muscles; sometimes one leg only, sometimes a fall, a flash or a bang.
- **why**: a shrug, then three explanations on three scales (how much stands behind each is our reading of FACTS): the tree (`չստուգված վարկած`, ancestors and chimpanzees),
  the control room (`տարածված պնդում`: the brain takes the slowing body for dying), the library (`ենթադրություն`: the switch between waking and sleep is unsteady).
- **triggers**: coffee, stress, hard training; harmless; when to see a doctor. **takeaway**: the house again: very many people jolt, and why, we do not know yet.
