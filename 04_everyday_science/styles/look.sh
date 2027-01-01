# Frames of a style sample on this laptop's graphics chip, queued behind everybody else's renders (manim/lock.py):
#   bash 04_everyday_science/styles/look.sh <Id> <times ...>     e.g. EsTable 0 2.9 5 8      -> 03_shorts/render/out/everyday/<Id>/sheet.jpg and t*.jpg
cd "$(dirname "$0")/../../03_shorts/render" || exit 1
id=$1; shift
mkdir -p out/everyday/$id
echo 'import { registerRoot } from "remotion"; import { Root } from "./everyday/index"; registerRoot(Root);' > src/one_everyday_science.tsx
echo '{"extends":"./tsconfig.json","include":["src/one_everyday_science.tsx"]}' > tsconfig.one_everyday_science.json
LOCK_NAME=types python ../manim/lock.py everyday-types -- npx tsc --noEmit -p tsconfig.one_everyday_science.json 2>&1 | grep -v "^\[lock\]" | head -20
RANK=5 python ../manim/lock.py everyday-look -- node stills3.mjs --gl angle --scale ${SCALE:-0.5} --cols ${COLS:-6} --out out/everyday/$id --entry src/one_everyday_science.tsx $id "$@" 2>&1 | grep -v -e Clock -e swiftshader
