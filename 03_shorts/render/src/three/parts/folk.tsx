// Crowds of 20 to 500 people as simple coloured bodies in a few draws (`Folk`), and `Copies`: one shape many times, each with its own place, size and colour.
// First used in wrinkled_fingers.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../kit3";
import { clay } from "../studio";
import { once } from "./bighand";


// ---------------------------------------------------------------- many equal things in one draw
export const Copies: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: { p: V3; s?: number | V3; yaw?: number; c?: string }[]; shadow?: boolean }> = ({ geo, mat, items, shadow = true }) => {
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
export const HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#D9B26A"];
export const SHIRTS = ["#F2A541", "#5B8DEF", "#7FB069", "#E4738F", "#8A6FC2", "#F2C230", "#D9775A", "#6C7A9C", "#58B7A8"];
export const SKINS = ["#F7CBA6", "#EDB98F", "#FAD8BA", "#C98F66", "#9A6B4C"];
export type Body = { x: number; z: number; y?: number; s?: number; yaw?: number; id: number };
// `shirt`: a colour for each one (a camp, a customer of this or that shop); without it the shirts are mixed
export const Folk: React.FC<{ people: Body[]; hop?: (i: number) => number; shirt?: (i: number) => string }> = ({ people, hop, shirt }) => {
  const lift = (p: Body, i: number) => (p.y ?? 0) + (hop ? hop(i) : 0);
  const mk = (dy: number, dz: number, c: (p: Body) => string, k: V3 | number = 1) => people.map((p, i) => { const s = p.s ?? 1, w = p.yaw ?? 0; return { p: [p.x + Math.sin(w) * dz * s, lift(p, i) + dy * s, p.z + Math.cos(w) * dz * s] as V3, s: typeof k === "number" ? k * s : ([k[0] * s, k[1] * s, k[2] * s] as V3), yaw: w, c: c(p) }; });
  const white = clay("#FFFFFF", { rough: 0.7 });
  const pick = (a: string[], p: Body, tag: string) => a[Math.floor(random(`${tag}${p.id}`) * a.length)];
  return (
    <>
      <Copies geo={once("pawn", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.15, 0.01], [0.17, 0.1], [0.15, 0.5], [0.2, 0.95], [0.18, 1.18], [0.08, 1.28], [0, 1.29]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(20), 18))} mat={white} items={mk(0, 0, (p) => pick(SHIRTS, p, "sh")).map((it, i) => (shirt ? { ...it, c: shirt(i) } : it))} />
      <Copies geo={once("ph", () => new THREE.SphereGeometry(0.2, 18, 14))} mat={white} items={mk(1.45, 0, (p) => pick(SKINS, p, "sk"))} />
      <Copies geo={once("pc", () => new THREE.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, 1.35).rotateX(-0.65))} mat={white} items={mk(1.46, 0, (p) => pick(HAIRS, p, "ha"))} />
      <Copies geo={once("pe", () => { const g = new THREE.SphereGeometry(0.03, 8, 6), a = g.clone().translate(-0.07, 0.02, 0.185).toNonIndexed(), b = g.clone().translate(0.07, 0.02, 0.185).toNonIndexed(); const m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], 3)); return m; })} mat={clay("#2B2530", { rough: 0.3 })} items={mk(1.45, 0, () => "#FFFFFF")} shadow={false} />
    </>
  );
};
