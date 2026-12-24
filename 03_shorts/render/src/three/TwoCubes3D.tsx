// two_cubes: two cubes that show every day of the month (03_shorts/two_cubes: script, FACTS.md). 3D studio (DECISIONS #77); replaces TwoCubes.tsx (v2).
// The cubes are real: every face carries one glyph at a fixed place, a date is shown by turning each cube to the face that has the digit, and `resolve` throws
// when these cubes cannot show it. The same cubes open into flat crosses on the desk. Numbers: tools/non_essential/two_cubes_check.py.
//   hook      two painted wooden cubes on a stand, the mascot beside them: 6 faces, 10 digits, how?
//   problem   the left digit needs four faces, the right one all ten: six fit, four are left over (nothing moves in the pause)
//   insight   the cubes may change places: 13 becomes 31 without a turn; then they open: 12 faces
//   doubles, zero, stuck   seen from above: 1, 2 and 0 go on both; six faces are left for seven digits; the sheet loses 9, 19 and 29
//   trick     a 6 turned over is a 9: the sheet is full; a few dates as proof
//   months    three cubes with letters: the same trick with ս and ո
//   close     find another way; the last flip
// Aik on v1: do not move the cubes before the swap; digits do not fly; less motion that means nothing.
// Colours: pink and teal are the two day cubes, yellow is a face read upside down, red is what does not fit.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { easeInOut, fontLoaded, lerp } from "../theme";
import { PAPER, clamp01, window01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, Lathe, RBox, Seg, Studio, Tag, clay, gloss, shotAt } from "./studio";
import type { BrainPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Flakes } from "./parts/winter";
import { Tick } from "./parts/things";
import RAW from "../data/two_cubes.json";

const BAD = "#E5484D", HI = "#FFD43B", PINK = PAPER.pink, TEAL = "#1E9C8C", WOODY = "#C9A27A", INK = "#2E2933", FACE = "#FFFBF3";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

// ================================================================ the cubes' logic
const SLOTS = ["L", "F", "R", "T", "B", "K"] as const; // in the cross: left, front, right; top above the front, bottom under it, back under that
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), HP = Math.PI / 2;
const turn = (axis: THREE.Vector3, a: number) => new THREE.Quaternion().setFromAxisAngle(axis, a);
const SHOW = { L: turn(Y, HP), F: turn(Y, 0), R: turn(Y, -HP), T: turn(X, HP), B: turn(X, -HP), K: turn(X, 2 * HP) };
const HALF = turn(Z, Math.PI);
type CubeDef = { faces: string[]; color: string };
const DAY: CubeDef[] = [{ faces: ["0", "1", "2", "3", "4", "5"], color: PINK }, { faces: ["0", "1", "2", "6", "7", "8"], color: TEAL }];
// 18 letters on 18 faces. Read as printed, four months cannot be shown (հոկ needs ո and կ, both on the second cube); with the ս face also read as ո all twelve can
const MONTHS = ["հնվ", "փտվ", "մրտ", "ապր", "մյս", "հնս", "հլս", "օգս", "սեպ", "հոկ", "նոյ", "դեկ"];
const FAIL_AS_PRINTED = ["մյս", "հնս", "սեպ", "հոկ"];
const MCUBES: CubeDef[] = [["ն", "ս", "ե", "մ", "ա", "փ"], ["վ", "կ", "ո", "ր", "գ", "լ"], ["յ", "հ", "պ", "տ", "դ", "օ"]].map((f) => ({ faces: f, color: WOODY }));
const FLIPS: Record<string, string> = { "9": "6", "ո": "ս" };
type Pose = { q: THREE.Quaternion; place: number };
type Step = { at: number; dur: number; poses: Pose[] };
const faceOf = (c: CubeDef, ch: string) => {
  const i = c.faces.indexOf(ch);
  if (i >= 0) return { slot: i, flip: false };
  const j = FLIPS[ch] ? c.faces.indexOf(FLIPS[ch]) : -1;
  return j >= 0 ? { slot: j, flip: true } : null;
};
const ordersOf = (n: number): number[][] => (n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
const resolve = (cubes: CubeDef[], text: string, prev: Pose[] | null, first?: number): Pose[] => {
  const chars = [...text];
  const fits = ordersOf(cubes.length).filter((o) => (first === undefined || o[0] === first) && o.every((c, p) => faceOf(cubes[c], chars[p])))
    .sort((a, b) => (prev ? a.filter((c, p) => prev[c].place !== p).length - b.filter((c, p) => prev[c].place !== p).length : 0));
  if (fits.length === 0) throw new Error(`two_cubes: these cubes cannot show "${text}"`);
  return cubes.map((c, i) => { const place = fits[0].indexOf(i), f = faceOf(c, chars[place]) as { slot: number; flip: boolean }, q = SHOW[SLOTS[f.slot]].clone(); return { q: f.flip ? q.premultiply(HALF) : q, place }; });
};
const steps = (cubes: CubeDef[], list: { at: number; show: string; dur?: number; first?: number }[]): Step[] => {
  let prev: Pose[] | null = null;
  return list.map(({ at, show, dur = 0.5, first }, i) => {
    if (i > 0 && at < list[i - 1].at + 0.25) throw new Error(`two_cubes: "${show}" comes less than 0.25 s after "${list[i - 1].show}"`);
    prev = resolve(cubes, show, prev, first);
    return { at, dur, poses: prev };
  });
};
const poseAt = (S: Step[], i: number, t: number) => {
  let n = 0;
  while (n + 1 < S.length && t >= S[n + 1].at) n++;
  const b = S[n].poses[i], a = n > 0 ? S[n - 1].poses[i] : b, k = n > 0 ? easeInOut(clamp01((t - S[n].at) / S[n].dur)) : 1, arc = Math.sin(Math.PI * k);
  return { q: a.q.clone().slerp(b.q, k), place: lerp(a.place, b.place, k), z: a.place === b.place ? 0 : (b.place > a.place ? 1 : -1) * 1.15 * arc, lift: a.q.angleTo(b.q) > 0.01 ? 0.3 * arc : 0 };
};

// ================================================================ glyphs, painted on the faces (textures, made once, after the font has loaded)
const tex = new Map<string, THREE.MeshStandardMaterial>();
const canvasMat = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = tex.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  tex.set(key, m);
  return m;
};
const glyph = (ch: string, color: string) => canvasMat(`${ch}|${color}`, 512, 512, (g) => {
  const digit = /[0-9?]/.test(ch);
  g.font = `800 ${digit ? 420 : 380}px NotoArm`; g.fillStyle = color;
  const ref = g.measureText(digit ? "0" : "ս"), m = g.measureText(ch); // centred on the height of a digit (or of ս), so a half turn keeps 6 / 9 and ս / ո in place
  g.fillText(ch, 256 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 256 + (ref.actualBoundingBoxAscent - ref.actualBoundingBoxDescent) / 2);
});
const Glyph: React.FC<{ ch: string; color?: string; s: number; at?: V3; k?: number }> = ({ ch, color = INK, s, at = [0, 0, 0], k = 1 }) => k <= 0.02 ? null : <mesh position={at} scale={s * k} material={glyph(ch, color)} receiveShadow><planeGeometry args={[1, 1]} /></mesh>;
const mixH = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(clamp01(k) * 10) / 10).getHexString()}`;

// one face: a coloured wooden tile with a cream plate and its glyph, facing +z, 1 x 1
type FaceP = { ch: string; on: number; fill?: string; edge?: string; big?: number };
const Tile: React.FC<{ f: FaceP; color: string }> = ({ f, color }) => (
  <group scale={f.big ?? 1}>
    <RBox at={[0, 0, -0.045]} size={[0.985, 0.985, 0.09]} r={0.035} mat={clay(f.edge ?? color, { rough: 0.5, coat: 0.25 })} />
    <RBox at={[0, 0, -0.006]} size={[0.83, 0.83, 0.03]} r={0.014} mat={clay(f.fill ?? FACE, { rough: 0.65 })} />
    <Glyph ch={f.ch} s={0.84} at={[0, 0, 0.0105]} k={f.on} />
  </group>
);
// six hinged tiles: flat 0 = the closed cube round the origin, 1 = the cross facing +z with its front tile at the origin
const Cube: React.FC<{ faces: FaceP[]; color: string; flat?: number }> = ({ faces, color, flat = 0 }) => {
  const a = (1 - flat) * HP, tile = (i: number) => <Tile f={faces[i]} color={color} />;
  return (
    <group position={[0, 0, 0.5 * (1 - flat)]}>
      {flat < 0.02 ? <RBox at={[0, 0, -0.5]} size={[0.93, 0.93, 0.93]} r={0.05} mat={clay(color, { rough: 0.5 })} /> : null}
      {tile(1)}
      <group position={[-0.5, 0, 0]} rotation={[0, -a, 0]}><group position={[-0.5, 0, 0]}>{tile(0)}</group></group>
      <group position={[0.5, 0, 0]} rotation={[0, a, 0]}><group position={[0.5, 0, 0]}>{tile(2)}</group></group>
      <group position={[0, 0.5, 0]} rotation={[-a, 0, 0]}><group position={[0, 0.5, 0]}>{tile(3)}</group></group>
      <group position={[0, -0.5, 0]} rotation={[a, 0, 0]}><group position={[0, -0.5, 0]}>{tile(4)}</group><group position={[0, -1, 0]} rotation={[a, 0, 0]}><group position={[0, -0.5, 0]}>{tile(5)}</group></group></group>
    </group>
  );
};

// ================================================================ times
const times = (S: Timeline) => {
  const stuck3 = S.at("stuck", "3-ից");
  const drops: { cube: number; slot: number; at: number }[] = [
    { cube: 0, slot: 1, at: S.at("doubles", "1-ը") }, { cube: 1, slot: 1, at: S.at("doubles", "1-ը") + 0.25 }, { cube: 0, slot: 2, at: S.at("doubles", "2-ը") }, { cube: 1, slot: 2, at: S.at("doubles", "2-ը") + 0.25 },
    { cube: 0, slot: 0, at: S.at("zero", "զրոն", 0) }, { cube: 1, slot: 0, at: S.at("zero", "երկուսի") },
    ...[3, 4, 5].map((slot, i) => ({ cube: 0, slot, at: stuck3 + i * 0.2 })), ...[3, 4, 5].map((slot, i) => ({ cube: 1, slot, at: stuck3 + 0.6 + i * 0.2 })),
  ];
  return {
    h01: S.at("hook", "1-ից"), h31: S.at("hook", "31-ը"), six: S.at("hook", "6"), ten: S.at("hook", "10"), howQ: S.at("hook", "Ինչպե՞ս"),
    problem: S.beat("problem"), p05: S.at("problem", "զրո"), leftNeeds: S.at("problem", "Ձախ"), rightNeeds: S.at("problem", "աջը"), any: S.at("problem", "ցանկացածը"), all10: S.at("problem", "բոլոր"), only6: S.at("problem", "միայն", 1), think: S.at("problem", "Կանգնեցրու"),
    insight: S.beat("insight"), swap: S.at("insight", "տեղերով"), open: S.at("insight", "12"),
    doubles: S.beat("doubles"), d11: S.at("doubles", "11-ից"), d22: S.at("doubles", "22-ից"),
    zero: S.beat("zero"), nine: S.at("zero", "տարբեր"), sixFaces: S.at("zero", "ընդամենը"),
    stuck: S.beat("stuck"), out: S.at("stuck", "Մեկը"), sheet: S.at("stuck", "Եթե"), lost: [S.at("stuck", "9-ը,"), S.at("stuck", "19-ը"), S.at("stuck", "29-ը")], left28: S.at("stuck", "28-ը"), dead: S.at("stuck", "փակուղի"),
    trick: S.beat("trick"), look6: S.at("trick", "6-ին"), over: S.at("trick", "Գլխիվայր"), flip: S.at("trick", "շրջիր"), is9: S.at("trick", "9"), all: S.at("trick", "բոլոր"),
    months: S.beat("months"), letters: S.at("months", "18", 0), faces: S.at("months", "18", 1), no: S.at("months", "որևէ"), clash: S.at("months", "հայտնվում"), mflip: S.at("months", "շրջիր"),
    close: S.beat("close"), ways: S.at("close", "10"), find: S.at("close", "Գտիր"), fold: S.at("close", "Իսկ"), last: S.at("close", "գլխիվայր"), end: S.beat("close").end,
    drops,
  };
};
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };
const PAY = ["09", "25", "30", "29"]; // the payoff in the pause after the trick
const payAt = (T: Tm) => { const t0 = T.all + 0.9, step = (T.months.start - 0.7 - t0) / (PAY.length - 1); return PAY.map((d, i) => ({ d, at: t0 + i * step })); };
// the cubes change places for the first time in the swap; the hook starts with teal on the left, so that the swap puts pink there, as the crosses need
const daySteps = (T: Tm): Step[] => steps(DAY, [
  { at: 0, show: "25", first: 1 }, { at: T.h01 - 0.15, show: "01" }, { at: T.p05 - 0.1, show: "05", dur: 0.6 }, { at: T.insight.start, show: "13", dur: 0.6 },
  { at: T.swap - 0.1, show: "31", dur: 1.3, first: 0 }, // a pure swap: 13 becomes 31 without turning either cube
  { at: T.trick.start - 0.3, show: "16", dur: 0.1 }, { at: T.flip - 0.25, show: "19", dur: 1.1 }, ...payAt(T).map(({ d, at }) => ({ at, show: d, dur: 0.55 })),
  { at: T.fold - 0.2, show: "06", dur: 0.1 }, { at: T.last - 0.1, show: "09", dur: 0.8 },
]);
const monthSteps = (T: Tm): Step[] => steps(MCUBES, [
  { at: T.months.start, show: "հնվ", first: 2 }, { at: T.letters + 0.4, show: "դեկ", dur: 0.6 }, { at: T.no, show: "հսկ", dur: 0.6 }, { at: T.mflip - 0.1, show: "հոկ", dur: 1.0 },
]);

// ================================================================ the set: a desk, a window with snow, the mascot. The desk top is y 0; a cube is CS wide
const CS = 0.6, GAP = 1.17;
const Window: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0.1, 1.45, -2.1]}>
    <RBox at={[0, 0, -0.06]} size={[2.5, 1.9, 0.04]} r={0.01} mat={clay("#A9CDE6", { emissive: "#A9CDE6", glow: 0.35, rough: 1 })} shadow={false} />
    <group position={[0, 0, -0.035]}><Ball at={[-0.7, -1.02, 0]} r={[0.9, 0.42, 0.02]} mat={clay("#F3F7FB")} shadow={false} /><Ball at={[0.6, -1.05, 0]} r={[1.0, 0.36, 0.02]} mat={clay("#E4ECF5")} shadow={false} /></group>
    <Flakes t={t} box={[[-1.2, -0.9, -0.02], [1.2, 0.95, 0.02]]} n={46} r={0.022} v={0.22} wind={0.1} />
    {[[0, 0.98, 2.7, 0.12], [0, -0.98, 2.9, 0.14], [-1.29, 0, 0.12, 2.0], [1.29, 0, 0.12, 2.0], [0, 0, 0.07, 1.9], [0, 0.18, 2.5, 0.06]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.03]} size={[w, h, i === 1 ? 0.24 : 0.12]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}
  </group>
);
const Desk: React.FC<{ t: number; bare?: boolean }> = ({ t, bare }) => (
  <group>
    <RBox at={[0, -0.09, 0.2]} size={[5.4, 0.18, 3.6]} r={0.05} mat={clay("#D8AE80", { rough: 0.6, coat: 0.15 })} />
    {[-1.0, -0.35, 0.3, 0.95, 1.6].map((z) => <RBox key={z} at={[0, 0.0005, z]} size={[5.3, 0.003, 0.012]} r={0.001} mat={clay("#C2966A")} shadow={false} />)}
    <RBox at={[0, 1.4, -2.2]} size={[9, 6, 0.1]} mat={clay("#F3E3CF", { rough: 1 })} />
    {bare ? null : <>
      <Window t={t} />
      <group position={[-1.32, 0, -0.75]}><Lathe at={[0, 0, 0]} name="tc-pot" pts={[[0, 0], [0.15, 0], [0.16, 0.02], [0.16, 0.36], [0.14, 0.36], [0.14, 0.05], [0, 0.05]]} mat={gloss("#5B6BB5")} />{["#F2C230", "#7FA36B", "#C9765A"].map((c, i) => <Seg key={c} a={[-0.05 + 0.05 * i, 0.08, 0.02 * i]} b={[-0.12 + 0.13 * i, 0.66 + 0.05 * i, -0.03 + 0.03 * i]} r={0.022} mat={clay(c)} />)}</group>
    </>}
  </group>
);
const Stand: React.FC<{ n: number; k?: number; s?: number }> = ({ n, k = 1, s = CS }) => k <= 0.02 ? null : (
  <group scale={[1, k, 1]}><RBox at={[0, 0.055, 0]} size={[(n * GAP + 0.18) * s, 0.11, 1.32 * s]} r={0.03} mat={clay("#A87B50", { rough: 0.55, coat: 0.2 })} /><RBox at={[0, 0.13, 0.62 * s]} size={[(n * GAP + 0.18) * s, 0.09, 0.05]} r={0.018} mat={clay("#A87B50", { rough: 0.55, coat: 0.2 })} /></group>
);
const STANDY = 0.11 + CS / 2;
const plainDay = (c: number): FaceP[] => DAY[c].faces.map((ch) => ({ ch, on: 1 }));
// the two day cubes on their stand
const Pair: React.FC<{ t: number; D: Step[]; face?: (c: number, k: number) => FaceP; at?: V3; lean?: number }> = ({ t, D, face, at = [0, 0, 0], lean = 0 }) => (
  <group position={at}>
    <Stand n={2} />
    {DAY.map((c, i) => { const p = poseAt(D, i, t); return (
      <group key={i} position={[((p.place - 0.5) * GAP + Math.sign(p.place - 0.5) * p.lift * 0.45) * CS, STANDY + p.lift * CS + 0.1 * Math.abs(p.z) * CS, p.z * CS]} rotation={[0, lean, 0]}><group quaternion={p.q} scale={CS}><Cube faces={face ? SLOTS.map((_, k) => face(i, k)) : plainDay(i)} color={c.color} /></group></group>
    ); })}
  </group>
);
const Host: React.FC<{ at: V3; yaw?: number; s?: number; pose: BrainPose; think?: number; t: number }> = ({ at, yaw = 0, s = 0.72, pose, think = 0, t }) => (
  <BrainToy at={at} yaw={yaw} scale={s} pose={{ ...pose, roll: (pose.roll ?? 0) + 0.05 * think * Math.sin(t * 2.2), arms: think > 0.4 ? [[-0.5, -0.12, 0.12], [0.16 + 0.02 * Math.sin(t * 5), -0.02, 0.34]] : pose.arms }} />
);
const Q: React.FC<{ at: V3; k: number; t: number }> = ({ at, k, t }) => k <= 0.02 ? null : <group position={at} rotation={[0, 0.35 * Math.sin(t * 2), 0]} scale={k}><mesh material={clay(HI, { rough: 0.35, emissive: HI, glow: 0.2 })} castShadow position={[0, 0.17, 0]} rotation={[0, 0, -0.9]}><torusGeometry args={[0.1, 0.034, 14, 40, 4.1]} /></mesh><Seg a={[0.0, 0.07, 0]} b={[0, 0.01, 0]} r={0.034} mat={clay(HI, { rough: 0.35, emissive: HI, glow: 0.2 })} /><Ball at={[0, -0.085, 0]} r={0.04} mat={clay(HI, { rough: 0.35, emissive: HI, glow: 0.2 })} /></group>;

// a small wooden token with a digit, standing or lying (facing +z before the parent turns it)
const Token: React.FC<{ ch: string; at: V3; s: number; edge?: string; fill?: string; ink?: string; k?: number; empty?: boolean }> = ({ ch, at, s, edge = "#B98A5E", fill = FACE, ink = INK, k = 1, empty }) => k <= 0.02 ? null : (
  <group position={at} scale={s * k}>
    <RBox at={[0, 0, -0.06]} size={[1, 1, 0.14]} r={0.05} mat={clay(edge, { rough: 0.6 })} />
    {empty ? <RBox at={[0, 0, 0.004]} size={[0.8, 0.8, 0.02]} r={0.008} mat={clay("#7A5638", { rough: 0.95 })} shadow={false} /> : <><RBox at={[0, 0, 0.004]} size={[0.84, 0.84, 0.03]} r={0.012} mat={clay(fill, { rough: 0.7 })} /><Glyph ch={ch} s={0.88} at={[0, 0, 0.022]} color={ink} /></>}
  </group>
);

// an easel behind the cubes: whatever has to be read stands above them, not in front
const Easel: React.FC<{ w: number; h: number; y: number; k: number; children: React.ReactNode }> = ({ w, h, y, k, children }) => k <= 0.02 ? null : (
  <group position={[0, y - 0.25 * (1 - k), -0.52]} scale={[k, k, 1]}>
    <RBox at={[0, 0, -0.04]} size={[w + 0.13, h + 0.13, 0.05]} r={0.022} mat={clay("#A87B50", { rough: 0.55, coat: 0.2 })} />
    {[-1, 1].map((q) => <Seg key={q} a={[q * (w / 2 - 0.12), -h / 2, -0.06]} b={[q * (w / 2 - 0.02), -y + 0.02, -0.02]} r={0.026} mat={clay("#A87B50", { rough: 0.55 })} />)}
    {children}
  </group>
);

// ================================================================ hook and problem
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const D = daySteps(T), six = pop(t, T.six - 0.05), q = pop(t, T.howQ), th = ramp(t, T.six, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.17, 0.56, 0.1], h: 1.78, yaw: -0.3, pitch: 0.17 }, { at: 0, dur: 5.4, c: [0.16, 0.56, 0.1], h: 1.68, yaw: -0.02 }, { at: T.six - 0.9, dur: 1.6, c: [0.17, 0.42, 0.35], h: 1.85, yaw: 0.14, pitch: 0.3 }]);
  // on "6 faces" the right cube lifts off and shows its sides once
  const spin = smooth((t - T.six + 0.3) / 1.5), up = Math.sin(Math.PI * spin);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.2]} area={2.4} floor={false} bg="#F3E3CF">
        <Desk t={t} />
        <Stand n={2} />
        {DAY.map((c, i) => { const p = poseAt(D, i, t), sp = i === 0 ? spin : 0, u = i === 0 ? up : 0; return <group key={i} position={[((p.place - 0.5) * GAP + Math.sign(p.place - 0.5) * p.lift * 0.45) * CS + 0.08 * u, STANDY + p.lift * CS + 0.3 * u, 0.12 * u]} rotation={[0.5 * u, -Math.PI * 2 * sp, 0]}><group quaternion={p.q} scale={CS}><Cube faces={plainDay(i)} color={c.color} /></group></group>; })}
        <Host t={t} at={[0.98, 0, -0.1]} yaw={-0.42} s={0.62} think={th} pose={{ face: { smile: th > 0.5 ? 0.1 : 0.8, look: [-0.8, th > 0.5 ? 0.6 : -0.1], brow: th * 0.7 } }} />
        <Q at={[1.0, 0.9, 0.0]} k={q} t={t} />
        {/* the ten digits, on the desk before the stand */}
        <group position={[0.14, 0.075, 0.92]} rotation={[-0.8, 0, 0]}>{Array.from({ length: 10 }, (_, d) => <Token key={d} ch={String(d)} at={[(d - 4.5) * 0.192, 0, 0]} s={0.18} k={pop(t, T.ten - 0.35 + d * 0.05)} />)}</group>
      </Studio>
      <Tag p={[GAP * CS * 0.5 + 0.05, 0.95, 0.2]} view={cam} dx={10} dy={-95} on={six * (1 - ramp(t, T.ten + 1.6, 0.3) * 0)} size={52} bg="#F9C6DA">6 նիստ</Tag>
      <Tag p={[0.14, 0.05, 1.1]} view={cam} dy={62} on={pop(t, T.ten + 0.15)} size={52}>10 թվանշան</Tag>
    </>
  );
};
const Problem: React.FC<ShotP> = ({ t, T }) => {
  const D = daySteps(T), over = ramp(t, T.all10 + 0.9, 0.3), th = ramp(t, T.think, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.16, 0.5, 0.3], h: 1.8, yaw: 0.12, pitch: 0.2 }, { at: T.problem.start, dur: 6, c: [0.14, 0.44, 0.35], h: 1.72, yaw: -0.06, pitch: 0.28 }, { at: T.all10 - 0.4, dur: 2.2, c: [0.14, 0.38, 0.45], h: 1.78, yaw: 0.04, pitch: 0.36 }]);
  const xL = -GAP * CS * 0.5, xR = GAP * CS * 0.5;
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.3]} area={2.4} floor={false} bg="#F3E3CF">
        <Desk t={t} />
        <Pair t={t} D={D} />
        <Host t={t} at={[0.98, 0, -0.2]} yaw={-0.35} s={0.6} think={th} pose={{ face: { smile: over > 0.5 ? -0.3 : 0.5, look: [-0.7, -0.2 + 0.7 * th], brow: 0.5 * over } }} />
        <Q at={[1.0, 0.86, -0.1]} k={pop(t, T.think + 0.1)} t={t} />
        {/* what each place needs: four digits on the left, all ten on the right, whose cube has six faces */}
        <group position={[xL, 0.155, 0.76]} rotation={[-0.75, 0, 0]}>{[0, 1, 2, 3].map((d) => <Token key={d} ch={String(d)} at={[(d % 2 - 0.5) * 0.2, (0.5 - Math.floor(d / 2)) * 0.2, 0]} s={0.185} edge={TEAL} k={pop(t, T.leftNeeds + 0.9 + d * 0.5)} />)}</group>
        <group position={[xR + 0.02, 0.155, 0.76]} rotation={[-0.75, 0, 0]}>{[0, 1, 2, 3, 4, 5].map((k) => { const full = t >= T.all10 + k * 0.12; return <Token key={k} ch={String(k)} at={[((k % 3) - 1) * 0.2, (0.5 - Math.floor(k / 3)) * 0.2, 0]} s={0.185} edge={PINK} k={ramp(t, T.rightNeeds, 0.35)} empty={!full} />; })}</group>
        <group position={[xR + 0.02, 0.075, 1.36]} rotation={[-0.75, 0, 0]}>{[6, 7, 8, 9].map((d, i) => <Token key={d} ch={String(d)} at={[(i - 1.5) * 0.2, 0, 0]} s={0.185} edge={BAD} fill="#FBE3E3" ink={BAD} k={pop(t, T.all10 + 0.95 + i * 0.1)} />)}</group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.p05) * (1 - ramp(t, T.leftNeeds - 0.2, 0.25))} size={60}>5 = 05</Tag>
      <Tag x={540} y={236} on={pop(t, T.all10) * (1 - ramp(t, T.think - 0.1, 0.25))} size={54} bg="#FBE3E3" line={BAD}>10 թվանշան, 6 նիստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.think + 0.05)} size={64} bg={HI}>ինչպե՞ս</Tag>
    </>
  );
};
const Swap: React.FC<ShotP> = ({ t, T }) => {
  const D = daySteps(T), done = ramp(t, T.swap + 1.2, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0.16, 0.52, 0.1], h: 1.7, yaw: -0.2, pitch: 0.16 }, { at: T.swap - 0.4, dur: 1.8, c: [0.16, 0.5, 0.15], h: 1.66, yaw: 0.1, pitch: 0.32 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.2]} area={2.4} floor={false} bg="#F3E3CF">
        <Desk t={t} /><Pair t={t} D={D} />
        <Host t={t} at={[1.0, 0, -0.2]} yaw={-0.4} s={0.62} pose={{ hop: 0.06 * done * Math.abs(Math.sin(t * 5)), arms: done > 0.3 ? [[-0.5, 0.35, 0.1], [0.5, 0.35, 0.1]] : [[-0.52, -0.05, 0.2], [0.5, -0.12, 0.12]], face: { smile: 0.4 + 0.6 * done, look: [-0.8, -0.1], open: 0.3 * done, brow: 0.4 } }} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.swap)} size={58} bg={HI}>{done > 0.4 ? "13 → 31" : "տեղերով փոխել"}</Tag>
    </>
  );
};

// ================================================================ the crosses on the desk, seen from above
const NS = 0.3; // a face of the open cross
const NX = [-0.52, 0.52], NZ = -0.2;
const flatOf = (t: number, T: Tm) => Math.max(easeInOut(clamp01((t - T.open + 0.15) / 1.15)) * (t < T.trick.start ? 1 : 0), easeInOut(clamp01((t - T.close.start) / 0.95)) * (1 - easeInOut(clamp01((t - T.fold) / 0.95))));
const FaceDown: React.FC<{ t: number; T: Tm; close?: boolean }> = ({ t, T, close }) => {
  const flat = flatOf(t, T);
  return (
    <>
      {DAY.map((c, i) => {
        const faces = SLOTS.map((_, k): FaceP => {
          const drop = T.drops.find((x) => x.cube === i && x.slot === k), last = k >= 3;
          const on = close ? 1 : drop ? (t < drop.at ? 1 - ramp(t, T.open - 0.1, 0.35) : Math.min(1.1, pop(t, drop.at))) : 1;
          const six = i === 1 && !close ? Math.sin(Math.PI * clamp01((t - T.sixFaces - k * 0.08) / 0.4)) : 0, free = last && !close ? Math.sin(Math.PI * clamp01((t - T.stuck.start - 0.1 - (k - 3 + i * 3) * 0.08) / 0.4)) : 0;
          return { ch: close && last ? "?" : c.faces[k], on, fill: close && last ? "#F1E4D2" : undefined, big: 1 + 0.1 * Math.max(six, free) };
        });
        // the closed cube stands on the desk; opening, it lies down with its front tile up
        return <group key={i} position={[lerp((i - 0.5) * GAP * CS, NX[i], flat), lerp(CS / 2, 0.03, flat), lerp(0.1, NZ, flat)]} rotation={[-HP * flat, 0, 0]} scale={lerp(CS, NS, flat)}><Cube faces={faces} color={c.color} flat={flat} /></group>;
      })}
    </>
  );
};
const PairTok: React.FC<{ a: string; b: string; at: V3; s: number; k: number }> = ({ a, b, at, s, k }) => <><Token ch={a} at={[at[0] - s * 0.51, at[1], at[2]]} s={s} edge={PINK} k={k} /><Token ch={b} at={[at[0] + s * 0.51, at[1], at[2]]} s={s} edge={TEAL} k={k} /></>;

// the month as a paper sheet; 9, 19, 29 are red when lost and yellow when they are back. One texture for each state
const SHEET = { w: 1.72, h: 0.86 };
const Sheet: React.FC<{ lost: number; back: boolean; now?: number; sum: number }> = ({ lost, back, now = 0, sum }) => {
  const key = `sheet|${lost}|${back}|${now}|${sum}`;
  const m = canvasMat(key, 1376, 688, (g) => {
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 1376, 688);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (let d = 1; d <= 31; d++) {
      const x = 72 + ((d - 1) % 11) * 123, y = 96 + Math.floor((d - 1) / 11) * 156, i = [9, 19, 29].indexOf(d), bad = i >= 0 && i < lost && !back, good = i >= 0 && back;
      if (good || bad || d === now) { g.fillStyle = good || d === now ? HI : "#FBE3E3"; g.beginPath(); g.roundRect(x - 54, y - 62, 108, 124, 20); g.fill(); }
      if (d === now) { g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); }
      g.fillStyle = bad ? BAD : INK; g.font = "800 74px NotoArm"; g.fillText(String(d), x, y + 4);
      if (bad) { g.strokeStyle = BAD; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 46, y + 44); g.lineTo(x + 46, y - 44); g.stroke(); }
    }
    if (sum > 0) { g.fillStyle = sum > 1 ? HI : "#FBE3E3"; g.beginPath(); g.roundRect(368, 548, 640, 118, 30); g.fill(); g.fillStyle = sum > 1 ? INK : BAD; g.font = "850 84px NotoArm"; g.fillText(sum > 1 ? "28 + 3 = 31 օր" : "31 - 3 = 28 օր", 688, 612); }
  });
  return <group><RBox at={[0, 0, -0.012]} size={[SHEET.w + 0.05, SHEET.h + 0.05, 0.02]} r={0.008} mat={clay("#FFFFFF", { rough: 0.9 })} /><mesh material={m} position={[0, 0, 0.002]} receiveShadow><planeGeometry args={[SHEET.w, SHEET.h]} /></mesh></group>;
};
const ROWZ = 0.72;
const Above: React.FC<ShotP> = ({ t, T }) => {
  const sh = smooth((t - T.sheet + 0.2) / 0.55), sad = ramp(t, T.out, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.16, 0.5, 0.15], h: 1.66, yaw: 0.1, pitch: 0.32 }, { at: T.open - 0.35, dur: 1.5, c: [0, 0.05, 0.22], h: 1.95, yaw: 0, pitch: 1.0 }, { at: T.doubles.start, dur: 9, c: [0, 0.05, 0.26], h: 1.86, yaw: 0.06, pitch: 1.05 }, { at: T.zero.start, dur: 9, c: [0, 0.05, 0.3], h: 1.95, yaw: -0.06, pitch: 1.05 }, { at: T.stuck.start, dur: 6, c: [0, 0.05, 0.24], h: 1.88, yaw: 0.04, pitch: 1.05 }, { at: T.sheet - 0.4, dur: 1.0, c: [0, 0.05, 0.44], h: 2.2, yaw: 0, pitch: 1.05 }, { at: T.sheet + 0.7, dur: 7, c: [0, 0.05, 0.44], h: 2.1, yaw: -0.04, pitch: 1.05 }]);
  const lost = T.lost.filter((x) => t >= x).length;
  return (
    <>
      <Studio view={cam} at={[0, 0.1, 0.1]} area={2.4} floor={false} bg="#D8AE80">
        <Desk t={t} bare />
        <FaceDown t={t} T={T} />
        <group position={[0.98, 0.02, 0.56]} rotation={[-0.9, 0, 0]}><Host t={t} at={[0, 0, 0]} yaw={-0.3} s={0.44} think={sad} pose={{ face: { smile: sad > 0.4 ? -0.7 : 0.5, look: [-0.8, 0.5], worry: sad, brow: 0.3 } }} /></group>
        <group rotation={[-HP + 0.015, 0, 0]} position={[0, 0.045, ROWZ]}>
          {/* the digits still without a face; one leaves the row when its last copy is on a cube */}
          {Array.from({ length: 10 }, (_, d) => {
            const mine = T.drops.filter((x) => DAY[x.cube].faces[x.slot] === String(d)), gone = d === 9 ? ramp(t, T.sheet - 0.1, 0.3) : ramp(t, Math.max(...mine.map((x) => x.at)), 0.3), red = d === 9 && t >= T.out;
            return <Token key={d} ch={String(d)} at={[(d - 4.5) * 0.192, 0, 0]} s={0.18} k={ramp(t, T.open + 0.5, 0.4) * (1 - gone) * (red ? 1.12 : 1)} edge={red ? BAD : undefined} fill={red ? "#FBE3E3" : undefined} ink={red ? BAD : undefined} />;
          })}
          <PairTok a="1" b="1" at={[-0.42, -0.27, 0]} s={0.2} k={pop(t, T.d11 - 0.05) * (1 - ramp(t, T.zero.start - 0.1, 0.25))} />
          <PairTok a="2" b="2" at={[0.38, -0.27, 0]} s={0.2} k={pop(t, T.d22 - 0.05) * (1 - ramp(t, T.zero.start - 0.1, 0.25))} />
          {Array.from({ length: 9 }, (_, i) => <PairTok key={i} a="0" b={String(i + 1)} at={[i < 5 ? (i - 2) * 0.33 : (i - 6.5) * 0.33, i < 5 ? -0.23 : -0.41, 0]} s={0.145} k={ramp(t, T.nine - 0.9, 0.4) * (1 - ramp(t, T.stuck.start - 0.1, 0.25))} />)}
        </group>
        {sh > 0.01 ? <group position={[0, 0.03 + 0.3 * (1 - sh), 1.07 + 1.1 * (1 - sh)]} rotation={[-HP + 0.03, 0, 0]}><Sheet lost={lost} back={false} sum={t >= T.left28 ? 1 : 0} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.open) * (1 - ramp(t, T.doubles.start, 0.25))} size={60}>12 նիստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.nine) * (1 - ramp(t, T.stuck.start - 0.1, 0.25))} size={52}>9 թվանշան &gt; 6 նիստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.stuck.start + 2.4) * (1 - ramp(t, T.dead - 0.2, 0.25))} size={52} bg="#FBE3E3" line={BAD}>7 թվանշան, 6 նիստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.dead - 0.05)} size={64} bg="#FBE3E3" line={BAD}>փակուղի</Tag>
    </>
  );
};

// ================================================================ the trick
const Trick: React.FC<ShotP> = ({ t, T }) => {
  const D = daySteps(T), glow = smooth((t - T.flip) / 0.5), all = t >= T.all, joy = ramp(t, T.is9, 0.4), now = payAt(T).filter((s) => t >= s.at + 0.2).pop();
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0.48, 0.2], h: 1.1, yaw: 0.05, pitch: 0.1 }, { at: T.trick.start, dur: 2.4, c: [0.33, 0.42, 0.25], h: 0.86, yaw: 0.02, pitch: 0.07 }, { at: T.all - 0.8, dur: 1.1, c: [0.05, 0.86, 0], h: 2.12, yaw: -0.08, pitch: 0.12 }, { at: T.all + 0.5, dur: 5, c: [0.05, 0.86, 0], h: 2.02, yaw: 0.07, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.3]} area={2.4} floor={false} bg="#F3E3CF">
        <Desk t={t} />
        <Pair t={t} D={D} face={(c, k) => ({ ch: DAY[c].faces[k], on: 1, fill: DAY[c].faces[k] === "6" && glow > 0 ? mixH(FACE, HI, glow) : undefined })} />
        <Host t={t} at={[0.98, 0, 0.0]} yaw={-0.4} s={0.6} pose={{ hop: 0.09 * joy * Math.abs(Math.sin(t * 5)), roll: 0, arms: joy > 0.3 ? [[-0.5, 0.38, 0.1], [0.5, 0.38, 0.1]] : undefined, face: { smile: 0.3 + 0.7 * joy, open: 0.45 * joy, look: [-0.8, -0.1], brow: 0.8 } }} />
        <Easel w={SHEET.w} h={SHEET.h} y={1.3} k={smooth((t - T.all + 0.8) / 0.5)}><Sheet lost={3} back={all} now={now ? Number(now.d) : 0} sum={t >= T.all + 0.5 ? 2 : 1} /></Easel>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.is9 - 0.1) * (1 - ramp(t, T.all - 1.0, 0.2))} size={60} bg={HI}>շրջված 6-ը 9 է</Tag>
    </>
  );
};

// ================================================================ the months
const MS = 0.5;
const MonthBoard: React.FC<{ bad: boolean; good: boolean; line: string }> = ({ bad, good, line }) => {
  const m = canvasMat(`mon|${bad}|${good}|${line}`, 1376, 560, (g) => {
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 1376, 560); g.textAlign = "center"; g.textBaseline = "middle";
    MONTHS.forEach((s, i) => {
      const x = 124 + (i % 6) * 226, y = 104 + Math.floor(i / 6) * 160, f = FAIL_AS_PRINTED.includes(s);
      if (f && (bad || good)) { g.fillStyle = good ? HI : "#FBE3E3"; g.beginPath(); g.roundRect(x - 102, y - 66, 204, 132, 24); g.fill(); }
      g.fillStyle = f && bad ? BAD : INK; g.font = "800 82px NotoArm"; g.fillText(s, x, y + 2);
      if (f && bad) { g.strokeStyle = BAD; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 90, y + 40); g.lineTo(x + 90, y - 40); g.stroke(); }
    });
    if (line) { g.fillStyle = good ? HI : bad ? "#FBE3E3" : "#EFE7DA"; g.beginPath(); g.roundRect(288, 396, 800, 126, 30); g.fill(); g.fillStyle = bad ? BAD : INK; g.font = "850 84px NotoArm"; g.fillText(line, 688, 464); }
  });
  return <group><RBox at={[0, 0, -0.012]} size={[1.77, 0.75, 0.02]} r={0.008} mat={clay("#FFFFFF", { rough: 0.9 })} /><mesh material={m} position={[0, 0, 0.002]} receiveShadow><planeGeometry args={[1.72, 0.7]} /></mesh></group>;
};
const Letters: React.FC<ShotP> = ({ t, T }) => {
  const M = monthSteps(T), clash = easeInOut(window01(t, T.clash, T.mflip - 0.1, 0.5)), fixed = t >= T.mflip + 0.85, bad = t >= T.no && !fixed;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.76, 0], h: 2.05, yaw: -0.14, pitch: 0.12 }, { at: T.months.start, dur: 8, c: [0.05, 0.76, 0], h: 1.94, yaw: 0.07, pitch: 0.13 }, { at: T.clash - 0.3, dur: 1.2, c: [0.12, 0.66, 0.05], h: 1.66, yaw: 0.14, pitch: 0.14 }, { at: T.mflip - 0.5, dur: 1.2, c: [0.05, 0.76, 0], h: 1.9, yaw: -0.03, pitch: 0.12 }]);
  const line = fixed ? "12 ամիս 12-ից" : bad ? "8 ամիս 12-ից" : t >= T.faces ? "18 տառ, 18 նիստ" : t >= T.letters ? "18 տառ" : "";
  return (
    <Studio view={cam} at={[0, 0.4, 0.3]} area={2.4} floor={false} bg="#F3E3CF">
      <Desk t={t} />
      <Stand n={3} s={MS} />
      {MCUBES.map((c, i) => {
        const p = poseAt(M, i, t), q = i === 1 ? p.q.clone().premultiply(turn(Y, -0.5 * clash)) : p.q.clone();
        return (
          <group key={i} position={[(p.place - 1) * GAP * MS, 0.11 + MS / 2 + p.lift * MS + 0.06 * (i === 1 ? clash : 0), p.z * MS + 0.1 * (i === 1 ? clash : 0)]} quaternion={q} scale={MS}>
            <Cube color={c.color} faces={c.faces.map((ch): FaceP => {
              const red = i === 1 && (ch === "կ" || ch === "ո") && clash > 0.05, wrong = i === 0 && ch === "ս" ? (t >= T.mflip ? 0 : ramp(t, T.no + 0.4, 0.4)) : 0, turned = i === 0 && ch === "ս" ? ramp(t, T.mflip, 0.5) : 0;
              return { ch, on: 1, edge: red ? BAD : undefined, fill: turned > 0 ? mixH(FACE, HI, turned) : red ? "#FBE3E3" : wrong > 0 ? mixH(FACE, "#FBD0D0", wrong) : undefined };
            })} />
          </group>
        );
      })}
      <Host t={t} at={[1.06, 0, 0.0]} yaw={-0.42} s={0.54} think={bad ? 1 : 0} pose={{ hop: fixed ? 0.08 * Math.abs(Math.sin(t * 5)) : 0, arms: fixed ? [[-0.5, 0.38, 0.1], [0.5, 0.38, 0.1]] : undefined, face: { smile: fixed ? 1 : bad ? -0.5 : 0.5, open: fixed ? 0.4 : 0, worry: bad ? 0.8 : 0, look: [-0.8, -0.1] } }} />
      <Easel w={1.72} h={0.7} y={1.13} k={smooth((t - T.months.start - 0.1) / 0.5)}><MonthBoard bad={bad} good={fixed} line={line} /></Easel>
      {fixed ? <Tick at={[1.02, 1.62, -0.35]} s={0.0001 + 0.9 * pop(t, T.mflip + 0.9)} /> : null}
    </Studio>
  );
};

// ================================================================ the closing
const Close: React.FC<ShotP> = ({ t, T }) => {
  const flat = flatOf(t, T);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.35, 0.1], h: 1.7, yaw: -0.08, pitch: 0.4 }, { at: T.close.start, dur: 1.4, c: [0, 0.05, 0.02], h: 1.85, yaw: 0.0, pitch: 1.02 }, { at: T.close.start + 1.4, dur: 6, c: [0, 0.05, 0.02], h: 1.75, yaw: 0.08, pitch: 1.0 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0.1]} area={2.4} floor={false} bg="#D8AE80">
        <Desk t={t} bare />
        <FaceDown t={t} T={T} close />
        <group position={[0, 0.02, 0.86]} rotation={[-0.85, 0, 0]}><Host t={t} at={[0, 0, 0]} yaw={0.0} s={0.5} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 3)), arms: [[-0.62, 0.22, 0.1], [0.62, 0.22, 0.1]], face: { smile: 0.9, look: [0.8 * Math.sin(t * 1.4), 0.7], brow: 0.5 } }} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.ways) * (1 - ramp(t, T.find - 0.1, 0.25))} size={64} bg={HI}>10 ձև</Tag>
      <Tag x={540} y={236} on={pop(t, T.find) * (flat > 0.5 ? 1 : 0)} size={50}>գտիր մյուս 9 ձևերից մեկը</Tag>
    </>
  );
};
const Last: React.FC<ShotP> = ({ t, T }) => {
  const D = daySteps(T), glow = smooth((t - T.last - 0.2) / 0.4), joy = ramp(t, T.last + 0.6, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0.17, 0.5, 0.1], h: 1.66, yaw: -0.18, pitch: 0.12 }, { at: T.fold, dur: 3.4, c: [0.17, 0.5, 0.1], h: 1.58, yaw: 0.06, pitch: 0.14 }]);
  // on "look upside down" the mascot stands on its head too
  const over = smooth((t - T.last + 0.1) / 0.7);
  return (
    <Studio view={cam} at={[0, 0.4, 0.2]} area={2.4} floor={false} bg="#F3E3CF">
      <Desk t={t} />
      <Pair t={t} D={D} face={(c, k) => ({ ch: DAY[c].faces[k], on: 1, fill: DAY[c].faces[k] === "6" && glow > 0 ? mixH(FACE, HI, glow) : undefined })} />
      <group position={[0.98, 0.33 + 0.35 * Math.sin(Math.PI * over), -0.05]} rotation={[0, -0.35, Math.PI * over]}><Host t={t} at={[0, -0.33, 0]} s={0.6} pose={{ face: { smile: 1, look: [-0.7, 0], open: 0.3 * joy }, arms: over > 0.5 ? [[-0.34, 0.4, 0.05], [0.34, 0.4, 0.05]] : undefined }} /></group>
    </Studio>
  );
};

const HOOK = "Երկու խորանարդ,|31 օր", END = "Փորձիր|գլխիվայր նայել";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.problem.start - 0.05, Problem], [T.insight.start - 0.08, Swap], [T.open - 0.3, Above], [T.trick.start - 0.05, Trick], [T.months.start - 0.08, Letters], [T.close.start - 0.05, Close], [T.fold - 0.05, Last], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).filter(([, C]) => C !== Above).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.six ? <Title text={HOOK} on={1 - ramp(t, T.six - 0.7, 0.35)} size={84} /> : null}
      {t > T.fold + 0.8 ? <Title text={END} on={ramp(t, T.last - 0.3, 0.4) * (1 - ramp(t, end, 0.25))} size={80} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={84} /> : null}
    </>
  );
};
// the glyphs are drawn into textures, so the scene mounts only once the Armenian font is there
const Ready: React.FC<{ S: Timeline }> = ({ S }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("two_cubes: font for the glyph textures"));
  useEffect(() => { fontLoaded.then(() => setReady(true)); }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  return ready ? <Scene S={S} /> : null;
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.six, name: "swish" }, { t: T.ten, name: "pop" }, { t: T.all10 + 0.9, name: "thud" }, { t: T.swap + 0.5, name: "whoosh" }, { t: T.open + 0.2, name: "swish" }, { t: S.at("doubles", "1-ը"), name: "pluck1" }, { t: S.at("doubles", "2-ը"), name: "pluck2" }, { t: T.drops[5].at, name: "pluck3" },
    { t: T.out + 0.3, name: "thud" }, { t: T.flip + 0.75, name: "chime" }, { t: T.all + 0.4, name: "ding" }, { t: T.clash + 0.4, name: "thud" }, { t: T.mflip + 0.8, name: "chime" }, { t: T.last + 0.6, name: "click" },
  ];
};
export const TWO_CUBES: StudioDef = { id: "TwoCubes3D", short: "two_cubes", classic: true, raw: RAW, Scene: Ready, cues, ownTitle: ["hook", "problem", "insight", "doubles", "zero", "stuck", "trick", "months", "close"] };
