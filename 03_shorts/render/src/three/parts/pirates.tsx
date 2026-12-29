// Pirates and their ship: `Pirate` (the kit's person with real eyes, a patch that can be lifted, tricorn or bandana, moustache), `Deck` in the sun, the `Hold` below it,
// `Barrel`, `Crate`, `Chest`, `Coins` (one disc is ten coins), `drawPirate` for portraits on paper. First used in pirate_patch.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import type { V3 } from "../kit3";
import { Ball, RBox, Seg, clay, gloss, metal } from "../studio";
import type { ToyLook, ToyPose } from "../studio";
import { Eyes, faceFor } from "./eyes";
import type { EyesP } from "./eyes";
import { BX, Built, CY, SP, build, once } from "./merge";
import type { Part } from "./merge";
import { canvasMat } from "./paint";
import { Person } from "./person";
import type { HandSpec } from "./person";

const BLACK = "#24202B", GOLD = "#E3B23C";
// k 0: over his left eye (x > 0), 1: pushed up on the forehead. `side` -1 puts it on the other eye.
export const Patch: React.FC<{ k?: number; side?: number }> = ({ k = 0, side = 1 }) => (
  <group scale={[side, 1, 1]}>
    <Ball at={[lerp(0.084, 0.092, k), lerp(0.03, 0.142, k), lerp(0.187, 0.158, k)]} r={[0.072, 0.07, 0.04]} rot={[lerp(-0.02, -0.7, k), 0.3, 0]} mat={gloss(BLACK, { rough: 0.5, coat: 0.25 })} />
    <mesh position={[0, lerp(0.068, 0.165, k), 0.002]} rotation={[Math.PI / 2, lerp(0.42, 0.18, k), 0]} scale={lerp(1, 0.9, k)} material={clay(BLACK, { rough: 0.6 })} castShadow geometry={once("strap", () => new THREE.TorusGeometry(0.2085, 0.0085, 10, 72))} />
  </group>
);
const brim = () => once("tricorn", () => {
  const N = 96, M = 8, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, c = (1 - Math.cos(3 * a)) / 2, u = j / M, r = lerp(0.19, lerp(0.4, 0.255, c), u); pos.push(Math.sin(a) * r, 0.2 * c * Math.pow(u, 1.3) + 0.03 * u, Math.cos(a) * r); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const trim = () => once("tricorntrim", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, c = (1 - Math.cos(3 * a)) / 2, r = lerp(0.4, 0.255, c); return new THREE.Vector3(Math.sin(a) * r, 0.2 * c + 0.03, Math.cos(a) * r); }), true), 180, 0.0095, 8, true));
export const Tricorn: React.FC<{ color?: string }> = ({ color = "#2B2A3A" }) => (
  <group position={[0, 0.115, -0.02]} rotation={[-0.12, 0, 0]}>
    <Ball at={[0, 0.03, 0]} r={[0.2, 0.17, 0.2]} mat={clay(color, { rough: 0.8 })} />
    <mesh geometry={brim()} material={clay(color, { rough: 0.8, side: THREE.DoubleSide })} castShadow receiveShadow /><mesh geometry={trim()} material={metal(GOLD)} />
  </group>
);
export const Bandana: React.FC<{ color?: string }> = ({ color = "#C8323C" }) => (
  <group>
    <mesh position={[0, 0.075, -0.005]} rotation={[-0.16, 0, 0]} scale={[1, 0.86, 1]} material={clay(color, { rough: 0.85 })} castShadow geometry={once("bandana", () => new THREE.SphereGeometry(0.218, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} />
    <Ball at={[-0.2, 0.09, -0.08]} r={0.035} mat={clay(color, { rough: 0.85 })} /><Seg a={[-0.21, 0.08, -0.09]} b={[-0.27, -0.03, -0.12]} r={0.022} r2={0.03} mat={clay(color, { rough: 0.85 })} />
  </group>
);
export type Crew = { hat?: "tricorn" | "bandana" | "none"; hatColor?: string; beard?: string; patch?: number | null; side?: number; scar?: boolean };
export type PirateP = { at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose?: ToyPose; hands?: HandSpec[]; eyes?: EyesP; crew?: Crew; children?: React.ReactNode };
export const COAT: ToyLook = { top: "#B5262F", legs: "#3B3652", shoes: "#3A2C28", hair: "#3A2420", style: "bob", logo: false };
export const Pirate: React.FC<PirateP> = ({ look = COAT, pose = {}, eyes = {}, crew = {}, hands, children, ...p }) => {
  const { hat = "tricorn", beard = "#3A2420", patch = 0, side = 1, scar } = crew;
  return (
    <Person {...p} look={look} hands={hands} pose={{ ...pose, face: faceFor(pose.face) }}
      onHead={<>
        <Eyes skin={look.skin} lash={false} iris="#4B7A5A" {...eyes} />
        {patch === null ? null : <Patch k={patch} side={side} />}
        {hat === "tricorn" ? <Tricorn color={crew.hatColor} /> : hat === "bandana" ? <Bandana color={crew.hatColor} /> : null}
        {beard === "none" ? null : <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.052, 0.203]} b={[s * 0.085, -0.074, 0.178]} r={0.017} r2={0.007} mat={clay(beard, { rough: 0.8 })} />)}<Ball at={[0, -0.172, 0.125]} r={[0.05, 0.05, 0.045]} mat={clay(beard, { rough: 0.8 })} /></>}
        {scar ? <Seg a={[side * 0.066, 0.115, 0.17]} b={[side * 0.1, -0.05, 0.19]} r={0.006} mat={clay("#C8705E")} /> : null}
      </>}
      onTorso={<><RBox at={[0, 0.075, 0]} size={[0.355, 0.05, 0.275]} r={0.024} mat={clay("#3A2C28", { rough: 0.6 })} /><RBox at={[0, 0.075, 0.137]} size={[0.07, 0.06, 0.02]} r={0.008} mat={metal(GOLD)} />{[0.17, 0.25, 0.33].map((y) => <Ball key={y} at={[0, y, y > 0.3 ? 0.137 : 0.142]} r={0.013} mat={metal(GOLD)} />)}</>}
    >{children}</Person>
  );
};

// ---------------------------------------------------------------- the ship
const WOOD = ["#C99A66", "#BE8E5B", "#D2A571", "#C4945F"];
export const Deck: React.FC<{ hatch?: V3; t?: number }> = ({ hatch, t = 0 }) => (
  <group>
    <Built g={build("pdeck", () => {
      const p: Part[] = [];
      for (let i = 0; i < 26; i++) p.push({ g: BX(0.29, 0.06, 11, 0.01), c: WOOD[(i * 7) % 4], at: [-3.77 + i * 0.302, -0.03, 2.9] });
      p.push({ g: BX(8, 0.09, 0.2, 0.03), c: "#8A5230", at: [0, 0.98, -2.5] }, { g: BX(8, 0.16, 0.2, 0.02), c: "#8A5230", at: [0, 0.08, -2.5] });
      for (let i = 0; i < 27; i++) p.push({ g: CY(0.035, 0.86, 12), c: "#E9D9BC", at: [-3.9 + i * 0.3, 0.52, -2.5] }, { g: SP(1), c: "#E9D9BC", at: [-3.9 + i * 0.3, 0.55, -2.5], s: [0.058, 0.09, 0.058] });
      p.push({ g: CY(0.17, 9, 28), c: "#A8703F", at: [-1.5, 4.5, -1.9] }, { g: CY(0.2, 0.16, 28), c: "#5B4232", at: [-1.5, 0.08, -1.9] }, { g: CY(0.185, 0.1, 28), c: "#5B4232", at: [-1.5, 1.5, -1.9] });
      for (let j = 0; j < 12; j++) p.push({ g: CY(0.012, 1.5 - j * 0.11, 8), c: "#6E5138", at: [1.75 + j * 0.03, 1.15 + j * 0.33, -2.45], rot: [0, 0, Math.PI / 2] });
      for (let k = 0; k < 5; k++) p.push({ g: CY(0.014, 4.3, 8), c: "#6E5138", at: [1.1 + k * 0.33 + 0.36 - k * 0.08, 3.05, -2.45], rot: [0, 0, (k - 2) * 0.078 - 0.09] });
      return p;
    })} />
    <mesh position={[0, -1.4, -32]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#2F8DB3", { rough: 0.35, coat: 0.3 })}><planeGeometry args={[120, 58]} /></mesh>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <Ball key={i} at={[-7 + i * 2.5 + 0.3 * Math.sin(t * 0.9 + i), -1.4, -7 - ((i * 5) % 4) * 2]} r={[0.8, 0.035, 0.05]} mat={clay("#DFF3FA")} shadow={false} />)}
    {hatch ? <group position={hatch}>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#0E0C14", { rough: 1, env: 0 })}><planeGeometry args={[1.1, 1.2]} /></mesh>
      {[-1, 1].map((s) => <RBox key={s} at={[s * 0.6, 0.06, 0]} size={[0.12, 0.16, 1.44]} r={0.02} mat={clay("#7A4A2C")} />)}{[-1, 1].map((s) => <RBox key={`z${s}`} at={[0, 0.06, s * 0.66]} size={[1.3, 0.16, 0.12]} r={0.02} mat={clay("#7A4A2C")} />)}
      {[-0.22, 0.22].map((x) => <Seg key={x} a={[x, -0.1, -0.5]} b={[x, 0.62, -0.62]} r={0.028} mat={clay("#A8703F")} />)}{[0.22, 0.48].map((y) => <Seg key={y} a={[-0.22, y, -0.55 - y * 0.12]} b={[0.22, y, -0.55 - y * 0.12]} r={0.022} mat={clay("#A8703F")} />)}
    </group> : null}
  </group>
);
const barrel = () => build("pbarrel", () => {
  const p: Part[] = [];
  for (let i = 0; i < 6; i++) { const y = 0.08 + i * 0.13, r = 0.27 + 0.055 * Math.sin((Math.PI * (i + 0.5)) / 6); p.push({ g: CY(r, 0.132, 26), c: i % 2 ? "#A8703F" : "#9C6738", at: [0, y, 0] }); }
  for (const y of [0.1, 0.27, 0.54, 0.7]) p.push({ g: CY(y > 0.2 && y < 0.6 ? 0.332 : 0.302, 0.035, 26), c: "#6A6470", at: [0, y, 0] });
  p.push({ g: CY(0.25, 0.02, 26), c: "#C99A66", at: [0, 0.8, 0] });
  return p;
});
export const Barrel: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot, s = 1 }) => <Built g={barrel()} at={at} rot={rot} scale={s} />;
const crate = () => build("pcrate", () => {
  const p: Part[] = [{ g: BX(0.6, 0.56, 0.6), c: "#B98A56", at: [0, 0.28, 0] }];
  for (const y of [0.05, 0.51]) p.push({ g: BX(0.64, 0.09, 0.64, 0.01), c: "#8A5F38", at: [0, y, 0] });
  for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) p.push({ g: BX(0.09, 0.56, 0.09, 0.01), c: "#8A5F38", at: [x, 0.28, z] });
  return p;
});
export const Crate: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => <Built g={crate()} at={at} rot={[0, yaw, 0]} scale={s} />;
const chest = () => build("pchest", () => {
  const p: Part[] = [{ g: BX(0.8, 0.36, 0.5, 0.02), c: "#7A4A2C", at: [0, 0.18, 0] }, { g: BX(0.8, 0.12, 0.5, 0.05), c: "#8A5230", at: [0, 0.52, -0.3], rot: [-1.15, 0, 0] }];
  for (const x of [-0.3, 0.3]) p.push({ g: BX(0.07, 0.38, 0.53, 0.01), c: GOLD, at: [x, 0.18, 0] }, { g: BX(0.07, 0.14, 0.52, 0.01), c: GOLD, at: [x, 0.52, -0.3], rot: [-1.15, 0, 0] });
  for (let i = 0; i < 40; i++) p.push({ g: CY(0.05, 0.016, 14), c: i % 3 ? "#F2C14E" : "#FFD97A", at: [-0.33 + ((i * 0.137) % 0.66), 0.37 + 0.05 * ((i * 7) % 5) / 5, -0.18 + ((i * 0.091) % 0.36)], rot: [((i * 13) % 7) * 0.12 - 0.4, 0, ((i * 5) % 7) * 0.12 - 0.4] });
  return p;
});
export const Chest: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => <Built g={chest()} at={at} rot={[0, yaw, 0]} scale={s} />;
export const Hold: React.FC = () => (
  <group>
    <Built g={build("phold", () => {
      const p: Part[] = [];
      for (let i = 0; i < 24; i++) p.push({ g: BX(0.29, 0.06, 9, 0.01), c: ["#8E6A47", "#866341", "#96714D"][i % 3], at: [-3.47 + i * 0.302, -0.03, 2.4] });
      for (let i = 0; i < 13; i++) p.push({ g: BX(8, 0.29, 0.08, 0.01), c: ["#7E5C3C", "#775637", "#866341"][i % 3], at: [0, 0.15 + i * 0.3, -1.7 + 0.012 * (i - 5) * (i - 5) * 0.4] });
      for (let i = 0; i < 6; i++) p.push({ g: BX(0.2, 4, 0.22, 0.03), c: "#5E4229", at: [-3 + i * 1.2, 2, -1.45] }, { g: BX(0.2, 0.24, 6, 0.03), c: "#5E4229", at: [-3 + i * 1.2, 2.55, 0.8] });
      return p;
    })} />
    <Barrel at={[-1.2, 0, -0.85]} /><Barrel at={[-0.5, 0, -1.05]} /><Barrel at={[-0.86, 0.81, -0.95]} s={0.92} /><Crate at={[1.15, 0, -0.95]} yaw={0.12} s={1.15} /><Crate at={[1.2, 0.66, -0.95]} yaw={-0.2} s={0.9} /><Chest at={[0.42, 0, -0.75]} yaw={-0.1} />
    <Built g={build("pballs", () => { const p: Part[] = []; const R = 0.09; for (let y = 0; y < 3; y++) for (let a = 0; a < 3 - y; a++) for (let b = 0; b < 3 - y; b++) p.push({ g: SP(R), c: "#3A3844", at: [(a + y / 2) * 0.18, R + y * 0.127, (b + y / 2) * 0.18] }); return p; })} at={[-1.75, 0, 0.1]} />
  </group>
);
// one disc is ten silver coins
export const Coins: React.FC<{ at: V3; n: number }> = ({ at, n }) => (
  <group position={at}>{Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => <mesh key={i} position={[0.006 * Math.sin(i * 2.4), 0.011 + i * 0.023, 0.006 * Math.cos(i * 1.7)]} geometry={CY(0.075, 0.02, 30)} material={metal(i % 2 ? "#D5DAE0" : "#C2C8D0")} castShadow receiveShadow />)}</group>
);

// ---------------------------------------------------------------- on paper: a bust as an old engraving, 400 x 500; patch: over one eye
export const drawPirate = (g: CanvasRenderingContext2D, v: number, patch: boolean, title = "") => {
  const ink = "#4A3426", X = 200;
  g.fillStyle = "#F0E0BE"; g.fillRect(0, 0, 400, 500); g.strokeStyle = ink; g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = 1.6; for (let i = 0; i < 46; i++) { g.globalAlpha = 0.35; g.beginPath(); g.moveTo(30, 40 + i * 8); g.lineTo(370, 34 + i * 8); g.stroke(); } g.globalAlpha = 1;
  const f = (c: string, d: () => void, w = 4) => { g.beginPath(); d(); g.fillStyle = c; g.fill(); g.lineWidth = w; g.stroke(); };
  f("#C9A77A", () => { g.moveTo(62, 420); g.quadraticCurveTo(80, 318, 160, 306); g.lineTo(240, 306); g.quadraticCurveTo(320, 318, 338, 420); g.closePath(); });
  f("#F7EBD0", () => { g.moveTo(165, 306); g.lineTo(200, 370); g.lineTo(235, 306); g.closePath(); });
  if (v % 3 !== 2) f("#6A4C36", () => g.ellipse(X, 222, 88, 100, 0, 0, 7)); // hair
  f("#F3DDB4", () => g.ellipse(X, 215, 66, 82, 0, 0, 7));
  if (v % 3 === 0) f("#5A4030", () => { g.moveTo(70, 150); g.quadraticCurveTo(200, 60, 330, 150); g.quadraticCurveTo(270, 178, 200, 166); g.quadraticCurveTo(130, 178, 70, 150); });
  else if (v % 3 === 1) f("#8A6242", () => { g.ellipse(X, 148, 118, 20, 0, 0, 7); g.moveTo(140, 146); g.quadraticCurveTo(150, 76, 200, 78); g.quadraticCurveTo(250, 76, 260, 146); });
  else f("#A8765A", () => { g.moveTo(132, 172); g.quadraticCurveTo(140, 112, 200, 112); g.quadraticCurveTo(260, 112, 268, 172); g.quadraticCurveTo(200, 150, 132, 172); });
  for (const s of [-1, 1]) {
    const x = X + s * 28;
    if (patch && s > 0) { f("#241A16", () => g.ellipse(x, 208, 23, 21, 0, 0, 7)); g.lineWidth = 5; g.beginPath(); g.moveTo(140, 168); g.lineTo(262, 216); g.stroke(); continue; }
    f("#FFFDF4", () => g.ellipse(x, 208, 16, 11, 0, 0, 7), 3.5); f(ink, () => g.arc(x + 2, 208, 5.5, 0, 7), 1); g.lineWidth = 5; g.beginPath(); g.moveTo(x - 17, 190 - (s < 0 ? 0 : 4)); g.lineTo(x + 17, 190 - (s < 0 ? 4 : 0)); g.stroke();
  }
  g.lineWidth = 4; g.beginPath(); g.moveTo(200, 212); g.lineTo(191, 238); g.lineTo(204, 240); g.stroke();
  if (v % 2 === 0) f("#5A4030", () => { g.moveTo(200, 250); g.quadraticCurveTo(172, 246, 150, 262); g.quadraticCurveTo(176, 268, 200, 258); g.quadraticCurveTo(224, 268, 250, 262); g.quadraticCurveTo(228, 246, 200, 250); });
  g.lineWidth = 4; g.beginPath(); g.arc(200, 262, 16, 0.3, Math.PI - 0.3); g.stroke();
  g.fillStyle = ink; if (title) { g.font = "700 34px NotoArm"; g.textAlign = "center"; g.fillText(title, X, 468); } else { g.globalAlpha = 0.6; g.fillRect(110, 448, 180, 7); g.fillRect(140, 466, 120, 7); g.globalAlpha = 1; }
};
export const Portrait: React.FC<{ at: V3; v: number; patch?: boolean; w?: number; rot?: V3; frame?: string }> = ({ at, v, patch = false, w = 0.8, rot, frame = "#8A5230" }) => (
  <group position={at} rotation={rot}>
    <RBox at={[0, 0, 0]} size={[w * 1.16, w * 1.41, 0.05]} r={0.02} mat={clay(frame, { rough: 0.45, coat: 0.4 })} />
    <mesh position={[0, 0, 0.027]} material={canvasMat(`pirate|${v}|${patch}`, 400, 500, (g) => drawPirate(g, v, patch))} receiveShadow><planeGeometry args={[w, w * 1.25]} /></mesh>
  </group>
);
