#!/bin/bash
# GCE startup script for the Manim render box (DECISIONS #47). Runs as root at boot; keep this file LF-only.
# Installs what Manim CE needs on Debian 12 (cairo, pango, ffmpeg; no LaTeX: text is drawn from the repo's font files),
# builds the pinned environment from manim/pyproject.toml + uv.lock (gs://<bucket>/rbox/code.tar.gz), then runs
# rbox_server.py until it has been idle for <idle> minutes. Powers off on any exit; the VM is created with
# --max-run-duration and --instance-termination-action DELETE as the hard stop.
# Metadata: bucket (no gs://), jobs (renders at once), idle (minutes).

exec > >(tee -a /var/log/job.log) 2>&1
export HOME=/root
META=http://metadata.google.internal/computeMetadata/v1/instance/attributes
meta() { curl -s -H "Metadata-Flavor: Google" $META/$1; }
B=$(meta bucket); JOBS=$(meta jobs); IDLE=$(meta idle)

finish() {
  status=$?
  echo "==== exit status $status at $(date -u +%H:%M:%S) UTC ===="
  gcloud storage cp /var/log/job.log gs://$B/rbox/server.log
  shutdown -h now
}
trap finish EXIT
set -e

echo "==== start $(date -u +%H:%M:%S) UTC, bucket $B, jobs $JOBS, idle $IDLE min ===="
nproc; free -g | head -2
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq build-essential pkg-config libcairo2-dev libpango1.0-dev \
  ffmpeg > /dev/null
echo "==== apt done $(date -u +%H:%M:%S) UTC ===="

curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH=/root/.local/bin:$PATH
mkdir -p /root/code && cd /root/code
gcloud storage cp gs://$B/rbox/code.tar.gz .
tar xzf code.tar.gz
cd 03_shorts/manim
export UV_PROJECT_ENVIRONMENT=/opt/venv
uv sync --frozen --python 3.12
/opt/venv/bin/python -c "import manim, uharfbuzz, fontTools; print('manim', manim.__version__)"
echo "==== setup done $(date -u +%H:%M:%S) UTC ===="
gcloud storage cp /var/log/job.log gs://$B/rbox/server.log

/opt/venv/bin/python -u remote/rbox_server.py "$B" "$JOBS" "$IDLE"
