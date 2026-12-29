# ONLY WITH AIK'S OK (DECISIONS #96): drafts go to Colab, python -u cloud/t4.py --scale 0.6 <short>:<Id>:<name>
# a draft of a studio Short on this laptop's GPU, one job at a time (manim/lock.py): about 1.2 frames a second, 35 min for 80 s, 1-2 GB of RAM
#   bash draft_local.sh <short> <Id> <out name>      (same place and size as draft.sh: out/drafts/<short>/nbox_<name>/<name>.mp4, 648 x 1152)
[ "$AIK_OK" = 1 ] || { echo "STOP: films do not render on Aik's laptop (DECISIONS #96). Use Colab: python -u cloud/t4.py --scale 0.6 <short>:<Id>:<Name>, or Google Cloud: cloud/finals.py. Only when Aik has said yes to the laptop: AIK_OK=1 bash $0 ..."; exit 3; }
s=$1; id=$2; name=$3
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))" || exit 1
mkdir -p out/drafts/$s/nbox_$name
node pub_one.mjs $s > /dev/null || exit 1
python ../manim/lock.py $s-draft -- npx remotion render src/one_$s.tsx $id out/drafts/$s/nbox_$name/$name.mp4 --scale=0.6 --image-format=jpeg --jpeg-quality=92 --crf=19 --concurrency=2 --gl=angle --public-dir=out/pub/$s --timeout=120000 > ../../logs/draftl_$s.txt 2>&1; echo "rc $?" >> ../../logs/draftl_$s.txt
