# Short: How two eyes give you depth - script and plan

Draft for Hayk's review, 2026-12-19 (Hayk: two Shorts, "how we perceive depth because of having 2 eyes", and an
experiment with three.js for the animations). Script source: `beats.hy.json`. Facts: `FACTS.md`. Picture: three.js in
Remotion (`render/src/three/`, DECISIONS #71), not Manim. The `visual` field of every beat is the storyboard.

Status: script written, scene built, **narration not recorded** (no TTS key in this session). The draft render runs on
a planned timeline (`tools/plan_timeline.py`) with a silent track; `build_timeline.py` + `sync_short.py` replace it
once the voice exists.

## The idea in one paragraph

Your two eyes see two different pictures: hold up a finger and switch eyes, and it jumps. The eyes are about 6 cm
apart, so each looks from a slightly different place, and the brain turns the difference into distance: the nearer the
object, the bigger the difference. You can fool it with one flat picture per eye (Wheatstone's stereoscope, today 3D
glasses and VR headsets). The extension: far away the two pictures are almost the same, so for Ararat the brain uses
other cues (size, overlap, haze); with one eye the world stays deep, and the second eye adds precision up close, where
the hands work.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,246 characters (1,248 with numbers spelled out): ~86 s of speech, ~1:31 with pauses and the end tail, 3 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Քո երկու աչքերը երկու տարբեր նկար են տեսնում։ Ստուգիր։ Մատդ պահիր դեմքիդ առաջ, փակիր մի աչքդ, հետո՝ մյուսը։ Մատը ֆոնի համեմատ ցատկում է։ *[pause 2 s]*

**2. angle.** Աչքերդ իրարից մոտ 6 սանտիմետր հեռու են, և ամեն մեկն աշխարհին նայում է մի փոքր այլ տեղից։ Ձախ աչքի նկարում մատը մի տեղ է, աջինում՝ մի քիչ կողքի։

**3. brain.** Ուղեղը համեմատում է երկու նկարը և այդ տարբերությունից հաշվում, թե որքան հեռու է մատը։ Մոտ առարկայի վրա աչքերից եկող երկու գծերը մեծ անկյուն են կազմում, հեռուի վրա՝ փոքր։ Մատդ մոտեցրու քթիդ, և ցատկը կմեծանա։

**4. stereo.** Այս հնարքը կարելի է խաբել։ Եթե ամեն աչքին ցույց տաս իր հարթ նկարը, ուղեղը դրանցից խորություն կհավաքի։ Այդպես են աշխատում եռաչափ կինոյի ակնոցներն ու վիրտուալ իրականության սաղավարտները։

**5. far.** Բայց հեռվում այս հնարքը թուլանում է։ Արարատին նայելիս երկու աչքի նկարները գրեթե նույնն են, և ուղեղն այլ նշաններ է օգտագործում՝ չափը, թե ինչն ինչի ետևից է երևում, և մշուշը։

**6. one_eye.** Ուրեմն մի աչքով աշխարհը հա՞րթ է։ Ոչ։ Այդ նույն նշանները մի աչքով էլ են աշխատում, և սենյակը չի դառնում նկարի պես։ Երկրորդ աչքը ճշգրտություն է ավելացնում մոտիկում, այնտեղ, որտեղ ձեռքերդ են աշխատում։

**7. pens.** Ստուգիր։ Մի աչքդ փակիր և փորձիր արագ իրար հպել երկու գրչի ծայրերը։ Ավելի դժվար է, չէ՞։ Հիմա բաց արա երկու աչքդ էլ։ *[pause 1 s]*

**8. takeaway.** Երկու աչքը երկու տեսանկյուն է, և ուղեղդ դրանցից ամեն պահի երրորդ չափումն է հավաքում՝ խորությունը։

<!-- script:end -->

Armenian lint: run on 2026-12-20, 0 errors. Also checked by hand for `-ն` before a
vowel, Armenian punctuation (« », ։, ՝, ՞ on the stressed vowel), digits for numbers and no Latin in the voice.

## Animation plan (three.js)

One scene, `render/src/three/DepthTwoEyes.tsx`; the camera moves between shots. Reworked after Hayk's visual review
(2026-12-20): bigger picture, explicit angle, nothing important in the right sidebar zone.

- **hook**: a stylised head seen from above and in front, a raised finger. A pink line from the left eye and a teal one
  from the right meet at the finger. Two "eye pictures" under the head, each under its own eye as the camera shows it
  (the head faces us, so its left eye is on the screen's right), show the finger jump as the eyes take turns. A closed
  eye's picture is a light grey sheet with a closed-eye mark and `փակ`.
- **angle**: the camera comes closer; a ruler between the eyes (the title says `մոտ 6 սմ`); the lines run down between
  the two pictures.
- **brain**: the right-eye picture shows both fingers at once (`տարբերություն`). On «անկյուն» an arc appears at the
  finger with the true angle in degrees and the distance in cm; on «մոտեցրու» the finger comes in and the angle grows
  from about 15° to about 41°.
- **stereo**: from behind the head: one card per eye, each with the same cube as that eye would see it (its true perspective
  projection), a divider, and the cube the brain builds from them, beyond the cards.
- **far**: from behind the head toward a two-peaked mountain; the lines are almost parallel, `անկյուն ≈ 0°`; cue tags
  `չափ`, `ծածկում`, `մշուշ`; a near and a far tree of the same size.
- **one_eye**: side view; one eye closed, one line to the mug on a table; then both eyes and a soft near-zone glow.
- **pens**: same side view. One eye: the top pen comes down 3.5 cm in front of the bottom one (`օրինակ՝ վրիպում`). On «Հիմա»
  both eyes open and the tips meet (`դիպավ`).
- **takeaway**: back to the first shot; the word `խորություն` rises and fades before the end card.

Layout: `kit3.tsx` (title y 190, source card y 300, picture y 420-1280, captions from y 1300, key items left of
x 940). Colours from the `paper` look: background #FFF7EE, ink #2E2933, pink #EC5A92 (left eye), teal #1E9C8C
(right eye).
