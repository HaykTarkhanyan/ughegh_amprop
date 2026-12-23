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

## Animation plan (v3, 3D studio, 2026-12-23)

Aik, 23 Dec: redo this one, `plane_ears` and `two_cubes` in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json`
still describe v2. Scene: `render/src/three/TwoEyes.tsx`, composition `TwoEyes3D`.

The idea of the picture: **the two pictures are really rendered**, by a camera inside each eye of the figure (`parts/peep.tsx`). So the finger jumps by the true amount,
and Ararat really looks the same to both eyes. Pink = left eye, blue = right eye, orange = the difference between them.

- **hook**: a face with a finger in front of it, the two lines of sight, both eye pictures. Then the finger goes up, one eye shuts, and the viewer looks out of the eyes
  themselves: the finger jumps along the bookshelf, three times more in the pause.
- **angle**: a ruler (true to scale) between the pupils, `մոտ 6 սմ`; the two lines from above, the camera goes round behind the head, the two pictures.
- **brain**: the mascot slides the pictures on each other: the gap (`տարբերություն`), `մոտ 14 սմ`. From above: the angle at the finger (24°), at a friend's face (5°),
  at the finger near the nose (50°).
- **stereo**: two flat cards with Wheatstone's trick (each is the true drawing for that eye), they turn once to show they are flat, slide together, a solid cube comes out.
  A cinema with pink and blue glasses, a fish swims out of the screen; a headset.
- **far**: Ararat from a hill, two parallel lines, `մոտ 0°`; the two pictures with `≈`; then two yellow trees of the same size (`չափ`), a house behind a tree (`ծածկում`), haze.
- **one_eye**: on «հա՞րթ է» the whole room folds flat into a picture frame, on «Ոչ» it springs back; the second eye opens and the hand puts a block on a tower.
- **pens**: two misses with one eye (`օրինակ՝ վրիպում`), one touch with two (`դիպավ`).
- **takeaway**: two flat pictures become one that grows out of its frame.
