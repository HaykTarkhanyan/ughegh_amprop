# Sound effects

Made by `tools/non_essential/make_sfx.py`. pop, pluck, tick, click, ding, chime, swish: Kenney "Interface Sounds" 1.0; thud: Kenney "Impact Sounds" 1.0 (both CC0, https://kenney.nl). whoosh: synthesized (filtered noise). 48 kHz mono WAV, peak -10 dBFS; levels are set in `render/src/series/sfx.tsx`.

- `pop.wav`: Kenney `drop_002` (interface)
- `pluck.wav`: Kenney `pluck_001` (interface)
- `tick.wav`: Kenney `tick_001` (interface)
- `click.wav`: Kenney `select_003` (interface)
- `ding.wav`: Kenney `confirmation_001` (interface)
- `chime.wav`: Kenney `glass_002` (interface)
- `swish.wav`: Kenney `maximize_003` (interface)
- `thud.wav`: Kenney `impactSoft_medium_002` (impact)
- `whoosh.wav`: synthesized
- `pluck1.wav` .. `pluck4.wav`: pluck.wav pitched up 2, 4, 7, 12 semitones (an escalation ladder)
- `moo.wav`: a cow mooing at a farm in Pitlochry, "Single Cow Moo.ogg" by MichaeltheFox8621, Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Single_Cow_Moo.ogg); trimmed to 2.95 s with a 0.2 s fade, mono, peak -10 dBFS (2026-12-11; a 3.9 s stretched version of 12 Dec sounded slow and was dropped). sfx.tsx lets it play 3.2 s: until 2026-12-12 every cue was cut at 1.5 s, so the first final had only the moo's quiet start
- `ten.wav`, `strum.wav`: ten soft notes, slow and fast, synthesized by `tools/non_essential/ten_notes.py` (first used in in_rainbows: ten songs, ten lines)
- `stone1.wav` .. `stone8.wav`, `stones.wav`, `stone_end.wav`, `saw.wav`: struck stones (a lithophone) in D minor pentatonic, one by one, a quick run and a last chord, and an electric saw in stone, synthesized by `tools/non_essential/stone_notes.py` (first used in stone_symphony)
- `clatter.wav`: white storks clattering with their beaks, a real recording (felix.blume, Wikimedia Commons, `Ciconia ciconia bill-clattering.ogg`, CC BY-SA 3.0), 1.75 s from 16.6 s, for storks (2 January 2027).
