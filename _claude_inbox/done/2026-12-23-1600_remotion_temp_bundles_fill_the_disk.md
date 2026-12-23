# Remotion leaves a 0.7 GB copy of render/public in Temp after most renders: clean up and fix

**Bring up first, it is urgent:** the disk was down to 4.0 GB free on 23 Dec at 15:59, and this is the main reason.
The owner wants to handle it in this project ("I'll deal with it there"). Nothing has been deleted.

**Where it came from:** a disk space hunt in the notes repo, 23 Dec 2026.

## What was found

- Every `npx remotion render` / `still` builds a bundle in `~/AppData/Local/Temp/remotion-webpack-bundle-<random>`.
  It holds the webpack output plus a full copy of `03_shorts/render/public` (0.65 GB, all shorts), even when the
  entry point is a single short (`src/one_<short>.tsx`).
- At 15:12 there were 52 of these folders, 32.94 GB together, 48 of them created on 23 Dec. At 15:59 there were 58.
- Remotion (4.0.547) does have cleanup: `@remotion/cli/dist/setup-cache.js` calls `deleteDirectory(bundled)` when the
  command ends. It works sometimes: the bundle of the `brain_freeze` draft render (created 15:12) was gone by 15:59.
- **Not known:** why most bundles stay. Not tested: whether it is `still` against `render`, short `--frames` patches,
  runs that are stopped or time out, or files still held open by the headless browser. Running one of each with
  `--log=verbose` prints every cleanup job and should show it.

## Before deleting the folders

1. **Save 13 old narration takes first (76 MB).** They were in the bundles but nowhere else in `03_shorts` (searched
   by file name, without `node_modules`, `.venv`, `out`, `media` and `bakeoff`). Each of these shorts has a current
   narration in the project, so they look like replaced takes; the owner decides whether they matter.
   - `blind_spot/narration_20261206-202805-4b0d8aed.wav`
   - `depth_two_eyes/narration_20261220-211350-0fc36df7.wav`
   - `dessert_room/narration_20261207-150418-9593dc1a.wav`
   - `fear_two_roads/narration_20261208-103108-4f221c04.wav`
   - `hypnic_jerk/narration_20261208-021844-5f18be5c.wav`
   - `leap_years/narration_20261208-002826-87d06239.wav`
   - `luggage_wheels/narration_20261208-002942-df25c962.wav`
   - `mem_doorway/narration_20261207-153511-fcf1cd4f.wav`
   - `monty_hall/narration_20261206-201935-d3eb941b.wav`
   - `plane_ears/narration_20261220-211729-aa5195a9.wav`
   - `seasons_tilt/narration_20261207-000014-b5c67926.wav`
   - `sleep_paralysis/narration_20261208-105057-a0dfd56c.wav`
   - `two_cubes/narration_20261221-004628-dedb58d0.wav`
2. The list is from 15:20. Compare again right before deleting: any file under a bundle's `public/` that is not in
   `render/public` now.
3. Skip the bundle of a render that is running (look for a `node` process with `remotion-cli`).

Four more bundles (2.2 GB, 20 Dec) are in an old Claude scratch folder:
`~/AppData/Local/Temp/claude/s/339499906680/scratchpad/` in `stills`, `stills2`, `stills3` and `stills4`, each in
`bundle/`. They were not checked for narration takes.

## Ideas for the fix (nothing chosen)

- Let `manim/lock.py`, which already wraps the renders, delete the bundle its own command created once it exits.
- Build one bundle with `npx remotion bundle` and pass it to `render` / `still`, so repeated renders of the same
  source share one copy. This also saves the bundling time.
- Give each render a public folder with only that short's files (`--public-dir`), so a leftover costs a few MB.
  `render/cloud/nbox.py` already packs only one short's folder for the cloud.

---
**Handled 23 Dec 2026, 16:40:** the cause was `render/stills3.mjs` (it bundles by itself and never cleaned up), fixed there and in `kit_check.mjs`; the 13 takes are in
`03_shorts/render/out/old_narrations/`, checksums compared; this session's own leftover bundles deleted. Left for the owner: 4 older bundles (4, 7, 10 and 22 Dec, 2.7 GB) and the four in the
scratch folder `339499906680`. See `_learnings/2026-12-23-1640_stills_script_filled_the_disk.md`.
