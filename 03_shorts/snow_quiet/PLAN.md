# Short: Why it is quieter after fresh snow - script and plan

First 3D draft for Aik's review, night of 2026-12-22 (topic N17 of `plan_board.json`; Aik: "pls in parallel work on 4 more videos"). Script source:
`beats.hy.json`. Facts: `FACTS.md`. Facts, draft script and scene by one agent, edited, voiced and checked by the main session (DECISIONS #78). Drawn in the
3D studio: composition `SnowQuiet`. Strand: why is it so.

**Draft v2, 2026-12-28 (it snowed that day).** Aik asked for this Short with a new hook: a screenshot of a fancy girl's comment, "vaaaaay ereeeeexeq, dzyun a galis", in exactly these Latin letters (never corrected, never moved to Armenian script). The comment fills the frame from the first picture and comes back at the end for the loop. At «գոռում» the screen shrinks onto the boy's phone in bed, the curtain opens on a silent street, and the question comes. The app is invented (no real platform's logo or layout), and so are the girl and her name, Siranushik. Drawn by `parts/comment.tsx`; the text is `COMMENT` in `SnowQuiet.tsx`. Only the first beat of the script changed, and no fact did. The timeline is a planned one again (silent draft), because the old voice-over has the old hook; it waits for Aik's own recording.

## The idea in one paragraph

Who stole the sound of the street? Three suspects. Fewer cars: 29% fewer in snowstorms, but that alone is only about 1.5 dB. The brain: 11 people heard the same trains with a summer and a winter picture, no difference. The snow: more than 90% air, 5 cm of it swallow some sounds as well as studio foam. In the Alps the same riflemen fired without snow and with it: the shot was hardly weaker, the echo was gone. In a street, too, sound reaches you both straight and off the ground, and the snow muffles the second path: by calculation a car 40 m away sounds 5 to 10 dB lower. When the surface refreezes, the echo comes back. The number in Aik's note (60 percent) is one engineer's estimate; measured values run from about 10% to almost 100% with the pitch, so it is not used.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,138 characters (1,162 with numbers spelled out): ~79 s of speech, ~1:21 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. comment.** Վաաաա՜յ, երեեեեխեք, ձյուն ա գալիս։

**2. hook.** Մեկնաբանություններում արդեն ձյուն է գալիս, բոլորը գոռում են։ Վարագույրը բացում ես, իսկ դրսում լուռ է։ Ո՞վ գողացավ փողոցի ձայնը։

**3. cars.** Գուցե մեքենանե՞րն են քչացել։ Այո, ԱՄՆ-ի մի նահանգում ձնաբքի ժամանակ՝ գրեթե մեկ երրորդով։ Բայց միայն դրանից աղմուկը կպակասեր մեկուկես դեցիբելով. ականջը դա սովորաբար չի նկատում։

**4. brain.** Գուցե ուղե՞ղդ է խաբում։ Մյունխենում 11 հոգի նույն գնացքները լսեցին՝ նայելով մեկ ամառային, մեկ ձյունոտ ծառի։ Տարբերություն չգտնվեց։

**5. sponge.** Մնում է ձյունը։ Թարմ ձյան 90 տոկոսից ավելին օդ է. ձայնը մտնում է փաթիլների արանքն ու մարում։ Որոշ ձայներ 5 սանտիմետր ձյունը կլանում է գրեթե լրիվ, ինչպես ստուդիայի սպունգը։

**6. guns.** Ալպերում հրաձիգները նույն տեղից կրակեցին առանց ձյան, հետո՝ ձյունով։ Կրակոցը միայն մի քիչ թուլացավ։ Բայց արձագանքն անհետացավ։

**7. street.** Փողոցում էլ ձայնը քեզ երկու ճանապարհով է հասնում՝ ուղիղ ու գետնից անդրադարձած։ Ձյունը երկրորդը խլացնում է։ Հաշվել են. 40 մետրից մեքենան 5-ից 10 դեցիբելով ցածր է լսվում, կարծես արանքում պատ լինի։

**8. ice.** Բայց երբ ձյան երեսը հալչում ու նորից սառչում է, դառնում է հարթ ու պինդ, և ձայնը նորից անդրադառնում է գետնից։

**9. closing.** Երբ թարմ ձյուն գա, դուրս արի, ծափ տուր ու լսիր։ Ձյունը գողացել է արձագանքը։

<!-- script:end -->

## Questions for Aik

- **SQ1:** «Ձյունը երկրորդը խլացնում է» (the bounced path) - clear?
- **SQ2:** «ստուդիայի սպունգը» for acoustic foam - clear?
- **SQ3:** try the clap outdoors in fresh snow before the video goes out: do you hear the difference?
- **SQ4:** the new first line «Մեկնաբանություններում արդեն ձյուն է գալիս, բոլորը գոռում են։ Վարագույրը բացում ես, իսկ դրսում լուռ է։» - keep it, or say it in your own words? The old one was «Վարագույրը դեռ չես բացել, բայց արդեն գիտես՝ ձյուն է եկել։ Դրսում լուռ է։» **Aik, 29 Dec: "all good", keep.**
- **SQ5:** the comment itself is only shown, nobody reads it out. Do you want to say it aloud before the first line? **Aik, 29 Dec: "yes read it in the very beggining aloud".** Done: the first beat `comment`, usual voice, no captions there.
- **SQ6:** on the end card the brain walks over the comment and covers some of its words for about four seconds. Move the brain and the button down onto the dark part? Pick: yes. **Aik, 29 Dec: yes.** Done by scrolling the comment up 250 px, so the like stays where the apps have their button.

**Draft v2 with the voice, 29 December 2026:** the new first line is voiced (usual voice), the other seven clips are the old ones; 86.5 s, `render/out/drafts/snow_quiet/SnowQuiet_v2_draft.mp4`, rendered on Colab.

**Draft v3, 29 December 2026** (Aik: "fix the shirt (white thingy) and do full quality render ... show initial draft again before"): the comment read aloud, the white shirt (`tee`, DECISIONS #90), the scarf's end on his back so that it does not cover the logo, the new end card. After Aik's OK: the final on Colab and the cover.

- **SQ7:** does the comment read aloud (`comment`, 2.4 s) sound right, excited enough? Claude can only measure it.
- **SQ8:** OK for the full-quality render? **Aik, 29 Dec: "Do full quality".** Done the same day, with the cover.

## Posted

29 December 2026: YouTube, TikTok, Facebook (`published.json`) and Instagram.
