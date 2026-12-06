# manim's Text gets ~1.8 s slower per string for every font registered in the process

**Symptom:** the first Simpson render hung on a counting number («350 հիվանդ»): one frame, then minutes, with the
process growing by ~20 MB/s. A `--dry_run` of the whole scene reached 2.5 GB of RAM (0.9 GB of 15.6 GB left on the
laptop) and was stopped. py-spy put the main thread in `Text._text2svg` (Pango) inside the counter's `always_redraw`.

**Cause:** every `Text` with a new string is laid out by Pango, and on Windows each font registered with
`manimpango.register_font` makes that call slower. Measured 2026-12-06, fresh random strings, manim 0.22.1:

| fonts registered in the process | seconds per new Text |
|---|---|
| none (Arial, a system font) | 0.09-0.14 |
| one (a static Noto Sans Armenian cut) | 1.8 |
| the variable Noto Sans Armenian | 1.9-2.0 |
| five static Noto cuts | 8.9-9.4 |

Two things hid it at first: manim caches text SVGs on disk by string, so a re-run of the same probe looked fast
(0.1 s); and the giant "Font ... not in [list]" warning (registered fonts are not in `list_fonts()`), which Rich took
seconds to format, looked like the whole problem. Silencing the warning did not fix the per-call cost.

Also: Pango on Windows ignores `weight=` for the variable Noto Sans Armenian (BOLD, HEAVY and NORMAL came out within
3% of each other in width), which is why static cuts were made in the first place.

**Fix:** `03_shorts/manim/paper.py label()` shapes with HarfBuzz (`uharfbuzz`) and draws glyph outlines with fontTools
(`getGlyphSet(location={"wght": w})` for any weight of the variable font), one `VMobjectFromSVGPath` per glyph: 60 new
labels in 1.75 s in total. A missing glyph raises instead of drawing a box (Noto Sans Armenian has no «≈»; Glazz has
no ՝ ։ « » % ? ՞ ՛ ՜ – ; ( ) !).

**Consequence:** in this repo, do not use manim's `Text`/`MarkupText` with a registered font. The course repo
(`sample_problems_qysu/animations`) is fast because it uses Arial, a system font.
