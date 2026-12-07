# Short: The jolt of "falling" as you fall asleep (hypnic jerk) - script and plan

Draft for Hayk's review, 2026-12-07. Fourth of five Shorts from chapter 1 of Dean Burnett's "The Idiot Brain" (webinar
1, «Ապուշ ուղեղը», «Մարմնի կառավարում», slide 42). Script source: `beats.hy.json`. No voice yet. To be drawn in Manim
(DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the layout.
Facts: `FACTS.md` (every claim read in its source; the book's loose points are listed there).

## The idea in one paragraph

Just as sleep takes you, you fall, jerk with the whole body and wake. It has a name, the hypnic jerk, and it happens
to 60-70% of people at every age: in bed, in a lesson, in a minibus. What happens is known in outline: the muscles
relax as you slide from waking into sleep, and at the handover a short burst reaches them, which recordings suggest
comes from deep in the brain rather than the cortex; a feeling of falling, a flash or a bang often come with it.
Why it happens is not known, and the Short says so before it shows three hypotheses as three cards: a reflex left
over from ancestors who slept in trees (as chimpanzees still do); the brain mistaking sleep for dying (which Burnett
himself does not believe); and the modest one, a last accidental signal from the waking system as it hands over to
the sleeping one. None is proven. The extension is what doctors have actually observed: more jerks after a lot of
coffee, stress and hard exercise; harmless; worth a doctor only if they keep you from sleeping.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,516 characters (1,529 with numbers spelled out): ~105 s of speech, ~1:48 with pauses and the end tail, 1 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Քունդ նոր է տանում, ու հանկարծ ընկնում ես։ Ամբողջ մարմնով ցնցվում ես ու արթնանում։

**2. common.** Դա կոչվում է հիպնիկ ցնցում, ու դու մենակ չես։ Այն պատահում է մարդկանց 60-70 տոկոսի հետ, բոլոր տարիքներում՝ անկողնում, դասին, երթուղայինում։

**3. what.** Ի՞նչ է կատարվում։ Քնելիս մկաններդ աստիճանաբար թուլանում են։ Ու հենց արթնությունից քուն անցնելու պահին նրանց հանկարծ հասնում է մի կարճ ազդանշան, և նրանք կծկվում են։ Գրանցումները հուշում են, որ այն ծնվում է ուղեղի խորքում, ոչ թե կեղևում։ Հաճախ դրան միանում է ընկնելու զգացողությունը, երբեմն՝ լույսի բռնկում կամ բարձր ձայն։

**4. why.** Ինչո՞ւ։ Ազնիվ պատասխանը՝ չգիտենք։ Կա երեք վարկած։

**5. tree.** Առաջինն ամենագեղեցիկն է։ Մեր հեռավոր նախնիները քնում էին ծառերի վրա, ինչպես այսօր՝ շիմպանզեները։ Թուլացող մկանները կարող էին նշանակել՝ ընկնում ես ճյուղից, և ցնցումն արթնացնում էր։

**6. dying.** Երկրորդն ասում է՝ ուղեղը քնելը շփոթում է մեռնելու հետ ու փորձում է քեզ արթնացնել։ Դին Բըրնեթն ինքն էլ չի հավատում դրան՝ չէ՞ որ քունը հենց ուղեղն է սկսում։

**7. handover.** Երրորդն ամենահամեստն է։ Արթնության ու քնի համակարգերը հերթափոխ են հանձնում, և այդ պահին արթնության համակարգը մի վերջին անգամ պատահաբար ազդանշան է տալիս։ Երեքից ոչ մեկն ապացուցված չէ։

**8. known.** Իսկ ահա թե ինչ են նկատել բժիշկները։ Ցնցումները հաճախանում են շատ սուրճից, սթրեսից ու ծանր մարզումից հետո։ Դրանք անվնաս են։ Միայն եթե այնքան հաճախ են, որ չեն թողնում քնես, արժե բժշկի հարցնել։

**9. long_pointer.** Իսկ ինչու են երազներն այդքան տարօրինակ և ինչու մինչև հիմա չգիտենք, թե ինչի համար ենք քնում, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**10. takeaway.** Այս գիշեր էլ գուցե «ընկնես»։ Մի վախեցիր՝ քնելիս «ընկնում» է մարդկանց մեծ մասը։ Իսկ թե ինչու, դեռ չգիտենք։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints. Two hints of the first run were applied (house style «-ն» before a vowel:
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
- **Medium-confidence rows used:** the 60-70% (the figure of the clinical classification, quoted by Chiaro et al.;
  the survey behind it was not traced); "the muscles relax gradually" (general sleep physiology, no single quote);
  "born deep in the brain" (the paper says "suggests"; the voice says «հուշում են»); the "dying" idea (only the
  book, no scientific source); the triggers (a clinical description, the voice says «նկատել են»); the credit of
  the tree hypothesis to Coolidge & Wynn, 2006 (their paper could not be opened).
- **Left out:** the book's "more in children" (the sources say all ages), the startle-like pattern in recordings
  (Chokroverty et al., 2013), Oswald's 1959 study. All in `FACTS.md`.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the bed and the fall, the grid of
heads, the slope diagram, the three cards. Bottom strip y 960-1170: the three small scenes, the bed of the last
beats.

**Colours (one meaning each).** Yellow = the jolt (the zigzag, the spark, the rings on the heads that have it, the
day worker's lamp) and the highlighter. Teal = the calm slide into sleep (the slope, the muscle-tone fill, the
slider, the night worker's lamp, «անվնաս»). Mint = "only a hypothesis" (the brush under «3 վարկած», the chips
«վարկած 1-3», the band «չապացուցված», the chip «հավանաբար»). Pink = the open question (the big question mark) and
the brain character. Ink card = the night scene of the tree.

**The place and the people.** The bed in side view with one sleeper is home base: frame 0, the second beat, the
«known» beat and the last beat return to it. The sleeper is a `Person` in mint striped pyjamas when falling (about
300 px) and a head on a pillow with a blanket body when in bed. The three hypotheses are three cards that the camera
enters or that come forward, each a small place of its own: a night tree with an early ancestor, the control room in
the head with **the brain** (the channel mascot redrawn in the paper look in the scene file, 260 px), and a control
desk with two shift workers (`Person`, about 300 px each). The mascot is used for the hypothesis in which "the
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
   and «ընկնում ես» (ink on a yellow highlighter bar, 96 px). Upper half: the falling figure (about 300 px, limbs
   wide, face 'surprised') in a cream sky, speed strokes, the mattress edge as a cliff at the top left. Lower half:
   the bed (x 120-960, y 760-920) with the sleeper, the yellow zigzag through the body, one leg kicked out. A dashed
   line joins the falling figure to the sleeper's head. In motion the beat starts on the bed alone (eyes closing,
   the teal slider from «արթուն» to «քուն»); the fall opens on «ընկնում ես» (whoosh); the jerk on «ցնցվում ես»
   (0.15 s pop, thud); the eyes snap open on «արթնանում».
2. **common (about 10 s).** Screen term «հիպնիկ ցնցում» (72 px) with a yellow zigzag under it. Ten heads (120 px,
   two rows of five, x 120-960, y 430-720): six yellow rings and a flickering half ring, counter «60-70%» (96 px),
   ding. Source line «Chiaro et al., Sleep Medicine, 2016». A bow, grey hair and glasses, a beard on three ringed
   heads. Three small scenes in the strip: the bed; the student whose pen flies; the minibus window where the dozing
   passenger jolts and grabs the seat in front.
3. **what (about 22 s).** The slope: a thick teal line from «արթուն» (150, 470) level, then down to «քուն»
   (930, 900); the sleeper as a sledge (110 px); the body outline at the right (360 px, x 760-940) with a teal fill
   that drains to half. The dashed band «անցում» at the bend. The yellow spark starts low at the base of the head
   and runs through the centre line into the limbs in 0.3 s; the limbs snap, thud; the sledge hops 50 px and lands
   higher. The head in section: the cortex dark, a yellow dot at the stem, label «ուղեղաբուն» (30 px) and the mint
   chip «հավանաբար». Three bubbles along the top: a falling figure, a white star burst on a dark disc, a jagged bang
   shape. Source line «Sathe et al., 2015 · Chiaro et al., 2016».
4. **why (about 3 s).** A pink question mark grows out of the spark; the slope dims to 30%. Three cards (280 x 380,
   backs up, numbered 1, 2, 3) fan in at x 60-340, 400-680, 740-1020, y 520-900, swish. Screen label «3 վարկած»
   (84 px) at y 200-300 on a mint brush stroke.
5. **tree (about 12 s).** Card 1 flips; push into it (whoosh): the night tree on an ink card, a branch at y 640, a
   moon. The ancestor (ape-like, long arms, 300 px, tag «նկարազարդում») dozing against the trunk; the nest with a
   sleeping chimpanzee higher up, small teal check (observed today). The teal fill drains, the arm lets go, the body
   tips 20, then 35 degrees; a dashed ghost falls; the yellow zigzag, thud, both arms around the branch. Source line
   «վարկած 1 · Coolidge & Wynn, 2006 · նկարազարդում». Ease back to the three cards.
6. **dying (about 11 s).** Card 2 comes forward (x 150-930, y 420-940): the control room, the brain (260 px) at a
   monitor whose teal wave flattens; the brain jumps and slams a yellow button; the zigzag leaves through a cable.
   The book with a raised eyebrow; a rewind shows the brain's own hand on the light switch marked «քուն»; a shrug; a
   mint question mark on the card. Source line «վարկած 2 · Դին Բըրնեթ, «Ապուշ ուղեղը»».
7. **handover (about 13 s).** Card 3 comes forward: the control desk; the day worker (yellow cap, lit yellow lamp,
   label «արթնություն») hands a ring of keys to the night worker (teal cap, label «քուն»); the lamps cross-fade; an
   elbow lands on a yellow button; a spark runs down a cable to a small bed, a leg kicks, thud. Source line
   «վարկած 3 · Sathe et al., 2015». The three cards side by side, face up; one wide mint band «չապացուցված» (56 px)
   across all three, ding; the pink question mark returns above.
8. **known (about 13 s).** The cards shrink into the title zone (y 200-330). The clipboard (x 150-930, y 420-900)
   and the jolt meter (tube x 960-1010, y 480-880, yellow level at one fifth). Three rows tick on, each raising the
   level one step: coffee cup «շատ սուրճ» (pluck1), a face with a zigzag «սթրես» (pluck2), a dumbbell «ծանր մարզում»
   (pluck3). Source line «Sathe et al., 2015». The bed in the strip: the sleeper asleep and smiling, teal check and
   «անվնաս»; then three jolts in a row and a clock running from eleven to two; the doctor steps in.
9. **long_pointer (about 8 s + 1 s pause).** Two white cards (a fish on a bicycle passing a school desk, pieces
   drifting in like shuffled photographs; a bed with six signs that turn over to show only question marks), then
   the pill «▶ երկար տեսանյութ» (yellow rounded card x 250-830, y 640-760, drawn play triangle, 56 px) and the small
   card «Վեբինար 1 · «Ապուշ ուղեղը»» (30 px).
10. **takeaway (about 7 s).** The bed of frame 0; the fall and the jolt once more, the face after it 'smile'. The
    grid of ten heads small at the top right with its six and a half rings; the three face-up cards small under it
    with the mint band. Screen line in two lines at y 185-340: the first reads Քնելիս «ընկնում» է մարդկանց մեծ
    մասը։ (52 px), the second «Իսկ թե ինչու, դեռ չգիտենք» (64 px, on the highlighter). Loop: after `T.end_card + 0.2` crossfade to the hook title and
    the falling figure.

## Sound plan

12 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | hook | the fall opens above the bed | whoosh |
| 2 | hook | the jerk | thud |
| 3 | common | the counter lands on «60-70%» | ding |
| 4 | what | the limbs of the body outline snap | thud |
| 5 | why | the three cards fan in | swish |
| 6 | tree | push into card 1 | whoosh |
| 7 | tree | the jolt that saves the ancestor | thud |
| 8 | handover | the leg in the small bed kicks | thud |
| 9 | handover | the band «չապացուցված» lands on all three (the honest point of the video) | ding |
| 10-12 | known | coffee, stress, exercise raise the jolt meter | pluck1, pluck2, pluck3 |

The thud is the jolt's own sound here and comes four times on purpose (one jolt in each world); if it reads as too
much in the draft, keep cues 2 and 7 and drop 4 and 8. Nothing on card 2, on the labels, the pill or the takeaway.

## Assets

- **Drawn in the scene file:** the bed, pillow, blanket, the teal slider; the mattress cliff and speed strokes; the
  yellow zigzag; the slope diagram, the sledge, the body outline with its fill, the head in section; the three
  bubbles (fall, flash, bang); the three cards; the night tree, branch, nest, the ancestor and the chimpanzee; the
  control room, monitor, button and cable; the control desk, caps, lamps, keys; the clipboard, its three icons, the
  jolt meter; the minibus window and seats; the fish on a bicycle; the pill.
- **Characters (`manim/characters.py`):** the sleeper (`Person` in pyjamas for the fall, with a falling pose dict
  and a jerk pose dict in the scene file; a `Head` on the pillow in bed); ten `Head`s for the grid (with a bow, grey
  hair and glasses, a beard added in the scene file); the student, the two minibus passengers; the two shift
  workers (`Person`, caps drawn in the scene file); the doctor (suit recoloured white).
- **The brain mascot:** used as "the brain" in card 2 (the control room), redrawn in the paper look in the scene
  file after `render/public/brand/mascot.png`, so its face can change (surprised, then a shrug).
- **No photos, no data files.**
- **OpenMoji (optional, only if a drawing reads worse):** hot beverage `2615`, deciduous tree `1F333`, minibus
  `1F690`. Saved to `hypnic_jerk/assets/openmoji/` with a `credits.json` in the format of
  `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «Քնելիս
  հանկարծ», «արթուն», «քուն», «60-70%», «անցում», «ուղեղաբուն», «հավանաբար», «վարկած 1», «վարկած 2», «վարկած 3»,
  «նկարազարդում», «արթնություն», «չապացուցված», «շատ սուրճ», «սթրես», «ծանր մարզում», «անվնաս», «Վեբինար 1 ·
  «Ապուշ ուղեղը»».

## Questions for Hayk

- **HJ1, «հիպնիկ ցնցում»:** the webinar's term, on screen and in the voice once. Keep, or add «քնի ցնցում» as the
  plain name?
- **HJ2, «երթուղայինում»:** the local scene (dozing in a minibus). Natural, or «մարշրուտկայում», «ավտոբուսում»?
- **HJ3, the order and the verdicts of the three hypotheses:** tree («ամենագեղեցիկը»), dying («Դին Բըրնեթն ինքն էլ
  չի հավատում դրան»), handover («ամենահամեստը»). The book's third was "something else entirely"; I put in its place
  the explanation the clinical literature gives. Agree with that swap?
- **HJ4, «հերթափոխ են հանձնում»** for the handover between the waking and sleeping systems, and **«ազդանշան է
  տալիս»** for "fires". Would you say them differently?
- **HJ5, the tree hypothesis's credit:** the source line names Coolidge & Wynn, 2006, on the strength of secondary
  reports; I could not open the paper. Name it, or only the book?
- **HJ6, «ուղեղի խորքում, ոչ թե կեղևում»:** from a recording study that says "suggests a subcortical origin"; the
  voice says «հուշում են» and the picture has a chip «հավանաբար». Keep the sentence, or cut it (the script is then
  about 1,450 characters)?
- **HJ7, «արժե բժշկի հարցնել»:** fine, or «արժե դիմել բժշկի» as in the sleep paralysis Short?
- **HJ8, the webinar 1 recording:** its YouTube link is not in the repository (needed for the description and the
  "Related video").
- **HJ9, the ancestor in the tree:** an ape-like figure tagged «նկարազարդում» inside a card tagged «վարկած 1». Is
  that enough distance from "this is how it was"?
