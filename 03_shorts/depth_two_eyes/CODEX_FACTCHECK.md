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

# Second pass (2026-12-20, on the corrected version)

Same model and brief, without showing it the first report.

| Finding | Severity | Checked against | Outcome |
|---|---|---|---|
| 1: the finger's jump and the "difference" need a reference | medium | geometry: a point you look straight at has zero disparity at any distance | fixed in one line: «Մատը ֆոնի համեմատ ցատկում է» (re-voiced). The longer rewording and the changed eye pictures were not taken: the pictures already show the finger against a striped background |
| 2: notes still describe the old cards | low | PLAN.md and the beat's `visual` | fixed (notes only, not on screen) |
| not verified: the two-pens test itself | - | Melmoth tested cylinders, not pen tips | FACTS.md says the evidence is indirect, rating lowered to medium |

## Codex's second report

**depth_two_eyes**

**depth_two_eyes-1 — MEDIUM — «Մոտ = մեծ տարբերություն» պնդմանը պակասում է հայացքի հենակետը։**

**Որտեղ․** `03_shorts/depth_two_eyes/beats.hy.json:18–20`, `brain`՝ «Ուղեղը համեմատում է երկու նկարը և այդ տարբերությունից հաշվում, թե որքան հեռու է մատը», «մոտ = մեծ տարբերություն»։ Նույն բացթողումը կա `angle`-ի «Ձախ աչքի նկարում մատը մի տեղ է, աջինում՝ մի քիչ կողքի» ձևակերպման մեջ՝ նույն ֆայլի 11-րդ տողում։ `03_shorts/render/src/three/DepthTwoEyes.tsx:307–320`-ը մատի դիրքերը հաշվում է ֆիքսված, զուգահեռ հենաուղղությունների նկատմամբ։

**Խնդիրը․** Պատկերային շեղումը կախված է նաև նրանից, թե որտեղ են ուղղված աչքերը։ Եթե երկու աչքով նայում ենք հենց մատի որոշակի կետին, այդ կետի պատկերները հայտնվում են երկու աչքերի ֆիքսման կետերում․ դրա դիսպարիտետը զրո է նաև մոտիկից։ Մատին ուղղված երկու գծերի անկյունը կարող է միաժամանակ մեծանալ։ Առանց այս տարբերակման՝ տեսարանը երկու տարբեր մեծություններ ներկայացնում է որպես նույն «տարբերությունը»։

**Ապացույց․** Դեյվիդ Յանգի համալսարանական նյութը սահմանում է․ “The image of an object at the fixation point is centred for both cameras, and so has zero disparity.” [Stereo geometry for converging cameras](https://homepages.inf.ed.ac.uk/rbf/CVonline/LOCAL_COPIES/YOUNG/vision5.html)։

Կոդի վերահաշվարկը՝ աչքերի միջև 6,2 սմ դեպքում, տալիս է՝

- մատի հեռավորությունը միջբբային հատվածի կենտրոնից՝ 22,8625 սմ և 8,33125 սմ,
- գծերի անկյունը՝ `2 × atan(3,1 / հեռավորություն)` = **15,4437° և 40,8198°**,
- հենց մատի կետը ֆիքսելիս այդ կետի դիսպարիտետը՝ **0° երկու դեպքում էլ**։

**Ճշգրիտ ուղղում․**

- `hook.text`-ում «Ստուգիր։»-ից հետո ավելացնել՝ **«Հայացքդ պահիր հեռու մի կետի վրա։»** «Մատը ցատկում է։»-ը փոխարինել՝ **«Մատը ֆոնի նկատմամբ ցատկում է։»**
- `brain.text`-ի առաջին նախադասությունը փոխարինել՝ **«Ուղեղը համեմատում է երկու աչքերի պատկերներում առարկաների հարաբերական դիրքերը և այդ տարբերությունն օգտագործում է խորությունը գնահատելու համար։»**
- Վերջին նախադասությունը փոխարինել՝ **«Հայացքդ նույն հեռու կետին պահելով՝ մատդ մոտեցրու քթիդ, և ֆոնի նկատմամբ ցատկը կմեծանա։»**
- `brain.screen`՝ **«մոտեցնելիս՝ ավելի մեծ ցատկ»**։
- Երկու պատկերները ֆոնի նույն կետով համեմատելու համար `EyePicture`-ում օգտագործել՝

```tsx
const angle = (e: V3) =>
  Math.atan2(e[0], fz - e[2]) - Math.atan2(e[0], 7 - e[2]);
const bgShift = 0;
```

Նույն ճշտումները տարածել PLAN-ի կրկնվող խոսքի և FACTS-ի 3–4-րդ պնդումների վրա։

**depth_two_eyes-2 — LOW — Ստերեոսկոպի նկարագրությունները պահանջում են տարբեր ձևեր և խորության հակառակ դասավորություն։**

**Որտեղ․**

- `03_shorts/depth_two_eyes/PLAN.md:61`, `stereo`՝ “the same square slightly shifted … and the cube the brain builds from them”։
- `03_shorts/depth_two_eyes/beats.hy.json:26`, `stereo.visual`՝ “the cube ‘pops out’ … between the eyes and the cards”։
- `03_shorts/render/src/three/DepthTwoEyes.tsx:136–148`՝ `CARD_Z = 1.7`, `CUBE_AT = … 3.6`։

**Խնդիրը․** Երկու նույն հարթ քառակուսու ամբողջական կողային տեղաշարժը խորանարդի ստերեոզույգ չէ․ այն չի կոդավորում խորանարդի տարբեր խորություններում գտնվող կողերը։ Բացի այդ, կոդի խորանարդը քարտերից **այն կողմ** է, մինչդեռ նկարի նշումը պահանջում է այն տեղադրել աչքերի ու քարտերի միջև։

**Ապացույց․** Ուիթսթոնի աշխատանքում պահանջվում են “two different projections of the same object”։ [1838 թվականի հոդվածի տեքստը, §4](https://www.stereoscopy.com/library/wheatstone-paper1838.html)։

Կոդում հերթականությունը հետևյալն է՝ աչքեր՝ `z = 0.84`, քարտեր՝ `z = 1.7`, խորանարդի կենտրոն՝ `z = 3.6`։ Պրոյեկցիայի գործակիցը `(1.7 − 0.84)/(3.6 − 0.84) = 0.311594` է․ նկարները կառուցված են քարտերից այն կողմ գտնվող խորանարդի համար։

**Ճշգրիտ ուղղում․** PLAN-ի 61-րդ տողի համապատասխան նկարագրությունը փոխարինել՝

> «Յուրաքանչյուր աչքի առջև՝ նույն խորանարդի տվյալ աչքից ստացվող հեռանկարային պատկերը, մեջտեղում՝ բաժանարար։ Ընկալվող խորանարդը երևում է քարտերից այն կողմ՝ աչքերից ավելի հեռու։»

`stereo.visual`-ում “between the eyes and the cards”-ը փոխարինել “beyond the cards, farther from the eyes than the cards”-ով։

**Could not verify**

- `03_shorts/depth_two_eyes/FACTS.md:40`, `pens`՝ “the pens test is the usual classroom demo”, իսկ խոսքում՝ «Ավելի դժվար է, չէ՞» (`beats.hy.json:41`)։ Մեջբերված [Melmoth և համահեղինակների ամբողջ հոդվածը](https://openaccess.city.ac.uk/id/eprint/3279/1/Melmothetal_IOVS-08-3229.pdf) կարդացվեց․ առաջադրանքները վերաբերում են **“cylindrical objects”** բռնելուն ու բարձրացնելուն։ Հենց երկու գրչի ծայրերը հպելու փորձի ուղղակի հետազոտական հաստատում չգտա՝ հոդվածում, California Academy-ի ուսումնական նյութում և նպատակային որոնմամբ։ FACTS-ի 10-րդ տողի աղբյուրային բացատրությունը փոխարինել՝ **«MEL-ը միջինում հաստատում է երկու աչքով բռնելու առավելությունը։ Երկու գրչի ծայրերը հպելու առաջադրանքն այդ հոդվածում չի փորձարկվել։ Այս օրինակի ապացույցն անուղղակի է։ Վստահություն՝ միջին։»**

Աղբյուրի հասանելիության սահմանափակում՝ FACTS-ում նշված `PMC6802785` էջը CAPTCHA էր վերադարձնում․ նույն հոդվածը բացվեց [հրատարակչի MDPI էջում](https://www.mdpi.com/2411-5150/3/2/26)։

**Վճիռ՝ fix first։** Աղբյուրներով ստուգված պնդումներ՝ աչքերի տարբեր տեսակետերը, ստերեոսկոպը և 1838 թվականը՝ [Ուիթսթոն](https://www.stereoscopy.com/library/wheatstone-paper1838.html)․ ֆոնի նկատմամբ մատի պարալաքսը և մոտեցնելիս դրա աճը՝ [California Academy of Sciences](https://www.calacademy.org/sites/default/files/assets/docs/pdf/lesson_plan_two_eyes_ngss_final.pdf)․ միջբբային միջինները՝ [ANSUR II, տպագիր էջ 150](https://tools.openlab.psu.edu/publicData/ANSURII-TR15-007.pdf)՝ [CSV պատճեններից](https://github.com/Amin1617/ANSUR_II) վերահաշվարկված 61,70765 մմ՝ 1986 կնոջ, և 64,01556 մմ՝ 4082 տղամարդու համար, որոնք կլորացվում են 6,2 և 6,4 սմ․ չափը, ծածկումը, մշուշը և մի աչքով խորության ընկալումը՝ [Webvision](https://www.ncbi.nlm.nih.gov/books/NBK11512/?report=reader)․ մոտիկ առարկաներ բռնելու միջին ճշգրտության առավելությունը՝ [Melmoth և համահեղինակներ](https://openaccess.city.ac.uk/id/eprint/3279/1/Melmothetal_IOVS-08-3229.pdf)․ յուրաքանչյուր աչքին առանձին պատկեր տալը՝ [կինո՝ Sony](https://pro.sony/en_GB/pdf/products/3d-movie-projection/lkrl-a002-pack), [VR՝ OpenXR §8.1](https://registry.khronos.org/OpenXR/specs/1.1-khr/html/xrspec.html#view_configurations)․ Արարատի երկու գագաթներն ու հյուսիսից դիտելիս Փոքր Արարատի ձախ դիրքը՝ [NASA](https://science.nasa.gov/photojournal/mount-ararat-turkey-perspective-with-landsat-image-overlay/)։ Կոդից վերահաշվարկված գրչերի շեղումը՝ 3,4875 սմ։
