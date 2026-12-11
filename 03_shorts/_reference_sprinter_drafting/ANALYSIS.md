# What this Short does that ours don't, and what we can take (2026-12-11)

Compared against our newest final, glasses_lenses (chalk, 2026-12-11), and noise_cancelling (paper, 2026-12-10).
Numbers from `analysis/scripts/motion_by_row.py` (frames at 6 fps, 108x192, grey; change = mean absolute
difference between consecutive frames).

## 1. The picture is the whole frame

| | reference | glasses_lenses | noise_cancelling |
|---|---|---|---|
| mean change per pixel | 10.5 | 1.1 | 2.4 |
| frames with almost no change (< 0.5) | 0% | 51% | 13% |
| share of all change in y 1120-1440 (our caption band) | 18% | 56% | - |
| share of all change in y 1440-1920 | 17% | 1% | - |

- Their world (a road seen from above, kerbs, grass, other teams) runs edge to edge, behind the captions and under
  the platform's buttons. Nothing sits in a box. Our rule "draw only in y 170-1180, nothing in the caption band or
  below" plus small drawings leaves the bottom 40% as empty paper; in glasses_lenses the captions are the busiest
  part of the screen (`analysis/motion_by_row.png`).
- Text is placed where the platform UI does not cover it: title and HUD at y 420-500, captions at y ~1480, and the
  world carries on around them. The captions are white capitals with a dark shadow, no box and no highlighter, so
  they read on any picture.

## 2. One world, driven by a model, for the whole video

- One scene from the first frame to the last: a race. Every explanation is an overlay on that race (energy bars
  over the riders, watt labels, a ring, air streaks, a countdown). No cut to a separate diagram.
- Everything follows one state over time (distance to go, speed, each rider's power and energy), so the numbers on
  screen are always live: the HUD counts metres and km/h like a sports broadcast.
- Because it is a function of time it can be played backwards: at 15 s and 25 s the world turns grey and the race
  rewinds at speed (the counter runs from 80 m back to 1.9 km to go), then colour returns and a "what if" replays
  ("let's put the sprinter in front"). The counterfactual is shown, not told.

## 3. Motion never stops

- The road scrolls diagonally the whole time (speed), riders sway, streaks flow past, the camera drifts and pushes
  in slowly (`analysis/strip_air_34s.jpg`). There is no frozen frame in 63 s.
- The diagonal composition (the road at about 60 degrees) makes the frame dynamic even when the group holds still.

## 4. Few, consistent effects

- White streaks = air (dense where it hits the leader); a glowing arc in front of the leader = the air he pushes;
  a red ring = "look at this rider"; grey = not real / rewind; orange = our team; a lightning-bolt bar = energy.
- One accent colour (orange) carries the story; everything else is greys and muted team colours.

## 5. Assets

- The riders are shaded illustrations seen from above (jersey folds, helmet highlights, a soft shadow on the road),
  not flat outlined shapes. The road has painted texture. This is the part that is hardest for us: our characters
  are flat, outlined and seen from the front.

## What transfers to our Manim pipeline (and what it would take)

| idea | how in our code | effort |
|---|---|---|
| full-bleed world, captions over it | AUTHORING rule changed: the scene's setting fills 0-1920; only words and key details keep out of the caption band and platform zones; KitScene.guard off; captions get a "shadow" style (white bold + dark outline) in CaptionsV2 for busy pictures | small (rule, template, one caption style) |
| one world + live state | a `World` helper: a time tracker, objects that redraw from `state(t)`, `run(t0, t1)` forwards or backwards, HUD numbers bound to the state | medium (helper + one scene to prove it) |
| grey rewind / what-if | desaturate a group by mixing every colour toward grey (vector art makes this exact), plus reverse playback of the world | small once the World helper exists |
| never a frozen frame | a slow default camera drift in KitScene; `beat_sheet.py` already lists holds per beat; add a still-frame share with a target (e.g. under 10%) | small |
| effects kit | streaks / flow lines (particles along a direction), pulsing ring, glow arc, soft contact shadows under objects | small to medium |
| shaded, top-down assets | either two-tone shading and shadows added to our flat drawings, or raster sprites (drawn or generated) as ImageMobjects: a style decision for Hayk | small (shading) to large (sprites) |

Topics of ours that are simulations already and would suit one-world scenes: noise_cancelling (waves), london_bombs
(hits on a grid), birthday_paradox (people entering a room), monty_hall (replays), gps_einstein (clocks), qwerty
(typing), motion_sickness (a car on a road).
