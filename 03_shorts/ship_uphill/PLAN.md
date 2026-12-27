# How does a ship climb a hill? (ship_uphill)

Aik, 2026-12-27, on the plan of three ideas: "Do #3 do nice work". Idea 3: "How a ship climbs a hill: the best reveal, with the most 3D work and no real Armenian link."

**One idea:** water runs down by itself, and that lifts the ship. **One extension:** a floating boat pushes out its own weight in water, so two tubs on a wheel always balance and almost no water is spent.

## Script

<!-- script:start -->

12 beats, 1,604 characters (1,677 with numbers spelled out): ~113 s of speech, ~1:57 with pauses and the end tail, 1 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Այս նավը սար է բարձրանում։ Բայց ջուրը վերև չի հոսում։ Բա նավն ինչպե՞ս է վերև գնում։

**2. stairs.** Աստիճաններով։ Արի սարը կտրենք ու ներսը նայենք։ Ամեն աստիճանը ջրով լի մի մեծ ավազան է, երկու ծայրին՝ դարպասներ։ Սա շլյուզ է, կամ պարզապես ջրի աստիճան։

**3. chamber.** Նավը մտնում է ներքևի ավազանը, ու հետևի դարպասը փակվում է։ Հետո հատակի տակ մի խողովակ է բացվում, ու վերևի ջուրը գալիս լցվում է այստեղ։ Ջուրը բարձրանում է, նավն էլ՝ հետը։ Երբ երկու կողմում ջուրը հավասարվում է, առջևի դարպասը բացվում է։

**4. nopump.** Տեսա՞ր, ոչ մի պոմպ չկա։ Ջուրն ինքն իրեն ներքև է գնում, ու հենց դրանից նավը բարձրանում է։

**5. panama.** Պանամայի ջրանցքում այսպիսի 3 աստիճան կա իրար հետևից։ Հսկա նավը բարձրանում է 26 մետր, լողում լճի վրայով, ու մյուս կողմում նույն ձևով իջնում։

**6. cost.** Բայց ամեն նավի համար լիճը ջուր է տալիս։ Մոտ 200 միլիոն լիտր քաղցրահամ ջուր, 80 օլիմպիական լողավազան։ Ու այդ ջուրը վերջում ծովն է գնում։

**7. wheel.** Իսկ կարելի՞ է գրեթե առանց ջուր ծախսելու։ Շոտլանդիայում 2002-ին մի հսկա անիվ բացեցին։ Երկու ծայրին ջրով լի տաշտեր են։ Նավակը լողալով մտնում է մեկի մեջ, ու անիվը նրան վերև է տանում։

**8. riddle.** Հիմա մի հարց։ Մի տաշտում միայն ջուր է, մյուսում՝ ջուր ու մի նավակ։ Քո կարծիքով ո՞րն է ավելի ծանր։ *[pause 1 s]*

**9. balance.** Ոչ մեկը։ Երբ նավակը մտնում է ջուրը, ջրի մի մասը դուրս է գալիս։ Ու դուրս է գալիս ճիշտ այնքան, որքան կշռում է նավակը։ 10 տոննա նավակ, 10 տոննա ջուր։ Դրա համար կշեռքը տեղից չի շարժվում։

**10. turn.** Երկու կողմը հավասար է, ու անիվը շատ հեշտ է պտտվում։ Կես պտույտին 8 թեյնիկ եռացնելու չափ հոսանք է պետք։ Ու նավակն արդեն 24 մետր վերև է։

**11. sevan.** Իսկ նավով Սևան կհասնե՞նք։ Լիճը ծովից 1900 մետր բարձր է։ Իրար վրա մոտ 73 Պանամա կպահանջվի։ Մարշրուտկայով ավելի արագ է։

**12. closing.** Նավը սար չի մագլցում։ Այն պարզապես լողում է, իսկ գործը ջուրն է անում։

<!-- script:end -->

## Pictures

Every level, gate and ship position in the locks comes from one number (`climbAt` in `parts/canal.tsx`): while one basin fills, the next one empties by the same amount, so water, gates
and ship cannot contradict each other. The wheel has one number too (how far it has turned); its tubs always hang level.
**Colours:** red = what is lifted, blue = water, yellow = gates and valves, green = the hill, pale stone = what is built.

| Beat | Picture |
|---|---|
| hook | A cargo ship slides up a green slope, tilted, as if it climbed. |
| stairs | The slope sinks away, the ship drops level into a basin: the hill is a staircase of water. 1, 2, 3. |
| chamber | One basin, close: the ship sails in, the gate rolls shut, the valve turns, water runs through the pipe, the ship rises, the front gate opens at equal level. |
| nopump | The next basin: blue arrow down, red arrow up. |
| panama | The whole canal in one picture: three steps up, 26 m, the lake, three steps down. |
| cost | 80 pools fill one by one beside a ship of the same scale; then the lowest basin runs out into the sea. |
| wheel | The Falkirk Wheel; a boat sails into the lower tub, the gate shuts, the wheel starts. |
| riddle | Two tubs on a pair of scales, blocks under both. One second to guess. |
| balance | The blocks fall, nothing moves. Again from the start: the boat goes down on a rope, water runs over into a glass box, 10 t = 10 t. |
| turn | Half a turn; eight kettles light up; 24 m; the boat sails out at the top. |
| sevan | Lake Sevan on its mountain, a tower of 73 stairs, and a marshrutka that is there first. |
| closing | The ship floats over the last step onto the lake; the last picture is the first one. |

The end card uses `parts/endroom.tsx`, which keeps the brain off the subscribe button (the same file as in the door lock pull request).

## Not done yet

The voice, the Armenian lint and a native read of the script, the cover, the entries in the plan board and episodes list. The draft is drawn without the soft creases (`look` 1).

## Questions for Aik

- **SU1:** The word for a lock: «շլյուզ», with «ջրի աստիճան» as its explanation, or only «ջրի աստիճան»?
- **SU2:** Keep the joke about Sevan and the marshrutka (about 9 s)?
- **SU3:** Who records the voice?
