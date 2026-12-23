// A real hand for the kit's people, who only have balls: it sits on the wrist (`wrists(pose, at, yaw)`), open or closed, warm or cold, dry or wet.
// First used in hand_dryer. For a hand that fills the picture take `BigHand` in bighand.tsx.
import React from "react";
import { random } from "remotion";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { clay, fade, joints } from "../studio";
import type { ToyPose } from "../studio";
import { keep, v3, Inst, ball1, YUP } from "./air";

export const WATER = "#9AD8FA";
export const SKIN = "#F7CBA6";
export const mixHex = (a: string, b: string, k: number) => keep(`mix|${a}|${b}|${k.toFixed(2)}`, () => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`);
// skin from cold (-1, blue) over its own colour (0) to warm (1, orange)
// (through a pale pink and a lavender: skin mixed straight with blue turns grey)
export const skinHex = (k: number, base = SKIN) => {
  const q = Math.round(Math.max(-1, Math.min(1, k)) * 20) / 20;
  const stops: [number, string][] = q < 0 ? [[0, base], [0.3, "#F1CDCB"], [0.6, "#C6CDF1"], [1, "#86BBF5"]] : [[0, base], [0.5, "#FDB981"], [1, "#FF9A4E"]];
  const a = Math.abs(q);
  const i = Math.max(1, stops.findIndex(([x]) => x >= a - 1e-6));
  return mixHex(stops[i - 1][1], stops[i][1], (a - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
};
export const skinMat = (k: number) => clay(skinHex(k), { rough: 0.5, coat: 0.12 });
export const film = (k: number) => fade(WATER, 0.3 * k, { rough: 0.03, coat: 1, env: 1.7 });
export const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// local +z along dir, local +y as near to up as possible
export const aimHand = (dir: V3, up: V3) => {
  const z = v3(dir).normalize();
  const x = v3(up).cross(z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
};
export const glob = (p: THREE.Vector3, at: V3, yaw: number): V3 => arr(p.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(v3(at)));

// ---------------------------------------------------------------- the hand: one smooth clay skin over palm, fingers and thumb
// Local frame: the wrist ball at the origin, fingers along +z, the back of the hand up (+y), the thumb on side th (the right hand has th = 1).
export type HandPose = "flat" | "open" | "fist" | "thumb" | "point";
export const POSES: Record<HandPose, { curl: [number, number, number, number]; spread: number; thumb: [number, number, number] }> = {
  flat: { curl: [0.1, 0.12, 0.14, 0.2], spread: 0.085, thumb: [0.8, 0.45, -0.1] },
  open: { curl: [0.26, 0.3, 0.34, 0.42], spread: 0.1, thumb: [0.85, 0.5, -0.25] },
  fist: { curl: [1.55, 1.6, 1.6, 1.6], spread: 0, thumb: [0.35, -0.5, -0.75] },
  thumb: { curl: [1.55, 1.6, 1.6, 1.6], spread: 0, thumb: [1.5, 1.6, 0] },
  point: { curl: [0.08, 1.6, 1.6, 1.6], spread: 0, thumb: [0.35, -0.5, -0.75] },
};
export type Cone = [number, number, number, number, number, number, number, number]; // a, b, ra, rb
export const bones = (pose: HandPose, th: number) => {
  const { curl, spread, thumb } = POSES[pose];
  const fingers: Cone[][] = [0.071, 0.081, 0.075, 0.058].map((L, i) => {
    const yaw = th * (1.5 - i) * spread;
    let p = new THREE.Vector3(th * (0.0395 - i * 0.0264), 0.004 - 0.003 * Math.abs(i - 1.2), 0.082 - 0.005 * Math.abs(i - 1));
    const out: Cone[] = [];
    let a = 0;
    [0.7, 1.0, 0.75].forEach((w, j) => {
      a += curl[i] * w;
      const d = new THREE.Vector3(Math.sin(yaw) * Math.cos(a), -Math.sin(a), Math.cos(yaw) * Math.cos(a)).multiplyScalar(L * [0.46, 0.3, 0.24][j]);
      const q = p.clone().add(d);
      const r = [0.0131, 0.0124, 0.0118, 0.0112];
      const s = i === 3 ? 0.9 : 1;
      out.push([p.x, p.y, p.z, q.x, q.y, q.z, r[j] * s, r[j + 1] * s]);
      p = q;
    });
    return out;
  });
  const [o1, o2, dn] = thumb;
  const b0 = new THREE.Vector3(th * 0.034, -0.008, 0.026);
  const dir = (o: number, dy: number, L: number) => new THREE.Vector3(th * Math.sin(o), dy, Math.cos(o)).normalize().multiplyScalar(L);
  const b1 = b0.clone().add(dir(o1, dn, 0.044));
  const b2 = b1.clone().add(dir(o2, dn * 0.7, 0.038));
  fingers.push([[b0.x, b0.y, b0.z, b1.x, b1.y, b1.z, 0.02, 0.0155], [b1.x, b1.y, b1.z, b2.x, b2.y, b2.z, 0.0155, 0.0135]]);
  return fingers;
};
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const coneD = (x: number, y: number, z: number, c: Cone) => {
  const bx = c[3] - c[0], by = c[4] - c[1], bz = c[5] - c[2];
  const px = x - c[0], py = y - c[1], pz = z - c[2];
  const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (c[6] + (c[7] - c[6]) * h);
};
export const handField = (pose: HandPose, th: number) => {
  const B = bones(pose, th);
  return (x: number, y: number, z: number) => {
    const qx = Math.abs(x) - 0.029, qy = Math.abs(y + 0.001) - 0.004, qz = Math.abs(z - 0.051) - 0.022;
    const palm = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - 0.0225;
    let f = 1;
    for (let i = 0; i < 4; i++) for (const c of B[i]) f = i === 0 && f === 1 ? coneD(x, y, z, c) : smin(f, coneD(x, y, z, c), 0.0035);
    let d = smin(palm, f, 0.013);
    for (const c of B[4]) d = smin(d, coneD(x, y, z, c), 0.014);
    return smin(d, Math.hypot(x, y, z) - 0.0545, 0.028);
  };
};
// naive surface nets: the surface f = iso as quads with smooth normals
export const nets = (f: (x: number, y: number, z: number) => number, lo: V3, hi: V3, s: number, isos: number[]) => {
  const [nx, ny, nz] = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / s) + 1);
  const V = new Float32Array(nx * ny * nz);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  return isos.map((iso) => {
    const cell = new Int32Array(nx * ny * nz).fill(-1);
    const pos: number[] = [], nor: number[] = [], idx: number[] = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0, c = 0, sx = 0, sy = 0, sz = 0;
      const val = (q: number) => V[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))] - iso;
      for (let q = 0; q < 8; q++) if (val(q) < 0) m |= 1 << q;
      if (m === 0 || m === 255) continue;
      for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) {
        if (q & bit) continue;
        const a = val(q), b = val(q | bit);
        if (a < 0 === b < 0) continue;
        const u = a / (a - b);
        sx += (q & 1) + (bit === 1 ? u : 0); sy += ((q >> 1) & 1) + (bit === 2 ? u : 0); sz += (q >> 2) + (bit === 4 ? u : 0);
        c++;
      }
      cell[id(i, j, k)] = pos.length / 3;
      const x = lo[0] + (i + sx / c) * s, y = lo[1] + (j + sy / c) * s, z = lo[2] + (k + sz / c) * s;
      const e = 0.0012;
      const n = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
      pos.push(x, y, z);
      nor.push(n.x, n.y, n.z);
    }
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const a = V[id(i, j, k)] - iso < 0;
      if (a !== V[id(i + 1, j, k)] - iso < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !a);
      if (a !== V[id(i, j + 1, k)] - iso < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !a);
      if (a !== V[id(i, j, k + 1)] - iso < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !a);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  });
};
export const handGeo = (pose: HandPose, th: number) => keep(`hand|${pose}|${th}`, () => nets(handField(pose, th), [-0.12, -0.1, -0.066], [0.12, 0.066, 0.186], 0.0032, [0, 0.0024]));
// where the drops sit: points of the skin with their normals
export const handDrops = (pose: HandPose, th: number) => keep(`drops|${pose}|${th}`, () => {
  const g = handGeo(pose, th)[0];
  const p = g.getAttribute("position"), n = g.getAttribute("normal");
  const out: { p: V3; n: V3; r: number }[] = [];
  for (let i = 0; i < 400 && out.length < 24; i++) {
    const j = Math.floor(random(`dp${pose}${i}`) * p.count);
    const q: V3 = [p.getX(j), p.getY(j), p.getZ(j)];
    if (q[2] < 0.03 || out.some((o) => v3(o.p).distanceTo(v3(q)) < 0.017)) continue;
    out.push({ p: q, n: [n.getX(j), n.getY(j), n.getZ(j)], r: 0.0035 + 0.0045 * random(`dr${i}`) });
  }
  return out;
});
export const Hand: React.FC<{ at: V3; q: THREE.Quaternion; th?: number; pose?: HandPose; temp?: number; wet?: number; scale?: number }> = ({ at, q, th = 1, pose = "open", temp = 0, wet = 0, scale = 1 }) => {
  const [skin, wat] = handGeo(pose, th);
  const D = handDrops(pose, th);
  return (
    <group position={at} quaternion={q} scale={scale}>
      <mesh geometry={skin} material={skinMat(temp)} castShadow receiveShadow />
      {wet > 0.02 ? <mesh geometry={wat} material={film(Math.min(1, wet * 1.2))} /> : null}
      {wet > 0.02 ? <Inst geo={ball1()} mat={clay("#BCE5FC", { opacity: 0.5, rough: 0.02, coat: 1, env: 2 })} ms={D.map((d, i) => {
        const s = d.r * clamp01(wet * 1.9 - (0.9 * i) / D.length);
        return new THREE.Matrix4().compose(v3(add(d.p, d.n, 0.0018)), new THREE.Quaternion().setFromUnitVectors(YUP, v3(d.n)), new THREE.Vector3(s, s * 0.42, s * 1.15));
      })} /> : null}
    </group>
  );
};
// a rolled cuff round the wrist
export const Cuff: React.FC<{ at: V3; dir: V3; color: string; r?: number }> = ({ at, dir, color, r = 0.047 }) => (
  <mesh position={at} quaternion={aimHand(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])} material={clay(color, { rough: 0.8 })} castShadow receiveShadow><torusGeometry args={[r, 0.0155, 14, 36]} /></mesh>
);
// the wrists of a posed person in the world: centre of the hand ball and the forearm's direction
export const wrists = (pose: ToyPose, at: V3, yaw: number) => joints(pose).arms.map((a) => {
  const d = a.end.clone().sub(a.mid).normalize();
  return { c: glob(a.end.clone().add(d.clone().multiplyScalar(0.035)), at, yaw), e: glob(a.end, at, yaw), m: glob(a.mid, at, yaw), d: arr(d.applyAxisAngle(YUP, yaw)) };
});
