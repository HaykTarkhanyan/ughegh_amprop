# Deferred

Topics cut from current work so they do not get lost. Newest at the top.

## One canvas for a whole studio Short (found 2026-12-24)

Every shot of a studio Short mounts its own `Studio`, so at every cut the browser makes a new WebGL canvas and compiles all shaders again. `LondonBombs3D.tsx` keeps one canvas for the
whole Short (`Stage`, `openShot`) and its first picture after a cut takes 0.2 to 5 s instead of 1.3 to 11 s (table in the agent's report, session log of 2026-12-24-0133). Also there: `handShape`, hand shapes with far
less script (the kit needs 2-3 s for every new pose and side). With 40 to 50 cuts a Short this may save several minutes a draft and more in a final. To do: move both into the kit, check with `kit_check.py`
(needs a new baseline since the finish, DECISIONS #82) and time one draft before and after.

## Shorts scripts suggested on 2026-12-22, not picked yet (Aik said yes to the first three only, DECISIONS #74)
- `final.py`: the cloud final in one command (create the render box, upload, render, check MD5 and sound, delete the VM, report the
  cost). By hand today, from `render/README.md`; 110 gcloud calls in seven December sessions.
- `check_word.py`: does a clip say the script's word or the one the transcription heard? Scores both with the MMS aligner.
  Written from scratch on 20 Dec (`word_score.py`) and again on 21 Dec (`score_variants.py`); method in
  `_learnings/2026-12-20-2145_transcription_check_misheard_a_correct_year.md`.
- Retention per beat: the YouTube Analytics API gives 100 points per video (`elapsedVideoTimeRatio`, `audienceWatchRatio`), which
  the timeline maps to beats. Needs one more permission; ask for it at the next `publish.py auth youtube`, which is due before the
  next upload anyway (check the exact scope name first).

## The VM image for the render box, skipped for now (Hayk, Q11, 2026-12-12)
- A Debian 12 image with cairo, pango, ffmpeg and the pinned manim venv would save about 60 s of the box's ~98 s setup
  per final (measured on rbox-am-1212: ready 1 min 38 s after creation). Skipped: about a minute per final, and an image
  to keep in step with `manim/uv.lock`. Ask again if box setup becomes a large share (many finals in a row, or longer
  setup).
- All-Manim itself (Q7's test) is done and measured: DECISIONS #64 (179 s on the box against 84 + 359 s). The next
  Short is drawn all-Manim from the start; if its look or speed disappoints, `SHORTS_ALL_MANIM=0` plus `register.py`
  brings back the Remotion route for it.

## Louder sound effects, ask again later (Hayk, 2026-12-11: "the sound effect sound is okay i think, we can keep this volume but ask me again later as well i may change my mind")
- Update 2026-12-11: after v3 Hayk asked for "50% quieter", so spicy_food is back at the shared default (SFX_BOOST 1.0). It
  played every cue at twice the shared gain of `render/src/series/sfx.tsx` (+6 dB, per cue in the scene) in v2 and v3. Ask
  Hayk again, after he has heard it in the final, whether to keep it and whether it becomes the default for all Shorts
  (question SF6 of the spicy_food plan).

## Gemini checks in the Shorts pipeline, parked 2026-12-11 (Hayk: "ask me about gemini step later, ill decide on it later")
- Ask Hayk whether the two paid Gemini checks stay in the pipeline, and if so when they run: the first-viewer review
  (`tools/gemini_review.py`, about $0.02 a draft, README step 6) and the transcription check
  (`tools/non_essential/transcribe_check.py`, about $0.008 per run of all clips). On spicy_food (10 Dec) a session ran
  them without being asked (5 transcription runs, 2 reviews, about $0.08) and Hayk asked when he had asked for them.
- Until he decides: run neither without asking him first.

## Shorts setup pass, 2026-12-10: left open (DECISIONS #57)
- Dark background presets (chalkboard, blueprint, night): need a second palette for every drawing (INK turns light,
  PANEL dark, text on the yellow highlighter must stay dark) and a caption look picked per Short in `ManimShort.tsx`
  (CaptionsV2 draws dark ink). Waiting for Hayk's answer.
- The older scenes keep their own copies of `pill`, `hilite`, `source`, `pop`, `tag` (13, 8, 6, 6, 5 copies): left as
  they are because the videos are published; new scenes use brain_kit.py and props.py.
- `SHORTS_UNTIL` stills of kids_tv take 80-200 s (noise_cancelling about 15 s): every earlier beat is built and its
  people updated. Worth a profile if partial renders of people-heavy scenes get slow in daily work.
- Check one uploaded Short on a textured or gradient preset at full size on YouTube for compression blotches.

## Shorts and analytics, 2026-12-09: left open
- Manim freeze check (learning 2026-12-09-1956): fear_two_roads, hypnic_jerk, mem_crash_word, mem_fair_share and
  sleep_paralysis swap in new submobjects inside updaters, the pattern that froze noise_cancelling's minibus. Their
  previews show holds of 2.5-3.8 s (freezedetect); check whether something should move there, and switch to `become()`
  (`sync_parts` in scenes/noise_cancelling.py) where it should.
- kids_tv wording, asked but not answered: U-gg (how «Քոքոմելոն» and «Սեզամ Սթրիթ» are spelled and spoken),
  «ինքնատիրապետում», «կպչել»; Claude's own «շեղելու ուշադրությունը» in the control beat. The video is published, so
  this matters for later Shorts that use the same words.
- kids_tv small visuals seen but not fixed: the balance's left pan crosses its rope; the parent reads as sitting only
  just; the TV creature's wink at the end is tiny. The Gemini first-viewer review (`gemini_review.py`) was not run.
- Analytics: Instagram reach and total watch time are offered by the API but not stored; YouTube watch time and
  retention need the `yt-analytics.readonly` scope (one re-consent); Facebook watch time needs `read_insights`.
- GCP bucket `gs://ughegh-render-313180` holds code archives, `public/` narrations and the kids_tv outputs (about
  60 MB): delete it, after the bucket-side check, before the trial credit ends on 19 Feb 2027.
- Global CLAUDE.md: Claude suggested a line "in Playwright, never submit a form that puts a token or secret in the
  URL; the tool output prints every URL" (learning 2026-12-09-0810); Hayk did not answer.

## Idiot Brain chapter 3 Short ideas not scripted (2026-12-08, DECISIONS.md #49)
- Why a phobia does not fade on its own: Pavlov's extinction vs the panic that "proves" the danger and avoidance that hides the evidence; what helps (step-by-step exposure with a specialist) is outside the book. Review to read: Zlomke and Davis 2008 (80-90% improve after one-session treatment, from a secondary source).
- One bad comment beats ten good ones (book section 4): needs one clean experiment first; the book's hormone timing is shaky.
- The uncanny valley (book footnote): Mathur and Reichling 2016, 80 real robot faces, liking drops just before fully human.

## Idiot Brain webinar 2 review (2026-11-12): left open
- Rebuild the committed PDFs of webinars 1 and 4-8 (Hayk: later; webinar 3 was rebuilt on 2026-11-12 with its round of changes). Their Telegram frame still says `02_idiot_brain/slides/pdf`: the PDFs were built on 2026-10-26, the folder was renamed on 2026-10-27. The sources are already right, so it is `python 01_idiot_brain/slides/common/build_deck.py webinarNN --full` per deck, then copy `build/webinarNN.pdf` to `slides/pdf/idiot_brain_webinarN_chN.pdf` (~15-20 min in all, the queue runs 2 builds at a time). Webinar 2 was rebuilt on 2026-11-12.
- Webinar 2's Desktop banners still say Friday 30 October; the deck's title banner has had no date since 2026-11-12 (Hayk: "remove date"). The post text (`banner/post_text_webinar02.md`) says Friday 27 November since 2026-11-27, the day the webinar actually runs (18:30 Yerevan).
- Webinar 2 has one meme (Drake, frame 23) and none in the second half; the deck brief asks for 3-5.
- Carry the 2026-11-12 webinar 2 rules over to webinars 4-8 when each is next (CONVENTIONS.md): the Armenian lint, the break frame becomes a questions pause and the plan frames drop the break, no chat prompt on the hook, each frame says its point on the slide, transition frames where topics jump, 509 for arbitrary numbers. Webinar 3 done on 2026-11-12.
- Chapter 2 material the deck skips, if webinar 2 is ever lengthened (DECISIONS.md #10 kept it at ~55 min): the soup study in the H.M. biscuits footnote, Patient X's autobiography and the Facebook joke, the translator example, childhood amnesia, counterfactual thinking, the 2013 creativity study.

## Power of Habit decks (built 2026-10-27 by nine agents, DECISIONS.md #18): left open
- Hayk's calls: chart colours (flag colours vs. ink and grays, the agents used ink and grays); webinar 6 frame 29 Disaster Girl (a burning house ~15 frames before the King's Cross fire); webinar 8 frame 33 Always Has Been (a gun, two frames before the Freedom Summer killings); webinar 9 runs ~110-115 min (split in two, or use the skip list); a helpline line on webinar 3 frame 78 (Jamie Dungy's suicide; Idiot Brain decided "book only", DECISIONS.md #9).
- Preamble gaps the agents worked around in their own `webinarNN.tex`, to fold into `slides/common/preamble.tex` once the decks are reviewed: the appendix tables' `L{}` column type; `\partopener`'s 8.6 cm title box is too narrow at 32 pt for long titles (webinar 4 passes 27 pt, webinar 9 shortened the title); `\habitloop` has no slot for the craving in the middle of the book's loops (webinars 2, 4, 5 each made a local copy); `bookquote`'s header «Դուհիգը գրում է» is wrong for other people's quotes (webinars 2, 5 made a `quotecard`); `\topicopener` adds «» itself (webinar 3 doubled them once); webinar 2 still has its own `\questionsframe` (the shared one is fixed since 05:38).
- `_learnings/` candidates the agents reported: in the Bash tool, heredocs and `sed` mangle TeX backslashes (`\a` became a bell character, `\\circ` a tab), and an inline `python -c` turned `\r` of `\relax` into a carriage return: write TeX with the Edit or Write tool; Python `write_text` on Windows writes CRLF; `\uncover` / `\onslide` at the start of a `p{}` table cell adds a blank line (prefix `\leavevmode`); a TikZ style named `cap` clashes with TikZ's key, like `step`; a card's default `fontupper=\small` overrides an outer `\scriptsize`; the subagents share one scratchpad folder (prefix throwaway files with the deck name).
- Emoji the agents wanted (none in `build_art.py` yet): rocket, airplane, satellite, dog, horse, fish, apple, pizza, popcorn, spray bottle, chair, door, iceberg, guitar, microphone, suitcase, bridge, courthouse, footprints, lawnmower, popsicle, diaper, egg, nuts.

## Slide review 2026-10-26: findings not fixed (cosmetic or Hayk's call)
Two reviewer agents looked at every frame of all eight decks; the confirmed layout, wording, spelling and fact fixes went in the same day. Left open (frame = footer number):
- Hayk's call: webinar 4 frame 14 myth verdict «ՓԱՍՏ» for «միջին IQ-ն միշտ 100 է» (reviewer suggests «ՄԱՍԱՄԲ»); webinar 8 help line (reviewer raised it again; Hayk decided "book only" on 2026-10-21, DECISIONS.md #9); webinar 1 banner still shows the «հիշողություն» chip (webinar 1 is already presented).
- pgfplots tick and value numbers render in the serif math font next to Mardoto labels: webinar 1 frames 44, 48; webinar 4 frames 26, 32, 51, 75 (webinar 2 frame 42, now 43, fixed 2026-11-12). Webinar 3 frame 59 already fixes it (`assume math mode=true` plus a sans font); copy that.
- Small handwritten bubbles are hard to read at screen-share size: webinar 1 frames 20, 26, 52; webinar 4 frame 26 (also one-word orphans in its chart title and footnote).
- ~~Webinar 2 chapter opener: «ՀԻՇՈՂՈՒԹՅՈՒՆ» touches the mascot circle~~ Done 2026-11-12 in webinar 2 only (title passed at 33 pt through `\texorpdfstring`); a size cap inside `\partopener` is still open for other decks.
- Webinar 5: frame 85 red HUD label covers the BARO/RA readouts; frame 38 closing sentence touches the box shadows; frame 93 appendix B joins two items in one bullet.
- Webinar 6 frame 27: in the iceberg, the 🔮 emoji sits on the line above its word.
- Appendix letters: webinar 8 frames 95-96 and webinar 7 frames 99-100 use a new letter and "(1/2)" together; webinar 6 keeps one letter.
- Chapter 1 is «Մարմին» in the book-list frames of webinars 5-6 and «Մարմնի կառավարում» in 7-8.

## Chapter decks, webinars 2-7 (parked 2026-10-21, all six built and reviewed; since 2026-10-23 they are webinars 3-8, and the numbers below are the old ones)
- Emoji the agents wanted but did not have (they used substitutes): tomato, elephant, pig, football, wolf, chicken, moose, older woman, elevator, parachute, skier, tooth, bank, wrench. Adding them to `build_art.py` only helps if the frames are then edited to use them.
- Webinar 3 has a local `\showon{3-}{...}` macro (hide anything inside TikZ until a slide); move it to the preamble if another deck needs it, since `visible on` still does not hide plain `\includegraphics`.
- "Questions" frame: webinars 3 and 7 use «դու» (Գրիր/միացրու), webinar 1 used plural (Գրեք). Pick one for the series.
- Webinar 7 frame 90 (whole series on one page) was written from section headings: check its one-liners against webinars 3-6.
- Each agent's "judgment calls" list is in its final report (summarised in `_work_sessions/2026-10-21-0300_chapter_decks_launch.toml`); Hayk to go through them before each webinar.
- Ask Hayk before any student-review subagent, one deck at a time.

## Webinar 1 cosmetics (parked 2026-10-21; overflow fixed, these are small; frame numbers updated after the 2026-10-23 split)
- Webinar 1 frame 39 (body clock): the "Մարմնի ջերմաստիճան (36-37 °C)" label crosses the dotted night line.
- ~~Webinar 2 frame 13 (neuron): the "action potential" and "նեյրոն" labels are crossed by dendrite lines.~~ Done 2026-11-12.
- 16 small "Overfull \hbox" warnings remain (largest: hypnogram 10 pt, the Memory part title in Glazz 14 pt); checked by eye, nothing visibly cut.
- Ask Hayk whether webinars 2-7 should get banners (needs dates; `build_banner.py` is webinar 1 only).

## Webinar 1 deck (parked 2026-10-14, first draft built)
- Polish pass over all 80 frames: the draft build reported content running past the bottom edge on ~20 frames, and some figures are cramped. Contact sheets of the last overlay per frame can be made from `build/webinar01.nav` (the scratch script used for that was not committed).
- Run the full 3-pass build (`latexmk`), not just the one-pass draft, and check the absolute-position frames (title, openers, break, questions).
- Ask Hayk before running the deck "student review" (one Sonnet subagent reading the rendered slides as a first-time student).
- Hayk to add: a self-introduction (frame 1 has none), and webinar 2's date and chapters on frame 79.
- Rehearse against the timing table in `slides/webinar01/NOTES.md`; drop frames 11, 25, 41, 57, 62, 69, 79 first if it runs long.
- ~~Decide whether the final PDF gets committed~~ Done 2026-10-23: finished PDFs are committed in `slides/pdf/` (DECISIONS.md #11).

## Builds
- Test whether a Windows Defender exclusion for `C:\texlive` speeds up LaTeX (Hayk's call; see `_learnings/2026-10-14-2241_lualatex_is_slow_here.md`).

## Banner
- Option B: an AI-generated background layer. If an image API key is used, it goes in `.env` (gitignored), never in chat.

- **A test that fails now and then (seen 31 December 2026, 2 of 5 runs):** `03_shorts/tests/test_tracker.py`, `test_request_guards`: `ConnectionAbortedError` (WinError 10053). The tracker answers 403 without reading the POST body and closes, so Windows sometimes cuts the connection before the client has read the answer. Fix: read the body before refusing.
