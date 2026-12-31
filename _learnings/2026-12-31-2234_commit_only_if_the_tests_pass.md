# A commit chained after the tests goes out even when they fail

**Symptom:** commit 9b417ec was pushed with 1 of 111 tests failing (`test_sound_levels_match_sfx_tsx`).

**Cause:** the command was `python -m unittest ... | tail -3; cd .. && git add ... && git commit ... && git push`. The `;` and the pipe into `tail` both throw the exit code away, so nothing stopped the commit. The same trap hid a failed Colab render the same evening: `t4.py ... | tail -25` ended with "exit code 0" while every piece had failed.

**What works:** `rc=$(python -m unittest discover -s tests 2>&1 | tail -1); if [ "$rc" = "OK" ]; then git add ... && git commit ... && git push; fi`, and `set -o pipefail` before a long job that is piped.

The failure itself: a new sound in `render/src/series/sfx.tsx` needs the same line in `manim/overlay.py` (`SFX_GAIN`, `SFX_DUR`).
