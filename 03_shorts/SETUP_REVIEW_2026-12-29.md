# Critique of the Shorts setup, 29 December 2026

Asked for by Aik on 29 December. Covers the way from idea to post: rules, tools, tests, docs. Line numbers are those of commit 0417bab,
before the fixes of this pull request. Ranked by what each problem costs Aik. "Fixed here" has its own commit that can be dropped alone;
"Proposal" changes nothing yet and waits for Aik.

**In one sentence:** the tools make films faster than Aik can judge them, so the setup is good at the step that is not the bottleneck.

## Top 5

### 1. The queue in front of Aik grows, the channel does not (Proposal)

- 20 to 28 December: 207 commits on `main`, three Shorts posted (two_cubes, amberd_road, earworm). The plan is 4 a week
  (`PUBLISHING.md:410`).
- "26 drafts wait for Aik" on 22 December (`_work_sessions/2026-12-22-0040_...toml:27`), "41 drafts" that evening
  (`2026-12-22-2215_...toml:35`), 18 more one night later (`2026-12-24-0133_...toml:22`).
- Nine Shorts have a finished film and post texts and are not out: spotify_shuffle, monty_hall, qwerty, waiting, sound_direction, hypnic_jerk,
  blind_spot, bayes_test, sleep_paralysis. That is more than two weeks of posts at the planned pace.
- 84 scripts exist, 73 of them "script waiting for review".

**Fix:** a limit on work in progress. While 5 or more drafts or finals wait for Aik, no session starts a new Short; it proposes a posting time
for a finished one instead. Each draft comes with one question, the rest is decided by the session and noted. Films with a date (hangover,
seasons_tilt, leap_years) come first. Effort: one rule in CONVENTIONS and one check in `shorts.py next`, about an hour.

### 2. Every new look sends finished films back to the start (Proposal)

- 12 December: unpublished drafts are to be redrawn in Manim (DECISIONS #65). 23 December: fifteen redrawn in 3D. 24 December: twelve more
  (qwerty and bayes_test reached v6). 25 December: full height (#87). 28 December: a white shirt, with "the nine other finished ones are rendered
  again or keep the old shirt" still open (#90, `DECISIONS.md:45`).
- None of this was shown to a viewer in between, so no version taught anything about what viewers like.

**Fix:** a film with a final keeps its look. A new look starts with the next Short. For #90: post the nine with the old shirt. Effort: one
decision by Aik.

### 3. Rules contradict each other, and one contradiction can cost an account (partly fixed here)

DECISIONS #86 (24 December) says no automation on Instagram and a pause on Meta's pages, after the first account was disabled. On 28 December the repo
still said the opposite in five places:

| Where | What it said |
|---|---|
| `CONVENTIONS.md:69` | "Claude schedules every platform", 22 lines above the rule that forbids it (`:91`) |
| `.claude/skills/ughegh-short/SKILL.md:50` | "Facebook + Instagram: Claude in Business Suite (#70)", in the same row that says Instagram is disabled |
| `tools/shorts.py:67` | "CLAUDE'S TURN: post on facebook, instagram too" |
| `tools/publish.py:619` | default platforms "youtube,facebook,instagram" |
| `PUBLISHING.md:15` | the Meta API as the route; the pause stands at line 457 |

The cause is size. DECISIONS.md has 27,000 words, PUBLISHING.md 8,200, and eight more files hold rules for Shorts. Nothing pointed a new session
to them (no CLAUDE.md), and old text is kept above or beside what replaced it. One rule even lives only in a to-do of a session log
(Instagram links stay out of the repo, `_work_sessions/2026-12-28-0050_...toml:26`).

**Fixed here:** all five places, a table "What holds now" on top of PUBLISHING.md, a 10-line `CLAUDE.md`, stale lines in three READMEs.
**Proposal:** split PUBLISHING.md into a guide of about 100 lines and a history file (2 hours). Move the slide and webinar rules out of
CONVENTIONS.md (it is half about them, 30 minutes). When a decision replaces another, change the rule files in the same commit.

### 4. Finals, voices and review comments exist on one nearly full disk (Proposal)

- `.gitignore:15` leaves out every `out/` folder (drafts, finals, Aik's comments) and lines 28 to 37 leave out the narration.
- The disk had 3.4 to 9.5 GB free on 26 December (`2026-12-26-1857_...toml:17`) and 12.2 GB on 28 December. The render lock's limit was lowered from
  12 to 10 GB to go on (`manim/lock.py:176`).
- The code can render again, but the voice is not repeatable word for word, a changed clip shifts every cue, and the comments are gone for good.
- Not known: the folder is inside OneDrive, so there may already be a copy. Check that first (5 minutes).

**Fix:** if OneDrive does not hold them, copy the narration, finals and comment files to Google Drive after each final, one script (1 to 2
hours). Then delete drafts of films that are out.

### 5. Status is wrong anywhere but on the laptop (mostly fixed here)

- **An approval depended on line ends.** `tools/episodes.py:120` and `shorts.py:73` hash the raw bytes of a script. Git gives the laptop CRLF and
  Linux LF, so on a clean clone 7 approved scripts read "changed since approval" and `episodes.py` rewrote 68 of 84 hashes. Two approvals
  recorded with LF (bulls_cows, two_cubes) could flip on the laptop the same way. **Fixed here**, with a test that fails on the old code.
- **An empty list looked like "all done".** Without `render/out`, `shorts.py next` said "AIK'S TURN (0): nothing" and "no draft yet" for 68
  Shorts. **Fixed here:** it now warns first.
- **The documented install was incomplete.** Without plotly `test_analytics.py` does not load; without brotli `website/build.py` stops. **Fixed here.**
- **A missing linter was reported as a lint error**, which stops `make_short.py` at step 1 (`check_scripts.py:19`). **Fixed here** (clear message).
- **Proposal:** put the Armenian lint tool and its guide in the repo, since every script needs it (30 minutes; it is public then). Take the
  paths with a user name from one place (`manim/lock.py:29`, `manim/remote/remote_render.py:26`, `render/cloud/nbox.py:30`, `render/patch_final.sh:3`,
  `render/final_local.sh:3`; 1 hour). `episodes.py` should look for its page builder before it overwrites two files (`:31`, `:195`; 10 minutes).

## Smaller things

6. **The one-command pipeline does not cover the current look.** `make_short.py` works only for Manim scenes (line 1). It was written on
   22 December; one day later the drafts moved to 3D, which is again five separate commands (skill, "3D Shorts"). Step 9 of the skill
   still says every new scene is all-Manim (`SKILL.md:44`). Proposal: teach it the 3D route (half a day), or stop calling it the way to make a Short.
7. **Drafts are sent to Aik unheard.** "Nobody has listened to the drafts" stands in five logs of 22 to 24 December. The checks measure
   loudness and transcription, not whether it sounds right. Proposal: say so in the first line of each review page, so Aik knows to listen (15 minutes).
8. **Parallel Shorts collide.** Each 3D Short edits `render/src/studio_index.tsx` and `render/PARTS.md` by hand; the open pull requests 16 and 17 both change
   the two files, 18 changes the second. Proposal: build the index from the files in `src/three/` (1 to 2 hours), after those three are merged.
9. **No automatic checks.** The tests are good and take two seconds, but only run when somebody remembers. Proposal: one GitHub Actions file for the Python
   tests, `tsc` and `check_cues.py` (30 minutes). `eslint` reports 12 errors and 4 warnings today, mostly unused variables.
10. **TikTok still goes up through an automated browser** (#69), the kind of access that came before the Instagram ban, though nobody has shown it was the
    cause. Proposal: Aik decides whether two minutes by hand per post is worth less risk.
11. **The 13:00 against 19:00 test cannot give an answer any more.** Its rule needs a gap on 3 of 4 platforms (#40), and the collector now reads YouTube and some
    TikToks (#94). Proposal: end it and keep 19:00.
12. **The release list is out of date.** Five of the 25 entries in `plan_board.json` are out already (noise_cancelling, decoy_popcorn, yawning, own_voice,
    kids_tv). Proposal: `shorts.py` skips them and the tracker removes them (30 minutes).
13. **Three ways to draw** (Remotion 2D, Manim, 3D) each keep their own docs, layout numbers and final route. Proposal: mark old Remotion 2D as closed for new work,
    and keep Manim only for diagrams, as #77 already says.
14. **Weight.** 108 HTML pages (28 MB) are tracked, many of them made from a Markdown or JSON file next to them; 15 merged branches are still on
    GitHub. Harmless. Clean up when bored.

## What was checked, and what was not

- Before the fixes: with the packages of `requirements.txt` 83 tests run and one file fails to load; with plotly added 100 pass. After: 102 pass from a
  clean install, and every commit passes alone. No TypeScript file is changed; `tsc` and `check_cues.py` pass on `main`.
- `episodes.py`, `shorts.py`, `check_scripts.py`, `make_short.py --dry-run` and `website/build.py` were run on a Linux clone.
- **Not checked:** anything on the laptop itself, a real render, the paid voice and Gemini tools, posting (`publish.py` was read and unit-tested, never run against
  a platform), and whether OneDrive has a copy of the ignored files. The Armenian of the scripts and the look of the films were not judged.
- Skills, video science and scheduling tools are left to the notes in `_knowledge/short_videos`.
