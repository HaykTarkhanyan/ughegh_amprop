// Style «Ռենտգեն» (the airport scanner): one sees through things. Everything is drawn by what it is made of, in the colours of a luggage scanner: orange = living or plastic, green = glass and stone, blue = metal.
// Nothing hides anything; the picture multiplies the light away, layer by layer, as X-rays do. The red line is the path of the load: who holds the suitcase.
// Units are metres; the walk comes from common.tsx.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { H, M, Sound, W, clamp01, gait, lift, loadFont, mix, project, seg, strain, useCaption, useT, walkAt } from "./common";
import type { P, Shot } from "./common";

const MONO = loadFont("EsHack", "Hack-Bold.ttf"), NAVY = "#14284B", RED = "#E3262E";
type V3 = [number, number, number];

// ---------------------------------------------------------------- the material: how much light is left
// solid: thick in the middle, nothing at the edge (a ball); shell: thin in the middle, dark at the edge (a bottle)
const INK = { flesh: [0.05, 0.16, 0.42], bone: [0.16, 0.52, 1.25], plastic: [0.05, 0.3, 0.85], glass: [0.95, 0.2, 0.85], metal: [1.5, 0.72, 0.1], dense: [2.2, 1.7, 1.0], floor: [0.5, 0.26, 0.06], load: [0.05, 1.9, 1.7] } as const;
type Stuff = keyof typeof INK;
const mats = new Map<string, THREE.ShaderMaterial>();
const ray = (s: Stuff, k: number, shell: boolean) => {
  const key = `${s}|${Math.round(k * 50)}|${shell}`; let m = mats.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: { a: { value: new THREE.Vector3(...INK[s]) }, k: { value: k } }, side: shell ? THREE.DoubleSide : THREE.FrontSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
      vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }",
      fragmentShader: `uniform vec3 a; uniform float k; varying vec3 n; varying vec3 v; void main(){ float c = abs(dot(normalize(n), normalize(v))); float d = ${shell ? "min(0.34 / (c + 0.085), 3.0)" : "c"}; gl_FragColor = vec4(exp(-a * k * d), 1.0); }`,
    });
    mats.set(key, m);
  }
  return m;
};
const X: React.FC<{ g: THREE.BufferGeometry; s: Stuff; k?: number; shell?: boolean; at?: V3; rot?: V3; scale?: V3 | number; q?: THREE.Quaternion }> = ({ g, s, k = 1, shell = false, at, rot, scale, q }) =>
  q ? <mesh geometry={g} material={ray(s, k, shell)} position={at} quaternion={q} scale={scale} /> : <mesh geometry={g} material={ray(s, k, shell)} position={at} rotation={rot} scale={scale} />;

const store = new Map<string, THREE.BufferGeometry>();
const once = (k: string, f: () => THREE.BufferGeometry) => { let g = store.get(k); if (!g) { g = f(); store.set(k, g); } return g; };
const ball = () => once("ball", () => new THREE.SphereGeometry(1, 40, 28));
const cyl = () => once("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 96));
const box = (w: number, h: number, d: number, r: number) => once(`box${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r));
const lathe = (k: string, p: [number, number][]) => once(k, () => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 40));
const tube = (k: string, p: V3[], r: number, closed = false, n = 40) => once(k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), closed), n, r, 10, closed));
const along = (a: V3, b: V3) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); return { at: A.clone().add(B).multiplyScalar(0.5).toArray() as V3, L: A.distanceTo(B), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()) }; };

// a long bone: a shaft with two knuckles; length 1, the radii are given for 0.43 m
const BONE: [number, number][] = [[0, -0.5], [0.05, -0.495], [0.072, -0.46], [0.062, -0.42], [0.036, -0.36], [0.029, -0.2], [0.028, 0.1], [0.034, 0.33], [0.06, 0.41], [0.074, 0.455], [0.052, 0.495], [0, 0.5]];
const Bone: React.FC<{ a: V3; b: V3; r?: number; k?: number }> = ({ a, b, r = 1, k = 1 }) => { const u = along(a, b); return <><X g={lathe("bone", BONE)} s="bone" k={0.85 * k} at={u.at} q={u.q} scale={[0.42 * r, u.L, 0.42 * r]} /><X g={lathe("bone", BONE)} s="bone" k={0.5 * k} shell at={u.at} q={u.q} scale={[0.42 * r, u.L, 0.42 * r]} /></>; };
const Flesh: React.FC<{ a: V3; b: V3; r1: number; r2: number }> = ({ a, b, r1, r2 }) => {
  const u = along(a, b), g = lathe(`fl${r1}|${r2}`, Array.from({ length: 15 }, (_, i) => { const v = i / 14, r = mix(r1, r2, v) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.5))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 9))); return [r, v - 0.5] as [number, number]; }));
  return <X g={g} s="flesh" k={1.15} at={u.at} q={u.q} scale={[1, u.L * 1.16, 1]} />;
};

// the trunk in its own frame: the hip at 0, the neck at 0.54 m
const ribs = () => once("ribs", () => mergeGeometries(Array.from({ length: 10 }, (_, i) => [-1, 1].map((s) => {
  const y = 0.49 - i * 0.031, w = [0.062, 0.09, 0.108, 0.12, 0.128, 0.132, 0.132, 0.128, 0.118, 0.1][i], d = 0.098 - 0.002 * i, end = i < 7 ? 0.5 : 0.5 - (i - 6) * 0.13, drop = 0.045 + 0.006 * i;
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, j) => { const u = j / 10, A = -Math.PI / 2 + u * Math.PI * (0.5 + end); return new THREE.Vector3(Math.sin(A) * d + 0.016, y - drop * Math.sin((u * Math.PI) / 2) + (u > 0.8 && i < 7 ? (u - 0.8) * 0.12 : 0), s * (Math.cos(A) * w + 0.008)); })), 26, 0.0052, 7);
})).flat()) as THREE.BufferGeometry);
const spine = () => once("spine", () => mergeGeometries(Array.from({ length: 19 }, (_, i) => { const u = i / 18, g = new THREE.CylinderGeometry(mix(0.022, 0.0145, u), mix(0.022, 0.0145, u), mix(0.0235, 0.0255, u), 24); g.translate(-0.055 + 0.03 * Math.sin(u * Math.PI * 2 - 0.5) + 0.055 * u ** 4, mix(0.03, 0.628, u), 0); const s = new THREE.BoxGeometry(0.032, 0.007, 0.007); s.translate(-0.087 + 0.03 * Math.sin(u * Math.PI * 2 - 0.5) + 0.055 * u ** 4, mix(0.022, 0.62, u), 0); return [g, s]; }).flat()) as THREE.BufferGeometry);
const Trunk: React.FC = () => (
  <>
    <X g={ribs()} s="bone" k={0.62} /><X g={spine()} s="bone" k={0.8} />
    <X g={tube("stern", [[0.113, 0.45, 0], [0.122, 0.4, 0], [0.121, 0.33, 0]], 0.0115)} s="bone" k={0.6} />
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <X g={tube(`clav${s}`, [[0.1, 0.485, s * 0.012], [0.07, 0.5, s * 0.08], [0.0, 0.492, s * 0.165]], 0.0068)} s="bone" k={0.9} />
      <X g={ball()} s="bone" k={0.42} shell at={[-0.075, 0.4, s * 0.095]} rot={[0, s * 0.5, 0.12]} scale={[0.008, 0.075, 0.05]} />
      <X g={once("ilium", () => { const h = new THREE.Shape(); h.moveTo(-0.072, 0.02); h.bezierCurveTo(-0.078, 0.07, -0.04, 0.105, 0.005, 0.1); h.bezierCurveTo(0.05, 0.095, 0.074, 0.065, 0.07, 0.035); h.bezierCurveTo(0.055, 0.03, 0.038, 0.01, 0.042, -0.02); h.bezierCurveTo(0.03, -0.045, -0.012, -0.042, -0.018, -0.012); h.bezierCurveTo(-0.03, 0.004, -0.055, -0.004, -0.072, 0.02); return new THREE.ExtrudeGeometry(h, { depth: 0.008, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 20 }); })} s="bone" k={0.72} at={[-0.012, 0.01, s * 0.075]} rot={[s * 0.3, s * 0.35, 0]} />
      <X g={once("isch", () => new THREE.TorusGeometry(0.03, 0.0095, 10, 26))} s="bone" k={0.75} at={[0.018, -0.045, s * 0.05]} rot={[0, s * 0.5, 0]} />
    </React.Fragment>)}
    <X g={ball()} s="bone" k={0.7} at={[-0.06, 0.02, 0]} scale={[0.022, 0.05, 0.034]} />
    <X g={ball()} s="flesh" k={1.25} at={[0.005, 0.32, 0]} scale={[0.125, 0.235, 0.185]} /><X g={ball()} s="flesh" k={1.1} at={[0, 0.06, 0]} scale={[0.115, 0.17, 0.165]} />
    {/* what one forgets in the pockets: a phone, two coins, the buckle */}
    <X g={box(0.007, 0.145, 0.07, 0.003)} s="metal" k={0.75} at={[0.1, -0.04, 0.1]} rot={[0, 0.35, 0.1]} /><X g={box(0.005, 0.075, 0.05, 0.002)} s="dense" k={0.5} at={[0.1, -0.055, 0.1]} rot={[0, 0.35, 0.1]} />
    <X g={once("buckle", () => new THREE.TorusGeometry(0.021, 0.0035, 8, 4))} s="metal" k={1.3} at={[0.121, 0.085, 0]} rot={[0, Math.PI / 2, Math.PI / 4]} />
  </>
);
const Skull: React.FC = () => (
  <>
    <X g={ball()} s="flesh" k={1.2} at={[0.005, 0.005, 0]} scale={[0.1, 0.13, 0.083]} />
    <X g={ball()} s="bone" k={0.6} shell at={[-0.02, 0.03, 0]} rot={[0, 0, 0.16]} scale={[0.098, 0.078, 0.07]} /><X g={ball()} s="bone" k={0.2} at={[-0.02, 0.03, 0]} rot={[0, 0, 0.16]} scale={[0.094, 0.074, 0.066]} />
    <X g={ball()} s="bone" k={0.42} shell at={[0.022, -0.022, 0]} rot={[0, 0, -0.3]} scale={[0.066, 0.088, 0.062]} /><X g={box(0.078, 0.082, 0.082, 0.026)} s="bone" k={0.62} at={[0.04, -0.022, 0]} /><X g={box(0.062, 0.034, 0.062, 0.014)} s="bone" k={0.75} at={[0.046, -0.086, 0]} /><X g={ball()} s="bone" k={0.5} at={[0.01, 0.012, 0]} scale={[0.07, 0.05, 0.06]} />
    {/* eye sockets, cheekbone, nose, jaw with its teeth */}
    {[-1, 1].map((s) => <React.Fragment key={s}><X g={once("orb", () => new THREE.TorusGeometry(0.0215, 0.0058, 10, 28))} s="bone" k={1.3} at={[0.07, 0.0, s * 0.031]} rot={[0, Math.PI / 2 - s * 0.35, 0]} />
      <X g={tube(`zyg${s}`, [[0.064, -0.02, s * 0.045], [0.03, -0.024, s * 0.064], [-0.014, -0.018, s * 0.064]], 0.005)} s="bone" k={0.8} />
      <X g={tube(`jaw${s}`, [[-0.012, -0.026, s * 0.058], [-0.01, -0.072, s * 0.053], [0.034, -0.098, s * 0.034], [0.076, -0.1, s * 0.006]], 0.0112)} s="bone" k={1.15} /></React.Fragment>)}
    <X g={once("teeth", () => mergeGeometries(Array.from({ length: 22 }, (_, i) => { const u = (i % 11) / 10, A = mix(-1.15, 1.15, u), y = i < 11 ? -0.058 : -0.0745, g = new THREE.BoxGeometry(0.0062, 0.0135, 0.0062); g.rotateY(-A); g.translate(0.032 + 0.04 * Math.cos(A), y, 0.031 * Math.sin(A)); return g; })) as THREE.BufferGeometry)} s="bone" k={1.05} />
    <X g={tube("nose", [[0.076, 0.012, 0], [0.084, -0.006, 0], [0.072, -0.034, 0]], 0.005)} s="bone" k={0.6} />
  </>
);
const Shoe: React.FC<{ ankle: V3; pitch: number }> = ({ ankle, pitch }) => (
  <group position={ankle} rotation={[0, 0, pitch]}>
    <X g={ball()} s="bone" k={0.9} at={[-0.038, -0.03, 0]} scale={[0.034, 0.026, 0.02]} /><X g={ball()} s="bone" k={0.8} at={[0.012, -0.012, 0]} scale={[0.028, 0.02, 0.02]} />
    {[-2, -1, 0, 1, 2].map((i) => <X key={i} g={tube(`meta${i}`, [[0.03, -0.016, i * 0.006], [0.1, -0.042, i * 0.0125], [0.13, -0.048, i * 0.014], [0.168 - Math.abs(i + 1) * 0.007, -0.052, i * 0.0145]], i === -2 ? 0.0062 : 0.0042)} s="bone" k={1} />)}
    <X g={tube("sole", [[-0.082, -0.07, 0], [0.0, -0.072, 0], [0.1, -0.073, 0], [0.19, -0.062, 0]], 0.0115)} s="plastic" k={0.8} /><X g={box(0.28, 0.02, 0.085, 0.009)} s="plastic" k={0.5} at={[0.054, -0.07, 0]} />
    <X g={ball()} s="flesh" k={1.5} at={[0.05, -0.03, 0]} scale={[0.14, 0.046, 0.045]} /><X g={box(0.08, 0.012, 0.07, 0.005)} s="plastic" k={0.9} at={[-0.042, -0.055, 0]} />
    {[0, 1, 2, 3].map((i) => <X key={i} g={ball()} s="metal" k={1.6} at={[0.045 + i * 0.016, 0.022 - i * 0.008, 0.024]} scale={0.0042} />)}
  </group>
);
const Person: React.FC<{ t: number; grip: P; z: number }> = ({ t, grip, z }) => {
  const { ph, k } = walkAt(t), hang = lift(t), B = gait(ph, k, grip, 0.0016 * hang * Math.sin(t * 58));
  const v = (p: P, q: number): V3 => [p[0], p[1], q], bend = -0.13 * k; // the trunk leans away from the load
  return (
    <group>
      {B.legs.map((l, i) => { const q = i ? -0.085 : 0.085, h: V3 = [B.hip[0] + 0.01, B.hip[1] - 0.03, q], pitch = Math.atan2(l.toe[1] - l.ankle[1] + 0.06, l.toe[0] - l.ankle[0]) * 0.9; return <React.Fragment key={i}>
        <Bone a={h} b={v(l.knee, q)} r={1.05} /><Bone a={v(l.knee, q)} b={v(l.ankle, q)} r={0.86} /><Bone a={[l.knee[0] - 0.02, l.knee[1] - 0.02, q + 0.028]} b={[l.ankle[0] - 0.006, l.ankle[1], q + 0.022]} r={0.32} k={0.8} />
        <X g={ball()} s="bone" k={0.9} at={[l.knee[0] + 0.034, l.knee[1] + 0.012, q]} scale={[0.012, 0.02, 0.018]} />
        <Flesh a={h} b={v(l.knee, q)} r1={0.078} r2={0.052} /><Flesh a={v(l.knee, q)} b={v(l.ankle, q)} r1={0.056} r2={0.036} /><Shoe ankle={v(l.ankle, q)} pitch={pitch} /></React.Fragment>; })}
      <group position={v(B.hip, 0)} rotation={[bend, 0, -B.lean]}><Trunk /><group position={[0.03, 0.685, 0]} rotation={[-bend * 0.7, 0, B.lean * 0.5 - 0.12 * k]}><Skull /></group></group>
      {B.arms.map((a, i) => { const q = i ? -0.19 : 0.19, dz = 0.47 * Math.sin(bend) * -1, e = i ? q + dz : mix(q + dz, z, 0.45), h = i ? q + dz + 0.01 : z; return <React.Fragment key={i}>
        <Bone a={[B.shoulder[0], B.shoulder[1], q + dz]} b={v(a.elbow, e)} r={0.78} /><Bone a={v(a.elbow, e - 0.008)} b={v(a.hand, h - 0.01)} r={0.5} /><Bone a={v(a.elbow, e + 0.01)} b={v(a.hand, h + 0.012)} r={0.5} />
        <Flesh a={[B.shoulder[0], B.shoulder[1], q + dz]} b={v(a.elbow, e)} r1={0.052} r2={0.041} /><Flesh a={v(a.elbow, e)} b={v(a.hand, h)} r1={0.042} r2={0.028} /><Hand at={v(a.hand, h)} grip={i === 0} /></React.Fragment>; })}
    </group>
  );
};
const Hand: React.FC<{ at: V3; grip: boolean }> = ({ at, grip }) => (
  <group position={at} rotation={[0, 0, grip ? 0 : 0.5]}>
    {[0, 1, 2, 3].map((i) => { const q = (i - 1.5) * 0.02; return <X key={i} g={grip ? tube(`fg${i}`, [[-0.012, 0.055, q * 0.7], [-0.03, 0.02, q], [-0.024, -0.012, q], [0.004, -0.022, q], [0.018, -0.004, q]], 0.0044) : tube(`fo${i}`, [[0, 0.02, q * 0.6], [0.006, -0.035, q * 0.9], [0.02, -0.075, q], [0.034, -0.1 + Math.abs(i - 1.2) * 0.008, q]], 0.0044)} s="bone" k={1.05} />; })}
    <X g={tube(`th${grip}`, [[0.0, 0.05, 0.022], [0.022, 0.024, 0.034], [0.03, -0.002, 0.026]], 0.0052)} s="bone" k={1.05} /><X g={ball()} s="flesh" k={0.95} at={[0, 0.0, 0]} scale={[0.036, 0.055, 0.042]} />
  </group>
);

// ---------------------------------------------------------------- the suitcase and what is in it
const Case: React.FC<{ x: number; y: number; z: number; turn: number; t: number; grip: V3 }> = ({ x, y, z, turn, t, grip }) => {
  const j = (a: number, b: number) => 0.0018 * Math.sin(t * a + b), top = 0.66, hx = 0.14;
  return (
    <group position={[x, y, z]}>
      <X g={box(0.42, 0.56, 0.24, 0.045)} s="plastic" k={0.72} shell at={[0, 0.36, 0]} /><X g={box(0.42, 0.56, 0.24, 0.045)} s="plastic" k={0.1} at={[0, 0.36, 0]} />
      {[-0.13, -0.065, 0, 0.065, 0.13].map((a) => <X key={a} g={box(0.012, 0.5, 0.246, 0.005)} s="plastic" k={0.14} shell at={[a, 0.36, 0]} />)}
      <X g={tube("zip", [[-0.2, 0.12, 0], [-0.2, 0.6, 0], [-0.17, 0.635, 0], [0.17, 0.635, 0], [0.2, 0.6, 0], [0.2, 0.12, 0]], 0.0035)} s="metal" k={0.9} />
      {/* the telescopic handle and its rails */}
      {[-0.055, 0.055].map((q) => <React.Fragment key={q}><X g={cyl()} s="metal" k={0.55} at={[hx, 0.38, q]} scale={[0.008, 0.5, 0.008]} /><Rod a={[hx, 0.62, q]} b={[grip[0] - x, grip[1] - y, q]} r={0.0062} k={0.9} /></React.Fragment>)}
      <Rod a={[grip[0] - x, grip[1] - y, -0.062]} b={[grip[0] - x, grip[1] - y, 0.062]} r={0.013} k={0.55} s="plastic" />
      {/* brandy, a jar of apricot jam, a hair dryer, an alarm clock, a duduk, boots, keys */}
      <group position={[-0.1 + j(13, 0), 0.115, 0.02]} rotation={[0, 0, 0.05]}><X g={lathe("bottle", [[0, 0], [0.041, 0.002], [0.043, 0.02], [0.043, 0.15], [0.034, 0.185], [0.016, 0.21], [0.0145, 0.275], [0.018, 0.278], [0.018, 0.29], [0, 0.29]])} s="glass" k={0.85} shell /><X g={lathe("brandy", [[0, 0.008], [0.037, 0.01], [0.038, 0.135], [0, 0.136]])} s="plastic" k={0.95} /><X g={cyl()} s="metal" k={0.8} at={[0, 0.296, 0]} scale={[0.018, 0.022, 0.018]} /></group>
      <group position={[0.0, 0.108 + j(17, 1), -0.02]}><X g={lathe("jar", [[0, 0], [0.04, 0.002], [0.044, 0.014], [0.044, 0.09], [0.034, 0.104], [0.034, 0.116]])} s="glass" k={0.75} shell /><X g={lathe("jam", [[0, 0.006], [0.039, 0.008], [0.039, 0.084], [0, 0.084]])} s="plastic" k={1.1} />{Array.from({ length: 9 }, (_, i) => <X key={i} g={ball()} s="plastic" k={0.9} at={[0.022 * Math.cos(i * 2.4), 0.016 + i * 0.0075, 0.022 * Math.sin(i * 2.4)]} scale={[0.013, 0.01, 0.013]} />)}<X g={cyl()} s="metal" k={0.7} at={[0, 0.119, 0]} scale={[0.037, 0.012, 0.037]} /></group>
      <group position={[0.075, 0.235, 0.02 + j(15, 2)]} rotation={[0, 0, 0.5]}><X g={cyl()} s="plastic" k={0.45} shell rot={[0, 0, Math.PI / 2]} scale={[0.036, 0.15, 0.036]} /><X g={box(0.032, 0.11, 0.026, 0.01)} s="plastic" k={0.55} shell at={[-0.035, -0.075, 0]} /><X g={once("coil", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => new THREE.Vector3(0.0 + i * 0.0005, 0.021 * Math.cos(i * 0.62), 0.021 * Math.sin(i * 0.62)))), 320, 0.0018, 6))} s="metal" k={1.5} /><X g={cyl()} s="dense" k={0.9} at={[-0.04, 0, 0]} rot={[0, 0, Math.PI / 2]} scale={[0.016, 0.034, 0.016]} /></group>
      <group position={[0.12, 0.155 + j(19, 3), 0]}><X g={cyl()} s="metal" k={0.28} rot={[Math.PI / 2, 0, 0]} scale={[0.044, 0.032, 0.044]} /><X g={once("ring", () => new THREE.TorusGeometry(0.044, 0.0042, 10, 40))} s="metal" k={1} />{[[0, 0, 0.018], [0.017, 0.012, 0.012], [-0.013, 0.017, 0.01], [0.006, -0.02, 0.0135]].map(([a, b, r], i) => <X key={i} g={once(`gear${i}`, () => { const s = new THREE.Shape(), n = 14 + i * 2; for (let q = 0; q < n * 2; q++) { const A = (q / (n * 2)) * Math.PI * 2, R = r * (q % 2 ? 1.14 : 0.94); if (q) s.lineTo(R * Math.cos(A), R * Math.sin(A)); else s.moveTo(R, 0); } return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }); })} s="metal" k={0.75} at={[a, b, -0.01 + i * 0.005]} rot={[0, 0, (i % 2 ? -1 : 1) * Math.floor(t * 5) * 0.16]} />)}{[-1, 1].map((q) => <X key={q} g={ball()} s="metal" k={0.7} at={[q * 0.024, 0.05, 0]} scale={[0.016, 0.012, 0.016]} />)}</group>
      <group position={[-0.02, 0.475 + j(12, 4), 0.01]} rotation={[0, 0, 0.1]}><X g={lathe("duduk", [[0.0, -0.17], [0.0125, -0.17], [0.0115, 0], [0.0125, 0.16], [0, 0.16]])} s="plastic" k={1.25} rot={[0, 0, Math.PI / 2]} />{Array.from({ length: 8 }, (_, i) => <X key={i} g={ball()} s="plastic" k={1.1} at={[-0.1 + i * 0.026, 0.006, 0]} scale={[0.0042, 0.009, 0.0042]} />)}<X g={box(0.085, 0.026, 0.006, 0.003)} s="plastic" k={0.9} at={[-0.205, 0, 0]} /></group>
      <group position={[0.02, 0.56 + j(14, 5), 0]}>{[-0.05, 0.05].map((q, i) => <group key={q} position={[i * 0.05 - 0.05, 0, q]} rotation={[0, 0, i ? 0.06 : -0.03]}><X g={tube("boot", [[-0.07, 0.03, 0], [-0.065, -0.02, 0], [0.01, -0.028, 0], [0.09, -0.03, 0]], 0.032)} s="plastic" k={0.42} shell /><X g={box(0.2, 0.014, 0.07, 0.006)} s="plastic" k={1} at={[0.01, -0.064, 0]} /></group>)}</group>
      <group position={[-0.15, 0.43, 0.05]} rotation={[0, 0, 0.5 + 0.02 * Math.sin(t * 21)]}><X g={once("kring", () => new THREE.TorusGeometry(0.014, 0.0016, 8, 30))} s="dense" k={1} />{[0, 0.5, -0.45].map((a) => <group key={a} rotation={[0, 0, a]}><X g={box(0.006, 0.05, 0.0025, 0.001)} s="dense" k={0.9} at={[0, -0.042, 0]} /><X g={cyl()} s="dense" k={0.7} at={[0, -0.022, 0]} rot={[Math.PI / 2, 0, 0]} scale={[0.0105, 0.0025, 0.0105]} /></group>)}</group>
      {/* four double wheels */}
      {[-0.155, 0.155].flatMap((a) => [-0.085, 0.085].map((q) => <group key={`${a}${q}`} position={[a, 0.03, q]}><group rotation={[0, 0, -turn]}>{[-0.013, 0.013].map((d) => <React.Fragment key={d}><X g={cyl()} s="plastic" k={0.95} at={[0, 0, d]} rot={[Math.PI / 2, 0, 0]} scale={[0.03, 0.014, 0.03]} /><X g={once("rim", () => new THREE.TorusGeometry(0.019, 0.0016, 8, 30))} s="metal" k={0.8} at={[0, 0, d]} />{[0, 1, 2, 3, 4].map((n) => <X key={n} g={cyl()} s="metal" k={0.5} at={[0.012 * Math.cos(n * 1.2566), 0.012 * Math.sin(n * 1.2566), d]} rot={[0, 0, n * 1.2566 + Math.PI / 2]} scale={[0.0013, 0.016, 0.0013]} />)}</React.Fragment>)}</group><X g={cyl()} s="dense" k={0.9} rot={[Math.PI / 2, 0, 0]} scale={[0.0042, 0.048, 0.0042]} /><X g={box(0.034, 0.05, 0.05, 0.01)} s="plastic" k={0.5} at={[0, 0.045, 0]} /><X g={cyl()} s="metal" k={1} at={[0, 0.056, 0]} scale={[0.0045, 0.034, 0.0045]} /></group>))}
      <X g={ball()} s="flesh" k={0} at={[0, top, 0]} scale={0.001} />
    </group>
  );
};
const Rod: React.FC<{ a: V3; b: V3; r: number; k?: number; s?: Stuff }> = ({ a, b, r, k = 1, s = "metal" }) => { const u = along(a, b); return <X g={cyl()} s={s} k={k} at={u.at} q={u.q} scale={[r, u.L, r]} />; };

// the path of the load, drawn as one line: from the middle of the case to the floor, either through the wheels or through a person
const Path: React.FC<{ pts: V3[]; k: number; r: number }> = ({ pts, k, r }) => {
  if (k < 0.01) return null;
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.12), 160, r, 12), n = Math.round((g.index!.count / 6) * clamp01(k)) * 6; g.setDrawRange(0, n);
  return <mesh geometry={g} material={ray("load", 1, false)} renderOrder={9} />;
};

const World: React.FC<{ t: number }> = ({ t }) => {
  const { ph, dist, k } = walkAt(t), l = lift(t), grip: P = [-0.34, 0.965 + 0.01 * l], z = 0.27, cx = -0.53, B = gait(ph, k, grip), bend = -0.13 * k, dz = -0.47 * Math.sin(bend);
  const g3: V3 = [grip[0], grip[1], z], mid: V3 = [cx, 0.36 + 0.01 * l, z], st = B.legs[0].down ? 0 : 1, leg = B.legs[st], q = st ? -0.085 : 0.085;
  const through: V3[] = [mid, [cx + 0.1, 0.66, z], g3, [B.arms[0].elbow[0], B.arms[0].elbow[1], mix(0.19 + dz, z, 0.45)], [B.shoulder[0], B.shoulder[1], 0.19 + dz], [B.neck[0] - 0.06, B.neck[1] - 0.05, dz * 0.9], [B.hip[0] - 0.03, B.hip[1] + 0.25, dz * 0.5], [B.hip[0] - 0.02, B.hip[1], 0], [B.hip[0], B.hip[1] - 0.04, q], [leg.knee[0], leg.knee[1], q], [leg.ankle[0], leg.ankle[1], q], [leg.ankle[0] + 0.02, 0.0, q]];
  const carry = seg(t, M.up + 0.3, M.heavy + 0.45) * (t < M.down + 0.2 ? 1 : 0), roll = t < M.up + 0.1 ? 1 : seg(t, M.down + 0.3, M.down + 0.7) * (t < M.ask - 0.2 ? 1 : 1 - seg(t, M.ask - 0.2, M.ask + 0.2));
  return (
    <>
      <X g={box(9, 0.05, 1.5, 0.004)} s="floor" k={0.35} at={[0, -0.027, 0]} /><X g={box(9, 0.006, 1.5, 0.001)} s="floor" k={0.7} at={[0, -0.003, 0]} />
      {Array.from({ length: 24 }, (_, i) => <X key={i} g={box(0.008, 0.046, 1.5, 0.001)} s="metal" k={0.3} at={[((((i * 0.42 - dist) % 10.08) + 10.08) % 10.08) - 5, -0.027, 0]} />)}
      {Array.from({ length: 30 }, (_, i) => <group key={i} position={[((((i * 0.2 - dist * 0.5) % 6) + 6) % 6) - 3, -0.115, 0]} rotation={[0, 0, -dist / 0.055]}><X g={cyl()} s="floor" k={0.5} shell rot={[Math.PI / 2, 0, 0]} scale={[0.055, 1.4, 0.055]} /><X g={cyl()} s="metal" k={0.5} rot={[Math.PI / 2, 0, 0]} scale={[0.01, 1.5, 0.01]} />{[0, 1, 2].map((a) => <X key={a} g={box(0.1, 0.006, 1.3, 0.002)} s="metal" k={0.12} rot={[0, 0, a * 1.047]} />)}</group>)}
      {[0.66, -0.66].map((q) => <X key={q} g={box(9, 0.07, 0.03, 0.006)} s="metal" k={0.42} at={[0, -0.225, q]} />)}
      {Array.from({ length: 5 }, (_, i) => [0.66, -0.66].map((q) => <X key={`${i}${q}`} g={box(0.05, 1.3, 0.05, 0.006)} s="metal" k={0.3} at={[((((i * 1.6 - dist * 0) % 8) + 8) % 8) - 3.1, -0.9, q]} />))}
      <Case x={cx} y={0.01 * l} z={z} turn={dist / 0.03} t={t} grip={g3} />
      <Person t={t} grip={grip} z={z} />
      {[-0.155, 0.155].map((a) => <Path key={a} pts={[mid, [cx + a * 0.6, 0.2, z], [cx + a, 0.09, z], [cx + a, 0.0, z]]} k={roll * (1 - l)} r={0.0085} />)}
      <Path pts={through} k={carry} r={0.0095} />
    </>
  );
};

const Cam: React.FC<{ s: Shot }> = ({ s }) => { const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera; c.position.set(...s.p); c.fov = s.fov; c.lookAt(...s.to); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null; };

// ---------------------------------------------------------------- the operator's screen
const Frame: React.FC<{ x: number; y: number; w: number; h: number; label: string; c: string; on: number }> = ({ x, y, w, h, label, c, on }) => on < 0.02 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: clamp01(on * 1.5) }}>
    {[[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]].map(([a, b, sx, sy], i) => <div key={i} style={{ position: "absolute", left: a ? undefined : 0, right: a ? 0 : undefined, top: b ? undefined : 0, bottom: b ? 0 : undefined, width: 54, height: 54, borderLeft: `7px solid ${c}`, borderTop: `7px solid ${c}`, transform: `scale(${sx},${sy})` }} />)}
    <div style={{ position: "absolute", left: 0, top: -66, background: c, color: "#fff", fontFamily: MONO, fontSize: 38, lineHeight: 1, padding: "9px 16px 12px", whiteSpace: "nowrap" }}>{label}</div>
  </div>
);

export const Scan: React.FC = () => {
  const t = useT(), cap = useCaption(t), l = lift(t), k = strain(t);
  const z1 = seg(t, M.up + 0.1, M.up + 0.75) * (1 - seg(t, M.heavy - 0.35, M.heavy + 0.25)), z2 = seg(t, M.ask - 0.35, M.ask + 0.45), q = Math.max(z1, z2);
  const wheel: V3 = [-0.53 + 0.155, 0, 0.355], a = 0.5 - 0.1 * (t / 9.7), R = mix(6.5, 1.5, q), to: V3 = [mix(-0.17, wheel[0] + 0.009, q), mix(0.515, 0.0235, q), mix(0.1, wheel[2], q)];
  const s: Shot = { p: [to[0] + R * Math.sin(a) * mix(1, 0.35, q), to[1] + mix(0.85, 0.05, q), to[2] + R * Math.cos(a)], to, fov: mix(25, 6, q) };
  const c0 = project(s, [-0.79, 0.69, 0.27]), c1 = project(s, [-0.27, 0.0, 0.27]), p0 = project(s, [-0.3, 1.78, 0]), p1 = project(s, [0.44, 0, 0]), g0 = project(s, [wheel[0], 0, wheel[2]]), g1 = project(s, [wheel[0], 0.01, wheel[2]]), held = t >= M.up + 0.3 && t < M.down + 0.3;
  const gap = l * (q > 0.5 ? seg(q, 0.55, 0.95) : 0), ask = seg(t, M.ask + 0.1, M.ask + 0.5);
  const y0 = g0.y, y1 = g1.y, show = Math.max(gap, ask);
  return (
    <AbsoluteFill style={{ backgroundColor: "#F3F6F4" }}>
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.LinearSRGBColorSpace } as never} camera={{ fov: 25, near: 0.05, far: 60 }}>
        <color attach="background" args={["#F3F6F4"]} /><Cam s={s} /><World t={t} />
      </ThreeCanvas>
      {/* the screen of the scanner: fine lines and a slow bar */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(20,40,75,0.045) 0 2px, transparent 2px 6px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, height: 240, top: ((t * 330) % 2300) - 240, background: "linear-gradient(180deg, rgba(40,120,200,0) 0%, rgba(40,120,200,0.075) 90%, rgba(40,120,200,0.30) 100%)" }} />
      {held ? <Frame x={p0.x - 20} y={p0.y} w={p1.x - p0.x + 40} h={p1.y - p0.y + 40} label="ՄԱՐԴ + 15 ԿԳ" c={RED} on={1 - 2 * q} /> : <Frame x={c0.x - 26} y={c0.y - 6} w={c1.x - c0.x + 52} h={c1.y - c0.y + 40} label="ՃԱՄՊՐՈՒԿ 15 ԿԳ" c={NAVY} on={1 - 2 * q} />}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: show }}>
        {[y0, y1].map((y, i) => <path key={i} d={`M${g0.x - 60},${y}H${W}`} stroke={RED} strokeWidth={7} />)}
        <path d={`M980,${y0 + 110}V${y0 + 30}M980,${y1 - 110}V${y1 - 30}`} stroke={RED} strokeWidth={12} />
        <path d={`M980,${y0 + 4}l-24,46h48zM980,${y1 - 4}l-24,-46h48z`} fill={RED} />
      </svg>
      <div style={{ position: "absolute", left: 640, top: (y0 + y1) / 2 - 58, opacity: show, fontFamily: MONO, fontSize: 104, lineHeight: 1, color: RED, whiteSpace: "nowrap" }}>1 սմ</div>
      {cap ? (
        <div style={{ position: "absolute", left: 80, width: 920, top: 1396, textAlign: "center", fontFamily: MONO, fontSize: 70, lineHeight: 1.42 }}>
          {cap.p.words.map((w, i) => <span key={i} style={{ display: "inline-block", margin: "0 8px 12px", padding: "0 16px", color: i === cap.cur ? "#fff" : NAVY, background: i === cap.cur ? NAVY : "rgba(243,246,244,0.9)", boxShadow: `inset 0 0 0 4px ${NAVY}`, opacity: i <= cap.cur ? 1 : 0 }}>{w.w}</span>)}
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${120 + 40 * k}px rgba(20,40,75,0.16)` }} />
      <Sound />
    </AbsoluteFill>
  );
};
