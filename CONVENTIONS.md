# Conventions

Recurring choices, written down once they have been made twice.

## Book texts
- One folder per book (`01_idiot_brain/`, `02_power_of_habit/`; numbered on 2026-10-27, DECISIONS.md #15), one Markdown file per chapter, `NN_<slug>.md`, flat next to the PDF; front sections get `00`, back sections the numbers after the last chapter. Source notes are linked into the text as `[^N]` under `## Notes` (DECISIONS.md #1, #14).
- The script that made a book's chapter files is kept in that book's `archive/` (it is not needed again unless the texts are redone).

## Webinar material (Armenian)
- Everything students see is in Armenian: banner, slides, post text. Speaker notes too (`slides/<deck>/NOTES.md`).
- Armenian punctuation: «» for quotes, ։ (U+0589) for a full stop, ՝ ՞ ՛ ՜ placed on the word. Use "." for the միջակետ before a list: Mardoto has no U+2024.
- No em or en dashes in Armenian text either; use ՝, a comma or a full stop.
- Look: the banner palette (plum `#4A2340` text on cream `#FFF6EC`, pastel accents: pink, peach, lavender, mint, butter), Mardoto for text, Glazz for big titles (Armenian letters only), Twemoji 15.1.0 icons, the pink brain mascot (`banner/mascot.svg`). Charts with 3+ series use the Armenian flag colours.
- Fonts come from fonter.am and live in `01_idiot_brain/banner/assets/fonts/`; the slides load them from there.
- A glyph missing from a font is an error, never a silent blank (`\tracinglostchars=3` in the slides, `Metrics.check` in the banner script).

## Slides (Beamer + LuaLaTeX)
- One folder per webinar: `slides/webinarNN/webinarNN.tex` + `parts/` + `figures/` + `images/` + `memes/` + `NOTES.md`; build output goes to `build/` (gitignored). Webinar 1 = intro + chapter 1; from webinar 2 on, chapter N = webinar N (spec: `slides/DECK_BRIEF.md`; split on 2026-10-23, DECISIONS.md #10).
- Build with `python 01_idiot_brain/slides/common/build_deck.py <deck>` (one pass; `--parts`, `--passes 2`, `--full`, `--wait`), never with `lualatex` directly: it queues every build, at most two at once, so parallel work cannot load all four cores with LuaLaTeX runs. Count problems with its report or `grep -F 'Overfull \vbox'`: in Git Bash, regex forms of that pattern return 0 even when the log has matches. Search Armenian text with `rg`, never `grep -i`: Git Bash's grep crashes on it and prints nothing. Check the result with `slides/common/non_essential/frame_sheets.py`.
- Finished PDFs: after a deck's final `--full` build, copy `build/webinarNN.pdf` to `slides/pdf/idiot_brain_webinarN_chN.pdf` (committed) and to the Desktop under the same name; check both with `cmp`.
- Banners: `uv run 01_idiot_brain/banner/build_banner.py --webinar N` (one `WEBINARS` entry per webinar: at most 4 chips that make sense without the slides, the deck's popup line, 6 + 3 loose emoji); post text in `banner/post_text_webinarNN.md`, every bullet taken from a frame of that deck. When a date is set, fill `date`/`time` in the entry and the blanks in the post, then rebuild.
- Armenian punctuation on slides and in notes: the question mark ՞ sits on the stressed vowel, and on «ու» it goes on the «ո» (ինչո՞ւ, հիշո՞ւմ, դո՞ւ, never ինչու՞); with a final article it goes on the stem (վարկա՞ծը, անո՞ւնը). Quotes inside «» are „ “ (Mardoto has them). The 2026-10-26 review found 58 «ու՞» across the eight decks and notes.
- Title slide: webinar 1 shows its banner image; from webinar 2 on, `\webinartitle` draws the banner's layout in TikZ.
- All styling lives in `slides/common/preamble.tex`. Decks only hold content.
- Icons and mascot moods: `\emoji{name}`, `\bigemoji[size]{name}`, `\mascot[width]{mood}`. To add one, add it to `slides/common/build_art.py` and rerun it.
- Mardoto has no italic: use `\emph` (medium weight) or `\textbf`, never `\textit`.
- Parameterised TikZ styles (with `#1`) go in the preamble, not in a frame body (`_learnings/2026-10-14-2240_beamer_frame_body_gotchas.md`).
- Numbers that are not in the book get a `\source{...}` line and an entry in the deck's NOTES.md list of differences from the book, and in the deck's appendix ("Հավելված") after the Questions frame.
- Audience: bachelor students. Key terms get the English/scientific term in brackets the first time (`նշաձև մարմին (amygdala)`).
- Memes: template images in `slides/<deck>/memes/`, captions as Armenian stickers with `\begin{meme}...\memecap{x}{y}{text}...\end{meme}`; a handful per deck, never explained on the slide.
- A line right after `\begin{frame}{Title}` must not start with `{` (Beamer swallows it as a hidden subtitle): write `\relax{\small ...}`.
- `visible on=<n->` hides emoji and mascots (since 2026-10-21) but not a plain `\includegraphics`; for photos and memes use `\onslide` outside TikZ.
- Check a frame for cut-off content on its last overlay: `Overfull \vbox` in the log catches text, but not TikZ overlays drawn past the edge.

## Shorts review pages (03_shorts)

- A draft's review page (`tools/non_essential/review_draft.py`) embeds the full-quality render itself, not a shrunk
  preview. The global "standalone HTML under ~10 MB" rule does not apply to these pages (Hayk, 2026-12-04: "that 10 mb
  rule is not applicable here"); a 1-min Short gives a ~40 MB page, the 5-min long video ~170 MB.
- Review pages also carry the script beside the video, one row per beat with its start time (click it to jump the
  video there), and a "General comments" line on top (Hayk, 2026-12-05: "in this review pages pls show the transctip as
  well so i can comment on it", "pls also add a location for generatl coment").

## Shorts scripts and screens (03_shorts)

- "How are the videos doing?" is answered with `tools/analytics_report.py` (collect, then report) and its page,
  following PUBLISHING.md "Analytics"; never with numbers typed into the reply alone.
- A study named in a script is called «հետազոտություն» (not «դասընթաց» or the like), and its source is on screen: the
  beat's `screen_small`, drawn by `SourceLine` (`render/src/series/kit.tsx`). Hayk on bayes_test, 2026-12-05: "if its a
  study say hetazotutun and cite on the screen (lets make this a convecntion)".
- Every number the narrator says that comes from a calculation is on screen with its calculation (`1000 − 10 = 990`,
  `990 × 1% ≈ 10`), and a rounded number is said as rounded («մոտ տասը») (Hayk on bayes_test, 2026-12-05).
- Fact-check points a video keeps as they are (not re-voiced) can go into its description as short Armenian notes:
  `notes` in `<short>/publish.json`, shown under «Ճշգրտումներ՝» on every platform (Hayk, 2026-12-06: "regarding
  factual claims that didn't go into the video u can put some in the descriptions"). Only the points worth a
  viewer's time; the per-finding pages `<short>/FACTCHECK_FIXES.md` list them.
- New-style Shorts: the paper look and `CaptionsV2` (DECISIONS.md #38), `{"layout": "portrait_v2"}` in `episode.json`,
  shared pieces from `kit.tsx`; drawings fill the frame between the title (y ~290) and the captions (y 1210).
