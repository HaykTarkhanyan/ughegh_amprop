# 03_shorts: short vertical videos (Shorts, Reels, TikTok)

Armenian shorts about thinking errors, made by code: animation mixed with real photos, Gemini TTS narration,
word-by-word captions. Made in a Claude Code session (DECISIONS.md #19, #20); who uploads where: the table on top of `PUBLISHING.md`. The tools review
that led here: `../_knowledge/short_videos/lit_review.md`.

## Brief (Hayk, 2026-11-25)

Changed since: the look (paper #38, one layout #73, 3D clay #77 and #87) and the length (most Shorts run 1:10-2:30).

- **Language:** Armenian only. All Armenian goes through the armenian-style-guide lint.
- **Look:** a new look, not the webinar branding: near-black `#0E0F12`, warm white `#F4F1EA`, flag orange `#F2A800`
  for "survived / the point", red `#E8383D` for "failed"; Noto Sans Armenian (variable, OFL, in `assets/fonts/`).
- **Length:** a bit longer rather than shorter, so a short has substance and is not doomscroll filler. The pilot is
  ~70 s. Shorts allow up to 3 min.
- **Voice:** Gemini 3.8 Flash TTS, voice Sadaltager, **no style prompt** (the "lively" prompt sounded artificial on
  all four voices tried; the "natural, over coffee" prompt was second). Test pages: `voice_test/`.
- **Honesty:** say what is a story and what is data. The Wald bomber story is told as «Պատմում են, որ ...» and the
  red-dot plane carries «նկարազարդում» (it is a 2021 illustration, not wartime data).
- **Script review (DECISIONS #28):** each script is reviewed as a full draft video (real TTS voice, full animation);
  after approval the final voice goes in and the animation re-times itself. Drafts follow the publishing order.

## Script rules (from the two Fable reviews, DECISIONS.md #22)

- **Hook:** the claim or the puzzle in the first 3 seconds, first sentence short; no date, label, term or hedge first.
- **Holding people (DECISIONS #104; why: `../_knowledge/short_videos/what_holds_viewers_2027-01-01.md`):**
  1. Open with a situation, a claim or a puzzle that needs no special knowledge, with the main thing already moving. No definition ("X is a game in which ...").
  2. The opening makes clear, in words or in the picture, what the viewer will find out.
  3. One real piece of the answer (a number, a result, a strange fact) as early as the viewer can understand it, aim for before 20% of the film; before it only the setup it needs, the rest of the history after it.
  4. Every beat changes the situation or prepares the next turn: joined to the one before with "but" or "so", not with "and then". Otherwise cut it.
  5. Name in PLAN.md the person somebody would send this film to, and why. No such person: think again about the topic or the angle.
- **A film about a place or a monument people know is its story, not a lesson** (Aik, 1 January 2027; models: `amberd_road`, `stone_symphony`): first the place by its name and where it lies, in the words people there use ("a little below the temple"), then the strange thing about it ("how on earth did that happen"); the science is one chapter; then what people did to it; at the end something to do there.
- **One idea and one extension.** A fact that does not serve the video's one turn goes to the description or its
  own short. The beat count follows the content, not a mold (FABLE_REVIEW_2 F224).
- **Years and researchers' names on the source line** (`screen_small`), in the voice only when the date is the point.
- **Doubt beat:** only about a claim this video made, after one solid thing, ending on what is known. Never tell a
  story only to take it back (F223).
- **Pauses:** only where the viewer has a real task (score, choose, count), as `pause_after`; no target length.
  F222's "8-12 s per script" was struck on 2026-12-04 (Hayk: "Why would we have such pauses?"; DECISIONS #32).
- **Closing:** one closing beat, no summary card, no «Այնպես որ,»; the voice says the closing screen line (F226);
  vary the frame, "not A, but B" only where it is the idea (F225).
- **Voice:** no Latin in the voice (English words on screen, voiced in Armenian letters); numbers as digits in the
  text, words only where the spoken form is the point («քսանինն ու կես», «երեսուներեք ամբողջ երեք, երեք, երեք»)
  (F229, checked in `voice_test/batch2_risky.html`).
- **Honesty:** say what is a story and what is data; tag every reconstruction, painting or drawn scene of a
  disputed story on screen («նկարազարդում», «նկարչի պատկերացում», «վերակազմություն») (F157, F212).
- **Local anchor:** one per script, best inside the idea (Armenia in the map showcase, prices in drams).
- **Long companion:** a Short with a long video gets one pointer beat right before the closing, naming what only
  the long video has, with the «▶ երկար տեսանյութ» pill; the platform links are in `PUBLISHING.md`.

**Two strands (F232):** the channel now has thinking-error shorts (survivorship, Bayes, Simpson, regression,
decoy, IKEA, Dmanisi, statues, ...) and "why is this thing the way it is" shorts (alphabet, spelling, week,
minute, suitcase, own voice, yawning, ...). Alternate them.

**First video (Hayk, DECISIONS #23):** zero-knowledge proofs, narrated by Hayk: the Short `zero_knowledge_short/` and the long 16:9 explainer `zero_knowledge/`.

**Publishing order:** the release list of `plan_board.json`, edited on the tracker page. Option: mashtots and
english_spelling around 21 February (International Mother Language Day).

## One short, end to end

**In one command (since 2026-12-22, DECISIONS #74):** `python tools/make_short.py <short>` runs steps 1-6 below for a Short
drawn in Manim, from the script to a draft on an opened review page, skipping what is current (not included: photos,
drawing the scene, the paid Gemini review); paid voice only with `--voice`. `python tools/shorts.py next` says whose turn every unpublished Short is. The steps, for when one is run alone:

From `03_shorts/`. Setup once: Python 3.14 with `requirements.txt` (`uv pip install -r requirements.txt`), ffmpeg on
PATH, and `npm ci` in `render/`. Offline tests: `python -m unittest discover -s tests` (about 1 s).

0. In English? A film only in English gets `<short>/beats.en.json` and a scene written in English (`lang: "en"` in its StudioDef). The English version of an Armenian film: `python tools/new_english.py <short>`,
   then the steps below with the name `<short>_en` and `beats.en.json`; the scene is not copied (`ENGLISH_CHANNEL.md`, DECISIONS #100).
1. Write `<short>/beats.hy.json`: `[{key, text, screen?, screen_small?, visual, pause_after?}]`, following the script
   rules above. Lint the Armenian (extract the texts to a .txt, run the style guide's `lint_armenian.py --style`), then
   `python tools/plan_script.py <short>` (the length line is a planning estimate, not a measurement). A 16:9 episode
   gets `<short>/episode.json` with `{"layout": "landscape"}`. `python tools/validate_episode.py <short> --stage
   script` checks the file before anything is paid for.
2. Voice. Hayk's own recording: `python tools/import_recording.py propose <take> <short>`, check the proposed cuts,
   then `... apply <short>`. The TTS voice (~30 s for 9 beats, ~$0.02):
   `python tools/tts_gemini.py --key-name GEMINI_API_KEY beats <short>/beats.hy.json <short>/audio` (Sadaltager, no
   style prompt by default; unchanged clips are reused, an interrupted run keeps every paid clip; spend goes to
   `tts_ledger.csv`). It always goes as one batch at half price and waits for it, a few minutes (DECISIONS #112); `--now` is
   full price and only for when Aik asks. An interrupted wait: run the same command again, it fetches the open batch first.
3. Timeline, ~2 min (the word aligner at its end takes 1-2 min): `python tools/build_timeline.py <short>`: trims silence, joins the clips into
   `<short>/build/narration.wav`, spreads word times by spoken length and snaps them to the voice's real pauses,
   groups caption pages for the episode's layout (each page measured with the real font; a word that cannot fit
   stops the build; pages shorter than 0.6 s on screen are merged, and any left are listed as warnings). The
   timeline records hashes of the script, the clips and the audio.
   Then `python tools/check_sync.py <short>`: a pause-consistency diagnostic with a pass/fail gate. It is not proof
   of word accuracy: for that, mark about 10 word times by ear in `<short>/checkpoints.json` (see the tool).
4. Photos: `python tools/fetch_commons.py search "..."`, then `get "File:..." <short>/assets --name x`; licence,
   licence link, credit and changes go to `<short>/assets/credits.json` for the video description.
5. Most Shorts since 6 Dec draw their picture in Manim (DECISIONS #42, #44, #53): `manim/README.md` and
   `manim/AUTHORING.md` (scaffold `new_scene.py`, background presets `SHORTS_BG`, props, `beat_sheet.py`,
   `register.py`); the project skill `.claude/skills/ughegh-short` lists every step with its command. From the next
   Short on (2026-12-12, DECISIONS #64) Manim also draws the captions and the end card and mixes the sound
   (`manim/overlay.py`), so its preview is the draft and its render is the final, with no Remotion step.
   Render (Remotion, DECISIONS #21, #24): `python render/sync_short.py <short>` copies the build into the render
   project as a matched pair, then see `render/README.md`. `python tools/validate_episode.py <short> --stage render`
   says whether the render copy is current. Check stills of changed scenes first, render in full last
   (`PROCESS_NOTES.md`). The bake-off (`bakeoff/`) is frozen history.
6. Review, in this order: `python tools/contact_sheet.py <mp4> --out sheet.png` (a frame per second with the safe
   area drawn; read it), then, only if Aik said yes to it (2026-12-28), `python tools/gemini_review.py <540x960 preview> <short>/beats.hy.json --out
   <short>/review/gemini_review.json` (~$0.02; verify each finding), then
   `python tools/media_gallery.py <files> --out <page>.html` and open it with html-review for Hayk.
7. Status: `python tools/episodes.py` rebuilds `episodes.json` (beats, planned length, script hash, narration,
   approval) and the review page `review_queue_picker.html`; after Hayk approves a script,
   `python tools/episodes.py --approve <short>` records the approved hash.
8. Cover, before anything is posted (DECISIONS #85): an entry in `covers/covers.json`, `python tools/make_covers.py <short>`, `"thumbnail": "covers/<short>.jpg"` in `publish.json`; Aik sees it with the
   final. `tools/publish.py` refuses a Short without one. Where it goes on each platform: `PUBLISHING.md`, "Covers".

## Folders

| Path | What |
|------|------|
| `pilot_survivorship/` | First short: survivorship bias (Yerevan Zoo ZIL fridge, Wald's bombers, old songs, a 90-year-old smoker, Jobs and Gates). `beats.hy.json`, `labels.hy.json`, `audio/`, `assets/` + `credits.json`, `build/` |
| `tools/` | `tts_gemini.py` (adapted for the series), `import_recording.py`, `validate_episode.py`, `build_timeline.py`, `check_sync.py`, `plan_script.py`, `plan_timeline.py` (a silent planned timeline before the voice exists), `hy_numbers.py`, `episodes.py`, `fetch_commons.py` (search, get, credits), `contact_sheet.py`, `gemini_review.py`, `media_gallery.py`, `runlog.py` (shared logging), `publish.py` (YouTube, Facebook Page, Instagram; TikTok hand-off; `texts` and `record` for hand uploads), `make_thumbnail.py` (YouTube thumbnails), `tracker.py` + `tracker_ui.html` (the progress and planning app, below), `make_short.py` (script to review page in one command), `shorts.py` (`next`: whose turn is each Short) |
| `tools/non_essential/` | Reusable helpers that an episode does not need: script checks and stats, the on-screen labels page, stills, review pages, loudness, TTS transcription check, music audition and research (its README lists them) |
| `codex_briefs/` | The Codex briefs for topics, fact checks, scripts, revisions and the pipeline review (its README says how to reuse them) |
| `manim/` | The Manim pictures (`manim/README.md`): `paper.py` (look, timeline, base scene), `backgrounds.py` (paper presets), `brain_kit.py`, `characters.py`, `props.py`, one `scenes/<short>.py` per Short, and the tools `new_scene.py`, `beat_sheet.py`, `register.py`, `publish.py`, `lock.py` |
| `render/` | The series' Remotion project (`render/README.md`): the zero-knowledge long video (`ZkLong`) and Short (`ZkShort`), the Manim Shorts' captions and end card, and the three.js Shorts (`render/src/three/`) |
| `depth_two_eyes/`, `plane_ears/`, `two_cubes/` | The three.js Shorts (DECISIONS #71, #72): depth from two eyes, ears on a plane, the two-cube calendar (`two_cubes` is published, the other two wait for review) |
| `tests/` | Offline tests of the tools (no network, no paid calls) |
| `episodes.json` | Episode index, generated by `tools/episodes.py`; the place to read counts, lengths and status |
| `plan_board.json` | The tracker's plan (DECISIONS #37): the 46 picked topics and new ideas, priority, target week, next step, notes, release order. Edited from the tracker page (`python tools/tracker.py`, http://127.0.0.1:8790); stages are not stored, they are read from the files on every load |
| `views_log.json` | The early hand counts (5-6 Dec), read by the analytics page; no longer written. View counts now live in `analytics/snapshots/` (`tools/analytics_report.py collect`, all four platforms), which the tracker shows with the snapshot's date (DECISIONS #52, #56) |
| `PROCESS_NOTES.md` | What the pilot taught about the process: where the time went, improvements by payoff, the Gemini review |
| `bakeoff/` | Frozen: the pilot rendered in Remotion and in HyperFrames for the framework choice (Q7, decided: Remotion) |
| `voice_test/` | The two voice test pages (Q8) |
| `assets/fonts/` | Noto Sans Armenian + its licence |

## Later (parked, 2026-11-25)

- Music: not decided. Candidates auditioned 2026-11-27 (StreamBeats, HoliznaCC0 CC0; ranking and licence notes in
  `../_knowledge/short_videos/music_research_2026-11-27.md`), waiting for Hayk's pick; only YouTube's own Audio Library guarantees no Content ID claim.
  Whatever is chosen must be claim-free (own, licensed, or none): YouTube blocks worldwide any Short over 1 minute
  that gets a Content ID claim (publishing research 2026-11-27), and most of our Shorts run 1:40-2:50.
- AI-disclosure tick: settled, no AI label (DECISIONS #68).
