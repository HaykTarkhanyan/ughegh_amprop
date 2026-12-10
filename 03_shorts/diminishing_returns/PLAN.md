# Short: Diminishing returns: water, repetition and confidence - script and plan

Revised for Hayk's direction, 2026-12-05. «Ուղեղ Ամպրոպ», Armenian, portrait 1080 × 1920, 30 fps. Script: `beats.hy.json`; parked composition: `../_parked_compositions/DiminishingReturns.tsx`. No narration or real timeline exists yet.

## The idea in one paragraph

Water first: as thirst subsides, another equal cup can give less pleasure. Say the attested name for that consumption idea once, «նվազող սահմանային օգտակարության օրենք», then explain it in everyday words. Turn the cup into a microphone: repetition can soften a response, and psychological interventions containing repeated practice have helped with public-speaking fear. Give exactly one caveat where confidence enters: confidence can come from getting through a difficulty and learning you can continue, rather than failure itself. Make that visible through a forgotten word and a completed sentence. Then give the manageable rehearsal: predict the feared outcome, try speaking to a friend, compare what happened, and reuse what helped. The family-table toast is the familiar local setting. Close with one small step today.

## The script (Armenian)

<!-- script:start -->

5 beats, 1,016 characters (1,016 with numbers spelled out): ~70 s of speech, ~1:12 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. water.** Ջրի առաջին բաժակը՝ ի՜նչ հաճույք։ Ծարավ ես, խմում ես, ու թեթևանում ես։ Հաջորդ բաժակն էլ հաճելի է։ Ծարավդ անցնելուն զուգընթաց նույնքան ջրից արդեն կարող ես պակաս հաճույք ստանալ։

**2. name.** Տնտեսագիտության մեջ սա կոչվում է նվազող օգտակարության օրենք։ Նույնից ավելացնում ես, բայց ամեն հավելումից ավելի քիչ ես ստանում։ Ջրի դեպքում պակասում է հաջորդ բաժակից ստացած հավելյալ հաճույքը։

**3. fear.** Վախն էլ կարող է կրկնությունից թուլանալ՝ նույն իրավիճակին ավելի մեղմ ես արձագանքում։ Պատկերացրո՛ւ՝ պետք է խոսես լսարանի առաջ։ Մտածում ես՝ բառերս մոռանամ, հետո ի՞նչ եմ անելու։ Հանրության առաջ խոսելու վախի վերաբերյալ փորձերում հոգեբանական օգնությունը, այդ թվում՝ կրկնվող վարժությունները, օգնել են։

**4. caveat.** Բայց վստահություն կարող է տալ ոչ թե անհաջողությունն ինքնին, այլ այն փորձը, որ դժվարությունից հետո էլ կարողացար շարունակել։ Բառերը մոռացար, մի պահ կանգ առար, հետո ասելիքդ ավարտեցիր։

**5. close.** Վախդ լրիվ անցնելուն սպասելու փոխարեն ընտրի՛ր մի փոքր քայլ, որ կարող ես փորձել այսօր։ Օրինակ՝ եթե ընտանեկան սեղանի շուրջ կենաց ասելն է քեզ վախեցնում, նախ ընկերոջդ պատմի՛ր ասելիքդ։

<!-- script:end -->

Script checks (2026-12-05): `python tools/non_essential/check_scripts.py diminishing_returns` passed: `lint rc 0: (no output)`; `diminishing_returns: OK up to stage 'script'`; last line `1 short(s), 0 with problems, 0.5 s`. All narration, screen and source strings have 0 lint errors and 0 hints. Length is the tool's estimate above, including inter-beat gaps and the end tail; no real audio duration has been measured.

Style review: checked the complete draft against `GUIDE.md`, `POLISH_CHECKLIST.md` and `OWNER_ANSWERS.md`, and searched the supplied glossary (no entries for these economic/psychological terms). Applied P2's stress placement to the new singular imperative «Պատկերացրո՛ւ»; retained U1's singular address, Armenian punctuation, active verbs and the existing correct article «ի՞նչն օգնեց» (A1/A80). The old narration had no remaining named calque that required a separate replacement; substantive rewrites follow the owner's structure, not an unsupported judgement about naturalness. Wording without a named rule remains in B5–B6 below.

No `pause_after`: the rehearsal is for after viewing. Checks run with `PYTHONDONTWRITEBYTECODE=1` and an external `sitecustomize.py` redirecting only `runlog.REPO` to the system temp folder, so logs and temporary work stay outside the repository. No tool source is changed.

## Revision (2026-12-05)

1. **Water first:** retained the concrete first-cup hook and made the later-cup contrast direct, bounded by thirst subsiding. The first sentence names water and supplies the payoff within about 3 seconds at the planning rate.
2. **Name the idea:** replaced the general «նվազող հատույց» label with the best-attested name for this example, «նվազող սահմանային օգտակարության օրենք», said once and shown in two lines. Research actually attests «նվազող հատույցի օրենք» too; it is not labelled bad Armenian. It describes production and does not need a second terminology detour in this video.
3. **Fear and repetition:** changed the tentative question about pain into the positive, bounded statement that repetition can weaken a fear response. Kept the speaking-intervention finding inside this beat. The script's «կարող է» bounds the claim without a separate retraction. F4 supports response decrement; F5 supports speaking interventions. This is an analogy, not a claim that the economic law causes psychological change.
4. **Exactly one caveat:** removed `distinction`, the negative tail of `evidence`, `doubt`, and the repeated warning in `learn`. One `caveat` beat now locates confidence in getting through a difficulty and learning to continue. No biography of all confident speakers, automatic failure benefit, or per-attempt promise is asserted.
5. **Practice tip:** kept prediction versus outcome and the family-toast/friend example. Added a concrete prediction (forgetting the words and stopping), then retained the positive learning instruction about what helped. Merged the useful part of `learn` into `practice`, with no second caveat.
6. **Close:** retained the spoken small-step close, with one closing beat and a still end tail. No padding pause or extra summary card.
7. **Armenian and animation:** documented exact terms, alternatives, source access limits and their relative attestation in the fact sheet's “Armenian terms” section. Rebuilt the parked composition around the six beats; removed the warning-card/error-pile scene. All 29 cues now refer to the revised narration. Kept open questions under their existing IDs and added new wording questions from B5.

## Facts (checked)

Fact sheet: `../../_knowledge/short_videos/facts_codex_diminishing_returns_2026-12-05.md`, F1–F11 and “Armenian terms”.

- **Water, high, F1/F2:** extra satisfaction differs from total satisfaction; thirst/satiation changes drinking's pleasantness. No universal per-cup values or intake advice. [OpenStax §6.1](https://openstax.org/books/principles-microeconomics-3e/pages/6-1-consumption-choices); [Saker et al., 2014](https://doi.org/10.1073/pnas.1403382111).
- **Name, high for attestation:** «սահմանային օգտակարություն» is established in the YSU course and both inspected university economics books. Both the YSU 2017 manual (printed p. 63) and the Samuelson/Nordhaus Armenian translation (p. 26) use the chosen law name. [YSU course](https://www.ysu.am/subject/425599); [YSU-hosted manual](https://lib.ysu.am/open_books/336117.pdf#page=63), inspected via the [2017 book mirror, PDF p. 64](https://assets.nicepagecdn.com/c6bd51ee/6249235/files/Yntesagitutyan_tesutyun.pdf#page=64); [ASUE-hosted translation, PDF p. 34](https://library.asue.am/open/7_2.pdf#page=34). Production diminishing returns remains a different application (F3).
- **Repetition, high for the phenomenon, medium for the speaking analogy, F4/F11:** repeated stimulation can reduce responding. «Վախն էլ կարող է...» is a possibility, not a monotone rule. The microphone scene is illustrative. [Rankin et al., 2009](https://doi.org/10.1016/j.nlm.2008.09.012).
- **Speaking fear, high for treatment benefit, F5/F6:** a meta-analysis supports psychological interventions, largely cognitive/behavioral, including repeated exposure. The narration says that interventions containing exercises helped; it does not turn an unsupervised friend rehearsal into the tested treatment. [Ebrahimi et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6428748/).
- **Single caveat, high for the account, individual application medium, F7/F9:** mastery and coping with setbacks can support efficacy; failure alone is not the useful ingredient. [Bandura, 1977, p. 195](https://www.vanalab.com/wp-content/uploads/2024/09/Bandura-1977.pdf); [Craske et al., 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4114726/).
- **Practice, medium as an editorial application, F7/F8/F10:** predict feared outcomes, review what happened and notice learning/coping. The friend rehearsal and family toast are invented examples, labelled «օրինակ», with no tested dose or claim of Armenian uniqueness. [Craske et al., 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4114726/).
- **Source metadata:** Saker 2014; H. L. Sargsyan and H. G. Sargsyan 2017, printed p. 63; Rankin 2009; Ebrahimi 2019; Bandura 1977; Craske 2014. Armenian author forms still need B2's native review. Names/years remain off the voice track.

## Animation plan (showcase)

One connected drawing: **cup → microphone → speech interruption → continuation → prediction/outcome notebook**. Equal cups tip in spoken order; qualitative relief halos shrink as thirst subsides. The same final cup outline becomes a microphone. A red worry ripple softens once, irregularly, without disappearing: an illustrative possibility, with no numerical fear curve, equal decrements, or failure counter. Imagined disaster separates from the actual recoverable interruption. An orange route continues around the missing speech segment as the speaker finishes.

- `water` + `name`: cups visible from frame one. First/next/third sips follow «առաջին», «Հաջորդ», «անցնելուն»; the technical term appears on «նվազող». Focus the extra halo on «հավելյալ».
- `fear` + `caveat`: cup/microphone morph on «կրկնությունից»; worry softens on «մեղմ»; audience appears on «լսարանի». Feared forgotten word on «մոռանամ»; schematic research sheet on «փորձերում», its finding highlighted on «օգնել». Single caveat starts at «Բայց», moving the imagined catastrophe aside. Actual gap on «մոռացար», brief gesture pause on «կանգ», completed route on «ավարտեցիր». No second caution card.
- `practice`: family table becomes friend rehearsal, then the notebook records prediction and actual outcome. The speech gap is repaired, the helpful response circled and reused. The scene remains marked as an example.
- `close`: a small step with the repair note in hand. Motion clamps before the last beat ends and holds through the tail; the closing screen line is spoken.

Only `theme.ts` palette/font/easing and shared parts are used. Text remains in x=110–970; sources begin near y=155, drawings end before y=1150, captions start at y=1190. All labels/sources are at least 30 px. The two-line technical name fits above the drawings. No images or downloads are required for the composition.

## Images

None. Original code drawings only; no external asset or credit requirement.

## Composition checks and handoff

`python tools/non_essential/check_parked.py DiminishingReturns` passed on 2026-12-05: `cues: 29 checked with timeline.ts, 0 problem(s)`; `lint: 0 error(s)`; `lint: 15 strings, rc 0`; `tsc --noEmit: rc 0, 0 diagnostic line(s)`; last line `1 composition(s), 0 with problems, 4 s`. No style hints. The checker copies `render/src` to the system temp folder, supplies synthetic timing data there, executes the real `timeline.ts` loader and resolves the installed `render/node_modules`. It builds no real timeline and changes nothing under `render/`.

**Cue inventory (beat → exact word prefix → event):**

| Beat | Word prefixes and events |
|---|---|
| `water` | `առաջին` → first sip; `Հաջորդ` → next sip; `թեթևանում` → relief; `անցնելուն` → third sip/thirst fades |
| `name` | `նվազող` → attested name; `հավելյալ` → isolate extra relief |
| `fear` | `կրկնությունից` → microphone morph; `թուլանալ` → bounded fear label; `մեղմ` → qualitative softening; `լսարանի` → audience; `մոռանամ` → feared outcome; `փորձերում` → research sheet; `օգնել` → finding highlighted |
| `caveat` | `Բայց` → single caveat/source and imagined-outcome separation; `շարունակել` → continuation label; `մոռացար` → actual missing word; `կանգ` → brief stop; `ավարտեցիր` → orange completion |
| `practice` | `կենաց` → toast; `ընկերոջդ` → friend; `Նախապես` → prediction; `համեմատի՛ր` → outcome; `շփոթվեցիր` → gap; `շարունակեցիր` → repair; `օգնեց` → circle repair; `կրկնի՛ր` → carry note forward |
| `close` | `ընտրի՛ր` → closing line; `քայլ` → step; `այսօր` → settle note |

**New on screen beyond narration/screen fields:** only the retained «սպասում» (B4). Revised script labels are «Նվազող սահմանային օգտակարության օրենք», «Վախն էլ կարող է թուլանալ», «Կարողացար շարունակել»; the first is split across two lines. Other wording comes from the narration or screen/source fields.

**Every displayed number:** 2014 (Saker, Craske), 2017 and 63 (Sargsyan manual and printed page), 2009 (Rankin issue year), 2019 (Ebrahimi), 1977 (Bandura). Checked against source metadata and the inspected book page. Three cups, three audience silhouettes and three table plates are drawing counts, not data. Ripple radii, opacity and halo sizes are unscaled design geometry. No measured statistic or computed empirical quantity is shown.

Static font QA with Pillow/FontTools and the actual `NotoSansArmenian-Variable.ttf`, at the specified 600/800 weights and 30–52 px sizes: all 16 displayed lines fit their specified widths, minimum spare width 149.0 px; 0 missing glyphs. This is code/layout-metric verification only; real timing, audio alignment and visual QA await narration. No TTS, stills, render, HTML regeneration, registration or parked-index update is included.

Handoff: component `DiminishingReturns`, exports `DIMINISHING_RETURNS_FPS` and `DIMINISHING_RETURNS_FRAMES`. After the later voice/timeline/sync steps, move the parked file into `render/src/series/` and register portrait 1080 × 1920 using those exports.

## Owner's answers (2026-12-05)

- **B1:** «նվազող օգտակարության օրենք» (Khachatryan 2007, p. 197; style guide A87). The `name` beat, its screen line,
  the source line and the composition's title use it.
- **B3:** keep the toast example. **B5:** "no practice part": the `practice` beat (predict, compare, notice what
  helped) is cut; my reading of the two answers together is that the toast stays as the concrete small step in the
  `close` beat («Օրինակ՝ եթե ... կենաց ասելն է քեզ վախեցնում, նախ ընկերոջդ պատմի՛ր ասելիքդ։», reworded by Claude from
  the cut beat's sentences). The composition's Rehearsal scene is gone; Close cross-fades to the table and the friend.
- **B4:** obsolete («սպասում» was the practice notebook's label). **B6:** «ավելի մեղմ ես արձագանքում» stays.
- Result: 5 beats, 1,016 characters, ~1:12 (check_scripts clean; check_parked 22 cues, 0 lint errors, tsc clean).

## Questions for Hayk

- **B2 — Source names:** the surname forms on the source lines: «Սաքեր», «Ռանկին», «Էբրահիմի», «Բանդուրա», «Խաչատրյան».

Earlier wording (answered above, kept for the record):

- **B1 — Terms:** keep the chosen «նվազող սահմանային օգտակարության օրենք», or the attested equivalent «սահմանային օգտակարության նվազման օրենք» (Khachatryan also uses the shorter «նվազող օգտակարության օրենք»)? For the broader production idea, the sources attest «նվազող հատույցի օրենք», «նվազող արտադրողականության [օրենք]», «արտադրողականության նվազման օրենք», «սահմանային արտադրողականության նվազման օրենք» and «փոփոխվող համամասնությունների օրենք» (quotes/context in the fact sheet). None is substituted for the water term. Psychology sources attest «հաբիտուացիա» and «սովորության առաջացում»; neither is needed as a second technical name in this voice. Research establishes usage, not your wording preference.
- **B2 — Native wording/source names:** review the retained/new surname forms «Սաքեր», «Ռանկին», «Էբրահիմի», «Քրասք». Removed the obsolete questions about «վարժվելու ու սովորելու», «գուցե պակաս ցավեցնի» and «Գրինլոու», which no longer appear.
- **B3 — Local example:** keep the hypothetical family-table toast and friend rehearsal as the familiar setting? No claim of Armenian uniqueness is intended.
- **B4 — Added animation label:** keep «սպասում» as the notebook's prediction heading? It remains the only label outside narration/screen fields; no answer is presumed.
- **B5 — Prediction question:** the existing «ի՞նչ ես վախենում, որ կլինի» stays. Would you prefer «ի՞նչ կլինի, որից վախենում ես»? No guide rule identifies the original as wrong, so it has not been silently polished.
- **B6 — Response wording:** new draft «նույն իրավիճակին ավելի մեղմ ես արձագանքում» or plainer «նույն իրավիճակում ավելի քիչ ես վախենում»? Current wording stays pending your preference; this is a wording question, not a scientific qualification.
