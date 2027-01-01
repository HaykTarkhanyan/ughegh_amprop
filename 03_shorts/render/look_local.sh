# frames of a studio Short on this laptop's GPU, one job at a time (manim/lock.py queues them): for when the cloud quota is taken
#   bash look_local.sh <short> <Id> <times...>      (out/nbox/<short>/log.txt and sheet.jpg; the look before: sheet_before.jpg; a crash ends logs/nb_<short>.txt with rc 1)
s=$1; id=$2; shift 2
o=out/nbox/$s; mkdir -p $o
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox, json
open('src/one_$s.tsx','w',encoding='utf-8').write(nbox.one_entry('$s')); json.dump({'extends':'./tsconfig.json','include':['src/one_$s.tsx']},open('tsconfig.one_$s.json','w'))" || exit 1
# the type check needs no graphics chip, so it runs before the queue (one at a time, for the RAM); three pictures at once (stills3.mjs --tabs)
LOCK_NAME=types python ../manim/lock.py $s-types -- npx tsc --noEmit -p tsconfig.one_$s.json 2>&1 | grep -v "^\[lock\]" | head -20 > $o/log.txt
python ../manim/lock.py $s-look -- bash -c "set -o pipefail; node stills3.mjs --gl angle --scale 0.5 --cols 7 --out $o --entry src/one_$s.tsx $id $* 2>&1 | grep -v -e Clock -e swiftshader -e three.core >> $o/log.txt" > ../../logs/nb_$s.txt 2>&1; echo "rc $?" >> ../../logs/nb_$s.txt
if grep -q "error TS" $o/log.txt; then echo "TYPE ERRORS in $s:"; grep "error TS" $o/log.txt | head -5; exit 1; fi  # the pictures come anyway, so say it here
