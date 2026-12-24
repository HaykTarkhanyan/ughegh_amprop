# Single pictures of a 3D scene: render them as a film with gaps, not one by one

**Symptom:** A look of 45-65 pictures of a studio Short took 2-4 minutes on the laptop (three browser pages, processor at 100%) and 7-16 minutes on the cloud box, although a draft renders 3-4 frames a second.

**Cause:** `stills3.mjs` called `renderStill` once per picture. Each call opens a new page: it loads the bundle, compiles every shader, builds every shape, the environment light and the shadow map again, and draws one picture. A film keeps the page and only moves on.

**Fix:** `renderFrames({ frames: [390, 600, ...], outputDir: null, onFrameBuffer })` (Remotion 4.0.547) takes a list of single frames and keeps the pages open.

| | before | after |
|---|---|---|
| laptop, 19 pictures of Shazam | 42 s, 3 pages, normal priority | 22 s, 1 page, low priority, a draft waiting |
| per picture after the start | 2-3.5 s | about 1 s |

The pictures are the same: against the box's (`renderStill`, software drawing) only the arrow `→` (another fallback font on Linux) and hair-thin edges differ.

**Also learned that night**
- "The PC is at 100%" was not one program: about 25% Windows Defender, the rest spread over four Claude sessions with many tiny short-lived processes (`bash`, `sleep`, `ssh`), and one Python of another session stuck in an endless loop for 90 minutes. A draft on the graphics chip with one page takes only about 16% of the processor.
- Performance counters for processes with the same name (`python#7`) change their numbers between two samples; one of them pointed at an innocent server. Match by process id and by processor time used (`Win32_Process.UserModeTime`) before blaming anybody.
- Agents that wait too long in a queue build their own tools beside it (two wrote a preview without a browser). A long queue is a problem to solve, not to wait out.
