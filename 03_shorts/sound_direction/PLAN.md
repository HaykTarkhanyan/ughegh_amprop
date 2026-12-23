# Short: how we know where a sound comes from (and why dogs tilt their heads) - script and plan

Written 2026-12-21 for Hayk's review (his ask on 2026-12-21: "how do we know where sound comes from and also regarding
vertical thingy and how dogs tilt their head"). Script source: `beats.hy.json`. No voice yet (no Gemini key in the
session that wrote it): the draft is silent with captions on a planned timeline. Facts and sources: `FACTS.md`.

## The idea in one paragraph

With eyes closed you can point at a snap, even one from above, with only two ears. Left and right come from two
cues: the near ear hears the sound first (the gap is at most about 700 microseconds, and the brain notices 10-20), and
the head throws a sound shadow on the far ear, which works for high, thin sounds; low sounds bend around the head, so
for them the brain leans on timing (Rayleigh's duplex idea, 1907). But a sound straight ahead, straight behind or
straight above reaches both ears at the same time and loudness, so those two cues say nothing there. The answer for
up, down, front and back is the outer ear: its folds reflect part of the sound, boosting some pitches and cutting
others, differently for every direction, and the brain has learned to read your own ears' colouring (a small head
turn helps when it is unsure). The proof: moulds in the outer ear (Hofman et al., 1998) left left-right intact but
scrambled up-down; in a few weeks the brain learned the new ears, and the old ones still worked once the moulds came
out. The extension is the dogs: a 2022 study found that dogs that learn toy names easily tilted their heads in 43% of
trials when the owner named a toy, other dogs in 2%; each dog kept its side, and where the owner stood did not matter.
So it may be about the word's meaning, not the sound's direction, and that is still a hypothesis. Close: every ear
has its own shape, and your brain has learned yours.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,720 characters (1,746 with numbers spelled out): ~120 s of speech, ~2:02 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Փակիր աչքերդ, ու թող ընկերդ մատները չրխկացնի։ Անմիջապես ցույց կտաս, թե որտեղից եկավ ձայնը, նույնիսկ եթե վերևից էր։ Բայց ընդամենը երկու ականջ ունես։ Ինչպե՞ս։

**2. time.** Առաջին հուշումը ժամանակն է։ Եթե ձայնը ձախից է գալիս, ձախ ականջին այն հասնում է մի փոքր ավելի շուտ։ Ուշացումն ամենաշատը մոտ 700 միկրովայրկյան է, իսկ ուղեղը նկատում է նույնիսկ 10-20 միկրովայրկյանի տարբերություն։

**3. level.** Երկրորդ հուշումը ուժգնությունն է։ Գլուխդ ստվեր է գցում հեռու ականջի վրա, ու այնտեղ ձայնն ավելի թույլ է։ Բայց դա աշխատում է միայն զիլ ձայների դեպքում։ Բամբ ձայները շրջանցում են գլուխը, ու այդտեղ ուղեղը հենվում է ժամանակի վրա։

**4. cone.** Բայց կա մի բաց։ Ուղիղ առջևից, ուղիղ հետևից կամ ուղիղ վերևից եկած ձայնը երկու ականջին հասնում է միաժամանակ ու նույն ուժգնությամբ։ Երկու հուշումն էլ այստեղ լռում են։ Ի՞նչն է օգնում։

**5. pinna.** Ականջի խեցին։ Նրա ծալքերից ձայնը մի քիչ արտացոլվում է, ու որոշ հաճախություններ ուժեղանում են, որոշները՝ թուլանում։ Ամեն ուղղությունից եկած ձայնը յուրովի է գունավորվում։ Ուղեղդ սովորել է կարդալ քո ականջների այդ գունավորումը։ Իսկ երբ վստահ չես, գլուխդ մի քիչ շրջում ես։

**6. molds.** Մի փորձում մարդկանց ականջի խեցիների մեջ կաղապարներ դրեցին։ Ձախն ու աջը նրանք լավ էին որոշում, իսկ վերևն ու ներքևը խառնվեցին։ Մի քանի շաբաթում ուղեղը սովորեց նոր ականջները։ Իսկ երբ կաղապարները հանեցին, հին ականջներն էլ անմիջապես աշխատեցին։

**7. dogs.** Իսկ ինչո՞ւ են շները գլուխը թեքում։ Հաստատ հայտնի չէ։ Մի հետազոտությունում տերերը շանը խնդրում էին անունով բերել խաղալիքներից մեկը։ Խաղալիքների անունները հեշտ սովորող շները գլուխը թեքում էին փորձերի 43%-ում, մյուսները՝ ընդամենը 2%-ում։ Ամեն շուն թեքում էր միշտ նույն կողմ՝ ինչ կողմից էլ տերը խոսեր։ Ուրեմն գուցե բանը ձայնի ուղղությունը չէ, այլ բառի իմաստը։ Բայց սա դեռ վարկած է։

**8. takeaway.** Ամեն մարդու ականջն իր ձևն ունի, ու ուղեղդ սովորել է հենց քո ականջները։

<!-- script:end -->

## Picture

All-Manim scene (`03_shorts/manim/scenes/sound_direction.py`, `ALL_MANIM = True`), paper look on the `cool` preset
(physics). Why Manim and not three.js: the explanation is a set of flat diagrams (a head from above, a profile, an ear
with a spectrum card, a dog, two bars), the all-Manim route draws captions, end card and sound itself, and it needs no
Remotion and headless-GL setup; a 3D cone of confusion would be the one place three.js could add something, and a
profile with three sources tells the same thing.

One meaning per colour: teal = timing (the time strip, the marks); pink = loudness (the bars and the "=" of loudness); the pointer arrow and sound waves are ink; yellow =
the outer ear's colouring (the dip on the spectrum card, the mould) and the highlighter. Sound waves are thin ink arcs.

Hayk's layout asks (2026-12-20, as in the recent Shorts): the picture's key parts stay inside x 70-930 (centre line
x 505) for the platforms' sidebar on the right; every source is the repo's `src_pill` card; captions sit 60 px lower
in this scene only (`overlay.CAP_TOP = 1270`; shared default 1210).

## Choices made without Hayk

- Folder name `sound_direction`, composition `SoundDirection` (not on plan_board before).
- One idea (two cues fail for up/down/front/back, the outer ear fixes it, the mould study proves it) and one extension
  (dogs). The barn owl's lopsided ears were left out to keep one idea; they would fit a separate Short.
- Numbers in microseconds, not milliseconds: «700» and «10-20» compare at a glance.
- The dog beat states the study's own finding and calls the explanation a hypothesis, on screen too («վարկած»).
- No local anchor: nothing Armenian serves this idea without forcing it.

## Questions for Hayk (IDs)

- **NS1 Dogs:** answered 2026-12-21: keep it. Hayk: "The only important thig is that its inside short duration maximim, no need to make it short on purpose as long as its within limits" (draft v1 is 2:05).
- **NS2 Voice:** Gemini TTS (about $0.03) or your own recording.
- Armenian lint run at the merge (2026-12-21): two errors fixed (en dashes in «ձախ-աջ», «վեր-վար»), one article form (հուշումն ուժգնությունն); the remaining hints are wording calls for Hayk.

## For draft v2 (found at the merge check, 2026-12-21)

- 40 sound cues; the recipe asks for 8-14 (the other three new Shorts have 13-14): keep only the reveals.
- Beat `level`: the low-sound ripples grow into big circles that cross the caption band (y 1190-1420) and run through the caption words at about 37 s. Keep them above y 1180 or fade them before they get there.

## Animation plan (v3, 3D studio, 2026-12-23)

Aik, 23 Dec: more Shorts in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v2. Scene:
`render/src/three/SoundSide.tsx`, composition `SoundDirection3D`.

Blue = time, pink = loudness, purple = sound. The brain sits in the head with a stopwatch, seen through a round window.

- **hook**: a friend snaps their fingers beside closed eyes; the hero points; from a ladder too. **time**: the click reaches one ear first; 700 against 15 microseconds, true to scale.
- **level**: the sound shadow behind the head: a high zurna is shaded, a low dhol goes round. **vertical**: three friends left, right and above: both clues are silent.
- **pinna**: a big ear, a bird, its sound bounces in the folds; three patterns in the brain's album (`սխեմա`).
- **moulds**: the experiment with moulds in the ears (Hofman et al., 1998), a ring of loudspeakers in a sound-proof room, weeks, new ears learned, the old ones not forgotten.
- **dogs**: two dogs, toys, 43% and 2% (Sommese et al., 2022), `վարկած`. **takeaway**: six people, six pairs of ears.
