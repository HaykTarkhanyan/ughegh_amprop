// Cracked rock: a rectangle split into cells (Voronoi), evened out step by step (Lloyd), and prisms with a small chamfer to stand on them. `cells(name, n, w, d, steps)` -> polygons in x-z,
// `prism(poly, h)` -> geometry from y 0 to h, `rock(name, polys, h, ...)` -> all of them melted into one mesh with stone tints. First used in stone_symphony.
import * as THREE from "three";
import { keep, rnd } from "./air";
import { build } from "./merge";

export type P2 = [number, number];
export type Poly = P2[];
export const BASALT = ["#77716A", "#827B72", "#6B6661", "#8C8478", "#736F6C"];
// the part of a polygon that is nearer to a than to b
const nearer = (p: Poly, a: P2, b: P2): Poly => {
  const nx = b[0] - a[0], nz = b[1] - a[1], c = (nx * (a[0] + b[0]) + nz * (a[1] + b[1])) / 2, f = (q: P2) => nx * q[0] + nz * q[1] - c, out: Poly = [];
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], u = f(q), v = f(r); if (u <= 0) out.push(q); if (u * v < 0) out.push([q[0] + ((r[0] - q[0]) * u) / (u - v), q[1] + ((r[1] - q[1]) * u) / (u - v)]); });
  return out;
};
export const middle = (p: Poly): P2 => {
  let a = 0, x = 0, z = 0;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length], k = q[0] * r[1] - r[0] * q[1]; a += k; x += (q[0] + r[0]) * k; z += (q[1] + r[1]) * k; });
  return [x / (3 * a), z / (3 * a)];
};
export const voronoi = (s: P2[], w: number, d: number): Poly[] => s.map((a, i) => s.reduce<Poly>((p, b, j) => (i === j ? p : nearer(p, a, b)), [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]));
export const cells = (name: string, n: number, w: number, d: number, steps: number): Poly[] => keep(`cells|${name}|${n}|${w}|${d}|${steps}`, () => {
  let s: P2[] = Array.from({ length: n }, (_, i) => [rnd(`${name}x${i}`, -w / 2, w / 2), rnd(`${name}z${i}`, -d / 2, d / 2)]);
  for (let k = 0; k < steps; k++) s = voronoi(s, w, d).map(middle);
  return voronoi(s, w, d);
});
// what is left of a cell inside a convex outline (counter-clockwise in x-z as `disc` gives it)
export const inside = (p: Poly, outline: Poly): Poly => outline.reduce<Poly>((q, a, i) => {
  if (q.length < 3) return [];
  const b = outline[(i + 1) % outline.length], n: P2 = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...n), m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return nearer(q, [m[0] - n[0] / l, m[1] - n[1] / l], [m[0] + n[0] / l, m[1] + n[1] / l]);
}, p);
export const disc = (r: number, n = 40): Poly => Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);
export const hexagon = (r: number, turn = 0, at: P2 = [0, 0]): Poly => Array.from({ length: 6 }, (_, i) => [at[0] + r * Math.cos(turn + (i * Math.PI) / 3), at[1] + r * Math.sin(turn + (i * Math.PI) / 3)]);
export const shrunk = (p: Poly, k: number, c = middle(p)): Poly => p.map((q) => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]);
// b = the chamfer, at both ends
export const prism = (poly: Poly, h: number, b = 0.02): THREE.BufferGeometry => {
  const pos: number[] = [], c = middle(poly), size = Math.sqrt(Math.abs(poly.reduce((a, q, i) => { const r = poly[(i + 1) % poly.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2), inn = shrunk(poly, 1 - (1.7 * b) / size, c), n = poly.length;
  const wind = poly.reduce((a, q, i) => { const r = poly[(i + 1) % n]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) > 0;
  const tri = (p: number[], q: number[], r: number[]) => pos.push(...p, ...(wind ? r : q), ...(wind ? q : r));
  const at = (p: P2, y: number) => [p[0], y, p[1]], quad = (p: number[], q: number[], r: number[], s: number[]) => { tri(p, q, r); tri(p, r, s); };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(at(poly[i], b), at(poly[j], b), at(poly[j], h - b), at(poly[i], h - b));
    quad(at(poly[i], h - b), at(poly[j], h - b), at(inn[j], h), at(inn[i], h));
    quad(at(inn[i], 0), at(inn[j], 0), at(poly[j], b), at(poly[i], b));
    tri(at(c, h), at(inn[i], h), at(inn[j], h));
    tri(at(c, 0), at(inn[j], 0), at(inn[i], 0));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
};
export const rock = (name: string, polys: Poly[], h: number, k = 0.97, tints = BASALT, b = 0.02) => build(`rock|${name}`, () => polys.filter((p) => p.length > 2).map((p, i) => ({ g: prism(shrunk(p, k), h, b), c: tints[Math.floor(rnd(`${name}c${i}`, 0, tints.length))] })));
