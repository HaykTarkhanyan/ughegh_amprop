# Fixing a final's sound without a new picture: an audio-only Remotion render needs a config without x264 settings

**Symptom:** `npx remotion render src/index.ts BullsCows out/final/BullsCows_audio.wav --codec=wav` stopped after 9 s:
`TypeError: You have set a x264 preset but the codec is "wav". Set the codec to "h264" or remove the Preset profile.`
(A first attempt piped the output through `grep -E "out/final|rror|Rendered"`; the message was hidden and the run
looked like a silent success with no file.)

**Cause:** `render/remotion.config.ts` sets `Config.setX264Preset("slow")` (and PNG frames, CRF 16) for the finals'
quality (DECISIONS #30); Remotion validates the preset against the codec and refuses an audio codec.

**Fix:** `render/remotion.audio.config.ts` (Rspack, overwrite, premount; no image format, CRF or preset) and
`--config=remotion.audio.config.ts`. Remotion's docs: "You can pass mp3, wav or aac as a codec. If you do it, an audio
file will be output". It still steps through all 4,139 frames to collect the audio, but on the laptop it took a few
minutes, against about 10 minutes of GCP for a full final. Then mux it onto the final with the video copied, and check
the video stream really is unchanged:

```bash
ffmpeg -i Final_old.mp4 -i Final_audio.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart Final.mp4
cmp <(ffmpeg -loglevel error -i Final.mp4 -map 0:v -c copy -f h264 -) <(ffmpeg -loglevel error -i Final_old.mp4 -map 0:v -c copy -f h264 -) && echo identical
```

bulls_cows, 2026-12-12: video stream identical, -14.2 LUFS (the GCP final was -14.1).
