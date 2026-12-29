# a draft of a studio Short in pieces of 30 s, each with its own place in the render queue, so that looks of others get in between (2026-12-24)
#   bash draft_parts.sh <short> <Id> <out name>      (same place and size as draft_local.sh; ~3 min a piece, 12-18 min for 2 min of film; then finish as usual)
# The scene is bundled once at the start: what somebody changes in the kit meanwhile cannot get into the second half. PAGES=1 keeps the processor cool (Aik, 2026-12-24: not at 100% for long). RANK=0..9 (default 5, like the looks: with many agents a later rank would never get its turn).
set -eo pipefail
[ "$AIK_OK" = 1 ] || { echo "STOP: films do not render on Aik's laptop (DECISIONS #96). Use Colab: python -u cloud/t4.py --scale 0.6 <short>:<Id>:<Name>, or Google Cloud: cloud/finals.py. Only when Aik has said yes to the laptop: AIK_OK=1 bash $0 ..."; exit 3; }
[ $# -eq 3 ] || { echo "bash draft_parts.sh <short> <Id> <out name>"; exit 2; }
s=$1; id=$2; name=$3; d=out/drafts/$s/nbox_$name; b=out/bundle/$name; log=../../logs/draftl_$s.txt; export RANK=${RANK:-5}
mkdir -p $d out/bundle; : > $log; trap 'echo "rc $?" >> $log' EXIT
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))"
p=$(node pub_one.mjs $s)
npx remotion bundle src/one_$s.tsx --bundle-cache=false --out-dir=$b --public-dir="$p" >> $log 2>&1
echo '{"audioOnly":true}' > $d/sound.json
nice -n 10 python ../manim/lock.py $s-sound -- npx remotion render $b $id $d/sound.wav --props=$d/sound.json --codec=wav --config=remotion.audio.config.ts --concurrency=1 --timeout=120000 >> $log 2>&1
n=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $d/sound.wav | python -c "print(round(float(input())*30))"); : > $d/parts.txt; i=0
for ((a=0; a<n; a+=900)); do
  z=$((a+899)); [ $z -lt $n ] || z=$((n-1)); f=part_$(printf %02d $i).mp4; i=$((i+1))
  nice -n 10 python ../manim/lock.py $s-draft$i -- npx remotion render $b $id $d/$f --frames=$a-$z --muted --scale=0.6 --image-format=jpeg --jpeg-quality=92 --crf=19 --concurrency=${PAGES:-1} --gl=angle --timeout=120000 >> $log 2>&1
  echo "file '$f'" >> $d/parts.txt; echo "piece $i: frames $a-$z of $n" >> $log
done
ffmpeg -v error -y -f concat -safe 0 -i $d/parts.txt -i $d/sound.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $d/$name.mp4 2>> $log
m=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $d/$name.mp4); echo "frames $m of $n" >> $log; [ "${m%%,*}" = "$n" ]
rm -f $d/part_[0-9][0-9].mp4 $d/parts.txt $d/sound.json $d/sound.wav; rm -r "out/bundle/$name"
