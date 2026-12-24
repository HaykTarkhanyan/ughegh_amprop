# frames of a studio Short in the full-height format (the `full` prop of StudioShort): bash look_full.sh <short> <Id> <times...>   -> out/full/<short>/sheet.jpg, log.txt; ~10 s + 1-2 s a picture
# FULL='{"cy":800,"zoom":1.15,"cap":"pop"}' to try other numbers
s=$1; id=$2; shift 2; o=out/full/$s; mkdir -p $o; F=${FULL:-'{"cy":800,"zoom":1.15,"cap":"pop"}'}
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s'))" || exit 1
python ../manim/lock.py $s-look -- node stills3.mjs --gl angle --scale 0.5 --cols 7 --out $o --entry src/one_$s.tsx --props "{\"full\":$F}" $id "$@" > $o/log.txt 2>&1; echo "rc $?" >> $o/log.txt; grep -v -e Clock -e swiftshader -e three.core $o/log.txt | tail -4
