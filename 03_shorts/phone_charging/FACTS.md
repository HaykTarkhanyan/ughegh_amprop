# Facts: Why the last 20 percent takes so long (phone_charging)

Collected on 30 December 2026.

## In one paragraph

Lithium ions have to find a place between the layers of graphite in the battery. At first all places near the entrance are free and the phone may push hard. As the battery fills, the surface of each graphite grain fills first and the ions have to spread inwards slowly. Pushed too fast, they turn into lithium metal on the surface instead,
and part of that is lost for good. So the phone lets in less and less power. In the test we show the real fall starts at minute 23, a little after 50 percent, long before 80. How solid is it: the slowdown, the mechanism and the harm of heat are very solid; "how much does stopping at 80 save" rests on one good test by bloggers and is small.

**Two things in the question were not quite right:** there is no single best percentage, and the slowdown does not start at 80 percent.

## Claims

| # | Claim | Source and its words | How sure |
|---|---|---|---|
| 1 | One phone (iPhone 17, 40 W charger): 50% in 19 minutes, 80% in 44, 100% in about 1 h 42 min | NBC25, reporting ChargerLAB's test at 25 degrees. The same table: 20 W charger 27 / 52 / 110 min, 70 W 19 / 44 / 102, 140 W 18 / 42 / 101 | high for that phone; others differ (see Do not say) |
| 2 | So the last 20 percent took 58 minutes, longer than the first 80 | our sum, 102 - 44 | high for that phone |
| 3 | With the 40 W charger the power starts to fall in steps at minute 23, a little after 50 percent: up to about 28 W for 11 minutes, about 27 W up to minute 23, about 8 W from minute 57 | CLAB (the original): "前11分钟功率最高爬升至28W左右，随后下降至27W ... 在第23分钟开始功率呈“阶梯”式连续下降", "第57分钟开始功率下降至8W左右". Percent at minute 23 is not given; it lies between 50 (minute 19) and 70 (minute 30) | high for that phone |
| 4 | Phone makers say themselves: fast to 80 percent, then slowly, for the battery's sake | APL-W: "fast charge to 80% of its capacity, then switches to slower trickle charge" (paraphrased by the page reader); the slower charge "Eases the electrical current to extend battery lifespan" | high; a simplification of claim 3 |
| 5 | The ions go between the layers of graphite; full means one lithium for six carbons (LiC6). They come from the battery's other electrode, not through the cable | GAO21 calls the full state LiC6; ANL: when charging, "the lithium ions move back from the cathode to the anode" | high, textbook |
| 6 | The surface fills first; when it is full, no more ions get in there and lithium metal forms | GAO21: "Li plating occurs when graphite surface saturates and blocks further intercalation." | high (one grain watched under a microscope); LI25 finds plating can also start earlier at very high currents |
| 7 | Part of the metal dissolves again, part is lost, and the battery then holds less | GAO21: at rest "the plated Li gradually dissolves"; the rest "become real dead lithium once their connection with graphite is cut"; "Capacity fading occurs due to loss of Li inventory" | high |
| 8 | A battery kept full wears faster than one kept half full; heat always makes it worse | KEI16: "To maximize battery life, high storage SoCs corresponding to low anode potential should be avoided." Ageing rises in steps, with a marked one near 60% for the two phone-like chemistries (NCA, NMC) | high for stored cells |
| 9 | Kept empty for long it may stop holding a charge; for storage Apple advises about 50 percent | APL-M (storing half charged, about 50%; empty can leave it unable to hold a charge; full for long loses some capacity) | high (the maker's own advice) |
| 10 | 500 full charges' worth (equivalent cycles: about 526 charges of 5 to 100%, about 1,000 of 30 to 80%; it took 167 days): 5 to 100% cost about 12% of the capacity, 30 to 80% about 8% | HTX25: iPhone 12, three phones a group: 11.8% (slow charger), 12.3% (fast), 8.3% (30 to 80%). Android phones: 8.8, 8.5 and 6.0% | medium: careful, but bloggers, few phones, one model |
| 11 | About 4 percentage points; at one full charge a day that is about a year and a half | our sum: 12.3 - 8.3 = 4.0 and 11.8 - 8.3 = 3.5; 500 / 365 = 1.4 years at one full charge a day | medium, like claim 10 |
| 12 | The phone stops by itself when full; once it has learned your routine it may wait near 80% and finish before you wake up | APL-N: fine to charge every night, charging stops when full. APL-L: Optimized Battery Charging delays the part past 80% in certain situations, after at least 14 days of learning. PIX: "Adaptive Charging may turn on to charge to 100% one hour before you unplug." | high |
| 13 | Air warmer than 35 degrees around the phone can damage the battery for good | APL-M: "avoid exposing your device to ambient temperatures higher than 35° C", "can permanently" reduce capacity | high |
| 14 | Do not charge under a pillow | APL-S: "don't sleep on a device, power adapter, or wireless charger, or place them under a blanket, pillow, or your body" when it is connected to power | high (heat and burns; the link to battery wear is claim 13) |

## Where the parking picture is right and where it stops

- **Right:** the cars start on the other side of the battery, inside the phone, and the cable only brings the energy that drives them; places are limited (six carbons hold one lithium); the ones at the entrance fill first; a queue forms at the entrance although there is room deeper inside; the way to avoid the jam is to let in fewer.
- **Wrong:** ions do not search and do not steer. The voltage pushes them to the surface and from there they spread by diffusion. The film says so in its own beat («Իոններն, իհարկե, ղեկ չունեն»).
- **Left out:** the charger first holds the current and then the voltage; near the end the voltage limit alone makes the current shrink. The phone also slows down when it is warm. The other electrode suffers from a full battery too. There are billions of grains, each with its own entrance.
- In the plating beat the places stay whole and free and there are fewer cars: lithium is lost, not places.
- One hexagon with one car shows the ratio (six carbons, one lithium), not the real pattern: neighbouring hexagons share their atoms.
- The 40 places in the picture stand for percent (one place = 2.5%), not for atoms.

## Do not say

- **"The best percentage is 80"** or "between 20 and 80, or you ruin it". The lower and narrower the better for the cells, the less useful the phone. No source gives one best number for a phone in use.
- **"After 80 percent it suddenly slows down."** It falls in steps from minute 23 (claim 3).
- **"The cars come in through the cable."** No lithium passes the cable (claim 5).
- **"28, 24, 19, 12, 7 W"** next to this phone's minutes: those are the 70 W charger's steps.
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

- The HTX Studio video was not opened, only reports on it. ChargerLAB's original page was read on 31 December. Full texts of KEI16's figures not checked by eye.
- How many percent the phone had at minute 23: between 50 and 70, by our line about 57. The script says "a little after 50".
- Waiting near 80%: Apple and Google describe it; not checked for each Android maker, so the script says "may".
- All pages were read through a page reader that returns extracts (this machine's own network could not open them); quotes are as it gave them. No second blind check by another model was made (no key here).

## Second check, 30 December 2026: judged and fixed on 31 December

Codex (gpt-6.1-sol, high; blind, it saw only the script) found 12 points. The nine that looked right were checked at their sources; all nine hold.

| Point | Verdict and source | What changed |
|---|---|---|
| The cable is no road for ions | Right (ANL) | The phone now has two sides. The cars leave a garage on one side and park on the other; only light runs along the cable. The voice says it in `parking` |
| "4 percent in a year and a half" | Right: percentage points, and only at one full charge a day; the test took 167 days (HTX25) | `catch` says both |
| "500 full charges" | Right: a 5 to 100% charge counted 0.95, a 30 to 80% one 0.5 (HTX25) | «500 լրիվ լիցքի չափով» |
| The test changed both ends | Right | `catch` adds that you must not go below 30 either |
| 28, 24, 19, 12, 7 W | Right: the 70 W charger's. For 40 W: 28, 27, and 8 from minute 57 (CLAB) | The sign shows 28, 27 and 8 W with their minutes. **Our own mistake found on the way:** the real fall with this charger starts at minute 23, not 12, so `guard` and its line changed too |
| Lithium is lost, not places | Right (GAO21: "loss of Li inventory") | No places are chained off; the free places stay and there are fewer cars |
| One hexagon is not one place | Right: the ratio 6 to 1 holds, the atoms are shared | The tag says «1 իոն՝ 6 ածխածին» |
| 35 degrees is the air | Right (APL-M: "ambient") | The voice says «տաք օդը»; the cars no longer sink into the asphalt |
| Waiting near 80% at night | Right: on by default, but only after at least 14 days and 9 charges of 5 hours or more in one place (APL-L) | `night` says "once it learns your routine, it may" |

The checker with the sources open (DECISIONS #98) has not run yet, and the new text has had no blind check.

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
- **CLAB**: ChargerLAB's own report on the iPhone 17 with Apple's 40 W charger, 2025, in Chinese. https://www.chongdiantou.com/archives/1761822169487.html
- **ANL**: Argonne National Laboratory, "Batteries". https://www.anl.gov/science-101/batteries
