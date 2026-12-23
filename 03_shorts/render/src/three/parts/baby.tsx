// A newborn and its cot. First used in train_eyes.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../kit3";
import { Ball, RBox, Seg, Tube, clay, gloss, metal } from "../studio";
import { once } from "./eyes";


// ---------------------------------------------------------------- the ward
export const babyAt = (az: number, el: number, lift = 0): V3 => [Math.sin(az) * Math.cos(el) * (0.226 + lift), Math.sin(el) * (0.206 + lift), Math.cos(az) * Math.cos(el) * (0.2 + lift)];
// a round head, simple dark eyes with a highlight; `look` -1..1 slides them along the face
export const Baby: React.FC<{ look?: number; up?: number; mouth?: number; smile?: number }> = ({ look = 0, up = 0, mouth = 0, smile = 0.4 }) => {
  const skin = clay("#FCD6C0", { rough: 0.55 });
  const hair = clay("#B98A5E", { rough: 0.7 });
  const ink = gloss("#2B2530", { rough: 0.15 });
  return (
    <group>
      <Ball at={[0, 0, 0]} r={[0.226, 0.206, 0.2]} mat={skin} />
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.222, -0.015, 0]} r={[0.03, 0.042, 0.032]} mat={skin} />)}
      {[-1, 1].map((q) => <Ball key={`c${q}`} at={babyAt(q * 0.62, -0.36, -0.038)} r={[0.07, 0.058, 0.05]} mat={clay("#FBC1B3", { rough: 0.6 })} />)}
      <Ball at={babyAt(0, -0.16, 0.002)} r={[0.0165, 0.0135, 0.014]} mat={skin} />
      {[-1, 1].map((q) => {
        const az = q * 0.42 + 0.2 * look, el = 0.06 + 0.16 * up;
        const p = babyAt(az, el, 0.001);
        return (
          <group key={`e${q}`}>
            <Ball at={p} r={[0.034, 0.041, 0.014]} rot={[-el, az, 0]} mat={ink} shadow={false} />
            <Ball at={babyAt(az + 0.05, el + 0.085, 0.014)} r={0.0115} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
            <Ball at={babyAt(az - 0.055, el - 0.07, 0.013)} r={0.0055} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />
            <Seg a={babyAt(q * 0.3, 0.42, 0.003)} b={babyAt(q * 0.5, 0.44, 0.003)} r={0.0055} mat={hair} shadow={false} />
          </group>
        );
      })}
      {mouth > 0.05 ? <Ball at={babyAt(0, -0.42, 0.0)} r={[0.016 + 0.01 * mouth, 0.006 + 0.022 * mouth, 0.01]} mat={gloss("#A83B4B")} shadow={false} />
        : <Tube name={`bm${Math.round(smile * 4)}`} pts={[[-0.034, 0.012 * smile, 0], [0, -0.012 * smile, 0.004], [0.034, 0.012 * smile, 0]].map(([x, y, z]) => { const c = babyAt(0, -0.42, 0.002); return [c[0] + x, c[1] + y, c[2] + z] as V3; })} r={0.0062} mat={clay("#B4525E")} shadow={false} />}
      {/* a hint of hair: one curl and a little down */}
      <Tube name="babycurl" pts={[[-0.05, 0.185, 0.06], [0.0, 0.225, 0.075], [0.045, 0.215, 0.085], [0.04, 0.18, 0.105], [0.008, 0.183, 0.112], [0.012, 0.2, 0.105]]} r={0.011} mat={hair} />
      <mesh geometry={once("babydown", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.75))} material={hair} scale={[0.23, 0.21, 0.204]} rotation={[-0.3, 0, 0]} />
    </group>
  );
};
export type BabyP = React.ComponentProps<typeof Baby>;
export const BABY = { at: [0, 1.03, -0.22] as V3, tilt: -0.92, k: 0.9 };
export const Cot: React.FC<BabyP> = (p) => (
  <group>
    <RBox at={[0, 0.72, 0.06]} size={[0.74, 0.22, 1.12]} r={0.09} mat={clay("#FFFFFF", { rough: 0.45, coat: 0.3 })} />
    <RBox at={[0, 0.82, 0.06]} size={[0.62, 0.1, 1.0]} r={0.045} mat={clay("#DCEFF3", { rough: 0.9 })} />
    <RBox at={[0, 0.88, -0.24]} size={[0.5, 0.1, 0.34]} r={0.05} rot={[0.25, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} />
    {[-0.3, 0.3].map((x) => [-0.42, 0.52].map((z) => <Seg key={`${x}${z}`} a={[x, 0.06, z]} b={[x, 0.66, z]} r={0.02} mat={metal()} />))}
    {[-0.3, 0.3].map((x) => [-0.42, 0.52].map((z) => <Ball key={`w${x}${z}`} at={[x, 0.045, z]} r={0.045} mat={clay("#3B3642")} />))}
    <group position={BABY.at} rotation={[BABY.tilt, 0, 0]} scale={BABY.k}><Baby {...p} /></group>
    <Ball at={[0, 0.915, 0.06]} r={[0.17, 0.1, 0.19]} mat={clay("#FFE7BE", { rough: 0.95 })} />
    <Ball at={[0, 0.9, 0.34]} r={[0.16, 0.115, 0.3]} mat={clay("#F6C6D0", { rough: 0.95 })} />
    <RBox at={[0, 0.875, 0.37]} size={[0.58, 0.1, 0.62]} r={0.05} mat={clay("#F6C6D0", { rough: 0.95 })} />
    <RBox at={[0, 0.905, 0.1]} size={[0.59, 0.075, 0.12]} r={0.035} mat={clay("#FFFFFF", { rough: 0.95 })} />
  </group>
);
