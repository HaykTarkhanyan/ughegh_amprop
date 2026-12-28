# Claude Code skills and plugins for short videos: what to learn from them (2026-12-29)

Aik asked (2026-12-29) for skills and plugins we can learn from. Everything here was read, nothing was installed or run.
This note changes no rule and no skill: the list "What to change here" is for Aik to pick from.

Method: public GitHub pages, raw skill files and Anthropic's documentation, read on 2026-12-29. Star counts are what the
page showed that day; stars measure attention, not quality.

Marks: **[read]** the file itself was read. **[page]** only the README or the repo page. **[snippet]** only a search result.

## Contents

- [Short answer](#short-answer)
- [What to change here](#what-to-change-here)
- [The skills worth learning from](#the-skills-worth-learning-from)
- [Claude Code features we do not use yet](#claude-code-features-we-do-not-use-yet)
- [Looked at and not worth it](#looked-at-and-not-worth-it)
- [Not checked](#not-checked)

## Short answer

1. **Install nothing.** Our pipeline (beats, voice, alignment, Manim or Remotion, checks, review page) already does what
   the video plugins sell, and in Armenian. Their value is in the text of their review rules.
2. **The biggest gap is the review.** Our checks find what is broken. The best skills add a second look at what is weak:
   a separate reviewer who did not build the video and reads its frames like a stranger.
3. **Rules that must never be broken can be a hook, not a sentence.** "No automation on Instagram" (DECISIONS #86) is
   text today. Claude Code can block such a command before it runs.

## What to change here

Best value first. S is under an hour, M is half a day.

| # | Change | Where | Size | Learned from |
|---|---|---|---|---|
| 1 | Stranger review of every draft: describe each key frame in one sentence as someone who does not know the topic, then cover the words and see if the pictures still tell the story, then look at the sheet at 360 px wide | the review step of the `ughegh-short` skill | S | HyperFrames |
| 2 | Write every finding as one line: `time, where, problem, exact change, what stays`, ranked P0 (breaks it), P1 (weakens it), P2 (polish). No marks out of 10 | same place | S | HyperFrames |
| 3 | Give that review to a separate read-only agent told "to roast, not to praise", with at most two or three rounds, then show Aik what is left | `.claude/agents/` | S | video-use, OpenMontage |
| 4 | Write 6 to 10 hooks of different kinds, drop those that fail a yes/no list, keep the best 3 in `PLAN.md` for Aik | script step | S | Vyral |
| 5 | One claims file per Short, made from the final script: claim, source, verdict. The script check fails on a claim with no source | `validate_episode.py --stage script` | M | doublecheck |
| 6 | A hook that blocks the forbidden commands (anything that opens or posts to Instagram, `git add -A`) | `.claude/settings.json` | S | Claude Code docs |

On 5: of our 84 Short folders with a `PLAN.md`, 50 have a `FACTS.md` and 20 have a `CODEX_FACTCHECK.md` (counted
2026-12-29), so today nothing forces a check.

## The skills worth learning from

### HyperFrames, `review.md` [read]

[The file](https://raw.githubusercontent.com/heygen-com/hyperframes/main/skills/hyperframes/references/review.md)
(Apache 2.0). We rejected HyperFrames as a renderer (DECISIONS #21) and nothing here changes that. Its review page is the
best one found:

- "Describe each beat frame in one sentence as a stranger would". An object that needs explaining is a P0.
- With the words covered, do the frames still tell the story?
- A warning is a question: fix it, or keep it on purpose and write down why. It warns about more than 3 s with nothing
  moving and about a line that leaves before it can be read.
- "Never score the film out of 10: a score finds nothing to fix."
- If it feels busy, take out a third of the motion.
- The delivery note names the weakest shot and what was not checked.

### video-use, the critic [read]

[The file](https://raw.githubusercontent.com/browser-use/video-use/main/SKILL.md) (MIT). A sub-agent gets the rendered
video and is told "to roast, not to praise": a verdict, ranked problems with timecodes, and the five fixes to do first.
It stops after 3 rounds and hands the rest to the user.

### OpenMontage, `reviewer.md` [read]

[The file](https://raw.githubusercontent.com/calesthio/OpenMontage/main/skills/meta/reviewer.md) (AGPL: take the ideas,
do not copy the text). A critical finding must carry an exact fix, otherwise it is only "to investigate". After one
mistake, look for the same kind elsewhere. Two rounds at most.

### doublecheck [read]

[The file](https://raw.githubusercontent.com/github/awesome-copilot/main/skills/doublecheck/SKILL.md). It takes a
finished text apart into single claims and looks for a source for each, also for sources that say the opposite. Useful
after the last rewrite, when a new number can slip in.

### Vyral, hook checklist [read]

[The file](https://raw.githubusercontent.com/vyralcontent/content-skills/main/skills/viral-short-form/assets/hook-checklist.md)
(MIT, from a company that sells a product; take the list only). The useful lines: said in about 2 seconds, starts with
the payoff or the stake, has a concrete noun or number, works on mute, and the video really pays it off. It is a craft
list, not evidence: see `short_video_design_evidence_2026-12-29.md`.

### claude-shorts-skills, the closest to our 3D studio [read: main skill file]

[The repo](https://github.com/fahniazz/claude-shorts-skills) (MIT). Vertical story Shorts in Remotion and three.js, the
same tools as our 3D Shorts. Worth copying as habits:

- After each video, at most 3 new lines go into a short "lessons" file, each with its proof (video, frame, number). The
  file stays under 60 lines. Weak videos get one line in an "anti" file.
- 7 days after upload the numbers are read and the best 20% become the reference for the next video.
- The main object gets its own look sheet from 6 angles before any scene is built.
- A sound-off test and a 360 px phone sheet before the final render.

It scores videos (8.5 per category to pass), which the HyperFrames file argues against. I side with no scores.

### video-shotcraft, shot recipes [read: two reference files]

[The repo](https://github.com/Vincentwei1021/video-shotcraft) (Apache 2.0, written in Chinese). 124 recipe cards for
shots, each with a demo. From its rules, which grew out of real rework:

- After key information lands, hold it still for at least 1 second.
- First versions are nearly always too fast; plan the holds in advance.
- Hits that shake the whole picture: at most 3 in a video. On a strong beat move the object, not the camera.
- Find sounds by source and material ("dry paper slide"), not by words like "impact".

Good to browse when a scene needs an idea for an exploded view or a change of scale.

### Two more, for later [page]

- [motion-video-kit](https://github.com/echris6/motion-video-kit) (MIT): ready prompts for an independent critic, and a
  script that finds frozen time.
- [awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills): a graded list of about 180
  repos, a better start than the skill directories.
- [remotion-dev/skills](https://github.com/remotion-dev/skills): Remotion's own, one short main file that points to
  small files per subject. Our skill file (97 lines) could split the same way when it grows.

## Claude Code features we do not use yet

The repo has one skill and no `settings.json`, agents, path rules or `CLAUDE.md` (checked 2026-12-29).

| Feature | What it would do for us | Source |
|---|---|---|
| Hook before a tool runs | Blocks a command for certain; a rule in a text file can be missed | [hooks guide](https://code.claude.com/docs/en/hooks-guide) [read] |
| Short `CLAUDE.md` and rules by path | `CONVENTIONS.md` is long; the publishing rules could load only for publishing files | [memory](https://code.claude.com/docs/en/memory) [read] |
| Read-only agent | The critic from change 3: it can look but not edit | [sub-agents](https://code.claude.com/docs/en/sub-agents) [read] |
| Skill that only Aik can start | A publishing skill with `disable-model-invocation: true` never starts by itself | [skills](https://code.claude.com/docs/en/skills) [read] |

## Looked at and not worth it

- **Manim skills:** general Manim advice; ours is further along.
- **claude-shorts by AgriciDaniel:** cuts long videos into Shorts and gives hooks a score, with no evidence for the score.
- **General fact-check skills:** weaker than our Codex sheets.
- **ReelClaw and similar "auto-post" skills:** they post to the accounts, against DECISIONS #86. One was flagged as
  suspicious in a search result [snippet].
- **Skill directories:** thousands of entries, little checking.

## Not checked

- Nothing was run, so nothing here says how well these skills work in practice.
- The Remotion skills' sub-files, the 124 shotcraft cards and motion-video-kit's prompts were not opened.
- Any of these repos can change after this date. Before installing one some day, read its scripts, not only its README.
