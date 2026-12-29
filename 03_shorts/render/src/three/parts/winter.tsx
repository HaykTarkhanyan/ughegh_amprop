// A Yerevan street of pink tuff with parked cars, balconies and lamps, bare or under snow, by day or night (`<Street snow crust wet lit>`), Ararat behind it,
// falling snow, a car, a dog, a winter hat and a scarf for a person (onHead, onTorso). First used in snow_quiet.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, RBox, Seg, Swarm, clay, gloss } from "../studio";
import { once, BX, CY, SP, ARCH, build, painted, Built, hexMix, stick } from "./merge";
import type { Part } from "./merge";

export const SNOW = "#F3F7FB";
export const r10 = (k: number) => Math.round(k * 10) / 10;

// ---------------------------------------------------------------- sky, flakes, sound
export type SkyC = [string, string, string];
export const Sky: React.FC<{ c: SkyC; to?: SkyC; k?: number }> = ({ c, to, k = 0 }) => {
  const q = c.map((x, i) => (to ? hexMix(x, to[i], k) : x));
  const g = once(`sky|${q.join()}`, () => {
    const s = new THREE.SphereGeometry(110, 24, 80);
    const P = s.attributes.position, cols: number[] = [], w = new THREE.Color(), A = q.map((x) => new THREE.Color(x));
    for (let i = 0; i < P.count; i++) {
      const e = clamp01((P.getY(i) / 110 + 0.02) / 0.26);
      if (e < 0.4) w.copy(A[0]).lerp(A[1], e / 0.4); else w.copy(A[1]).lerp(A[2], (e - 0.4) / 0.6);
      cols.push(w.r, w.g, w.b);
    }
    s.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return s;
  });
  return <mesh geometry={g} material={once("skym", () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }))} renderOrder={-10} />;
};
// falling snow in a box; wind slants it (m per m of fall)
export const Flakes: React.FC<{ t: number; box: [V3, V3]; n?: number; v?: number; wind?: number; r?: number; k?: number }> = ({ t, box: [a, b], n = 130, v = 0.75, wind = 0.08, r = 0.03, k = 1 }) => (
  <Swarm max={n} shadow={false} mat={clay("#FFFFFF", { rough: 0.9, emissive: "#FFFFFF", glow: 0.35 })} pts={Array.from({ length: Math.round(n * clamp01(k)) }, (_, i) => {
    const h = b[1] - a[1], w = b[0] - a[0];
    const f = (random(`fy${i}`) * h + (t + 20) * v * (0.75 + 0.5 * random(`fv${i}`))) % h;
    const x = (random(`fx${i}`) * w + wind * f * 1 + 0.14 * Math.sin(t * 1.3 + i) + (t + 20) * v * wind) % w;
    return { p: [a[0] + x, b[1] - f, lerp(a[2], b[2], random(`fz${i}`))] as V3, r: r * (0.6 + 0.8 * random(`fr${i}`)) };
  })} />
);

// ---------------------------------------------------------------- the street: pink tuff houses, a road, parked cars
export const TUFFS = ["#E6AE9E", "#DB9583", "#EBBBA8", "#D28D86"];
export const TRIM = "#F8E9DB";
export type House = { x: number; w: number; floors: number; c: number; arch: boolean; shop?: boolean };
export const HOUSES: House[] = [{ x: -9.9, w: 6.2, floors: 3, c: 0, arch: true }, { x: -3.9, w: 5.4, floors: 2, c: 1, arch: false, shop: true }, { x: 2.6, w: 7.0, floors: 3, c: 2, arch: true }, { x: 9.55, w: 6.5, floors: 2, c: 3, arch: true }];
export const FL = 2.15, BASE = 0.42, FRONT = -3.5;
export const cells = (h: House) => { const n = Math.round(h.w / 1.6); return Array.from({ length: h.floors * n }, (_, i) => ({ f: Math.floor(i / n), j: i % n, x: h.x + ((i % n) - (n - 1) / 2) * (h.w / n), y: BASE + Math.floor(i / n) * FL + 1.06, door: Math.floor(i / n) === 0 && i % n === Math.floor(n / 2) })); };
export const housesGeo = () => build("houses", () => HOUSES.flatMap((h, hi) => {
  const H = BASE + h.floors * FL + 0.25, col = TUFFS[h.c];
  const p: Part[] = [{ g: BX(h.w, H, 3.6, 0.05), c: col, at: [h.x, H / 2, FRONT - 1.8] }, { g: BX(h.w + 0.06, BASE, 3.7), c: "#8D7C7A", at: [h.x, BASE / 2, FRONT - 1.8] }, { g: BX(h.w + 0.36, 0.2, 3.96, 0.06), c: TRIM, at: [h.x, H, FRONT - 1.8] }, { g: BX(h.w + 0.16, 0.12, 3.8), c: TRIM, at: [h.x, H - 0.24, FRONT - 1.8] }];
  // single stones of another shade: tuff is never one colour
  for (let i = 0; i < 34; i++) p.push({ g: BX(0.52, 0.26, 0.03), c: hexMix(col, i % 2 ? "#C77F72" : "#F6D3C4", 0.3 + 0.4 * random(`ts${hi}${i}`)), at: [h.x + (random(`tx${hi}${i}`) - 0.5) * (h.w - 0.6), BASE + 0.15 + Math.floor(random(`ty${hi}${i}`) * ((H - BASE - 0.6) / 0.27)) * 0.27, FRONT + 0.002] });
  for (let f = 1; f < h.floors; f++) p.push({ g: BX(h.w + 0.1, 0.1, 0.16), c: TRIM, at: [h.x, BASE + f * FL + 0.05, FRONT + 0.02] });
  for (const w of cells(h)) {
    const W = w.door ? 1.0 : 0.86, Y = w.door ? BASE + 0.78 : w.y, Hh = w.door ? 1.56 : 1.0, top = Y + Hh / 2;
    p.push({ g: BX(W + 0.2, Hh + (h.arch ? 0 : 0.2), 0.12), c: TRIM, at: [w.x, Y + (h.arch ? 0 : 0.03), FRONT + 0.03] });
    if (h.arch) p.push({ g: ARCH((W + 0.2) / 2, 0.12), c: TRIM, at: [w.x, top, FRONT + 0.03] });
    if (w.door) p.push({ g: BX(W, Hh, 0.1), c: "#7C4B33", at: [w.x, Y, FRONT + 0.06] }, { g: SP(0.045), c: "#E3B34C", at: [w.x + 0.32, Y, FRONT + 0.14] }, { g: BX(1.5, 0.16, 0.7), c: "#9B8A86", at: [w.x, 0.2, FRONT + 0.35] }, { g: BX(1.5, 0.16, 0.4), c: "#A79793", at: [w.x, 0.36, FRONT + 0.2] });
    else {
      p.push({ g: BX(W + 0.34, 0.09, 0.24), c: TRIM, at: [w.x, Y - Hh / 2 - 0.08, FRONT + 0.1] }, { g: BX(0.05, Hh, 0.05), c: "#FFFFFF", at: [w.x, Y, FRONT + 0.11] }, { g: BX(W, 0.05, 0.05), c: "#FFFFFF", at: [w.x, Y + 0.18, FRONT + 0.11] });
      if (h.arch && w.f === 1 && w.j % 2 === 1) {
        p.push({ g: BX(1.42, 0.12, 0.62, 0.03), c: TRIM, at: [w.x, Y - Hh / 2 - 0.12, FRONT + 0.32] }, { g: BX(1.42, 0.08, 0.08), c: TRIM, at: [w.x, Y - Hh / 2 + 0.5, FRONT + 0.6] });
        for (let b = 0; b < 7; b++) p.push({ g: CY(0.04, 0.5, 8), c: TRIM, at: [w.x - 0.63 + b * 0.21, Y - Hh / 2 + 0.2, FRONT + 0.6] });
      }
    }
  }
  if (h.shop) for (let i = 0; i < 6; i++) p.push({ g: BX(0.4, 0.05, 0.95), c: i % 2 ? "#FFFFFF" : "#D9534F", at: [h.x - 1.75 + 0.4 * (i - 2.5), 2.12, FRONT + 0.48], rot: [0.42, 0, 0] });
  // the old wooden balcony of Yerevan
  if (!h.arch) {
    p.push({ g: BX(3.0, 0.12, 0.95, 0.03), c: "#8A5A3A", at: [h.x + 0.9, BASE + FL + 0.18, FRONT + 0.5] }, { g: BX(3.0, 0.09, 0.09), c: "#A06B45", at: [h.x + 0.9, BASE + FL + 0.95, FRONT + 0.92] }, { g: BX(3.1, 0.1, 1.05), c: "#8A5A3A", at: [h.x + 0.9, BASE + 2 * FL + 0.05, FRONT + 0.5] });
    for (let b = 0; b < 13; b++) p.push({ g: BX(0.05, 0.72, 0.05), c: "#A06B45", at: [h.x + 0.9 - 1.44 + b * 0.24, BASE + FL + 0.58, FRONT + 0.92] });
    for (const s of [-1, 0, 1]) p.push({ g: BX(0.1, 2.0, 0.1), c: "#8A5A3A", at: [h.x + 0.9 + s * 1.42, BASE + 1.5 * FL + 0.1, FRONT + 0.92] });
  }
  p.push({ g: BX(0.5, 1.1, 0.5), c: "#B9776A", at: [h.x + h.w * 0.28, H + 0.55, FRONT - 1.6] }, { g: BX(0.62, 0.12, 0.62), c: TRIM, at: [h.x + h.w * 0.28, H + 1.1, FRONT - 1.6] });
  return p;
}));
export const glassGeo = (lit: boolean) => build(`glass${lit}`, () => HOUSES.flatMap((h, hi) => cells(h).flatMap((w): Part[] => {
  if (w.door || (random(`wl${hi}${w.f}${w.j}`) < 0.55) !== lit) return [];
  const c = "#FFFFFF";
  return [{ g: BX(0.86, 1.0, 0.05), c, at: [w.x, w.y, FRONT + 0.08] }, ...(h.arch ? [{ g: ARCH(0.43, 0.05), c, at: [w.x, w.y + 0.5, FRONT + 0.08] as V3 }] : [])];
})));
export const capsGeo = () => build("caps", () => HOUSES.flatMap((h) => {
  const H = BASE + h.floors * FL + 0.25;
  const p: Part[] = [{ g: BX(h.w + 0.44, 0.42, 4.0, 0.19), c: SNOW, at: [h.x, H + 0.26, FRONT - 1.78] }, { g: BX(0.72, 0.24, 0.72, 0.11), c: SNOW, at: [h.x + h.w * 0.28, H + 1.25, FRONT - 1.6] }];
  for (let i = 0; i < Math.round(h.w / 0.8); i++) p.push({ g: SP(1), c: SNOW, at: [h.x - h.w / 2 + 0.4 + i * 0.8, H + 0.2, FRONT + 0.14], s: [0.5, 0.17 + 0.12 * random(`cb${h.x}${i}`), 0.16] });
  for (const w of cells(h)) if (!w.door) p.push({ g: BX(1.14, 0.15, 0.27, 0.07), c: SNOW, at: [w.x, w.y - 0.5 + 0.02, FRONT + 0.13] }); else p.push({ g: BX(1.5, 0.13, 0.34, 0.06), c: SNOW, at: [w.x, 0.33, FRONT + 0.52] });
  for (const w of cells(h)) if (h.arch && w.f === 1 && w.j % 2 === 1) p.push({ g: BX(1.42, 0.14, 0.17, 0.06), c: SNOW, at: [w.x, w.y - 0.5 + 0.6, FRONT + 0.6] });
  for (let f = 1; f < h.floors; f++) p.push({ g: BX(h.w + 0.05, 0.09, 0.16, 0.04), c: SNOW, at: [h.x, BASE + f * FL + 0.13, FRONT + 0.04] });
  if (h.shop) p.push({ g: BX(2.44, 0.17, 0.95, 0.08), c: SNOW, at: [h.x - 1.75, 2.22, FRONT + 0.48], rot: [0.42, 0, 0] });
  if (!h.arch) p.push({ g: BX(3.0, 0.15, 0.17, 0.07), c: SNOW, at: [h.x + 0.9, BASE + FL + 1.05, FRONT + 0.92] }, { g: BX(3.2, 0.22, 1.12, 0.1), c: SNOW, at: [h.x + 0.9, BASE + 2 * FL + 0.18, FRONT + 0.52] });
  return p;
}), true);
export const roadGeo = () => build("road", () => {
  const p: Part[] = [{ g: BX(28, 0.2, 4.4), c: "#6E6A78", at: [0, -0.1, 0.85] }, { g: BX(28, 0.32, 2.2), c: "#C9B4AC", at: [0, -0.02, FRONT + 1.1] }, { g: BX(28, 0.32, 0.18), c: "#E5D9D2", at: [0, 0.0, -1.32] }, { g: BX(28, 0.32, 4), c: "#C9B4AC", at: [0, -0.02, 5.05] }, { g: BX(28, 0.32, 0.18), c: "#E5D9D2", at: [0, 0.0, 3.05] }];
  for (let i = 0; i < 12; i++) p.push({ g: BX(1.2, 0.02, 0.12), c: "#F5EFE6", at: [-13 + i * 2.36, 0.005, 0.85] });
  return p;
});
export const TREES: [number, number, number][] = [[-7.0, -1.75, 1], [6.3, -1.75, 1.1], [12.6, -1.75, 0.95]];
export const LAMPS = [-0.65, 9.4, -12.2];
export const branch = (x: number, z: number, s: number, i: number) => { const a = i * 2.4, u = 1.35 + 0.17 * i, L = (0.95 - 0.055 * i) * s; return { a: [x, u * s, z] as V3, b: [x + Math.cos(a) * L * 0.75, (u + 0.62) * s, z + Math.sin(a) * L * 0.6] as V3 }; };
export const furnitureGeo = () => build("furniture", () => [
  ...TREES.flatMap(([x, z, s]) => [stick([x, 0, z], [x, 2.6 * s, z], 0.11, 0.05, "#6B5147"), ...Array.from({ length: 9 }, (_, i) => { const b = branch(x, z, s, i); return stick(b.a, b.b, 0.045, 0.018, "#6B5147"); })]),
  ...LAMPS.flatMap((x): Part[] => [{ g: CY(0.05, 3.1, 12), c: "#3B4452", at: [x, 1.55, -1.6] }, { g: CY(0.12, 0.35, 12, 0.07), c: "#3B4452", at: [x, 0.2, -1.6] }, { g: BX(0.62, 0.05, 0.05), c: "#3B4452", at: [x + 0.26, 3.08, -1.6] }, { g: CY(0.17, 0.12, 16, 0.06), c: "#3B4452", at: [x + 0.52, 3.0, -1.6] }]),
]);
export const furnCapsGeo = () => build("furncaps", () => [
  ...TREES.flatMap(([x, z, s]) => Array.from({ length: 9 }, (_, i): Part => { const b = branch(x, z, s, i); const p = stick([b.a[0], b.a[1] + 0.05, b.a[2]], [b.b[0], b.b[1] + 0.05, b.b[2]], 0.055, 0.035, SNOW); return p; })),
  ...LAMPS.map((x): Part => ({ g: SP(1), c: SNOW, at: [x + 0.4, 3.1, -1.6], s: [0.32, 0.1, 0.13] })),
], true);
// a boxy little car, nose to +x, its wheels on y 0; the body white where an instance colour paints it
export const carParts = (body: string): Part[] => [
  { g: BX(2.7, 0.5, 1.28, 0.16), c: body, at: [0, 0.56, 0] }, { g: BX(1.42, 0.5, 1.1, 0.17), c: body, at: [-0.12, 0.99, 0] },
  { g: BX(1.5, 0.29, 0.92, 0.06), c: "#3C4E63", at: [-0.12, 0.99, 0] }, { g: BX(1.16, 0.28, 1.16, 0.05), c: "#3C4E63", at: [-0.12, 0.99, 0] }, { g: BX(0.07, 0.34, 1.18), c: body, at: [-0.1, 0.98, 0] },
  { g: BX(0.12, 0.14, 1.2, 0.05), c: "#C9CED6", at: [1.35, 0.4, 0] }, { g: BX(0.12, 0.14, 1.2, 0.05), c: "#C9CED6", at: [-1.35, 0.4, 0] }, { g: BX(0.05, 0.18, 0.5), c: "#4A4F5A", at: [1.345, 0.6, 0] },
  ...[-1, 1].flatMap((s): Part[] => [{ g: SP(1), c: "#FFF4C9", at: [1.33, 0.62, s * 0.44], s: [0.07, 0.115, 0.115] }, { g: BX(0.05, 0.14, 0.2), c: "#D7263D", at: [-1.345, 0.62, s * 0.48] },
    ...[-0.84, 0.84].flatMap((x): Part[] => [{ g: CY(0.29, 0.2, 20), c: "#2F2C36", at: [x, 0.29, s * 0.56], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.15, 0.22, 14), c: "#C9CED6", at: [x, 0.29, s * 0.56], rot: [Math.PI / 2, 0, 0] }])]),
];
export const carGeo = (c: string) => build(`car${c}`, () => carParts(c));
export const carCap = () => build("carcap", () => [{ g: BX(1.5, 0.3, 1.14, 0.14), c: SNOW, at: [-0.12, 1.33, 0] }, { g: BX(0.66, 0.2, 1.16, 0.09), c: SNOW, at: [0.92, 0.88, 0] }, { g: BX(0.4, 0.18, 1.16, 0.08), c: SNOW, at: [-1.1, 0.87, 0] }], true);
export const Car: React.FC<{ at: V3; yaw?: number; color: string; snow?: number; mat?: THREE.Material; scale?: number }> = ({ at, yaw = 0, color, snow = 0, mat, scale = 1 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={scale}>
    <Built g={carGeo(color)} mat={painted(0.35, { env: 0.8, coat: 0.5 })} />
    {snow > 0.02 ? <Built g={carCap()} gone={1 - snow} mat={mat ?? painted(0.95)} /> : null}
  </group>
);
// snow on the ground: soft hills; as a crust it lies flatter, glossy and blue
export const groundGeo = (w: number, d: number, bump: number, name: string) => once(`gr|${name}`, () => {
  const g = new THREE.PlaneGeometry(w, d, Math.round(w * 4), Math.round(d * 4)).rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, bump * (0.5 * Math.sin(x * 0.9 + 1.3 * Math.sin(z * 0.7)) + 0.32 * Math.sin(x * 2.1 - z * 1.7) + 0.25 * Math.sin(z * 2.9 + x * 0.6) + 0.12 * Math.sin(x * 5.3 + z * 4.1))); }
  g.computeVertexNormals();
  return g;
});
export const snowMat = (crust: number, wet: number) => clay(hexMix(hexMix(SNOW, "#B9CFDF", wet), "#6FB2DC", crust), { rough: r10(0.95 - 0.6 * wet * (1 - crust) - 0.87 * crust), coat: r10(Math.max(crust, wet * 0.5)), env: 0.4 + r10(0.5 * wet + 1.0 * crust) });
export const capMat = (crust: number, wet: number) => painted(r10(0.95 - 0.4 * wet - 0.8 * crust), { coat: r10(crust), env: 0.4 + r10(0.9 * crust), tint: hexMix("#FFFFFF", "#B4DDF5", crust) });
export type StreetP = { snow?: number; crust?: number; wet?: number; lit?: number; rows?: number[]; opposite?: boolean; parked?: boolean };
export const Street: React.FC<StreetP> = ({ snow = 1, crust = 0, wet = 0, lit = 0.3, rows = [0], opposite, parked = true }) => {
  const cm = capMat(crust, wet), g = r10(lit);
  const row = (
    <>
      <Built g={housesGeo()} />
      <Built g={glassGeo(true)} mat={painted(0.2, { tint: hexMix("#9FC2D6", "#FFC46B", g), emissive: "#FFB84D", glow: g * 1.1, env: 0.9 })} shadow={false} />
      <Built g={glassGeo(false)} mat={painted(0.15, { tint: hexMix("#A9C9DA", "#39466E", g), env: 1 })} shadow={false} />
      {snow > 0.02 ? <Built g={capsGeo()} gone={1 - snow} mat={cm} /> : null}
    </>
  );
  return (
    <group>
      {rows.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {row}
          <Built g={roadGeo()} shadow={false} />
          <Built g={furnitureGeo()} />
          {snow > 0.02 ? <Built g={furnCapsGeo()} gone={1 - snow} mat={cm} /> : null}
          {LAMPS.map((lx) => <Ball key={lx} at={[lx + 0.52, 2.92, -1.6]} r={[0.12, 0.07, 0.12]} mat={clay("#FFF3D0", { emissive: "#FFD98A", glow: 0.3 + g * 1.3 })} shadow={false} />)}
          {snow > 0.02 ? <mesh geometry={groundGeo(28, 11, 0.05, "street")} material={snowMat(crust, wet)} position={[0, lerp(-0.12, 0.225, snow) - 0.02 * crust, 1.95]} scale={[1, 1 - 0.75 * crust, 1]} receiveShadow /> : null}
          {opposite ? <group position={[0, 0, 5.6]} rotation={[0, Math.PI, 0]}>{row}</group> : null}
        </group>
      ))}
      {parked ? (
        <>
          <Car at={[-5.4, 0.02, -0.55]} yaw={Math.PI} color="#5B8DBE" snow={snow} mat={cm} />
          <Car at={[8.2, 0.02, -0.55]} color="#E9C46A" snow={snow} mat={cm} />
        </>
      ) : null}
    </group>
  );
};

// Ararat over the roofs as Yerevan sees it: Sis on the left, Masis on the right, white tops
export const araratGeo = () => once("ararat", () => {
  const top = (x: number) => Math.max(25 * Math.exp(-Math.pow(Math.abs(x - 8) / 13.5, 1.3)), 17 * Math.exp(-Math.pow(Math.abs(x + 15) / 8.5, 1.25))) + 0.3 * Math.sin(x * 1.7) + 0.15 * Math.sin(x * 4.1);
  const line = (x: number) => (x < -5 ? 11.4 : 13.5) + 1.5 * Math.sin(x * 1.15) + 1.0 * Math.sin(x * 2.9 + 1);
  const pos: number[] = [], cols: number[] = [], n = 260, c = (h: string) => new THREE.Color(h);
  const quad = (x0: number, x1: number, a0: number, a1: number, b0: number, b1: number, lo: THREE.Color, hi: THREE.Color, z: number) => {
    pos.push(x0, a0, z, x1, a1, z, x1, b1, z, x0, a0, z, x1, b1, z, x0, b0, z);
    for (const q of [lo, lo, hi, lo, hi, hi]) cols.push(q.r, q.g, q.b);
  };
  for (let i = 0; i < n; i++) {
    const x0 = -50 + (100 * i) / n, x1 = -50 + (100 * (i + 1)) / n, t0 = top(x0), t1 = top(x1), m0 = Math.min(6, t0), m1 = Math.min(6, t1);
    quad(x0, x1, -4, -4, m0, m1, c("#E3E6F3"), c("#BFC8E6"), 0);
    quad(x0, x1, m0, m1, t0, t1, c("#BFC8E6"), c("#98A6D6"), 0);
    const l0 = Math.min(t0, line(x0)), l1 = Math.min(t1, line(x1));
    if (t0 > l0 || t1 > l1) quad(x0, x1, l0, l1, t0, t1, c("#F4F7FC"), c("#FFFFFF"), 0.2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return g;
});
export const Ararat: React.FC<{ at: V3; s: number; k?: number; yaw?: number }> = ({ at, s, k = 1, yaw = 0 }) => <mesh geometry={araratGeo()} position={at} rotation={[0, yaw, 0]} scale={s} material={once(`arm${r10(k)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, transparent: true, opacity: r10(k) }))} renderOrder={-5} />;

// ---------------------------------------------------------------- people and the thief
export const Hat: React.FC<{ c?: string }> = ({ c = "#D7263D" }) => (
  <group position={[0, 0.045, -0.012]} rotation={[-0.14, 0, 0]}>
    <mesh geometry={once("hat", () => new THREE.SphereGeometry(0.248, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(c, { rough: 0.95 })} position={[0, 0.03, 0]} castShadow />
    <mesh geometry={once("hatb", () => new THREE.TorusGeometry(0.236, 0.042, 12, 40).rotateX(Math.PI / 2))} material={clay("#A81C30", { rough: 0.95 })} position={[0, 0.035, 0]} castShadow />
    <Ball at={[0, 0.3, 0]} r={0.07} mat={clay("#FFFFFF", { rough: 0.95 })} />
  </group>
);
// back: the loose end hangs over the back, so that it does not cover the logo on the white shirt (snow_quiet)
export const Scarf: React.FC<{ c?: string; back?: boolean }> = ({ c = "#D7263D", back }) => (
  <>
    <mesh geometry={once("scarf", () => new THREE.TorusGeometry(0.1, 0.045, 12, 32).rotateX(Math.PI / 2))} material={clay(c, { rough: 0.95 })} position={[0, 0.515, 0.01]} castShadow />
    <Seg a={back ? [0.08, 0.5, -0.09] : [0.07, 0.48, 0.11]} b={back ? [0.13, 0.27, -0.165] : [0.09, 0.3, 0.155]} r={0.036} mat={clay(c, { rough: 0.95 })} />
  </>
);
export const Dog: React.FC<{ at: V3; bark: number }> = ({ at, bark }) => {
  const f = clay("#C98A54", { rough: 0.9 }), d = clay("#8A5A35", { rough: 0.9 });
  return (
    <group position={at} rotation={[0, 0.5, 0]} scale={1.15}>
      <RBox at={[0, 0.36, 0]} size={[0.56, 0.26, 0.24]} r={0.12} mat={f} />
      {[-0.19, 0.19].map((x) => [-0.07, 0.07].map((z) => <Seg key={`${x}${z}`} a={[x, 0.3, z]} b={[x, 0.05, z]} r={0.042} mat={f} />))}
      <Seg a={[-0.26, 0.42, 0]} b={[-0.42, 0.62, 0]} r={0.032} mat={d} />
      <group position={[0.32, 0.6, 0]} rotation={[0, 0, 0.18 + 0.1 * bark]}>
        <Ball at={[0, 0, 0]} r={[0.17, 0.155, 0.155]} mat={f} /><RBox at={[0.16, -0.015, 0]} size={[0.2, 0.09, 0.13]} r={0.04} mat={f} /><RBox at={[0.14, -0.1 - 0.03 * bark, 0]} size={[0.17, 0.045, 0.11]} r={0.02} rot={[0, 0, -0.3 * bark]} mat={d} />
        <Ball at={[0.265, 0.02, 0]} r={0.032} mat={gloss("#2B2530")} />
        {[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[0.1, 0.06, s * 0.105]} r={0.022} mat={gloss("#2B2530")} shadow={false} /><Seg a={[-0.02, 0.12, s * 0.12]} b={[-0.07, -0.06, s * 0.17]} r={0.045} mat={d} /></React.Fragment>)}
      </group>
    </group>
  );
};
