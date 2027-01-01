# The four samples as films, 648 x 1152, one after the other through the render lock (~1 min each on this laptop):   bash 04_everyday_science/styles/render.sh [Ids ...]
cd "$(dirname "$0")/../../03_shorts/render" || exit 1
mkdir -p out/everyday ../../04_everyday_science/styles/samples
echo 'import { registerRoot } from "remotion"; import { Root } from "./everyday/index"; registerRoot(Root);' > src/one_everyday_science.tsx
node pub_one.mjs everyday_science > /dev/null
for id in ${@:-EsTable EsScan EsCollage EsPrint}; do
  python ../manim/lock.py everyday-$id -- npx remotion render src/one_everyday_science.tsx $id out/everyday/$id.mp4 --public-dir=out/pub/everyday_science --scale=0.6 --image-format=jpeg --jpeg-quality=92 --crf=19 --x264-preset=medium --concurrency=1 --gl=angle --log=error || exit 1
  cp out/everyday/$id.mp4 ../../04_everyday_science/styles/samples/$id.mp4; ls -la out/everyday/$id.mp4
done
