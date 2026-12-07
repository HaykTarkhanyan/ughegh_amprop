# Short: Everyone's shares add up to more than 100% - script and plan

Draft for Hayk's review, 2026-12-07. Fourth of five Shorts from chapter 2 (memory) of Dean Burnett's "The Idiot
Brain" (webinar 2, «#2 Հիշողություն | Ապուշ ուղեղը», frames 37-39: "Of course I remember it, it was my idea!", with
the group-project poll and the "140%" frame). Script source: `beats.hy.json`. No voice yet. To be drawn in Manim
(DECISIONS #42, #44); the `visual` field of every beat is the storyboard, the "Animation plan" below has the layout.
Facts: `FACTS.md` (every claim read in its source; one number of the webinar slide had to be re-sourced, see there).

Long companion: the webinar 2 recording, https://youtu.be/snuVWhMQwX8. The link goes into the description and the
Short's "Related video" (PUBLISHING.md), not into the voice; the `long_pointer` beat names what only the webinar has.

## The idea in one paragraph

After a group project, ask everyone what percent of the work they did: the answers usually add up to more than 100.
American researchers asked 699 business-school students who studied in groups; the sums ran consistently over
100%, and in groups of eight or more they passed 140%. The classic is a 1979 experiment with 37 married couples and
20 shared activities (who makes breakfast, who washes the dishes, who takes out the rubbish): 27 of the 37 couples
had together "done" more than there was to do, by a small margin, on 16 of the 20 activities. The turn: it looks
like bragging, but the list also had bad things, such as who starts the arguments, and there too each spouse claimed
the larger share. So it is not vanity, it is memory: you remember everything you did and only the part of the
other's work that you saw (the spouses wrote down about 11 examples of their own contributions and 8 of the
partner's), which is also why bigger groups over-claim more. The book calls it the egocentric bias. The extension is
the antidote and its price: asked first to recall what each member did, people claim less, but those who really did
a lot end up less happy with their group.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,691 characters (1,768 with numbers spelled out): ~119 s of speech, ~2:03 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Խմբային աշխատանքից հետո հարցրու ամեն մեկին՝ քանի՞ տոկոսն ես դու արել։ Պատասխանների գումարը սովորաբար 100-ից շատ է ստացվում։

**2. students.** Ամերիկացի հետազոտողները նույն հարցը տվեցին բիզնես-դպրոցի 699 ուսանողի, որոնք խմբերով էին պարապում։ Պատասխանների գումարը կայուն անցնում էր 100 տոկոսը։ Իսկ ութ և ավելի հոգանոց խմբերում այն 140 տոկոսից էլ շատ էր։ *[pause 1 s]*

**3. couples.** Դասական փորձում 37 ամուսնական զույգի հարցրին 20 համատեղ գործի մասին՝ ով է նախաճաշ սարքում, ով է աման լվանում, ով է աղբը թափում։ 37 զույգից 27-ը միասին ավելին էր «արել», քան կար անելու։ Ավելցուկը մեծ չէր, բայց երևում էր 20 գործից 16-ում։

**4. not_bragging.** Թվում է՝ մարդիկ պարզապես իրենց գովում են։ Բայց ցուցակում կային նաև վատ բաներ, օրինակ՝ ով է վեճերը սկսում։ Այստեղ էլ ամեն մեկն իր բաժինն ավելի մեծ էր համարում։ Ուրեմն սա պարծենկոտություն չէ։

**5. why.** Պատճառը հիշողությունն է։ Քո արածը հիշում ես ամբողջությամբ՝ ամեն լվացած ափսեն։ Իսկ ուրիշի արածից հիշում ես միայն այն, ինչ տեսել ես։ Երբ ամուսիններին խնդրեցին օրինակներ գրել, ամեն մեկը միջինում հիշեց իր արածից մոտ 11 օրինակ, իսկ կողակցի արածից՝ 8։ Դրա համար էլ ինչքան մեծ է խումբը, այնքան մեծ է ավելցուկը՝ ավելի շատ է ուրիշների արածը, որ չես տեսել։ Դին Բըրնեթի գրքում սա կոչվում է եսակենտրոն շեղում։ Դու չես ստում՝ անկեղծորեն այդպես ես հիշում։

**6. fix.** Հակաթույն էլ կա։ Երբ մարդկանց նախ խնդրում էին հերթով մտաբերել, թե ինչ է արել խմբի ամեն անդամը, նրանք իրենց բաժինն ավելի համեստ էին գնահատում։ Միայն թե նրանք, ովքեր իսկապես շատ էին արել, դրանից հետո պակաս գոհ էին իրենց խմբից։

**7. long_pointer.** Իսկ ինչպես ստուգեցին Նիքսոնի խորհրդականի հիշողությունը գաղտնի ձայնագրություններով և ինչու բռնածդ ձուկը տարեցտարի մեծանում է, տե՛ս երկար տեսանյութում։ *[pause 1 s]*

**8. takeaway.** Հաջորդ անգամ, երբ թվա, թե ամեն ինչ դու ես արել, հիշիր՝ բոլորին է թվում, թե իրենք են ավելի շատ արել։ Ու բոլորն անկեղծ են։

<!-- script:end -->

Armenian lint (`lint_armenian.py --style` on the narration, the screen lines and every on-screen label quoted in the
storyboards and in this plan): 0 errors, 1 hint kept: `filler-simply` on «մարդիկ պարզապես իրենց գովում են», where
«պարզապես» means "nothing more than" (approved, style guide A72). `python tools/validate_episode.py mem_fair_share
--stage script`: OK.

## Facts (checked)

Full sheet with quotes, confidence, corrections and retellings to avoid: `FACTS.md`. In short:

- **The couples:** Ross & Sicoly, Journal of Personality and Social Psychology, 1979,
  https://doi.org/10.1037/0022-3514.37.3.322, read in full ("The subjects were 37 married couples living in
  student residences"; 20 activities; "Twenty-seven of the 37 couples showed some degree of overestimation";
  "overestimation occurred on 16 of the 20 items on the questionnaire, including negative items - for example,
  causing arguments that occur between the two of you"; "subjects provided more examples of their own (M = 10.9)
  than of their spouses' (M = 8.1) inputs"; "the magnitude of the overestimation was relatively small").
- **The 699 students, "more than 140%", bigger groups over-claim more, the antidote:** Schroeder, Caruso & Epley,
  Journal of Experimental Psychology: Applied, 2016, https://doi.org/10.1037/xap0000080 (abstract), with the
  numbers from the authors' universities: UC Berkeley Haas, 7 March 2016,
  https://newsroom.haas.berkeley.edu/research/like-to-thank-myself-2/ ("699 MBA students enrolled in a negotiations
  course"; "The percentages consistently added up to more than 100 percent"; "Teams with eight or more members
  claimed credit totaling more than 140 percent") and Chicago Booth Review, 13 October 2015,
  https://www.chicagobooth.edu/review/why-teams-overinflate-their-contributions
- **The antidote's price:** Caruso, Epley & Bazerman, Journal of Personality and Social Psychology, 2006,
  https://doi.org/10.1037/0022-3514.91.5.857, read in full ("members who contributed much to the group outcome are
  actually less satisfied and less interested in future collaborations after considering others' contributions").
- **The name "egocentric bias" and "it is not lying":** the book, chapter 2 (note: Greenwald, 1980).
- **Medium-confidence rows used:** the 699 students and "more than 140%" (two university news pages, not the paper
  itself, which is behind a paywall); «Պատճառը հիշողությունն է» (Ross & Sicoly call their own evidence for the
  cause "suggestive"); «բիզնես-դպրոցի» for an MBA course.
- **The webinar's "140%" re-sourced:** frame 39 gives 140% as the sum of co-authors' estimates (Caruso et al., 2006,
  through Veritasium). In that paper 140.44% is an index (each author's claim times the number of authors), and
  the authors write that comparing it with 100% "is inappropriate". The Short takes its 140% from the 2016 study
  of study groups instead. Details in `FACTS.md`.
- **Left out:** the book's other ego biases (choice-supportive, hindsight, self-generation, fading affect), John
  Dean, the fish (the pointer teases these two), the 2020 home-schooling poll from the Veritasium video.

## Animation plan

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-340. Source line at y 352 (28 px, grey). Main zone y 400-1150. The "whole" is one outlined bar (x
120-880, y 520-620) that returns in four beats; the people sit or stand under it (y 760-1120).

**Colours (one meaning each).** Teal = the real whole and the other person (the outlined 100% bar and its dashed
ghost, the husband's slash, the strip «նրա արածը», check marks). Yellow = "mine" (blocks, the wife's slash, the
strip «իմ արածը») and the highlighter. Pink = what is counted twice (the overhang, the stretch between two slashes,
«140%+», «27-ը 37-ից») and the brain character. Mint = furniture. Dark frames = what you did not see.

**The place and the people.** Two places, both lived in (`_reference_interleaved_books/ANALYSIS.md`, sections 4
and 9): the students' table with a laptop, a poster tube and coffee cups (the hook, `students`, `fix`, the
takeaway), and a kitchen with a couple standing back to back (`couples`, `not_bragging`). Four students as
`Person`s from the waist up; the husband and wife as full `Person`s of about 380 px. The camera goes into the
wife's head once (`why`): an editing desk with the brain character and two film strips. **The brain** is the
channel mascot redrawn in the paper look inside the scene file, about 240 px wide.

**Camera.** Five changes of scale: out to the hall of tables (students, whoosh), in on the table of eight
(students, eased, silent), a slide to the kitchen (couples, no zoom), into the head (why, whoosh), back out to the
students' table (fix, whoosh).

**Camera and the caption band.** A camera move scales the whole picture, so it can push drawings into the caption
band (screen y 1190-1420) or under it. During every push-in and pull-back keep that part of the screen empty: aim
the move so that only background lands there, fade what would cross it, or keep the zoomed picture inside a window
with cream rectangles over the rest. The frame scales in the storyboards are intentions; adjust them to this rule.

Beat by beat (durations are estimates from the text, about 14.5 characters a second; the timeline will give the real
ones). Words in « » are the spoken words that start a move.

1. **hook (about 8 s). Frame 0 = thumbnail.** Title, two lines centred at y 190-340: «Բոլորի բաժինները միասին»
   (ink, 68 px) and «100%-ից շատ են» (ink on a yellow highlighter bar, 84 px). The outlined bar with «ամբողջ
   աշխատանքը» and «100%» under its ends; three blocks inside, the fourth hanging over the right end with a pink
   overhang; four students behind the table, each lifting a block as the microphone card passes. No numbers on the
   blocks.
2. **students (about 15 s + 1 s pause).** Pull back (whoosh) to a hall of study tables (Heads of 34 px in groups of
   three, five, eight), counter «699 ուսանող»; a small bar with a pink overhang over every table, longer over the
   bigger groups. Push in on a table of eight: eight yellow blocks slide into the big bar, the sixth crosses the
   100% mark (pluck1, pluck2, pluck3 on blocks six to eight), the frame stretches and leaves a dashed teal ghost
   at 100%; the counter ticks 100 -> «140%+» (120 px, pink) with the **chime**, into the pause. Source line
   «Schroeder, Caruso & Epley, 2016 · 699 ուսանող». The viewer's task in the pause: compare the pink part with the
   ghost.
3. **couples (about 16 s). The showcase, part 1.** The kitchen; husband and wife back to back with clipboards. The
   strip of twenty round chore cards (y 420-520). For the pan, the plate and the rubbish bag in turn: the card drops
   to the centre, the answer line draws itself (x 190-890, y 720; ends «հիմնականում կինը» and «հիմնականում
   ամուսինը»), her yellow slash lands nearer her end, his teal slash nearer his, and the stretch between the two
   slashes turns pink (three different widths, one tiny). Thirty-seven pairs of Heads (40 px), twenty-seven get a
   short pink bar, counter «27-ը 37-ից» (72 px, ding); one bar shown big: it is short. The 5 x 4 grid of chore
   cards, sixteen marked, counter «16-ը 20-ից». Source line «Ross & Sicoly, 1979 · 37 զույգ, 20 գործ».
4. **not_bragging (about 13 s). The showcase, part 2.** Medals on both chests. Four cards flip to their dark side:
   colliding speech bubbles, a sock, an alarm clock with a tapping foot, a frowning face. The arguments card and
   the answer line again; both slashes hover; they land as before and the stretch between them turns pink (thud).
   The two look at each other for the first time; the medals roll away; a drawn cross on a small medal card.
   Source line «Ross & Sicoly, 1979».
5. **why (about 29 s).** Push into the wife's head (whoosh), match cut to the editing desk (porthole card x 90-990,
   y 400-1150), the brain (240 px) with two film strips: «իմ արածը» (yellow edge, y 520-640), every frame filled;
   «նրա արածը» (teal edge, y 760-880), mostly dark frames with a closed-door icon, pictures only where a small eye
   is open. Two sheets and counters «մոտ 11» and «մոտ 8» (ding). The lower strip splits into two, four, seven thin
   dark strips while a small bar with a growing pink overhang stands beside the stack. Screen line «եսակենտրոն
   շեղում (egocentric bias)», source line «Ross & Sicoly, 1979՝ 10,9 և 8,1 · Դին Բըրնեթ, «Ապուշ ուղեղը»». The
   brain holds up the two strips and shrugs.
6. **fix (about 17 s).** Pull out (whoosh) to the students' table and the bar with its overhang. The student at the
   left turns to each teammate; a card of two or three drawn deeds pops over each; the dark frames in a small
   thought bubble fill. The yellow blocks shrink, the row slides left, the overhang becomes a thin sliver (it does
   not vanish) and a teal check lands (ding). Three lean back smiling; the one with the longest block looks along
   the row and crosses the arms, face 'flat'. Source line «Schroeder, Caruso & Epley, 2016 · Caruso, Epley &
   Bazerman, 2006».
7. **long_pointer (about 10 s + 1 s pause).** Two white cards (a witness at a microphone, tag «նկարազարդում», a tidy
   thought bubble and a tape recorder joined by a jagged pink line; a fisherman whose fish grows with every flip of
   the card), then the pill «▶ երկար տեսանյութ» (yellow rounded card x 250-830, y 640-760, ink outline, drawn play
   triangle, 56 px) and the small card «#2 Հիշողություն · «Ապուշ ուղեղը»» (30 px).
8. **takeaway (about 7 s).** The frame 0 picture; the same thought bubble with the full yellow strip pops over each
   of the four students in turn; they laugh; the overhang pulses. The screen line in two lines at y 185-340 (56
   px): «Բոլորին է թվում, թե իրենք են ավելի շատ արել։» and «Ու բոլորն անկեղծ են» on the highlighter. Loop: after
   `T.end_card + 0.2` the bubbles fade and the screen line crossfades to the hook title.

## Sound plan

11 cues, reveals only (levels are set in `render/src/series/sfx.tsx`):

| # | Beat | On | Sound |
|---|---|---|---|
| 1 | students | pull back to the hall of tables | whoosh |
| 2-4 | students | blocks six, seven and eight go past 100% | pluck1, pluck2, pluck3 |
| 5 | students | the counter lands on «140%+», into the pause | chime |
| 6 | couples | the counter lands on «27-ը 37-ից» | ding |
| 7 | not_bragging | the pink stretch on the arguments line | thud |
| 8 | why | push into the head, match cut to the editing desk | whoosh |
| 9 | why | the counters «մոտ 11» and «մոտ 8» | ding |
| 10 | fix | pull out to the students' table | whoosh |
| 11 | fix | the overhang shrinks to a sliver, the check | ding |

Nothing on the hook, the slashes on the answer line (except the one that is the turn), the film strips, labels, the
pill or the takeaway. If it feels busy, drop cue 9 first.

## Assets

- **Drawn in the scene file:** the table with laptop, poster tube and cups; the outlined bar, blocks, the dashed
  ghost, counters; the microphone card; the hall of small tables; the kitchen (counter, sink, stove, bin, window);
  clipboards; twenty round chore cards (pan with egg, plate with bubbles, rubbish bag, basket, washing machine and
  simpler ones) and four dark ones (colliding bubbles, sock, alarm clock, frowning face); the answer line with its
  two end labels and slashes; medals; the editing desk, two film strips with their frame pictures, closed-door and
  eye icons, sheets and pencil; deed cards (chart, page, slide); the witness stand and tape recorder; the
  fisherman and fish; the pill.
- **Characters (`manim/characters.py`):** four students (`Person`s, four tops and hair styles; `show_legs` off or
  hidden by the table); husband and wife (`Person`s); about 60 small `Head`s for the hall and 74 for the
  thirty-seven pairs (hair varied as in `scenes/birthday_paradox.py`); the witness (`Person`, suit); the fisherman
  (`Person`, casual, a hat drawn in the scene file).
- **The brain mascot:** the editor at the desk in `why`, redrawn in the paper look in the scene file after
  `render/public/brand/mascot.png` (the PNG itself is not placed in the picture).
- **No photos, no data files.** Numbers on screen: 100%, 699, 140%+, 37, 27, 20, 16, «մոտ 11», «մոտ 8», 10,9 and
  8,1 on the source line, the years; all in `FACTS.md`. The blocks of the hook and the widths of the pink
  stretches are schematic.
- **OpenMoji (optional, only if a drawing reads worse):** cooking `1F373`, wastebasket `1F5D1`, fish `1F41F`.
  Saved to `mem_fair_share/assets/openmoji/` with a `credits.json` in the format of `waiting/assets/credits.json`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):**
  «Բոլորի բաժինները միասին», «100%-ից շատ են», «ամբողջ աշխատանքը», «699 ուսանող», «140%+», «հիմնականում կինը»,
  «հիմնականում ամուսինը», «27-ը 37-ից», «16-ը 20-ից», «իմ արածը», «նրա արածը», «մոտ 11», «մոտ 8»,
  «նկարազարդում», «#2 Հիշողություն · «Ապուշ ուղեղը»».

## Questions for Hayk

- **MSH1, the 140% of your slide:** frame 39 says the co-authors' estimates summed to 140% (Caruso et al., 2006). The
  paper itself says that number is an index and must not be compared with 100% (`FACTS.md`, "Where the webinar was
  corrected"). The Short uses the 2016 study-group result instead ("more than 140%" in groups of eight or more,
  from two university news pages). Do you want the slide and the notes fixed too? I did not touch them.
- **MSH2, «բիզնես-դպրոցի 699 ուսանողի, որոնք խմբերով էին պարապում»:** for "699 MBA students in study groups". Or
  «մագիստրոսական ծրագրի»?
- **MSH3, «միասին ավելին էր «արել», քան կար անելու»:** my plain wording for "the two claims together exceeded the
  whole". Clear when heard once, or «նրանց բաժինների գումարն ամբողջից մեծ էր»?
- **MSH4, «կողակից»:** for spouse («կողակցի արածից»). Or «ամուսնու կամ կնոջ արածից»?
- **MSH5, «պարծենկոտություն»:** for bragging. Or «գլուխգովանք», «պարծենալ չէ» (your note on frame 39 says «սա
  պարծենալ ... չէ»)?
- **MSH6, «եսակենտրոն շեղում»:** the webinar's term (frame 38), with the English in brackets on screen. The voice
  says it once. OK?
- **MSH7, the hook as a dare:** «հարցրու ամեն մեկին» invites the viewer to try it on their own group. Keep the
  imperative, or tell it as a fact?
- **MSH8, the last sentence of `fix`:** the antidote's price (those who did a lot end up less happy with the
  group). It is true and a little dark. Keep it, or end the beat on the antidote?
- **MSH9, the kitchen couple:** husband and wife with the paper's own end labels («հիմնականում կինը», «հիմնականում
  ամուսինը»). The wife's head is the one the camera enters. Any objection to showing the family argument card (who
  starts the arguments) as the turn?
- **MSH10, a local anchor:** the script has none in words (a group project and a kitchen are the same everywhere).
  If you want one, «կուրսայինից հետո» in the hook is the natural place.
- **MSH11, the pointer:** it teases John Dean and the tapes (frame 40) and the growing fish (frame 44).
- **MSH12, length:** about 2:03. If a cut is needed, the group-size sentence in `why` goes first.
