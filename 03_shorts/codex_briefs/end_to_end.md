Make one complete draft short (9:16, Armenian, «Ուղեղ Ամպրոպ») end to end: facts, script, voice, animation, rendered draft, review page. The repository is the current directory; the series lives in `03_shorts/`. New folder: `03_shorts/<folder>/`, composition `<Comp>`.

## The topic, as the owner gave it (an article's opening; treat every sentence as a claim to check, not as a fact)
<paste the topic text here>

## Read first; these briefs hold all the rules
- `03_shorts/codex_briefs/fact_check.md`, `script.md`, `animation.md` (follow the quality rules of each; this file overrides them on what you may create and run).
- `03_shorts/README.md` ("Script rules", "One short, end to end"), `03_shorts/ARMENIAN_DECISIONS.md`, `03_shorts/render/README.md`, `03_shorts/_parked_compositions/README.md` ("To finish one"), `03_shorts/tools/non_essential/README.md`.
- One finished short to imitate from script to review page: `03_shorts/decoy_popcorn/`, `render/src/series/Decoy.tsx`.

## Steps, in this order; finish and save each before the next
1. Facts: research on the web, primary sources first (archives, institutions, biographers) before newspapers. Separate what is documented, what is only repeated, and what is false; note where sources disagree. Save the sheet as `_knowledge/short_videos/facts_codex_<folder>_<date>.md` with URLs and a confidence per claim.
2. Script: `<folder>/beats.hy.json` and `<folder>/PLAN.md` (same sections as the batch-1 plans, including "Animation plan (showcase)"), 1:40-2:30. A fun hook, the true story, where the legend departs from it, and one thinking lesson (why such a story spreads). Do not overstate in the other direction either. Run `python tools/non_essential/check_scripts.py <folder>` until clean.
3. Composition, written first as `_parked_compositions/<Comp>.tsx`; `python tools/non_essential/check_parked.py <Comp>` must pass. Draw in code; a real photo only through `tools/fetch_commons.py` with credits.
4. Voice, once per beat: `python tools/tts_gemini.py --key-name GEMINI_API_KEY beats <folder>/beats.hy.json <folder>/audio` (about $0.02-0.05, approved; stop and report above $0.15 or on a 429, leaving the composition parked). The tool reads its key itself: never open, print or search any key, `.env` or secrets file. No other paid call.
5. `tools/build_timeline.py <folder>`, `render/sync_short.py <folder>`, move the file to `render/src/series/`, register it in `render/src/Root.tsx`, `npx tsc --noEmit`, `tools/check_sync.py <folder>`.
6. Look at your own work: stills at the key moments (`tools/non_essential/stills.py`), one at a time. Open the images, fix every overlap, clipped or tiny text, empty screen, element that appears before its word. Repeat until clean.
7. Render one draft with `--concurrency=2` to `render/out/drafts/<folder>/<Comp>_draft.mp4` (nothing else rendering at the same time), then the preview, contact sheet and review page as `tools/non_essential/review_draft.py` does. Look at the contact sheet and fix what is wrong before finishing.

## Limits
Create or edit only: `03_shorts/<folder>/`, the fact sheet, the composition, `Root.tsx` (its registration lines), `render/src/data/<folder>.json`, `render/public/<folder>/`, `render/out/drafts/<folder>/` and the ledger rows the tools write. No git. Leave other shorts and the uncommitted files of other sessions alone. Do not delete files. Temporary work goes outside the repository; if you link `node_modules` there, remove only the link (`cmd /c rmdir`) when done.

## Final message (short; under 60 lines)
The verdict on the story in three sentences with the key sources; files created; actual voice cost and video length; check results (the commands and their last lines); new on-screen labels; what you fixed after looking at stills; questions for Hayk with IDs B1, B2, ...; anything not done.
