// A railway: the landscape that slides past with depth (`Land`, peak Aragats or Ararat), a carriage from inside and outside (`Carriage`), a steam engine,
// its steam, the window's reflection. First used in train_eyes.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, Lathe, RBox, Seg, Swarm, clay, fade, gloss, metal } from "../studio";
import { once } from "./eyes";


// many equal things in one draw, each with its place, size, turn and tint
export type Inst = { p: V3; s?: number | V3; ry?: number; c?: string };
export const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: Inst[]; max: number; shadow?: boolean }> = ({ geo, mat, items, max, shadow = true }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, max);
    m.frustumCulled = false;
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    return m;
  }, [geo, mat, max]);
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  for (let i = 0; i < max; i++) {
    const q = items[i];
    const s = q ? q.s ?? 1 : 0;
    Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), q?.ry ?? 0);
    M.compose(new THREE.Vector3(...(q ? q.p : ([0, 0, 0] as V3))), Q, typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
    mesh.setMatrixAt(i, M);
    if (q?.c) mesh.setColorAt(i, once(`col${q.c}`, () => new THREE.Color(q.c)));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};
export const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g))) as THREE.BufferGeometry;
export const blob = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx) => new THREE.SphereGeometry(1, 16, 12).scale(rx, ry, rz).translate(x, y, z);

// a rounded rectangle with rounded holes, pushed out along z (walls with windows, frames)
export type R4 = [number, number, number, number, number];
export const rr = (q: THREE.Path, [x0, y0, x1, y1, r]: R4) => {
  q.moveTo(x0 + r, y0); q.lineTo(x1 - r, y0); q.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false); q.lineTo(x1, y1 - r); q.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  q.lineTo(x0 + r, y1); q.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false); q.lineTo(x0, y0 + r); q.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
};
export const plate = (key: string, outer: R4, holes: R4[], depth: number, bevel = 0.012) =>
  once(`plate|${key}`, () => {
    const s = new THREE.Shape();
    rr(s, outer);
    for (const h of holes) { const p = new THREE.Path(); rr(p, h); s.holes.push(p); }
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -depth / 2);
  });
export const Plate: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; at?: V3; rot?: V3 }> = ({ geo, mat, at = [0, 0, 0], rot }) => <mesh geometry={geo} material={mat} position={at} rotation={rot} castShadow receiveShadow />;

// ================================================================ the landscape: outside is +z, everything runs to -x by `s` metres
export const crown = () => once("crown", () => merge([blob(0, 1.95, 0, 0.78), blob(0.5, 1.62, 0.12, 0.54), blob(-0.52, 1.68, -0.1, 0.56), blob(0.08, 2.5, 0.05, 0.52), blob(-0.12, 1.75, 0.45, 0.5)]));
export const poplar = () => once("poplar", () => merge([blob(0, 2.2, 0, 0.42, 1.55, 0.42), blob(0.16, 1.55, 0.1, 0.36, 0.95, 0.36), blob(-0.15, 1.8, -0.06, 0.36, 1.1, 0.36)]));
export const trunk = () => once("trunk", () => new THREE.CylinderGeometry(0.09, 0.14, 1.5, 12).translate(0, 0.7, 0));
export const GREENS = ["#5FA04A", "#6FB054", "#4F9048", "#83B84E", "#5C9C5A"];
export const row = (key: string, s: number, D: number, half: number, jit = 0) => {
  const out: { i: number; x: number; r: number }[] = [];
  for (let i = Math.ceil((s - half) / D); i <= Math.floor((s + half) / D); i++) out.push({ i, r: random(`${key}r${i}`), x: i * D - s + (random(`${key}${i}`) - 0.5) * jit });
  return out;
};
// mountains as one height field with painted snow. Aragats: a broad shield with four tops; Ararat: a great cone and a small one
export const mount = (name: "aragats" | "ararat") =>
  once(`mt|${name}`, () => {
    const g = new THREE.PlaneGeometry(120, 44, 220, 60).rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const cone = (d: number, w: number, h: number, q: number) => h * Math.pow(Math.max(0, 1 - d / w), q);
    const low = new THREE.Color("#A9BBCB"), mid = new THREE.Color("#8FA6C0"), snow = new THREE.Color("#FFFFFF");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const n = Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 3.9 - z * 2.1) * 0.3 + Math.sin(x * 0.7 + 2) * 0.4;
      let h: number;
      if (name === "aragats") {
        h = 7.6 * Math.exp(-((x / 24) ** 2) - ((z / 11) ** 2));
        for (const [cx, hh, w] of [[-7.5, 3.4, 5.5], [-1.5, 2.6, 4.4], [3.6, 2.9, 4.6], [9, 2.0, 4.6]]) h = Math.max(h, 7.6 * Math.exp(-((x / 24) ** 2) - ((z / 11) ** 2)) + cone(Math.hypot(x - cx, z * 0.8), w, hh, 1.15));
      } else h = Math.max(cone(Math.hypot(x + 4, z), 26, 17, 1.55), cone(Math.hypot(x - 23, z), 15, 10, 1.35), 1.4 * Math.exp(-((x / 40) ** 2) - ((z / 12) ** 2)));
      h += n * 0.32 * clamp01(h / 3);
      p.setY(i, h);
      const line = name === "aragats" ? 7.6 : 9.2;
      const c = low.clone().lerp(mid, clamp01(h / line)).lerp(snow, clamp01((h - line + n * 0.9) * 1.3));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
export const mountMat = () => once("mountMat", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4 }));
export const sky = () => once("sky", () => {
  const g = new THREE.PlaneGeometry(500, 160, 1, 24);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const a = new THREE.Color("#FFF4DF"), b = new THREE.Color("#CBE8F4"), c = new THREE.Color("#9ED3EC");
  for (let i = 0; i < p.count; i++) { const h = p.getY(i); const q = h < 14 ? a.clone().lerp(b, clamp01(h / 14)) : b.clone().lerp(c, clamp01((h - 14) / 40)); col.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: THREE.DoubleSide }));
});
export const GY = -1; // the ground outside; the carriage floor is y 0
export type LandP = { s: number; peak?: "aragats" | "ararat" | "none"; peakAt?: V3; peakK?: number; smear?: number; front?: number; poles?: boolean; half?: number };
export const Land: React.FC<LandP> = ({ s, peak = "aragats", peakAt = [0, GY - 0.6, 98], peakK = 1, smear = 0, front = 0, poles = true, half = 9 }) => {
  const white = clay("#FFFFFF", { rough: 0.85, env: 0.4 });
  const sm = Math.round(clamp01(smear) * 10) / 10;
  const near = row("n", s, 2.3, half, 0.7);
  const mid = row("m", s, 3.1, half * 2.4, 1.6);
  const far = row("f", s, 3.4, half * 4.4, 2.4);
  const patches = row("p", s, 5.2, half * 4, 2);
  const solid = sm < 0.99 ? (sm > 0.01 ? fade("#FFFFFF", 1 - sm, { rough: 0.85, env: 0.4 }) : white) : null;
  return (
    <group>
      <primitive object={sky()} position={[0, GY, 126]} />
      {peak === "none" ? null : <mesh geometry={mount(peak)} material={mountMat()} position={[peakAt[0] - s * 0.012, peakAt[1], peakAt[2]]} scale={peakK} />}
      <mesh position={[0, GY - 0.05, 60 - front / 2]} material={clay("#BFCB7E", { rough: 1, env: 0.3 })} receiveShadow><boxGeometry args={[300, 0.1, 120 + front]} /></mesh>
      <Many max={70} geo={once("patch", () => new RoundedBoxGeometry(1, 0.06, 1, 2, 0.028))} mat={white} shadow={false} items={patches.flatMap(({ i, x, r }) => [
        { p: [x, GY + 0.0, 9.5 + 3 * r] as V3, s: [4.6, 1, 3.2] as V3, c: ["#E2CE79", "#A9C56A", "#CFCB7A", "#93B65F"][((i % 4) + 4) % 4] },
        { p: [x + 2, GY + 0.0, 21 + 5 * r] as V3, s: [6, 1, 5] as V3, c: ["#A9C56A", "#E8D68A", "#93B65F", "#D8CF80"][((i % 4) + 4) % 4] },
      ])} />
      {solid ? (
        <>
          <Many max={14} geo={trunk()} mat={sm > 0.01 ? fade("#8A5F3F", 1 - sm) : clay("#8A5F3F", { rough: 0.9 })} items={near.map(({ x, r }) => ({ p: [x, GY, 5 + 0.5 * r] as V3, s: 0.95 + 0.2 * r }))} />
          <Many max={14} geo={crown()} mat={solid} items={near.map(({ i, x, r }) => ({ p: [x, GY, 5 + 0.5 * r] as V3, s: 0.95 + 0.2 * r, ry: r * 6, c: GREENS[((i % 5) + 5) % 5] }))} />
        </>
      ) : null}
      {sm > 0.01 ? (
        // the same trees for an eye that stands still: each one drawn out along the way it moves
        <>
          <Many max={14} geo={once("smC", () => merge([blob(0, 1.95, 0, 2.3, 0.62, 0.3), blob(0.4, 1.55, 0.1, 2.5, 0.42, 0.3), blob(-0.3, 2.35, 0, 1.9, 0.34, 0.3)]))} mat={fade("#FFFFFF", 0.62 * sm, { rough: 1, env: 0.3 })} shadow={false} items={near.map(({ i, x, r }) => ({ p: [x, GY, 5 + 0.5 * r] as V3, c: GREENS[((i % 5) + 5) % 5] }))} />
          <Many max={14} geo={once("smT", () => blob(0, 0.75, 0, 2.2, 0.5, 0.2))} mat={fade("#A98563", 0.34 * sm, { rough: 1, env: 0.3 })} shadow={false} items={near.map(({ x, r }) => ({ p: [x, GY, 5 + 0.5 * r] as V3 }))} />
        </>
      ) : null}
      <Many max={24} geo={poplar()} mat={white} items={mid.map(({ i, x, r }) => ({ p: [x, GY, 15 + 2 * r] as V3, s: 0.9 + 0.35 * r, c: GREENS[((i * 3) % 5 + 5) % 5] }))} />
      <Many max={34} geo={crown()} mat={white} shadow={false} items={far.map(({ i, x, r }) => ({ p: [x, GY, 33 + 5 * r] as V3, s: 1.0 + 0.5 * r, c: ["#7FA878", "#8DB37F", "#739E78"][((i % 3) + 3) % 3] }))} />
      {poles ? <Many max={6} geo={once("pole", () => merge([new THREE.CylinderGeometry(0.055, 0.07, 4.4, 12).translate(0, 2.2, 0), new THREE.BoxGeometry(0.9, 0.07, 0.07).rotateY(Math.PI / 2).translate(0, 4.0, 0)]))} mat={sm > 0.01 ? fade("#8B7A6B", 1 - 0.8 * sm) : clay("#8B7A6B", { rough: 0.9 })} items={row("w", s, 8.5, half).map(({ x }) => ({ p: [x, GY, 3.4] as V3 }))} /> : null}
    </group>
  );
};

// ================================================================ the carriage: its window wall is z 0, the room is z < 0, the floor y 0
export const WIN: R4 = [-1.25, 0.86, 1.25, 1.72, 0.13];
export const CAR = { half: 5.1, depth: 2.6 };
export const Carriage: React.FC<{ s?: number; wood?: boolean; outside?: boolean; back?: boolean; seats?: boolean; rack?: boolean }> = ({ s = 0, wood, outside, back, seats = true, rack }) => {
  const body = wood ? clay("#A9713F", { rough: 0.55, coat: 0.2 }) : clay("#FBEBD2", { rough: 0.5, coat: 0.3 });
  const band = wood ? clay("#7E4E2A", { rough: 0.55, coat: 0.2 }) : gloss("#C8453F");
  const cloth = wood ? clay("#7B3342", { rough: 0.95 }) : clay("#44699A", { rough: 0.9 });
  const dark = clay("#3B3642", { rough: 0.5 });
  const wins: R4[] = [WIN, [-4.5, 0.86, -1.95, 1.72, 0.13], [1.95, 0.86, 4.5, 1.72, 0.13]];
  return (
    <group>
      <Plate geo={rack ? plate("wallIn", [-CAR.half, -0.12, CAR.half, 4.6, 0.12], wins, 0.08) : plate("wall", [-CAR.half, -0.12, CAR.half, 2.2, 0.12], wins, 0.08)} mat={body} />
      {rack ? (
        <group position={[0, 2.02, -0.24]}>
          {[-0.2, -0.07, 0.06].map((z) => <Seg key={z} a={[-3, 0, z]} b={[3, 0, z]} r={0.013} mat={metal()} />)}
          {[-1.5, 0, 1.5].map((x) => <Seg key={x} a={[x, 0, -0.2]} b={[x, 0, 0.18]} r={0.013} mat={metal()} />)}
          <RBox at={[0.62, 0.17, -0.05]} size={[0.72, 0.3, 0.3]} r={0.05} mat={clay("#B5763C", { rough: 0.6, coat: 0.2 })} />
          {[0.42, 0.82].map((x) => <RBox key={x} at={[x, 0.17, -0.05]} size={[0.05, 0.31, 0.31]} r={0.02} mat={clay("#7E4E2A", { rough: 0.6 })} />)}
          <Ball at={[-0.75, 0.15, -0.04]} r={[0.32, 0.15, 0.15]} mat={clay("#7C9A5B", { rough: 0.95 })} />
          <Seg a={[-1.0, 0.24, -0.12]} b={[-0.5, 0.24, -0.12]} r={0.014} mat={clay("#5D7543")} />
        </group>
      ) : null}
      {wins.map((w, i) => <Plate key={i} geo={plate(`frame${i}`, [w[0] - 0.05, w[1] - 0.05, w[2] + 0.05, w[3] + 0.05, 0.17], [[w[0] + 0.012, w[1] + 0.012, w[2] - 0.012, w[3] - 0.012, 0.12]], 0.13, 0.01)} mat={wood ? metal("#C9A04A", { rough: 0.35 }) : dark} />)}
      {outside ? (
        <>
          <RBox at={[0, 0.3, 0.05]} size={[CAR.half * 2 - 0.1, 0.62, 0.05]} r={0.02} mat={band} />
          <RBox at={[0, 0.69, 0.05]} size={[CAR.half * 2 - 0.1, 0.05, 0.05]} r={0.02} mat={wood ? metal("#C9A04A") : gloss("#FFFFFF")} />
          {wins.slice(1).map((w, i) => <RBox key={i} at={[(w[0] + w[2]) / 2, 1.29, -0.02]} size={[2.5, 0.84, 0.03]} r={0.012} mat={gloss(wood ? "#F1D9A2" : "#A9D3DF", { env: 1.2 })} />)}
          <RBox at={[0, 2.32, -CAR.depth / 2]} size={[CAR.half * 2 + 0.16, 0.42, CAR.depth + 0.22]} r={0.2} mat={wood ? clay("#5A4A44", { rough: 0.6 }) : clay("#8E9AA6", { rough: 0.45, coat: 0.3 })} />
          {[-1, 1].map((q) => <RBox key={q} at={[q * (CAR.half - 0.03), 1.0, -CAR.depth / 2]} size={[0.08, 2.3, CAR.depth]} r={0.03} mat={body} />)}
          <RBox at={[0, -0.3, -CAR.depth / 2]} size={[CAR.half * 2 - 0.5, 0.26, 2.2]} r={0.05} mat={dark} />
          {[-3.7, -2.7, 2.7, 3.7].map((x) => (
            <group key={x} position={[x, GY + 0.42, -0.22]} rotation={[0, 0, -s / 0.4]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#6E7580", { rough: 0.4 })} castShadow><cylinderGeometry args={[0.4, 0.4, 0.14, 36]} /></mesh>
              {[0, 1, 2].map((j) => <RBox key={j} at={[0, 0, 0.08]} size={[0.68, 0.07, 0.03]} rot={[0, 0, (j * Math.PI) / 3]} r={0.012} mat={metal("#C6CCD4")} />)}
              <Ball at={[0, 0, 0.08]} r={0.09} mat={metal("#C6CCD4")} />
            </group>
          ))}
          <mesh position={[0, GY - 0.02, -1.3]} material={clay("#B9A899", { rough: 1 })} receiveShadow><boxGeometry args={[90, 0.12, 3.6]} /></mesh>
          {[-0.2, -2.4].map((z) => <RBox key={z} at={[0, GY + 0.07, z]} size={[90, 0.07, 0.08]} r={0.02} mat={metal("#8D949E")} />)}
          <Many max={60} geo={once("tie", () => new RoundedBoxGeometry(0.26, 0.09, 3.1, 2, 0.03))} mat={clay("#7B6250", { rough: 0.95 })} items={row("t", s, 0.72, 17).map(({ x }) => ({ p: [x, GY + 0.02, -1.3] as V3 }))} />
        </>
      ) : null}
      <RBox at={[0, -0.05, -CAR.depth / 2]} size={[CAR.half * 2 - 0.1, 0.1, CAR.depth]} r={0.02} mat={clay(wood ? "#8D6A4A" : "#C9BBB0", { rough: 0.7 })} />
      {back ? <RBox at={[0, 1.05, -CAR.depth]} size={[CAR.half * 2, 2.3, 0.06]} r={0.02} mat={clay(wood ? "#B98A5A" : "#F2DFC6", { rough: 0.8 })} /> : null}
      {seats ? [-1, 1].map((q) => (
        <group key={q}>
          <RBox at={[q * 1.02, 0.36, -0.74]} size={[0.56, 0.17, 1.14]} r={0.07} mat={cloth} />
          <RBox at={[q * 1.32, 0.84, -0.74]} size={[0.15, 0.98, 1.14]} r={0.07} mat={cloth} />
          <RBox at={[q * 1.29, 1.2, -0.74]} size={[0.13, 0.2, 0.62]} r={0.06} mat={clay(wood ? "#F1E3CC" : "#F6EFE3", { rough: 0.9 })} />
          <RBox at={[q * 1.02, 0.14, -0.74]} size={[0.42, 0.26, 1.0]} r={0.03} mat={dark} />
        </group>
      )) : null}
      {/* the table under the window, a glass of tea on it */}
      <RBox at={[0, 0.74, -0.24]} size={[0.62, 0.035, 0.42]} r={0.016} mat={wood ? clay("#6E4426", { rough: 0.5, coat: 0.3 }) : clay("#F4EADC", { rough: 0.4, coat: 0.4 })} />
      <Seg a={[0, 0.02, -0.12]} b={[0, 0.72, -0.12]} r={0.022} mat={metal()} />
      <group position={[0.235, 0.758, -0.32]}>
        <Lathe at={[0, 0, 0]} name="tea" pts={[[0, 0], [0.028, 0.002], [0.032, 0.012], [0.03, 0.05], [0.035, 0.095], [0, 0.095]]} mat={gloss("#B5541C", { opacity: 0.9 })} />
        <mesh position={[0, 0.022, 0]} material={metal("#C6CCD4")}><cylinderGeometry args={[0.037, 0.037, 0.04, 28, 1, true]} /></mesh>
        <mesh position={[0.045, 0.028, 0]} material={metal("#C6CCD4")}><torusGeometry args={[0.018, 0.004, 8, 24]} /></mesh>
      </group>
    </group>
  );
};
export const treeLine = () => once("treeLine", () => {
  const s = new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2; const q = 0.78 + 0.1 * Math.abs(Math.sin(a * 3 + 0.4)); return new THREE.Vector2(Math.cos(a) * q, 1.7 + Math.sin(a) * q); }));
  return merge([new THREE.ShapeGeometry(s), new THREE.PlaneGeometry(0.18, 1.0).translate(0, 0.5, 0)]);
});
// what the glass gives back: pale trees that run left past the face
export const Glass: React.FC<{ s: number; k?: number }> = ({ s, k = 1 }) => (
  <group position={[0, 0, 0.012]}>
    <mesh position={[0, 1.29, 0]} material={fade("#CFEAF3", 0.1 * k, { rough: 0.05, env: 1 })}><planeGeometry args={[2.46, 0.84]} /></mesh>
    {row("g", s, 0.62, 1.0, 0.2).map(({ i, x, r }) => <mesh key={i} position={[x, 0.98, 0.002]} scale={[0.15 + 0.03 * r, 0.16 + 0.05 * r, 1]} geometry={treeLine()} material={fade("#7FB98A", 0.16 * k, { rough: 1, env: 0 })} />)}
  </group>
);

// ---------------------------------------------------------------- Helmholtz and his train (1867)
export const Steam: React.FC<{ from: V3; t: number; n?: number; k?: number; up?: number }> = ({ from, t, n = 26, k = 1, up = 1.5 }) => (
  <Swarm max={n} mat={clay("#FFFFFF", { rough: 1, env: 0.5, emissive: "#FFFFFF", glow: 0.12 })} shadow={false} pts={Array.from({ length: n }, (_, i) => {
    const a = (t * 0.42 + i / n) % 1;
    return { p: [from[0] - a * 7.5 * k + 0.3 * (random(`sx${i}`) - 0.5), from[1] + (Math.sqrt(a) * up + 0.35 * (random(`sy${i}`) - 0.5) * a * 2) * k, from[2] + 0.6 * a * (random(`sz${i}`) - 0.5) * k] as V3, r: (0.13 + 0.5 * a) * k * (0.7 + 0.5 * random(`sr${i}`)) * clamp01(a * 12) * clamp01((1 - a) * 3) };
  })} />
);
export const Loco: React.FC<{ s: number }> = ({ s }) => {
  const iron = clay("#2F4A46", { rough: 0.4, coat: 0.5 });
  const brass = metal("#D2A64C", { rough: 0.3 });
  const black = clay("#2B2830", { rough: 0.5, coat: 0.3 });
  const tube = (x: number, r: number, len: number, mat: THREE.Material) => <mesh position={[x, 0.95, -1.3]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow><cylinderGeometry args={[r, r, len, 40]} /></mesh>;
  const wh = 0.62;
  const a = -s / wh;
  return (
    <group position={[5.5, 0, 0]}>
      <RBox at={[0.75, 0.75, -1.3]} size={[1.25, 1.75, 2.0]} r={0.08} mat={iron} />
      <RBox at={[0.75, 1.72, -1.3]} size={[1.65, 0.12, 2.35]} r={0.05} mat={black} />
      <RBox at={[0.75, 1.18, -0.29]} size={[0.62, 0.5, 0.03]} r={0.012} mat={gloss("#F6D98A", { emissive: "#F6D98A", glow: 0.2 })} />
      {tube(2.95, 0.62, 3.2, iron)}
      {[1.75, 2.75, 3.75].map((x) => <group key={x}>{tube(x, 0.64, 0.09, brass)}</group>)}
      {tube(4.75, 0.66, 0.5, black)}
      <Ball at={[5.02, 0.95, -1.3]} r={[0.05, 0.5, 0.5]} mat={black} />
      <Lathe at={[4.7, 1.5, -1.3]} name="chimney" pts={[[0, 0], [0.17, 0], [0.16, 0.5], [0.2, 0.72], [0.31, 0.86], [0.31, 0.93], [0.2, 0.94], [0, 0.9]]} mat={black} />
      <Lathe at={[2.9, 1.48, -1.3]} name="dome" pts={[[0, 0], [0.27, 0], [0.26, 0.24], [0.16, 0.42], [0, 0.46]]} mat={brass} />
      <RBox at={[2.6, 0.08, -1.3]} size={[5.0, 0.16, 1.9]} r={0.05} mat={gloss("#A8322F")} />
      <Ball at={[5.25, 1.72, -1.3]} r={0.15} mat={clay("#FFF0B8", { emissive: "#FFE08A", glow: 0.7 })} />
      {[1.2, 2.55, 3.9].map((x) => (
        <group key={x} position={[x, GY + wh + 0.06, -0.2]}>
          <mesh material={gloss("#A8322F")} castShadow><torusGeometry args={[wh - 0.06, 0.06, 12, 44]} /></mesh>
          {[0, 1, 2, 3].map((j) => <Seg key={j} a={[Math.cos(a + (j * Math.PI) / 4) * 0.55, Math.sin(a + (j * Math.PI) / 4) * 0.55, 0]} b={[-Math.cos(a + (j * Math.PI) / 4) * 0.55, -Math.sin(a + (j * Math.PI) / 4) * 0.55, 0]} r={0.024} mat={gloss("#A8322F")} />)}
          <Ball at={[0, 0, 0.05]} r={0.1} mat={brass} />
        </group>
      ))}
      <Seg a={[1.2 + 0.3 * Math.cos(a), GY + wh + 0.06 + 0.3 * Math.sin(a), -0.08]} b={[3.9 + 0.3 * Math.cos(a), GY + wh + 0.06 + 0.3 * Math.sin(a), -0.08]} r={0.05} mat={metal("#C6CCD4")} />
      <RBox at={[-0.25, 0.0, -1.3]} size={[0.5, 0.12, 0.3]} r={0.03} mat={black} />
    </group>
  );
};
