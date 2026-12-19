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

8 beats, 1,385 characters (1,413 with numbers spelled out): ~96 s of speech, ~1:39 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ինքնաթիռում ականջներդ փակվում են, թեև ոչինչ չի մտել դրանց մեջ։ Մեղավորն օդն է՝ քո գլխի ներսում։

**2. pocket.** Թմբկաթաղանթի ետևում փոքրիկ խոռոչ կա՝ միջին ականջը։ Այն լի է օդով և դրսի հետ կապված է միայն մի նեղ խողովակով, որը գնում է դեպի կոկորդ։ Այդ խողովակը սովորաբար փակ է և բացվում է, երբ կուլ ես տալիս կամ հորանջում։

**3. cabin.** Թռիչքի ժամանակ սրահի օդը նոսրանում է, ինչպես լեռներում։ Նոր ինքնաթիռներում՝ մոտավորապես Սևանի բարձրության չափ, մյուսներում՝ ավելի, մինչև 2400 մետր։

**4. climb.** Երբ ինքնաթիռը բարձրանում է, դրսի օդը թուլանում է, իսկ միջին ականջի օդը մնում է նույնը ու թմբկաթաղանթը դուրս է հրում։ Ավելորդ օդը հեշտությամբ դուրս է գալիս խողովակով, և ականջդ բացվում է։

**5. descent.** Վայրէջքի ժամանակ ամեն ինչ հակառակն է։ Դրսի օդը նորից խտանում է և թմբկաթաղանթը ներս է սեղմում։ Իսկ խողովակն աշխատում է փականի պես՝ օդը հեշտ դուրս է թողնում, բայց ներս՝ դժվարությամբ։ Դրա համար էլ ականջներն ավելի հաճախ ցավում են իջնելիս, քան բարձրանալիս։

**6. early.** Իսկ եթե սպասե՞ս։ Որքան մեծանում է ճնշումների տարբերությունը, այնքան խողովակն ավելի ամուր է սեղմվում, և մի պահից կուլ տալն էլ չի օգնում։ Դրա համար օգնել պետք է վաղ՝ հենց իջնելու սկզբից։

**7. fix.** Կուլ տուր, հորանջիր, ծամոն ծամիր։ Կամ քիթդ բռնիր, բերանդ փակիր և զգույշ փչիր, մինչև ականջդ բացվի։ Իսկ փոքրիկներին վայրէջքի ժամանակ շիշ կամ ծծակ տվեք։

**8. takeaway.** Նույնը կարող ես զգալ նաև առանց ինքնաթիռի՝ Երևանից Սևան գնալիս դու մոտ 900 մետր ես բարձրանում։ Քո գլխում փոքրիկ ճնշաչափ կա, և այն քեզ հիշեցնում է, որ օդն էլ կշիռ ունի։

<!-- script:end -->

Armenian lint: not run in this session (the lint script lives on Hayk's laptop). Checked by hand for `-ն` before a
vowel, Armenian punctuation (« », ։, ՝, ՞ on the stressed vowel), digits for numbers and no Latin in the voice.

## Animation plan (three.js)

One scene, `render/src/three/PlaneEars.tsx`:

- **hook**: a stylised plane (fuselage capsule, wings) descends past the camera; then a cutaway of the ear: canal,
  pink drum disc, middle-ear pocket, teal tube to the throat. Frame 0 is the thumbnail: title over the cutaway.
- **pocket**: air dots inside and outside the drum; the tube opens briefly on a swallow pulse.
- **cabin**: an altitude scale (Zvartnots 865 m, Sevan 1900 m, cabin band 1800-2400 m); outside dots thin out.
- **climb**: the drum bulges outward, the tube flaps open, dots leave, the drum flattens.
- **descent**: outside dots crowd, the drum bows inward, the valve flap stays shut, red tint.
- **early**: a pressure-difference bar fills; the swallow pulse works early and fails late.
- **fix**: icons for swallow, yawn, gum, pinched nose; each opens the tube and the drum flattens.
- **takeaway**: the altitude scale again with a road from Yerevan to Sevan; end card.
