# Short: The birthday paradox (23 people, 253 pairs) - script and plan

Draft for Hayk's review, 2026-12-06 (topic T1 of `TOPIC_PLAN.md`, his comment there: "good"). Script source:
`beats.hy.json`. No voice yet. To be drawn in Manim (DECISIONS #42, #44); the `visual` field of every beat is the
storyboard, the "Animation plan" below has the layout. Facts: `FACTS.md` (probabilities recomputed here, the papers
read, the World Cup squads recounted).

## The idea in one paragraph

Put 23 people in a room and it is more likely than not that two of them share a birthday. It sounds wrong because we
picture ourselves: the chance that someone here shares MY birthday really is small, about 6%, and it takes 253 more
people to push it past one half. But the question was never about you. Any two people will do, and 23 people make
exactly 253 pairs: the same 253 tries, with only 23 people. The exact count lets people walk in one by one (364 free
days of 365 for the second, 363 for the third ...): after the 23rd the chance that all differ has dropped to 49%.
People are added one at a time, pairs much faster: 71% in a class of 30, 97% for 50. The extension is the reality
check: at the 2018 World Cup, 32 squads of 23 players, exactly 16 squads had two players born on the same day (in one
of them, twin brothers), and the honest note that real birthdays are not evenly spread, which only helps a little.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,706 characters (1,986 with numbers spelled out): ~127 s of speech, ~2:13 with pauses and the end tail, 4 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** 23 մարդ հավաքիր մի սենյակում։ Հավանականությունը, որ նրանցից գոնե երկուսը ծնվել են տարվա նույն օրը, կեսից մեծ է։

**2. yourself.** Դժվար է հավատալ, որովհետև պատկերացնում ես քեզ՝ կա՞ այստեղ մեկը, որը ծնվել է հենց իմ օրը։ Դրա հավանականությունն իսկապես փոքր է՝ մոտ 6 տոկոս։ Որ այն կեսից անցնի, պետք է ևս 253 մարդ։

**3. pairs.** Բայց հարցը քո մասին չէր։ Բավական է, որ համընկնի ցանկացած երկու մարդու ծննդյան օրը։ Հաշվենք զույգերը՝ առաջինը կարող է համընկնել մյուս 22-ից յուրաքանչյուրի հետ, երկրորդը՝ մնացած 21-ի, և այսպես շարունակ։ Ստացվում է ուղիղ 253 զույգ։ Նույն 253 փորձը՝ ընդամենը 23 հոգով։ *[pause 1.5 s]*

**4. enter.** Հիմա հաշվենք ճշգրիտ։ Մարդիկ հերթով մտնում են սենյակ։ Որ համընկնում չլինի, երկրորդին մնում է 365 օրից 364-ը, երրորդին՝ 363-ը, չորրորդին՝ 362-ը։ Ազատ օրերը պակասում են, և այս կոտորակներն իրար բազմապատկելիս արդյունքն արագ փոքրանում է։ 23-րդ մարդուց հետո հավանականությունը, որ բոլորի օրերը տարբեր են, իջնում է 49 տոկոսի։ Ուրեմն մնացած 51 տոկոսում գոնե մեկ համընկնում կա։ Սա կոչվում է ծննդյան օրերի պարադոքս։ *[pause 1.5 s]*

**5. grows.** Մարդիկ ավելանում են մեկ-մեկ, իսկ զույգերը՝ շատ ավելի արագ։ 30 հոգանոց դասարանում արդեն 435 զույգ կա, և հավանականությունը 71 տոկոս է։ 50 հոգու դեպքում՝ 97 տոկոս։ Իսկ 70 հոգու դեպքում համընկնումը գրեթե անխուսափելի է։

**6. football.** Իսկ իրականո՞ւմ։ Ռուսաստանում անցկացված ֆուտբոլի աշխարհի առաջնությանը մասնակցում էր 32 հավաքական՝ ամեն մեկում 23 ֆուտբոլիստ։ Նույն օրը ծնված խաղացողներ կային ուղիղ 16 հավաքականում՝ կեսում։ Ճիշտ է, դրանցից մեկում նրանք երկվորյակ եղբայրներ էին։ *[pause 1 s]*

**7. honest.** Հաշվելիս ենթադրեցինք, որ տարվա բոլոր օրերը հավասար հավանական են։ Իրականում տարվա որոշ օրերին ավելի շատ երեխա է ծնվում, բայց դա համընկնումը միայն մի փոքր ավելի հավանական է դարձնում։

**8. takeaway.** Հաջորդ անգամ, երբ 23 հոգի հավաքվեք, հարցրու բոլորի ծննդյան օրը։ Զուգադիպությունը հազվադեպ չէ, երբ զույգերը շատ են։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards): 0 errors, 0 hints.

## Facts (checked)

Full sheet with sources, confidence and retellings to avoid: `FACTS.md`. In short:

- **Every probability and count** (51%, 6%, 253 others, 253 pairs, 364/365 ..., 49%, 435 pairs and 71%, 97%, 99,9%):
  the exact formula 1 - (365/365)(364/365)...; recomputed with fractions on 2026-12-06. Cross-checks: Berresford,
  *Mathematics Magazine* 53(5), 1980, Table 1 ("23 ... .5073"),
  https://stat.ethz.ch/education/semesters/as2011/bio/birthday.pdf; and the Armenian teaching paper of A. Minasyan
  (ASPU, «Մաթեմատիկան դպրոցում», 2024): «Երբ n = 23, ապա համընկնման հավանականությունը լինում է 50,7 %»,
  https://mathinschool.aspu.am/index.php/mathinschool/article/download/37/33/70
- **"The same 253 tries"** is an intuition (medium): 253 other people give 50.05% for your own birthday; 253 pairs
  treated as separate tries would give the same 50.05%; the exact value for 23 people is 50.73%. The next beat does
  the exact count.
- **World Cup 2018** (medium-high): 32 squads of 23; 16 with a shared birthday. Counted here from the squad tables of
  https://en.wikipedia.org/wiki/2018_FIFA_World_Cup_squads and found independently in
  https://tomrocksmaths.com/2019/02/15/birthday-paradox-england-football-team-2018-world-cup/ ("there are 16 squads
  with a shared birthday pair"). FIFA's own PDF could not be downloaded. The 16: Russia (the Miranchuk twins,
  17 October); Iran, Morocco, Portugal (Ronaldo and Manuel Fernandes, 5 February), Spain; Australia, France, Peru;
  Croatia, Nigeria; Brazil, Costa Rica; Germany, South Korea; England; Poland.
- **Uneven birthdays help only a little:** Berresford 1980: "the probability of a shared birthday is least for the
  uniform distribution"; with New York State's 1977 births, 23 people give .5101 instead of .5073.
- **Left out:** who posed the problem first (von Mises, 1939, by Berresford's account), the other World Cups (18, 18
  and 19 of 32 by the same count; the BBC counted 16 for 2014 from FIFA's list), leap days and twins in the model.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-330. The **ring**: 23 heads on a circle, centre (540, 700), radius 310. The **year grid**: 12 month
rows by up to 31 day columns, 27 px cells, x 170-1007, y 560-884 (month initials at x 100-160). The **bar**:
x 90-990, y 215-285, with a dashed mark at x 540 for 50%.

**Colours (one meaning each).** Teal = "all different so far" (free days, the safe part of the bar, ordinary pair
lines). Pink = a match (a shared day, the matching part of the bar, squads with a pair). Yellow = you (only in the
second beat) and highlighter. Mint = the calendar and the football board. Heads: skin fill, ink outline, hair caps in
ink, grey, teal, pink and yellow so that 23 heads are 23 different people.

**The 23 people are the same objects all the way through.** They stand in the ring (hook), become the nodes of the
253-line web (pairs), queue up and hop into the calendar (enter), shrink into a class picture (grows), and jump back
into the ring for the last frame. The 253 dots of the second beat are the same objects that become the 253 lines of
the third.

**What is computed and what is drawn.** All numbers come from the exact formula (table in `FACTS.md`). The birthdays
on the grid are one seeded draw (`numpy.random.default_rng(509)`, 23 integers from 0 to 364): if that draw contains a
collision it is shown, if not it is not added. The uneven tint in the honesty beat is a schematic weekly rhythm,
tagged «սխեմա».

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption band (screen y 1190-1420) or under it. During every push-in and pull-back, keep that part of the screen empty: aim the move so that only background lands there, fade what would cross it (as `scenes/monty_hall.py` does with its floor), or keep the zoomed picture inside a window with cream rectangles drawn over the rest (the map Short's plan uses this). The frame scales in the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates, about 14.5 characters a second with numbers spelled out):

1. **hook (about 9 s). Frame 0 = thumbnail.** Title: «23 մարդ» (brand font, 96 px, y 185-270) and «նույն ծննդյան
   օ՞րը» (pink, 60 px, y 275-330; Noto, because the brand font has no «՞»). Ring of 23 heads, 68 px each. Heads 5 and
   16 (counted clockwise from the top) are joined by a pink chord, 6 px, with a cake icon (56 px) at its middle; both
   at 40% opacity until «գոնե երկուսը», then full, ding. Counter 1 -> 23 in the ring's centre (120 px digits) on
   «23 մարդ»; a ring gauge around the cake fills to just past half and «51%» lands on «կեսից մեծ». The counter
   fades as the chord brightens, so the centre is never crowded.
2. **yourself (about 14 s).** Push-in (whoosh) to the bottom head = you: yellow ring 10 px, label «դու» (48 px)
   under it. Back to full frame while 22 thin teal lines (3 px) fan from you, each ending in a small question mark;
   on «6 տոկոս» they turn grey one by one in a sweep (0.8 s) and «6%» (80 px, ink) lands beside you, ding. On «253
   մարդ» the ring moves up and shrinks (centre (540, 470), radius 190, heads 44 px) and the **block** pours in: 253
   dots (radius 13, cream fill, ink outline) in 23 columns by 11 rows on a 40 px pitch, x 80-1000, y 700-1140, row
   by row in 1.5 s; counter 22 -> 253 at the block's top right; a dashed ink outline closes around it.
3. **pairs (about 19 s + 1.5 s pause). Showcase, part 1.** The yellow ring and grey lines leave. Five random pairs
   flash pink chords (0.25 s each). Then the fans: head 1 throws 22 chords (pluck1), head 2 throws 21 (pluck2), head
   3 (pluck3), head 4 (pluck4), then heads 5-22 in a 1.2 s sweep. Each chord is one block dot that flies up between
   its two heads and stretches into a 2 px teal line, so the block drains while the web fills and the ring grows
   back to radius 310. Counter at the top (y 200-300): «22», «22 + 21», «22 + 21 + 20», then a fast ticker to «253
   զույգ», ding on the last chord. The finished web: 253 lines at 55% opacity so the heads stay readable. Label
   «23 մարդ» under the ring (y 1060-1110).
4. **enter (about 33 s + 1.5 s pause). Showcase, part 2.** Chords retract into the heads; heads (now 44 px) hop into
   a queue at y 990-1150, x 60-520, beside a door frame at x 560-640. Grid draws itself row by row (0.8 s); bar draws
   teal with «բոլորը տարբեր · 100%». People 1-4 enter on the spoken numbers (one hop each, 0.4 s, landing on their
   seeded day cell; the cell turns teal); chips «364/365», «363/365», «362/365» (white cards, 48 px digits) line up
   at y 330-410 with multiplication signs. People 5-22 enter 0.15 s apart on «պակասում են»; the chips scroll left and
   fade; the teal part of the bar shrinks from the right, the pink part «կա համընկնում» grows, the percentage over
   the teal part ticks down. On «23-րդ» the teal part stops at «49%»; on «51 տոկոսում» the pink part crosses the
   50% mark, flashes, «51%» lands, **chime** into the pause. Screen title «Ծննդյան օրերի պարադոքս» (brand font,
   64 px) at y 440-520 on its words; source line «հաշվարկ՝ 365 օր, բոլոր օրերը հավասար հավանական» at y 905-935.
5. **grows (about 17 s).** Grid and queue shrink into the bottom-left corner (x 60-330, y 960-1160). The bar turns
   upright and lands as the point (23; 51%) of a chart: axes x 110-720, y 330-900, x label «մարդ» with ticks at 0,
   23, 30, 50, 70; y label «հավանականություն» with ticks at 0, 50, 100%; the curve is the exact formula, drawn as the
   voice reaches each number, markers «23 · 51%», «30 · 71%», «50 · 97%», «70 · 99,9%». Right side: two columns on
   one scale (1,3 px per unit), baseline y 900: teal «մարդ» at x 800-860 and pink «զույգ» at x 900-960. The pink one
   is 329 px at 253 pairs, 566 px at 435, and at 1 225 it has left the top of the frame; a counter beside it shows
   the number («435 զույգ», «1 225 զույգ», «2 415 զույգ»). The teal one never passes 91 px. A small class picture
   (6 by 5 heads, 30 px each) sits under the chart at «30 հոգանոց դասարանում».
6. **football (about 17 s + 1 s pause).** Zoom out and pan right (whoosh) to the board: mint card x 60-1020,
   y 360-1000; 32 shirts (white, ink outline, 84 px wide) in 8 columns (groups) by 4 rows, «23» on each. One shirt
   opens into a tiny ring of 23 dots on «23 ֆուտբոլիստ». On «Նույն օրը ծնված» the 16 squads flip to pink (0.12 s
   apart, swish on the first), counter «0 / 32» -> «16 / 32» at y 230-320, ding. Which shirts (column = group A-H,
   rows in the order of the squad page): A: row 2 (Russia). B: all four. C: rows 1, 3, 4. D: rows 2, 4. E: rows 1, 2.
   F: rows 1, 3. G: row 2. H: row 3. On «կեսում» the pink ones slide left, the white ones right. Chip under the
   board (y 1010-1080): «Պորտուգալիա՝ Ռոնալդուն և թիմակիցը, 5 փետրվարի»; on «երկվորյակ եղբայրներ» the Russia shirt
   opens, two identical heads lean out, chip «Ռուսաստան՝ երկվորյակներ, 17 հոկտեմբերի». Source line «Աշխարհի
   առաջնություն, 2018 · հայտացուցակների հաշվարկ» at y 1100-1130.
7. **honest (about 13 s).** Board shrinks to the top right; the grid returns to x 170-1007, y 470-794, all cells one
   mint, label «բոլոր օրերը հավասար»; on «Իրականում» the weekly rhythm of tints appears, tag «սխեմա». The bar at
   y 850-920 with its pink edge at «50,7%»; the edge moves 3 px to «51,0%» under a round lens (radius 90, 4x). Source
   line «Berresford, 1980 · Նյու Յորք նահանգ, 1977 թ. ծնունդներ» at y 960-990.
8. **takeaway (about 8 s).** Pull back (whoosh); the 23 heads jump from the grid into the frame 0 ring. Date bubbles
   over six heads on «հարցրու»: four different dates, «3 մայիսի», «12 հունվարի», «8 մարտի», «30 նոյեմբերի», and over
   heads 5 and 16 the same date twice, «21 սեպտեմբերի» (the pair of frame 0). Screen line «Զուգադիպությունը հազվադեպ չէ, երբ զույգերը
   շատ են» (two lines, 60 px) in the title zone; the web redraws in 1 s, the chord of heads 5 and 16 in pink with the
   cake. Loop: after `T.end_card + 0.2` the web fades to that one chord and the hook title returns.

## Sound plan

13 cues, reveals only:

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | hook | the cake pops between the two heads | ding |
| 2 | yourself | push-in on "you" | whoosh |
| 3 | yourself | «6%» lands | ding |
| 4-7 | pairs | the first four fans of chords | pluck1, pluck2, pluck3, pluck4 |
| 8 | pairs | the last chord, «253 զույգ» | ding |
| 9 | enter | the pink part crosses 50%, «51%», into the pause | chime |
| 10 | football | zoom out to the board | whoosh |
| 11 | football | the first shirt flips | swish |
| 12 | football | «16 / 32» lands | ding |
| 13 | takeaway | pull back to the ring | whoosh |

Nothing on people entering, chips, markers of the chart or the lens.

## Assets

- **Drawn in the scene file:** the head token (circle, hair cap, eyes, mouth with three states: smile, surprised,
  thinking), chords, the dot block, the year grid with month initials («հնվ», «փտվ», «մրտ», «ապր», «մյս», «հնս»,
  «հլս», «օգս», «սեպ», «հոկ», «նոյ», «դեկ»), the door, the bar, the chart, the football shirt, the lens, speech
  bubbles. No full-body characters are needed: 23 faces that react are the cast.
- **OpenMoji:** birthday cake `1F382`, into `birthday_paradox/assets/openmoji/` with a `credits.json` in the format
  of `waiting/assets/credits.json`.
- **Computed:** the probability table (exact formula), the seeded 23 birthdays, the squad list above.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):** «նույն
  ծննդյան օ՞րը», «դու», «253 զույգ», «23 մարդ», «բոլորը տարբեր», «կա համընկնում», «մարդ», «հավանականություն»,
  «զույգ», the month initials, «բոլոր օրերը հավասար», «սխեմա», «Պորտուգալիա՝ Ռոնալդուն և թիմակիցը, 5 փետրվարի»,
  «Ռուսաստան՝ երկվորյակներ, 17 հոկտեմբերի», the five dates of the last beat.

## Questions for Hayk

- **BP1, the name:** «ծննդյան օրերի պարադոքս» (plain) or «տարեդարձի պարադոքս» (the form used in the ASPU teaching
  paper)? It is said once and shown as the screen title.
- **BP2, «Նույն 253 փորձը՝ ընդամենը 23 հոգով»:** the bridge between "253 people for my birthday" and "253 pairs". It
  is an intuition, not an exact statement (the plan and the fact sheet say so). Keep it?
- **BP3, the tournament without its year:** the voice says «Ռուսաստանում անցկացված ֆուտբոլի աշխարհի առաջնությանը»,
  the year 2018 is on the source line (the script rule about dates). Would you rather hear «2018 թվականի»?
- **BP4, an Armenian squad as the local anchor:** now the anchor is «30 հոգանոց դասարան». Wikipedia's current Armenia
  squad list (November 2026, 28 players) shows two players born on 29 January; it was not checked on ffa.am and 28 is
  not 23, so it is not in the script. Want it checked properly and added to the football beat?
- **BP5, names on screen:** the chip names Ronaldo («Ռոնալդուն և թիմակիցը, 5 փետրվարի»). Fine, or no real names?
- **BP6, month initials** on the grid («հնվ», «փտվ», ...): your preferred short forms?
- BP7 (24 Dec): labels to check: «ազատ է N օր», «253 մարդ = 253 զույգ», «ևս 253 մարդ».
- BP8 (24 Dec): the voice says «Նույն 253 փորձը՝ ընդամենը 23 հոգով»; pairs are not independent, so exact would be «Գրեթե նույնքան փորձ՝ ընդամենը 23 հոգով» (one sentence of new voice).

## Animation plan (v4, 3D studio, 2026-12-24)

Probability is a long cake: pink icing is "somebody shares a birthday", blue is "all different", the mark in the middle is one half. All numbers are computed in the code.
- **0-19 s:** a party with 23 guests, 51 %; the doubt: my own 22 pairs give only 6 %.
- **19-46 s:** a theatre: 253 people for a match with me; the big wheel: 23 people and a thread from everybody to everybody are 253 pairs.
- **46-79 s:** guests come through a door one by one and take a day on the wall of 365; blue shrinks from 100 to 49 %.
- **79-97 s:** the tower of pairs; classes of 30, 50 and 70: 71, 97 and 99.9 %.
- **97-114 s:** the 32 squads of the World Cup 2018; twins.
- **114-126 s:** cradles: some days have more births; a loupe on the cake: 50.7 becomes 51.0 %.
- **126-135 s:** the party again: coincidences are not rare when there are many pairs.
Weakest by the director's own judgement: 46-77 s stays in one room; the squads are tiny on a phone.

