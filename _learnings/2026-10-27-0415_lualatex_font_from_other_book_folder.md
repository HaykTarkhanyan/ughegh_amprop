# LuaLaTeX: the Idiot Brain fonts, loaded from the Power of Habit folder, failed at PDF write

**Symptom**
Every build of the new `02_power_of_habit/slides` decks failed at the very end, after the memory statistics:

```
! error:  (file ) (type 2): cannot find file ''
!  ==> Fatal error occurred, no output PDF file produced!
```

The fonts loaded fine (fontspec logged `Font family 'Mardoto(0)' created`), and the frames were typeset; only writing the PDF failed.

**Bisected with one-frame test files** (beamer + `\usepackage{fontspec}` + one `\setsansfont{Mardoto}[Path=..., Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold]` + one frame; built in `02_power_of_habit/slides/prototypes/`, the throwaway copies were not kept):

| Test | Font path for `Mardoto-*.ttf` | Result |
|---|---|---|
| `min2.tex` | `../../../01_idiot_brain/banner/assets/fonts/` | fails |
| `min3.tex` | `C:/Users/hayk_/.../01_idiot_brain/banner/assets/fonts/` (absolute) | fails |
| `min4.tex` | `fonts_copy/` (byte-identical copies of the same two files) | OK |

The Idiot Brain decks load the very same files as `../../banner/assets/fonts/` and build fine (prototype deck rebuilt OK on 2026-10-27 after the folder renumbering).

**Cause:** not verified. My guess is luaotfload's font cache: it remembers these files under the path the Idiot Brain decks use, and a load of the same file through another path finds the cached entry and then cannot locate the file to embed. It is not the path depth: the absolute path fails too.

**Fix / consequence:** `02_power_of_habit/slides/common/fonts/` holds its own copy of the four Mardoto weights (270 KB), and the preamble loads `../common/fonts/`. Each book's slides now carry their own fonts. If a third book shares the fonts, start with a local copy too instead of a path into another book.
