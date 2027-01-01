// Style «Սեղան» (the kitchen table): everyday science is played by everyday things, at their real size. People are matches, the suitcase is a matchbox on shirt buttons with a paper clip for a handle,
// the road is a wooden ruler and the wall a squared school notebook, so one centimetre is one centimetre. Effort burns: the match head catches fire while it carries.
// Units are centimetres. The walk comes from common.tsx (a person in metres), 5 cm to the metre: legs and arms are matches broken in the middle.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { H, M, Sound, W, clamp01, gait, lift, mix, project, seg, useCaption, useT, walkAt } from "./common";
import type { P, Shot } from "./common";

const K = 5, FAM = "EsYerevan", INK = "#23304F";
type V3 = [number, number, number];

// ---------------------------------------------------------------- painted surfaces
const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas"); el.width = w; el.height = h; draw(el.getContext("2d")!);
  const x = new THREE.CanvasTexture(el); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x;
};
const grain = (c: CanvasRenderingContext2D, w: number, h: number, base: string, dark: string, n: number, key: string, along = true) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = dark;
  for (let i = 0; i < n; i++) {
    const r = (k: string) => random(`${key}-${k}-${i}`), p = r("p") * (along ? h : w), a = r("a") * (along ? w : h), l = (0.1 + 0.5 * r("l")) * (along ? w : h);
    c.globalAlpha = 0.05 + 0.16 * r("o"); c.lineWidth = 0.6 + 2.2 * r("w"); c.beginPath();
    if (along) { c.moveTo(a, p); c.bezierCurveTo(a + l * 0.3, p + 3 * (r("b") - 0.5) * 4, a + l * 0.7, p - 3 * (r("c") - 0.5) * 4, a + l, p); } else { c.moveTo(p, a); c.lineTo(p + 4 * (r("b") - 0.5), a + l); }
    c.stroke();
  }
  c.globalAlpha = 1;
};
const paint = () => ({
  match: canvas(64, 512, (c) => grain(c, 64, 512, "#EBCB95", "#8E5E28", 70, "m", false)),
  ruler: canvas(4096, 256, (c) => {
    grain(c, 4096, 256, "#E6BE78", "#8A5620", 420, "r"); c.fillStyle = "#3A2410"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 0; i <= 400; i++) { const x = (i / 400) * 4096, big = i % 10 === 0, mid = i % 5 === 0; const h = big ? 92 : mid ? 66 : 42; c.fillRect(x - (big ? 2 : 1.1), 256 - h, big ? 4 : 2.2, h); }
    c.font = `72px ${FAM}`; for (let i = 1; i < 40; i++) c.fillText(String(i), (i / 40) * 4096, 112);
  }),
  page: canvas(1700, 2048, (c) => {
    c.fillStyle = "#FBF8EE"; c.fillRect(0, 0, 1700, 2048);
    for (let i = 0; i < 900; i++) { c.globalAlpha = 0.05; c.fillStyle = "#9A8F70"; c.fillRect(random(`pa${i}`) * 1700, random(`pb${i}`) * 2048, 2 + 9 * random(`pc${i}`), 1.4); }
    c.globalAlpha = 0.62; c.strokeStyle = "#7FA4D8"; c.lineWidth = 2.6; c.beginPath();
    for (let x = 0; x <= 1700; x += 50) { c.moveTo(x, 0); c.lineTo(x, 2048); } for (let y = 2048; y >= 0; y -= 50) { c.moveTo(0, y); c.lineTo(1700, y); } c.stroke();
    c.globalAlpha = 0.8; c.strokeStyle = "#E2574C"; c.lineWidth = 4; c.beginPath(); c.moveTo(1500, 0); c.lineTo(1500, 2048); c.stroke(); c.globalAlpha = 1;
  }),
  box: canvas(1060, 720, (c) => {
    // the label: two inks on yellowed paper, like the matchboxes of the seventies
    c.fillStyle = "#F0DDB0"; c.fillRect(0, 0, 1060, 720); c.fillStyle = "#1F5FA8"; c.fillRect(34, 34, 992, 652); c.strokeStyle = "#F0DDB0"; c.lineWidth = 8; c.strokeRect(60, 60, 940, 600);
    c.fillStyle = "#D8392B"; c.beginPath(); c.arc(530, 300, 196, 0, 7); c.fill(); c.fillStyle = "#F0DDB0";
    c.beginPath(); c.roundRect(414, 226, 232, 172, 18); c.fill(); c.strokeStyle = "#F0DDB0"; c.lineWidth = 16; c.beginPath(); c.roundRect(474, 176, 112, 60, 16); c.stroke();
    c.fillStyle = "#1F5FA8"; c.fillRect(456, 226, 18, 172); c.fillRect(586, 226, 18, 172); for (const x of [452, 608]) { c.fillStyle = "#F0DDB0"; c.beginPath(); c.arc(x, 414, 15, 0, 7); c.fill(); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; c.strokeStyle = "#F0DDB0"; c.lineWidth = 7; c.beginPath(); c.moveTo(530 + 216 * Math.cos(a), 300 + 216 * Math.sin(a)); c.lineTo(530 + (i % 2 ? 250 : 236) * Math.cos(a), 300 + (i % 2 ? 250 : 236) * Math.sin(a)); c.stroke(); }
    c.fillStyle = "#F0DDB0"; c.textAlign = "center"; c.font = `104px ${FAM}`; c.fillText("ՃԱՄՊՐՈՒԿ", 530, 628);
    for (let i = 0; i < 260; i++) { c.globalAlpha = 0.22 * random(`ba${i}`); c.fillStyle = random(`bq${i}`) > 0.5 ? "#F0DDB0" : "#3A2A18"; c.beginPath(); c.arc(random(`bb${i}`) * 1060, random(`bc${i}`) * 720, 1 + 3.4 * random(`bd${i}`), 0, 7); c.fill(); } c.globalAlpha = 1;
  }),
  strike: canvas(1060, 300, (c) => { c.fillStyle = "#F0DDB0"; c.fillRect(0, 0, 1060, 300); c.fillStyle = "#5B2B22"; c.fillRect(0, 34, 1060, 232); for (let y = 0; y < 13; y++) for (let x = 0; x < 66; x++) { c.fillStyle = "#3C1A15"; c.beginPath(); c.arc(x * 16 + (y % 2) * 8, 44 + y * 18, 4.4, 0, 7); c.fill(); } }),
  cloth: canvas(1024, 1024, (c) => { c.fillStyle = "#1E4E74"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 64; i++) { c.globalAlpha = 0.10; c.fillStyle = i % 2 ? "#0E2C47" : "#3E7BA8"; c.fillRect(0, i * 16, 1024, 7); c.fillRect(i * 16, 0, 7, 1024); } c.globalAlpha = 1; c.fillStyle = "#F3E6C4"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.beginPath(); c.arc(x * 256 + 64 + (y % 2) * 128, y * 256 + 64, 17, 0, 7); c.fill(); } }),
  glow: canvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }),
});
type Tex = ReturnType<typeof paint>;
const useReady = (): Tex | null => {
  const [x, set] = useState<Tex | null>(null), [h] = useState(() => delayRender("table: fonts and textures"));
  useEffect(() => { const f = new FontFace(FAM, `url(${staticFile("everyday_science/fonts/BraindYerevan.otf")})`); f.load().then((g) => { document.fonts.add(g); set(paint()); continueRender(h); }); }, [h]);
  return x;
};

// ---------------------------------------------------------------- shapes
const Stick: React.FC<{ a: V3; b: V3; d?: number; map: THREE.Texture; dark?: number }> = ({ a, b, d = 0.235, map, dark = 0 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={A.add(B).multiplyScalar(0.5).toArray()} quaternion={q} castShadow receiveShadow><boxGeometry args={[d, L + d * 0.35, d]} /><meshStandardMaterial map={map} roughness={0.78} color={new THREE.Color("#ffffff").lerp(new THREE.Color("#3b2a1e"), dark)} /></mesh>;
};
const Button: React.FC<{ at: V3; r?: number; turn: number; color: string; loose?: boolean }> = ({ at, r = 0.56, turn, color, loose }) => (
  <group position={at} rotation={[0, 0, -turn]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r, 0.14, 40]} /><meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.25} /></mesh>
    <mesh position={[0, 0, 0.07]} castShadow><torusGeometry args={[r * 0.86, r * 0.13, 12, 40]} /><meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.7} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[r * 0.3 * Math.cos(i * Math.PI / 2 + Math.PI / 4), r * 0.3 * Math.sin(i * Math.PI / 2 + Math.PI / 4), 0.072]}><circleGeometry args={[r * 0.13, 16]} /><meshBasicMaterial color="#3a2b22" /></mesh>)}
    {loose ? null : [0, Math.PI / 2].map((a) => <mesh key={a} position={[0, 0, 0.09]} rotation={[0, 0, a + Math.PI / 4]}><capsuleGeometry args={[r * 0.06, r * 0.5, 4, 8]} /><meshStandardMaterial color="#D8392B" roughness={0.9} /></mesh>)}
  </group>
);
const Wire: React.FC<{ pts: V3[]; r?: number }> = ({ pts, r = 0.062 }) => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.25), 72, r, 10);
  return <mesh geometry={g} castShadow><meshStandardMaterial color="#C9CED6" metalness={0.95} roughness={0.24} /></mesh>;
};

const Matchbox: React.FC<{ x: number; y: number; turn: number; tilt: number; T: Tex; grip: V3 }> = ({ x, y, turn, tilt, T, grip }) => {
  const w = 5.3, h = 3.5, d = 1.5, r = 0.56, g = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, 0.07), []);
  const gx = grip[0] - x, gy = grip[1] - y;
  return (
    <group position={[x, y, 0]} rotation={[0, 0, tilt]}>
      {/* the sleeve: the label in front and behind, the striking surface on top; the blue drawer looks out at the ends */}
      <group position={[0, r * 1.5 + h / 2, 0]}>
        <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial color="#E9D4A4" roughness={0.85} /></mesh>
        <mesh position={[0, 0, d / 2 + 0.004]} receiveShadow><planeGeometry args={[w - 0.06, h - 0.06]} /><meshStandardMaterial map={T.box} roughness={0.72} /></mesh>
        <mesh position={[0, h / 2 + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w - 0.06, d - 0.06]} /><meshStandardMaterial map={T.strike} roughness={0.95} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.03), 0, 0]} castShadow><boxGeometry args={[0.12, h - 0.3, d - 0.26]} /><meshStandardMaterial color="#2C6DB5" roughness={0.8} /></mesh>)}
      </group>
      {[-1.75, 1.75].map((bx) => <React.Fragment key={bx}><Button at={[bx, r, d / 2 + 0.1]} turn={turn} color="#F4EFE2" /><Button at={[bx, r, -d / 2 - 0.1]} turn={turn} color="#F4EFE2" /></React.Fragment>)}
      <Wire pts={[[w / 2 - 0.5, r * 1.5 + h - 0.1, 0.28], [w / 2 - 0.3, r * 1.5 + h + 0.35, 0.28], [gx - 0.2, gy - 0.1, 0.28], [gx + 0.05, gy + 0.12, 0.1], [gx + 0.05, gy + 0.12, -0.1], [gx - 0.2, gy - 0.1, -0.28], [w / 2 - 0.3, r * 1.5 + h + 0.35, -0.28], [w / 2 - 0.5, r * 1.5 + h - 0.1, -0.28]]} />
    </group>
  );
};

// the flame: three shells of one drop, drawn additively; the tip licks with the time
const drop = (() => { let g: THREE.LatheGeometry | null = null; return () => (g ??= new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => { const u = i / 24; return new THREE.Vector2(0.36 * Math.sin(Math.PI * Math.pow(u, 0.62)) * (1 - 0.35 * u), u * 1.9); }), 28)); })();
const Flame: React.FC<{ at: V3; k: number; t: number; T: Tex }> = ({ at, k, t, T }) => {
  if (k < 0.02) return null;
  const f = 0.9 + 0.1 * Math.sin(t * 31) + 0.07 * Math.sin(t * 47 + 1), lean = -0.16 + 0.08 * Math.sin(t * 9);
  return (
    <group position={at} rotation={[0, 0, lean]}>
      {([["#F0420F", 1.0, 0.82], ["#FF8A12", 0.78, 0.9], ["#FFD23C", 0.54, 0.95], ["#FFF9DF", 0.3, 1]] as [string, number, number][]).map(([c, s, o], i) => <mesh key={c} geometry={drop()} position={[0.02 * i * Math.sin(t * 23), -0.2 * s, 0.01 * i]} scale={[s * k * 1.25, s * k * f * 1.35, s * k * 0.5]} renderOrder={5 + i}><meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} toneMapped={false} /></mesh>)}
      <sprite position={[0, 0.5, 0]} scale={[7 * k, 7 * k, 1]} renderOrder={4}><spriteMaterial map={T.glow} color="#FFA13A" transparent opacity={0.42 * k} depthWrite={false} toneMapped={false} /></sprite>
      <pointLight position={[0.1, 0.9, 0.5]} color="#FF9A3C" intensity={60 * k * f} distance={22} decay={2} />
    </group>
  );
};
const Smoke: React.FC<{ at: V3; t: number; from: number; T: Tex }> = ({ at, t, from, T }) => {
  const a = t - from; if (a < 0 || a > 2.6) return null;
  return <>{Array.from({ length: 16 }, (_, i) => { const b = a - i * 0.055; if (b < 0) return null; const u = b / 1.9, o = clamp01(u * 8) * clamp01(1 - u); return <sprite key={i} position={[at[0] - 0.5 * u + 0.34 * Math.sin(u * 7 + i * 0.5) * u, at[1] + 0.3 + 4.6 * u, at[2]]} scale={[0.5 + 1.5 * u, 0.5 + 1.5 * u, 1]} renderOrder={6}><spriteMaterial map={T.glow} color="#6b7486" transparent opacity={0.34 * o} depthWrite={false} /></sprite>; })}</>;
};

// ---------------------------------------------------------------- the match person
const Person: React.FC<{ t: number; x: number; T: Tex; grip: P }> = ({ t, x, T, grip }) => {
  const { ph, k } = walkAt(t), hang = lift(t), shake = 0.006 * hang * Math.sin(t * 58) + 0.004 * hang * Math.sin(t * 83 + 1), B = gait(ph, k, grip, shake);
  const v = (p: P, z: number): V3 => [x + p[0] * K, p[1] * K, z], burn = seg(t, M.up + 0.55, M.heavy + 0.35) * (1 - seg(t, M.down + 0.28, M.down + 0.6)), char = seg(t, M.up + 0.7, M.down);
  const hip = v(B.hip, 0), top: V3 = [hip[0] + 4.05 * Math.sin(B.lean), hip[1] + 4.05 * Math.cos(B.lean), 0], sh = v(B.shoulder, 0);
  return (
    <group>
      <Stick a={hip} b={top} map={T.match} />
      <mesh position={[top[0], top[1] + 0.02, 0]} rotation={[0, 0, -B.lean]} scale={[1, 1.55, 1]} castShadow><sphereGeometry args={[0.245, 28, 20]} /><meshStandardMaterial color={new THREE.Color("#C5281C").lerp(new THREE.Color("#1d1512"), char)} roughness={0.82} emissive="#FF4A12" emissiveIntensity={0.9 * burn} /></mesh>
      {/* the burnt collar under the head */}
      <mesh position={[mix(top[0], hip[0], 0.13), mix(top[1], hip[1], 0.13), 0]} rotation={[0, 0, -B.lean]}><boxGeometry args={[0.242, 0.72, 0.242]} /><meshStandardMaterial color="#2a1c14" transparent opacity={0.85 * char} roughness={0.9} /></mesh>
      {B.legs.map((l, i) => { const z = i ? -0.34 : 0.34; return <React.Fragment key={i}><Stick a={[hip[0], hip[1] + 0.05, z * 0.72]} b={v(l.knee, z)} map={T.match} /><Stick a={v(l.knee, z)} b={[x + l.ankle[0] * K, Math.max(0.1, l.ankle[1] * K - 0.3), z]} map={T.match} /></React.Fragment>; })}
      {B.arms.map((a, i) => { const z = i ? -0.4 : 0.4; return <React.Fragment key={i}><Stick a={[sh[0], sh[1], z * 0.7]} b={v(a.elbow, z)} d={0.2} map={T.match} /><Stick a={v(a.elbow, z)} b={v(a.hand, i ? z : 0.2)} d={0.2} map={T.match} /></React.Fragment>; })}
      {[[hip[0], hip[1] + 0.03], [sh[0], sh[1]]].map(([a, b], i) => [-0.07, 0, 0.07].map((d) => <mesh key={`${i}${d}`} position={[a + d * Math.sin(B.lean), b + d, 0]} rotation={[Math.PI / 2, B.lean, 0]} castShadow><torusGeometry args={[0.19, 0.04, 8, 24]} /><meshStandardMaterial color="#D8392B" roughness={0.9} /></mesh>))}
      <Flame at={[top[0] + 0.02, top[1] + 0.2, 0]} k={burn} t={t} T={T} />
      <Smoke at={[top[0], top[1] + 0.3, 0]} t={t} from={M.down + 0.5} T={T} />
    </group>
  );
};

// ---------------------------------------------------------------- the table
const Gobo: React.FC<{ x: number }> = ({ x }) => {
  // nobody sees the window and the twig, only their shadows
  const mat = <meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group position={[x - 16, 22, 15]} rotation={[0.35, -0.75, 0]}>
      {[-7.5, 1.5, 10.5].map((a) => <mesh key={a} position={[a, 0, 0]} castShadow><boxGeometry args={[0.9, 34, 0.5]} />{mat}</mesh>)}
      {[-6, 7].map((a) => <mesh key={a} position={[0, a, 0]} castShadow><boxGeometry args={[40, 0.9, 0.5]} />{mat}</mesh>)}
      {Array.from({ length: 15 }, (_, i) => { const u = i / 14; return <mesh key={i} position={[-9 + 15 * u, 6 - 6 * u + 1.5 * Math.sin(u * 5) + (i % 2 ? 0.9 : -0.9), 2]} rotation={[0, 0, (i % 2 ? 0.9 : -2.1) + 0.5 * u]} scale={[0.62, 1.35, 1]} castShadow><circleGeometry args={[1, 18]} />{mat}</mesh>; })}
    </group>
  );
};
const Scene: React.FC<{ t: number; T: Tex; close: number }> = ({ t, T, close }) => {
  const { dist } = walkAt(t), x = 6 + dist * K * 0.92, l = lift(t), grip: P = [-0.37, 1.03 + (1.0 / K) * l];
  const bx = x - 4.95, y = 0.26 + 1.0 * l, tilt = 0.012 * l * Math.sin(t * 17);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0, 0]} receiveShadow><planeGeometry args={[220, 90]} /><meshPhysicalMaterial map={useMemo(() => { const c = T.cloth.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(24, 10); c.needsUpdate = true; return c; }, [T])} roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.4} /></mesh>
      {/* the road: two rulers of 40 cm, one behind the other */}
      {[0, 1].map((i) => <group key={i} position={[20 + i * 40.15, 0.13, 0]}><mesh castShadow receiveShadow><boxGeometry args={[40, 0.26, 3.4]} /><meshStandardMaterial color="#D9AC66" roughness={0.7} /></mesh><mesh position={[0, 0.1315, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 3.4]} /><meshPhysicalMaterial map={T.ruler} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.35} /></mesh></group>)}
      {/* the squared notebook, standing open: squares of half a centimetre */}
      {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-8 + i * 17, 0, -3.1]} rotation={[-0.05, (i % 2 ? 1 : -1) * 0.055, 0]}>
        <mesh position={[0, 10.24, 0]} receiveShadow castShadow><boxGeometry args={[17, 20.48, 0.16]} /><meshStandardMaterial color="#EDE7D6" roughness={0.9} /></mesh>
        <mesh position={[0, 10.24, 0.085]} receiveShadow><planeGeometry args={[17, 20.48]} /><meshStandardMaterial map={T.page} roughness={0.92} /></mesh>
      </group>)}
      {close > 0.35 ? null : Array.from({ length: 13 }, (_, i) => { const r = (k: string) => random(`lie${k}${i}`), px = -4 + i * 4.3 + 2 * r("x"), pz = 9.6 + 3.6 * r("z"), ry = r("r") * 3.1, c = Math.cos(ry), s = Math.sin(ry), L = 2.15; return <group key={i}><Stick a={[px - L * c, 0.13, pz - L * s]} b={[px + L * c, 0.13, pz + L * s]} map={T.match} /><mesh position={[px + (L + 0.12) * c, 0.17, pz + (L + 0.12) * s]} rotation={[0, -ry, 0]} scale={[1.55, 1, 1]} castShadow><sphereGeometry args={[0.235, 20, 14]} /><meshStandardMaterial color={i % 5 === 3 ? "#1d1512" : "#C5281C"} roughness={0.85} /></mesh></group>; })}
      {close > 0.35 ? null : [8, 23, 39].map((a, i) => <group key={a} position={[a, 0.12, 9.4 + 2.4 * (i % 2)]} rotation={[-Math.PI / 2, 0, i]}><Button at={[0, 0, 0]} r={0.75 - 0.1 * i} turn={0} loose color={["#F2A93B", "#F4EFE2", "#3E9C8E"][i]} /></group>)}
      <group position={[0, 0.26, 0]}><Person t={t} x={x} T={T} grip={[grip[0], grip[1]]} /></group>
      <Matchbox x={bx} y={y} turn={Math.min(dist, 99) * K * 0.92 / 0.56 * (1 - 0.0 * l)} tilt={tilt} T={T} grip={[x + grip[0] * K, 0.26 + grip[1] * K, 0.1]} />
      <Gobo x={x} />
    </>
  );
};

const Cam: React.FC<{ p: V3; to: V3; fov: number }> = ({ p, to, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera; c.position.set(...p); c.fov = fov; c.lookAt(...to); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null;
};
const Env: React.FC = () => { const { gl, scene } = useThree(); useMemo(() => { const g = new THREE.PMREMGenerator(gl); scene.environment = g.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; }, [gl, scene]); return null; };
const Sun: React.FC<{ x: number }> = ({ x }) => {
  const L = useMemo(() => { const d = new THREE.DirectionalLight("#FFE7BE", 4.3); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); const c = d.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 120; d.shadow.radius = 5; d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; return d; }, []);
  L.position.set(x - 26, 34, 27); L.target.position.set(x, 3, -1); L.updateMatrixWorld(); L.target.updateMatrixWorld();
  return <><primitive object={L} /><primitive object={L.target} /></>;
};

// ---------------------------------------------------------------- the page: a red pencil writes the centimetre, the words are printed labels
const Pencil: React.FC<{ d: string; k: number; w?: number }> = ({ d, k, w = 9 }) => <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(k)} fill="none" stroke="#DB3327" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={k > 0 ? 0.95 : 0} />;

export const Table: React.FC = () => {
  const t = useT(), T = useReady(), cap = useCaption(t), { dist } = walkAt(t), x = 6 + dist * K * 0.92;
  // wide, then down to the wheels for the centimetre, back to the burning head, and to the wheels again for the question
  const z1 = seg(t, M.up + 0.1, M.up + 0.75) * (1 - seg(t, M.heavy - 0.28, M.heavy + 0.3)), z2 = seg(t, M.ask - 0.35, M.ask + 0.45), z = Math.max(z1, z2);
  const a = mix(0.42 - 0.012 * t, 0.16, z), R = mix(38.5, 17, z), to: V3 = [x - mix(2.55, 2.75, z), mix(3.55, 1.5, z), 0], p: V3 = [to[0] + R * Math.sin(a), to[1] + mix(5.4, 1.2, z), R * Math.cos(a)], shot: Shot = { p, to, fov: 30 };
  const wx = x - 4.95 + 1.75, e0 = project(shot, [wx + 1.0, 0.262, 0.85]), e1 = project(shot, [wx + 1.0, 1.262, 0.85]), pen = Math.max(seg(t, M.cm - 0.15, M.cm + 0.2) * (t < M.heavy - 0.25 ? 1 : 0), seg(t, M.ask + 0.05, M.ask + 0.4));
  return (
    <AbsoluteFill style={{ backgroundColor: "#E9E1CC" }}>
      {T ? (
        <ThreeCanvas width={W} height={H} shadows={{ enabled: true, type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.02 }} camera={{ fov: 30, near: 0.5, far: 300 }}>
          <Cam p={p} to={to} fov={30} /><Env /><hemisphereLight args={["#DDEBFF", "#A98D63", 0.75]} /><Sun x={x} />
          <Scene t={t} T={T} close={z} />
        </ThreeCanvas>
      ) : null}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}><Pencil k={pen} w={11} d={`M${e0.x - 26},${e1.y}L${e0.x + 44},${e1.y - 2}M${e0.x + 9},${e1.y + 2}L${e0.x + 8},${e0.y - 3}M${e0.x - 24},${e0.y}L${e0.x + 46},${e0.y + 2}`} /></svg>
      <div style={{ position: "absolute", left: e0.x + 66, top: (e0.y + e1.y) / 2 - 66, fontFamily: FAM, fontSize: 120, lineHeight: 1, color: "#DB3327", opacity: pen > 0.6 ? 1 : 0 }}>1 սմ</div>
      {cap ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 1396, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px 16px" }}>
          {cap.p.words.map((w, i) => i <= cap.cur ? <span key={i} style={{ fontFamily: FAM, fontSize: 84, lineHeight: 1, color: i === cap.cur ? "#FFF8E6" : INK, background: i === cap.cur ? "#D8392B" : "#FFF8E6", padding: "14px 20px 20px", boxShadow: "0 5px 0 rgba(20,24,40,0.28)", transform: `rotate(${(random(`c${cap.i}${i}`) - 0.5) * 3}deg)` }}>{w.w}</span> : <span key={i} style={{ fontFamily: FAM, fontSize: 84, lineHeight: 1, padding: "14px 20px 20px", opacity: 0 }}>{w.w}</span>)}
        </div>
      ) : null}
      <Sound />
    </AbsoluteFill>
  );
};
