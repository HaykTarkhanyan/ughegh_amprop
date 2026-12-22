# A long wait on Google Cloud Storage dies with 401 when the gcloud token is cached

**Symptom.** Five draft renders were waiting on the cloud box (`render/cloud/nbox.py`). After about 50 minutes all five local watchers stopped
at once: `RuntimeError: storage 401: b'Invalid Credentials'`.

**Cause.** `gcloud auth print-access-token` returns gcloud's own cached token, not a fresh one. It can have only a few minutes left. The script
asked for a new one every 40 minutes, counting from when it asked, not from when the token was made.

**Consequences.** Only the watchers died. The renders went on (brain freeze was at frame 2289 of 2391), because the box doesn't depend on the
laptop. So: on a 401, ask for a new token and try again; and give every watcher a way to attach again (`nbox.py fetch <job id> --out DIR`).
Before restarting a "failed" cloud job, look at its log in the bucket: starting over would have thrown away 50 minutes of rendering.

**Speed, measured the same evening.** WebGL without a GPU (`--gl=swangle`) on a c2d-highcpu-8 draws about 1.7 frames a second in all at
648 x 1152, with 2 or 3 jobs at once. A 75-second Short takes 20 to 25 minutes of the whole box; five take about 95 minutes.
