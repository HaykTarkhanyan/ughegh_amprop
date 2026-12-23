// The ear cut open, seen from the front (the outside is on the left): `EarSection` with the canal, a drum that bends to the side with less air, the middle ear
// with its three little bones, the snail, and the tube to the throat (squeezed shut or open). Air is drawn as dots: blue outside, orange behind the drum,
// as many as the pressure. Everything follows from { out, inner, open }. About 3.3 wide, 2.7 high, centred on the origin. First used in plane_ears.
import React from "react";
import { random } from "remotion";
import { lerp } from "../../theme";
import { PAPER, clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Arrow3, Ball, Puff, Seg, Swarm, Tube, clay, curveAt } from "../studio";
import { mixHex } from "./toyhand";

export const AIR_OUT = "#2F8FD6", AIR_IN = "#FF8A1F", PAIN = "#E3203F";
const SLAB: [number, number][] = [[-0.6, 1.28], [0.4, 1.32], [1.5, 1.28], [1.56, 0.2], [1.52, -1.34], [0.5, -1.4], [-0.36, -1.36], [-0.48, -0.9], [-0.62, -0.4], [-0.64, 0.4]];
const PINNA: [number, number][] = [[-0.54, 0.74], [-0.78, 0.96], [-1.06, 0.88], [-1.2, 0.52], [-1.14, 0.12], [-1.0, -0.24], [-0.9, -0.54], [-0.7, -0.64], [-0.56, -0.42], [-0.5, 0.1]];
const CANAL: [number, number][] = [[-1.0, 0.24], [-0.78, 0.19], [-0.4, 0.21], [-0.1, 0.235], [0.1, 0.27], [0.13, 0.02], [0.1, -0.26], [-0.1, -0.21], [-0.4, -0.15], [-0.78, -0.18], [-0.98, -0.26], [-1.06, 0.0]];
const MIDDLE: [number, number][] = [[0.14, -0.27], [0.15, 0.1], [0.2, 0.4], [0.4, 0.52], [0.6, 0.44], [0.7, 0.16], [0.66, -0.16], [0.54, -0.36], [0.34, -0.42]];
const THROAT: [number, number][] = [[0.98, -0.98], [1.16, -0.86], [1.36, -0.94], [1.42, -1.2], [1.4, -1.42], [0.98, -1.42], [0.92, -1.2]];
export const TUBE: V3[] = [[0.5, -0.3, 0.2], [0.6, -0.5, 0.2], [0.78, -0.72, 0.2], [0.98, -0.94, 0.2], [1.12, -1.12, 0.2]];
const SNAIL: V3[] = Array.from({ length: 34 }, (_, i) => { const a = -2.6 + (i / 33) * 14.2, r = 0.25 * Math.pow(1 - i / 34, 0.85) + 0.012; return [1.06 + r * Math.cos(a), 0.12 + r * Math.sin(a), 0.2 + 0.0032 * i]; });

const wander = (i: number, t: number, k: number): V3 => [k * Math.sin(t * 1.7 + i * 1.9), k * Math.sin(t * 2.1 + i * 2.7), 0.6 * k * Math.sin(t * 1.3 + i)];
const pts = (seed: string, n: number, make: (u: number, v: number) => [number, number]): V3[] => Array.from({ length: n }, (_, i) => { const [x, y] = make(random(`${seed}u${i}`), random(`${seed}v${i}`)); return [x, y, 0.26 + 0.08 * random(`${seed}w${i}`)]; });
const OUTER = pts("eo", 62, (u, v) => { const x = lerp(-1.78, -0.7, u), y = lerp(-1.05, 1.2, v); return x > -1.25 && y > -0.7 && y < 1.0 ? [x - 0.55, y] : [x, y]; });
const INCANAL = pts("ec", 26, (u, v) => [lerp(-1.0, 0.0, u), lerp(-0.12, 0.15, v)]);
const INNER = pts("ei", 20, (u, v) => { const a = u * Math.PI * 2, r = Math.sqrt(v); return [0.43 + 0.185 * r * Math.cos(a), 0.04 + 0.36 * r * Math.sin(a)]; });

export type EarP = { t: number; out?: number; inner?: number; open?: number; pain?: number; clamp?: number; flow?: number; glow?: number; tubeGlow?: number; tubeTo?: number; drumGlow?: number; dots?: boolean; push?: boolean; bend?: number; children?: React.ReactNode };
export const drumBend = (out: number, inner: number) => Math.max(-1, Math.min(1, (out - inner) * 3.4)); // + bends in (to the right), - bends out
// flow: dots that run along the tube, > 0 from the ear to the throat, < 0 up into the ear; clamp: two arrows squeeze the tube; push: an arrow from the side with more air
export const EarSection: React.FC<EarP> = ({ t, out = 1, inner = 1, open = 0, pain = 0, clamp = 0, flow = 0, glow = 0, tubeGlow = 0, tubeTo = 1, drumGlow = 0, dots = true, push = true, bend, children }) => {
  const b = Math.round((bend ?? drumBend(out, inner)) * 20) / 20, dx = 0.17 * b, q10 = (x: number) => Math.round(clamp01(x) * 10) / 10;
  const bone = clay("#FFF6E4", { rough: 0.45, coat: 0.2 }), lum = Math.round(lerp(0.016, 0.078, clamp01(open)) * 200) / 200;
  const drum = mixHex("#EC5A92", PAIN, q10(pain)), g = q10(glow);
  const ball = (p: V3[], n: number, i0: number) => p.map((c, i) => { const w = wander(i + i0, t, 0.022); return { p: [c[0] + w[0], c[1] + w[1], c[2] + w[2]] as V3, r: 0.027 * clamp01(n * p.length - i) }; });
  return (
    <group>
      <Puff name="ear-slab" pts={SLAB} at={[0, 0, -0.55]} depth={0.36} bevel={0.13} mat={clay(PAPER.skin, { rough: 0.6 })} />
      <Puff name="ear-pinna" pts={PINNA} at={[0, 0, -0.24]} depth={0.18} bevel={0.09} mat={clay("#F3BE97", { rough: 0.55 })} />
      <Tube name="ear-helix" pts={[[-0.68, 0.66, 0.2], [-0.84, 0.77, 0.21], [-1.0, 0.68, 0.21], [-1.06, 0.42, 0.21], [-1.02, 0.18, 0.2]]} r={0.045} mat={clay("#E9AC84", { rough: 0.55 })} />
      <Puff name="ear-in" pts={SLAB.map(([x, y]) => [x * 0.93 + 0.03, y * 0.93] as [number, number])} at={[0, 0, 0.06]} depth={0.012} bevel={0.03} mat={clay("#F6DCC8", { rough: 0.85 })} shadow={false} />
      <Puff name="ear-bone" pts={[[0.0, 0.62], [0.35, 0.82], [0.9, 0.78], [1.38, 0.5], [1.42, -0.1], [1.2, -0.45], [0.75, -0.42], [0.3, -0.6], [-0.05, -0.5], [-0.2, 0.05]]} at={[0, 0, 0.065]} depth={0.014} bevel={0.032} mat={clay("#EFE2CC", { rough: 0.9 })} shadow={false} />
      <Puff name="ear-throat" pts={THROAT} at={[0, 0, 0.078]} depth={0.02} bevel={0.035} mat={clay("#C8616B", { rough: 0.6 })} />
      <Puff name="ear-canal" pts={CANAL} at={[0, 0, 0.08]} depth={0.02} bevel={0.035} mat={clay("#D98F7E", { rough: 0.7 })} />
      <Puff name="ear-mid" pts={MIDDLE} at={[0, 0, 0.082]} depth={0.02} bevel={0.035} mat={clay("#FFE0B8", { rough: 0.6, emissive: AIR_IN, glow: g * 0.55 })} />
      {/* the snail with its nerve, three arches */}
      <Tube name="ear-nerve" pts={[[1.1, 0.12, 0.17], [1.3, 0.16, 0.17], [1.5, 0.3, 0.16]]} r={0.06} mat={clay("#FFE08A", { rough: 0.5 })} />
      <Tube name="ear-snail" pts={SNAIL} r={0.062} mat={clay("#B7A2D8", { rough: 0.5, coat: 0.2 })} />
      {[[0.84, 0.5, 0.0], [0.98, 0.56, -0.5], [0.76, 0.42, 0.6]].map(([x, y, a], i) => <mesh key={i} position={[x, y, 0.17]} rotation={[0.35 * (i - 1), 0.35 * (1 - i), a]} material={clay("#C7B5E3", { rough: 0.5 })} castShadow><torusGeometry args={[0.13, 0.026, 12, 44]} /></mesh>)}
      {/* the tube: soft walls, and the way through it */}
      <Tube name="ear-tubeW" pts={TUBE} r={0.105} mat={clay("#E79A93", { rough: 0.55 })} />
      <group position={[0, 0, 0.075]}><Tube name={`ear-lum${lum}`} pts={TUBE} r={lum} mat={clay(open > 0.15 ? "#FFE0B8" : "#A8474F", { rough: 0.6, emissive: AIR_IN, glow: q10(open * 0.5) })} /></group>
      {tubeGlow > 0.02 ? <group position={[0, 0, 0.02]}><Tube name="ear-tubeG" pts={TUBE} r={0.112} to={tubeTo} mat={clay("#1E9C8C", { rough: 0.4, emissive: "#1E9C8C", glow: 0.5, opacity: Math.round(tubeGlow * 6) / 10 })} shadow={false} /></group> : null}
      {/* the drum and the three bones it moves */}
      <Ball at={[0.12 + dx * 0.45, 0, 0.17]} r={[0.03 + Math.abs(dx) * 0.55, 0.25, 0.06]} mat={clay(drum, { opacity: 0.45, rough: 0.4 })} shadow={false} />
      <Tube name={`ear-drum${b}`} pts={[[0.11, 0.27, 0.21], [0.12 + dx * 0.7, 0.14, 0.22], [0.12 + dx, 0.0, 0.225], [0.12 + dx * 0.7, -0.14, 0.22], [0.11, -0.27, 0.21]]} r={0.031} mat={clay(drum, { rough: 0.35, coat: 0.3, emissive: pain > 0.05 ? PAIN : drum, glow: q10(Math.max(pain * 0.7, drumGlow * 0.9)) })} />
      <Seg a={[0.13 + dx, 0.0, 0.23]} b={[0.26 + dx * 0.4, 0.3, 0.23]} r={0.017} r2={0.026} mat={bone} />
      <Ball at={[0.27 + dx * 0.4, 0.33, 0.23]} r={0.048} mat={bone} />
      <Seg a={[0.3 + dx * 0.35, 0.33, 0.23]} b={[0.42 + dx * 0.25, 0.27, 0.23]} r={0.036} r2={0.022} mat={bone} />
      <Seg a={[0.42 + dx * 0.25, 0.27, 0.23]} b={[0.46 + dx * 0.2, 0.09, 0.23]} r={0.02} r2={0.014} mat={bone} />
      {[0.035, -0.035].map((y) => <Seg key={y} a={[0.48 + dx * 0.2, 0.08 + y * 0.3, 0.23]} b={[0.63 + dx * 0.2, 0.1 + y * 1.5, 0.23]} r={0.0095} mat={bone} />)}
      <Seg a={[0.635 + dx * 0.2, 0.035, 0.23]} b={[0.635 + dx * 0.2, 0.165, 0.23]} r={0.014} mat={bone} />
      {dots ? <><Swarm shadow={false} mat={clay(AIR_OUT, { rough: 0.35, emissive: AIR_OUT, glow: 0.35 })} pts={[...ball(OUTER, out, 0), ...ball(INCANAL, out, 70).map((d) => ({ ...d, p: [Math.min(d.p[0], 0.04 + dx * 0.75), d.p[1], d.p[2]] as V3 }))]} /><Swarm shadow={false} mat={clay(AIR_IN, { rough: 0.35, emissive: AIR_IN, glow: 0.4 })} pts={ball(INNER, inner, 140).map((d) => ({ ...d, p: [Math.max(d.p[0], 0.2 + dx * 0.85), d.p[1], d.p[2]] as V3 }))} /></> : null}
      {Math.abs(flow) > 0.02 ? <Swarm shadow={false} max={9} mat={clay(AIR_IN, { rough: 0.35, emissive: AIR_IN, glow: 0.5 })} pts={Array.from({ length: 9 }, (_, i) => { const u = (((t * 0.75 * Math.sign(flow) + i / 9) % 1) + 1) % 1, p = curveAt(TUBE, u); return { p: [p.x, p.y, 0.33] as V3, r: 0.027 * Math.min(1, Math.abs(flow)) * Math.min(1, Math.sin(Math.PI * u) * 3) }; })} /> : null}
      {push && Math.abs(b) > 0.12 ? <Arrow3 a={b > 0 ? [-0.62, 0.0, 0.42] : [0.62, 0.0, 0.42]} d={[(b > 0 ? 1 : -1) * (0.2 + 0.36 * Math.abs(b)), 0, 0]} color={b > 0 ? AIR_OUT : AIR_IN} r={0.034} /> : null}
      {clamp > 0.3 ? [[-0.17, -0.13], [0.17, 0.13]].map(([x, y], i) => <Arrow3 key={i} a={[0.78 + x * (2.5 - 0.35 * clamp), -0.72 + y * (2.5 - 0.35 * clamp), 0.42]} d={[-x * 1.35 * clamp, -y * 1.35 * clamp, 0]} color={PAIN} r={0.026} />) : null}
      {children}
    </group>
  );
};
