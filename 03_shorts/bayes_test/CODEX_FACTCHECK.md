# Codex fact-check (2026-12-06)

gpt-6.1-terra, xhigh, web search; asked for primary sources, problems only, no edits (Q13). Findings are claims until checked: see the session notes in the reply that brought them.

## 1. Findings

1. **Major — `guess`: «Մեծ մասը կասի՝ 99 տոկոս»**  
   The claim about what *most people* would answer is unsupported by the cited study. The 160 gynecologists were asked a different, multiple-choice mammography question, with 1% prevalence, 90% sensitivity and a 9% false-positive rate. The available answers were approximately 81%, 90%, 10% and 1%—not 99%. The paper reports that 60% chose 81% or 90%; it does not establish that most people would say 99% to this video’s question. [Gigerenzer et al., p. 55](https://web.mit.edu/5.95/readings/gigerenzer.pdf).  
   **Suggested fix:** Say that “many people might guess 99%,” or remove the claim about how common that answer is. Keep the doctors’ result as a separate, specifically described example.

2. **Major — `retest`: «Երկու դրականից հետո հավանականությունը դառնում է մոտ 99 տոկոս» and screen line «եթե երկու թեստի սխալներն իրարից անկախ են»**  
   The 99% result requires more assumptions than the spoken line provides. The second test must also have the assumed 99% sensitivity and 99% specificity **within the relevant disease groups after selection by the first result**. The independence needed for multiplying the rates is conditional on disease status; saying only that the errors are “independent” is imprecise. In particular, a different test does not automatically have independent errors or the same performance. The [primary 1998 Hoffrage–Gigerenzer paper](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content) gives the underlying Bayes calculation; a [primary mathematical analysis of sequential testing](https://link.springer.com/article/10.1186/s12911-021-01738-w) discusses why repeated results may be dependent.  
   With 1% prior probability, two tests each having 99% sensitivity and specificity, and conditional independence, the calculation is `0.01 × 0.99² / (0.01 × 0.99² + 0.99 × 0.01²) = 99%`.  
   **Suggested fix:** Say: “If the second test also has 99% sensitivity and specificity, and the results are independent among sick people and among healthy people, two positives give a 99% probability in this example.” Put a concise version of those conditions on screen and make clear that this is a model, not a general rule for confirmation tests.

3. **Major — `retest` visual: “the same test repeated, the 10 grey keep their rings, ‘50%’”**  
   This depicts a repeat of the same test as if it necessarily repeats every false positive and leaves the probability at 50%. That is one extreme case: if the second result repeats the first exactly for everyone, it adds no information. A repeat can also differ from the first result; how much evidence it adds depends on the dependence between results. The [sequential-testing analysis](https://link.springer.com/article/10.1186/s12911-021-01738-w) specifically cautions that repeating a test under similar conditions **may not** produce an independent observation.  
   **Suggested fix:** Label the panel “If the second result repeats the first exactly: still 50%.” Show it as one possible dependence scenario, not the inevitable result of repeating the same test.

4. **Major — `test_sick`, `reveal`, `rarer`, and `retest`: «Տասը հիվանդին էլ թեստը գտնում է», «Քսան մարդ», «Դրական պատասխանը ճիշտ է տասնմեկից մեկ անգամ», «Հիվանդները նորից դրական են»**  
   The illustrations and narration turn expected, rounded counts into guaranteed outcomes in one actual group. Under the assumed 99% sensitivity, the expected number of true positives among ten sick people is **9.9**, not exactly ten; with one sick person, that person has a 1% chance of testing negative. Similarly, 1% of 990 is 9.9 and 1% of 999 is 9.99. The 50% and approximately 9% *model probabilities* are sound, but a particular group’s realized results can differ. The relevant distinction between test rates and the positive predictive value is set out in [Hoffrage and Gigerenzer’s primary paper](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content), pp. 538–539.  
   **Suggested fix:** Introduce the dots as **expected counts, rounded to whole people**, and say “about 10,” “about 20,” and “about one in 11.” For the second test, say the sick people are *almost all expected* to remain positive. Label the displayed whole-person counts as rounded expectations throughout.

5. **Major — `retest`: «Դրա համար էլ բժիշկները դրական պատասխանը հաստատում են երկրորդ թեստով, օրինակ՝ ՄԻԱՎ-ի դեպքում»**  
   HIV is a valid example of follow-up testing, but placing it immediately after the model’s 99% result risks implying that HIV confirmation follows the illustrated 99%/99%, conditionally independent two-test model or that every HIV testing pathway produces a 99% probability. The source does not establish that. The [CDC/APHL primary laboratory recommendations](https://stacks.cdc.gov/view/cdc/23447) specify an antigen/antibody assay followed by a differentiation assay for reactive specimens, with nucleic-acid testing for certain discordant or indeterminate results.  
   **Suggested fix:** Separate the examples: “This is an idealized calculation. In practice, doctors use disease-specific confirmation procedures; for example, an initial reactive HIV screening result is followed by additional testing.” Do not attach the model’s 99% to the HIV card.

6. **Minor — `guess`: «մի հետազոտությունում 160 գինեկոլոգից ճիշտ է պատասխանել միայն ամեն հինգերորդը» and visual “21% (34)”**  
   The source supports **about** one in five, but not the exact count shown. The paper reports 21% of 160, without establishing that precisely 34 answered correctly; both 33/160 and 34/160 round to 21% to the nearest whole percent. It was also a question at the beginning of a **2007 continuing-education session**, not evidence that the sample represented gynecologists generally. The on-screen citation correctly names the authors, journal and year for this report, but the question concerned a different test scenario from the video. [Gigerenzer et al., p. 55 and Figure 2](https://web.mit.edu/5.95/readings/gigerenzer.pdf).  
   There is an unresolved source discrepancy: Gigerenzer’s [2010 first-person account](https://www.stat.auckland.ac.nz/~iase/publications/icots8/ICOTS8_PL3_GIGERENZER.pdf), p. 2, describes 19% choosing the 10% answer and 21% choosing 1%. It does not explain the reversal from the 2007 paper.  
   **Suggested fix:** Say “about one in five selected the best answer to a mammography question at a continuing-education session,” show **approximately 21%** without the exact “34,” and cite the 2007 paper. Investigate the discrepancy before presenting either percentage as definitive.

7. **Minor — `guess` and `formula`: «ճիշտ պատասխանը կախված է նրանից, թե որքան հազվադեպ է հիվանդությունը»; «Սկսիր նրանից, թե որքան տարածված է հիվանդությունը»**  
   The wording is appropriate *within the example when the test characteristics are held fixed*, but the opening question gives only the ambiguous phrase “99% accurate.” Prevalence alone cannot determine the answer: sensitivity and false-positive rate are needed, and the relevant prior is the probability for the person or tested group, which can reflect symptoms and other information. The later `meaning` beat does supply the two test assumptions. [Hoffrage and Gigerenzer, equation 1](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content).  
   **Suggested fix:** Say: “The answer depends on how likely the disease was before the test **and on what the test’s accuracy numbers mean**.” In the formula beat, refer to the prior probability for the person or group being tested.

## 2. Claims checked and found correct

- **`guess` — many doctors can make errors on a similar question:** The 2007 session report and the independent 1998 physician study support this narrower claim; the latter tested 48 physicians on four diagnostic problems. [Gigerenzer et al.](https://web.mit.edu/5.95/readings/gigerenzer.pdf); [Hoffrage and Gigerenzer](https://doi.org/10.1097/00001888-199805000-00024).

- **`meaning` — 99 of 100 sick people test positive and one of 100 healthy people tests positive:** These are clearly introduced as assumptions for the example: 99% sensitivity and 99% specificity. The two-block visual matches those assumptions. [Hoffrage and Gigerenzer, definitions and equation 1](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content).

- **`crowd` and `why` — 1% prevalence gives 10 sick and 990 without the disease per 1,000; the latter group is 99 times larger:** Correct arithmetic within the stipulated hypothetical population. The grid and split-block descriptions match it.

- **`test_healthy` — approximately 10 of 990 disease-free people are false positives:** Correct as a rounded expected count: `990 × 0.01 = 9.9`. The false-positive label is correctly applied.

- **`reveal` — a positive result means 50% in the 1% prevalence example:** Correct under the stated test assumptions: `9.9 / (9.9 + 9.9) = 50%`. The displayed `10/20` gives the same answer using rounded expected counts. [Hoffrage and Gigerenzer, Bayes equation](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content).

- **`rarer` — at 1 in 1,000 prevalence, the positive predictive value is about 9%:** Correct with the same test rates: `0.99 / (0.99 + 9.99) ≈ 9.02%`. The `1/11 ≈ 9%` visual is an appropriate rounded approximation.

- **`retest` — among ten initially false-positive people, each has a 1% chance of another positive under the stated independent-test model, so usually none does:** Correct under that model; the expected count is 0.1 and the probability of none is `0.99¹⁰ ≈ 90.4%`. The “≈ 0.1 expected” visual label is appropriate.

- **`formula` — the displayed Bayes formula:** `P(D | +) = P(+ | D) · P(D) / P(+)` is correct, and its 50% result is correct for the example. [Hoffrage and Gigerenzer, equation 1](https://pure.mpg.de/rest/items/item_2103015/component/file_2103014/content).

- **`takeaway` — asking how common the sought condition is:** A useful question because prior probability affects the interpretation of a positive result; the additional questions about test sensitivity and false-positive rate remain necessary, as noted in finding 7.