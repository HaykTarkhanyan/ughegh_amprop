# Craft analysis: "Why You Can't Pull Two Interleaved Books Apart" (Profound Academy)

Source: https://www.youtube.com/shorts/xKneXe1zYgM, 64.5 s, uploaded 2026-12-05 (1,408 views, 30 likes on 2026-12-06).
Analysed from the 720x1280 download by a subagent on 2026-12-06 (saved by the main session: subagents cannot write
report files). The analyst could not listen: every sound call comes from spectrograms and levels; guesses are marked.

Method: frames every 0.5 s plus 10 fps strips around transitions; frame-to-frame change (ffmpeg `signalstats` YDIF)
and scene scores; audio `silencedetect`, `ebur128`, mid/side check, 20 ms level and spectral features, a flat-tone
detector, spectrograms lined up with the caption chunks (images in `analysis/`).

## 1. The video in one paragraph

A 64.5 s physics explainer: two books with interleaved pages can't be pulled apart because each page has to bend into
the stack, so pulling presses the pages together and friction grows with pressure, compounding page by page.

- **0-3 s, hook:** title claim; a finger slides one sheet off easily.
- **3-11.5, paradox:** arms pulling the shuffled books, zoom out to two people straining, "no glue anywhere".
- **11.5-17, the viewer's guess and what it predicts:** "twice the pages would hold twice as hard".
- **17-24.7, data that breaks it:** bar chart, counter rolls to x10,000, "so how does loose paper hold that much?".
- **25-41, mechanism** on a side-view diagram: pages bend, pulling straightens them, that presses them, pressure raises friction.
- **41-56, escalation:** each page is pressed by all the pages outside it; a glow spreads inward; "the grip doesn't add up, it multiplies".
- **56-64.5, control experiment and payoff:** tear out every other page, the pages no longer bend, the books slide apart. Ends on the last word, no outro.

## 2. Hook (0-3 s)

Frame 0 is complete: near-black background, a table edge with two sheets, a two-line title at 20-27% of the height
("YOU CAN'T PULL" white, "THESE BOOKS APART" orange #FA531C, heavy all-caps, about 1.4x the caption size). At 1.0-2.5 s
a cartoon finger slides the top sheet off; hard cut at 3.0 s to arms pulling interleaved books; the title stays to
about 4.6 s. The voice starts at 0.03 s. Why it works: an impossible-sounding claim about an everyday object, readable
with the sound off on frame 0; no intro or logo; an easy baseline then the contrast, so the paradox lands by 9 s; first
motion at 1 s, first cut at 3 s; the "why" is answered only in the last 8 s, with a test the viewer can do at home.

## 3. Pacing

| Measure | Value |
|---|---|
| Hard cuts | 2: at 3.0 s, and a match cut at 24.9 s at the peak of a push-in |
| Camera moves | 5, each 0.5-0.8 s and eased: zoom-out 7.0-7.8, push-in 24.3-24.9, pan + zoom 40.7-41.3, zoom-out 56.3-56.7, zoom-out 62.0-62.5 |
| Camera setups | 7: about 9.2 s average shot length; the longest 16.5 s, kept alive by the chart building on top |
| Visual events | about 37: about 5.7 per 10 s, one every 1.7 s |
| Caption swaps | 94 chunks: 14.6 per 10 s, one every 0.68 s |
| Motion | 39% of frames change visibly; only 3.7% fully still (characters keep a strain loop during holds) |

## 4. Visual style and motion

Flat vector, thick dark outlines, near-black background with a desaturated bookshelf and a vignette. One accent,
orange, used only for "the thing that matters" (title line 2, bars, counter, pressing arrows, pressure); white for
neutral things; cream for paper. Action in a band at 30-70% of the height, captions at 77%; the top 20-30% holds in
turn the hook title, the chart and counter, and "Follow for more". Diagrams are cropped hard so the interesting part
fills the width. Changes of scale are camera moves, not cuts: wide shot, push-in onto the books, a match cut at the
peak of the zoom to the schematic side view (24.3-24.9), a reverse zoom-out back to the real scene at the payoff.
Diagram techniques: an axis that draws itself; dashed "ghost" bars for what the naive guess predicts, which the solid
bars then overshoot (one runs off the top of the frame); a number ticker x5 -> x4,277 -> x10,000; one page highlighted
with a white dot tracing its bent path; lowercase labels that pop in; arrows (white = pull, orange = press) that grow
with the force; colour = pressure, a heat ramp spreading inward layer by layer; the stack thinning as pages go.
Transitions: only cuts and camera moves; no wipes, flashes, glitches or zoom-blur.

## 5. Captions

White heavy geometric sans (guess: Montserrat Black), ALL CAPS, thin drop shadow, no box, no word highlight. Small:
about 42 px at 1080x1920. One line, centred 40 px left of centre (guess: clear of the right-side buttons), at 77% of the
height. 1-4 words per screen (mean 2.34), 0.68 s per chunk, hard swaps. The same chunks are uploaded as a caption track.

## 6. Sound design

**Narration plus a handful of very quiet, sparse effects; no music.** The pauses drop to digital silence (-88 dBFS)
15+ times, so no music bed, ambience or room tone. Mono mix.

| # | Time (s) | Sound | Trigger | Level |
|---|---|---|---|---|
| S1 | 21.57-22.25 | chime, about C6 + G6 + C7, 0.7 s decay | the counter lands on x10,000 as the voice finishes "TIMES THE FORCE,"; rings into the pause | tail -30 dBFS peak 0.1 s in; attack masked by the voice |
| S2 | 24.30-25.15 | whoosh, a swell peaking at 24.7 | push-in from the wide shot and the match cut to the diagram; fills the only caption gap | -30 dBFS peak |
| S3 | 40.80-41.20 | short whoosh-in | camera pans and zooms onto the stack | -33 dBFS peak |
| S4 | 41.45-41.68 | soft ping, about 880 Hz | small arrows pop in on the stack | about -48 dB, barely there |
| S5 | 50.79-51.11 | ping, about 650 Hz | glow step one layer inward ("PAGE AFTER PAGE") | about -35 to -45 dB |
| S6 | 52.24-52.80 | ping, about 720 Hz (higher than S5) | the next glow step ("TOWARD THE MIDDLE,") | tail -44 dBFS |
| S7 | 54.68-55.83 | chord, A6 then C6 / G6 / C7, about 1.1 s | the stack goes white-hot on "IT MULTIPLIES." (the climax) | tail -42 dBFS |

Patterns: sparse (one per 9 s, 4 of 7 in the escalation and climax); each effect marks a reveal, not an entrance (a
number landing, a change of scale, a step of the escalation, the punchline); most things that appear get no sound
(bars, labels, arrows, both hard cuts, three zoom-outs); the escalation is pitched upward (650 -> 720 Hz -> a chord an
octave up); effects sit in or at the edge of narration gaps, rarely under a stressed word; very low in the mix
(narration peaks -1.3 dBTP; whooshes 28-31 dB under the narration peaks, ping tails about 40 dB under). Not used:
risers, impacts, ticks on the counter, clicks on caption changes, an end sting, stereo width.

Uncertain: a quiet broadband sound at 2.84-3.00 s before the hard cut; two tiny transients at 6.68 / 6.76 s; a low
tone of about 150 Hz under the last word.

Pauses: 20 longer than 0.15 s, 0.16-0.53 s (median 0.32 s), at clause or sentence ends. Voice: -13.0 LUFS, loudness
range 2.6 LU, true peak -1.3 dBTP (our ZkShort final: -14.1 LUFS, 3.2 LU, -0.6 dBTP); a dark notch at about 6-6.6 kHz
(guess: EQ or a TTS fingerprint); gated pauses (guess: TTS or a tightly edited voice-over).

## 7. Narration

Male, median pitch 124 Hz, lively intonation, talks to "you". 220 words in 64.6 s = 204 wpm. Script skeleton:
baseline; paradox; "you'd guess X, but then X predicts Y"; data that breaks Y; an explicit question; the mechanism in
three short causal steps; escalation ("doesn't add up, it multiplies"); a control experiment that removes the cause.
One number claim ("in lab tests, eight times as many sheets took about ten thousand times the force"), shown as a chart;
no source on screen or in the description.

## 8. Ending

No spoken call to action; a text-only "Follow for more" fades in at 56.2 s and out at 59.4 s (about 87% of the
runtime). The file ends 0.2 s after the last word: no end card. The last shot jumps back to frame 0's claim, which
works as a re-hook (guess whether deliberate).

## 9. Most adoptable techniques for us (ranked by impact vs effort)

1. Mix effects much quieter (whoosh gain about 0.1, i.e. about -30 dBFS peak; ding / chime 0.3; pluck / pop / tick
   0.15-0.2), judged on a phone speaker; if an effect is noticed as a separate event on first watch, it is too loud.
2. Few, motivated cues: about 6-8 per Short, only on reveals (whoosh = a change of scale; ding / chime = the key number
   lands; pluck = each escalation step; chord = the punchline); nothing on caption changes, labels or entrances;
   `sceneWhooshes()` only for changes of scale.
3. Cues in narration gaps: leave a 0.4-0.5 s pause before a big transition and let the whoosh fill it (start it about
   0.35 s before the cut); dings at the end of a word (aligned word times) so they ring into the pause.
4. A hook title from frame 0: a two-line claim for the first ~4.5 s, the second line in our accent, 1.3-1.5x the
   caption size, fully visible on frame 0; the voice starts within 0.1 s.
5. A number ticker that lands with a ding (1.0-1.3 s, ease-out, Armenian digit grouping); a bar that runs off the top.
6. A rising pitch ladder for escalation: pre-rendered pitched copies of pluck / ding (+0, +2, +4, +7, +12 semitones,
   ffmpeg `asetrate=48000*2^(n/12),aresample=48000`), one per step; chime + ding together on the climax word.
7. The script skeleton (section 7): "you'd guess X, but X would mean Y", then data that breaks Y; a control
   experiment as the ending.
8. Push-in + match cut + whoosh for scene-to-diagram moves (scale 1 -> ~3 over 15-18 frames, hard cut at the peak to
   the diagram easing 1.15 -> 1; reverse for the payoff).
9. Dashed "what you'd expect" ghost bars against the real bars (Bayes, regression to the mean, survivorship).
10. Make the invisible quantity visible with colour and size (colour intensity = the quantity, arrow size = strength,
    a dot tracing the path being explained).
11. Idle motion during holds longer than about 3 s (1-2% breathing scale, outline boil, a blink).
12. Upload the captions as a CC track; test a text "follow" prompt at about 87% of the runtime.

## 10. What not to copy

His look (dark library, orange, flat Western cartoon people: take only "one accent colour = the thing that
matters"); his captions (small, all caps, no highlight; ours are larger and highlight the spoken word, which helps
with Armenian TTS; all-caps Armenian is wider and harder to read); his speed (204 wpm in English; do not speed up the
Armenian narration); the unsourced claim (keep showing our sources); music (there is none here); dropping the end
card (keep ours short instead); the 4K upload (about 4x the render time for a gain we cannot measure).

## 11. Not determined

Effects mixed under the speech (stem separation would settle it: CPU-heavy, needs Hayk's OK); TTS or human narrator;
which effects library and caption font; the three uncertain sounds; the source of the "ten thousand times" claim.
The animation tool is now known: Manim (section 12).

## 12. It was made in Manim (added 2026-12-06)

The creator told Hayk on 2026-12-06 that the video is made in Manim (Python; 3Blue1Brown's engine or its community
fork). The caption, voice and effects tools are still unknown.

That explains why the moves in section 4 look effortless: most are Manim built-ins.

| In the video | Manim | Remotion (ours) |
|---|---|---|
| Push-in, zoom-out, match cut at the peak | `MovingCameraScene`, `self.camera.frame.animate.scale(...)` | a scale / translate on a wrapper around the scene (not in kit.tsx yet) |
| Counter x5 -> x10,000 | `DecimalNumber` + `ValueTracker` | `interpolate` + number formatting |
| Axis that draws itself | `Create(Axes(...))` | `evolvePath` (`@remotion/paths`) or stroke-dashoffset |
| Dashed ghost bars | `DashedVMobject` | SVG `stroke-dasharray` |
| A dot tracing a page's path | `MoveAlongPath`, `TracedPath` | `getPointAtLength` (already used for OwnVoice's air packets) |
| Heat ramp spreading inward | `interpolate_color` per layer | `interpolateColors` |
| One shape morphing into another | `Transform` (any two shapes) | `interpolatePath` (needs matching paths: Manim is clearly better here) |
| Equations | `MathTex` (LaTeX) | KaTeX to SVG (possible, heavier) |

What it does not change: DECISIONS #21. The engine is not what makes the video good. Section 9 is about direction:
one accent colour, camera moves for changes of scale, sparse quiet sound. Every move above except free-form morphs and
equations takes a few lines in Remotion. Manim is weakest exactly where our Shorts lean on the engine: large Armenian
captions with the spoken word highlighted on aligned times, two-line layout, photos. #21's escape hatch covers the
rest: render a math-heavy scene in Manim with a transparent background (`manim -t --format=webm`) and lay it over the
Remotion video with `<OffthreadVideo transparent>` (both checked in the docs on 2026-12-06). To start such a clip, use
the existing Manim setup in `sample_problems_qysu/animations/` (Manim CE in a uv venv, `NarratedScene`). Candidates:
N4 how Shazam works (spectrogram, Fourier peaks), Bayes-style math.
