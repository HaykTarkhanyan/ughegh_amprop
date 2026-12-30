# revolver: «Երկու փամփուշտ», two bullets side by side

**Status (30 December 2026): finished with voice, not posted anywhere.** Aik moved it here from `sample_problems_qysu`: too simple for umath
(«Համալսարանական մաթեմատիկա»), at home next to Monty Hall, the birthday paradox, Bayes and Simpson. "Dont upload though just move the files to
that repo and add notes." Nothing gets posted without a new yes.

**The puzzle.** Six chambers, two bullets in neighbouring ones. The drum is spun, the first shot is empty. The trigger is pulled once more: spin
again, or leave it? Leave it: 1/4 against 1/3, because the first shot is information. Open question for the comments, never answered in the video:
two bullets in random chambers. Then it turns around: leaving it 2/5, spinning 1/3.

## What is here

| file | what |
|------|------|
| `out/revolver_v2_1080x1920.mp4`, `.srt`, `out/revolver_v2_cover.jpg` | **the film to use**: 1:30, 1080x1920, 60 fps, -17.2 LUFS, captions burned in. Local only, like every `out/` |
| `out/revolver_final_...`, `out/revolver_draft1/2_...`, `out/review/` | older versions and the review pages with Aik's comments (local only) |
| `narration.hy.json` | the text, 8 beats |
| `audio/` | the voice, one clip per beat, and `manifest.json` (the `.wav` files are local only) |
| `PLAN.md` | what is on the screen at which words, version 4 |
| `check_numbers.py` | counts every number of the video over all cases (`python check_numbers.py`, a second) |
| `reviews/` | Codex on the script, Aik's notes on draft 1 |
| `youtube.txt` | title and description as written for YouTube |
| `source/revolver_narrated.py` | the Manim scene |

**The text is called `narration.hy.json` on purpose.** A folder with a `beats.hy.json` is an episode for `episodes.py`, `shorts.py`, the tracker and
`make_short.py`, and this film was not made with them. Rename it (and add the fields of the series) only when it becomes an episode.

## Decided by Aik

- One idea only; the second case is left to the viewers.
- Own opening: «Ստիպված եք խաղալ դաժան ռուսական ռուլետկա։ ...». No answer before both numbers are there ("dont spoil it").
- Captions low, the spoken word in yellow. Thinking pause of 4 seconds. Length "fine as it is".
- 30 December, evening: «երկուսը փամփուշտ ունեն» (not «լիքն են»), «ըստ հերթականության» (not «ըստ հերթի»), «Իսկ եթե չպտտենք, կունենանք հավելյալ
  ինֆորմացիա՝ առաջին բնիկը դատարկ էր» (not «օգնում է չխկոցը»). Claude added to that: «պտտենք» for «պտտեք», «Առաջին կրակոցը» for «Չխկոցը».
  **Aik had this version open but has not yet said whether it is good.**

## To decide before it is posted

1. **The look.** It has umath's dark house style (Arial, blue and orange on `#1b2430`), not the look of this series, and no end card. Post it as it is,
   or draw it again with `ManimShort`? The drum (`Drum` in the scene) can be taken over.
2. **The voice.** The same speaker (Sadaltager), but recorded with a style prompt ("Calm, clear university lecturer ..."), which this series does not use.
3. **«Ռուսական ռուլետկա» is said in the first sentence.** YouTube may limit films about dangerous acts, animated ones included. Title and
   description leave the words out. On the screen there is only a drum and a small triangle: no gun, no person.
4. **`youtube.txt` was written for umath**: check the text, the AI line and the hashtags against `PUBLISHING.md`. The cover is the first frame.
5. **The math site.** Once it is online: in `math_platform/prototypes/4-site/asks.js`, entry `revolver`, replace `u` and `by` with `v` (the YouTube id)
   and set `from` and `min`. Any channel works.

## Changing and rendering it

The scene needs the Manim tools of `sample_problems_qysu` (`scenes/_short.py`, `narration.py`, `voice_cues.py`, `tools/split_render.py`), so it is
rendered there. Everything in its place: commit `90fd08e` of that repo. By hand: `source/revolver_narrated.py` to `animations/scenes/`,
`narration.hy.json` to `animations/narration/revolver.hy.json`, `audio/` to `animations/media/narration/revolver/`, then, in the cloud and not on the laptop:

    python tools/split_render.py scenes/revolver_narrated.py RevolverNarrated --jobs 4 --quality v

It took 100 seconds on an 8-core Google Cloud machine. New voice clips cost under a cent each. The listening check of Gemini often answers
"SAFETY" for this text (bullets, revolver); that is not "heard right", ask again or cut the clip in half.
