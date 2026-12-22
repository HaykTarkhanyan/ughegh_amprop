// wrinkled_fingers: why fingertips wrinkle in water (03_shorts/wrinkled_fingers: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      a bather's wrinkled hand; the obvious idea (skin drinks water and swells) blows up like a balloon; a signal from the body makes the folds
//   mother    a mother tells the doctor; her son in the bath: two fingers stay smooth, their nerve is broken in the palm; mended, the folds come back
//   nerve     a clinic, then 24 hands: fingers with a cut nerve stay smooth; water alone does nothing
//   vessels   the fingertip cut across: the nerve narrows the vessels, one blood cell in four is missing, the pad sinks, the skin folds; a grape turns raisin
//   tread     maybe like the grooves of a tyre (the question mark sits on the water); 20 people, a water tank, two time bars (100 and 88)
//   twist     Berlin, 40 people: the bars are level; London, a museum hall with 516 visitors: three force meters (3.7, 3.1, 2.7 N, read off the paper's figure)
//   race      two friends, two bowls, one clock: 2 minutes and 37
//   closing   how: the nerve and the vessels light up; what for: two scientists argue in front of a giant hand
// Colours: yellow = the nerve, blue = water, red = blood, teal = wrinkled fingers, grey = smooth fingers (cut nerve), pink = squeezing force.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, H, INKY, Lathe, RBox, Seg, Studio, Swarm, TOY, Tag, Toy, Tube, W, clay, fade, gloss, joints, metal, screenOf, shotAt } from "./studio";
import type { Arm, ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/wrinkled_fingers.json";

const NERVE = "#FFC21A";
const WATER = "#3FA9F5";
const BLOOD = "#D7263D";
const FOLDED = INKY.teal;
const SMOOTH = "#8F8AA6";
const FORCE = "#EC5A92";
const SKIN = "#F7CBA6";

const store = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!store.has(key)) store.set(key, make());
  return store.get(key) as T;
};

// ================================================================ geometry
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const nrm = (a: V3): V3 => mul(a, 1 / (len3(...a) || 1));
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ss = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const q20 = (k: number) => Math.round(clamp01(k) * 20) / 20;
// a frame whose +y is d and whose +z is (close to) n
const basis = (d: V3, n: V3) => {
  const y = nrm(d), z = nrm(add(n, y, -dot(n, y))), x = cross(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
};
type Raw = { pos: ArrayLike<number>; nor: ArrayLike<number>; idx: number[]; col?: ArrayLike<number> };
const toGeo = (m: Raw) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(m.pos), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from(m.nor), 3));
  if (m.col) g.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(m.col), 3));
  g.setIndex(m.idx);
  return g;
};
// clay whose colour is multiplied by the vertex colours (the shade in the folds)
const foldClay = (color: string, o: { opacity?: number; rough?: number; side?: THREE.Side; coat?: number } = {}) =>
  once(`fc|${color}|${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({
    color, vertexColors: true, roughness: o.rough ?? 0.55, envMapIntensity: 0.55, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.25,
  }));

// ---------------------------------------------------------------- the hand
// A right hand, palm to +z, fingers to +y, thumb to +x; the palm is about 0.8 wide. Fingers: thumb, index, middle, ring, little.
type Finger = { base: V3; spread?: number; dir?: V3; n?: V3; len: V3; r: number; flex: V3 };
const FINGERS: Finger[] = [
  { base: [0.27, -0.26, 0.06], dir: [0.74, 0.66, 0.2], n: [-0.16, -0.06, 1], len: [0.32, 0.25, 0.2], r: 0.132, flex: [0.05, 0.1, 0.1] },
  { base: [0.3, 0.3, 0], spread: 0.2, len: [0.36, 0.24, 0.19], r: 0.117, flex: [0.08, 0.1, 0.1] },
  { base: [0.1, 0.36, 0], spread: 0.05, len: [0.4, 0.27, 0.2], r: 0.121, flex: [0.05, 0.1, 0.08] },
  { base: [-0.105, 0.33, 0], spread: -0.1, len: [0.37, 0.25, 0.2], r: 0.117, flex: [0.08, 0.1, 0.1] },
  { base: [-0.3, 0.24, 0], spread: -0.27, len: [0.29, 0.19, 0.18], r: 0.102, flex: [0.12, 0.12, 0.1] },
];
type Bone = { J: V3[]; D: { d: V3; n: V3 }[]; r: number; L: number };
const bonesOf = (fs: Finger[]): Bone[] => fs.map((f) => {
  let d = nrm(f.dir ?? [Math.sin(f.spread ?? 0), Math.cos(f.spread ?? 0), 0]);
  let n: V3 = f.n ?? [0, 0, 1];
  n = nrm(add(n, d, -dot(n, d)));
  const J: V3[] = [f.base];
  const D: { d: V3; n: V3 }[] = [];
  f.flex.forEach((a, i) => {
    const d1 = add(mul(d, Math.cos(a)), n, Math.sin(a));
    n = add(mul(n, Math.cos(a)), d, -Math.sin(a));
    d = d1;
    J.push(add(J[i], d, f.len[i]));
    D.push({ d, n });
  });
  return { J, D, r: f.r, L: f.len[2] + 0.85 * f.r };
});
// open: the hand held up. pinch: thumb and index hold something (its middle at PINCH_AT), the other fingers curled
type HandPose = "open" | "pinch";
const PINCH_AT: V3 = [0.335, 0.385, 0.67];
const POSES: Record<HandPose, Bone[]> = {
  open: bonesOf(FINGERS),
  pinch: bonesOf([
    { base: [0.25, -0.24, 0.08], dir: [0.13, 0.5, 0.86], n: [0, 0.86, -0.5], len: [0.34, 0.27, 0.2], r: 0.132, flex: [0.02, -0.12, -0.16] },
    { base: [0.3, 0.3, 0], spread: 0.04, len: [0.36, 0.25, 0.2], r: 0.117, flex: [0.62, 0.72, 0.34] },
    { base: [0.1, 0.34, 0], spread: 0.0, len: [0.38, 0.26, 0.2], r: 0.121, flex: [1.0, 1.25, 0.75] },
    { base: [-0.105, 0.31, 0], spread: -0.03, len: [0.36, 0.24, 0.2], r: 0.117, flex: [1.15, 1.35, 0.8] },
    { base: [-0.3, 0.24, 0], spread: -0.08, len: [0.29, 0.19, 0.18], r: 0.102, flex: [1.25, 1.35, 0.8] },
  ]),
};
const BONES = POSES.open;
const PALM_LINES: [number, number][][] = [
  [[0.33, 0.12], [0.17, 0.1], [0.05, -0.02], [0.02, -0.2], [0.05, -0.42]],
  [[0.31, 0.14], [0.12, 0.1], [-0.1, 0.02], [-0.26, -0.08]],
  [[-0.36, 0.1], [-0.2, 0.13], [0.0, 0.18], [0.12, 0.28]],
];
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const ell = (x: number, y: number, z: number, c: V3, r: V3) => { const k = len3((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]), m = Math.min(...r); return k > 1 ? (k - 1) * m * (1 + 0.6 * (k - 1)) : (k - 1) * m; };
const cone = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number) => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp01((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz));
  return len3(px - ux * h, py - uy * h, pz - uz * h) - (ra + (rb - ra) * h);
};
const C_THUMB: V3 = [0.2, -0.17, 0.055], R_THUMB: V3 = [0.19, 0.27, 0.13], C_HEEL: V3 = [-0.25, -0.13, 0.04], R_HEEL: V3 = [0.15, 0.28, 0.12], C_PADS: V3 = [0, 0.26, 0.025], R_PADS: V3 = [0.38, 0.13, 0.115], W0: V3 = [0, -0.4, -0.02], W1: V3 = [0, -1.3, -0.02];
const handSdf = (B: Bone[]) => { const stubs = B.map((b) => add(b.J[2], b.D[2].d, b.r * 0.5)); return (x: number, y: number, z: number) => {
  const wd = 0.27 + 0.05 * clamp01((y + 0.4) / 0.7);
  let palm = len3(Math.max(Math.abs(x) - wd, 0), Math.max(Math.abs(y + 0.02) - 0.26, 0), Math.max(Math.abs(z + 0.01) - 0.012, 0)) - 0.13;
  palm = smin(palm, ell(x, y, z, C_THUMB, R_THUMB), 0.14);
  palm = smin(palm, ell(x, y, z, C_HEEL, R_HEEL), 0.14);
  palm = smin(palm, ell(x, y, z, C_PADS, R_PADS), 0.12);
  palm = smin(palm, cone(x, y, z * 1.18, W0, W1, 0.235, 0.225), 0.2);
  let fing = 1e9;
  for (let i = 0; i < 5; i++) {
    const { J, r, D } = B[i];
    let d = Math.min(cone(x, y, z, J[0], J[1], i ? r * 1.02 : r * 1.2, r * 0.99), cone(x, y, z, J[1], J[2], r * 0.99, r * 0.965));
    d = smin(d, cone(x, y, z, J[2], stubs[i], r * 0.94, r * 0.8), 0.01);
    if (d < 0.05) { // the crease of the middle joint, on the palm side
      const j = J[1], u = D[1].d, n = D[1].n, px = x - j[0], py = y - j[1], pz = z - j[2];
      const s = px * u[0] + py * u[1] + pz * u[2], f = px * n[0] + py * n[1] + pz * n[2];
      if (f > 0) d += 0.012 * Math.exp(-(s * s) / 0.0004) * clamp01(f / (r * 0.5));
    }
    if (i === 0) palm = smin(palm, d, 0.12); else fing = smin(fing, d, 0.02);
  }
  let d = smin(palm, fing, 0.09);
  if (z > 0.02 && d < 0.05) {
    let m = 1e9;
    for (const L of PALM_LINES) for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], h = clamp01(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
      const ex = x - a[0] - dx * h, ey = y - a[1] - dy * h;
      m = Math.min(m, ex * ex + ey * ey);
    }
    d += 0.011 * Math.exp(-m / 0.0005);
  }
  return d;
}; };
// naive surface nets: a smooth mesh of sdf = 0 inside a box, cells of size h
const nets = (sdf: (x: number, y: number, z: number) => number, lo: V3, hi: V3, h: number): Raw => {
  const n = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / h) + 1);
  const V = new Float32Array(n[0] * n[1] * n[2]);
  const id = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k);
  const Q = 6; // blocks of 6 cells: far from the surface one value is enough
  for (let K = 0; K < n[2]; K += Q) for (let J = 0; J < n[1]; J += Q) for (let I = 0; I < n[0]; I += Q) {
    const d = sdf(lo[0] + (I + Q / 2) * h, lo[1] + (J + Q / 2) * h, lo[2] + (K + Q / 2) * h);
    const far = Math.abs(d) > Q * h * 1.3;
    for (let k = K; k < Math.min(K + Q, n[2]); k++) for (let j = J; j < Math.min(J + Q, n[1]); j++) for (let i = I; i < Math.min(I + Q, n[0]); i++) V[id(i, j, k)] = far ? d : sdf(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const at = new Int32Array(V.length).fill(-1);
  const e = h * 0.5;
  const v = new Float32Array(8);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let neg = 0;
    for (let c = 0; c < 8; c++) { const x = V[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v[c] = x; if (x < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (let a = 0; a < 8; a++) for (let bit = 1; bit < 8; bit *= 2) {
      if (a & bit || v[a] < 0 === v[a | bit] < 0) continue;
      const f = v[a] / (v[a] - v[a | bit]);
      sx += (a & 1) + (bit === 1 ? f : 0); sy += ((a >> 1) & 1) + (bit === 2 ? f : 0); sz += (a >> 2) + (bit === 4 ? f : 0); m++;
    }
    const x = lo[0] + (i + sx / m) * h, y = lo[1] + (j + sy / m) * h, z = lo[2] + (k + sz / m) * h;
    at[id(i, j, k)] = pos.length / 3;
    pos.push(x, y, z);
    const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), l = len3(gx, gy, gz) || 1;
    nor.push(gx / l, gy / l, gz / l);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = V[id(i, j, k)] < 0;
    if (s !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !s);
    if (s !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !s);
    if (s !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !s);
  }
  return { pos, nor, idx };
};
const handRaw = (lod: number, pose: HandPose = "open") => once(`hand|${lod}|${pose}`, () => nets(handSdf(POSES[pose]), [-0.72, -1.2, -0.3], pose === "open" ? [0.98, 1.12, 0.4] : [0.72, 0.8, 0.86], lod ? 0.036 : 0.018));

// ---------------------------------------------------------------- a fingertip
// From the last joint (y 0) up to L, the pad to +z, radius r. k: how wrinkled (0-1); front: how far up the folds have come; swell: blown up like a balloon
const FOLDS = 5.4;
const foldPhase = (phi: number, u: number, seed: number) => (phi + 0.14 * Math.sin(5 * u + 1.7 * seed) + 0.07 * Math.sin(12 * u + 2.2 * phi + seed)) * FOLDS + seed * 0.9;
const fold = (phi: number, u: number, seed: number) => { // 0 on a ridge, 1 in the valley
  const ph = foldPhase(phi, u, seed);
  const i = Math.round(ph / Math.PI);
  const amp = 0.62 + 0.38 * Math.sin(i * 2.4 + seed * 3.1) ** 2;
  const stop = 0.3 + 0.35 * ((((i * 0.618 + seed * 0.37) % 1) + 1) % 1); // some folds break off for a while
  return amp * (1 - (i % 2 ? 0.7 * ss(0.22, 0, Math.abs(u - stop)) : 0)) * (1 - Math.pow(Math.abs(Math.sin(ph)), 0.7));
};
const tipAt = (r: number, L: number, k: number, u: number, v: number, swell: number): V3 => {
  const c = Math.cos(v), bulge = Math.sin(Math.PI * clamp01(u / 0.92));
  const cap = Math.sqrt(Math.max(0, 1 - Math.pow(clamp01((u - 0.36) / 0.64), 2.5))), tuck = 0.9 + 0.1 * Math.sqrt(clamp01(u / 0.05));
  const R = r * (0.975 + 0.06 * bulge) * cap * tuck * (1 + 0.55 * swell * Math.pow(Math.sin(Math.PI * clamp01(u * 0.9 + 0.06)), 0.8));
  return [Math.sin(v) * R * 1.02, u * L * (1 + 0.1 * swell), c * R * (c > 0 ? 1 + bulge * c * (0.07 * (1 - k) - 0.07 * k) : 1 + 0.14 * ss(0.25, 0.6, u) * c)];
};
// normals of a (nu + 1) x (nv + 1) grid that closes round v (and ends in a point at the last row, if `end` is given)
const gridNormals = (P: Float32Array, idx: number[], nu: number, nv: number, end?: V3) => {
  const N = new Float32Array(P.length), N1 = nv + 1;
  for (let q = 0; q < idx.length; q += 3) {
    const a = idx[q] * 3, b = idx[q + 1] * 3, c = idx[q + 2] * 3;
    const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[c] - P[a], by = P[c + 1] - P[a + 1], bz = P[c + 2] - P[a + 2];
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
    for (const m of [a, b, c]) { N[m] += x; N[m + 1] += y; N[m + 2] += z; }
  }
  for (let a = 0; a <= nu; a++) for (let d = 0; d < 3; d++) { const i = a * N1 * 3 + d, j = i + nv * 3; N[i] = N[j] = N[i] + N[j]; }
  if (end) for (let b = 0; b < N1; b++) for (let d = 0; d < 3; d++) N[(nu * N1 + b) * 3 + d] = end[d];
  for (let i = 0; i < N.length; i += 3) { const l = len3(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
};
const gridIdx = (nu: number, nv: number) => { const idx: number[] = []; for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const i = a * (nv + 1) + b; idx.push(i, i + 1, i + nv + 1, i + 1, i + nv + 2, i + nv + 1); } return idx; };
const DEPTH = 0.5;
const tipRaw = (r: number, L: number, k: number, seed: number, nu: number, nv: number, front = 1, swell = 0): Raw => {
  const N1 = nv + 1, n = (nu + 1) * N1, idx = gridIdx(nu, nv);
  const base = new Float32Array(n * 3), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const U = (a: number) => 1 - Math.pow(1 - a / nu, 1.6); // denser at the end
  const ang = (b: number) => (b / nv) * Math.PI * 2 - Math.PI; // the seam is on the nail side
  for (let a = 0; a <= nu; a++) for (let b = 0; b < N1; b++) base.set(tipAt(r, L, k, U(a), ang(b), swell), (a * N1 + b) * 3);
  const nb = gridNormals(base, idx, nu, nv, [0, 1, 0]);
  for (let a = 0; a <= nu; a++) for (let b = 0; b < N1; b++) {
    const i = (a * N1 + b) * 3, u = U(a), v = ang(b);
    const env = k * ss(1.85, 1.15, Math.abs(v)) * ss(0.05, 0.2, u) * (1 - ss(0.93, 1, u)) * ss(0, 0.25, front * 1.25 - u);
    const w = env > 0 ? env * fold(v, u, seed) : 0;
    for (let d = 0; d < 3; d++) { pos[i + d] = base[i + d] - nb[i + d] * DEPTH * r * w; col[i + d] = (1 - [0.78, 0.92, 0.94][d] * w) * (1 + [0.02, 0.1, 0.18][d] * env); }
  }
  return { pos, nor: gridNormals(pos, idx, nu, nv, [0, 1, 0]), idx, col };
};
const tipGeo = (r: number, L: number, k: number, seed: number, fine: number, front = 1, swell = 0) => {
  const kk = q20(k), f = q20(front), s = Math.round(swell * 30) / 30;
  return once(`tip|${r}|${L.toFixed(3)}|${kk}|${seed}|${fine}|${f}|${s}`, () => toGeo(tipRaw(r, L, kk, seed, [26, 60, 110][fine], [60, 132, 240][fine], f, s)));
};
// the valley number i of a tip as a line on its surface (for the water that runs in it), lifted by `up`
const valley = (r: number, L: number, k: number, seed: number, i: number, up: number, u0 = 0.12, u1 = 0.93) =>
  Array.from({ length: 22 }, (_, q) => {
    const u = lerp(u0, u1, q / 21);
    let v = (i * Math.PI - seed * 0.9) / FOLDS;
    for (let m = 0; m < 6; m++) v += ((i * Math.PI - foldPhase(v, u, seed)) / FOLDS) * 0.9;
    const p = tipAt(r, L, k, u, v, 0);
    return add(p, nrm([p[0], 0, p[2]]), up - 0.55 * DEPTH * r * k * fold(v, u, seed));
  });

// k: one number, or one per finger. front: how far up the folds have come (one per finger too). swell: the tips blown up. hide: fingers without their last joint
type Ks = number | number[];
const of = (k: Ks | undefined, i: number, d: number) => (k === undefined ? d : typeof k === "number" ? k : k[i]);
type HandP = { pose?: HandPose; k?: Ks; front?: Ks; swell?: number; skin?: string; tint?: Record<number, string>; cuff?: string; glass?: boolean; lod?: number; hide?: number[]; children?: React.ReactNode };
const HandBody: React.FC<HandP> = ({ pose = "open", k = 0, front, swell = 0, skin = SKIN, tint = {}, cuff, glass, lod = 0, hide = [], children }) => (
  <>
    <mesh geometry={once(`handg|${lod}|${pose}`, () => toGeo(handRaw(lod, pose)))} material={glass ? once(`glassy|${skin}`, () => new THREE.MeshPhysicalMaterial({ color: "#F6DCCB", roughness: 0.3, transparent: true, opacity: 0.5, clearcoat: 0.7, envMapIntensity: 0.9 })) : clay(skin, { rough: 0.55 })} castShadow receiveShadow />
    {POSES[pose].map((b, i) => hide.includes(i) ? null : (
      <group key={i} position={b.J[2]} quaternion={basis(b.D[2].d, b.D[2].n)}>
        <mesh geometry={tipGeo(b.r, b.L, of(k, i, 0), i, lod ? 0 : 1, of(front, i, 1), swell)} material={foldClay(tint[i] ?? skin)} castShadow receiveShadow />
        <Ball at={[0, b.L * (0.58 + 0.05 * swell), -b.r * (0.84 + 0.42 * swell)]} r={[b.r * 0.62, b.r * 0.85, b.r * 0.13]} rot={[-0.08, 0, 0]} mat={gloss("#FBD9CF")} shadow={false} />
      </group>
    ))}
    {cuff ? <Seg a={[0, -1.62, -0.02]} b={[0, -1.12, -0.02]} r={0.265} mat={clay(cuff, { rough: 0.8 })} /> : <Ball at={[0, -1.2, -0.02]} r={[0.226, 0.226, 0.192]} mat={clay(skin, { rough: 0.55 })} />}
    {children}
  </>
);
const Hand: React.FC<{ at: V3; d?: V3; n?: V3; s?: number; left?: boolean } & HandP> = ({ at, d = [0, 1, 0], n = [0, 0, 1], s = 0.215, left, ...body }) => (
  <group position={at} quaternion={basis(d, n)} scale={[left ? -s : s, s, s]}><HandBody {...body} /></group>
);
// a point of a placed hand; tipP: on the pad of finger i, u of the way up its last joint
const tipP = (i: number, u = 0.6, lift = 1, pose: HandPose = "open"): V3 => { const b = POSES[pose][i]; return add(add(b.J[2], b.D[2].d, b.L * u), b.D[2].n, b.r * lift); };
const handP = (at: V3, d: V3, n: V3, s: number, p: V3): V3 => { const v = new THREE.Vector3(...p).multiplyScalar(s).applyQuaternion(basis(d, n)); return [at[0] + v.x, at[1] + v.y, at[2] + v.z]; };
// water that runs along the folds of the given fingers and out
const HandWater: React.FC<{ t: number; fingers: number[]; on?: number; r?: number }> = ({ t, fingers, on = 1, r = 0.017 }) => on < 0.1 ? null : (
  <group>
    {fingers.map((i) => { const b = BONES[i]; return (
      <group key={i} position={b.J[2]} quaternion={basis(b.D[2].d, b.D[2].n)}>
        {[-2, -1, 0, 1, 2].map((v) => {
          const pts = once(`hw|${i}|${v}`, () => valley(b.r, b.L, 1, i, v, 0.004));
          return [0, 0.5].map((o) => { const u = ((((t * 0.7 + o + v * 0.17 + i * 0.3) % 1) + 1) % 1) * 1.35 - 0.35; return <Tube key={`${v}${o}`} name={`hw|${i}|${v}`} pts={pts} r={r} from={u} to={u + 0.35} mat={WET()} shadow={false} />; });
        })}
      </group>
    ); })}
  </group>
);
const WET = () => gloss("#2F9CF0", { rough: 0.06, emissive: WATER, glow: 0.25 });
// a label at (x, y) with a short line to its part
const Call: React.FC<{ p: V3; view: View; x: number; y: number; on: number; bg: string; ink?: string; size?: number; children: React.ReactNode }> = ({ p, view, x, y, on, bg, ink, size = 46, children }) => {
  if (on <= 0.02) return null;
  const s = screenOf(p, view);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on * 1.5) }}><line x1={x} y1={y} x2={lerp(x, s.x, clamp01(on))} y2={lerp(y, s.y, clamp01(on))} stroke="#2E2933" strokeWidth={6} strokeLinecap="round" /><circle cx={s.x} cy={s.y} r={10 * clamp01(on)} fill="#2E2933" /></svg>
      <Tag x={x} y={y} on={on} bg={bg} ink={ink} size={size}>{children}</Tag>
    </>
  );
};

// ---------------------------------------------------------------- nerves (and vessels) of the hand, half sunk in the palm side
const HAND_WIRE = (i: number, dx = 0): V3[] => {
  const b = BONES[i];
  const on = (j: number, lift = 0.99): V3 => { const q = add(b.J[j], b.D[Math.min(2, j)].n, b.r * lift); return [q[0] + dx, q[1], q[2]]; };
  const root: V3[] = [[dx, -1.25, 0.185], [dx, -0.72, 0.2], [0.02 + dx, -0.36, 0.18]];
  if (i === 0) return [...root, [0.14 + dx, -0.24, 0.195], on(1), on(2), add(on(2, 1.0), b.D[2].d, b.L * 0.6)];
  return [...root, [b.J[0][0] * 0.7 + dx, 0.02, 0.15], [b.J[0][0] + dx, b.J[0][1] - 0.02, 0.158], on(1), on(2), add(on(2, 1.0), b.D[2].d, b.L * 0.6)];
};
const along = (name: string, pts: V3[], k: number): V3 => { const p = once(`cv|${name}`, () => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)))).getPointAt(clamp01(k)); return [p.x, p.y, p.z]; };
const wireMat = (c: string, g = 0.55) => clay(c, { rough: 0.35, emissive: c, glow: Math.round(g * 10) / 10 });
// on: how much of it is drawn; cut: the fingers whose nerve is broken; mend 0-1 closes the gap; pulse: a time for the running light
const GAP: [number, number] = [0.52, 0.62];
const HandNerves: React.FC<{ on?: number; cut?: number[]; mend?: number; pulse?: number; vessels?: number }> = ({ on = 1, cut = [], mend = 0, pulse, vessels = 0 }) => (
  <group>
    {BONES.map((_, i) => {
      const bad = cut.includes(i), pts = HAND_WIRE(i), name = `hw${i}`;
      const g = 0.5 * (1 - mend), a = lerp(GAP[0], GAP[1], 0.5 - g), z = lerp(GAP[0], GAP[1], 0.5 + g);
      const far = bad && mend < 1 ? "#77718C" : NERVE;
      const run = pulse === undefined ? -1 : ((pulse * 0.8 + i * 0.07) % 1.3);
      return (
        <React.Fragment key={i}>
          <Tube name={name} pts={pts} r={0.026} to={Math.min(on, bad ? a : 1)} mat={wireMat(NERVE, 0.8)} shadow={false} />
          {bad && on > z ? <Tube name={name} pts={pts} r={0.026} from={z} to={on} mat={wireMat(far, bad && mend < 1 ? 0 : 0.8)} shadow={false} /> : null}
          {bad && mend < 1 && on > a ? [a, z].map((q, j) => <Ball key={j} at={along(name, pts, q)} r={0.044} mat={wireMat(j ? "#77718C" : BLOOD, j ? 0.1 : 0.7)} shadow={false} />) : null}
          {run >= 0 && run <= (bad && mend < 1 ? a : 1) ? <Ball at={along(name, pts, run)} r={0.055} mat={clay("#FFF4C2", { emissive: "#FFE27A", glow: 1.2 })} shadow={false} /> : null}
          {vessels > 0 ? <Tube name={`hv${i}`} pts={HAND_WIRE(i, 0.052)} r={0.015} to={vessels} mat={wireMat(BLOOD, 0.4)} shadow={false} /> : null}
        </React.Fragment>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- the fingertip cut across (unit: its half width is 1; the cut faces +z, the pad is down)
const SEPTA = [-1.28, -0.66, 0.02, 0.7, 1.3]; // where strands hold the skin: the folds form there
const SAMP = [0.8, 1, 0.92, 1, 0.75];
const pit = (f: number) => { let g = 0; SEPTA.forEach((s, i) => { g = Math.max(g, SAMP[i] * Math.exp(-Math.pow(Math.abs(f - s) / 0.13, 1.5))); }); return g; };
const rimR = (f: number, k: number) => { const low = (1 + Math.cos(f)) / 2; return (1 - 0.05 * low * k - 0.2 * k * pit(f)) * (1 - 0.05 * ss(2.2, 2.9, Math.abs(f))); };
const rim = (f: number, k: number, inset = 0): [number, number] => { const R = rimR(f, k) - inset; return [Math.sin(f) * R * 1.05, -Math.cos(f) * R * 0.95]; };
const sheet = (nu: number, nf: number, fn: (a: number, f: number) => { p: V3; c?: number }, f0 = -Math.PI, f1 = Math.PI) => {
  const pos: number[] = [], col: number[] = [], idx = gridIdx(nu, nf);
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nf; b++) { const q = fn(a / nu, lerp(f0, f1, b / nf)); pos.push(...q.p); const c = q.c ?? 1; col.push(c, c * (c < 1 ? c : 1), c * (c < 1 ? c : 1)); }
  const g = toGeo({ pos, nor: new Float32Array(pos.length), idx, col });
  g.computeVertexNormals();
  return g;
};
const NF = 220;
const wallGeo = (k: number) => once(`sw|${k}`, () => sheet(26, NF, (a, f) => { const z = -2.9 * a, kz = k * (1 - ss(-1.5, -2.3, z)); const [x, y] = rim(f, kz); return { p: [x, y, z], c: 1 - 0.34 * kz * pit(f) }; }));
const ringGeo = (i0: number, i1: number, k: number, z: number, up: number) => once(`sr|${i0}|${i1}|${k}|${z}`, () => sheet(8, NF, (a, f) => { const [x, y] = rim(f, k, lerp(i0, i1, a)); return { p: [x, y, z + up * Math.sin(Math.PI * a)] }; }));
const fillGeo = (i0: number, k: number) => once(`sf|${i0}|${k}`, () => sheet(12, NF, (a, f) => { const [x, y] = rim(f, k * (1 - a), i0); return { p: [x * (1 - a), (y - 0.05) * (1 - a) + 0.05, -0.05 + 0.05 * Math.sin((a * Math.PI) / 2)] }; }));
const capGeo = () => once("scap", () => sheet(30, NF, (a, f) => { const [x, y] = rim(f, 0); const z = 1.25 * a, s = Math.sqrt(Math.max(0, 1 - Math.pow(a, 2.4))); return { p: [x * s, y * s, z] }; }));
const ARC: V3[] = [[-0.76, 0.5, 0.05], [-0.72, 0.12, 0.09], [-0.52, -0.3, 0.1], [0, -0.5, 0.11], [0.52, -0.3, 0.1], [0.72, 0.12, 0.09], [0.76, 0.5, 0.05]];
const NRV: V3[] = [[-0.55, 0.62, 0.04], [-0.5, 0.2, 0.1], [-0.33, -0.1, 0.13], [0, -0.22, 0.14], [0.33, -0.1, 0.13], [0.5, 0.2, 0.1], [0.55, 0.62, 0.04]];
const LOBES: { f: number; q: number; r: number }[] = SEPTA.slice(0, -1).flatMap((s, i) => { const m = (s + SEPTA[i + 1]) / 2; return [{ f: m - 0.13, q: 0.24, r: 0.085 }, { f: m + 0.15, q: 0.25, r: 0.085 }, { f: m, q: 0.36, r: 0.07 }]; });
// narrow 0-1: the vessels; few 0-1: every fourth cell goes; pad 0-1: the pad empties; k 0-1: the skin folds; run: how far the blood has flowed
const FingerCut: React.FC<{ narrow: number; few: number; pad: number; k: number; run: number; pulse: number; squeeze: number }> = ({ narrow, few, pad, k, run, pulse, squeeze }) => {
  const kk = q20(k);
  const R = Math.round(lerp(0.125, 0.085, narrow) * 200) / 200;
  const two = THREE.DoubleSide;
  return (
    <group>
      <mesh geometry={wallGeo(kk)} material={foldClay(SKIN, { side: two })} castShadow receiveShadow />
      <mesh geometry={ringGeo(0, 0.075, kk, 0, 0.035)} material={foldClay("#FBE3CE", { side: two })} receiveShadow />
      <mesh geometry={ringGeo(0.075, 0.17, kk, 0, 0.03)} material={foldClay("#EE9E88", { side: two })} receiveShadow />
      <mesh geometry={fillGeo(0.17, kk)} material={foldClay("#FBC9BC", { side: two, rough: 0.7 })} receiveShadow />
      <Ball at={[0, 0.73, -0.98]} r={[0.64, 0.215, 0.86]} mat={gloss("#FBD9CF")} shadow={false} />
      {/* the bone */}
      <Ball at={[0, 0.3, 0.0]} r={[0.37, 0.24, 0.11]} mat={clay("#FFF7E8", { rough: 0.5, coat: 0.2 })} />
      {Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, q = 0.26 * Math.sqrt((i + 0.4) / 13); return <Ball key={i} at={[Math.cos(a) * q, 0.3 + Math.sin(a) * q * 0.6, 0.098 - 0.03 * (q / 0.26)]} r={[0.024, 0.021, 0.012]} mat={clay("#E3CFA9", { rough: 0.8 })} shadow={false} />; })}
      {/* strands from the bone to the skin, and the soft lumps between them that empty */}
      {SEPTA.map((f, i) => { const [x, y] = rim(f, kk, 0.15); return <Seg key={i} a={[Math.sin(f) * 0.28, 0.24 - Math.cos(f) * 0.17, 0.02]} b={[x, y, 0.035]} r={0.026} mat={clay("#FFF3DF", { rough: 0.6 })} shadow={false} />; })}
      {LOBES.map((l, i) => { const [x, y] = rim(l.f, kk * 0.4, l.q); const r = l.r * (1 - 0.3 * pad); return <Ball key={i} at={[x, y, 0.0]} r={[r * 1.12, r, 0.055]} mat={gloss("#FFE0D4", { rough: 0.35 })} shadow={false} />; })}
      {/* the vessel and its blood */}
      <Tube name="arc" pts={ARC} r={R} mat={gloss("#F0808C", { rough: 0.35 })} />
      {Array.from({ length: 16 }, (_, i) => {
        const u = (((i / 16 + run) % 1) + 1) % 1;
        const p = along("arcc", ARC, u);
        const gone = i % 4 === 3 ? few : 0;
        const s = (gone > 0.97 ? 0 : 1 - gone) * lerp(1, 0.84, narrow) * clamp01(Math.min(u, 1 - u) * 30);
        const at: V3 = [p[0], p[1], p[2] + R * 0.82];
        return (
          <React.Fragment key={i}>
            {s > 0.02 ? <group position={at} scale={s}><mesh material={gloss("#C3142C")}><torusGeometry args={[0.052, 0.03, 12, 26]} /></mesh><Ball at={[0, 0, 0]} r={[0.05, 0.05, 0.016]} mat={gloss("#A50F24")} shadow={false} /></group> : null}
            {gone > 0.5 ? <mesh position={at} material={clay("#FFFFFF", { opacity: 0.85 })} scale={clamp01(Math.min(u, 1 - u) * 30)}><torusGeometry args={[0.055, 0.0085, 8, 26]} /></mesh> : null}
          </React.Fragment>
        );
      })}
      {/* the nerve with its twigs on the vessel */}
      <Tube name="nrv" pts={NRV} r={0.03} mat={wireMat(NERVE, 0.45)} />
      {[0.14, 0.32, 0.5, 0.68, 0.86].map((u) => { const a = along("nrvc", NRV, u), b = along("arcc", ARC, u); const e = mix(b, a, (R + 0.012) / Math.max(0.05, len3(...sub(b, a)))); const e2: V3 = [e[0], e[1], e[2] + 0.05]; return <React.Fragment key={u}><Seg a={a} b={e2} r={0.018} mat={wireMat(NERVE, 0.45)} shadow={false} /><Ball at={e2} r={0.034 + 0.022 * squeeze} mat={wireMat(NERVE, 0.45 + 0.5 * squeeze)} shadow={false} /></React.Fragment>; })}
      {[0, 1].map((s) => { const u = pulse; if (u < 0 || u > 0.5) return null; return <Ball key={s} at={along("nrvc", NRV, s ? 1 - u : u)} r={0.062} mat={clay("#FFF6CF", { emissive: "#FFE27A", glow: 1.3 })} shadow={false} />; })}
    </group>
  );
};

// ---------------------------------------------------------------- grape to raisin, tyre
const grapeGeo = (k: number) => once(`gr|${k}`, () => {
  const nu = 84, nv = 168, N1 = nv + 1, pos = new Float32Array((nu + 1) * N1 * 3), col = new Float32Array(pos.length), idx = gridIdx(nu, nv);
  for (let a = 0; a <= nu; a++) for (let b = 0; b < N1; b++) {
    const th = (a / nu) * Math.PI, v = (b / nv) * Math.PI * 2, e = Math.sin(th);
    const p1 = 5 * (v + 0.28 * Math.sin(3.1 * th + 0.6) + 0.12 * Math.sin(7 * th + 2 * v)), p2 = 8 * v + 5 * Math.sin(2.4 * th) + 1.4 * Math.sin(3 * v);
    const w = Math.max(1 - Math.pow(Math.abs(Math.sin(p1)), 0.7), 0.6 * (1 - Math.pow(Math.abs(Math.sin(p2 / 2 + 5 * th)), 0.8))) * Math.pow(e, 0.6);
    const R = 1 - k * (0.1 + 0.27 * w), i = (a * N1 + b) * 3;
    pos.set([Math.sin(v) * e * R * (1 - 0.1 * k), -Math.cos(th) * R * 1.12, Math.cos(v) * e * R * (1 - 0.1 * k)], i);
    const c = 1 - 0.55 * k * w; col.set([c, c, c], i);
  }
  return toGeo({ pos, nor: gridNormals(pos, idx, nu, nv), idx, col });
});
const GROOVES = [-0.2, -0.067, 0.067, 0.2];
const tyreGeo = () => once("tyre", () => {
  const nu = 300, nv = 84, pos: number[] = [], col: number[] = [], idx = gridIdx(nu, nv);
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const g = (a / nu) * Math.PI * 2, q = lerp(-1, 1, b / nv);
    const x = 0.36 * Math.sign(q) * Math.pow(Math.abs(q), 0.75), ax = Math.abs(x);
    let R = 1 - 0.38 * Math.pow(ax / 0.36, 7);
    let c = 1;
    const wave = 0.016 * Math.sin(g * 20);
    for (const s of GROOVES) { const w = ss(0.034, 0.02, Math.abs(x - s - wave)); R -= 0.075 * w; c -= 0.5 * w; }
    if (ax > 0.225 && ax < 0.335) { const w = ss(0.34, 0.6, Math.abs(Math.sin(g * 18 + 8 * ax * Math.sign(x)))) ; R -= 0.06 * (1 - w); c -= 0.45 * (1 - w); }
    pos.push(x, Math.sin(g) * R, Math.cos(g) * R); col.push(c, c, c);
  }
  const m = toGeo({ pos, nor: new Float32Array(pos.length), idx, col });
  m.computeVertexNormals();
  return m;
});

// ---------------------------------------------------------------- many equal things in one draw
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: { p: V3; s?: number | V3; yaw?: number; c?: string }[]; shadow?: boolean }> = ({ geo, mat, items, shadow = true }) => {
  const n = items.length;
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; }, [geo, mat, n]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  items.forEach((it, i) => {
    const s = it.s ?? 1;
    M.compose(new THREE.Vector3(...it.p), Q.setFromAxisAngle(Y, it.yaw ?? 0), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
    mesh.setMatrixAt(i, M);
    if (it.c) mesh.setColorAt(i, C.set(it.c));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};
const HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#D9B26A"];
const SHIRTS = ["#F2A541", "#5B8DEF", "#7FB069", "#E4738F", "#8A6FC2", "#F2C230", "#D9775A", "#6C7A9C", "#58B7A8"];
const SKINS = ["#F7CBA6", "#EDB98F", "#FAD8BA", "#C98F66", "#9A6B4C"];
type Person = { x: number; z: number; y?: number; s?: number; yaw?: number; id: number };
const Folk: React.FC<{ people: Person[]; hop?: (i: number) => number }> = ({ people, hop }) => {
  const lift = (p: Person, i: number) => (p.y ?? 0) + (hop ? hop(i) : 0);
  const mk = (dy: number, dz: number, c: (p: Person) => string, k: V3 | number = 1) => people.map((p, i) => { const s = p.s ?? 1, w = p.yaw ?? 0; return { p: [p.x + Math.sin(w) * dz * s, lift(p, i) + dy * s, p.z + Math.cos(w) * dz * s] as V3, s: typeof k === "number" ? k * s : ([k[0] * s, k[1] * s, k[2] * s] as V3), yaw: w, c: c(p) }; });
  const white = clay("#FFFFFF", { rough: 0.7 });
  const pick = (a: string[], p: Person, tag: string) => a[Math.floor(random(`${tag}${p.id}`) * a.length)];
  return (
    <>
      <Many geo={once("pawn", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.15, 0.01], [0.17, 0.1], [0.15, 0.5], [0.2, 0.95], [0.18, 1.18], [0.08, 1.28], [0, 1.29]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(20), 18))} mat={white} items={mk(0, 0, (p) => pick(SHIRTS, p, "sh"))} />
      <Many geo={once("ph", () => new THREE.SphereGeometry(0.2, 18, 14))} mat={white} items={mk(1.45, 0, (p) => pick(SKINS, p, "sk"))} />
      <Many geo={once("pc", () => new THREE.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, 1.35).rotateX(-0.65))} mat={white} items={mk(1.46, 0, (p) => pick(HAIRS, p, "ha"))} />
      <Many geo={once("pe", () => { const g = new THREE.SphereGeometry(0.03, 8, 6), a = g.clone().translate(-0.07, 0.02, 0.185).toNonIndexed(), b = g.clone().translate(0.07, 0.02, 0.185).toNonIndexed(); const m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], 3)); return m; })} mat={clay("#2B2530", { rough: 0.3 })} items={mk(1.45, 0, () => "#FFFFFF")} shadow={false} />
    </>
  );
};

// 24 hands: one merged shape per kind of cut and stage of the folds
const VARIANTS = [[1, 2], [3, 4], [2, 3], [0, 1, 2]]; // the fingers whose nerve is cut
const miniHand = (kind: number, k: number) => once(`mini|${kind}|${k}`, () => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const put = (m: Raw, q: THREE.Quaternion, o: V3, c: V3) => {
    const n0 = pos.length / 3, v = new THREE.Vector3();
    for (let i = 0; i < m.pos.length; i += 3) {
      v.set(m.pos[i], m.pos[i + 1], m.pos[i + 2]).applyQuaternion(q); pos.push(v.x + o[0], v.y + o[1], v.z + o[2]);
      v.set(m.nor[i], m.nor[i + 1], m.nor[i + 2]).applyQuaternion(q); nor.push(v.x, v.y, v.z);
      for (let d = 0; d < 3; d++) col.push(c[d] * (m.col ? m.col[i + d] : 1));
    }
    for (const i of m.idx) idx.push(i + n0);
  };
  const lin = (h: string): V3 => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const I = new THREE.Quaternion();
  put(handRaw(1), I, [0, 0, 0], lin(SKIN));
  BONES.forEach((b, i) => {
    const cut = VARIANTS[kind].includes(i);
    put(tipRaw(b.r, b.L, cut ? 0 : k, i, 24, 56), basis(b.D[2].d, b.D[2].n), b.J[2], lin(cut ? "#B5B0CC" : SKIN));
    const w = HAND_WIRE(i).map((q) => new THREE.Vector3(q[0], q[1], q[2] + 0.012));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w), 40, 0.026, 6, false);
    const ix = Array.from((g.index as THREE.BufferAttribute).array);
    const part = (a: number, z: number, c: string) => put({ pos: g.attributes.position.array, nor: g.attributes.normal.array, idx: ix.slice(Math.round(a * 40) * 36, Math.round(z * 40) * 36) }, I, [0, 0, 0], lin(c));
    if (cut) { part(0, 0.5, "#FFB400"); part(0.62, 1, "#8F8AA6"); } else part(0, 1, "#FFB400");
  });
  return toGeo({ pos, nor, idx, col });
});

// ================================================================ props
const Tick: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = "#2FA84F" }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    <Seg a={[-0.11, 0.01, 0]} b={[-0.03, -0.08, 0]} r={0.032} mat={gloss(color)} />
    <Seg a={[-0.03, -0.08, 0]} b={[0.13, 0.12, 0]} r={0.032} mat={gloss(color)} />
  </group>
);
const drop = (at: V3, r: number, key: React.Key, o = 1) => (
  <group key={key} position={at}>
    <Ball at={[0, 0, 0]} r={[r, r * 1.05, r]} mat={gloss(WATER, { opacity: Math.round(0.85 * o * 20) / 20, rough: 0.06 })} shadow={false} />
    <mesh position={[0, r * 1.05, 0]} scale={[r * 0.8, r * 1.3, r * 0.8]} material={gloss(WATER, { opacity: Math.round(0.85 * o * 20) / 20, rough: 0.06 })}><coneGeometry args={[1, 1, 20]} /></mesh>
    <Ball at={[-r * 0.35, r * 0.25, r * 0.75]} r={r * 0.2} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} />
  </group>
);
const TUB: [number, number][] = [[0, 0.06], [0.42, 0.065], [0.6, 0.13], [0.72, 0.34], [0.78, 0.54], [0.84, 0.585], [0.87, 0.62], [0.83, 0.655], [0.77, 0.63], [0.72, 0.5], [0.62, 0.26], [0.4, 0.18], [0, 0.17]];
const WATER_Y = 0.53;
const Bathroom: React.FC<{ t: number; wall?: string; foam?: number }> = ({ t, wall = "#CFE7EA", foam = 1 }) => (
  <group>
    <RBox at={[0, 1.9, -1.75]} size={[9, 4.4, 0.1]} r={0.02} mat={clay("#F7FBFA", { rough: 0.8 })} shadow={false} />
    <Many geo={once("tile", () => new THREE.BoxGeometry(0.405, 0.405, 0.05))} mat={clay("#FFFFFF", { rough: 0.25, coat: 0.5 })} shadow={false}
      items={Array.from({ length: 20 * 9 }, (_, i) => ({ p: [((i % 20) - 9.5) * 0.43, 0.22 + Math.floor(i / 20) * 0.43, -1.69] as V3, c: (i + Math.floor(i / 20)) % 7 === 0 ? "#A9D6DA" : wall }))} />
    <RBox at={[0, -0.05, 0]} size={[9, 0.1, 5]} r={0.02} mat={clay("#F3E3D2", { rough: 0.5, coat: 0.2 })} />
    <RBox at={[0, 0.012, 1.45]} size={[1.3, 0.03, 0.62]} r={0.015} mat={clay("#F2A5BB", { rough: 1 })} />
    {/* the tub, its long side towards us */}
    <Lathe at={[0, 0, 0]} name="tub" pts={TUB} scale={[0.76, 1, 1.22]} mat={gloss("#FFFFFF", { rough: 0.18 })} />
    {[[-0.34, 0.62], [0.34, 0.62], [-0.34, -0.62], [0.34, -0.62]].map(([x, z]) => <Ball key={`${x}${z}`} at={[x, 0.045, z]} r={[0.06, 0.055, 0.06]} mat={metal("#D9A93C")} />)}
    <mesh position={[0, WATER_Y, 0]} scale={[0.76, 1, 1.22]} material={gloss("#6CC4EE", { rough: 0.08 })} receiveShadow><cylinderGeometry args={[0.735, 0.7, 0.04, 64]} /></mesh>
    {[0, 1, 2].map((i) => { const k = (t * 0.35 + i / 3) % 1; return <mesh key={i} position={[-0.18, WATER_Y + 0.022, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={0.1 + 0.42 * k} material={clay("#FFFFFF", { opacity: Math.round(0.5 * (1 - k) * 20) / 20 })}><torusGeometry args={[1, 0.018, 8, 48]} /></mesh>; })}
    {/* foam along the rim and round the bather */}
    {foam > 0 ? <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 0.5 })} pts={Array.from({ length: 110 }, (_, i) => {
      const a = random(`fa${i}`) * Math.PI * 2, back = i % 3 === 0;
      const x = back ? (random(`fx${i}`) - 0.5) * 0.86 : Math.sin(a) * 0.47, z = back ? -0.2 + 0.22 * random(`fz${i}`) : Math.cos(a) * 0.76;
      return { p: [x + 0.03 * random(`fb${i}`), WATER_Y + 0.02 + 0.035 * random(`fc${i}`) + 0.006 * Math.sin(t * 2 + i), z] as V3, r: 0.03 + 0.045 * random(`fr${i}`) };
    })} /> : null}
    {/* a rubber duck */}
    <group position={[0.3, WATER_Y + 0.04 + 0.01 * Math.sin(t * 2.2), 0.42]} rotation={[0.05 * Math.sin(t * 1.7), -0.6 + 0.2 * Math.sin(t * 0.8), 0]} scale={1.15}>
      <Ball at={[0, 0.03, 0]} r={[0.075, 0.055, 0.1]} mat={gloss("#FFD43B")} />
      <Ball at={[0, 0.115, 0.055]} r={0.055} mat={gloss("#FFD43B")} />
      <Ball at={[0, 0.105, 0.115]} r={[0.03, 0.012, 0.026]} mat={gloss("#F2802B")} />
      {[-1, 1].map((s) => <Ball key={s} at={[s * 0.028, 0.13, 0.1]} r={0.009} mat={gloss("#2B2530")} shadow={false} />)}
    </group>
    {/* a towel on a rail */}
    <Seg a={[1.05, 1.62, -1.6]} b={[1.95, 1.62, -1.6]} r={0.02} mat={metal("#D9A93C")} />
    <RBox at={[1.5, 1.25, -1.58]} size={[0.56, 0.78, 0.06]} r={0.028} mat={clay("#F2A5BB", { rough: 1 })} />
    <RBox at={[1.5, 1.02, -1.545]} size={[0.56, 0.06, 0.03]} r={0.01} mat={clay("#FFFFFF", { rough: 1 })} />
  </group>
);
// thin wisps of steam, always behind the people
const Steam: React.FC<{ t: number }> = ({ t }) => (
  <>{[[-0.62, -1.0, 0], [0.5, -1.05, 0.4], [0.72, -0.9, 0.75], [-0.3, -1.1, 0.6]].map(([x, z, o], i) => {
    const k = (((t * 0.28 + o) % 1) + 1) % 1;
    const pts = Array.from({ length: 9 }, (_, j) => [x + 0.045 * Math.sin(j * 1.35 + i), 0.62 + j * 0.14, z] as V3);
    return <Tube key={i} name={`steam${i}`} pts={pts} r={0.022} from={Math.max(0, k * 1.4 - 0.4)} to={k * 1.4} mat={fade("#FFFFFF", 0.55 * Math.sin(Math.PI * k), { rough: 1 })} shadow={false} />;
  })}</>
);
const HERO: ToyLook = { top: INKY.teal, sleeve: SKIN, hair: "#4A3428" };
const soak = (o: ToyPose, hip = 0.31, s = 1): ToyPose => ({ hip: hip / s - TOY.hip, feet: [{ p: [-0.1, 0.19, 0.74] }, { p: [0.1, 0.19, 0.74] }], ...o });
// where a big hand sits on an arm: its wrist over the arm's end, fingers along d
const onArm = (pose: ToyPose, i: 0 | 1, s: number, d: V3): V3 => { const a = joints(pose).arms[i], e = a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.035)); return add([e.x, e.y, e.z], nrm(d), s * 1.1); };
const Coat: React.FC<{ scope?: boolean }> = ({ scope }) => {
  const w = clay("#FFFFFF", { rough: 0.8 });
  return (
    <>
      <Lathe at={[0, 0, 0]} name="coat" pts={[[0.17, 0.12], [0.178, 0], [0.19, -0.14], [0.21, -0.34], [0.2, -0.34], [0.17, -0.1]]} scale={[1, 1, 0.82]} mat={w} />
      {[-1, 1].map((s) => <Seg key={s} a={[s * 0.075, 0.47, 0.085]} b={[s * 0.012, 0.27, 0.142]} r={0.017} mat={clay("#E3E7EE", { rough: 0.8 })} shadow={false} />)}
      {[0.17, 0.07].map((y) => <Ball key={y} at={[0, y, 0.133]} r={[0.013, 0.013, 0.007]} mat={clay("#9AA3B2")} shadow={false} />)}
      <RBox at={[0.085, 0.3, 0.128]} size={[0.07, 0.07, 0.012]} r={0.005} rot={[0, 0.45, 0]} mat={clay("#EEF1F6", { rough: 0.8 })} shadow={false} />
      <Seg a={[0.08, 0.32, 0.142]} b={[0.08, 0.37, 0.137]} r={0.007} mat={gloss(BLOOD)} shadow={false} />
      {scope ? (
        <>
          <Tube name="scope" r={0.011} mat={clay(INKY.dark, { rough: 0.4 })} pts={[[-0.075, 0.49, -0.03], [-0.095, 0.45, 0.07], [-0.07, 0.3, 0.145], [0, 0.2, 0.155], [0.07, 0.3, 0.145], [0.095, 0.45, 0.07], [0.075, 0.49, -0.03]]} />
          <Ball at={[0, 0.19, 0.163]} r={[0.03, 0.03, 0.012]} mat={metal()} />
        </>
      ) : null}
    </>
  );
};
const DOC: ToyLook = { top: "#FFFFFF", legs: "#6C7A9C", logo: false };
const Clock: React.FC<{ at: V3; r?: number; min: number; sector?: boolean; yaw?: number }> = ({ at, r = 0.3, min, sector, yaw = 0 }) => {
  const a = (min / 60) * Math.PI * 2;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={r}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(INKY.teal)} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.2, 60]} /></mesh>
      {sector && min > 0.3 ? <mesh position={[0, 0, 0.136]} material={clay("#FFD43B", { rough: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[0.8, 60, Math.PI / 2 - a, a]} /></mesh> : null}
      {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.84 * Math.sin((i * Math.PI) / 6), 0.84 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.04, 0.09, 0.02] : [0.07, 0.16, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
      <Seg a={[0, 0, 0.17]} b={[0.42 * Math.sin(-1.0 + a / 12), 0.42 * Math.cos(-1.0 + a / 12), 0.17]} r={0.045} mat={clay(INKY.dark)} shadow={false} />
      <Seg a={[0, 0, 0.2]} b={[0.7 * Math.sin(a), 0.7 * Math.cos(a), 0.2]} r={0.035} mat={clay(BLOOD)} shadow={false} />
      <Ball at={[0, 0, 0.2]} r={0.07} mat={clay(BLOOD)} shadow={false} />
    </group>
  );
};
const Table: React.FC<{ at: V3; w: number; d?: number; h?: number; color?: string }> = ({ at, w, d = 0.7, h = 0.74, color = "#F7F1E8" }) => (
  <group position={at}>
    <RBox at={[0, h - 0.03, 0]} size={[w, 0.06, d]} r={0.02} mat={clay(color, { rough: 0.5, coat: 0.2 })} />
    {[-1, 1].map((s) => <RBox key={s} at={[s * (w / 2 - 0.12), (h - 0.06) / 2, 0]} size={[0.07, h - 0.06, d - 0.16]} r={0.015} mat={clay("#B9B2BE")} />)}
  </group>
);
const BOWL: [number, number][] = [[0, 0], [0.09, 0.004], [0.16, 0.05], [0.2, 0.13], [0.208, 0.14], [0.194, 0.138], [0.15, 0.06], [0, 0.03]];
const Bowl: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = "#FFFFFF" }) => (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="bowl" pts={BOWL} mat={gloss(color)} />
    <mesh position={[0, 0.112, 0]} material={gloss("#6CC4EE", { rough: 0.08 })}><cylinderGeometry args={[0.18, 0.17, 0.012, 40]} /></mesh>
  </group>
);

// ================================================================ times
const times = (S: Timeline) => ({
  wr: S.at("hook", "կնճռոտվեցին"), seems: S.at("hook", "Թվում"), skin0: S.at("hook", "մաշկը"), drink: S.at("hook", "ներծծել"), swell: S.at("hook", "ուռել"), but: S.at("hook", "Բայց"), body: S.at("hook", "մարմինդ"), make: S.at("hook", "ստեղծում"),
  mother: S.beat("mother"), bathe: S.at("mother", "որ", 0), few: S.at("mother", "մի"), not: S.at("mother", "չի"), nv: S.at("mother", "նյարդը"), dmg: S.at("mother", "վնասված"), op: S.at("mother", "Վիրահատ"), folds: S.at("mother", "կնճիռները"), slow: S.at("mother", "կամաց"), ret: S.at("mother", "վերադարձան"),
  nerve: S.beat("nerve"), n24: S.at("nerve", "24"), none: S.at("nerve", "ոչ"), cut: S.at("nerve", "կտրված"), sm: S.at("nerve", "չկնճռոտվեց"), only: S.at("nerve", "Միայն"), notE: S.at("nerve", "չի"),
  vess: S.beat("vessels"), vNerve: S.at("vessels", "նյարդը"), narrow: S.at("vessels", "նեղացնում"), vessel: S.at("vessels", "անոթները"), blood: S.at("vessels", "արյունը"), quarter: S.at("vessels", "քառորդով"), pad: S.at("vessels", "բարձիկը"), empty: S.at("vessels", "դատարկվում"), vskin: S.at("vessels", "մաշկը"), vfold: S.at("vessels", "ծալվում"), like: S.at("vessels", "ինչպես"), raisin: S.at("vessels", "չամիչ"),
  tread: S.beat("tread"), why: S.at("tread", "ինչի՞"), maybe: S.at("tread", "Գուցե"), tyre: S.at("tread", "անվադողի"), wat: S.at("tread", "ջուրը"), out: S.at("tread", "հեռացնում"), slip: S.at("tread", "մատդ"), n20: S.at("tread", "20"), and: S.at("tread", "և"), p12: S.at("tread", "12"), less: S.at("tread", "քիչ"),
  twist: S.beat("twist"), berlin: S.at("twist", "Բեռլինում"), n40: S.at("twist", "40"), lvl: S.at("twist", "կնճիռները"), nohelp: S.at("twist", "չօգնեցին"), then: S.at("twist", "Հետո"), london: S.at("twist", "Լոնդոնում"), n500: S.at("twist", "500"), w3: S.at("twist", "կնճռոտ"), lessF: S.at("twist", "ավելի", 1), justWet: S.at("twist", "ուղղակի"),
  race: S.beat("race"), who: S.at("race", "ո՞ւմ"), one: S.at("race", "Մեկին"), m2: S.at("race", "2"), other: S.at("race", "մյուսին"), m37: S.at("race", "37"), both: S.at("race", "երկուսն"),
  close: S.beat("closing"), cBody: S.at("closing", "մարմինդ"), know: S.at("closing", "գիտենք"), butW: S.at("closing", "Իսկ"), argue: S.at("closing", "վիճում"),
});
type Tm = ReturnType<typeof times>;
type Shot3 = React.FC<{ t: number; T: Tm }>;

// ================================================================ shots
const HS = 0.33;
const HERO_D: V3 = [-0.1, 1, 0.2];
const HERO_POSE = (t: number, face: ToyPose["face"], o: ToyPose = {}): ToyPose => soak({
  arms: [{ to: [-0.42, 0.97 + 0.01 * Math.sin(t * 1.7), 0.35], pole: [-1, -0.7, 0] }, { to: [0.36, 0.88, 0.24], pole: [1, -0.4, -0.3] }], face, head: { yaw: -0.34, pitch: -0.05 }, ...o,
}, 0.36);
// the bather and the big hand: the first picture, the wrong idea (the tips drink and blow up), the signal from the body; later the start of the inside view, the question, the answer
const Bath: Shot3 = ({ t, T }) => {
  const hook = t < T.mother.start, inn = t >= T.vess.start - 0.2 && t < T.narrow + 0.5, why = t >= T.tread.start - 0.2 && t < T.maybe, end = t >= T.close.start - 0.2;
  const drink = hook && t > T.seems - 0.3 && t < T.but + 0.6, sig = hook && t >= T.but;
  const wet = hook ? ramp(t, T.skin0 - 0.1, 1.2) * (1 - ramp(t, T.but, 0.35)) : 0;
  const swell = hook ? clamp01(0.12 * wet + 0.88 * pop(t, T.swell - 0.12, 9, 0.4) * (1 - ramp(t, T.but - 0.12, 0.22))) * (t > T.but + 0.15 ? 0 : 1) : 0;
  const line = sig ? ramp(t, T.body - 0.15, 1.0, (x) => x) : end ? 1 : 0;
  const k = hook ? (t < T.but ? (0.85 + 0.15 * ramp(t, T.wr - 0.1, 0.4)) * (1 - ramp(t, T.skin0 - 0.2, 0.9)) : ramp(t, T.make - 0.25, 0.75)) : inn ? 0 : 1;
  const face: ToyPose["face"] = drink ? { eyes: 1, brow: 1, open: 0.3 + 0.7 * clamp01(swell), look: [-1, 0.9], blush: 0.5 } : sig ? { eyes: 1, brow: 0.6, look: [-1, 0.9], smile: 0.5, open: line > 0.95 ? 0.3 : 0 } : hook ? { eyes: 1, brow: 1, open: 0.5, look: [-1, 0.8], blush: 0.5 } : inn ? { eyes: 0.15, smile: 0.9, blush: 0.6 } : why ? { eyes: 1, brow: 1, worry: 0.3, look: [-1, 0.9], smile: -0.4 } : { eyes: 1, look: [-1, 0.9], smile: 0.9, blush: 0.5 };
  const turn = 0.14 * Math.sin(t * 1.3);
  const pose = HERO_POSE(t, face, why ? { head: { yaw: -0.34, pitch: -0.02, roll: 0.13 } } : {});
  const at = onArm(pose, 0, HS, HERO_D), n: V3 = [0.12 + turn, -0.18, 1];
  const Z = -0.42;
  const hand: V3 = add(add(at, nrm(HERO_D), HS * 0.42), [0, 0, Z]), tips: V3 = add(add(at, nrm(HERO_D), HS * 0.95), [0.02, 0, Z]);
  const view = shotAt(t, [
    { at: 0, c: [-0.2, 1.335, -0.1], h: 1.04, yaw: 0.05, pitch: 0.1, fov: 40 }, { at: 0.15, dur: 2.2, c: [-0.23, 1.35, -0.1], h: 0.98, yaw: -0.08, fov: 40 }, { at: T.wr - 0.45, dur: 1.2, c: [hand[0] + 0.02, hand[1] + 0.06, hand[2]], h: 0.64, yaw: 0.05, fov: 40 },
    { at: T.seems - 0.1, dur: 0.9, c: [tips[0], tips[1] - 0.06, tips[2]], h: 0.56, yaw: -0.05, fov: 40 }, { at: T.but - 0.05, dur: 1.2, c: [-0.17, 1.2, -0.1], h: 1.14, yaw: -0.14, pitch: 0.08, fov: 36 }, { at: T.but + 1.2, dur: 1.6, c: [-0.2, 1.25, -0.1], h: 1.0, yaw: 0.08, pitch: 0.08, fov: 36 },
    { at: T.vess.start - 0.25, c: [-0.17, 1.2, -0.1], h: 1.15, yaw: 0.2, fov: 36 }, { at: T.vess.start, dur: 0.9, c: [tips[0], tips[1] + 0.02, tips[2]], h: 0.34, yaw: 0.3, fov: 36 },
    { at: T.tread.start - 0.25, c: [-0.19, 1.24, -0.1], h: 1.14, yaw: 0.22, pitch: 0.08, fov: 36 }, { at: T.tread.start, dur: 2.4, c: [-0.22, 1.29, -0.1], h: 0.98, yaw: -0.02, fov: 36 },
    { at: T.close.start - 0.25, c: [-0.18, 1.24, -0.1], h: 1.16, yaw: -0.2, pitch: 0.1, fov: 36 }, { at: T.close.start, dur: 3.2, c: [-0.22, 1.29, -0.1], h: 0.98, yaw: 0.08, pitch: 0.06, fov: 36 },
  ]);
  const J = joints(pose), A = J.arms[0], hd = J.head;
  // from the head down behind the cheek, over the shoulder and along the arm
  const path: V3[] = [[hd.x - 0.15, hd.y + 0.13, hd.z + 0.13], [hd.x - 0.205, hd.y + 0.02, hd.z + 0.06], [hd.x - 0.19, hd.y - 0.1, hd.z + 0.03], [hd.x - 0.12, hd.y - 0.2, 0.06], [A.sh.x + 0.02, A.sh.y + 0.045, 0.062], [(A.sh.x + A.mid.x) / 2, (A.sh.y + A.mid.y) / 2 + 0.01, (A.sh.z + A.mid.z) / 2 + 0.068], [A.mid.x + 0.015, A.mid.y + 0.005, A.mid.z + 0.062], [A.end.x + 0.02, A.end.y - 0.04, A.end.z + 0.05]];
  const arm = clamp01(line * 1.7), inHand = clamp01(line * 1.7 - 0.7);
  const glow = line > 0 ? 0.6 + 0.3 * Math.sin(t * 7) : 0;
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={1.9} floor={false} light={2.6} keyDir={[3.6, 5.2, 3.4]}>
        <Bathroom t={t} />
        <Toy at={[0, 0, Z]} look={HERO} pose={pose} onHead={line > 0 ? <Ball at={[-0.075, 0.135, 0.135]} r={[0.07, 0.045, 0.045]} mat={fade(NERVE, 0.8 * glow, { emissive: NERVE, glow: 1 })} shadow={false} /> : undefined}>
          <Hand at={at} d={HERO_D} n={n} s={HS} k={k} swell={swell} glass={line > 0} tint={wet > 0.02 ? Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, ["#F7CBA6", "#E9CDB9", "#D8CFCF", "#C6D3E6", "#B5D6F6"][Math.round(wet * 4)]])) : {}}>
            {inHand > 0 ? <HandNerves on={inHand} pulse={line >= 1 ? t : undefined} vessels={end ? ramp(t, T.cBody - 0.2, 0.8) : 0} /> : null}
          </Hand>
          {arm > 0 ? <Tube name={end ? "sig-e" : "sig-s"} pts={once(`path|${end}`, () => path)} r={0.017} to={arm} mat={wireMat(NERVE, 0.8)} shadow={false} /> : null}
          {/* water flies into the tips */}
          {drink ? Array.from({ length: 20 }, (_, i) => {
            const q = (t - (T.skin0 - 0.45 + i * 0.09)) / 0.6;
            if (q <= 0 || q >= 1) return null;
            const near = handP(at, HERO_D, n, HS, tipP(i % 5, 0.45 + 0.3 * random(`du${i}`), 0.9)), a = i * 2.4;
            return drop(mix(add(near, [0.22 * Math.sin(a), 0.1 * Math.cos(a) - 0.12, 0.2]), near, q * q), 0.017 * clamp01(q * 6) * (1 - 0.5 * ss(0.75, 1, q)), i);
          }) : null}
        </Toy>
        <Steam t={t} />
        {end ? <Tick at={[hand[0] + 0.31, hand[1] + 0.24, hand[2]]} s={0.62 * pop(t, T.know - 0.05)} /> : null}
      </Studio>
      {why ? <Tag p={[hand[0] + 0.33, hand[1] + 0.2, hand[2]]} view={view} on={pop(t, T.why - 0.05)} bg="#FFD43B" size={84}>?</Tag> : null}
      {drink ? <Tag x={540} y={262} on={pop(t, T.swell - 0.05) * (1 - ramp(t, T.but - 0.1, 0.2))} bg={WATER} ink="#fff" size={56}>ուռե՞լ են</Tag> : null}
      {sig ? <Tag x={690} y={262} on={pop(t, T.body + 0.05)} bg={NERVE} size={48}>ազդանշան</Tag> : null}
    </>
  );
};

const Office: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.02, 1.28, 0], h: 2.05, yaw: 0.22, pitch: 0.06 }, { at: T.mother.start - 0.1, dur: 2.2, c: [0.02, 1.32, 0], h: 1.8, yaw: -0.05 }]);
  const g = Math.sin(t * 6);
  const b = pop(t, T.mother.start + 0.08);
  return (
    <Studio view={view} at={[0, 0.9, 0]} area={2.2} floor={false}>
      <RBox at={[0, 1.8, -1.3]} size={[8, 4, 0.1]} r={0.02} mat={clay("#E2EEE6", { rough: 0.9 })} shadow={false} />
      <RBox at={[0, -0.05, 0]} size={[8, 0.1, 4]} r={0.02} mat={clay("#EAD3B8", { rough: 0.6 })} />
      {/* a cabinet with a red cross, an eye chart */}
      <RBox at={[1.12, 1.62, -1.17]} size={[0.62, 0.62, 0.16]} r={0.04} mat={clay("#FFFFFF", { rough: 0.5 })} />
      <RBox at={[1.12, 1.62, -1.08]} size={[0.3, 0.1, 0.02]} r={0.01} mat={gloss(BLOOD)} /><RBox at={[1.12, 1.62, -1.08]} size={[0.1, 0.3, 0.02]} r={0.01} mat={gloss(BLOOD)} />
      <Toy at={[-0.52, 0, 0]} yaw={0.85} look={{ top: "#E4738F", hair: "#6B3A2E", style: "bun", legs: "#4A5578", logo: false }} pose={{ arms: [{ to: [-0.12, 1.13 + 0.05 * g, 0.34], pole: [-1, -0.6, 0] }, { to: [0.16, 1.22 - 0.05 * g, 0.36], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: -0.03 }, face: { open: 0.25 + 0.3 * Math.abs(Math.sin(t * 9)), brow: 0.8, worry: 0.5, eyes: 1 } }} />
      <Toy at={[0.55, 0, 0]} yaw={-0.8} look={{ ...DOC, hair: "#8D8D95" }} pose={{ arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.05, 1.36, 0.22], pole: [1, -0.9, 0.1] }], head: { pitch: 0.05 + 0.05 * Math.sin(t * 4), yaw: -0.05 }, face: { eyes: 1, brow: 0.6, smile: 0.2 } }} onTorso={<Coat scope />} />
      {/* what she tells: a hand, two smooth fingers */}
      <group position={[-0.02, 2.02, 0.1]} scale={Math.max(0.01, b)}>
        <Ball at={[0, 0, 0]} r={[0.36, 0.29, 0.1]} mat={clay("#FFFFFF", { rough: 0.6 })} />
        <Ball at={[-0.35, -0.2, -0.02]} r={0.052} mat={clay("#FFFFFF", { rough: 0.6 })} />
        <Hand at={[-0.01, -0.03, 0.12]} s={0.185} k={[1, 1, 0, 0, 1]} tint={{ 2: "#CFC9E2", 3: "#CFC9E2" }} />
      </group>
    </Studio>
  );
};

// the boy in the bath; from the whole room into the palm and out again
const KID = 0.7;
const Boy: Shot3 = ({ t, T }) => {
  const glassy = t > T.nv - 0.25;
  const mend = ramp(t, T.op + 0.1, 0.8, (x) => x);
  const back = clamp01((t - T.folds + 0.1) / (T.ret + 0.3 - T.folds));
  const happy = ramp(t, T.slow, 0.5);
  const D: V3 = [-0.14, 1, 0.16];
  const pose: ToyPose = soak({ arms: [{ to: [-0.37, 1.4, 0.3], pole: [-1, -0.7, 0] }, { to: [0.33, 1.12, 0.26], pole: [1, -0.4, -0.3] }], head: { yaw: -0.3, pitch: -0.03 }, face: happy > 0.5 ? { smile: 1, eyes: t > T.ret ? 0.12 : 1, look: [-0.8, 0.6], blush: 0.9 } : { eyes: 1, brow: 0.7, worry: 0.7, smile: -0.4, look: [-0.8, 0.6] } }, 0.42, KID);
  const S = 0.3;
  const at = onArm(pose, 0, S, D);
  const Z = -0.35;
  const c: V3 = add(mul(add(at, nrm(D), S * 0.42), KID), [0, 0, Z]);
  const w: V3 = add(mul(add(at, nrm(D), -S * 0.95), KID), [0, 0, Z]); // the wrist, where she holds it
  const view = shotAt(t, [
    { at: 0, c: [-0.3, 0.92, -0.1], h: 1.75, yaw: 0.28, pitch: 0.16, fov: 32 }, { at: T.bathe - 0.1, dur: 1.3, c: [-0.28, 0.95, -0.1], h: 1.6, yaw: 0.12, pitch: 0.14, fov: 32 },
    { at: T.few - 0.35, dur: 1.0, c: [c[0] + 0.03, c[1] + 0.03, c[2]], h: 0.58, yaw: 0.04, pitch: 0.05, fov: 32 }, { at: T.not + 0.6, dur: 5, c: [c[0] + 0.03, c[1], c[2]], h: 0.55, yaw: -0.12, pitch: 0.04, fov: 32 },
    { at: T.slow + 0.1, dur: 1.4, c: [-0.24, 1.05, -0.15], h: 1.02, yaw: 0.06, pitch: 0.08, fov: 32 },
  ]);
  const kid = (q: V3): V3 => add(mul(handP(at, D, [0.06, -0.12, 1], S, q), KID), [0, 0, Z]);
  // the mother's hand on his wrist, in her own frame
  const MY = 1.1, MA: V3 = [-0.88, 0, w[2] - 0.14];
  const hold: V3 = [(w[0] - 0.03 - MA[0]) * Math.cos(MY) - (w[2] - MA[2]) * Math.sin(MY), w[1] - 0.02, (w[0] - 0.03 - MA[0]) * Math.sin(MY) + (w[2] - MA[2]) * Math.cos(MY)];
  return (
    <>
      <Studio view={view} at={[-0.1, 0.8, 0]} area={1.7} floor={false} light={2.4}>
        <Bathroom t={t} wall="#D3E4F3" />
        <Toy at={[0, 0, Z]} scale={KID} look={{ top: "#5B8DEF", sleeve: SKIN, hair: "#C9974F", logo: false }} pose={pose}>
          <Hand at={at} d={D} n={[0.06, -0.12, 1]} s={S} k={[1, 1, back > 0 ? 1 : 0, back > 0 ? 1 : 0, 1]} front={[1, 1, back, back, 1]} glass={glassy}>
            {glassy ? <HandNerves on={ramp(t, T.nv - 0.2, 0.5)} cut={[2, 3]} mend={mend} pulse={t} /> : null}
            {mend > 0.6 ? [2, 3].map((i) => [-0.028, 0.028].map((o) => { const p = along(`hw${i}`, HAND_WIRE(i), 0.57 + o); return <Seg key={`${i}${o}`} a={[p[0] - 0.045, p[1] + 0.012, p[2] + 0.018]} b={[p[0] + 0.045, p[1] - 0.012, p[2] + 0.018]} r={0.0085} mat={clay("#FFFFFF")} shadow={false} />; })) : null}
          </Hand>
        </Toy>
        {/* the mother kneels at the tub and holds his wrist */}
        <Toy at={MA} yaw={MY} look={{ top: "#E4738F", hair: "#6B3A2E", style: "bun", legs: "#4A5578", logo: false }} pose={{ hip: -0.36, lean: 0.36, feet: [{ p: [-0.1, 0.03, -0.36], pitch: 1.2 }, { p: [0.1, 0.03, -0.36], pitch: 1.2 }],
          arms: [{ to: [-0.05, 0.75, 0.42], pole: [-1, -0.6, 0] }, { to: hold, pole: [1, -0.8, 0] }], head: { yaw: -0.15, pitch: -0.25 }, face: happy > 0.5 ? { smile: 1, eyes: 1, blush: 0.8 } : { eyes: 1, brow: 0.8, worry: 0.8, smile: -0.5 } }} />
        <Steam t={t} />
      </Studio>
      <Call p={kid(tipP(2, 0.55, 1))} view={view} x={330} y={300} on={pop(t, T.not) * (1 - ramp(t, T.nv - 0.3, 0.2))} bg={SMOOTH} ink="#fff" size={50}>հարթ մատներ</Call>
      <Call p={kid(along("hw3", HAND_WIRE(3), 0.84))} view={view} x={300} y={300} on={pop(t, T.nv) * (1 - ramp(t, T.slow - 0.2, 0.2))} bg={NERVE} size={54}>նյարդ</Call>
    </>
  );
};

const Clinic: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.05, 1.0, 0.1], h: 1.9, yaw: 0.35, pitch: 0.2 }, { at: T.nerve.start - 0.1, dur: 1.2, c: [0.0, 1.0, 0.1], h: 1.65, yaw: 0.12, pitch: 0.22 }]);
  return (
    <Studio view={view} at={[0, 0.8, 0]} area={2} floor={false}>
      <RBox at={[0, 1.8, -1.5]} size={[8, 4, 0.1]} r={0.02} mat={clay("#DDE7F2", { rough: 0.9 })} shadow={false} />
      <RBox at={[0, -0.05, 0]} size={[8, 0.1, 4]} r={0.02} mat={clay("#E9E2D8", { rough: 0.6 })} />
      <Table at={[0, 0, 0.2]} w={1.5} />
      <Bowl at={[-0.14, 0.74, 0.18]} s={1.35} color="#BFE3EA" />
      <Toy at={[-0.14, 0, -0.34]} look={{ top: "#8FB4E3", hair: "#2C2430", style: "short", logo: false }} pose={{ hip: -0.3, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.06, 0.94, 0.47], pole: [-1, -0.3, 0] }, { to: [0.24, 0.8, 0.36], pole: [1, -0.4, 0] }], head: { pitch: 0.25 }, face: { eyes: 1, look: [0, -0.8], smile: 0.3 } }} />
      <Toy at={[0.62, 0, -0.2]} yaw={-0.55} look={{ ...DOC, hair: "#8A5A35", style: "bob" }} pose={{ arms: [{ to: [-0.06, 1.1, 0.3], pole: [-1, -0.8, 0] }, { to: [0.12, 1.13 + 0.02 * Math.sin(t * 9), 0.31], pole: [1, -0.8, 0] }], head: { pitch: 0.22, yaw: -0.15 }, face: { eyes: 1, look: [-0.3, -0.8], smile: 0.4 } }} onTorso={<Coat />}>
        <group position={[0.02, 1.13, 0.35]} rotation={[-0.75, 0, 0]}>
          <RBox at={[0, 0, 0]} size={[0.27, 0.35, 0.016]} r={0.008} mat={clay(INKY.wood)} />
          <RBox at={[0, -0.01, 0.011]} size={[0.235, 0.3, 0.006]} r={0.003} mat={clay("#FFFFFF")} />
        </group>
      </Toy>
    </Studio>
  );
};

// 24 patients: a hand each over a basin; the folds come everywhere but on the fingers of the cut nerve
const Hands24: Shot3 = ({ t, T }) => {
  const k = q20(ramp(t, T.none - 0.5, 1.6));
  const view = shotAt(t, [{ at: 0, c: [0, 1.62, -0.1], h: 2.3, yaw: 0.3, pitch: 0.18 }, { at: T.n24 - 0.15, dur: 1.5, c: [0, 1.86, 0], h: 4.15, yaw: 0.1, pitch: 0.14 }, { at: T.none + 0.2, dur: 4.5, c: [0, 1.86, 0], h: 4.0, yaw: -0.12, pitch: 0.1 }]);
  const flash = during(t, T.sm - 0.1, T.sm + 1.2);
  return (
    <>
      <Studio view={view} at={[0, 1.4, 0]} area={2.9} floor={false} light={2.3}>
        <RBox at={[0, 2, -1.2]} size={[9, 6, 0.1]} r={0.02} mat={clay("#E6EEF5", { rough: 0.9 })} shadow={false} />
        {[0, 1, 2, 3].map((r) => <RBox key={r} at={[0, 0.0 + r * 0.98, -0.45 + 0.02 * r]} size={[4.5, 0.05, 0.85]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}
        {Array.from({ length: 24 }, (_, i) => {
          const c = i % 6, r = Math.floor(i / 6);
          const p = pop(t, T.n24 - 0.35 + 0.035 * i, 9, 0.6);
          if (p <= 0.01) return null;
          const x = (c - 2.5) * 0.71, y = 0.03 + r * 0.98;
          return (
            <group key={i} position={[x, y, -0.35]}>
              <Bowl at={[0, 0, 0]} s={1.35 * Math.min(1, p)} color={["#BFE3EA", "#F7D9C4", "#D8E8C8", "#E6D3F0"][(c + r) % 4]} />
              <group position={[0, 0.34 * p + 0.1, 0]} rotation={[-0.04, 0.12 * Math.sin(t * 1.3 + i), 0.05 * Math.sin(i * 2.1)]} scale={[(i % 2 ? -1 : 1) * 0.29 * p, 0.29 * p, 0.29 * p]}>
                <mesh geometry={miniHand((c * 2 + r * 3) % 4, k)} material={foldClay("#FFFFFF")} castShadow receiveShadow position={[0, 0.2, 0]} />
              </group>
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n24) * (1 - ramp(t, T.cut - 0.3, 0.2))} size={54}>24 հիվանդ</Tag>
      <Tag x={540} y={236} on={pop(t, T.cut - 0.1) * (1 + 0.1 * flash)} bg={SMOOTH} ink="#fff" size={46}>կտրված նյարդ՝ հարթ մատ</Tag>
    </>
  );
};

// water alone: a hand lies in a bowl; drops fall on the two fingers with the cut nerve and nothing happens
const OnlyWater: Shot3 = ({ t, T }) => {
  const at: V3 = [0.02, 0.43, 0.12], d: V3 = [-0.12, 0.12, -1], n: V3 = [0, 1, 0.12], S = 0.54;
  const view = shotAt(t, [{ at: 0, c: [0.02, 0.45, -0.06], h: 1.75, yaw: 0.3, pitch: 0.75, fov: 32 }, { at: T.only - 0.15, dur: 1.7, c: [0.0, 0.5, -0.2], h: 1.3, yaw: -0.02, pitch: 0.92, fov: 32 }]);
  return (
    <>
      <Studio view={view} at={[0, 0.4, 0]} area={1.8} floor={false}>
        <RBox at={[0, -0.05, 0]} size={[8, 0.1, 8]} r={0.02} mat={clay("#E9D6BC", { rough: 0.6 })} />
        <Lathe at={[0, 0, 0]} name="bigbowl" pts={[[0, 0], [0.45, 0.01], [0.74, 0.18], [0.86, 0.5], [0.9, 0.54], [0.84, 0.545], [0.78, 0.46], [0.68, 0.2], [0.4, 0.08], [0, 0.07]]} mat={gloss("#FFFFFF")} />
        <mesh position={[0, 0.25, 0]} material={gloss("#8FD0F2", { rough: 0.1 })} receiveShadow><cylinderGeometry args={[0.76, 0.62, 0.26, 64]} /></mesh>
        <Hand at={at} d={d} n={n} s={S} k={[1, 0, 0, 1, 1]} tint={{ 1: "#B5B0CC", 2: "#B5B0CC" }} glass cuff="#8FB4E3"><HandNerves cut={[1, 2]} pulse={t} /></Hand>
        {/* the water covers half of it */}
        <mesh position={[0, 0.475, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#4FB3F2", { opacity: 0.42, rough: 0.04, coat: 1, env: 1.2 })}><circleGeometry args={[0.795, 64]} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const f = i % 2 ? 2 : 1, p = handP(at, d, n, S, tipP(f, 0.55, 1.02)), q = (t - (T.only - 0.15 + 0.38 * i)) / 0.3, r = (q - 1) / 1.6;
          return (
            <React.Fragment key={i}>
              {q > 0 && q < 1 ? drop([p[0], p[1] + 0.75 * (1 - q * q), p[2]], 0.05, `d${i}`) : null}
              {r > 0 && r < 1 ? <mesh position={[p[0], 0.482, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.06 + 0.2 * r} material={clay("#FFFFFF", { opacity: Math.round(0.8 * (1 - r) * 20) / 20 })}><ringGeometry args={[0.86, 1, 48]} /></mesh> : null}
              {r > 0 && r < 0.5 ? [0, 1, 2, 3, 4].map((j) => <Ball key={j} at={[p[0] + Math.cos(j * 1.26) * 0.16 * r * 2, p[1] + 0.02 + 0.32 * r * (1 - 2 * r), p[2] + Math.sin(j * 1.26) * 0.16 * r * 2]} r={0.014} mat={gloss(WATER)} shadow={false} />) : null}
            </React.Fragment>
          );
        })}
      </Studio>
      <Tag x={540} y={250} on={pop(t, T.only)} bg={WATER} ink="#fff" size={54}>միայն ջուր</Tag>
      <Call p={handP(at, d, n, S, tipP(2, 0.7, 1))} view={view} x={300} y={430} on={pop(t, T.notE - 0.05)} bg={SMOOTH} ink="#fff" size={48}>հարթ</Call>
    </>
  );
};

// the hand round the cut finger (its middle one), palm down, fingers to us
const CUT_S = 7.85;
const CUT_AT = (() => {
  const b = BONES[2], q = basis([0, 0, 1], [0, -1, 0]).multiply(basis(b.D[2].d, b.D[2].n).invert());
  const j = new THREE.Vector3(...b.J[2]).multiplyScalar(CUT_S).applyQuaternion(q);
  return { q, p: [-j.x, -j.y, -1.95 - j.z] as V3 };
})();
const Inside: Shot3 = ({ t, T }) => {
  const open = ramp(t, T.vNerve + 0.35, 0.6);
  const narrow = ramp(t, T.narrow + 0.1, 1.5);
  const few = ramp(t, T.quarter - 0.3, 0.8);
  const pad = ramp(t, T.empty - 0.5, 1.3);
  const k = 0.12 * pad + 0.88 * ramp(t, T.vskin - 0.1, 1.2);
  const pulse = (((t - T.vNerve) / 0.9) % 1) * 0.62;
  const view = shotAt(t, [
    { at: 0, c: [0, -0.3, -4.5], h: 14, yaw: 0.55, pitch: 0.42 }, { at: T.vNerve - 0.05, dur: 1.0, c: [0, -0.02, 0], h: 2.95, yaw: 0.36, pitch: 0.2 },
    { at: T.vessel - 0.3, dur: 3.6, c: [0, -0.1, 0], h: 2.6, yaw: -0.16, pitch: 0.1 }, { at: T.pad - 0.3, dur: 2.2, c: [0, -0.28, 0], h: 2.1, yaw: 0.1, pitch: 0.02 }, { at: T.vskin - 0.4, dur: 1.5, c: [0, -0.12, 0], h: 2.6, yaw: 0.24, pitch: 0.12 },
  ]);
  return (
    <>
      <Studio view={view} at={[0, 0, -1]} area={4.2} floor={false} light={2.3} keyDir={[2.6, 5.2, 5.4]}>
        <group position={CUT_AT.p} quaternion={CUT_AT.q} scale={CUT_S}><HandBody k={q20(k)} hide={[2]} /></group>
        <FingerCut narrow={narrow} few={few} pad={pad} k={k} run={(t - T.vess.start) * 0.055} pulse={pulse} squeeze={narrow * (0.6 + 0.4 * Math.sin(t * 6))} />
        {/* the cut-off end slides away */}
        {open < 0.98 ? <group position={[1.9 * open, 0.9 * open, 0.06 + 2.6 * open]} rotation={[0, 0.5 * open, 0]}><mesh geometry={capGeo()} material={foldClay(SKIN, { side: THREE.DoubleSide })} castShadow /></group> : null}
      </Studio>
      <Call p={along("nrvc", NRV, 0.3)} view={view} x={250} y={400} on={pop(t, T.narrow + 0.4) * (1 - ramp(t, T.blood, 0.25))} bg={NERVE} size={50}>նյարդ</Call>
      <Call p={along("arcc", ARC, 0.7)} view={view} x={820} y={1030} on={pop(t, T.narrow + 0.8) * (1 - ramp(t, T.blood, 0.25))} bg={BLOOD} ink="#fff" size={50}>անոթ</Call>
      <Tag x={540} y={236} on={pop(t, T.quarter - 0.15) * (1 - ramp(t, T.pad - 0.2, 0.25))} bg={BLOOD} ink="#fff" size={52}>արյունը՝ մոտ ¼ պակաս</Tag>
      <Call p={[0.2, -0.7, 0.08]} view={view} x={770} y={1050} on={pop(t, T.pad) * (1 - ramp(t, T.vskin - 0.2, 0.25))} bg="#FFFFFF" size={50}>բարձիկ</Call>
    </>
  );
};

const Raisin: Shot3 = ({ t, T }) => {
  const k = ramp(t, T.like + 0.15, T.raisin - T.like + 0.5, (x) => x);
  const kk = q20(k);
  const view = shotAt(t, [{ at: 0, c: [-0.02, 1.12, 0], h: 2.5, yaw: 0.22, pitch: 0.08 }, { at: T.like - 0.2, dur: 2.6, c: [-0.2, 1.16, 0], h: 2.05, yaw: -0.1, pitch: 0.05 }]);
  const c = new THREE.Color("#8E5BB5").lerp(new THREE.Color("#6B3524"), kk);
  const at: V3 = [0.62, 0.72, 0];
  return (
    <Studio view={view} at={[0, 0.8, 0]} area={2.1} floorY={-0.2} fog={[7, 14]}>
      {/* a bunch: one grape beside the index finger, two more behind */}
      <group position={[-0.62, 1.68 - 0.02 * k, 0.12]} rotation={[0.1, 0.35 * Math.sin(t * 0.9), 0.06]}>
        <mesh geometry={grapeGeo(kk)} material={foldClay(`#${c.getHexString()}`, { rough: Math.round((0.22 + 0.4 * k) * 10) / 10, coat: Math.round((0.8 - 0.6 * k) * 10) / 10 })} scale={0.37} castShadow receiveShadow />
        <Tube name="stem" pts={[[0, 0.36, 0], [0.01, 0.52, 0], [0.1, 0.66, -0.02], [0.32, 0.78, -0.06]]} r={0.026} mat={clay("#8A6B3A", { rough: 0.9 })} />
        <Ball at={[-0.14, 0.58, 0.0]} r={[0.2, 0.035, 0.13]} rot={[0.4, 0.2, 0.45]} mat={clay("#6FA24A", { rough: 0.7 })} />
      </group>
      <Hand at={at} d={[-1, 0.1, 0.05]} n={[0.08 * Math.sin(t), -0.05, 1]} s={0.98} k={kk} cuff={INKY.teal} />
    </Studio>
  );
};

// the grooves of a tyre, the folds of a fingertip on wet glass: the same water, the same way out - maybe
const Tread: Shot3 = ({ t, T }) => {
  const S = 0.92, at: V3 = [0.8, 0.02, 0.05], d: V3 = [-0.03, 1, 0], n: V3 = [0, 0, 1];
  const flow = ramp(t, T.wat - 0.5, 0.6);
  const hold = ramp(t, T.slip - 0.1, 0.25) * (1 - ramp(t, T.slip + 0.45, 0.12));
  const slide = 0.1 * ramp(t, T.slip - 0.1, 0.55, (x) => x);
  const spin = (t - T.maybe) * 2.3;
  const view = shotAt(t, [{ at: 0, c: [-0.3, 0.8, 0], h: 2.6, yaw: 0.3, pitch: 0.18 }, { at: T.maybe - 0.1, dur: 1.3, c: [0.08, 0.78, 0], h: 2.65, yaw: 0.05, pitch: 0.12 }, { at: T.tyre + 0.4, dur: 1.6, c: [0.1, 0.8, 0], h: 2.45, yaw: -0.08, pitch: 0.1 }, { at: T.out - 0.1, dur: 1.4, c: [0.72, 1.06, 0.1], h: 1.2, yaw: -0.12, pitch: 0.04 }]);
  const q: V3 = handP(at, d, n, S, add(tipP(2, 0.5, 1.05), [0, 0, 0]));
  return (
    <>
      <Studio view={view} at={[0, 0.5, 0]} area={2.4} floor={false}>
        <RBox at={[-2.45, -0.09, -0.6]} size={[4.9, 0.12, 4.4]} r={0.03} mat={gloss("#8FA2B8", { rough: 0.12 })} />
        <mesh position={[-0.75, -0.022, 0.55]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.75, 1.0, 1]} material={gloss("#5CB8F0", { rough: 0.05 })}><circleGeometry args={[1, 60]} /></mesh>
        {/* the tyre rolls towards us through the puddle; its grooves carry the water away */}
        <group position={[-0.75, 0.84, -0.15]} rotation={[0, 0.3, 0]} scale={0.86}>
          <group rotation={[spin, 0, 0]}>
            <mesh geometry={tyreGeo()} material={foldClay("#4A4655", { rough: 0.6 })} castShadow receiveShadow />
            <mesh rotation={[0, 0, Math.PI / 2]} material={clay("#9BA4B0", { rough: 0.45 })}><cylinderGeometry args={[0.65, 0.65, 0.71, 48]} /></mesh>
            {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.35, 0.38 * Math.sin(i * 1.257), 0.38 * Math.cos(i * 1.257)]} rotation={[0, 0, Math.PI / 2]} material={clay("#4A4655")}><cylinderGeometry args={[0.13, 0.13, 0.03, 24]} /></mesh>)}
            <Ball at={[-0.355, 0, 0]} r={[0.05, 0.1, 0.1]} mat={metal()} />
          </group>
          {flow > 0.1 ? GROOVES.map((x, i) => [0, 1, 2].map((j) => { const u = (((t * 0.75 + j / 3 + i * 0.13) % 1) + 1) % 1; return <mesh key={`${i}${j}`} position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={WET()}><torusGeometry args={[0.962, 0.024 * Math.sin(Math.PI * clamp01(u * 0.92 + 0.08)), 10, 24, 0.42]} /></mesh>; }).map((m, j) => { const u = (((t * 0.75 + j / 3 + i * 0.13) % 1) + 1) % 1; return <group key={j} rotation={[1.45 - 2.1 * u, 0, 0]}>{m}</group>; })) : null}
          {Array.from({ length: 14 }, (_, i) => { const u = (t * 1.5 + random(`sp${i}`)) % 1, s = i % 2 ? 1 : -1; return <Ball key={i} at={[s * (0.36 + 0.75 * u), -0.93 + 1.3 * u * (1 - u) * (0.5 + random(`sq${i}`)), 0.35 + 0.5 * u * random(`sr${i}`)]} r={0.035 * flow * (1 - 0.6 * u)} mat={WET()} shadow={false} />; })}
        </group>
        {/* a hand pressed on wet glass, seen through it */}
        <Hand at={at} d={d} n={n} s={S} k={1} cuff={INKY.teal}><HandWater t={t} fingers={[1, 2, 3, 4]} on={flow} r={0.018} /></Hand>
        <group position={[0.76, 0.98 - slide + 0.012 * hold * Math.sin(t * 40), 0.36]}>
          <RBox at={[0, 0, 0]} size={[1.3, 1.1, 0.025]} r={0.012} mat={clay("#DDF2FB", { opacity: 0.16, rough: 0.04, coat: 1, env: 1.3 })} shadow={false} />
          {[-0.55, 0.55].map((y) => <RBox key={y} at={[0, y, 0]} size={[1.33, 0.035, 0.05]} r={0.012} mat={metal()} />)}
          {[-0.65, 0.65].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.035, 1.13, 0.05]} r={0.012} mat={metal()} />)}
          {Array.from({ length: 16 }, (_, i) => <Ball key={i} at={[(random(`gx${i}`) - 0.5) * 1.2, (random(`gy${i}`) - 0.5) * 1.0 - 0.06 * ((t * 0.4 + random(`gz${i}`)) % 1), 0.014]} r={[0.013, 0.018, 0.006]} mat={gloss(WATER, { opacity: 0.75 })} shadow={false} />)}
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe)} bg="#FFD43B" size={54}>գուցե</Tag>
      <Tag p={q} view={view} dy={6} on={pop(t, T.out + 0.1)} bg={WATER} ink="#fff" size={50}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the tank test
const MARBLE = ["#D7263D", "#F2A541", "#5B8DEF", "#7FB069", "#8A6FC2", "#FFD43B"];
const TankTest: React.FC<{ t: number; per?: number; look: ToyLook; z?: number }> = ({ t, per = 1.15, look, z = 0 }) => {
  const c = t / per, n = Math.floor(c), p = c - n;
  const HOLE: V3 = [-0.045, 1.13, 0.1], HOLE2: V3 = [0.05, 1.13, 0.1], TANK: V3 = [-0.34, 0.9, 0.1], BOX: V3 = [0.33, 1.07, 0.1];
  const e = (a: number, b: number) => ss(a, b, p);
  const over: V3 = [-0.33, 1.16, 0.12];
  const R = p < 0.22 ? mix(HOLE, over, e(0, 0.22)) : p < 0.42 ? mix(over, TANK, e(0.22, 0.42)) : p < 0.62 ? mix(TANK, over, e(0.42, 0.62)) : mix(over, HOLE, e(0.62, 0.9));
  const Lh = p < 0.45 ? mix(HOLE2, BOX, e(0.05, 0.4)) : mix(BOX, HOLE2, e(0.5, 0.88));
  const Z = z - 0.32;
  const rel = (q: V3): V3 => [q[0], q[1], q[2] + 0.32 - 0.02];
  const col = (i: number) => gloss(MARBLE[((i % 6) + 6) % 6]);
  return (
    <group position={[0, 0, z]}>
      <Table at={[0, 0, 0.12]} w={1.25} d={0.56} />
      {/* tank */}
      <mesh position={[-0.34, 0.86, 0.12]} material={clay("#4FB3F2", { opacity: 0.5, rough: 0.05, coat: 0.5 })}><boxGeometry args={[0.36, 0.23, 0.3]} /></mesh>
      <RBox at={[-0.34, 0.895, 0.12]} size={[0.4, 0.31, 0.34]} r={0.02} mat={clay("#EAF6FB", { opacity: 0.25, rough: 0.05, coat: 1, env: 1.2 })} shadow={false} />
      {Array.from({ length: 22 }, (_, i) => <Ball key={i} at={[-0.48 + 0.055 * (i % 6) + 0.012 * random(`mx${i}`), 0.768 + 0.03 * Math.floor(i / 15), 0.03 + 0.055 * (Math.floor(i / 6) % 4)]} r={0.025} mat={col(i)} shadow={false} />)}
      {/* a board with a hole */}
      <RBox at={[0, 0.9, 0.12]} size={[0.025, 0.33, 0.4]} r={0.008} mat={clay(INKY.wood)} /><RBox at={[0, 1.27, 0.12]} size={[0.025, 0.14, 0.4]} r={0.008} mat={clay(INKY.wood)} />
      {[-0.02, 0.26].map((q) => <RBox key={q} at={[0, 1.13, q - 0.02 + 0.02]} size={[0.025, 0.18, 0.12]} r={0.008} mat={clay(INKY.wood)} />)}
      {/* a box with a hole in its lid */}
      <RBox at={[0.34, 0.86, 0.12]} size={[0.32, 0.24, 0.3]} r={0.025} mat={clay("#F2C9A0", { rough: 0.7 })} />
      <mesh position={[0.34, 0.984, 0.12]} material={clay("#5A4632")}><cylinderGeometry args={[0.065, 0.065, 0.008, 28]} /></mesh>
      <Toy at={[0, 0, Z - z]} look={look} pose={{ lean: 0.1, arms: [{ to: rel(R), pole: [-1, -0.2, -0.2] }, { to: rel(Lh), pole: [1, -0.2, -0.2] }], head: { pitch: 0.2, yaw: p < 0.5 ? 0.1 : -0.15 }, face: { eyes: 1, look: [p < 0.5 ? 0.3 : -0.4, -0.9], smile: 0.4 } }} />
      {p > 0.42 && p < 0.95 ? <Ball at={add(R, [0.01, -0.035, 0.05])} r={0.03} mat={col(n)} /> : null}
      {p < 0.4 ? <Ball at={add(Lh, [0, -0.04, 0.045])} r={0.03} mat={col(n - 1)} /> : null}
    </group>
  );
};
const Watch: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0.0, 1.14, 0.38]} rotation={[-0.35, 0, 0]}><Clock at={[0, 0, 0]} r={0.085} min={(t * 14) % 60} /><Ball at={[0, 0.11, 0]} r={0.02} mat={metal()} /></group>
);
const ROWS20: Person[] = Array.from({ length: 20 }, (_, i) => ({ id: i, x: ((i % 10) - 4.5) * 0.43 + (i >= 10 ? 0.2 : 0), z: i >= 10 ? -1.75 : -1.2, y: i >= 10 ? 0.42 : 0.12, s: 0.92 + 0.12 * random(`rh${i}`) }));
const Lab: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [-0.05, 1.05, 0.1], h: 1.75, yaw: 0.45, pitch: 0.22 }, { at: T.n20 - 0.2, dur: 0.9, c: [0, 1.08, -0.3], h: 2.75, yaw: 0.2, pitch: 0.2 }, { at: T.n20 + 0.75, dur: 2, c: [0, 1.06, -0.1], h: 2.2, yaw: 0.02, pitch: 0.2 }]);
  return (
    <>
      <Studio view={view} at={[0, 0.9, -0.3]} area={2.4} floor={false}>
        <RBox at={[0, 1.9, -2.3]} size={[9, 4.4, 0.1]} r={0.02} mat={clay("#DFEAE4", { rough: 0.9 })} shadow={false} />
        <RBox at={[0, -0.05, 0]} size={[9, 0.1, 5]} r={0.02} mat={clay("#E9DDCB", { rough: 0.6 })} />
        <RBox at={[0, 0.2, -1.75]} size={[4.8, 0.42, 0.5]} r={0.03} mat={clay("#C9D8D0", { rough: 0.8 })} /><RBox at={[0, 0.06, -1.2]} size={[4.8, 0.12, 0.55]} r={0.03} mat={clay("#C9D8D0", { rough: 0.8 })} />
        <Folk people={ROWS20} hop={(i) => 0.02 * Math.abs(Math.sin(t * 3 + i))} />
        <TankTest t={t} look={{ top: "#F2A541", hair: "#2C2430", style: "bob", logo: false }} />
        <Toy at={[0.95, 0, 0.0]} yaw={-0.6} look={{ ...DOC, hair: "#4A3428", style: "short" }} pose={{ arms: [{ to: [-0.05, 1.06, 0.33], pole: [-1, -0.8, 0] }, { to: [0.06, 1.08, 0.34], pole: [1, -0.8, 0] }], head: { pitch: 0.18, yaw: -0.2 }, face: { eyes: 1, look: [-0.4, -0.6], smile: 0.3 } }} onTorso={<Coat />}><Watch t={t} /></Toy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n20)} size={54}>20 հոգի</Tag>
    </>
  );
};

// the time bars: smooth fingers 100, wrinkled 88 (Newcastle); level in Berlin (102 to 100)
const BAR = 1.72;
const Bars: Shot3 = ({ t, T }) => {
  const berlin = t > T.twist.start;
  const g = berlin ? 1 : ramp(t, T.and - 0.1, 1.5, (x) => x);
  const a = clamp01(g), full = berlin ? lerp(0.88, 1.02, ramp(t, T.lvl - 0.05, 0.9)) : 0.88;
  const b = Math.min(g, full);
  const gone = berlin ? 0 : ramp(t, T.p12 - 0.2, 0.4);
  const fall = berlin ? ramp(t, T.lvl, 0.8) : 0;
  const view = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.75, yaw: -0.22, pitch: 0.12 }, { at: T.and - 0.2, dur: 3.4, c: [0, 1.0, 0], h: 2.6, yaw: 0.08, pitch: 0.08 }, { at: T.lvl - 0.4, c: [0, 1.0, 0], h: 2.7, yaw: 0.2, pitch: 0.12 }, { at: T.lvl - 0.2, dur: 2.4, c: [0, 1.0, 0], h: 2.6, yaw: -0.08, pitch: 0.08 }]);
  const X = -0.66;
  const row = (y: number, len: number, col: string) => (
    <group>
      <RBox at={[X + BAR / 2, y - 0.235, -0.02]} size={[BAR + 0.12, 0.05, 0.5]} r={0.02} mat={clay("#E8DDD0", { rough: 0.6 })} />
      {len > 0.02 ? <group position={[X, y, 0]} scale={[len, 1, 1]}><RBox at={[BAR / 2, 0, 0]} size={[BAR, 0.4, 0.36]} r={0.05} mat={gloss(col)} /></group> : null}
    </group>
  );
  return (
    <>
      <Studio view={view} at={[0, 1, 0]} area={2.3} fog={[8, 15]}>
        {row(1.58, a, SMOOTH)}
        {row(0.56, b, FOLDED)}
        <Hand at={[-1.05, 1.5, 0.05]} n={[0.15, 0, 1]} s={0.3} k={0} cuff={SMOOTH} />
        <Hand at={[-1.05, 0.48, 0.05]} n={[0.15, 0, 1]} s={0.3} k={1} cuff={FOLDED} />
        {/* the missing 12% */}
        {gone > 0.02 ? <RBox at={[X + BAR * 0.94, 0.56, 0]} size={[BAR * 0.12, 0.4, 0.36]} r={0.05} mat={clay("#FFFFFF", { opacity: Math.round(0.55 * gone * 20) / 20 })} shadow={false} /> : null}
        {[[X + BAR * (berlin ? 1 : 0.88), gone + (berlin ? 1 : 0)], [X + BAR, gone]].map(([x, o], i) => o > 0.02 ? <RBox key={i} at={[x, 1.03, 0.2]} size={[0.014, 1.35 * o, 0.014]} r={0.005} mat={clay(BLOOD)} shadow={false} /> : null)}
      </Studio>
      <Tag x={540} y={236} on={berlin ? 1 : pop(t, T.and)} size={48}>{berlin ? "Բեռլին. ժամանակը" : "ծախսած ժամանակը"}</Tag>
      <Tag p={[X + BAR * 0.94, 0.9, 0.2]} view={view} dx={-20} dy={-22 + 260 * fall * fall} on={(berlin ? 1 : pop(t, T.p12)) * (1 - ramp(t, T.lvl + 0.55, 0.2))} bg="#FFD43B" size={52}>−12%</Tag>
      <Tag x={560} y={1050} on={pop(t, T.nohelp - 0.1)} bg={BLOOD} ink="#fff" size={52}>չօգնեցին</Tag>
    </>
  );
};

const BLOCKS40: Person[] = Array.from({ length: 40 }, (_, i) => { const s = i < 20 ? -1 : 1, j = i % 20; return { id: 100 + i, x: s * (0.98 + (j % 4) * 0.42), z: 0.35 - Math.floor(j / 4) * 0.45, s: 0.9 + 0.14 * random(`bh${i}`), yaw: -s * 0.3 }; });
const Berlin: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0, 1.6, -0.6], h: 3.7, yaw: 0.3, pitch: 0.12 }, { at: T.twist.start - 0.1, dur: 2.6, c: [0, 1.6, -0.6], h: 3.8, yaw: 0.06, pitch: 0.14 }, { at: T.n40 - 0.5, dur: 1.6, c: [0, 1.62, -0.6], h: 4.1, yaw: -0.08, pitch: 0.18 }]);
  const st = clay("#E8CFA2", { rough: 0.8 });
  return (
    <>
      <Studio view={view} at={[0, 1.0, -0.6]} area={3.2} fog={[9, 18]}>
        <RBox at={[0, -0.03, -0.6]} size={[6.4, 0.06, 5.2]} r={0.02} mat={clay("#EFE3D0", { rough: 0.8 })} />
        {/* the Brandenburg Gate */}
        <group position={[0, 0, -2.5]}>
          {[-1.75, -1.05, -0.42, 0.42, 1.05, 1.75].map((x) => <React.Fragment key={x}><mesh position={[x, 0.95, 0]} material={st} castShadow receiveShadow><cylinderGeometry args={[0.115, 0.135, 1.9, 24]} /></mesh><RBox at={[x, 0.05, 0]} size={[0.36, 0.1, 0.42]} r={0.02} mat={st} /><RBox at={[x, 1.88, 0]} size={[0.32, 0.08, 0.38]} r={0.02} mat={st} /></React.Fragment>)}
          <RBox at={[0, 2.06, 0]} size={[4.2, 0.28, 0.62]} r={0.025} mat={st} /><RBox at={[0, 2.24, 0]} size={[4.36, 0.08, 0.72]} r={0.02} mat={st} /><RBox at={[0, 2.42, 0]} size={[2.3, 0.3, 0.5]} r={0.025} mat={st} />
          {/* the four horses and the chariot */}
          {[-0.36, -0.12, 0.12, 0.36].map((x) => <group key={x} position={[x, 2.58, 0.16]}><Seg a={[0, 0.18, -0.12]} b={[0, 0.2, 0.08]} r={0.055} mat={clay("#6FA695", { rough: 0.5 })} /><Seg a={[0, 0.22, 0.08]} b={[0, 0.36, 0.14]} r={0.035} mat={clay("#6FA695")} /><Ball at={[0, 0.38, 0.18]} r={[0.035, 0.04, 0.06]} mat={clay("#6FA695")} />{[-0.1, 0.07].map((z) => <Seg key={z} a={[0, 0.15, z]} b={[0, 0, z + 0.01]} r={0.018} mat={clay("#6FA695")} />)}</group>)}
          <Seg a={[0, 2.58, -0.1]} b={[0, 3.0, -0.1]} r={0.06} mat={clay("#6FA695", { rough: 0.5 })} /><Ball at={[0, 3.12, -0.1]} r={0.06} mat={clay("#6FA695")} />
          {[-1, 1].map((s) => <Ball key={s} at={[s * 0.16, 2.98, -0.16]} r={[0.17, 0.09, 0.03]} rot={[0, 0, s * 0.7]} mat={clay("#6FA695")} />)}
        </group>
        <Folk people={BLOCKS40.map((p, i) => ({ ...p, s: (p.s ?? 1) * Math.max(0.01, pop(t, T.n40 - 0.75 + 0.022 * (i % 20), 9, 0.6)) }))} />
        <TankTest t={t} look={{ top: "#5B8DEF", hair: "#B98A4E", style: "short", logo: false }} z={0.25} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.berlin) * (1 - ramp(t, T.n40 - 0.2, 0.2))} size={54}>Բեռլին</Tag>
      <Tag x={540} y={236} on={pop(t, T.n40)} size={54}>40 հոգի</Tag>
    </>
  );
};

// a hall of the Science Museum in London: 516 visitors, many of them children
const HALL: Person[] = Array.from({ length: 516 }, (_, i) => { const row = Math.floor(i / 24), c = i % 24; return { id: 300 + i, x: (c - 11.5) * 0.5 + 0.16 * (random(`hx${i}`) - 0.5) + (row % 2 ? 0.2 : 0), z: -1.5 - row * 0.52 + 0.14 * (random(`hz${i}`) - 0.5), s: random(`hs${i}`) < 0.5 ? 0.58 + 0.2 * random(`ht${i}`) : 0.88 + 0.14 * random(`ht${i}`), yaw: 0.9 * (random(`hw${i}`) - 0.5) }; });
const arch = () => once("arch", () => { const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(-1, 2.6); s.absarc(0, 2.6, 1, Math.PI, 0, true); s.lineTo(1, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }); });
const London: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.0, 1.12, 0.3], h: 1.8, yaw: 0.35, pitch: 0.16 }, { at: T.then - 0.1, dur: 1.2, c: [0, 1.12, 0.2], h: 1.7, yaw: 0.16, pitch: 0.18 }, { at: T.n500 - 0.35, dur: 1.7, c: [0, 2.75, -4], h: 8.7, yaw: 0.0, pitch: 0.33 }]);
  const pull = 0.5 + 0.5 * Math.sin(t * 3.2);
  const brick = clay("#D7A07C", { rough: 0.9 });
  return (
    <>
      <Studio view={view} at={[0, 0.8, -3]} area={7.5} floor={false} fog={[16, 34]} bg="#FFF7EE">
        <RBox at={[0, -0.05, -5]} size={[24, 0.1, 20]} r={0.02} mat={clay("#EBDCC8", { rough: 0.5, coat: 0.2 })} />
        <RBox at={[0, 3.6, -13.2]} size={[24, 7.4, 0.3]} r={0.02} mat={clay("#EAD9C2", { rough: 0.9 })} shadow={false} />
        {[-6, 0, 6].map((x) => <React.Fragment key={x}><mesh geometry={arch()} position={[x, 1.6, -13.05]} scale={[1.75, 1.35, 1]} material={clay("#FFFFFF", { rough: 0.7 })} /><mesh geometry={arch()} position={[x, 1.75, -12.98]} scale={[1.55, 1.28, 1]} material={clay("#BFE3F5", { rough: 0.3, emissive: "#BFE3F5", glow: 0.3 })} /></React.Fragment>)}
        {/* the clock tower behind the middle window */}
        <group position={[0, 1.8, -12.8]}>
          <RBox at={[0, 1.4, 0]} size={[0.8, 2.8, 0.14]} r={0.03} mat={brick} /><RBox at={[0, 3.1, 0.02]} size={[1.0, 0.95, 0.18]} r={0.03} mat={brick} />
          <mesh position={[0, 3.1, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.36, 0.36, 0.05, 36]} /></mesh>
          <Seg a={[0, 3.1, 0.19]} b={[0, 3.36, 0.19]} r={0.025} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 3.1, 0.19]} b={[0.16, 3.02, 0.19]} r={0.03} mat={clay(INKY.dark)} shadow={false} />
          <mesh position={[0, 3.95, 0.02]} rotation={[0, Math.PI / 4, 0]} material={clay("#5E7D74")}><coneGeometry args={[0.6, 0.85, 4]} /></mesh>
        </group>
        {/* a rocket, as in the museum's space hall */}
        <group position={[4.3, 0, -8.5]}>
          <Lathe at={[0, 0, 0]} name="rocket" pts={[[0, 0.3], [0.5, 0.32], [0.58, 0.8], [0.62, 2.4], [0.53, 3.6], [0.5, 3.74], [0, 3.76]]} mat={gloss("#FFFFFF")} />
          <Lathe at={[0, 0, 0]} name="rnose" pts={[[0, 3.7], [0.4, 3.7], [0.51, 3.74], [0.42, 4.1], [0.22, 4.6], [0, 4.95]]} mat={gloss(BLOOD)} />
          <mesh position={[0, 2.7, 0.56]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#3FA9F5")}><cylinderGeometry args={[0.22, 0.22, 0.12, 30]} /></mesh>
          {[0, 1, 2].map((i) => <RBox key={i} at={[0.72 * Math.sin(i * 2.09), 0.6, 0.72 * Math.cos(i * 2.09)]} size={[0.08, 1.2, 0.6]} r={0.03} rot={[0, i * 2.09, 0]} mat={gloss(BLOOD)} />)}
        </group>
        <Folk people={HALL} hop={(i) => 0.03 * Math.abs(Math.sin(t * 2.6 + i * 1.7))} />
        {/* the desk: squeeze one gauge, pull the other, follow the line on the screen */}
        <Table at={[0, 0, 0.35]} w={1.7} color="#FFFFFF" />
        <Toy at={[-0.2, 0, -0.15]} scale={0.82} look={{ top: "#F2C230", hair: "#8A5A35", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.1, 1.12 + 0.05 * pull, 0.4], pole: [-1, -0.5, 0] }, { swing: 0.1, bend: 0.5 }], head: { yaw: 0.35, pitch: 0.1 }, face: { eyes: 1, look: [0.6, -0.3], smile: 0.6, open: 0.2 } }} />
        <Toy at={[0.72, 0, -0.2]} yaw={-0.5} look={{ top: "#58B7A8", hair: "#4A3428", style: "short", logo: false }} pose={{ arms: [{ to: [-0.12, 1.02, 0.36], pole: [-1, -0.6, 0] }, { swing: 0.05, bend: 0.4 }], head: { pitch: 0.1, yaw: -0.2 }, face: { eyes: 1, smile: 0.8, look: [-0.5, -0.3] } }} />
        <group position={[-0.29, 0.74, 0.22]}>
          <RBox at={[0, 0.02, 0]} size={[0.24, 0.04, 0.2]} r={0.012} mat={metal()} /><Seg a={[0, 0.04, 0]} b={[0, 0.2 + 0.03 * pull, 0]} r={0.012} mat={metal()} /><RBox at={[0, 0.23 + 0.04 * pull, 0]} size={[0.09, 0.09, 0.05]} r={0.015} mat={gloss(FORCE)} />
        </group>
        <group position={[0.24, 0.74, 0.3]} rotation={[0, 0.25, 0]}>
          <RBox at={[0, 0.012, 0.1]} size={[0.42, 0.024, 0.28]} r={0.008} mat={metal("#9AA3B2")} />
          <group position={[0, 0.02, -0.04]} rotation={[-0.25, 0, 0]}><RBox at={[0, 0.15, 0]} size={[0.42, 0.28, 0.018]} r={0.008} mat={metal("#9AA3B2")} /></group>
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.london) * (1 - ramp(t, T.n500 - 0.2, 0.2))} size={54}>Լոնդոն</Tag>
      <Tag x={540} y={188} on={pop(t, T.n500)} size={54}>500-ից ավելի մարդ</Tag>
    </>
  );
};

// wet, wrinkled, dry: three pinches on the same gauge and the force each takes (3.7, 3.1, 2.7 N, read off Figure 2 of Davis 2021)
const PINCH = [{ n: 3.7, c: WATER, k: 0, wet: true, name: "թաց" }, { n: 3.1, c: FOLDED, k: 1, wet: true, name: "կնճռոտ" }, { n: 2.7, c: "#C9A27A", k: 0, wet: false, name: "չոր" }];
const NEWTON = 0.44;
const Grip: Shot3 = ({ t, T }) => {
  const up = ramp(t, T.lessF - 0.5, 1.0);
  const view = shotAt(t, [{ at: 0, c: [-0.2, 1.04, 0.2], h: 1.15, yaw: 0.2, pitch: 0.5 }, { at: T.w3 - 0.1, dur: 0.9, c: [-0.2, 1.06, 0.2], h: 0.86, yaw: 0.02, pitch: 0.46 }, { at: T.lessF - 0.4, dur: 0.9, c: [0, 0.98, 0], h: 3.1, yaw: 0.1, pitch: 0.09 }, { at: T.lessF + 0.5, dur: 3, c: [0, 0.98, 0], h: 2.95, yaw: -0.08, pitch: 0.07 }]);
  const S = 0.56, d: V3 = [0.05, 1, 0], n: V3 = [-0.8, 0, 0.6];
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.4} fog={[8, 15]}>
        {PINCH.map((p, i) => {
          const x = (i - 1) * 1.02, Hh = p.n * NEWTON * up;
          const on = pop(t, T.w3 - 0.35 + [0.35, 0, 0.7][i], 9, 0.65);
          const at: V3 = [-0.08, 0.9, 0.2], g = handP(at, d, n, S, PINCH_AT);
          const f = 0.055 * p.n * up * (1 + 0.05 * Math.sin(t * 9 + i));
          return (
            <group key={i} position={[x, 0, 0]} scale={Math.max(0.01, on)}>
              {/* the meter, once the voice comes to the force */}
              <group position={[0, -2.2 * (1 - ramp(t, T.lessF - 0.55, 0.6)), 0]} visible={t > T.lessF - 0.55}>
              <RBox at={[0.27, 0.03, -0.35]} size={[0.44, 0.06, 0.4]} r={0.02} mat={clay("#E8DDD0", { rough: 0.6 })} />
              <mesh position={[0.27, 0.06 + 0.88, -0.35]} material={clay("#EAF3F8", { opacity: 0.3, rough: 0.05, coat: 1 })}><cylinderGeometry args={[0.15, 0.15, 1.76, 36]} /></mesh>
              {Hh > 0.02 ? <mesh position={[0.27, 0.06 + Hh / 2, -0.35]} scale={[1, Hh, 1]} material={gloss(FORCE)} castShadow><cylinderGeometry args={[0.128, 0.128, 1, 36]} /></mesh> : null}
              </group>
              {/* thumb and index squeeze the gauge */}
              <Hand at={at} d={d} n={n} s={S} pose="pinch" k={p.k} cuff={p.c}>
                {p.wet && t > T.lessF - 0.4 ? [0, 1, 2, 3, 4, 5].map((q) => { const w = tipP(q % 2, 0.3 + 0.12 * q, 0.55, "pinch"); return <Ball key={q} at={[w[0] + (q % 2 ? 0.1 : 0.115), w[1] - 0.05 * ((t * 0.5 + q * 0.3) % 1), w[2]]} r={[0.014, 0.036, 0.024]} mat={gloss(WATER, { opacity: 0.85 })} shadow={false} />; }) : null}
              </Hand>
              <RBox at={g} size={[0.1, 0.16, 0.1]} r={0.03} mat={metal()} /><RBox at={g} size={[0.11, 0.05, 0.11]} r={0.018} mat={gloss(FORCE)} />
              <Arrow3 a={[g[0], g[1] + 0.24 + f, g[2]]} d={[0, -f, 0]} color={FORCE} r={0.026} />
              <Arrow3 a={[g[0], g[1] - 0.24 - f, g[2]]} d={[0, f, 0]} color={FORCE} r={0.026} />
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.w3 + 0.2)} bg={FORCE} ink="#fff" size={50}>սեղմելու ուժը</Tag>
      {PINCH.map((p, i) => { const hot = i === 0 ? during(t, T.justWet - 0.1, T.race.start, 0.2) : i === 1 ? during(t, T.w3 - 0.1, T.lessF + 1.0, 0.2) : 0; return <Tag key={i} {...(t < T.lessF + 0.1 ? { x: 540, y: 1040 } : { p: [(i - 1) * 1.02, 0, 0.2] as V3, view, dy: 40 })} on={pop(t, i === 1 ? T.w3 - 0.15 : T.lessF + 0.3 + 0.12 * i) * (1 + 0.12 * hot)} bg={p.c} ink="#fff" size={44}>{p.name}</Tag>; })}
    </>
  );
};

const Race: Shot3 = ({ t, T }) => {
  const u1 = ramp(t, T.one - 0.1, 0.5), u2 = ramp(t, T.m37 - 0.35, 0.5);
  const min = t < T.one - 0.1 ? 0.4 * ramp(t, T.race.start, 3) : t < T.other - 0.1 ? 2 * ramp(t, T.one - 0.2, 0.6) : lerp(2, 37, ramp(t, T.other - 0.1, Math.max(0.6, T.m37 - T.other), (x) => x));
  const end = ramp(t, T.both - 0.2, 0.5);
  const view = shotAt(t, [
    { at: 0, c: [0, 1.32, -0.1], h: 2.45, yaw: 0.3, pitch: 0.12 }, { at: T.race.start, dur: 3.6, c: [0, 1.32, -0.1], h: 2.15, yaw: -0.05, pitch: 0.12 },
    { at: T.one - 0.2, dur: 0.9, c: [-0.2, 1.34, -0.1], h: 1.85, yaw: 0.06, pitch: 0.06 }, { at: T.other - 0.1, dur: 0.9, c: [0.18, 1.34, -0.1], h: 1.85, yaw: -0.08, pitch: 0.06 }, { at: T.both - 0.2, dur: 1.0, c: [0, 1.36, -0.1], h: 2.1, yaw: 0.06, pitch: 0.08 },
  ]);
  const who = during(t, T.who - 0.2, T.one - 0.2);
  const HSm = 0.27;
  const sit = (i: 0 | 1, up: number, o: ToyPose): { pose: ToyPose; at: V3; d: V3 } => {
    const s = i ? 1 : -1; // the outer arm goes into the bowl and comes up with the big hand
    const low: V3 = [s * 0.14, 0.99, 0.43], high: V3 = [s * 0.33, 1.36, 0.26];
    const arm: Arm = { to: mix(low, high, up), pole: [s, -0.6 - 0.2 * up, 0] };
    const other: Arm = { to: [-s * 0.14, 0.81, 0.4], pole: [-s, -0.4, 0] };
    const pose: ToyPose = { hip: -0.26, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: i ? [other, arm] : [arm, other], ...o };
    const d: V3 = [s * 0.14, 1, 0.05];
    return { pose, at: onArm(pose, i, HSm, d), d };
  };
  const A = sit(0, u1, { head: { yaw: 0.45 * who + 0.3 * u1 * (1 - end), roll: -0.06 * u1, pitch: 0.14 * (1 - u1) * (1 - who) }, face: u1 > 0.4 ? { eyes: t > T.other ? 1 : 0.12, smile: 1, blush: 0.9, look: [0.4, 0] } : { eyes: 1, look: [0.4 * who, -0.7 * (1 - who)], smile: 0.8 } });
  const B = sit(1, u2, { head: { yaw: -0.45 * who - 0.4 * during(t, T.one + 0.2, T.other) , pitch: 0.14 * (1 - u2) * (1 - who), roll: 0.08 * during(t, T.other, T.m37) }, face: u2 > 0.4 ? { eyes: t > T.both + 0.3 ? 0.12 : 1, smile: 1, blush: 0.9 } : t > T.one ? { eyes: 1, brow: 0.5, smile: -0.2, look: [t > T.other ? 0 : -0.8, t > T.other ? -0.8 : 0.4] } : { eyes: 1, look: [-0.4 * who, -0.7 * (1 - who)], smile: 0.8 } });
  const X = 0.42, Z = -0.42;
  return (
    <>
      <Studio view={view} at={[0, 1.0, -0.2]} area={2.2} floor={false}>
        <RBox at={[0, 1.9, -1.3]} size={[8, 4.4, 0.1]} r={0.02} mat={clay("#FBE7C8", { rough: 0.9 })} shadow={false} />
        <RBox at={[0, -0.05, 0]} size={[8, 0.1, 4]} r={0.02} mat={clay("#E3C39A", { rough: 0.7 })} />
        {/* a kitchen: shelf with cups, a window */}
        <RBox at={[1.25, 1.75, -1.12]} size={[0.8, 0.05, 0.26]} r={0.02} mat={clay("#B98457", { rough: 0.7 })} />
        {[0.98, 1.22, 1.46].map((x, i) => <Lathe key={x} at={[x, 1.775, -1.12]} name="cup" pts={[[0, 0], [0.06, 0.003], [0.07, 0.03], [0.075, 0.15], [0.068, 0.15], [0.062, 0.03], [0, 0.02]]} mat={gloss(["#E4738F", "#58B7A8", "#F2C230"][i])} />)}
        <RBox at={[-1.3, 1.75, -1.24]} size={[0.8, 1.0, 0.06]} r={0.03} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[-1.3, 1.75, -1.2]} size={[0.68, 0.88, 0.04]} r={0.02} mat={clay("#BFE3F5", { rough: 0.2, emissive: "#BFE3F5", glow: 0.3 })} />
        <RBox at={[-1.3, 1.75, -1.17]} size={[0.035, 0.88, 0.03]} r={0.01} mat={clay("#FFFFFF")} /><RBox at={[-1.3, 1.75, -1.17]} size={[0.68, 0.035, 0.03]} r={0.01} mat={clay("#FFFFFF")} />
        <Clock at={[0, 2.02, -1.15]} r={0.27} min={min} sector />
        <Table at={[0, 0, 0.05]} w={1.9} color="#D9A574" />
        {[A, B].map((p, i) => {
          const s = i ? 1 : -1, up = i ? u2 : u1;
          return (
            <React.Fragment key={i}>
              <Bowl at={[s * (X + 0.14), 0.74, 0.04]} s={1.05} color={i ? "#F7D9C4" : "#BFE3EA"} />
              <Toy at={[s * X, 0, Z]} look={i ? { top: INKY.teal, hair: "#4A3428" } : { top: "#8A6FC2", hair: "#D9B26A", style: "bob", logo: false }} pose={p.pose}>
                {up > 0.12 ? <Hand at={p.at} d={p.d} n={[-s * 0.1 + 0.12 * Math.sin(t * 5) * up, 0, 1]} s={HSm * Math.min(1, up * 1.6)} k={1} left={i === 1} /> : null}
                {up > 0.05 && up < 0.98 ? Array.from({ length: 7 }, (_, q) => <Ball key={q} at={[p.at[0] + 0.14 * (random(`rw${q}`) - 0.5), p.at[1] - 0.2 - 0.35 * up * random(`rv${q}`), p.at[2] + 0.06]} r={0.014} mat={gloss(WATER)} shadow={false} />) : null}
              </Toy>
              <Tick at={[s * (X - 0.14), 1.72, Z + 0.1]} s={0.8 * pop(t, T.both + 0.15 + 0.25 * i)} />
            </React.Fragment>
          );
        })}
      </Studio>
      <Tag p={[-X, 0.74, 0.42]} view={view} dy={22} on={pop(t, T.m2 - 0.05)} bg="#FFD43B" size={50}>2 րոպե</Tag>
      <Tag p={[X, 0.74, 0.42]} view={view} dy={22} on={pop(t, T.m37 - 0.05)} bg="#FFD43B" size={50}>37 րոպե</Tag>
      <Tag x={540} y={250} on={pop(t, T.who) * (1 - ramp(t, T.one - 0.3, 0.2))} bg="#FFD43B" size={62}>?</Tag>
    </>
  );
};

// two scientists in front of a hand as tall as they are; the question mark sits on the water in its folds
const Argue: Shot3 = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.08, 1.3, 0], h: 2.95, yaw: 0.25, pitch: 0.1 }, { at: T.butW - 0.1, dur: 3, c: [0.06, 1.34, 0], h: 2.7, yaw: -0.06, pitch: 0.06 }]);
  const S = 0.92, at: V3 = [-0.02, 1.16, -0.35], d: V3 = [-0.02, 1, 0.03], n: V3 = [0, 0, 1];
  const q = Math.sin(t * 6.5);
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.4} fog={[8, 15]}>
        <mesh position={[0, 0.09, -0.35]} material={clay("#E8DDD0", { rough: 0.6 })} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.56, 0.18, 60]} /></mesh>
        <Hand at={at} d={d} n={n} s={S} k={1}><HandWater t={t} fingers={[0, 1, 2, 3, 4]} r={0.018} /></Hand>
        <Toy at={[-0.92, 0, 0.12]} yaw={0.7} look={{ ...DOC, hair: "#8D8D95" }} pose={{ arms: [{ swing: 0.1, bend: 0.5 }, { to: [0.16, 1.36 + 0.05 * q, 0.42], pole: [1, -0.6, 0] }], lean: 0.06, head: { yaw: 0.25, pitch: 0.03 * q }, face: { open: 0.2 + 0.4 * Math.abs(q), brow: 0.5, eyes: 1, look: [0.5, 0] } }} onTorso={<Coat />} />
        <Toy at={[1.08, 0, 0.12]} yaw={-0.7} look={{ ...DOC, hair: "#6B3A2E", style: "bun", skin: "#C98F66" }} pose={{ arms: [{ to: [-0.26, 1.1 - 0.05 * q, 0.34], pole: [-1, -0.6, 0] }, { to: [0.28, 1.12 + 0.05 * q, 0.32], pole: [1, -0.6, 0] }], head: { yaw: -0.25 + 0.22 * Math.sin(t * 5), roll: -0.05 }, face: { open: 0.2 + 0.35 * Math.abs(Math.cos(t * 6.5)), brow: 0.4, worry: 0.6, eyes: 1, look: [-0.5, 0] } }} onTorso={<Coat />} />
      </Studio>
      <Tag p={handP(at, d, n, S, tipP(2, 0.5, 1.05))} view={view} on={pop(t, T.butW + 0.35) * (1 + 0.12 * during(t, T.argue, T.argue + 0.5, 0.15))} bg={WATER} ink="#fff" size={52}>?</Tag>
    </>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture], with a short cream dip between them
  const plan: [number, Shot3][] = [
    [-1, Bath], [T.mother.start - 0.05, Office], [T.bathe - 0.08, Boy], [T.nerve.start - 0.05, Clinic], [T.n24 - 0.2, Hands24], [T.only - 0.12, OnlyWater], [T.vess.start - 0.05, Bath], [T.vNerve + 0.02, Inside], [T.like - 0.1, Raisin],
    [T.tread.start - 0.05, Bath], [T.maybe - 0.12, Tread], [T.n20 - 0.2, Lab], [T.and - 0.12, Bars], [T.twist.start - 0.05, Berlin], [T.lvl - 0.3, Bars], [T.then - 0.12, London], [T.w3 - 0.15, Grip], [T.race.start - 0.05, Race], [T.close.start - 0.05, Bath], [T.butW - 0.1, Argue], [end + 0.25, Bath],
  ];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const HOOK = "Մատներիդ կնճիռները|մարմինդ է ստեղծում";
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.seems ? <Title text={HOOK} on={1 - ramp(t, T.seems - 0.45, 0.3)} size={66} /> : null}
      {t > T.butW ? <Title text="Ինչպես՝ գիտենք,|ինչի համար՝ վիճում են" on={ramp(t, T.butW + 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={66} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.wr, name: "pop" }, { t: T.swell - 0.1, name: "pluck1" }, { t: T.make, name: "chime" }, { t: T.not, name: "pop" }, { t: T.op + 0.85, name: "ding" }, { t: T.n24 - 0.2, name: "whoosh" }, { t: T.vNerve - 0.3, name: "whoosh" }, { t: T.narrow + 0.2, name: "pluck2" },
    { t: T.quarter, name: "tick" }, { t: T.out - 0.1, name: "pop" }, { t: T.p12, name: "ding" }, { t: T.nohelp, name: "thud" }, { t: T.lessF + 0.3, name: "pluck3" }, { t: T.m2, name: "pluck1" }, { t: T.m37, name: "pluck2" }, { t: T.know, name: "chime" },
  ];
};
export const WRINKLED: StudioDef = { id: "WrinkledFingers", short: "wrinkled_fingers", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
