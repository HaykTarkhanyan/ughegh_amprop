# Facts: The easiest question nobody can answer (collatz)

Collected on 29 December 2026.

## In one paragraph

Take any whole number. If it is even, halve it; if it is odd, multiply it by three and add one; then do the same with the result, again and again. Every number anybody has
ever tried ends at 1, and computers have checked every number below about 2.39 sextillion (2,392 followed by 18 more digits). Nobody has proved that it always happens, and
nobody has found a number that escapes. The problem is named after the German mathematician Lothar Collatz, who worked on questions of this kind in the 1930s.

How solid: the arithmetic is certain (computed here and checked against the public tables), the record is the project's own page read today; the weak spot is the history, where the famous year 1937 has no document behind it that I could find.

## How steps are counted in this sheet

**One step = one use of the rule: one halving, or one "times three plus one". We stop when 1 is reached for the first time. The starting number is not a step.**
So 6 -> 3 -> 10 -> 5 -> 16 -> 8 -> 4 -> 2 -> 1 is 8 steps. Some mathematicians count "times three plus one, then halve" as a single step; then 27 needs 70 steps and not 111. Do not mix the two.
"Peak" = the highest number on the path, the start included.

## Claims

| # | Claim (one plain sentence) | Source and its exact sentence | How sure |
|---|---|---|---|
| 1 | The rule: even, halve; odd, times three plus one; the guess is that you always reach 1 | LAG10 p. 1: "If an integer x is odd then 'multiply by three and add one', while if it is even then 'divide by two'." LAG85: "The 3x+1 Conjecture asserts that, starting from any positive integer n, repeated iteration of this function eventually produces the value 1." | high |
| 2 | It is still unsolved on 29 December 2026 | ANG26 (February 2026): "A proof of the Collatz conjecture appears to be out of reach with current techniques". VIB26 (a status page updated on 29 December 2026): "nobody has proved it and nobody has found a number that breaks it." | high; many "proofs" are posted online every year, none is accepted |
| 3 | Every number below 2075 x 2^60, about 2.39 x 10^21, has been checked by computer | BAR-WEB, page generated on 29 December 2026: "The convergence of all numbers below 2075 × 2^60 (≈ 2^71.02) has been verified." | high (the project's own statement; the page moves on, look again before recording) |
| 4 | The last published record is 2^71, by David Bařina of Brno University of Technology, 2025, with several European supercomputers | BAR25 abstract: "we introduce a new result that pushes the limit for which the conjecture is verified up to 2^71." "We further distribute individual tasks to thousands of parallel workers running on several European supercomputers." Independent confirmation that this is the state of the art: ANG26: "The most recent progress on the subject is described in [3], where Barina verifies convergence for all n < 2^71" | high |
| 5 | Checking, however far, does not prove it | Follows from logic: a counterexample could be larger than any limit. | high |
| 6 | Starting from 27 it takes 111 steps, and the path climbs to 9,232 | Computed here; same values in OEIS A006577 and A025586. OEIS A008884 is the path of 27 | high |
| 7 | Its neighbours are tame: 26 needs 10 steps (peak 40), 28 needs 18 steps (peak 52) | Computed here | high |
| 8 | Under 100 the longest path belongs to 97 (118 steps), not to 27 | Computed here, checked against OEIS A006577 | high |
| 9 | Sixteen of the numbers from 1 to 100 climb to exactly the same peak, 9,232 | Computed here: 27, 31, 41, 47, 54, 55, 62, 63, 71, 73, 82, 83, 91, 94, 95, 97 | high |
| 10 | The problem is credited to Lothar Collatz, but its origin is unclear and he never published it at the time | LAG85: "The exact origin of the 3x+1 problem is obscure. It has circulated by word of mouth in the mathematical community for many years. The problem is traditionally credited to Lothar Collatz, at the University of Hamburg." Collatz himself (1986, quoted in LAG-BIB no. 42): "Because I couldn't solve it I never published anything. In 1952 when I came to Hamburg I told it to my colleague Prof. Dr. Helmut Hasse." | high |
| 11 | In the 1930s he wrote down questions of a similar kind; the notebook page we know of has a DIFFERENT rule | LAG10 p. 3: "In his notebooks in the 1930's he formulated questions on iteration of arithmetic functions of a similar kind". LAG85: "In his notebook dated July 1, 1932, he considered the function" (another rule: 2n to 3n, 4n+1 to 3n+1, 4n+3 to 3n+2) | high |
| 12 | "1937" is repeated widely but without a document | Says 1937, with no source: MacTutor ("ever since he proposed it in 1937"), OR News 64 ("von Collatz im Jahr 1937 kreierte 3n+1-Regel", the rule created by Collatz in 1937), the prize announcement of 2021. Lagarias, the historian of the problem, does not give this year. Quanta: "Lothar Collatz likely posed the eponymous conjecture in the 1930s." | low for 1937; medium-high for "in the 1930s" |
| 13 | Paul Erdős said: "Mathematics is not yet ready for such problems." | LAG85: "Paul Erdös commented concerning the intractability of the 3x+1 problem: 'Mathematics is not yet ready for such problems.'" Repeated in LAG10 p. 14 as "a still valid dictum of Paul Erdos". Second remark, LAG10 p. 23: "Hopeless. Absolutely hopeless." (from a private conversation with Lagarias) | high that Lagarias reports it; there is no text by Erdős himself |
| 14 | A joke at Yale around 1960: the problem was a plot to slow down American mathematics | LAG85, quoting Shizuo Kakutani: "For about a month everybody at Yale worked on it, with no result." "A joke was made that this problem was part of a conspiracy to slow down mathematical research in the U.S." | high as a reported joke |
| 15 | In 2019 Terence Tao proved that almost every start sinks, sooner or later, to something tiny compared with itself, which is less than reaching 1 | TAO19 abstract: "In this paper we show that for any function f with lim f(N) = +infinity, one has Col_min(N) <= f(N) for almost all N (in the sense of logarithmic density)" (symbols written out by us). Tao in Quanta: "You can get as close as you want to the Collatz conjecture, but it's still out of reach". Quanta: "not a full proof of the conjecture" | high |
| 16 | Prizes were offered: 50 dollars (Coxeter, 1970), 500 dollars (Erdős), 1,000 pounds (Thwaites) | LAG85: "$50 by H. S. M. Coxeter in 1970, then $500 by Paul Erdös, and more recently 1000 by B. Thwaites". Pounds: title of Thwaites 1996, "Two Conjectures, or how to win £1000" | high |
| 17 | A Japanese company, Bakuage, offers 120 million yen, for a proof or for a disproof | MathPrize: "A prize of 120 million JPY will be paid to those who have revealed the truth of the Collatz conjecture." Terms: "The period of validity of these Terms shall be from 7/7/2021 to 7/6/2031" (to 6 July 2031) | high that it is offered; the payment is at the company's discretion: "may, at its own discretion, withdraw or amend the whole or a part of these Terms at any time" |

### Tao's result in words that stay true

Good: "In 2019 Terence Tao proved that almost all numbers, at some point on their way, fall very low, far below where they started. But 'almost all' is not 'all', and 'very low' is not 'one'."

More exactly: choose any limit that grows with the starting number, however slowly. Then for almost every start the path dips below that limit. "Almost every" is a statement about proportion:
exceptions may exist, even infinitely many. The paper was posted on 8 September 2019 and printed in 2022 (Forum of Mathematics, Pi).

## Ages 10 to 80: steps to reach 1 and the highest number on the way

Counting as above. **Bold** = more than 100 steps; all of these peak at 9,232.

| Age | Steps | Peak | | Age | Steps | Peak | | Age | Steps | Peak |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 6 | 16 | | 34 | 13 | 52 | | 58 | 19 | 88 |
| 11 | 14 | 52 | | 35 | 13 | 160 | | 59 | 32 | 304 |
| 12 | 9 | 16 | | 36 | 21 | 52 | | 60 | 19 | 160 |
| 13 | 9 | 40 | | 37 | 21 | 112 | | 61 | 19 | 184 |
| 14 | 17 | 52 | | 38 | 21 | 88 | | **62** | **107** | **9,232** |
| 15 | 17 | 160 | | 39 | 34 | 304 | | **63** | **107** | **9,232** |
| 16 | 4 | 16 | | 40 | 8 | 40 | | 64 | 6 | 64 |
| 17 | 12 | 52 | | **41** | **109** | **9,232** | | 65 | 27 | 196 |
| 18 | 20 | 52 | | 42 | 8 | 64 | | 66 | 27 | 100 |
| 19 | 20 | 88 | | 43 | 29 | 196 | | 67 | 27 | 304 |
| 20 | 7 | 20 | | 44 | 16 | 52 | | 68 | 14 | 68 |
| 21 | 7 | 64 | | 45 | 16 | 136 | | 69 | 14 | 208 |
| 22 | 15 | 52 | | 46 | 16 | 160 | | 70 | 14 | 160 |
| 23 | 15 | 160 | | **47** | **104** | **9,232** | | **71** | **102** | **9,232** |
| 24 | 10 | 24 | | 48 | 11 | 48 | | 72 | 22 | 72 |
| 25 | 23 | 88 | | 49 | 24 | 148 | | **73** | **115** | **9,232** |
| 26 | 10 | 40 | | 50 | 24 | 88 | | 74 | 22 | 112 |
| **27** | **111** | **9,232** | | 51 | 24 | 232 | | 75 | 14 | 340 |
| 28 | 18 | 52 | | 52 | 11 | 52 | | 76 | 22 | 88 |
| 29 | 18 | 88 | | 53 | 11 | 160 | | 77 | 22 | 232 |
| 30 | 18 | 160 | | **54** | **112** | **9,232** | | 78 | 35 | 304 |
| **31** | **106** | **9,232** | | **55** | **112** | **9,232** | | 79 | 35 | 808 |
| 32 | 5 | 32 | | 56 | 19 | 56 | | 80 | 9 | 80 |
| 33 | 26 | 100 | | 57 | 32 | 196 | | | | |

The other starts from 1 to 100, as start: steps / peak.
1: 0/1; 2: 1/2; 3: 7/16; 4: 2/4; 5: 5/16; 6: 8/16; 7: 16/52; 8: 3/8; 9: 19/52.
81: 22/244; 82: 110/9,232; 83: 110/9,232; 84: 9/84; 85: 9/256; 86: 30/196; 87: 30/592; 88: 17/88; 89: 30/304; 90: 17/136; 91: 92/9,232; 92: 17/160; 93: 17/280; 94: 105/9,232; 95: 105/9,232;
96: 12/96; 97: 118/9,232; 98: 25/148; 99: 25/448; 100: 25/100.

## Do not say

- **"In 1937 Lothar Collatz asked..."** as a certain date (claim 12). Safe: "a German mathematician, Lothar Collatz, in the 1930s". The dated notebook page (1 July 1932) holds another rule, so do not show the 3n+1 rule on it.
- **"Tao almost solved it" or "Tao proved that almost all numbers reach 1".** He proved something weaker (claim 15). The common "99 percent reach 1" is wrong.
- **"27 has the longest path under 100".** 97 has (118 steps); 73 has 115; 54 and 55 have 112. 27 is the SMALLEST start that takes more than 23 steps, which is why it is famous.
- **"27 climbs highest".** Fifteen other starts up to 100 share the peak of 9,232.
- **"Computers tried every number one by one".** All numbers below the limit are covered, but the program skips those that arithmetic already settles (BAR25, section 3, "sieves"). Say "checked every number up to".
- **"So it is surely true."** The checked numbers are a vanishing part of all numbers. Mathematicians expect it to be true; that is an expectation.
- **"Ends at 1" and stop there as if the rule ended.** 1 is odd: 1 -> 4 -> 2 -> 1. It is a loop, and we choose to stop.
- **"One million dollars" for the yen prize.** 120 million yen was "about US$1,085,000" in June 2021; the rate has moved since. Give it in yen. It is not one of the Clay Institute's Millennium Problems.
- **"Any number".** Positive whole numbers only. Not 0, not negatives, not fractions.
- **"Erdős wrote".** Lagarias reports that he said it.

## What the pictures must get right

1. **Order in the odd step:** first times three, then plus one. For 27: 27 x 3 = 81, + 1 = 82.
2. **After every "times three plus one" the result is even,** so two climbs never follow each other. A zigzag picture must show a halving after every climb.
3. **The path of 27, complete** (112 numbers with the start; the peak 9,232 comes at step 77 of 111; 41 climbs and 70 halvings):
   27, 82, 41, 124, 62, 31, 94, 47, 142, 71, 214, 107, 322, 161, 484, 242, 121, 364, 182, 91, 274, 137, 412, 206, 103, 310, 155, 466, 233, 700, 350, 175, 526, 263, 790, 395, 1186, 593, 1780, 890, 445,
   1336, 668, 334, 167, 502, 251, 754, 377, 1132, 566, 283, 850, 425, 1276, 638, 319, 958, 479, 1438, 719, 2158, 1079, 3238, 1619, 4858, 2429, 7288, 3644, 1822, 911, 2734, 1367, 4102, 2051, 6154, 3077,
   9232, 4616, 2308, 1154, 577, 1732, 866, 433, 1300, 650, 325, 976, 488, 244, 122, 61, 184, 92, 46, 23, 70, 35, 106, 53, 160, 80, 40, 20, 10, 5, 16, 8, 4, 2, 1.
4. **To scale 27 is almost invisible next to 9,232** (342 times higher). If the axis is not linear, say so or show no numbers on it.
5. **The neighbours for comparison:** 26, 13, 40, 20, 10, 5, 16, 8, 4, 2, 1 and 28, 14, 7, 22, 11, 34, 17, 52, 26, 13, 40, 20, 10, 5, 16, 8, 4, 2, 1. The path of 28 runs into 26.
6. **As a tree:** all paths join like rivers, and arrows point towards 1. Every start except 1, 2, 4 and 8 that reaches 1 passes through 16, so the last stretch is always 16, 8, 4, 2, 1 (the only number that leads to 8 is 16).
7. **Good ages to show:** 32 (5 steps, straight down: 32, 16, 8, 4, 2, 1), 30 (18 steps, peak 160), 27 (111 steps, peak 9,232), 73 (115 steps, the longest between 10 and 80), 16 (4 steps, the shortest between 10 and 80).
8. **Collatz:** born 1910, so in his twenties in the 1930s. Do not draw an old professor for that time, and no computer. For the checking: rows of supercomputer cabinets, not one laptop.

## Our own calculations

A plain Python loop of the rule for every start from 1 to 100; steps and peaks compared with the b-files of OEIS A006577 and A025586: no differences in 100 starts.

- Under 100, longest: 97 (118), 73 (115), 54 and 55 (112), 27 (111), 82 and 83 (110), 41 (109), 62 and 63 (107), 31 (106), 94 and 95 (105), 47 (104), 71 (102).
- Highest peaks: 9,232 for sixteen starts, then 79 (808), 87 (592), 99 (448), 75 (340).
- Ages 10 to 80: 10 of the 71 ages reach 9,232 and need more than 100 steps. The other 61 all need 35 steps or fewer and stay at 808 or below. **Nothing lies between 35 and 102 steps.**
- 2075 x 2^60 = 2,392,312,122,059,207,475,200, about 2.39 x 10^21. 2^71 = 2,361,183,241,434,822,606,848, about 2.36 x 10^21.
- To say one checked number per second without a pause would take 2.39 x 10^21 / 31,557,600 = 7.6 x 10^13 years, about 5,500 times the age of the universe (taken as 13.8 billion years).

## Not confirmed

- Any paper, letter or notebook page that shows the 3n+1 rule in 1937. I could not open Collatz's own article (1986, in Chinese); I read only the summary in Lagarias's bibliography.
  His letter (undated in the copy I read) says "almost 50 years ago" but, as far as the page shows, speaks about the other rule: it asks whether one particular number (printed as 80 in the translation, 8 in Lagarias) belongs to a cycle or not.
- A written source by Erdős himself for the quotation, and whether his 500 dollars can still be claimed. He died in 1996.
- The partial results posted in autumn 2026 (loops with up to 130 low points ruled out). None is refereed. Leave them out.
- I did not open the journal version of Tao's paper; I read passages of the arXiv version 7 (16 July 2026).

## Second check, 29 December 2026

Two checks that did not know of each other: a source checker (every sentence and picture against the source, sources opened again) and Codex (gpt-6.1-sol, high; blind, it saw only the script). What they changed, and what was not followed:

- **Corrected in the script:** "all whole numbers from 1 on"; "by checking you will never prove that there is none"; Tao: "far below where they started", and the picture lets the balls sink past a low line into fog, because he does not show where they stop.
- **Third report (Codex, blind), taken:** the source line names Tao's sense of "almost all" (logarithmic density).
- **Not followed:** saying "positive whole numbers" in every beat; the question says "whole numbers from 1 on" and the next beats speak of the same ones.

## Sources

- **LAG85**: Lagarias JC. "The 3x+1 problem and its generalizations." American Mathematical Monthly 92:3-23, 1985. Introduction read in the author's web version: https://www.cecm.sfu.ca/organics/papers/lagarias/paper/html/node1.html. Collatz's letter in translation: the page `goodies/ubersetzung` of the same site (read).
- **LAG10**: Lagarias JC. "The 3x+1 Problem: An Overview", in The Ultimate Challenge, AMS, 2010, pp. 3-29. https://arxiv.org/abs/2111.02635. Passages read; page numbers above are those of the arXiv copy.
- **LAG-BIB**: Lagarias JC. "The 3x+1 problem: An annotated bibliography (1963-1999)." https://arxiv.org/abs/math/0309224. Passages read (nos. 42, 156, 166, 167).
- **BAR25**: Barina D. "Improved verification limit for the convergence of the Collatz conjecture." The Journal of Supercomputing 81:810, 2025. doi 10.1007/s11227-025-07337-0. Passages read.
- **BAR-WEB**: "Convergence verification of the Collatz problem", https://pcbarina.fit.vut.cz/ (read on 29 December 2026).
- **ANG26**: Angeltveit V. "An improved algorithm for checking the Collatz conjecture for all n < 2^N." https://arxiv.org/abs/2602.10466, 11 February 2026 (preprint). Passages read.
- **TAO19**: Tao T. "Almost all orbits of the Collatz map attain almost bounded values." https://arxiv.org/abs/1909.03562; Forum of Mathematics, Pi, 2022. Passages read. His own summary: https://terrytao.wordpress.com/2019/09/10/almost-all-collatz-orbits-attain-almost-bounded-values/ (read).
- **Quanta**: Hartnett K. "Mathematician Proves Huge Result on 'Dangerous' Problem", 11 December 2019. https://www.quantamagazine.org/mathematician-terence-tao-and-the-collatz-conjecture-20191211/ (read). Its "99% or more" is the magazine's paraphrase.
- **VIB26**: "Is the Collatz conjecture solved?", https://vibemathlab.com/guide/is-the-collatz-conjecture-solved (read; one person's website, used only for the state of play in December 2026).
- **MathPrize**: https://mathprize.net/posts/collatz-conjecture/ and the terms https://mathprize.net/files/collatz-conjecture-rule-en-20210707.pdf (both read).
- **Bakuage announcement**, 7 July 2021: https://prnewswire.com/news-releases/bakuage-offers-prize-of-120-million-jpy-to-whoever-solves-collatz-conjecture-math-problem-unsolved-for-84-years-301326629.html (read).
- **MacTutor**: https://mathshistory.st-andrews.ac.uk/Biographies/Collatz/ (passages read). **OR News 64**: https://www.math.uni-hamburg.de/home/collatz/Lothar-Collatz_Schueler-Lehrer-Mensch_aus_OR-News-64.pdf (passages read, in German).
- **OEIS**: https://oeis.org/A006577 (steps), https://oeis.org/A025586 (peaks), https://oeis.org/A008884 (path of 27).
