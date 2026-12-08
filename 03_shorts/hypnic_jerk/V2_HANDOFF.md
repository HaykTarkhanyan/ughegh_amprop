# Hypnic jerk v2: handoff (8 Dec 2026, 02:45)

Scene `03_shorts/manim/scenes/hypnic_jerk.py`, uncommitted. v1: `git show HEAD:03_shorts/manim/scenes/hypnic_jerk.py`.

## Written (never rendered as video)
- **Sleeper:** class `Bed` redrawn on one skeleton (`skel()`): head on a pillow wedge, neck, striped chest, arm on the blanket, blanket edge over belly, knees, toes. Trackers `jolt`, `sit`, `pull`, `limp`, `tone`; `frame=False` is the sledge, `head_k` a bigger head for small copies. Every beat uses it.
- **Hook:** title «Քնելիս հանկարծ / ցնցվում ես», no fall: night window, rising «զ», a yellow charge on «ամբողջ մարմնով», jolt on «ցնցվում», eyes open on «արթնանում».
- **Cut:** bed/class/minibus scenes, head section, Burnett's book, «ապացույց չգտանք» (card 2's chip is now «տարածված պնդում»).
- **Dying:** tall card `CLAIM`: sleeper in bed, over the head a bubble with the brain at a heart monitor (`Pulse`). Beats slow, teal drains and the arm goes limp, «?» and skull, button, spark down the bubble's tail, jolt.
- **Takeaway:** the fall is a thought bubble with a tiny faller.

## Checked
- One still of `Bed` in 10 states: reads as a whole person.
- Module imports; all 80 `T.word` cues exist; label lint 0 errors.
- NOT checked: `construct()` has never run (the lock was held by `ms-preview`). Expect small runtime errors in the new beat methods.

## Left
Two 15 fps frame-sheet rounds, late cues, 30 fps preview, publish, Remotion draft. Unseen so far: hook layout, sledge size, dying card, takeaway bubble.

## Open
- Source line «... · Shinar et al., 2006՝ սիրտը և մկանները» is my wording.
- `beats.hy.json` `visual` / `screen_small` still describe v1.

## Next (from `03_shorts/manim`)
    SHORTS_CUES_ONLY=1 python lock.py hj-cues -- uv run manim --disable_caching scenes/hypnic_jerk.py HypnicJerk
    SHORTS_FPS=15 SHORTS_AUDIO=0 SHORTS_UNTIL=what python lock.py hj-part -- uv run manim --disable_caching -o hypnic_jerk_try scenes/hypnic_jerk.py HypnicJerk

Then the same with `SHORTS_FROM=dying SHORTS_UNTIL=handover` and with `SHORTS_FROM=known`; frames with ffmpeg, tiled, Read the PNG. Then:

    python lock.py hj-preview -- uv run manim --disable_caching -o hypnic_jerk_preview scenes/hypnic_jerk.py HypnicJerk
    python lock.py hj-publish -- uv run python publish.py hypnic_jerk --preview
    cd ../render && python ../manim/lock.py hj-draft -- npx remotion render src/index.ts HypnicJerk out/drafts/hypnic_jerk/HypnicJerk_v2_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4
