# Inserting a new DECISIONS.md entry above "## N." eats the old heading's prefix

**Symptom:** after adding entry #47 with Edit (old_string `Newest at the top.\n\n## 46.`), the old entry's heading
read ` Manim Shorts: previews and drafts ...` with no `## 46.`. The same thing happened earlier with #44 and #45, and
commit 10137f5 went out with broken headings.

**Cause:** the anchor included the start of the next heading (`## 46.`) to make it unique, and the new text ended with
the new entry but did not repeat the anchor's tail, so the replacement dropped it.

**Consequences / fix:** when an edit's anchor ends inside a heading, the new text must end with that same heading
text. Simpler: anchor on `Newest at the top.\n\n` only and insert the entry right after it. After every insert, check
the headings: `grep -n "^## [0-9]*\." DECISIONS.md | head -5` must count down without gaps.
