# In the 3D kit's default light, shadows on bright surfaces are there but nobody can see them

**Symptom** In the first version of the seasons Short a one-metre stick showed no shadow, although its shadow was the point of the sentence. The same is true of the cubes on the
desk in the published two cubes Short and of the beer mug on the tablecloth.

**Cause** The kit's light adds up to about 2.2 times what a surface can show (key 2.6, sky light 1.15, environment 0.5, back light 0.9). The tone mapping (`NeutralToneMapping`)
squeezes everything above 0.76. Estimated for the beige ground: 248 of 255 in the light, 243 in the shadow. Measured in the frame: no visible step beside the stick.
On the kit's own floor shadows do show, because that floor is a plane that draws only the shadow (`shadowMaterial`).

**What works** `Studio` with `ambient` 0.5-0.7 and `shade` 0.85-0.9 (new option: how dark a shadow is; the default 0.62 is unchanged), and a ground that is not nearly white
(`#BFA57C`, for snow `#DCE4EE`). See `DAYLIGHT` in `Seasons3D.tsx` and `SOFT` in `LeapYears3D.tsx`.

**Not done** The kit's default stays, because Aik likes this look and nine drafts use it.
