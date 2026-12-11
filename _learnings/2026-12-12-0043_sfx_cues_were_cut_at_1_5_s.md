# sfx.tsx cut every sound effect at 1.5 s, so the 2.95 s moo played only its quiet start

**Symptom:** Hayk on the bulls_cows final: "in the beggining there was no muuu and in the end the muu was slowish and not
loud enough". The cue file had both moos (t 0.1 at gain 0.36, t 133.6 at 0.55).

**Cause:** `render/src/series/sfx.tsx` wrapped each cue in `<Sequence ... durationInFrames={Math.round(1.5 * fps)}>`.
Every sound made before (Kenney clicks, dings, plucks, the whoosh) is shorter than 1.5 s, so the cap never showed. The moo
(2.95 s, then a 3.9 s stretched version) lost everything after its slow, quiet onset: under the voice at the start it was
inaudible, at the end it was a weak beginning of a moo. The stretch itself also sounded slow (Hayk).

**Fix:** `const DUR: Partial<Record<SfxName, number>> = { moo: 3.2 }` and `durationInFrames={Math.round((DUR[c.name] ?? 1.5) * fps)}`;
the moo back at normal speed; gains 0.9 (end) and 0.75 (start, under the voice). A new sound longer than 1.5 s needs its
entry in `DUR`.

**How it was checked (a quiet sound under speech):** the plain level does not show it (first 3.2 s: -16.1 dB before,
-16.0 dB after), nor does a 300 Hz low-pass (-20.2 dB both, the voice dominates). The difference signal does:
new audio minus old final, `[1:a]volume=-1[o];[n][o]amix=inputs=2:normalize=0,volumedetect`: -27.2 dB at the start and
-26.1 dB at the end, against -47.7 dB (the AAC noise floor) at 1:00 where nothing changed.

**Disproven on the way:** "the opening moo cue is not played at all" (from the unchanged low-pass level). It was played;
the measurement could not see it.
