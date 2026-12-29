# A draft went to the laptop although Colab was the faster and wanted way

**Symptom** 29 December 2026, 14:28: a snow_quiet draft (2,595 frames) was started with `draft_local.sh` on Aik's laptop. After a minute it stood at frame 90 with 24 min 50 s to go. Aik: "You could have used collab, right?"

**Cause** The rules disagreed, and the session followed the first one it read. The skill's 3D section still named `draft_local.sh` ("~10 min; DECISIONS #79"), and #92 said that a draft Aik is waiting for comes from the laptop, though `cloud/t4.py --scale 0.6` had existed since
the day before. The processor had also shown 97% a few minutes earlier, which was a reason to look for another place and was only taken as a reason to wait.

**Consequences**
- The laptop scripts for whole films stop now unless `AIK_OK=1` is set. A sentence in a document had not been enough.
- When a decision changes where work runs, change the skill, the README and the script's own first line in the same commit.
- A wrapper such as `script; echo "rc $?"; ls ...` in a background job reports exit code 0 even when the script failed: the first Colab try died with a `ReadTimeout` from colab.research.google.com and looked finished. Run the script alone, or keep its exit code.
