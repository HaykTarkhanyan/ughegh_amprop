# A drawing rebuilt every frame with become() must keep the same number of parts

**Symptom:** in the kids_tv preview (2026-12-09), one frame at 53.0 s showed the close-up toddler almost gone: only
two grey discs, an arm line, the neck and the stripe; the frames before (52.8 s) and after (53.6 s) were whole. It was
the first frame of an animation that faded in hypnosis spirals over the eyes.

**Cause:** the toddler (like `characters.Person`, `Show`) is rebuilt every frame and copied in with
`self.become(self._build())`. The spirals were added only `if self.spiral > 0.01`, so that frame the new drawing had
4 more parts than the old one. `become()` then aligns the two families by padding the old one with copies of existing
parts (the toddler's family grew from 20 to 33 parts instead of 24), and the styles land on the wrong parts for that
frame: the fills of the head and the torso went transparent. No NaN points were involved (checked).

**Consequences / fix:** build every optional part on every frame and hide it with opacity 0 instead of leaving it out
(`scenes/kids_tv.py`: the spirals, the show's blocks, creature, notes, five star slots, and both versions of the
winking eye). Check with a quick script that `len(m.family_members_with_points())` stays the same across the
animation (it stayed at 24 after the fix). Any per-frame rebuilt drawing with conditional parts has the same hazard;
the glitch is one frame long, so a frame sheet at a few fixed times usually misses it.
