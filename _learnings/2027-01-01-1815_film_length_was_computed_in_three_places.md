# The film's length was computed in three places

**Symptom:** both second drafts of 1 January 2027 failed on Colab after 7 and 9 minutes, each in its last piece ("7 rc 1", "5 rc 1").

**Cause:** the new subscribe card (DECISIONS #104) ends a film 1.95 s after the last word instead of 4.4 s. The film itself knew it, but `render/cloud/finals.py`
computed the length a second time from the old card, and `tools/analytics_report.py` a third time with a plain `+ 4.4`. Colab was asked for frames
3528-3657 of a film with 3,584 frames.

**Consequences:**
- `tools/film_tail.py` now reads the tail from the render code for both; `tests/test_film_tail.py` checks it on real films.
- `cloud/t4.py --parts <folder>` goes on with the pieces of an interrupted run, so only the missing ones are rendered.
- The stills I had looked at could not show this: they ask the film for its length. Before the first cloud render after a change of timing, compare
  `finals.frames_planned(<short>)` with the film's own length, e.g. the length of its sound times 30.
