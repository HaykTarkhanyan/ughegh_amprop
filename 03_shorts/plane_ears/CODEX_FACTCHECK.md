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
