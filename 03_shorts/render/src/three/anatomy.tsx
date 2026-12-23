// A clay cross-section of the head, seen from its side, facing right (+x): shared by brain_freeze and mint_cold. Units: about 2.3 high,
// centre near the ear. Every part is a relief (Puff) on the plate of the head's outline, so light and a moving camera give it depth.
import React from "react";
import { Ball, Puff, Seg, Tube, clay, gloss } from "./studio";
import type { V3 } from "./kit3";
import { PAPER } from "./kit3";
import * as THREE from "three";

const OUT: [number, number][] = [[-0.52, -1.75], [-0.55, -1.2], [-0.74, -0.75], [-1.02, -0.3], [-1.08, 0.25], [-0.92, 0.78], [-0.45, 1.12], [0.15, 1.16], [0.62, 0.92], [0.84, 0.52], [0.85, 0.22], [0.8, 0.06], [0.96, -0.16], [1.1, -0.33],
  [1.02, -0.43], [0.9, -0.45], [0.96, -0.53], [0.9, -0.6], [0.72, -0.62], [0.88, -0.72], [0.93, -0.79], [0.86, -0.87], [0.89, -1.02], [0.78, -1.17], [0.5, -1.2], [0.2, -1.24], [0.14, -1.45], [0.16, -1.75]];
const MOUTH: [number, number][] = [[0.88, -0.61], [0.7, -0.5], [0.42, -0.4], [0.12, -0.42], [-0.04, -0.56], [-0.1, -0.9], [-0.08, -1.7], [0.06, -1.7], [0.08, -1.15], [0.24, -1.06], [0.62, -1.02], [0.78, -0.84], [0.86, -0.7]];
const NOSE: [number, number][] = [[0.98, -0.3], [0.8, -0.05], [0.5, 0.02], [0.18, -0.06], [0.02, -0.26], [0.0, -0.44], [0.14, -0.34], [0.5, -0.31], [0.84, -0.36]];
const BRAIN: [number, number][] = [[-0.86, 0.12], [-0.92, 0.45], [-0.72, 0.8], [-0.3, 0.98], [0.15, 0.98], [0.5, 0.78], [0.66, 0.46], [0.58, 0.2], [0.28, 0.14], [0.08, 0.02], [-0.2, 0.02], [-0.5, 0.06]];
const CEREB: [number, number][] = [[-0.82, -0.02], [-0.86, -0.24], [-0.66, -0.42], [-0.42, -0.36], [-0.36, -0.12], [-0.5, 0.02]];
const STEM: [number, number][] = [[-0.34, 0.12], [-0.08, 0.1], [-0.1, -0.2], [-0.22, -0.5], [-0.28, -1.7], [-0.42, -1.7], [-0.42, -0.6], [-0.38, -0.2]];
const TONGUE: [number, number][] = [[0.06, -1.1], [0.02, -0.86], [0.16, -0.68], [0.42, -0.6], [0.66, -0.64], [0.76, -0.74], [0.68, -0.86], [0.56, -1.0], [0.3, -1.08]];
const FOLDS: V3[][] = [
  [[-0.7, 0.2, 0], [-0.76, 0.42, 0], [-0.6, 0.56, 0], [-0.52, 0.4, 0]], [[-0.62, 0.74, 0], [-0.4, 0.8, 0], [-0.34, 0.62, 0], [-0.18, 0.66, 0]], [[-0.12, 0.88, 0], [0.04, 0.78, 0], [0.0, 0.64, 0], [0.16, 0.6, 0]],
  [[0.2, 0.86, 0], [0.34, 0.74, 0], [0.3, 0.6, 0]], [[0.5, 0.62, 0], [0.42, 0.46, 0], [0.54, 0.34, 0]], [[-0.34, 0.16, 0], [-0.46, 0.28, 0], [-0.32, 0.38, 0]], [[0.02, 0.14, 0], [0.12, 0.26, 0], [0.3, 0.24, 0]],
];
export const PALATE: V3[] = [[0.84, -0.54, 0.22], [0.66, -0.44, 0.22], [0.42, -0.36, 0.22], [0.16, -0.37, 0.22], [0.0, -0.5, 0.22]];
export const THROAT: V3[] = [[-0.03, -0.56, 0.22], [-0.09, -0.8, 0.22], [-0.09, -1.1, 0.22], [-0.075, -1.4, 0.22]];
// what is swallowed: in through the lips, along the palate, down the throat
export const SWALLOW: V3[] = [[1.5, -0.62, 0.34], [0.95, -0.63, 0.32], [0.66, -0.55, 0.3], [0.38, -0.49, 0.3], [0.12, -0.52, 0.3], [0.0, -0.72, 0.3], [-0.01, -1.1, 0.28], [-0.01, -1.7, 0.26]];
export const STATION: V3 = [-0.2, -0.1, 0.34];
export const WIRE_PALATE: V3[] = [[0.46, -0.35, 0.3], [0.4, -0.2, 0.32], [0.18, -0.12, 0.34], [-0.02, -0.12, 0.34], STATION];
export const WIRE_BROW: V3[] = [[0.8, 0.6, 0.26], [0.72, 0.34, 0.32], [0.5, 0.12, 0.34], [0.2, 0.0, 0.34], [-0.02, -0.05, 0.34], STATION];
export const WIRE_UP: V3[] = [STATION, [-0.24, 0.1, 0.36], [-0.2, 0.3, 0.38]];
export const BROW: V3 = [0.8, 0.6, 0.24];

const hex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(k * 20) / 20).getHexString()}`;
export type BrainFace = { eyes?: number; look?: [number, number]; smile?: number; open?: number; brow?: number };
export const HeadSection: React.FC<{ cold?: number; coldThroat?: number; ache?: number; brainFace?: BrainFace | null; skin?: string; children?: React.ReactNode; brainScale?: number; tongueUp?: number; open?: boolean }> = ({
  cold = 0, coldThroat = 0, ache = 0, brainFace = {}, skin = PAPER.skin, children, brainScale = 1, tongueUp = 0, open = false,
}) => {
  // open: the skin's plate lies lower, so the light inside, the mouth and the nose are seen as rooms (without it they are hidden under the skin's surface)
  const f = brainFace ?? {};
  const ink = gloss("#2B2530");
  return (
    <group>
      <Puff name="h-out" pts={OUT} at={[0, 0, open ? -0.55 : -0.42]} depth={0.36} bevel={0.13} mat={clay(skin, { rough: 0.6 })} />
      <Puff name="h-in" pts={OUT.map(([x, y]) => [x * 0.93 - 0.01, y < -1.5 ? y : y * 0.945] as [number, number])} at={[0, 0, 0.06]} depth={0.012} bevel={0.03} mat={clay("#F6D9C4", { rough: 0.8 })} shadow={false} />
      <Puff name="h-nose" pts={NOSE} at={[0, 0, 0.075]} depth={0.02} bevel={0.035} mat={clay("#E79A93", { rough: 0.7 })} />
      <Puff name="h-mouth" pts={MOUTH} at={[0, 0, 0.075]} depth={0.02} bevel={0.035} mat={clay("#A63B48", { rough: 0.7 })} />
      <group position={[0, tongueUp * 0.09, 0]}><Puff name="h-tongue" pts={TONGUE} at={[0, 0, 0.11]} depth={0.05} bevel={0.075} mat={clay("#E8707C", { rough: 0.45, coat: 0.3 })} /></group>
      <Tube name="palate" pts={PALATE} r={0.05} mat={clay(hex("#F4E7D3", "#4FB4F0", cold), { rough: 0.45, emissive: "#2F9BE8", glow: Math.round(cold * 10) / 16 })} />
      <Tube name="throat" pts={THROAT} r={0.045} mat={clay("#D9757C", { rough: 0.45 })} />
      {coldThroat > 0.02 ? <Tube name="throat-c" pts={THROAT} r={0.054} to={0.42 * coldThroat} mat={clay("#4FB4F0", { rough: 0.45, emissive: "#2F9BE8", glow: 0.6 })} /> : null}
      <RBoxTeeth />
      <group scale={brainScale}>
        <Puff name="h-stem" pts={STEM} at={[0, 0, 0.09]} depth={0.05} bevel={0.06} mat={clay("#F2B8A8", { rough: 0.55 })} />
        <Puff name="h-cereb" pts={CEREB} at={[0, 0, 0.1]} depth={0.06} bevel={0.09} mat={clay("#E98FA6", { rough: 0.5 })} />
        <Puff name="h-brain" pts={BRAIN} at={[0, 0, 0.1]} depth={0.1} bevel={0.13} mat={clay("#F59DB8", { rough: 0.48, coat: 0.15 })} />
        {FOLDS.map((q, i) => <Tube key={i} name={`fold${i}`} pts={q.map(([x, y]) => [x, y, 0.452] as V3)} r={0.017} mat={clay("#D9668C", { rough: 0.6 })} shadow={false} />)}
        {brainFace === null ? null : (
          <group position={[0.05, 0.42, 0.47]}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.13 + 0.03 * (f.look?.[0] ?? 0), 0.03 + 0.03 * (f.look?.[1] ?? 0), 0]}>
                <Ball at={[0, 0, 0]} r={[0.038, Math.max(0.006, 0.055 * (f.eyes ?? 1)), 0.02]} mat={ink} shadow={false} />
                {(f.eyes ?? 1) > 0.5 ? <Ball at={[0.012, 0.02, 0.018]} r={0.011} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null}
                <Seg a={[-s * 0.04, 0.1 + 0.05 * (f.brow ?? 0), 0]} b={[s * 0.05, 0.1 + 0.03 * (f.brow ?? 0), 0]} r={0.011} mat={ink} shadow={false} />
              </group>
            ))}
            {(f.open ?? 0) > 0.05 ? <Ball at={[0, -0.11, 0]} r={[0.05, 0.012 + 0.045 * (f.open ?? 0), 0.02]} mat={gloss("#7A2230")} shadow={false} />
              : <Tube name={`bmouth${Math.round((f.smile ?? 0.6) * 5)}`} pts={[[-0.07, -0.1 + 0.02 * (f.smile ?? 0.6), 0], [0, -0.1 - 0.035 * (f.smile ?? 0.6), 0], [0.07, -0.1 + 0.02 * (f.smile ?? 0.6), 0]]} r={0.012} mat={ink} shadow={false} />}
          </group>
        )}
      </group>
      {/* closed eye and ear of the head itself would hide the section: only the brow, for the ache */}
      {ache > 0.02 ? <Ball at={[0.7, 0.62, 0.13]} r={[0.15, 0.25, 0.1]} rot={[0, 0, 0.35]} mat={clay("#FF3B4E", { opacity: Math.round(ache * 12) / 20, emissive: "#FF1F3D", glow: 0.9, rough: 0.4 })} shadow={false} /> : null}
      {children}
    </group>
  );
};
const RBoxTeeth: React.FC = () => (
  <>
    <Seg a={[0.79, -0.52, 0.22]} b={[0.785, -0.6, 0.22]} r={0.034} mat={gloss("#FFFFFF")} />
    <Seg a={[0.77, -0.82, 0.22]} b={[0.775, -0.75, 0.22]} r={0.032} mat={gloss("#FFFFFF")} />
  </>
);
// a nerve: a pale tube with a glowing stretch that runs along it (pulse 0..1 = its head's position; < 0 or > 1.2: none)
export const Nerve: React.FC<{ name: string; pts: V3[]; pulse?: number; color?: string; on?: number; r?: number; tail?: number }> = ({ name, pts, pulse = -1, color = "#3FA9F5", on = 1, r = 0.026, tail = 0.28 }) => (
  <>
    <Tube name={`n-${name}`} pts={pts} r={r} to={on} mat={clay("#FFE08A", { rough: 0.4, emissive: "#F7B500", glow: 0.12 })} />
    {pulse > 0 && pulse - tail < 1 ? <Tube name={`np-${name}`} pts={pts} r={r * 1.55} from={Math.max(0, pulse - tail)} to={Math.min(1, pulse)} mat={clay(color, { emissive: color, glow: 1.1, rough: 0.3 })} shadow={false} /> : null}
  </>
);
