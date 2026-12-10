# 03_shorts/manim/non_essential

Maintained and reusable, but not needed to render a Short. Run from `03_shorts/manim/`. The render box only uploads
`manim/*.py`, so nothing here may be imported by a scene.

| file | what it does and when you would run it again |
|---|---|
| `bg_options.py` | Stills of finished scenes on every background preset (`backgrounds.py`), with a caption mock, on one comparison page. Run when choosing a Short's background with Hayk, or after changing a preset (about 10-140 s per still, depending on how heavy the scene is to build). |
| `prop_sheet.py` | The catalogue still: every prop in `props.py`, the `brain_kit.py` drawings and the characters, each with its name. Rerun after adding props; Read the PNG before drawing something new. |
| `props_index.py` | Rewrites `../PROPS.md`, the index of every drawing helper in the shared modules and the scenes (reads the code, about 3 s). Rerun after new scenes; `--skip <scene>` for one another session is still drawing. |
| `contrast_check.py` | Flags low-contrast drawings and text in a render: samples frames (`--every 1`), finds every element that stands out from its surroundings in the drawing zone and measures its WCAG contrast against the local background; under `--min-ratio` (3.0) it is listed in `contrast_report.json` and boxed on `contrast_sheet_<n>.png`. Also reports fades and deliberately faint parts: read the sheet. Run on every preview, most of all on the dark chalk board (`uv run python non_essential/contrast_check.py <preview.mp4>`, about 1 s per sampled frame). |

## History

- 2026-12-10: all three added with the background presets and `props.py` (DECISIONS #57).
- 2026-12-11: `contrast_check.py` (Hayk's review of glasses_lenses v1: "maybe do some automatic check for bad contrasts"); on that preview it found white text on the chalk gold highlighter (2.6-2.9:1) and dark trousers and hair on the board (1.3:1).
