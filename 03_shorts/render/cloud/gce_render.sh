#!/bin/bash
# GCE startup script: full-quality renders of Remotion compositions on a throwaway VM (gcp-compute skill; DECISIONS #30).
# First used 2026-12-04 for the zero-knowledge long video and Short. Runs as root at boot; keep the file LF-only.
#
# Metadata the launcher sets: bucket=<bucket>, comps=<Composition ids joined with +>, out=<folder in the bucket>.
# (Not commas: gcloud splits --metadata on commas, and its ^:^ delimiter escape breaks under cmd.exe.)
# The bucket holds code.tar.gz (git archive of 03_shorts/render at the commit to render) and the narration WAVs that
# git ignores, under public/<short>/ (uploaded next to it, MD5-checked before the launch).
# Results: gs://<bucket>/<out>/videos/<Comp>.mp4 and <Comp>.log, plus job.log. The VM powers off on any exit;
# --max-run-duration with DELETE removes it in any case.

exec > >(tee -a /var/log/job.log) 2>&1
export HOME=/root
META=http://metadata.google.internal/computeMetadata/v1/instance/attributes
meta() { curl -s -H "Metadata-Flavor: Google" $META/$1; }
B=$(meta bucket)
COMPS=$(meta comps)
OUT=$(meta out)
W=/root/w/03_shorts/render
NODE_V=v26.13.0   # the laptop's Node version (2026-12-04)

upload() {
  gcloud storage cp /var/log/job.log gs://$B/$OUT/job.log
  test -d $W/out_final && gcloud storage rsync -r $W/out_final gs://$B/$OUT/videos
}
finish() {
  status=$?
  echo "==== exit status $status at $(date -u +%H:%M:%S) UTC ===="
  upload
  shutdown -h now
}
trap finish EXIT
set -e

echo "==== start $(date -u +%H:%M:%S) UTC, bucket $B, comps $COMPS, out $OUT ===="
nproc
free -g | head -2
apt-get update -qq
# Chrome Headless Shell libraries (remotion.dev/docs/miscellaneous/linux-dependencies, Debian) and fonts for the
# glyphs Noto Sans Armenian lacks (≠ → ▶; Windows takes them from its system fonts, a bare Debian has none); libatomic1 for the Node 26 binary (missing on the image: 'libatomic.so.1: cannot open shared object file', 2026-12-04)
apt-get install -y -qq xz-utils libatomic1 fonts-dejavu-core fonts-noto-core libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev \
  libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 \
  libatk-bridge2.0-0 > /dev/null
echo "==== apt done $(date -u +%H:%M:%S) ===="
curl -fsSL https://nodejs.org/dist/$NODE_V/node-$NODE_V-linux-x64.tar.xz -o /tmp/node.tar.xz
tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1
node -v
mkdir -p /root/w && cd /root/w
gcloud storage cp gs://$B/code.tar.gz .
tar xzf code.tar.gz
cd $W
gcloud storage cp -r "gs://$B/public/*" public/
ls -la public/zero_knowledge public/zero_knowledge_short
npm ci --no-audit --no-fund
npx remotion browser ensure
echo "==== setup done $(date -u +%H:%M:%S) ===="

set +e
mkdir -p out_final
CONC=$(( $(nproc) - 4 ))
# one progress line a minute into the serial console, so the run can be watched from the laptop
progress() { while sleep 60; do echo "==== $1: $(tr '\r' '\n' < out_final/$1.log 2>/dev/null | grep -E 'Rendered|Encoded' | tail -1)"; done; }
render() {
  local comp=$1 t0=$(date +%s)
  progress $comp &
  local pid=$!
  npx remotion render src/index.ts $comp out_final/$comp.mp4 --concurrency=$CONC > out_final/$comp.log 2>&1
  local rc=$?
  kill $pid
  echo "==== render $comp rc=$rc in $(( $(date +%s) - t0 )) s, concurrency $CONC ===="
  tail -2 out_final/$comp.log
  upload
  return $rc
}
fails=0
for c in ${COMPS//+/ }; do render $c || fails=$((fails + 1)); done
echo "==== all done, $fails failed ===="
exit $fails
