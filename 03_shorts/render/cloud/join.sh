# On the cloud box (sent by cloud/finals.py): waits for the sound and the pieces of one film, joins and checks them. Leaves in res/: final.mp4 (1080 x 1920, limited range), review.mp4 (720 wide), sheet.jpg, report.txt.
#   bash join.sh <bucket> <frames> <sound: job id, or gs path of a wav> <job id of piece 0> <job id of piece 1> ...
set -eo pipefail
B=$1; N=$2; S=$3; shift 3; mkdir -p p res; t0=$(date +%s)
fetch() { # <job id> <file on the box's shelf> <local name>
  while ! gcloud storage cp "gs://$B/nbox/done/$1/$2" "$3" --quiet 2>/dev/null; do
    r=$(gcloud storage cat "gs://$B/nbox/done/$1/rc.txt" 2>/dev/null || true)
    if [ -n "$r" ] && [ "$r" != "0" ]; then echo "job $1 failed (exit $r)"; exit 1; fi
    [ $(( $(date +%s) - t0 )) -lt 14400 ] || { echo "job $1: no result after 4 h"; exit 1; }
    sleep 20
  done
}
case $S in gs://*) gcloud storage cp "$S" p/sound.wav --quiet;; *) fetch "$S" sound.wav p/sound.wav;; esac
i=0; : > p/parts.txt
for j in "$@"; do f=part_$(printf %03d $i).mp4; fetch "$j" $f p/$f; echo "file '$f'" >> p/parts.txt; i=$((i+1)); done
echo "$i pieces and the sound are here"
# Remotion on this box writes BT.601 in limited range (tv); on the laptop it is full range. Taking one for the other washed out the colours of five films (2026-12-26), so an unexpected piece stops here.
r=$(ffprobe -v error -select_streams v -show_entries stream=color_range -of csv=p=0 p/part_000.mp4); [ "${r%%,*}" = "tv" ] || { echo "the pieces have colour range '$r', not tv"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i p/parts.txt -i p/sound.wav -map 0:v -map 1:a -vf "scale=in_range=limited:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=yuv420p" -color_range tv -colorspace bt709 \
  -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 15 -preset fast -c:a aac -b:a 320k -movflags +faststart res/final.mp4
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 res/final.mp4); n=${n%%,*}
ffprobe -v error -select_streams v -show_entries stream=width,height,color_range,r_frame_rate:format=duration,size -of default=nw=1 res/final.mp4 > res/report.txt
echo "frames $n of $N" | tee -a res/report.txt; [ "$n" = "$N" ]
# the same moments decoded from the pieces and from the final must look the same (mean difference of 255 steps; without the flags the converter darkens everything by 2.5)
for k in 000 $(printf %03d $((i/2))); do
  ffmpeg -v error -y -ss 2 -i p/part_$k.mp4 -frames:v 1 -vf "scale=270:480:in_range=limited:out_range=full:in_color_matrix=bt601:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=rgb24" -f rawvideo p/a.rgb
  ffmpeg -v error -y -ss $((10#$k * 10 + 2)) -i res/final.mp4 -frames:v 1 -vf "scale=270:480:in_range=limited:out_range=full:in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=rgb24" -f rawvideo p/b.rgb
  python3 -c "a=open('p/a.rgb','rb').read();b=open('p/b.rgb','rb').read();d=sum(abs(x-y) for x,y in zip(a,b))/len(a);print(f'colour difference {d:.2f}');raise SystemExit(d>1.5 or len(a)!=len(b))" | tee -a res/report.txt
done
ffmpeg -hide_banner -nostats -i res/final.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:" >> res/report.txt
ffmpeg -hide_banner -nostats -i res/final.mp4 -vf "scale=180:-2,blackdetect=d=0.05:pix_th=0.05,freezedetect=n=0.0005:d=4" -an -f null - 2>&1 | grep -E "black_start|freeze_(start|duration)" >> res/report.txt || true
ffmpeg -v error -y -i res/final.mp4 -vf "scale=720:-2:flags=lanczos" -c:v libx264 -crf 22 -preset fast -c:a copy -movflags +faststart res/review.mp4
ffmpeg -v error -y -i res/final.mp4 -vf "fps=1/3.6,scale=190:-2:in_range=limited:out_range=full,tile=12x4:padding=4" -frames:v 1 -q:v 3 res/sheet.jpg
cat res/report.txt
