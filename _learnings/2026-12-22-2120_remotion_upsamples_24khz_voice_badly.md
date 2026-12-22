# Remotion plays a 24 kHz narration with false sound above 12 kHz: give it 48 kHz

**Symptom.** The `mint_cold` draft had a true peak of +1.7 dBTP at 16.5 s, although its narration alone peaks at -0.6 and no sample of the
draft was above -0.8 dBFS.

**Wrong guess, tested.** A "ding" started at exactly 16.50 s, so it looked guilty. Moving it by 0.45 s changed nothing (+1.7 again).

**Cause.** Gemini's voice is 24 kHz mono. `<Audio>` of `@remotion/media` brings it to 48 kHz with a crude upsampler that leaves mirror images
above 12 kHz. On the «Ց» of «Ցուրտ» the energy above 12.5 kHz was only 6 dB below the whole sound; after a proper resampling it is 57 dB
below. In calm vowels the difference is small (-45 against -80 dB), so nobody noticed it before.

**Fix.** `render/sync_short.py` now writes `narration_<build>_48k.wav` (ffmpeg, 48 kHz). For a picture that is already rendered:
`python resound.py <Id> <in.mp4> <out.mp4>` renders only the sound (about 2.5 min on the laptop) and copies the video stream.
`mint_cold`: picture identical, -14.1 LUFS, true peak -0.6 dBTP.

**Consequences.** Every Short whose sound went through Remotion with a 24 kHz narration has some of this in it. Not measured on the published
ones. All-Manim Shorts take another route (not checked either).
