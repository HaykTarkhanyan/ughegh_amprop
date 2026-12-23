# Depth from two eyes: fact sheet

Checked on 2026-12-19 in a Claude Code session, in the sources themselves (pages read, not search snippets).

## Verdict on the premise

**True.** Each eye sees the scene from a slightly different place, the brain uses the difference (binocular
disparity) as a depth cue (stereopsis), and the cue is strongest up close. Depth does not vanish with one eye: monocular
cues (size, overlap, perspective, haze, motion parallax) keep working. The script says both.

## Sources

- **PD**: Wikipedia, "Pupillary distance" (read 2026-12-19): 2012 US Army anthropometric survey, mean IPD 61.7 mm for
  women and 64.0 mm for men. https://en.wikipedia.org/wiki/Pupillary_distance
- **DP**: Wikipedia, "Depth perception" (read 2026-12-19): stereopsis from binocular disparity; disparity shrinks with
  distance; monocular cues (relative size, occlusion, texture gradient, linear perspective, aerial perspective,
  motion parallax) give depth with one eye; convergence works under about 10 m. https://en.wikipedia.org/wiki/Depth_perception
- **WH**: Wheatstone C. "Contributions to the physiology of vision. Part the first. On some remarkable, and hitherto
  unobserved, phenomena of binocular vision." *Phil. Trans. R. Soc.* 128:371-394, 1838 (presented to the Royal Society
  in 1838; history in PMC6802785). The mirror stereoscope: two flat drawings, one per eye, seen as one solid shape.

- **MEL**: Melmoth D. R., Finlay A. L., Morgan M. J., Grant S. "Grasping deficits and adaptations in adults with stereo
  vision losses." *IOVS* 2009 (City, University of London open access, found 2026-12-20): reaching and grasping are
  slower and less accurate without stereo vision, and normal adults lose accuracy when they cover one eye.
  https://openaccess.city.ac.uk/id/eprint/3279/1/Melmothetal_IOVS-08-3229.pdf

## Claims

| # | Claim (as the script uses it) | Source | Confidence |
|---|---|---|---|
| 1 | The two eyes see two different pictures; a finger jumps against the background when you switch eyes | DP (binocular disparity); the finger test is the standard demonstration | high |
| 2 | The eyes are about 6 cm apart | PD: means 6.17 cm (women), 6.40 cm (men) | high |
| 3 | The brain compares the pictures and gets distance from the difference | DP: stereopsis | high |
| 4 | Nearer object, bigger difference; bring the finger closer and the jump grows | DP; geometry (the angle between the two lines of sight grows as the object comes closer) | high |
| 5 | One flat picture per eye is enough for the brain to build depth | WH (stereoscope, 1838) | high |
| 6 | 3D cinema glasses and VR headsets work this way | Both deliver a separate image to each eye (polarised or shutter glasses; one screen area per eye in a headset). Standard. | high |
| 7 | Far away the two pictures are almost the same, and the brain leans on other cues | DP: disparity falls with distance; monocular cues | high |
| 8 | With one eye the world is not flat; the same cues still work | DP: monocular cues | high |
| 9 | The second eye adds precision up close, where the hands work | DP: stereopsis is most useful at near distances; phrased loosely on purpose (no number) | high (as phrased) |
| 10 | The two-pens test: touching two pen tips quickly is harder with one eye closed | MEL (grasping cylinders with one eye is less accurate on average, not a sure miss; MEL did not test two pen tips, so the evidence for this task is indirect); the pens test is a common demo. The voice and the title say "harder"; the miss in the picture is tagged as an example | medium (indirect evidence) |
| 11 | The two lines of sight make a big angle on a near object and a small one on a far one | Geometry. The scene (v3) draws the true angle for eyes 6.2 cm apart: 24° at about 14 cm, 50° at about 7 cm, 5° at about 70 cm, close to 0° for a mountain | high |

## Numbers on screen

- `մոտ 6 սմ` (claim 2); the source line gives the survey means as 6,2-6,4 սմ.
- The angle tag (claim 11): computed in the scene from the distance, `2·atan(3.1 սմ / distance)`; `մոտ 14 սմ` is the finger's distance in the same
  scale (the figure's eyes are 16 cm apart, so 1 m of the scene is 38.75 cm). `անկյունը՝ մոտ 0°` in the far beat.
- The eye pictures are rendered from the two eye positions, so the finger's jump is the true one.

## Left out

- Where the eyes look: a point you look straight at has zero disparity at any distance, so the "difference" is always
  against something else, here the background. The voice says it once, in the hook («ֆոնի համեմատ»); the eye pictures
  show the finger against a striped background (Codex recheck, 2026-12-20).
- How common stereoblindness is: no reliable adult figure found (only a children's study, PMC6837395), so no number.
- Needle threading as proof: plausible but not sourced here, so the script only says "where your hands work".
- Ararat: used as a far object only (Yerevan view: the big peak Masis on the right, the small one, Sis, on the left); its
  distance is not given in the voice.
