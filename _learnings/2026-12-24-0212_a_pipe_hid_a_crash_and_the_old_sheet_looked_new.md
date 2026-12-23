# A pipe hid a crash, and the old contact sheet looked like the new one

**Symptom:** `look_local.sh` ended with "rc 0" and `out/nbox/shazam/sheet.jpg` was there, but none of my changes were in it. The sheet was from the look before.

**Cause:** Two things together. `node stills3.mjs ... | grep -v ... >> log.txt` returns grep's exit code, so a crash of node counted as success. And the sheet has a fixed name, so the picture of the last run stays when the new run dies. (The crash itself was mine: times with commas became `Frame NaN`.)

**Consequences:**
- `stills3.mjs` moves the last sheet to `sheet_before.jpg` before it starts, refuses times that are not numbers before it bundles, and takes commas as well as blanks.
- A script whose output is a fixed file name must take the old file away first; otherwise "the file is there" proves nothing.
- `set -o pipefail` belongs into every `bash -c "a | b"` whose exit code somebody reads.
- Windows does not let one replace a `.sh` file that a waiting shell has open ("Access is denied"). With agents in the queue, put the fix into the program that starts later (`stills3.mjs`), not into the script that is already running.

**Tested and not useful:** `tsc --incremental` with a saved `.tsbuildinfo` for the type check of one Short: 23 s the first time, 46 s the second time (978 files, the laptop busy with a render both times). No gain that would show above the noise.
