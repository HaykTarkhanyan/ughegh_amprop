// Air, mist, steam and heat without beads: `Air` soft ribbons along a path, `Soft` puffs without an edge, `vapour` makes rising puffs for `Soft`, `Streaks`
// thin fast lines. First used in hand_dryer.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";


export const HEAT = "#FF7F11";

// ---------------------------------------------------------------- small tools
export const kept = new Map<string, unknown>();
export const keep = <X,>(key: string, make: () => X): X => {
  if (!kept.has(key)) kept.set(key, make());
  return kept.get(key) as X;
};
export const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
export const rnd = (s: string, a = 0, b = 1) => a + (b - a) * random(s);
export const v3 = (p: V3) => new THREE.Vector3(...p);

export const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; ms: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, ms, shadow = false }) => {
  const n = Math.max(1, ms.length);
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; }, [geo, mat, n]);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, ms[i] ?? zero);
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  return <primitive object={mesh} />;
};
export const ball1 = () => keep("ball1", () => new THREE.SphereGeometry(1, 18, 14));
export const YUP = new THREE.Vector3(0, 1, 0);
export const stretched = (a: V3, b: V3, r: number) => {
  const d = v3(b).sub(v3(a));
  const L = d.length();
  const q = L < 1e-6 ? new THREE.Quaternion() : new THREE.Quaternion().setFromUnitVectors(YUP, d.clone().divideScalar(L));
  return new THREE.Matrix4().compose(v3(a).add(v3(b)).multiplyScalar(0.5), q, new THREE.Vector3(r, L / 2 + r, r));
};
// moving streaks (air): streak i runs along path(i, u), u 0..1
export const Streaks: React.FC<{ t: number; n: number; path: (i: number, u: number) => V3; speed?: number; du?: number; r?: number; mat: THREE.Material; seed: string; k?: number }> = ({ t, n, path, speed = 1.2, du = 0.12, r = 0.006, mat, seed, k = 1 }) => k <= 0.02 ? null : (
  <Inst geo={ball1()} mat={mat} ms={Array.from({ length: n }, (_, i) => {
    const u = (((random(`${seed}${i}`) + t * speed * rnd(`${seed}v${i}`, 0.85, 1.15)) % 1) + 1) % 1;
    const e = Math.min(1, u / 0.1, (1 - u) / 0.25);
    return stretched(path(i, u), path(i, Math.min(1, u + du)), r * Math.max(0.001, e * k));
  })} />
);
// air: soft ribbons that flow along path(i, u), camera-facing, faded at their edges and ends
export const ribMat = (color: string) => keep(`rib|${color}`, () => new THREE.ShaderMaterial({
  uniforms: { uC: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: "attribute vec4 aA; attribute vec4 aB; attribute vec3 aW; varying float vX; varying float vS; varying float vK; void main(){ vec4 a = modelViewMatrix * vec4(aA.xyz, 1.0); vec4 b = modelViewMatrix * vec4(aB.xyz, 1.0); vec2 d = b.xy / -b.z - a.xy / -a.z; float L = length(d); vec2 n = L < 1e-6 ? vec2(1.0, 0.0) : vec2(-d.y, d.x) / L; vec4 m = position.y < 0.5 ? a : b; m.xy += n * position.x * aW.x; vX = position.x; vS = mix(aA.w, aB.w, position.y); vK = mix(aW.y, aW.z, position.y); gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform vec3 uC; varying float vX; varying float vS; varying float vK; void main(){ gl_FragColor = vec4(uC, vK * pow(1.0 - vX * vX, 1.3) * sin(3.14159 * vS));\n#include <colorspace_fragment>\n}",
}));
export const SEG = 10;
export const Air: React.FC<{ t: number; n: number; path: (i: number, u: number) => V3; speed?: number; du?: number; w?: number; a?: number; color?: string; seed: string; k?: number }> = ({ t, n, path, speed = 1.2, du = 0.35, w = 0.013, a = 0.6, color = HEAT, seed, k = 1 }) => {
  const N = n * SEG;
  const mat = ribMat(color);
  const mesh = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4));
    g.setAttribute("aB", new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4));
    g.setAttribute("aW", new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3));
    g.instanceCount = N;
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    m.renderOrder = 6;
    return m;
  }, [mat, N]);
  const [A, B, C] = ["aA", "aB", "aW"].map((q) => mesh.geometry.getAttribute(q) as THREE.InstancedBufferAttribute);
  for (let i = 0; i < n; i++) {
    // the ribbon's head runs from 0 to 1 + du, so it grows out of the start and runs out at the end
    const head = (((random(`${seed}${i}`) + t * speed * rnd(`${seed}v${i}`, 0.88, 1.12)) % 1) + 1) % 1 * (1 + du);
    for (let j = 0; j < SEG; j++) {
      const s0 = j / SEG, s1 = (j + 1) / SEG;
      const u0 = clamp01(head - du * (1 - s0)), u1 = clamp01(head - du * (1 - s1));
      const p = path(i, u0), q = path(i, u1);
      A.setXYZW(i * SEG + j, p[0], p[1], p[2], s0);
      B.setXYZW(i * SEG + j, q[0], q[1], q[2], s1);
      const on = u1 - u0 < 1e-4 ? 0 : a * clamp01(k);
      C.setXYZ(i * SEG + j, w * rnd(`${seed}w${i}`, 0.7, 1.3), on * smooth((1 - u0) / 0.16), on * smooth((1 - u1) / 0.16));
    }
  }
  A.needsUpdate = true; B.needsUpdate = true; C.needsUpdate = true;
  return <primitive object={mesh} />;
};

// soft round puffs (mist, vapour, glow): camera-facing discs with a soft edge
export type Puffy = { p: V3; r: number; a: number };
export const softMat = (color: string) => keep(`soft|${color}`, () => new THREE.ShaderMaterial({
  uniforms: { uC: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false,
  vertexShader: "attribute vec4 aP; attribute float aA; varying vec2 vU; varying float vA; void main(){ vec4 m = modelViewMatrix * vec4(aP.xyz, 1.0); m.xy += position.xy * aP.w; vU = position.xy; vA = aA; gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform vec3 uC; varying vec2 vU; varying float vA; void main(){ float d = dot(vU, vU); if (d > 1.0) discard; gl_FragColor = vec4(uC, vA * pow(1.0 - d, 1.5));\n#include <colorspace_fragment>\n}",
}));
export const Soft: React.FC<{ pts: Puffy[]; color?: string }> = ({ pts, color = "#BFE4FB" }) => {
  const n = Math.max(1, pts.length);
  const mat = softMat(color);
  const mesh = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute("aP", new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
    g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    g.instanceCount = n;
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    m.renderOrder = 5;
    return m;
  }, [mat, n]);
  const aP = mesh.geometry.getAttribute("aP") as THREE.InstancedBufferAttribute;
  const aA = mesh.geometry.getAttribute("aA") as THREE.InstancedBufferAttribute;
  for (let i = 0; i < n; i++) { const q = pts[i]; aP.setXYZW(i, q?.p[0] ?? 0, q?.p[1] ?? 0, q?.p[2] ?? 0, q ? Math.max(0, q.r) : 0); aA.setX(i, q ? clamp01(q.a) : 0); }
  aP.needsUpdate = true;
  aA.needsUpdate = true;
  return <primitive object={mesh} />;
};
// vapour rising from a place: n puffs over a box, k its strength
export const vapour = (t: number, n: number, seed: string, at: V3, box: V3, rise: number, r: number, k: number, speed = 0.55): Puffy[] => Array.from({ length: n }, (_, i) => {
  const u = (random(`${seed}${i}`) + t * speed * rnd(`${seed}v${i}`, 0.8, 1.2)) % 1;
  return { p: [at[0] + (rnd(`${seed}x${i}`) - 0.5) * box[0] + 0.12 * rise * Math.sin(u * 5 + i), at[1] + (rnd(`${seed}y${i}`) - 0.5) * box[1] + u * rise, at[2] + (rnd(`${seed}z${i}`) - 0.5) * box[2]], r: r * (0.5 + 0.9 * u), a: 0.6 * k * Math.sin(Math.PI * u) };
});
