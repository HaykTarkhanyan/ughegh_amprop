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
- `moo.wav`: a cow mooing at a farm in Pitlochry, "Single Cow Moo.ogg" by MichaeltheFox8621, Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Single_Cow_Moo.ogg); trimmed to its 2.85 s of moo, stretched to 3.9 s at the same pitch (ffmpeg atempo 0.73, Hayk: "make the muu a bit longer and louder"), 0.3 s fade, mono, peak -10 dBFS (2026-12-12, for bulls_cows' start and end)
