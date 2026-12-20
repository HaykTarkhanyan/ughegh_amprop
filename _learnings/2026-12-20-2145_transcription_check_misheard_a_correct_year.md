# The transcription check misheard a correct year; the caption aligner can settle such doubts

**Symptom:** `tools/non_essential/transcribe_check.py` on `spotify_shuffle` (2026-12-20) reported two changed facts:
«2025-ին» heard as «երկու հազար տասնհինգին» (2015), and the closing «Կույտերը» (the clumps) as «Գույները» (the colours).
The year was re-voiced with the number written in words («Երկու հազար քսանհինգ թվականին») and the check still heard 2015.
One clip (`spread`) returned an answer with no text at all, four times, and the tool stopped there with
`KeyError: 'parts'`, so the beats after it were never checked.

**Check:** the same recordings were force-aligned (MMS, the model of `tools/align_words.py`) to the script with one word
swapped, and the log-probability of the best path was compared. Same audio, so the higher total fits better:

| Clip | Script's word | Other candidates |
|---|---|---|
| `answer` (control) | կույտերով 0.0 | գույներով -18.7, կետերով -14.8 |
| `why` (control) | 19 երգից 0.0 | 29 երգից -21.7, 15 երգից -20.7 |
| `today` | քսանհինգ 0.0 | տասնհինգ -9.5, երեսունհինգ -44.9 |
| `takeaway` | Կույտերը 0.0 | Գույները -20.9, Կետերը -9.0 |

So the recording was right and the checker was wrong, both times.

**Where this does not work:** pairs that differ only in տ / դ. A control that was certainly right scored wrong
(«մարտում» -2.5 against «մարդում»), so the doubt about «Մարտ չկար» / «Մարդ չկար» in `horse_statue_legs` could not be
settled that way. The two words sound nearly the same to a listener too, so the line was reworded: «Ճակատամարտ չկար».

**Consequences:**
- A mismatch from the transcription check is a question, not a verdict. Ask a second method before re-voicing, and always
  include a control word whose answer is known.
- If a word has a near-twin that would change the meaning, pick another word instead of testing the recording.
- An empty answer stops `transcribe_check.py`: look for `KeyError: 'parts'` and check the remaining beats separately.
