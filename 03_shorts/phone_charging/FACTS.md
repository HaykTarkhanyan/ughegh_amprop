# Facts: Why the last 20 percent takes so long (phone_charging)

Collected on 30 December 2026.

## In one paragraph

Lithium ions have to find a place between the layers of graphite in the battery. At first all places near the entrance are free and the phone may push hard. As the battery fills, the surface of each graphite grain fills first and the ions have to spread inwards slowly. Pushed too fast, they turn into lithium metal on the surface instead,
and part of that is lost for good. So the phone lets in less and less power. In the test we show this starts after about a quarter of an hour, long before 80 percent. How solid is it: the slowdown, the mechanism and the harm of heat are very solid; "how much does stopping at 80 save" rests on one good test by bloggers and is small.

**Two things in the question were not quite right:** there is no single best percentage, and the slowdown does not start at 80 percent.

## Claims

| # | Claim | Source and its words | How sure |
|---|---|---|---|
| 1 | One phone (iPhone 17, 40 W charger): 50% in 19 minutes, 80% in 44, 100% in about 1 h 42 min | NBC25, reporting ChargerLAB's test at 25 degrees. The same table: 20 W charger 27 / 52 / 110 min, 70 W 19 / 44 / 102, 140 W 18 / 42 / 101 | high for that phone; others differ (see Do not say) |
| 2 | So the last 20 percent took 58 minutes, longer than the first 80 | our sum, 102 - 44 | high for that phone |
| 3 | The power starts to fall long before 80 percent: about 28 W for the first 11 to 13 minutes, then steps to about 24, 19, 12 and 7 W by minute 57 | NBC25 (ChargerLAB's curve as described there) | high for that phone |
| 4 | Phone makers say themselves: fast to 80 percent, then slowly, for the battery's sake | APL-W: "fast charge to 80% of its capacity, then switches to slower trickle charge" (paraphrased by the page reader); the slower charge "Eases the electrical current to extend battery lifespan" | high; a simplification of claim 3 |
| 5 | The ions go between the layers of graphite; full means one lithium for six carbons (LiC6) | GAO21 calls the full state LiC6 | high, textbook |
| 6 | The surface fills first; when it is full, no more ions get in there and lithium metal forms | GAO21: "Li plating occurs when graphite surface saturates and blocks further intercalation." | high (one grain watched under a microscope); LI25 finds plating can also start earlier at very high currents |
| 7 | Part of the metal dissolves again, part is lost, and the battery then holds less | GAO21: at rest "the plated Li gradually dissolves"; the rest "become real dead lithium once their connection with graphite is cut"; "Capacity fading occurs due to loss of Li inventory" | high |
| 8 | A battery kept full wears faster than one kept half full; heat always makes it worse | KEI16: "To maximize battery life, high storage SoCs corresponding to low anode potential should be avoided." Ageing rises in steps, with a marked one near 60% for the two phone-like chemistries (NCA, NMC) | high for stored cells |
| 9 | Kept empty for long it may stop holding a charge; for storage Apple advises about 50 percent | APL-M (storing half charged, about 50%; empty can leave it unable to hold a charge; full for long loses some capacity) | high (the maker's own advice) |
| 10 | 500 full charges' worth: 5 to 100% cost about 12% of the capacity, 30 to 80% about 8% | HTX25: iPhone 12, three phones a group: 11.8% (slow charger), 12.3% (fast), 8.3% (30 to 80%). Android phones: 8.8, 8.5 and 6.0% | medium: careful, but bloggers, few phones, one model |
| 11 | About 4 points in about a year and a half | our sum: 12.3 - 8.3 = 4.0 and 11.8 - 8.3 = 3.5; 500 / 365 = 1.4 years at one full charge a day | medium, like claim 10 |
| 12 | The phone stops by itself when full; many wait near 80% and finish before you wake up | APL-N: fine to charge every night, charging stops when full. APL-L: Optimized Battery Charging delays the part past 80% in certain situations, after at least 14 days of learning. PIX: "Adaptive Charging may turn on to charge to 100% one hour before you unplug." | high |
| 13 | Above 35 degrees the battery can be damaged for good | APL-M, APL-N: avoid above 35 degrees, "can permanently" reduce capacity | high |
| 14 | Do not charge under a pillow | APL-S: "don't sleep on a device, power adapter, or wireless charger, or place them under a blanket, pillow, or your body" when it is connected to power | high (heat and burns; the link to battery wear is claim 13) |

## Where the parking picture is right and where it stops

- **Right:** places are limited (six carbons hold one lithium); the ones at the entrance fill first; a queue forms at the entrance although there is room deeper inside; the way to avoid the jam is to let in fewer.
- **Wrong:** ions do not search and do not steer. The voltage pushes them to the surface and from there they spread by diffusion. The film says so in its own beat («Իոններն, իհարկե, ղեկ չունեն»).
- **Left out:** the charger first holds the current and then the voltage; near the end the voltage limit alone makes the current shrink. The phone also slows down when it is warm. The other electrode suffers from a full battery too. There are billions of grains, each with its own entrance.
- The 40 places in the picture stand for percent (one place = 2.5%), not for atoms.

## Do not say

- **"The best percentage is 80"** or "between 20 and 80, or you ruin it". The lower and narrower the better for the cells, the less useful the phone. No source gives one best number for a phone in use.
- **"After 80 percent it suddenly slows down."** It falls in steps from about the 12th minute (claim 3).
- **"Your phone needs 44 minutes."** Only this one. In another test an iPhone 17 was full in 1 h 16 min (PhoneArena), and an iPhone 18 Pro Max in 55 min (MacRumors, 17 September 2026).
- **"Stopping at 80 is useless" or "saves your battery".** One reporter's phones on an 80% limit: 97% after 1 year and 277 cycles, 93% after 2 years, 88% after 3 (MR26); no equal phone without the limit to compare. The bloggers' test compares 30 to 80, not 0 to 80.
- **"Fast charging kills the battery."** In HTX25 fast and slow differ by half a point.
- **"Overnight charging is harmless."** Staying full and warm still ages it a little; the phone does not overcharge. Say "do not be afraid".
- **"Discharge it to zero first."** Apple says there is no need to.
- **"All of the metal is lost."** Part dissolves again (claim 7).

## Our own calculations

- 102 - 44 = 58 minutes: "about an hour". 58 / 20 = 2.9 min per percent against 44 / 80 = 0.55: five times slower.
- Places: 40, so 80% = 32, 50% = 20.
- 500 cycles / 365 = 1.37 years: "a year and a half" rounded up, for one full charge a day.

## Not confirmed

- ChargerLAB's original and the HTX Studio video were not opened; both read through news reports. Full texts of KEI16's figures not checked by eye.
- How many percent the phone had when the power began to fall: the report gives minutes only. So the script says minutes.
- "Many phones wait near 80%": the two big systems describe it; not checked for each Android maker.
- All pages were read through a page reader that returns extracts (this machine's own network could not open them); quotes are as it gave them. No second blind check by another model was made (no key here).

## Second check, 30 December 2026: open, the script and the picture need changes

Codex (gpt-6.1-sol, high; blind, it saw only the script) found 12 points. They are claims to check, not yet judged one by one. The ones that look right to us and change the film:

- **The cable is not a road for lithium ions.** They travel only inside the battery, from one electrode to the other; the cable brings energy. In the film the cars drive in through the cable. Better: the queue starts at the other electrode, inside the phone (beats `parking`, `crowd`, `closing`).
- **"About 4 percent in a year and a half":** the bloggers' test took 167 days; 500 cycles are a year and a half only for one full cycle a day. And it is 4 percentage points (12.3 against 8.3).
- **"500 full charges":** the test counted equivalent cycles, about 526 charges of 5 to 100% against 1,000 of 30 to 80%.
- **The test changed both ends** (5 to 100 against 30 to 80), so it does not show what stopping at 80 alone saves.
- **The steps 28, 24, 19, 12, 7 W** seem to belong to the 70 W charger; for the 40 W charger ChargerLAB describes about 28 W for 11 minutes, then 27, and about 8 at minute 57. The minutes to 50, 80 and 100% are right. Check at https://www.chongdiantou.com/archives/1761822169487.html before the board is redrawn.
- **Losing lithium, not places:** the metal that does not come back is lithium that is missing later; the places in the graphite stay. In the film the places are chained off.
- **One hexagon is not one place:** the ratio six carbons to one lithium is right, but neighbouring hexagons share their atoms (one lithium for three hexagons).
- **35 degrees** is the temperature around the phone, not of the battery, and nothing melts.
- **Waiting near 80% at night** happens only when the function is on and has learned the routine.

The checker with the sources open (DECISIONS #98) has not run yet.

## Sources

- **NBC25**: Notebookcheck on ChargerLAB's test, 2025. https://www.notebookcheck.net/iPhone-17-charging-test-shows-negligible-improvement-with-Apple-s-new-40-W-charger.1158762.0.html
- **GAO21**: Gao T, Han Y, Fraggedakis D, and co-authors. "Interplay of Lithium Intercalation and Plating on a Single Graphite Particle." Joule 5, 2021. https://www.mit.edu/~bazant/papers/pdf/Gao_2021_Joule_Li_metal_graphite.pdf
- **LI25**: "Onset of lithium plating in fast-charging Li-ion batteries", 2025, University of Wisconsin. https://less.engr.wisc.edu/wp-content/uploads/sites/2227/2025/05/li-2025-onset-of-lithium-plating-in-fast-charging-li-ion-batteries-2.pdf
- **KEI16**: Keil P, Schuster SF, Wilhelm J, and co-authors. "Calendar Aging of Lithium-Ion Batteries." J. Electrochem. Soc. 163(9): A1872, 2016. https://iopscience.iop.org/article/10.1149/2.0411609jes
- **HTX25**: HTX Studio's test, November 2025, through Gigazine. https://gigazine.net/gsc_news/en/20251112-testing-fast-charging-smartphone-batteries ; also MacRumors, 7 November 2025
- **MR26**: "Three Years of 80% Charge Limits on iPhone: The Results", MacRumors, 6 October 2026. https://www.macrumors.com/2026/10/06/iphone-17-pro-charge-limit/
- **APL-W**: Apple, "Why lithium-ion". https://www.apple.com/mz/batteries/why-lithium-ion/
- **APL-M**: Apple, "Maximizing performance". https://www.apple.com/il/batteries/maximizing-performance/
- **APL-L**: Apple, charge limit and optimized charging. https://support.apple.com/108055
- **APL-N**: Apple, charging every night. https://support.apple.com/en-gb/105105?os=ios
- **APL-S**: Apple, important safety information. https://support.apple.com/en-kz/guide/iphone/iph301fc905/18/ios
- **PIX**: Google, Adaptive Charging. https://support.google.com/pixelphone/answer/6090612?hl=en-GB
