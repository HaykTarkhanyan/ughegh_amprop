# Codex review of the script, version 1 (2026-12-30, gpt-6.1-sol, high), and what was done

| # | finding | done |
|---|---------|------|
| 1 | "spun" does not say that all chambers are equally likely | partly: «վեց հավասարահավանական բնիկից» in `spin`, «Չորս հավասարահավանական դեպք» on the screen in `click`. The proposed sentence is a definition, too long for a short |
| 2 | the closing question does not say that the first click was empty again | yes: «և առաջինը նորից դատարկ լիներ», with a covered spin and a click on the screen. "All pairs equally likely" is what «պատահական» says |
| 3 | the bullets can be followed at the start | yes, in another way: the first frame shows the bullets (a covered drum says nothing), but the covers close while the drum is fast, and it runs on covered for 0.65 s |
| 4 | the last arrangement is seen before the covers close | yes: the bullets leave, the covers close, only then they go in, unseen; the numbers in the cards go away first |
| 5 | looking back looks like new events | yes on the screen («Սկզբից»; the old click without a sound), not in the voice |
| 6 | the numbers 1 to 4 are never introduced | yes: «Համարակալենք չորս դատարկ բնիկներն ըստ հերթի» |
| 7 | cues of the four drums are ambiguous | yes: one cue and one end per drum |

The report as it came:

1. **High — The probability model needs an explicit assumption.**  
   **Files/beats:** [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), problem; [revolver.hy.json](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/animations/narration/revolver.hy.json), `setup`, `spin`, `click`.  
   **Problem:** “Պտտեցին” alone does not establish that all six positions are equally likely or that a new spin removes the information about the previous position. Both numerical conclusions depend on this; `check_numbers.py` assumes it through equal weighting.  
   **Exact fix:** Add, in narration and captions:  
   > «Ամեն անգամ պտտելուց հետո հաջորդ սեղմման համար վեց բնիկներից յուրաքանչյուրն ընտրվում է նույն հավանականությամբ՝ անկախ նախորդ դիրքից։»

2. **High — The closing question does not specify the experiment completely.**  
   **Files/beats:** [revolver.hy.json](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/animations/narration/revolver.hy.json), `yours`; [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), `yours`.  
   **Problem:** “Պատահական բնիկներում” does not specify equal probabilities over the fifteen distinct pairs, including neighbouring pairs. More seriously, neither this narration nor its animation explicitly repeats the spin and observed empty chamber. Without that observation, the intended comparison changes. The English problem notes contain “same click”; the viewer-facing ending does not.  
   **Exact fix:** Replace the closing beat with:  
   > «Իսկ եթե երկու տարբեր բնիկ ընտրեինք պատահական՝ բոլոր զույգերին տալով նույն հավանականությունը։ Թմբուկը պտտելուց ու ձգանը սեղմելուց հետո նորից դատարկ բնիկ հայտնվեր։ Հաջորդ մեկ սեղմումից առաջ պտտե՞լ, թե՞ թողնել։ Պատասխանը գրեք մեկնաբանություններում։»

   Show those conditions in captions, with a covered spin and one empty reveal. Give neither option a result or preference.

3. **High — The opening permits the viewer to track the bullets before the thinking pause.**  
   **File/beat:** [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), “before the voice”.  
   **Problem:** Both bullets are visible on a moving drum, and the covers close “while it slows down”. No hidden randomization or visual discontinuity is specified. A viewer may track the arrangement into its final position, turning an uncertainty problem into a known next chamber. This conflicts with the rule that unknown states stay covered.  
   **Exact fix:** Start with covered chambers already spinning. If the adjacent bullets must be shown first, show them on a separate static diagram; cut to the covered spinning drum. Keep chamber identities untrackable through the stop.

4. **High — The final animation exposes a particular arrangement before hiding it.**  
   **File/beat:** [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), `yours`.  
   **Problem:** The bullets jump visibly three times, *then* the covers close. The last arrangement can remain known to the viewer. It may also make “random” look like “specifically separated”, although neighbouring pairs belong to the intended experiment too. The preceding `1/4 < 1/3` comparison has no explicit removal cue.  
   **Exact fix:** At the start of `yours`, remove the comparison and reset both cards to identical question marks. Close the covers **before** changing the loading. Indicate random selection without displaying a realized pair; then perform the covered spin and empty reveal specified in finding 2.

5. **High — Replays and hypothetical branches look like additional events in one continuous experiment.**  
   **Files/beats:** [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), `setup`, `spin`, `click`; [revolver.hy.json](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/animations/narration/revolver.hy.json), `click`.  
   **Problem:** The opening already contains a click. `setup` reloads and clicks again without marking a replay. `spin` then visibly spins, and `click` drops the hammer “once more” while discussing leaving the drum alone. Read literally, the picture has introduced a new spin and another observation; the four-case calculation refers to the original click.  
   **Exact fix:** Mark `setup` as a replay with «Սկզբում» and a visible rewind. Treat `spin` as a separately labelled hypothetical branch. Restore the original decision position before `click`; replace its fresh hammer fall with a replay explicitly labelled «Նախորդ չխկոցը» and restore the decision position afterward. Replace its opening narration with:  
   > «Իսկ եթե չպտտեն, հաշվի ենք առնում նախորդ չխկոցը։ Այն ցույց տվեց, որ նախորդ բնիկը դատարկ էր։»

6. **Medium — The spoken explanation never introduces its numbering.**  
   **Files/beats:** [revolver.hy.json](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/animations/narration/revolver.hy.json), `click` → `steps`; [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), corresponding beats.  
   **Problem:** “Մեկից հետո երկուսն է…” arrives without saying that these numbers identify **empty chambers in their order of arrival**. The numbering rule exists only in the English problem notes. A listener must infer both the referents and the order while watching the drum split into four.  
   **Exact fix:** Before `steps`, say and caption:  
   > «Դատարկ բնիկները համարակալենք մեկից չորս՝ պտտվելու հերթականությամբ։»

   Show that numbering on one stationary drum with a direction arrow before creating the four alternatives. Label the four diagrams collectively «Նախորդ չխկոցի չորս հնարավոր դեպքերը» so they read as alternatives.

7. **Medium — The movement cues in `steps` are ambiguous.**  
   **File/beat:** [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/misc/sample_problems_qysu/standalone_videos/revolver/PLAN.md), `steps`.  
   **Problem:** “Each small drum turns … when its number is said” is not a unique cue. Two and three occur as both destinations and starting points. An implementation following this instruction can move a drum before its corresponding sentence or move it twice.  
   **Exact fix:** Specify these four cues individually:

   - First diagram: start at «Մեկից հետո», finish at «երկուսն է»։
   - Second: start at «Երկուսից հետո», finish at «երեքը»։
   - Third: start at «երեքից հետո», finish at «չորսը»։
   - Fourth: start at «Միայն չորսից հետո», finish at «փամփուշտը»։

   Keep the other diagrams stationary during each transition.
