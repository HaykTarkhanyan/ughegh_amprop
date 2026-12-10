# 03_shorts/manim/non_essential

Maintained and reusable, but not needed to render a Short. Run from `03_shorts/manim/`. The render box only uploads
`manim/*.py`, so nothing here may be imported by a scene.

| file | what it does and when you would run it again |
|---|---|
| `bg_options.py` | Stills of finished scenes on every background preset (`backgrounds.py`), with a caption mock, on one comparison page. Run when choosing a Short's background with Hayk, or after changing a preset (about 10-140 s per still, depending on how heavy the scene is to build). |
| `prop_sheet.py` | The catalogue still: every prop in `props.py`, the `brain_kit.py` drawings and the characters, each with its name. Rerun after adding props; Read the PNG before drawing something new. |
| `props_index.py` | Rewrites `../PROPS.md`, the index of every drawing helper in the shared modules and the scenes (reads the code, about 3 s). Rerun after new scenes; `--skip <scene>` for one another session is still drawing. |

## History

- 2026-12-10: all three added with the background presets and `props.py` (DECISIONS #57).
