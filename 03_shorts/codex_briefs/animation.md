You are animating short vertical videos for «Ուղեղ Ամպրոպ», an Armenian educational channel (YouTube Shorts, Reels, TikTok; 1:40-2:50 each). The videos are Remotion 4.0.547 compositions (React 19, TypeScript), 1080 x 1920, 30 fps, timed to the narration's spoken words. The repository is the current directory; the series lives in `03_shorts/`. Each short's narration is written and fact-checked, but not voiced yet, so you write each composition now and it is parked until the voice exists.

## Study these first
- `03_shorts/README.md` (the brief, the script rules, one short end to end), `03_shorts/render/README.md`, `03_shorts/_parked_compositions/README.md`.
- Finished drafts to imitate (structure, moments tied to spoken words, captions, look, pacing): `03_shorts/render/src/series/Decoy.tsx`, `Bayes.tsx`, `MapProjection.tsx`, `Petrov.tsx`, with `series/parts.tsx` and `series/captions.tsx`; `render/src/theme.ts` (colours, font, easing); `render/src/zk/common.tsx` (Backdrop, Label and other shared pieces); `render/src/zk/timeline.ts` (how `S.at(beat, word prefix)` finds a spoken word and when it stops the render). Parked examples: `03_shorts/_parked_compositions/Simpson.tsx`, `KidsTv.tsx`.
- For each of your shorts: `03_shorts/<folder>/beats.hy.json` (the narration beat by beat, with `screen` / `screen_small` lines and pauses) and `03_shorts/<folder>/PLAN.md` (the idea, "Facts (checked)" with sources, the "Animation plan (showcase)" or "Visuals" section, the questions for Hayk). The fact sheets behind batch 1 are `_knowledge/short_videos/facts_codex_*.md` (search them for your topic).
- `03_shorts/ARMENIAN_DECISIONS.md` and the Armenian style guide `~/.claude/skills/armenian-style-guide/SKILL.md` (in the user's home folder); lint: `python ~/.claude/skills/armenian-style-guide/scripts/lint_armenian.py --style <file>`.

## What to create (and nothing else)
Per short, one file `03_shorts/_parked_compositions/<Comp>.tsx` (component names below), written exactly as it will live in `render/src/series/`: import the timeline from `../data/<folder>.json`, `const S = loadTimeline(TL, "<folder>", "portrait")`, export `<COMP>_FPS` and `<COMP>_FRAMES` like the examples, play the narration with `<Audio>` and show `PortraitCaptions`, and use `parts.tsx` pieces where they fit. Do not edit anything under `render/`, `Root.tsx`, any beats or PLAN file, `_parked_compositions/README.md` (Claude adds the rows) or other shorts. If the script or the plan has a problem, report it instead of changing it.

## Animation rules (from the owner's reviews of the drafts and the earlier reviews)
1. One showcase idea per short, drawn in code, that makes the point visible (the plan's showcase): a picture that does the explaining, not a slideshow of text cards.
2. Every element appears when the voice names it: tie each key moment to a spoken word with `S.at("<beat key>", "<word prefix>")`, the prefix copied from that beat's text; pick words that occur once in the beat (or pass the occurrence index the way the examples do). Nothing appears long before it is said, and no beat sits on an empty or frozen screen for more than ~2 s.
3. Numbers on screen equal the numbers in the narration and the facts; computed values (probabilities, areas, dates, counts) are computed in the code or checked by you in Python in a temporary directory outside the repository; say how in the final message.
4. 9:16 layout: keep text inside the safe area the examples use (source line at the top, captions band at the bottom), nothing overlaps the captions, text at least 30 px, labels at their true positions, a margin from every edge.
5. On-screen Armenian: the script's `screen` / `screen_small` lines, words the voice says, or short labels. Lint every string (0 errors) and list every label that is in neither the script's screen fields nor the narration as "new on screen", for the owner's approval. Address the viewer as the script does (U1: singular «դու»). No Latin letters unless the script uses them.
6. Colours, font and easing only from `theme.ts`; the last beat ends on a frame that holds still.
7. Prefer drawing in code. If a real photo is essential to the plan, fetch it with `python 03_shorts/tools/fetch_commons.py` (free licence only) into `03_shorts/<folder>/assets` with its credits, as the earlier photo shorts did, and list it.

## Checks before you finish (no renders, no stills, no TTS, no paid APIs, no git)
- Every `S.at` cue: the beat key exists and the word prefix occurs in that beat's text as many times as the code expects (a small script in a temporary directory).
- Type-check the file without changing anything under `03_shorts/render/`: for example a temporary directory outside the repository with a stub `<folder>.json` timeline built from the beats (planned timings, the shape `timeline.ts` expects) and a tsconfig that resolves `remotion` and the other packages from `03_shorts/render/node_modules`. Say exactly how you did it and what it reported.
- Lint every Armenian string in the file.
- Do your shorts one at a time and finish each completely (file plus checks) before starting the next, so a stop mid-way still leaves finished shorts.

## Final message
Per short: the file and component name; the lines to add to `render/src/Root.tsx` (not applied); the showcase in two sentences; every cue (beat, word, what happens); the new on-screen strings; every number shown and how you checked it; type-check and lint results; photos fetched; questions for Hayk. Then anything you could not do.

## Your shorts
