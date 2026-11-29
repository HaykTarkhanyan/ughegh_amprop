# Long video: How strangers agree on a secret in public (16:9, paint and clocks) - script and plan

The second long-form video, after the zero-knowledge explainer (DECISIONS #23): the same world of secrets in public,
one step further. Hayk's pick on 2026-11-26 ("Start preping it") from the recommendation to expand `../crypto_paint/`.
The Short stays as it is and links to this video, as the zero-knowledge Short does. Script source: `beats.hy.json`;
`episode.json` sets the 16:9 caption layout. Nothing is voiced until Hayk approves the script (Q17).

## The idea

A phone creates a secret: an ordinary new browser TLS 1.3 connection establishes a key by exchanging public
values. This is a familiar operation, not a measurement of this viewer opening the video. The video explains how,
twice: first with paint (the intuition), then with real numbers on a clock (the actual mechanism, small enough to
follow). Then three honest limits: the method was found earlier in secret, it does not stop someone pretending to be
the other side (hence certificates), and a large quantum computer would break it (hence the new exchanges browsers
already add). The closing line is the one idea: mixing is easy, unmixing is practically impossible.

## Structure

1. **Hook and problem** (beats 1-3): your phone creates a secret for a new secure browser connection, using public values;
   couriers and code books worked for
   centuries; the internet has no couriers.
2. **Paint** (beats 4-10): Ani, Aram, Eva; common yellow, secret red and blue, orange and green cross the line, both
   reach the same brown, Eva cannot unmix. Same story as the Short, with room to breathe.
3. **Clock arithmetic** (beats 11-13): the paint is only an analogy; on a clock 10 + 5 = 3; powers on a 23-hour clock
   jump around with no visible order (5, 2, 10, 4, 20, 8).
4. **The real exchange** (beats 14-15, the showcase): 5 and 23 public, secrets 6 and 15, 8 and 19 sent, both get 2;
   finding Ani's 6 is one sufficient route for Eva, easy for small numbers, practically impossible for properly chosen huge ones.
5. **Three limits** (beats 16-19): GCHQ had it first and kept it secret until 1997; Eva in the middle (why sites
   have certificates); quantum computers (why browsers already add a new exchange).
6. **Close** (beat 20): «Խառնելը՝ հեշտ, բաժանելը՝ գործնականում անհնար» (U4).

## The script (Armenian)

<!-- script:start -->

20 beats, 3,961 characters (4,143 with numbers spelled out): ~279 s of speech, ~5:01 with pauses and the end tail, 18.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Քո հեռախոսը գաղտնիք է ստեղծում։ Կայքի հետ նոր անվտանգ կապի համար բանալի են ստանում՝ բաց թվեր փոխանակելով։ Ինչպե՞ս կարելի է գաղտնիք ստեղծել՝ խոսելով բոլորի աչքի առաջ։ *[pause 1.5 s]*

**2. old_way.** Դարեր շարունակ գաղտնի նամակի համար նախ պետք էր գաղտնի փոխանցել բանալին։ Բանակներն ու բանկերը սուրհանդակներ էին ուղարկում՝ ծածկագրերի գրքերով, և եթե գիրքն ընկնում էր թշնամու ձեռքը, ամեն ինչ սկսվում էր նորից։

**3. internet.** Իսկ համացանցում սուրհանդակ չկա։ Չես կարող ամեն կայքի հետ նախապես հանդիպել։ Բանալին պետք է ստեղծել հենց բաց զրույցում, որտեղ ամեն բառը լսում են։ *[pause 1 s]*

**4. name.** Մաթեմատիկոսները ցույց տվեցին, որ դա հնարավոր է։ Սկզբում բացատրենք ներկերով, հետո՝ իսկական թվերով։

**5. setup.** Անին և Արամն ուզում են ընդհանուր գաղտնի գույն ունենալ։ Եվան տեսնում է ամեն ինչ, ինչ նրանք ուղարկում են իրար։

**6. common.** Նախ բաց պայմանավորվում են ընդհանուր գույնի շուրջ՝ դեղին։ Եվան էլ գիտի։

**7. secrets.** Հետո յուրաքանչյուրն ընտրում է իր գաղտնի գույնը և ոչ մեկին չի ասում՝ Անին կարմիր, Արամը կապույտ։

**8. mix_send.** Ամեն մեկն իր գաղտնի գույնը խառնում է դեղինի հետ և ուղարկում մյուսին։ Անին ուղարկում է նարնջագույն, Արամը՝ կանաչ։ Եվան տեսնում է երկուսն էլ։ *[pause 1.5 s]*

**9. final.** Հիմա ամեն մեկն ստացած խառնուրդին ավելացնում է իր գաղտնի գույնը։ Անին կանաչին ավելացնում է կարմիր, Արամը նարնջագույնին՝ կապույտ։ Եվ երկուսն էլ ստանում են նույն շագանակագույնը՝ դեղին, կարմիր և կապույտ միասին։ *[pause 2.5 s]*

**10. eve.** Իսկ Եվա՞ն։ Նա ունի դեղին, նարնջագույն և կանաչ։ Եթե դրանք խառնի, կստանա ավելի դեղնավուն գույն, որովհետև դեղինն այնտեղ ավելի շատ է։ Նրան պետք է նարնջագույնից հետ հանել կարմիրը, իսկ ներկը խառնելը հեշտ է, բաժանելը՝ համարյա անհնար։ *[pause 1.5 s]*

**11. analogy_limit.** Ներկը, իհարկե, միայն համեմատություն է։ Իսկական փոխանակման մեջ գույների փոխարեն թվեր են, իսկ խառնելու փոխարեն՝ մի հաշվարկ, որն անել հեշտ է, իսկ հետ գնալը՝ շատ դժվար։ Դրա համար պետք է ժամացույցի թվաբանությունը։

**12. clock.** Ժամացույցի վրա 10-ին գումարած 5 ժամը 3-ն է, ոչ թե 15-ը։ Թվերը պտտվում են շրջանով, և մնում է միայն մնացորդը՝ 12-ի բաժանելիս։ Իսկական փոխանակման մեջ ժամացույցի վրա 12 չէ, այլ մի մեծ պարզ թիվ։ *[pause 1.5 s]*

**13. power.** Հիմա վերցնենք 23 ժամ ունեցող ժամացույց և 5 թիվը։ 5-ը բազմապատկում ենք իրենով մի քանի անգամ, այսինքն՝ աստիճան ենք բարձրացնում, և ամեն անգամ մնում ենք ժամացույցի վրա։ Առաջ գնալը հեշտ է։ Իսկ եթե ասեմ միայն վերջնական թիվը, դժվար է գուշակել, թե քանի անգամ ենք բազմապատկել, որովհետև թվերը ժամացույցի վրա ցատկոտում են առանց կարգի։ *[pause 1.5 s]*

**14. toy.** Փորձենք։ Ընդհանուր թվերը 5 և 23 են՝ դեղինի փոխարեն։ Անիի գաղտնիքը 6 է, Արամինը՝ 15։ Անին 5-ը բարձրացնում է 6-րդ աստիճանի 23-ժամանոց ժամացույցի վրա և ստանում 8։ Արամը նույնն անում է 15-ով և ստանում 19։ Նրանք ուղարկում են 8 և 19։ Հիմա Անին 19-ը բարձրացնում է իր 6-րդ աստիճանի, Արամը 8-ը՝ իր 15-րդ աստիճանի, և երկուսն էլ ստանում են 2։ *[pause 3 s]*

**15. backwards.** Եվան տեսնում է 5, 23, 8 և 19։ Գաղտնի 2-ը ստանալու մի ճանապարհն Անիի 6-ը գտնելն է, այսինքն՝ գտնել, թե քանի անգամ է 5-ը բազմապատկվել, որ ստացվի 8։ Փոքր թվերի դեպքում կարելի է փորձել բոլորը։ Բայց իսկական թվերն ունեն հարյուրավոր թվանշաններ, և ճիշտ ընտրված թվերի համար հետ գնալու գործնական արագ եղանակ սովորական համակարգիչներով հայտնի չէ։ Գործնականում դա անհնար է։ *[pause 1.5 s]*

**16. history.** Հետաքրքիրն այն է, որ բաց բանալու գաղափարը բրիտանական գաղտնի ծառայությունում ծնվել էր ավելի վաղ՝ 1970 թվականին, իսկ այս փոխանակումն այնտեղ գտել էին մոտավորապես նույն ժամանակ, ինչ ամերիկացիները։ Բայց այդ ամենը գաղտնի էր մինչև 1997 թվականը։ Գաղափարի հեղինակը՝ Ջեյմս Էլիսը, մահացավ հրապարակումից մեկ ամիս առաջ։

**17. mitm.** Բայց Եվան ունի ավելի պարզ հնարք։ Ներկը բաժանել չի կարողանում, բայց կարող է կանգնել մեջտեղում և Անիի հետ ձևանալ Արամ, իսկ Արամի հետ՝ Անի։ Երկու կողմն էլ կկարծեն, որ գաղտնիք ունեն միմյանց հետ, բայց երկուսն էլ խոսում են Եվայի հետ։ *[pause 1.5 s]*

**18. certificates.** Դրա համար փոխանակումից բացի պետք է համոզվել, թե ում հետ ես խոսում։ Կայքերն ունեն վկայականներ՝ փաստաթղթեր, որոնք թվային ստորագրությամբ հաստատում են վստահելի կազմակերպությունները, և քո բրաուզերը ստուգում է դրանք։

**19. quantum.** Եվ վերջին նախազգուշացումը։ Եթե երբևէ կառուցվի բավական մեծ քվանտային համակարգիչ, այն կկարողանա հետ գնալ այս հաշվարկում։ Դրա համար արդեն ստանդարտացվել է նոր փոխանակում, որը հիմնված է այլ խնդրի վրա, և շատ բրաուզերներ արդեն օգտագործում են հին ու նոր փոխանակումները միասին։

**20. takeaway.** Գաղտնիքը կարելի է ստեղծել բաց զրույցով։ Խառնելը՝ հեշտ, բաժանելը՝ գործնականում անհնար։ *[pause 1.5 s]*

<!-- script:end -->

Armenian lint (2026-11-29, hook follow-up): **0 errors, 0 hints** on two final `--style` runs over all
26 `text`, `screen` and `screen_small` strings. The hook is 165 characters (was 171); its short first sentence
is 31 characters, ~2.1 s at the planning rate, not a measured voice timing. The final question, 1.5 s pause and
other 19 beats are unchanged (compared with the temporary pre-edit copy).

Length: 20 beats, 3,961 characters (4,143 with numbers spelled out): ~279 s of speech, ~5:01 with pauses and the end tail, 18.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

Validation: **PASS**, `tools/validate_episode.py crypto_long --stage script`.
Parked composition: **PASS**, `tools/non_essential/check_parked.py CryptoLong --temp-root <ughegh3_tmp>`;
143 cues resolve, composition lint has 0 errors on 51 strings, `tsc --noEmit` has 0 diagnostics.
The checker's three "new on screen" labels are inherited, untouched labels outside the hook:
«Եվայի խառնուրդը», «Անիի և Արամի գույնը», «նկարազարդում». All added hook strings are in the narration or
the hook's source field. Hook cue changes: `հեռախոսն` -> `հեռախոսը`; new `գաղտնիք` occurrence 0;
`կայքը` -> `Կայքի`; new `կապի`; `բանալու` -> `բանալի`; `լսել` -> `բաց`;
`Ինչպե՞ս` retained; `խոսելով` -> `բոլորի` for the last displayed phrase.
Checks ran from `03_shorts/` through a temporary Python launcher, preserving the tool entry points
and checks while redirecting only `runlog.REPO` to the specified temporary root; bytecode was disabled.
`plan_script.py` used `--ceiling 0`, its documented long-video setting.

## Revision (2026-11-29)

- **Hook follow-up to U16:** restore the concrete phone and secret in a short first sentence; scope the next
  sentence to a new secure connection, retaining the final question verbatim. Check RFC 8446 and browser/phone
  implementations over the network (sources and limits below), add the on-screen source, and retime the phone,
  secret, site, connection, key, observer and final-phrase cues. No claim about this video opening or daily frequency.
- **U15, verified:** Python gives `19**6 % 23 == 8**15 % 23 == 2`. Change the claim that Eva needs
  Ani's 6 to one sufficient route; retain the small-dial demonstration and update its `գտնելն` cue.
- **U16, verified:** RFC 8446 permits PSK-only; RFC 9113 permits connection reuse. Make the hook a possible
  phone/site key agreement, remove the every-handshake claim from the idea/evidence, and scope the visual note.
- **U17, verified:** RFC 5280 defines a signed certificate record; RFC 8446 omits certificates in PSK
  resumption. Replace the certificate/signature equation, remove "every time", update the signature cue and
  scope the visual/evidence to certificate-based authentication.
- Keep the 20 beats, pauses and existing demonstration numbers. Keep open LQ4; the other questions were already
  answered in the Answers section above.

## Facts (checked 2026-11-26)

The folder's supplied fact sheet, `../../_knowledge/short_videos/fact_sources_2026-11-26.md` §E,
covers the GCHQ history, not U15-U17. Those technical findings were independently checked on 2026-11-29
with Python and the primary RFC sources recorded below; no TLS claim is attributed to the historical sheet.

- **Diffie & Hellman 1976**, "New Directions in Cryptography", *IEEE Trans. Information Theory* 22(6): 644-654,
  https://doi.org/10.1109/TIT.1976.1055638 (checked in OpenAlex). Named on the source line only; Merkle's related work
  could join the plan's notes if Hayk wants the "Diffie-Hellman-Merkle" credit.
- **GCHQ first:** James Ellis, "non-secret encryption" (1970; some sources 1969); Clifford Cocks, essentially RSA
  (1973); Malcolm Williamson, a three-pass scheme (1974) and the Diffie-Hellman exchange itself (written up 10 Aug 1976); made public in December 1997 (Cocks's talk on
  18 Dec 1997); Ellis died on 25 Nov 1997. From the `crypto_paint` plan: GCHQ's Williamson biography, Schneier's "The
  Secret Story of Nonsecret Encryption" (1998), the NSA / defense.gov Diffie profile.
- **Toy numbers (computed):** powers of 5 on a 23-hour clock: 5, 2, 10, 4, 20, 8; 5⁶ mod 23 = 8, 5¹⁵ mod 23 = 19,
  19⁶ mod 23 = 2 = 8¹⁵ mod 23. Recomputed on 2026-11-29 in temporary Python with
  `pow(5, 6, 23)`, `pow(5, 15, 23)`, `pow(19, 6, 23)` and `pow(8, 15, 23)`: 8, 19, 2, 2.
  Thus either private exponent suffices; Ani's 6 is not specifically required. Recovering an exponent is one
  possible attack route, not an established necessity (U15). Evidence: `ughegh2_tmp/verify_baseline.py` and
  `ughegh2_tmp/u15_calculation.json`, outside the repository under the task's specified temporary root.
- **Clock arithmetic:** 10 + 5 on a 12-hour clock = 3 (15 = 12 + 3). Real exchanges use a large prime and, more often
  today, elliptic curves; the voice says "a large prime number", true of classic Diffie-Hellman, and the visual stays
  with numbers (elliptic curves are not mentioned: one mechanism is enough).
- **"Practically impossible":** for properly chosen large parameters there is no known practical fast classical method
  (Codex X44; RFC 9325, https://www.rfc-editor.org/info/rfc9325/, specifies minimum sizes); the voice says "with
  ordinary computers" and the next beat explains the quantum exception. Wording «գործնականում անհնար»: Hayk, U4.
- **Hook claim and scope (U16 follow-up, checked 2026-11-29):** a phone and site establish a secret key for an
  ordinary new secure browser connection using public key-exchange values. This describes routine browser
  behaviour, not all TLS implementations, a measured event on this viewer's phone, or a frequency estimate.
  [RFC 8446 §§2, 4.2.8, 4.2.9](https://www.rfc-editor.org/rfc/rfc8446.html#section-4.2.9) permits (EC)DHE,
  PSK-only and PSK with (EC)DHE. `psk_key_exchange_modes` constrains the server to the client's advertised modes:
  `psk_ke` forbids a server `key_share`; `psk_dhe_ke` requires both shares, including on resumption.
  [BoringSSL `ssl/extensions.cc`, `ext_psk_key_exchange_modes_add_clienthello`](https://boringssl.googlesource.com/boringssl/+/a003590712db258f80de823b660ee788589c98cf/ssl/extensions.cc#2244)
  advertises only `SSL_PSK_DHE_KE` in the ordinary TLS 1.3 path; its server parser accepts only that PSK mode.
  [Android's official Conscrypt documentation](https://source.android.com/docs/core/ota/modular-system/conscrypt)
  identifies BoringSSL as its TLS library and as used by Chrome. This grounds the phone example in deployed stacks.
  [NSS `lib/ssl/tls13exthandle.c`, `tls13_ClientSendPskModesXtn`](https://github.com/mozilla/nss/blob/5c4d26723c7e1e81c024ffcb616631c9f0c7ac87/lib/ssl/tls13exthandle.c#L1202-L1229)
  likewise advertises only `tls13_psk_dh_ke` as a working mode; optional GREASE adds a dummy value, not `psk_ke`.
  [Apple's ATS requirements](https://developer.apple.com/documentation/security/preventing-insecure-network-connections)
  require ECDHE forward secrecy by default, but allow exceptions. This does **not** establish Apple's exact TLS 1.3
  PSK-mode offer; no Apple-only-`psk_dhe_ke` claim is made. These are implementation/default checks, not a census
  of browser versions or connections. Public values mean the key-establishment exchange, not decrypted site content
  or an entirely plaintext TLS handshake. The later quantum beat still covers hybrid exchanges.
  HTTP/2 connections can be reused, so a new video request need not create a connection:
  [RFC 9113 §9.1](https://www.rfc-editor.org/rfc/rfc9113.html#section-9.1).
  Rejected: "when you opened this video" (connection reuse); "every TLS handshake" (PSK-only is allowed);
  "almost every time" and daily counts (no measurements). The short present-tense opening states the ordinary
  operation, not that an exchange is happening at this exact moment. Source snapshots and the original hook are
  saved outside the repository in the task's `ughegh3_tmp` directory.
- **Man in the middle and certificates (U17):** an X.509 certificate is a signed record containing subject,
  issuer, public key and validity information; its signature is a field, not the certificate itself.
  [RFC 5280 §§4.1, 4.1.1.3](https://www.rfc-editor.org/rfc/rfc5280.html#section-4.1).
  Certificate-based TLS authentication validates a chain to a trust anchor. PSK resumption sends neither
  Certificate nor CertificateVerify, so the voice no longer says "every time"; the scene shows certificate-based
  authentication. [RFC 8446 §§2.2, 4.4.2](https://www.rfc-editor.org/rfc/rfc8446.html#section-2.2),
  [RFC 5280 §6](https://www.rfc-editor.org/rfc/rfc5280.html#section-6).
- **Quantum:** Shor's algorithm (1994) solves the underlying problem efficiently on a large enough quantum computer.
  NIST published ML-KEM (derived from Kyber) as FIPS 203 on 13 August 2024
  (https://csrc.nist.gov/pubs/fips/203/final). Chrome moved from a pre-standard Kyber hybrid to the hybrid
  X25519MLKEM768 in Chrome 131, late 2024 (https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html);
  a vendor guide says Edge and Firefox also negotiate it by default. The voice says «շատ բրաուզերներ ... հին ու նոր
  ... միասին» (hybrid). **Re-check the current browser defaults before publishing**: nothing official for 2026 was found.

## Evidence record

| Beat | Claim (as voiced) | Source | Kind | Checked |
|---|---|---|---|---|
| hook | your phone creates a secret for an ordinary new secure browser connection using public exchange values | RFC 8446 §§2, 4.2.8-4.2.9; BoringSSL and NSS functions, Android Conscrypt and Apple ATS links above; RFC 9113 §9.1 | protocol and implementation/default behaviour | checked over the network 2026-11-29; no observed opening event, universal TLS claim or frequency estimate; Apple's PSK-mode offer unverified |
| old_way | couriers and code books; a captured book meant starting again | general history of cryptography | story | general knowledge, no source recorded |
| name | mathematicians showed it is possible | Diffie & Hellman 1976, https://doi.org/10.1109/TIT.1976.1055638 | data | DOI checked in OpenAlex |
| final, eve | same brown on both sides; Eva gets a yellower mix | paint analogy | analogy | labelled as an analogy in beat 11 |
| clock | 10 + 5 = 3 on a 12-hour clock | calculation | calculation | checked |
| power, toy | 5, 2, 10, 4, 20, 8; 8, 19 sent; both get 2 | calculation | calculation | checked with Python `pow` |
| backwards | finding Ani's 6 is one sufficient route; no known practical fast reversal with ordinary computers for properly chosen numbers | temporary Python `pow` calculation above; RFC 9325 | calculation / data | U15 recomputed 2026-11-29; Aram's 15 also suffices; retains Codex X44 qualifier |
| history | three GCHQ mathematicians, early 1970s, secret until 1997; Ellis died a month before | Schneier 1998; GCHQ biography (URLs not recorded) | data (historical) | secondary; record the URLs |
| certificates | certificates are digitally signed records that the browser checks | [RFC 5280 §4.1](https://www.rfc-editor.org/rfc/rfc5280.html#section-4.1); [RFC 8446 §2.2](https://www.rfc-editor.org/rfc/rfc8446.html#section-2.2) | data | checked 2026-11-29; certificate-based authentication scene, no every-time claim |
| quantum | a large quantum computer could reverse it; a new exchange is standardised; many browsers use old and new together | Shor 1994; NIST FIPS 203 (2024); Google security blog (Chrome 131) | data | FIPS 203 and the Chrome change checked by web search; current defaults to re-check |

## Visuals (16:9)

- **Hook** (beat 1): public-exchange cards and the phone are visible immediately; matching keys begin forming
  on the first «գաղտնիք» and complete on «բանալի». The server label follows «Կայքի», the connection label
  «կապի», and the observer eyes «բաց». Keep the question; reveal its last phrase on «բոլորի». Source line:
  `TLS 1.3 · RFC 8446 §4.2.9 · BoringSSL / NSS`. No simulated page opening or daily counter.
- **Paint** (beats 5-10): reuse the Short's paint design at 16:9: two workbenches, Eva on a raised stand in the
  middle, cans crossing an open line; swirling mixes; the showcase is the two browns settling to the same colour.
- **Clock** (beats 11-13): a clean dial; the 12-hour example, then a 23-hour dial with the jump trail of 5's powers.
  New component: `ClockDial` (hand animation, trail, remainder circle).
- **The real exchange** (beat 14, the showcase): the paint layout returns with numbers in the same places and colours
  (yellow = 5 and 23, red / blue = 6 / 15, orange / green = 8 / 19, brown = 2), each step on a small dial, so the
  viewer sees the paint and the numbers are the same story.
- **Backwards** (beat 15): Eva trying powers on the small dial as one sufficient route, then the huge number
  scrolling; the two arrows. Keep 6, 8 and 2; the numbers still match the narration.
- **History** (beat 16): a classified folder, three dated cards, a calendar to 1997. No photos needed (portraits of
  Ellis / Cocks / Williamson only if a free Commons file exists: to check).
- **Man in the middle and certificates** (beats 17-18): Eva swapping cans; a certificate record with a digital
  signature and trusted seal; the browser rejecting the fake during certificate-based authentication. The scene
  does not depict PSK resumption or assert that certificate validation precedes the key exchange.
- **Quantum** (beat 19): the backward arrow turning solid; a lattice-pattern lock joining the first lock.
- **Reused from the zero-knowledge video:** backdrop, labels, check marks, the landscape caption profile, the timeline
  loader and the cue checks (`render/src/zk/timeline.ts`).

## Answers (Hayk, 2026-11-26)

- **LQ1:** Sadaltager TTS narrates (not Hayk). Voicing waits for the script approval (Q17); about $0.07 for the
  whole script.
- **LQ2:** keep all three limits (history, man in the middle, quantum).
- **LQ3:** `crypto_paint` stays as the Short and links to this video.
- **LQ5:** published later, not straight after the zero-knowledge video.
- Open: LQ4 (terms).

## Questions for Hayk

- **LQ4, terms:** «ժամացույցի թվաբանություն» for modular arithmetic, «բրաուզեր» (or «դիտարկիչ»), «վկայական»,
  «քվանտային համակարգիչ»: natural in your mouth?
- **LQ6, hook wording:** does «բաց թվեր փոխանակելով» sound natural for exchanging public key-exchange values?
  The style glossary has no matching cryptographic term; this is new plain-language wording, not a recorded
  owner-approved term. It preserves the public/secret puzzle without saying the site's content is readable.

## Source check (2026-11-27, `../../_knowledge/short_videos/fact_sources_2026-11-26.md`)

- **GCHQ (partly supported, fixed):** Ellis January 1970 (the idea), Cocks 20 November 1973, disclosure December 1997,
  Ellis died 25 November 1997: all check out. Williamson's 1974 paper was a different three-pass scheme; the actual
  Diffie-Hellman exchange came later at GCHQ (written up 10 August 1976, per Ellis's own history), about when the
  Americans published it. The history beat now says the idea came earlier and the exchange about the same time.
  Schneier's essay gives a wrong 1960 for Ellis; do not use it for that date.
