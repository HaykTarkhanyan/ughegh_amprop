// The Earth as a clay globe: `Globe` (Natural Earth coastlines, land raised over the sea, ice at the poles, optional axis rod), `onGlobe` (a point and the turn
// that stands a thing upright on it), `Sun3` (a glowing sun). lon 0 is at +x, east goes to -z; `spin` (radians) turns it eastwards. `lean` tilts the axis
// towards +x: the Earth's own is TILT. First used in seasons_tilt.
import React from "react";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, Seg, clay, metal } from "../studio";
import { Soft } from "./air";
import { once } from "./merge";
import LAND from "../../data/land110.json";

export const TILT = (23.44 * Math.PI) / 180;
const RAD = Math.PI / 180;
type Ink = { sea: string; land: string; ice: string; edge: string; north?: string; south?: string }; // north, south: the land beyond the tropics
const DEF: Ink = { sea: "#4FA6D8", land: "#8FC06A", ice: "#FFFFFF", edge: "#6FA24E" };
const draw = (w: number, ink: Ink | null) => {
  const c = document.createElement("canvas"), h = w / 2; c.width = w; c.height = h;
  const g = c.getContext("2d") as CanvasRenderingContext2D, X = (l: number) => ((l + 180) / 360) * w, Y = (p: number) => ((90 - p) / 180) * h;
  g.fillStyle = ink ? ink.sea : "#000"; g.fillRect(0, 0, w, h); g.lineJoin = "round";
  const land = g.createLinearGradient(0, 0, 0, h);
  if (ink) for (const [lat, c] of [[90, ink.north ?? ink.land], [36, ink.north ?? ink.land], [25, ink.land], [-6, ink.land], [-17, ink.south ?? ink.land], [-90, ink.south ?? ink.land]] as const) land.addColorStop((90 - lat) / 180, c);
  for (const p of LAND as unknown as [number, number][][][]) {
    // Fiji crosses the date line: drawn flat it becomes a line round the whole Earth
    if (p[0].some((q, i) => i > 0 && Math.abs(q[0] - p[0][i - 1][0]) > 180 && Math.abs(q[1]) < 60)) continue;
    g.beginPath();
    for (const r of p) r.forEach(([l, a], i) => (i ? g.lineTo(X(l), Y(a)) : g.moveTo(X(l), Y(a))));
    const lat = p[0].reduce((s, q) => s + q[1], 0) / p[0].length, lon = p[0].reduce((s, q) => s + q[0], 0) / p[0].length, ice = lat < -62 || (lat > 66 && lon > -60 && lon < -18);
    g.fillStyle = ink ? (ice ? ink.ice : land) : "#fff"; g.fill("evenodd");
    if (ink && !ice) { g.strokeStyle = ink.edge; g.lineWidth = w / 1400; g.stroke(); }
  }
  return { c, g };
};
const globeGeo = () => once("gl-geo", () => {
  const W = 1024, { g } = draw(W, null), d = g.getImageData(0, 0, W, W / 2).data, s = new THREE.SphereGeometry(1, 288, 144), P = s.attributes.position, U = s.attributes.uv;
  const at = (x: number, y: number) => d[4 * (Math.min(W / 2 - 1, Math.max(0, y)) * W + ((x + W) % W))] / 255;
  for (let i = 0; i < P.count; i++) {
    const x = Math.round(U.getX(i) * W), y = Math.round((1 - U.getY(i)) * (W / 2)); let m = 0;
    for (const [dx, dy] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) m += at(x + dx, y + dy) / 5;
    const r = 1 + 0.028 * m; P.setXYZ(i, P.getX(i) * r, P.getY(i) * r, P.getZ(i) * r);
  }
  s.computeVertexNormals();
  return s;
});
const globeMat = (ink: Ink, op = 1) => once(`gl-mat|${op}|${JSON.stringify(ink)}`, () => { const t = once(`gl-tex|${JSON.stringify(ink)}`, () => new THREE.CanvasTexture(draw(4096, ink).c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.6, clearcoat: 0.12, envMapIntensity: 0.45, transparent: op < 1, opacity: op }); });
export const onGlobe = (lat: number, lon: number, r = 1.028): { at: V3; q: THREE.Quaternion } => {
  const v = new THREE.Vector3(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.sin(lat * RAD), -Math.cos(lat * RAD) * Math.sin(lon * RAD));
  // upright: +y away from the globe, +z to the south
  const south = new THREE.Vector3(Math.sin(lat * RAD) * Math.cos(lon * RAD), -Math.cos(lat * RAD), -Math.sin(lat * RAD) * Math.sin(lon * RAD));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v.clone().cross(south).normalize(), v, south));
  return { at: v.multiplyScalar(r).toArray() as V3, q };
};
// where a point of a tilted, spun, scaled globe is in the world
export const globeWorld = (lat: number, lon: number, at: V3, r: number, spin: number, lean = 0): V3 => {
  const p = new THREE.Vector3(...onGlobe(lat, lon).at).applyAxisAngle(new THREE.Vector3(0, 1, 0), spin).applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).multiplyScalar(r);
  return [at[0] + p.x, at[1] + p.y, at[2] + p.z];
};
export const Globe: React.FC<{ at?: V3; r?: number; spin?: number; lean?: number; rod?: boolean; ink?: Partial<Ink>; over?: { ink: Partial<Ink>; k: number }; children?: React.ReactNode }> = ({ at = [0, 0, 0], r = 1, spin = 0, lean = 0, rod, ink, over, children }) => (
  <group position={at} rotation={[0, 0, -lean]} scale={r}>
    <group rotation={[0, spin, 0]}><mesh geometry={globeGeo()} material={globeMat({ ...DEF, ...ink })} castShadow receiveShadow />{over && over.k > 0.02 ? <mesh geometry={globeGeo()} material={globeMat({ ...DEF, ...over.ink }, Math.round(clamp01(over.k) * 10) / 10)} scale={1.001} receiveShadow /> : null}{children}</group>
    {rod ? <><Seg a={[0, 0.98, 0]} b={[0, 1.42, 0]} r={0.026} mat={metal("#D2A64C")} /><Ball at={[0, 1.44, 0]} r={0.05} mat={clay("#E0443E")} /><Seg a={[0, -0.98, 0]} b={[0, -1.35, 0]} r={0.026} mat={metal("#D2A64C")} /></> : null}
  </group>
);
export const Sun3: React.FC<{ at?: V3; r?: number; t: number; rays?: number }> = ({ at = [0, 0, 0], r = 0.3, t, rays = 14 }) => (
  <group position={at}>
    <Ball at={[0, 0, 0]} r={r} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 1.15, rough: 0.8 })} shadow={false} />
    <Soft pts={[{ p: [0, 0, -r * 0.2], r: r * 2.3, a: 0.6 }]} color="#FFC93C" />
    {Array.from({ length: rays }, (_, i) => { const a = (i / rays) * Math.PI * 2 + t * 0.25, k = 1.5 + 0.12 * Math.sin(t * 3 + i * 2); return <Seg key={i} a={[Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38, 0]} b={[Math.cos(a) * r * k * 1.12, Math.sin(a) * r * k * 1.12, 0]} r={r * 0.055} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 1 })} shadow={false} />; })}
  </group>
);
