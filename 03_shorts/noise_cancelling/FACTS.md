# Noise-cancelling headphones: fact sheet

Checked on 2026-12-09 in the main session. Starting point: the Codex sheet of 2026-11-28
(`_knowledge/short_videos/facts_codex_5_mixed_2026-11-28.md`, section I6). The rows the script uses were re-read in the
sources themselves (PubMed's record, the PMC full text, Bose's page, the patent record), not in the sheet's summary.

## Verdict on the premise

**True, with the idealisation said out loud.** Active noise cancellation adds a second sound that opposes the noise at
the ear (destructive interference). The perfect "upside-down wave" is the ideal case: real headphones reduce the noise,
most at low pitches, and never to zero. So the script says «Իդեալական դեպքում» before the silence, gives the measured
"up to 20 dB" in the doubt beat, and lets the chip "compute what the noise will be at your ear" instead of "flip what the
microphone hears" (a retelling the Codex sheet flags).

## Sources

- **BYUN26**: Byun Y, Kwak C, Lee J, Cho WH, Kong TH. "Feasibility study on noise attenuation and stability of active
  noise cancelling headphones for mobile hearing screening." *Hearing Research* 473:109569, March 2026.
  https://doi.org/10.1016/j.heares.2026.109569 , PubMed 41690185 (abstract read through the PubMed API).
- **LO13**: Lo AHC, McPherson B. "Hearing screening for school children: utility of noise-cancelling headphones." *BMC Ear,
  Nose and Throat Disorders* 13:6, 2013. https://pmc.ncbi.nlm.nih.gov/articles/PMC3668193/ (full text read through the
  PMC API).
- **BOSE**: Bose, "How do noise cancelling headphones work?",
  https://www.bose.com/stories/how-do-noise-cancelling-headphones-work (read 2026-12-09). A manufacturer's page: used
  only for general statements that the papers also support.
- **LUEG**: Paul Lueg, US patent 2,043,416, "Process of silencing sound oscillations". German application 27 January 1933,
  US application 8 March 1934, patented 9 June 1936. https://patents.google.com/patent/US2043416A/en (record read).
- **ADI**: Analog Devices, "Bowers & Wilkins noise-canceling headphones" (2022),
  https://www.analog.com/en/signals/articles/bowers-wilkins-noise-canceling-headphones.html (from the Codex sheet, not
  re-read; only backs the outside/inside microphones, which LO13 also states).
- **KUO96**: Sen M. Kuo, Texas Instruments application report SPRA042, 1996, https://www.ti.com/lit/an/spra042/spra042.pdf
  (from the Codex sheet, not re-read: ideal anti-noise y(n) = -d(n), the 180 degree picture).

## Claims

| # | Claim (as the script uses it) | Source and what it says | Confidence |
|---|---|---|---|
| 1 | The headphones add a sound, and steady noise such as a plane's rumble drops a lot | BOSE: ANC uses "microphones to detect ambient noise and digital processing to generate an opposing signal that reduces what you hear", "most noticeable with steady background sounds like airplane cabin noise, road noise, or the hum of air conditioning". LO13: NC headphones "reduce low frequency noise by superimposing an anti-phase signal onto the primary noise". | high |
| 2 | Sound is a pressure wave: the air is squeezed and thinned, the eardrum moves with it | Standard acoustics (longitudinal pressure wave). | high |
| 3 | A second sound that thins the air where the noise squeezes it is the same wave upside down; ideally the two cancel and the eardrum stays still | LO13: an "anti-noise signal of equal amplitude but 180° out-of-phase to the captured noise". KUO96: ideal y(n) = -d(n). LUEG (claim text): sound "reproduced ... in the form of sounds having an opposite phase". "Ideal" is said in the voice. | high |
| 4 | The idea is old (source line: Lueg's patent, 1936) | LUEG: "Process of silencing sound oscillations", German application 1933, US patent 1936. Not a headphone patent: it is the general idea of silencing a sound with its opposite. | high |
| 5 | An outside microphone hears the noise; a chip computes the opposing sound; the speaker plays it with the music | LO13: "built-in microphones outside the headset that input external ambient noise ... send the assembled signals to an ANC system which generates an anti-noise signal ... emitted via the headphone". ADI: feedforward microphones monitor "sound outside the headphone". "Computes what the noise will be at your ear" is our plain wording for the controller that compensates for the acoustic path (KUO96; the Codex sheet's "retellings to avoid"). | high |
| 6 | A second microphone inside listens to what is left and the chip corrects it | LO13: microphones "inside the headset that input residual noise leaking into the ear cups". ADI: feedback microphones monitor "the sound inside the headphone". | high |
| 7 | Timing and place must be exact; a small mismatch leaves part of the noise | Codex sheet (An, Wu & Liu 2022, Applied Sciences 12(3):977): delay restricts the noise-reduction bandwidth; microphone and eardrum responses differ. Physics of superposition: two equal waves offset by a phase φ leave 2·sin(φ/2) of one wave. | high |
| 8 | Low rumbles have waves metres long, high sounds centimetres; the same 1 cm error is negligible for one and large for the other | Wavelength = speed of sound / frequency, 343 m/s in air at 20 °C: 100 Hz -> 3.43 m; 3000 Hz -> 11.4 cm. A 1 cm offset leaves 2·sin(π·1/343) = 1.8% of a 100 Hz wave and 2·sin(π·1/11.43) = 54% of a 3000 Hz wave (amplitude). Computed here; shown on screen as «մոդելավորում». The 1 cm is our example, not a measured headphone error. | high (as physics); the example is ours |
| 9 | That is why the engine's rumble fades but voices get through more; speech changes fast and has many high sounds | BOSE: "voices are harder to cancel than steady background noise because they change quickly and cover a wider range of sound. Some speech may still come through"; "steady background sounds are usually easier to reduce than sudden or unpredictable ones". BYUN26 and LO13: the reduction is greatest at low frequencies. The Yerevan minibus is our illustration. | high (minibus: illustration) |
| 10 | Against high sounds the cushions simply block the way (passive isolation) | LO13: passive earphones attenuate "by passive shielding" with "good noise attenuation ability at high frequency regions" but "fail to eliminate low frequency (500 Hz and below) ambient noise". BOSE: "Passive isolation comes from the headphone's physical design, including ear cups, padding, and a secure fit". | high |
| 11 | In a study, 2 commercial models cut the noise by up to 20 dB, most at low frequencies | BYUN26 abstract: "two commercially available ANC headphone models"; "The ANC function reduced the background white and pure-tone noise by up to 20 dB, with a greater reduction at low frequencies", "especially at frequencies <1000 Hz". LO13 cites the same figure for non-adaptive feedback ANC: "up to 20 dB noise attenuation for frequencies below 700 Hz". | high |
| 12 | 20 dB = the sound's power up to 100 times smaller, but not zero | Definition of the decibel: every 10 dB is a factor of 10 in power, so 20 dB is 10 × 10 = 100. Power, not perceived loudness (perceived loudness falls much less, about to a quarter by the usual rule of thumb, which the script does not use). | high |

## Numbers on screen

- `343 մ/վ ÷ 100 Հց = մոտ 3,4 մ`, `343 մ/վ ÷ 3000 Հց = մոտ 11 սմ` (claim 8).
- `մնացած ալիքի բարձրությունը՝ 2%` / `54%`: the computed leftovers of claim 8 for a 1 cm offset, as wave height
  (amplitude), tagged «մոդելավորում». As power they would be 0.03% and 29%.
- `20 դԲ = 10 դԲ + 10 դԲ`, `10 × 10 = 100 անգամ` (claims 11, 12).

## Left out (true, for the description or a later video)

- Bose's story: Amar Bose on a flight on 19 April 1978, annoyed that the airline headphones drowned in engine noise;
  two prototypes for the 1986 Voyager round-the-world flight; Bose's aviation headset in 1989 (Bose timeline, a company
  history; from the Codex sheet, not re-read). Not "the inventor of noise cancellation": Lueg (1933-1936) and Lawrence
  Fogel's headphone patent (filed 1954, granted 1960, US2966549A) came first.
- Sennheiser dates its NoiseGard aviation headset development for Lufthansa to 1987, so "Bose made the first commercial
  ANC headset" is a contested superlative.
- Transparency mode uses the same outside microphones to let sound in on purpose.

## Retellings to avoid

- "Two sounds always make silence": only with the right size, timing and place.
- "The headphones simply invert what the microphone hears": the controller filters for the path to the ear.
- "Voices cannot be cancelled at all": they are cancelled less well (BOSE: "Not completely").
- "ANC removes 30 or 40 dB": no general number was verified; the one used is "up to 20 dB" in one study.
- "Bose invented noise cancellation in 1978".
