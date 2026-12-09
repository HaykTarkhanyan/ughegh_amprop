# prototypes

Small test decks for the shared preamble; not presented.

| File | What it is | When you would re-run it |
|---|---|---|
| `min.tex` | One frame with nothing but `common/preamble.tex`. Added 2026-10-27 while finding the font-path problem (`_learnings/2026-10-27-0415_lualatex_font_from_other_book_folder.md`). | After changing the preamble's fonts or packages: `python 01_idiot_brain/slides/common/build_deck.py prototypes --tex min.tex --slides 02_power_of_habit/slides` (~7 s) |
