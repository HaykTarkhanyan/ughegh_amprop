# one look sample as a small film with sound, queued: bash film_books.sh <Id> [fps]   (out/books/<Id>.mp4, 648 x 1152, ~1-2 min; log: out/books/<Id>.txt)
id=$1; fps=${2:-30}; mkdir -p out/books; echo 'import { registerRoot } from "remotion"; import { Root } from "./books/index"; registerRoot(Root);' > src/one_book_lover.tsx
pub=$(node pub_one.mjs book_lover)
python ../manim/lock.py books-film-$id -- npx remotion render src/one_book_lover.tsx $id out/books/$id.mp4 --public-dir "$pub" --scale 0.6 --gl=angle --concurrency=1 --image-format=jpeg --jpeg-quality=92 --crf=20 --x264-preset=medium --every-nth-frame=$((30 / fps)) > out/books/$id.txt 2>&1; echo "rc $?" >> out/books/$id.txt; tail -3 out/books/$id.txt
