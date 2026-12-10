# 03_shorts/manim: Manim pictures for the Shorts

DECISIONS #42 and #44: for these Shorts Manim draws the animation and Remotion lays the captions (CaptionsV2), the
subscribe end card and the voice over it (`render/src/series/ManimShort.tsx`). The scene reads the Short's build
timeline (`<short>/build/timeline.json`: beat and word times), starts each animation on a spoken word, and runs exactly
as long as the Remotion composition.

| file | what |
|------|------|
| `paper.py` | shared: the paper look's colours, the 1080x1920 frame in Remotion pixel coordinates (`P(x, y)`), text (`label`, `title`), cards, dots, icons, a clock, the timeline, the `ShortScene` base class, the background preset (`SHORTS_BG`) and `sheet()` |
| `backgrounds.py` | the background presets (the paper under the drawings): flat cream (default), paper texture, dots, grid, school notebook, lined, watercolour wash, kraft, cool, mint, warm and parchment (#F8EAD3), two soft gradients (dusk, sky), six creative ones (doodles, confetti, halftone, sunburst, scrapbook, blobs) and a dark chalkboard (chalk, a test); `uv run python backgrounds.py --out <folder>` writes each as a PNG |
| `brain_kit.py` | shared drawings and moves used by most scenes since the Idiot Brain Shorts: `lab`, `src_line`, `chip`, `tag`, `hilite`, `two_lines`, `para` (wrapped paragraph), bubbles, `play_pill`, `Rig`, `Scroller`, and `KitScene` (caption-band guard, `cut` / `soft_cut` through paper, `drop`, `count_to`) |
| `characters.py` | jointed cartoon `Person`, `Head` and the brain mascot `Brain`, with poses, faces and idle motion |
| `props.py` | ready props, all `name(h=<px>, ...)` centred on ORIGIN: heart, star, note, coin (֏), Armenian flag, sun, tree, house, car, phone, laptop, calendar, stopwatch, cup, bulb, magnifier, book, dice, battery, gear, thermometer, pictogram, `crowd`, `bars` (a labelled bar chart) |
| `PROPS.md` | index of every drawing helper in the shared modules and in each scene (`non_essential/props_index.py` writes it) |
| `scenes/<short>.py` | one scene per Short (22 so far); `scenes/noise_cancelling.py` and `scenes/kids_tv.py` are the newest references |
| `new_scene.py` | starts `scenes/<short>.py` from the script: words on screen, class, one method per beat with its text, storyboard and words; renders at once as a timed storyboard animatic |
| `beat_sheet.py` | frame sheets of a render laid out by beat (caption band outlined) plus the frozen stretches per beat |
| `register.py` | adds a Manim Short's three lines to `render/src/Root.tsx` and `series/ManimShort.tsx` (idempotent) |
| `publish.py` | checks a render's size and length, copies it to `render/public/<short>/manim.mp4`, hands over the sound cues |
| `lock.py` | runs a command under the one render lock (and on the render box while `.rbox` exists) |
| `non_essential/bg_options.py` | stills of finished scenes on every background preset, on one comparison page |
| `non_essential/prop_sheet.py` | the catalogue still: every prop, kit drawing and character on one 1080x1920 sheet |
| `non_essential/props_index.py` | rewrites `PROPS.md` |

## Setup (once)

`uv sync --python 3.12` in this folder (pins in `pyproject.toml`, `uv.lock`). No LaTeX needed: text is drawn by
`paper.label()`.

## Loop

From this folder, one render at a time (one core, up to ~1.5 GB RAM):

1. Voice and timeline as for any Short (`03_shorts/README.md` steps 2-3), then `python render/sync_short.py <short>`.
   Start the scene with `uv run python new_scene.py <short> [--bg <preset>]` and register the composition with
   `uv run python register.py <short>` (both once per Short).
2. Preview with the voice muxed in (540x960, 30 fps): `uv run manim --disable_caching -o <short>_preview scenes/<short>.py <Scene>`.
   Faster first look: `SHORTS_FPS=15`. A stretch only: `SHORTS_FROM=<beat method> SHORTS_UNTIL=<beat method>`
   (earlier beats are built but not drawn). The log lists cues that started late (`late by ...`).
   Look at every beat: `python beat_sheet.py <short> <the mp4>` (two frames per beat, the caption band in red, holds
   listed), then Read the sheets.
3. Review draft with captions and end card: `uv run python publish.py <short> --preview`, then in `render/`:
   `npx remotion render src/index.ts <Composition> out/drafts/<short>/<Composition>_vN_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4`.
4. Final, only for a Short Hayk approved, on a GCP VM (DECISIONS #46; gcp-compute skill, `render/README.md` "Final
   renders on GCP"): `SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o <short> scenes/<short>.py <Scene>`,
   `uv run python publish.py <short>`, then the Remotion final render. `render/cloud/gce_render.sh` renders Remotion
   compositions; the Manim step (Debian needs cairo, pango and ffmpeg; the fonts come from the repo) is still to add.

## Backgrounds (2026-12-10)

The paper under the drawings is a preset from `backgrounds.py`, chosen per render with `SHORTS_BG=<preset>` or fixed
in the scene file above `from paper import *`: `os.environ.setdefault("SHORTS_BG", "notebook")`. The default `flat` is
the plain cream of every Short so far, so scenes that say nothing render as before (checked pixel for pixel on a
noise_cancelling frame). The picture is the camera's background, fixed to the screen: no cost per frame, camera moves
zoom the drawings but not the paper. A preset may change `BG` (kraft, cool, mint, notebook, dusk, sky) and darken `FAINT` / `DIM`;
everything that imports those names follows. KitScene's cut sheets and guard are `PaperSheet`s on a picture preset
(the camera fills them with the paper's own pixels), so cuts do not blink the dots away. New scenes on a patterned
preset should hide things with `sheet()` / `sheet_box()` or z-order, not with BG-filled shapes (those show as flat
patches on dots and lines). The light presets keep the dark ink, so captions and the end card need no change. The dark
`chalk` preset swaps the whole palette and names a Remotion look: the scene writes it into its cue file, `publish.py`
into `render/src/data/manim_looks.json`, and `ManimShort.tsx` draws chalk-white captions with a gold swipe; people
keep the paper colours on chalk (`characters.py`) and the end card's mascot gets a light sticker edge (DECISIONS #60). To try a
paper under real captions without replacing a Short's picture: render a stretch with `SHORTS_BG=...`, copy it to
`render/public/bg_tests/`, and pass `--props='{"short":"<short>","look":"chalk","video":"bg_tests/<file>.mp4"}'` to
`npx remotion still` / `render`.
Compare them on real frames: `python non_essential/bg_options.py --scene <short>:<Class>:<beat>,<beat> ...`.

## Gotchas

- Text: `paper.label()` shapes with HarfBuzz and draws glyph outlines with fontTools. manim's `Text` (Pango) took
  ~1.8 s per string for every font registered in the process (five fonts: 9 s), so a counting number took minutes.
  Glazz (`title()`) has no `՝ ։ « » % ? ՞ ՛ ՜ – ; ( ) !`; `title()` refuses them.
- `set_opacity(1)` on a mobject with no fill (a `SurroundingRectangle`) fills it; dim such outlines with
  `set_stroke(opacity=...)`.
- Keep the caption band free: nothing between y 1190 and 1420 (Remotion px); drawings live in y 170-1180.
- Caching stays off (`--disable_caching`), as in the course repo's measurement: it slows a cold render and misses.
