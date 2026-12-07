# A `while read` loop over a heredoc loses lines when the loop body runs npx (Remotion)

**Symptom:** a batch script rendered eight drafts with `while IFS='|' read -r short comp title; do ... npx remotion
render ...; done <<'EOF'` and got garbled names: `reniShoe` (Areni shoe), `ap_years` (leap years), `els` (luggage
wheels), `ession` (regression); IKEA effect never ran; one render landed in `render/to.mp4`. Three of eight came out
right (2026-12-08, Q31 drafts).

**Cause:** the loop's input is the heredoc on stdin, and `npx` (or Remotion under it) also reads stdin, so each render
swallowed part of the following lines before `read` got them.

**Fix:** loop over a bash array (`for spec in "${LIST[@]}"; do IFS=: read -r a b c <<< "$spec"`) and give every
command in the body `< /dev/null`. The rerun (`drafts_parked8b.sh` pattern) rendered all of them cleanly.
