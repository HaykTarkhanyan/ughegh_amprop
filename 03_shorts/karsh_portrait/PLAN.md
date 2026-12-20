# Short: Karsh and Churchill's cigar - script and plan

Written 2026-12-20 for Hayk's review. Script source: `beats.hy.json`. No voice yet (no Gemini key in the session that
wrote it): the draft is silent with captions on a planned timeline. Facts: `FACTS.md`.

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
