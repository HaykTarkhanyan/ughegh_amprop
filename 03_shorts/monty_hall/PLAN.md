# Short: Monty Hall: the right answer drew protest letters - script and plan

Revised for Hayk's review, 2026-11-28. Script source: `beats.hy.json`. No voice or render made.

## The idea in one paragraph

A columnist's correct switching answer drew critical letters, including many from writers with scientific
doctorates. The story leads straight into the viewer's choice. In the explicitly defined three-door game,
switching doubles the winning probability because it succeeds whenever the first choice was wrong. The host
knows, must reveal an unchosen goat, must offer a switch, and chooses fairly when either goat is available.
The showcase enumerates all three prize placements. The single extension and doubt beat changes the host to
an uninformed random opener: after a goat happens to appear, the remaining chances are equal. It ends by
returning to the known rule that makes switching advantageous. The dram prize is the local game adaptation.

## The script (Armenian)

<!-- script:start -->

12 beats, 1,321 characters (1,387 with numbers spelled out): ~93 s of speech, ~1:38 with pauses and the end tail, 2.3 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ունենք 3 դուռ։ Մեկի հետևում մրցանակ է, մյուս երկուսի հետևում՝ այծեր։ Դու ընտրում ես 1-ին դուռը։

**2. host.** Հաղորդավարը գիտի, թե որտեղ է մրցանակը։ Քո չընտրած դռներից նա բացում է այն մեկը, որի հետևում այծ կա, և առաջարկում է փոխել ընտրությունդ։

**3. choose.** Մնաց 2 փակ դուռ։ Կմնա՞ս քո ընտրածի հետ, թե՞ կփոխես։ *[pause 1.5 s]*

**4. half.** Շատերն ասում են՝ տարբերություն չկա։ 2 դուռ է մնացել, ուրեմն հավանականությունը 1/2 է։ Բայց այդպես չէ։

**5. first_guess.** Հիշի՛ր՝ սկզբում 3 դռնից մեկն էիր ընտրել։ Մրցանակը գուշակելու հավանականությունը 1/3 էր, իսկ սխալվելունը՝ 2/3։ Այսինքն՝ սխալ դուռ ընտրած լինելը 2 անգամ ավելի հավանական է։

**6. no_news.** Այծով դուռ բացելը դա չի փոխում՝ ճիշտ ընտրած լինես, թե սխալ, հաղորդավարը միշտ կարող է այծ ցույց տալ։

**7. switch_lose.** Հիմա տեսնենք, թե ինչ կլինի, եթե փոխես։ Եթե սկզբում գուշակել էիր մրցանակը, փոխելիս կպարտվես։ Դա 3 դեպքից մեկն է։

**8. switch_win.** Բայց եթե սկզբում այծ էիր ընտրել, մյուս այծը հաղորդավարն արդեն բացել է։ Ուրեմն մրցանակը մնացած դռան հետևում է, և փոխելիս կշահես։ Իսկ դա 3 դեպքից երկուսն է։

**9. count.** Մնալիս շահում ես 1/3 հավանականությամբ, փոխելիս՝ 2/3։ Փոխելը կրկնապատկում է շանսդ։ *[pause 0.8 s]*

**10. doubt.** Իսկ եթե հաղորդավարը չգիտենար, թե որտեղ է մրցանակը, ու դուռը պատահական բացեր, այծ տեսնելուց հետո իսկապես կլիներ 1/2։ Ամբողջ գաղտնիքն այն է, որ նա գիտի։

**11. more.** Ավելի մանրամասն բացատրությունը գտի՛ր «Համալսարանական մաթեմատիկա» ալիքի տեսանյութում։

**12. takeaway.** Հաջորդ անգամ, երբ թվա՝ մնացել է 2 տարբերակ, ուրեմն հավասար են, հարցրո՛ւ՝ ինչպե՞ս բացվեց դուռը։

<!-- script:end -->

CHECK_RECORD_PLACEHOLDER

## Revision (2026-11-28)

- **Missing human story:** replace the bare door-choice hook with protest letters following a correct answer;
  add vos Savant's column and the scientific-degree signatories. Names and 1990/1991 dates are in `screen_small`.
  The medium-confidence report becomes "many", with no exact letter/PhD total or invented quotation.
- **Preserve the editor's positives:** retain the full host protocol, fair tie-break, three prize placements
  and uninformed-host extension. The illustrated puzzle is not presented as actual television-show policy.
- **Dry/repetitive exposition:** merge the separate answer into the count, and the former doubt/random-host
  pair into one beat. Nine beats follow the story and calculation. The caveat is spoken once and ends on the
  original informed-host result; reconstruction labels stay on screen.
- **Hook, interaction, closing:** first sentence states a concrete consequence of the right answer; the viewer
  chooses before the reveal, counts winning arrows and compares procedures during 10 s of action pauses.
  One closing voices the screen question. The dram prize stays inside the game.
- **Owner wording:** S1 and S2 remain open; neither was treated as answered or rewritten merely by ear.

## Facts (checked)

Basis: `_knowledge/short_videos/facts_codex_1_statistics_2026-11-28.md`, **C3**. Confidence is attached below.
The letter report was reopened in this revision; no new inspection of an original Parade scan is claimed.

- **NEW, high — `hook`, `letters`:** vos Savant's Parade column appeared on **9 September 1990** and answered
  that switching is advantageous. Correct under this video's defined protocol; the original left parts implicit.
  [Rosenhouse, pp. 36-37](https://faculty.winthrop.edu/abernathyk/Monty%20Hall%20Problem.pdf).
- **NEW, medium — `hook`, `letters`:** critical letters followed; many bore PhD signatures. The **21 July 1991**
  report gives approximate totals, not an audited census. Voice uses only "many" and "scientific degree", never
  "exactly 1,000 mathematicians". Drawn envelopes encode no count.
  [Tierney, pp. 1-2](https://academicweb.nd.edu/~rwilliam/stats1/appendices/Monty-NYTimes.pdf).
- **High — `game`, `host_rules`, `choose`:** three equally likely prize locations; a knowledgeable host always
  opens an unchosen goat and always offers a switch. Fair choice between available goats supports the usual
  probabilities after a particular numbered door opens. Actual show policy could differ.
  [Rosenthal, 2008, pp. 1-4](https://probability.ca/jeff/writing/montyfall.pdf);
  [Rosenhouse, formalization](https://api.pageplace.de/preview/DT0400.9780199709908_A35484108/preview-9780199709908_A35484108.pdf).
- **High — `three_cases`, `count`:** switching succeeds whenever the first choice was wrong: **2/3**, versus
  **1/3** for staying, hence doubling. Rows enumerate possibilities, not a guarantee of two wins per three plays.
  [Rosenthal](https://probability.ca/jeff/writing/montyfall.pdf).
- **High — `doubt`:** an uninformed host chooses an unchosen door uniformly at random; conditional on a goat,
  each remaining door has probability **1/2**. Procedure and conditioning are voiced.
  [Rosenthal, Monty Fall](https://probability.ca/jeff/writing/montyfall.pdf).
- **Local adaptation, not an empirical finding:** an unnumbered dram prize changes the icon, not probabilities.
  No Armenian show, amount or study is asserted. Retained currency reference:
  [Central Bank of Armenia](https://www.cba.am/en/banknotes-in-circulation).
- **Editorial inference — `takeaway`:** revealing procedure matters, not a universal recommendation to switch.
  [Rosenthal's two protocols](https://probability.ca/jeff/writing/montyfall.pdf).

Excluded: exact letter totals, Erdos recollection, student switching rates and actual-show generalizations.
The PhD claim retains medium confidence despite the cautious quantifier.

## Animation plan (showcase)

**Showcase: decide, enumerate, count (`choose` through `count`).** Three original doors remain visible from
story into game. Use an unnumbered dram envelope. Keep the thought-game tag on game scenes and
`վերակազմություն` on drawn column/letter scenes. No counterfeit scan, fabricated quote or counted envelope pile.

Door 1 is selected; door 3 reveals a goat. Give **5 s** to choose, the longest pause, without answer/probabilities.
Then enumerate:

| Prize behind | Initial choice | Host reveals | Stay | Switch |
|---|---|---|---|---|
| Door 1 | Door 1 | Door 2 or 3, equally likely | Win | Lose |
| Door 2 | Door 1 | Door 3 | Lose | Win |
| Door 3 | Door 1 | Door 2 | Lose | Win |

Each row has weight 1/3; the first row's reveal branches are not extra equal-weight placements. At `count`,
introduce 1/3 and 2/3 and hold **3 s** for counting arrows. No invented simulation count.

- **Story:** column/envelopes beside doors from frame 0; names/dates on source line. No claim all critics were mathematicians.
- **Rules:** knowledge card and compulsory reveal/offer arrows stay visible, with fair choice between two goats.
- **Single extension/doubt:** distinguish the uninformed host; show uniformly random openings including prize
  reveals, then explicitly retain goat reveals. Hold **2 s** to compare; finish on the original informed host.
  The three action holds total **10 s**.
- **Closing:** stay on the opening hand; voice says the screen question. No recap. Each beat starts on a named object.

## Images

None needed; the C3 sheet recommends original doors, goats and prize icons. Use an original envelope marked in
drams, not an image of a numbered banknote. No downloaded assets or historical show footage.

## Questions for Hayk

- **S1, wording (still open):** keep «փոխելը փրկում է ընտրությունդ», or prefer «փոխելիս շահում ես»? The first
  remains in `count`; this is an owner choice, not an identified error.
- **S2, closing (still open):** keep «ինչպե՞ս բացվեց դուռը», or make the host explicit with
  «հաղորդավարն ինչպե՞ս ընտրեց բացվող դուռը»? The shorter wording remains voiced and shown.
- MH3 (24 Dec): only the picture says that the host may not open the door with the prize; a half sentence in the voice («հաղորդավարը մրցանակը երբեք չի բացում») would help. Add it (new voice for one sentence)?

## Hayk's review comments on `review_monty_hall_v3.html` (2026-12-11/12, stored verbatim; worked into v4, below)

Copied from `render/out/drafts/monty_hall/review_monty_hall_v3.comments.json` (git-ignored) on 2026-12-12, at Hayk's request ("pls store all the commetns i added to the other videos, dont act on them thoguh"). Times are local (CET). Two notes recur on every page that night: "citation" = move the source lines to the source-card style of spicy_food and glasses_lenses; "sidebar" = read with BC6 (bulls_cows, 2026-12-12): centre normally, but keep key items out from under the platforms' like / comment rail on the lower right (manim/AUTHORING.md). The comments are still unread on the page, so `review.py comments` lists them too.

- **11 Dec 23:13** (General comments; on «General comments on this video: select this line and press C.»): i dont like the hook, just directly start from the We have 3 doors ...; update the citation part to match new style;
- **11 Dec 23:14** (Script; on «Նա միշտ բացում է քո չընտրած դռներից այծով դուռ և միշտ առաջարկում է փոխել ընտրությունդ։»): քո չընտրած դռներից այն մեկը որի հետևում այծ կա և առաջարկում է ընտրությունց փոխես
- **11 Dec 23:15** (Script; on «քո չընտրած դռներից այծով դուռ»): pls show how door opens and there is a goat; also pls take into account centering issues and the fact that the right edge is occupried since this is a short video
- **11 Dec 23:15** (Script; on «իշտ ա»): pls also make it clearer which dorr is selected highling better
- **11 Dec 23:16** (General comments; on «eneral»): pauses are too long; also pls make the point that one may think that after one door is opened then the prob becomes 1/2 but actually no
- **11 Dec 23:20** (General comments; on «this line and press»): also i guess its underexplained that the scenario when we switch the door and lose e.g. the first guess was on the money already is twice as likely to occur; i dont think current explanation really covers it that well
- **11 Dec 23:21** (General comments; on «ect»): also in the end pls link this video https://www.youtube.com/watch?v=kv3Z2yU3lBo and say for a more detailed explanations see here

## What changed in v4 (2026-12-22)

Fully in Manim on the shared layout (centred, picture inside x 140-940, source cards above the captions, captions from y 1270; DECISIONS #65, #73). Script and picture redone; only the closing line keeps its old recording.

- "i dont like the hook, just directly start from the We have 3 doors": the letters story (`hook`, `letters`) is out; the video starts
  «Ունենք 3 դուռ». The old lines are at the end of this section.
- "քո չընտրած դռներից այն մեկը որի հետևում այծ կա ...": used as the host's line.
- "show how door opens and there is a goat": door 3 swings open on the goat, the host points at it.
- "make it clearer which dorr is selected": a thick yellow frame, a yellow leaf and the label «քո ընտրածը».
- "pauses are too long": 10 s down to 2.3 s (1.5 s to choose).
- "one may think that after one door is opened then the prob becomes 1/2 but actually no": beat `half`, 1/2 on both doors, crossed out.
- "underexplained that ... is twice as likely": beats `first_guess` (your door in one box, the other two in a box exactly twice as wide),
  `no_news` (opening a goat door changes nothing: the host can always do it), `switch_lose` (1 case of 3), `switch_win` (2 cases of 3).
- "in the end pls link this video": beat `more` names it on screen and in the voice: «Մոնթի Հոլի "պարադոքսը" | Փոխո՞ւմ ես որոշումդ», channel
  Համալսարանական մաթեմատիկա, https://www.youtube.com/watch?v=kv3Z2yU3lBo (title and channel read 2026-12-22). **For `publish.json`:** put the
  link in the descriptions.

The host who does not know stays as one sentence (`doubt`): it is why the usual 1/2 feels right. Fair choice between two goats, said in
v3, is left out of the voice: it does not change 1/3 against 2/3 for the strategy.

**Cut or replaced lines, kept here word for word so they can come back:**

- `hook`: Ճիշտ պատասխանը բողոքի նամակներ բերեց։

- `letters`: Մի սյունակագիր գրեց՝ 3 դռան խաղում ընտրությունդ փոխելն ավելի շահավետ է։ Բողոքող նամակագիրներից շատերը գիտական աստիճան ունեին։ Տե՛ս՝ դու ո՞ր պատասխանը կտաս։

- `game`: Պատկերացրու՝ խաղում ես դրամով մրցանակի համար։ Կա 3 դուռ։ Մրցանակը հավասար հավանականությամբ կարող է լինել դրանցից յուրաքանչյուրի հետևում։ Մյուս 2 դռների հետևում այծեր են։ Ընտրում ես դուռը, բայց դեռ չես բացում։

- `host_rules`: Հաղորդավարը գիտի՝ որտեղ է մրցանակը։ Նա միշտ բացում է քո չընտրած դռներից այծով դուռ և միշտ առաջարկում է փոխել ընտրությունդ։ Եթե այծով 2 դուռ ունի ընտրելու, ընտրում է պատահական՝ հավասար հավանականությամբ։

- `choose`: Դու ընտրեցիր 1-ին դուռը։ Հաղորդավարը բացեց 3-րդը՝ այծ։ Մնում են քո դուռն ու 2-րդը։ Կմնա՞ս քո ընտրածի հետ, թե՞ կփոխես։ Հիմա որոշի՛ր։

- `three_cases`: Նայի՛ր բոլոր 3 հավասարահավանական դեպքերին։ Սկզբում միշտ ընտրում ես 1-ին դուռը։ Եթե մրցանակն այնտեղ է, փոխելիս պարտվում ես։ Եթե մրցանակը մյուս դռներից որևէ մեկի հետևում է, հաղորդավարը բացում է մնացած այծով դուռը։ Փոխելիս շահում ես։

- `count`: 3 դեպքից 2-ում սկզբում սխալ դուռ էիր ընտրել, և փոխելը փրկում է ընտրությունդ։ Փոխելիս շահելու հավանականությունը 2/3 է, մնալիս՝ 1/3։ Հնարավորությունդ կրկնապատկվեց։ Հաշվի՛ր շահող սլաքները։

- `doubt`: Բայց այծ տեսնելը մի՞շտ է փոխելու պատճառ։ Եթե հաղորդավարը մրցանակի տեղը չգիտի, քո չընտրած դռներից մեկը պատահական է բացում ու պատահմամբ այծ է ցույց տալիս, մնում է 1/2 ու 1/2։ Նույն այծը, ուրիշ կանոն։ Մեր խաղում փոխելն օգնում է, որովհետև հաղորդավարն իմանալով է բացում դուռը։

## Animation plan (v6, 3D studio, 2026-12-24)

A television studio with an audience, a control room and goats that have opinions. The understanding comes from a look behind the set: there one sees that the host knows, looks and has to avoid the car. 35 shots.
- **0-22 s:** three booths, two goats, one car; the booths are shuffled; the host hides his card; one is chosen, a goat appears; "stay or switch?" in the dark hall, a goat stares.
- **22-30 s:** "one half each", says everybody, and the contestant weighs two small doors.
- **30-49 s:** the control room rewinds; the three equally likely cases as a studio building cut open; the balance: one case with the car, two with a goat; each door carries a coin of 1/3, and the coin of door 3 moves to door 2.
- **49-57 s:** he jumps from the yellow mark to the blue one; if his first choice was the car, he loses it.
- **58-69 s, the key picture:** behind the set the host looks behind door 2, sees the car, shuts it and opens door 3.
- **69-81 s:** six contestants ride home on goats and in cars: stay 1/3, switch 2/3.
- **81-96 s:** a blindfolded host: if he does not know, everything is different.
- **96-105 s:** a magnifying glass at the doorknob: how was the door opened?
Weakest by the director's own judgement: the walk to door 1 is plain; the building returns four times.

