// Sound effects for the Shorts (2026-12-06, Hayk: "lets have some mre audio effects"). Files in public/sfx/ are made by
// tools/non_essential/make_sfx.py (Kenney CC0 packs + a synthesized whoosh), all peak -10 dBFS; the gains below are
// the only level settings. Levels and use follow the reference Short Hayk pointed to (_reference_interleaved_books/
// ANALYSIS.md): few effects, only on reveals (a whoosh for a change of scale, a ding or chime when a result lands, a
// rising pluck ladder for escalation steps, a chord on the punchline), whooshes about 30 dB under the voice's peaks
// and chimes about 20 dB under; nothing on ordinary entrances or caption changes. A composition lists its cues in
// absolute seconds, tied to the narration's words (a chime at a word's end rings into the pause).
import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useVideoConfig } from "remotion";

export type SfxName = "pop" | "pluck" | "pluck1" | "pluck2" | "pluck3" | "pluck4" | "tick" | "click" | "ding" | "chime" | "swish" | "thud" | "whoosh" | "moo" | "ten" | "strum" | "crunch" | "stone1" | "stone2" | "stone3" | "stone4" | "stone5" | "stone6" | "stone7" | "stone8" | "stones" | "stone_end" | "saw" | "clatter";
export type Cue = { t: number; name: SfxName; gain?: number };

const GAIN: Record<SfxName, number> = {
  pop: 0.18, pluck: 0.2, pluck1: 0.2, pluck2: 0.2, pluck3: 0.2, pluck4: 0.22, tick: 0.15, click: 0.2, ding: 0.3, chime: 0.3,
  swish: 0.12, thud: 0.2, whoosh: 0.1, moo: 0.9, ten: 0.22, strum: 0.2, crunch: 0.5,
  stone1: 0.26, stone2: 0.26, stone3: 0.26, stone4: 0.26, stone5: 0.26, stone6: 0.26, stone7: 0.26, stone8: 0.26, stones: 0.5, stone_end: 0.34, saw: 0.16, clatter: 0.3,
};

// how long a cue may play: 1.5 s unless the file is longer (the moo was cut to its first 1.5 s until 2026-12-12)
const DUR: Partial<Record<SfxName, number>> = { moo: 3.2, ten: 3, strum: 2.4, stones: 2.2, stone_end: 3, clatter: 1.8 };

export const Sfx: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.filter((c) => c.t >= 0).map((c, i) => (
        <Sequence key={i} from={Math.round(c.t * fps)} durationInFrames={Math.round((DUR[c.name] ?? 1.5) * fps)} name={`sfx ${c.name}`} layout="none">
          <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.gain ?? GAIN[c.name]} />
        </Sequence>
      ))}
    </>
  );
};

// a whoosh that peaks on a change of scale or world (the reference whooshes on 2 of ~7 transitions, never on plain cuts)
export const whooshAt = (cut: number): Cue => ({ t: cut - 0.35, name: "whoosh" });
