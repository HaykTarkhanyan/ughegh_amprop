# Short: the Symphony of Stones in the Garni gorge

Started 29 Dec 2026 (Aik: "The amberd video did great, let's do now one on քարերի սիմֆոնիա u can also pit an image of the place in the hook"). Real photos and 3D studio, scene `render/src/three/StoneSymphony3D.tsx`,
composition `StoneSymphony3D`. The draft is silent: the voice is the usual Gemini one and is made on the laptop.

## Version 2 (1 January 2027)

Aik: "pls iterate on the stone symphony video but take into account the short video science staff". What the findings (`_knowledge/short_videos/what_holds_viewers_2027-01-01.md`, README "Holding people") changed:

- **The stretch after the hook.** Version 1 put the thickness of the lava, a house of 20 floors and the websites with the wrong age between second 6 and 20, where people leave; a first viewer said so too. Now the cause of the cracks stands there.
- **One thing at a time, joined by "but" and "so".** Nobody cut them -> why does stone crack -> why six sides -> but not all have six, count -> how did the crack get so deep -> how come we see the inside -> people were here before. 9 beats and 1:28 instead of 12 and 1:55. Out: the starch at home (a recipe of a week), the websites, the net of other lavas.
- **Something for the viewer to do** stays: the count, and a seven-sided one to find on the spot.
- **A strange fact near the end:** people in Armenia are older than these stones.
- **The first second:** the stones light up one after another and play, before the voice (`lead` 0.8 s). It is called a symphony.
- **The look:** no drawn world. Light on real photographs at night: a lamp, single columns that shine, lava that fills the real valley, cracks as white lines. Orange = hot, white = a crack, yellow = what we look at.
- **Whom would one send it to:** the person one goes to Garni with next, and everybody who was told that somebody had cut them.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,122 characters (1,153 with numbers spelled out): ~78 s of speech, ~1:23 with pauses and the end tail, 2.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Գառնիի «Քարերի սիմֆոնիան» ասես քանոնով են տաշել։ Բայց ոչ ոք չի տաշել. լավան սառել, քար է դարձել ու ճաքել։ Իսկ ճաքն ինչպե՞ս է վեցանկյուն գծում։

**2. shrink.** Մի օր լավան լցրել է այստեղի ձորն ու պնդացել։ Բայց սառչող քարը փոքրանում է, իսկ մակերեսը կպած է ներսի դեռ տաք քարին։ Ազատ փոքրանալ չի կարող, դրա համար էլ ճաքում է՝ ինչպես չորացող ցեխը։

**3. six.** Իսկ ինչո՞ւ վեցանկյուն։ Մակերեսին ճաքերն անկանոն են։ Բայց խորանալիս կամաց-կամաց շտկվում են, ու երեք ճաք հանդիպում են գրեթե հավասար անկյուններով։ Միացրու այդպիսի անկյունները, ու վեցանկյուն է ստացվում։

**4. count.** Բայց քարը քանոն չունի։ Հաշվի՛ր այս մեկի կողմերը։ *[pause 2.5 s]*

**5. answer.** 7 կողմ ունի։ Այս լուսանկարում 20 սյուն հաշվեցինք. 6 կողմ ունի միայն 13-ը։

**6. steps.** Իսկ ինչպե՞ս է ճաքն այսքան խորը հասել։ Քայլերով. քարը մի քիչ սառել է, ճաքը մի քիչ առաջ է գնացել ու կանգնել։ Սյուների վրայի այսպիսի մանր գծերն այդ քայլերի հետքերն են։

**7. river.** Բայց այս ամենը քարի ներսում էր։ Ազատ գետն է բացել. 128 հազար տարում մոտ 60 մետր է փորել՝ տարեկան մոտ կես միլիմետր։ Ձորում կանգնած՝ լավայի ներսն ես տեսնում։

**8. people.** Ու պատկերացրո՛ւ. Հայաստանում մարդիկ ավելի վաղ են ապրել, քան այս քարերն են առաջացել։

**9. closing.** Հաջորդ անգամ Գառնիում վեր նայիր, գտիր 7 կողմանի մեկն ու ցույց տուր կողքինիդ։

<!-- script:end -->

## The picture

| Beat | Picture | Real or made |
|---|---|---|
| hook | column ends from below, they light up and play; a ruler falls off; hot, cold, cracks | photo; light, ruler and lines ours |
| shrink | lava fills the valley up to the old top and gets a skin; its skin from above, cracks; dried mud beside it | photo with lava over it (the heights painted by eye); the skin is computed; photo of mud |
| six | the net straightens with depth, angles in numbers | computed, the angles are measured in the drawn net |
| count, answer | the seven-sided one; 20 columns in the colour of their number | photo, our count (`count_sides.json`) |
| steps | light goes down a real column step by step | photo; nine steps drawn, the real lines are many more |
| river | water goes down through the layer, the valley is left; the overhang with a rider | photos; the cut drawn |
| people | a fire under the columns, two bars | photo and drawing; lengths to scale (330 and 128 thousand) |
| closing | up the wall, then the seven-sided one | photos |

Maps for the light: `tools/non_essential/stone_assets.py` (depth and outlines once from Colab's GPU). The program: `render/src/three/parts/rocklight.tsx`. The notes: `tools/non_essential/stone_notes.py`. Version 1 is in git (4d51488).

## Questions for Aik (draft 2)

- **SY1:** the look, light on real photos instead of drawn blocks: yes?
- **SY2:** the story; anything unclear or too long?
- **SY3:** the stones that play at the beginning: more, less, or fine?
- **SY4:** go for the full size?
