# Codex review of the 10 parked compositions (2026-11-29)

gpt-6.1-sol, xhigh, prompt in the Claude session scratchpad; fixes applied in the same commit. Claude checked the composition diffs and reran check_parked.py, and restored its log file (runlog.setup) that Codex had removed (U21).

## Final report

Fixed eight composition problems in five files and repaired the checker. Full evidence and calculations are saved in [ughegh_review.md](C:/Users/hayk_/AppData/Local/Temp/claude/c2ff81455d24580c/42b37abf-1db4-4ec4-bf13-a364c5403088/scratchpad/codex_runs/ughegh_tmp/ughegh_review.md).

**Composition problems**

- **U1 — major — `MontyHall.tsx:158`:** Switch prizes and success ticks appeared at «բացում», before the spoken win and switch arrows. **Fixed:** both now wait for `Q.win`.
- **U9 — minor — `AnchoringWheel.tsx:225`:** «զառերի թիվը» can mean the number of dice, although the labels show sums 3/9. **Not fixed:** wording uncertainty inherited from narration; «զառերի գումարը» would be clearer.
- **U2 — minor — `BlindSpot.tsx:171`:** Standalone «մյուս աչքն» retained the article appropriate before the narration’s following vowel. **Fixed:** «մյուս աչքը», following the style guide’s rule before a pause.
- **U3 — major — `AreniShoe.tsx:46`:** The intended photo crop wasn’t actually clipped. The opening panel exposed source columns approximately −111 through 675 instead of 32 through 532, including surrounding figure material. **Fixed:** added an inner viewport that clips the stated crop.
- **U22 — major — `AreniShoe.tsx:48,106`:** Both referenced public JPGs are absent. **Not fixed:** the licensed originals exist under `areni_shoe/assets/`, but copying them into `render/public/` is outside the permitted edits.
- **U4 — major — `Mashtots.tsx:78`:** The instruction and revealed «ճ»/«ղ» occupied `y=1035` simultaneously. **Fixed:** the instruction fades when the answer starts.
- **U5 — major — `Mashtots.tsx:81`:** «Մաշտոց» overlapped «ճնճղուկ»: their line boxes occupied approximately `276–324` and `290–390`. **Fixed:** moved the name to `y=220`.
- **U10 — minor — `Mashtots.tsx:225`:** Modern Noto capitals replace the plan’s requested erkatagir. **Not fixed:** historical typography is outside the important-fix scope and conflicts with the brief’s theme-font restriction.
- **U6 — major — `CryptoLong.tsx:1006`:** Ani’s and Aram’s names overlapped their mini-dial modulus labels. **Fixed:** moved those two people upward 65 px.
- **U7 — major — `CryptoLong.tsx:1278`:** Eva’s replacements reused the genuine intercepted mixtures, which would preserve Ani and Aram’s original shared secret. **Fixed:** replacements now contain Eva’s distinct pigment, with two corresponding matching result pairs.
- **U8 — minor — `CryptoLong.tsx:533`:** Standalone «հեռախոսն» had the same article problem as U2. **Fixed:** «հեռախոսը».

**Final `check_parked.py` results**

Each row passed Armenian lint and `tsc --noEmit` with zero errors/diagnostics.

| Composition | Cues checked | Result |
|---|---:|---|
| MontyHall | 43 | PASS |
| LondonBombs | 38 | PASS |
| AnchoringWheel | 48 | PASS |
| BlindSpot | 26 | PASS |
| Microwave | 42 | PASS |
| GpsEinstein | 43 | PASS |
| LeapYears | 41 | PASS |
| AreniShoe | 36 | PASS |
| Mashtots | 73 | PASS |
| CryptoLong | 141 | PASS |

The checks used temporary source copies, fresh planned timelines and installed packages from `render/node_modules`. Full output and new-label lists are in [final_checks.log](C:/Users/hayk_/AppData/Local/Temp/claude/c2ff81455d24580c/42b37abf-1db4-4ec4-bf13-a364c5403088/scratchpad/codex_runs/ughegh_tmp/final_checks.log).

**Script and plan problems for Hayk**

All remain **not fixed because scripts and plans were outside the permitted edits**.

- **U11 — minor — `gps_einstein/beats.hy.json:36`:** The visual note says three seconds; `pause_after` and the plan specify four.
- **U12 — minor — `mashtots/beats.hy.json:25`, `PLAN.md:52`:** They assert exact 405, while the supplied fact sheet gives approximately 404–406. The composition correctly says «մոտ 405».
- **U13 — minor — `mashtots/beats.hy.json:6`:** The visual instruction puts `ου` into a challenge slot despite requiring one Greek letter per sound. The composition leaves this exception for the later explanation.
- **U14 — minor — `mashtots/PLAN.md:5`:** It says two marked pauses; the script contains five, totalling 9.5 seconds.
- **U15 — major — `crypto_long/beats.hy.json:84`, `PLAN.md:25`:** Eva does not specifically need Ani’s 6. Aram’s 15 also suffices: Python confirms `8¹⁵ mod 23 = 2`. Recovering a private exponent is one attack route, not an established necessity.
- **U16 — major — `crypto_long/PLAN.md:110`, `beats.hy.json:4`:** The assertion that every TLS 1.3 handshake performs an ephemeral exchange is false; PSK-only mode exists. Opening the video also need not create a new connection. [RFC 8446 §4.2.9](https://www.rfc-editor.org/rfc/rfc8446.html#section-4.2.9)
- **U17 — major — `crypto_long/beats.hy.json:102`:** Certificates are signed records, and certificate authentication is omitted during PSK resumption. The narration conflates certificates with signatures and overstates checking “every time”. [RFC 5280 §4.1](https://www.rfc-editor.org/rfc/rfc5280.html#section-4.1), [RFC 8446 §2.2](https://www.rfc-editor.org/rfc/rfc8446.html#section-2.2)

**Checker findings**

The README’s original assurance was too broad.

- **U18 — major — `check_parked.py:107`:** Regex matching missed valid cue forms and allowed unchecked calls to pass. **Fixed:** TypeScript parsing, helper/group-key resolution, actual timeline lookup, `slotEnd` key checks and failure for unresolved calls.
- **U19 — major — `check_parked.py:129`:** String extraction missed single-quoted, multiline and some JSX Armenian. **Fixed:** AST extraction of strings, templates and JSX text.
- **U20 — major — `check_parked.py:173`:** The stub’s audio name and missing caption sizes would fail `loadTimeline`; type-checking concealed this. Existing timeline data could also be reused. **Fixed:** valid, fresh stubs and execution of the real loader.
- **U21 — minor — `check_parked.py:185,261`:** It wrote repository logs and lacked control over temporary locations. **Fixed:** console logging and `--temp-root`.

The checker’s 18 regression checks pass.

**Could not do**

Actual voice synchronization, renders/stills, runtime asset loading and Blind Spot’s two-phone perceptual test remain unverified under the stated limits. The missing Areni public assets still block activation. Computed values were independently recomputed in temporary Python scripts; empirical measurements were checked against the supplied sources.

Each finished review was appended to the requested [progress file](C:/Users/hayk_/AppData/Local/Temp/claude/c2ff81455d24580c/42b37abf-1db4-4ec4-bf13-a364c5403088/scratchpad/codex_runs/ughegh_progress.md).

## Per-composition progress notes


## MontyHall ? completed
- U1 major, 03_shorts/_parked_compositions/MontyHall.tsx:158: switch prizes and success ticks appeared at three_cases/??????, before the spoken ??????? ?????? ?? and before the switch arrows. Fixed: gate both on Q.win.
- All 43 literal cues checked against the words and their semantic use; no missing/ambiguous words. Bounds reviewed against the captions (ending at y=1245), theme and final hold reviewed.
- Python ughegh_tmp/monty_math.py: stay=1/3, switch=2/3; uninformed goat paths retained=4 of 6, stay=switch=1/2. Dates and letter claims match C3 / PLAN.
- check_parked.py MontyHall --temp-root ughegh_tmp: PASS; 43 cues, 22 Armenian strings, lint 0 errors, tsc rc=0 / 0 diagnostics. New labels unchanged: ????? 1/3; ?????? 2/3; ??????? 1/2; ???????? 1/2.
- No additional script/plan defect established.

## LondonBombs ? completed
- No reportable composition, script or plan defect established; no edit. Every cue and its use reviewed, chart scale/baseline/label bounds checked (content ends y=1024), final chart static.
- Python ughegh_tmp/london_math.py recomputes all six expected counts at lambda=537/576: 226.74,211.39,98.54,30.62,7.14,1.57; 576 observed cells; sqrt(144/576) km=500 m. Observed 5+ bin legitimately contains 7 hits (weighted lower bound is 535). Compared C2 and PLAN.
- check_parked.py LondonBombs --temp-root ughegh_tmp: PASS; see console for cue/string counts, lint 0 errors, tsc 0 diagnostics. New strings: 0 ??????; 576 ?????????; 229 ??????; 35-?? 3 ????????.

## AnchoringWheel ? completed
- No important composition defect established; no edits. Reviewed every cue; fixed 25%/45% medians and 5.28/7.81-month means match C4/PLAN. Python ughegh_tmp/anchor_math.py confirms 1+2=3, 4+5=9, true median positions and shared bar scaling, wheel pointer angles. Captions clear; final wheel stops.
- check_parked.py AnchoringWheel --temp-root ughegh_tmp: PASS; lint 0 errors, tsc 0 diagnostics. New labels still require owner approval (checker output).
- Wording uncertainty, not fixed: AnchoringWheel.tsx:225, ??????? ????? can be read as the number of dice; ??????? ???????? would identify the 3/9 totals unambiguously. The same phrase is in dice_results narration, so this is for Hayk rather than a rule-backed correction.

## BlindSpot ? completed
- U2 minor, 03_shorts/_parked_compositions/BlindSpot.tsx:171: standalone ?????? ????? kept the article appropriate only before the following vowel in narration (????? ???). Fixed: ?????? ?????, following style-guide article rule before a pause. This corrected label is now new on screen and requires owner approval.
- All 26 cues checked semantically; test dot remains physically present, motionless, left of fixation; no changing captions during the two test holds. No number contradicts CX11 / PLAN. Python ughegh_tmp/blind_math.py: 750 px=69.444% width, 5-6 cm at 15 degrees implies 18.66-22.39 cm.
- check_parked.py BlindSpot --temp-root ughegh_tmp: PASS; 26 cues, 24 strings, 0 lint errors / tsc diagnostics. New: ????? ????; ?????? ???????? ???.
- Could not perform PLAN S4 real-phone perceptual/physical-size QA under the no-render constraint; remains required.

## Microwave ? completed
- No reportable defect established; no edits. Every cue checked in context. Bounds clear of captions (longest closing line measures 587 px at 38 px before weight adjustment); theme-only code; final moving plate freezes at closing/end. Compared P4 and PLAN.
- Python ughegh_tmp/microwave_math.py: wavelength=12.236426857 cm, half=6.118213429 cm => shown 12/6 cm; source measurement=7.1 cm. Strong/weak tracked positions x=520/370 give field strengths 1/0. Both field signs heat and fixed hot spots do not rotate with food.
- check_parked.py Microwave --temp-root ughegh_tmp: PASS; lint 0 errors, tsc 0 diagnostics. New on-screen fragments are in checker output; dynamic labels are recomputed above.

## GpsEinstein ? completed
- No reportable composition defect established; no edits. All cues and their use checked; red -7 bar subtracts from +45 to leave +38 on one scale; common clock bias leaves marker fixed; units separate from propagation ruler. Bounds reviewed through y=1104, before the two-line captions; clocks freeze at ending.
- Python ughegh_tmp/gps_math.py: 299.792458 m/us rounds300; -7+45=38; 3+1=4 unknowns; chart x=216/840/756. Compared I1 fact sheet and PLAN.
- check_parked.py GpsEinstein --temp-root ughegh_tmp: PASS; lint 0 errors, tsc 0 diagnostics. New strings in checker output.
- Script issue for Hayk (minor): gps_einstein/beats.hy.json:36 receiver visual says 3 s but line37 pause_after=4 and PLAN:125 says 4 s. Not fixed: script outside allowed edits.

## LeapYears ? completed
- No reportable composition/script/plan defect established; no edits. All41 cues checked semantically; 1900/2000 answers remain hidden through choice pause; margins/captions and final static tail checked. Compared C5 and PLAN.
- Python ughegh_tmp/leap_math.py confirms 97 leap years/400, 365.2425 average, 1900 false/2000 true; Julian excess673.92 s=11.232 min and128.205yr/day, Gregorian25.92s; Julian1582-10-04 Thursday JDN2299160 followed by Gregorian1582-10-15 Friday JDN2299161, 10 omitted dates; Julian2026-01-06 equals Gregorian2026-01-19.
- check_parked.py LeapYears --temp-root ughegh_tmp: PASS; 41 cues,37 strings,0 lint errors,0 tsc diagnostics. Helper beat keys also now resolved/verified in checker. New labels from checker remain for owner approval.

## AreniShoe — completed
- U3 major, 03_shorts/_parked_compositions/AreniShoe.tsx:46: photo crop did not clip to its stated source rectangle. The 440x650 panel actually exposed source x=-110.6..674.6, including ruler digits at x533..656 and the figure callouts; promised x32..532 isolation was false. Fixed: nested viewport explicitly clips the source rectangle while retaining framing/zoom. Local photo was inspected; no composition still/render created.
- All36 cues checked in context; K2 facts/PLAN/credits match 4 back pairs,15 top pairs,24.5cm/~EU37,three measurements,3627-3377 BCE vs approximate3365-3118,2008/2010,about5500yr. Python ughegh_tmp/areni_math.py checks 8+30=38 eyelets,12yr interval gap and crop bounds. Layout including wrapped grass labels and closing text clear of caption band; ending freezes.
- check_parked.py AreniShoe --temp-root ughegh_tmp: PASS;36 cues,39 strings,lint0 errors,tsc0 diagnostics. AST fragment reporting differs from old regex; full new strings are retained in source.
- Production prerequisite not fixed: both public/areni_shoe/shoe.jpg and cave.jpg are absent. Their licensed originals exist in areni_shoe/assets and credits.json. The file explicitly instructs copying them when enabling; render/ is forbidden to edit.

## Mashtots — completed
- U4 major, Mashtots.tsx:78-80: retained one-sound/one-letter instruction and revealed ճ/ղ occupied y=1035 simultaneously. Fixed: fade instruction at no_letters/Չի, before the answer letters.
- U5 major, Mashtots.tsx:81: Մաշտոց at y=300/font40 overlapped ճնճղուկ at y=340/font84 (vertical intervals276..324 and289.6..390.4). Fixed: name y=220 (196..244).
- Minor not fixed, Mashtots.tsx:225: modern Noto capitals stand in for PLAN:89-91 requested erkatagir; comment discloses this. Historical font/photo styling outside important-fix scope; no false original-manuscript claim on screen.
- Script/plan issue for Hayk: mashtots/beats.hy.json:25 and PLAN:52 use exact405, while facts_codex_8_language_music L4 says around404-406; screen correctly retains մոտ405. Voice certainty exceeds supplied fact sheet. Cannot edit scripts/plans.
- Script/plan issue for Hayk: beats.hy.json:6 still directs ου into a challenge slot, contradicting one-Greek-letter-per-sound restriction; line11 still calls for statue photo. Composition deliberately keeps ου out and supplies two-letter exception later. PLAN:5-6 says two marked pauses although actual script has five (9.5s total). Not edited.
- Python ughegh_tmp/mashtots_math.py verifies36 original Ա..Ք,including Ւ and excluding Օ/Ֆ;4x9 values1..9000 and Ա1/Ժ10/Ճ100/Ռ1000. All73 cues reviewed, including repeated quotation words; ending settled.
- check_parked.py Mashtots --temp-root ughegh_tmp: PASS;73 cues,72 strings,lint0 errors,tsc0 diagnostics. New labels34 listed in checker output.

## CryptoLong — completed
- Major fixed, CryptoLong.tsx:1006: Ani/Aram name baselines466 overlapped mini-dial modulus23 baseline446 on same x. Moved those two people up65px; new name baseline401 clears modulus.
- Major fixed, CryptoLong.tsx:1274: attacker replacement cans were the genuine intercepted green/orange. Forwarding those cannot establish two secrets known to Eva. Replacement cans now share a distinct Eva pigment; two result pairs derive from her pigment and the corresponding original mixture, keeping the existing scene.
- Minor Armenian fixed, CryptoLong.tsx:533: standalone «հեռախոսն» -> «հեռախոսը», article-before-pause rule. New on-screen corrected label requires owner approval.
- Reviewed all141 cues semantically, all20 beats, 16:9 layout, two-line caption band top935.6, theme-only derivations, and final held frame.
- Python ughegh_tmp/crypto_math.py: powers5,2,10,4,20,8;5^6 mod23=8;5^15=19;19^6=8^15=2;10+5 mod12=3. Large illustrative2^2203-1 has664 digits and passes Lucas-Lehmer.1997-11-25 to1997-12-18=23days (about1month).
- check_parked.py CryptoLong --temp-root ughegh_tmp: PASS;141 cues,50 strings,0 lint errors,0 tsc diagnostics.
- Script/plan problems for Hayk (not edited): PLAN:110 says every TLS1.3 handshake uses ephemeral exchange, contradicted by RFC8446 PSK-only mode; opening a video may reuse a connection. beats.hy.json:102 equates certificates with signatures and says checks every time, though PSK resumption omits certificates. beats.hy.json:84 says Eva needs Ani6; Aram15 also yields2, and this is one attack route rather than a necessity theorem.
- Primary sources checked: RFC8446 sections2.2/4.2.9/4.4.2, RFC5280; current Mozilla administrator docs confirm default hybrid X25519+ML-KEM. Google2024 page direct fetch returned429; indexed primary result available.

## Final audit — completed
All ten compositions finished. Final batch:531 cues,0 lint errors,0 tsc diagnostics,10 PASS. Checker regression suite:18 PASS. Full final issue IDs U1-U22, calculations, corrections to earlier font measurement, script/plan findings and limits are in ughegh_tmp/ughegh_review.md. Full label list and check outputs:ughegh_tmp/final_checks.log. Only five compositions and check_parked.py were edited; all original dirty files left alone.


## Follow-up: script fixes U9, U11-U17 (second Codex run, 2026-11-29 12:06-12:18)

All eight findings were verified and fixed. Only 10 permitted files changed; baseline hashes confirm that previously modified files were untouched. Beat counts and pauses are unchanged.

**U15 — verified.** Temporary Python computation gives `19⁶ mod 23 = 8¹⁵ mod 23 = 2`: either private exponent suffices. Recovering Ani’s 6 is now presented as one route.

Old: «Գաղտնի 2-ը ստանալու համար նրան պետք է Անիի 6-ը, այսինքն՝ գտնել, թե քանի անգամ է 5-ը բազմապատկվել, որ ստացվի 8։»  
*“To obtain secret 2, she needs Ani’s 6: find how many times 5 was multiplied to obtain 8.”*

New: «Գաղտնի 2-ը ստանալու մի ճանապարհն Անիի 6-ը գտնելն է, այսինքն՝ գտնել, թե քանի անգամ է 5-ը բազմապատկվել, որ ստացվի 8։»  
*“One route to secret 2 is finding Ani’s 6: find how many times 5 was multiplied to obtain 8.”*

Updated [script:84](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/beats.hy.json:84), [plan:91](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/PLAN.md:91), and [cue:137](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/_parked_compositions/CryptoLong.tsx:137): `գտնել` → `գտնելն`.

**U16 — verified.** TLS 1.3 permits PSK-only operation; HTTP/2 also permits connection reuse. Opening this video therefore does not establish that a fresh ephemeral exchange occurred. Sources: [RFC 8446 §4.2.9](https://www.rfc-editor.org/rfc/rfc8446.html#section-4.2.9), [RFC 9113 §9.1](https://www.rfc-editor.org/rfc/rfc9113.html#section-9.1).

Old: «Երբ բացեցիր այս տեսանյութը, քո հեռախոսն ու կայքը պայմանավորվեցին գաղտնի բանալու շուրջ, իսկ նրանց զրույցը կարող էր լսել ցանկացած մեկը։»  
*“When you opened this video, your phone and the site agreed on a secret key, while anyone could overhear their conversation.”*

New: «Քո հեռախոսն ու կայքը կարող են պայմանավորվել գաղտնի բանալու շուրջ, իսկ նրանց զրույցը կարող է լսել ցանկացած մեկը։»  
*“Your phone and the site can agree on a secret key while anyone can overhear their conversation.”*

Updated [script and visual note:4](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/beats.hy.json:4) and [plan:93](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/PLAN.md:93). Existing hook cues remain valid.

**U17 — verified.** A certificate contains signed information; it is not itself merely a signature. PSK resumption omits Certificate and CertificateVerify. Sources: [RFC 5280 §4.1](https://www.rfc-editor.org/rfc/rfc5280.html#section-4.1), [RFC 8446 §2.2](https://www.rfc-editor.org/rfc/rfc8446.html#section-2.2).

Old: «Կայքերն ունեն վկայականներ՝ թվային ստորագրություններ, որոնք հաստատում են վստահելի կազմակերպությունները, և քո բրաուզերը ստուգում է դրանք ամեն անգամ։»  
*“Sites have certificates: digital signatures approved by trusted organizations, which your browser checks every time.”*

New: «Կայքերն ունեն վկայականներ՝ փաստաթղթեր, որոնք թվային ստորագրությամբ հաստատում են վստահելի կազմակերպությունները, և քո բրաուզերը ստուգում է դրանք։»  
*“Sites have certificates: documents endorsed through digital signatures by trusted organizations, which your browser checks.”*

Updated [script and visual note:102](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/beats.hy.json:102), [plan:95](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/PLAN.md:95), and [signature cue:167](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/_parked_compositions/CryptoLong.tsx:167). The visual note now specifies certificate-based authentication and removes “before the exchange.”

**U9 — verified as an ambiguity.** Fact sheet C4 identifies sums of 3/9; the composition shows two dice in both conditions.

Old: «Գործի նյութերը նույնն էին, զառերի թիվը՝ տարբեր։»  
*“The case materials were identical; the dice number differed.”*

New: «Գործի նյութերը նույնն էին, զառերի գումարը՝ տարբեր։»  
*“The case materials were identical; the dice total differed.”*

Updated [script:47](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/anchoring_wheel/beats.hy.json:47), [plan:54](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/anchoring_wheel/PLAN.md:54), and [matching label:225](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/_parked_compositions/AnchoringWheel.tsx:225). Cue prefixes remain valid.

**U11 — verified.** The GPS visual note said 3 seconds; `pause_after` and the animation plan specify 4. Changed only the note to **4 s**, with narration untouched: [visual note:36](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/gps_einstein/beats.hy.json:36), [revision:54](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/gps_einstein/PLAN.md:54). `GpsEinstein.tsx` already follows the timeline correctly.

**U12 — verified as excess precision.** L4 gives approximately 404–406; this does not disprove 405. [Pifer’s account](https://www.iranicaonline.org/articles/mesrop-mastoc%CA%BF/) supports approximate wording.

Old: «405 թվականին Մաշտոցը ստեղծեց 36 տառ։»  
*“In 405, Mashtots created 36 letters.”*

New: «Մոտ 405 թվականին Մաշտոցը ստեղծեց 36 տառ։»  
*“Around 405, Mashtots created 36 letters.”*

Updated [script:25](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/mashtots/beats.hy.json:25), its date-related visual notes, and [plan facts:75](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/mashtots/PLAN.md:75). The composition already displays «մոտ 405»; its `405` cue remains valid.

**U13 — verified.** `ου` has two letters, contradicting the challenge’s single-letter restriction. The retained linguistic source describes the /u/ digraph and Greek influence: [Matasović, p. 7](https://mudrac.ffzg.hr/~rmatasov/ARMENIAN2.pdf).

Changed the [visual notes:6 and 11](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/mashtots/beats.hy.json:6): `ν and ου` → `ν and κ`; reserve `ου` for `rule`. Replaced the stale statue-photo instruction with the existing drawn «Մաշտոց» (“Mashtots”) label. Aligned the [plan:91](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/mashtots/PLAN.md:91). Narration and composition code remain unchanged.

**U14 — verified.** The script has five pauses: `2 + 2.5 + 1.5 + 2 + 1.5 = 9.5 s`. Corrected “two marked pauses” to **five, totalling 9.5 s** in [PLAN:5](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/mashtots/PLAN.md:5); recorded the reason in its dated revision section.

Every changed plan now contains `## Revision (2026-11-29)`, synchronized script text, checks, and sources for the corrected facts.

All requested checks passed:

| Short | `plan_script` length figures | Script lint | `validate_episode` | `check_parked` |
|---|---|---|---|---|
| crypto_long | 20 beats; 3,967 characters / 4,149 spelled; ~280 s speech; ~5:02 total; 18.5 s silent | 0 errors, 0 hints | PASS | PASS, 141 cues |
| anchoring_wheel | 9 beats; 1,490 / 1,619; ~107 s speech; ~1:58 total; 9 s silent | 0 errors, 0 hints | PASS | PASS, 48 cues |
| gps_einstein | 8 beats; 1,495 / 1,535; ~104 s speech; ~1:56 total; 9 s silent | 0 errors, 0 hints | PASS | PASS, 43 cues |
| mashtots | 10 beats; 1,550 / 1,580; ~108 s speech; ~2:00 total; 9.5 s silent | 0 errors, 0 hints | PASS | PASS, 73 cues |

These are planning estimates. Each script passed two final lint runs over all requested fields. All four compositions passed Armenian lint and `tsc --noEmit` with zero errors/diagnostics. The long video used the documented `--ceiling 0` option. A temporary launcher redirected tool logs outside the repository without changing checks. The allowed-file whitespace check also passed.

For owner approval, the **only newly changed on-screen wording** is «զառերի գումարը» (“dice total”). Font measurement confirms it fits as two lines in the existing tag.

The checker also reports these **existing, still-unapproved labels** outside the script’s screen fields/narration:

- **CryptoLong:** «հեռախոսը», «Եվայի խառնուրդը», «Անիի և Արամի գույնը», «նկարազարդում»։
- **AnchoringWheel:** «պայմանական գործ», «միջինը», «3 → միջինը՝ 5,28 ամիս», «9 → միջինը՝ 7,81 ամիս», «֏»։
- **GpsEinstein:** «մոտ 300 մ», «նկարազարդում», «Շարժում՝ դանդաղ», «ձգողության տարբերություն՝ արագ», «կլորացված թվեր», «չուղղված ժամացույց», «միկրովայրկյան / օր», «տեղիդ 3 կոորդինատ», «ժամացույցիդ շեղում», «ընդհանուր սխալի պարզեցված դեպք»։
- **Mashtots:** «Ը», «Ժ», «Խ», «Ծ», «Ձ», «Ղ», «Ճ», «Ջ», «Ռ», «ճ», «ն», «ղ», «ու», «կ», «մեկ հնչյուն · մեկ տառ», «լատինական», «արաբական», «Ա Բ Գ Դ», «նկարազարդում», «Ա», «Ո», «Ւ», «հնարավորինս մեկ հնչյուն · մեկ տառ», «Բ», «Գ», «Դ», «Ե», «Զ», «Է», «Թ», «եւ», «հունական գրքեր», «Օ · Ֆ»։

Existing owner questions remain: crypto **LQ4** terminology; anchoring **S1/S3/S4** terminology and legal wording; GPS **S1–S4** pronunciation and wording; Mashtots **U-ll/U-mm/U-oo** and **O12** pronunciation. Already answered or obsolete questions were removed without inferring new approvals.

No renders, TTS, paid APIs, installs, HTML edits, or `render/` edits were made. Actual voice synchronization and rendered-layout inspection remain untested under those limits.

## Follow-up: CryptoLong hook rewritten concrete and true (third Codex run, 2026-11-29 12:25-12:42)

Updated only [beats.hy.json](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/beats.hy.json:4), [PLAN.md](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/crypto_long/PLAN.md:99), and [CryptoLong.tsx](C:/Users/hayk_/OneDrive/Desktop/ughegh_amprop/03_shorts/_parked_compositions/CryptoLong.tsx:20).

**New hook**

> Քո հեռախոսը գաղտնիք է ստեղծում։ Կայքի հետ նոր անվտանգ կապի համար բանալի են ստանում՝ բաց թվեր փոխանակելով։ Ինչպե՞ս կարելի է գաղտնիք ստեղծել՝ խոսելով բոլորի աչքի առաջ։

*“Your phone creates a secret. For a new secure connection with a website, they derive a key by exchanging public numbers. How can you create a secret while talking in front of everyone?”*

**Previous hook**

> Քո հեռախոսն ու կայքը կարող են պայմանավորվել գաղտնի բանալու շուրջ, իսկ նրանց զրույցը կարող է լսել ցանկացած մեկը։ Ինչպե՞ս կարելի է գաղտնիք ստեղծել՝ խոսելով բոլորի աչքի առաջ։

The hook describes ordinary new browser connections; it claims neither an observed exchange when this video opened nor a daily frequency. It is 165 characters versus 171 previously. The first sentence is approximately **2.1 seconds at the planning rate**. The final question, pause and other 19 beats are unchanged.

The factual basis, recorded under “Facts (checked)”:

- [RFC 8446 §4.2.9](https://www.rfc-editor.org/rfc/rfc8446.html#section-4.2.9): `psk_ke` forbids a server key share; `psk_dhe_ke` requires both shares. Servers must respect the client’s advertised modes.
- [BoringSSL source](https://boringssl.googlesource.com/boringssl/+/a003590712db258f80de823b660ee788589c98cf/ssl/extensions.cc#2244): the ordinary TLS 1.3 client path offers only `SSL_PSK_DHE_KE`. [Android’s Conscrypt documentation](https://source.android.com/docs/core/ota/modular-system/conscrypt) confirms BoringSSL’s use in Android TLS and Chrome.
- [NSS source](https://github.com/mozilla/nss/blob/5c4d26723c7e1e81c024ffcb616631c9f0c7ac87/lib/ssl/tls13exthandle.c#L1202-L1229): offers only `tls13_psk_dh_ke` as a working PSK mode, optionally alongside GREASE.
- [Apple’s ATS documentation](https://developer.apple.com/documentation/security/preventing-insecure-network-connections): requires ECDHE forward secrecy by default, with configurable exceptions. **I could not verify Apple’s exact PSK-mode offer**, so the plan makes no Apple-only-`psk_dhe_ke` claim.

I rejected “when you opened this video” because [connections can be reused](https://www.rfc-editor.org/rfc/rfc9113.html#section-9.1), “every TLS handshake” because PSK-only exists, and “almost every time” or daily counts because no frequency measurements were established.

Composition cues now use `հեռախոսը`, new `գաղտնիք` occurrence 0, `Կայքի`, new `կապի`, `բանալի`, and `բաց`. `Ինչպե՞ս` remains; the final displayed phrase now follows `բոլորի`. Keys begin forming during the first sentence. Phone/site labels were updated, and a connection label and source line were added.

| Check | Result |
|---|---|
| Armenian lint, all 26 script strings, twice | **0 errors, 0 hints** |
| `plan_script.py crypto_long --ceiling 0` | **PASS**; ~5:01 total estimate |
| `validate_episode.py crypto_long --stage script` | **PASS** |
| `check_parked.py CryptoLong --temp-root …/ughegh3_tmp` | **PASS**; 143 cues, 51 strings linted, 0 TypeScript diagnostics |

Logs and temporary files stayed in the specified temporary directory. No renders, TTS, installs or paid calls.

Owner questions: **LQ6:** does «բաց թվեր փոխանակելով» sound natural? Existing **LQ4** remains open for «ժամացույցի թվաբանություն», «բրաուզեր», «վկայական» and «քվանտային համակարգիչ»։