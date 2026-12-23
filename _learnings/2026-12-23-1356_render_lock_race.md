# Two renders ran at once: the waiting job removed a lock it had not looked at

**Symptom** 23 December, 13:41: `seasons_tilt` and `hypnic_jerk` were both rendering through `manim/lock.py`; 0.4 of 15.6 GB RAM was free.

**Cause** Two mistakes that feed each other. A waiter read the lock, asked `tasklist` whether the holder lives (half a second), then deleted whatever lock was there by then,
even a new one. And a finished job deleted the lock without checking that it was its own, so after one collision the queue kept running two at a time.

**Fix** `release(pid)` deletes the lock only if that process still holds it; both places use it.
Test with six competing processes and a stale lock at the start: 5 overlaps of 5 before, 0 of 5 after.

**Note** Jobs that were already waiting keep the old code until they are restarted.
