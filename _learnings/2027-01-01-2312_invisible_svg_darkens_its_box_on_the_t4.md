# Shapes with opacity 0 over a WebGL picture leave dark rectangles on Colab's T4

**Symptom** Drafts 2 and 3 of stone_symphony (rendered on Colab's T4) had hard-edged dark rectangles, about 84 x 75 pixels, in the upper part of the picture. They stood still while the rock under them moved. The same frames on the laptop's Iris Xe had none.

**Cause** Eight arrows were in the page from the start of the beat inside `<g opacity={pull}>` with `pull` = 0, and became visible four seconds later. The rectangles were there exactly in those four seconds (20 to 24 s), began at the arrows' upper edge and went away when the arrows faded in. Test: the same piece of 504 frames rendered again on a T4 with one change, the arrows only drawn when `pull > 0.001`: no rectangles. Why the browser does it on that chip is not known.

**Disproven** Rounding in the noise of the shader (the first explanation, written down without a second render to prove it): draft 3 had the new hash and the rectangles too.

**Consequences**
- In a film with a WebGL picture, a group that is not visible yet is not drawn at all: `{on > 0.001 ? <g opacity={on}>...</g> : null}`. `StoneSymphony3D.tsx` does it for the arrows, the depth bar and the river's scale.
- A cause is written down after a render that shows the cure, not after a plausible explanation.
- Every draft from Colab is looked at with the contrast turned up (`eq=contrast=1.8:brightness=0.12`): at normal contrast the rectangles were easy to miss.
