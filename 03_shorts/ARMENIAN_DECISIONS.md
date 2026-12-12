# Armenian decisions

Decisions for the shorts series (03_shorts). They override the armenian-style-guide skill's defaults. Started on
2026-11-26 after the Codex review (X54): the same wording questions kept coming back in several plans, so they are
collected here once. Answers become rows in the table; the open list shrinks.

| ID | Decision | What it means in practice |
|----|----------|---------------------------|
| U1 | The narrator says «դու» to the viewer (Hayk, Q24, 2026-11-26) | Singular imperatives and possessives in every script («փորձիր», «հարցրու», «ընկերդ»); not a deviation to fix |
| U2 | Where's Waldo is «Վալոդ» (Hayk, Q25) | «Որտե՞ղ է Վալոդը» in the voice; our own character design on screen, the real book's art never shown |
| U3 | «փուլ», not «ռաունդ», for the rounds of a proof (Hayk, Q26) | «Քսան փուլից հետո», «Ամեն փուլում», the counter reads «Փուլ 10 / 20» |
| U4 | «գործնականում անհնար» for reversing the crypto maths (Hayk, Q27) | Arrow and closing of `crypto_paint`; the voice keeps «սովորական համակարգիչներով հայտնի չէ» as the qualifier |
| U5 | The zero-knowledge Short opens with Hayk's own colloquial chat line «Աղջի՜, բա իմացա՞ր Վարդուշիկին ով ա պաղպաղակ ուտելու հրավիրել» and «Դու գիտես, որ դա Վազգենչիկն էր» (Hayk, 2026-12-04) | A friend's chat message in spoken Armenian: «ով ա» and the word order stay as written; not a slip to correct to «ով է» |
| U6 | Noise-cancelling headphones are «աղմուկը չեզոքացնող ականջակալներ» (Hayk, NC1, 2026-12-09) | The name in the voice and on screen in `noise_cancelling`; no «ANC» tag |
| U8 | The shawarma order in `spicy_food` is «Կծուն շատ էլի» (Hayk, SF1, 2026-12-10) | A customer's spoken line, colloquial on purpose (the local anchor); «էլի» stays. It replaced «Կծու լինի», which the TTS voice read as a question |
| U9 | The bulls_cows closing is Hayk's own colloquial line, word for word: «Քո հերթն է։ Իմ փորձով ասեմ, որ դեռ որտեղ պատմել եմ էս խաղի մասին, մարդիկ սկսել են հավեսով խաղալ։ Դե քեզ տեսնեմ։» (Hayk, BC4, 2026-12-11) | «էս» and «դեռ որտեղ» stay; not to be made literary («այս», «որտեղ էլ»), which were the other two options |
| U7 | «մարշրուտկա» stays in the voice for a Yerevan minibus (Hayk, NC2, 2026-12-09) | Colloquial on purpose (the local anchor of `noise_cancelling`); not «միկրոավտոբուս» or «երթուղային տաքսի» |
| U10 | own_voice keeps Hayk's two lines word for word (2026-12-12, comments on v7): the hook's inner thought «... և մտածում՝ ըխք, էս ինչ ա ձենս, իսկապե՞ս այսպես եմ խոսում։» and the closing «Վերադառնալով մեր հարցին, այո, այդպես ես խոսում։» | Colloquial on purpose: «ձենս» (spoken for «ձայնս») and «էս ինչ ա» are the listener's own reaction; leave them, and the comma after «հարցին», as written |

## Open questions (waiting for Hayk)

Each question keeps its ID (O2, O3, ...) until it is answered; the U-ids in brackets are review points in the plans.

- **O2:** **«կարեկցանք» for two concepts.** In `yawning` it means the psychological construct *empathy*; in `dmanisi` it
   means *compassion / care*. Keep one word for both, or use a separate word for one of them (or the English term on
   screen at first mention)?
- **O3:** **«ռեգրեսիա դեպի միջինը»** for "regression to the mean" (`regression`, U-i). The glossary has only «գծային
   ռեգրեսիա».
- **O5:** **«զրոյական գիտելիքով ապացույց»** as the name of the idea (`zero_knowledge`, U-ppp).
- **O7:** **«քվերթի»** as the spoken form of QWERTY (`qwerty`, X55); the screen keeps «QWERTY».
- **O8:** **«ավելի ուժեղ ու թավ»** for the plugged-ears voice and «ավելի բարակ, պակաս թավ» for the recording (`own_voice`,
   X53): Codex's candidate wording.
- **O10:** **«սկրինինգ»** (`bayes_test`, U-b): now only on the source line, not in the voice; still OK on screen?
- **O11:** **«Միայն թե «ոչ»-ն էլ է տեղեկություն»** in the zero-knowledge gossip close: natural?
- **O12:** **How the voice reads «ճ»-ի / «ղ»-ի** in `mashtots` (letter names or sounds): check in the voice test before paying
    for the full script.

## Answered elsewhere

- **O13** (survivorship bias): «փրկվածի մոլորություն», Hayk 2026-12-04; a general term, so it is recorded in the style guide as A85, not here.

## Not errors (from the Codex review, so they do not come back as "fixes")

- «հանճարի խոսքերը» in the Mashtots quotation is established church wording; leave the Classical sentence as is.
- «բաց Գուգլ քարտեզները» was a valid imperative («բա՛ց»); the map script now says «միացրու գլոբուսի տեսքը» anyway.
- Singular address is the project's choice (U1), not an error to correct.
