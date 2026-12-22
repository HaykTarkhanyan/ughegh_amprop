#!/bin/bash
# GCE startup script: a box that runs Node render jobs for this folder until it is idle (DECISIONS #77). Keep the file LF-only.
# For the three.js Shorts: their frames need WebGL, here drawn by the CPU (--gl=swangle). Client: cloud/nbox.py.
# Metadata: bucket (no gs://), jobs (at once), idle (minutes). gs://<bucket>/nbox/pkg.tar.gz holds package.json and package-lock.json.
# A job is gs://<bucket>/nbox/jobs/<id>.tar.gz: src/, public/, the .mjs files and cmd.sh; what cmd.sh leaves in res/ goes to
# gs://<bucket>/nbox/done/<id>/ with log.txt, and rc.txt last. Powers off when idle; --max-run-duration deletes it in any case.
exec > >(tee -a /var/log/job.log) 2>&1
export HOME=/root
META=http://metadata.google.internal/computeMetadata/v1/instance/attributes
meta() { curl -s -H "Metadata-Flavor: Google" $META/$1; }
B=$(meta bucket); JOBS=$(meta jobs); IDLE=$(meta idle)
NODE_V=v26.13.0
finish() { echo "==== exit $? at $(date -u +%H:%M:%S) UTC ===="; gcloud storage cp /var/log/job.log gs://$B/nbox/server.log; shutdown -h now; }
trap finish EXIT
set -e
echo "==== start $(date -u +%H:%M:%S) UTC, $(nproc) CPUs ===="
apt-get update -qq
apt-get install -y -qq xz-utils libatomic1 ffmpeg fonts-dejavu-core fonts-noto-core libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2 libxrandr2 \
  libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 libatk-bridge2.0-0 > /dev/null
curl -fsSL https://nodejs.org/dist/$NODE_V/node-$NODE_V-linux-x64.tar.xz | tar -xJ -C /usr/local --strip-components=1
mkdir -p /root/base /root/jobs && cd /root/base
gcloud storage cp gs://$B/nbox/pkg.tar.gz . && tar xzf pkg.tar.gz
npm ci --no-audit --no-fund > /dev/null
npx remotion browser ensure
echo "==== setup done $(date -u +%H:%M:%S) UTC, serving gs://$B/nbox ===="
set +e
run() {
  local id=$1 d=/root/jobs/$1 t0=$(date +%s)
  mkdir -p $d && cd $d && tar xzf ../$id.tar.gz && cp /root/base/package.json . && ln -s /root/base/node_modules node_modules && ln -s /root/base/.remotion .remotion 2>/dev/null
  mkdir -p res
  ( while sleep 20; do gcloud storage cp res/log.txt gs://$B/nbox/done/$id/log.txt --quiet 2>/dev/null; done ) & local w=$!
  bash cmd.sh > res/log.txt 2>&1; local rc=$?
  kill $w
  gcloud storage cp -r "res/*" gs://$B/nbox/done/$id/ --quiet
  echo $rc > rc.txt && gcloud storage cp rc.txt gs://$B/nbox/done/$id/rc.txt --quiet
  echo "==== job $id rc=$rc in $(( $(date +%s) - t0 )) s ===="
}
last=$(date +%s)
while true; do
  for j in $(gcloud storage ls "gs://$B/nbox/jobs/*.tar.gz" 2>/dev/null); do
    while [ $(jobs -rp | wc -l) -ge $JOBS ]; do sleep 1; done
    id=$(basename $j .tar.gz)
    gcloud storage cp $j /root/jobs/$id.tar.gz --quiet && gcloud storage rm $j --quiet && { echo "==== job $id started ===="; run $id & }
  done
  [ $(jobs -rp | wc -l) -gt 0 ] && last=$(date +%s)
  [ $(( $(date +%s) - last )) -gt $(( IDLE * 60 )) ] && { echo "==== idle $IDLE min, stopping ===="; exit 0; }
  sleep 2
done
