# Codex fact-check (2026-12-06)

gpt-6.1-terra, xhigh, web search; asked for primary sources, problems only, no edits (Q13). Findings are claims until checked: see the session notes in the reply that brought them.

## 1. Findings

1. **Major — `wald` / `wald_answer`: «ամերիկացիները նայում էին վերադարձած ռմբակոծիչներին ու ուզում էին զրահ ավելացնել այնտեղ, որտեղ ամենաշատ անցքերն էին»; «Մաթեմատիկոս Աբրահամ Վալդն ասաց՝ հակառակը»**

   The memoranda support Wald’s work on damage to returning aircraft, but they do **not establish this particular exchange**: that American personnel proposed armoring the most-hit areas and Wald told them the opposite. «Պատմում են» signals that this is a story, but the next beat presents Wald’s response as a documented event. I also did not find support in the memoranda for narrowing the example specifically to bombers.

   **Evidence:** [Wald’s 1943 memoranda, reprinted by the Center for Naval Analyses in 1980](https://www.cna.org/reports/1980/0204320000.pdf), develop statistical methods for estimating aircraft vulnerability from damage observed on survivors. In Part VIII, the estimated vulnerabilities are described as guides for locating armor; the memoranda do not document the quoted exchange.

   **Suggested fix:** “During World War II, mathematician Abraham Wald developed a way to estimate aircraft vulnerability using damage observed on returning planes—and accounting for planes that did not return.”

2. **Major — `wald_answer`: «Զրահը դրեք այնտեղ, որտեղ անցք չկա։ Այնտեղ խոցված ինքնաթիռները չէին վերադառնում»**

   This turns a conditional inference into a certain rule. An area with few observed hits might be vulnerable, but it might also have been hit less often; hits there need not have destroyed *every* aircraft. The visual highlighting the engines, cockpit and tail implies those specific areas were established by the pictured data. The illustration label helps, but does not support that conclusion.

   **Evidence:** In [Wald’s Part V numerical example](https://www.cna.org/reports/1980/0204320000.pdf), the data are explicitly **hypothetical**. The estimated probability of being downed by a single engine hit is **0.39**, not 1. His methods also require assumptions or estimates about the distribution of hits across aircraft parts; see Part VIII.

   **Suggested fix:** “Areas with fewer hits on returning aircraft *could* be especially vulnerable: planes hit there may be less likely to return. Estimating this also requires information about where planes were likely to be hit.” Keep the plane diagram clearly hypothetical, and avoid presenting the highlighted locations as measured wartime results.

3. **Major — `reveal`: «Հազարավոր սառնարաններ վաղուց փչացել ու աղբանոցում են։ Տեսնում ենք միայն մի քանիսը, որոնք ողջ են մնացել»**

   The selection-bias point is sound, but the narration asserts an undocumented disposal route and an undocumented survival proportion. Fridges can be repaired, replaced while still working, recycled or kept elsewhere. The described animation, with almost all disappearing and only a handful surviving, gives a strong quantitative impression even though «նկարազարդում, ոչ իրական թվեր» correctly labels the numbers as illustrative.

   **Evidence:** A [study comparing household use of refrigerators in 1998 and 2017](https://depositonce.tu-berlin.de/items/2ada5164-fdd3-4d09-908a-c0cd0d630c25) reports that households’ average period of use fell by about **1.5 years**, and suggests that more frequent replacement of appliances that were still functioning could help explain the decrease. It is not a Soviet-versus-modern durability comparison and does not establish this animation’s survival rate.

   **Suggested fix:** “Many old refrigerators are no longer in use, so the ones we still see are a selected group. That alone cannot tell us whether old refrigerators lasted longer.” Show an unspecified mixture leaving observation rather than an almost-total failure rate.

4. **Major — `more`: «Վատ երգերը վաղուց մոռացվել են, լավերն են մնացել»**

   The line claims that time reliably sorts songs by quality. That is stronger than the evidence: musical quality is subjective, and continued exposure and social influence affect which songs become familiar. The gold-versus-grey sieve reinforces a perfect quality filter; the untouched 2025 pile also implies an unfiltered view of every recent song.

   **Evidence:** [Salganik, Dodds and Watts (2006)](https://doi.org/10.1126/science.1121066) experimentally assigned **14,341 participants**, mostly recruited from a teen-interest website, to an artificial market for previously unknown songs. Social influence increased inequality and unpredictability in downloads. This was an experiment on popularity, not a study proving what survives over decades. Separately, [Spivack et al. (2019)](https://doi.org/10.1371/journal.pone.0210066) tested recognition of **152 US number-one singles** among mostly young participants; it did not test all songs or establish their objective quality.

   **Suggested fix:** “We tend to hear a selected set of older songs today, while many others receive less attention. Comparing those familiar selections with current music can distort our impression.” Show some old songs fading from view without labeling all forgotten songs bad or all remembered songs good.

5. **Minor — `dropouts`: «համալսարանը թողած ու չհարստացած հազարավոր մարդկանց մասին ոչ ոք գիրք չի գրում»**

   “Nobody writes a book” is an unsupported universal claim. The useful point is that famous wealthy dropouts are especially visible; neither their biographies nor the crowd illustration establishes how frequently books are written about other dropouts or what proportion became wealthy.

   **Evidence:** The [US Census Bureau’s 2024 income report](https://www2.census.gov/library/publications/2025/demo/p60-286.pdf) reports a median household income of **$76,520** for households whose householder had some college education. That is contextual evidence for a broad population with ordinary incomes, **not** a count of non-wealthy dropouts: the category and income measure do not match the script’s claim.

   **Suggested fix:** “We hear much less about many people who left college and did not become rich.” Keep the crowd as a conceptual illustration rather than a measured outcome.

## 2. Claims checked and found correct

- **`hook`:** The old fridge and five-year failure work as a hypothetical comparison, and the question does not assert that older fridges were better. One such pair cannot establish comparative durability. [Household refrigerator-use study](https://depositonce.tu-berlin.de/items/2ada5164-fdd3-4d09-908a-c0cd0d630c25).
- **`name`:** Calling the error *survivorship bias* is appropriate when a conclusion is drawn from the visible survivors while relevant non-survivors are excluded. [Brown, Goetzmann, Ibbotson and Ross, 1992](https://terpconnect.umd.edu/~wermers/ftpsite/FAME/Brown_Goetzmann_Ibbotson_Ross.pdf).
- **`wald`:** Abraham Wald was a mathematician who worked during World War II on estimating aircraft vulnerability from damage to returning planes; the **illustration** label is appropriate for a hypothetical diagram. [Wald’s memoranda](https://www.cna.org/reports/1980/0204320000.pdf).
- **`more`:** The 90-year-old smoker is a valid hypothetical example of why an exceptional survivor’s story cannot establish safety. In a 50-year prospective study of male British doctors, continuing cigarette smokers born in 1900–1930 died about **10 years younger on average** than lifelong non-smokers. [Doll, Peto, Boreham and Sutherland, 2004](https://doi.org/10.1136/bmj.38142.554479.AE).
- **`dropouts`:** Jobs left Reed College and Gates left Harvard; both subsequently became wealthy. Jobs described leaving Reed after six months in his [Stanford address](https://book.stevejobsarchive.com/); Gates described himself as a Harvard dropout in his [2007 Harvard address](https://news.harvard.edu/gazette/story/2007/06/remarks-of-bill-gates-Harvard-commencement-2007/). Jobs’s substantial Disney ownership is documented in an [SEC filing](https://www.sec.gov/Archives/edgar/data/320193/000119312511079964/filename1.htm).
- **`lesson`:** Asking how many others tried and did not succeed is a useful prompt to look for missing outcomes; it does not itself make a numerical claim. [Brown et al., 1992](https://terpconnect.umd.edu/~wermers/ftpsite/FAME/Brown_Goetzmann_Ibbotson_Ross.pdf).
- **`outro`:** Saying Soviet refrigerators *may* have been durable appropriately leaves the comparison open. A survivor example alone does not resolve it. [Household refrigerator-use study](https://depositonce.tu-berlin.de/items/2ada5164-fdd3-4d09-908a-c0cd0d630c25).

The supplied `PLAN.md` contains a render-review section but **no facts/sources section**. The script has no on-screen author, year or paper citations to verify; its small on-screen lines are the survivorship-bias term and illustration labels.