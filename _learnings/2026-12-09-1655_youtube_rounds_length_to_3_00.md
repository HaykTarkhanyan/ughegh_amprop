# YouTube reported a 179.1 s Short as 3:00 and still filed it as a Short

**Symptom:** kids_tv's final is 179.136 s by ffprobe (composition 179.107 s, 0.9 s under the 3-minute Shorts limit).
After the upload, the Data API gave `contentDetails.duration = PT3M`, i.e. exactly 180 s.

**Check:** `https://www.youtube.com/shorts/<id>` stayed on the `/shorts/` URL (a video that is not a Short redirects
to `/watch?v=`), so YouTube filed it as a Short (2026-12-09, `qWFYf_1B6fI`).

**Consequences:** YouTube rounds the length up to whole seconds, so a Short ending in the last second before 3:00 is
reported as 3:00. That still passed, but there is no margin left: keep a Short at least a second under 3:00 (179 s by
ffprobe at most) and check the `/shorts/` URL after every upload of a long Short.
