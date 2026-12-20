# Codex fact-check (2026-12-20)

gpt-6.1-sol, xhigh, live web search, neutral brief (problems only, no edits). It read the script as merged from the pull request, so quoted lines and line numbers are the old ones. Every finding was checked by Claude against the source or the code before anything changed.

## Outcome

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: the two cards show the same flat square, shifted | high | the scene code; Wheatstone 1838 ("two perspective projections of a cube") | fixed: each card holds the cube projected from its own eye. The sentence in the voice is correct and stays |
| 2: "with one eye you miss" is too strong | medium | Melmoth et al. 2009: less accurate on average | fixed: the title says "harder", the miss is tagged as an example |
| 3: Ararat mirrored (Sis on the right) | medium | a labelled photo from the Yerevan Cascade; the camera in the code | fixed |
| 4: the pens meet at their cone bases | low | three.js cone geometry (apex at +y) | fixed |

## Codex's report

**depth_two_eyes-1 — HIGH — The displayed stereo pair cannot produce the depicted cube**

**Where:** `03_shorts/depth_two_eyes/beats.hy.json:24`, beat `stereo`: «Եթե ամեն աչքին ցույց տաս իր հարթ նկարը, ուղեղը դրանցից խորություն կհավաքի»։ `visual` at line 26 specifies two cube drawings. However, `03_shorts/render/src/three/DepthTwoEyes.tsx:149` draws “the same square … shifted,” and line 161 produces a rotating solid cube.

**Problem:** Two translated copies of a flat square do not encode the different faces and depths of a cube. The code contradicts the storyboard and visually teaches that sideways displacement alone creates volume.

The drawn card positions also send the central viewing directions apart: the left eye is at x = 0.32, but its square centre is at x = 0.42; the right eye has the opposite displacement.

**Evidence:** [Wheatstone’s original paper, §1–2](https://www.stereoscopy.com/library/wheatstone-paper1838.html) uses the corresponding perspective projections seen by the two eyes. Calculation from the scene’s square centres:

```text
left ray:  x = 0.32 + 0.10t
right ray: x = −0.32 − 0.10t
intersection: t = −3.2
```

Their intersection is behind the eyes, rather than at the displayed cube.

**Exact fix:** Replace both `ringGeometry` drawings with the two perspective projections of **one fixed cube**, using `EYE_L` and `EYE_R` as viewpoints. Project the same vertices and edges in both images; derive their positions from that cube rather than the current ±0.06 shifts. Label the illustrative reconstructed object «ընկալվող խորանարդ»։

Replace the narration sentence with:

«Եթե ամեն աչքին ցույց տաս նույն առարկայի՝ համապատասխան տեսանկյունից պատրաստված հարթ նկարը, ուղեղը կարող է դրանցից խորություն ընկալել»։

**depth_two_eyes-2 — MEDIUM — “One eye means you miss” overstates the evidence**

**Where:** `03_shorts/depth_two_eyes/beats.hy.json:42`, beat `pens`: «մի աչքով՝ վրիպում ես»; `DepthTwoEyes.tsx:250` forces a miss with one eye and success with both; `FACTS.md:40` justifies the claim as merely “harder.”

**Problem:** Reduced average accuracy does not establish inevitable failure with one eye or inevitable success with two. The on-screen assertion is stronger than both the narration and its cited evidence.

**Evidence:** [Melmoth et al., abstract](https://openaccess.city.ac.uk/id/eprint/3279/1/Melmothetal_IOVS-08-3229.pdf): “Performance was faster and more accurate with normal compared to reduced binocular vision and least accomplished under monocular conditions.” The experiment measured reaching and grasping cylindrical objects, rather than a guaranteed outcome for this pen test.

**Exact fix:** Replace the screen string with «մի աչքով՝ հաճախ ավելի դժվար է»։ Add «օրինակ» during the staged miss/success animation. Replace «Ավելի դժվար է, չէ՞։ Հիմա բաց արա երկու աչքդ էլ» with:

«Հիմա բաց արա երկու աչքդ էլ և նորից փորձիր։ Համեմատիր՝ ո՞ր դեպքում է ավելի հեշտ»։

**depth_two_eyes-3 — MEDIUM — Ararat is mirrored relative to the intended Yerevan view**

**Where:** `03_shorts/depth_two_eyes/beats.hy.json:30`, beat `far`: «Արարատին նայելիս»; `PLAN.md:16` specifies the Yerevan context. In `DepthTwoEyes.tsx:185`, the smaller cone is at `[-15, 3.5, 4]`; the settled camera is defined at line 267.

**Problem:** With this camera looking along positive z, negative world x appears on the viewer’s right. Consequently, Sis appears to the right of Masis. From Yerevan, Sis is on the left.

**Evidence:** The original photographer’s [Yerevan Cascade photograph](https://www.flickr.com/photos/dusk2dawnimages/4766675468/) identifies “Masis - right and Sis - left.” [USGS](https://www.usgs.gov/observatories/hvo/news/volcano-watch-was-volcanism-eastern-turkey-related-bronze-age-floods) independently places Greater Ararat west of Lesser Ararat. Camera projection calculated from the code places the large summit left of centre and the small summit right of centre.

**Exact fix:** Change the smaller mountain mesh position at line 185 from:

```tsx
position={[-15, 3.5, 4]}
```

to:

```tsx
position={[15, 3.5, 4]}
```

**depth_two_eyes-4 — LOW — The pens touch at their cone bases, not their tips**

**Where:** `03_shorts/render/src/three/DepthTwoEyes.tsx:232`, beat `pens`; the resulting contact is labelled «դիպավ» at line 412. Narration at `beats.hy.json:41`: «իրար հպել երկու գրչի ծայրերը»։

**Problem:** Each cone points toward its own pen barrel. The animation brings the broad cone bases together while the actual pointed ends remain apart.

**Evidence:** Three.js [ConeGeometry](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/geometries/ConeGeometry.js) uses zero top radius; its [vertex formula](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/geometries/CylinderGeometry.js) is `vertex.y = - v * height + halfHeight`. A 0.24-high cone translated by +0.12 therefore has its apex at local y = 0.24, rather than the declared contact point y = 0. When the two declared points meet, the actual apices remain 0.48 scene units, approximately 4.65 cm, apart.

**Exact fix:** Add `rotation={[0, 0, Math.PI]}` to the cone’s mesh at line 232, retaining its current position. Its apex will then coincide with the declared `tip`.

**Verdict: fix first.** Checked: pupil separation means 6.17 cm/6.40 cm — [ANSUR II original report, archived text, printed p. 150](https://archive.org/download/DTIC_ADA611869/DTIC_ADA611869_djvu.txt); different eye views, distance-dependent convergence, monocular size/occlusion/aerial cues — [NYU vision lecture](https://www.cns.nyu.edu/~msl/courses/0022X/lecturenotes/depth/depth-size.html); Wheatstone/1838 and the connection to 3D cinema and VR — [Royal Society](https://royalsociety.org/blog/2018/08/180-years-of-3d/); binocular advantages for nearby hand movements — [Melmoth et al.](https://openaccess.city.ac.uk/id/eprint/3279/1/Melmothetal_IOVS-08-3229.pdf). Independently recomputed: finger distances 22.8625/8.33125 cm and angles 15.4437°/40.8198°. The direct DTIC report and the cited PMC history page did not open; archived report text and Wheatstone’s original paper supplied the relevant evidence.
