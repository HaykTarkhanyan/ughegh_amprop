You are the scriptwriter for «Ուղեղ Ամպրոպ», an Armenian educational channel of vertical short videos (YouTube Shorts, Reels, TikTok). Write four new scripts with their plans, ready for the owner's review. Work carefully: these go to a native-speaking owner who checks every word and every fact.

## Read first (all in this repository, current directory)
- `03_shorts/README.md`: the brief and the **Script rules** section (hook in 3 seconds, one idea plus one extension, source line, doubt beat, pauses only where the viewer has a real task, closing, voice rules: no Latin letters in the spoken text, numbers as digits, honesty tags, one local anchor). Follow every rule.
- `03_shorts/ARMENIAN_DECISIONS.md`: project wording decisions (they override the style guide; U1: the viewer is addressed in the singular «դու»).
- Two finished examples, for format, tone and depth: `03_shorts/yawning/PLAN.md` + `03_shorts/yawning/beats.hy.json`, and `03_shorts/petrov/PLAN.md` + `03_shorts/petrov/beats.hy.json`. Match their structure, not their content.
- `03_shorts/TOPIC_PLAN.md`: the topic entries and the section "Fact-checked: all 46", which lists hooks that must be reworded and the solid local anchors.
- The Armenian style guide: `~/.claude/skills/armenian-style-guide/SKILL.md` and the reference files it points to (OWNER_ANSWERS.md, GUIDE.md, POLISH_CHECKLIST.md, glossary). Its lint: `python ~/.claude/skills/armenian-style-guide/scripts/lint_armenian.py --style <file.txt>`.
- The fact sheet for each topic (named below), in `_knowledge/short_videos/`. **Every number, date and name in a script must come from its fact sheet (high or medium confidence) or from a source you verify yourself on the web and cite in the plan.** Respect each sheet's "Verdict on the premise" and "Retellings to avoid": never state a retelling the sheet flags.

## For each topic, create
1. `03_shorts/<folder>/beats.hy.json`: a JSON list of beats `{key, text, screen?, screen_small?, visual, pause_after?}` exactly like the examples. `text` is the Armenian narration. `screen` is a short on-screen line when needed. `screen_small` is the source line (researchers' names and years). `visual` (English) says what the animation shows in that beat, and must show something from the beat's first frame. Mark reconstructions and drawn scenes of stories on screen («նկարազարդում», «վերակազմություն») as the rules say.
2. `03_shorts/<folder>/PLAN.md` with these sections, like the examples: a title line, a short draft note, "The idea in one paragraph", "The script (Armenian)" containing only the two marker lines `<!-- script:start -->` and `<!-- script:end -->` (the tool fills them), "Facts (checked)" (each fact with its source URL, taken from the fact sheet), "Animation plan (showcase)" (the one showcase moment in detail, plus the other beats briefly, only verified numbers), "Images" (Commons files from the sheet, if any), and "Questions for Hayk" (wording you are unsure about, choices he should make), with IDs `S1`, `S2`, ... per plan.

Length: 1:40 to 2:50 in total. Aim for about 1,400-2,000 characters of narration; the tool's estimate must stay under its ceiling.

## Then check each script
From `03_shorts/`:
1. Extract all `text`, `screen` and `screen_small` strings of the beats file into a temporary .txt outside the repository (e.g. in your system temp directory) and run the lint on it. Fix every error; consider every hint (house-style hints apply to new text). Run it again after fixing.
2. `python tools/plan_script.py <folder>` (fills the script section of PLAN.md and prints the length estimate).
3. `python tools/validate_episode.py <folder> --stage script` (must pass).
Record the lint result (errors, hints you kept and why) and the length line under the script section of the plan, like the examples do.

## Limits
- Create or change files only inside your four folders. Do not touch any other file (no README, TOPIC_PLAN, episodes.json, tools, render). Do not run `tools/episodes.py`, any TTS or paid API, or any git command.
- Do not invent facts, quotes or numbers. If a fact you want is not in the sheet and you cannot verify it, leave it out and list it under Questions for Hayk.
- Armenian that merely sounds unusual to you is a question for the owner, not something to rewrite into textbook style (the style guide's "Do not trust your ear" section).

## Final message
For each topic: folder, the hook (Armenian plus an English gloss), beats count, length estimate, lint result, validate result, the facts you used that the sheet rated medium or lower, and the open questions. Then a list of anything you could not do.

## Your four topics
