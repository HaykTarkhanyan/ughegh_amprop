# Four looks for the channel, the same nine seconds in each

The same opening of the first film (`03_shorts/one_centimetre/`), the same voice, the same walk and the same sounds, so that only the look differs. Made by code (Remotion, three.js, SVG), no image or video models. Films: `samples/*.mp4` (not in git, made again by `render.sh`); frames of all four: `looks.jpg`.

| | Look | Composition | In one sentence | Good for | Weak for | Work for each new film |
|---|---|---|---|---|---|---|
| **A** | **Սեղան**, the kitchen table | `EsTable` | Everyday things play the parts at their real size: a match walks along a ruler with a matchbox on shirt buttons, and effort sets its head on fire | anything that fits on a table; size, force, energy, heat | faces, feelings, the inside of things | little: the set is there, new things are small shapes |
| **B** | **Ռենտգեն**, the airport scanner | `EsScan` | One sees through everything: orange is living or plastic, green is glass, blue is metal; the red line is the way of the load | what is inside: kettles, locks, bodies, machines | things without an inside: paper, milk, light | the most: every object needs its inside |
| **C** | **Կտրոն**, paper cuttings | `EsCollage` | Real photographs cut out and moved by hand; the man wears E.-J. Marey's motion-capture suit of 1883; words are things that fall and fly | wit, people, places, history of things | exact pictures, close-ups, anything we have no photograph of | much: photographs have to be found and cut by hand |
| **D** | **Տպագիր**, two inks | `EsPrint` | A science magazine of the seventies: two inks, dots, plain shapes; when it gets heavy the whole page changes its ink | clear steps, big type, sound off | depth, material, surprise; the look one has seen most often | little |

How each would show three other topics of the brief:

| | Spaghetti (T3) | The whistling kettle (T12) | The wet T-shirt (T5) |
|---|---|---|---|
| A | a real stick on the ruler, two matches bend it | a thimble over a candle end, steam as thread | a rag doll's shirt under a lamp, a pipette |
| B | a dark line with the wave of bending running through it | the best of all: water, steam and the two holes at once | nothing to see |
| C | a hand of 1900 and a bundle of spaghetti | a brass kettle, letters coming out as steam | a washing line, half of the shirts in colour |
| D | three posters, one for each break | a cut through the whistle, arrows | the page itself gets wet and darker |

What I changed after looking at my own frames: A: the ruler stood on its head, the flame vanished on white paper, the clip did not reach the hand, threads at the joints. B: the spine was in pieces, the skull too small, the floor an empty page
(now rollers), the scale of a centimetre ran out of the picture; the suitcase stood on the floor while the question about the gap was asked (now it is lifted once more, in A too). C: the man's own head is under a black hood and looked like a hangman, so he borrows the head of a skater of 1910; a yellow sun became green, because yellow is the other channel's
colour; the falling word covered his face. D: an aeroplane flew through his hat, his far arm was missing on the red page, the big wheel was cut off.

## Commands

    python 04_everyday_science/styles/make_cutouts.py      # the paper pieces of C out of photos/, ~6 s
    python 04_everyday_science/styles/make_bed.py          # rolling, steps and the thud, ~1 s
    bash 04_everyday_science/styles/look.sh EsTable 0 2.9 4.5 8.2     # single frames, ~15 s and the queue
    bash 04_everyday_science/styles/render.sh EsTable                 # the sample as a film, 648 x 1152, 1 to 2 min and the queue

Both renders go through `03_shorts/manim/lock.py`. Code: `03_shorts/render/src/everyday/` (`common.tsx` has the walk, the timing and the voice). The entry `src/one_everyday_science.tsx` is written by the scripts and not in git.

## Where things come from

| What | From |
|---|---|
| The man of C: Marey's black suit with white lines on the limbs, 1883 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mann_tr%C3%A4gt_f%C3%BCr_ein_Experiment_einen_schwarzen_Anzug,_der_wei%C3%9Fe_Linien_entlang_der_Glieder_hat_1883.jpg) |
| His head, and the wheels: "Roller skates, 1910" | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Roller_skates,_1910.jpg) |
| The suitcase: "Belber Suitcase", Sandrine Z, CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Belber_Suitcase.jpg) |
| Fonts: A Braind Yerevan, B Hack, C TT2020 (the Armenian part of it) and the others for the cut-out letters, D Shirak | [fonter.am](https://fonter.am/en/fonts) |
| Voice | Gemini, Sadaltager; two other voices as samples, Autonoe and Achird |
