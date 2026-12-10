# Short: Anchoring: from a wheel of fortune to proposed prison sentences - script and plan

Revised for Hayk's review, 2026-11-28. Script source: `beats.hy.json`. No voice or render made.

## The idea in one paragraph

An irrelevant first number can influence estimates. A wheel stopping at 10 or 65 preceded a historical question
about the African share of UN members; groups' median estimates were 25% and 45%. The showcase compares fixed
group medians on identical scales and briefly defines median without a second group/individual disclaimer.
The sole extension gives the stakes a sourced form: 52 junior legal professionals rolled loaded dice yielding
sums of 3 or 9, used the total as a hypothetical prosecutor's demand, then proposed a sentence. Mean proposed sentences
were 5.28 and 7.81 months on probation. One doubt limits individual prediction and ends on observed differences.
The closing question about estimating a price in drams supplies a local anchor without an invented purchase
or a claimed Armenian study.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,490 characters (1,619 with numbers spelled out): ~107 s of speech, ~1:58 with pauses and the end tail, 9 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Անիվը փոխեց ՄԱԿ-ի մասին պատասխանները։

**2. question.** Փորձի հարցը սա էր՝ ՄԱԿ-ի անդամ երկրների քանի՞ տոկոսն են աֆրիկյան երկրները։ Մասնակիցները պատասխանից առաջ անիվ էին պտտեցնում։ Անիվը երկրների մասին ոչինչ չէր հայտնում։

**3. wheel.** Անիվը համարակալված էր 0-ից 100, բայց սարքած էր՝ կանգ առնելու 10-ի կամ 65-ի վրա։ Մասնակիցները նախ ասում էին՝ փնտրած տոկոսն այդ թվից բա՞րձր է, թե՞ ցածր։ Հետո տալիս էին իրենց գնահատականը։ Հարցը նույնն էր, անիվի թիվը՝ տարբեր։

**4. showcase.** 10 տեսած խմբի պատասխանների մեդիանը 25 տոկոս էր։ 65 տեսած խմբինը՝ 45 տոկոս։ Մեդիանը պատասխանները փոքրից մեծ դասավորելիս կենտրոնը ցույց տվող թիվն է։ Համեմատի՛ր երկու զույգը՝ անիվի թիվն ու խմբի պատասխանը։ *[pause 5 s]*

**5. anchor.** Սա խարսխման ազդեցությունն է։ Առաջին թիվը կարող է խարսխի պես պահել հետագա գնահատականդ իր մոտ, նույնիսկ երբ պատասխանի մասին տեղեկություն չի տալիս։ Իսկ եթե գնահատականից շատ բան կախված լինի՞։

**6. dice.** Մեկ այլ փորձի 52 սկսնակ իրավաբան զառեր էր գցում, հետո առաջարկում պատժաչափը։ Զառերը սարքած էին՝ գումարով տալու 3 կամ 9։ Այդ թիվը գրում էին որպես դատախազի պահանջ՝ պայմանական պատժի ամիսներով։ Հետո իրավաբանն իր որոշումն էր գրում։

**7. dice_results.** 3 ստացած խմբի առաջարկած պատժաչափը միջինում 5,28 ամիս էր։ 9 ստացած խմբինը՝ 7,81 ամիս։ Գործի նյութերը նույնն էին, զառերի գումարը՝ տարբեր։ Համեմատի՛ր՝ ավելի մեծ թվից հետո նաև ավելի երկար պատիժ էին առաջարկում։ *[pause 4 s]*

**8. doubt.** Քեզ հետ էլ նույնը կլինի՞։ Այս փորձերը քո պատասխանը չեն կանխատեսում։ Գիտենք՝ տարբեր մեկնարկային թվեր տեսած խմբերը տարբեր գնահատականներ են տվել, նույնիսկ երբ առաջին թիվը հարցի հետ կապ չուներ։

**9. takeaway.** Դրամով գին գնահատելիս էլ հարցրո՛ւ՝ առաջին թիվը որտեղի՞ց եկավ։

<!-- script:end -->

Armenian lint (2026-11-29): **0 errors, 0 hints** on two final `--style` runs over all `text`, `screen` and `screen_small` strings.

Length: 9 beats, 1,490 characters (1,619 with numbers spelled out): ~107 s of speech, ~1:58 with pauses and the end tail, 9 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

Validation: **PASS**, `tools/validate_episode.py anchoring_wheel --stage script`.
Parked composition: **PASS**, `tools/non_essential/check_parked.py AnchoringWheel --temp-root <ughegh2_tmp>`;
all cues resolve, composition lint has 0 errors, `tsc --noEmit` has 0 diagnostics.
Checks ran from `03_shorts/` through a temporary Python launcher, preserving the tool entry points
and checks while redirecting only `runlog.REPO` to the specified temporary root; bytecode was disabled.

## Revision (2026-11-29)

- **U9, verified ambiguity:** C4 and Englich et al., Study 3 identify 3/9 as dice sums. The composition
  shows two dice in both conditions (illustrative 1 + 2 and 4 + 5), so the varying quantity is their sum.
  Change «զառերի թիվը» to «զառերի գումարը» in `dice_results` and its matching on-screen label.
  Retain the existing cue prefixes, numbers, beats and pauses; none depends on the replaced word.

## Revision (2026-11-28)

- **Median/doubt repetition:** delete the separate median beat; keep a short statistic definition with the wheel
  results. The sole doubt addresses predicting the viewer's answer and ends on the measured group difference.
- **Missing real-world evidence:** replace the separate price illustration with the legal experiment: 52 junior
  professionals, loaded dice totals 3/9, hypothetical prosecutor demand, and mean proposed sentences 5.28/7.81
  months on probation. Do not call them veteran judges or show real prisoners.
- **Invented drams example/spoken label:** remove the shop scene and sentence announcing it is invented.
  Currency now appears only in the closing question about the viewer's estimate; no effect size or Armenian
  result is claimed. Illustration/reconstruction tags remain on screen.
- **Abstract hook/dry pace:** name wheel and UN in the first sentence; combine setup/procedure, then move from
  the wheel to consequential professional judgment. Nine beats, one extension.
- **Interaction/closing:** 5 s to compare wheel/median pairs, 4 s to compare dice/mean-sentence pairs, 9 s total.
  No closing pause or extra recap; final voice says the screen question.
- **Questions:** keep S1 for anchoring terminology and S3 for the median definition. S2 concerned words removed
  with the former hook; it is obsolete, not answered. New S4 covers legal wording, using the next free ID.
  No phrasing was rewritten merely because it sounded unusual.

## Facts (checked)

Basis: `_knowledge/short_videos/facts_codex_2_mind_2026-11-28.md`, **C4**. Used published results are **high
confidence**. Broad legal generalization is only medium confidence in the sheet and is not made. Study 3's
participants, procedure and outcomes were reopened in the original paper for this revision.

- **High — `question`, `wheel`:** wheel number, higher/lower comparison, then estimate. Denominator: all UN
  members, not all African countries. No present-day correct percentage.
  [Tversky & Kahneman, 1974, p. 1128](https://pages.ucsd.edu/~mckenzie/TverskyKahneman1974Science.pdf).
- **High — `wheel`:** wheel marked **0-100**, arranged to stop at **10 or 65**. Apparatus detail is from a
  scholarly review of a retrospective, not a fully preserved modern protocol.
  [Shleifer, 2012](https://shleifer.scholars.harvard.edu/sites/g/files/omnuum10626/files/shleifer/files/kahneman_review_jel_final.pdf).
- **High — `hook`, `showcase`:** **10** group's median **25%**; **65** group's median **45%**. Group medians,
  not a within-person 20-point change. No invented wheel sample size or response distribution.
  [Tversky & Kahneman, p. 1128](https://pages.ucsd.edu/~mckenzie/TverskyKahneman1974Science.pdf).
- **Retained explanatory definition — `showcase`:** median describes the centre of observations sorted by value;
  for even counts the usual convention averages the central pair. Not the arithmetic mean. This definition was
  already independently sourced in the previous plan, not newly introduced experimental evidence.
  [NIST, Measures of Location](https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm).
- **High — `anchor`:** initial values can bias estimates toward them even when irrelevant. Voice says "can";
  the anchor is a metaphor, not an asserted neural mechanism.
  [Tversky & Kahneman](https://pages.ucsd.edu/~mckenzie/TverskyKahneman1974Science.pdf).
- **NEW, high — `dice`:** Study 3 recruited **52 junior legal professionals** with early judicial experience.
  Loaded dice yielded **sums of 3 or 9** (U9: the totals, not the number of dice), used as a hypothetical prosecutor demand of months on probation, followed by
  participants' proposed sentences. These were experimental judgments, not real sentences.
  [Englich, Mussweiler & Strack, 2006, Study 3, p. 194](https://www.hf.uni-koeln.de/data/dppsenglich/File/PDFSStudien/PSPB_32.pdf).
- **NEW, high for reported result — `dice_results`:** identical case materials; mean proposed sentences **5.28
  months** after low anchor and **7.81 months** after high. Means, distinct from wheel medians. Reported p < .01
  is not voiced. Broad extrapolation is medium confidence in the sheet; no claim about an actual defendant or
  a specific viewer. [Englich et al., Study 3 results](https://www.hf.uni-koeln.de/data/dppsenglich/File/PDFSStudien/PSPB_32.pdf).
- **Scope/practical reflection — `doubt`, `takeaway`:** group findings do not predict an individual's response
  size. Asking where a starting price came from is a reflection, not a proven cure or a measured Armenian effect.
  No price, discount or sale invented. Retained currency reference:
  [Central Bank of Armenia](https://www.cba.am/en/banknotes-in-circulation).

Excluded: house-price outcomes, Many Labs results, veteran-judge/real-prisoner retellings. Many Labs used other
anchoring tasks, so it cannot fill the gap in a full wheel-procedure replication.

## Animation plan (showcase)

**Showcase: wheel conditions and group medians (`wheel`, `showcase`).** Keep the historical question beside the
wheel. Split the 10/65 conditions; show comparison before estimation. Reveal fixed 25%/45% group-median markers
on identical 0-100 scales. Hold **5 s**, longest pause, for input/result comparison. No invented sample size,
response array, distribution, error bars or individual before/after shift. Reconstruction tags stay on drawn
scenes; names and dates stay in source lines.

**Sole extension: loaded dice and hypothetical proposed sentences (`dice`, `dice_results`).** Pair dice with a
hypothetical case file, never a prisoner or real sentence. Totals 3/9 enter prosecutor-request fields; then
show fixed **mean** result bars at 5.28/7.81 months on a shared zero baseline, with the input labelled
«զառերի գումարը». Render Armenian decimal commas.
The measure is months on probation, not actual imprisonment. Keep `պայմանական գործ`, experiment and reconstruction
labels visible. Hold **4 s**; total silence **9 s**. No invented individual decisions or real-world effect size.

- **Hook:** wheel, UN question and group panels visible from frame 0. No current membership numbers.
- **Median definition:** retain measured group markers; no fake sorted observations to illustrate the definition.
- **Transition:** conceptual anchor connects number/estimate; legal folder introduces the one extension.
- **Doubt:** blank viewer-answer card beside group results; finish on the supported difference.
- **Closing/local anchor:** source-of-first-number card and small unpriced dram tag. No invented shop, sale or
  third experiment. Voice says the screen question. No recap or closing silent hold. Each beat starts on a named object.

## Images

None needed; the C4 sheet recommends original wheel and chart graphics. The dram price tag is drawn from scratch,
with no store logo, amount or banknote. No assets downloaded.

## Questions for Hayk

- **S1, missing glossary term (still open):** keep «խարսխման ազդեցություն» for anchoring, or prefer «խարսխում»?
  Current term remains provisional; no matching glossary/owner-answer entry was found.
- **S3, median explanation (still open):** keep «կենտրոնը ցույց տվող թիվն է», or prefer another spoken
  explanation? «մեդիան» follows glossary row 616 and must not become «միջին» for the wheel results.
- **S4, new legal wording:** is «պայմանական պատիժ» the right rendering for the paper's months on probation,
  and is «սկսնակ իրավաբան» clear for junior professionals with early judicial experience? These terms are
  absent from the glossary. The hypothetical task is labelled on screen.
