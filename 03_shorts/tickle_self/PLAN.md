# Short: why you can't (quite) tickle yourself - script and plan

Written 2026-12-20 for Hayk's review (plan_board W6). Script source: `beats.hy.json`. No voice yet (no Gemini key in
the session that wrote it): the draft is silent with captions on a planned timeline. Facts and sources: `FACTS.md`.

## The idea in one paragraph

Tickling yourself hardly works, though a friend's same move makes you squirm. The reason is prediction: when the brain
orders a movement, a copy of the order goes to an inner predictor that works out what you will feel, and a touch that
arrives exactly as predicted is turned down. A friend's touch has no prediction, so it arrives at full strength (a
scan shows the touch area more active). The clever proof is the 1999 robot study: your own movement, repeated by a
robot with foam on your palm, tickles weakly; add a hidden delay (100, 200, 300 ms) or tilt the foam's path (30, 60,
90 degrees) and it tickles more, at 200 ms or 90 degrees about like a stranger's touch, though only 2 of 16 noticed
the delay. The one extension: the same prediction makes your own press feel weaker, so in a finger-pressing study
pairs who tried to give back the same force escalated by about 38% a turn, each honestly thinking they matched.
Close: the brain is a step ahead of your fingers, and tickling likes surprises.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,934 characters (2,018 with numbers spelled out): ~136 s of speech, ~2:18 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ինքդ քեզ խուտուտ տալը գրեթե չի ստացվում։ Երբ ընկերդ է խուտուտ տալիս, ծիծաղից կծկվում ես, իսկ նույն շարժումն ինքդ անելիս՝ հազիվ ես զգում։ Ինչո՞ւ։

**2. predict.** Պատճառը կանխատեսումն է։ Երբ ուղեղդ ձեռքիդ շարժվելու հրաման է տալիս, նույն հրամանի պատճենը գնում է ներքին «կանխատեսողի» մոտ։ Նա նախապես հաշվում է, թե ինչ ես զգալու։ Եվ երբ հպումը գալիս է ճիշտ այնպես, ինչպես սպասվում էր, ուղեղն այդ զգացողությունը թուլացնում է։

**3. friend.** Ընկերոջդ մատները դու չես շարժում, ու կանխատեսում չկա։ Հպումը գալիս է անսպասելի՝ ամբողջ ուժով։ Մի հետազոտությունում ուղեղի սկանավորումը ցույց տվեց, որ դրսից եկած հպումից ուղեղի հպում զգացող մասն ավելի ակտիվ է, քան նույն հպումից, երբ մարդն ինքն է այն անում։

**4. robot.** Բայց ամենախորամանկ հետազոտությունը ռոբոտներով էր։ Մարդը ձախ ձեռքով բռնակ էր շարժում, իսկ երկրորդ ռոբոտը կրկնում էր այդ շարժումը՝ փափուկ սպունգով շոյելով նրա աջ ափը։ Շարժումը մարդունն էր, ուղեղը կանխատեսում էր այն, ու խուտուտը թույլ էր։

**5. delay.** Հետո ռոբոտների միջև աննկատ ուշացում ավելացրին՝ 100, 200 կամ 300 միլիվայրկյան։ Մինչև 200-ը ինչքան մեծ էր ուշացումը, այնքան ավելի էր խուտուտ տալիս։ 200 և 300 միլիվայրկյանի դեպքում սեփական շարժումը գնահատվեց մոտավորապես ինչպես օտարի հպումը։ Իսկ 16 մասնակիցներից ուշացումը նկատել էր միայն 2-ը։

**6. rotate.** Նույնն արեցին ուղղության հետ։ Մարդը ձեռքը շարժում էր ձախ ու աջ, իսկ սպունգը շարժվում էր թեք՝ 30, 60 կամ 90 աստիճանով։ Որքան մեծ էր թեքությունը, այնքան ավելի էր խուտուտ տալիս։ Կանխատեսողը սպասում է ճիշտ այն, ինչ ինքն է պատվիրել, և ամեն շեղում նրա համար անակնկալ է։

**7. fights.** Այս կանխատեսողը կարող է բացատրել նաև, թե ինչու են կռիվները հաճախ սրվում։ Մի հետազոտությունում զույգերը հերթով սեղմում էին իրար մատը, և խնդիրը մեկն էր՝ վերադարձնել ճիշտ այնքան ուժ, որքան հենց նոր զգացել էին։ Բայց ամեն հերթին ուժը միջինում մոտ 38%-ով մեծանում էր։ Քո սեղմումը քեզ ավելի թույլ է թվում, քան իրականում է, դրա համար էլ ավելի ուժեղ ես սեղմում։ Ու երկուսն էլ անկեղծորեն կարծում են, որ նույնն են վերադարձնում։

**8. takeaway.** Ուղեղդ միշտ մի քայլ առաջ է քո մատներից։ Իսկ խուտուտը սիրում է անակնկալներ։

<!-- script:end -->

## Picture

All-Manim scene (`03_shorts/manim/scenes/tickle_self.py`, `ALL_MANIM = True`), paper look on the `warm` preset.
One meaning per colour: teal = your own command and the prediction; pink = the felt touch and the tickle; yellow =
the highlighter (title, rings) and the foam. A pink tickle gauge (no numbers, «սխեմա») comes back in every beat as
the one thing to watch: low for your own touch, high for a friend's, climbing with the delay and the tilt.

Hayk's layout asks (2026-12-20): the picture stays inside x 70-930 (centre line x 505) for the platforms' sidebar on
the right; every source is the repo's `src_pill` card; captions sit 60 px lower in this scene only
(`overlay.CAP_TOP = 1270`; shared default 1210, as in PRs 2-4).

## Choices made without Hayk

- Folder name `tickle_self` (plan_board W6 had none).
- Hook: «գրեթե չի ստացվում», not "you cannot" (TOPIC_PLAN.md and the fact sheet).
- The extension is the force-escalation study (Shergill et al., 2003), not the schizophrenia finding: it uses the
  same idea, is everyday ("he hit harder!") and needs no clinical wording. The cerebellum is not named (its role is
  a suggestion in the review).
- No local anchor: the fact sheet found none, and a forced one would not serve the idea.
- The study's hand movement is drawn left and right (the paper says only "sinusoidal").
- The drawn back-and-forth runs at 1 Hz, not the study's 2 Hz, so a 100-300 ms gap reads on screen; the delays
  themselves are the study's.
- The tickle gauge levels are schematic (tagged «սխեմա»): they follow the direction of the results (rise to 200 ms,
  200 and 300 ms near the external touch, rise with the tilt), not the rating values.
- The brain-scan result is drawn as two side-view brains with a touch strip that lights up strong and faint, also
  tagged «սխեմա»; it is not the scan.
- The fights bars grow ×1.38 per turn, a schematic of "about 38% per turn"; the study averaged over six pairs.

## Open questions

- NT1: Is the fights beat worth its ~25 s, or should the Short end after the tilt (about 1:30)?
- NT2: The closing line «խուտուտը սիրում է անակնկալներ» is our own playful wording. Keep it?
- NT3: Voice: Gemini TTS (about $0.03) or Hayk's own recording.
- NT4: The Armenian lint (armenian-style-guide) is not installed on the cloud machine; please run it before the voice.

## Animation plan (v3, 3D studio, 2026-12-23)

Aik, 23 Dec: more Shorts in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v2. Scene:
`render/src/three/Tickle.tsx`, composition `TickleSelf3D`.

Teal = what one does oneself (and what is expected), purple = somebody else, pink = the feeling. The head is a doll's house: the brain and a fortune-teller (the predictor) on the
upper floor, the hands below.

- **hook**: bored by the own hand, laughing under a friend's. **predictor**: a copy of the command goes to the fortune-teller, the forecast hand covers the real one, the feeling fades; with a friend's hand there is no letter.
- **scanner**, **robots**: Blakemore's two experiments, a person between two robots with a sponge; a snail stands for the delay (100, 200, 300 ms), then the turned direction; columns (`սխեմա`); 2 of 16 noticed.
- **fights**: two brothers, a finger press that grows by about 38% each turn; one's own press feels weaker; two halos.
- **takeaway**: the brain runs a step ahead of the hand; tickling likes surprises.
