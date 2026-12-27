# Short: how a needle in a groove turns into music - script and plan

First silent draft for Aik's review, 2026-12-26 (idea N11 of the plan board, picked by Aik the same day). Script source: `beats.hy.json`.
Facts: `FACTS.md`. Drawn in the 3D studio (DECISIONS #77, #87): `render/src/three/VinylPlayer3D.tsx` with the parts in
`render/src/three/parts/vinyl.tsx`, composition `VinylPlayer3D` of `render/src/studio_index.tsx`.

## The idea in one paragraph

Turn the volume to zero and the song is still there, thin and quiet, at the needle itself. Who is singing? We go into the groove: its bends are the song,
frozen in plastic. The needle only follows them and shakes. A gramophone passes that shake to a membrane, a player of today to a magnet, a wire and a
speaker, but the shape stays the same all the way to the ear.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,657 characters (1,675 with numbers spelled out): ~115 s of speech, ~1:57 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Նվագարկիչի ձայնը լրիվ անջատիր ու ականջդ մոտեցրու ասեղին։ Երգը բարակ, հազիվ լսելի, բայց հնչում է։ Ո՞վ է այնտեղ երգում։

**2. groove.** Մոտիկից նայիր ձայնապնակին։ Վրան մի երկար ակոս կա, որը դրսի եզրից պտտվելով գնում է դեպի կենտրոն։ Մազի հաստություն ունի։ Եթե ուղղես, մի երեսից մոտ 440 մետր կստացվի՝ գրեթե մի ամբողջ Հյուսիսային պողոտա։

**3. wave.** Հիմա մտնենք ակոսի մեջ։ Այն ուղիղ չէ, ոլորվում է։ Այդ ոլորանները հենց երգն են. ձայնագրելիս սուր կտրիչը ճոճվել է երգի հետ ու իր շարժումը փորել է ակոսի մեջ։ Հաստ ձայնը երկար ոլորան է թողնում, բարակը՝ մանր ու խիտ։

**4. needle.** Ասեղի ծայրին փոքրիկ ադամանդ է։ Ձայնապնակը պտտվում է, իսկ ադամանդը գնում է ակոսով ու ամեն ոլորանի վրա ցնցվում։ Հենց այնպես, ինչպես ժամանակին կտրիչը։ Այդ ցնցումից օդն էլ է մի քիչ ճոճվում. ահա թե ինչու էր երգը լսվում անջատած ձայնով։

**5. horn.** Հին գրամոֆոնը հոսանքի կարիք էլ չուներ։ Ասեղը ճոճում էր մի բարակ թաղանթ, իսկ մեծ փողը դրա ձայնն ուժեղացնում էր։

**6. magnet.** Այսօր ասեղի մյուս ծայրին փոքրիկ մագնիս կա, իսկ կողքերին՝ լարի կոճեր։ Մագնիսը ճոճվում է, ու լարի մեջ հոսանք է ծնվում։ Շատ թույլ, ընդամենը մի քանի հազարերորդ վոլտ, բայց երգի նույն ոլորաններով։

**7. speaker.** Ուժեղացուցիչն այդ հոսանքը մեծացնում է ու ուղարկում բարձրախոս։ Այնտեղ ամեն ինչ հակառակ է. հոսանքն է ճոճում կոճը, կոճը՝ թաղանթը, թաղանթը՝ օդը։ Ու ակոսի ոլորանը հասնում է ականջիդ։

**8. stereo.** Բայց մի ասեղն ինչպե՞ս է երկու բարձրախոսի տարբեր ձայներ տալիս։ Ակոսը երկու թեք պատ ունի, ու ամեն պատն իր ոլորաններն ունի։ Ներսի պատը ձախ բարձրախոսի համար է, դրսինը՝ աջի։ Ամեն մեկը ադամանդն իր կողմն է հրում, ու երկու ձայնն իրար չեն խառնվում։

**9. dust.** Իսկ հին ձայնապնակի չխկչխկո՞ցը։ Ակոսի մեջ փոշի է նստել։ Ասեղը չգիտի, որն է երգ, որը՝ փոշի. ինչ հանդիպի, այն էլ նվագում է։

**10. closing.** Ուրեմն ո՞վ էր երգում։ Երգում է ակոսը, ասեղն ուղղակի քայլում է վրայով։

<!-- script:end -->

## The pictures

One function, `song`, is the bends of the groove, the swing of the needle, the current in the wire and the push of the speaker's cone, so they cannot disagree. The needle rests on both
walls (`rest`), so in the stereo beat a wavy left wall alone already pushes it along that wall's own slant.
Colours: violet = sound, orange = current, teal = the left wall and speaker, pink = the right ones.
Directions checked against the real thing: the record turns clockwise seen from above, the needle goes from the rim to the middle, the arm stands at the back right; seen along the groove
towards the arm the middle of the record is on the left, so the left wall is the inner one and carries the left channel.

1. **hook**: a player with its volume at 0, an ear at the needle; into the needle on the question.
2. **groove**: one line from the rim to the middle; a hair beside the groove; 440 m of groove along a model of Northern Avenue, to scale.
3. **wave**: inside the groove; the cutter swings with a singer's voice; low and high side by side.
4. **needle**: the diamond rides the bends, then the air around it shakes a little.
5. **horn**: a gramophone: needle, membrane, horn.
6. **magnet**: the needle's rod from above, magnet and coils at its other end, the current wave.
7. **speaker**: amplifier, a loudspeaker cut open, a listener.
8. **stereo**: each wall alone, then both.
9. **dust**: every grain is a jump, a "tick" and a spike on the line of the sound.
10. **closing**: the groove glows; the first picture returns for the loop.

Not to scale, on purpose: the hits of the dust, the size of the bends (far larger than real ones beside the width of the groove), the swing of the cone.
There is no music in it: only the project's own short sounds. The silent draft has its sound raised by 12 dB, the project keeps the usual levels.

## Not done yet

- The voice. The times are planned (`plan_timeline.py`), so all word-by-word cues will move with the real recording by themselves.
- The Armenian lint was not run (its tool is not in the repo), so the text needs a native read.
- No cover (DECISIONS #85), no entry in `plan_board.json` or `episodes.json`.

## Questions for Aik

- **VP1:** «ձայնապնակ» for the record, or «սկավառակ» or «պլաստինկա»?
- **VP2:** who reads it: you or the usual voice?
- **VP3:** no music plays in it now. Keep it so, or add a short melody made by us for the hook, thin like at the needle?
