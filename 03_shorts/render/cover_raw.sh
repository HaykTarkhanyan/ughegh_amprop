# bare scenes of a 3D Short for its cover (no title, captions, labels; the picture lower, where the grids look): bash cover_raw.sh <short> <Id> <cy, about 1100> <frames...>
# -> out/covers/raw/<short>_<frame>.jpg, about 15 s each; then covers/covers.json {"title": ..., "raw": "<short>_<frame>.jpg", "zoom": 1.3, "centre": [0.47, 0.56]} and tools/make_covers.py
set -eo pipefail
s=$1; id=$2; cy=$3; shift 3; b=out/bundle/cover_$s; mkdir -p out/covers/raw
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))"
node pub_one.mjs $s > /dev/null; echo "{\"cover\":{\"cy\":$cy}}" > out/covers/p_$s.json
npx remotion bundle src/one_$s.tsx --bundle-cache=false --out-dir=$b --public-dir=out/pub/$s > /dev/null
for f in "$@"; do python ../manim/lock.py $s-cover -- npx remotion still $b $id out/covers/raw/${s}_$f.jpg --frame=$f --props=out/covers/p_$s.json --gl=angle --image-format=jpeg --jpeg-quality=95 --scale=1.25 --timeout=120000; done
