# Short: Why your own voice sounds strange on a recording - script and plan

Draft for Hayk's review, 2026-11-25. Script first (Q17); not one of the four animation showcases, so it can use
simpler visuals. Rendered in Remotion (DECISIONS.md #21). Script source: `beats.hy.json`.

## The idea in one paragraph

You hear your own voice through two paths: through the air like everyone else, and through the bones of your skull,
which carry the low frequencies well, so inside your head your voice sounds deeper and fuller. A microphone only gets
the air path, so the recording sounds thinner and higher; plug your ears while talking and you get the opposite.
That recording is roughly what everyone else always hears. Like our preference for the mirrored photo of our own
face (1977), we like the version we are used to; and when our voice is slipped in among others without warning, we
even rate it as more attractive than others do (2013). The cringe is surprise, not a bad voice, and it fades with
listening.

## The script (Armenian)

<!-- script:start -->

10 beats, 1,361 characters (1,361 with numbers spelled out): ~94 s of speech, ~1:45 with pauses and the end tail, 8.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Լսում ես քո ձայնը ձայնագրության մեջ և մտածում՝ իսկապե՞ս այսպես եմ խոսում։ Այո, մոտավորապես այդպես են քեզ լսում մյուսները։

**2. two_paths.** Երբ խոսում ես, ձայնդ ականջիդ հասնում է երկու ճանապարհով՝ օդով, ինչպես մյուսների ձայնը, և ներսից՝ գանգի ոսկորներով։ *[pause 1.5 s]*

**3. bone_bass.** Ոսկորները լավ են հաղորդում ցածր հաճախությունները՝ բասը։ Դրա համար ներսից լսած ձայնդ ավելի խոր ու թավ է թվում։

**4. recording.** Իսկ միկրոֆոնը լսում է միայն օդով եկող ձայնը։ Ոսկորների ճանապարհը վերանում է, և ձայնը թվում է ավելի բարակ, պակաս թավ։ *[pause 1.5 s]*

**5. try.** Փորձիր հիմա՝ մատներով փակիր ականջներդ և խոսիր։ Ձայնդ կհնչի ավելի ուժեղ ու թավ, որովհետև հիմա այն լսում ես հիմնականում ոսկորներով։ *[pause 3 s]*

**6. used_to.** Այսինքն՝ ամբողջ կյանքում լսել ես քո ձայնի մի տարբերակ, որը ոչ ոք չի լսում, բացի քեզնից։ Ձայնագրությունը քեզ համար անծանոթ է, իսկ մյուսների համար դա հենց քո ձայնն է։ *[pause 1 s]*

**7. study.** Եվ մի լավ լուր։ Մի հետազոտությունում մարդիկ գնահատում էին տարբեր ձայների գրավչությունը, և նրանց մեջ առանց զգուշացնելու խառնել էին իրենց ձայնը։ Մարդիկ իրենց ձայնն ավելի գրավիչ գնահատեցին, քան այն գնահատում էին ուրիշները։ *[pause 1.5 s]*

**8. why_cringe.** Ուրեմն խնդրի մի մասը, հավանաբար, անակնկալն է։ Ձայնը մեր պատկերացման կարևոր մասն է ինքներս մեզ մասին, և երբ այն ուրիշ է հնչում, թվում է, թե օտարին ենք լսում։

**9. practice.** Դրա համար էլ հաղորդավարներն ու երգիչները հաճախ են լսում իրենց ձայնագրությունները, և շատերի համար ժամանակի հետ տարօրինակությունը թուլանում է։

**10. takeaway.** Լավ միկրոֆոնը քեզ համարյա չի աղավաղում։ Ձայնագրությունը հանում է այն, ինչ լսում ես միայն դու։

<!-- script:end -->

Armenian lint: 0 errors after two house-style fixes.

## Facts (checked)

- **Two paths, bone = more bass** (Scientific American "Why does my voice sound different?", Gizmodo, the occlusion
  effect literature): the voice you hear is air + bone conducted; a recording removes the bone path. Plugging the ears
  boosts the low frequencies (the occlusion effect; one hearing-aid patent quotes 20 dB or more below 500 Hz, not used
  in the script).
- **Own voice rated more attractive** (Hughes & Harrison, "I Like My Voice Better: Self-Enhancement Bias in Perceptions
  of Voice Attractiveness", *Perception* 42(9): 941-949, 2013): 80 participants rated recordings of people counting to
  10; three samples of their own voice were included without telling them; they rated their own voice higher than
  others rated it and higher than they rated other voices. The authors also point to familiarity (mere exposure).
- **Mirror faces** (Mita, Dermer & Knight, *J. Personality and Social Psychology* 35: 597-601, 1977): people preferred
  the mirrored photo of their own face, friends and partners the true one; replicated (27 of 38 adults, 71%, picked
  their mirror image, *Frontiers in Psychology* 2010).
- **Left out:** the Beethoven rod-between-the-teeth story ("famously rumoured", no firsthand source); the 1966
  "voice confrontation" study (not found).
- **Beat 10** ("after a few listens the strangeness usually passes") rests on mere exposure; said with «սովորաբար».

## Visuals

A head in profile with the two sound paths (air waves curving to the ear, vibrations through the skull), a frequency
bar chart where the bone path adds low bars and the microphone removes them, fingers-in-ears, a drawn face and its
mirror image, anonymous voice cards with star ratings, a "cringe meter". Simple vector animation; no photos needed.

## Questions for Hayk (review points)

- **U-bb, terms:** «ցածր հաճախություններ՝ բասը», «թավ», «գանգի ոսկորներ»: natural?
- **U-cc, length:** ~2 min, the shortest of the batch; fine, or add a beat (for example, why singers wear in-ear
  monitors)?
- U-a («դու» vs «դուք») applies here too.

## After the Codex review (2026-11-26)

Fixes by finding ID (CODEX_REVIEW.md):

- **X43:** the closing keeps the approximation from the hook: a good microphone barely distorts you, and the
  recording removes the part only you hear (real recordings also depend on the microphone, its position, the room and
  processing). "The problem is not the voice but the surprise" is now "part of it is probably the surprise", and
  "after a few listens it passes" is now "for many people it fades with time" (self-voice research,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC9929504/, names further factors such as vibration felt while speaking).
- **X53:** «բարձր» meant pitch in one line and loudness in the next. The recording is now «ավելի բարակ, պակաս թավ»
  (thinner, less bass) and the plugged-ears voice «ավելի ուժեղ ու թավ» (louder and bassier, the occlusion effect).
  Codex's candidate wording, to confirm with Hayk.
- **X51:** the «Կարճ ասած» summary card and the mirror extension are cut (texts below), years off the voice, 8.5 s of
  pauses with the longest (3 s) on the try-it-now moment, no «Այնպես որ,».

**Cut beats, kept here word for word so they can come back:**

- `mirror`: Նույնը դեմքի հետ է։ Հայելում տեսնում ենք մեր դեմքը շրջված։ 1977 թվականի հետազոտությունում մարդիկ իրենց շրջված լուսանկարն էին ավելի շատ հավանում, իսկ ընկերները՝ իսկականը։ Հավանում ենք այն, ինչին սովոր ենք։ (source line: Mita, Dermer & Knight, 1977)

- `card`: Կարճ ասած՝ ներսից լսածդ ձայնն օդ է՝ գումարած ոսկոր, իսկ ձայնագրությունը՝ միայն օդ։ (screen: ներսից՝ օդ + ոսկոր, ձայնագրություն՝ միայն օդ)

## Hayk's review comments on `review_own_voice_v7.html` (2026-12-11/12, stored verbatim; acted on in v8, 2026-12-12)

Copied from `render/out/drafts/own_voice/review_own_voice_v7.comments.json` (git-ignored) on 2026-12-12, at Hayk's request ("pls store all the commetns i added to the other videos, dont act on them thoguh"). Times are local (CET). Two notes recur on every page that night: "citation" = move the source lines to the source-card style of spicy_food and glasses_lenses; "sidebar" = read with BC6 (bulls_cows, 2026-12-12): centre normally, but keep key items out from under the platforms' like / comment rail on the lower right (manim/AUTHORING.md). The comments are still unread on the page, so `review.py comments` lists them too.

- **12 Dec 00:03** (General comments; on «General comments on this video: select this line and press C.»): as always check for out usual update with citations and right sidebar
- **12 Dec 00:03** (General comments; on «ct this line»): the blue background near under the text on top is too narrows some letter remain out of it
- **12 Dec 00:04** (Script; on «իսկապե՞ս այսպես եմ խոսում»): say instead instead say Ըխք, էս ինչ ա ձենս and then the iskapes ayspes em xosum
- **12 Dec 00:05** (Script; on «Երբ խոսում ես, ձայնդ ականջիդ հասնում է երկու ճանապարհով՝ օդով, ինչպես մյուսների ձայնը, և ներսից՝ գանգի ոսկորներով։»): pls have a proper face animations wth is this blue bold guy
- **12 Dec 00:06** (General comments; on «on this video: select this line and pres»): pauses are too long
- **12 Dec 00:07** (Script; on «Այո, այդպես ես խոսում։»): say, Veradarnalov mer harcin, ayo, aydpes ....

## v8: redrawn fully in Manim (2026-12-12, DECISIONS #65)

Hayk: "next see own voice commetns and work on the with full manim". The picture, captions, end card and sound come
from `manim/scenes/own_voice.py` (class `OwnVoice`, `ALL_MANIM`); the profile head is the shared `manim/live.py`
`ProfileHead`. The v7 comments, acted on:

- **citations and the right sidebar:** the two studies are source cards (`brain_kit.src_pill`, now without the teal
  bar, Hayk on decoy v7); nothing that matters sits under the like / comment rail.
- **"the blue background near under the text on top is too narrow":** the titles sit on a mint highlighter padded
  34 px left and right and 14 px top and bottom, wider than every letter.
- **«Ըխք, էս ինչ ա ձենս» before «իսկապե՞ս այսպես եմ խոսում»** and **«Վերադառնալով մեր հարցին, այո, ...»:** in the
  script word for word (U10), the two beats re-voiced (Gemini TTS, $0.004), the timeline re-aligned.
- **"pls have a proper face animations wth is this blue bold guy":** the mint silhouette is now a drawn person in
  profile (skin, spiky hair, ear, blushing cheek, an eye that blinks, a mouth that moves while talking, a shirt);
  the listener in the hook and the people later are the kit's faces with expressions (smile, cringe, surprised,
  worried, grin).
- **"pauses are too long":** the five pauses about halved (two paths 1.5 -> 0.6 s, recording 1.5 -> 0.6, try 3 -> 1.5,
  used to 1 -> 0.4, study 1.5 -> 0.6); the video is 106 s.

Questions for Hayk (review page `review_own_voice_v8.html`):

- **OV1:** the person in profile instead of the mint head: good?
- **OV2:** the pauses now: right, or shorter still?

## v9 (2026-12-12): Hayk on v8, "normal haircut for the guy pls and exagurated bug ear pls"

- The guy has a normal brown cut, in profile (a side-view hairline: over the temple, a sideburn in front of the ear,
  behind the ear to the nape; `live.hair_pts("normal")`) and from the front (the kit's "short" style in the same brown).
- The ear is drawn 2.3 times its size (`ProfileHead(ear_scale=...)`), filled whole so no hair shows through; the inner
  ear lights up pink only with the bone path.
- OV1 and OV2 stay open for v9.
