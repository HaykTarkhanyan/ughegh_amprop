# Brief: one Power of Habit chapter -> one webinar deck

Written 2026-10-27 for the agents building the Power of Habit decks in parallel, one agent per deck. It is also the spec for any later deck. Webinar 1 (`slides/webinar01/`) is the model for look, tone and quality: its opening, the whole prologue and chapter 1's section II are written and were checked frame by frame (DECISIONS.md #17).

| Deck | Content | Book file(s) in `02_power_of_habit/` | Title line for `\pohtitle` |
|---|---|---|---|
| `webinar01` | finish it: chapter 1 sections I, III, IV, wrap-up, appendix, NOTES.md | `01_the_habit_loop.md` | (exists) |
| `webinar02` | chapter 2 | `02_the_craving_brain.md` | Գլուխ 2. Տենչացող ուղեղը |
| `webinar03` | chapter 3 | `03_the_golden_rule_of_habit_change.md` | Գլուխ 3. Փոփոխության ոսկե կանոնը |
| `webinar04` | chapter 4 | `04_keystone_habits.md` | Գլուխ 4. Առանցքային սովորություններ |
| `webinar05` | chapter 5 | `05_starbucks_and_the_habit_of_success.md` | Գլուխ 5. Starbucks-ը և հաջողության սովորությունը |
| `webinar06` | chapter 6 | `06_the_power_of_a_crisis.md` | Գլուխ 6. Ճգնաժամի ուժը |
| `webinar07` | chapter 7 | `07_how_target_knows_what_you_want.md` | Գլուխ 7. Ինչպե՞ս է Target-ը գուշակում քո ուզածը |
| `webinar08` | chapter 8 | `08_saddleback_church_and_the_montgomery_bus_boycott.md` | Գլուխ 8. Եկեղեցին ու ավտոբուսների բոյկոտը |
| `webinar09` | chapter 9 + afterword + appendix (the 4-step guide is the practical finale) | `09_the_neurology_of_free_will.md`, `10_afterword.md`, `11_appendix.md` | Գլուխ 9. Ազատ կամքի նյարդաբանությունը |

Use these Armenian chapter titles everywhere (series frame, teasers, plan), so the nine decks agree. The parts of the book: Մաս 1. Անհատները (ch. 1-3), Մաս 2. Կազմակերպությունները (ch. 4-7), Մաս 3. Հասարակությունները (ch. 8-9).

## 1. Read first, in this order
1. Your chapter's Markdown file, all of it, including `## Footnotes` (the author's asides, `[^fnN]`) and `## Notes` (the book's sources, `[^N]`, each starting with the quoted phrase it belongs to). Figures from the book are PNGs in `02_power_of_habit/figures/`, referenced where they appear.
2. `CONVENTIONS.md` (repo root): the "Power of Habit slides" section and the Armenian rules under "Webinar material". `DECISIONS.md` entry #17.
3. `slides/common/preamble.tex`: every macro, box and style you can use is defined there.
4. Webinar 1 in full: `slides/webinar01/webinar01.tex` and `parts/00_opening.tex`, `parts/01_prologue.tex`, `parts/02_habit_loop.tex`. Look at its build: `uv run 01_idiot_brain/slides/common/non_essential/frame_sheets.py webinar01 --slides 02_power_of_habit/slides` writes contact sheets to `slides/webinar01/build/sheets/`.
5. The Idiot Brain decks' speaker notes, for the NOTES.md format: `01_idiot_brain/slides/webinar01/NOTES.md`.
6. `_learnings/` (repo root): `2026-10-14-2240_beamer_frame_body_gotchas.md`, `2026-10-19-2300_pgfplots_tick_data_drops_labels.md`, `2026-10-21-0355_grep_overfull_vbox_returns_zero.md`, `2026-10-21-0500_beamer_brace_line_becomes_hidden_subtitle.md`, `2026-10-21-0510_visible_on_did_not_hide_emoji.md`, `2026-10-23-1436_grep_i_armenian_crashes.md`.

## 2. The look (DECISIONS.md #17): the habit loop is the visual system
- **Red, blue and orange mean cue, routine and reward, nothing else.** Use `cuebox` / `routinebox` / `rewardbox`, the colours `cue` / `routine` / `reward` and `\habitloop` (or `\habitloop*`, revealed one part per slide) only for content that really is that part of a loop. Every other box (`card`, `poll`, `chatbox`, `tryit`, `scienceupdate`, `bookquote`), chart, arrow and picture is ink and neutrals (`ink`, `mist`, `softgray`, `cardwhite`).
- Put `\loopstep{cue}` (or `routine`, `reward`) before frames that are about one part of a loop, so the corner icon and the title bar light up, and `\loopstep{none}` after them. Most frames are `none`.
- Draw the chapter's own loops with `\habitloop` (the Pepsodent loop, Febreze, the AA swap, the LATTE routine...): this is the series' signature, use it wherever the book describes a loop.
- Mascot: the lab rat, `\mascot[<width>]{<mood>}`, moods `happy, thinking, surprised, determined, craving, sad, scared, sleepy, confused, angry`.
- Emoji: only names in `slides/common/build_art.py` (`EMOJI`, 170 names; an unknown name stops the build). If you want one that is missing, use the nearest existing one and list the wanted one in your report.
- Charts: bars with the value on each bar, never pies. Prefer one or two series. A chart whose series are not cue/routine/reward uses ink and grays, not the flag colours (the flag colours carry the loop meaning in these decks; Hayk has not confirmed this yet, so say in your report if you drew any chart with 3+ series).
- Pictures: redraw the book's figures in TikZ with Armenian labels where they matter (as webinar 1 did with the maze and the activity graphs); a book figure may be shown as an image (`\includegraphics{pNNN_K.png}`, already on the graphics path) if its English labels are unimportant. Real photos from Wikimedia Commons are welcome where they help; put them in your `images/`.

## 3. Content rules
- **Audience:** bachelor students. Explain the science properly; give the English/scientific term in brackets the first time (`տենչանք (craving)`, `բազալ գանգլիաներ (basal ganglia)`).
- **Language:** everything students see, and NOTES.md, is Eastern Armenian that reads as written by a native speaker, not translated. Address the audience as «դու». Armenian punctuation: «» quotes, ։ full stop, ՝ ՞ ՛ on the word; the question mark on the stressed vowel, and on «ու» it goes on the «ո» (ինչո՞ւ, never ինչու՞). No em or en dashes anywhere. Imperial units get metric in brackets (60 ֆունտ (մոտ 27 կգ)); dollars stay dollars.
- **Length:** no target. Cover **every section** of your chapter, in the book's order, with what it needs; do not pad and do not cut sections. Webinar 1's density (one idea per frame, step-by-step reveals) is the guide.
- **Book only:** no new topics or studies beyond the chapter. Allowed exceptions: (a) where the book (2012) is wrong or outdated, say so in a `scienceupdate` box and list it in the appendix corrections table; (b) a number not in the book gets a `\source{...}` line and an appendix entry. Check doubtful claims with a web search before calling them wrong and cite a real source; if unsure, keep the book's claim and say so in your report rather than inventing a correction. Example of the tone: webinar 1's brain-scan frame notes that the book itself says Lisa Allen's study was unpublished.
- **Fun:** keep Duhigg's stories and their turns (the pen instead of the cigarette, the air-conditioned desert trek); they are the point of the book. **3-5 memes** per deck, Armenian sticker captions, never explained on the slide, from your list below (download from imgflip, `https://i.imgflip.com/<id>.jpg`, into `memes/`; find the id by searching). **Never** a meme or a joke next to suicide, overdose, violence, illness, the King's Cross fire, the hospital error or the killing in chapter 9; write those frames plainly and kindly.
- **Interaction:** 6-9 moments spread across the talk (`poll`, `chatbox`, `tryit`), as in webinar 1 (guess-before-reveal polls work well: Kufa's "what did the major ask for").

| Deck | Meme templates (use 3-5 of yours only) |
|---|---|
| webinar01 | Expanding Brain, Roll Safe Think About It, Surprised Pikachu |
| webinar02 | Two Buttons, Gru's Plan, Monkey Puppet |
| webinar03 | Change My Mind, Hide the Pain Harold, Left Exit 12 Off Ramp |
| webinar04 | Waiting Skeleton, Trade Offer, Anakin Padme 4 Panel |
| webinar05 | Batman Slapping Robin, UNO Draw 25 Cards, One Does Not Simply |
| webinar06 | Disaster Girl, Mocking Spongebob, Bernie I Am Once Again Asking |
| webinar07 | Spider-Man Pointing at Spider-Man, Panik Kalm Panik, Buff Doge vs. Cheems |
| webinar08 | Always Has Been, Sad Pablo Escobar, Running Away Balloon |
| webinar09 | Squidward Window, Epic Handshake, Clown Applying Makeup |

## 4. Deck structure
- `webinarNN.tex`: copy webinar01.tex (header comment adapted: content, build command), `\title[Վեբինար \#N]{Սովորության ուժը}`, `\input{parts/...}` lines. Deck-only macros and TikZ styles go here, after `\input{../common/preamble.tex}`.
- `parts/00_opening.tex`: `\pohtitle{N}{<title line from the table>}{<3-4 \chip{emoji}{word} chips, two rows>}{<mood>}`; the Telegram frame (`\begin{frame}{Telegram խումբն ու GitHub-ը}\telegramframebody\end{frame}`, numbered as in webinar 1); a hook frame with audience interaction; a short "book and series" frame (copy webinar 1's frame 4 and move the pin to your chapter; one line on what the previous webinars covered, for newcomers); today's plan.
- One part file per book section (`parts/01_<slug>.tex`, `02_...`; the chapters number their sections I., II., ...). Start the chapter with `\partopener{Գլուխ N}{<short title>}{<subtitle: the book's chapter subtitle in Armenian>}{<mood>}` and each section with `\topicopener{<emoji>}{<short name>}{<what the section is about, a short title>}{<one line>}{<mood>}`; `\topic{<emoji>}{<name>}` sets the footer pill without an opener frame.
- A `\breakframe{5}` near the middle if the deck is long (more than ~50 frames).
- Wrap-up part: "today's ideas" (4-5), "try at home", a teaser for the next webinar's chapter (read that chapter's opening section to make it concrete), then `\questionsframe`. Webinar 9 ends with the afterword's line and a short goodbye to the series before `\questionsframe`.
- `parts/NN_appendix.tex` after the Questions frame: corrections to the book (a table: claim / what we know now / source), what we added beyond the book, and the main sources from your chapter's Notes.
- `NOTES.md` in Armenian, in the Idiot Brain webinar 1 notes' format: header, timing table by section (estimate honestly from the frame count), frames to skip if short on time, interactive frames, meme frames, then notes per frame number and title (what to say, what each click reveals, the book's stories in more detail than the slide).
- Webinar 1's agent: insert section I (Eugene Pauly) where `parts/02_habit_loop.tex` says `% --- section I (Eugene Pauly): to write ---` (or as its own part file before it), write sections III and IV after the "Գտիր քո օղակը" frame, then `parts/03_wrapup.tex` (teaser: chapter 2) and `parts/04_appendix.tex`, and NOTES.md for the whole deck. **Do not rewrite the existing frames**: Hayk is reviewing them; fix one only if it breaks, and say so.

## 5. Building, checking, and not freezing the laptop
- Build only with `python 01_idiot_brain/slides/common/build_deck.py webinarNN --slides 02_power_of_habit/slides` (one pass; `--parts 01,02` for part files only, `--passes 2` after adding frames with `remember picture`: title, openers, break, Questions, `\source`). It queues every LuaLaTeX run on the machine behind two slots, so nine agents never load all cores. Start it in the background, then wait for it in the foreground with `... --wait` (timeout 600000): exit 0 = clean, 1 = problems (printed), 3 = still queued or running, call `--wait` again. Blocking on `--wait` is fine for you: you are a background agent.
- **Never** run `lualatex` or `latexmk` yourself, never `--full`, never `build_art.py` or `build_banner.py`, and no other CPU-heavy work (no image batch jobs beyond the frame sheets). Use `--parts` while iterating; the final build is one `--passes 2` of the whole deck.
- The build script's summary counts overfull vbox and missing glyphs; your deck is done when it reports `OK`: 0 errors, 0 overfull vbox, 0 missing chars. Then look at **every frame** with `uv run 01_idiot_brain/slides/common/non_essential/frame_sheets.py webinarNN --slides 02_power_of_habit/slides` (TikZ drawn past the edge does not show in the log) and fix what looks cramped, overlapping or cut.
- Search Armenian text with `rg`, never `grep -i` (it crashes on Armenian in Git Bash).
- Gotchas found while building webinar 1: a TikZ style must not be called `step` (TikZ's grid key); a macro inside a TikZ option list is not split into `key=value` (use a style); Mardoto has no italic and may lack symbols like `≠` or `→` (write `$\rightarrow$`; a missing glyph stops the build); a line right after `\begin{frame}{Title}` must not start with `{`; `visible on=<n->` hides emoji and the mascot but not a plain `\includegraphics` (use `\onslide`); long Armenian words do not hyphenate, so give narrow boxes enough width.

## 6. Shared files are frozen; your folder is yours
- Write only inside your deck folder `02_power_of_habit/slides/webinarNN/`. Read anything.
- Do not edit `slides/common/` (preamble, art, fonts, scripts), other decks, `CONVENTIONS.md`, `DECISIONS.md`, `DEFERRED_TODO.md` or `_learnings/`. If you find a preamble bug, work around it in your `webinarNN.tex` and report it.
- Do not commit or push.

## 7. Your final report (your last message)
- The deck path, frame and page count, and the final build summary line.
- Judgment calls Hayk should check, most important first: wording choices, anything sensitive and how you handled it, numbers you could not verify.
- Corrections to the book you made, each with its source; additions beyond the book.
- Emoji or mascot moods you wanted but did not have; any preamble problem you worked around; any chart with 3+ series.
