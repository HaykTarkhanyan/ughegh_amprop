# Drawing a Short in the 3D studio

For whoever draws a scene (DECISIONS #77, #78). The kit is `src/three/studio.tsx`; things are in `props3.tsx`, the head's cross-section in
`anatomy.tsx`, and a library of ready parts in `src/three/parts/`: **look at `parts.jpg` and `PARTS.md` before you model anything**. Best models to copy from:
`src/three/SnowQuiet.tsx` (a story, a street, visible sound), `TrainEyes.tsx` (eyes, moving landscape), `BrainFreeze.tsx` (structure, head section, experiment).

## The scene file

One file, `src/three/<Name>.tsx`, that ends in `export const X: StudioDef = { id, short, raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] }`.
Everything is a pure function of the time `t` (seconds, `useT()`): no state, no `Math.random` (use `random("seed")` from remotion), no clocks.

- `times(S)` collects the cues: `S.at("beat", "prefix of the word")` is the moment a word starts; with several matches pass which one (0, 1 ...).
  `S.beat("beat")` has `.start` and `.end`. The word must exist in `beats.hy.json`: `python check_cues.py <short>`.
- Shots are small components `({t, T})`. The `Scene` holds a plan `[[from, Shot], ...]`, shows the current one and puts a short cream dip on each cut.
  Copy the `Scene` of `BrainFreeze.tsx`.
- Frame 0 is the thumbnail: the picture and the title stand from t = 0. After the last word the first picture comes back (the loop).
- `cues(S)`: 8 to 14 sounds, on things that appear or land: pop, pluck1-4, tick, click, ding, chime, swish, thud, whoosh.

## The frame (1080 x 1920)

- **The picture fills the whole height (DECISIONS #87).** Title y 168-340 (`Title`, only hook and closing), or one `Tag` at `x={540} y={236}` in the other beats. What matters stays in x 80-1000, y 340-1230. The source card sits at y 1270,
  the captions stand on the picture from y 1320 to 1510. Below that only surroundings: floor, ground, sky, table. Nothing to read there, but nothing empty either: floors reach to z 9 or so, tables have a cloth or legs, and the look of
  every shot is checked down to y 1920.
- `shotAt(t, [{ at, dur?, c, h, yaw?, pitch?, fov? }, ...])`: the point `c` lands in the middle of the picture (y 800), `h` metres fill 920 px. A key
  with `dur` moves there, without it cuts. Let the camera drift slowly in every shot; a move that shows something is better than a cut.
- `Tag` is a label with a fixed pixel size, pinned to a 3D point (`p`, `view`, `dx`, `dy`) or to the screen (`x`, `y`). Check it in the widest and the
  tightest view: it must not cover a face, another tag or the thing it names. Sizes 40-60; under 30 nobody reads it on a phone.

## People and things (metres; a person is 1.75 tall, feet on y 0, facing +z; yaw PI/2 faces +x)

- `<Toy at yaw scale look pose onTorso onHead>`. `look`: `top legs hair skin shoes sleeve` colours, `style` curly, short, bob, bun, bald, `logo: false` for
  everybody but the hero, `ghost` 0-1 for a see-through double.
- `pose`: `hip` (metres up or down; sitting is about -0.335 with the feet at z 0.4), `lean`, `side`, `twist`, `feet: [{p, pitch}, {p, pitch}]`,
  `arms: [left, right]`, each `{ to: [x, y, z], pole }` (the hand goes there; `pole` is where the elbow points) or `{ swing, out, bend }`.
  Index 0 is the arm at x < 0. Reach is 0.49 m from the shoulder (x ±0.185, y 1.29).
- `face`: `eyes` 0-1, `look: [x, y]`, `brow`, `worry`, `smile` -1..1, `open`, `blush`, `sweat` (pass the time). Laughing is `smile: 1` with closed eyes; an open round
  mouth reads as pain or shock.
- `walk(phase)`, `climb(p, rise, depth)`, `joints(pose)` (where shoulders, elbows, hands and knees are, to put things on them).
- `BrainToy` (the mascot), `MiniHead` (crowds; `nose` if breathing matters), `HeadSection` and `Nerve` (inside the head).
- The kit's people have balls for hands and small eyes: for close-ups take `Hand` or `BigHand` and `EyePerson` from `parts/`.
- Shapes: `Ball RBox Seg` (capsule) `Lathe Tube` (`from`, `to` draw a part of it) `Puff` (flat outline with a soft edge) `Arrow3 Swarm` (many balls in one draw).
  `Lathe`, `Tube`, `Puff` cache by `name`: another shape needs another name.
- Materials: `clay gloss metal fade`. They are cached by their options, so round every animated number (`Math.round(k * 10) / 10`) or thousands pile up.

## What two reviews of the first five taught

1. The picture shows what the voice says at that word. Go through the script word by word and name the picture for each clause.
2. To scale: a drop of 6% is drawn as 6%; a level balance says "equal".
3. The place is the real one: a lab experiment happens in a lab, with a recognisable researcher.
4. A question mark goes on the thing that is uncertain, at the moment the voice says so.
5. Whole body first, then the detail: a push-in tells the viewer where they are.
6. Labels say what is counted ("they guessed", "really"), not only a number.
7. Hands and tools do not sink into bodies. Beads read as beads, not as liquid: use flat or merged shapes.
7b. No single finger, thumb or other rounded shaft standing alone: it reads as something else. Show the hand, nails visible.
8. No picture stands still for over 4 seconds. Something that means something moves.
9. One colour, one meaning, for the whole Short. Say it in the comment at the top of the file.
9b. A cutaway: the plate of skin must lie lower than what is inside it (a `Puff` is `depth + 2 x bevel` thick, so its top is higher than its `at`). Look at every room of it
   close up: in the first head and the first ear the cavities were modelled but nobody could see them.
9c. What has to be read stands up behind the action (an easel, a wall), not flat in front of it. Seen from above, lean a figure back or one sees only hair.
9d. White on cream has no edge: white paper, snow or a tablecloth needs a coloured wall or ground behind it. When a shadow matters, give `Studio` `ambient` 0.5-0.7 and `shade` 0.85-0.9
    and a ground that is not nearly white; in the default light a shadow on a bright surface is about 5 of 255 steps (`_learnings/2026-12-23-1355_bright_scenes_hide_shadows.md`).
9e. The finish (`src/three/look.tsx`, since 24 December 2026): every `Studio` gets soft warm creases where things touch or come within 24 cm of each other. So let things touch: feet on the ground, books on the table, objects in
    hands, a clock on the wall. `creases={0}` for a pure diagram, `creases={0.5}` for half. Transparent things (glass, smoke, beams, painted text) take no part. `--look 1` of `stills3.mjs` shows the picture without it.
10. Glass and light: transparent things wash out what is behind them; a beam on a dark stage needs additive blending.

## Speed

Drafts and finals never render on the laptop without Aik's OK (DECISIONS #96). Finals: `python -u cloud/t4.py <short>:<Id>:<Name>`, a Colab T4, about 3 full-size frames a second (DECISIONS #92); drafts: the same with `--scale 0.6`. The laptop's GPU draws about 4 frames a second at draft size, the cloud box (no GPU) 0.6 to 1.7. While the box is up (`python cloud/nbox.py up`), `look_local.sh` sends its pictures there by itself (DECISIONS #83). Many small rounded boxes are slow (156 of them made one frame take 5 s): merge repeated small parts into one geometry, or use
`Swarm`. Keep a shot under about 150 meshes. Transparent and very large surfaces cost most.

## One bad frame stops the whole render

Stills show some frames, a render needs all of them. Before a cue, `t - T.x` is negative: `Math.floor((t - T.x) / 0.8) % 2` is then -1, and `list[-1]` is
undefined (`train_eyes`, frame 1,370 of 2,535). Write `Math.max(0, t - T.x)`, or `((k % n) + n) % n`, wherever a time picks from a list.

## Looking at it

    python check_cues.py <short>
    bash look_local.sh <short> <Id> 0.5 3 6.2 10:20:2 ...    # in the background; type check and frames on the laptop's GPU, one job at a time
    bash look.sh ...                                         # the same on the cloud box, when the laptop is busy (python cloud/nbox.py up first)

`out/nbox/<short>/log.txt` starts with the type errors (there must be none); `sheet.jpg` is the contact sheet, `t012.00.jpg` single frames. Look at least
twice, at moments when something happens. One look at a time, 15-25 frames.
