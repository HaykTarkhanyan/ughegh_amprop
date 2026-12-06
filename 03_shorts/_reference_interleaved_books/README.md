# Reference: "Why You Can't Pull Two Interleaved Books Apart" (Profound Academy)

- Source: https://www.youtube.com/shorts/xKneXe1zYgM
- Uploader: Profound Academy, uploaded 2026-12-05, 64.5 s, 9:16 (uploaded at 2160x3840)
- At fetch time (2026-12-06): 1,408 views, 30 likes
- Topic: why two books with interleaved pages can't be pulled apart (self-amplifying friction)
- Why it is here: reference for craft (pacing, motion, sound design) for our Shorts. Full write-up: `ANALYSIS.md`.

## Files

- `transcript.txt` - cleaned transcript (from the creator's own caption track, which matches the burned-in captions)
- `captions_timed.txt` - all 94 caption chunks with start/end times and audio level, plus words-per-minute stats
- `description.txt`, `meta.txt` - description and one-line metadata
- `frames/bNN_<beat>_<time>s.jpg` - 17 full-res (720x1280) frames, one per beat (see the beat map below)
- `analysis/` - images used for the analysis:
  - `contact_1fps_*.jpg` - every second of the video, labelled
  - `transitions_10fps_a/b.jpg` - 10 fps strips around the camera moves and cuts
  - `timeline_1..4.jpg` - spectrogram + audio level + visual-change curve, with caption chunks marked
  - `zoom_a/b/c.jpg` - zoomed spectrograms of the sound-effect candidates
  - `scripts/` - the throwaway Python used to make them (numpy, scipy, matplotlib, Pillow)
- `video.mp4` (720x1280 H.264 + Opus, git-ignored), `video.en-*.vtt` (raw caption track, git-ignored)

## Re-fetch

The skill script's `height<=720` filter picks 360x640 for vertical Shorts, so fetch the 720x1280 stream by format id:

```bash
bash ~/.claude/skills/youtube-reference/scripts/yt_fetch.sh "https://www.youtube.com/shorts/xKneXe1zYgM" "<DEST>"   # metadata, captions
yt-dlp --js-runtimes node -f "136+bestaudio" --merge-output-format mp4 -o "<DEST>/video.%(ext)s" "https://www.youtube.com/shorts/xKneXe1zYgM"
```

## Beat map

| Time (s) | Beat | Frame |
|---|---|---|
| 0.0-3.0 | Hook: title "YOU CAN'T PULL / THESE BOOKS APART", finger slides one sheet | b01 |
| 3.0-7.0 | Hard cut: close-up of arms pulling interleaved books | b02 |
| 7.0-7.8 | Fast zoom-out to the wide shot | b03 |
| 7.8-24.3 | Wide shot: two people straining; bar chart builds, counter x5 -> x10,000 with a chime (21.6) | b04-b07 |
| 24.3-24.9 | Push-in to the books + match cut to the side-view diagram, whoosh | b08 |
| 25-40.7 | Mechanism: labels, tracer dot, pull/press arrows, stack turns red | b09-b11 |
| 40.7-41.3 | Pan/zoom onto the stack, soft whoosh | - |
| 41.3-56.0 | Escalation: arrows grow, glow spreads layer by layer with rising pings, chord at "it multiplies" (54.7) | b12-b14 |
| 56.0-62.0 | Twist: tear every other page; "Follow for more" overlay 56.2-59.4 | b15-b16 |
| 62.0-64.5 | Zoom-out to the wide shot: the books slide apart. Video ends on the last word | b17 |
