// The 3D studio of the three.js Shorts since 2026-12-22 (Aik: "dont be lazy on animations ... do some nice 3d stuff",
// DECISIONS #77): soft clay figures under studio light on the channel's cream paper, full frame. What the first three
// Shorts (kit3.tsx) lacked: real shadows, an environment for the materials, a jointed character, sets.
//
//   <Studio cam={...}> ... </Studio>   the full-frame canvas: camera (shifted so the picture sits above the captions),
//                                      key / fill / rim light with soft shadows, room reflections, a paper floor that only
//                                      shows shadows (floor={false} when a scene brings its own floor)
//   <Toy ... />                        a person: IK arms and legs, lean, head turn, face, hair, clothes, the channel's logo
//   walk(...)                          foot targets, hip bob and arm swing of a walk cycle at a phase
//   Seg, RBox, Ball, Lathe, Tube, Arrow3, clay(), gloss(), glass()   shapes and materials (cached: a frame builds none)
//   screenOf(p, view)                  where a 3D point lands on the page, for HTML labels (Tag)
//
// Everything is a pure function of the frame (no useFrame, no clocks), as in kit3.
// Units: metres. Y up. A person faces +z (the camera) at yaw 0 and +x at yaw PI/2.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { FONT } from "../theme";
import { PAPER, clamp01 } from "./kit3";
import { Creases, LOOK } from "./look";
import type { V3 } from "./kit3";
import { isEnglish, trNode } from "../lang";

export const W = 1080;
export const H = 1920;
// the picture's optical centre on the page: the camera looks at a point that lands here, not on the frame's middle
export let PIC_CY = 740;
// cover pictures (the `cover` prop of StudioShort) put it lower, where the platforms' grids look; nothing else may call setCover
export const COVER = { on: false }; // on: no titles and no labels that are fixed to the page
export const setCover = (cy: number) => { PIC_CY = cy; COVER.on = true; };
// full-height picture (the `full` prop of StudioShort, DECISIONS #87): the centre lower and everything `zoom` times larger
let PIC_ZOOM = 1;
export const setFull = (cy: number, zoom: number) => { PIC_CY = cy; PIC_ZOOM = zoom; };

export const INKY = { ...PAPER, floor: "#F6E9D9", steel: "#B9C0C9", dark: "#3B3642", wood: "#D9B48A", red: "#D7263D", sky: "#CFE8F3" };

// ---------------------------------------------------------------- caches: geometry and materials are made once
const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};
type MatOpts = { rough?: number; metal?: number; env?: number; opacity?: number; emissive?: string; glow?: number; side?: THREE.Side; coat?: number };
export const clay = (color: string, o: MatOpts = {}): THREE.MeshPhysicalMaterial =>
  once(`m|${color}|${JSON.stringify(o)}`, () => {
    const op = o.opacity ?? 1;
    return new THREE.MeshPhysicalMaterial({
      color, roughness: o.rough ?? 0.62, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 0.55, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.25,
      transparent: op < 1, opacity: op, depthWrite: op >= 1, emissive: o.emissive ?? "#000000", emissiveIntensity: o.glow ?? 0, side: o.side ?? THREE.FrontSide,
    });
  });
// opacity in steps of 1/40, so a fade reuses materials
export const fade = (color: string, a: number, o: MatOpts = {}) => clay(color, { ...o, opacity: Math.round(clamp01(a) * 40) / 40 });
export const gloss = (color: string, o: MatOpts = {}) => clay(color, { rough: 0.28, coat: 0.7, env: 0.9, ...o });
export const metal = (color = INKY.steel, o: MatOpts = {}) => clay(color, { rough: 0.32, metal: 0.75, env: 1.1, ...o });

const boxGeo = (w: number, h: number, d: number, r: number) => once(`b|${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)));
const capGeo = (r: number, len: number) => once(`c|${r}|${len.toFixed(4)}`, () => new THREE.CapsuleGeometry(r, len, 10, 24));
const coneGeo = (r1: number, r2: number, len: number) => once(`k|${r1}|${r2}|${len.toFixed(4)}`, () => new THREE.CylinderGeometry(r2, r1, len, 28));
const ballGeo = () => once("s", () => new THREE.SphereGeometry(1, 40, 28));
const latheGeo = (key: string, pts: [number, number][], seg = 56) =>
  once(`l|${key}`, () => {
    const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.LatheGeometry(c.getPoints(48).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), seg);
  });

// ---------------------------------------------------------------- shapes
type P3 = V3 | THREE.Vector3;
export const vec = (p: P3) => (p instanceof THREE.Vector3 ? p.clone() : new THREE.Vector3(...p));
const UP = new THREE.Vector3(0, 1, 0);
type MeshP = { mat: THREE.Material; shadow?: boolean };

export const Ball: React.FC<{ at: P3; r: number | V3; rot?: V3 } & MeshP> = ({ at, r, rot, mat, shadow = true }) => (
  <mesh position={vec(at)} scale={typeof r === "number" ? [r, r, r] : r} rotation={rot} geometry={ballGeo()} material={mat} castShadow={shadow} receiveShadow />
);
export const RBox: React.FC<{ at: P3; size: V3; r?: number; rot?: V3 } & MeshP> = ({ at, size, r = 0.03, rot, mat, shadow = true }) => (
  <mesh position={vec(at)} rotation={rot} geometry={boxGeo(size[0], size[1], size[2], r)} material={mat} castShadow={shadow} receiveShadow />
);
// a capsule (r2: a tapered limb with ball ends) from a to b
export const Seg: React.FC<{ a: P3; b: P3; r: number; r2?: number } & MeshP> = ({ a, b, r, r2, mat, shadow = true }) => {
  const va = vec(a);
  const vb = vec(b);
  const len = va.distanceTo(vb);
  if (len < 1e-5) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(UP, vb.clone().sub(va).normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  if (r2 === undefined || r2 === r) return <mesh position={mid} quaternion={q} geometry={capGeo(r, len)} material={mat} castShadow={shadow} receiveShadow />;
  return (
    <group>
      <mesh position={mid} quaternion={q} geometry={coneGeo(r, r2, len)} material={mat} castShadow={shadow} receiveShadow />
      <Ball at={va} r={r} mat={mat} shadow={shadow} />
      <Ball at={vb} r={r2} mat={mat} shadow={shadow} />
    </group>
  );
};
export const Lathe: React.FC<{ at: P3; name: string; pts: [number, number][]; scale?: V3; rot?: V3 } & MeshP> = ({ at, name, pts, scale, rot, mat, shadow = true }) => (
  <mesh position={vec(at)} scale={scale ?? [1, 1, 1]} rotation={rot} geometry={latheGeo(name, pts)} material={mat} castShadow={shadow} receiveShadow />
);
// a tube through points; `to` (0-1) draws only its first part. key names the curve; its shape must not change under one key
export const Tube: React.FC<{ name: string; pts: P3[]; r: number; to?: number; from?: number } & MeshP> = ({ name, pts, r, to = 1, from = 0, mat, shadow = true }) => {
  const N = 160;
  const R = 14;
  const base = once(`t|${name}|${r}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(vec)), N, r, R, false));
  const n0 = Math.round(clamp01(from) * N) * R * 6;
  const n1 = Math.round(clamp01(to) * N) * R * 6;
  // a geometry of its own that shares the buffers, so two tubes (or two frames) never fight over one draw range
  const g = useMemo(() => {
    const x = new THREE.BufferGeometry();
    x.index = base.index;
    x.attributes = base.attributes;
    return x;
  }, [base]);
  g.setDrawRange(n0, Math.max(0, n1 - n0));
  return n1 <= n0 ? null : <mesh geometry={g} material={mat} castShadow={shadow} receiveShadow />;
};
// a puffy clay relief: a closed smooth outline (x, y) pushed out by `depth` with rounded edges, its back at z = at[2]
export const Puff: React.FC<{ name: string; pts: [number, number][]; at?: V3; depth?: number; bevel?: number; smooth?: boolean } & MeshP> = ({ name, pts, at = [0, 0, 0], depth = 0.1, bevel = 0.05, smooth = true, mat, shadow = true }) => {
  const g = once(`p|${name}|${depth}|${bevel}`, () => {
    const v = pts.map(([x, y]) => new THREE.Vector2(x, y));
    const line = smooth ? new THREE.CatmullRomCurve3(v.map((q) => new THREE.Vector3(q.x, q.y, 0)), true, "centripetal").getPoints(180).map((q) => new THREE.Vector2(q.x, q.y)) : v;
    return new THREE.ExtrudeGeometry(new THREE.Shape(line), { depth, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 1 }).translate(0, 0, bevel);
  });
  return <mesh position={at} geometry={g} material={mat} castShadow={shadow} receiveShadow />;
};
// a small simple head for crowds (6 meshes)
export const MiniHead: React.FC<{ at: V3; r?: number; color?: string; hair?: string; mood?: "ok" | "ouch" | "happy"; glow?: number; look?: number; tip?: number; nose?: boolean }> = ({ at, nose, r = 0.2, color = PAPER.skin, hair = "#4A3428", mood = "ok", glow = 0, look = 0, tip = 0 }) => {
  const g = Math.round(glow * 10) / 10;
  const ink = gloss("#2B2530");
  return (
    <group position={at} scale={r} rotation={[tip, look, 0]}>
      <Ball at={[0, 0, 0]} r={[1, 1.04, 0.96]} mat={clay(color, { rough: 0.55, emissive: g > 0 ? "#E3203F" : "#000000", glow: g * 0.7 })} />
      <mesh geometry={once("mcap", () => new THREE.SphereGeometry(1.07, 28, 16, 0, Math.PI * 2, 0, 1.35))} material={clay(hair, { rough: 0.8 })} rotation={[-0.72, 0, 0]} castShadow />
      {[-1, 1].map((s) => mood === "ouch" ? <Seg key={s} a={[s * 0.24, 0.1, 0.93]} b={[s * 0.5, 0.16, 0.84]} r={0.045} mat={ink} shadow={false} /> : <Ball key={s} at={[s * 0.35, 0.12, 0.88]} r={[0.1, 0.14, 0.06]} mat={ink} shadow={false} />)}
      {nose ? <Ball at={[0, -0.08, 0.98]} r={[0.13, 0.15, 0.14]} mat={clay(color, { rough: 0.5 })} shadow={false} /> : null}
      {mood === "ok" ? <Seg a={[-0.16, -0.36, 0.88]} b={[0.16, -0.36, 0.88]} r={0.035} mat={ink} shadow={false} /> : <mesh position={[0, -0.38, 0.86]} rotation={[0.35, 0, 0]} scale={5} geometry={mouthGeo(mood === "happy" ? 1 : -1)} material={ink} />}
    </group>
  );
};
export const curveAt = (pts: P3[], k: number) => new THREE.CatmullRomCurve3(pts.map(vec)).getPoint(clamp01(k));
// a force arrow from a along d (its length is the force), grown by k
export const Arrow3: React.FC<{ a: P3; d: P3; color: string; k?: number; r?: number }> = ({ a, d, color, k = 1, r = 0.028 }) => {
  const dir = vec(d);
  const L = dir.length() * clamp01(k);
  if (L < 0.02) return null;
  dir.normalize();
  const head = Math.min(r * 4.2, L * 0.6);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
  const m = clay(color, { rough: 0.4, emissive: color, glow: 0.25 });
  const p = vec(a);
  return (
    <group position={p} quaternion={q}>
      <mesh position={[0, (L - head) / 2, 0]} scale={[1, L - head, 1]} geometry={coneGeo(r, r, 1)} material={m} castShadow />
      <mesh position={[0, L - head / 2, 0]} scale={[1, head, 1]} geometry={once(`ah|${r}`, () => new THREE.ConeGeometry(r * 2.5, 1, 32))} material={m} castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- the canvas
export type View = { pos: V3; look: V3; fov: number };
const applyView = (c: THREE.PerspectiveCamera, v: View) => {
  c.fov = v.fov;
  c.aspect = W / H;
  c.near = 0.05;
  c.far = 200;
  c.zoom = PIC_ZOOM;
  c.position.set(...v.pos);
  c.lookAt(...v.look);
  c.setViewOffset(W, H, 0, H / 2 - PIC_CY, W, H); // the looked-at point lands on y PIC_CY
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
};
const Cam: React.FC<{ v: View }> = ({ v }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => applyView(camera, v));
  return null;
};
export const screenOf = (p: P3, v: View) => {
  const c = new THREE.PerspectiveCamera();
  applyView(c, v);
  const q = vec(p).project(c);
  return { x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H, behind: q.z > 1 };
};
// Camera moves as shots: the point `c` lands in the middle of the picture area and `h` metres fill its 800 px (so things inside h x h
// stay in x 140-940, y 340-1140); yaw / pitch turn the camera round c. Each key starts at `at` and arrives `dur` s later (default: a cut).
export type Shot = { at: number; dur?: number; c: V3; h: number; yaw?: number; pitch?: number; fov?: number };
export const shotAt = (t: number, keys: Shot[]): View => {
  let k = { c: keys[0].c, h: keys[0].h, yaw: keys[0].yaw ?? 0, pitch: keys[0].pitch ?? 0.08, fov: keys[0].fov ?? 28 };
  for (const n of keys.slice(1)) {
    if (t < n.at) break;
    const x = clamp01((t - n.at) / Math.max(0.001, n.dur ?? 0.001));
    const e = x * x * (3 - 2 * x);
    const m = (a: number, b: number) => a + (b - a) * e;
    k = { c: [m(k.c[0], n.c[0]), m(k.c[1], n.c[1]), m(k.c[2], n.c[2])], h: m(k.h, n.h), yaw: m(k.yaw, n.yaw ?? k.yaw), pitch: m(k.pitch, n.pitch ?? k.pitch), fov: m(k.fov, n.fov ?? k.fov) };
  }
  const d = (k.h * (H / 800)) / (2 * Math.tan((k.fov * Math.PI) / 360));
  return { look: k.c, fov: k.fov, pos: [k.c[0] + d * Math.sin(k.yaw) * Math.cos(k.pitch), k.c[1] + d * Math.sin(k.pitch), k.c[2] + d * Math.cos(k.yaw) * Math.cos(k.pitch)] };
};
export const Env: React.FC<{ k: number }> = ({ k }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const g = new THREE.PMREMGenerator(gl);
    const t = g.fromScene(new RoomEnvironment(), 0.04).texture;
    g.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = tex;
    scene.environmentIntensity = k;
  });
  return null;
};
// key light with soft shadows; `at` is the point it follows (the middle of the action), `area` the half-width it covers
export const Key: React.FC<{ at: V3; area: number; k: number; dir: V3; color?: string; shade?: number }> = ({ at, area, k, dir, color = "#fff4e6", shade = 0.62 }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  target.updateMatrixWorld();
  return (
    <>
      <primitive object={target} />
      <directionalLight
        key={area} target={target} position={[at[0] + dir[0], at[1] + dir[1], at[2] + dir[2]]} intensity={k} color={color} castShadow
        shadow-mapSize={[2048, 2048]} shadow-radius={4} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-intensity={shade}
        shadow-camera-left={-area} shadow-camera-right={area} shadow-camera-top={area} shadow-camera-bottom={-area} shadow-camera-near={0.5} shadow-camera-far={40}
      />
    </>
  );
};
export type StudioProps = { view: View; children: React.ReactNode; at?: V3; area?: number; floor?: boolean; floorY?: number; light?: number; ambient?: number; keyDir?: V3; bg?: string; keyColor?: string; shade?: number; fog?: [number, number]; fogColor?: string; creases?: number };
export const Studio: React.FC<StudioProps> = ({ view, children, at = [0, 0.8, 0], area = 3.2, floor = true, floorY = 0, light = 2.6, ambient = 1, keyDir = [3.2, 6.5, 4.6], bg, keyColor, shade, fog, fogColor, creases = 1 }) => {
  const amb = LOOK >= 2 ? ambient * 0.9 : ambient, sh = shade ?? (LOOK >= 2 ? 0.78 : 0.62);
  const ready = useLogo();
  const dist = vec(view.pos).distanceTo(vec(view.look)); // fog starts fog[0] m behind the point the camera looks at
  return !ready ? null : (
  <ThreeCanvas
    width={W} height={H} style={{ position: "absolute", inset: 0 }} shadows={{ enabled: true, type: THREE.PCFShadowMap }}
    gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0 }} camera={{ fov: view.fov, near: 0.05, far: 200 }}
  >
    <Cam v={view} />
    <Env k={0.5 * amb} />
    {LOOK >= 2 && creases > 0 ? <Creases k={creases} /> : null}
    {bg ? <color attach="background" args={[bg]} /> : null}
    {fog ? <fog attach="fog" args={[fogColor ?? bg ?? PAPER.bg, dist + fog[0], dist + fog[1]]} /> : null}
    <hemisphereLight args={["#ffffff", "#f0dcc4", 1.15 * amb]} />
    <Key at={at} area={area} k={light} dir={keyDir} color={keyColor} shade={sh} />
    <directionalLight position={[-5, 3.5, -4]} intensity={0.9 * amb} color="#dff1ff" />
    {floor ? (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[at[0], floorY, at[2]]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial color="#5b4636" opacity={0.42} />
      </mesh>
    ) : null}
    {children}
  </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- labels on the page
export const Tag: React.FC<{ p?: P3; view?: View; x?: number; y?: number; on: number; children: React.ReactNode; bg?: string; ink?: string; size?: number; dy?: number; dx?: number; line?: string }> = ({
  p, view, x, y, on, children, bg = "#FFFFFF", ink = PAPER.ink, size = 38, dy = 0, dx = 0, line,
}) => {
  if (on <= 0.01 || (COVER.on && !p)) return null;
  const s = p && view ? screenOf(p, view) : { x: x ?? W / 2, y: y ?? 600 };
  return (
    <div style={{ position: "absolute", left: s.x + dx, top: s.y + dy, transform: `translate(-50%,-50%) scale(${Math.min(on, 1.12)})`, opacity: clamp01(on * 2), fontFamily: FONT, fontSize: size, fontWeight: 850, color: ink,
      background: bg, border: `5px solid ${line ?? PAPER.ink}`, borderRadius: size * 0.6, padding: `${size * 0.2}px ${size * 0.55}px`, whiteSpace: "nowrap", lineHeight: 1.2 }}>{trNode(children)}</div>
  );
};

// ---------------------------------------------------------------- the person
export type Face = { eyes?: number; look?: [number, number]; brow?: number; worry?: number; smile?: number; open?: number; blush?: number; sweat?: number };
export type Arm = { to: P3; pole?: V3 } | { swing?: number; out?: number; bend?: number };
export type Foot = { p: V3; pitch?: number };
export type ToyLook = { skin?: string; top?: string; legs?: string; shoes?: string; hair?: string; style?: "curly" | "short" | "bob" | "bun" | "bald"; logo?: boolean; tee?: boolean; sleeve?: string; ghost?: number; only?: "legs" };
export type ToyPose = {
  hip?: number; lean?: number; side?: number; twist?: number; feet?: [Foot, Foot]; arms?: [Arm, Arm];
  head?: { yaw?: number; pitch?: number; roll?: number }; face?: Face;
};
export const TOY = { hip: 0.842, thigh: 0.4, shin: 0.4, upper: 0.255, fore: 0.235, sh: 0.45, shW: 0.185, neck: 0.55, headR: 0.2, ankle: 0.075 };

const ik = (a: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
  const d = target.clone().sub(a);
  const L = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + 0.01), (l1 + l2) * 0.9995);
  const dir = d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (p.lengthSq() < 1e-8) p.set(0, 0, 1);
  p.normalize();
  return { mid: a.clone().add(dir.clone().multiplyScalar(x)).add(p.multiplyScalar(h)), end: a.clone().add(dir.multiplyScalar(L)) };
};

// the shirt logo: loaded once; Studio waits for it, so the first drawn frame already has it
let logoTex: THREE.Texture | null = null, paintingTex: THREE.Texture | null = null, teeTex: THREE.Texture | null = null; // teeTex: the same logo, larger, for `look.tee` (a white shirt with sleeves in the colour of `top`)
const logoLoad = () =>
  once("logoload", () => new Promise<void>((ok, bad) => {
    let left = 3;
    const get = (f: string) => { const x = new THREE.TextureLoader().load(staticFile(f), () => { if (--left === 0) ok(); }, undefined, () => bad(new Error(`public/${f} could not be loaded`))); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
    logoTex = get("brand/shirt.png"); teeTex = get("brand/shirt_tee.png"); paintingTex = get("brand/painting.jpg");
  }));
let logoDone = false;
export const useLogo = () => {
  // Every shot has a canvas of its own, so this runs again at every cut. The picture may be taken only after the canvas is in the page: `continueRender` in an effect of the render that
  // has `ready`, never beside `setReady` (until 2026-12-24 it was: pictures without any 3D after a jump, and the first frame after a cut of a film could be empty).
  const [ready, setReady] = useState(logoDone);
  const [handle] = useState(() => (logoDone ? null : delayRender("shirt logo")));
  useEffect(() => { if (!ready) logoLoad().then(() => { logoDone = true; setReady(true); }).catch((e) => cancelRender(e)); }, [ready]);
  useEffect(() => { if (ready && handle !== null) continueRender(handle); }, [ready, handle]);
  return ready;
};
const logoMat = () => once("logo", () => new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.8 }));
export const paintingMat = () => once("painting", () => new THREE.MeshPhysicalMaterial({ map: paintingTex, roughness: 0.55, envMapIntensity: 0.4 })); // for `Painting` in props3.tsx
const teeMat = () => once("logotee", () => new THREE.MeshStandardMaterial({ map: teeTex, transparent: true, roughness: 0.8 }));

const TORSO: [number, number][] = [[0, -0.05], [0.12, -0.045], [0.158, 0.0], [0.165, 0.1], [0.168, 0.24], [0.182, 0.36], [0.172, 0.44], [0.12, 0.505], [0.066, 0.53], [0, 0.535]];
// a point on the head: azimuth (0 = front, + = the person's left), elevation, lift over the skin
const onHead = (az: number, el: number, lift = 0): V3 => {
  const r = TOY.headR + lift;
  return [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 1.05, Math.cos(az) * Math.cos(el) * r];
};
const CURLS: [number, number, number][] = [
  [0, 1.0, 0.085], [0.55, 0.95, 0.085], [-0.55, 0.95, 0.085], [1.1, 0.75, 0.088], [-1.1, 0.75, 0.088], [1.6, 0.35, 0.082], [-1.6, 0.35, 0.082], [2.1, 0.5, 0.1], [-2.1, 0.5, 0.1], [2.7, 0.35, 0.11],
  [-2.7, 0.35, 0.11], [3.14, 0.7, 0.12], [2.2, -0.1, 0.085], [-2.2, -0.1, 0.085], [2.75, -0.2, 0.09], [-2.75, -0.2, 0.09], [3.14, -0.05, 0.1], [0, 1.45, 0.11], [2.4, 1.0, 0.11], [-2.4, 1.0, 0.11],
];
const mouthGeo = (smile: number) =>
  once(`mouth|${smile.toFixed(1)}`, () => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.052, smile * 0.014, 0), new THREE.Vector3(0, -smile * 0.034, 0.008), new THREE.Vector3(0.052, smile * 0.014, 0));
    return new THREE.TubeGeometry(c, 20, 0.0085, 8, false);
  });

export const HeadMesh: React.FC<{ look: ToyLook; f: Face }> = ({ look, f }) => {
  const skin = clay(look.skin ?? PAPER.skin, { rough: 0.55 });
  const hair = clay(look.hair ?? "#4A3428", { rough: 0.75 });
  const ink = gloss("#2B2530", { rough: 0.2 });
  const eyes = clamp01(f.eyes ?? 1);
  const [lx, ly] = f.look ?? [0, 0];
  const open = clamp01(f.open ?? 0);
  const style = look.style ?? "curly";
  return (
    <group>
      <Ball at={[0, 0, 0]} r={[TOY.headR, TOY.headR * 1.05, TOY.headR * 0.98]} mat={skin} />
      {[-1, 1].map((s) => <Ball key={s} at={[s * TOY.headR * 0.99, -0.01, 0]} r={[0.03, 0.045, 0.036]} mat={skin} />)}
      <Ball at={onHead(0, -0.1, 0.012)} r={[0.024, 0.021, 0.024]} mat={skin} />
      {[-1, 1].map((s) => {
        const p = onHead(s * 0.36 + lx * 0.12, 0.1 + ly * 0.12, 0.001);
        return (
          <group key={s}>
            <Ball at={p} r={[0.0225, Math.max(0.004, 0.032 * eyes), 0.012]} rot={[-0.1, s * 0.36, 0]} mat={ink} shadow={false} />
            {eyes > 0.5 ? <Ball at={[p[0] + 0.007, p[1] + 0.012, p[2] + 0.0105]} r={0.0062} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null}
            <Seg a={onHead(s * 0.22, 0.38 + 0.1 * (f.brow ?? 0) + 0.13 * (f.worry ?? 0), 0.006)} b={onHead(s * 0.5, 0.4 + 0.1 * (f.brow ?? 0) - 0.13 * (f.worry ?? 0), 0.004)} r={0.0085} mat={hair} shadow={false} />
            {(f.blush ?? 0.35) > 0 ? <Ball at={onHead(s * 0.62, -0.2, -0.004)} r={[0.034, 0.022, 0.01]} rot={[0.15, s * 0.62, 0]} mat={fade("#F0708A", 0.55 * (f.blush ?? 0.35), {})} shadow={false} /> : null}
          </group>
        );
      })}
      {open > 0.04 ? (
        <group position={onHead(0, -0.42, 0.0)} rotation={[0.42, 0, 0]}>
          <Ball at={[0, 0, 0]} r={[0.036 + 0.012 * open, 0.008 + 0.034 * open, 0.012]} mat={gloss("#7A2230")} shadow={false} />
          {open > 0.35 ? <Ball at={[0, -0.016 * open, 0.006]} r={[0.024, 0.012 * open, 0.009]} mat={clay("#EF7F92")} shadow={false} /> : null}
        </group>
      ) : (
        <mesh position={onHead(0, -0.42, 0.004)} rotation={[0.42, 0, 0]} geometry={mouthGeo(Math.max(-1, Math.min(1, f.smile ?? 0.6)))} material={ink} />
      )}
      {style === "bald" ? null : <mesh geometry={once("hcap", () => new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.45))} material={hair} scale={[0.212, 0.222, 0.21]} rotation={[-0.42, 0, 0]} position={[0, 0.006, -0.008]} castShadow />}
      {style === "curly" ? CURLS.map(([a, e, r], i) => <Ball key={i} at={onHead(a, e, -0.02)} r={r} mat={hair} />) : null}
      {style === "bob" || style === "bun" ? (
        <>
          {[-1, 1].map((s) => <Seg key={s} a={onHead(s * 1.45, 0.45, 0.0)} b={style === "bob" ? [s * 0.19, -0.17, -0.03] : onHead(s * 1.6, -0.05, -0.02)} r={0.055} mat={hair} />)}
          {style === "bob" ? <Ball at={[0, -0.05, -0.1]} r={[0.21, 0.19, 0.13]} mat={hair} /> : <Ball at={[0, 0.24, -0.08]} r={0.1} mat={hair} />}
          <Seg a={onHead(-0.75, 0.72, 0.012)} b={onHead(0.35, 0.86, 0.016)} r={0.05} mat={hair} />
        </>
      ) : null}
      {(f.sweat ?? 0) > 0
        ? [[0.85, 0.35, 0], [-0.8, 0.5, 0.35], [0.95, 0.05, 0.7]].map(([a, e, o], i) => {
            const k = ((f.sweat ?? 0) + o) % 1;
            const p = onHead(a, e - k * 0.7, 0.012);
            return <Ball key={i} at={p} r={[0.012, 0.018, 0.012]} mat={fade("#7CC8F0", 1 - k, { rough: 0.1 })} shadow={false} />;
          })
        : null}
    </group>
  );
};

// joints in the person's own frame (feet on y 0, facing +z), for props that sit on a shoulder or in a hand
export const joints = (pose: ToyPose) => {
  const hipY = TOY.hip + (pose.hip ?? 0);
  const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pose.lean ?? 0, pose.twist ?? 0, pose.side ?? 0, "YXZ"));
  const T = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(M).add(new THREE.Vector3(0, hipY, 0));
  const D = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(M);
  const arms = [-1, 1].map((s, i) => {
    const sh = T(s * TOY.shW, TOY.sh, 0);
    const spec: Arm = pose.arms?.[i] ?? {};
    if ("to" in spec) return { sh, ...ik(sh, vec(spec.to), TOY.upper, TOY.fore, spec.pole ? new THREE.Vector3(...spec.pole) : new THREE.Vector3(s * 0.5, -0.4, -1)) };
    const { swing = 0, out = 0.13, bend = 0.25 } = spec;
    const up = D(s * Math.sin(out), -Math.cos(out) * Math.cos(swing), Math.cos(out) * Math.sin(swing)).normalize();
    const mid = sh.clone().add(up.multiplyScalar(TOY.upper));
    const lo = D(s * Math.sin(out * 0.6), -Math.cos(swing + bend), Math.sin(swing + bend)).normalize();
    return { sh, mid, end: mid.clone().add(lo.multiplyScalar(TOY.fore)) };
  });
  const legs = [-1, 1].map((s, i) => {
    const h = new THREE.Vector3(s * 0.088, hipY - 0.02, 0).applyAxisAngle(UP, (pose.twist ?? 0) * 0.5);
    const f = pose.feet?.[i] ?? { p: [s * 0.1, 0, 0] as V3 };
    const pitch = f.pitch ?? 0;
    const ankle = new THREE.Vector3(f.p[0], f.p[1] + TOY.ankle, f.p[2]);
    return { h, foot: f, pitch, ...ik(h, ankle, TOY.thigh - 0.012, TOY.shin - 0.012, new THREE.Vector3(s * 0.12, 0, 1)) };
  });
  return { T, D, M, hipY, arms, legs, head: T(0, TOY.neck + 0.185, 0.012) };
};

export const Toy: React.FC<{ at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose?: ToyPose; children?: React.ReactNode; onTorso?: React.ReactNode; onHead?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = 0, scale = 1, look = {}, pose = {}, children, onTorso, onHead: hat }) => {
  const J = joints(pose);
  const G = look.ghost;
  const mk = (c: string, rough: number) => (G === undefined ? clay(c, { rough }) : clay("#8FC3D6", { opacity: G, rough: 0.6 }));
  const top = mk(look.top ?? PAPER.teal, 0.8);
  const sleeve = look.sleeve ? mk(look.sleeve, 0.8) : top;
  const trousers = mk(look.legs ?? "#4A5578", 0.8);
  const skin = mk(look.skin ?? PAPER.skin, 0.55);
  const shoe = mk(look.shoes ?? "#FFFFFF", 0.5);
  const sole = mk("#E9E2D8", 0.7);
  const whole = look.only !== "legs";
  const tq = new THREE.Quaternion().setFromRotationMatrix(J.M);
  const h = pose.head ?? {};
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={scale} dispose={null}>
      {/* legs and shoes */}
      {J.legs.map((l, i) => (
        <group key={i}>
          <Seg a={l.h} b={l.mid} r={0.086} r2={0.068} mat={trousers} />
          <Seg a={l.mid} b={l.end} r={0.068} r2={0.056} mat={trousers} />
          <group position={[l.end.x, l.end.y, l.end.z]} rotation={[l.pitch, (i ? 1 : -1) * 0.08, 0]}>
            <RBox at={[0, -0.03, 0.045]} size={[0.105, 0.075, 0.215]} r={0.036} mat={shoe} />
            <RBox at={[0, -0.064, 0.045]} size={[0.112, 0.024, 0.226]} r={0.011} mat={sole} />
            <Ball at={[0, 0.005, -0.005]} r={[0.05, 0.045, 0.06]} mat={shoe} />
          </group>
        </group>
      ))}
      {/* hips and torso */}
      <group position={[0, J.hipY, 0]} quaternion={tq}>
        <Ball at={[0, -0.015, 0]} r={[0.168, 0.105, 0.128]} mat={trousers} />
        {whole ? <mesh geometry={latheGeo("torso", TORSO)} material={look.tee ? mk("#FBF8F1", 0.8) : top} scale={[1, 1, 0.76]} castShadow={G === undefined} receiveShadow /> : null}
        {look.logo === false || isEnglish() || !whole || G !== undefined ? null : look.tee ? ( /* the logo is Armenian: a plain shirt in English films until that channel has one */
          <mesh geometry={once("teeplate", () => new THREE.CylinderGeometry(0.1885, 0.1755, 0.258, 32, 1, true, -0.74, 1.48))} material={teeMat()} position={[0, 0.262, 0.002]} scale={[1, 1, 0.77]} />
        ) : (
          <mesh geometry={once("logoplate", () => new THREE.CylinderGeometry(0.187, 0.177, 0.165, 24, 1, true, -0.46, 0.92))} material={logoMat()} position={[0, 0.27, 0.002]} scale={[1, 1, 0.77]} />
        )}
        {whole ? <Seg a={[0, 0.5, 0]} b={[0, 0.58, 0.006]} r={0.056} mat={skin} /> : null}
        {onTorso}
      </group>
      {/* arms */}
      {(whole ? J.arms : []).map((a, i) => (
        <group key={i}>
          <Seg a={a.sh} b={a.mid} r={0.066} r2={0.054} mat={sleeve} />
          <Seg a={a.mid} b={a.end} r={0.054} r2={0.044} mat={sleeve} />
          <Ball at={a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.035))} r={0.052} mat={skin} />
        </group>
      ))}
      {/* head */}
      <group position={J.head} quaternion={tq}>
        <group rotation={[h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0, "YXZ"]}>{!whole ? null : G === undefined ? <HeadMesh look={look} f={pose.face ?? {}} /> : <Ball at={[0, 0.02, 0]} r={[0.215, 0.23, 0.215]} mat={skin} shadow={false} />}{hat}</group>
      </group>
      {children}
    </group>
  );
};

// A walk cycle at `phase` (one unit = one full stride, two steps), stride length `len` (m). Feet are given in the walker's
// own frame: on the ground they slide back at the walking speed, so the walker stays in place on a moving floor (or moves
// by phase * len over a still one). bob: how much the hips rise and fall, highest over the standing leg.
export const walk = (phase: number, len = 0.92, bob = 0.028, lift = 0.11): Required<Pick<ToyPose, "hip" | "feet" | "arms" | "twist">> => {
  const foot = (k0: number, s: number): Foot => {
    const k = ((k0 % 1) + 1) % 1;
    const stance = 0.6;
    if (k < stance) {
      const u = k / stance;
      return { p: [s * 0.075, u > 0.8 ? (u - 0.8) * 0.16 : 0, len * 0.6 * (0.5 - u)], pitch: u < 0.12 ? -0.3 * (1 - u / 0.12) : u > 0.7 ? ((u - 0.7) / 0.3) * 0.62 : 0 };
    }
    const u = (k - stance) / (1 - stance);
    const e = u * u * (3 - 2 * u);
    return { p: [s * 0.075, 0.032 * (1 - u) + Math.sin(Math.PI * u) * lift, len * 0.6 * (e - 0.5)], pitch: 0.62 * (1 - u) * (1 - u) - 0.3 * u * u };
  };
  const a = Math.sin(phase * Math.PI * 2 + 0.6);
  return {
    feet: [foot(phase, -1), foot(phase + 0.5, 1)],
    hip: -0.034 + bob * Math.cos((phase - 0.3) * Math.PI * 4), // highest at mid-stance
    arms: [{ swing: -0.55 * a, bend: 0.45, out: 0.12 }, { swing: 0.55 * a, bend: 0.45, out: 0.12 }],
    twist: 0.09 * a,
  };
};

// ---------------------------------------------------------------- many equal balls in one draw (lipids, ions, snow): pts with an optional radius each
export const Swarm: React.FC<{ pts: { p: V3; r?: number }[]; r?: number; mat: THREE.Material; shadow?: boolean; max?: number }> = ({ pts, r = 0.1, mat, shadow = true, max }) => {
  const n = max ?? pts.length;
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(once("swarm", () => new THREE.SphereGeometry(1, 18, 14)), mat, n);
    m.frustumCulled = false;
    return m;
  }, [mat, n]);
  const M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const q = pts[i];
    const s = q ? q.r ?? r : 0;
    M.makeScale(s, s, s);
    if (q) M.setPosition(...q.p);
    mesh.setMatrixAt(i, M);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};

// ---------------------------------------------------------------- the channel's mascot in clay: a brain with a face, arms and legs
const LOBES: [number, number, number, number][] = [
  [-0.3, 0.12, 0.05, 0.17], [-0.24, 0.24, 0.06, 0.15], [-0.1, 0.3, 0.06, 0.16], [0.08, 0.31, 0.06, 0.16], [0.23, 0.25, 0.06, 0.15], [0.31, 0.12, 0.05, 0.16], [0.31, -0.03, 0.04, 0.15], [0.21, -0.13, 0.05, 0.15],
  [0.05, -0.16, 0.05, 0.15], [-0.12, -0.16, 0.05, 0.15], [-0.26, -0.1, 0.04, 0.15], [-0.34, 0.0, 0.0, 0.14], [-0.18, 0.14, 0.13, 0.15], [0.0, 0.18, 0.15, 0.15], [0.18, 0.14, 0.13, 0.15],
  [-0.2, 0.18, -0.12, 0.17], [0.0, 0.22, -0.14, 0.18], [0.2, 0.18, -0.12, 0.17], [-0.22, -0.02, -0.12, 0.16], [0.0, -0.05, -0.15, 0.17], [0.22, -0.02, -0.12, 0.16],
];
export type BrainPose = { arms?: [V3, V3]; face?: Face; hop?: number; roll?: number; cold?: number };
// stands on `at` (its feet); about 0.95 high. cold 0..1: a scarf and a winter hat grow on it. arms: hand targets from the body's centre
export const BrainToy: React.FC<{ at?: V3; yaw?: number; scale?: number; pose?: BrainPose; children?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = 0, scale = 1, pose = {}, children }) => {
  const f = pose.face ?? {};
  const pink = clay("#F59DB8", { rough: 0.5, coat: 0.15 });
  const ink = gloss("#2B2530");
  const cy = 0.52 + (pose.hop ?? 0);
  const eyes = clamp01(f.eyes ?? 1);
  const [lx, ly] = f.look ?? [0, 0];
  const cold = clamp01(pose.cold ?? 0);
  const wool = clay("#D7263D", { rough: 0.95 });
  const hands: [V3, V3] = pose.arms ?? [[-0.5, -0.12, 0.12], [0.5, -0.12, 0.12]];
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={scale} dispose={null}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Seg a={[s * 0.12, cy - 0.2, 0]} b={[s * 0.13, 0.05, 0]} r={0.024} mat={ink} />
          <RBox at={[s * 0.135, 0.035, 0.04]} size={[0.11, 0.07, 0.19]} r={0.034} mat={clay("#FFFFFF", { rough: 0.5 })} />
          <Seg a={[s * 0.36, cy + 0.02, 0.02]} b={[(s * 0.36 + hands[s < 0 ? 0 : 1][0]) / 2 + s * 0.06, cy + hands[s < 0 ? 0 : 1][1] / 2 - 0.03, hands[s < 0 ? 0 : 1][2] / 2]} r={0.022} mat={ink} />
          <Seg a={[(s * 0.36 + hands[s < 0 ? 0 : 1][0]) / 2 + s * 0.06, cy + hands[s < 0 ? 0 : 1][1] / 2 - 0.03, hands[s < 0 ? 0 : 1][2] / 2]} b={[hands[s < 0 ? 0 : 1][0], cy + hands[s < 0 ? 0 : 1][1], hands[s < 0 ? 0 : 1][2]]} r={0.022} mat={ink} />
          <Ball at={[hands[s < 0 ? 0 : 1][0], cy + hands[s < 0 ? 0 : 1][1], hands[s < 0 ? 0 : 1][2]]} r={0.05} mat={clay("#FFFFFF", { rough: 0.5 })} />
        </group>
      ))}
      <group position={[0, cy, 0]} rotation={[0, 0, pose.roll ?? 0]}>
        {LOBES.map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={r} mat={pink} />)}
        <Ball at={[0, 0.06, 0.02]} r={[0.36, 0.28, 0.24]} mat={pink} />
        <Ball at={[0, 0.03, 0.12]} r={[0.25, 0.17, 0.17]} mat={pink} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.105 + 0.025 * lx, 0.06 + 0.025 * ly, 0.268]}>
            <Ball at={[0, 0, 0]} r={[0.032, Math.max(0.005, 0.046 * eyes), 0.018]} mat={ink} shadow={false} />
            {eyes > 0.5 ? <Ball at={[0.01, 0.018, 0.015]} r={0.0095} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null}
            <Seg a={[-s * 0.035, 0.085 + 0.03 * (f.brow ?? 0) + 0.02 * (f.worry ?? 0), 0]} b={[s * 0.04, 0.085 + 0.03 * (f.brow ?? 0) - 0.02 * (f.worry ?? 0), -0.004]} r={0.01} mat={ink} shadow={false} />
            <Ball at={[s * 0.07, -0.06, -0.012]} r={[0.03, 0.018, 0.012]} mat={clay("#F0708A", { opacity: 0.5 })} shadow={false} />
          </group>
        ))}
        {(f.open ?? 0) > 0.04 ? <Ball at={[0, -0.03, 0.283]} r={[0.036, 0.008 + 0.036 * (f.open ?? 0), 0.014]} mat={gloss("#7A2230")} shadow={false} /> : <mesh position={[0, -0.03, 0.29]} scale={1.15} geometry={mouthGeo(Math.max(-1, Math.min(1, f.smile ?? 0.7)))} material={ink} />}
        {cold > 0.02 ? (
          <group>
            <mesh position={[0, -0.17, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05 * cold, 0.82 * cold, 1.25]} material={wool} castShadow><torusGeometry args={[0.27, 0.055, 14, 40]} /></mesh>
            <Seg a={[0.13, -0.18, 0.25]} b={[0.17, -0.18 - 0.26 * cold, 0.27]} r={0.05} mat={wool} />
            <group position={[0, 0.3 + 0.12 * (1 - cold), -0.02]} scale={cold}>
              <mesh geometry={once("wooly", () => new THREE.SphereGeometry(0.27, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay("#1E9C8C", { rough: 0.95 })} castShadow />
              <mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.95 })} castShadow><torusGeometry args={[0.265, 0.045, 14, 40]} /></mesh>
              <Ball at={[0, 0.3, 0]} r={0.075} mat={clay("#FFFFFF", { rough: 0.95 })} />
            </group>
          </group>
        ) : null}
        {children}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- stairs: p = steps climbed (continuous); the right foot takes the even steps
export const climb = (p: number, rise: number, depth: number): { at: [number, number]; pose: Required<Pick<ToyPose, "hip" | "feet" | "lean" | "arms">> } => {
  const n = Math.floor(p);
  const u = p - n;
  const e = u * u * (3 - 2 * u);
  const bodyX = (n + e * 0.9 + u * 0.1) * depth;
  const bodyY = (n + e) * rise;
  const foot = (even: boolean): Foot => {
    const moving = (n % 2 === 0) !== even; // over step n the other foot swings from n - 1 to n + 1
    const at = moving ? n - 1 + 2 * e : n;
    const y = moving ? (n - 1) * rise + 2 * rise * Math.min(1, e * 1.35) + 0.05 * Math.sin(Math.PI * u) : n * rise;
    return { p: [even ? 0.085 : -0.085, y - bodyY, at * depth - bodyX + 0.02], pitch: moving ? 0.35 * Math.sin(Math.PI * u) : 0 };
  };
  const a = Math.sin(p * Math.PI);
  return { at: [bodyX, bodyY], pose: { hip: -0.07, feet: [foot(false), foot(true)], lean: 0.16, arms: [{ swing: 0.5 * a, bend: 0.5 }, { swing: -0.5 * a, bend: 0.5 }] } };
};
