# Short: Bulls and Cows («Կովիկներ ու ցուլիկներ») - script and plan

First draft, 2026-12-04. Script source: `beats.hy.json`. No voice or render made.

## Hayk's brief

"start preparing a video on the game bulls and cows no need to do much intro it use some icons/images explain the
rules show exmaple i guess enough, maybe a bit context or interesting fact in the end and thats enough". Q5: a
vertical Short, ~1:15-1:45. Q6: the name «Կովիկներ ու ցուլիկներ» (style guide A86).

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
- **One pause** (4 s, beat `second`): the viewer scores 5678 against the visible secret. The README asks for 8-12 s
  of pauses; this script has 4 s plus the beat ends. A second pause ("score 0124") is possible if Hayk wants more.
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

10 beats, 1,388 characters (1,458 with numbers spelled out): ~98 s of speech, ~1:44 with pauses and the end tail, 4 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ընկերդ թիվ է մտապահել։ Քո խնդիրը՝ գուշակել այն հնարավորինս քիչ փորձով։ Սա «Կովիկներ ու ցուլիկներ» խաղն է։

**2. secret.** Թիվը քառանիշ է, և բոլոր թվանշանները տարբեր են։ Զրոն էլ կարելի է, նույնիսկ սկզբում։

**3. score.** Դու ասում ես քո տարբերակը, ընկերդ պատասխանում է։ Ճիշտ թվանշանը ճիշտ տեղում՝ ցուլիկ է։ Ճիշտ թվանշանը սխալ տեղում՝ կովիկ։ Բայց ընկերդ ասում է միայն քանակը, ոչ թե որ թվանշաններն են։

**4. win.** Խաղը շարունակվում է, մինչև բոլոր 4 թվանշանները ճիշտ տեղերում լինեն՝ 4 ցուլիկ։ Հետո դերերը փոխվում են, և հաղթում է նա, ով ավելի քիչ փորձով գուշակեց։

**5. first.** Ահա մի խաղ։ Գաղտնի թիվը՝ մեկ, զրո, երկու, երեք։ Մենք այն տեսնում ենք, գուշակողը՝ ոչ։ Առաջին փորձը՝ մեկ, երկու, երեք, չորս։ Մեկն իր տեղում է՝ 1 ցուլիկ։ Երկուսն ու երեքը կան, բայց ուրիշ տեղերում՝ 2 կովիկ։

**6. second.** Երկրորդ փորձը՝ հինգ, վեց, յոթ, ութ։ Կանգնեցրու և հաշվիր՝ քանի՞ ցուլիկ, քանի՞ կովիկ։ *[pause 4 s]*

**7. nothing.** Ո՛չ ցուլիկ կա, ո՛չ կովիկ։ Սա էլ է օգտակար՝ հինգից ութ թվանշանները դուրս են։ Իսկ առաջին փորձում 3 թվանշան կար, ուրեմն չորրորդը կա՛մ ինն է, կա՛մ զրո։

**8. narrow.** Յուրաքանչյուր պատասխանից հետո հնարավոր թվերը քչանում են։ Սկզբում դրանք 5040 են, երկու փորձից հետո՝ 72, երրորդից հետո՝ 12, չորրորդից հետո՝ ընդամենը մեկը։ Հինգերորդ փորձը՝ 4 ցուլիկ։

**9. fact.** Մեր գուշակողին պետք եղավ 5 փորձ։ Իսկ լավագույն հնարավոր ռազմավարությամբ էլ միջինում պետք է մոտ 5,2 փորձ, և ապացուցված է, որ ավելի լավը չկա։ Այս հին խաղից է ծնվել նաև «Մաստերմայնդը»՝ թվանշանների փոխարեն գույներով։

**10. close.** Հիմա քո հերթն է՝ մի թիվ մտապահիր և խաղա ընկերոջդ հետ։

<!-- script:end -->
