---
name: ughegh-short
description: The end-to-end recipe for one «Ուղեղ Ամպրոպ» Short in this repo (03_shorts) - topic, facts, Armenian script, Gemini voice, aligned timeline, the Manim picture, the Remotion draft, reviews, Hayk's approval, the final render on GCP and publishing - with the command for every step and the doc that has the details. Use whenever Hayk asks for a new Short or video ("lets do one on X", "next video", "work on N6"), to continue one at any stage (script, voice, scene, draft v2, final, publish), to draw or fix a Manim scene, to pick a background, or when a session needs to know how the Shorts pipeline works before touching it.
---

# One Short, end to end (03_shorts)

The pipeline lives in the repo; this is the map. Run commands from `03_shorts/` unless a step says `manim/`.
Details: `03_shorts/README.md` (script rules, steps), `manim/README.md` + `manim/AUTHORING.md` (the picture),
`render/README.md` (Remotion, GCP finals), `PUBLISHING.md` (platforms, analytics), `CONVENTIONS.md` (decided rules),
`DECISIONS.md` (why). Read the last 2-3 `_work_sessions/` logs and the `_learnings/` file names first.

## English films (DECISIONS #100)

One folder is one film in one language: `beats.hy.json` or `beats.en.json`. The English version of an Armenian 3D film: `python tools/new_english.py <short>`, fill in the script and
`render/src/data/<short>_en.picture.json`, `python check_cues.py <short>_en` in `render/`, then every step below with the name `<short>_en` (composition `<Id>En`). English is written for the ear, not
translated word for word. YouTube only; the English channel does not exist yet, and `publish.py` stops until it stands in `channels.json`.

## Working alongside other sessions

- Often another session works in the same tree (ListAgents: names like `UA_videos`). Message it before touching shared
  files (`render/src/Root.tsx`, `series/ManimShort.tsx`, `data/manim_sfx.json`, `paper.py`, `brain_kit.py`,
  `characters.py`, `plan_board.json`, the ledgers) and say which ones you'll leave alone.
- Commit only your own paths with explicit `git add <path>`, never `-A` or `.`.
- Every render (Manim or Remotion) goes through `manim/lock.py`, which queues it behind the other session's.
- Before a GCP VM: message `thesis_main` (it shares the trial project's CPU quota; agreement in the 12-10 log).

## Two commands first

- `python tools/shorts.py next` (from `03_shorts/`): whose turn every unpublished Short is, Aik's or Claude's. Start here
  when the question is "what now?"; open comments come before a new Short.
- `python tools/make_short.py <short>`: steps 3-9 and 11 below in one go, from the script to a draft on an opened review
  page. It does not draw the scene (6) and does not run the paid Gemini review (10).
  It skips what is current and stops at the first failure, so run it again after every edit. `--quick` for a 15 fps look,
  `--silent` before the voice exists, `--voice` to pay for missing clips (never without that flag). Do not write another
  shell chain for this; add to the script if a step is missing. The table is for single steps and for the details.

## Steps

| # | Step | Command / where | Notes |
|---|------|-----------------|-------|
| 1 | Topic | `python tools/tracker.py` (http://127.0.0.1:8790), `plan_board.json` | link the idea to its folder; alternate the two strands (README) |
| 2 | Facts | `<short>/FACTS.md`, `<short>/PLAN.md` | re-read the sources; only checked numbers go on screen |
| 3 | Script | `<short>/beats.hy.json` `[{key, text, screen?, screen_small?, visual, pause_after?}]`, `episode.json` `{"layout": "portrait_v2"}` | script rules in README; lint every Armenian string (armenian-style-guide skill); `python tools/plan_script.py <short>`; `python tools/validate_episode.py <short> --stage script` |
| 4 | Voice | `python tools/tts_gemini.py --key-name GEMINI_API_KEY beats <short>/beats.hy.json <short>/audio` | ~$0.03 until 2026, twice that from 1 January 2027; numbers the voice may misread: write the words (learning 1924). Half price for a whole new narration: `batch-submit` with the same arguments, then `batch-fetch <short>/audio --wait` in the background (minutes, at most 24 h; DECISIONS #67) |
| 5 | Timeline | `python tools/build_timeline.py <short>` (runs the word aligner itself, DECISIONS #41; a second `align_words.py` changes nothing and costs 90 s), `python tools/check_sync.py <short>`; for a Remotion Short also `python render/sync_short.py <short>` | no voice yet: `python tools/plan_timeline.py <short> --manim` |
| 6 | Scene | `cd manim; uv run python new_scene.py <short> [--bg <preset>]` | drawn by this session, never a subagent (DECISIONS #53); follow AUTHORING.md |
| 7 | Renders | `SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py <short>-try -- uv run manim --disable_caching -o <short>_try scenes/<short>.py <Class>` | stretches: `SHORTS_FROM` / `SHORTS_UNTIL`; 15 fps first look ~3 min, 30 fps preview ~5 min |
| 8 | Look | `python house_check.py <short> --video <mp4>` (pauses, sources, sound cues, late cues, drawings under the buttons or running into the captions); `python beat_sheet.py <short> <mp4>` then Read the sheets; `uv run python non_essential/contrast_check.py <mp4>` | at least two rounds; holds per beat are listed; contrast under 3:1 is boxed (fades and faint guides show up too) |
| 9 | Draft | All-Manim scene (`ALL_MANIM = True`, every new scene since 2026-12-12, DECISIONS #64): the 30 fps preview of step 7 is the draft; `uv run python publish.py <short> --preview` copies it to `render/out/drafts/<short>/<Comp>_v<N>_draft.mp4`. Older scenes: `uv run python register.py <short>` (once), `uv run python publish.py <short> --preview`, then in `render/`: `python ../manim/lock.py <short>-draft -- npx remotion render src/index.ts <Comp> out/drafts/<short>/<Comp>_v1_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4` | all-Manim: seconds; Remotion ~2.5 min |
| 10 | Reviews (**ask Aik before every Gemini review**, however cheap: Aik, 2026-12-28) | `python tools/gemini_review.py <draft> <short>/beats.hy.json --out <short>/review/gemini_review.json`; `python tools/non_essential/transcribe_check.py` if a word may be misread | ~$0.02 each; verify every finding |
| 11 | Hayk | `python tools/non_essential/review_draft.py <short> <draft.mp4> <stem> "<title>" "<intro>"`, open with html-review | questions with IDs (NC1, NC2 ...) in the page intro and PLAN.md; then `review.py comments` |
| 12 | Approve | `python tools/episodes.py --approve <short>` | records the approved script hash |
| 13 | Final | **3D Shorts: `python -u cloud/t4.py <short>:<Id>:<Name>` in `render/` (a free Colab T4, ~25 min, DECISIONS #92).** Manim and 2D: GCP (DECISIONS #54, #64): `render/README.md` "Final renders on GCP", gcp-compute skill | all-Manim: the render box only, sound on, then `publish.py <short>` (loudness check, copies to `render/out/final/`); older scenes: Manim on the box, Remotion via `cloud/gce_render.sh`; check MD5, delete VMs, report spend |
| 13b | Cover (required) | an entry in `covers/covers.json` (title in 2 short lines, one strong picture, a colour its neighbours in the grid don't have), `python tools/make_covers.py <short>`; 3D Shorts: `bash cover_raw.sh <short> <Id> 1100 <frames>` in `render/` first; look at `render/out/covers/grid.jpg` | show it to Aik together with the final; `"thumbnail": "covers/<short>.jpg"` in publish.json: without it `publish.py` refuses the Short; upload it on every platform while posting (PUBLISHING.md "Covers", DECISIONS #85) |
| 14 | Publish (**Instagram disabled, no automation on Meta's pages: DECISIONS #86**) | `<short>/publish.json`, `python tools/publish.py ...` (PUBLISHING.md) | first ask Aik for the day and hour (CONVENTIONS). YouTube: `publish.py post`. TikTok: Claude in Playwright (DECISIONS #69, steps in PUBLISHING.md); no AI label (#68). Facebook + Instagram: Aik by hand; open the upload pages (Facebook always Business Suite, https://business.facebook.com/latest/reels_composer/?asset_id=1558681767321520 , DECISIONS #101), the hand-off folder, caption on the clipboard (CONVENTIONS), then `publish.py record <short> facebook <url>` and `... instagram <url>` (that one lands in the git-ignored `analytics/instagram_links.json`) |
| 14a | Cover check | `python tools/publish.py check` (YouTube only; never `check meta` without Aik's word) | after every YouTube upload, also a manual one: it must say "YouTube has the upright cover of every published Short"; otherwise `publish.py cover <short>` |
| 14b | Website | `python website/build.py` from the repo root, commit `docs/` | after every post or schedule; a video that just got its `publish.json` moves from `todo` to `videos` in `website/site.json` (`website/README.md`) |
| 15 | Close | session log in `_work_sessions/`, learnings, DECISIONS, commit and push | |

## The picture: what makes a scene good here

- One layout for every new Short (`manim/layout.py`, DECISIONS #73; `new_scene.py` switches it on): everything centred on
  x 540, the picture inside x 140-940, the source card (`src_pill`) at y 1150 above the captions, captions from y 1270.
  3D Shorts fill the whole height instead: top of the source card at y 1244, captions from y 1320 (DECISIONS #87).

- Motion that explains; something meaningful moves in every beat; transforms of the same objects over fade-out/fade-in.
- Frame 0 is the thumbnail (hook picture and words visible at t = 0); the end fades back to it for the loop.
- Draw only in y 170-1180 (Remotion px): the captions own what is below, the end card the last ~4 s.
- One meaning per colour inside a video; paper-look colours from `paper.py` only.
- 8-14 sound cues on reveals only (`sfx=` on `play_at`).
- Reuse before drawing: `props.py` (22 props, `crowd`, `bars`; catalogue still `manim/non_essential/prop_sheet.py`),
  `brain_kit.py` (chips, titles, `para`, bubbles, `KitScene.cut`, `cam_to`), `characters.py` (`Person`, `Brain`),
  and the index of every scene's drawings `manim/PROPS.md`.

## 3D Shorts (the studio, DECISIONS #77)

For topics with bodies, things or places (a person carrying a load, an escalator, the inside of a head). Diagrams, charts and text stay in
Manim. Steps 1-5 above are the same; then, from `03_shorts/render/`:

- `python sync_short.py <short>`; write `src/three/<Name>.tsx` (model: `BrainFreeze.tsx`, `Luggage.tsx`) and add it to `src/studio_index.tsx`. The
  kit is `src/three/studio.tsx` (`Studio`, `shotAt`, `Toy`, `BrainToy`, `walk`, `climb`, `Arrow3`, `Tag`, `Swarm`, `Puff` ...), things are in
  `props3.tsx`, the head's cross-section in `anatomy.tsx`. Look there before modelling anything. Ready parts (hands, eyes, a
  street, a train, steam, visible sound, lab clothes ...): `render/PARTS.md`, pictures in `render/parts.jpg`. How to draw: `render/STUDIO.md`.
- `python check_cues.py`: every cue word exists once in its beat (a wrong one stops the whole bundle).
- `bash look_local.sh <short> <Id> 1:60:2.5 ...` in the background (type check and frames on the laptop's GPU, queued), read `out/nbox/<short>/sheet.jpg`, fix, again.
- The draft with sound, **never on the laptop** (Aik, 2026-12-29: "I don't want you to put stress on the PC"; DECISIONS #96):
  `python -u cloud/t4.py --scale 0.6 <short>:<Id>:<Id>_v1_draft` on a free Colab T4, in the background; no T4: the Google Cloud box
  (`cloud/finals.py`, gcp-compute skill). `draft_local.sh` only with Aik's OK. `review_draft.py` for the page.
- Frame with `shotAt`: `c` is the point in the middle of the picture, `h` the metres that fill its 800 px. Dark stages: `bg` and `fogColor`.

## Backgrounds

Default `flat` (plain cream, every published Short). Presets in `manim/backgrounds.py`: paper, dots, grid, notebook,
lined, wash, kraft, cool, mint, warm, parchment, dusk, sky, doodles, confetti, halftone, sunburst, scrapbook,
blobs, and the dark chalk (test; its own palette and caption look). Preview: `SHORTS_BG=<preset>` on any render; compare on real frames with
`python manim/non_essential/bg_options.py --scene <short>:<Class>:<beat> ...` and let Hayk pick. Fix the pick in the
scene file (`new_scene.py --bg` writes the line). Light presets need nothing in Remotion; chalk's caption look reaches
ManimShort.tsx through `publish.py` (`data/manim_looks.json`).

## Money and load

- Report paid calls (TTS, Gemini) with their cost; ledgers `tts_ledger.csv`, `gemini_ledger.csv`.
- Renders go to Colab or Google Cloud, not to the laptop (DECISIONS #96). What still runs here: one job at a time
  (lock.py does this), and anything over ~1 min in the background.
