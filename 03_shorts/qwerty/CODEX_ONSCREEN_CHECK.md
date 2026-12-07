## 1. Findings

1. **Major ? Seven letter keys are left Latin in the picture labelled Armenian phonetic.** `scenes/qwerty.py:35` and `:633?651`: ???????? ??????????? ??????????????? labels a keyboard where W, R, Y, U, J, X and C remain dim Latin. These keys have Armenian letters in the standard layout checked. **Evidence:** [Microsoft Windows Armenian Phonetic](https://learn.microsoft.com/en-us/globalization/keyboards/kbdarmph), with the [Windows kbdarmph layout table](https://kbdlayout.info/kbdarmph/), gives the following uppercase/lowercase positions: W ?/?; R ?/?; Y ?/?; U ?/?; J ?/?; X ?/?; C ?/?. All 19 Armenian legends actually drawn in `ARM` match those letter-key positions. This is the Windows Armenian Phonetic layout, not a claim that all phonetic layouts are identical. **Suggested fix:** add those seven uppercase legends to their respective keys and retain the small Latin position labels. If this remains a 26-key crop, add ???????? ???????? ???????; a complete layout also has Armenian letters on the number and punctuation keys, including 1 ?, 2 ?, 3 ?, 4 ?, 5 ?, 6 ?, 7 ?, 8 ?, 9 ?, 0 ?, = ?, [ ?, ] ? and backslash ?.

## 2. Checked and fine

The 19 currently drawn letter mappings match Windows Armenian Phonetic: Q ?, E ?, T ?, I ?, O ?, P ?, A ?, S ?, D ?, F ?, G ?, H ?, K ?, L ?, Z ?, V ?, B ?, N ?, M ?. The early-layout images carry ????????? ??????? and the 1873 Remington image says ????????? ??????????????? (`:367`, `:543`). [Yasuoka & Yasuoka?s paper](https://scispace.com/pdf/on-the-prehistory-of-qwerty-4c57qp20l3.pdf) confirms the displayed author names, title and 2011 date.

## 3. Could not verify

Visual legibility and timing were checked from code, not rendered output. The account of early layout development is historically debated; `PLAN.md` identifies the Morse explanation as an interpretation. No folder-level `FACTS.md` or `CODEX_FACTCHECK.md` exists.
