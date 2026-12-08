# Motion sickness v2: handoff (8 Dec 2026, 02:55)

## Done in `manim/scenes/motion_sickness.py` (all cue words resolve, 0 late cues)
- **Cues:** eyes «մենք», poison «լուծում», pointer «զզվել», «քաղցրի».
- **Chip «մենք անշարժ ենք»:** chips 36 px (were 40), room screens 34 px.
- **ear (new):** the back seat slides left, a card tagged «սխեմա» opens: `RoadView` (car from above: bend, brake lights, pothole) over `EarOrgan` (fluid swings, pebbles slide and jump), three signals, then «շարժվում ենք». `EarLens` in later beats draws the same organ.
- **long_pointer:** a child in a party hat eats the cake, grows up, refuses three cakes; gauge pulses on «կուշտ».
- Lint: 0 errors.

## Renders
- 15 fps full: `manim/media/videos/motion_sickness/960p15/ms_v2_try.mp4`; two sheet rounds on all changed beats: no overlaps, caption band empty.
- 30 fps preview: stopped at 75% for the night, no errors. `960p30/motion_sickness_preview.mp4` is still **v1**.

## Next, in `03_shorts/manim`
1. `python lock.py ms-preview -- uv run manim --disable_caching -o motion_sickness_preview scenes/motion_sickness.py MotionSickness` (about 11 min)
2. `python lock.py ms-publish -- uv run python publish.py motion_sickness --preview`
3. In `03_shorts/render`: `python ../manim/lock.py ms-draft -- npx remotion render src/index.ts MotionSickness out/drafts/motion_sickness/MotionSickness_v2_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4`; look at 6-10 frames.

## Then sleep_paralysis v2 (Hayk: no `presence` beat; timeline has 8 beats)
`scenes/sleep_paralysis.py` is edited: `presence`, `open_book`, `mini_bed` are gone; `numbers` fades the track strip and slides the small bedroom left. A `SHORTS_CUES_ONLY=1` run passes (0 late cues). **Never drawn.** To do: 15 fps `SHORTS_FROM=mismatch SHORTS_UNTIL=numbers` (the cut, leftovers), hook and takeaway sheets, two rounds, 30 fps preview, `publish.py sleep_paralysis --preview`, draft `SleepParalysis_v2_draft.mp4` (same flags).

## Open
- The inner ear reads as three loops on a sac (a "crown"): Hayk to judge.
- No DECISIONS or learning entry written.
