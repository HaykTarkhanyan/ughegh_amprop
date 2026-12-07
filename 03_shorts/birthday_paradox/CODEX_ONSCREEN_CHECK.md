## 1. Findings

1. **Major ? The pair-count bar silently stops growing.** `scenes/birthday_paradox.py:587?592`: the ??????? bar is capped at 900 drawing units while its numeric label continues to 1,225 at 50 people and 2,415 at 70. This makes those unequal pair counts appear as the same height on the common scale with the ?????? bar; the upward arrow only appears after the animation reaches 70 (`:642?644`). **Evidence:** `:580` specifies one common 1.3-unit scale, while `min(..., 900)` clips the pair bar once it exceeds about 692 pairs. The correct counts are 50?49/2 = 1,225 and 70?69/2 = 2,415. **Suggested fix:** rescale both bars to fit all 2,415 pairs, or display a clear axis break and ????????? ??????? ?? as soon as the cap is reached.

2. **Minor ? Independence is omitted from the calculation?s assumptions.** `scenes/birthday_paradox.py:515`: ????????? 365 ??, ????? ????? ??????? ?????????? leaves out independence. This matters when the following real example includes twins. **Evidence:** [Berresford, 1980](https://stat.ethz.ch/education/semesters/as2011/bio/birthday.pdf), p. 286, states both independent birthdays and equal probabilities; `FACTS.md:90?93` notes the model ignores twins and leap day. **Suggested fix:** ??????? 365 ??, ??????? ????????? ? ????? ??????? ?????; retain it with the probability curve (`:560?562`).

## 2. Checked and fine

23 people give 253 pairs and approximately 50.7% (shown 51%); 30 gives 435 pairs and about 70.6% (71%); 50 gives about 97.0%; 70 gives about 99.9%, using the stated 365-day model. The real tournament tally of 16/32 is supported by `FACTS.md` and the [independent squad calculation](https://jamescurley.blog/posts/2020-10-13-world-cup-birthday-problem/); [FIFA?s squad list](https://www.fifadata.com/document/fwc/2018/pdf/FWC_2018_SQUADLISTS.pdf) lists Ronaldo and Manuel Fernandes on 5 February. [Berresford?s Table 1](https://stat.ethz.ch/education/semesters/as2011/bio/birthday.pdf) gives 50.73% versus 51.01% for the specific 1977 New York model, consistent with 50.7% and 51.0%; the calendar colour pattern is tagged ???????.

## 3. Could not verify

The 16 squads were not independently recounted player by player from FIFA?s full original list; the linked independent count and local fact sheet agree. Render timing and legibility were not inspected. No folder-level `CODEX_FACTCHECK.md` exists.
