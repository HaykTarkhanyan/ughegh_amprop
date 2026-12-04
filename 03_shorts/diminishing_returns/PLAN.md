# Short: Diminishing returns — water, mistakes and confidence

Complete script draft for Hayk's review, 2026-12-05. «Ուղեղ Ամպրոպ», Armenian, portrait 1080 × 1920, 30 fps. Script source: `beats.hy.json`; composition: `../_parked_compositions/DiminishingReturns.tsx`. Parked after code checks: no voice, real timeline, stills or render authorized in this pass.

## The idea in one paragraph

The first water when thirsty can feel especially rewarding; later water can bring less pleasure as thirst fades. Name diminishing returns, then its consumption form, diminishing marginal utility. Turn the cup into a microphone and ask whether another imperfect attempt can sting less. The answer is a qualified possibility: practice and learning to cope can help, but repeated failure alone does not establish confidence. The one practical takeaway is a manageable rehearsal, with a prediction/outcome comparison afterward. A hypothetical family-table toast supplies familiar local context without a claim about Armenian psychology or a real person's history.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,692 characters (1,692 with numbers spelled out): ~117 s of speech, ~1:59 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. water.** Ջրի առաջին բաժակը՝ ի՜նչ հաճույք։ Ծարավ ես, խմում ես, ու թեթևանում ես։ Հաջորդ բաժակն էլ կարող է հաճելի լինել։ Բայց երբ ծարավդ անցնում է, նույնքան ջուրն արդեն կարող է պակաս հաճույք տալ։

**2. name.** Սա նվազող հատույցի գաղափարն է՝ նույնից ավելացնում ես, բայց ամեն հավելումից ավելի քիչ ես ստանում։ Ջրի դեպքում ավելի ճշգրիտ անունն է նվազող սահմանային օգտակարություն։ Նվազում է հաջորդ բաժակից ստացած հավելյալ հաճույքը։

**3. turn.** Իսկ կարո՞ղ է անհաջող փորձն էլ ժամանակի հետ պակաս ցավեցնել։ Նայում ես հանրության առաջ վստահ խոսող մարդուն ու մտածում՝ երևի երբեք չի շփոթվում։ Գուցե նա էլ է բառերը մոռացել, հետո սովորել շարունակել։

**4. distinction.** Բայց այստեղ ջրի օրինակը միայն նմանություն է։ Հոգեբանության մեջ խոսքը վարժվելու ու սովորելու մասին է։ Կարող ես սովորել, որ սխալից հետո էլ կհաղթահարես իրավիճակը։ Դրա համար պարտադիր չէ, որ վախդ ամեն փորձից պակասի։

**5. evidence.** Հանրության առաջ խոսելու վախի վերաբերյալ փորձերում հոգեբանական միջամտությունները, այդ թվում՝ վախեցնող իրավիճակներին մոտենալու վարժությունները, օգնել են։ Դա չի ապացուցում, թե վստահ մարդիկ անպայման շատ անհաջող փորձեր են ունեցել։

**6. doubt.** Միայն անհաջողությունները կուտակելը միշտ չէ, որ վստահություն է տալիս։ Դրանք կարող են նաև կոտրել վստահությունդ։ Հաջող փորձերն ու դժվարությունը հաղթահարելն էլ են կարևոր։ Հաջորդ սխալը գուցե պակաս ցավեցնի, բայց դա խոստում չէ։

**7. practice.** Օրինակ՝ ընտանեկան սեղանի շուրջ կենաց ասելն է քեզ վախեցնում։ Սկսի՛ր փոքր փորձից՝ նախ ընկերոջդ պատմի՛ր ասելիքդ։ Նախապես գրի՛ր՝ ի՞նչ ես վախենում, որ կլինի։ Հետո համեմատի՛ր՝ ի՞նչ եղավ։

**8. learn.** Եթե շփոթվեցիր, բայց շարունակեցիր, արդեն սովորելու բան ունես։ Նկատի՛ր՝ ի՞նչն օգնեց շարունակել, ու հաջորդ փորձին դա կրկնի՛ր։ Փոքր փորձի նպատակը քեզ անպայման անհաջողության մատնելը չէ։

**9. close.** Վախդ լրիվ անցնելուն սպասելու փոխարեն ընտրի՛ր մի փոքր քայլ, որ կարող ես փորձել այսօր։

<!-- script:end -->

Script checks (2026-12-05): `python tools/non_essential/check_scripts.py diminishing_returns` passed: `lint rc 0: (no output)`; `diminishing_returns: OK up to stage 'script'`; last line `1 short(s), 0 with problems, 0.4 s`. Style lint covers every narration/screen/source string. Applied the house-style article fix «ի՞նչը օգնեց» → «ի՞նչն օգնեց»; final pass has 0 errors and 0 hints. Singular address follows U1. The tool estimates 1:59, including gaps and end tail; no real audio duration exists yet. The water continuation and the doubt beat both retain possibility language rather than asserting a universal effect in either direction.

No `pause_after`: the suggested rehearsal happens after viewing, and there is no immediate scoring/choosing/counting task requiring silence. Logs and Python temporary work are redirected outside the repository through an external `sitecustomize.py` that changes only `runlog.REPO`; `PYTHONDONTWRITEBYTECODE=1` prevents cache writes. The tools themselves are unchanged.

## Facts (checked)

Fact sheet: `../../_knowledge/short_videos/facts_codex_diminishing_returns_2026-12-05.md` (F1–F10, sources, exact excerpts, evidence limits).

- **Water, high, F1/F2:** extra satisfaction differs from total satisfaction; thirst/satiation changes the pleasantness of drinking. No universal per-cup measurement or intake advice. [OpenStax §6.1](https://openstax.org/books/principles-microeconomics-3e/pages/6-1-consumption-choices); [Saker et al., 2014](https://doi.org/10.1073/pnas.1403382111).
- **Name, high, F3:** utility is the specific consumption concept, and the textbook also places it within broad diminishing returns. Strict production use holds other inputs fixed. The script does not identify a psychological mechanism with an economic law. [OpenStax §7.2](https://openstax.org/books/principles-microeconomics-3e/pages/7-2-production-in-the-short-run).
- **Confidence, high for qualified treatment benefit, F5/F6:** a meta-analysis supports psychological interventions for speaking fear; it does not demonstrate a history of failure in confident speakers. The qualitative wording does not equate reported fear with visible speaking skill. [Ebrahimi et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6428748/).
- **Learning, medium for mechanism/application, F7/F8/F10:** compare feared predictions with actual manageable outcomes; immediate fear reduction is not required on each attempt. The friend rehearsal is an editorial illustration, not a measured dose. [Craske et al., 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4114726/).
- **Doubt, high for the original account, individual application medium, F9:** repeated failures may reduce efficacy; mastery and recovering from setbacks matter. “Գուցե պակաս ցավեցնի” is a possibility, never a monotone rule. [Bandura, 1977, p. 195](https://www.vanalab.com/wp-content/uploads/2024/09/Bandura-1977.pdf).
- **Source-line years/names:** Saker 2014; Greenlaw et al./OpenStax 2022; Craske 2014; Ebrahimi 2019; Bandura 1977. Dates checked in article title metadata and the [OpenStax publication entry](https://openstax.org/books/principles-microeconomics-3e/pages/index). Armenian surname forms are review candidates, B2. Dates stay off the voice track.
- **Illustrative story:** the person losing a word, the family toast and friend's rehearsal are invented, labelled «օրինակ». No sourced Armenian historical anchor was found; do not present this as a case study. No unverified statistic, failure threshold or “most confident people” claim.

## Animation plan (showcase)

One connected visual idea: **the cup becomes a microphone, but its shrinking-benefit pattern does not become a psychological law.** Equal cups tip in spoken order. Relief halos shrink qualitatively, explicitly an example; no numeric scale. At the life-advice question, a cup rim morphs into a microphone. A speaker's imagined catastrophe floats separately from the actual outcome: a word goes missing, the speaker breathes, and the speech stroke resumes. Keep a red worry ripple visible even as an orange route passes the mistake. This makes coping visible without suggesting fear must fall after each error.

- `water` + `name`: water/cups visible from frame one; terms appear only on their names. Only additional relief is highlighted. Do not introduce the utility term in the opening second.
- `turn` + `distinction`: shape transition, hypothetical lost-word incident, the economic illustration moves aside; actual continuation is highlighted. Explicit distinction spoken in ordinary language. The “վարժվել ու սովորել” line is plain-language learning, not an asserted diagnosis of habituation.
- `evidence` + `doubt`: repeated rehearsal gestures and a schematic research sheet; no fake sample or effect-size chart. Accumulated error slips wobble, then a repaired route takes their place. Doubt qualifies this video's own proposed link and ends on the known role of practice/mastery.
- `practice` + `learn`: family-table toast becomes friend rehearsal; prediction and outcome notebook. The repair (pause/breath/continuation) is circled and reused. No claim that this fictional event happened.
- `close`: a small step toward the microphone. Spoken closing line, no summary card; all movement settles before the final held tail.

All meaningful reveals use `S.at` words copied from the beats. Existing objects move or breathe gently during explanations; no empty scene or frozen explanatory card. Text stays in x=110–970, source near y=145, main drawings y=300–1110, labels at least 30 px; captions start at y=1190. Use only `theme.ts` palette/font/easing. No psychological numerical curve. Code numbers governing pixel positions/timing are not screen claims.

## Images

None. Original code drawings only; no photos, Twemoji assets, downloads or credit requirements.

## Composition checks and handoff

`python tools/non_essential/check_parked.py DiminishingReturns` passed on 2026-12-05: 33 `S.at` calls checked by the real `timeline.ts` loader, 0 cue problems; 18 Armenian strings, 0 lint errors and 0 hints; `tsc --noEmit: rc 0, 0 diagnostic line(s)`; last line `1 composition(s), 0 with problems, 3 s`. The checker copies `render/src` to the system temp folder and puts its synthetic timing JSON there solely for static/cue validation. It resolves packages from the existing `render/node_modules`. No real timeline was built; no file under `render/` was changed.

**Cue inventory (beat → exact word prefix → event):**

| Beat | Word prefixes and events |
|---|---|
| `water` | `առաջին` → first cup sip/relief; `Հաջորդ` → next sip/relief; `թեթևանում` → face relaxes; `անցնում` → dry-mouth drop fades |
| `name` | `նվազող` (occurrence 0) → general name; `ամեն` → illustrative extra cup; `սահմանային` → specific name; `հավելյալ` → isolate the extra relief |
| `turn` | `կարո՞ղ` → possibility question; `հանրության` → cup/microphone morph; `մոռացել` → missing speech segment/imagined catastrophe; `շարունակել` → repaired continuation |
| `distinction` | `նմանություն` → detach catastrophe, source line; `վարժվելու` → learning label; `կհաղթահարես` → coping route; `վախդ` → emphasize remaining worry |
| `evidence` | `փորձերում` → research sheet; `վարժությունները` → qualified benefit label |
| `doubt` | `Միայն` → accumulated-error illustration and limitation; `Հաջող` → mastery scene; `հաղթահարելն` → repaired route; `խոստում` → remaining red worry accent |
| `practice` | `կենաց` → toast raised; `ընկերոջդ` → friend rehearsal; `Նախապես` → prediction notebook; `Հետո` → outcome side |
| `learn` | `շփոթվեցիր` → speech gap; `շարունակեցիր` → breath/continuation; `օգնեց` → circle useful repair; `կրկնի՛ր` → carry repair note forward |
| `close` | `ընտրի՛ր` → closing line; `քայլ` → modest step; `այսօր` → settle note in hand |

**New on screen:** only «սպասում» (B4). All other strings are in narration or screen fields; the specific technical name is broken over two lines. All source lines are 30 px; main labels are 32–52 px. Drawings remain above the caption band at y=1190. Closing animation clamps before the end of the last beat and holds through the tail.

Static font QA uses Pillow/FontTools with the actual `NotoSansArmenian-Variable.ttf` at weight 800: all 18 label/source lines fit their specified widths (minimum spare width 35.3 px), and every displayed character has a glyph. The original prediction/outcome arrow lacked a glyph, so it was replaced with a comma in the screen field and composition. This is a metrics/cmap check only, not a still or render; visual review remains outstanding.

**Every screen number:** 2014 (Saker, Craske), 2022 (Greenlaw et al./OpenStax), 2019 (Ebrahimi), 1977 (Bandura), all publication years checked against the linked article/book metadata. No other numeric text, percentages, doses, scores or computed statistics are shown. Three cups, three audience silhouettes, three error slips and three table plates are explicitly illustrative drawing counts, not sample sizes; relief-circle radii are design geometry without a measurement scale.

For the owner's assistant later: component `DiminishingReturns`; exports `DIMINISHING_RETURNS_FPS` and `DIMINISHING_RETURNS_FRAMES`. Move the parked file into `render/src/series/` after the real voice/timeline/sync steps and register portrait 1080 × 1920 using those exports. The README row and registration are intentionally not applied. Voice accuracy, actual pacing and visual QA remain for the authorized later stages.

## Questions for Hayk

- **B1 — Terms:** keep «նվազող հատույց» and «նվազող սահմանային օգտակարություն»? They are not settled in the supplied glossary or owner decisions. The specific term appears once in narration and as a two-line screen label; the rest uses everyday language.
- **B2 — Native wording/source names:** review «վարժվելու ու սովորելու», «գուցե պակաս ցավեցնի», and surname forms «Սաքեր», «Քրասք», «Էբրահիմի», «Գրինլոու». These are draft choices, not recorded language decisions.
- **B3 — Local example:** keep the hypothetical family-table toast and friend rehearsal as the familiar setting? No claim of Armenian uniqueness is intended.
- **B4 — Added animation label:** approve «սպասում» as the notebook's prediction heading? Other animation wording is taken from the narration/screen fields, including the technical term split over two lines and «ի՞նչ եղավ».
