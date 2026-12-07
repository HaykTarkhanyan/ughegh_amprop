## 1. Findings

1. **Major ? The Berkeley pictograms do not match their percentages.** `scenes/simpson.py:462` and `:491`: the 100-dot men and women grids fill 44 and 31 dots, respectively, beside ?44,5%? and ?30,4%?. A viewer can count 44% and 31%, not the displayed figures; the women?s grid is not even the nearest whole-percent rounding. The grids also show invented rounded joint counts as actual people, with no approximation tag. **Evidence:** `PLAN.md:91?107` gives 44.5% and 30.4% for 2,691 men and 1,835 women; the scene?s subgroup counts are 32+12 and 6+25. **Suggested fix:** add ?????????????? ????? ??? 1% ? ????????? ?????? throughout the pictograms, and use 30 filled female dots with group counts consistent with that rounding; or draw exact counts on an appropriately scaled graphic.

2. **Minor ? Department source disappears as the chart appears.** `scenes/simpson.py:459` and `:520`: ?Bickel et al., Science, 1975 ? ??? ????? ?????????? fades out just as six gender-comparison bars are drawn. **Evidence:** `PLAN.md:91?107` identifies the six department rates. **Suggested fix:** retain ?Bickel et al., Science, 1975 ? 6 ?????????? while the bars are visible.

## 2. Checked and fine

`PLAN.md:79?88`: 273/350 = 78%, 289/350 ? 83%; small 81/87 ? 93%, 234/270 ? 87%; large 192/263 ? 73%, 55/80 ? 69%. The surgery-period bars agree with `PLAN.md:115?118`; the six department bar heights and 93%/49% application shares agree with `PLAN.md:91?105`. The nonrandom assignment warning is shown.

## 3. Could not verify

The source was reviewed in code rather than a rendered frame, so legibility and animation timing were not independently checked. No separate `FACTS.md` or `CODEX_FACTCHECK.md` exists in this folder.
