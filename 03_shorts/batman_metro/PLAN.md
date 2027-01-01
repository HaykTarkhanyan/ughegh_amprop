# Batman in the metro

Aik, 1 January 2027: "there was a small stidy where people would give up thier meteo seat for a pregnant womaan when there was batman standing", then "Bt1 start". N23 of `plan_board.json`, CU3 of `TOPIC_IDEAS_2026-12-22.md`.

**The turn:** when Batman is in the carriage, somebody offers a seat on 67% of the rides instead of 38%, and nobody names him as the reason. 44% say they never saw him. That sounds like magic, but some would have got up anyway: that is what the 38% are. For the rest there is only a guess: something odd wakes one person, and the waking spreads.

**The look:** the 3D studio; one metro carriage (`Carriage` in `BatmanMetro3D.tsx`), seen along its length or from the seats across at the far door. Batman's face is open, as in the study.

**Open questions (draft v3, 1 January 2027):** BM1 is the story right; BM2 anything too long; BM3 go for the full size; BM4 the metro's voice at both ends; BM5 the painting.

**Version 2 (1 January 2027, after Codex's review):** the first question says to whom the seat is given («հղի կնոջ»; before, it sounded like a seat for Batman); "14 of 32" instead of 44% of people nobody had named; the new subscribe card (DECISIONS #104). Not taken: its rewrite of `base`, which would say the same two numbers again; "a part would have offered anyway" is a fair reading of the group without Batman.

**Version 3 (1 January 2027, Aik's six comments on draft 2):**
- "at 0:44 i guess you swap the wrong person ... here they look to cheap": nobody is swapped any more. `ask` is a street interview: the woman sits down, the two who stood up stay side by side, a microphone goes from one to the other, Batman comes closer with every answer. `unseen` is its own shot: he looks out from behind her. Everybody blinks, the riding train rocks the people and the camera.
- "use the audio from armenia metro station saying Barekamutun": the beat `station` is the metro's own recording, and the last beat `doors` is «Զգուշացեք, դռները փակվում են», which leads back to the first picture. The name stands on the display over the door and flips to MILANO on «Միլանում». The carriage has the colours of the real one (orange doors, mustard seats).
- "put the absolute numbers": 77-ից 29-ը and 61-ից 41-ը; one train on screen is one ride.
- His wording in `ask` and `closing`.
- The painting on the wall is drawn anew after his picture (`render/non_essential/ogre_painting.py`).

**Approved 1 January 2027, 20:40** ("otherwise all good u can do high qualty"), with one change: the metro's melody goes on after «Բարեկամություն» to its last, highest note. That note is heard alone for about 0.65 s and rings on under the narrator's first words, who begins at about 2.4 s (`ring_after` in the script; waiting for it to fade out would have cost another 0.7 s at the very start).

<!-- script:start -->

13 beats, 1,300 characters (1,340 with numbers spelled out): ~91 s of speech, ~1:34 with pauses and the end tail, 0.7 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. station.** Բարեկամություն։

**2. hook.** Մետրոյի դռները բացվում են, ու վագոն է մտնում Բեթմենը։ Մարդիկ ավելի հաճախ տեղ կզիջե՞ն հղի կնոջ։ Միլանում դա ստուգել են։

**3. setup.** Բոլոր նստատեղերը զբաղված են։ Ներս է մտնում մի հղի կին։ Իրականում նա հետազոտող է, իսկ փորը կեղծ է։ Մինչև հաջորդ կայարան որևէ մեկը տեղ կզիջի՞ նրան։

**4. without.** Առանց Բեթմենի տեղ առաջարկեցին ուղևորությունների 38 տոկոսում։

**5. batman.** Միաժամանակ ուրիշ վագոններում նույնն էր, միայն թե մյուս դռնից մտնում էր Բեթմենի հագուստով մարդ։ Կնոջ հետ ընդհանրապես չէր շփվում։ Այնտեղ տեղ առաջարկեցին ուղևորությունների 67 տոկոսում։

**6. ask.** Հետո տեղ զիջողներից շատերին հարցրին՝ ինչո՞ւ։ Հիմնականում ասում էին՝ կինը հղի է, կամ՝ այդպես է ճիշտ։ Ոչ ոք չասաց, որ Բեթմենի պատճառով էր։

**7. unseen.** Իսկ երբ Բեթմենի վագոնում հարցրին՝ նրան տեսա՞ք, 32 հոգուց 14-ն ասաց՝ ոչ։ *[pause 0.7 s]*

**8. base.** Կախարդա՞նք է։ Մի՛ շտապիր։ Մի մասն առանց Բեթմենի էլ տեղ կզիջեր. դա արդեն տեսանք՝ 38 տոկոս։

**9. why.** Իսկ մնացածնե՞րը։ Հստակ պատասխան դեռ չկա։ Հետազոտողների վարկածը սա է. սովորաբար շատ բան մեխանիկորեն ենք անում ու շուրջներս չենք նայում։

**10. wave.** Անսպասելի մի բան կարող է մեկին արթնացնել։ Նա գլուխը բարձրացնում է, հետո՝ կողքինը։ Ու գուցե այդպես արթնանում են նաև նրանք, ովքեր Բեթմենին չեն տեսել։

**11. doubt.** Կամ գուցե սուպերհերոսն ուղղակի հիշեցնում է, որ պետք է բարի լինել։ Հավի հագուստով չեն փորձել, որ իմանանք։

**12. closing.** Երևանի մետրոյում Բեթմենին մի՛ սպասիր։ Ուղղակի շուրջբոլորդ ուշադիր եղիր։

**13. doors.** Զգուշացեք, դռները փակվում են։

<!-- script:end -->
