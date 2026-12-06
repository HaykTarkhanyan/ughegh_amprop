// Sound effects for the Shorts (2026-12-06, Hayk: "lets have some mre audio effects"). Files in public/sfx/ are made by
// tools/non_essential/make_sfx.py (Kenney CC0 packs + a synthesized whoosh), all peak -10 dBFS; the gains below are
// the only level settings, set so an effect peaks roughly 10-14 dB under the narration's peaks (first guess, to tune
// by ear). A composition lists its cues in absolute seconds, tied to the same narration words as its animation.
import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useVideoConfig } from "remotion";

export type SfxName = "pop" | "pluck" | "tick" | "click" | "ding" | "chime" | "swish" | "thud" | "whoosh";
export type Cue = { t: number; name: SfxName; gain?: number };

const GAIN: Record<SfxName, number> = {
  pop: 0.7, pluck: 0.55, tick: 0.5, click: 0.65, ding: 0.55, chime: 0.5, swish: 0.5, thud: 0.7, whoosh: 0.6,
};

export const Sfx: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.filter((c) => c.t >= 0).map((c, i) => (
        <Sequence key={i} from={Math.round(c.t * fps)} durationInFrames={Math.round(1.5 * fps)} name={`sfx ${c.name}`} layout="none">
          <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.gain ?? GAIN[c.name]} />
        </Sequence>
      ))}
    </>
  );
};

// a whoosh just before every scene change (not before the first scene)
export const sceneWhooshes = (sceneStarts: number[]): Cue[] => sceneStarts.slice(1).map((t) => ({ t: t - 0.12, name: "whoosh" }));
