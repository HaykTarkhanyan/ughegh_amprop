# `cmd | tail -1 | cut ...; echo "EXIT $?"` reports cut's exit code, not cmd's

**Symptom:** on 2026-12-08 a timeline rebuild loop printed "mem_face_name TIMELINE EXIT 0", but the timeline was
never rebuilt (build/timeline.json still from the day before, build 20261207-154018). Found an hour later when a scene
cue for a new word failed: "beat 'fair_test' has no word #0 starting with 'ծանո՞թ'". The same pattern had also hidden
that the beat's new narration was never voiced.

**Cause:** in bash the exit status of a pipeline is the last command's. `python manim/lock.py ... build_timeline.py
mem_face_name 2>&1 | tail -1 | cut -c1-150 && python tools/check_sync.py ...` always continues and the final `echo $?`
always says 0.

**Fix:** write the output to a log and test the command itself (`cmd > log 2>&1; e=$?`), or use `${PIPESTATUS[0]}`, or
`set -o pipefail` at the top of a script. After any rebuild, check the artefact, not the exit line: compare the
timeline's words with beats.hy.json (the check used on 8 Dec found the one stale Short among four).
