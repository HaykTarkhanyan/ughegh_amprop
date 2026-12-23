# re-render a few seconds of a finished draft and splice them in; picture only, the sound stays (about 1 min for 3 s instead of 7-10 min for the whole draft)
#   bash patch_draft.sh <short> <Id> <out name> <from s> <to s>      then finish as after draft_local.sh; the draft before it stays as <name>_before.mp4
# Drafts only: a final is always one render.
set -e
s=$1; id=$2; name=$3; d=out/drafts/$s/nbox_$name; f=$d/$name.mp4; log=../../logs/patchl_$s.txt
a=$(python -c "print(round($4*30))"); b=$(python -c "print(round($5*30))")
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))"
node pub_one.mjs $s > /dev/null
python ../manim/lock.py $s-patch -- npx remotion render src/one_$s.tsx $id $d/patch.mp4 --frames=$a-$((b-1)) --muted --scale=0.6 --image-format=jpeg --jpeg-quality=92 --crf=17 --concurrency=2 --gl=angle --public-dir=out/pub/$s --timeout=120000 > $log 2>&1
cp $f $d/${name}_before.mp4
ffmpeg -v error -y -i $d/${name}_before.mp4 -i $d/patch.mp4 -filter_complex "[0:v]trim=end_frame=$a,setpts=PTS-STARTPTS[x];[1:v]setpts=PTS-STARTPTS[y];[0:v]trim=start_frame=$b,setpts=PTS-STARTPTS[z];[x][y][z]concat=n=3:v=1[v]" -map "[v]" -map 0:a -c:v libx264 -crf 18 -preset fast -c:a copy -movflags +faststart $f
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $f); m=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $d/${name}_before.mp4)
echo "frames before $m, after $n, patched $a-$((b-1))"; [ "${n%%,*}" = "${m%%,*}" ]
