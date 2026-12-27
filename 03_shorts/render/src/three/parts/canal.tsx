// Ships that climb: a staircase of three lock basins cut open along its length (`Stairs`, driven by `climbAt(p)`), a cargo ship and a narrow boat (`Ship`, `Boat`), and a rotating
// boat lift after the Falkirk Wheel (`Wheel`). Every level, gate and ship position comes from one number, so water, gates and ship cannot contradict each other: while one basin fills,
// the next one empties by the same amount, as in a real flight of locks. First used in ship_uphill. x runs up the canal, z across it; the front wall is left out.
import React from "react";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, Puff, RBox, Seg, Tube, clay, gloss, metal } from "../studio";
import { Inst, keep, rnd } from "./air";
import { BX, Built, CY, SP, build } from "./merge";
import type { Part } from "./merge";

export const WATER = "#2E8FD0", GATE = "#FFC02E", SHIP = "#E2412E", STONE = "#EDE6DA", GRASS = "#8FBF5F", EARTH = "#C99F74", STEEL = "#7F93AE";
const sm = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

// ---------------------------------------------------------------- water: a box whose top is the level; the ship is seen through its front
const sides = () => keep("water-mats", () => {
  const side = clay(WATER, { opacity: 0.55, rough: 0.12, env: 0.7 }), top = clay("#5FB6EA", { opacity: 0.72, rough: 0.08, coat: 1, env: 1.1 });
  return [side, side, top, side, side, side];
});
export const Water: React.FC<{ x: [number, number]; y: [number, number]; z: [number, number] }> = ({ x, y, z }) => y[1] - y[0] < 0.004 ? null : (
  <mesh position={[(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]} scale={[x[1] - x[0], y[1] - y[0], z[1] - z[0]]} geometry={BX(1, 1, 1)} material={sides()} receiveShadow />
);

// ---------------------------------------------------------------- ships; the waterline is y 0, the bow at +x
const hull = (name: string, L: number, B: number, y0: number, y1: number, low: number, high: number, blunt = 0.5) => keep(`hull|${name}|${y0}|${y1}`, () => {
  const N = 40, M = 8, pos: number[] = [], idx: number[] = [];
  const half = (u: number, v: number) => { // u -1 stern .. 1 bow, v 0 keel .. 1 deck
    const bow = u > blunt ? Math.pow(Math.max(0, 1 - Math.pow((u - blunt) / (1 - blunt), 1.8 + 1.2 * v)), 0.75) : 1, stern = u < -0.82 ? 1 - 0.35 * Math.pow((-0.82 - u) / 0.18, 2) * (1.3 - v) : 1;
    return (B / 2) * bow * stern * Math.min(1, 0.7 + 0.3 * Math.pow(v * 3, 0.5));
  };
  const xOf = (u: number, v: number) => (L / 2) * u + (u > blunt ? 0.045 * L * v * ((u - blunt) / (1 - blunt)) : 0);
  for (let i = 0; i <= N; i++) for (const s of [-1, 1]) for (let j = 0; j <= M; j++) {
    const u = -1 + (2 * i) / N, y = y0 + ((y1 - y0) * j) / M, v = (y - low) / (high - low);
    pos.push(xOf(u, v), y, s * half(u, v));
  }
  const at = (i: number, s: number, j: number) => (i * 2 + s) * (M + 1) + j, quad = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) { quad(at(i, 1, j), at(i + 1, 1, j), at(i + 1, 1, j + 1), at(i, 1, j + 1)); quad(at(i, 0, j), at(i, 0, j + 1), at(i + 1, 0, j + 1), at(i + 1, 0, j)); }
    quad(at(i, 0, 0), at(i + 1, 0, 0), at(i + 1, 1, 0), at(i, 1, 0)); quad(at(i, 0, M), at(i, 1, M), at(i + 1, 1, M), at(i + 1, 0, M));
  }
  for (let j = 0; j < M; j++) quad(at(0, 0, j), at(0, 1, j), at(0, 1, j + 1), at(0, 0, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
});
const HullPart: React.FC<{ g: THREE.BufferGeometry; c: string }> = ({ g, c }) => <mesh geometry={g} material={clay(c, { rough: 0.42, coat: 0.35, side: THREE.DoubleSide })} castShadow receiveShadow />;
export const SHIP_L = 1.16, SHIP_B = 0.42, DRAFT = 0.2;
const cargo = () => build("canal-cargo", () => {
  const p: Part[] = [], cs = ["#F4F0E8", "#F29A4A", "#3FA79A", "#B58BD6", "#F4F0E8", "#F7D9C4", "#3FA79A"];
  for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) { const n = [2, 3, 3, 4, 3, 3, 2][i] - (k === 1 ? 0 : Math.floor(rnd(`509cg${i}${k}`, 0, 1.6))); for (let j = 0; j < n; j++) p.push({ g: BX(0.108, 0.066, 0.112, 0.008), c: cs[Math.floor(rnd(`509c${i}${k}${j}`, 0, 6.99))], at: [-0.22 + i * 0.115, 0.165 + 0.069 * j, (k - 1) * 0.117] }); }
  p.push({ g: BX(0.13, 0.4, 0.36, 0.015), c: "#FBF7F0", at: [-0.405, 0.33, 0] }, { g: BX(0.15, 0.075, 0.42, 0.015), c: "#FBF7F0", at: [-0.4, 0.555, 0] }, { g: BX(0.012, 0.035, 0.37), c: "#2E2933", at: [-0.323, 0.56, 0] });
  for (const z of [-1, 1]) p.push({ g: BX(0.11, 0.035, 0.012), c: "#2E2933", at: [-0.4, 0.56, 0.208 * z] });
  for (let j = 0; j < 4; j++) for (const x of [-0.44, -0.4, -0.36]) for (const z of [-1, 1]) p.push({ g: BX(0.018, 0.024, 0.012), c: "#54708C", at: [x, 0.21 + 0.075 * j, 0.178 * z] });
  p.push({ g: CY(0.045, 0.2), c: "#2E2933", at: [-0.51, 0.3, 0] }, { g: CY(0.046, 0.05), c: "#FFC02E", at: [-0.51, 0.35, 0] }, { g: CY(0.007, 0.16), c: "#FBF7F0", at: [-0.39, 0.66, 0] }, { g: CY(0.008, 0.17), c: "#FBF7F0", at: [0.53, 0.2, 0] });
  return p;
});
export const Ship: React.FC<{ at: V3; s?: number; tilt?: number; yaw?: number }> = ({ at, s = 1, tilt = 0, yaw = 0 }) => (
  <group position={at} scale={s} rotation={[0, yaw, tilt]}>
    <HullPart g={hull("ship", SHIP_L, SHIP_B, -DRAFT, -0.012, -DRAFT, 0.13)} c="#8E2A24" /><HullPart g={hull("ship", SHIP_L, SHIP_B, -0.012, 0.13, -DRAFT, 0.13)} c={SHIP} />
    <Built g={cargo()} />
  </group>
);
// the small boat of the wheel: 1.5 long, 0.38 wide, 0.11 deep in the water
export const BOAT_D = 0.11;
const cabin = () => build("canal-cabin", () => {
  const p: Part[] = [{ g: BX(0.92, 0.17, 0.28, 0.025), c: "#FBF1DF", at: [-0.12, 0.17, 0] }, { g: BX(0.98, 0.03, 0.32, 0.012), c: "#2F5D8A", at: [-0.12, 0.265, 0] }, { g: CY(0.028, 0.11), c: "#2E2933", at: [0.16, 0.32, 0] }];
  for (let i = 0; i < 5; i++) for (const z of [-1, 1]) p.push({ g: BX(0.1, 0.075, 0.012, 0.004), c: "#46627F", at: [-0.47 + i * 0.175, 0.185, 0.141 * z] });
  return p;
});
export const Boat: React.FC<{ at: V3; s?: number; yaw?: number }> = ({ at, s = 1, yaw = 0 }) => (
  <group position={at} scale={s} rotation={[0, yaw, 0]}>
    <HullPart g={hull("boat", 1.5, 0.38, -BOAT_D, -0.006, -BOAT_D, 0.09, 0.62)} c="#8E2A24" /><HullPart g={hull("boat", 1.5, 0.38, -0.006, 0.09, -BOAT_D, 0.09, 0.62)} c={SHIP} />
    <Built g={cabin()} />
  </group>
);

// ---------------------------------------------------------------- the staircase
export const LC = 1.5, LH = 0.5, DEEP = 0.3, WZ = 0.32, FB = 0.1;
export type Climb = { x: number; y: number; lv: [number, number, number]; gate: [number, number, number, number]; fill: number; flow: number };
// p: 0-1 the first basin, 1-2 the second, 2-3 the third, 3+ out on the lake. In each: sail in (to 0.3), gate shuts (0.42), water runs (0.84), next gate opens (1)
export const SAIL = 0.3, SHUT = 0.42, FULL = 0.84;
export const climbAt = (p: number): Climb => {
  const i = Math.min(2, Math.max(0, Math.floor(p))), q = p - i, mid = (k: number) => (k + 0.5) * LC;
  const f = (k: number) => sm((p - k - SHUT) / (FULL - SHUT));
  const lv: [number, number, number] = [LH * f(0), LH * (2 - f(0) + f(1)), LH * (3 - f(1) + f(2))];
  const x = p < 0 ? mid(-1) + (p / 0.3) * LC : p >= 3 ? mid(2) + ((p - 3) / SAIL) * LC : mid(i - 1) + LC * sm(q / SAIL);
  const y = p >= 3 ? LH * 3 : LH * (i + f(i));
  const gate = [0, 1, 2, 3].map((k) => sm((p - (k - 1) - FULL) / (1 - FULL)) * (1 - sm((p - k - SAIL) / (SHUT - SAIL)))) as Climb["gate"];
  if (p <= SAIL) gate[0] = 1;
  if (p >= 3) gate[3] = 1;
  const flow = p < 3 && q > SHUT && q < FULL ? Math.sin(Math.PI * clamp01((q - SHUT) / (FULL - SHUT))) : 0;
  return { x, y, lv, gate, fill: flow > 0 ? i : -1, flow };
};
const Gate: React.FC<{ x: number; j: number; open: number; sunk?: number }> = ({ x, j, open, sunk = 0 }) => { // rolls sideways into the wall behind, as in Panama's new locks
  const lo = j * LH - DEEP, hi = Math.min(3, j + 1) * LH + FB, z = -open * (WZ * 2 + 0.02), m = clay(GATE, { rough: 0.5 });
  return <group position={[x, -sunk, z]}><RBox at={[0, (lo + hi) / 2, 0]} size={[0.07, hi - lo, WZ * 2]} r={0.012} mat={m} />{[0.25, 0.5, 0.75].map((k) => <RBox key={k} at={[0, lo + (hi - lo) * k, 0]} size={[0.1, 0.03, WZ * 2]} r={0.01} mat={clay("#E39A12", { rough: 0.5 })} />)}</group>;
};
const pipePts = (j: number): V3[] => { const x = j * LC, up = j * LH - DEEP, lo = up - LH; return [[x + 0.42, up + 0.02, 0], [x + 0.4, up - 0.12, 0], [x + 0.3, up - 0.3, 0], [x + 0.06, lo - 0.17, 0], [x - 0.24, lo - 0.2, 0], [x - 0.42, lo - 0.12, 0], [x - 0.46, lo + 0.02, 0]]; };
const curve = (j: number) => keep(`pipe|${j}`, () => new THREE.CatmullRomCurve3(pipePts(j).map((p) => new THREE.Vector3(...p))));
// the pipe under gate j, drawn on the cut face; on: how far the valve is open
const Pipe: React.FC<{ j: number; on: number; t: number; show?: number }> = ({ j, on, t }) => {
  const c = curve(j), V = c.getPoint(0.5), n = 16;
  const ms = Array.from({ length: n }, (_, i) => { const u = (((i / n + t * 0.55) % 1) + 1) % 1, p = c.getPoint(u), s = 0.021 * on * Math.sin(Math.PI * Math.min(1, Math.min(u, 1 - u) * 6) / 2); return new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y + 0.02 * Math.sin(i * 2.4), WZ + 0.05), new THREE.Quaternion(), new THREE.Vector3(s, s, s).addScalar(1e-4)); });
  return (
    <group>
      <group position={[0, 0, WZ - 0.045]}><Tube name={`cp-out${j}`} pts={pipePts(j)} r={0.105} mat={clay(STONE, { rough: 0.9 })} /></group>
      <group position={[0, 0, WZ + 0.0]}><Tube name={`cp-in${j}`} pts={pipePts(j)} r={0.075} mat={clay(on > 0.03 ? "#3E9FDC" : "#6B7C92", { rough: 0.35 })} /></group>
      <Inst geo={SP(1)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} ms={ms} />
      <group position={[V.x, V.y, WZ + 0.09]} rotation={[0, 0, on * 1.5]}><mesh geometry={keep("valve", () => new THREE.TorusGeometry(0.085, 0.017, 12, 32))} material={clay(GATE)} castShadow /><Seg a={[-0.08, 0, 0]} b={[0.08, 0, 0]} r={0.013} mat={clay(GATE)} /><Seg a={[0, -0.08, 0]} b={[0, 0.08, 0]} r={0.013} mat={clay(GATE)} /></group>
    </group>
  );
};
const stairsGeo = (sea: number, lake: number) => build(`stairs|${sea}|${lake}`, () => {
  const p: Part[] = [], deep = -13, Z = WZ * 2, wall = 0.9;
  const ground = (x0: number, x1: number, y: number) => { // stone floor on earth, with the bank behind
    p.push({ g: BX(x1 - x0, 0.09, Z), c: STONE, at: [(x0 + x1) / 2, y - 0.045, 0] }, { g: BX(x1 - x0, y - 0.09 - deep, Z), c: EARTH, at: [(x0 + x1) / 2, (y - 0.09 + deep) / 2, 0] });
  };
  const bank = (x0: number, x1: number, y: number) => p.push({ g: BX(x1 - x0, y - deep, wall), c: STONE, at: [(x0 + x1) / 2, (y + deep) / 2, -WZ - wall / 2] }, { g: BX(x1 - x0, 0.05, 6), c: GRASS, at: [(x0 + x1) / 2, y - 0.03, -WZ - wall - 3] }, { g: BX(x1 - x0, y - 0.05 - deep, 6), c: GRASS, at: [(x0 + x1) / 2, (y - 0.05 + deep) / 2, -WZ - wall - 3] });
  ground(-sea, 0, -DEEP - 0.2); 
  for (let i = 0; i < 3; i++) { ground(i * LC, (i + 1) * LC, i * LH - DEEP); bank(i * LC, (i + 1) * LC, (i + 1) * LH + FB); }
  ground(3 * LC, 3 * LC + lake, 3 * LH - DEEP - 0.12);
  bank(-1.2, 0, 0.3);
  // rounded layers in the earth
  for (let i = 0; i < 26; i++) { const x = rnd(`509e${i}`, -sea * 0.4, 3 * LC + 1), y = rnd(`509f${i}`, -2.6, -0.8) + Math.max(0, x) / LC * LH * 0.8; p.push({ g: SP(1), c: i % 2 ? "#B78A5E" : "#DDBB92", at: [x, y, WZ - 0.01], s: [rnd(`509g${i}`, 0.04, 0.13), rnd(`509h${i}`, 0.03, 0.06), 0.025] }); }
  return p;
});
const trees = (n: number, seed: string, spot: (i: number) => V3 | null) => build(`trees|${seed}|${n}`, () => Array.from({ length: n }, (_, i): Part[] => {
  const q = spot(i); if (!q) return []; const s = rnd(`${seed}s${i}`, 0.7, 1.25);
  return [{ g: CY(0.022, 0.2), c: "#8A5F3F", at: [q[0], q[1] + 0.09 * s, q[2]], s: [s, s, s] }, { g: SP(1), c: ["#5FA04A", "#6FB055", "#4C8C43"][i % 3], at: [q[0], q[1] + 0.3 * s, q[2]], s: [0.14 * s, 0.17 * s, 0.14 * s] }, { g: SP(1), c: ["#6FB055", "#5FA04A"][i % 2], at: [q[0] + 0.07 * s, q[1] + 0.22 * s, q[2] + 0.04], s: [0.1 * s, 0.1 * s, 0.1 * s] }];
}).flat());
const stairTrees = () => trees(34, "509t", (i) => { const x = rnd(`509tx${i}`, 0.05, 3 * LC - 0.05), k = Math.floor(x / LC), z = rnd(`509tz${i}`, -5.4, -1.55); return [x, (k + 1) * LH + FB - 0.02, z]; });
// the green front of the hill that hides the stairs; down: 0 in place, 1 sunk away
// the way up the slope as it looks from outside: the ship is drawn on this line until the hill opens
export const wayY = (x: number) => edge(x, 0) + 0.03;
const edge = (x: number, low: number) => Math.min(3 * LH, Math.max(0, x / LC) * LH) - 0.1 - low + 0.035 * Math.sin(x * 3.1 + low * 5);
const SLOPES: [number, number, string][] = [[0, 0, "#9CCB68"], [0.62, 0.75, "#8DBE5B"], [1.45, 1.45, "#7DB050"]]; // how far below the ship's way, how far before it
const slope = (low: number): [number, number][] => [[-1.1, -9], ...Array.from({ length: 25 }, (_, i): [number, number] => { const x = -1.1 + (i * 7.4) / 24; return [x, edge(x, low)]; }), [6.3, -9]];
const slopeTrees = (k: number) => trees(9, `509f${k}`, (i) => { const x = -0.8 + i * 0.68 + rnd(`509fx${k}${i}`, -0.2, 0.2); return k === 0 ? null : [x, edge(x, SLOPES[k][0]) - 0.03, k ? 0.45 + 0.25 * (i % 2) : 0.62]; });
export const HillFront: React.FC<{ down: number }> = ({ down }) => down >= 0.999 ? null : (
  <group position={[0, -6.4 * down, WZ + 0.02]}>
    {/* the slope behind the ship, which hides the basins */}
    <group position={[0, 0, -WZ * 2 - 0.02]}><Puff name="hillback" pts={slope(-0.72)} smooth={false} depth={0.05} bevel={0.02} mat={clay("#B4DC80", { rough: 0.95 })} /></group>
    {SLOPES.map(([low, z, c], k) => <group key={k} position={[0, 0, z]}><Puff name={`hillfront${k}`} pts={slope(low)} smooth={false} depth={0.75} bevel={0.05} mat={clay(c, { rough: 0.95 })} /><group position={[0, 0, -0.3]}><Built g={slopeTrees(k)} /></group></group>)}
  </group>
);
const Open: React.FC<{ x: [number, number]; y: number }> = ({ x, y }) => <mesh position={[(x[0] + x[1]) / 2, y - 0.251, -WZ - 7]} scale={[x[1] - x[0], 0.5, 14]} geometry={BX(1, 1, 1)} material={gloss("#69B9E8", { rough: 0.15, coat: 0.6 })} receiveShadow />;
export const Stairs: React.FC<{ gates?: number;  c: Climb; t: number; sea?: number; lake?: number; ship?: boolean; drain?: number; children?: React.ReactNode }> = ({ c, t, sea = 7, lake = 7, ship = true, drain = 0, gates = 1, children }) => {
  const g = 0.035, bob = 0.004 * Math.sin(t * 1.7), z: [number, number] = [-WZ, WZ];
  return (
    <group>
      <Built g={stairsGeo(sea, lake)} /><Built g={stairTrees()} />
      <Water x={[-sea, -g]} y={[-DEEP - 0.2, 0]} z={z} /><Open x={[-sea, 0]} y={0} />
      {[0, 1, 2].map((i) => <Water key={i} x={[i * LC + g, (i + 1) * LC - g]} y={[i * LH - DEEP, c.lv[i] - (1 - gates) * 1.4]} z={z} />)}
      <Water x={[3 * LC + g, 3 * LC + lake]} y={[3 * LH - DEEP - 0.12, 3 * LH]} z={z} /><Open x={[3 * LC, 3 * LC + lake]} y={3 * LH} />
      {/* a gate that stands open leaves one sheet of water between the basins */}
      {[0, 1, 2, 3].map((j) => <React.Fragment key={j}><Gate x={j * LC} j={j} open={c.gate[j]} sunk={(1 - gates) * 0.9} />{c.gate[j] > 0.5 && gates > 0.9 ? <Water x={[j * LC - g, j * LC + g]} y={[j * LH - DEEP, j * LH]} z={z} /> : null}</React.Fragment>)}
      {[1, 2, 3].map((j) => <Pipe key={j} j={j} t={t} on={c.fill === j - 1 ? c.flow : 0} />)}
      {drain >= 0 ? <Pipe j={0} t={t} on={drain} /> : null}
      {c.flow > 0.05 ? <Inst geo={SP(1)} mat={clay("#FFFFFF", { opacity: 0.8 })} ms={Array.from({ length: 22 }, (_, i) => { const u = (((rnd(`509bu${i}`) + t * 0.9) % 1) + 1) % 1, lo = c.fill * LH - DEEP, x0 = (c.fill + 1) * LC - 0.46, s = (0.008 + 0.014 * rnd(`509bs${i}`)) * c.flow * Math.sin(Math.PI * u); return new THREE.Matrix4().compose(new THREE.Vector3(x0 + 0.24 * (rnd(`509bv${i}`) - 0.5) * (0.4 + u), lo + 0.02 + u * (c.lv[c.fill] - lo - 0.02), WZ * 0.9), new THREE.Quaternion(), new THREE.Vector3(s, s, s).addScalar(1e-4)); })} /> : null}
      {ship ? <Ship at={[c.x, c.y + bob, 0]} /> : null}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- the wheel: 1 = 10 m, the axle along z, boats sail in from the front at the bottom and out at the back at the top
export const WR = 1.2, AX = 1.78, TUB = { w: 0.62, l: 2.1, d: 0.2 }; // the tubs' water stands 24 m apart
const armGeo = () => keep("wheel-arm", () => {
  const up: [number, number][] = [[0.36, 0.2], [0.4, 0.55], [0.55, 0.92], [0.6, 1.25], [0.47, 1.58], [0.14, 1.77], [-0.28, 1.72], [-0.66, 1.42], [-0.93, 0.98], [-1.02, 0.6], [-0.78, 0.8], [-0.54, 0.76], [-0.38, 0.45]];
  const all = [...up, ...up.map(([x, y]) => [-x, -y] as [number, number])], line = new THREE.CatmullRomCurve3(all.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal").getPoints(220).map((q) => new THREE.Vector2(q.x, q.y));
  const s = new THREE.Shape(line);
  for (const k of [1, -1]) s.holes.push(new THREE.Path().absarc(0, k * WR, 0.45, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelOffset: -0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 48 }).translate(0, 0, -0.05);
});
const tubGeo = () => build("wheel-tub", () => {
  const { w, l, d } = TUB, p: Part[] = [{ g: BX(w, 0.05, l, 0.01), c: STEEL, at: [0, -d - 0.025, 0] }];
  for (const s of [-1, 1]) { p.push({ g: BX(0.035, d + 0.09, l, 0.008), c: STEEL, at: [s * (w / 2), -d / 2 + 0.02, 0] }); for (let i = 0; i < 9; i++) p.push({ g: BX(0.025, d + 0.05, 0.035), c: "#6A7F9B", at: [s * (w / 2 + 0.024), -d / 2 + 0.0, -l / 2 + 0.12 + i * (l - 0.24) / 8] }); }
  return p;
});
// one tub, its water level at the origin; front / back: how far its end gates are open
export const Tub: React.FC<{ at: V3; front?: number; back?: number; children?: React.ReactNode }> = ({ at, front = 0, back = 0, children }) => (
  <group position={at}>
    <Built g={tubGeo()} /><Water x={[-TUB.w / 2 + 0.016, TUB.w / 2 - 0.016]} y={[-TUB.d, 0]} z={[-TUB.l / 2, TUB.l / 2]} />
    {([[1, front], [-1, back]] as const).map(([s, o]) => <RBox key={s} at={[0, -TUB.d / 2 + 0.03 - o * 0.27, s * (TUB.l / 2 - 0.005)]} size={[TUB.w - 0.04, TUB.d + 0.08, 0.035]} r={0.008} mat={clay(GATE)} />)}
    {children}
  </group>
);
const site = () => build("wheel-site", () => {
  const p: Part[] = [], top = AX + WR, z0 = -TUB.l / 2 - 0.02;
  // the pier that carries the axle, and the channel in the air that leads away
  p.push({ g: BX(0.62, AX + 0.3, 0.34, 0.05), c: STONE, at: [0, (AX + 0.3) / 2 - 0.35, -1.36] });
  p.push({ g: BX(0.76, 0.07, 14), c: STONE, at: [0, top - TUB.d - 0.035, z0 - 7] });
  for (const s of [-1, 1]) p.push({ g: BX(0.07, TUB.d + 0.17, 14), c: STONE, at: [s * 0.345, top - TUB.d / 2 + 0.035, z0 - 7] });
  for (let i = 0; i < 5; i++) { const z = z0 - 1.6 - i * 2.4; p.push({ g: new THREE.TorusGeometry(0.62, 0.09, 14, 48), c: STONE, at: [0, top - 0.05, z] }, { g: BX(0.3, top - 0.4, 0.22, 0.05), c: STONE, at: [0, (top - 0.65) / 2 - 0.2, z] }); }
  // the pool in front: its quay and the dry pit under the wheel
  const lo = AX - WR; 
  p.push({ g: BX(9, 0.5, 16), c: GRASS, at: [-6.14, lo - 0.1, -6.9] }, { g: BX(9, 0.5, 16), c: GRASS, at: [6.14, lo - 0.1, -6.9] }, { g: BX(3.3, 0.3, 14), c: "#D9CDBB", at: [0, -0.02 - 0.15, -5.9] });
  for (const s of [-1, 1]) p.push({ g: BX(0.16, 0.95, 16), c: STONE, at: [s * 1.6, lo - 0.3, -6.9] }, { g: BX(9, 0.95, 0.16), c: STONE, at: [s * 6.1, lo - 0.3, 1.09] });
  p.push({ g: BX(1.3, 0.9, 0.09), c: STONE, at: [-0.97, lo - 0.31, 1.12] }, { g: BX(1.3, 0.9, 0.09), c: STONE, at: [0.97, lo - 0.31, 1.12] }, { g: BX(0.7, 0.55, 0.09), c: STONE, at: [0, lo - TUB.d - 0.28, 1.12] });
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x = s * rnd(`509wx${i}${s}`, 2.0, 4.6), z = rnd(`509wz${i}${s}`, -9, 0.6), k = rnd(`509wk${i}${s}`, 0.9, 1.6); p.push({ g: CY(0.03, 0.3), c: "#8A5F3F", at: [x, lo + 0.28, z] }, { g: SP(1), c: i % 2 ? "#5FA04A" : "#6FB055", at: [x, lo + 0.55, z], s: [0.2 * k, 0.26 * k, 0.2 * k] }); }
  return p;
});
export type WheelS = { a: number; boat: [number, number, number] | null; low?: number; high?: number };
// a: how far the arms have turned (0 = tub A at the bottom, PI = at the top); low / high: the gates between the tubs and the pool / the channel
export const tubAt = (a: number, k: 0 | 1): V3 => { const q = a + (k ? 0 : Math.PI); return [WR * Math.sin(q), AX + WR * Math.cos(q), 0]; };
export const Wheel: React.FC<{ a: number; low?: number; high?: number; boatZ?: number; t: number; mark?: number }> = ({ a, low = 0, high = 0, boatZ = 5, t, mark = 0 }) => {
  const A = tubAt(a, 0), B = tubAt(a, 1), top = AX + WR, lo = AX - WR, inTub = Math.abs(boatZ) < 1.0, bot = a < 0.01, up = a > Math.PI - 0.01;
  return (
    <group>
      <Built g={site()} />
      <Water x={[-12, 12]} y={[lo - 0.75, lo]} z={[1.165, 16]} /><RBox at={[0, lo - 1.9, 8.6]} size={[24, 2.3, 14.8]} r={0.02} mat={clay("#4E9BC9", { rough: 0.6 })} />
      <Water x={[-0.31, 0.31]} y={[top - TUB.d, top]} z={[-15, -TUB.l / 2 - 0.045]} />
      {/* the gates of the pool and of the channel */}
      <RBox at={[0, lo - TUB.d / 2 + 0.03 - 0.27 * low, 1.12]} size={[0.62, TUB.d + 0.08, 0.05]} r={0.008} mat={clay("#E39A12")} />
      <RBox at={[0, top - TUB.d / 2 + 0.03 - 0.27 * high, -TUB.l / 2 - 0.06]} size={[0.62, TUB.d + 0.08, 0.05]} r={0.008} mat={clay("#E39A12")} />
      <group position={[0, AX, 0]} rotation={[0, 0, -a]}>
        {[-0.94, 0.94].map((z) => <mesh key={z} geometry={armGeo()} position={[0, 0, z]} material={clay("#D5DEEA", { rough: 0.4, coat: 0.3 })} castShadow receiveShadow />)}
        <mesh rotation={[Math.PI / 2, 0, 0]} geometry={CY(0.2, 2.3, 40)} material={metal("#AEBBCB")} castShadow receiveShadow />
        {[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} at={[0.11 * Math.cos(i * 1.047), 0.11 * Math.sin(i * 1.047), 1.15]} r={0.022} mat={clay("#5B6B80")} />)}
      </group>
      <Tub at={A} front={bot ? low : 0} back={up ? high : 0}>{inTub && !(up && boatZ < -0.02) && !(bot && boatZ > 0.02) ? <Boat at={[0, 0, boatZ]} yaw={Math.PI / 2} s={0.98} /> : null}</Tub>
      <Tub at={B} front={up ? low : 0} back={bot ? high : 0} />
      {!(inTub && !(up && boatZ < -0.02) && !(bot && boatZ > 0.02)) ? <Boat at={[0, (up ? top : lo) + 0.004 * Math.sin(t * 2), boatZ]} yaw={Math.PI / 2} s={0.98} /> : null}
      {mark > 0.02 ? <mesh position={[A[0], A[1], 1.02]} geometry={keep("wm", () => new THREE.TorusGeometry(0.47, 0.022, 12, 60))} material={gloss(SHIP)} scale={mark} /> : null}
    </group>
  );
};
