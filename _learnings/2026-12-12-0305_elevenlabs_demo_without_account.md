# ElevenLabs can be tried in Armenian without an account, and the audio saved from the network response

**What:** elevenlabs.io/text-to-speech/armenian has an "Enter your own text" box (up to 1,000 characters), a voice
picker and a Play button. It needs no login and costs nothing. Behind it the page calls
`POST https://api.elevenlabs.io/v1/text-to-speech/<voice id>/stream/with-timestamps/anonymous` with
`{"text": ..., "model_id": "eleven_v4", "voice_settings": {"speed": 1}, "hcaptcha_token": ..., "language_code": "hy"}`,
so it tests the paid model, not a weaker demo one. Used on 2026-12-12 for DECISIONS #66.

**Gotchas:**

- The page's Download button stayed disabled during playback, and the `<audio>` element plays a MediaSource
  `blob:` URL, which `fetch()` in the page refuses ("Failed to fetch"). Save the network response instead.
- One Play produced two requests, one for Brian (the voice clicked) and one for Laura. Read each request's body
  to see which voice and text it carried.
- Playwright MCP writes files only under the repo (`.playwright-mcp/` or the repo root), not the scratchpad. Save
  there by exact name, then move the file out.

**How (Playwright MCP):** fill the text box, click Play, then `browser_network_requests` with filter
`text-to-speech` and `browser_network_request <n> part=response-body filename=.playwright-mcp/el_<n>.txt`. The body
is JSON objects one after another, each with `audio_base64` (an mp3 piece) and the character timings. Decode:

```python
import base64, json
raw = open("el_401.txt", encoding="utf-8").read()
dec, i, audio = json.JSONDecoder(), 0, b""
while i < len(raw):
    while i < len(raw) and raw[i] in " \r\n\t":
        i += 1
    if i >= len(raw):
        break
    obj, i = dec.raw_decode(raw, i)
    audio += base64.b64decode(obj.get("audio_base64") or "")
open("clip.mp3", "wb").write(audio)
```

Result: 20 pieces, 428 KB, 26.7 s of mp3 for 369 Armenian characters.
