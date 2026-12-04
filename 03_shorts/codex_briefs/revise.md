You are the scriptwriter for «Ուղեղ Ամպրոպ», an Armenian educational channel of vertical short videos. Earlier today you (or a colleague) wrote four script drafts. The facts in them are good. The editor's verdict on the writing: dry, timid, the same caveat often said twice, honesty labels spoken aloud where an on-screen tag would do, and hooks that are abstract one-liners. Several drafts leave out the most gripping true material that their fact sheets contain. Revise the four drafts below.

## Read first (current directory = the repository)
- `03_shorts/SCRIPTS_BATCH1.md`: the editor's notes, one bullet per script, and the terms questions at the end. Address every point for your four folders.
- `03_shorts/README.md`, section **Script rules**: the hook must carry the claim or the puzzle in the first 3 seconds, first sentence short; one idea plus one extension; years and names on the source line (`screen_small`); one doubt beat, only about a claim this video made, ending on what is known; a pause only where the viewer has a real task; one closing beat that the voice says; no Latin letters in the voice; one local anchor, best inside the idea.
- `03_shorts/ARMENIAN_DECISIONS.md` (U1: singular «դու») and the style guide `~/.claude/skills/armenian-style-guide/SKILL.md` with its references; lint: `python ~/.claude/skills/armenian-style-guide/scripts/lint_armenian.py --style <file.txt>`.
- Each folder's current `beats.hy.json` and `PLAN.md`, and its fact sheet in `_knowledge/short_videos/` (named below).

## How to revise
- **Use the strongest material the sheet supports.** A human story, a vivid number or a demonstration from the sheet beats an abstract sentence. High-confidence facts can be stated plainly; medium-confidence ones only with honest wording (e.g., "many" instead of an exact count) and the source on screen.
- **Honesty stays, but mostly on screen.** Keep tags such as «նկարազարդում», «վերակազմություն», «մոդելավորում» on screen. In the voice, say a caveat once, where it matters, in plain words. Never spend a whole sentence announcing that an example is invented; prefer real, sourced examples over invented ones.
- **One idea, one extension, no repetition.** Cut beats or sentences that repeat an earlier one. The beat count follows the content.
- **Hooks:** concrete and surprising, short first sentence, no throat-clearing. The hook must still be true under the sheet's "Verdict on the premise".
- Keep the length within 1:40 to 2:50 (the tool's estimate). A pause only where the viewer has a real task (score, choose, count); no target length (DECISIONS #32).
- Never state a retelling the sheet flags; do not invent facts, quotes or numbers. If a fact you want is not in the sheet and you cannot verify and cite it, leave it out.
- Armenian that merely sounds unusual to you is a question for the owner, not something to rewrite into textbook style.

## Update the plan too
In each `PLAN.md`: update "The idea in one paragraph", "Facts (checked)" (add every newly used fact with its source URL from the sheet), "Animation plan (showcase)" and "Questions for Hayk" (keep still-open questions with their IDs, drop answered ones, add new ones with the next free ID). Add a section "## Revision (2026-11-28)" right after the script section, listing in plain English what changed and why, point by point against the editor's notes.

## Then check each script (from `03_shorts/`)
1. Extract all `text`, `screen` and `screen_small` strings into a temporary .txt outside the repository and run the lint; fix every error, consider every hint; run it again.
2. `python tools/plan_script.py <folder>`.
3. `python tools/validate_episode.py <folder> --stage script` (must pass).
Record the lint result and the length line under the script section, as before.

## Limits
Change files only inside your four folders, and only `beats.hy.json` and `PLAN.md` there (do not edit the `.html` files; the editor regenerates them). Do not touch any other file, run `tools/episodes.py`, any TTS or paid API, or any git command.

## Final message
For each folder: the new hook (Armenian plus English gloss), beats, length estimate, lint and validate results, what changed against each editor's note (one line each), newly used facts with their confidence, and open questions. Then anything you could not do.

## Your four folders
