# 03_shorts/manim: Manim pictures for the Shorts

DECISIONS #42 and #44: for these Shorts Manim draws the animation and Remotion lays the captions (CaptionsV2), the
subscribe end card and the voice over it (`render/src/series/ManimShort.tsx`). The scene reads the Short's build
timeline (`<short>/build/timeline.json`: beat and word times), starts each animation on a spoken word, and runs exactly
as long as the Remotion composition.

| file | what |
|------|------|
| `paper.py` | shared: the paper look's colours, the 1080x1920 frame in Remotion pixel coordinates (`P(x, y)`), text (`label`, `title`), cards, dots, icons, a clock, the timeline and the `ShortScene` base class |
| `scenes/simpson.py` | Simpson's paradox (`Simpson`) |
| `scenes/waiting.py` | waiting psychology, Houston, Disney (`Waiting`) |
| `publish.py` | checks a render's size and length, copies it to `render/public/<short>/manim.mp4` |

## Setup (once)

`uv sync --python 3.12` in this folder (pins in `pyproject.toml`, `uv.lock`). No LaTeX needed: text is drawn by
`paper.label()`.

## Loop

From this folder, one render at a time (one core, up to ~1.5 GB RAM):

1. Voice and timeline as for any Short (`03_shorts/README.md` steps 2-3), then `python render/sync_short.py <short>`.
2. Preview with the voice muxed in (540x960, 30 fps): `uv run manim --disable_caching -o <short>_preview scenes/<short>.py <Scene>`.
   Faster first look: `SHORTS_FPS=15`. A stretch only: `SHORTS_FROM=<beat method> SHORTS_UNTIL=<beat method>`
   (earlier beats are built but not drawn). The log lists cues that started late (`late by ...`).
3. Review draft with captions and end card: `uv run python publish.py <short> --preview`, then in `render/`:
   `npx remotion render src/index.ts <Composition> out/drafts/<short>/<Composition>_vN_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4`.
4. Final, only for a Short Hayk approved, on a GCP VM (DECISIONS #46; gcp-compute skill, `render/README.md` "Final
   renders on GCP"): `SHORTS_FINAL=1 SHORTS_AUDIO=0 uv run manim --disable_caching -o <short> scenes/<short>.py <Scene>`,
   `uv run python publish.py <short>`, then the Remotion final render. `render/cloud/gce_render.sh` renders Remotion
   compositions; the Manim step (Debian needs cairo, pango and ffmpeg; the fonts come from the repo) is still to add.

## Gotchas

- Text: `paper.label()` shapes with HarfBuzz and draws glyph outlines with fontTools. manim's `Text` (Pango) took
  ~1.8 s per string for every font registered in the process (five fonts: 9 s), so a counting number took minutes.
  Glazz (`title()`) has no `՝ ։ « » % ? ՞ ՛ ՜ – ; ( ) !`; `title()` refuses them.
- `set_opacity(1)` on a mobject with no fill (a `SurroundingRectangle`) fills it; dim such outlines with
  `set_stroke(opacity=...)`.
- Keep the caption band free: nothing between y 1190 and 1420 (Remotion px); drawings live in y 170-1180.
- Caching stays off (`--disable_caching`), as in the course repo's measurement: it slows a cold render and misses.
