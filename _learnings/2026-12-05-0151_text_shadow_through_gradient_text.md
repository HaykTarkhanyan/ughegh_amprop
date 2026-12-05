# A text-shadow shows through gradient text (background-clip: text) and makes it muddy

**Symptom:** the Glazz title with gradient words (`cover_v4.html`, scheme 5) rendered brownish and dull, unlike the
flat-colour schemes next to it.

**Cause:** gradient text is done with `background-clip: text; color: transparent`. A `text-shadow` is painted under
the glyphs, and with a transparent fill it shows through every letter, darkening the gradient.

**Fix:** no `text-shadow` on gradient text; use `filter: drop-shadow(...)` on the element instead, which is drawn
behind the rendered result (`.t.grad` in `03_shorts/assets/brand/cover_v4.html`). Checked on a crop of the re-render:
clean pink-to-yellow and orange-to-violet.
