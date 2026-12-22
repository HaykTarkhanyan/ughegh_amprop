# a draft of a studio Short from the cloud box: bash draft.sh <short> <Id> <out name> [extra render flags]   (sound on; 648 x 1152)
s=$1; id=$2; name=$3; shift 3
python cloud/nbox.py run --short $s --out out/drafts/$s/nbox_$name -- bash -c "date +%s; npx remotion render src/studio_index.tsx $id res/$name.mp4 --scale=0.6 --image-format=jpeg --jpeg-quality=92 --crf=19 --concurrency=8 --gl=swangle --timeout=120000 $*; date +%s" > ../../logs/draft_$s.txt 2>&1; echo "rc $?" >> ../../logs/draft_$s.txt
