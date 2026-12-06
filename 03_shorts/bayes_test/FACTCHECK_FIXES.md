# Bayes (the 99% test): fact-check fixes to choose

**Decision (6 Dec, DECISIONS #43): B1, B2, B5, B6 applied** (Hayk: "for the bayes you can make the fixes which u want"); B3 was already gone, B4 and B7 stay.

Status: approved (v3). The findings come from Codex's fact-check of 6 Dec (`CODEX_FACTCHECK.md` next to this file).
I checked each one against the script, the current animation and the source.

How to answer: comment on a finding (select its heading, press C) with **fix**, **keep**, or your own wording. The
IDs (B1-B7) don't repeat across the four pages.

What a fix costs: re-voicing a line is under 1 cent of Gemini TTS. The real costs are elsewhere:
- a re-voiced line can sound a little different in tone from the lines around it;
- the captions re-align automatically;
- one review render (about 3 minutes);
- your second look at the video.

## Summary

| ID | Line (time) | Problem | If left as is | My pick |
|---|---|---|---|---|
| B1 | `guess` (0:12) | "Most will say 99%": no source for "most" | Low | Fix |
| B2 | `retest` (2:07) | Two positives give 99% only if the second test is just as accurate | Low to medium | Fix |
| B3 | `retest` (visual) | The "same test again, still 50%" panel | None | Already gone (removed in v2) |
| B4 | `test_sick`, `reveal`, `rarer` | Expected counts said as exact ("all ten found", 9.9 really) | Very low | Keep |
| B5 | `retest` (2:11) | HIV appears right after the model's 99% | Low | Fix (same line as B2) |
| B6 | `guess` (screen) | "34 of 160 doctors": the paper only gives 21% | Very low | Fix (screen only) |
| B7 | `guess` (0:12) | "Depends on how rare" also depends on what "accurate" means | Very low | Keep |

My pick re-voices 2 lines (`guess`, `retest`) and changes 2 screen texts.

## B1: "most will say 99%"

**Now (0:12):** «Մեծ մասը կասի՝ 99 տոկոս։ ...»

**The problem:** the study we cite asked 160 gynecologists a multiple-choice question about a different test
(mammography), with 81%, 90%, 10% and 1% as the answers, and 99% wasn't one of them. Nothing measures what "most
people" answer to our question.

**Proposed:** «Շատերը կասեն՝ 99 տոկոս։ ...» (the rest of the line unchanged)
("Many will say 99%.")

**If left as is:** low. It's the usual first guess, and no viewer will ask for a survey. But "many" is just as
strong on screen and is true.

## B2: the 99% after two tests needs one more condition

**Now (2:07):** «... Երկու դրականից հետո հավանականությունը դառնում է մոտ 99 տոկոս։ ...», with on screen «եթե երկու թեստի սխալներն իրարից անկախ են»

**The problem:** 99% comes out only if the second test is also 99% accurate both ways, and its errors are unrelated
to the first test's. The screen line names only the second condition. A viewer can take away "any second test gives
99%", which isn't true. The arithmetic itself is right:
`0.01 × 0.99² / (0.01 × 0.99² + 0.99 × 0.01²) = 99%`.

**Proposed:**
- Voice: «Եթե երկրորդ թեստը նույնքան ճշգրիտ է, երկու դրականից հետո հավանականությունը դառնում է մոտ 99 տոկոս։»
  ("If the second test is just as accurate, two positives bring the probability to about 99%.")
- Screen: «եթե 2-րդ թեստը նույնքան ճշգրիտ է, և սխալներն անկախ են»
  ("if the 2nd test is just as accurate and the errors are independent"; shortened from the first proposal so it fits
  the source-line box on one line)

**If left as is:** low to medium. It's the only spot where a viewer could leave with a wrong rule. The fix is one
clause, and B5 changes the same line.

## B3: the "same test again" panel

Codex flagged a panel where repeating the same test kept every false positive and stayed at 50%. That panel was
removed in v2 when the retest was simplified, so there's nothing to do.

## B4: expected counts said as exact numbers

**Now:**
- `test_sick` (0:54): «Տասը հիվանդին էլ թեստը գտնում է։»
- `reveal` (1:09): «Քսան մարդ։»
- `retest` (1:50): «Հիվանդները նորից դրական են։»

**The problem:** with a 99% test, the expected number of the 10 sick people found is 9.9, not exactly 10. In a real
group, one sick person can be missed.

**Proposed (if you want it):** «մոտ» before the counts, «գրեթե բոլորը» for the sick.

**If left as is:** very low. Rounding to whole people is how this method is taught (Gigerenzer, the source we cite,
does the same), and «մոտ տասը» is already said for the crowd. Adding "about" five more times slows the video for no
real gain. I'd keep it.

## B5: HIV right after the model's 99%

**Now (2:11):** «Դրա համար էլ բժիշկները դրական պատասխանը հաստատում են երկրորդ թեստով, օրինակ՝ ՄԻԱՎ-ի դեպքում։»

**The problem:** "that's why" ties HIV testing to our exact model: two independent tests, each 99% accurate. Real HIV
confirmation is its own procedure: a screening test, then a different differentiation test, and a third type in
unclear cases (CDC and APHL guidance). The example is right; only the "that's why" link is too tight.

**Proposed:** «Իրական կյանքում էլ բժիշկները դրական պատասխանը հաստատում են լրացուցիչ թեստերով, օրինակ՝ ՄԻԱՎ-ի դեպքում։»
("In real life, too, doctors confirm a positive result with further tests, for example for HIV.")

**If left as is:** low. The HIV card stays either way; the fix rides along with B2 in the same line.

## B6: "34 of 160" on screen

**Now (screen during `guess`):** «160 գինեկոլոգ՝ ճիշտ է 34-ը (21%)»

**The problem:** the paper gives 21% of 160, not a count. 33 and 34 both round to 21%, so the exact 34 is made-up
precision. Also, a 2010 account by Gigerenzer gives 19% for the right answer instead of 21%. The spoken «ամեն
հինգերորդը» (one in five) is right either way.

**Proposed:** «160 գինեկոլոգ՝ ճիշտ է 21%-ը». The grid keeps 34 figures lit, as a rounded picture.

**If left as is:** very low: nobody can check 33 against 34. But it's a number the source doesn't contain. Screen
only, no re-voicing.

## B7: "depends on how rare the disease is"

**Now (0:12):** «Իսկ ճիշտ պատասխանը կախված է նրանից, թե որքան հազվադեպ է հիվանդությունը ...»

**The problem:** the answer also depends on what "99% accurate" means (how often it finds the sick, how often it
wrongly flags the healthy).

**If left as is:** very low. The `meaning` line explains exactly that 30 seconds later. I'd keep it.
