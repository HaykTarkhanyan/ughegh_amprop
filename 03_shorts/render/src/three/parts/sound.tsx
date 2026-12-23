// Sound one can see, in one colour (SOUND): `Arcs` one set of waves, `Train` waves that travel along a path and die out, `Dash` the dotted path itself.
// First used in snow_quiet.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import { clamp01, mix3 } from "../kit3";
import type { V3 } from "../kit3";
import { Swarm, clay, fade, vec } from "../studio";
import { once } from "./merge";



export const SOUND = "#6B3FF2";
// the one look of sound: three arcs, like the sign for it, moving along `dir`; `face`: where the camera is, so the arcs turn to it
export const arcGeo = (i: number) => once(`arc${i}`, () => new THREE.TorusGeometry([0.2, 0.36, 0.52][i], 0.05, 10, 26, 1.7).rotateZ(-0.85).translate(-0.3, 0, 0));
export const Arcs: React.FC<{ at: V3 | THREE.Vector3; dir: V3 | THREE.Vector3; s?: number; k?: number; face?: V3; n?: number }> = ({ at, dir, s = 1, k = 1, face = [0, 0.1, 1], n = 3 }) => {
  if (k <= 0.03 || s <= 0.01) return null;
  const x = vec(dir).normalize(), f = vec(face);
  const z = f.sub(x.clone().multiplyScalar(f.dot(x))).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
  const m = k > 0.95 ? clay(SOUND, { rough: 0.35, emissive: SOUND, glow: 0.55 }) : fade(SOUND, k, { rough: 0.35, emissive: SOUND, glow: 0.55 });
  return <group position={vec(at)} quaternion={q} scale={s}>{[2, 1, 0].slice(0, n).map((i) => <mesh key={i} geometry={arcGeo(i)} material={m} />)}</group>;
};
// arcs on their way along a path of straight pieces; k: 0 at its start, 1 at its end
export const onPath = (pts: V3[], k: number): { p: V3; d: V3 } => {
  const L = pts.slice(1).map((p, i) => vec(p).distanceTo(vec(pts[i])));
  let s = clamp01(k) * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) {
    if (s <= L[i] || i === L.length - 1) return { p: mix3(pts[i], pts[i + 1], Math.min(1, s / L[i])), d: vec(pts[i + 1]).sub(vec(pts[i])).toArray() as V3 };
    s -= L[i];
  }
  return { p: pts[0], d: [1, 0, 0] };
};
export const Train: React.FC<{ t: number; path: V3[]; per?: number; dur?: number; s?: number; s1?: number; k?: number; until?: number; face?: V3; from?: number }> = ({ t, path, per = 0.7, dur = 1.5, s = 0.8, s1, k = 1, until = 1, face, from = -99 }) => (
  <>
    {Array.from({ length: Math.ceil(dur / per) + 1 }, (_, i) => {
      const n = Math.floor(t / per) - i;
      if (n * per < from) return null;
      const u = (t - n * per) / dur;
      if (u < 0 || u >= until) return null;
      const { p, d } = onPath(path, u);
      return <Arcs key={n} at={p} dir={d} s={lerp(s, s1 ?? s, u)} face={face} k={k * clamp01(u / 0.1) * clamp01((until - u) / 0.12)} />;
    })}
  </>
);
export const Dash: React.FC<{ path: V3[]; k: number; on?: number; color?: string; r?: number }> = ({ path, k, on = 1, color = SOUND, r = 0.032 }) => {
  if (on <= 0.02) return null;
  const n = 22;
  return <Swarm max={n + 1} r={r} shadow={false} mat={fade(color, on * 0.85, { emissive: color, glow: 0.3 })} pts={Array.from({ length: n + 1 }, (_, i) => ({ p: onPath(path, i / n).p, r: i / n <= k ? r : 0 }))} />;
};
