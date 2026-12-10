# Python's text I/O hides CRLF on read and doubles it on write (Windows)

**Symptom:** `manim/register.py` was meant to keep each file's line ends. A CRLF copy of `Root.tsx` came out LF in the
first test, and with the detection fixed but the write unchanged the result would have had `\r\r\n` everywhere.

**Cause:** this checkout uses `core.autocrlf=true`, so working files are CRLF. `Path.read_text()` opens in universal
newline mode and turns every `\r\n` into `\n`, so `"\r\n" in text` is always False. `Path.write_text()` on Windows
turns every `\n` into `\r\n`, so text that already holds `\r\n` gets `\r\r\n`. Measured with the manim venv's Python
3.12 and the system 3.14:

    Path('t.txt').write_text('a\r\nb\n', encoding='utf-8')  ->  b'a\r\r\nb\r\n'

**Fix:** read the line-end style from the bytes (`b"\r\n" in path.read_bytes()`), work on `\n` text, then write with
`write_text(text.replace("\n", nl), encoding="utf-8", newline="")` (no translation). `tests/test_manim_tools.py`
checks both a CRLF and an LF file.
