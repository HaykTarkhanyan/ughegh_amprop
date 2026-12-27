// A petrol pump nozzle cut open, in a filler neck with a tank under it. Everything is drawn from one state (`Noz`), so the lever, the valve, the petrol, the air and
// the sheet over the suction chamber always agree. Built after US patents 2,582,195 (Duerr, 1952) and 4,658,987 (Fink, 1987), simplified: one valve, two balls.
// First used in fuel_nozzle.
// One colour, one meaning: amber = petrol, blue = air, red = the sheet and its pin, slate = the lever and the post it leans on, violet (SOUND) = the click.
// 1 unit = 10 cm (scale 0.1 puts it into a scene in metres). The body lies along x: spout to the left and down, hose on the right; the cut plane is z 0.1.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, RBox, Seg, Tube, clay, fade, gloss, metal } from "../studio";
import { Inst, Streaks, ball1, rnd, stretched } from "./air";
import { SP, build, Built, once, painted, stick } from "./merge";
import { ss } from "./bighand";

export const PETROL = "#F2A20C", PETROL_HI = "#FFD98A", AIRC = "#2C8FE0", AIR_PALE = "#D3ECFB", SHEET = "#D7263D", POST = "#4A5670", GREEN = "#2F9E6E", CUTC = "#D5EDE1", CARC = "#5C6F9E";
type P2 = [number, number];

// ---------------------------------------------------------------- the state
// level: y of the petrol; flow: 0-1 runs through the open valve; air: 0-1 comes in through the small hole; mem: 0-1 the sheet pulled up; balls: 0-1 slid inwards;
// drop: 0-1 the post has gone down; sq: 0-1 the lever's hand end is up
export type Noz = { level: number; flow: number; air: number; mem: number; balls: number; drop: number; sq: number };
const PX = 0.55, VX = 1.35, HX = 3.0, DROP = 0.27;
export const leverY = (n: Noz, x: number) => lerp(-1.24 - DROP * n.drop, lerp(-1.84, -1.29, n.sq), (x - PX) / (HX - PX));
export const liftOf = (n: Noz) => Math.max(0, leverY(n, VX) + 1.436);

// ---------------------------------------------------------------- flat shapes
const flat = (name: string, pts: () => P2[], d: number, bevel = 0.018) => once(`nz|${name}|${d}`, () => {
  const s = new THREE.Shape(pts().map((p) => new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1 }).translate(0, 0, bevel);
});
const Flat: React.FC<{ name: string; pts: () => P2[]; z: number; d: number; bevel?: number; mat: THREE.Material; shadow?: boolean }> = ({ name, pts, z, d, bevel, mat, shadow = true }) => <mesh geometry={flat(name, pts, d, bevel)} position={[0, 0, z]} material={mat} castShadow={shadow} receiveShadow />;
// corners rounded with radius r (every corner, or only the listed ones)
const rounded = (pts: P2[], r: number | number[]): P2[] => pts.flatMap((p, i) => {
  const R = typeof r === "number" ? r : r[i] ?? 0, a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
  if (R <= 0) return [p];
  const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(R, la * 0.48, lb * 0.48);
  const A: P2 = [p[0] + ((a[0] - p[0]) * k) / la, p[1] + ((a[1] - p[1]) * k) / la], B: P2 = [p[0] + ((b[0] - p[0]) * k) / lb, p[1] + ((b[1] - p[1]) * k) / lb];
  return Array.from({ length: 7 }, (_, j): P2 => { const u = j / 6, v = 1 - u; return [v * v * A[0] + 2 * u * v * p[0] + u * u * B[0], v * v * A[1] + 2 * u * v * p[1] + u * u * B[1]]; });
});

// ---------------------------------------------------------------- the body
const OUT: P2[] = [[-0.06, 0.38], [0.72, 0.52], [0.95, 0.92], [1.94, 0.92], [2.12, 0.52], [3.4, 0.44], [3.4, -0.32], [1.9, -0.34], [1.14, -0.34], [1.1, -1.1], [0, -1.1], [-0.06, -0.3]];
const UPPER: P2[] = [[0, 0.18], [0.3, 0.17], [0.47, 0.1], [0.63, 0.1], [0.85, 0.2], [1.2, 0.2], [1.2, 0.3], [1.05, 0.3], [1.05, 0.74], [1.65, 0.74], [1.65, 0.6], [1.95, 0.58], [2.3, 0.28], [3.38, 0.26], [3.38, 0.4], [2.09, 0.48], [1.91, 0.88], [0.98, 0.88], [0.75, 0.48], [0, 0.35]];
const LEFT: P2[] = [[0, -0.08], [0, -1.06], [0.39, -1.06], [0.39, -0.83], [0.325, -0.83], [0.325, -0.65], [0.39, -0.65], [0.39, -0.56], [0.16, -0.56], [0.16, -0.2], [0.5, -0.2], [0.5, 0], [0.45, 0], [0.3, -0.06]];
const RIGHT: P2[] = [[0.6, 0], [0.6, -0.2], [0.94, -0.2], [0.94, -0.56], [0.71, -0.56], [0.71, -0.65], [0.775, -0.65], [0.775, -0.83], [0.71, -0.83], [0.71, -1.06], [1.06, -1.06], [1.1, -0.3], [1.9, -0.3], [3.38, -0.28], [3.38, -0.04], [2.3, -0.02], [1.95, 0.28], [1.65, 0.3], [1.5, 0.3], [1.5, 0.2], [1.55, 0.2], [1.55, -0.1], [0.9, -0.1], [0.65, 0]];
const INFLOW: P2[] = [[3.38, 0.26], [2.3, 0.28], [1.95, 0.58], [1.65, 0.6], [1.65, 0.74], [1.05, 0.74], [1.05, 0.3], [1.2, 0.3], [1.2, 0.2], [1.5, 0.2], [1.5, 0.3], [1.65, 0.3], [1.95, 0.28], [2.3, -0.02], [3.38, -0.04]];
const OUTFLOW: P2[] = [[1.2, 0.2], [0.85, 0.2], [0.63, 0.1], [0.47, 0.1], [0.3, 0.17], [0, 0.18], [-0.06, 0.18], [-0.06, -0.08], [0, -0.08], [0.3, -0.06], [0.45, 0], [0.65, 0], [0.9, -0.1], [1.55, -0.1], [1.55, 0.2]];

// ---------------------------------------------------------------- the spout: a path, and strips beside it (+ is its lower, inner side)
const D2: P2 = [-0.6, -0.8], LEN = 1.35, SR = 0.17, SI = 0.13;
export const TIP: P2 = [-0.76 + D2[0] * LEN, -0.32 + D2[1] * LEN];
const PATH = () => once("nz|path", () => {
  const bend = new THREE.CatmullRomCurve3([[0.12, 0.05], [0, 0.05], [-0.33, 0.03], [-0.58, -0.1], [-0.76, -0.32], [-0.88, -0.48]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal").getPoints(80).filter((p) => p.x <= 0 && p.x >= -0.76);
  const P: P2[] = [...bend.map((p): P2 => [p.x, p.y]), ...Array.from({ length: 40 }, (_, i): P2 => [-0.76 + (D2[0] * LEN * (i + 1)) / 40, -0.32 + (D2[1] * LEN * (i + 1)) / 40])];
  const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, s, L: s[s.length - 1] };
});
export const spoutAt = (u: number, off = 0): P2 => {
  const { P, s, L } = PATH(), q = clamp01(u) * L;
  let i = 0; while (i < P.length - 2 && s[i + 1] < q) i++;
  const k = (q - s[i]) / Math.max(1e-6, s[i + 1] - s[i]), dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy);
  return [P[i][0] + dx * k - (dy / l) * off, P[i][1] + dy * k + (dx / l) * off];
};
const strip = (a: number, b: number, u0 = 0, u1 = 1) => (): P2[] => { const N = 50, us = Array.from({ length: N + 1 }, (_, i) => lerp(u0, u1, i / N)); return [...us.map((u) => spoutAt(u, a)), ...us.slice().reverse().map((u) => spoutAt(u, b))]; };
const UH = 0.885; // where along the spout the small hole is
export const HOLE: P2 = spoutAt(UH, SR - 0.01);
const tubePts = (): V3[] => [[HOLE[0], HOLE[1], 0.11], ...[UH - 0.035, 0.8, 0.65, 0.5, 0.38, 0.28, 0.18, 0.08, 0.02].map((u): V3 => { const p = spoutAt(u, SI - 0.045); return [p[0], p[1], 0.11]; }), [0.05, -0.16, 0.11], [0.12, -0.28, 0.11], [0.2, -0.31, 0.11]];
const airCurve = () => once("nz|air", () => new THREE.CatmullRomCurve3(tubePts().map((p) => new THREE.Vector3(...p)), false, "centripetal"));
export const airAt = (u: number): V3 => { const p = airCurve().getPointAt(clamp01(u)); return [p.x, p.y, p.z]; };

// the way of the petrol: a streak's u is time, so it runs fast where the way is narrow
type Way = { p: P2; h: number };
const WAY = () => once("nz|way", () => {
  const w: Way[] = [{ p: [3.38, 0.11], h: 0.13 }, { p: [2.3, 0.13], h: 0.13 }, { p: [1.95, 0.43], h: 0.13 }, { p: [1.66, 0.46], h: 0.13 }, { p: [1.48, 0.36], h: 0.05 }, { p: [1.42, 0.24], h: 0.06 }, { p: [1.25, 0.08], h: 0.09 }, { p: [0.9, 0.05], h: 0.12 }, { p: [0.66, 0.05], h: 0.035 }, { p: [0.45, 0.05], h: 0.035 }, { p: [0.25, 0.055], h: 0.1 }, ...Array.from({ length: 26 }, (_, i): Way => ({ p: spoutAt(i / 25), h: 0.1 }))];
  const T = [0]; for (let i = 1; i < w.length; i++) T.push(T[i - 1] + Math.hypot(w[i].p[0] - w[i - 1].p[0], w[i].p[1] - w[i - 1].p[1]) * (w[i].h + w[i - 1].h));
  return { w, T, L: T[T.length - 1] };
});
const wayAt = (u: number, off: number): V3 => {
  const { w, T, L } = WAY(), q = clamp01(u) * L;
  let i = 0; while (i < w.length - 2 && T[i + 1] < q) i++;
  const k = (q - T[i]) / Math.max(1e-6, T[i + 1] - T[i]), a = w[i], b = w[i + 1], dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], l = Math.hypot(dx, dy) || 1, h = lerp(a.h, b.h, k) * off;
  return [a.p[0] + dx * k - (dy / l) * h, a.p[1] + dy * k + (dx / l) * h, 0.075];
};

// ---------------------------------------------------------------- the filler neck and the tank
const NK = 0.75, PANEL = -0.62, TOP = -1.95, BOT = -2.75, TL = -3.1, TR = -0.98;
const neckL = (y: number) => PANEL - (0.46 - y) * NK, neckR = (y: number) => PANEL - (-0.74 - y) * NK;
export const FULL_Y = -1.16, HALF_Y = -2.42;
const tankSide = (y: number) => { const d = 0.16, a = Math.min(y - BOT, TOP - y); return a >= d ? 0 : d - Math.sqrt(Math.max(0, d * d - (d - Math.max(0, a)) ** 2)); };
const poolPts = (level: number) => (): P2[] => {
  const ys: number[] = []; for (let y = BOT; y < Math.min(level, TOP); y += 0.02) ys.push(y); ys.push(Math.min(level, TOP));
  const L: P2[] = ys.map((y) => [TL + tankSide(y), y]), R: P2[] = ys.map((y) => [TR - tankSide(y), y]);
  if (level > TOP) { L.push([neckL(TOP), TOP], [neckL(level), level]); R.push([neckR(TOP), TOP], [level > -0.74 ? PANEL : neckR(level), level]); }
  return [...R, ...L.reverse()];
};
const wallGeo = () => build("nz|walls", () => {
  const c = "#7E8AA6", z = -0.05, r = 0.036;
  const lines: P2[][] = [[[PANEL, 0.46], [neckL(TOP), TOP], [TL + 0.16, TOP], [TL + 0.05, TOP - 0.05], [TL, TOP - 0.16], [TL, BOT + 0.16], [TL + 0.05, BOT + 0.05], [TL + 0.16, BOT], [TR - 0.16, BOT], [TR - 0.05, BOT + 0.05], [TR, BOT + 0.16], [TR, TOP - 0.16], [TR - 0.05, TOP - 0.05], [TR - 0.16, TOP], [neckR(TOP), TOP], [PANEL, -0.74]]];
  return lines.flatMap((l) => l.flatMap((p, i) => [...(i ? [stick([l[i - 1][0], l[i - 1][1], z], [p[0], p[1], z], r, r, c)] : []), { g: SP(r), c, at: [p[0], p[1], z] as V3 }]));
});
const q = (x: number, n: number) => Math.round(x * n) / n;
export const Tank: React.FC<{ level: number; t: number; back?: number }> = ({ level, t, back = 1 }) => {
  const L = q(level, 60);
  return (
    <group>
      {back > 0.02 ? <Flat name="tankback" pts={() => poolPts(0.2)()} z={-0.42} d={0.06} mat={fade("#FFFFFF", 0.92 * back, { rough: 0.9 })} shadow={false} /> : null}
      <Built g={wallGeo()} mat={painted(0.5)} />
      {level > BOT + 0.05 ? <Flat name={`pool|${L}`} pts={poolPts(L)} z={-0.34} d={0.36} bevel={0.012} mat={gloss(PETROL, { rough: 0.22 })} /> : null}
      {level > BOT + 0.05 ? <Flat name={`poolline|${L}`} pts={() => { const a = L > TOP ? neckL(L) : TL + tankSide(L), b = L > TOP ? neckR(L) : TR - tankSide(L), w = 0.012 * Math.sin(t * 5); return [[a + 0.02, L - 0.03], [b - 0.02, L - 0.03], [b - 0.02, L + 0.004 + w * 0], [a + 0.02, L + 0.004]]; }} z={-0.33} d={0.37} bevel={0.006} mat={gloss(PETROL_HI)} shadow={false} /> : null}
    </group>
  );
};
// petrol falling out of the spout down to the level
const jetPts = (level: number): V3[] => { const out: V3[] = []; for (let s = 0; s <= 3; s += 0.06) { const y = TIP[1] - 0.44 * s - 0.55 * s * s; out.push([TIP[0] - 0.33 * s, Math.max(y, level - 0.04), 0.0]); if (y <= level) break; } return out; };
export const Jet: React.FC<{ level: number; t: number; k: number }> = ({ level, t, k }) => {
  if (k < 0.03 || level > TIP[1] - 0.1) return null;
  const L = q(level, 25), pts = jetPts(L), r = Math.max(0.02, q(0.115 * k, 60)), end = pts[pts.length - 1];
  return (
    <group>
      <Tube name={`jet${L}`} pts={pts} r={r} mat={gloss(PETROL, { rough: 0.2 })} />
      <Streaks t={t} n={9} seed="jet" path={(i, u) => { const j = u * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(j)), f = j - a, o = (rnd(`jo${i}`) - 0.5) * 0.13; return [lerp(pts[a][0], pts[a + 1][0], f) + o, lerp(pts[a][1], pts[a + 1][1], f), 0.1]; }} speed={2.2} du={0.16} r={0.012} mat={clay(PETROL_HI, { emissive: PETROL_HI, glow: 0.3 })} k={k} />
      {/* rings and drops where it lands */}
      <Inst geo={ball1()} mat={gloss(PETROL)} ms={Array.from({ length: 12 }, (_, i) => { const u = (t * 1.7 + rnd(`sp${i}`)) % 1, d = (rnd(`sq${i}`) - 0.5) * 1.1; const p: V3 = [end[0] + d * u, L + 0.4 * u * (1 - u) * (1 + rnd(`sr${i}`)), 0.04]; const s = 0.028 * (1 - 0.5 * u) * k; return stretched(p, [p[0] + 0.001, p[1], p[2]], s); })} />
    </group>
  );
};

// ---------------------------------------------------------------- the nozzle
const helix = () => once("nz|helix", () => { const p: THREE.Vector3[] = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2 * 5; p.push(new THREE.Vector3(Math.cos(a) * 0.17, i / 160, Math.sin(a) * 0.09)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 260, 0.022, 8, false); });
const memPts = (h: number) => (): P2[] => { const N = 30, f = (u: number) => -0.42 + h * Math.sin(Math.PI * u) ** 0.8, us = Array.from({ length: N + 1 }, (_, i) => i / N); return [...us.map((u): P2 => [lerp(0.13, 0.97, u), f(u) + 0.024]), ...us.slice().reverse().map((u): P2 => [lerp(0.13, 0.97, u), f(u) - 0.024])]; };
const memH = (m: number) => -0.03 + 0.17 * m;
export const PARTS = { throat: [0.55, 0.05, 0.1] as V3, sheet: [0.55, -0.42, 0.14] as V3, ball: [PX + 0.13, -0.74, 0.16] as V3, post: [PX, -1.1, 0.16] as V3, valve: [VX, 0.36, 0.14] as V3, hole: [HOLE[0], HOLE[1], 0.14] as V3 };
export const Nozzle: React.FC<{ n: Noz; t: number; cut: number; run?: number; guard?: number; hose?: boolean; wet?: number; seam?: number }> = ({ n, t, cut, run = t, guard = 1, hose = true, wet = n.flow }) => {
  const lift = liftOf(n), h = q(memH(n.mem), 100), yp = -DROP * n.drop, yf = leverY(n, PX), yh = leverY(n, HX), pin = -0.42 + h;
  const bx = lerp(0.133, 0.077, n.balls), shell = 1 - cut, open = cut > 0.02;
  const steel = metal("#AEB7C4"), slate = clay(POST, { rough: 0.45 }), red = gloss(SHEET), pale = clay(CUTC, { rough: 0.75 });
  return (
    <group>
      {/* the back half */}
      <Flat name="back" pts={() => rounded(OUT, 0.09)} z={-0.42} d={0.32} bevel={0.05} mat={clay(GREEN, { rough: 0.45 })} />
      {open ? (
        <>
          <Flat name="well" pts={() => rounded(OUT.map(([x, y]): P2 => [x * 0.985 + 0.015, y * 0.97 - 0.002]), 0.08)} z={-0.11} d={0.03} bevel={0.005} mat={clay("#F4FBF8")} shadow={false} />
          <Flat name="upper" pts={() => UPPER} z={-0.09} d={0.19} mat={pale} />
          <Flat name="left" pts={() => LEFT} z={-0.09} d={0.19} mat={pale} />
          <Flat name="right" pts={() => RIGHT} z={-0.09} d={0.19} mat={pale} />
          <Flat name="in" pts={() => INFLOW} z={-0.09} d={0.13} bevel={0.004} mat={gloss(PETROL, { rough: 0.22 })} shadow={false} />
          {wet > 0.03 ? <Flat name="out" pts={() => OUTFLOW} z={-0.09} d={0.13} bevel={0.004} mat={wet > 0.97 ? gloss(PETROL, { rough: 0.22 }) : fade(PETROL, wet)} shadow={false} /> : null}
          {/* the spout: its back, the petrol, the two walls */}
          <Flat name="spback" pts={strip(-SR, SR)} z={-0.16} d={0.06} bevel={0.01} mat={metal("#C9D0DA")} />
          {wet > 0.03 ? <Flat name="sppet" pts={strip(-SI, SI)} z={-0.09} d={0.13} bevel={0.004} mat={wet > 0.97 ? gloss(PETROL, { rough: 0.22 }) : fade(PETROL, wet)} shadow={false} /> : null}
          <Flat name="spw1" pts={strip(-SR, -SI)} z={-0.12} d={0.22} bevel={0.01} mat={steel} />
          <Flat name="spw2" pts={strip(SI, SR, 0, UH - 0.028)} z={-0.12} d={0.22} bevel={0.01} mat={steel} />
          <Flat name="spw3" pts={strip(SI, SR, UH + 0.028, 1)} z={-0.12} d={0.22} bevel={0.01} mat={steel} />
          <Streaks t={run} n={26} seed="pet" path={(i, u) => wayAt(u, (rnd(`po${i}`) - 0.5) * 1.5)} speed={0.42} du={0.035} r={0.013} mat={clay(PETROL_HI, { emissive: PETROL_HI, glow: 0.35 })} k={n.flow} />
          {/* the thin air tube and what runs in it */}
          <Tube name="nzair" pts={tubePts()} r={0.04} mat={clay(AIR_PALE, { rough: 0.35 })} />
          <Streaks t={run} n={11} seed="air" path={(_, u) => { const p = airAt(u); return [p[0], p[1], 0.142]; }} speed={0.5} du={0.05} r={0.019} mat={clay(AIRC, { emissive: AIRC, glow: 0.3 })} k={n.air} />
          <Streaks t={run} n={9} seed="airin" path={(i, u) => { const a = -0.95 + 1.5 * rnd(`ai${i}`), d = 0.34 * (1 - u); return [HOLE[0] + Math.cos(a) * d, HOLE[1] + Math.sin(a) * d * 0.9, 0.12]; }} speed={1.1} du={0.22} r={0.014} mat={clay(AIRC, { emissive: AIRC, glow: 0.3 })} k={n.air} />
          {/* air through the chamber into the narrow place, then away with the petrol as bubbles */}
          <Streaks t={run} n={9} seed="aich" path={(i, u) => { const o = (rnd(`ac${i}`) - 0.5) * 0.12, k = u * 3, a: V3[] = [[0.2, -0.31, 0.1], [0.4, -0.3 + o * 0.6, 0.1], [0.55, -0.18, 0.1], [0.55, 0.03, 0.1]], j = Math.min(2, Math.floor(k)), f = k - j; return [lerp(a[j][0], a[j + 1][0], f), lerp(a[j][1], a[j + 1][1], f), 0.1]; }} speed={0.9} du={0.09} r={0.015} mat={clay(AIRC, { emissive: AIRC, glow: 0.3 })} k={n.air} />
          <Inst geo={ball1()} mat={gloss("#BFE4FB")} ms={Array.from({ length: 14 }, (_, i) => { const u = (run * 0.5 + rnd(`bu${i}`)) % 1, p = u < 0.14 ? ([0.52 - u * 3.6, 0.05, 0.08] as P2 | V3) : spoutAt((u - 0.14) / 0.86, (rnd(`bo${i}`) - 0.5) * 0.12), s = (0.014 + 0.01 * rnd(`br${i}`)) * n.air * n.flow; return stretched([p[0], p[1], 0.075], [p[0] + 0.001, p[1], 0.075], Math.max(1e-4, s)); })} />
          <mesh position={[HOLE[0], HOLE[1], 0.115]} material={clay("#24364F")}><torusGeometry args={[0.05, 0.013, 10, 30]} /></mesh>
          {/* the sheet, its pin, the two balls, the hollow post */}
          <Flat name={`mem${h}`} pts={memPts(h)} z={-0.09} d={0.21} bevel={0.012} mat={red} />
          <Seg a={[PX, pin, 0.06]} b={[PX, pin - 0.33, 0.06]} r={0.056} mat={red} />
          <RBox at={[PX - 0.115, -0.63 + yp, 0.05]} size={[0.075, 0.07, 0.14]} r={0.015} mat={slate} />
          <RBox at={[PX + 0.115, -0.63 + yp, 0.05]} size={[0.075, 0.07, 0.14]} r={0.015} mat={slate} />
          <RBox at={[PX - 0.115, -0.87 + yp, 0.05]} size={[0.075, 0.1, 0.14]} r={0.015} mat={slate} />
          <RBox at={[PX + 0.115, -0.87 + yp, 0.05]} size={[0.075, 0.1, 0.14]} r={0.015} mat={slate} />
          <RBox at={[PX, -1.03 + yp, 0.05]} size={[0.305, 0.24, 0.14]} r={0.03} mat={slate} />
          {[-1, 1].map((s) => <Ball key={s} at={[PX + s * bx, -0.74 + yp, 0.09]} r={0.076} mat={metal("#E9EDF2", { rough: 0.18 })} />)}
          {/* the valve on its seat and the spring that shuts it */}
          <RBox at={[VX, 0.335 + lift, 0.03]} size={[0.46, 0.07, 0.16]} r={0.03} mat={steel} />
          <RBox at={[VX, 0.285 + lift, 0.03]} size={[0.26, 0.05, 0.13]} r={0.02} mat={clay("#3B3642")} />
          <mesh geometry={helix()} position={[VX, 0.37 + lift, 0.05]} scale={[1, 0.37 - lift, 1]} material={metal("#8F99A8")} castShadow />
        </>
      ) : null}
      <Seg a={[VX, 0.26 + lift, 0.06]} b={[VX, leverY(n, VX) + 0.09, 0.06]} r={0.036} mat={steel} />
      <Seg a={[PX, -1.12 + yp, 0.04]} b={[PX, yf, 0.04]} r={0.1} mat={slate} />
      <Seg a={[PX, yf, 0.03]} b={[1.7, leverY(n, 1.7), 0.03]} r={0.075} mat={slate} />
      <Seg a={[1.7, leverY(n, 1.7), 0.03]} b={[HX, yh, 0.03]} r={0.075} r2={0.095} mat={slate} />
      <Ball at={[PX, yf, 0.12]} r={0.05} mat={steel} />
      {guard > 0.03 ? (
        <>
          <Tube name="nzguard" pts={[[1.0, -0.9, -0.12], [1.02, -1.5, -0.12], [1.12, -2.0, -0.12], [1.5, -2.16, -0.12], [2.6, -2.16, -0.12], [3.16, -2.0, -0.12], [3.3, -1.3, -0.12], [3.32, -0.2, -0.12]]} r={0.075} mat={guard > 0.97 ? clay("#3B3642") : fade("#3B3642", guard)} />
          {/* the catch that holds the lever up without a hand */}
          <Seg a={[2.78, -2.14, -0.02]} b={[lerp(2.45, 2.78, n.sq), lerp(-1.95, leverY(n, 2.78) - 0.1, n.sq), -0.02]} r={0.04} mat={guard > 0.97 ? steel : fade("#AEB7C4", guard)} />
        </>
      ) : null}
      {/* the closed front half */}
      {shell > 0.02 ? (
        <>
          <Flat name="front" pts={() => rounded(OUT, 0.09)} z={0.1} d={0.32} bevel={0.1} mat={shell > 0.98 ? clay(GREEN, { rough: 0.45 }) : fade(GREEN, shell, { rough: 0.45 })} shadow={shell > 0.5} />
          <Tube name="nzspout" pts={Array.from({ length: 14 }, (_, i): V3 => { const p = spoutAt(i / 13); return [p[0], p[1], 0]; })} r={SR} mat={shell > 0.98 ? steel : fade("#AEB7C4", shell, { metal: 0.75, rough: 0.32 })} shadow={shell > 0.5} />
        </>
      ) : null}
      {hose ? (
        <>
          <Seg a={[3.38, 0.08, -0.02]} b={[3.62, 0.1, -0.02]} r={0.25} mat={clay("#3B3642")} />
          <Tube name="nzhose" pts={[[3.5, 0.09, -0.02], [4.0, 0.16, -0.05], [4.5, 0.55, -0.1], [4.75, 1.4, -0.2], [4.8, 3.4, -0.4]]} r={0.2} mat={clay("#3B3642", { rough: 0.7 })} />
        </>
      ) : null}
    </group>
  );
};

// the side of the car the spout goes through: cut at z 0, its front half goes with `cut`
export const CarSide: React.FC<{ cut: number }> = ({ cut }) => {
  const k = 1 - cut, m = (c: string) => (k > 0.98 ? clay(c, { rough: 0.4, coat: 0.4 }) : fade(c, k, { rough: 0.4 }));
  return (
    <group>
      <RBox at={[PANEL, 1.02, -0.32]} size={[0.09, 1.12, 0.6]} r={0.03} mat={clay(CARC, { rough: 0.4, coat: 0.4 })} />
      <RBox at={[PANEL, -1.72, -0.32]} size={[0.09, 1.96, 0.6]} r={0.03} mat={clay(CARC, { rough: 0.4, coat: 0.4 })} />
      {k > 0.02 ? (
        <>
          <RBox at={[PANEL + 0.004, -1.9, -4]} size={[0.1, 7.2, 22]} r={0.04} mat={m(CARC)} shadow={k > 0.5} />
          <mesh position={[PANEL + 0.062, -0.14, 0]} rotation={[0, Math.PI / 2, 0]} material={m("#2A3146")}><circleGeometry args={[0.62, 48]} /></mesh>
          <mesh position={[PANEL + 0.06, -0.14, 0]} rotation={[0, Math.PI / 2, 0]} material={m("#8494BF")}><torusGeometry args={[0.64, 0.05, 12, 60]} /></mesh>
          <group position={[PANEL + 0.1, -0.14, -0.66]} rotation={[0, 0.5, 0]}><mesh rotation={[0, 0, Math.PI / 2]} position={[0.02, 0, -0.62]} material={m(CARC)}><cylinderGeometry args={[0.62, 0.62, 0.07, 48]} /></mesh></group>
        </>
      ) : null}
    </group>
  );
};
// a tongue of petrol jumps up from the tank against the small hole, with drops around it; k 0-1 the way up, 1-2 falls back
export const Splash: React.FC<{ level: number; k: number }> = ({ level, k }) => {
  if (k <= 0.01 || k >= 1.99) return null;
  const up = k < 1 ? 1 - (1 - k) ** 2 : 1 - (k - 1) ** 2, N = 44;
  const at = (u: number): P2 => { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return [a * -1.46 + b * -1.5 + c * (HOLE[0] + 0.0), a * (level + 0.03) + b * -1.7 + c * (HOLE[1] - 0.01)]; };
  return (
    <group>
      <Inst geo={ball1()} mat={gloss(PETROL, { rough: 0.2 })} shadow ms={Array.from({ length: N }, (_, i) => {
        const v = i / (N - 1), p = at(v * up), r = 0.045 + 0.075 * (1 - v) ** 2 + 0.05 * ss(0.72, 0.95, v) * (1 - 0.35 * ss(0.95, 1, v)); // broad foot, thin neck, round head
        return stretched([p[0], p[1], 0.13], [p[0], p[1] + 0.02, 0.13], r);
      })} />
      <Inst geo={ball1()} mat={gloss(PETROL, { rough: 0.2 })} shadow ms={Array.from({ length: 16 }, (_, i) => {
        const p = at(up * (0.35 + 0.6 * rnd(`sw${i}`))), side = i % 2 ? 1 : -1, d = (0.09 + 0.1 * rnd(`sx${i}`)) * up, y = p[1] + 0.05 * rnd(`su${i}`) - (k > 1 ? 0.5 * (k - 1) ** 2 : 0);
        const q: V3 = [p[0] + side * d * (side > 0 ? 0.3 : 1), Math.max(level, y), 0.16];
        return stretched(q, [q[0], q[1] + 0.02, q[2]], (0.014 + 0.02 * rnd(`ss${i}`)) * ss(0.25, 0.5, up));
      })} />
    </group>
  );
};
