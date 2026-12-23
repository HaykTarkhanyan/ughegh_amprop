# Sharing code out of finished 3D scenes: move it with a script, prove it with pixels

**Situation.** Six finished Shorts, 405 to 1,315 lines of scene code each, already in front of Aik for review. About 1,600 lines of them (hands, eyes, a street, steam ...)
should become a shared library without changing one picture.

**What worked.**
- A script that reads the TypeScript syntax tree (`tools/non_essential/move_parts.mjs`): for each wanted name it collects every top-level helper it needs and moves the text
  word for word. No type error on the first run. By hand, some of the 57 declarations in the big hand's file would have been forgotten or retyped.
- 93 fixed frames of all nine Shorts before and after (`render/kit_check.py`, about 5 minutes each on the laptop's GPU): 92 identical to the last pixel. The one that differed was a
  hairline round three HTML labels in a scene that had not been touched, so the browser's own rounding, not the change.

**Watch out.**
- Names collide between scenes written separately (`Hand`, `Car`, `Person`, `Many`, `aim`). Rename while moving; the script does it on identifiers only and stops at a shorthand property.
- Stills prove the picture, not every frame: a render can still stop at one bad frame (`train_eyes`, see `render/STUDIO.md`).
- The session broke off with everything done and nothing committed. Commit as soon as the check has passed, before the documentation.
