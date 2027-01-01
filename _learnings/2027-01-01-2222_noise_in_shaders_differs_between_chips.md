# Noise in a shader has to be made of whole numbers, or single tiles jump on another graphics chip

**Corrected the same night: this was not the cause of the squares.** Draft 3 had the whole-number hash and the squares were there again; the real cause is in `2027-01-01-2312_invisible_svg_darkens_its_box_on_the_t4.md`. That a one-line hash can differ between chips stays a fair reason for `h21`, but nobody has seen it happen here.

**Symptom** In draft 2 of stone_symphony (rendered on Colab's T4) dark squares of about 84 x 75 pixels stood in the sky over the valley. The same frames on the laptop's Iris Xe had none.

**Cause** The usual one-line hash, `fract(p * vec2(123.34, 456.21))`. A tile of value noise needs the same random number at a corner that the next tile computes for it. The compiler may turn `(i + 1) * 123.34` into `i * 123.34 + 123.34`; the last digit differs, and when the product lies next to a whole number `fract` turns 0.9999 into 0.0001. Then that corner gets another number in one tile only, and the tile jumps.

**Consequences** `h21` in `render/src/three/parts/rocklight.tsx` now multiplies and mixes unsigned integers, which every chip does exactly. Any new shader takes that one. A look on the laptop does not prove what the cloud will draw: the draft has to be looked at too.
