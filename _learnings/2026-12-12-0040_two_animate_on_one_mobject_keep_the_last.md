# Two `.animate` on the same mobject in one play: only the last one takes effect

**Symptom:** in bulls_cows v2, at 0:50 (beat `first`) the matched digits were meant to turn teal (bull) and yellow (cow)
in both the secret and the guess. The frame at 53.6 s showed both rows still white, while the links and emojis between
them were drawn. The same `paint()` call worked in beat `score`.

**Cause:** the beat played, in one `self.play_at(...)`, both `*paint(card, "bull")` (which is
`card[0].animate.set_fill(...)` and `card[1].animate.set_fill(...)`, on the card's parts) and `card.animate.scale(1.05)`
(on the card itself). Each `.animate` copies the mobject's state when it is built and interpolates to its target; the
card's own animation covers its whole family, so it re-wrote the parts with their old white fill on every frame and the
colour change was lost. In `score` nothing else animated the card, so it worked.

**Fix:** never put two `.animate` on overlapping families (a group and its parts) in one play. The colour goes first, the
bump in its own play right after:

```python
self.play_at(t, *paint(sec[0], "bull"), *paint(gue[0], "bull"), Create(bl), run_time=0.5)
self.play(pop(sec[0], 1.08), pop(gue[0], 1.08), run_time=0.4)
```

**Consequences:** nothing warns about it; only looking at the frames shows it. `beat_sheet.py` caught the other v2
problems, but this one was found by pulling the exact frame (`ffmpeg -ss 53.6 ...`) for the moment Hayk had commented on.
