# Reference: "Why a Sprinter Hides Behind the Team Until the Last 11 Seconds" (Profound Academy)

- Source: https://www.youtube.com/shorts/FydE0xtyl9Q
- Uploader: Profound Academy (the same channel as `../_reference_interleaved_books/`), uploaded 2026-12-10, 63 s,
  9:16 (uploaded at 2160x3840)
- At fetch time (2026-12-11): 1,083 views
- Topic: a cycling lead-out train; drafting halves the power, so the sprinter stays at the back until the last 11 s
- Why it is here: Hayk, 2026-12-11: "i like that each video on this channel uses the full screen instead of like us
  just doing it in a small box on top part also aniations are much more sophisticated although this is still just
  manim, pls learn from this". Write-up: `ANALYSIS.md`.

## Files

- `transcript.txt` - the creator's caption track, cleaned (`description.txt`, `meta.txt`: description and metadata)
- `frames/f_<t>s.jpg` - six full-res (1080x1920) frames: hook, highlight ring, grey rewind, air shield, power labels,
  countdown
- `analysis/contact_1fps_1.jpg`, `_2.jpg` - every second, labelled
- `analysis/six_moments.jpg` - the six frames side by side
- `analysis/strip_replay_15s.jpg`, `strip_air_34s.jpg` - 10 fps strips: the rewind, the air shield building
- `analysis/motion_by_row.png` - where on the screen the picture changes, this video against our glasses_lenses
  final (`analysis/scripts/motion_by_row.py`)
- `video.mp4` (1080x1920 VP9 + Opus, git-ignored), `video.en-*.vtt` (raw caption track, git-ignored)

## Re-fetch

```bash
bash ~/.claude/skills/youtube-reference/scripts/yt_fetch.sh "https://www.youtube.com/shorts/FydE0xtyl9Q" "<DEST>"   # metadata, captions
python ~/.claude/skills/youtube-reference/scripts/clean_vtt.py <DEST>/video.en-*.vtt <DEST>/transcript.txt          # the script skips the creator's track
yt-dlp --js-runtimes node -f "248+bestaudio" --merge-output-format mp4 --force-overwrites -o "<DEST>/video.%(ext)s" "https://www.youtube.com/shorts/FydE0xtyl9Q"
```

## Beat map

| time | voice | picture |
|---|---|---|
| 0-6 s | the fastest rider is at the very back, until the last 200 m | frame 0 = title "WHY IS THE FASTEST RIDER LAST?" over the race; ring and label "FASTEST" on the last rider |
| 6-15 s | teammates take turns leading until empty, then the sprinter wins | HUD appears (km to go, km/h); energy bars over riders drain; leaders peel off; the sprinter goes; finish line |
| 15-20 s | you'd expect the fastest to lead, so put the sprinter in front | the world turns grey and the race rewinds (counters run back to 1.9 km); colour returns |
| 20-25 s | at the same speed the sprinter is empty a km out | replay with the sprinter leading; his bar drains first |
| 25-31 s | why is leading so much harder? | grey rewind again |
| 31-46 s | 90% of the effort pushes air; the air behind already moves; half the power | power labels (603 W, 421 W, 325 W); white air streaks dense at the front; a glowing arc in front of the leader |
| 46-55 s | the team uses up its riders one at a time | leaders swap and peel off; speed climbs 52 -> 60 km/h |
| 55-63 s | a sprinter has 11 s flat out; they start at 60 km/h and end on the line | "11 s" countdown over the sprinter, 1,250 W; finish line at 0 s |
