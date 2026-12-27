// The portrait that hangs on the walls of the films: the ogre in a pink robe, a towel on the head, in a carved armchair. It is drawn here once, as a still:
// `non_essential/portrait_still.mjs` renders it and `non_essential/paint.py` turns it into public/brand/painting.jpg. In a film hang `Painting` (props3.tsx), never this scene.
// Head, robe and body are one soft skin each (signed distances meshed by `nets`, like the hand in toyhand.tsx).
import React from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../kit3";
import { Ball, clay, gloss, RBox, Seg, shotAt, Studio, Tube } from "../studio";
import { keep } from "./air";
import { aimHand, coneD, handGeo, nets, smin } from "./toyhand";

const SKIN = "#8C9E2B", ROBE = "#D77E9F", ROBE2 = "#C4648A", WOOD = "#5A2D17", LEATHER = "#9A5426";
const ell = (x: number, y: number, z: number, c: V3, r: V3) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * Math.min(...r);
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const cone = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb = ra) => coneD(x, y, z, [...a, ...b, ra, rb]);
const chain = (x: number, y: number, z: number, p: V3[], r: number) => { let d = 9; for (let i = 0; i + 1 < p.length; i++) d = Math.min(d, cone(x, y, z, p[i], p[i + 1], r)); return d; };

const headBase = (x0: number, y: number, z: number) => {
  const x = Math.abs(x0);
  let d = smin(ell(x, y, z, [0, 0.07, -0.01], [0.16, 0.19, 0.165]), ell(x, y, z, [0, -0.085, 0.01], [0.222, 0.155, 0.185]), 0.13);
  d = smin(d, ell(x, y, z, [0.142, -0.03, 0.098], [0.068, 0.06, 0.064]), 0.05);
  d = smin(d, ell(x, y, z, [0, -0.19, 0.1], [0.1, 0.05, 0.068]), 0.05);
  d = smin(d, ell(x, y, z, [0, -0.062, 0.165], [0.1, 0.034, 0.042]), 0.04); // the lips
  d = smin(d, ell(x, y, z, [0, -0.118, 0.16], [0.084, 0.024, 0.04]), 0.03);
  d = smin(d, cone(x, y, z, [0, 0.1, 0.14], [0, 0.025, 0.205], 0.024, 0.036), 0.035);
  d = smin(d, ell(x, y, z, [0, 0.004, 0.222], [0.054, 0.043, 0.048]), 0.022);
  d = smin(d, ell(x, y, z, [0.043, -0.006, 0.2], [0.03, 0.026, 0.032]), 0.018);
  d = smin(d, cone(x, y, z, [0.115, 0.112, 0.118], [0.028, 0.1, 0.165], 0.022), 0.03); // brow
  d = smin(d, cone(x, y, z, [0.15, 0.06, -0.01], [0.27, 0.135, 0.0], 0.02, 0.026), 0.03); // ears like little trumpets
  d = smin(d, ell(x, y, z, [0.29, 0.147, 0.004], [0.04, 0.047, 0.034]), 0.02);
  return smax(d, -ell(x, y, z, [0.302, 0.153, 0.03], [0.026, 0.032, 0.03]), 0.008);
};
// a line drawn on the face: x and y are given, the skin gives z
const onFace = (pts: [number, number][], lift = 0): V3[] => pts.map(([x, y]) => { let z = 0.32; while (z > 0 && headBase(x, y, z) > 0) z -= 0.001; return [x, y, z + lift]; });
// a smug smile, higher on one side
const SMILE: [number, number][] = [[-0.15, -0.03], [-0.128, -0.056], [-0.085, -0.082], [-0.03, -0.096], [0.03, -0.095], [0.088, -0.074], [0.132, -0.04], [0.157, -0.004]];
const MOUTH = keep("portrait|smile", () => onFace(SMILE));
const headField = (x: number, y: number, z: number) => smax(headBase(x, y, z), -chain(x, y, z, MOUTH, 0.008), 0.008);
const skinField = (x: number, y: number, z: number) => {
  const a = Math.abs(x);
  let d = smin(ell(x, y, z, [0, 0.95, 0.02], [0.3, 0.27, 0.2]), ell(x, y, z, [0, 0.7, 0.06], [0.32, 0.25, 0.25]), 0.12);
  d = smin(d, ell(a, y, z, [0.115, 1.0, 0.15], [0.115, 0.085, 0.082]), 0.045);
  return smin(d, cone(x, y, z, [0, 1.12, 0.02], [-0.01, 1.32, 0.07], 0.15, 0.14), 0.09);
};
const LAPEL = (s: number): V3[] => [[s * 0.15, 1.2, -0.08], [s * 0.205, 1.13, 0.08], [s * 0.185, 1.02, 0.2], [s * 0.115, 0.86, 0.3], [0.03 + s * 0.02, 0.68, 0.365]];
const robeField = (x: number, y: number, z: number) => {
  const a = Math.abs(x);
  let d = smin(ell(x, y, z, [0, 0.95, 0.01], [0.345, 0.31, 0.24]), ell(x, y, z, [0, 0.69, 0.06], [0.365, 0.29, 0.3]), 0.12);
  d = smin(d, ell(a, y, z, [0.3, 1.04, -0.01], [0.15, 0.14, 0.14]), 0.09);
  const open = Math.max((Math.abs(x - 0.015) - (y - 0.67) * 0.44) * 0.9, 0.67 - y, 0.04 - z);
  d = smax(d, -open, 0.012);
  // legs under the cloth, and the cloth between them
  for (const [k, f] of [[[-0.31, 0.5, 0.46], [-0.33, 0.0, 0.5]], [[0.27, 0.5, 0.5], [0.3, 0.0, 0.54]]] as [V3, V3][]) d = smin(d, smin(cone(x, y, z, [k[0] * 0.55, 0.52, 0.05], k, 0.19, 0.165), cone(x, y, z, k, f, 0.165, 0.15), 0.05), 0.07);
  d = smin(d, ell(x, y, z, [0, 0.36, 0.28], [0.2, 0.3, 0.17]), 0.06);
  // sleeves
  const arm = (s: V3, e: V3, w: V3) => smin(cone(x, y, z, s, e, 0.13, 0.118), cone(x, y, z, e, w, 0.118, 0.096), 0.05);
  d = smin(d, arm([-0.33, 1.03, 0], [-0.52, 0.76, 0.12], [-0.27, 0.665, 0.37]), 0.028);
  d = smin(d, arm([0.33, 1.03, 0], [0.55, 0.83, 0.06], [0.61, 0.73, 0.31]), 0.028);
  d = smin(d, cone(x, y, z, [-0.315, 0.682, 0.322], [-0.262, 0.662, 0.376], 0.118, 0.112), 0.012); // turned-up cuffs
  d = smin(d, cone(x, y, z, [0.598, 0.748, 0.25], [0.612, 0.727, 0.318], 0.118, 0.112), 0.012);
  // folds
  d += 0.0095 * Math.sin(26 * (0.75 * x + y) + 4 * Math.sin(5 * x + 3 * z)) * Math.min(1, Math.max(0, (1.12 - y) * 3)) + 0.005 * Math.sin(38 * (x - 0.5 * y) + 5 * Math.sin(7 * y));
  return smin(d, Math.min(chain(x, y, z, LAPEL(-1), 0.045), chain(x, y, z, LAPEL(1), 0.045)), 0.012);
};
const towelField = (x: number, y: number, z: number) => {
  let d = ell(x, y, z, [0.0, 0.2, -0.01], [0.176, 0.085, 0.176]);
  d = smin(d, ell(x, y, z, [0.03, 0.29, -0.03], [0.135, 0.09, 0.13]), 0.06);
  d = smin(d, chain(x, y, z, [[-0.165, 0.19, 0.04], [-0.1, 0.18, 0.14], [0, 0.195, 0.168], [0.1, 0.235, 0.13], [0.165, 0.29, 0.02]], 0.03), 0.014);
  d = smin(d, chain(x, y, z, [[-0.15, 0.25, 0.03], [-0.06, 0.31, 0.1], [0.06, 0.345, 0.07], [0.14, 0.34, -0.03]], 0.03), 0.014);
  return smin(d, cone(x, y, z, [0.15, 0.2, -0.08], [0.2, -0.03, -0.07], 0.045, 0.034), 0.03);
};
const mesh = (key: string, f: (x: number, y: number, z: number) => number, lo: V3, hi: V3, s: number) => keep(`portrait|${key}`, () => nets(f, lo, hi, s, [0])[0]);
const Skin: React.FC<{ g: THREE.BufferGeometry; mat: THREE.Material }> = ({ g, mat }) => <mesh geometry={g} material={mat} castShadow receiveShadow />;

const spiral = (n = 46): V3[] => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = 0.6 + k * Math.PI * 4.4, r = 0.008 + 0.056 * k; return [r * Math.cos(a), r * Math.sin(a), -0.02 * k]; });
const Head: React.FC = () => (
  <group position={[-0.02, 1.415, 0.12]} rotation={[0.02, -0.2, 0.03]}>
    <Skin g={mesh("head", headField, [-0.36, -0.27, -0.21], [0.36, 0.28, 0.3], 0.005)} mat={clay(SKIN, { rough: 0.5, coat: 0.15 })} />
    <Skin g={mesh("towel", towelField, [-0.24, -0.1, -0.24], [0.26, 0.42, 0.24], 0.006)} mat={clay(ROBE, { rough: 0.95 })} />
    <group position={[-0.055, 0.265, 0.16]} rotation={[-0.35, -0.3, 0]}><Tube name="pt-spiral" pts={spiral()} r={0.015} mat={clay("#F0A9C3", { rough: 0.95 })} /></group>
    <Tube name="pt-mouth" pts={MOUTH.map(([x, y, z]) => [x, y, z - 0.003] as V3)} r={0.0075} mat={clay("#3A2418")} shadow={false} />
    <Tube name="pt-lip" pts={onFace(SMILE.slice(2, 6).map(([x, y]) => [x, y - 0.013] as [number, number]), -0.002)} r={0.0085} mat={clay("#C66A7E", { rough: 0.4 })} shadow={false} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Ball at={[s * 0.066, 0.064, 0.142]} r={[0.037, 0.031, 0.034]} mat={gloss("#FFFDF4")} shadow={false} />
        <Ball at={[s * 0.066 + 0.005, 0.063, 0.169]} r={[0.0155, 0.0165, 0.0085]} mat={gloss("#6B3E1E")} shadow={false} />
        <Ball at={[s * 0.066 + 0.006, 0.063, 0.1755]} r={[0.0082, 0.009, 0.0045]} mat={gloss("#140D0A")} shadow={false} />
        <Ball at={[s * 0.066 + 0.0105, 0.0685, 0.1795]} r={0.0032} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
        {/* heavy lids: he is very pleased with himself */}
        <Ball at={[s * 0.066, s < 0 ? 0.087 : 0.092, 0.144]} r={[0.044, 0.02, 0.038]} rot={[0.1, 0, s * -0.12]} mat={clay("#7F9126", { rough: 0.5 })} />
        <Ball at={[s * 0.066, 0.038, 0.143]} r={[0.04, 0.01, 0.033]} mat={clay("#84962A", { rough: 0.5 })} shadow={false} />
        <Tube name={`pt-brow${s}`} pts={(s < 0 ? [[-0.132, 0.106, 0.128], [-0.08, 0.134, 0.17], [-0.024, 0.107, 0.184]] : [[0.024, 0.118, 0.182], [0.076, 0.165, 0.158], [0.134, 0.138, 0.118]]) as V3[]} r={0.0088} mat={clay("#2A1B12")} shadow={false} />
        <Ball at={[s * 0.302, 0.154, 0.026]} r={[0.02, 0.025, 0.012]} mat={clay("#5E6F1E")} shadow={false} />
        <Ball at={[s * 0.026, -0.021, 0.254]} r={[0.0105, 0.0075, 0.008]} mat={clay("#3E4A14")} shadow={false} />
      </group>
    ))}
  </group>
);

const Paw: React.FC<{ at: V3; dir: V3; up: V3; th: number; pose: "flat" | "open"; s?: number }> = ({ at, dir, up, th, pose, s = 1.75 }) => <group position={at} quaternion={aimHand(dir, up)} scale={s}><mesh geometry={handGeo(pose, th)[0]} material={clay(SKIN, { rough: 0.5, coat: 0.15 })} castShadow receiveShadow /></group>;

const scroll = (n: number, R: number, turns: number, flip = 1): V3[] => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = -0.5 * Math.PI + turns * 2 * Math.PI * k, r = R * (1 - 0.84 * k); return [flip * r * Math.cos(a), r * Math.sin(a), 0]; });
const Chair: React.FC = () => {
  const w = clay(WOOD, { rough: 0.35, coat: 0.5 }), w2 = clay("#7B4122", { rough: 0.35, coat: 0.5 }), X = 0.12;
  const back: V3[] = [[X - 0.64, 0.3, -0.24], [X - 0.67, 0.8, -0.26], [X - 0.62, 1.22, -0.28], [X - 0.5, 1.4, -0.28], [X - 0.28, 1.4, -0.28], [X - 0.12, 1.5, -0.28], [X, 1.57, -0.28], [X + 0.12, 1.5, -0.28], [X + 0.28, 1.4, -0.28], [X + 0.5, 1.4, -0.28], [X + 0.62, 1.22, -0.28], [X + 0.67, 0.8, -0.26], [X + 0.64, 0.3, -0.24]];
  return (
    <group>
      <RBox at={[X, 0.82, -0.36]} size={[1.22, 1.14, 0.12]} r={0.05} mat={clay("#6E3818")} />
      {Array.from({ length: 10 }, (_, i) => { const x = X - 0.54 + 0.12 * i, top = 1.32 + 0.1 * Math.max(0, 1 - Math.abs(x - X) / 0.3); return <Seg key={i} a={[x, 0.3, -0.3]} b={[x, top, -0.3]} r={0.064} mat={clay(i % 2 ? LEATHER : "#A9622F", { rough: 0.45, coat: 0.3 })} />; })}
      <Tube name="pt-back" pts={back} r={0.046} mat={w} /><Tube name="pt-back2" pts={back.map(([x, y, z]) => [X + (x - X) * 0.955, y - 0.035, z + 0.035] as V3)} r={0.016} mat={w2} />
      {[-1, 1].map((s) => <group key={s}><group position={[X + s * 0.575, 1.4, -0.25]}><Tube name={`pt-sc${s}`} pts={scroll(40, 0.085, 1.6, s)} r={0.022} mat={w2} /></group><group position={[X + s * 0.15, 1.56, -0.25]}><Tube name={`pt-sd${s}`} pts={scroll(40, 0.062, 1.4, -s)} r={0.018} mat={w2} /></group></group>)}
      <Ball at={[X, 1.645, -0.26]} r={[0.042, 0.062, 0.035]} mat={w2} />{[-1, 1].map((s) => <Ball key={s} at={[X + s * 0.05, 1.61, -0.25]} r={[0.022, 0.05, 0.022]} rot={[0, 0, -s * 0.7]} mat={w} />)}
      {/* the arms of the chair: a cushion, a big scroll in front, a turned post */}
      {[-0.66, 0.66].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Seg a={[0, 0.575, -0.22]} b={[0, 0.575, 0.34]} r={0.1} mat={clay(LEATHER, { rough: 0.45, coat: 0.3 })} />
          <RBox at={[0, 0.46, 0.06]} size={[0.17, 0.12, 0.66]} r={0.04} mat={w} />
          <group position={[0, 0.41, 0.43]}><Ball at={[0, 0, -0.03]} r={[0.125, 0.125, 0.05]} mat={w} /><Tube name="pt-arm" pts={scroll(60, 0.112, 2.2, x > 0 ? 1 : -1)} r={0.022} mat={w2} /></group>
          {[0.26, 0.2, 0.14, 0.08].map((y, i) => <Ball key={y} at={[0, y, 0.38]} r={[0.1 - 0.012 * (i % 2 ? 2 : 0), 0.036, 0.1 - 0.012 * (i % 2 ? 2 : 0)]} mat={i % 2 ? w2 : w} />)}
          <RBox at={[0, 0.24, 0.0]} size={[0.1, 0.44, 0.7]} r={0.03} mat={clay("#6E3818")} />
        </group>
      ))}
    </group>
  );
};
const Wall: React.FC = () => (
  <>
    <RBox at={[0, 1.2, -1.02]} size={[7, 5, 0.2]} mat={clay("#39608F", { rough: 0.9 })} /><RBox at={[1.72, 1.2, -1.0]} size={[2.2, 5, 0.2]} mat={clay("#1F4776", { rough: 0.9 })} />
    {/* damask: pairs of leaves round a stem */}
    {Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => { const x = -1.25 + i * 0.52 + (j % 2) * 0.26, y = 0.25 + j * 0.4, c = clay(x > 0.62 ? "#34608F" : "#5B82AD", { rough: 0.9 }); return <group key={`${i}${j}`} position={[x, y, x > 0.62 ? -0.898 : -0.918]} scale={0.9 + 0.2 * random(`pw${i}${j}`)}>{[-1, 1].map((s) => [0, 1, 2].map((q) => <Ball key={`${s}${q}`} at={[s * (0.055 + 0.012 * q), -0.07 + 0.075 * q, 0]} r={[0.022, 0.058 - 0.008 * q, 0.006]} rot={[0, 0, -s * (0.95 - 0.25 * q)]} mat={c} shadow={false} />))}<Ball at={[0, 0.14, 0]} r={[0.022, 0.045, 0.006]} mat={c} shadow={false} /><Ball at={[0, -0.02, 0]} r={[0.008, 0.12, 0.005]} mat={c} shadow={false} /></group>; }))}
    <RBox at={[0, -0.05, 0]} size={[7, 0.1, 5]} mat={clay("#7A2450", { rough: 0.95 })} />
    {/* a picture in the picture: bottles */}
    <group position={[-0.72, 1.72, -0.86]}>
      <RBox at={[0, 0, 0]} size={[0.78, 0.66, 0.07]} r={0.025} mat={clay("#8A4A20", { rough: 0.35, coat: 0.5 })} /><RBox at={[0, 0, 0.02]} size={[0.68, 0.56, 0.06]} r={0.012} mat={clay("#D08A3E", { rough: 0.3, coat: 0.5 })} /><RBox at={[0, 0, 0.03]} size={[0.6, 0.48, 0.05]} r={0.006} mat={clay("#173A62")} />
      {([[-0.2, 0.2, 0.036, "#7FA6C4"], [-0.1, 0.13, 0.03, "#E07FA6"], [-0.02, 0.24, 0.024, "#A9B53A"], [0.09, 0.17, 0.04, "#8DB4CF"], [0.2, 0.11, 0.034, "#E07FA6"]] as [number, number, number, string][]).map(([x, h, r, c], i) => <group key={i}><Seg a={[x, -0.2, 0.06]} b={[x, -0.2 + h * 0.6, 0.06]} r={r} mat={gloss(c)} /><Seg a={[x, -0.2 + h * 0.6, 0.06]} b={[x, -0.2 + h + 0.04, 0.06]} r={r * 0.4} mat={gloss(c)} /></group>)}
    </group>
  </>
);

export const OgrePortrait: React.FC = () => {
  const view = shotAt(0, [{ at: 0, c: [0.02, 1.0, 0.1], h: 1.15, yaw: 0.0, pitch: 0.05, fov: 24 }]), robe = clay(ROBE, { rough: 0.95 });
  return (
    <Studio view={view} floor={false} bg="#39608F" at={[0, 0.9, 0.1]} area={1.6} light={2.7} ambient={0.55} keyDir={[-3.0, 4.6, 5.2]} shade={0.85}>
      <Wall /><Chair />
      <Skin g={mesh("skin", skinField, [-0.36, 0.42, -0.2], [0.36, 1.42, 0.34], 0.008)} mat={clay(SKIN, { rough: 0.5, coat: 0.15 })} />
      <Skin g={mesh("robe", robeField, [-0.72, -0.02, -0.28], [0.8, 1.28, 0.74], 0.0095)} mat={robe} />
      <Head />
      {/* the belt and its two ends */}
      <Tube name="pt-belt" pts={[[-0.29, 0.655, 0.2], [-0.21, 0.64, 0.3], [0.03, 0.62, 0.385], [0.23, 0.64, 0.3], [0.3, 0.655, 0.2]]} r={0.03} mat={clay(ROBE2, { rough: 0.95 })} />
      <Ball at={[0.045, 0.62, 0.415]} r={[0.05, 0.042, 0.035]} mat={clay(ROBE2, { rough: 0.95 })} />
      <Tube name="pt-end1" pts={[[0.03, 0.61, 0.42], [0.0, 0.5, 0.47], [-0.03, 0.36, 0.49], [-0.05, 0.2, 0.52]]} r={0.026} mat={clay(ROBE2, { rough: 0.95 })} /><Tube name="pt-end2" pts={[[0.06, 0.61, 0.42], [0.08, 0.5, 0.48], [0.06, 0.38, 0.5]]} r={0.024} mat={clay(ROBE2, { rough: 0.95 })} />
      <Paw at={[-0.225, 0.655, 0.41]} dir={[0.86, -0.22, 0.42]} up={[0.05, 0.62, 0.78]} th={1} pose="flat" /><Paw at={[0.625, 0.705, 0.36]} dir={[0.02, -0.5, 0.86]} up={[0, 0.86, 0.5]} th={-1} pose="open" />
      <group position={[-0.62, 0.16, 0.95]} rotation={[0.1, 0.42, 0.06]}><RBox at={[0, 0, 0]} size={[0.95, 0.07, 0.5]} r={0.02} mat={clay("#8A4A20", { rough: 0.35, coat: 0.4 })} /></group>
    </Studio>
  );
};
