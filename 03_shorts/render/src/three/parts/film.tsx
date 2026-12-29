// The frame round the shots of a film: cuts with a short dip, the two titles, frame 0 again at the end (the loop), room for the end card's brain.
// `times(S)` must also give `end` (0.6 s after the last word), `hookEnd` (when the first title goes) and `last` (when the closing line comes). `stop(S)` computes `end`.
// First used in the five films of 29 December 2026 (closest_planet, rolling_coin, rice_cooker, life_expectancy, armenia_internet).
import React from "react";
import { useT } from "../../series/kit";
import { clamp01 } from "../kit3";
import type { Timeline } from "../SourceCard";
import { Title, ramp } from "../StudioShort";
import { EndRoom } from "./endroom";
import { withFont } from "./paint";

export type ShotOf<T> = React.FC<{ t: number; T: T }>;
type Base = { end: number; hookEnd: number; last: number };
export const stop = (S: Timeline) => S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
export const film = <T extends Base>(times: (S: Timeline) => T, plan: (T: T) => [number, ShotOf<T>][], hook: string, closing: string, o: { dip?: string; size?: number; band?: string } = {}) => {
  const Film: React.FC<{ S: Timeline }> = ({ S }) => {
    const t = useT(), T = times(S), first = plan(T)[0][1];
    const cuts: [number, ShotOf<T>][] = [...plan(T), [T.end + 0.25, first]];
    const dip = Math.max(0, ...cuts.slice(1).map(([c, Sh], i) => (cuts[i][1] === Sh && i < cuts.length - 2 ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.16)))); // the same shot going on: no dip
    const n = cuts.filter(([c], i) => i === 0 || t >= c).length - 1, Sh = cuts[n][1], back = n === cuts.length - 1;
    // on a dark or busy picture the titles stand on a band of the page's colour
    // an empty `hook`: the film draws its own opening words (brown_light: nothing white or yellow may stand on its black frame)
    const a = !hook ? 0 : back ? ramp(t, T.end + 0.3, 0.4) : 1 - ramp(t, T.hookEnd - 0.35, 0.3), b = t > T.last && t < T.end + 0.3 ? ramp(t, T.last, 0.4) * (1 - ramp(t, T.end, 0.25)) : 0;
    return (
      <>
        <Sh key={back ? "back" : cuts.findIndex(([, x]) => x === Sh)} t={back ? 0 : t} T={T} />
        <div style={{ position: "absolute", inset: 0, background: o.dip ?? "#FFF7EE", opacity: clamp01(dip) }} />
        {o.band && Math.max(a, b) > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 480, background: `linear-gradient(180deg, ${o.band} 62%, transparent)`, opacity: Math.max(a, b) }} /> : null}
        {a > 0.01 ? <Title text={hook} on={a} size={o.size ?? 78} /> : null}
        {b > 0.01 ? <Title text={closing} on={b} size={o.size ?? 78} /> : null}
        <EndRoom t={t} from={T.end} />
      </>
    );
  };
  return withFont(Film);
};
