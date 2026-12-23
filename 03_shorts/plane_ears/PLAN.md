# Short: Why your ears block on a plane - script and plan

Draft for Hayk's review, 2026-12-19 (Hayk: "why are ears feel getting clothed when were in airplane", and an
experiment with three.js for the animations). Script source: `beats.hy.json`. Facts: `FACTS.md`. Picture: three.js in
Remotion (`render/src/three/`, DECISIONS #71), not Manim. The `visual` field of every beat is the storyboard.

Status: script written, scene built, **narration not recorded** (no TTS key in this session). The draft render runs on
a planned timeline (`tools/plan_timeline.py`) with a silent track; `build_timeline.py` + `sync_short.py` replace it
once the voice exists.

Overlap check: `noise_cancelling` also opens in a plane, but explains sound waves and anti-noise. This Short is about
air pressure on the eardrum and never mentions sound waves.

## The idea in one paragraph

Nothing gets into your ears on a plane; the air does it. Behind the eardrum is a small air pocket, the middle ear,
linked to the throat by a thin tube that opens when you swallow or yawn. The cabin air thins in flight, as in the
mountains (about Sevan's height in new planes, up to 2,400 m in others). Going up, the air inside pushes the drum out
and slips out through the tube easily. The extension: going down, the outside air pushes the drum in, and the tube
works like a valve that lets air out easily but in only with difficulty, so landings hurt more than takeoffs, and the
longer you wait the harder the tube opens. So swallow, yawn, chew, or blow gently with the nose pinched, early in the
descent. The local anchor: the drive from Yerevan up to Sevan climbs about 900 m and can do the same.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,622 characters (1,669 with numbers spelled out): ~113 s of speech, ~1:56 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ինքնաթիռում ականջներդ փակվում են, թեև ոչինչ չի մտել դրանց մեջ։ Մեղավորն օդն է՝ քո գլխի ներսում։

**2. pocket.** Թմբկաթաղանթի ետևում փոքրիկ խոռոչ կա՝ միջին ականջը։ Այն լի է օդով և դրսի հետ կապված է միայն մի նեղ խողովակով, որը գնում է դեպի կոկորդ։ Այդ խողովակը սովորաբար փակ է և բացվում է, երբ կուլ ես տալիս կամ հորանջում։

**3. cabin.** Թռիչքի ժամանակ սրահի օդը նոսրանում է, ինչպես լեռներում։ Որոշ ինքնաթիռներում, օրինակ՝ Բոինգ 787-ում, մոտավորապես Սևանի բարձրության չափ, մյուսներում կարող է ավելի լինել՝ մինչև մոտ 2400 մետր։

**4. climb.** Երբ ինքնաթիռը բարձրանում է, դրսի օդը թուլանում է, իսկ միջին ականջի օդը մնում է նույնը ու թմբկաթաղանթը դուրս է հրում։ Նույն պատճառով է թռիչքի ժամանակ չիպսի փակ տոպրակն ուռչում։ Ավելորդ օդը հեշտությամբ դուրս է գալիս խողովակով, և ականջդ բացվում է։

**5. descent.** Վայրէջքի ժամանակ ամեն ինչ հակառակն է։ Դրսի օդը նորից խտանում է և թմբկաթաղանթը ներս է սեղմում։ Այդպես է ճմռթվում օդում փակած դատարկ պլաստիկ շիշը։ Իսկ խողովակն աշխատում է փականի պես՝ օդը հեշտ դուրս է թողնում, բայց ներս՝ դժվարությամբ։ Դրա համար էլ ականջներն ավելի հաճախ ցավում են իջնելիս, քան բարձրանալիս։

**6. early.** Իսկ եթե սպասե՞ս։ Որքան մեծանում է ճնշումների տարբերությունը, այնքան խողովակն ավելի ամուր է սեղմվում, և մի պահից կուլ տալն էլ չի օգնում։ Դրա համար օգնել պետք է վաղ՝ հենց իջնելու սկզբից։

**7. fix.** Կուլ տուր, հորանջիր, ծամոն ծամիր։ Կամ քիթդ բռնիր, բերանդ փակիր ու շատ մեղմ, կարճ փչիր։ Եթե չի ստացվում, ուժ մի՛ տուր։ Ուժեղ կամ չանցնող ցավի կամ լսողության անկման դեպքում դիմիր բժշկի։ Իսկ փոքրիկներին վայրէջքի ժամանակ շիշ կամ ծծակ տվեք։

**8. takeaway.** Նույնը կարող ես զգալ նաև առանց ինքնաթիռի՝ Երևանից Սևան գնալիս դու մոտ 900 մետր ես բարձրանում։ Քո գլխում փոքրիկ ճնշաչափ կա, և այն քեզ հիշեցնում է, որ օդն էլ կշիռ ունի։

<!-- script:end -->

Armenian lint: run on 2026-12-20, 0 errors. Also checked by hand for `-ն` before a
vowel, Armenian punctuation (« », ։, ՝, ՞ on the stressed vowel), digits for numbers and no Latin in the voice.

## Animation plan (v3, 3D studio, 2026-12-23)

Redrawn in the new 3D style (Aik, 23 Dec; DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v2. Scene:
`render/src/three/PlaneEars3D.tsx`, composition `PlaneEars3D`. New shared parts: `parts/ear.tsx` (the ear cut open), `parts/plane.tsx` (airliner, cabin, air as dots).

Blue = the air outside, orange = the air behind the drum, red = pain. One function of time (`pressures`) drives the dots, the drum, the three little bones, the arrow
and the tube, so they cannot contradict each other. The number of dots is exaggerated (1 on the ground, 0.62 in flight; really about 0.8), the heights are true.

- **hook**: a passenger holds an ear; no plug in it (crossed out); into the ear: the air behind the drum glows.
- **pocket**: drum, middle ear, the tube to the throat; it opens on a swallow and on a yawn (the face beside it does both).
- **cabin**: the dots in the cabin get fewer; a slice of the plane with the passenger rises beside a mountain with a ruler: Sevan (1900 m), Boeing 787 about 1800 m,
  others up to about 2400 m.
- **climb**: the plane climbs before Ararat; the drum bends out; a bag of chips swells on the tray; the extra air leaves through the tube, the drum springs back.
- **descent**: the other way round; a bottle crumples on the tray; out through the tube is easy, against air from the throat it squeezes shut; the flight as a line: fine on
  the way up, sore on the way down.
- **early**: the difference grows, swallowing does not help any more (crossed out); the plane goes back to the start of the descent, a flag `վաղ`.
- **fix**: water, a yawn, gum with a bubble, a pinched nose with a gentle blow (and what it does inside); red cheeks, `ուժ մի՛ տուր`; a doctor with an otoscope; a baby
  with a bottle, then a dummy.
- **takeaway**: the drive from Yerevan to Sevan, `+ մոտ 900 մ`; a pressure gauge in the head; the column of air that stands on it.
