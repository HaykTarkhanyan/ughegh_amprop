# Remotion's picture range differs between the laptop and the cloud box: joining needs the right one

**Symptom:** five finals joined on the cloud box looked slightly dull on their contact sheets. Every automatic check had passed (size, number of frames, loudness, no black or frozen stretch).

**Cause:** the join step took over the ffmpeg filter of `final_local.sh` (`in_range=full:out_range=limited`). On the laptop Remotion writes full range (yuvj420p); on the Linux box it writes limited range (`color_range=tv`), BT.601, with
`color_space` unknown. The range was squeezed twice.

**Evidence** (QWERTY at 64.5 s against a still of the same frame, mean difference in steps of 255): final as joined 11.2; piece read as limited BT.601 2.9. On strongly coloured pixels of 11 frames of three films BT.601 was right every time
(2.4 to 6.8 against 5.1 to 13.0 for BT.709); what is left is the difference between the graphics chip and the software renderer.

**Consequences:** `cloud/join.sh` converts limited BT.601 to limited BT.709, stops when a piece is not `tv`, and compares two moments of the final with the pieces (more than 2.5 steps apart: the job fails). A metadata check would not have found it: the
wrong files were tagged correctly. For a new way of rendering, compare one decoded frame with a still.
