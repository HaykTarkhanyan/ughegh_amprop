# YouTube takes a Short's upright cover only after it has processed the video

**Symptom** The road to Amberd (27 December 2026): the log said "YouTube thumbnail set", the API said `hasCustomThumbnail: True`, and the Shorts tab still showed a frame chosen by YouTube (`oar2.jpg`). Aik noticed it.

**Cause** `publish.py` sent the cover 4 seconds after the upload. YouTube then makes only the wide versions. The API's revision history, 3 November 2026: `thumbnails.set` supports custom thumbnails for Shorts "after video processing is complete", and the upright one is the new property `shortsAspectRatio`.

**Evidence** 11 Shorts whose covers were set by hand in Studio on 24 December all had `shortsAspectRatio`; amberd_road had not. The same call again, hours later: `shortsAspectRatio` (1080 x 1920) in the answer at once, `sardefault.jpg` 404 -> 200.

**Consequences**
- `hasCustomThumbnail` proves nothing for a Short. Check `snippet.thumbnails.shortsAspectRatio`.
- `publish.py post` now waits for `processingStatus: succeeded`, sets the cover and checks for the upright version; `publish.py check` looks at every published Short.
- "The call did not fail" is not "the viewer sees it": look at what the platform shows after every post.
