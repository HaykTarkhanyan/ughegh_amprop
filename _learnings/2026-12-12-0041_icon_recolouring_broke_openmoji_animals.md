# paper.icon()'s outline recolouring broke the OpenMoji cow and ox

**Symptom:** Hayk on bulls_cows v2, with a screenshot of the frame-0 cow and ox: "contrast here ruined the emoji". The
outlines no longer matched the fills: parts of the legs and bodies had no outline, and lines sat off the colour shapes.

**Cause:** `paper.icon()` (made for OpenMoji pictograms) sets every stroked path to the paper look's ink at one fixed width
(`line_px=3.5`). OpenMoji's animals draw their outline as separate line paths over the colour group, at a width relative to
the 72-unit viewBox; at 250 px the original lines are about 7 px, so 3.5 px lines on the same paths left gaps and
showed the misalignment the original width had hidden.

**Fix (bulls_cows v3, v4):** for emojis that should read as emojis, use Twemoji (fill-only shapes, no outlines to
recolour) as drawn: `SVGMobject(path, height=..., stroke_width=0)`. On paper, Twemoji's light grey (`#CCD6DD`, the ox's
horns, the cow's body) measured about 1.5:1 against the cream; an ink edge on just those paths fixed it (Hayk, v3: "bulls
white thingies on the head still have poor contrast"):

```python
for sub in m.family_members_with_points():
    if sub.get_fill_opacity() > 0 and str(sub.get_fill_color()).upper().startswith("#CCD6DD"):
        sub.set_stroke(INK, width=sw(max(1.6, h * 0.016)), opacity=1)
```

**Consequences:** `icon()` is still right for small OpenMoji pictograms (the eye at 60 px looked fine). For a big emoji
that is the picture itself, check it at full size on frame 0 before anything else.
