# How does a needle in a groove turn into music? Fact sheet

Checked on 2026-12-26 by Claude for idea N11 of the plan board (Aik picked it the same day).

## Verdict on the premise

**True.** The groove of a record is the sound wave itself, cut into plastic. The needle follows it and shakes the same way. That shake can move a
membrane directly (an old gramophone) or a magnet next to coils (a player of today), which gives a tiny electric copy of it for the amplifier and the
speaker. With the volume at zero the shaking needle can still be heard faintly in the room; audio people call it "needle talk".

## Sources

"Full text" means the passages used were read on the page; "stored copy" means a cached copy of the page was read.

- **ATNT**: Audio-Technica support, "Understanding needle talk", https://audio-technica.com/de-de/support/understanding-needle-talk (full text).
- **ION**: ION Audio support, "Why do I hear music from my turntable with the volume off?",
  https://support.ionaudio.com/en/support/solutions/articles/69000830746-ion-audio-why-do-i-hear-music-from-my-turntable-with-the-volume-off- (full text).
- **FH03**: Fadeyev V., Haber C. "Reconstruction of Mechanically Recorded Sound by Image Processing", LBNL-51983, 26 March 2003,
  https://www.osti.gov/servlets/purl/823748 (full text of sections 1-2, Table 1, Figure 3).
- **WHF**: What Hi-Fi?, "How does a vinyl record make a sound?", https://www.whathifi.com/features/how-does-vinyl-record-make-sound (full text), and
  "From voice to vinyl", https://www.whathifi.com/au/features/from-voice-to-vinyl-how-records-get-their-groove (full text).
- **WOL03**: Wolfram LJ. "Human hair: a unique physicochemical composite", J Am Acad Dermatol 48(6 Suppl):S106, 2003, through BioNumbers 114258,
  https://bionumbers.hms.harvard.edu/bionumber.aspx?id=114258 (the quoted sentence only).
- **YSU20**: article on Northern Avenue, Bulletin of Yerevan University, Sociology 11(1), 2020,
  https://pub.ysu.am/index.php/bulletin-ysu-sociology/article/download/vol11_no1_2020_pp003-015/pdf/15771 (the sentence on the length).
- **LOC11**: Library of Congress Information Bulletin, June 2011, https://loc.gov/loc/lcib/1106/records.html (stored copy).
- **WMC**: Wikipedia, "Magnetic cartridge", https://en.wikipedia.org/wiki/Magnetic_cartridge (stored copy).
- **AT95**: Audio-Technica AT-VM95E product page, https://audio-technica.com/en-gb/at-vm95e (specifications).
- **HYP**: HyperPhysics, "Dynamic Loudspeaker Principle", https://hyperphysics.gsu.edu/hbase/Audio/spk.html (stored copy).
- **IASA**: IASA-TC 04, Guidelines on the Production and Preservation of Digital Audio Objects: 5.3 LP records, https://www.iasa-web.org/node/474;
  5.3.3 cleaning, https://iasa-web.org/node/476; TC 05 on dust, https://www.iasa-web.org/node/3856 (stored copies).

## Claims

| # | Claim in the script | Source and the exact sentence | Confidence |
|---|---|---|---|
| 1 | With the sound off, the song is still faintly there at the needle | ATNT: "This is a normal physical phenomenon" (part of the needle's motion becomes faint sound, most noticeable without an amplifier and close to the player); ION: "This is perfectly normal." | high |
| 2 | One groove, from the rim to the middle | WHF: "there is generally just one that spirals gently to the centre of the disc" | high (one per side) |
| 3 | As thick as a hair | WHF: "usually around 0.04-0.08mm wide"; FH03 Table 1: 0.001-0.003 inch at the top (0.025-0.076 mm); WOL03: "Scalp hair is a fiber 60 to 80 um in diameter" | medium: same size, not equal |
| 4 | About 440 m on one side | FH03 Table 1: total groove length 437 m for a 12-inch record at 33 1/3 turns a minute, 200 grooves an inch. Own check: radii 5.75 to 2.375 inch, 675 turns x 0.648 m = 437 m. WHF says "500 metres" | high for the order; it depends on the record |
| 5 | Almost all of Northern Avenue | YSU20: "a total length of 450m and width of 27m" | high |
| 6 | The bends of the groove are the song | FH03: "Audio information stored in the undulations of grooves"; "The playback stylus signal is proportional to its transverse velocity which is due to the lateral groove movement" | high |
| 7 | The cutter shook with the song and dug its motion into the groove | WHF: "the recording head reproduces the audio signal, creating a spiral groove in the surface of the lacquer" | high. The cutter works on a master; the record at home is a pressing of it, which the voice leaves out |
| 8 | A low voice leaves long bends, a high one short dense ones | follows from 6: length of a bend = speed of the groove / pitch. FH03: "A 10 KHz tone would have a wavelength on the grooves between 40 and 100 microns" | high |
| 9 | A small diamond at the tip of the needle | WHF: "The tip is made of a very hard substance, normally diamond" | high for most needles; sapphire exists |
| 10 | A gramophone needed no electricity: needle, membrane, horn | LOC11: the needle "caused the diaphragm to vibrate and create sound waves that were conducted through the tone arm"; "without the use of microphones or electrical amplification" | high for the acoustic ones |
| 11 | A magnet on the other end of the needle's rod, coils beside it | WMC: "As the magnet vibrates in response to the stylus following the record groove, it induces a tiny current in the coils" | high for the common moving-magnet kind; in others the coil moves |
| 12 | A few thousandths of a volt | WMC: "in the range of only a few millivolts"; AT95: "4.0 mV (@ 1 kHz, 5 cm/sec)" | high |
| 13 | The current carries the same bends | HYP: "an electrical 'image' of the sound" | simplified: a magnet answers to speed, and records are cut with less bass and more treble, which the amplifier's input undoes (RIAA) |
| 14 | In the speaker it runs the other way: current, coil, cone, air | HYP: "The voice coil is attached to and drives the cone of the loudspeaker, which in turn drives the air" | high |
| 15 | Inner wall = left, outer wall = right, each at a slant | IASA: "The groove walls are at right angles to each other and inclined by 45 degrees to the vertical"; "The inner wall of the groove contains the left channel information" | high |
| 16 | The two do not mix | IASA: "recorded perpendicular to the respective groove wall" | simplified: a real cartridge leaks a little from one side to the other |
| 17 | Crackle = dust under the needle | IASA: "The finer groove means dust particles are comparable in size with the stylus and cause clicks and pops" | high; scratches and static do it too |

## Wording to watch

- "Hair" is a comparison of size. Do not say "thinner than a hair": both ranges overlap.
- 440 m is one side of a full 12-inch record cut at 200 grooves an inch, not every record.
- In the pictures the bends are drawn many times larger than in a real groove, and slower.
- Left out on purpose: RIAA, the pressing of records, moving coils, speeds (one idea and one extension: stereo).
