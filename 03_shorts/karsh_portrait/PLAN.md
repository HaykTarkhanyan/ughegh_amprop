# Short: Karsh and Churchill's cigar - script and plan

Written 2026-12-20 for Hayk's review. Script source: `beats.hy.json`. No voice yet (no Gemini key in the session that
wrote it): the draft is silent with captions on a planned timeline. Facts: `FACTS.md`.

## Version 7, the mask (31 December 2026)

Aik, on the storyboard of version 6: "id like the storytelling to be more on how he spent time to get to know people and how to capture them the best eg. spendign a lot f time with che gevara or not showing a face of a violinist. there was one fb channel of some book author that did a video on him, Author Jason K Pargin pls get his video first and read it", later "dont overdo the search, u got the main idea of how i want the story right?". The video was not found (his TikToks and part of his YouTube Shorts searched by their spoken text; Facebook is not opened by script, #86). The man with the long sitting is Fidel Castro, not Che Guevara; the musician is the cellist Pablo Casals.

**The idea:** we all wear a mask, it falls for a second, and Karsh prepared for that second by getting to know the person. Churchill (no time: the cigar), Hemingway (the evening before, his bar and his drink), Castro (days of waiting, "I cannot play myself", three and a half hours), Casals (the music, and no face). It ends on the old man in the museum who listens to the picture.

**The picture:** as in version 6: real photographs, and objects in the dark for what nobody photographed (cigar, glass, telephone, darkroom tray, museum wall). No drawn faces; the old man is a silhouette from behind.

**State, 31 December 2026, 13:35:** script (15 beats, about 1:55), both fact checks worked in (`FACTS.md`), scene `render/src/three/Karsh3D.tsx` on a planned timeline, storyboard `render/out/drafts/karsh_portrait/storyboard_v7.html` with four questions: KR6 the story, KR1 the name, KR7 a cello at the end, KR3 go for the voice and a moving draft. The old audio in `audio/` belongs to version 5. The coin became a film for later: `COIN_STORY.md`.

## Version 6, in progress (31 December 2026)

Aik: "Karsh and Churchill's cigar: the best story in the pile, with the weakest picture - work on this one now", then "btw u can just use actual images". `beats.hy.json` already holds the new script (12 beats); the script further down, the voice and draft v5 belong to the old version.

**The one object: a silver coin.** At 13, on the way from Mardin to Aleppo, Karsh was caught sketching a pile of human bones, and his father's last silver coin went to rescue him. In 2019 the Royal Canadian Mint put his Churchill portrait on a pure silver coin. Closing line: one picture cost the father his last silver coin, another ended up on one («նկար» is both a drawing and a photograph). Out: Che Guevara, Castro, Hemingway.

**The picture:** real photographs, nothing drawn. What nobody photographed is shown by objects in the dark under one lamp: the Ottoman coin, the sheet with the pencil lines, the ashtray, the burning point of the cigar that jumps away, the darkroom tray in which the portrait comes up. Drawn faces were tried in four looks and dropped: they look silly next to the photographs.

**New sources (each page opened on 31 December 2026):**
- Karsh's own memoir, https://karsh.org/a-brief-biography/ : the flight in 1922 on foot, a month with a Bedouin and Kurdish caravan; "My father's last silver coin went to rescue me after I was caught foolishly making a sketch of piled-up human bones and skulls"; he wanted to study medicine; the uncle was a photographer.
- His account of the sitting, https://karsh.org/photographs/winston-churchill/ : lights set up the evening before, "Why was I not told?", a fresh cigar, "You may take one", the ashtray, "Forgive me, sir", "so belligerent he could have devoured me". The page also has the second, smiling portrait.
- The coin: https://www.mint.ca/en/shop/coins/2019/10-oz.-pure-silver-coin---winston-churchill-the-roaring-lion---mintage-700-2019 (700 pieces; also says that Churchill then smiled and praised him: "you can even make a roaring lion stand still to be photographed") and https://karsh.org/canada-mint-releases-winston-churchill-the-roaring-lion/
- The banknote: https://www.bankofengland.co.uk/banknotes/5-pound-note ("from a photograph taken in 1941 by Yousuf Karsh").

**Pictures** (in `assets/`, git-ignored, prepared for the scene in `render/public/karsh_portrait/`, also ignored): the road and the caravan, "Refugees coming out of Turkey", c. 1922, Mennonite Church USA Archives, through https://www.houshamadyan.org/oda/americas/miller-mann-nellie-archive-usa.html ; Karsh with his parents c. 1948, his passenger declaration of 1924 (age 15, "to join his uncle"), Halifax Pier 2, the uncle's family portrait c. 1926 and the self-portrait of 1938, through https://artbooks.artcanada.com/yousuf-karsh/biography ; Churchill in the Ottawa parliament, the restored portrait and a 20 kurus coin of 1916 from Wikimedia Commons. We do not know which coin the father had: say «նկարազարդում» on screen.

**State, 31 December 2026, 12:35:** scene `render/src/three/Karsh3D.tsx` (composition `Karsh3D`), planned timeline of 100 s, both fact checks done and worked in (`FACTS.md`), storyboard page `render/out/drafts/karsh_portrait/storyboard_v6.html` opened for Aik with three questions: KR1 the name «Քարշ» or «Կարշ», KR2 the drawing with the bones, KR3 go for the voice and a moving draft. The old audio in `audio/` belongs to version 5.

## The idea in one paragraph

Hayk asked for a Short on "the famous Armenian photographer who took the pictures of Che Guevara and Churchill". The
photographer is Yousuf Karsh (Armenian, born in Mardin in 1908, survived the genocide years, Canada at 15). He took
the 1941 Churchill portrait ("The Roaring Lion"), famous because he plucked the cigar from Churchill's mouth and caught
the scowl. He did **not** take the famous Che Guevara photo: that is Alberto Korda's "Guerrillero Heroico" (Havana,
1960). The mix-up is easy, because Karsh also worked in Cuba (Hemingway 1957, Castro 1971), and the Short says so
gently in two beats instead of repeating the mistake. One idea: a great portrait catches the moment the pose breaks;
here one cigar was enough. Extension: who Karsh was.

Strand: "why is this thing the way it is" / history and art (Hayk wanted general topics, not only technical ones).
Local anchor: Karsh himself (and John Garo, his Armenian teacher in Boston).

## Choices made without Hayk (he was away)

- **Photos (updated 2026-12-20).** The first draft drew everything because of copyright. Hayk then asked for the real
  images and said he handles the rights, so the video now shows Karsh's 1941 Churchill portrait, the 1945 Life cover,
  Karsh himself, John Garo, Karsh's Einstein, Hemingway and Castro portraits, and Korda's Che photo. Only the cigar
  moment in the studio, the Ottawa tower and the maps stay drawn. The image files stay out of git; see IMAGES.md.
- **Not animated in the heavy sense.** Hayk said it need not be animated if that does not fit. It is a Manim scene in
  the house look, but mostly cards, a bust, a map line and name plates; the one real animation is the cigar moment.
- **Che.** The Short corrects the premise in two short beats (che, cuba) and does not linger.
- **Layout.** Hayk's asks of 2026-12-20: key text and drawings stay inside x 70-930 (the right edge is free for the
  platforms' sidebar), sources use the repo's citation card (`brain_kit.src_pill`), captions sit 60 px lower than
  the shared default (`overlay.CAP_TOP = 1270` set in this scene only, as in spotify_shuffle).

## Open questions for Hayk (NK = Karsh)

- **NK1** Keep the closing line («Լավ դիմանկարը որսում է այն պահը, երբ մարդը մոռանում է իր դիրքը») or end on the
  facts? It is an interpretation, not a quote.
- **NK2** Karsh's own line "Within every man and woman a secret is hidden..." is widely quoted but I found it only on
  quote sites, so it is not in the script. Use it if you know a primary source.
- **NK3** Voice: Gemini TTS (~$0.03) or your own reading.
- **NK4** Add the second, smiling Churchill shot from the same sitting (Smithsonian mentions it) as a small coda?

## The script (Armenian)

<!-- script:start -->

11 beats, 1,396 characters (1,556 with numbers spelled out): ~102 s of speech, ~1:45 with pauses and the end tail, 1 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Աշխարհի ամենահայտնի դիմանկարներից մեկը ստացվեց, որովհետև լուսանկարիչը սիգարը հանեց Չերչիլի բերանից։ Ու այդ լուսանկարիչը հայ էր։

**2. ottawa.** 1941 թվականի դեկտեմբերի 30-ն էր, Օտտավա։ Չերչիլը նոր էր ելույթ ունեցել Կանադայի խորհրդարանում։ Լուսանկարչին տրված էր ընդամենը երկու րոպե։

**3. cigar.** Չերչիլը մի նոր սիգար վառեց ու չէր ուզում այն բերանից հանել։ Լուսանկարիչը մոտեցավ, ասաց՝ «Ներեցեք, պարոն», ու ինքը հանեց սիգարը նրա բերանից։

**4. click.** Չերչիլը խոժոռվեց։ Հենց այդ պահին լուսանկարիչը սեղմեց կոճակը։

**5. lion.** Հետո Չերչիլն ասաց՝ «Դուք կարող եք նույնիսկ մռնչացող առյուծին ստիպել անշարժ կանգնել լուսանկարվելու համար»։ Նկարն էլ կոչվեց «Մռնչացող առյուծը»։ 1945-ին այն տպվեց «Լայֆ» ամսագրի շապիկին։

**6. who.** Լուսանկարիչը Յուսուֆ Կարշն էր։ Նա ծնվել էր 1908-ին Մարդինում՝ հայ ընտանիքում։ Երբ 6 տարեկան էր, սկսվեց Հայոց ցեղասպանությունը, ու ընտանիքը հետո փախավ Սիրիա։

**7. canada.** 15 տարեկանում ծնողները նրան ուղարկեցին Կանադա՝ քեռու մոտ, որը լուսանկարիչ էր։ Հետո Կարշը սովորեց Բոստոնում՝ մեկ այլ հայ դիմանկարչի՝ Ջոն Գարոյի մոտ։

**8. famous.** Կարշն իր կյանքում ավելի քան 15 000 նկարահանում արեց։ Նրա ֆոտոխցիկի առջև նստել են Էյնշտեյնը, Հեմինգուեյը, Ֆիդել Կաստրոն։ *[pause 1 s]*

**9. che.** Իսկ Չե Գևարայի այն հայտնի լուսանկարը, որ տեսել ես շապիկների վրա, Կարշինը չէ։ Այն արել է կուբացի Ալբերտո Կորդան՝ 1960-ին Հավանայում։

**10. cuba.** Շփոթելը հեշտ է։ Կարշն էլ է Կուբայում նկարել՝ 1957-ին Հեմինգուեյին, իսկ 1971-ին՝ Ֆիդել Կաստրոյին։

**11. close.** Լավ դիմանկարը որսում է այն պահը, երբ մարդը մոռանում է իր դիրքը։ Չերչիլի դեպքում բավական էր մեկ սիգար։

<!-- script:end -->
