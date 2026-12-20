# Codex fact-check (2026-12-20)

gpt-6.1-sol, xhigh, live web search, neutral brief (problems only, no edits). It read the script as merged from the pull request, so quoted lines and line numbers are the old ones. Every finding was checked by Claude against the source or the code before anything changed.

## Outcome

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: Karsh aged 7 when the genocide began | high | born 23 Dec 1908 (karsh.org), so 6 in spring 1915 | fixed (`who`) |
| 2: Churchill "came with the cigar in his mouth" | low | karsh.org and Art Canada Institute: "Churchill lit a fresh cigar" after Karsh asked | fixed (`cigar`) |
| not verified: the eight photographs | - | each file compared with its caption and source page on 2026-12-20 (the Life cover itself reads "May 21, 1945") | done: all eight match; kept in `karsh_portrait/assets/`, git-ignored |
| not verified: the date he reached Canada | - | the sources disagree (age 15 to 17) | script unchanged (age 15, no year); noted in FACTS.md |

## Codex's report

**karsh_portrait-1 — HIGH**

**Որտեղ․** `03_shorts/karsh_portrait/beats.hy.json:36`, `who`․ «Երբ 7 տարեկան էր, սկսվեց Հայոց ցեղասպանությունը»։ Նույնը՝ `PLAN.md:57`, իսկ `FACTS.md:41`-ում գնահատված է `high`։

**Խնդիրը․** 1915 թվականի սկզբին և գարնանը Կարշը **վեց տարեկան** էր։ Յոթը լրացել է դեկտեմբերի 23-ին։ Հեղինակը կրկնել է Art Canada Institute-ի թվաբանական սխալը։

**Ապացույց․** [Կարշի ինքնակենսագրական տեքստը](https://karsh.org/a-brief-biography/) ծննդյան ամսաթիվը տալիս է “December 23, 1908”։ [Ցեղասպանության թանգարան-ինստիտուտը](https://www.genocide-museum.am/eng/armenian_genocide.php) նկարագրում է 1915-ի փետրվարի և ապրիլի իրադարձությունները։ Հաշվարկ՝ 1915-ի գարնանը՝ **6 տարի և մի քանի ամիս**։ [ACI-ն](https://www.aci-iac.ca/art-books/yousuf-karsh/biography/) իսկապես գրում է յոթ տարեկան, բայց դա հակասում է նույն էջի ծննդյան ամսաթվին։

**Ճշգրիտ ուղղում․**

«Երբ վեց տարեկան էր, սկսվեց Հայոց ցեղասպանությունը, իսկ ընտանիքը հետագայում փախավ Սիրիա»։

Ուղղել նաև `PLAN.md:57` և `FACTS.md:41`։

**karsh_portrait-2 — LOW**

**Որտեղ․** `03_shorts/karsh_portrait/beats.hy.json:17`, `cigar`․ «Չերչիլը եկավ սիգարը բերանին»։ Նույնը՝ `PLAN.md:51`։ Նկարում՝ `03_shorts/manim/scenes/karsh_portrait.py:397`, սիգարն արդեն բերանին է։

**Խնդիրը․** Նշված աղբյուրի՝ Կարշի պատմած հերթականությամբ, Չերչիլը սենյակ մտնելուց և լուսանկարվելու առաջարկից հետո նոր սիգար է վառել։ «Եկավ սիգարը բերանին» մանրամասնությունն աղբյուրից չի բխում և փոխում է հերթականությունը։

**Ապացույց․** [Կարշի պաշտոնական կայքում նրա պատմությունը](https://karsh.org/photographs/winston-churchill/) նախ նկարագրում է մուտքն ու խոսակցությունը, ապա՝ “Churchill lit a fresh cigar”։

**Ճշգրիտ ուղղում․**

«Չերչիլը նոր սիգար վառեց ու չէր ուզում այն հանել բերանից։ Լուսանկարիչը մոտեցավ, ասաց՝ «Ներեցեք, պարոն», ու ինքը հանեց սիգարը նրա բերանից»։

Ուղղել նաև `PLAN.md:51`։ Այս տեքստով նկարը կարող է սկսել արդեն վառված սիգարից՝ առանց մուտք պատկերելու։

**Could not verify**

- **Փաստացի օգտագործվող պատկերների նույնականությունը․** `03_shorts/karsh_portrait/IMAGES.md:9`-ի արտաքին թղթապանակը հասանելի չէ, իսկ `KARSH_ASSETS` միջավայրային փոփոխականը սահմանված չէ։ Աղբյուրների էջերը բացվեցին, բայց դրանց համապատասխանությունը ութ տեղական PNG-ներին ստուգել հնարավոր չէր։ Սա վերաբերում է `hook`, `click`, `lion`, `who`, `canada`, `famous`, `che`, `cuba`, `close` կադրերին։ Պատկերների փաստական հաստատումը մնում է չավարտված։
- **Ներգաղթի ճշգրիտ ամսաթիվը․** `FACTS.md:42`-ում նշված հակասությունը իրական է և ավելի լայն։ [Ներգաղթի կանադական թանգարանը](https://pier21.ca/who-was-yousuf-karsh) տալիս է 1924-ի հունվարի 1-ը՝ 15 տարեկանում, [ACI-ն](https://www.aci-iac.ca/art-books/yousuf-karsh/biography/)՝ 1924-ի դեկտեմբերի 31-ը, իսկ [Կարշի կայքի ինքնակենսագրությունը](https://karsh.org/a-brief-biography/)՝ 1925-ի տարեմուտը՝ 17 տարեկանում։ ACI-ի ցուցադրած ներգաղթի փաստաթղթի պատկերը անմիջապես բացել չկարողացա՝ HTTP 403։ `FACTS.md:42`-ում ավելացնել թանգարանի և ինքնակենսագրության տարբերակները․ ժամանման օրը չնշել որպես հաստատված փաստ։

**Verdict՝ fix first։** Ստուգված պնդումներ՝ դիմանկարը՝ Օտտավա, 30.12.1941, խորհրդարանական ելույթից հետո, սիգարի հեռացումն ու խոժոռ հայացքը՝ [Կարշի պատմություն և նստաշրջանի գրառում](https://karsh.org/photographs/winston-churchill/), երկու րոպեն՝ [Կարշի հարցազրույցի պաշտոնական էջ](https://karsh.org/videos/60-minutes-with-morley-safer-churchill/), առյուծի խոսքն ու անվանումը՝ [Կարշի ժառանգություն](https://karsh.org/canada-mint-releases-winston-churchill-the-roaring-lion/), LIFE-ի 21.05.1945 համարը՝ [համարի արխիվ](https://books.google.com/books?id=50kEAAAAMBAJ&printsec=frontcover), Մարդինը, հայ ընտանիքը, 1922-ին Հալեպ փախուստն ու մահը՝ 2002-ին՝ [ինքնակենսագրություն](https://karsh.org/a-brief-biography/), լուսանկարիչ քեռին ու Գարոյի մոտ ուսումը՝ [ACI](https://www.aci-iac.ca/art-books/yousuf-karsh/biography/), 15 312 նկարահանման հանդիպումը՝ [Smithsonian](https://www.smithsonianmag.com/arts-culture/from-castro-to-warhol-to-mother-teresa-he-photographed-them-all-92436268/) և [APAG](https://www.apag.us/new-website-estate-yousuf-karsh-karsh-org/), Էյնշտեյն՝ 1948՝ [արխիվ](https://karsh.org/photographs/albert-einstein/), Հեմինգուեյ՝ Կուբա, 1957՝ [արխիվ](https://karsh.org/photographs/ernest-hemingway/), Կաստրո՝ Հավանա, 1971՝ [արխիվ](https://karsh.org/photographs/fidel-castro-2/), Չեի լուսանկարի հեղինակը՝ կուբացի Կորդա, 1960՝ [National Portrait Gallery](https://www.npg.org.uk/collections/search/person/mp88015/alberto-korda-alberto-diaz-gutierrez), պատկերի ամսաթիվն ու վերագրումը՝ [Commons-ի աղբյուրային գրառում](https://commons.wikimedia.org/wiki/File:CheHigh.jpg)։
