# frames of the book channel's look samples on this laptop's GPU, queued behind other renders: bash look_books.sh <Id> <times...>  (out/books/<Id>/sheet.jpg, log.txt)
id=$1; shift; o=out/books/$id; mkdir -p $o; echo 'import { registerRoot } from "remotion"; import { Root } from "./books/index"; registerRoot(Root);' > src/one_book_lover.tsx
python ../manim/lock.py books-$id -- node stills3.mjs --gl angle --scale 0.5 --cols 6 --out $o --entry src/one_book_lover.tsx $id "$@" > $o/log.txt 2>&1; echo "rc $?" >> $o/log.txt; grep -v -e Clock -e three.core $o/log.txt | tail -5
