# one frame of several Shorts with and without the finish of look.tsx, for comparing: bash ab.sh <out dir> "<short> <Id> <time>" ...   (one queue slot for all)
o=$1; shift; mkdir -p $o
for x in "$@"; do set -- $x
  python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$1.tsx','w',encoding='utf-8').write(nbox.one_entry('$1'))" || exit 1
  for L in 1 2; do python ../manim/lock.py ab-$1 -- node stills3.mjs --gl angle --scale 0.6 --look $L --out $o/$1_$L --entry src/one_$1.tsx $2 $3 2>&1 | grep -v -e Clock -e lock | tail -2; done
done
