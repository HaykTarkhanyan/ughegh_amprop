# Short: Bulls and Cows («Կովիկներ ու ցուլիկներ») - script and plan

First draft, 2026-12-04. Script source: `beats.hy.json`. No voice or render made.

## Hayk's brief

"start preparing a video on the game bulls and cows no need to do much intro it use some icons/images explain the
rules show exmaple i guess enough, maybe a bit context or interesting fact in the end and thats enough". Q5: a
vertical Short, ~1:15-1:45. Q6: the name «Կովիկներ ու ցուլիկներ» (style guide A86).

## v2 (Hayk's review of the v1 draft, 2026-12-11)

Hayk's notes on `render/out/drafts/bulls_cows/BullsCows_v1_draft.mp4`, and how v2 takes them:

- "start immedietly wit hsaying bulls and cows game is ... and show emojis": the hook opens with «"Կովիկներ ու
  ցուլիկներ" խաղը թվեր գուշակելու խաղ է», the cow and ox emojis (OpenMoji 1F404, 1F402) on frame 0.
- "0s not allowed duplicates not allowed" and "make the secret number 1509": BC1 asked, since 1509 has a 0; answer
  "0 allowed anywhere (as in v1)". The rules beat keeps «Զրոն էլ կարելի է», the no-repeats card stays, and the
  5040 secrets and Tanaka's 5,2 stay valid.
- "turns change itn not like all one person then the other": BC3 "First to 4 bulls wins": «Գուշակում եք հերթով՝ մի
  փորձ դու, մի փորձ ընկերդ։ Ով առաջինը 4 ցուլիկ ստանա ... նա էլ հաղթում է։»
- "change look back to our paper style": BC2 "Redraw in Manim" (`manim/scenes/bulls_cows.py`, flat cream); the v1
  Remotion composition is parked in `_parked_compositions/BullsCows.tsx`.
- "around 0:50 make the hidden number bigger and the other also bigger and highlight both places where there are
  matches": in beat `first` both numbers are 160 px cards, the matched places light up in both (teal and a straight
  link for the bull, yellow and a curved link for the cow).
- "pause around 01 10 was too long also say 4 tvanshan durs en galis": `second`'s pause is 2 s (was 4); `nothing`
  says «4 թվանշան դուրս են գալիս».
- "in the end pls mention the game wordle": a new beat `family` (Mastermind with colours, Wordle with letters: green
  = bull, yellow = cow, but Wordle shows which letters).
- The closing line in Hayk's words (BC4 "word for word"): «Քո հերթն է։ Իմ փորձով ասեմ, որ դեռ որտեղ պատմել եմ էս
  խաղի մասին, մարդիկ սկսել են հավեսով խաղալ։ Դե քեզ տեսնեմ։» (ARMENIAN_DECISIONS U9).
- "dont forget to add the outro": the subscribe end card comes from ManimShort (DECISIONS #39).
- "on the right part there is the sidebar for like and so on": the scene centres its content at x 470 and keeps
  everything that matters left of x 900 below y 760.

The new example game (from `tools/non_essential/bulls_cows_example.py`'s rules, opening chosen so guess 2 scores
nothing): secret 1509; 1253 → 1 bull 1 cow (720 left), 4678 → nothing (48 left: 4, 6, 7, 8 out, and since only 0 and
9 were never tried, both are in), 0159 → 1 bull 3 cows (2 left), 1509 → 4 bulls. Four guesses: luckier than the best
strategy's 5,2 on average. Wordle (Josh Wardle, 2021): green = right letter in the right spot, yellow = in the word
but elsewhere (NYT's rules).

Open for Hayk on the v2 review page:

- **BC5:** the closing ends «Դե քեզ տեսնեմ»; you typed "de qez tenam": keep «տեսնեմ» or say the colloquial «տենամ»? Answered 12 Dec: keep «տեսնեմ».
- **BC6 (answered, v4 review):** "lets do centering notamlly just rememebr that there is a sidebar on bottom right but
  for this videos i think its irrelavant": v5 is centred on x 540; AUTHORING.md has the reminder. Also from the v4
  review: the shirt logo smaller (66 -> 56 model px), and the moo at the start too ("i loved it").

## The idea in one paragraph

No intro: a friend has a secret number, guess it in as few tries as possible. The rules in three beats (4 different
digits, 0 allowed; bull = right digit in the right place, cow = right digit in the wrong place, only the counts are
told; play until 4 bulls, fewest guesses wins). One real game, watched with the secret visible to the viewer: 1234,
then a pause where the viewer scores 5678 (nothing), which tells the guesser that the fourth digit is 9 or 0; a
counter shows the candidates falling 5040 -> 72 -> 12 -> 1, and guess 5 wins. The extension ties to the example: the
best possible strategy needs about 5.2 guesses on average, and Mastermind grew out of this game. Close: your turn.

## Decisions in this draft (mine, for Hayk to check)

- **Rules variant:** 4 different digits, 0 allowed anywhere, so 10 x 9 x 8 x 7 = 5040 secrets; this is the variant
  the 5.2 result is about (MOO).
- **Address:** singular «դու», as in the other Shorts.
- **Digits are spoken one by one in words** («մեկ, զրո, երկու, երեք»), shown as digits on screen; a TTS voice reads
  "1023" as a number («հազար քսաներեք»). The rule "numbers as digits" (README) has the exception "words where the
  spoken form is the point"; counts (1 ցուլիկ, 5040, 72) stay digits.
- **The example:** secret 1023 from `tools/non_essential/bulls_cows_example.py` (opening 1234 and 5678, then minimax
  guesses that fit every answer). Chosen because guess 2 gets nothing, which gives the one clean deduction a Short
  has room for. Its full game: 1234 1B2C (216 left), 5678 0B0C (72), 0124 1B2C (12), 0213 1B3C (1), 1023 4B0C.
- **One pause** (4 s, beat `second`): the viewer scores 5678 against the visible secret. No other pause: the old
  8-12 s target was struck (Hayk, 2026-12-04, DECISIONS #32).
- **No local anchor yet** (README rule: one per script). Options: a secret with meaning, or a line on playing it on
  school notebooks here, if Hayk can confirm that from experience.
- **Icons:** Twemoji cow 1f404 and bull 1f402 (15.1.0, as in the Idiot Brain decks); one Commons photo of a
  Mastermind board for the fact beat (licence in `assets/credits.json`).

## Facts

- Mastermind (1970, Mordecai Meirowitz) was developed from Bulls and Cows; MOO was the computer version on early
  mainframes and Unix; the game may be a century or more old, origin unknown
  ([Wikipedia](https://en.wikipedia.org/wiki/Bulls_and_cows),
  [Wikipedia: Mastermind](https://en.wikipedia.org/wiki/Mastermind_(board_game))).
- Best strategy for the 5040-secret game: Tetsuro Tanaka (1996, exhaustive search): "The total number of questions
  (for all 5040 inputs) with the minimum question strategy is 26274, so the average number of questions is 5.213",
  and "it proves that there is no strategy with a smaller number of questions" (the best before was 5.226)
  ([Tanaka's page](https://www.tanaka.ecc.u-tokyo.ac.jp/ktanaka/moo/moo-en.html), read 2026-12-04).
- A "never more than 7 guesses" claim is not supported by the sources found: not used.

## The script (Armenian)

<!-- script:start -->

11 beats, 1,675 characters (1,751 with numbers spelled out): ~118 s of speech, ~2:03 with pauses and the end tail, 2 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** «Կովիկներ ու ցուլիկներ» խաղը թվեր գուշակելու խաղ է։ Խաղում են երկու հոգով՝ ամեն մեկը մի թիվ է մտապահում, ու պետք է մյուսի թիվը գուշակել հնարավորինս քիչ փորձով։

**2. secret.** Թիվը քառանիշ է, և բոլոր թվանշանները տարբեր են։ Զրոն էլ կարելի է, նույնիսկ սկզբում։

**3. score.** Դու ասում ես քո տարբերակը, ընկերդ պատասխանում է։ Ճիշտ թվանշանը ճիշտ տեղում՝ ցուլիկ է։ Ճիշտ թվանշանը սխալ տեղում՝ կովիկ։ Բայց ընկերդ ասում է միայն քանակը, ոչ թե որ թվանշաններն են։

**4. win.** Գուշակում եք հերթով՝ մի փորձ դու, մի փորձ ընկերդ։ Ով առաջինը 4 ցուլիկ ստանա, այսինքն՝ ամբողջ թիվը գուշակի, նա էլ հաղթում է։

**5. first.** Ահա մի խաղ։ Գաղտնի թիվը՝ մեկ, հինգ, զրո, ինը։ Մենք այն տեսնում ենք, գուշակողը՝ ոչ։ Առաջին փորձը՝ մեկ, երկու, հինգ, երեք։ Մեկն իր տեղում է՝ 1 ցուլիկ։ Հինգը կա, բայց ուրիշ տեղում՝ 1 կովիկ։

**6. second.** Երկրորդ փորձը՝ չորս, վեց, յոթ, ութ։ Կանգնեցրու և հաշվիր՝ քանի՞ ցուլիկ, քանի՞ կովիկ։ *[pause 2 s]*

**7. nothing.** Ո՛չ ցուլիկ կա, ո՛չ կովիկ։ Սա էլ է օգտակար՝ 4 թվանշան դուրս են գալիս։ Առաջին փորձից գիտենք, որ դրա թվանշաններից երկուսը կան գաղտնի թվում։ Իսկ չփորձված մնացել են միայն զրոն ու ինը, ուրեմն երկուսն էլ կան։

**8. narrow.** Յուրաքանչյուր պատասխանից հետո հնարավոր թվերը քչանում են։ Սկզբում դրանք 5040 են, առաջին փորձից հետո՝ 720, երկրորդից հետո՝ 48։ Երրորդ փորձը՝ զրո, մեկ, հինգ, ինը՝ 1 ցուլիկ, 3 կովիկ, ու մնում է ընդամենը 2 թիվ։ Չորրորդ փորձը՝ 4 ցուլիկ։

**9. fact.** Մեր գուշակողի բախտը բերեց՝ 4 փորձ։ Լավագույն հնարավոր ռազմավարությամբ միջինում պետք է մոտ 5,2 փորձ, և ապացուցված է, որ ավելի լավը չկա։

**10. family.** Այս հին խաղից է ծնվել «Մաստերմայնդը»՝ թվանշանների փոխարեն գույներով։ Իսկ «Վորդլ» խաղում նման գաղափար է բառերով՝ կանաչը ցուլիկ է, դեղինը՝ կովիկ, միայն թե այնտեղ տեսնում ես, թե որ տառերն են։

**11. close.** Քո հերթն է։ Իմ փորձով ասեմ, որ դեռ որտեղ պատմել եմ էս խաղի մասին, մարդիկ սկսել են հավեսով խաղալ։ Դե քեզ տեսնեմ։

<!-- script:end -->
