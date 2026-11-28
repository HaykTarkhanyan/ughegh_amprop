You are reviewing a repository as an independent, very critical senior reviewer. The owner wants an honest, thorough review of everything below: find real problems and real opportunities, not compliments. Form your own view; nobody has told you what to look for.

## What the project is

`03_shorts/` in this repo produces Armenian short vertical videos (YouTube Shorts / Reels / TikTok) and one long horizontal video, about thinking errors, statistics and "why is this thing the way it is" science. Videos are made by code: Remotion (React + TypeScript) animation plus real photos, Gemini text-to-speech narration in Armenian (one long video will be narrated by the owner himself), and word-by-word captions. Scripts are written first and reviewed by the owner before anything is voiced.

Where things are (all under `03_shorts/` unless noted):
- `README.md`: brief, script rules, pipeline, publishing order. `PROCESS_NOTES.md`: process notes.
- `tools/`: Python pipeline (TTS, timeline and caption timing, sync check, contact sheets, Gemini video review, Wikimedia Commons fetcher, plan filler, Armenian number speller).
- `render/`: the series' Remotion project (`src/theme.ts`, `src/Root.tsx`, `src/zk/*.tsx` for the zero-knowledge video; `assets_src/`, `sync_short.py`, `README.md`).
- `bakeoff/remotion/`: the first (pilot) video's Remotion project, kept as a record, with a caption-style switch.
- One folder per video script: `<name>/beats.hy.json` (the script: one object per beat; `text` is what the voice says, `screen` / `screen_small` on-screen text, `visual` a description, `pause_after` seconds of silence) and `<name>/PLAN.md` (idea, script, facts with sources, visuals, open questions). There are about 24 of these folders.
- `FABLE_REVIEW.md` and `FABLE_REVIEW_2.md`: two earlier editorial reviews by another model. Treat them as one opinion, not as truth; you may agree or disagree.
- Repo root: `DECISIONS.md` (design decisions, numbered), `_learnings/` (one lesson per file), `_knowledge/short_videos/lit_review.md` (tools research), `_work_sessions/` (session logs).
- Armenian style resources (outside the repo, read-only for you): `~/.claude/skills/armenian-style-guide/` (`SKILL.md`, `references/`, `scripts/lint_armenian.py`; run the lint with `python <path>/scripts/lint_armenian.py --style FILE`). These are the owner's own rules for written Armenian; use them, and also use your own judgement where they are silent.

## What to review

1. **The code**: `03_shorts/tools/`, `03_shorts/render/` and `03_shorts/bakeoff/remotion/src/`. Correctness, bugs, edge cases, robustness, performance, maintainability, duplication, structure, how well the pieces fit together, and anything that would make producing the next video slower or riskier than it needs to be.
2. **The video scripts and plans**: every `03_shorts/*/beats.hy.json` and `PLAN.md`. As videos: hooks, structure, clarity, pacing, whether the idea lands, endings, consistency across the series, factual claims that look shaky or overstated, and whether the planned visuals serve the narration.
3. **The Armenian**: all Armenian text in the scripts, on-screen strings and labels (including Armenian strings inside the `.tsx` files). Grammar, spelling, punctuation, naturalness, terminology, consistency across videos, and anything a native viewer would stumble on when hearing it read aloud.
4. **Anything else** you notice: documentation, decisions, process, gaps, risks.

You may read any file, run type-checks (`npx tsc --noEmit` inside `03_shorts/render/` or `03_shorts/bakeoff/remotion/`), linters, and quick Python scripts to verify a claim. Prefer evidence: quote the line, show the command output.

## Hard limits

- Do not modify, create or delete any file except your report. Do not commit, push, or change git state.
- Do not make paid API calls (no TTS, no Gemini, no other LLM APIs) and do not render videos (this is a 16 GB laptop; renders peg the CPU). Type-checks, linters and short scripts are fine.
- Do not read or print secrets (`.env` files, API keys, credential files).

## Output

Write your full review to `03_shorts/CODEX_REVIEW.md` (English, with Armenian quoted where relevant):
- A short summary at the top: the most important findings in a few lines, and an overall verdict per area (code, scripts, Armenian, other).
- Then sections per area. Every finding gets a unique ID (X1, X2, ...), a severity (high / medium / low), the file and line where it applies, the evidence, and a concrete suggested fix.
- Be specific and critical. If something is good, one line is enough; spend your words on problems and improvements.

When the file is written, reply with the summary only.
