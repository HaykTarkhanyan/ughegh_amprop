# Short: Zero-knowledge proofs, the intro (vertical 9:16, narrated by Hayk) - script and plan

The short intro to the long explainer `../zero_knowledge/` (Q18; DECISIONS.md #23): the channel's first video.
Narrated by Hayk, recorded separately from the long one (one take, free reading). Facts, sources and the recording
guide are in `../zero_knowledge/PLAN.md`. Script source: `beats.hy.json`.

## The idea

The gossip hook (the voice opens with the friend's chat line about who is taking Vardushik for ice cream; you know it
was Vazgenchik, but does she?), the same problem for websites and banks, then Where's Waldo in one beat (placed while
your friend looks away, a big sheet with a small hole shows him, not where he is), the answer to the gossip question
(an app where both type the name and it only says whether they match, with both outcomes: gossip freely, or the
secret stays with you), the takeaway, and last a one-line pointer: how that is possible is in the long video. On
YouTube, link the long video from the Short (the "related video" field).

## The script (Armenian)

<!-- script:start -->

5 beats, 880 characters (885 with numbers spelled out): ~61 s of speech, ~1:07 with pauses and the end tail, 4.6 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. gossip.** «Աղջի՜, բա իմացա՞ր Վարդուշիկին ով ա պաղպաղակ ուտելու հրավիրել»։ Դու գիտես, որ դա Վազգենչիկն էր, բայց չգիտես՝ ընկերուհիդ էլ գիտի՞, թե ուզում է քեզնից իմանալ։ Ինչպե՞ս ստուգել՝ առանց գաղտնիքը բարձրաձայնելու։ *[pause 1 s]*

**2. same_problem.** Նույն խնդիրն ունեն կայքերն ու բանկերը՝ համոզվել, որ գիտես գաղտնաբառդ, կամ որ 18 տարեկանից մեծ ես, առանց ավելորդ բան իմանալու։ Լուծումը կոչվում է զրոյական գիտելիքով ապացույց։

**3. waldo.** Ինչպես «Որտե՞ղ է Վալոդը» գրքում՝ գտել ես նրան, բայց չես ուզում ցույց տալ՝ որտեղ։ Ընկերդ շրջվում է, իսկ դու էջը ծածկում ես մեծ ստվարաթղթով, որի փոքրիկ անցքից երևում է միայն նա։ Ընկերդ համոզված է, որ գտել ես, բայց չգիտի՝ էջի որ մասում է։ *[pause 2 s]*

**4. tease.** Իսկ բամբասանքի համար կա ծրագիր՝ երկուսդ էլ գրում եք անունը, և այն ասում է միայն՝ համընկնում է, թե ոչ։ Եթե համընկնում է՝ կարող եք ազատ բամբասել։ Եթե ոչ՝ գաղտնիքը քեզ մոտ է մնում։ *[pause 0.6 s]*

**5. takeaway.** Ապացուցելն ու բացահայտելը նույն բանը չեն։ Թե ինչպես է դա հնարավոր, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

<!-- script:end -->

Armenian lint: 0 errors, 0 hints.

## Visuals (9:16)

The same components as the long video (`../render/src/zk/`), laid out vertically: the chat and the locked envelope
(frame 0), two quick cards (password, age gate), the Waldo page with the sheet and the hole, a flash of the
face-down red card and the two khaki balls as the tease.

## Questions for Hayk

- **U-rrr** (the tease line «... տե՛ս երկար տեսանյութում»): answered 2026-12-04, see below.

## After the Codex review (2026-11-26)

Fixes by finding ID (CODEX_REVIEW.md):

- **X24:** the hook asks about the gossip, but the Short only resolved Waldo. The tease now answers the gossip
  question in one sentence (some chats let both type the answer and say only whether it matches) and points to the
  long video for how and why, so the Short closes its own question.
- **X22:** the Waldo beat says the friend turns away while you cover the page.
- **X59:** the portrait composition `ZkShort` (1080 x 1920) is registered in `render/src/Root.tsx`, laid out for 9:16
  rather than scaled from 16:9; see the render README for building it from a recording or the guide voice.

## After Hayk's review of the draft (2026-12-04)

- **Hook:** the voice opens with Hayk's line «Աղջի՜, բա իմացա՞ր Վարդուշիկին ով ա պաղպաղակ ուտելու հրավիրել» (his
  wording; only the vocative comma and the question mark added), then «Դու գիտես, որ դա Վազգենչիկն էր». «Ընկերուհիդ
  գրում է» is gone, so «նա էլ գիտի՞» became «ընկերուհիդ էլ գիտի՞». The chat shows the message from frame 0; your bubble
  holds the locked envelope «Վազգենչիկ».
- **Waldo:** in portrait the «Գտի՛ր նրան» card covered the friend and the blue «Ապացուցի՛ր» bubble; it now sits top
  centre, between the bubbles and above the magnifier's path (Waldo.tsx).
- **Ending:** no more «ի՞նչ կապ ունեն քարտերն ու գնդակները» and no card/balls teaser. The gossip answer now plays out
  both outcomes (match: gossip freely; no match: the secret stays with you). The takeaway follows, and the pointer to
  the long video comes after it as one line under the same picture, so the video no longer jumps from the pointer to
  the takeaway. The check and the envelope of the two outcomes glide into the takeaway picture.
- **Second round of notes (same day):** «հրավիրել», not «հրավիրելու» (both videos); the phone contact is «Ընկերուհի»;
  the Waldo faces sit above the page (they covered its corners around 0:33-0:38) with the bubbles beside them, and
  all faces are cartoon faces (FunFace); captions are measured and drawn at 68 px in up to three lines from y 1120
  (DECISIONS #31), so no page shrinks; before, two pages fell to 43 and 51 px while the bottom of the frame stood empty.

