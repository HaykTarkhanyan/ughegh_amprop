# 58 forgotten bundles filled the disk: `bundle()` from @remotion/bundler does not clean up

**Symptom** 23 December: 4.0 of 476 GB disk space free. 58 folders `remotion-webpack-bundle-*` in Temp, 0.7 GB each (a full copy of `render/public`).

**Cause** `npx remotion render` and `still` delete their bundle when they end. `render/stills3.mjs` (the looks) and `kit_check.mjs` call `bundle()` from `@remotion/bundler`
themselves, and that function leaves the folder where it is. About 50 looks in one day made about 38 GB.

**Fix** Both scripts delete their own bundle in a `process.on("exit")` handler, so also after an error. A process that is killed still leaves its bundle.

**Before deleting such folders** compare them with `render/public`: 13 replaced narration takes (76 MB) existed only there. They are in `render/out/old_narrations/` now (not in git).
Looked at later: 9 of the 13 are the 24 kHz originals of the narrations in use (same ID, now with `_48k`); the other(s): blind_spot/narration_20261206-202805-4b0d8aed.wav, leap_years/narration_20261208-002826-87d06239.wav, luggage_wheels/narration_20261208-002942-df25c962.wav, monty_hall/narration_20261206-201935-d3eb941b.wav.
