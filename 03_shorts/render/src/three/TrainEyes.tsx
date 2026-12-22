// train_eyes: your eyes jump at a train window and you never notice (03_shorts/train_eyes: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      a face at the window, the eyes jump; the camera pulls out to the train to Gyumri; the calm view from inside; the eyes again: 3 jumps in one second
//   follow    a model landscape in front of the face, in slow motion: the gaze rides with one tree, lets go, whips back, takes the next
//   dot       the gaze stays on a dot on the glass and the near trees smear; Helmholtz at the same dot, and his steam train
//   mirror    in the mirror the eyes are only ever parked left or right; a friend beside you sees them sweep
//   dim       inside the head: the brain turns the dimmer down for the length of a jump; a lab: 1 to 10; the view has no gap
//   friend    how to hold the phone; then the whole frame is the test: drifting stripes, nothing else (`bare`)
//   babies    a ward: a baby follows the stripes; 100 cots, 93 light up; the eyes say it
//   closing   two passengers face to face: you do not see your jumps, the other one does
//
// DIRECTIONS, the same in every shot (world axes): the TRAIN goes to +x. The LANDSCAPE goes past to -x. The eye GLIDES to -x with the
// landscape (slow) and SNAPS to +x (quick), the way the train goes. The window looks out to +z. Seen from outside (camera at +z) +x is on the
// right, so the glide goes left and the snap right. Seen from inside, over a shoulder (camera at -z), +x is on the left: the landscape runs to
// the right there, as it really does. Rails and foreground of the outside view run to -x too.
// Colours: orange = where an eye looks (sight line, ring, dot, jump arrow, and the babies who responded). Nothing else is orange.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, fade, gloss, joints, metal, screenOf, shotAt } from "./studio";
import type { Face, ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/train_eyes.json";

const GAZE = "#FF9A1F";
const SKY = "#D9EEF6";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const FRIEND: ToyLook = { top: "#EC5A92", hair: "#8A3B2A", style: "bob", skin: "#FAD8BA", legs: "#5B4A78", logo: false };
const BLUE = "#2F8FD6";
const BROWN = "#8A5A2B";

const times = (S: Timeline) => ({
  gy: S.at("hook", "Գյումրի"), look: S.at("hook", "նայում"), seem: S.at("hook", "Թվում"), real: S.at("hook", "Իրականում"), jump: S.at("hook", "ցատկում"), sec: S.at("hook", "վայրկյանում"), three: S.at("hook", "3") - 0.14,
  follow: S.beat("follow"), pick: S.at("follow", "ընտրում"), glide: S.at("follow", "սահում"), sharp: S.at("follow", "պատկերը"), away: S.at("follow", "Երբ"), snap: S.at("follow", "կտրուկ"), next: S.at("follow", "հաջորդը"),
  dot: S.beat("dot"), hold: S.at("dot", "հայացքդ"), point: S.at("dot", "կետի"), near: S.at("dot", "մոտիկ"), said: S.at("dot", "Սա"), helm: S.at("dot", "Հելմհոլցը"), steam: S.at("dot", "դեռ"),
  mirror: S.beat("mirror"), stand: S.at("mirror", "Կանգնիր"), left: S.at("mirror", "ձախ"), right: S.at("mirror", "աջ"), cant: S.at("mirror", "Շարժումը"), beside: S.at("mirror", "Իսկ"), sees: S.at("mirror", "կտեսնի"),
  dim: S.beat("dim"), hop: S.at("dim", "ցատկի"), weak: S.at("dim", "թուլացնում"), sight: S.at("dim", "տեսողությունդ"), trial: S.at("dim", "Մի", 1), lines: S.at("dim", "գծերը"), ten: S.at("dim", "10"), noticed: S.at("dim", "նկատեին"), you: S.at("dim", "Իսկ"), dark: S.at("dim", "մթություն"),
  friend: S.beat("friend"), test: S.at("friend", "ստուգիր"), phone: S.at("friend", "Հեռախոսը"), eyes: S.at("friend", "աչքերի", 0), ask: S.at("friend", "խնդրիր"), lines2: S.at("friend", "գծերին"), stripes: S.at("friend", "Իսկ"),
  babies: S.beat("babies"), hund: S.at("babies", "100"), show: S.at("babies", "շարժվող"), n93: S.at("babies", "93"), react: S.at("babies", "արձագանքեցին"), talk: S.at("babies", "Խոսել"), but: S.at("babies", "բայց"), see: S.at("babies", "տեսնում"),
  close: S.beat("closing"), opp: S.at("closing", "նայիր"), opEyes: S.at("closing", "աչքերին"), yours: S.at("closing", "Քո"), he: S.at("closing", "իսկ"), willSee: S.at("closing", "կտեսնի"),
});
type Tm = ReturnType<typeof times>;
type Shot3 = React.FC<{ t: number; T: Tm }>;

// ================================================================ small tools
const store = new Map<string, unknown>();
const once = <A,>(k: string, make: () => A): A => { if (!store.has(k)) store.set(k, make()); return store.get(k) as A; };
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const v3 = (p: THREE.Vector3): V3 => [p.x, p.y, p.z];

// the saw-tooth of the eye: +1 (toward +x) gliding evenly to -1, then a quick snap back. u = seconds since a snap ended
const saw = (u: number, per: number, jump: number) => {
  const k = ((u % per) + per) % per;
  const g = per - jump;
  return k < g ? 1 - (2 * k) / g : -1 + 2 * ease((k - g) / jump);
};

// many equal things in one draw, each with its place, size, turn and tint
type Inst = { p: V3; s?: number | V3; ry?: number; c?: string };
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: Inst[]; max: number; shadow?: boolean }> = ({ geo, mat, items, max, shadow = true }) => {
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
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g))) as THREE.BufferGeometry;
const blob = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx) => new THREE.SphereGeometry(1, 16, 12).scale(rx, ry, rz).translate(x, y, z);

// a rounded rectangle with rounded holes, pushed out along z (walls with windows, frames)
type R4 = [number, number, number, number, number];
const rr = (q: THREE.Path, [x0, y0, x1, y1, r]: R4) => {
  q.moveTo(x0 + r, y0); q.lineTo(x1 - r, y0); q.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false); q.lineTo(x1, y1 - r); q.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  q.lineTo(x0 + r, y1); q.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false); q.lineTo(x0, y0 + r); q.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
};
const plate = (key: string, outer: R4, holes: R4[], depth: number, bevel = 0.012) =>
  once(`plate|${key}`, () => {
    const s = new THREE.Shape();
    rr(s, outer);
    for (const h of holes) { const p = new THREE.Path(); rr(p, h); s.holes.push(p); }
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -depth / 2);
  });
const Plate: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; at?: V3; rot?: V3 }> = ({ geo, mat, at = [0, 0, 0], rot }) => <mesh geometry={geo} material={mat} position={at} rotation={rot} castShadow receiveShadow />;

// a thin straight rod in one unit geometry (a sight line)
const Beam: React.FC<{ a: V3; b: V3; r?: number; k?: number; color?: string }> = ({ a, b, r = 0.008, k = 1, color = GAZE }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A);
  const L = D.length() * clamp01(k);
  if (L < 0.005) return null;
  D.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D);
  return <mesh position={A.addScaledVector(D, L / 2)} quaternion={q} scale={[r, L, r]} geometry={once("beam", () => new THREE.CylinderGeometry(1, 1, 1, 16))} material={clay(color, { emissive: color, glow: 0.55, rough: 0.4 })} />;
};

// ================================================================ real eyes on the kit's heads (head radius 0.2; goes into Toy onHead)
const EYE = { x: 0.08, y: 0.03, z: 0.142, r: 0.062 };
const cap = (r: number, th: number) => once(`cap|${r}|${th}`, () => new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, 0, th).rotateX(Math.PI / 2)); // its pole on +z
type EyesP = { yaw?: number; pitch?: number; open?: number; iris?: string; skin?: string; ghosts?: number[]; arrow?: number; lash?: boolean };
const Eyes: React.FC<EyesP> = ({ yaw = 0, pitch = 0, open = 1, iris = BLUE, skin = "#F7CBA6", ghosts = [], arrow = 0, lash = true }) => {
  const { r } = EYE;
  const up = -lerp(-0.72, 0.76, clamp01(open));
  const white = gloss("#FFFFFF", { rough: 0.18, coat: 1, env: 0.7 });
  const lid = clay(skin, { rough: 0.55 });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * EYE.x, EYE.y, EYE.z]}>
          <Ball at={[0, 0, 0]} r={r} mat={white} />
          {ghosts.map((g, i) => (
            <group key={i} rotation={[-pitch, g, 0, "YXZ"]}>
              <mesh geometry={cap(r * 1.006, 0.5)} material={fade(iris, 0.3)} />
              <mesh geometry={cap(r * 1.012, 0.25)} material={fade("#17141C", 0.3)} />
            </group>
          ))}
          <group rotation={[-pitch, yaw, 0, "YXZ"]}>
            <mesh geometry={cap(r * 1.012, 0.52)} material={gloss("#1B2A44", { rough: 0.15, coat: 1 })} />
            <mesh geometry={cap(r * 1.02, 0.465)} material={gloss(iris, { rough: 0.15, coat: 1, emissive: iris, glow: 0.12 })} />
            <mesh geometry={cap(r * 1.028, 0.255)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} />
            <Ball at={[0.017, 0.021, r * 0.985]} r={0.0088} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} />
          </group>
          {/* lids: half shells of skin; the upper one comes down to close */}
          <group rotation={[up, 0, 0]}>
            <mesh geometry={once("lidU", () => new THREE.SphereGeometry(EYE.r * 1.09, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={lid} castShadow />
            {lash ? <mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("lash", () => new THREE.TorusGeometry(EYE.r * 1.088, 0.0034, 10, 60, 2.3).rotateZ((Math.PI - 2.3) / 2))} material={gloss("#2B2530")} /> : null}
          </group>
          <group rotation={[0.86, 0, 0]}><mesh geometry={once("lidL", () => new THREE.SphereGeometry(EYE.r * 1.08, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={lid} /></group>
        </group>
      ))}
      {arrow > 0.02 ? <Arrow3 a={[-0.125, 0.17, 0.25]} d={[0.25, 0, 0]} color={GAZE} k={arrow} r={0.0115} /> : null}
    </group>
  );
};
// the small ink eyes of the kit are shut and hidden under the hair (elevation 1.25), its brows go above the eyeballs
const faceFor = (f: Face = {}): Face => {
  const brow = 1.8 + (f.brow ?? 0) * 0.8;
  return { ...f, eyes: 0, brow, look: [0, 1.15 / 0.12] };
};
const Person: React.FC<{ at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; children?: React.ReactNode; onTorso?: React.ReactNode; onHead?: React.ReactNode }> = ({ eyes = {}, pose, onHead, look, ...p }) => (
  <Toy {...p} look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin} {...eyes} />{onHead}</>} />
);
// where a person's head is in the world, and what the eyes must do to look at a point
const headOf = (at: V3, yaw: number, pose: ToyPose, scale = 1) => {
  const J = joints(pose);
  const h = pose.head ?? {};
  return new THREE.Matrix4().makeTranslation(...at).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
    .multiply(new THREE.Matrix4().makeTranslation(J.head.x, J.head.y, J.head.z)).multiply(J.M).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0, "YXZ")));
};
const eyeAt = (m: THREE.Matrix4, s = 0, out = 0.07): V3 => v3(new THREE.Vector3(s * EYE.x, EYE.y, EYE.z + out).applyMatrix4(m));
const aim = (m: THREE.Matrix4, p: V3) => {
  const q = new THREE.Vector3(...p).applyMatrix4(m.clone().invert()).sub(new THREE.Vector3(0, EYE.y, EYE.z));
  return { yaw: Math.max(-0.62, Math.min(0.62, Math.atan2(q.x, q.z))), pitch: Math.max(-0.45, Math.min(0.4, Math.atan2(q.y, Math.hypot(q.x, q.z)))) };
};

// ================================================================ the landscape: outside is +z, everything runs to -x by `s` metres
const crown = () => once("crown", () => merge([blob(0, 1.95, 0, 0.78), blob(0.5, 1.62, 0.12, 0.54), blob(-0.52, 1.68, -0.1, 0.56), blob(0.08, 2.5, 0.05, 0.52), blob(-0.12, 1.75, 0.45, 0.5)]));
const poplar = () => once("poplar", () => merge([blob(0, 2.2, 0, 0.42, 1.55, 0.42), blob(0.16, 1.55, 0.1, 0.36, 0.95, 0.36), blob(-0.15, 1.8, -0.06, 0.36, 1.1, 0.36)]));
const trunk = () => once("trunk", () => new THREE.CylinderGeometry(0.09, 0.14, 1.5, 12).translate(0, 0.7, 0));
const GREENS = ["#5FA04A", "#6FB054", "#4F9048", "#83B84E", "#5C9C5A"];
const row = (key: string, s: number, D: number, half: number, jit = 0) => {
  const out: { i: number; x: number; r: number }[] = [];
  for (let i = Math.ceil((s - half) / D); i <= Math.floor((s + half) / D); i++) out.push({ i, r: random(`${key}r${i}`), x: i * D - s + (random(`${key}${i}`) - 0.5) * jit });
  return out;
};
// mountains as one height field with painted snow. Aragats: a broad shield with four tops; Ararat: a great cone and a small one
const mount = (name: "aragats" | "ararat") =>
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
const mountMat = () => once("mountMat", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4 }));
const sky = () => once("sky", () => {
  const g = new THREE.PlaneGeometry(500, 160, 1, 24);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const a = new THREE.Color("#FFF4DF"), b = new THREE.Color("#CBE8F4"), c = new THREE.Color("#9ED3EC");
  for (let i = 0; i < p.count; i++) { const h = p.getY(i); const q = h < 14 ? a.clone().lerp(b, clamp01(h / 14)) : b.clone().lerp(c, clamp01((h - 14) / 40)); col.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: THREE.DoubleSide }));
});
const GY = -1; // the ground outside; the carriage floor is y 0
type LandP = { s: number; peak?: "aragats" | "ararat" | "none"; peakAt?: V3; peakK?: number; smear?: number; front?: number; poles?: boolean; half?: number };
const Land: React.FC<LandP> = ({ s, peak = "aragats", peakAt = [0, GY - 0.6, 98], peakK = 1, smear = 0, front = 0, poles = true, half = 9 }) => {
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
const WIN: R4 = [-1.25, 0.86, 1.25, 1.72, 0.13];
const CAR = { half: 5.1, depth: 2.6 };
const Car: React.FC<{ s?: number; wood?: boolean; outside?: boolean; back?: boolean; seats?: boolean; rack?: boolean }> = ({ s = 0, wood, outside, back, seats = true, rack }) => {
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
// a passenger at the window. side -1: sits at x -0.95 and faces the way the train goes (+x); side 1: opposite, faces back. k 0: looks out, 1: looks at the other one
const seat = (side: -1 | 1, k: number, more: ToyPose = {}): { at: V3; yaw: number; pose: ToyPose } => ({
  at: [side * 0.95, 0, -0.62], yaw: -side * (Math.PI / 2),
  pose: { hip: -0.33, lean: 0.07, twist: side * 0.55 * (1 - k), feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.12, 0.64, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.64, 0.3], pole: [1, -0.4, -0.3] }], ...more, head: { yaw: side * lerp(0.98, 0.3, k), pitch: 0, ...more.head } },
});
const treeLine = () => once("treeLine", () => {
  const s = new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2; const q = 0.78 + 0.1 * Math.abs(Math.sin(a * 3 + 0.4)); return new THREE.Vector2(Math.cos(a) * q, 1.7 + Math.sin(a) * q); }));
  return merge([new THREE.ShapeGeometry(s), new THREE.PlaneGeometry(0.18, 1.0).translate(0, 0.5, 0)]);
});
// what the glass gives back: pale trees that run left past the face
const Glass: React.FC<{ s: number; k?: number }> = ({ s, k = 1 }) => (
  <group position={[0, 0, 0.012]}>
    <mesh position={[0, 1.29, 0]} material={fade("#CFEAF3", 0.1 * k, { rough: 0.05, env: 1 })}><planeGeometry args={[2.46, 0.84]} /></mesh>
    {row("g", s, 0.62, 1.0, 0.2).map(({ i, x, r }) => <mesh key={i} position={[x, 0.98, 0.002]} scale={[0.15 + 0.03 * r, 0.16 + 0.05 * r, 1]} geometry={treeLine()} material={fade("#7FB98A", 0.16 * k, { rough: 1, env: 0 })} />)}
  </group>
);

const Ring: React.FC<{ p: V3; view: View; r: number; on?: number }> = ({ p, view, r, on = 1 }) => {
  const q = screenOf(p, view);
  return on <= 0.01 ? null : <div style={{ position: "absolute", left: q.x - r, top: q.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `10px solid ${GAZE}`, boxSizing: "border-box", opacity: clamp01(on), boxShadow: "0 0 0 4px #FFFFFFB0" }} />;
};

// ================================================================ shots
const HERO_SEAT = seat(-1, 0);
const PER = 1 / 3, JMP = 0.055; // three jumps in one second, as in the laboratory; one jump 55 ms

const Out: Shot3 = ({ t, T }) => {
  const s = t * 3.4;
  const pull = ramp(t, 0.4, 1.0);
  const g = t < 0.12 ? -1 : saw(t - 0.12 - JMP, PER * 1.35, JMP);
  const ghost = t < 0.12;
  const cam = shotAt(t, [{ at: 0, c: [-0.85, 1.28, -0.42], h: 0.62, yaw: 0.1, pitch: 0.03 }, { at: 0.38, dur: 1.05, c: [0.3, 1.0, -1.2], h: 9.4, yaw: 0.34, pitch: 0.1 }, { at: 1.43, dur: 2.0, c: [0.5, 1.0, -1.2], h: 8.7, yaw: 0.27 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, -0.6]} area={lerp(2.2, 6.4, pull > 0.02 ? 1 : 0)} floor={false} bg={SKY} keyDir={[3.2, 6.5, 6.2]}>
        <group position={[0, 0, -2.6]} scale={[1, 1, -1]}><Land s={s} peak="ararat" peakAt={[-21, GY - 0.3, 74]} peakK={0.46} front={60} half={10} /></group>
        <Car s={s} outside back />
        <Person {...HERO_SEAT} look={HERO} eyes={{ yaw: 0.36 * g, ghosts: ghost ? [0.02, 0.36] : [], arrow: ghost ? 1 : 0 }} />
        <Glass s={s} />
        <Many max={16} geo={once("bush", () => merge([blob(0, 0.16, 0, 0.26, 0.2), blob(0.22, 0.12, 0.05, 0.18, 0.15), blob(-0.2, 0.1, 0, 0.17, 0.13)]))} mat={clay("#FFFFFF", { rough: 0.9 })} items={row("b", s, 1.5, 9, 0.9).map(({ i, x, r }) => ({ p: [x, GY, 1.5 + 1.6 * r] as V3, s: 0.8 + 0.6 * r, c: GREENS[((i % 5) + 5) % 5] }))} />
      </Studio>
      <Tag p={[0.6, 2.75, -1.3]} view={cam} dy={-46} on={pop(t, T.gy + 0.25)} bg="#1E5AA8" ink="#fff" line="#FFFFFF" size={56}>Գյումրի</Tag>
    </>
  );
};

// the view from inside, over the shoulder. The landscape runs to the right here (see DIRECTIONS)
const Inside: React.FC<{ t: number; T: Tm; mode: "calm" | "dot" | "whole" }> = ({ t, T, mode }) => {
  const dot = mode === "dot";
  const v = dot ? 7 : 2.3;
  const s = 40 + t * v;
  const P0: V3 = [-0.12, 1.36, 0.02];
  const smear = dot ? ramp(t, T.point + 0.1, 0.9) : 0;
  const cam = mode === "calm" ? shotAt(t, [{ at: 0, c: [-0.25, 1.2, 0], h: 1.75, yaw: Math.PI - 0.12, pitch: 0.03, fov: 56 }, { at: T.look, dur: 4.5, c: [-0.24, 1.24, 0], h: 1.5, yaw: Math.PI + 0.05 }])
    : dot ? shotAt(t, [{ at: 0, c: [-0.34, 1.22, 0], h: 1.7, yaw: Math.PI + 0.05, pitch: 0.03, fov: 56 }, { at: T.dot.start, dur: 6.5, c: [-0.34, 1.27, 0], h: 1.42, yaw: Math.PI - 0.08 }])
    : shotAt(t, [{ at: 0, c: [-0.2, 1.17, 0], h: 1.6, yaw: Math.PI + 0.08, pitch: 0.03, fov: 56 }, { at: T.you, dur: 1.5, c: [-0.15, 1.17, 0], h: 1.46, yaw: Math.PI - 0.04 }]);
  const H = headOf(HERO_SEAT.at, HERO_SEAT.yaw, HERO_SEAT.pose);
  // the tree the gaze is on: before the dot it is caught, followed and let go; on the dot nothing is followed
  const D = 2.3;
  const per = mode === "whole" ? 0.62 : dot ? 0.62 : 2.05;
  const t0 = mode === "calm" ? T.seem - 0.05 : mode === "whole" ? T.you : T.dot.start;
  const n = Math.floor((t - t0) / per);
  const s0 = 40 + (t0 + n * per) * v;
  const i0 = Math.round((s0 + (mode === "calm" ? 2.0 : 2.7)) / D);
  const x = i0 * D + (random(`n${i0}`) - 0.5) * 0.7 - s;
  const tree: V3 = [x, GY + 1.95 * (0.95 + 0.2 * random(`nr${i0}`)), 5.2];
  const lock = dot ? ramp(t, T.hold + 0.1, 0.35) : 0;
  const onGlass = (q: V3): V3 => { const e = eyeAt(H); const k = (0.0 - e[2]) / (q[2] - e[2]); return [e[0] + (q[0] - e[0]) * k, e[1] + (q[1] - e[1]) * k, 0]; };
  const hit = onGlass(tree);
  const target: V3 = [lerp(hit[0], P0[0], lock), lerp(hit[1], P0[1], lock), 0];
  const headTurn = mode === "calm" ? 0.12 * clamp01((t - t0) / per) : 0;
  const pose = seat(-1, 0, { head: { yaw: -0.98 - headTurn } });
  const eye = eyeAt(headOf(pose.at, pose.yaw, pose.pose));
  const started = t > t0 - 0.02;
  const free = clamp01(((dot ? 640 : 760) - screenOf(tree, cam).x) / 80); // the ring goes before it would pass over the head
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.4]} area={3.4} floor={false} bg={SKY} keyDir={[-2.2, 5.5, -5.2]} light={2.2}>
        <Land s={s} smear={smear} half={9} peakAt={[mode === "calm" ? -4 : 2, GY - 0.6, 98]} />
        <Car rack />
        <Person {...pose} look={HERO} eyes={{ ...aim(headOf(pose.at, pose.yaw, pose.pose), target) }} />
        {dot ? <Ball at={P0} r={[0.032, 0.032, 0.014]} mat={clay(GAZE, { emissive: GAZE, glow: 0.5 })} /> : null}
        {started && (dot || mode === "calm") ? <Beam a={eye} b={target} r={0.0085} /> : null}
        {mode === "whole" ? <BrainToy at={[0.06, 0.757, -0.2]} yaw={Math.PI - 0.1} scale={0.5} pose={{ face: { eyes: t > T.dark + 0.1 && t < T.dark + 0.75 ? 0 : 1, smile: 1 }, arms: [[-0.5, 0.25, 0.1], [0.5, -0.1, 0.12]], hop: 0.03 * Math.abs(Math.sin(t * 6)) }} /> : null}
      </Studio>
      {started && mode === "calm" ? <Ring p={tree} view={cam} r={118} on={free * during(t, t0, t0 + per - 0.1, 0.25)} /> : null}
      {dot ? <Ring p={tree} view={cam} r={112} on={free * (1 - lock)} /> : null}
      {dot ? <Ring p={P0} view={cam} r={62 + 8 * Math.sin(t * 5)} on={lock} /> : null}
      {dot ? <Tag p={P0} view={cam} dy={-118} on={pop(t, T.point - 0.05)} bg={GAZE} size={50}>կետ</Tag> : null}
      {mode === "whole" ? <Tag x={540} y={236} on={pop(t, T.you + 0.1)} size={52}>պատկերն ամբողջ է</Tag> : null}
    </>
  );
};
const Calm: Shot3 = (p) => <Inside {...p} mode="calm" />;
const DotOn: Shot3 = (p) => <Inside {...p} mode="dot" />;
const Whole: Shot3 = (p) => <Inside {...p} mode="whole" />;

// close on the eyes: a second lasts a second here
const EyesClose: Shot3 = ({ t, T }) => {
  const s = t * 6;
  const u = t - T.three + (PER - JMP); // a snap starts exactly on «3», and then every third of a second
  const g = saw(u, PER, JMP);
  const since = (((t - T.three) % PER) + PER) % PER;
  const flash = ramp(since, 0, 0.07) * (1 - ramp(since, 0.2, 0.07));
  const cam = shotAt(t, [{ at: 0, c: [-0.85, 1.29, -0.42], h: 0.72, yaw: 0.2, pitch: 0.03 }, { at: T.real - 0.1, dur: 1.2, c: [-0.85, 1.29, -0.42], h: 0.59, yaw: 0.06 }, { at: T.jump + 0.4, dur: 3.2, c: [-0.85, 1.29, -0.42], h: 0.565, yaw: -0.09 }]);
  const n = t < T.three ? 0 : Math.min(3, 1 + Math.floor((t - T.three) / PER));
  const base = t < T.jump - 0.1 ? 0.15 : 1;
  return (
    <>
      <Studio view={cam} at={[-0.9, 1.2, -0.5]} area={1.2} floor={false} bg="#EBD9C2" keyDir={[2.2, 4.5, 6.2]}>
        <Car back />
        <Person {...HERO_SEAT} look={HERO} eyes={{ yaw: 0.38 * g * (t < T.jump - 0.1 ? 0.7 : 1), ghosts: base === 1 && since < 0.13 ? [-0.38, -0.12, 0.14] : [], arrow: base * flash }} />
        <Glass s={s} k={0.4} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sec) * (1 - ramp(t, T.three - 0.15, 0.15))} size={58}>1 վայրկյանում</Tag>
      {[0, 1, 2].map((i) => <Tag key={i} x={330 + 210 * i} y={236} on={pop(t, T.three + i * PER, 16)} bg={GAZE} size={i + 1 === n ? 92 : 78}>{i + 1}</Tag>)}
    </>
  );
};

// ---------------------------------------------------------------- follow: a model landscape before the face, slow motion
const FV = 0.245, FD = 0.36, FZ = 0.98, FY = 0.93, FSC = 0.165;
const FX0 = 0.7;
const followPlan = (T: Tm) => {
  const snaps = [T.pick - 0.05, T.snap + 0.05, T.next + 1.4];
  const J = 0.17;
  const idx = snaps.map((s) => Math.round((FX0 + FV * s) / FD));
  const at = (t: number) => {
    const k = Math.max(0, snaps.filter((s) => t >= s).length - 1);
    const cur = idx[k] * FD - FV * t;
    const prev = k === 0 ? 0.1 - 0.25 * (t - snaps[0]) : idx[k - 1] * FD - FV * t;
    const m = t < snaps[0] ? 0 : ease((t - snaps[k]) / J);
    return { x: lerp(prev, cur, m), i: m > 0.6 || t < snaps[0] ? idx[k] : k ? idx[k - 1] : idx[0], m, k };
  };
  return { snaps, at, J };
};
const SawPanel: React.FC<{ t: number; T: Tm; y: number; on: number }> = ({ t, T, y, on }) => {
  const plan = followPlan(T);
  const a = T.pick - 0.5, b = T.follow.end + 0.05;
  const X = (q: number) => 40 + (720 * (q - a)) / (b - a);
  const Y = (x: number) => 100 - 66 * x;
  const pts: string[] = [];
  for (let q = a; q <= Math.min(t, b); q += 0.03) pts.push(`${X(q).toFixed(1)},${Y(plan.at(q).x).toFixed(1)}`);
  const now = plan.at(Math.min(t, b)).x;
  if (on <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 140, top: y, width: 800, height: 178, opacity: on, transform: `translateY(${(1 - on) * 30}px)`, background: "#FFFFFF", border: "5px solid #2E2933", borderRadius: 30, boxSizing: "border-box", overflow: "hidden" }}>
      <svg width={790} height={168} viewBox="0 4 800 184" preserveAspectRatio="none">
        {[0.8, 0, -0.8].map((q) => <line key={q} x1={26} x2={774} y1={Y(q)} y2={Y(q)} stroke="#E8DFD3" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />)}
        <polyline points={pts.join(" ")} fill="none" stroke={GAZE} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={X(Math.min(t, b))} cy={Y(now)} r={15} fill={GAZE} stroke="#2E2933" strokeWidth={5} />
        <text x={X(T.snap) - 330} y={54} fontFamily={FONT} fontSize={36} fontWeight={850} fill="#2E2933" opacity={ramp(t, T.glide, 0.3)}>սահում է</text>
        <text x={X(T.snap) + 24} y={166} fontFamily={FONT} fontSize={36} fontWeight={850} fill="#2E2933" opacity={ramp(t, T.snap + 0.1, 0.2)}>ցատկ</text>
      </svg>
    </div>
  );
};
const Follow: Shot3 = ({ t, T }) => {
  const plan = followPlan(T);
  const g = plan.at(t);
  const s = FV * t;
  // one move: from behind the shoulder, over the top, to the face
  const cam = shotAt(t, [
    { at: 0, c: [0.16, 1.28, 0.62], h: 1.72, yaw: Math.PI - 0.22, pitch: 0.4, fov: 34 }, { at: T.follow.start, dur: 2.6, c: [0.1, 1.27, 0.66], h: 1.55, yaw: Math.PI - 0.48, pitch: 0.46 },
    { at: T.glide + 0.4, dur: 1.5, c: [0, 1.3, 0.5], h: 1.75, yaw: 1.2, pitch: 0.92 }, { at: T.glide + 1.9, dur: 1.3, c: [0, 1.16, 0.3], h: 1.5, yaw: 0.16, pitch: 0.38 }, { at: T.away, dur: 4.5, c: [0, 1.15, 0.3], h: 1.42, yaw: -0.08, pitch: 0.35 },
  ]);
  const target: V3 = [g.x, FY + 0.33, FZ];
  const turn = 0.36 * Math.atan2(g.x, FZ);
  const pose: ToyPose = { arms: [{ swing: 0.04, bend: 0.25 }, { swing: 0.04, bend: 0.25 }], head: { yaw: turn, pitch: 0.12 }, face: { smile: 0.5, blush: 0.5 } };
  const H = headOf([0, 0, 0], 0, pose);
  const near = (x: number) => clamp01((1.42 - Math.abs(x)) / 0.16);
  const trees = row("d", s, FD, 1.5).map((q) => ({ ...q, k: near(q.x) * FSC * (1 + 0.12 * (q.r - 0.5)) }));
  const seen = t > T.pick - 0.05;
  const front = ramp(t, T.glide + 2.3, 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0.5]} area={1.9} fog={[7, 14]} keyDir={[2.6, 6.2, 3.6]}>
        <Person look={HERO} pose={pose} eyes={aim(H, target)} />
        {/* the window of the carriage */}
        <Plate geo={plate("dioWin", [-0.98, 1.06, 0.98, 2.2, 0.14], [[-0.9, 1.14, 0.9, 2.12, 0.1]], 0.05)} mat={clay("#FBEBD2", { rough: 0.5, coat: 0.3 })} at={[0, 0, 0.44]} />
        <RBox at={[0, 0.88, 1.0]} size={[2.95, 0.1, 0.86]} r={0.045} mat={clay("#E8D8C0", { rough: 0.8 })} />
        <RBox at={[0, 0.915, 1.0]} size={[2.87, 0.05, 0.78]} r={0.024} mat={clay("#A9C56A", { rough: 0.95 })} />
        <Many max={12} geo={once("patch", () => new RoundedBoxGeometry(1, 0.06, 1, 2, 0.028))} mat={clay("#FFFFFF", { rough: 0.9 })} shadow={false} items={row("dp", s, 0.42, 1.3).flatMap(({ i, x }) => [{ p: [x, 0.942, 0.76] as V3, s: [0.3 * near(x), 0.15, 0.16] as V3, c: i % 2 ? "#E2CE79" : "#C7CE77" }])} />
        <Many max={12} geo={trunk()} mat={clay("#8A5F3F", { rough: 0.9 })} items={trees.map((q) => ({ p: [q.x, FY, FZ] as V3, s: q.k }))} />
        <Many max={12} geo={crown()} mat={clay("#FFFFFF", { rough: 0.85, env: 0.4 })} items={trees.map((q) => ({ p: [q.x, FY, FZ] as V3, s: q.k, ry: q.r * 6, c: seen && q.i === g.i ? "#4E9A3C" : "#A9C79B" }))} />
        <Many max={12} geo={once("bush", () => merge([blob(0, 0.16, 0, 0.26, 0.2), blob(0.22, 0.12, 0.05, 0.18, 0.15), blob(-0.2, 0.1, 0, 0.17, 0.13)]))} mat={clay("#B7CC8C", { rough: 0.9 })} items={row("db", s, 0.5, 1.4, 0.2).map(({ x, r }) => ({ p: [x, FY, 1.25 + 0.08 * r] as V3, s: 0.3 * near(x) }))} />
        {seen ? [-1, 1].map((q) => <Beam key={q} a={eyeAt(H, q)} b={target} r={0.007} />) : null}
        <Arrow3 a={[0.62, 0.955, 1.36]} d={[-0.42, 0, 0]} color="#6E9A4E" k={ramp(t, T.glide, 0.6) * (1 - front)} r={0.014} />
      </Studio>
      <Ring p={target} view={cam} r={86} on={seen ? 1 : 0} />
      <Tag x={540} y={236} on={pop(t, T.follow.start + 0.3)} size={48}>դանդաղեցված</Tag>
      <SawPanel t={t} T={T} y={926} on={front} />
    </>
  );
};

// ---------------------------------------------------------------- Helmholtz and his train (1867)
const Steam: React.FC<{ from: V3; t: number; n?: number; k?: number; up?: number }> = ({ from, t, n = 26, k = 1, up = 1.5 }) => (
  <Swarm max={n} mat={clay("#FFFFFF", { rough: 1, env: 0.5, emissive: "#FFFFFF", glow: 0.12 })} shadow={false} pts={Array.from({ length: n }, (_, i) => {
    const a = (t * 0.42 + i / n) % 1;
    return { p: [from[0] - a * 7.5 * k + 0.3 * (random(`sx${i}`) - 0.5), from[1] + (Math.sqrt(a) * up + 0.35 * (random(`sy${i}`) - 0.5) * a * 2) * k, from[2] + 0.6 * a * (random(`sz${i}`) - 0.5) * k] as V3, r: (0.13 + 0.5 * a) * k * (0.7 + 0.5 * random(`sr${i}`)) * clamp01(a * 12) * clamp01((1 - a) * 3) };
  })} />
);
const Loco: React.FC<{ s: number }> = ({ s }) => {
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
const HELM: ToyLook = { top: "#33313B", hair: "#6B5A4E", style: "short", skin: "#F3C6A2", legs: "#4B4A55", shoes: "#2B2830", logo: false };
const Helm: Shot3 = ({ t, T }) => {
  const s = t * 2.6;
  const P0: V3 = [-0.4, 1.36, 0.05];
  const pose = seat(-1, 0, { head: { yaw: -0.86, pitch: 0 }, face: { smile: 0.25 } });
  const H = headOf(pose.at, pose.yaw, pose.pose);
  const cam = shotAt(t, [{ at: 0, c: [-0.8, 1.2, -0.3], h: 1.0, yaw: 0.34, pitch: 0.04 }, { at: T.said - 0.1, dur: 2.2, c: [-0.8, 1.2, -0.3], h: 0.92, yaw: 0.12 }, { at: T.steam - 0.35, dur: 1.4, c: [4.4, 1.15, -1.2], h: 11.4, yaw: 0.3, pitch: 0.09 }, { at: T.steam + 1.05, dur: 2.5, c: [4.7, 1.15, -1.2], h: 10.8, yaw: 0.22 }]);
  const wide = t > T.steam - 0.35;
  const beard = clay("#6B5A4E", { rough: 0.85 });
  return (
    <>
      <Studio view={cam} at={[wide ? 3 : -0.4, 0.6, -0.6]} area={wide ? 8.6 : 1.9} floor={false} bg={SKY} keyDir={[3.2, 6.5, 6.2]}>
        <group position={[0, 0, -2.6]} scale={[1, 1, -1]}><Land s={s} front={60} half={12} poles={false} peak="none" /></group>
        <Car s={s} wood outside back />
        <Loco s={s} />
        <Steam from={[10.2, 2.45, -1.3]} t={t} n={34} k={1.25} />
        <Person {...pose} look={HELM} eyes={{ ...aim(H, P0), iris: "#5E7F9A", open: 0.86 }} onHead={
          <>
            {[-1, 1].map((q) => <Seg key={q} a={[q * 0.016, -0.066, 0.196]} b={[q * 0.072, -0.082, 0.176]} r={0.0165} mat={beard} />)}
            <Tube name="beard" pts={[[-0.186, 0.02, 0.02], [-0.176, -0.07, 0.06], [-0.12, -0.145, 0.11], [0, -0.178, 0.135], [0.12, -0.145, 0.11], [0.176, -0.07, 0.06], [0.186, 0.02, 0.02]]} r={0.036} mat={beard} />
            <Ball at={[0, -0.17, 0.115]} r={[0.105, 0.058, 0.066]} mat={beard} />
          </>
        } onTorso={
          <>
            <Ball at={[0, 0.5, 0.03]} r={[0.082, 0.05, 0.075]} mat={clay("#FFFFFF", { rough: 0.7 })} />
            {[-1, 1].map((q) => <Ball key={q} at={[q * 0.034, 0.47, 0.105]} r={[0.034, 0.021, 0.016]} rot={[0, 0, q * 0.3]} mat={clay("#7B3342")} />)}
          </>
        } />
        <Ball at={P0} r={[0.017, 0.017, 0.008]} mat={clay(GAZE, { emissive: GAZE, glow: 0.5 })} />
        {!wide ? <Beam a={eyeAt(H)} b={P0} r={0.0045} /> : null}
        <Glass s={s} k={0.45} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.helm - 0.1)} size={54}>Հելմհոլց</Tag>
      <Tag x={262} y={1078} on={pop(t, T.said + 0.2)} size={30} line="#A9A0AE" ink="#7D7482">նկարազարդում</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the mirror. Its plane is z 0; the image is the same person mirrored through it
const MIR: R4 = [-0.36, 1.06, 0.98, 2.06, 0.16];
const Bath: React.FC<{ wall?: boolean }> = ({ wall = true }) => (
  <group>
    {wall ? (
      <>
        <Plate geo={plate("bath", [-2.4, -0.1, 3, 3.1, 0.02], [MIR], 0.08)} mat={clay("#BFE0DD", { rough: 0.45, coat: 0.3 })} at={[0, 0, -0.05]} />
        <Plate geo={plate("mirF", [MIR[0] - 0.06, MIR[1] - 0.06, MIR[2] + 0.06, MIR[3] + 0.06, 0.2], [MIR], 0.07)} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} />
        <Many max={64} geo={once("unit", () => new THREE.BoxGeometry(1, 1, 1))} mat={clay("#A4D0CB", { rough: 0.8 })} shadow={false} items={[
          ...Array.from({ length: 15 }, (_, i) => ({ p: [0.3, 0.02 + i * 0.215, 0.004] as V3, s: [5.4, 0.009, 0.003] as V3 })), ...Array.from({ length: 25 }, (_, i) => ({ p: [-2.3 + i * 0.215, 1.5, 0.004] as V3, s: [0.009, 3.2, 0.003] as V3 })),
        ].filter((q) => !(q.p[1] > MIR[1] - 0.03 && q.p[1] < MIR[3] + 0.03 && q.s[0] > 1) && !(q.p[0] > MIR[0] - 0.03 && q.p[0] < MIR[2] + 0.03 && q.s[1] > 1)).concat(
          Array.from({ length: 7 }, (_, i) => ({ p: [-1.37, 1.095 + i * 0.215, 0.004] as V3, s: [1.9, 0.009, 0.003] as V3 })).filter((q) => q.p[1] < MIR[3] + 0.03), Array.from({ length: 6 }, (_, i) => ({ p: [2.0, 1.095 + i * 0.215, 0.004] as V3, s: [1.95, 0.009, 0.003] as V3 })).filter((q) => q.p[1] < MIR[3] + 0.03),
          Array.from({ length: 6 }, (_, i) => ({ p: [-0.15 + i * 0.215, 2.6, 0.004] as V3, s: [0.009, 1.0, 0.003] as V3 })), Array.from({ length: 6 }, (_, i) => ({ p: [-0.15 + i * 0.215, 0.5, 0.004] as V3, s: [0.009, 1.0, 0.003] as V3 })))} />
        <Seg a={[-0.02, 2.26, 0.1]} b={[0.64, 2.26, 0.1]} r={0.035} mat={clay("#FFF6D8", { emissive: "#FFEFB8", glow: 0.7 })} />
        {/* the room behind, in the mirror */}
        <RBox at={[0.3, 1.5, -2.6]} size={[6, 3.4, 0.1]} r={0.02} mat={clay("#F6E3D2", { rough: 0.9 })} />
        <RBox at={[1.35, 1.5, -2.5]} size={[0.8, 1.9, 0.06]} r={0.03} mat={clay("#D9B48A", { rough: 0.6 })} />
        <RBox at={[0.3, 0.98, 0.1]} size={[1.5, 0.045, 0.26]} r={0.02} mat={clay("#FFFFFF", { rough: 0.3, coat: 0.6 })} />
        <Lathe at={[0.86, 1.0, 0.1]} name="mug" pts={[[0, 0], [0.036, 0.002], [0.04, 0.03], [0.042, 0.11], [0.036, 0.11], [0.034, 0.02], [0, 0.015]]} mat={gloss("#EC5A92")} />
        <Seg a={[0.85, 1.03, 0.1]} b={[0.9, 1.2, 0.09]} r={0.007} mat={clay("#5B8DEF")} />
        <Seg a={[0.87, 1.03, 0.11]} b={[0.83, 1.19, 0.12]} r={0.007} mat={clay("#7FB069")} />
      </>
    ) : (
      <>
        <RBox at={[0.3, 1.5, 2.6]} size={[7, 3.6, 0.1]} r={0.02} mat={clay("#F6E3D2", { rough: 0.9 })} />
        <RBox at={[1.3, 1.45, 2.52]} size={[0.8, 2.2, 0.06]} r={0.03} mat={clay("#D9B48A", { rough: 0.6 })} />
        <Seg a={[-0.95, 1.86, 2.46]} b={[-0.35, 1.86, 2.46]} r={0.018} mat={metal()} />
        <RBox at={[-0.65, 1.52, 2.47]} size={[0.44, 0.68, 0.05]} r={0.024} mat={clay("#EC5A92", { rough: 0.95 })} />
      </>
    )}
    <RBox at={[0.3, -0.06, 0.6]} size={[7, 0.1, 5]} r={0.02} mat={clay("#E9DCCB", { rough: 0.6 })} />
  </group>
);
const EyeCard: React.FC<{ x: number; y: number; look?: number; on: number; empty?: boolean }> = ({ x, y, look = 0, on, empty }) => on <= 0.01 ? null : (
  <svg width={230} height={150} viewBox="-115 -75 230 150" style={{ position: "absolute", left: x - 115, top: y - 75, opacity: clamp01(on * 1.5), transform: `scale(${Math.min(1.08, on)})` }}>
    <rect x={-108} y={-68} width={216} height={136} rx={34} fill={empty ? "#FFF7EE" : "#FFFFFF"} stroke="#2E2933" strokeWidth={6} strokeDasharray={empty ? "16 13" : undefined} />
    {empty ? <text x={0} y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={82} fill="#2E2933">?</text> : (
      <>
        <path d="M -82 0 Q 0 -66 82 0 Q 0 66 -82 0 Z" fill="#FFFFFF" stroke="#2E2933" strokeWidth={6} strokeLinejoin="round" />
        <circle cx={look * 34} cy={0} r={27} fill={BLUE} stroke="#1B2A44" strokeWidth={5} /><circle cx={look * 34} cy={0} r={12} fill="#14111A" /><circle cx={look * 34 + 9} cy={-9} r={5} fill="#FFFFFF" />
      </>
    )}
  </svg>
);
const MZ = 0.6;
const Mirror: Shot3 = ({ t, T }) => {
  // which of the two eyes is looked at. The change takes no time in the mirror: an eye is seen here or there, never on the way
  const flips = [T.left - 0.05, T.right - 0.05, T.cant, T.cant + 0.8, T.cant + 1.6, T.cant + 2.3];
  const n = flips.filter((f) => t >= f).length;
  const side = n === 0 ? 0 : n % 2 ? -1 : 1; // -1: the left eye (x < 0), also in the mirror
  const cam = shotAt(t, [{ at: 0, c: [0.06, 1.42, 0], h: 1.9, yaw: 0.72, pitch: 0.06 }, { at: T.mirror.start, dur: 3.2, c: [0.1, 1.5, 0], h: 1.45, yaw: 0.6 }, { at: T.left - 0.6, dur: 1.4, c: [0.26, 1.57, -0.35], h: 0.98, yaw: 0.46, pitch: 0.03 }, { at: T.cant - 0.1, dur: 3, c: [0.27, 1.53, -0.35], h: 0.98, yaw: 0.4 }]);
  const wonder = t < T.stand;
  const pose: ToyPose = { arms: [{ swing: 0.05, bend: 0.3 }, wonder ? { to: [0.12, 1.36, 0.3], pole: [1, -0.6, 0] } : { swing: 0.05, bend: 0.3 }], head: { yaw: -0.16, roll: wonder ? 0.1 * Math.sin(t * 2.2) : 0 }, face: { smile: n > 2 ? -0.3 : 0.35, worry: n > 2 ? 0.5 : 0 } };
  const at: V3 = [0, 0, MZ];
  const H = headOf(at, Math.PI, pose);
  const flip = (p: V3): V3 => [p[0], p[1], -p[2]];
  const tgt: V3 = side === 0 ? [0, 1.6, 0] : flip(eyeAt(H, -side, 0.06)); // the person's own +x is the world's -x here
  const you = <Person at={at} yaw={Math.PI} look={HERO} pose={pose} eyes={{ yaw: -side * 0.36 + (side === 0 ? 0.1 : 0.06), pitch: 0 }} />;
  return (
    <>
      <Studio view={cam} at={[0.2, 1.2, 0]} area={2.4} floor={false} bg="#F6E3D2" keyDir={[2.4, 4.6, 5]}>
        <Bath />
        {you}
        <group scale={[1, 1, -1]}>{you}</group>
        {side ? <Beam a={eyeAt(H)} b={tgt} r={0.0055} /> : null}
      </Studio>
      {side && t < T.cant ? <Tag p={tgt} view={cam} dy={-150} dx={side < 0 ? -60 : 60} on={pop(t, side < 0 ? T.left : T.right)} bg={GAZE} size={50}>{side < 0 ? "ձախ" : "աջ"}</Tag> : null}
      <EyeCard x={275} y={1022} look={-1} on={pop(t, T.cant)} />
      <EyeCard x={540} y={1022} on={pop(t, T.cant + 0.4)} empty />
      <EyeCard x={805} y={1022} look={1} on={pop(t, T.cant + 0.15)} />
    </>
  );
};
const Beside: Shot3 = ({ t, T }) => {
  // the friend's view: the same eyes, and the way from one side to the other is plain to see
  const u = t - T.beside - 0.25;
  const k = Math.cos(Math.PI * clamp01(((u % 1.0) + 1.0) % 1.0 / 0.42));
  const g = Math.floor(u) % 2 ? k : -k;
  const cam = shotAt(t, [{ at: 0, c: [0.24, 1.5, 0.5], h: 1.3, yaw: Math.PI + 0.34, pitch: 0.04 }, { at: T.beside - 0.1, dur: 1.6, c: [0.2, 1.52, 0.5], h: 1.12, yaw: Math.PI + 0.12 }]);
  const pose: ToyPose = { arms: [{ swing: 0.05, bend: 0.3 }, { swing: 0.05, bend: 0.3 }], head: { yaw: 0, pitch: 0.02 }, face: { smile: 0.2 } };
  const H = headOf([0, 0, MZ], Math.PI, pose);
  const fAt: V3 = [0.66, 0, 0.32];
  const fYaw = Math.atan2(-0.66, MZ - 0.32) + 0.12;
  const fp: ToyPose = { arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.1, 1.36, 0.36], pole: [1, -0.7, 0] }], head: { yaw: -0.1 }, face: { smile: 1, open: t > T.sees - 0.2 ? 0.55 : 0, brow: 0.5 } };
  const F = headOf(fAt, fYaw, fp);
  const moving = Math.abs(g) < 0.98;
  return (
    <>
      <Studio view={cam} at={[0.2, 1.2, 0.5]} area={2.2} floor={false} bg="#F6E3D2" keyDir={[-1.4, 4.4, -5]}>
        <Bath wall={false} />
        <Person at={[0, 0, MZ]} yaw={Math.PI} look={HERO} pose={pose} eyes={{ yaw: 0.42 * g, ghosts: moving ? [-0.42, 0, 0.42].filter((q) => Math.abs(q - 0.42 * g) > 0.15) : [] }} />
        <Person at={fAt} yaw={fYaw} look={FRIEND} pose={fp} eyes={{ ...aim(F, eyeAt(H)), iris: BROWN }} />
        <Beam a={eyeAt(F)} b={eyeAt(H, 0.3, 0.05)} r={0.006} k={ramp(t, T.beside + 0.1, 0.3)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sees - 0.15)} bg={GAZE} size={56}>տեսնում է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- inside the head: two round windows are the eyes, the brain has a dimmer
const HOLE = { x: 0.8, y: 1.62, r: 0.62 };
const headWall = () => once("headWall", () => {
  const s = new THREE.Shape();
  rr(s, [-3.4, -0.2, 3.4, 5.6, 0.1]);
  for (const q of [-1, 1]) { const p = new THREE.Path(); p.absarc(q * HOLE.x, HOLE.y, HOLE.r, 0, Math.PI * 2, true); s.holes.push(p); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 40 }).translate(0, 0, 0);
});
const InHead: Shot3 = ({ t, T }) => {
  // camera at -z, looking out to +z like the head itself: +x is on the left
  const jumps = [T.hop + 0.05, T.weak + 0.25, T.sight + 0.75];
  const J = 0.34;
  const done = jumps.reduce((a, j) => a + ease((t - j) / J), 0);
  const dim = Math.max(...jumps.map((j) => ramp(t, j - 0.12, 0.12) * (1 - ramp(t, j + J, 0.16))));
  const last = Math.max(T.dim.start, ...jumps.filter((j) => t >= j + J));
  const slip = 0.05 * (t - last);
  const D = 0.8;
  const s = done * D * 2;
  const hop = jumps.some((j) => t >= j && t < j + J);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 3.0, yaw: Math.PI - 0.16, pitch: 0.06, fov: 34 }, { at: T.dim.start, dur: 4.3, c: [0, 1.22, 0], h: 2.55, yaw: Math.PI + 0.1, pitch: 0.05 }]);
  const ang = lerp(0.9, -0.9, dim); // the knob: up to the right = full
  const C: V3 = [-0.7, 0.68, -0.66];
  const lookK = hop ? 1 : 0;
  // the mascot turns to the knob, its hand on the rim
  const hand: V3 = [0.55 + 0.15 * Math.cos(ang + 0.6), 0.14 + 0.15 * Math.sin(ang + 0.6), 0.1];
  return (
    <>
      <Studio view={cam} at={[0, 1, -0.3]} area={2.7} floor={false} bg="#EFA3AE" keyDir={[-1.6, 5, -5.4]} light={2.6 - 1.1 * Math.round(dim * 10) / 10} ambient={1 - 0.35 * Math.round(dim * 10) / 10}>
        <mesh geometry={headWall()} material={clay("#F7B9BF", { rough: 0.7 })} receiveShadow castShadow />
        {[-1, 1].map((q) => <mesh key={q} position={[q * HOLE.x, HOLE.y, -0.04]} material={gloss("#FFFFFF", { rough: 0.2 })} castShadow><torusGeometry args={[HOLE.r + 0.005, 0.06, 18, 72]} /></mesh>)}
        <RBox at={[0, -0.1, -1.2]} size={[6, 0.2, 3.2]} r={0.08} mat={clay("#E58C9A", { rough: 0.8 })} />
        {/* what the eyes see: the followed tree stands still in the middle; in a jump everything whips past */}
        <group position={[0, 0, 0.55]}>
          <primitive object={sky()} position={[0, -4, 60]} />
          <mesh geometry={mount("aragats")} material={mountMat()} position={[-1 + 6 * (t - last) * 0.12 - (hop ? 2 : 0), -1.2, 42]} scale={0.62} />
          <mesh position={[0, 0.72, 10]} material={clay("#B7C878", { rough: 1 })}><boxGeometry args={[60, 0.1, 20]} /></mesh>
          <Many max={24} geo={trunk()} mat={clay("#8A5F3F", { rough: 0.9 })} items={row("h", s - slip * 0, D, 4).map(({ x }) => ({ p: [x + slip, 0.76, 0.5] as V3, s: 0.42 }))} />
          <Many max={24} geo={crown()} mat={clay("#FFFFFF", { rough: 0.85, env: 0.4 })} items={row("h", s, D, 4).map(({ i, x, r }) => ({ p: [x + slip, 0.76, 0.5] as V3, s: [0.42 * (hop ? 1.9 : 1), 0.42, 0.42] as V3, ry: hop ? 0 : r * 6, c: GREENS[((i % 5) + 5) % 5] }))} />
        </group>
        {dim > 0.02 ? [-1, 1].map((q) => <mesh key={q} position={[q * HOLE.x, HOLE.y, 0.02]} rotation={[0, Math.PI, 0]} material={fade("#231C36", 0.72 * dim, { rough: 1, env: 0 })}><circleGeometry args={[HOLE.r + 0.03, 56]} /></mesh>) : null}
        {/* the dimmer */}
        <RBox at={[C[0], 0.3, C[2] + 0.1]} size={[0.52, 0.6, 0.3]} r={0.07} mat={clay("#FFF7EE", { rough: 0.5, coat: 0.3 })} />
        <RBox at={[C[0], C[1], C[2] + 0.1]} size={[0.6, 0.56, 0.16]} r={0.07} mat={clay("#FFF7EE", { rough: 0.5, coat: 0.3 })} />
        <group position={[C[0], C[1], C[2]]} rotation={[0, Math.PI, 0]}>
          {Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 - (0.9 + (i / 8) * -1.8) * 1.3; const lit = (0.9 - (i / 8) * 1.8) <= ang + 0.03; return <Ball key={i} at={[Math.cos(Math.PI - a) * 0.235, Math.sin(a) * 0.235, 0.03]} r={0.018} mat={clay(lit ? "#FFD43B" : "#CFC4CC", lit ? { emissive: "#FFD43B", glow: 0.6 } : {})} shadow={false} />; })}
          <group rotation={[0, 0, -ang * 1.3]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]} material={gloss("#3B3642")} castShadow><cylinderGeometry args={[0.16, 0.175, 0.1, 44]} /></mesh>
            <RBox at={[0, 0.09, 0.115]} size={[0.034, 0.11, 0.02]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.3 })} />
          </group>
        </group>
        <BrainToy at={[0.02, 0, -0.75]} yaw={Math.PI} scale={1.0} pose={{ arms: [[-0.52, 0.02 + 0.05 * Math.sin(t * 3), 0.14], hand], roll: -0.06 * dim, face: { look: [lookK ? 1 : 0.3 * Math.sin(t * 1.4), lookK ? 0.4 : 0.6], smile: dim > 0.5 ? 0.1 : 0.8, brow: dim * 0.8, eyes: 1 } }} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dim.start + 0.15) * (1 - ramp(t, T.weak - 0.1, 0.2))} size={50}>գլխիդ մեջ</Tag>
      <Tag x={540} y={236} on={t > T.weak ? Math.min(1, dim * 4) : 0} bg="#FFD43B" size={50}>տեսողությունը՝ թույլ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the laboratory: how strong must the stripes be? 1 to 10
const Lab: Shot3 = ({ t, T }) => {
  const one = ramp(t, T.lines - 0.05, 0.35);
  const ten = ramp(t, T.ten - 0.15, 0.75);
  const val = one + 9 * ten; // in units of the contrast needed by a resting eye
  const U = 0.128;
  const c = 0.034 * val;
  const grey = (q: number) => { const v = Math.round(clamp01(0.62 + q) * 100) / 100; const h = Math.round(v * 255).toString(16).padStart(2, "0"); return `#${h}${h}${h}`; };
  const flat = (hex: string) => once(`flat${hex}`, () => new THREE.MeshBasicMaterial({ color: hex, toneMapped: false }));
  const cam = shotAt(t, [{ at: 0, c: [0.5, 1.02, 0], h: 2.5, yaw: -0.66, pitch: 0.1 }, { at: T.trial - 0.1, dur: 5.4, c: [0.56, 1.06, 0], h: 2.28, yaw: -0.5, pitch: 0.07 }]);
  const jumpK = Math.floor(Math.max(0, t - T.trial) / 0.8) % 2; // never negative: at one frame before the trial it picked a dot that does not exist
  const X = 0.62; // the screen, facing -x
  const pose: ToyPose = { hip: -0.33, lean: 0.12, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.14, 0.92, 0.42], pole: [-1, -0.4, -0.3] }, { to: [0.14, 0.92, 0.42], pole: [1, -0.4, -0.3] }], head: { yaw: -0.12 }, face: { smile: t > T.noticed - 0.1 ? 1 : 0, open: t > T.noticed - 0.1 ? 0.35 : 0 } };
  const at: V3 = [-0.42, 0, 0];
  const H = headOf(at, Math.PI / 2, pose);
  const dots: V3[] = [[X - 0.03, 1.27, -0.33], [X - 0.03, 1.27, 0.33]];
  return (
    <>
      <Studio view={cam} at={[0.3, 0.9, 0]} area={2.6} fog={[8, 16]} keyDir={[-2.6, 6, 5]}>
        <RBox at={[0.42, 0.84, 0]} size={[1.0, 0.05, 1.5]} r={0.02} mat={clay("#E9DCCB", { rough: 0.5 })} />
        {[[-0.02, -0.66], [-0.02, 0.66], [0.86, -0.66], [0.86, 0.66]].map(([x, z], i) => <Seg key={i} a={[x, 0.02, z]} b={[x, 0.82, z]} r={0.024} mat={metal()} />)}
        <RBox at={[X + 0.04, 1.27, 0]} size={[0.06, 0.66, 0.98]} r={0.028} mat={clay("#3B3642", { rough: 0.4 })} />
        <RBox at={[X + 0.09, 0.95, 0]} size={[0.05, 0.24, 0.12]} r={0.02} mat={clay("#3B3642")} />
        <mesh position={[X + 0.007, 1.27, 0]} rotation={[0, -Math.PI / 2, 0]} material={flat(grey(0))}><planeGeometry args={[0.9, 0.58]} /></mesh>
        {/* the stripes on the screen, their contrast to scale with the columns */}
        {one > 0.05 ? Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[X + 0.004, 1.27, -0.21 + i * 0.06]} rotation={[0, -Math.PI / 2, 0]} material={flat(grey(i % 2 ? c : -c))}><planeGeometry args={[0.06, 0.44]} /></mesh>) : null}
        {dots.map((d, i) => <Ball key={i} at={d} r={[0.008, 0.022, 0.022]} mat={clay(i === jumpK ? GAZE : "#FFFFFF", i === jumpK ? { emissive: GAZE, glow: 0.5 } : {})} shadow={false} />)}
        <Beam a={eyeAt(H)} b={dots[jumpK]} r={0.0065} />
        <Person at={at} yaw={Math.PI / 2} look={{ top: "#8A6FC2", hair: "#2C2430", style: "bun", logo: false }} pose={pose} eyes={{ ...aim(H, dots[jumpK]), iris: BROWN }} />
        <RBox at={[-0.44, 0.38, 0]} size={[0.44, 0.1, 0.44]} r={0.045} mat={clay("#5B8DEF", { rough: 0.7 })} />
        <Seg a={[-0.44, 0.04, 0]} b={[-0.44, 0.34, 0]} r={0.035} mat={metal()} />
        <mesh position={[-0.44, 0.025, 0]} material={metal()}><cylinderGeometry args={[0.24, 0.26, 0.04, 36]} /></mesh>
        {/* the two columns */}
        <RBox at={[1.3, (U * one) / 2, 0.42]} size={[0.3, Math.max(0.01, U * one), 0.3]} r={0.03} mat={gloss("#7DB7D9")} />
        <RBox at={[1.68, (U * Math.max(0.02, val > 1 ? val : one)) / 2, 0.42]} size={[0.3, Math.max(0.01, U * (val > 1 ? val : one)), 0.3]} r={0.03} mat={gloss(GAZE)} />
        {/* the researcher with a clipboard */}
        <Toy at={[-0.1, 0, -1.25]} yaw={0.6} look={{ top: "#FFFFFF", hair: "#8D8D95", style: "short", legs: "#4B4A55", logo: false }} pose={{ arms: [{ to: [-0.08, 1.12, 0.3], pole: [-1, -1, 0] }, { to: [0.1, 1.16 + 0.02 * Math.sin(t * 9), 0.31], pole: [1, -1, 0] }], head: { pitch: 0.16, yaw: 0.2 }, face: { eyes: 1, look: [0.4, -0.7], smile: 0.4 } }}>
          <group position={[0.02, 1.13, 0.35]} rotation={[-0.75, 0, 0]}><RBox at={[0, 0, 0]} size={[0.26, 0.34, 0.016]} r={0.008} mat={clay(INKY.wood)} /><RBox at={[0, -0.01, 0.011]} size={[0.225, 0.29, 0.006]} r={0.003} mat={clay("#FFFFFF")} /></group>
        </Toy>
      </Studio>
      <Tag p={[1.3, U * one, 0.42]} view={cam} dy={-48} on={pop(t, T.lines + 0.1)} size={46}>1</Tag>
      <Tag p={[1.68, U * Math.max(one, val), 0.42]} view={cam} dy={-50} on={pop(t, T.ten)} bg={GAZE} size={56}>10</Tag>
      <Tag x={320} y={236} on={pop(t, T.lines + 0.1)} bg="#7DB7D9" size={42}>աչքը հանգիստ է</Tag>
      <Tag x={765} y={236} on={pop(t, T.ten - 0.1)} bg={GAZE} size={42}>ցատկի պահին</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the stripes (limits: FACTS.md, HARD05): 3 soft pairs across, one way, 0.9 widths a second
const STR = { light: [246, 233, 214], dark: [118, 163, 160], pairs: 3, speed: 0.9 };
const strAt = (u: number) => { const k = 0.5 + 0.5 * Math.cos(u * Math.PI * 2); const e = ease(k); return STR.light.map((a, i) => Math.round(lerp(STR.dark[i], a, e))); };
const RISE = 0.6; // s: fade-in and run-up
// how far they have run, in frame widths, to the left: 0.25 a second on the phone, then evenly faster to 0.9 within RISE
const strShift = (t: number, T: Tm) => {
  const u = Math.max(0, t - T.stripes), more = STR.speed - 0.25;
  return 0.25 * (t - T.phone) + (u < RISE ? (more * u * u) / (2 * RISE) : more * (u - RISE / 2));
};
const strTex = () => once("strTex", () => {
  const n = 128, d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const [r, g, b] = strAt(i / n); d.set([r, g, b, 255], i * 4); }
  const x = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat);
  x.colorSpace = THREE.SRGBColorSpace; x.wrapS = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearFilter; x.needsUpdate = true;
  return x;
});
// a surface with the same moving stripes. `dir` 1: they run toward the plane's own -x
const StripeMat = (key: string, pairs: number, off: number) => {
  const m = once(`strMat${key}`, () => { const x = strTex().clone(); x.needsUpdate = true; x.repeat.set(pairs, 1); return new THREE.MeshBasicMaterial({ map: x, toneMapped: false, side: THREE.DoubleSide }); });
  (m.map as THREE.Texture).offset.x = ((off % 1) + 1) % 1;
  return m;
};
const Stripes: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const on = ramp(t, T.stripes, RISE);
  const out = ramp(t, T.babies.start - 0.62, 0.58);
  if (t < T.stripes || t > T.babies.start) return null;
  const per = 1080 / STR.pairs;
  const stops = Array.from({ length: 25 }, (_, i) => { const [r, g, b] = strAt(i / 24); return `rgb(${r},${g},${b}) ${((i / 24) * per).toFixed(1)}px`; }).join(", ");
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: on, backgroundImage: `linear-gradient(90deg, ${stops})`, backgroundSize: `${per}px 100%`, backgroundPosition: `${-((strShift(t, T) * 1080) % per)}px 0px` }} />
      <div style={{ position: "absolute", inset: 0, opacity: out, background: "#FFF7EE" }} />
    </>
  );
};
const PHONE = { w: 0.15, h: 0.31 };
const PhoneShot: Shot3 = ({ t, T }) => {
  const pov = t >= T.ask - 0.1;
  const up = ramp(t, T.phone - 0.15, 0.6);
  // the hero stands on the left and faces +x, the friend on the right and faces -x. The stripes run to +z: to the friend's own left... and to the left on this screen
  const hAt: V3 = [-0.45, 0, 0], fAt: V3 = [0.5, 0, 0];
  const pc: V3 = [0.03, lerp(1.12, 1.385, up), lerp(-0.06, 0, up)];
  const hp: ToyPose = { arms: [{ swing: 0.05, bend: 0.35 }, { to: [0.045, pc[1] - 0.09, 0.375], pole: [1, -0.9, -0.2] }], lean: 0.04, head: { pitch: 0.02 }, face: { smile: 0.8 } };
  const fp: ToyPose = { arms: [{ swing: 0.04, bend: 0.25 }, { swing: 0.04, bend: 0.25 }], head: { pitch: 0.06 }, face: { smile: 0.5 } };
  const H = headOf(hAt, Math.PI / 2, hp), F = headOf(fAt, -Math.PI / 2, fp);
  const g = saw(t - T.phone, 0.8, 0.09);
  const cam = pov
    ? shotAt(t, [{ at: 0, c: [0.0, 1.49, 0], h: 0.7, yaw: Math.PI / 2, pitch: 0.02, fov: 40 }, { at: T.lines2 - 0.35, dur: T.stripes + 0.25 - (T.lines2 - 0.35), c: [0.045, 1.385, 0], h: 0.105, yaw: Math.PI / 2, pitch: 0 }])
    : shotAt(t, [{ at: 0, c: [0.02, 1.3, 0], h: 1.55, yaw: -0.12, pitch: 0.05 }, { at: T.friend.start, dur: 2.2, c: [0.03, 1.36, 0], h: 1.4, yaw: 0.02 }, { at: T.phone - 0.1, dur: 1.7, c: [0.26, 1.54, 0], h: 0.8, yaw: -0.98, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={1.8} fog={[7, 14]} keyDir={pov ? [5, 5.5, 2.6] : [-1.6, 6, 5]}>
        <Person at={hAt} yaw={Math.PI / 2} look={HERO} pose={hp} eyes={pov ? aim(H, [1.2, 1.55, 0]) : aim(H, eyeAt(F))} />
        {pov ? null : <Person at={fAt} yaw={-Math.PI / 2} look={FRIEND} pose={fp} eyes={{ yaw: up > 0.9 ? -0.34 * g : aim(F, eyeAt(H)).yaw, pitch: up > 0.9 ? -0.14 : 0, iris: BROWN }} />}
        <group position={pc}>
          <RBox at={[0, 0, 0]} size={[0.018, PHONE.h, PHONE.w]} r={0.008} mat={clay("#2B2830", { rough: 0.3, coat: 0.7 })} />
          <mesh position={[0.0105, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={StripeMat("ph", STR.pairs, STR.pairs * strShift(t, T))}><planeGeometry args={[PHONE.w - 0.012, PHONE.h - 0.014]} /></mesh>
          <Ball at={[-0.011, PHONE.h / 2 - 0.035, 0.045]} r={[0.006, 0.014, 0.014]} mat={gloss("#5B5766")} />
        </group>
        {!pov ? <Beam a={eyeAt(H)} b={eyeAt(F, 0, 0.05)} r={0.0065} k={ramp(t, T.test - 0.05, 0.4)} /> : null}
      </Studio>
      <Stripes t={t} T={T} />
    </>
  );
};

// ---------------------------------------------------------------- the ward
const babyAt = (az: number, el: number, lift = 0): V3 => [Math.sin(az) * Math.cos(el) * (0.226 + lift), Math.sin(el) * (0.206 + lift), Math.cos(az) * Math.cos(el) * (0.2 + lift)];
// a round head, simple dark eyes with a highlight; `look` -1..1 slides them along the face
const Baby: React.FC<{ look?: number; up?: number; mouth?: number; smile?: number }> = ({ look = 0, up = 0, mouth = 0, smile = 0.4 }) => {
  const skin = clay("#FCD6C0", { rough: 0.55 });
  const hair = clay("#B98A5E", { rough: 0.7 });
  const ink = gloss("#2B2530", { rough: 0.15 });
  return (
    <group>
      <Ball at={[0, 0, 0]} r={[0.226, 0.206, 0.2]} mat={skin} />
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.222, -0.015, 0]} r={[0.03, 0.042, 0.032]} mat={skin} />)}
      {[-1, 1].map((q) => <Ball key={`c${q}`} at={babyAt(q * 0.62, -0.36, -0.038)} r={[0.07, 0.058, 0.05]} mat={clay("#FBC1B3", { rough: 0.6 })} />)}
      <Ball at={babyAt(0, -0.16, 0.002)} r={[0.0165, 0.0135, 0.014]} mat={skin} />
      {[-1, 1].map((q) => {
        const az = q * 0.42 + 0.2 * look, el = 0.06 + 0.16 * up;
        const p = babyAt(az, el, 0.001);
        return (
          <group key={`e${q}`}>
            <Ball at={p} r={[0.034, 0.041, 0.014]} rot={[-el, az, 0]} mat={ink} shadow={false} />
            <Ball at={babyAt(az + 0.05, el + 0.085, 0.014)} r={0.0115} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
            <Ball at={babyAt(az - 0.055, el - 0.07, 0.013)} r={0.0055} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />
            <Seg a={babyAt(q * 0.3, 0.42, 0.003)} b={babyAt(q * 0.5, 0.44, 0.003)} r={0.0055} mat={hair} shadow={false} />
          </group>
        );
      })}
      {mouth > 0.05 ? <Ball at={babyAt(0, -0.42, 0.0)} r={[0.016 + 0.01 * mouth, 0.006 + 0.022 * mouth, 0.01]} mat={gloss("#A83B4B")} shadow={false} />
        : <Tube name={`bm${Math.round(smile * 4)}`} pts={[[-0.034, 0.012 * smile, 0], [0, -0.012 * smile, 0.004], [0.034, 0.012 * smile, 0]].map(([x, y, z]) => { const c = babyAt(0, -0.42, 0.002); return [c[0] + x, c[1] + y, c[2] + z] as V3; })} r={0.0062} mat={clay("#B4525E")} shadow={false} />}
      {/* a hint of hair: one curl and a little down */}
      <Tube name="babycurl" pts={[[-0.05, 0.185, 0.06], [0.0, 0.225, 0.075], [0.045, 0.215, 0.085], [0.04, 0.18, 0.105], [0.008, 0.183, 0.112], [0.012, 0.2, 0.105]]} r={0.011} mat={hair} />
      <mesh geometry={once("babydown", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.75))} material={hair} scale={[0.23, 0.21, 0.204]} rotation={[-0.3, 0, 0]} />
    </group>
  );
};
type BabyP = React.ComponentProps<typeof Baby>;
const BABY = { at: [0, 1.03, -0.22] as V3, tilt: -0.92, k: 0.9 };
const Cot: React.FC<BabyP> = (p) => (
  <group>
    <RBox at={[0, 0.72, 0.06]} size={[0.74, 0.22, 1.12]} r={0.09} mat={clay("#FFFFFF", { rough: 0.45, coat: 0.3 })} />
    <RBox at={[0, 0.82, 0.06]} size={[0.62, 0.1, 1.0]} r={0.045} mat={clay("#DCEFF3", { rough: 0.9 })} />
    <RBox at={[0, 0.88, -0.24]} size={[0.5, 0.1, 0.34]} r={0.05} rot={[0.25, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} />
    {[-0.3, 0.3].map((x) => [-0.42, 0.52].map((z) => <Seg key={`${x}${z}`} a={[x, 0.06, z]} b={[x, 0.66, z]} r={0.02} mat={metal()} />))}
    {[-0.3, 0.3].map((x) => [-0.42, 0.52].map((z) => <Ball key={`w${x}${z}`} at={[x, 0.045, z]} r={0.045} mat={clay("#3B3642")} />))}
    <group position={BABY.at} rotation={[BABY.tilt, 0, 0]} scale={BABY.k}><Baby {...p} /></group>
    <Ball at={[0, 0.915, 0.06]} r={[0.17, 0.1, 0.19]} mat={clay("#FFE7BE", { rough: 0.95 })} />
    <Ball at={[0, 0.9, 0.34]} r={[0.16, 0.115, 0.3]} mat={clay("#F6C6D0", { rough: 0.95 })} />
    <RBox at={[0, 0.875, 0.37]} size={[0.58, 0.1, 0.62]} r={0.05} mat={clay("#F6C6D0", { rough: 0.95 })} />
    <RBox at={[0, 0.905, 0.1]} size={[0.59, 0.075, 0.12]} r={0.035} mat={clay("#FFFFFF", { rough: 0.95 })} />
  </group>
);
const Ward: Shot3 = ({ t, T }) => {
  const u = t - T.babies.start;
  const g = saw(u, 0.95, 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, -0.15], h: 1.9, yaw: -0.3, pitch: 0.2 }, { at: T.babies.start, dur: 1.4, c: [0, 1.2, -0.12], h: 1.55, yaw: -0.14, pitch: 0.24 }, { at: T.babies.start + 1.4, dur: 1.9, c: [0.0, 1.08, -0.1], h: 0.86, yaw: 0.06, pitch: 0.36 }]);
  const y = 1.4, z = -0.18;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={1.9} floor={false} bg="#DCEBE6" keyDir={[2.6, 5.6, 5]}>
        <RBox at={[0, 1.6, -2.4]} size={[9, 4.2, 0.1]} r={0.02} mat={clay("#E9F3EE", { rough: 0.9 })} />
        <RBox at={[0, 0.5, -2.34]} size={[9, 1.1, 0.06]} r={0.02} mat={clay("#A9CFC4", { rough: 0.6, coat: 0.2 })} />
        <RBox at={[0, -0.06, 0]} size={[9, 0.1, 6]} r={0.02} mat={clay("#E3D8C8", { rough: 0.5, coat: 0.3 })} />
        <RBox at={[-1.35, 2.0, -2.3]} size={[0.9, 1.0, 0.06]} r={0.03} mat={gloss("#CFEAF3", { env: 1.1 })} />
        <Cot look={g} up={0.8} mouth={0.3} />
        {/* the doctor holds a band; its stripes run to -x, the way the baby's eyes glide */}
        <Toy at={[0, 0, -0.86]} look={{ top: "#FFFFFF", hair: "#8D8D95", style: "short", legs: "#4B4A55", logo: false }} pose={{ lean: 0.16, arms: [{ to: [-0.42, y - 0.02, 0.44], pole: [-1, -0.7, 0] }, { to: [0.42, y - 0.02, 0.44], pole: [1, -0.7, 0] }], head: { pitch: 0.3 }, face: { eyes: 1, look: [0, -0.9], smile: 0.8 } }}
          onHead={<><mesh rotation={[Math.PI / 2 - 0.2, 0, 0]} position={[0, 0.1, 0]} material={clay("#3B3642")}><torusGeometry args={[0.198, 0.011, 10, 48]} /></mesh><mesh position={[0, 0.15, 0.2]} rotation={[Math.PI / 2 - 0.25, 0, 0]} material={metal("#DDE3EA", { rough: 0.12 })} castShadow><cylinderGeometry args={[0.055, 0.055, 0.014, 36]} /></mesh></>}
          onTorso={<Lathe at={[0, -0.36, 0]} name="coat" pts={[[0.2, 0], [0.19, 0.16], [0.172, 0.34], [0.166, 0.42]]} scale={[1, 1, 0.8]} mat={clay("#FFFFFF", { rough: 0.8, side: THREE.DoubleSide })} />}>
        </Toy>
        <mesh position={[0, y, z + 0.0]} rotation={[0.62, 0, 0]} material={StripeMat("band", 4, 4 * 0.42 * u)} castShadow><planeGeometry args={[0.98, 0.2]} /></mesh>
      </Studio>
      <Tag x={262} y={1078} on={pop(t, T.babies.start + 0.3)} size={30} line="#A9A0AE" ink="#7D7482">նկարազարդում</Tag>
    </>
  );
};
const NO = new Set(Array.from({ length: 100 }, (_, i) => i).sort((a, b) => random(`q${a}`) - random(`q${b}`)).slice(0, 7));
const Hundred: Shot3 = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.2, 0], h: 3.4, yaw: -0.3, pitch: 0.72 }, { at: T.hund - 0.2, dur: 1.5, c: [0, 0.15, 0.2], h: 8.3, yaw: -0.12, pitch: 1.0 }, { at: T.hund + 1.3, dur: 4.5, c: [0, 0.15, 0.22], h: 7.9, yaw: 0.07, pitch: 1.1 }]);
  let lit = 0;
  const cots = Array.from({ length: 100 }, (_, i) => {
    const cx = i % 10, cz = Math.floor(i / 10);
    const x = (cx - 4.5) * 0.72, z = (cz - 4.5) * 0.82;
    const yes = !NO.has(i);
    const k = ramp(t, T.n93 - 0.15 + 0.055 * (cx + cz), 0.25);
    if (yes && k > 0.5) lit += 1;
    return { i, x, z, yes, k };
  });
  const g = saw(t - T.show, 0.8, 0.09);
  const tint = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(k * 6) / 6).getHexString()}`;
  const white = clay("#FFFFFF", { rough: 0.6 });
  const band = during(t, T.show - 0.25, T.react + 0.2, 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0]} area={5.4} floor={false} bg="#DCEBE6" keyDir={[3.4, 8, 4.6]}>
        <RBox at={[0, -0.06, 0]} size={[40, 0.1, 40]} r={0.02} mat={clay("#CFE0DA", { rough: 0.7 })} />
        <Many max={100} geo={once("cotB", () => new RoundedBoxGeometry(0.54, 0.2, 0.68, 3, 0.07).translate(0, 0.22, 0))} mat={white} items={cots.map((c) => ({ p: [c.x, 0, c.z] as V3, c: c.yes ? tint("#FFFFFF", "#FF8A00", c.k) : tint("#FFFFFF", "#4E4A56", c.k) }))} />
        <Many max={100} geo={once("cotM", () => new RoundedBoxGeometry(0.45, 0.08, 0.59, 3, 0.035).translate(0, 0.315, 0))} mat={white} items={cots.map((c) => ({ p: [c.x, 0, c.z] as V3, c: c.yes ? tint("#EAF6F8", "#FFD56B", c.k) : tint("#EAF6F8", "#6E6976", c.k) }))} />
        <Many max={100} geo={once("cotS", () => blob(0, 0.37, 0.08, 0.13, 0.09, 0.2))} mat={white} items={cots.map((c) => ({ p: [c.x, 0, c.z] as V3, c: c.yes ? tint("#FFE7BE", "#FFF6DC", c.k) : tint("#FFE7BE", "#5D5865", c.k) }))} />
        <Many max={100} geo={once("cotH", () => blob(0, 0.43, -0.16, 0.115, 0.105, 0.11))} mat={white} items={cots.map((c) => ({ p: [c.x, 0, c.z] as V3, c: c.yes ? "#FBD3BC" : tint("#FBD3BC", "#8F8791", c.k) }))} />
        <Many max={100} geo={once("cotC", () => new THREE.SphereGeometry(0.121, 18, 10, 0, Math.PI * 2, 0, 1.25).rotateX(-1.15).translate(0, 0.43, -0.165))} mat={white} items={cots.map((c) => ({ p: [c.x, 0, c.z] as V3, c: c.yes ? ["#BFE0E6", "#F6C6D0", "#CFE3B4"][c.i % 3] : tint(["#BFE0E6", "#F6C6D0", "#CFE3B4"][c.i % 3], "#5D5865", c.k) }))} />
        {/* eyes: white balls with dark irises that glide and jump; those of the seven stay still */}
        <Swarm max={200} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} pts={cots.flatMap((c) => [-1, 1].map((q) => ({ p: [c.x + q * 0.044, 0.505, c.z - 0.105] as V3, r: 0.034 })))} />
        <Swarm max={200} mat={gloss("#2B2530")} shadow={false} pts={cots.flatMap((c) => [-1, 1].map((q) => ({ p: [c.x + q * 0.044 + (c.yes ? 0.016 * g : 0), 0.527, c.z - 0.092] as V3, r: 0.0185 })))} />
        {/* the moving stripes shown to them all: soft bars that pass to -x */}
        {band > 0.02 ? row("ba", (t - T.show) * 1.5, 1.6, 5).map(({ i, x }) => <mesh key={i} position={[x, 0.95, 0]} material={fade("#5F918E", 0.24 * band, { rough: 1, env: 0 })}><boxGeometry args={[0.62, 0.02, 8.1]} /></mesh>) : null}
      </Studio>
      <Tag x={lit > 0 ? 350 : 540} y={236} on={pop(t, T.hund)} size={54}>100 նորածին</Tag>
      <Tag x={765} y={236} on={pop(t, T.n93 - 0.1) * (lit > 0 ? 1 : 0)} bg={GAZE} size={70}>{lit}</Tag>
      <Tag x={540} y={1070} on={pop(t, T.hund + 0.7) * (1 - ramp(t, T.n93 - 0.2, 0.2))} size={40}>1,5 ժամից 5 օրական</Tag>
    </>
  );
};
const BabySays: Shot3 = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.06, -0.1], h: 0.98, yaw: -0.2, pitch: 0.52 }, { at: T.talk - 0.1, dur: 3.2, c: [0.02, 1.06, -0.1], h: 0.82, yaw: 0.06, pitch: 0.6 }]);
  const babble = during(t, T.talk, T.but, 0.12) * Math.abs(Math.sin(t * 15));
  const g = t < T.see - 0.1 ? saw(t, 0.85, 0.09) : 0;
  const m = new THREE.Matrix4().makeTranslation(...BABY.at).multiply(new THREE.Matrix4().makeRotationX(BABY.tilt)).multiply(new THREE.Matrix4().makeScale(BABY.k, BABY.k, BABY.k));
  const e = screenOf(v3(new THREE.Vector3(...babyAt(0.42, 0.2)).applyMatrix4(m)), cam), mo = screenOf(v3(new THREE.Vector3(0, -0.09, 0.19).applyMatrix4(m)), cam);
  const on = pop(t, T.see - 0.45);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={1.5} floor={false} bg="#DCEBE6" keyDir={[2.6, 5.6, 5]}>
        <RBox at={[0, -0.06, 0]} size={[9, 0.1, 6]} r={0.02} mat={clay("#E3D8C8", { rough: 0.5, coat: 0.3 })} />
        <Cot look={g} up={t < T.see - 0.1 ? 0.5 : -0.1} mouth={babble} smile={1} />
      </Studio>
      {t < T.but + 0.2 ? <Tag x={mo.x + 215} y={mo.y + 60} on={pop(t, T.talk + 0.05) * (1 - ramp(t, T.but - 0.05, 0.2))} size={64}>...</Tag> : null}
      {on > 0.01 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${Math.min(on, 1.06)})`, transformOrigin: `${e.x + 40}px ${e.y - 30}px`, opacity: clamp01(on * 2) }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={`M 640 440 L ${e.x + 30} ${e.y - 46} L 800 440 Z`} fill={GAZE} stroke="#2E2933" strokeWidth={6} strokeLinejoin="round" /></svg>
          <div style={{ position: "absolute", left: 470, top: 318, width: 470, height: 134, borderRadius: 66, background: GAZE, border: "6px solid #2E2933", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 66, color: "#2E2933" }}>տեսնում եմ</div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d="M 655 436 L 790 436 L 786 452 L 660 452 Z" fill={GAZE} /></svg>
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- closing: face to face
const Two: Shot3 = ({ t, T }) => {
  const s = t * 3;
  // both lean over the table. First the hero looks at the friend's jumping eyes; then the hero looks out and the friend sees the hero's
  const a = ramp(t, T.opp - 0.35, 0.5) * (1 - ramp(t, T.yours - 0.3, 0.4));
  const b = ramp(t, T.he - 0.75, 0.45);
  const near = (side: -1 | 1, k: number, face: Face) => {
    const q = seat(side, k, { lean: 0.2, face, head: { yaw: side * lerp(1.0, 0.66, k), pitch: -0.1 } });
    return { ...q, at: [side * 0.56, 0, -0.6] as V3 };
  };
  const h = near(-1, a, { smile: 0.4 + 0.6 * a, brow: 0.8 * a }), f = near(1, b, { smile: 0.4 + 0.6 * b, brow: 0.8 * b, open: t > T.willSee - 0.1 ? 0.3 : 0 });
  const H = headOf(h.at, h.yaw, h.pose), F = headOf(f.at, f.yaw, f.pose);
  const P = 0.72, J = 0.075; // slow enough to be followed on a phone: a glide of 0.65 s, then the snap
  const gh = saw(t - T.yours, P, J), gf = saw(t - T.close.start - 0.2, P, J);
  const mix = (k: number, q: { yaw: number; pitch: number }, g: number) => ({ yaw: k > 0.5 ? q.yaw : 0.42 * g, pitch: k > 0.5 ? q.pitch : 0.02 });
  const cam = shotAt(t, [{ at: 0, c: [0, 1.27, -0.5], h: 1.22, yaw: 0.16, pitch: 0.03 }, { at: T.close.start, dur: 2.7, c: [0.02, 1.28, -0.5], h: 1.12, yaw: -0.07 }, { at: T.yours - 0.2, dur: 1.5, c: [0.02, 1.28, -0.5], h: 1.1, yaw: 0.06 }, { at: T.he + 0.1, dur: 1.3, c: [0, 1.16, -0.2], h: 2.55, yaw: 0.12, pitch: 0.05 }]);
  return (
    <Studio view={cam} at={[0, 0.9, -0.5]} area={2.2} floor={false} bg={SKY} keyDir={[1.6, 4.6, 6.8]}>
      <Car s={s} outside back seats={false} />
      {[-1, 1].map((q) => <RBox key={q} at={[q * 1.02, 0.86, -0.72]} size={[0.16, 1.0, 1.1]} r={0.07} mat={clay("#44699A", { rough: 0.9 })} />)}
      {[-1, 1].map((q) => <RBox key={q} at={[q * 0.99, 1.24, -0.72]} size={[0.14, 0.2, 0.6]} r={0.06} mat={clay("#F6EFE3", { rough: 0.9 })} />)}
      <Person {...h} look={HERO} eyes={mix(a, aim(H, eyeAt(F)), gh)} />
      <Person {...f} look={FRIEND} eyes={{ ...mix(b, aim(F, eyeAt(H)), gf), iris: BROWN }} />
      {a > 0.6 ? <Beam a={eyeAt(H)} b={eyeAt(F, -0.6, 0.055)} r={0.0065} k={ramp(t, T.opEyes - 0.55, 0.3)} /> : null}
      {b > 0.6 ? <Beam a={eyeAt(F)} b={eyeAt(H, 0.6, 0.055)} r={0.0065} k={ramp(t, T.he - 0.4, 0.3)} /> : null}
    </Studio>
  );
};

// ================================================================ the plan
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.5;
  const plan: [number, Shot3][] = [[-1, Out], [T.seem - 0.65, Calm], [T.real - 0.12, EyesClose], [T.follow.start - 0.05, Follow], [T.dot.start - 0.05, DotOn], [T.said - 0.1, Helm], [T.mirror.start - 0.05, Mirror], [T.beside - 0.1, Beside], [T.dim.start - 0.05, InHead],
    [T.trial - 0.1, Lab], [T.you - 0.1, Whole], [T.friend.start - 0.05, PhoneShot], [T.ask - 0.1, PhoneShot], [T.babies.start, Ward], [T.hund - 0.15, Hundred], [T.talk - 0.15, BabySays], [T.close.start - 0.05, Two], [end + 0.25, Out]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const loop = shot === plan.length - 1;
  return (
    <>
      <Sh t={loop ? 0 : t} T={T} />
      {t >= T.stripes && t < T.babies.start - 0.01 ? null : <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />}
      {t < T.seem - 0.5 ? <Title text="Աչքերդ ցատկում են,|բայց դու չգիտես" on={1 - ramp(t, T.look + 0.3, 0.35)} size={70} /> : null}
      {t > T.yours - 0.1 ? <Title text="Քո ցատկերը չես տեսնի,|իսկ նա կտեսնի" on={ramp(t, T.yours, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {loop ? <Title text="Աչքերդ ցատկում են,|բայց դու չգիտես" on={ramp(t, end + 0.3, 0.4)} size={70} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 0.45, name: "whoosh" }, { t: T.three, name: "pluck1" }, { t: T.three + PER, name: "pluck2" }, { t: T.three + 2 * PER, name: "pluck3" }, { t: T.pick, name: "pop" }, { t: T.snap + 0.05, name: "swish" }, { t: T.point, name: "pop" }, { t: T.steam - 0.35, name: "whoosh" },
    { t: T.left, name: "tick" }, { t: T.right, name: "tick" }, { t: T.sees, name: "ding" }, { t: T.hop + 0.05, name: "click" }, { t: T.ten + 0.4, name: "thud" }, { t: T.react, name: "chime" }, { t: T.see - 0.4, name: "pop" }, { t: T.willSee, name: "ding" },
  ];
};
export const TRAIN_EYES: StudioDef = { id: "TrainEyes", short: "train_eyes", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], bare: (S) => { const T = times(S); return [[T.stripes, T.babies.start]]; } };
