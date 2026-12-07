## 1. Findings

1. **Major ? Invented bar lengths look like measured effects.** `scenes/waiting.py:217` and `:223`: ???????? is 420 units long and ???????? grows to 620; `:252?253` gives each of four further comparisons the same 720-to-430 ratio. These encode specific effect sizes, without a visible schematic tag or a study supporting those ratios. **Evidence:** `PLAN.md:69?73` describes Maister?s qualitative propositions and says the script gives no numerical overestimation figure. **Suggested fix:** show ????????? ??????????????? beside both the real/felt bars and the four rule pairs, or replace lengths with qualitative arrows.

2. **Major ? An illustrative Disney wait is presented without the scope of the aggregate.** `scenes/waiting.py:277`, `:290`, `:299`: ?60 ?????, the 40-minute counter and ???? 2/3? appear as a single posted/actual wait, without saying it is an example or that the ratio is an aggregate from particular park data. Individual attractions and times differ. **Evidence:** `PLAN.md:74?76` describes park-level aggregate figures of roughly 60?68%, and [TouringPlans? underlying examples](https://touringplans.com/blog/the-wait-time-secret-that-disney-wont-tell-you/) vary by attraction and time. **Suggested fix:** add ???????? ????? ??????????????? and ?TouringPlans ? ??????? ???????????? ?????????, keeping ???? 2/3? as an approximate aggregate rather than a prediction for each 60-minute sign.

## 2. Checked and fine

The narrated Houston account is explicitly qualified as ???????? ??? and later ?????????? ????????????; 1+7 and 6+2 both total 8 minutes (`PLAN.md:66?68`). ??????? ???????, 1985? and the qualitative waiting principles agree with `PLAN.md:69?71`.

## 3. Could not verify

The precise park-level date range and arithmetic behind every figure in `PLAN.md:74?76` were not independently reconstructed from the raw paired waits. Frame-level readability was not checked. No folder-level `FACTS.md` or `CODEX_FACTCHECK.md` exists.
