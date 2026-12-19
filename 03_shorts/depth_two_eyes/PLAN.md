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

7 beats, 1,085 characters (1,087 with numbers spelled out): ~75 s of speech, ~1:19 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Քո երկու աչքերը երկու տարբեր նկար են տեսնում։ Ստուգիր։ Մատդ պահիր դեմքիդ առաջ, փակիր մի աչքդ, հետո՝ մյուսը։ Մատը ցատկում է։ *[pause 2 s]*

**2. angle.** Աչքերդ իրարից մոտ 6 սանտիմետր հեռու են, և ամեն մեկն աշխարհին նայում է մի փոքր այլ տեղից։ Ձախ աչքի նկարում մատը մի տեղ է, աջինում՝ մի քիչ կողքի։

**3. brain.** Ուղեղը համեմատում է երկու նկարը և այդ տարբերությունից հաշվում, թե որքան հեռու է մատը։ Որքան մոտ է առարկան, այնքան մեծ է տարբերությունը։ Մատդ մոտեցրու քթիդ, և ցատկը կմեծանա։

**4. stereo.** Այս հնարքը կարելի է խաբել։ Եթե ամեն աչքին ցույց տաս իր հարթ նկարը, ուղեղը դրանցից խորություն կհավաքի։ Այդպես են աշխատում եռաչափ կինոյի ակնոցներն ու վիրտուալ իրականության սաղավարտները։

**5. far.** Բայց հեռվում այս հնարքը թուլանում է։ Արարատին նայելիս երկու աչքի նկարները գրեթե նույնն են, և ուղեղն այլ նշաններ է օգտագործում՝ չափը, թե ինչն ինչի ետևից է երևում, և մշուշը։

**6. one_eye.** Ուրեմն մի աչքով աշխարհը հա՞րթ է։ Ոչ։ Այդ նույն նշանները մի աչքով էլ են աշխատում, և սենյակը չի դառնում նկարի պես։ Երկրորդ աչքը ճշգրտություն է ավելացնում մոտիկում, այնտեղ, որտեղ ձեռքերդ են աշխատում։

**7. takeaway.** Երկու աչքը երկու տեսանկյուն է, և ուղեղդ դրանցից ամեն պահի երրորդ չափումն է հավաքում՝ խորությունը։

<!-- script:end -->

Armenian lint: not run in this session (the lint script lives on Hayk's laptop). Checked by hand for `-ն` before a
vowel, Armenian punctuation (« », ։, ՝, ՞ on the stressed vowel), digits for numbers and no Latin in the voice.

## Animation plan (three.js)

One scene, `render/src/three/DepthTwoEyes.tsx`, camera moves between shots instead of cuts:

- **hook**: top view of a stylised head (sphere, two eye spheres) and a raised finger (capsule). Two view cones, pink
  (left eye) and teal (right eye), meet at the finger. An inset pair of "eye pictures" shows the finger jump as the
  eyes take turns closing. Frame 0 is the thumbnail: title over the top view.
- **angle**: camera swings behind the head; ruler line between the eyes, `մոտ 6 սմ`.
- **brain**: the finger moves toward the face; the angle between the cones grows and the jump in the inset grows.
- **stereo**: two flat cards slide in front of the eyes; a cube appears between them in 3D (tagged «նկարազարդում»).
- **far**: camera pulls back; a two-peaked mountain on the horizon; the cones become almost parallel; cue tags
  `չափ`, `ծածկում`, `մշուշ`.
- **one_eye**: one cone only; the table scene keeps its shading and overlap; then both cones and a near-zone glow.
- **takeaway**: cones merge; end card.

Colours from the `paper` look: background #FFF7EE, ink #2E2933, pink #EC5A92 (left eye), teal #1E9C8C (right eye).
Drawing zone y 170-1180; captions own 1190-1420.
