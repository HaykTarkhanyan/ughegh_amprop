// Many coloured parts melted into one mesh: `build(name, () => parts)` once, `<Built g={...}>` to draw it. A street of houses costs one draw instead of
// hundreds. BX box, CY cylinder, SP ball, ARCH half round, stick a rod between two points. First used in snow_quiet.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { vec } from "../studio";


// ---------------------------------------------------------------- one mesh out of many coloured parts, so a street costs a few draws
export type Part = { g: THREE.BufferGeometry; c: string; at?: V3; rot?: V3; s?: V3 };
export const memo = new Map<string, unknown>();
export const once = <A,>(key: string, make: () => A): A => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key) as A; };
export const BX = (w: number, h: number, d: number, r = 0): THREE.BufferGeometry => once(`bx${w}|${h}|${d}|${r}`, () => (r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)) : new THREE.BoxGeometry(w, h, d)));
export const CY = (r: number, h: number, n = 18, r2 = r): THREE.BufferGeometry => once(`cy${r}|${h}|${n}|${r2}`, () => new THREE.CylinderGeometry(r2, r, h, n));
export const SP = (r = 1): THREE.BufferGeometry => once(`sp${r}`, () => new THREE.SphereGeometry(r, 16, 12));
// the upper half of a disc that faces +z: the top of an arched window
export const ARCH = (r: number, d: number): THREE.BufferGeometry => once(`ar${r}|${d}`, () => new THREE.CylinderGeometry(r, r, d, 20, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2));
// melt: a second shape in which every part has sunk to its own base, for snow that lies down and goes (morph influence 1 = gone)
export const build = (name: string, make: () => Part[], melt = false): THREE.BufferGeometry =>
  once(`g|${name}`, () => {
    const pos: number[] = [], nor: number[] = [], col: number[] = [], low: number[] = [];
    const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color();
    for (const p of make()) {
      const g = p.g.index ? p.g.toNonIndexed() : p.g;
      M.compose(new THREE.Vector3(...(p.at ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot ?? [0, 0, 0]))), new THREE.Vector3(...(p.s ?? [1, 1, 1])));
      N.getNormalMatrix(M);
      c.set(p.c);
      const P = g.attributes.position, Q = g.attributes.normal;
      const from = pos.length;
      let base = Infinity;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(M);
        pos.push(v.x, v.y, v.z);
        base = Math.min(base, v.y);
        v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
        nor.push(v.x, v.y, v.z);
        col.push(c.r, c.g, c.b);
      }
      if (melt) for (let i = from; i < pos.length; i += 3) low.push(pos[i], base - 0.03 + (pos[i + 1] - base) * 0.02, pos[i + 2]);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    if (melt) out.morphAttributes.position = [new THREE.Float32BufferAttribute(low, 3)];
    out.computeBoundingSphere();
    return out;
  });
export const painted = (rough = 0.85, o: { env?: number; coat?: number; emissive?: string; glow?: number; tint?: string } = {}) =>
  once(`pm|${rough}|${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, color: o.tint ?? "#ffffff", roughness: rough, envMapIntensity: o.env ?? 0.45, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.2, emissive: o.emissive ?? "#000000", emissiveIntensity: o.glow ?? 0 }));
export const Built: React.FC<{ g: THREE.BufferGeometry; mat?: THREE.Material; at?: V3; rot?: V3; scale?: number | V3; gone?: number; shadow?: boolean }> = ({ g, mat = painted(), at, rot, scale = 1, gone, shadow = true }) => (
  <mesh geometry={g} material={mat} position={at} rotation={rot} scale={scale} castShadow={shadow} receiveShadow {...(gone === undefined ? {} : { morphTargetInfluences: [Math.round(gone * 50) / 50] })} />
);
export const hexMix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(clamp01(k) * 10) / 10).getHexString()}`;
export const stick = (a: V3, b: V3, r: number, r2: number, c: string): Part => {
  const A = vec(a), B = vec(b), L = A.distanceTo(B);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return { g: CY(r, Math.round(L * 50) / 50, 9, r2), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] };
};
