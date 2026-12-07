# Codex's report files lost every Armenian character (written as "?")

**Symptom:** the 16 reports Codex wrote on 2026-12-07 (`03_shorts/<short>/CODEX_FACTCHECK.md` for the five chapter-1
Shorts, `CODEX_ONSCREEN_CHECK.md` for eleven drafts) contain no Armenian at all: every quoted script line, label and
em dash is a run of `?`. Counted with Python: 0 Armenian characters and 147-782 `?` per file, against 527 Armenian
characters in the 6 Dec yawning report written the same way (`codex exec`, gpt-6.1-terra, prompt on stdin, Git Bash).

**Cause (likely, not proven):** Codex wrote the files from its own shell on Windows through a path that encodes with
the ANSI code page (PowerShell's `Set-Content` / `Out-File` without `-Encoding utf8`, or Python without
`encoding="utf-8"`), which turns characters outside cp1252 into `?`. The prompt did not say how to write files.

**Consequences:**
- The findings stayed usable: each names the beat key and the scene line and describes the problem in English, so
  the fixes could be located. But Codex's exact suggested Armenian wording, and the letters it gave for the QWERTY
  keyboard, were lost (the keyboard letters were re-read from kbdlayout.info/kbdarmph instead).
- Next time, add to every Codex prompt that writes files: "Write every file as UTF-8 (in Python:
  `open(path, "w", encoding="utf-8")`; never PowerShell `Set-Content`/`Out-File` without `-Encoding utf8`)", and right
  after the run count Armenian characters in one report before relying on it.
