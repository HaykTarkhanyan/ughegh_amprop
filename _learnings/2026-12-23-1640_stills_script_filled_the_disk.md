# 58 forgotten bundles filled the disk: `bundle()` from @remotion/bundler does not clean up

**Symptom** 23 December: 4.0 of 476 GB disk space free. 58 folders `remotion-webpack-bundle-*` in Temp, 0.7 GB each (a full copy of `render/public`).

**Cause** `npx remotion render` and `still` delete their bundle when they end. `render/stills3.mjs` (the looks) and `kit_check.mjs` call `bundle()` from `@remotion/bundler`
themselves, and that function leaves the folder where it is. About 50 looks in one day made about 38 GB.

**Fix** Both scripts delete their own bundle in a `process.on("exit")` handler, so also after an error. A process that is killed still leaves its bundle.

**Before deleting such folders** compare them with `render/public`: 13 replaced narration takes (76 MB) existed only there. They are in `render/out/old_narrations/` now (not in git).
