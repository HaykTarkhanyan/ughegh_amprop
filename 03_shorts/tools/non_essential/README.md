# 03_shorts/tools/non_essential

Maintained and reusable, but not needed to make an episode. Run everything from `03_shorts/`; logs go to
`<repo>/logs/<tool>.log` through `tools/runlog.setup`.

| file | what it does and when you would use it again |
|---|---|
| `check_scripts.py` | Lints every Armenian string of each short (voice + screen lines), runs `validate_episode.py --stage script`, shows the length from `PLAN.md`. Run on new or revised scripts before the owner reviews them. |
| `script_stats.py` | Side-by-side stats for a batch: sentence lengths, years and numerals, Latin letters, overused phrases (the batch 1 list), how the last beat opens. Run when reviewing a batch for shared tics. |
| `check_parked.py` | Checks a parked composition before its short is voiced: every `S.at` cue against the beat's words (as `timeline.ts` will), lint of every Armenian label with the new ones listed, and `tsc` on a copy of `render/src` with a stub timeline (no links, `render/` untouched). Run on every new or edited parked composition. |
| `beats_cli.py` | `show` the beats of shorts; `edit` one beat's text by exact replacement (the old text must occur once). |
| `labels_page.py` | One HTML page with every composition's on-screen Armenian, split into lines from the script and new lines the animation added (not covered by script approval). Run after compositions change; open with html-review. |
| `stills.py` | Remotion stills at word-timed moments (from a shots.json) plus contact sheets, to check a composition without a full render (~20 s per still). |
| `brain_body.py` | Cuts the mascot's bare body out of `render/public/brand/mascot.png` for the subscribe card, which draws the face and limbs itself (~2 s). Only when the mascot changes. |
| `qr_test.py` | Reads the code of qr_code in all its states with two readers, or a whole rendered film, in which nothing may be readable. After every change of the code or the scene. |
| `crunch.py` | The sound of a bite of chocolate (`render/public/sfx/crunch.wav`) for qr_code, own synthesis (~1 s). |
| `karsh_pictures.py` | Makes the pictures of the Karsh film (`render/public/karsh_portrait/`) from the originals in `karsh_portrait/assets/`, both git-ignored; again after an original changes (~5 s). |
| `review_draft.py` | Preview, contact sheet and review page for a rendered draft, opened with html-review (~30 s). |
| `clip_loudness.py` | Loudness and peak of every narration clip per short, to see the spread between beats. |
| `transcribe_check.py` | Gemini transcribes TTS clips verbatim, to catch words the voice mangles. Paid (~$0.001 per clip, logged in `gemini_ledger.csv`). |
| `music_mix.py` | Mixes candidate music tracks under a narration (one gain per track) for an audition page. |
| `doodle_pad.html` | A drawing page (colours, sizes, eraser, undo) that saves each drawing as a cropped transparent PNG `ughegh_doodle_N.png` to the downloads folder; made 2026-12-05 for Hayk's doodles on the Facebook cover banner. Open with html-review; reuse for any hand-drawn element. |
| `bulls_cows_example.py` | The bulls_cows Short's example game (each guess, its bulls and cows, candidates left) and `--search` for other secrets. Rerun if the example or the opening changes; the numbers on screen must match it. Added 2026-12-04. |
| `two_cubes_check.py` | Every number of the two_cubes Short by brute force: 28 days without the 6/9 face, 31 with it in 10 ways, the Armenian month abbreviations (CLDR) on three cubes only with ս turned into ո. Rerun if the script's numbers or the month names change; exit code 1 if a number changed (~1 s). Added 2026-12-21. |
| `music_research.py` | Reads saved Bandcamp album and Google Drive folder pages, prints a page's visible text, profiles track loudness every 10 s. Used in the music search (`_knowledge/short_videos/music_research_2026-11-27.md`). |
| `swap_meta_token.py` | Replaces `META_PAGE_TOKEN` with a new Page token from the extended user token on the clipboard, after checking its scopes and one Instagram insights call; keeps a backup of `api_keys.env`, logs no token. Run when the Meta token loses access (data access ends 2027-03-05) or the app gets a new permission. Added 2026-12-09 (the `instagram_manage_insights` swap). |
| `make_sfx.py` | Rebuilds `render/public/sfx/` (the Shorts' sound effects) from the unpacked Kenney "Interface Sounds" and "Impact Sounds" packs (CC0) plus a synthesized whoosh; rerun to swap or re-level an effect (~2 s). |
| `spend.py` | What every film cost: voice in use, voice replaced, Gemini checks, cloud credit, from the three ledgers (`tools/ledger.py`), as a page `analytics/spend.html`; ~1 s. `--sync` asks Google's audit log for the running time of our machines (1 January 2027) |
| `stone_assets.py` | Cuts the photographs of stone_symphony for the page and makes their maps for `parts/rocklight.tsx` (which way the stone faces, which column is which, the cracks, the heights of the valley), ~10 s; needs `stone_symphony/maps/`. Rerun to change a cut or for another photo (1 January 2027) |
| `stone_maps_colab.py` | Runs on Colab's T4, not here: depth (Depth Anything V2 Large) and outlines (SAM ViT-H) of `/content/garni_*.jpg` into `vis.zip`, ~5 min. The start of light on any other photograph (1 January 2027) |
| `stone_land.py` | The land between Yerevan and Garni as a relief map with the lava's way down the Azat valley (`render/public/stone_symphony/map.jpg` and its maps), from open terrain tiles kept in `stone_symphony/maps/land/` (git-ignored, downloaded when missing); run again for another stretch of land (1 January 2027) |
| `stone_notes.py` | The notes of the stones (`render/public/sfx/stone1.wav` to `stone8.wav`, `stones.wav`, `stone_end.wav`) and the saw (`saw.wav`) for stone_symphony, own synthesis, ~2 s (1 January 2027) |
| `store_key.py` | Puts a key from the clipboard into `00_notes/.secrets/api_keys.env`, prints only its length; through PowerShell (1 January 2027, for Buffer and Instagram) |
| `storks_ground.py` | The red gingerbread ground of storks (`render/public/storks/ground.jpg`), own drawing, ~2 s; for another colour or another film in icing (2 January 2027) |
| `ten_notes.py` | Synthesizes `render/public/sfx/ten.wav` and `strum.wav`, ten soft notes slow and fast, for in_rainbows (31 December 2026); rerun to change the scale or the speed |
| `move_parts.mjs` | Moves components with all their helpers from 3D scenes into the shared library `render/src/three/parts/`, word for word, from a JSON plan (2026-12-23, DECISIONS #80). Rerun when several parts of a finished scene should become shared; a single small part is quicker by hand |
| `instagram_api.py` | Instagram through Meta's own API: written and tested without a key on 1 January 2027, moved here on 2 January when Instagram went to Buffer (DECISIONS #113). Only if Buffer fails us; it needs an app of ours and `INSTAGRAM_TOKEN`. |

## History

- 2026-11-28: written from the throwaway scripts of the batch 1 work (session scratchpad), so they are not lost
  (owner: anything potentially reusable goes into the repo). Changes: no absolute paths, short names as arguments
  instead of fixed batch 1 lists, logging through runlog. Tested that day on real data: `check_scripts`,
  `script_stats`, `beats_cli show`, `labels_page` (11 compositions, 325 labels), `clip_loudness`, `music_research`
  (all four commands), `music_mix` (one track), `stills` (one still). Not run: `review_draft` (opens a page) and
  `transcribe_check` (paid); both are thin wrappers of code that ran in the original scripts.
