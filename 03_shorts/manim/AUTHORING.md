# Writing a Manim Short: brief, house style, checklist

For anyone (person or agent) drawing a Short's picture in Manim (DECISIONS #42, #44). Read `README.md` (setup, loop)
first, then a recent finished scene: `scenes/noise_cancelling.py` (waves, a cut-away diagram, KitScene cuts) or
`scenes/kids_tv.py` (people, a living room, many cuts); `scenes/simpson.py` and `scenes/waiting.py` were the first two.
Start a new scene with `uv run python new_scene.py <short>`: it writes the file with the words on screen, the class,
`BEATS` and one method per beat (text, storyboard and words in its docstring), each a storyboard card at first, so the
scaffold renders as a timed animatic and the beats are replaced one by one. Hayk wants these to look **really nice**: motion that explains, not decoration; no lazy slides of text.

## What the scene is

- One class per Short in `scenes/<short>.py`, subclass of `ShortScene` with `SHORT = "<short>"`, one method per beat
  named exactly like the beat keys in `<short>/beats.hy.json`, `BEATS = [...]` in order, and
  `def construct(self): self.run_beats(self.BEATS)`.
- The voice, the timeline and the captions already exist: `<short>/build/timeline.json` has every beat's start/end and
  every word's time. Never change the script, the audio or the timeline; the picture follows them.
- Start animations on words: `self.play_at(T.word("beat", "prefix", nth=0), anim, ..., run_time=...)`. `T.start(k)`,
  `T.end(k)`, `T.speech_end(k)`, `T.end_card` (0.6 s after the last word), `T.total` (end of the composition). A prefix
  that is not in the beat raises: pick a word that is. The render log lists late cues (`late by ...`): aim for none
  over 0.15 s; when one appears, shorten or merge the animations before it.
- The captions (y 1270-1454, in older scenes 1210-1394), the subscribe end card (mascot from the bottom, a like-tap near x 985, y 1140 in the last
  ~4 s) and the voice come from `overlay.py` in an all-Manim scene (`ALL_MANIM = True`, what `new_scene.py` writes since
  2026-12-12, DECISIONS #64) or from Remotion in an older one; they sit at z 900, over everything. So: **draw only in
  y 170-1180** (Remotion px), nothing in the caption band, nothing below it.
- **The layout is the same in every new Short** (Aik, 2026-12-22, DECISIONS #73; numbers in `layout.py`, switched on by
  `HOUSE_LAYOUT = True`, which `new_scene.py` writes): title, picture, source card and captions share the centre line
  x 540 (`CX`); the picture stays inside x 140-940 (`PIC_X0`, `PIC_X1`), equal margins that also clear the platforms' like
  and comment buttons; every source is `src_pill(text, y=SOURCE_Y)`, the card right above the captions, never grey
  text; captions start at y 1270. `two_lines(..., fit=800)` keeps a title inside the margins.
- Frame 0 is the thumbnail: the hook's key picture and words must be on screen at frame 0 (`self.add(...)`, then
  `self.wait(1 / config.frame_rate)`). After `T.end_card + 0.2`, fade back to that first frame for the loop.

## The look (paper, DECISIONS #38)

- Colours from `paper.py` only: `BG` cream, `INK`, `DIM`, `FAINT`, `PANEL` white, `TEAL`, `PINK` (emphasis), `MINT`
  (brush under titles, hedges), `YELLOW` (highlighter, sun), `SKIN`, `HEAD`. One meaning per colour inside a video
  (e.g. in Simpson teal = cleared, pink = large stones / hard cases, yellow = small stones / winner highlight).
- Outlined, flat drawings: ink outlines (`SW` = the 6 px paper line; `sw(px)` for others), white or coloured fills.
- Positions in Remotion pixels: `P(x, y)` (x 0-1080 left to right, y 0-1920 top to bottom), lengths `px(n)`.
- Text: `label(text, size, color, weight)` with size = CSS px (captions are 80 px; titles 60-90; labels 34-48;
  source lines 24-28, never smaller than 24) and weight one of 500, 650, 750, 850, 900. Titles in the brand font:
  `title(text, size)` (Glazz with a mint brush stroke; Glazz has no `՝ ։ « » % ? ՞ ՛ ՜ – ; ( ) !`, it raises).
  A missing glyph raises too: Noto Sans Armenian has no `≈ → ✓ ✗ ↔`; draw them (`check_mark`, `cross_mark`,
  `Arrow`, `DoubleArrow`) or write words (`մոտ 2/3`). Never use manim's `Text`/`MathTex` (slow / wrong font, see the
  learning `_learnings/2026-12-06-1850_manim_text_slow_with_registered_fonts.md`).
- Helpers in `paper.py`: `card`, `brush_stroke`, `check_mark`, `cross_mark`, `dot`, `grid_positions`, `icon` (OpenMoji
  SVG with ink lines), `Clock` (hands follow `clock.minutes`, stretch `clock.dial`), `sheet` / `sheet_box` (a sheet of
  the background paper). In `brain_kit.py` (import it with `from brain_kit import *`): `lab`, `src_pill` (the source card), `chip`,
  `tag`, `hilite`, `two_lines` (title or takeaway on a highlighter), `para` (a wrapped paragraph), `pop`, `mix`,
  `soften`, `poly`, `rrect`, `curve`, `arc_arrow`, `speech_bubble`, `thought_bubble`, `play_pill`, `zigzag`, `cloud`,
  `skull`, `Rig` (a drawing and its people move together), `Scroller` (things passing by), and `KitScene` (guard,
  `cut` and `soft_cut` through paper, `drop`, `count_to`, `cam_to` / `cam_home` / `hud` for push-ins). Ready props in
  `props.py` (`from props import *`; the catalogue still `non_essential/prop_sheet.py` shows them all): heart, star,
  note, coin (֏), flag_am, sun, tree, house, car, phone, laptop, calendar, stopwatch, cup, bulb, magnifier, book,
  dice, battery, gear, thermometer, pictogram, `crowd` (1 in N people), `bars` (bar chart, the value on every bar).
  Every other drawing a scene ever made is listed in `PROPS.md`: copy it from there, and promote it to `props.py`
  (same `name(h=...)` shape) when a second Short needs it. Use these before writing your own `pill` / `hilite` /
  `source`: older scenes each carry a copy. `paper.py`, `brain_kit.py` and `characters.py` are shared by every
  scene: change them only by adding, with the defaults unchanged, and check that an existing scene still renders
  the same (a `-s` still before and after, compared pixel for pixel); otherwise put new helpers in your scene file.
- Icons: OpenMoji colour SVGs, `https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/color/svg/<HEX>.svg`
  (uppercase code point, e.g. `1F4A3` bomb), saved in `<short>/assets/openmoji/`, with a `credits.json` there in the
  format of `waiting/assets/credits.json`. Look at what you download (the SVGs are small text files). Draw it yourself
  when a drawing explains better than an icon (doors, satellites, waves, keyboards).
- Numbers as the script writes them: digits, decimal comma (`44,5%`), `%` without a space.

## Background (the paper under the drawings)

Default `flat` (the plain cream). Other presets in `backgrounds.py`: `paper` (texture), `dots`, `grid`, `notebook`
(squared, red margin), `lined`, `wash` (watercolour patches), `kraft`, `cool`, `mint`, `warm` / `parchment` (#F8EAD3), `dusk` and `sky` (soft vertical gradients), the creative `doodles`, `confetti`, `halftone`, `sunburst`, `scrapbook` (a torn sheet taped on kraft), `blobs`, and the dark `chalk` (test: light ink, dark cards, gold highlighter, its own caption look). Fix one for the Short in the
scene file, above `from paper import *`: `os.environ.setdefault("SHORTS_BG", "dots")` (`new_scene.py --bg dots`
writes the line). Pick it with Hayk from the comparison page (`non_essential/bg_options.py`). On a patterned preset,
cover things with `sheet()` / `sheet_box()` (the paper itself) or z-order, never with a BG-filled shape. Colour
mixes with `BG` follow the preset; kraft, cool, mint, dusk and sky also darken `FAINT` and `DIM`.
On `chalk` (DECISIONS #60, #61) people from `characters.py` keep the paper colours by themselves (except light
trousers and brown default hair, #61), text on a light fill turns dark (`brain_kit.ink_on`), but colours a scene mixes from `INK` turn light (noise_cancelling's hair would be near white): take such
colours from `PAPER_PALETTE["INK"]` or pick them, and look at people in the frame sheets.

## Armenian on screen

- Prefer words that the voice says or that the beat's `screen` / `screen_small` / `visual` fields and the PLAN give.
  Show `screen` text and the `screen_small` source line in their beat.
- Any other Armenian label goes through the `armenian-style-guide` skill (load it with the Skill tool before writing
  labels) and its lint: put every label of the scene in a .txt in the scratchpad and run
  `python ~/.claude/skills/armenian-style-guide/scripts/lint_armenian.py --style <file.txt>`; fix every error.
- Facts and numbers only from the Short's `PLAN.md` (it records what was checked). Do not invent data; schematic
  pictures must look schematic or say so.

## Motion that reads on a phone

- Something meaningful moves in every beat; hold a finished picture ~1 s so it can be read. Prefer transforms of the
  same objects over fade-out / fade-in of new ones (dots that move into groups, a counter that ticks, a bar that grows,
  a camera push-in at the key moment, a morph). Ease with `rate_functions.ease_out_back` for pops, `ease_in_out_sine`
  for moves; `LaggedStart` for crowds.
- Big and few: a phone shows the frame ~6 cm wide. Two or three things on screen at once, not ten.
- The beat's `visual` field is the storyboard written with the script; follow its intent, improve on it freely.

## Sound effects (Hayk, 2026-12-06: all Manim Shorts get them, quiet and sparse like the reference)

The scene marks them where it animates; an all-Manim scene mixes them into its own sound track at the end of a
render (`overlay.mix_sound`), an older scene's Remotion composition plays them (`render/src/series/sfx.tsx`, files in
`render/public/sfx`; levels are set there and copied in `overlay.py`). The render log of an all-Manim run prints the
mix's sample peak; an ERROR there means a cue clips on a loud word. Model: `_reference_interleaved_books/ANALYSIS.md` section 6.

- How: `self.play_at(t, anim, ..., sfx="ding", sfx_when="end")` (`"start"`, `"mid"`, `"end"` of that animation), or
  `self.sfx("chime")` at the current time / `self.sfx("chime", at=t)`. Sounds: `whoosh` (a change of scale or world:
  camera push-in or zoom-out, a cut to a new picture; use `sfx_when="mid"`, the whoosh is shifted to peak there),
  `ding` (one result lands: a number, a check), `chime` (THE reveal of the video, ideally ringing into a pause),
  `pluck1`..`pluck4` (an escalation, one step each, rising), `thud` (a stamp lands), `swish` (a quick swipe or flip),
  `pop` (rarely, a small thing popping in). `moo` (a cow; bulls_cows' ending, DECISIONS #63).
- How many: about 8-14 per Short, on reveals only. Nothing on ordinary entrances, labels, caption changes, counters
  ticking. Prefer gaps in the voice to stressed words. Nothing after `T.end_card` (the end card has its own sounds).
- Getting the cues to Remotion without a new render (older scenes only; an all-Manim render carries its own): `SHORTS_CUES_ONLY=1 python lock.py <short>-cues -- uv run manim
  --disable_caching scenes/<short>.py <Class>` (draws nothing, takes seconds, writes `<short>/build/manim_sfx.json`;
  every full run writes it too), then `uv run python publish.py <short> --cues`, then a Remotion draft. `publish.py
  --preview` also hands the cues over, and refuses when they are missing or were made for another timeline.

## Characters and scenes (Hayk, 2026-12-06: "real animation", tried first on Monty Hall v3)

`characters.py` has a jointed cartoon `Person` in the paper look (poses that blend joint by joint: stand, point,
present, mic, think, shrug, cheer, lean, ...; brows and mouth change; idle breathing; walk) and outfits; read it and
`scenes/monty_hall.py` (the game-show stage, push-in from the stage to the diagram, pull-out at the payoff) before
using people or a setting. Make people big enough to read on a phone (Monty Hall's ~330 px were too small; give the
key moment a closer framing). Add poses or outfits only in your own scene file (subclass or helper there) unless
the lead says you own `characters.py`.

**Every Person wears the channel logo** mid-chest by default (DECISIONS #63): an image beside the person that
`ShortScene` adds and removes with it and that fades while an arm lies across it. Something drawn in front of a
person at the person's own z shows the logo through it: raise that thing's z or pass `Person(..., logo=False)`. Pick
shirt colours the logo's pink, green and yellow letters read on (a pink shirt hid them in bulls_cows).

## Hand-drawn wobble (being tested on Monty Hall)

`BOIL = True` on the scene class (or `SHORTS_BOIL=1`) makes every drawing wobble like the Remotion paper look
(outlines re-jitter every 8 frames, about 1.5 px; text stays still). Off by default until the test says what it costs:
every frame is then drawn in full.

## Rendering: one at a time, always through the lock

The laptop has 16 GB of RAM (often only 2-3 GB free) and a weak GPU. Two agents work in parallel, so **every render
goes through `lock.py`**, which waits until no other render runs:

    cd 03_shorts/manim
    SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py <short>-try -- uv run manim --disable_caching -o <short>_try scenes/<short>.py <Class>
    SHORTS_FROM=<beat> SHORTS_UNTIL=<beat> SHORTS_FPS=15 SHORTS_AUDIO=0 python lock.py <short>-part -- uv run manim ...
    python lock.py <short>-preview -- uv run manim --disable_caching -o <short>_preview scenes/<short>.py <Class>

Videos land in `media/videos/<short>/<res>/`. A skipped stretch (`SHORTS_FROM`) starts the video at that beat. Keep
heavy per-frame work down: `always_redraw` only for small things (a number, a marker); a few hundred dots are fine.

**Render box (DECISIONS #47).** While `manim/.rbox` exists, the same `lock.py ... uv run manim ... scenes/<short>.py`
command renders on a 16-vCPU GCE VM instead of the laptop, up to 8 jobs at once and without the local lock: same
output paths, same exit code, the full Manim log printed. Each job costs ~60-70 s of upload and polling on top of the
render, so render longer stretches rather than many tiny ones; several renders may run at the same time. The box sees
only `manim/*.py`, the scene, the Short's own `build/` and `assets/`, and the two fonts; a scene that reads anything
else fails there (say so, don't work around it). Remotion, timelines, `SHORTS_CUES_ONLY=1` runs and anything not
`uv run manim` stay local under the lock; `SHORTS_REMOTE=0` forces a render local.

## Review loop (do it at least twice per video)

0. `python tools/make_short.py <short> --quick` (from `03_shorts/`) does step 1 with the checks; without `--quick`, steps 1-3.
1. Render at 15 fps; `python beat_sheet.py <short> <mp4>` pulls two frames per beat (`--at` for other moments,
   `--offset` for a `SHORTS_FROM` stretch), outlines the caption band and lists frozen stretches per beat; **look at
   the sheet** (Read the PNG). For a single moment: `ffmpeg -ss <t> -i <mp4> -frames:v 1 -vf scale=270:480 f.png`. Check: text cut off or overlapping, things too small, empty or
   cluttered frames, anything in the caption band, timing against the words, colour meanings consistent.
2. Fix, render again, look again. Then the full 30 fps preview (with the voice muxed in, the default).
   Run `uv run python non_essential/contrast_check.py <preview.mp4>` on it and read the flagged frames (WCAG 3:1 for
   drawings and large text; on chalk, white text on the gold highlighter and dark trousers or hair fail).
3. All-Manim: the preview is the draft; `uv run python publish.py <short> --preview` checks it and copies it to
   `render/out/drafts/<short>/<Id>_v<N>_draft.mp4`. Older scenes: `uv run python publish.py <short> --preview` (checks
   size and length, copies to the Remotion project), then the draft with captions and end card, from `03_shorts/render/`:
   `python ../manim/lock.py <short>-draft -- npx remotion render src/index.ts <CompositionId> out/drafts/<short>/<CompositionId>_v1_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4`
4. Look at 6-10 frames of the draft too (captions over the picture, end card).

## Don't

- Edit `paper.py`, `brain_kit.py` or `characters.py` beyond additions with unchanged defaults; `render/src/**` except
  through `publish.py` and `register.py`; another Short's files; the script, the audio, the timeline.
- Commit, push, or ask Hayk anything (he is away); write open points into your report instead.
- Run two local renders at once, or run anything heavy outside `lock.py` (box renders may run in parallel).
