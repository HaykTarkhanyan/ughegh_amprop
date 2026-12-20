# Codex fact-check (2026-12-20)

gpt-6.1-sol, xhigh, live web search, neutral brief (problems only, no edits). It read the script as merged from the pull request, so quoted lines and line numbers are the old ones. Every finding was checked by Claude against the source or the code before anything changed.

## Outcome

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: "blow until your ear opens" has no stopping point | high | MedlinePlus 001064 ("gently exhale"), DAN (blowing "hard and long" may rupture the round window membrane), Mayo Clinic (a search excerpt; the page refuses scripts). Codex's "five seconds" could not be confirmed and is not used | fixed: very gently and briefly, never harder, a doctor for strong or lasting pain |
| 1b: the tips reopen an ear that was just shown as locked | - | the scene | not changed: the voice says right before it that help has to come early |
| 2: "new planes" against "the others" | medium | Boeing's 787 page (6,000 ft); 14 CFR 25.841 is a limit, not a typical value | fixed: "some planes, for example the Boeing 787", "can be higher", "about 2,400 m" |

## Codex's report

**plane_ears-1 — HIGH — Unbounded blowing instruction and guaranteed relief**

**Where:** `03_shorts/plane_ears/beats.hy.json:41`, beat `fix`: «քիթդ բռնիր, բերանդ փակիր և զգույշ փչիր, մինչև ականջդ բացվի»; `PLAN.md:42`; on-screen pill in `03_shorts/render/src/three/PlaneEars.tsx:404`: «քիթը բռնած փչել»։

**Problem:** “Until it opens” gives no stopping condition if the tube remains blocked. «Զգույշ» also means “carefully,” without clearly specifying low pressure. The screen removes even that qualification. The preceding beat says swallowing may stop working, yet the subsequent animation shows the remedies reopening the same blocked ear.

**Evidence:** [DAN’s equalization guide, p. 5](https://world.dan.org/wp-content/uploads/2020/06/smartguide_ears_2017_lores.pdf): “So don't blow too hard, and don't maintain pressure for more than five seconds.” This guide concerns diving, but describes the same Valsalva manoeuvre and its injury mechanism. The aviation-specific [Mayo Clinic guidance](https://www.mayoclinic.org/diseases-conditions/airplane-ear/diagnosis-treatment/drc-20351707) says: “If you have severe pain or symptoms linked to airplane ear that don't get better with self-care, talk to a healthcare professional.”

**Exact fix:** Replace the adult-advice portion with:

«Կուլ տուր, հորանջիր կամ ծամոն ծամիր։ Կարող ես նաև քիթդ բռնել, բերանդ փակել ու փորձել քթով շատ մեղմ ու կարճ արտաշնչել։ Եթե ցավում է կամ չի ստացվում, մի՛ ուժեղացրու ճնշումը։ Ուժեղ կամ չանցնող ցավի դեպքում դիմիր բժշկի»։

Replace the pill with «շատ մեղմ ու կարճ փչել»։ Show the successful remedies as early interventions, before the pressure-lock example, and remove the implication that every remedy necessarily reopens an already locked tube.

**plane_ears-2 — MEDIUM — Cabin pressure is incorrectly divided into “new planes” and “the others”**

**Where:** `03_shorts/plane_ears/beats.hy.json:16`, beat `cabin`: «Նոր ինքնաթիռներում՝ մոտավորապես Սևանի բարձրության չափ, մյուսներում՝ ավելի, մինչև 2400 մետր»։ Also `FACTS.md:48` and `PLAN.md:34`.

**Problem:** The sources describe particular aircraft models, principally the 787 and A350. They do not establish that every newer aircraft has one cabin-pressure level and every other aircraft a higher equivalent altitude. Cabin pressure also varies with operating conditions. The regulatory ceiling is being presented too much like a universal operating value.

**Evidence:** [Boeing’s specification](https://www.boeing.com/commercial/787/by-design) gives 6,000 ft for the **787**. Recalculation: 6,000 × 0.3048 = 1,828.8 m; 8,000 × 0.3048 = 2,438.4 m. [14 CFR 25.841](https://www.govinfo.gov/content/pkg/CFR-2025-title14-vol1/pdf/CFR-2025-title14-vol1-sec25-841.pdf) makes the latter a normal-operation limit, with specified high-elevation-airport exceptions. The older WES90 paper describes approximately 10,000 ft for cabins, which conflicts with this regulatory value; it should not support modern cabin specifications.

**Exact fix:** Replace the second sentence with:

«Որոշ մոդելներում, օրինակ՝ Բոինգ 787-ում, ճնշումը մոտ 1800 մետր բարձրության օդի ճնշման չափ է՝ Սևանի բարձրությանը մոտ։ Այլ ինքնաթիռներում այն կարող է համապատասխանել նաև ավելի մեծ բարձրության՝ մինչև մոտ 2400 մետր»։

Replace the main screen string with «սրահի ճնշման համարժեք բարձրություն՝ մինչև մոտ 2400 մ»։ In `screen_small`, specify «սովորական շահագործման պայմաններում» and retain the regulation reference. Update FACTS claim 4 to identify the particular aircraft models rather than “new planes” generally.

**Verdict: fix first.** Checked: pressure imbalance, middle-ear/throat connection, swallowing/yawning and infant sucking advice — [Mayo Clinic](https://www.mayoclinic.org/diseases-conditions/airplane-ear/symptoms-causes/syc-20351701); easier outward equalization, descent difficulty and pressure locking — [Westerman et al., original paper](https://d-nb.info/1367974127/34), [FAA](https://www.faa.gov/pilots/training/airman_education/topics_of_interest/trapped_gas); flexible-bag expansion and pressure/volume mechanism — [FAA](https://www.faa.gov/pilots/training/airman_education/topics_of_interest/trapped_gas); descent crushing a thin plastic bottle capped aloft — [cited CBS demonstration](https://www.cbsnews.com/pittsburgh/news/water-bottles-on-a-plane-and-the-pressure-hey-ray/); Zvartnots 2,838 ft ≈ 865 m — [ARMATS](https://armats.am/wp-content/uploads/html-uploads/02-26-09JUL2026/html/eAIP/UD-AD-2.UDYZ-en-GB.html); Sevan approximately 1,900 m — [Armstat](https://www.armstat.am/file/article/sv_10_26a_550.pdf); Yerevan’s stated average 990 m — [municipal report](https://www.yerevan.am/uploads/media/default/0001/99/9b977644fe66a4987438808303f55c41158640bf.pdf), giving approximately 910 m difference; atmospheric pressure’s relationship to air’s weight — [NASA](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/earth-atmosphere-equation-metric/).

# Second pass (2026-12-20, on the corrected version)

Same model and brief, without showing it the first report.

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: a hinged flap drawn at the tube's end | high | the scene code; the voice only says "like a valve" | fixed: no flap, a soft tube squeezed shut, label «սեղմված է» |
| 2: the tips reopen an ear just shown as locked | medium | the scene's pressures | fixed: on «վաղ» the picture goes back to the start of the descent, where the tips still work |
| 3: the difference bar fills while the ear does not change | medium | the scene's pressures | fixed: bar and drum use the same numbers |
| 4: the 8,000 ft limit has exceptions | medium | 14 CFR 25.841(a), (c) | fixed on screen and in FACTS.md |
| 5: see a doctor only for pain | medium | NIDCD (sudden hearing loss is "a medical emergency"), MedlinePlus 001064 | fixed in one line (re-voiced): strong or lasting pain or hearing loss. The longer list of signs was not taken |
| 6: "an empty bottle" | low | CBS: a plastic bottle | fixed: «պլաստիկ» (re-voiced) |
| 7: the authors' initials | low | Codex's reading of the paper; its page did not open for Claude | fixed in FACTS.md |

## Codex's second report

**plane_ears-1 — HIGH**

**Որտեղ․** `03_shorts/render/src/three/PlaneEars.tsx:155`, `:157`, `:374`, beat՝ `descent`․ «փական»։ Նույն պատկերը նախատեսված է `03_shorts/plane_ears/beats.hy.json:32` և `PLAN.md:58`։

**Խնդիրը․** Ականջի անատոմիական կտրվածքում նկարված է առանձին, պտտվող կոշտ կափույր։ Եվստախյան փողի վերջում այդպիսի դռնակ չկա։ Փակվում և բացվում է հենց փողի փափուկ հատվածի լուսանցքը։ Խոսքի «փականի պես» համեմատությունն այստեղ վերածվել է գոյություն չունեցող անատոմիական մասի։

**Ապացույց․** Բնօրինակ տեսաէնդոսկոպիկ հետազոտությունը նկարագրում է պատերի շարժումը․ “Luminal opening was driven by soft palate elevation–related medial rotation of the torus and medial wall, coupled with lateral wall fixedness.” [Alper և համահեղինակներ, 2015](https://jamanetwork.com/journals/jamaotolaryngology/fullarticle/2020426)։

**Ճշգրիտ ուղղումը․** Հեռացնել `155–160` տողերի պտտվող `boxGeometry` կափույրը։ Փողի աճառային հատվածը պատկերել հանգստի պահին իրար հպված պատերով, որոնք բացվում են `P.open`-ի աճելիս։ `374` տողի «փական» գրությունը փոխարինել «սեղմված պատեր» գրությամբ։ Նույն փոփոխությունը կատարել storyboard-ում և PLAN-ում։

---

**plane_ears-2 — MEDIUM**

**Որտեղ․** `03_shorts/plane_ears/beats.hy.json:36`, beat՝ `early`․ «և մի պահից կուլ տալն էլ չի օգնում»։ Դրան հաջորդող `fix` պատկերը՝ `03_shorts/render/src/three/PlaneEars.tsx:78`, `:79`, `:404`․ «կուլ տալ»։

**Խնդիրը․** Պատկերը շարունակում է նույն՝ մեծ ճնշման տարբերությամբ փակված ականջի պատմությունը, ապա առաջին իսկ կուլ տալուց բացում փողը։ Մինչ այդ ճնշման տարբերությունը չի փոքրանում, և նոր՝ վաղ կանխարգելման օրինակ չի հայտարարվում։ Պատկերը հակասում է հենց նոր ասված զգուշացմանը։

**Ապացույց․** Կոդում `early`-ի վերջում և առաջին կուլ տալուց առաջ նույն արժեքներն են՝ `out = 1`, `inner = 0.7`, հետևաբար՝ `ΔP = 0.3`։ Այնուհետև `open`-ը բացվում է առաջին խորհրդի պահին։ Հեղինակի աղբյուրը գրում է․ “When this pressure differential exceeds 90 mm Hg, the eustachian tube musculature cannot open the tube.” [Westerman և համահեղինակներ, էջ 926](https://www.degruyterbrill.com/document/doi/10.1515/jom-1990-901013/pdf?licenseType=open-access)։

**Ճշգրիտ ուղղումը․** `fix`-ի սկզբում կադրի կտրվածքով վերադառնալ վաղ կանխարգելման օրինակին՝ ցուցադրելով «Իջնելու սկզբում» գրությունը։ Այդ ճյուղում սահմանել `out = 0.73`, իսկ `inner`-ի բանաձևի `0.075` գործակիցը փոխարինել `0.0075`-ով։ Այդպես խորհուրդները կցուցադրվեն փոքր տարբերության պայմաններում՝ `0.73 − 0.70 = 0.03`, որը վերջում հավասարվում է զրոյի։ Փոփոխությունն արտացոլել նաև `PLAN.md:68`-ում։

---

**plane_ears-3 — MEDIUM**

**Որտեղ․** `03_shorts/render/src/three/PlaneEars.tsx:339`, `:395`, `:397`, beat՝ `early`․ «ճնշումների տարբերություն»։

**Խնդիրը․** Գիծը զրոյից լցվում է մինչև ամբողջ լայնությունը, մինչդեռ ականջի պատկերը կառավարող ճնշումների տարբերությունն ամբողջ հատվածում հաստատուն է։ Էկրանը միաժամանակ ցույց է տալիս նույն մեծության երկու անհամատեղելի վիճակ։

**Ապացույց՝ հաշվարկ․** `61–62` և `75–76` տողերից՝ ամբողջ `early` հատվածում `out = 1`, `inner = 0.7`, այսինքն՝ `out − inner = 0.3`։ Սակայն `339` տողի `barFill`-ը ճնշումներից անկախ ժամանակային աճ է՝ `0 → 1`։

**Ճշգրիտ ուղղումը․** `339` տողը փոխարինել հետևյալով՝

```tsx
const barFill = clamp01((P.out - P.inner) / 0.3);
```

Այս տարբերակում `early`-ում գիծը պետք է սկզբից ամբողջությամբ լցված մնա։ `beats.hy.json:37` և `PLAN.md:67` նկարագրություններում նույնպես նշել հաստատուն, լցված ցուցիչ։

---

**plane_ears-4 — MEDIUM**

**Որտեղ․** `03_shorts/plane_ears/beats.hy.json:18`, beat՝ `cabin`․ «Կանոն՝ սովորական թռիչքում ոչ ավելի, քան 8000 ոտնաչափ (2438 մ) (ԱՄՆ, 14 CFR 25.841)»։ Նույն բացարձակ պնդումը՝ `FACTS.md:28`։

**Խնդիրը․** Գործող կանոնակարգի բացառությունը բաց է թողնված։ Բարձրադիր օդանավակայաններից կամ դեպի դրանք թռիչքների համար թույլատրվում են նաև 8000 ոտնաչափից բարձր սրահային համարժեք բարձրություններ՝ սահմանված պայմաններով։ Սա միայն վթարային ապաճնշման բացառություն չէ։

**Ապացույց․** §25.841(a)-ն սկսվում է “Except as provided in paragraph (c)” վերապահումով։ Իսկ (c)-ն վերաբերում է “airports with elevations at or above 8,000 feet” դեպքերին և պայմաններով թույլատրում է օդանավակայանի բարձրությունից մինչև 2000 ոտնաչափ ավելի սրահային համարժեք բարձրություն։ [Գործող 14 CFR 25.841(a), (c)](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-C/part-25/subpart-D/subject-group-ECFRc61d71ee0787390/section-25.841)։ Փոխարկումը՝ `8000 × 0.3048 = 2438.4 մ`։

**Ճշգրիտ ուղղումը՝ screen_small․**

«ԱՄՆ-ի ընդհանուր սահմանը՝ 8000 ոտնաչափ՝ 2438 մ։ Բարձրադիր օդանավակայանների համար կան բացառություններ (14 CFR 25.841)»։

`FACTS.md:28`-ում նույնպես բացահայտ ավելացնել §25.841(c)-ի բացառությունը։

---

**plane_ears-5 — MEDIUM**

**Որտեղ․** `03_shorts/plane_ears/beats.hy.json:41`, beat՝ `fix`․ «Ուժեղ կամ չանցնող ցավի դեպքում դիմիր բժշկի»։ Կրկնվում է `PLAN.md:42`-ում, ամփոփված է `FACTS.md:53`-ում։

**Խնդիրը․** Բժշկին դիմելու ցուցումը սահմանափակված է ցավով։ Շարունակվող լսողության խլացումը կամ փակվածությունը նույնպես գնահատման պատճառ են, իսկ լսողության հանկարծակի անկումը չի կարելի պարզապես վերագրել թռիչքային «փակվելուն» և սպասել ցավի։

**Ապացույց․** Mayo-ի ցուցումը ներառում է նաև չանցնող այլ ախտանիշները․ “If you have severe pain or symptoms linked to airplane ear that don't get better with self-care, talk to a healthcare professional.” [Mayo Clinic](https://www.mayoclinic.org/diseases-conditions/airplane-ear/diagnosis-treatment/drc-20351707)։ Լսողության հանկարծակի կորստի վերաբերյալ NIH-ը գրում է․ “However, you should consider sudden deafness symptoms a medical emergency and visit a doctor immediately.” [NIDCD](https://www.nidcd.nih.gov/health/sudden-deafness)։

**Ճշգրիտ փոխարինումը․**

«Ուժեղ ցավի, լսողության հանկարծակի անկման, ուժեղ գլխապտույտի կամ ականջից արյան դեպքում անհապաղ դիմիր բժշկի։ Եթե փակվածությունը կամ լսողության խլացումը չեն անցնում, նույնպես դիմիր բժշկի»։

Նույն ուղղումը փոխանցել PLAN-ին և FACTS-ի 9-րդ պնդմանը։

---

**plane_ears-6 — LOW**

**Որտեղ․** `03_shorts/plane_ears/beats.hy.json:29`, beat՝ `descent`․ «Այդպես է ճմռթվում օդում փակած դատարկ շիշը»։ Նույնը՝ `PLAN.md:38`, `FACTS.md:58`։

**Խնդիրը․** Բաց են թողնված օրինակի պայմանները՝ բարակ, ճկուն պլաստիկ շիշ և ավելի ցածր սրահային ճնշման պայմաններում հերմետիկ փակելը։ Ցանկացած դատարկ շիշը չի ճմռթվում․ օրինակ՝ ապակե շիշը։ «Օդում փակած»-ը նաև չի հստակեցնում, որ փակելու պահին ճնշումը պետք է նշանակալիորեն ցածր լինի վայրէջքի վերջի ճնշումից։

**Ապացույց․** Հեղինակի աղբյուրն առանձնացնում է նյութը․ “Especially if that disposable water bottle is made of flimsy plastic.” [CBS-ի բացված նյութը](https://www.cbsnews.com/pittsburgh/news/water-bottles-on-a-plane-and-the-pressure-hey-ray/)։ Davidson-ը նաև բացահայտ պայման է դնում՝ “if we seal it at high altitude”։ [Davidson Institute](https://davidson.org.il/read-experience/en/askexpert-en/things-happen-during-flights/)։

**Ճշգրիտ փոխարինումը․**

«Նույն պատճառով իջնելիս կարող է ճմռթվել դատարկ բարակ պլաստիկ շիշը, եթե այն հերմետիկ փակել ես թռիչքի մեծ բարձրության վրա»։

FACTS-ի 14-րդ պնդմանը ավելացնել նույն պայմանները։

---

**plane_ears-7 — LOW**

**Որտեղ․** `03_shorts/plane_ears/FACTS.md:21`, կապված `descent` և `early` beat-երի աղբյուրի հետ․ “Westerman ST, Fine M, Gilbert LM”։

**Խնդիրը․** Gilbert-ի անվանը ավելացված է սխալ `M` սկզբնատառը։ Լրիվ սկզբնատառերով գրառման դեպքում Fine-ը պետք է լինի `MB`։

**Ապացույց․** Բնօրինակի հեղինակների տողերում գրված է “MILES B. FINE” և “LIANE GILBERT”։ [Բնօրինակ հոդված, էջ 926](https://www.degruyterbrill.com/document/doi/10.1515/jom-1990-901013/pdf?licenseType=open-access)։

**Ճշգրիտ ուղղումը․** Փոխարինել՝ `Westerman ST, Fine MB, Gilbert L.`։

**Could not verify․** Զվարթնոցի բարձրության պաշտոնական ARMATS AIP գրառման [գտնված հղումը](https://armats.am/storage/attachments/177029564006-25%2825DEC2025%29/html/eAIP/UD-AD-2.UDYZ-en-GB.html) բացել չհաջողվեց․ ուղիղ հարցումը վերադարձրեց 404։ 865 մ թիվն անկախորեն համընկնում է [Airportdata-ի աղյուսակին](https://www.airportdata.com/search-data/airport-details/icao/udyz) և [GeoNames-ին](https://www.geonames.org/799617)։

**Verdict՝ fix first։** Ստուգված ճիշտ պնդումներ՝ ճնշումների անհամապատասխանությունը և թմբկաթաղանթի շարժման խանգարումը՝ [Mayo](https://www.mayoclinic.org/diseases-conditions/airplane-ear/symptoms-causes/syc-20351701)․ միջին ականջ–քթըմպան կապը, սովորաբար փակ փողի բացվելը կուլ տալիս՝ [բնօրինակ հետազոտություն](https://jamanetwork.com/journals/jamaotolaryngology/fullarticle/2020426)․ բարձրանալիս օդի ավելի հեշտ արտահոսքը, իջնելիս ավելի հաճախ առաջացող դժվարությունը և վաղ հավասարեցման անհրաժեշտությունը՝ [FAA](https://www.faa.gov/pilots/training/airman_education/topics_of_interest/trapped_gas)․ ծամոնը, մեղմ Վալսալվան, փոքրիկների շիշը կամ ծծակը՝ [Mayo](https://www.mayoclinic.org/diseases-conditions/airplane-ear/symptoms-causes/syc-20351701)․ 787-ի 6000 ոտնաչափը՝ `1828.8 մ`՝ [Boeing](https://www.boeing.com/commercial/787/by-design)․ Սևանը՝ մոտ 1900 մ՝ [«Սևան» ազգային պարկ](https://sevan-park.am/en/2019/03/29/lake-sevan/)․ Երևանի միջին բարձրությունը՝ 990 մ, ուստի միջին բարձրությունների տարբերությունը՝ `1900 − 990 = 910 ≈ 900 մ`՝ [քաղաքապետարանի հրապարակած զեկույց, էջ 61](https://www.yerevan.am/uploads/media/default/0001/99/37defae6cd5a40f1f06a9b5c6adff6b2ff5a20fe.pdf)․ փակ խորտիկի փաթեթի ուռչելը՝ [Science Sparks](https://www.science-sparks.com/why-do-crisp-packets-puff-up-at-high-altitude-the-science-explained/)․ օդի կշիռը՝ [Royal Meteorological Society](https://www.metlink.org/experiment_topic/air-pressure/)։
