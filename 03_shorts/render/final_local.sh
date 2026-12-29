# final of a studio Short: bash final_local.sh <short> <Id> <Name>   (full size, a 1:43 film took 14 min on the laptop on 24 Dec 2026; progress in logs/final_<short>.txt)
[ "$AIK_OK" = 1 ] || { echo "STOP: films do not render on Aik's laptop (DECISIONS #96). Use Colab: python -u cloud/t4.py <short>:<Id>:<Name>, or Google Cloud: cloud/finals.py. Only when Aik has said yes to the laptop: AIK_OK=1 bash $0 ..."; exit 3; }
set -eo pipefail
s=$1; id=$2; n=$3; cd /c/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/render; log=../../logs/final_$s.txt; : > $log
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))"
node pub_one.mjs $s >> $log 2>&1
python ../manim/lock.py $s-FINAL -- npx remotion render src/one_$s.tsx $id out/final/${n}_final_fullrange.mp4 --image-format=jpeg --jpeg-quality=95 --crf=16 --concurrency=2 --gl=angle --timeout=120000 --bundle-cache=false --public-dir=out/pub/$s >> $log 2>&1
ffmpeg -v error -y -i out/final/${n}_final_fullrange.mp4 -vf "scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 15 -preset fast -c:a copy -movflags +faststart out/final/${n}_final.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=width,height,color_range,color_space,nb_read_packets,r_frame_rate:format=duration,size -of default=nw=1 out/final/${n}_final.mp4
ffmpeg -hide_banner -nostats -i out/final/${n}_final.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:"
