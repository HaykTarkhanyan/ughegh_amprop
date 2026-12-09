# Manim: an updater that swaps in new submobjects freezes them during long waits

**Symptom:** Hayk on `noise_cancelling` draft v1: "from 01:34 animation seems slowed down and at some point frozen".
`ffmpeg ... freezedetect=n=0.0003:d=0.5` on the top 610 px of the Manim preview found the minibus frozen from 94.0 to
99.3 s and the cushion close-up from 101.9 to 105.3 s, where engine arcs, chat squiggles and notes should move. Frames
95.0, 97.0 and 98.5 s were identical (mean pixel difference 0.0).

**Cause:** the arcs, squiggles and notes were groups whose updater built new pieces every frame and assigned them,
`self.submobjects = arcs`. Manim (0.22.1) lists the moving mobjects once at the start of each `play()`
(`get_moving_and_static_mobjects`, here KitScene's "everything") and draws that list every frame of the animation.
New pieces made by an updater after that are never drawn, and the listed old pieces no longer change. Short
animations hide it (the list is renewed at every `play()`, so the motion only looks jerky); a 5 s `self.at()` wait
shows a still picture.

**Disproven first guess:** the scene clock had not stopped. A debug subclass printed the clock's state around each long
wait: `t` went from 91.6 to 96.6 during the 5 s wait, the clock's updater was not suspended, and it was the only
time-based updater, so the wait was not a "static wait" either.

**Fix:** keep the submobjects and give each the new shape: `sync_parts(group, parts, z)` in
`scenes/noise_cancelling.py` calls `old.become(new)` for each part (counts and point structure must stay constant:
fixed numbers of arcs and squiggles, `DashedVMobject(Line(...), num_dashes=8)` instead of `DashedLine`, whose dash count
follows its length). `Trace` (points set in place with `set_points_as_corners`) and `Person` (`become`) never had the
problem.

**Consequences:** five other scenes assign `.submobjects = list(...)` inside updaters (fear_two_roads, hypnic_jerk,
mem_crash_word, mem_fair_share, sleep_paralysis). Their previews show holds of 2.5-3.8 s, which may be intended pauses
or this bug; not checked yet (DEFERRED_TODO). Check any long-wait stretch with freezedetect before a draft goes to
Hayk.
