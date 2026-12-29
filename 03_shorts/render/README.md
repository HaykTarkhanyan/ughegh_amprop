# 03_shorts/render: the series' Remotion project

Remotion 4.0.547 (React 19, TypeScript; DECISIONS.md #21), set up on 2026-11-25 from the pilot's pinned
`bakeoff/remotion/` lockfile, plus `@remotion/paths` and `@remotion/media` (both 4.0.547, exact). The pilot itself
stays in `../bakeoff/remotion/` as a record.

## Run it (from this folder)

| What | Command | Time (this laptop) |
|------|---------|--------------------|
| Install | `npm ci` | ~40 s |
| Type-check | `npx tsc --noEmit` | ~10 s |
| Preview in the browser | `npm run dev` (Remotion Studio) | |
| One still | `npx remotion still src/index.ts ZkWaldo out/stills/x.png --frame=300` | ~40-60 s (bundles first) |
| Review draft (until Hayk approves the video) | `npx remotion render src/index.ts ZkLong out/drafts/zero_knowledge/ZkLong_vN_draft.mp4 --scale=0.5 --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4` | half resolution, fast; see the log next to it |
| Final (approved video) | `npx remotion render src/index.ts ZkLong out/final/ZkLong.mp4` (PNG frames, crf 16, slow preset from `remotion.config.ts`), on a GCP VM: `cloud/gce_render.sh` (see below) | laptop: ~3 frames/s with 2 workers, ~50 min for the 5-min long video |

`out/` is gitignored (renders are regenerated from code).

## Compositions

| Id | File | Size | What |
|----|------|------|------|
| `ZkWaldo` | `src/zk/Waldo.tsx` | 1920 x 1080 | Where's Waldo as a zero-knowledge proof: crowd page, magnifier, the big sheet with a hole, "the page could be anywhere" |
| `ZkDeck` | `src/zk/Deck.tsx` | 1920 x 1080 | The red card: only the 26 black cards are taken out and shown; the reds stay face down |
| `ZkBalls` | `src/zk/Balls.tsx` | 1920 x 1080 | The colour-blind friend: two balls, swap or not, 20 rounds, the halving bar |
| `ZkLong` | `src/zk/Long.tsx` | 1920 x 1080 | The whole long video: all 13 beats on the narration's timeline (scenes from `Story.tsx`, `Waldo.tsx`, `Deck.tsx`, `Balls.tsx`), key moments tied to spoken words, centred captions, the narration |
| `ZkShort` | `src/zk/Short.tsx` | 1080 x 1920 | The 5-beat Short, laid out for 9:16 (chat, two cards, Waldo at 0.7 with its overlays moved inward, the gossip answer with its two outcomes, the takeaway with the pointer to the long video under it), portrait captions |
| `DepthTwoEyes`, `PlaneEars`, `TwoCubes` | `src/three/ThreeShort.tsx` | 1080 x 1920 | The first three.js Shorts (v2 of `depth_two_eyes`, `plane_ears`, `two_cubes`), kept until Aik has approved the v3 in the 3D studio (`TwoEyes3D`, `PlaneEars3D`, `TwoCubes3D` in `src/studio_index.tsx`, DECISIONS #81) |
| `Survivorship` | `src/series/Survivorship.tsx` | 1080 x 1920 | The survivorship-bias pilot, moved from the frozen bake-off on 2026-12-04 (fridges, Wald's bombers, the time sieve, Jobs and Gates, the karaoke lesson); its title waits for ARMENIAN_DECISIONS O13 |

**Rebuilding after the narration changes** (from `03_shorts/`; `<short>` is `zero_knowledge` or
`zero_knowledge_short`):

1. Narration: Hayk's take with `python tools/import_recording.py propose <take> <short>`, check the cuts, then
   `... apply <short>`; or the temporary guide voice with `python tools/tts_gemini.py --key-name GEMINI_API_KEY beats
   <short>/beats.hy.json <short>/audio` (paid, about $0.01 for the Short, $0.07 for the long video from scratch).
2. `python tools/build_timeline.py <short>`, then `python render/sync_short.py <short>`: the timeline goes to
   `src/data/<short>.json` (tracked in git, so a clean checkout type-checks and lists every composition) and the
   audio to `public/<short>/narration_<build id>.wav` (gitignored), the file the timeline names.
3. `python tools/validate_episode.py <short> --stage render` before rendering: it stops with a clear message when
   the audio is missing or the copy is stale (a clean checkout has no audio until step 1).

`timeline.ts` checks the copied timeline when the composition loads (beats in order, words inside their beats, the
right caption layout, a synced audio name) and finds key moments by the first words of sentences (e.g. the sheet
sweeps in on «Ստվարաթուղթը»). A cue word that is missing, or that matches several words without saying which, stops
the render with a message, and the prefix in `Long.tsx` / `Short.tsx` needs updating.

Each scene takes its phase times as a prop (`DECK_T`, `BALLS_T`, `WALDO_T` are the defaults). When the narration
is recorded, the beat times from `tools/build_timeline.py` set these, so a faster or slower reading only changes the
speed of the animation. `src/zk/common.tsx` holds the shared pieces (backdrop, labels, speech bubbles, check and
cross marks, the eye icon, the halving bar); `src/theme.ts` the colours, the Armenian font and easing helpers.
`src/zk/drafts/` holds unregistered drafts (the Ali Baba cave, replaced by Waldo on 2026-11-25).

Manim Shorts all use `src/series/ManimShort.tsx` (registered by `manim/register.py`). Its captions and end card take
the paper look unless `src/data/manim_looks.json` (written by `manim/publish.py`) names another one for that Short,
as for a scene drawn on the dark `chalk` background (2026-12-10). Optional props `look` and `video` try a look or a
test picture (`public/bg_tests/`, git-ignored) without replacing `public/<short>/manim.mp4`.

## three.js Shorts (`src/three/`, DECISIONS #71)

**Superseded for new Shorts** by the 3D studio (DECISIONS #77, #87): read `STUDIO.md` for the kit and its layout. What follows is how the first
ones were built.

An experiment, first used for `depth_two_eyes` and `plane_ears` (2026-12-19). The picture is a three.js scene drawn
with `@remotion/three` (`ThreeCanvas`, with `three` 0.187.0, `@react-three/fiber` 9.8.2, `@types/three` 0.187.0, all
exact) inside Remotion, so it keeps everything the Manim Shorts get from this project: CaptionsV2 on the word times,
the subscribe end card, the narration, the sound effects, one render command.

- `src/three/ThreeShort.tsx`: the generic composition (`DepthTwoEyes`, `PlaneEars` in `Root.tsx`). It draws each
  beat's `screen` text as a title (shrunk to fit one line) and its `screen_small` in a source card (`SourceCard`, a port
  of the channel's `brain_kit.src_pill`: white card, teal border, paper icon), then the scene, captions, end card,
  audio.
- Layout (`kit3.tsx`, Hayk's review 2026-12-20): title at y 190, source card at y 300, the picture in y 420-1280,
  captions from y 1300 (lower than the channel's 1210; two lines end near y 1484). Key items stay left of x 940,
  because the like / comment rail covers the right edge on Shorts, Reels and TikTok.
- `src/three/DepthTwoEyes.tsx`, `src/three/PlaneEars.tsx`: the scenes. Every motion is a function of the frame and
  of beat and word times from the timeline (`S.beat`, `S.at`), never of a clock (no `useFrame`), so any frame
  renders alone and a new voice re-times the picture without edits.
- `src/three/kit3.tsx`: camera keyframes (`camAt`, `CameraRig`), a rod between two points, lights, and `toScreen`
  (where a 3D point lands on the page, for HTML labels that follow a part).
- No voice yet: `python tools/plan_timeline.py <short>` (from `03_shorts/`) writes a planned timeline straight to
  `src/data/<short>.json` (`"narrator": "planned"`, beat lengths from the plan_script estimate). The composition plays
  no audio for it, so the draft renders silent. Once the narration exists, the usual `build_timeline.py` +
  `sync_short.py` replace it; `validate_episode.py --stage render` fails on a planned timeline until then.
- Render with WebGL: add `--gl=angle` on a desktop with a GPU, `--gl=swangle` on a machine without one (a cloud VM,
  CI), e.g. `npx remotion render src/index.ts PlaneEars out/drafts/plane_ears/PlaneEars_v1_draft.mp4 --scale=0.5
  --image-format=jpeg --crf=23 --x264-preset=veryfast --concurrency=4 --gl=angle`. A half-scale draft of the 82 s
  Short took about 3 minutes with swangle in a cloud container (no GPU).

## The 3D studio (`src/studio_index.tsx`, DECISIONS #77)

A second entry point, apart from `src/index.ts`, for Shorts with clay figures under studio light. Everything is a pure function of the frame.

| File | What |
|------|------|
| `src/three/studio.tsx` | The kit: `Studio` (canvas, lights, floor), `shotAt` (camera), `Toy` (jointed person), `BrainToy`, `MiniHead`, `walk`, `climb`, `Tag` (label pinned to a 3D point), shapes and materials |
| `src/three/props3.tsx`, `anatomy.tsx` | Suitcase, backpack, escalator, floors; the clay cross-section of a head |
| `src/three/parts/`, `PARTS.md`, `parts.jpg` | The library of reusable parts, its index and its picture catalogue (DECISIONS #80) |
| `kit_check.py before`, `after` | Did a change of the kit change a finished Short? 93 frames, pixel by pixel |
| `src/three/StudioShort.tsx` | The frame of a Short: title, source card, captions, end card, sound cues |
| `src/three/{MintCold,BrainFreeze,Luggage,EscalatorStop,StainSpot}.tsx` | The first five; ids `MintCold`, `BrainFreeze`, `Luggage3D`, `StoppedEscalator`, `StainSpotlight` |
| `check_cues.py` | Every cue word against the scripts, under 1 s. Run it before every upload: one wrong word stops all five |
| `cloud/nbox.py` | The cloud box: `up`, `run`, `down`. WebGL by software (`--gl=swangle`), up to 3 jobs at once, powers off after 25 min idle |
| `look.sh <short> <Id> <times>` | Type check and frames with a contact sheet in `out/nbox/<short>/`: 20-40 frames in 2-5 min |
| `draft_local.sh <short> <Id> <name>` | Only with Aik's OK: the draft on the laptop's GPU. The usual way is `cloud/t4.py --scale 0.6` on Colab (DECISIONS #96) |
| `draft.sh <short> <Id> <name>` | The same on the cloud box: an hour or more |
| `resound.py <Id> <in.mp4> <out.mp4>` | New sound under a finished picture |

Lessons of the first five: a beam of light on a dark stage needs additive blending, or it paints the person grey; labels keep their pixel size
when the camera pulls back, so check them in the widest shot; nothing below y 1110, where the source card sits.

## Assets and licences

- `public/NotoSansArmenian-Variable.ttf`: OFL (`../assets/fonts/OFL.txt`).
- `public/cards/*.png`: Dmitry Fomin's English pattern playing cards (CC0, Wikimedia Commons), cut from the 3840 px
  thumbnail `assets_src/deck_3840.png` by `assets_src/cut_cards.py` (Commons answers bulk original-file downloads
  with HTTP 429 and asks for thumbnails). Credits: `public/cards/credits.json`.
- Everything else (crowd, people, the hidden character, card back, balls, sheet) is drawn in code. The hidden
  character is our own design, not the Where's Waldo character.

## Final renders on GCP (`cloud/gce_render.sh`, gcp-compute skill)

Only for Manim and 2D Shorts. 3D Shorts: `python -u cloud/t4.py <short>:<Id>:<Name>` on a free Colab T4 (DECISIONS #92).

**Manim Shorts (first done 2026-12-09, kids_tv):** the 1080x1920 Manim picture renders on the render box
(`manim/remote/`, DECISIONS #47): create `rbox-*` from `manim/remote/rbox_startup.sh` (metadata `bucket`, `jobs`, `idle`)
with a `git archive HEAD 03_shorts/manim` as `$B/rbox/code.tar.gz`, write `manim/.rbox`
(`{"vm", "zone", "bucket"}`), then `SHORTS_FINAL=1 SHORTS_AUDIO=0 python lock.py <short>-final -- uv run manim ...`
(kids_tv: 295 s on the box, about an hour estimated on the laptop) and `uv run python publish.py <short>`. Delete the
box, then run `gce_render.sh` for the `ManimShort` composition with both git-ignored inputs uploaded under
`$B/public/<short>/`: `narration_<build>.wav` and `manim.mp4` (kids_tv: 467 s at concurrency 12). The serial console
disappears when the VM powers off at the end, so a watcher loses it right after "all done": read `$B/<out>/job.log`.

**All-Manim Shorts (DECISIONS #64; scenes with `ALL_MANIM = True`, every scene `new_scene.py` writes since 2026-12-12):**
the box render is the whole final, so only the box step runs: `SHORTS_FINAL=1 python lock.py <short>-final -- uv run
manim --disable_caching -o <short> scenes/<short>.py <Class>` (sound on: no `SHORTS_AUDIO=0`; the job archive carries
the sound effects and the mascot), then `uv run python publish.py <short>`, which checks size, length, sound and true
peak and copies it to `render/out/final/<Id>_final.mp4`. No `gce_render.sh`, no second VM.

**Glyphs missing from Noto Sans Armenian render differently on the VM:** the system fallback on Debian drew ≠ thin and slanted into the next word (2026-12-04); the ZK takeaways now use the drawn `NotEqual` (`src/zk/common.tsx`). CryptoPaint, MapProjection and OwnVoice were switched on 2026-12-05 (`NotEqualMark` inside an SVG). ▶ and → matched.

Trial account (eabaxtimail, credit only), bucket `gs://ughegh-render-313180` (europe-west1), quota 16 vCPUs. Per run:

1. Commit, then `git archive --format=tar.gz -o <scratch>/code.tar.gz HEAD 03_shorts/render`; upload it as
   `$B/code.tar.gz` and each git-ignored narration as `$B/public/<short>/narration_<build>.wav`; compare MD5s
   (local vs `storage objects describe ... md5_hash`) before the launch.
2. `gcloud compute instances create <name> --zone europe-west1-b --machine-type c2d-highcpu-16 --image-family debian-12
   --image-project debian-cloud --boot-disk-size 30GB --scopes storage-rw,logging-write
   --metadata bucket=ughegh-render-313180,comps=ZkLong+ZkShort,out=<folder>
   --metadata-from-file 'startup-script=C:\...\cloud\gce_render.sh' --max-run-duration 2h --instance-termination-action DELETE`
   (compositions joined with `+`: gcloud splits metadata on commas).
3. Watch `get-serial-port-output <name> | grep ====` (a progress line a minute); results land in
   `$B/<folder>/videos/<Comp>.mp4`; download, check MD5, delete the VM if it is TERMINATED.

