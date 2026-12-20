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

## Animation plan (three.js)

One scene, `render/src/three/PlaneEars.tsx`. Reworked after Hayk's visual review (2026-12-20): the ear fills the top
three quarters of the picture, the bars and pills live in the band under it, nothing important in the right sidebar
zone, hard cuts land on the beat's first frame.

- **hook**: a stylised plane descends; cut to a cutaway of the ear: canal, drum, middle-ear pocket, soft teal tube to
  the throat, squeezed shut (no hinged flap: a real tube has none). The drum is pressed in (red); `օդ` on the pocket.
- **pocket**: air dots inside and outside the drum; the parts get names; the tube opens on «կուլ» and «հորանջում».
- **cabin**: the plane climbs on the right; on the left an altitude scale (Zvartnots 865 m, Sevan 1900 m, the cabin
  band up to 2400 m) with a dot rising.
- **climb**: back to the ear. Two bars under it, `դրսում` and `ականջում` (air pressure); the outside bar shrinks, the
  drum bulges out (`թմբկաթաղանթը դուրս`); on «չիպսի» a sealed chips bag puffs up beside the bars; on «Ավելորդ» the tube
  opens, dots leave, the bars match, the drum flattens.
- **descent**: the outside bar grows back, the drum bows in (red, `թմբկաթաղանթը ներս`); on «շիշը» a capped bottle
  crumples as the outside bar grows; the tube stays squeezed shut (`սեղմված է`).
- **early**: the descent starts over: the pressure-difference bar and the drum grow together, the tube stays shut; on
  «վաղ» both go back to the start of the descent, marked `վաղ`.
- **fix**: four pills (swallow, yawn, gum, pinched nose) in the band under the ear; early in the
  descent, while the difference is small, each opens the tube and the pocket fills.
- **takeaway**: the ear shrinks away; the altitude scale comes back in the middle with a road from Yerevan to Sevan;
  end card.

Layout: `kit3.tsx` (title y 190, source card y 300, picture y 420-1280, captions from y 1300, key items left of x 940).
