// A hand that can fill the picture: open or pinching, palm lines, nails, fingertips from smooth to wrinkled one by one (`k`), glassy with nerves and vessels
// inside (`glass`, `HandNerves`), water on it. `tipP` and `handP` give points on it. First used in wrinkled_fingers.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, Seg, Tube, clay, gloss } from "../studio";


export const NERVE = "#FFC21A";
export const WATER = "#3FA9F5";
export const BLOOD = "#D7263D";
export const SKIN = "#F7CBA6";

export const store = new Map<string, unknown>();
export const once = <T,>(key: string, make: () => T): T => {
  if (!store.has(key)) store.set(key, make());
  return store.get(key) as T;
};
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
export const nrm = (a: V3): V3 => mul(a, 1 / (len3(...a) || 1));
export const ss = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const q20 = (k: number) => Math.round(clamp01(k) * 20) / 20;
// a frame whose +y is d and whose +z is (close to) n
export const basis = (d: V3, n: V3) => {
  const y = nrm(d), z = nrm(add(n, y, -dot(n, y))), x = cross(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
};
export type Raw = { pos: ArrayLike<number>; nor: ArrayLike<number>; idx: number[]; col?: ArrayLike<number> };
export const toGeo = (m: Raw) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(m.pos), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from(m.nor), 3));
  if (m.col) g.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(m.col), 3));
  g.setIndex(m.idx);
  return g;
};
// clay whose colour is multiplied by the vertex colours (the shade in the folds)
export const foldClay = (color: string, o: { opacity?: number; rough?: number; side?: THREE.Side; coat?: number } = {}) =>
  once(`fc|${color}|${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({
    color, vertexColors: true, roughness: o.rough ?? 0.55, envMapIntensity: 0.55, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.25,
  }));

// ---------------------------------------------------------------- the hand
// A right hand, palm to +z, fingers to +y, thumb to +x; the palm is about 0.8 wide. Fingers: thumb, index, middle, ring, little.
export type Finger = { base: V3; spread?: number; dir?: V3; n?: V3; len: V3; r: number; flex: V3 };
export const FINGERS: Finger[] = [
  { base: [0.27, -0.26, 0.06], dir: [0.74, 0.66, 0.2], n: [-0.16, -0.06, 1], len: [0.32, 0.25, 0.2], r: 0.132, flex: [0.05, 0.1, 0.1] },
  { base: [0.3, 0.3, 0], spread: 0.2, len: [0.36, 0.24, 0.19], r: 0.117, flex: [0.08, 0.1, 0.1] },
  { base: [0.1, 0.36, 0], spread: 0.05, len: [0.4, 0.27, 0.2], r: 0.121, flex: [0.05, 0.1, 0.08] },
  { base: [-0.105, 0.33, 0], spread: -0.1, len: [0.37, 0.25, 0.2], r: 0.117, flex: [0.08, 0.1, 0.1] },
  { base: [-0.3, 0.24, 0], spread: -0.27, len: [0.29, 0.19, 0.18], r: 0.102, flex: [0.12, 0.12, 0.1] },
];
export type Bone = { J: V3[]; D: { d: V3; n: V3 }[]; r: number; L: number };
export const bonesOf = (fs: Finger[]): Bone[] => fs.map((f) => {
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
export type HandPose = "open" | "pinch";
export const POSES: Record<HandPose, Bone[]> = {
  open: bonesOf(FINGERS),
  pinch: bonesOf([
    { base: [0.25, -0.24, 0.08], dir: [0.13, 0.5, 0.86], n: [0, 0.86, -0.5], len: [0.34, 0.27, 0.2], r: 0.132, flex: [0.02, -0.12, -0.16] },
    { base: [0.3, 0.3, 0], spread: 0.04, len: [0.36, 0.25, 0.2], r: 0.117, flex: [0.62, 0.72, 0.34] },
    { base: [0.1, 0.34, 0], spread: 0.0, len: [0.38, 0.26, 0.2], r: 0.121, flex: [1.0, 1.25, 0.75] },
    { base: [-0.105, 0.31, 0], spread: -0.03, len: [0.36, 0.24, 0.2], r: 0.117, flex: [1.15, 1.35, 0.8] },
    { base: [-0.3, 0.24, 0], spread: -0.08, len: [0.29, 0.19, 0.18], r: 0.102, flex: [1.25, 1.35, 0.8] },
  ]),
};
export const BONES = POSES.open;
export const PALM_LINES: [number, number][][] = [
  [[0.33, 0.12], [0.17, 0.1], [0.05, -0.02], [0.02, -0.2], [0.05, -0.42]],
  [[0.31, 0.14], [0.12, 0.1], [-0.1, 0.02], [-0.26, -0.08]],
  [[-0.36, 0.1], [-0.2, 0.13], [0.0, 0.18], [0.12, 0.28]],
];
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const ell = (x: number, y: number, z: number, c: V3, r: V3) => { const k = len3((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]), m = Math.min(...r); return k > 1 ? (k - 1) * m * (1 + 0.6 * (k - 1)) : (k - 1) * m; };
export const cone = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number) => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp01((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz));
  return len3(px - ux * h, py - uy * h, pz - uz * h) - (ra + (rb - ra) * h);
};
export const C_THUMB: V3 = [0.2, -0.17, 0.055], R_THUMB: V3 = [0.19, 0.27, 0.13], C_HEEL: V3 = [-0.25, -0.13, 0.04], R_HEEL: V3 = [0.15, 0.28, 0.12], C_PADS: V3 = [0, 0.26, 0.025], R_PADS: V3 = [0.38, 0.13, 0.115], W0: V3 = [0, -0.4, -0.02], W1: V3 = [0, -1.3, -0.02];
export const handSdf = (B: Bone[]) => { const stubs = B.map((b) => add(b.J[2], b.D[2].d, b.r * 0.5)); return (x: number, y: number, z: number) => {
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
export const nets = (sdf: (x: number, y: number, z: number) => number, lo: V3, hi: V3, h: number): Raw => {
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
export const handRaw = (lod: number, pose: HandPose = "open") => once(`hand|${lod}|${pose}`, () => nets(handSdf(POSES[pose]), [-0.72, -1.2, -0.3], pose === "open" ? [0.98, 1.12, 0.4] : [0.72, 0.8, 0.86], lod ? 0.036 : 0.018));

// ---------------------------------------------------------------- a fingertip
// From the last joint (y 0) up to L, the pad to +z, radius r. k: how wrinkled (0-1); front: how far up the folds have come; swell: blown up like a balloon
export const FOLDS = 5.4;
export const foldPhase = (phi: number, u: number, seed: number) => (phi + 0.14 * Math.sin(5 * u + 1.7 * seed) + 0.07 * Math.sin(12 * u + 2.2 * phi + seed)) * FOLDS + seed * 0.9;
export const fold = (phi: number, u: number, seed: number) => { // 0 on a ridge, 1 in the valley
  const ph = foldPhase(phi, u, seed);
  const i = Math.round(ph / Math.PI);
  const amp = 0.62 + 0.38 * Math.sin(i * 2.4 + seed * 3.1) ** 2;
  const stop = 0.3 + 0.35 * ((((i * 0.618 + seed * 0.37) % 1) + 1) % 1); // some folds break off for a while
  return amp * (1 - (i % 2 ? 0.7 * ss(0.22, 0, Math.abs(u - stop)) : 0)) * (1 - Math.pow(Math.abs(Math.sin(ph)), 0.7));
};
export const tipAt = (r: number, L: number, k: number, u: number, v: number, swell: number): V3 => {
  const c = Math.cos(v), bulge = Math.sin(Math.PI * clamp01(u / 0.92));
  const cap = Math.sqrt(Math.max(0, 1 - Math.pow(clamp01((u - 0.36) / 0.64), 2.5))), tuck = 0.9 + 0.1 * Math.sqrt(clamp01(u / 0.05));
  const R = r * (0.975 + 0.06 * bulge) * cap * tuck * (1 + 0.55 * swell * Math.pow(Math.sin(Math.PI * clamp01(u * 0.9 + 0.06)), 0.8));
  return [Math.sin(v) * R * 1.02, u * L * (1 + 0.1 * swell), c * R * (c > 0 ? 1 + bulge * c * (0.07 * (1 - k) - 0.07 * k) : 1 + 0.14 * ss(0.25, 0.6, u) * c)];
};
// normals of a (nu + 1) x (nv + 1) grid that closes round v (and ends in a point at the last row, if `end` is given)
export const gridNormals = (P: Float32Array, idx: number[], nu: number, nv: number, end?: V3) => {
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
export const gridIdx = (nu: number, nv: number) => { const idx: number[] = []; for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const i = a * (nv + 1) + b; idx.push(i, i + 1, i + nv + 1, i + 1, i + nv + 2, i + nv + 1); } return idx; };
export const DEPTH = 0.5;
export const tipRaw = (r: number, L: number, k: number, seed: number, nu: number, nv: number, front = 1, swell = 0): Raw => {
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
export const tipGeo = (r: number, L: number, k: number, seed: number, fine: number, front = 1, swell = 0) => {
  const kk = q20(k), f = q20(front), s = Math.round(swell * 30) / 30;
  return once(`tip|${r}|${L.toFixed(3)}|${kk}|${seed}|${fine}|${f}|${s}`, () => toGeo(tipRaw(r, L, kk, seed, [26, 60, 110][fine], [60, 132, 240][fine], f, s)));
};
// the valley number i of a tip as a line on its surface (for the water that runs in it), lifted by `up`
export const valley = (r: number, L: number, k: number, seed: number, i: number, up: number, u0 = 0.12, u1 = 0.93) =>
  Array.from({ length: 22 }, (_, q) => {
    const u = lerp(u0, u1, q / 21);
    let v = (i * Math.PI - seed * 0.9) / FOLDS;
    for (let m = 0; m < 6; m++) v += ((i * Math.PI - foldPhase(v, u, seed)) / FOLDS) * 0.9;
    const p = tipAt(r, L, k, u, v, 0);
    return add(p, nrm([p[0], 0, p[2]]), up - 0.55 * DEPTH * r * k * fold(v, u, seed));
  });

// k: one number, or one per finger. front: how far up the folds have come (one per finger too). swell: the tips blown up. hide: fingers without their last joint
export type Ks = number | number[];
export const of = (k: Ks | undefined, i: number, d: number) => (k === undefined ? d : typeof k === "number" ? k : k[i]);
export type HandP = { pose?: HandPose; k?: Ks; front?: Ks; swell?: number; skin?: string; tint?: Record<number, string>; cuff?: string; glass?: boolean; lod?: number; hide?: number[]; children?: React.ReactNode };
export const HandBody: React.FC<HandP> = ({ pose = "open", k = 0, front, swell = 0, skin = SKIN, tint = {}, cuff, glass, lod = 0, hide = [], children }) => (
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
export const BigHand: React.FC<{ at: V3; d?: V3; n?: V3; s?: number; left?: boolean } & HandP> = ({ at, d = [0, 1, 0], n = [0, 0, 1], s = 0.215, left, ...body }) => (
  <group position={at} quaternion={basis(d, n)} scale={[left ? -s : s, s, s]}><HandBody {...body} /></group>
);
// a point of a placed hand; tipP: on the pad of finger i, u of the way up its last joint
export const tipP = (i: number, u = 0.6, lift = 1, pose: HandPose = "open"): V3 => { const b = POSES[pose][i]; return add(add(b.J[2], b.D[2].d, b.L * u), b.D[2].n, b.r * lift); };
export const handP = (at: V3, d: V3, n: V3, s: number, p: V3): V3 => { const v = new THREE.Vector3(...p).multiplyScalar(s).applyQuaternion(basis(d, n)); return [at[0] + v.x, at[1] + v.y, at[2] + v.z]; };
// water that runs along the folds of the given fingers and out
export const HandWater: React.FC<{ t: number; fingers: number[]; on?: number; r?: number }> = ({ t, fingers, on = 1, r = 0.017 }) => on < 0.1 ? null : (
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
export const WET = () => gloss("#2F9CF0", { rough: 0.06, emissive: WATER, glow: 0.25 });

// ---------------------------------------------------------------- nerves (and vessels) of the hand, half sunk in the palm side
export const HAND_WIRE = (i: number, dx = 0): V3[] => {
  const b = BONES[i];
  const on = (j: number, lift = 0.99): V3 => { const q = add(b.J[j], b.D[Math.min(2, j)].n, b.r * lift); return [q[0] + dx, q[1], q[2]]; };
  const root: V3[] = [[dx, -1.25, 0.185], [dx, -0.72, 0.2], [0.02 + dx, -0.36, 0.18]];
  if (i === 0) return [...root, [0.14 + dx, -0.24, 0.195], on(1), on(2), add(on(2, 1.0), b.D[2].d, b.L * 0.6)];
  return [...root, [b.J[0][0] * 0.7 + dx, 0.02, 0.15], [b.J[0][0] + dx, b.J[0][1] - 0.02, 0.158], on(1), on(2), add(on(2, 1.0), b.D[2].d, b.L * 0.6)];
};
export const along = (name: string, pts: V3[], k: number): V3 => { const p = once(`cv|${name}`, () => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)))).getPointAt(clamp01(k)); return [p.x, p.y, p.z]; };
export const wireMat = (c: string, g = 0.55) => clay(c, { rough: 0.35, emissive: c, glow: Math.round(g * 10) / 10 });
// on: how much of it is drawn; cut: the fingers whose nerve is broken; mend 0-1 closes the gap; pulse: a time for the running light
export const GAP: [number, number] = [0.52, 0.62];
export const HandNerves: React.FC<{ on?: number; cut?: number[]; mend?: number; pulse?: number; vessels?: number }> = ({ on = 1, cut = [], mend = 0, pulse, vessels = 0 }) => (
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
