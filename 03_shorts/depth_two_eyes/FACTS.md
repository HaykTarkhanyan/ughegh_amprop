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

## Claims

| # | Claim (as the script uses it) | Source | Confidence |
|---|---|---|---|
| 1 | The two eyes see two different pictures; a finger jumps when you switch eyes | DP (binocular disparity); the finger test is the standard demonstration | high |
| 2 | The eyes are about 6 cm apart | PD: means 6.17 cm (women), 6.40 cm (men) | high |
| 3 | The brain compares the pictures and gets distance from the difference | DP: stereopsis | high |
| 4 | Nearer object, bigger difference; bring the finger closer and the jump grows | DP; geometry (the angle between the two lines of sight grows as the object comes closer) | high |
| 5 | One flat picture per eye is enough for the brain to build depth | WH (stereoscope, 1838) | high |
| 6 | 3D cinema glasses and VR headsets work this way | Both deliver a separate image to each eye (polarised or shutter glasses; one screen area per eye in a headset). Standard. | high |
| 7 | Far away the two pictures are almost the same, and the brain leans on other cues | DP: disparity falls with distance; monocular cues | high |
| 8 | With one eye the world is not flat; the same cues still work | DP: monocular cues | high |
| 9 | The second eye adds precision up close, where the hands work | DP: stereopsis is most useful at near distances; phrased loosely on purpose (no number) | high (as phrased) |

## Numbers on screen

- `մոտ 6 սմ` (claim 2); the source line gives the survey means as 6,2-6,4 սմ.

## Left out

- How common stereoblindness is: no reliable adult figure found (only a children's study, PMC6837395), so no number.
- Needle threading as proof: plausible but not sourced here, so the script only says "where your hands work".
- Ararat: used as a far object only (Yerevan view); its distance is not given in the voice.
