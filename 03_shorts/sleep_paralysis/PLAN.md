# Short: Sleep paralysis: awake, eyes open, unable to move - script and plan

Draft for Hayk's review, 2026-12-07. Third of five Shorts from chapter 1 of Dean Burnett's "The Idiot Brain" (webinar
1, «Ապուշ ուղեղը», «Մարմնի կառավարում», slides 41, 43, 44). Script source: `beats.hy.json`. No voice yet. To be drawn
in Manim (DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the
layout. Facts: `FACTS.md` (every claim read in its source; the book's loose points are listed there).

## The idea in one paragraph

You wake up, your eyes are open, you cannot move, and it feels as if someone is in the room. Old Armenian belief
had a name for the visitor, the khipilik, an evil spirit that sits on the sleeper's chest; Henry Fuseli painted the
European one in 1781. It is not a spirit, it is a switch: while you dream the brain turns the muscles off so that
you do not act the dream out, and only the eyes and the breathing stay on. Normally consciousness and the muscles
come back together; sometimes consciousness comes first, and for seconds or minutes you are awake inside a body that
is still switched off. The presence is, on the most accepted account, the unfinished dream leaking into the real
room while a helpless brain looks for danger; Ghevond Alishan already wrote that the khipilik belongs among
illnesses, because the half-asleep person "thinks, dream-mixed" that someone else is pressing on them. The
extension is how common it is: about 8% of people and 28% of students have had it at least once (35 studies), and it
is harmless, with a calm line on when to see a doctor.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,613 characters (1,629 with numbers spelled out): ~112 s of speech, ~1:56 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Արթնանում ես, աչքերդ բաց են, բայց չես կարողանում շարժվել։ Ու թվում է՝ սենյակում ինչ-որ մեկը կա։

**2. khipilik.** Հայկական հին հավատալիքներում նրան խիպիլիկ էին ասում՝ չար ոգի, որը գիշերը նստում է քնածի կրծքին ու չի թողնում շնչի։ Եվրոպայում նույն հյուրին նկարիչ Հենրի Ֆյուզելին այսպես է պատկերել։

**3. switch.** Բայց դա ոգի չէ։ Դա քնի կաթված է, և ամեն ինչ սկսվում է մի անջատիչից։ Երբ երազ ես տեսնում, ուղեղդ անջատում է մկաններդ, որ երազներդ անկողնում չխաղաս։ Շարժվում են միայն աչքերդ, ու շարունակում ես շնչել։

**4. mismatch.** Սովորաբար արթնանալիս գիտակցությունդ ու մկաններդ միասին են միանում։ Բայց երբեմն գիտակցությունն առաջ է ընկնում։ Արդեն արթուն ես, իսկ մկանների անջատիչը դեռ մի քանի վայրկյան, երբեմն էլ մի քանի րոպե անջատված է։ *[pause 1 s]*

**5. presence.** Իսկ ինչ-որ մե՞կը։ Ամենաընդունված բացատրությամբ՝ երազը դեռ չի ավարտվել, ու դրա պատկերները խառնվում են իրական սենյակին։ Անշարժ ու անօգնական մարդու ուղեղը վտանգ է փնտրում, և ստվերը կերպարանք է դառնում։ Ղևոնդ Ալիշանն էլ էր գրում, որ խիպիլիկին պետք է դասել հիվանդությունների շարքը՝ կիսաքուն մարդը «երազախառն կարծում է», թե իրեն ուրիշն է ճնշում։

**6. numbers.** Դա հազվադեպ չէ։ 35 հետազոտության ամփոփումով՝ կյանքում գոնե մեկ անգամ դա զգացել է մարդկանց շուրջ 8 տոկոսը, իսկ ուսանողների 28 տոկոսը, այսինքն՝ ամեն չորրորդից ավելին։ Հնարավոր պատճառը քնի պակասն ու խառը ռեժիմն են։

**7. doctor.** Քնի կաթվածը վտանգավոր չէ ու ինքն իրեն անցնում է։ Օգնում են կանոնավոր քունը և մեջքի վրա չքնելը։ Իսկ եթե հաճախ է կրկնվում, ու սկսել ես վախենալ քնելուց, արժե դիմել բժշկի։

**8. long_pointer.** Իսկ ինչու են դելֆինները քնում ուղեղի միայն կեսով և ինչպես է քնում մեդուզան, որն ուղեղ չունի, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**9. takeaway.** Եթե մի գիշեր արթնանաս ու չկարողանաս շարժվել, հիշիր՝ խիպիլիկ չկա։ Կա երազ, որը մի քիչ ուշ է անջատվում։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints. `python tools/validate_episode.py sleep_paralysis --stage script`: OK.

## Facts (checked)

Full sheet with quotes, confidence, the book's corrections and retellings to avoid: `FACTS.md`. In short:

- **What it is** (voluntary movement inhibited, "ocular and respiratory movements are intact", clear awareness;
  "a perseveration of REM activity into normal sleep transitions") **and how common** (35 studies, 36,533 people:
  "7.6% of the general population, 28.3% of students ... experienced at least one episode"): Sharpless & Barber,
  Sleep Medicine Reviews, 2011, https://pmc.ncbi.nlm.nih.gov/articles/PMC3156892/ (read in full).
- **The muscle switch of dreaming sleep:** Brooks & Peever, Journal of Neuroscience, 2012,
  https://pubmed.ncbi.nlm.nih.gov/22815493/ ("During REM sleep ... the skeletal motor system is paradoxically forced
  into a state of muscle paralysis").
- **The khipilik and Alishan's remark:** Հ. Գալստյան, «Խիպիլիկը որպես մղձավանջի դև», Շիրակի հայագիտական
  հետազոտությունների կենտրոն, «Գիտական աշխատություններ», 2021, № 3, https://doi.org/10.52971/18294316-2021.3-188
  (read in full: «... մղձավանջը, որ քնի մեջ մարդկանց կրծքերը ճնշում և շնչահեղձություն էր պատճառում»).
- **The painting:** Henry Fuseli, "The Nightmare", 1781, Detroit Institute of Arts,
  https://dia.org/collection/nightmare-45573
- **Advice and the doctor line:** NHS, "Sleep paralysis", reviewed 9 September 2026,
  https://www.nhs.uk/conditions/sleep-paralysis/ ("do not sleep on your back"; see a GP if you often have it and
  feel "very anxious or scared to go to sleep").
- **Medium-confidence rows used:** why the presence appears (Cheyne et al., 1999,
  https://pubmed.ncbi.nlm.nih.gov/10487786/ : "conjectured to originate in a hypervigilant state"; the voice says
  «ամենաընդունված բացատրությամբ»); the purpose of the switch ("so that you do not act out your dreams", inferred);
  the duration (NHS: "up to several minutes"); the students' reason (Sharpless & Barber: "it is possible that ...
  regular sleep disturbances"); Alishan quoted through Galstyan; the imp's look (one region's description).
- **Left out:** sleepwalking (the book's account is outdated, see `FACTS.md`), psychiatric patients' 31.9%, alien
  abductions, the medieval Armenian medical description of the khipilik. All in `FACTS.md`.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-940: the **night card**, an ink-filled
rounded card at x 70-1010 that is the bedroom (bed along the bottom at y 720-900, window with a moon at the top
right, a chair with clothes at the right wall). Bottom strip y 960-1170: the heartbeat line, later the small bed
under the timeline, the students.

**Colours (one meaning each).** Yellow = awake, conscious (the lamp in the head, the consciousness track) and the
highlighter. Teal = muscles on (the body outline, the muscles track, the eyelids and chest that stay on). Grey =
muscles off (the body, the padlocks, the track). Pink = fear and the presence (the eyes of the shadow, the mist, the
heartbeat, the hatched band of the paralysis, the students' bar). Ink card = night; the cream-white morning card of
the doctor beat is the one change of light.

**The place and the people.** One bedroom and one sleeper carry the whole video. The sleeper is a `Head` (150 px)
on a pillow, turned to the viewer, with a body shape under the blanket and two arms on top (drawn in the scene
file); the eyes are the acting part: closed arcs, open discs with pupils that dart, eyelids that ripple. The imp
(the khipilik) is our own drawing: short, shaggy, in a pointed woolly cap, about 200 px, tagged «նկարազարդում».
The one photograph is Fuseli's painting. No brain character here beyond a small pink brain icon in the head that
flips the switch: the mascot would break the night mood (it is back in the end card).

**Camera.** Three changes of scale: the push onto the imp that match-cuts to the painting (khipilik, whoosh), the
card flip back to the bedroom (switch, swish, not a camera move), the drop from the timeline into the bedroom
(presence, whoosh). The showcase is deliberately flat and still: two tracks and a playhead.

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption
band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim
the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its
floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest. The frame scales in
the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 7 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Արթուն ես» (ink, 84 px) and
   «բայց չես շարժվում» (ink on a yellow highlighter bar, 76 px). Tag «նկարազարդում» at y 352. The night card: the
   sleeper with wide open eyes, the tall shadow with two pink dots by the chair. The lamp icon lights in the head on
   «Արթնանում ես»; pupils dart on «աչքերդ բաց են»; three grey padlocks (arm, chest, leg) on «չես կարողանում
   շարժվել»; the shadow grows 60 px and blinks on «ինչ-որ մեկը կա»; the pink heartbeat line in the strip speeds up.
2. **khipilik (about 12 s).** The shadow hops onto the chest and becomes the imp, label «խիպիլիկ» (48 px, white on
   ink); the blanket dents, four pressure strokes; the breath cloud shrinks. Source line «Հ. Գալստյան, 2021 · Հենրի
   Ֆյուզելի, «Մղձավանջ», 1781». Push-in on the imp (whoosh) and match cut to the painting in a thin ink frame
   (x 110-970, y 420-900, cropped to the sleeper and the incubus, the incubus where the imp sat); caption card
   «Հենրի Ֆյուզելի, «Մղձավանջ», 1781 · նկար» (28 px) under the frame; a slow push toward the incubus.
3. **switch (about 14 s).** The painting flips over (swish) to the bedroom at 85% ink; the imp a dashed outline
   with a cross mark, fading. Screen term «քնի կաթված» (72 px) at y 200-300. The wall switch (plate 150 x 230,
   label «մկաններ», a teal dot for on, a grey dot for off); the body outline teal. The dream bubble (x 150-640,
   y 430-680): the sleeper running after a football. The brain icon's arm flips the rocker down, thud: the body
   turns grey from the shoulders down, the hand slides off the blanket. A dashed ghost kicks the ball in bed and is
   crossed out. Eyelids ripple (teal highlight), the chest rises and falls (teal band). Source line «Brooks &
   Peever, 2012».
4. **mismatch (about 14 s + 1 s pause). The showcase.** The bedroom shrinks into the strip (bed at y 990-1160).
   Two tracks: «գիտակցություն» (x 110-970, y 500-580, lamp icon) and «մկաններ» (y 680-760, switch icon), both grey;
   the dashed line «արթնացում» at x 520. Pass 1: at the line both light at once (yellow, teal), check mark, the
   sleeper sits up and stretches. Wipe back (swish). Pass 2: only the top track lights; a pink hatched band where
   yellow runs over grey, a bracket and the label «քնի կաթված» (44 px), **chime**; the sleeper below: eyes open,
   lamp lit, body grey, padlocks. The stopwatch chip: «վայրկյաններ», then the band stretches from 120 to 330 px and
   the chip reads «րոպեներ». In the pause the bottom track turns teal and the padlocks pop open. Source line
   «Sharpless & Barber, 2011 · NHS». The viewer's task in the pause: see the gap between the two tracks close.
5. **presence (about 23 s).** Drop into the bedroom (whoosh). The dream bubble tears open; pink mist over the chair
   and the curtain; a pink radar sweep stops on the chair; the chair's shadow rises into the figure of frame 0; the
   heartbeat jumps. Source line «Cheyne et al., 1999 · Ղ. Ալիշան, «Հայոց հին հավատքը»». The old book (x 90-560,
   y 420-640) with the ribbon «Ղևոնդ Ալիշան»; chip «հիվանդություն, ոչ թե ոգի» (36 px); the quotation chip
   «երազախառն կարծում է» (44 px, in « ») lifts off the page; the figure dissolves into a chair, a coat and mist.
6. **numbers (about 15 s).** The night card shrinks to the top left (x 70-360, y 400-570). Bar chart on cream:
   baseline y 900, ticks 0, 10, 20, 30% at the left, 15 px per percent. Teal bar x 250-430, 114 px, «7,6%» on top,
   «բոլորը» under it; pink bar x 610-790, 425 px, «28,3%» on top, ding, «ուսանողներ» under it; note «կյանքում գոնե
   մեկ անգամ» (30 px) under the chart. Source line «Sharpless & Barber, 2011 · 35 հետազոտություն, 36 533 մարդ».
   Four student heads (90 px) in the strip, one with a pink ring and a sliver of a ring on the second. A desk, a
   lamp, a laptop, a wall clock spinning from eleven to four; three bed icons at different hours on a week strip.
7. **doctor (about 12 s).** The morning card (cream-white, a yellow sun in the window): teal check on the headboard,
   the switch flips up by itself, the body teal. Two cards under the room: «կանոնավոր քուն» (clock and three
   calendar leaves) and «ոչ մեջքի վրա» (the small sleeper rolls onto the side). Source line «NHS, 2026». The doctor
   (`Person` in a white coat, stethoscope) sits on the chair where the shadow stood.
8. **long_pointer (about 8 s + 1 s pause).** Two white cards (the dolphin whose brain halves take turns to sleep, a
   small «զզզ»; the jellyfish with «զզզ» and an empty dashed outline where a brain would be), then the pill
   «▶ երկար տեսանյութ» (yellow rounded card x 250-830, y 640-760, drawn play triangle, 56 px) and the small card
   «Վեբինար 1 · «Ապուշ ուղեղը»» (30 px).
9. **takeaway (about 7 s).** The night bedroom of frame 0. The shadow thins into the dashed imp, gets a cross mark,
   fades to a chair with a coat. The dream bubble shows once more and closes into the head; the wall switch flips
   up, ding; the body turns teal, the padlocks drop, the sleeper turns onto the side. Screen line in two lines at
   y 185-340: «Խիպիլիկ չկա։» (72 px) and «Կա երազ, որը մի քիչ ուշ է անջատվում» (56 px, on the highlighter). Loop:
   after `T.end_card + 0.2` crossfade to frame 0.

## Sound plan

8 cues, reveals only (levels are set in `render/src/series/sfx.tsx`); a quiet video suits the subject:

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | khipilik | push onto the imp, match cut to the painting | whoosh |
| 2 | switch | the painting flips over to the bedroom | swish |
| 3 | switch | the rocker goes down, the body turns grey | thud |
| 4 | mismatch | the tracks wipe back for the second pass | swish |
| 5 | mismatch | the pink band between the tracks appears («քնի կաթված»), into the pause | chime |
| 6 | presence | drop from the timeline into the bedroom | whoosh |
| 7 | numbers | «28,3%» lands | ding |
| 8 | takeaway | the switch flips back on | ding |

Nothing on the hook (silence and the heartbeat line do the work), on the imp's hop, the mist, the labels, the pill.

## Images

- **Henry Fuseli, "The Nightmare" (1781).** Commons: `File:John Henry Fuseli - The Nightmare.JPG`
  (https://commons.wikimedia.org/wiki/File:John_Henry_Fuseli_-_The_Nightmare.JPG , 3013 x 2442 px, public domain).
  Fetch with `python tools/fetch_commons.py get "File:John Henry Fuseli - The Nightmare.JPG" sleep_paralysis/assets
  --name nightmare_fuseli` so the credit lands in `sleep_paralysis/assets/credits.json`; the webinar already has a
  copy at `01_idiot_brain/slides/webinar01/images/nightmare_fuseli.jpg`. Shown cropped to the two figures, in a thin
  ink frame, with the caption card «Հենրի Ֆյուզելի, «Մղձավանջ», 1781 · նկար» (the tag for a painting, as the Script
  rules ask).

## Assets

- **Drawn in the scene file:** the bedroom (bed, pillow, blanket body, window, moon, chair with clothes, curtain,
  bedside lamp); open eyes with pupils and eyelids for the `Head`; padlocks; the shadow figure and the imp in its
  pointed cap; the heartbeat line; the wall switch; the dream bubble with the footballer; the two tracks, playhead,
  hatched band, stopwatch chip; the pink mist and radar sweep; the old book with a ribbon; the bar chart; the
  morning cards; the dolphin and the jellyfish; the pill.
- **Characters (`manim/characters.py`):** `Head` for the sleeper (a helper in the scene file adds open eyes with
  pupils and closed lids) and for the four students; `Person` for the footballer in the dream bubble, the sleeper
  sitting up after pass 1, and the doctor (suit recoloured white, a stethoscope drawn).
- **The brain mascot:** not used as a character in this Short (only a small pink brain icon in the head that flips
  the switch). The subject is a night fright; the cheerful mascot stays for the end card.
- **Photo:** the Fuseli painting (see Images).
- **OpenMoji (optional, only if a drawing reads worse):** dolphin `1F42C`, jellyfish `1FABC`, locked `1F512`. Saved
  to `sleep_paralysis/assets/openmoji/` with a `credits.json` in the format of `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «Արթուն
  ես», «բայց չես շարժվում», «նկարազարդում», «խիպիլիկ» (as a label), «Հենրի Ֆյուզելի, «Մղձավանջ», 1781 · նկար»,
  «մկաններ», «գիտակցություն», «արթնացում», «վայրկյաններ», «րոպեներ», «Ղևոնդ Ալիշան», «հիվանդություն, ոչ թե ոգի»,
  «7,6%», «28,3%», «բոլորը», «ուսանողներ», «կյանքում գոնե մեկ անգամ», «կանոնավոր քուն», «ոչ մեջքի վրա», «զզզ»,
  «Վեբինար 1 · «Ապուշ ուղեղը»».

## Questions for Hayk

- **SP1, the spirit's name:** the article's headword is «խիպիլիկ»; its variants are «խպլիկ» and «խիփիլիկ» (and
  «գաբուս» in Karin and Bulanykh). Which form do you want in the voice and on screen? Did you know the word, and
  will viewers?
- **SP2, «քնի կաթված»:** the webinar's term for sleep paralysis, on screen and in the voice. Keep?
- **SP3, the Alishan sentence:** «Ղևոնդ Ալիշանն էլ էր գրում, որ խիպիլիկին պետք է դասել հիվանդությունների շարքը՝
  կիսաքուն մարդը «երազախառն կարծում է», թե իրեն ուրիշն է ճնշում։» It is quoted through Galstyan's article (which
  cites the 2002 Yerevan edition of «Հայոց հին հավատքը կամ հեթանոսական կրոնը», pp. 119-120); I could not open
  Alishan's book or confirm the year of the original, so the voice gives no date. Keep the sentence, and can you
  check the page?
- **SP4, «նույն հյուրին» for Fuseli's incubus:** "the same visitor". Natural, or «նույն ոգուն», «նույն դևին»?
- **SP5, «խառը ռեժիմ»** for an irregular sleep schedule (the webinar notes say «անկանոն ռեժիմ»). Which one?
- **SP6, the doctor line:** «Իսկ եթե հաճախ է կրկնվում, ու սկսել ես վախենալ քնելուց, արժե դիմել բժշկի։» Gentle
  enough? The NHS wording behind it is about being "very anxious or scared to go to sleep".
- **SP7, «ամեն չորրորդից ավելին»** for 28.3%: fine, or just «ամեն չորրորդը» as on the webinar slide?
- **SP8, how frightening the picture may be:** a shadow with two pink dots, an imp in a woolly cap, Fuseli's
  painting for about 5 s. All drawn mildly. Is the painting acceptable for a general audience on the channel?
- **SP9, the webinar 1 recording:** its YouTube link is not in the repository (needed for the description and the
  "Related video").
