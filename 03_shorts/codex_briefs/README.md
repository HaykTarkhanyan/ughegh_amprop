# Codex briefs

The briefs the Codex sessions got while batch 1 was planned, fact-checked, written and revised (2026-11-26 to
2026-11-28). Reuse them for the next batch: copy the brief, append the topic blocks under its last heading, and
run Codex on the result.

| file | job | what to append | used for |
|---|---|---|---|
| `topics.md` | propose new topics, each with a hook, a local anchor and what to verify, as a picker spec | nothing | the 46 picks in `TOPIC_PLAN.md` |
| `fact_check.md` | check the facts of 4-6 topics against primary sources; the final message is the fact sheet | "## Your five topics": one block per topic (title, hook, claims to check) | `_knowledge/short_videos/facts_codex_*.md` |
| `script.md` | write `beats.hy.json` and `PLAN.md` for four topics from their fact sheets, lint and validate them | "## Your four topics": folder, title, the fact sheet path, angle | batch 1 (`SCRIPTS_BATCH1.md`) |
| `revise.md` | revise four scripts against the editor's notes | "## Your four folders": folder plus the notes for it | the revision of batch 1 |
| `animation.md` | write the Remotion composition of three shorts whose script exists, parked in `_parked_compositions/` until the voice exists; cues checked against the beats, type-checked against a stub timeline | "## Your shorts": folder and component name per short | the 9 batch-1/Mashtots compositions (2026-11-29) |
| `end_to_end.md` | one short from a topic text to a rendered draft with a review page (facts, script, composition, voice, stills, render) | replace `<folder>`, `<Comp>`, `<date>` and the topic text | `bohr_beer` (2026-11-30, 47 min) |
| `review.md` | an independent, critical review of the whole `03_shorts/` pipeline, findings with IDs X1, X2, ... | nothing | `CODEX_REVIEW.md`, `CODEX_FIXES.md` |

How the sessions were run (Git Bash, in the background; a session takes 10-30 min):

    codex exec --dangerously-bypass-approvals-and-sandbox -m <strongest model> -c model_reasoning_effort='"xhigh"' \
        -C "<repo root>" -o <temp>/<name>_out.md - < <temp>/<name>.md > <temp>/<name>.log 2>&1

Check the log's first lines for `model:` or `ERROR` right after the launch. Treat everything Codex reports as
claims: verify the facts and the files before using them. Keep the prompt and output files outside the repo; save
the parts worth keeping (fact sheets, reviews) into `_knowledge/` or `03_shorts/`.

## History

- 2026-11-28: moved here from the session scratchpad so they are not lost (owner: anything potentially reusable goes
  into the repo). The style-guide paths now point to `~/.claude/skills/armenian-style-guide/`.
