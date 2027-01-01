# Short: the Symphony of Stones in the Garni gorge

Started 29 Dec 2026 (Aik: "The amberd video did great, let's do now one on քարերի սիմֆոնիա u can also pit an image of the place in the hook"). Real photos and 3D studio, scene `render/src/three/StoneSymphony3D.tsx`,
composition `StoneSymphony3D`. The draft is silent: the voice is the usual Gemini one and is made on the laptop.

## Version 3 (1 January 2027): the story of a monument

Aik on version 2: "this is kind of for Armenian audience in this case, and for a good hook you need to open it with like, here is the Stone Symphony, which is located at here. How the hell does this happen, and so on. So not like that, instead of just an explainer on how that happens, more like this is a monument that we know quite well and this is a story about it. Kind of like with the Aragat's Ambert story."

- **The model is `amberd_road`:** this place, you know it; this strange thing is there; what is behind it; when you go there, do this. In order of time: people were here, lava came down from the Geghama mountains, it cracked, the river uncovered the columns, the temple stands on the same kind of rock, in the 2000s people sawed them off for 250 to 300 drams a stone, others raised the alarm.
- **The turn:** "nobody cut them" comes back as "but sawn off they were".
- **The first picture** is the place as everybody has walked through it, by day; then a flight over the real land (measured heights) to two pins, the temple and the stones; then the stones from below, which light up and play.
- **Kept from version 2:** light on real photographs, the count, no drawn world. Out: the fine lines as a beat of their own, the angles, the bars.
- **Whom would one send it to:** the person one goes to Garni with next, and everybody who has been there and never heard about the saws.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,113 characters (1,183 with numbers spelled out): ~79 s of speech, ~1:24 with pauses and the end tail, 2.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Սա «Քարերի սիմֆոնիան» է՝ Գառնիի ձորում, տաճարից մի քիչ ներքև։ Սյուները կախված են գլխիդ վերևում, ասես մեկը քանոնով տաշել է։ Բայց ոչ ոք չի տաշել։ Բա ո՞նց է եղել։

**2. lava.** Մոտ 128 հազար տարի առաջ, երբ Հայաստանում արդեն մարդիկ էին ապրում, Գեղամա լեռներից լավա իջավ ու լցրեց այստեղի հին ձորը։

**3. crack.** Լավան սառեց ու պնդացավ։ Բայց քարը շարունակեց սառել ու փոքրանալ, մինչև ճաքեց՝ ինչպես չորացող ցեխը։ Ճաքերը գնացին քարի խորքը, ու որքան խորը, այնքան կանոնավոր։ Այդպես էլ ստացվեցին այս սյուները։

**4. count.** Ասում են՝ վեցանկյուն են։ Բայց հաշվի՛ր այս մեկի կողմերը։ *[pause 2.5 s]*

**5. answer.** 7 կողմ ունի։ Վեցանկյունը շատ է, բայց կան նաև 5 ու 7 կողմանիներ։

**6. river.** Բայց այդ ամենը թաքնված էր քարի մեջ։ Ազատ գետը կամաց-կամաց կտրեց լավան՝ մոտ 60 մետր, տարեկան միջինը կես միլիմետր, ու սյուները բացվեցին։

**7. temple.** Գառնիի տաճարն էլ նույնպիսի սյուներից կազմված ժայռի վրա է։

**8. saw.** Ասացի՝ ոչ ոք չի տաշել։ Բայց սղոցել՝ սղոցել են։ 2000-ականներին այս սյուներն էլեկտրական սղոցով կտրում ու վաճառում էին՝ մի քարը 250-300 դրամով։ Լրագրողներն ու բնապահպանները տարիներով ահազանգեցին, ու 2008-ին այն պաշտպանվող հուշարձան դարձավ։

**9. closing.** Հաջորդ անգամ Գառնիում վեր նայիր, գտիր 7 կողմանի մեկն ու ցույց տուր կողքինիդ։ Մենակ սղոց մի՛ տար հետդ։

<!-- script:end -->

## The picture

| Beat | Picture | Real or made |
|---|---|---|
| hook | the road under the overhang; the land from Yerevan to the gorge, two pins; column ends light up and play, a ruler falls off, white cracks | photos; relief from measured heights; light ours |
| lava | people at a fire, a glow behind the hills; lava runs down the Azat valley on the relief; the real valley fills up | fire drawn; path by hand along the valley; photo with lava over it, heights painted by eye |
| crack | the skin from above, arrows, cracks; mud beside it; down a real column step by step; the net gets more regular; the real stones in their outlines | computed; photos |
| count, answer | the seven-sided one; 20 columns in the colour of their number | photo, our count |
| river | the lights go out, the skin closes; water goes down through the layer; the real valley by day | photo; the cut drawn |
| temple | the temple, then the rock under it | photo |
| saw | the stones play again; a saw cuts five out, black holes stay; many small lights; 2008, 2010, 2012 | photo; saw and holes drawn |
| closing | up the wall, the seven-sided one; the saw comes back and leaves again | photos |

Maps for the light: `tools/non_essential/stone_assets.py` (depth and outlines once from Colab's GPU). The program: `render/src/three/parts/rocklight.tsx`. The notes: `tools/non_essential/stone_notes.py`. Version 1 is in git (4d51488).

## Questions for Aik (draft 3)

- **SY1:** the look, light on real photos: yes?
- **SY2:** the story now; anything unclear or too long?
- **SY3:** the stones that play: more, less, or fine?
- **SY4:** the last line with the saw: funny or not?
- **SY5:** go for the full size?
