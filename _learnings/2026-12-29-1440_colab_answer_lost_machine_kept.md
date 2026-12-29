# Colab gave us a T4 but its answer came too late, and the machine blocked the next request

**Symptom** 29 December 2026: `cloud/t4.py` died twice with `ReadTimeout: colab.research.google.com ... (read timeout=120)` in `colab new --gpu T4`. A minute after the first failure `colab sessions` still said "No active sessions"; two minutes later it showed a T4 with "[?]", a machine that belongs to no session name.

**Cause** Handing out the T4 took Colab longer than the CLI's 120 s. The machine came from the first request (asking with that request's notebook id returned it by name). `colab stop` knows only names, so it could not release the machine, and with one GPU machine allowed the second
request could not get another: asked again later, it got 412 "Precondition Failed" (`TooManyAssignmentsError`).

**Fix** `03_shorts/render/cloud/colab_new.py`: one notebook id for all tries, and after a timeout it asks again with the same id, which gives back the same machine. `t4.py` uses it. For a machine that is already lost: `t4.py --notebook <id>`; the id stands after `nbh=` in `~/.config/colab-cli/colab.log` (WSL), in the line of the first failed request.

**Tested and wrong** That the machine came from the second request, because it appeared during it: that id got the 412. Compare ids, not times.

**Later the same day** The second request of `colab_new.py` met a real slow answer and got the machine (first request 15:22:30, no answer; second 15:24:34, answered in 3 s). Then one `colab exec` that only asks for the progress hung for 300 s, `t4.py` took it for a failure and gave the machine back at frame 599 of 2,670.
Since then a check may take 100 s, and only eight missed ones in a row end the render; a piece that really failed still ends it at once. Tried with a fake Colab before the next run.
