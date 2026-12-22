# frames of a studio Short from the cloud box: bash look.sh <short> <Id> <times...>   (type check first; frames land in out/nbox/<short>/)
s=$1; id=$2; shift 2
python cloud/nbox.py run --short $s --out out/nbox/$s -- bash -c "npx tsc --noEmit -p tsconfig.studio.json | head -20; node stills3.mjs --gl swangle --scale 0.5 --cols 7 --out res --entry src/studio_index.tsx $id $* | grep -v -e Clock -e swiftshader -e three.core" > ../../logs/nb_$s.txt 2>&1; echo "rc $?" >> ../../logs/nb_$s.txt
