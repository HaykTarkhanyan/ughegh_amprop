# The slow laptop was five times faster than the cloud box: time the GPU before renting CPUs

**Symptom.** Nine 3D Shorts were rendered or test-rendered on a rented 8-CPU machine at 0.6 to 1.7 frames a second. Five drafts took two hours;
four more would have taken over four, close to the box's own time limit.

**Cause.** The box has no GPU, so Chrome draws WebGL on the processor (`--gl=swangle`). The laptop has a small GPU (Intel Iris Xe) that does the
same job in hardware (`--gl=angle`). On the first evening the laptop had 1.5 to 2 GB of free RAM and a type check took minutes, and from that I
concluded that it could not render. I never timed it.

**Measured, 2026-12-23, 648 x 1152, 2 tabs:** 60 frames in 80 s with start-up; a whole draft at about 4 frames a second (`train_eyes`: 819 of 2,535 frames
after 3.5 minutes). RAM: 5.0 GB free before, 3.6 GB during.

**Consequences.** Before moving a render to a CPU machine, run 60 frames here first (`draft_local.sh` with `--frames`), when the word aligner is not
running: it is the aligner that eats the RAM.
