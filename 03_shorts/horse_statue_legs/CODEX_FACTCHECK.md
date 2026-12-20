# Codex fact-check (2026-12-20)

gpt-6.1-sol, xhigh, live web search, neutral brief (problems only, no edits). It read the script as merged from the pull request, so quoted lines and line numbers are the old ones. Every finding was checked by Claude against the source or the code before anything changed.

## Outcome

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: the match "disappeared" after 1910 | medium | National Archives page: "already an inconsistent coincidental correlation" | fixed (`origin`) |
| 2: "10 of 30+" said as exactly one third | low | Snopes: "only about ten out of thirty" | fixed in part: "almost one in three", "on average"; the sources stay Snopes and Londonist |
| 3: Falconet's tail as the third support | medium | Museum of Urban Sculpture: the horse does not lean on its tail, the snake is the "third, hidden point" | fixed (`why`, snake also in `peter`) |
| 4: hind hooves leave the plinth when the tail goes down | high | measured in the scene: 54.9 and 78.5 px above it | fixed (`horse(tail_down=True)`) |
| 5: the code "roughly works" for Vardan | low | the code's own three cases: the statue has no hoof down | fixed with Aik's OK: he died in battle, but the pose fits none of the three; three crosses instead of a check |
| 6: David with a raised sword | low | a photo of the statue and Isabekyan's description | fixed (`rider="level"`) |
| not verified: the code was "probably born" at Gettysburg | - | the Archives page does not say it | fixed: "its trail leads to Gettysburg" |
| not verified: "the most dramatic and most difficult pose" | - | no source | fixed: "dramatic and very difficult" |

## Codex's report

**horse_statue_legs-1 — MEDIUM**

**Որտեղ․** `03_shorts/horse_statue_legs/beats.hy.json:16`, `origin`․ «Հետո նոր արձաններ ավելացան, ու համընկնումն էլ անհետացավ»։ Նույնը՝ `PLAN.md:28`, իսկ `FACTS.md:32`-ում գնահատված է `high`։

**Խնդիրը․** Ձևակերպումը ենթադրում է, թե սկզբում օրինաչափությունը պահպանվում էր։ Աղբյուրը հակառակն է ասում՝ այն արդեն սկզբից անհետևողական պատահական համընկնում էր։ Բացի այդ, Գետիսբուրգի հիշողության հնարքը վերաբերում էր տվյալ ճակատամարտում ողջ մնալուն կամ վիրավորվելուն, ոչ պարտադիր՝ հետագայում վերքերից մահանալուն։

**Ապացույց․** [ԱՄՆ Ազգային արխիվի ուղղումը](https://prologue.blogs.archives.gov/2010/11/01/ten-things-you-didnt-know-about-the-civil-war/)․ “already an inconsistent coincidental correlation”։

**Ճշգրիտ ուղղում․** `origin`-ի վերջին երկու նախադասությունները փոխարինել․

«Դեռ մինչև 1910 թվականը Գետիսբուրգի էքսկուրսավարներն այդ հնարքով օգնում էին հիշել՝ որ գեներալն էր ճակատամարտից անվնաս դուրս եկել, որը՝ վիրավորվել, որը՝ զոհվել։ Բայց համընկնումն արդեն այն ժամանակ անհետևողական էր, իսկ հետագա արձաններն ավելացրին բացառությունները»։

Նույն ուղղումը փոխանցել `PLAN.md` և `FACTS.md`։

**horse_statue_legs-2 — LOW**

**Որտեղ․** `03_shorts/horse_statue_legs/beats.hy.json:37`, `count`․ «30-ից ավելի… մոտ 10-ը՝ երեքից մեկը», «պատահական գուշակելով էլ հենց երեքից մեկը կգուշակես»։ Էկրանին՝ `beats.hy.json:38` և `03_shorts/manim/scenes/horse_statue_legs.py:540`․ «10 / 30 = 1/3»։

**Խնդիրը․** Մոտավոր և տարբեր ժամանակների հաշվարկները ներկայացվում են որպես ընթացիկ ճշգրիտ համամասնություն։ Եթե ընդհանուր թիվը 30-ից ավելի է, ապա ուղիղ 10 համընկնումը մեկ երրորդից պակաս է։ Պատահական գուշակության դեպքում էլ մեկ երրորդը սպասվող միջինն է՝ հավասար հավանականությամբ ընտրելու պայմանով, ոչ երաշխավորված արդյունք։

**Ապացույց․** [American University-ի ամսագիր, հուլիս 2014](https://www.american.edu/magazine/article/honestly-abe.cfm)․ “Of the 30 equestrian statues in Washington, only 10 follow the code”։ Հաշվարկ՝ `10/30 = 33⅓ %`, բայց `10/31 ≈ 32.26 %`։ [Londonist-ի 2016 թվականի ցանկը](https://londonist.com/2016/07/do-london-s-horse-statues-have-a-hidden-code) տալիս է 9/15՝ 60 %։ Snopes-ի թե՛ հին, թե՛ նոր հասցեն չբացվեցին․ դրա հաշվարկը անմիջապես ստուգել չկարողացա։

**Ճշգրիտ ուղղում․**

«Վաշինգտոնի Ամերիկյան համալսարանի ամսագրի 2014 թվականի հրապարակման համաձայն՝ այնտեղի 30 ձիավոր արձանից միայն 10-ն են համընկնում։ Երեք տարբերակներից հավասար հավանականությամբ գուշակելիս էլ միջինում երեքից մեկը ճիշտ կլինի։ Իսկ Londonist-ի 2016 թվականի ցանկում համընկնում են 15-ից 9-ը»։

Էկրանին՝ «Վաշինգտոն՝ 10/30 · հրապարակում՝ 2014», «Գուշակելիս՝ միջինում 1/3», «Լոնդոն՝ 9/15 · ցանկ՝ 2016»։ Ուղղել նաև `FACTS.md:36` և `PLAN.md:34`։

**horse_statue_legs-3 — MEDIUM**

**Որտեղ․** `03_shorts/horse_statue_legs/beats.hy.json:44`, `why`․ «Ֆալկոնեն օգնության համար օգտագործել է պոչը»։ Էկրանին՝ «պոչը՝ երրորդ հենարան»։ Կոդում՝ `03_shorts/manim/scenes/horse_statue_legs.py:603`։ `peter`-ի նկարում՝ նույն ֆայլի `:497`, լրացուցիչ հանգույցն ընդհանրապես բացակայում է։

**Խնդիրը․** Պոչը պարզապես պատվանդանին իջեցնելով՝ սխալ կառուցվածք եք բացատրում։ Իրական հուշարձանի լրացուցիչ ամրացումը պոչ–օձ հանգույցն է։ Վերականգնողական հետազոտությունը նաև տարբերակում է ծանրությունը կրող ոտքերն ու լրացուցիչ ամրացման դերը։

**Ապացույց․** [Քաղաքային քանդակի պետական թանգարանի՝ 2021 թվականի վերականգնման ուսումնասիրությունը](https://media.gmgs.ru/nogi-derzhat-vse-zmeja/)․ “Вздыбленный конь не опирается на хвост.” Նույն հոդվածը նկարագրում է պոչի ներքին ձողը, օձի հետ միացումը և գրանիտի մեջ ամրացումը։

**Ճշգրիտ ուղղում․**

Նարացիա՝ «Ֆալկոնեի արձանում պոչը միանում է օձին՝ կազմելով լրացուցիչ ամրացում»։

Էկրան՝ «պոչ–օձ՝ լրացուցիչ ամրացում»։

`peter` և `why` տեսարաններում ավելացնել քարի վրա օձը և պոչի միացումը դրան։ Պոչը առանձին ուղղակի պատվանդանին հպվող հենարան չպատկերել։ `FACTS.md:39`-ում Wikipedia-ի պարզեցման փոխարեն նշել թանգարանի ուսումնասիրությունը։

**horse_statue_legs-4 — HIGH**

**Որտեղ․** `03_shorts/manim/scenes/horse_statue_legs.py:133`, `:170`, `:603`, `why`․ «պոչը՝ երրորդ հենարան»։

**Խնդիրը․** `tail_down=True`-ը պոչն ավելացնելիս ամբողջ ձին վեր է բարձրացնում․ երկու հետևի սմբակներն էլ հեռանում են պատվանդանից։ Ստացվում է միայն պոչի վրա կանգնած ձի, մինչ նարացիան և երեք դեղին կետերը բացատրում են երեք հենարան։

**Ապացույց՝ կոդի հաշվարկ․** `rear` դիրքում հետևի սմբակների կենտրոնների տեղային ուղղահայաց կոորդինատներն են `−143.637` և `−123.985`։ Իջեցված պոչի վերջնակետը `−185.403` է, իսկ `ground`-ը վերահաշվարկվում է որպես `−189.403`։ Տեսարանի `s=1.2` մասշտաբով սմբակների կենտրոնները պատվանդանից մոտ **54.92 և 78.50 պիքսել վերև** են։ Գծերի հաստությունն այս բացերը չի փակում։

**Ճշգրիտ ուղղում․** Հեռացնել `:171`-ից սկսվող՝ պոչից կախված `ground`-ի վերահաշվարկը։ Պոչի փոխակերպման ընթացքում ձիու մարմինն ու երկու հետևի հենակետերը պահել տեղում, փոխել միայն պոչի և նախորդ խնդրում նշված օձի երկրաչափությունը։ Հենակետերի նշիչները կապել փաստացի հպման կետերին։

**horse_statue_legs-5 — LOW**

**Որտեղ․** `03_shorts/horse_statue_legs/beats.hy.json:58`, `vardan_check`․ «Ուրեմն այստեղ կոդը մոտավորապես աշխատում է»։ Կոդում՝ `03_shorts/manim/scenes/horse_statue_legs.py:661`, կանաչ նշան՝ «2 / մարտում» տողի վրա։ Նույն պնդումը՝ `PLAN.md:67`։

**Խնդիրը․** Այստեղ ոչ թե մոտավոր համընկնում է, այլ սահմանված երեք տարբերակներից դուրս դիրք։ Նախորդ կադրում հատուկ ցույց եք տալիս չորս օդում գտնվող սմբակ, հետո նշում երկու բարձրացված ոտքի տարբերակը որպես համապատասխանող։

**Ապացույց՝ ներքին համեմատություն․** `code`-ի տարբերակներն են՝ 4 գետնին, 1 օդում, 2 օդում։ `vardan`-ի նկարում՝ 4 օդում, 0 գետնին։

**Ճշգրիտ ուղղում․**

«Վարդանը զոհվել է մարտում, բայց արձանի այս դիրքը «կոդի» երեք տարբերակներից ոչ մեկին չի համապատասխանում»։

Հեռացնել `:661`-ի `check_mark`-ը և դրա ցուցադրումը։ Պահել «0 ոտք գետնին՝ կանոն չկա» գրությունը։ Ուղղել նաև `PLAN.md:40` և `:67`։

**horse_statue_legs-6 — LOW**

**Որտեղ․** `03_shorts/horse_statue_legs/beats.hy.json:67`, `david`, նկարի նշում՝ “a raised sword”։ Կոդում՝ `03_shorts/manim/scenes/horse_statue_legs.py:675`, `rider="sword"`․ այս տարբերակը `:159`-ում ձեռքն ու սուրը ուղղում է գլխավերև։

**Խնդիրը․** Քոչարի 1959 թվականի Դավիթը սուրը մեկ ձեռքով գլխավերև չի պահում․ այն բռնած է երկու ձեռքով՝ հորիզոնական։ Անվանված իրական արձանի հիմնական ժեստը փոխված է։

**Ապացույց․** [«Հայաստանի Հանրապետություն»-ում վերատպված Էդվարդ Իսաբեկյանի նկարագրությունը](https://hhpress.am/culture/2022/15527/)․ «Դավիթն իր սուրը չի բարձրացրել, այլ երկու ձեռքով հորիզոնական պահած»։

**Ճշգրիտ ուղղում․** `david()`-ի համար ստեղծել առանձին հեծյալի դիրք՝ երկու ձեռքով բռնած հորիզոնական սրով։ `vardan`-ի գլխավերև բարձրացված սրի տարբերակը չօգտագործել Դավթի համար։ `visual`-ում գրել՝ «Դավիթը սուրը երկու ձեռքով հորիզոնական է պահում»։

**Could not verify**

- `beats.hy.json:16`, `origin`․ «Այս «կոդը» հավանաբար ծնվել է Գետիսբուրգում»։ Ազգային արխիվի հոդվածը հաստատում է այնտեղ մինչև 1910 թվականը կիրառվելը, բայց ծագման տեղը չի հաստատում։ Փոխարինել՝ «Գետիսբուրգի էքսկուրսավարներն այս պատմությունն օգտագործում էին դեռ մինչև 1910 թվականը»։
- `beats.hy.json:44`, `why`․ «դա ամենադրամատիկ ու ամենադժվար դիրքն է»։ [NPS-ի պատմական փաստաթուղթը](https://npgallery.nps.gov/GetAsset/6d157115-1c4d-44c2-9880-f3d8a253587e), էջ 5, հաստատում է Միլսի կոնկրետ հավասարակշռման խնդիրը, ոչ բոլոր դիրքերի տեխնիկական դասակարգումը կամ բոլոր քանդակագործների շարժառիթը։ Փոխարինել՝ «Ծառս եղած ձին շարժման ուժեղ տպավորություն է ստեղծում, իսկ նման արձանը հավասարակշռելը բարդ խնդիր է»։

**Verdict՝ fix first։** Ստուգված պնդումներ՝ Ջեքսոնի արձանի հեղինակն ու 1853 թվականը՝ [NPS](https://www.nps.gov/places/000/general-andrew-jackson-statue.htm), տանը մահը՝ 1845-ին, և երկու հետևի ոտքերի վրա հավասարակշռված արձանի առաջնությունը՝ [WHHA](https://www.whitehousehistory.org/four-salutes-to-the-nation), Պետրոսի հիվանդությունն ու մահը՝ 1725-ին՝ [Նախագահական գրադարան](https://www.prlib.ru/news/1330736), Վարդանի զոհվելը՝ Ավարայրում, 451-ին, Քոչարի հեղինակությունն ու 1975-ը՝ [ՀՊՄՀ թանգարանի ուղեցույց](https://izi.travel/en/02b3-vardan-mamikonyani-howsarjane/hy), փոշու ամպի նկարագրությունը՝ [ATB](https://www.atb.am/en/armenia/sights/monuments/vardanmamikonyan/), Դավթի արձանի 1959 թվականն ու կայարանամերձ տեղադրությունը՝ [Visit Yerevan](https://www.visityerevan.am/uobjects/details/63/am/), աղջկա թունավոր նետից՝ առանց կռվի մահը՝ [հայերեն բնագիր, «Դավթի մահը»](https://hy.wikisource.org/wiki/Սասնա_ծռեր#Դավթի_մահը), Լոնդոնի հրապարակման 9/15 հաշիվը՝ [Londonist](https://londonist.com/2016/07/do-london-s-horse-statues-have-a-hidden-code)։
