# type check of one studio Short, one check at a time for the RAM: bash types.sh <short>   (10-40 s; prints nothing but the errors)
python -X utf8 -c "
import sys; sys.path.insert(0,'cloud'); import nbox, json
open('src/one_$1.tsx','w',encoding='utf-8').write(nbox.one_entry('$1')); json.dump({'extends':'./tsconfig.json','include':['src/one_$1.tsx']},open('tsconfig.one_$1.json','w'))" || exit 1
LOCK_NAME=types python ../manim/lock.py $1-types -- npx tsc --noEmit -p tsconfig.one_$1.json 2>&1 | grep -v '^\[lock\]' | head -30; echo "types checked"
