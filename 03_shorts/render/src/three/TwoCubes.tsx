// two_cubes: two cubes that show every day of the month (03_shorts/two_cubes, storyboard in its beats' `visual`). The
// cubes are real: every face carries one glyph at a fixed place, a date is shown by turning each cube to the face that
// has the digit, and `resolve` throws when a date cannot be shown with the cubes as given. A 9 is the 6 face turned half
// a turn in its own plane. The same cubes unfold into flat crosses for the puzzle beats, so "12 faces" is something the
// viewer sees being filled. Numbers (28 days, 10 ways, the month cubes): tools/non_essential/two_cubes_check.py.
//
// Colours: pink and teal are the two day cubes, yellow is a face read upside down, red is what does not fit.
// Layout (kit3): the picture lives in CANVAS_TOP-CANVAS_BOTTOM, centred on CX (left of the frame's middle, because the
// like / comment rail covers the right edge).
import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { continueRender, delayRender, useVideoConfig } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, easeInOut, fontLoaded, lerp, pop, ramp } from "../theme";
import type { SceneProps, Timeline } from "./ThreeShort";
import { CANVAS_BOTTOM, CANVAS_TOP, CameraRig, PAPER, PaperLights, RAIL_X, clamp01, window01 } from "./kit3";
import type { V3 } from "./kit3";

const CANVAS = { top: CANVAS_TOP, height: CANVAS_BOTTOM - CANVAS_TOP };
const CX = 490;
const BAD = "#E5484D";
const GREY = "#A79FAB";

// the camera never moves: at z = 0 one world unit is PPU px, so HTML labels and 3D faces share page coordinates
const DIST = 14;
const FOV = 20;
const PPU = CANVAS.height / (2 * DIST * Math.tan((FOV * Math.PI) / 360));
const world = (x: number, y: number): V3 => [(x - 540) / PPU, (CANVAS.top + CANVAS.height / 2 - y) / PPU, 0];

// ---- cubes ----------------------------------------------------------------------------------------------------------
// face slots of the cross: left, front, right in the middle row, top above the front, bottom under it, back under that
const SLOTS = ["L", "F", "R", "T", "B", "K"] as const;
const SLOT_AT: Record<(typeof SLOTS)[number], [number, number]> = { L: [-1, 0], F: [0, 0], R: [1, 0], T: [0, 1], B: [0, -1], K: [0, -2] };
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const turn = (axis: THREE.Vector3, a: number) => new THREE.Quaternion().setFromAxisAngle(axis, a);
const H = Math.PI / 2;
// the cube's turn that brings a slot to the front, upright as it is drawn in the cross
const SHOW = { L: turn(Y, H), F: turn(Y, 0), R: turn(Y, -H), T: turn(X, H), B: turn(X, -H), K: turn(X, 2 * H) };
const HALF = turn(Z, Math.PI);

type CubeDef = { faces: string[]; color: string };
const DAY: CubeDef[] = [
  { faces: ["0", "1", "2", "3", "4", "5"], color: PAPER.pink },
  { faces: ["0", "1", "2", "6", "7", "8"], color: PAPER.teal },
];
// 18 letters on 18 faces: this deal shows 11 months; փտվ needs two letters of the first cube
const MONTHS = ["հնվ", "փտվ", "մրտ", "ապր", "մյս", "հնս", "հլս", "օգս", "սեպ", "հոկ", "նոյ", "դեկ"];
const BROKEN = "փտվ";
const DEAL_1: CubeDef[] = ["սփվորդ", "հտեյագ", "նկմպլօ"].map((s) => ({ faces: [...s], color: GREY }));
// one face is both ս and ո, so a second ս fits: all 12 months
const DEAL_2: CubeDef[] = ["նսեմափ", "կսվրգլ", "յհպտդօ"].map((s) => ({ faces: [...s], color: GREY }));
const FLIPS: Record<string, string> = { "9": "6", "ո": "ս" };

type Pose = { q: THREE.Quaternion; place: number; slot: number; flip: boolean };
type Step = { at: number; dur: number; poses: Pose[] };

// "_" stands for "any face": the cube keeps the turn it has
const faceOf = (c: CubeDef, ch: string): { slot: number; flip: boolean } | null => {
  if (ch === "_") return { slot: -1, flip: false };
  const i = c.faces.indexOf(ch);
  if (i >= 0) return { slot: i, flip: false };
  const j = FLIPS[ch] ? c.faces.indexOf(FLIPS[ch]) : -1;
  return j >= 0 ? { slot: j, flip: true } : null;
};
const ordersOf = (n: number): number[][] => (n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
// which cube stands where for `text`, moving as few cubes as possible; `first` forces the cube on the left
const resolve = (cubes: CubeDef[], text: string, prev: Pose[] | null, first?: number): Pose[] => {
  const chars = [...text];
  const fits = ordersOf(cubes.length)
    .filter((o) => (first === undefined || o[0] === first) && o.every((c, p) => faceOf(cubes[c], chars[p])))
    .sort((a, b) => (prev ? a.filter((c, p) => prev[c].place !== p).length - b.filter((c, p) => prev[c].place !== p).length : 0));
  if (fits.length === 0) throw new Error(`two_cubes: these cubes cannot show "${text}"`);
  return cubes.map((c, i) => {
    const place = fits[0].indexOf(i);
    const f = faceOf(c, chars[place]) as { slot: number; flip: boolean };
    if (f.slot < 0) return { q: prev ? prev[i].q.clone() : SHOW.F.clone(), place, slot: -1, flip: false };
    const q = SHOW[SLOTS[f.slot]].clone();
    return { q: f.flip ? q.premultiply(HALF) : q, place, slot: f.slot, flip: f.flip };
  });
};
const steps = (cubes: CubeDef[], list: { at: number; show: string; dur?: number; first?: number }[]): Step[] => {
  let prev: Pose[] | null = null;
  return list.map(({ at, show, dur = 0.5, first }, i) => {
    if (i > 0 && at < list[i - 1].at + 0.25) throw new Error(`two_cubes: "${show}" comes less than 0.25 s after "${list[i - 1].show}"`);
    prev = resolve(cubes, show, prev, first);
    return { at, dur, poses: prev };
  });
};
// where cube `i` is at time t: its turn, its place (0, 1, 2 from the left), how far it is in front while changing places
const poseAt = (S: Step[], i: number, t: number) => {
  let n = 0;
  while (n + 1 < S.length && t >= S[n + 1].at) n++;
  const b = S[n].poses[i];
  const a = n > 0 ? S[n - 1].poses[i] : b;
  const k = n > 0 ? easeInOut(clamp01((t - S[n].at) / S[n].dur)) : 1;
  const arc = Math.sin(Math.PI * k);
  return {
    q: a.q.clone().slerp(b.q, k),
    place: lerp(a.place, b.place, k),
    z: a.place === b.place ? 0 : (b.place > a.place ? 1 : -1) * 1.15 * arc,
    lift: a.q.angleTo(b.q) > 0.01 ? 0.24 * arc : 0,
  };
};

// ---- glyph textures (made once per glyph, after the font has loaded) --------------------------------------------------
const textures = new Map<string, THREE.CanvasTexture>();
const glyph = (ch: string, color: string) => {
  const key = `${ch}${color}`;
  const hit = textures.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  const digit = /[0-9?]/.test(ch);
  g.font = `800 ${digit ? 400 : 370}px NotoArm`;
  g.fillStyle = color;
  // centred on the height of a digit (or of ս), so a half turn keeps 6 / 9 and ս / ո in the same place
  const ref = g.measureText(digit ? "0" : "ս");
  const m = g.measureText(ch);
  g.fillText(ch, 256 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 256 + (ref.actualBoundingBoxAscent - ref.actualBoundingBoxDescent) / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textures.set(key, tex);
  return tex;
};

type Face = { ch: string; on: number; fill?: string; edge?: string; big?: number };
const Tile: React.FC<{ f: Face; color: string }> = ({ f, color }) => (
  <group scale={f.big ?? 1}>
    <mesh position={[0, 0, -0.03]}>
      <boxGeometry args={[0.985, 0.985, 0.06]} />
      <meshStandardMaterial color={f.edge ?? color} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0, 0.004]}>
      <planeGeometry args={[0.85, 0.85]} />
      <meshStandardMaterial color={f.fill ?? "#FFFDF9"} roughness={0.9} />
    </mesh>
    {f.on > 0.01 ? (
      <mesh position={[0, 0, 0.01]} scale={f.on}>
        <planeGeometry args={[0.85, 0.85]} />
        <meshBasicMaterial map={glyph(f.ch, PAPER.ink)} transparent depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);

// a cube whose six faces are hinged: flat = 0 is the closed cube around the origin, flat = 1 the cross facing +z
const Cube: React.FC<{ faces: Face[]; color: string; flat: number }> = ({ faces, color, flat }) => {
  const a = (1 - flat) * H;
  const tile = (i: number) => <Tile f={faces[i]} color={color} />;
  return (
    <group position={[0, 0, 0.5 * (1 - flat)]}>
      {tile(1)}
      <group position={[-0.5, 0, 0]} rotation={[0, -a, 0]}><group position={[-0.5, 0, 0]}>{tile(0)}</group></group>
      <group position={[0.5, 0, 0]} rotation={[0, a, 0]}><group position={[0.5, 0, 0]}>{tile(2)}</group></group>
      <group position={[0, 0.5, 0]} rotation={[-a, 0, 0]}><group position={[0, 0.5, 0]}>{tile(3)}</group></group>
      <group position={[0, -0.5, 0]} rotation={[a, 0, 0]}>
        <group position={[0, -0.5, 0]}>{tile(4)}</group>
        <group position={[0, -1, 0]} rotation={[a, 0, 0]}><group position={[0, -0.5, 0]}>{tile(5)}</group></group>
      </group>
    </group>
  );
};

// ---- the crosses on the page ------------------------------------------------------------------------------------------
const NET = 122; // px per face
const NET_X = [CX - 203, CX + 203];
const NET_Y = 628; // the middle row
const facePx = (cube: number, slot: number) => {
  const [dx, dy] = SLOT_AT[SLOTS[slot]];
  return { x: NET_X[cube] + dx * NET, y: NET_Y - dy * NET };
};
const TRAY_Y = 1020;
const trayX = (d: number) => CX + (d - 4.5) * 84;

// the 10 ways: 0, 1, 2 on both cubes, 3-8 split three and three (3 stays on the first, so no way is counted twice)
const WAYS = (() => {
  const rest = ["4", "5", "6", "7", "8"];
  const out: string[][] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) out.push(["3", rest[i], rest[j], ...rest.filter((_, k) => k !== i && k !== j)]);
  if (out.length !== 10) throw new Error("two_cubes: expected 10 ways");
  return out;
})();

const times = (S: Timeline) => {
  const stuck3 = S.at("stuck", "3-ից");
  const drops: { cube: number; slot: number; at: number }[] = [
    { cube: 0, slot: 1, at: S.at("doubles", "1-ը") },
    { cube: 1, slot: 1, at: S.at("doubles", "1-ը") + 0.25 },
    { cube: 0, slot: 2, at: S.at("doubles", "2-ը") },
    { cube: 1, slot: 2, at: S.at("doubles", "2-ը") + 0.25 },
    { cube: 0, slot: 0, at: S.at("zero", "զրոն", 0) },
    { cube: 1, slot: 0, at: S.at("zero", "երկուսի") },
    ...[3, 4, 5].map((slot, i) => ({ cube: 0, slot, at: stuck3 + i * 0.2 })),
    ...[3, 4, 5].map((slot, i) => ({ cube: 1, slot, at: stuck3 + 0.6 + i * 0.2 })),
  ];
  return {
    unfold: S.at("rules", "Կանգնեցրու"),
    doubles: S.beat("doubles"),
    d11: S.at("doubles", "11-ից"),
    d22: S.at("doubles", "22-ից"),
    zero: S.beat("zero"),
    nine: S.at("zero", "տարբեր"),
    six: S.at("zero", "ընդամենը"),
    stuck: S.beat("stuck"),
    left7: S.at("stuck", "7"),
    out: S.at("stuck", "Մեկը"),
    sheet: S.at("stuck", "Եթե"),
    lost: [S.at("stuck", "9-ը,"), S.at("stuck", "19-ը"), S.at("stuck", "29-ը")],
    left28: S.at("stuck", "28-ը"),
    trick: S.beat("trick"),
    flip: S.at("trick", "շրջիր"),
    same: S.at("trick", "Նույն"),
    all: S.at("trick", "բոլոր"),
    months: S.beat("months"),
    letters: S.at("months", "18", 0),
    faces: S.at("months", "18", 1),
    no: S.at("months", "որևէ"),
    clash: S.at("months", "հայտնվում"),
    save: S.at("months", "Փրկում"),
    mflip: S.at("months", "շրջիր"),
    close: S.beat("close"),
    ways: S.at("close", "10"),
    ours: S.at("close", "մեկը", 0),
    find: S.at("close", "Գտիր"),
    fold: S.at("close", "Իսկ"),
    last: S.at("close", "գլխիվայր"),
    end: S.beat("close").end,
    drops,
  };
};
type Times = ReturnType<typeof times>;

const daySteps = (S: Timeline, T: Times): Step[] => steps(DAY, [
  { at: 0, show: "31" },
  { at: S.at("hook", "կարող"), show: "12" },
  { at: S.at("hook", "ամսվա"), show: "25" },
  { at: S.at("hook", "1-ից"), show: "01" },
  { at: S.at("hook", "31-ը"), show: "31" },
  { at: S.at("hook", "Ընդամենը"), show: "17" },
  { at: S.at("hook", "12"), show: "08" },
  { at: S.at("hook", "Ինչպե"), show: "31" },
  { at: S.at("rules", "պտտել"), show: "28", dur: 0.8 },
  { at: S.at("rules", "տեղերով"), show: "12", dur: 0.9, first: 1 },
  { at: S.at("rules", "զրո"), show: "05", dur: 0.6 },
  { at: T.trick.start - 0.3, show: "16", dur: 0.1, first: 0 }, // behind the unfolded crosses: the cubes close on 16
  { at: T.flip, show: "19", dur: 1.0 },
  { at: T.same, show: "16", dur: 0.7 },
  { at: T.same + 1.1, show: "19", dur: 0.7 },
  { at: T.fold - 0.2, show: "06", dur: 0.1, first: 0 },
  { at: T.last, show: "09", dur: 0.8 },
  { at: T.end + 0.5, show: "31", dur: 0.8 },
]);
const monthSteps = (S: Timeline, T: Times) => ({
  first: steps(DEAL_1, [
    // in this order the cubes change places only twice (դեկ and սեպ use the cubes in the same order, so do հնվ and ապր)
    { at: T.months.start, show: "դեկ" },
    { at: S.at("months", "կրճատ"), show: "սեպ", dur: 0.6 },
    { at: S.at("months", "տառով"), show: "հնվ", dur: 0.7 },
    { at: T.letters + 0.5, show: "ապր", dur: 0.6 },
    { at: T.faces, show: "մրտ", dur: 0.7 },
    { at: T.no, show: "փտ_", dur: 0.7, first: 0 }, // the broken month: վ is on the first cube too
  ]),
  second: steps(DEAL_2, [{ at: T.save, show: "հսկ" }, { at: T.mflip, show: "հոկ", dur: 0.9 }]),
});

// ---- page labels --------------------------------------------------------------------------------------------------------
const Chip: React.FC<{ text: string; x: number; y: number; w?: number; h?: number; on: number; color?: string; fill?: string; dashed?: boolean; size?: number; ink?: string }> = ({ text, x, y, w, h, on, color = PAPER.ink, fill = "#FFFFFF", dashed, size = 40, ink = PAPER.ink }) =>
  on <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%, -50%) scale(${Math.min(on, 1.12)})`, opacity: clamp01(on * 2), display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", padding: w ? 0 : "8px 24px", fontFamily: FONT, fontSize: size, fontWeight: 800, lineHeight: 1.15, color: ink, background: fill, border: `4px ${dashed ? "dashed" : "solid"} ${color}`, borderRadius: 16, whiteSpace: "nowrap" }}>{text}</div>
  );
// a date as the two cubes would show it: a small pink and a small teal square
const Pair: React.FC<{ a: string; b: string; x: number; y: number; s: number; on: number }> = ({ a, b, x, y, s, on }) => (
  <>
    <Chip text={a} x={x - s / 2 - 1} y={y} w={s} h={s} size={s * 0.66} on={on} color={PAPER.pink} />
    <Chip text={b} x={x + s / 2 + 1} y={y} w={s} h={s} size={s * 0.66} on={on} color={PAPER.teal} />
  </>
);

// the digits waiting under the crosses; each flies to its face, and 0, 1, 2 leave the tray with their second copy
const Tray: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = ramp(t, T.unfold + 0.7, 0.4);
  if (on <= 0 || t >= T.trick.start) return null;
  const chip = (key: string, d: string, x: number, y: number, o: number, scale: number, bad = false) =>
    o <= 0.01 ? null : (
      <div key={key} style={{ position: "absolute", left: x - 36, top: y - 40, width: 72, height: 80, boxSizing: "border-box", borderRadius: 16, background: "#FFFFFF", border: `4px solid ${bad ? BAD : PAPER.ink}`, color: bad ? BAD : PAPER.ink, fontFamily: FONT, fontSize: 52, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: o, transform: `scale(${scale})` }}>{d}</div>
    );
  const out: React.ReactNode[] = [];
  for (let d = 0; d <= 8; d++) {
    const mine = T.drops.filter((x) => DAY[x.cube].faces[x.slot] === String(d));
    const lastAt = Math.max(...mine.map((x) => x.at));
    const pulse = d >= 3 ? 0.14 * Math.sin(Math.PI * clamp01((t - T.left7) / 0.5)) : 0;
    out.push(chip(`tray${d}`, String(d), trayX(d), TRAY_Y, t < lastAt - 0.35 ? on : 0, 1 + pulse));
    mine.forEach((x) => {
      const k = easeInOut(clamp01((t - x.at + 0.35) / 0.45));
      if (k <= 0 || k >= 1) return;
      const to = facePx(x.cube, x.slot);
      out.push(chip(`fly${d}${x.cube}`, String(d), lerp(trayX(d), to.x, k), lerp(TRAY_Y, to.y, k) - 40 * Math.sin(Math.PI * k), 1, lerp(1, 1.15, k)));
    });
  }
  // the 9 goes up, finds no free face and stays between the crosses
  const up = easeInOut(clamp01((t - T.out) / 0.6));
  const shake = 14 * Math.sin((t - T.out) * 34) * window01(t, T.out + 0.6, T.out + 1.2, 0.15);
  const pulse9 = 0.14 * Math.sin(Math.PI * clamp01((t - T.left7) / 0.5));
  out.push(chip("nine", "9", lerp(trayX(9), CX, up) + shake, lerp(TRAY_Y, NET_Y + 1.5 * NET, up), on * (1 - ramp(t, T.trick.start - 0.4, 0.3)), 1 + pulse9 + 0.25 * up, t >= T.out + 0.5));
  return <>{out}</>;
};

// the month sheet: a day is filled when the cubes can show it; 9, 19, 29 only with the turned 6
const Sheet: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = window01(t, T.sheet, T.months.start, 0.35);
  if (on <= 0) return null;
  const cell = (d: number) => {
    const i = [9, 19, 29].indexOf(d);
    const lost = i >= 0 && t >= T.lost[i] && t < T.all;
    const back = i >= 0 ? pop(t, T.all + i * 0.18) : 0;
    const shown = i >= 0 ? (t >= T.all + i * 0.18 ? back : 1) : 1;
    return (
      <Chip key={d} text={String(d)} x={CX + (((d - 1) % 11) - 5) * 78} y={1006 + Math.floor((d - 1) / 11) * 64} w={72} h={58} size={32} on={ramp(t, T.sheet + d * 0.012, 0.3) * (0.85 + 0.15 * shown) * on}
        color={back > 0 ? PAPER.ink : lost ? BAD : PAPER.dim} ink={lost ? BAD : PAPER.ink} dashed={lost} fill={back > 0 ? PAPER.hi : lost ? PAPER.bg : "#FFFFFF"} />
    );
  };
  const bump = t >= T.all ? pop(t, T.all + 0.5) : pop(t, T.left28);
  return (
    <>
      {Array.from({ length: 31 }, (_, i) => cell(i + 1))}
      <Chip text={t >= T.all + 0.5 ? "28 + 3 = 31 օր" : "31 − 3 = 28 օր"} x={CX} y={1220} size={46} on={(t >= T.all && t < T.all + 0.5 ? 1 : bump) * on} color={t >= T.all + 0.5 ? PAPER.ink : BAD} fill={t >= T.all + 0.5 ? PAPER.hi : "#FFFFFF"} />
    </>
  );
};

const MonthList: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = window01(t, T.months.start + 0.3, T.close.start + 0.3, 0.35);
  if (on <= 0) return null;
  return (
    <>
      {MONTHS.map((m, i) => {
        const bad = m === BROKEN && t >= T.no && t < T.mflip + 0.9;
        const turned = t >= T.mflip + 0.9 && m.includes("ո"); // the names read with the turned face
        return <Chip key={m} text={m} x={CX + ((i % 6) - 2.5) * 136} y={1030 + Math.floor(i / 6) * 78} w={124} h={66} size={40} on={pop(t, T.months.start + 0.3 + i * 0.05) * on} color={bad ? BAD : turned ? PAPER.ink : PAPER.dim} ink={bad ? BAD : PAPER.ink} dashed={bad} fill={turned ? PAPER.hi : "#FFFFFF"} />;
      })}
      <Chip text={t >= T.mflip + 0.9 ? "12 ամիս 12-ից" : t >= T.no ? "11 ամիս 12-ից" : t >= T.faces ? "18 տառ, 18 նիստ" : "18 տառ"} x={CX} y={1212} size={44} on={ramp(t, T.letters, 0.3) * on} fill={t >= T.mflip + 0.9 ? PAPER.hi : "#FFFFFF"} color={t >= T.no && t < T.mflip + 0.9 ? BAD : PAPER.ink} />
    </>
  );
};

const Scene: React.FC<SceneProps> = ({ S }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const T = times(S);
  const D = daySteps(S, T);
  const M = monthSteps(S, T);

  // flat: 1 while the day cubes lie open as crosses
  const flat = Math.max(
    easeInOut(clamp01((t - T.unfold) / 1.1)) * (1 - easeInOut(clamp01((t - T.trick.start + 0.1) / 1.0))),
    easeInOut(clamp01((t - T.close.start) / 0.9)) * (1 - easeInOut(clamp01((t - T.fold) / 0.9))),
  );
  const dayOn = t < T.months.start ? 1 - ramp(t, T.months.start - 0.3, 0.3) : ramp(t, T.close.start - 0.1, 0.35);
  // closed cubes: big and centred in the hook, smaller and higher when the month sheet is under them
  const small = window01(t, T.sheet, T.close.start - 0.4, 0.3);
  const endK = ramp(t, T.end + 0.4, 0.7);
  const size = lerp(lerp(310, 260, small), 230, endK) / PPU;
  const cy = lerp(lerp(820, 690, small), 600, endK);

  // what each face of the day cubes shows
  const wayAt = t >= T.ways && t < T.ours ? Math.min(9, Math.floor(((t - T.ways) / (T.ours - T.ways)) * 10)) : 0;
  const dayFace = (cube: number, slot: number): Face => {
    const drop = T.drops.find((x) => x.cube === cube && x.slot === slot);
    let on = 1;
    if (t >= T.unfold && t < T.trick.start && drop) on = t < drop.at ? 1 - ramp(t, T.unfold, 0.35) : Math.min(1.12, pop(t, drop.at + 0.02));
    let ch = DAY[cube].faces[slot];
    let fill: string | undefined;
    let big = 1;
    if (slot >= 3 && t >= T.close.start && t < T.fold) {
      ch = t >= T.find ? "?" : WAYS[wayAt][(slot - 3) + cube * 3];
      if (t >= T.find) fill = "#F4EEE6";
    }
    if (ch === "6" && DAY[cube].faces[slot] === "6") {
      const glow = t >= T.close.start ? ramp(t, T.fold, 0.3) * (1 - ramp(t, T.end + 0.5, 0.6)) : ramp(t, T.flip, 0.5) * (t >= T.trick.start ? 1 : 0);
      if (glow > 0) fill = `#${new THREE.Color("#FFFDF9").lerp(new THREE.Color(PAPER.hi), glow).getHexString()}`;
    }
    const beat6 = cube === 1 ? Math.sin(Math.PI * clamp01((t - T.six - slot * 0.1) / 0.4)) : 0;
    const free6 = slot >= 3 ? Math.sin(Math.PI * clamp01((t - T.stuck.start - 0.1 - (slot - 3 + cube * 3) * 0.1) / 0.4)) : 0;
    big += 0.1 * Math.max(beat6, free6);
    return { ch, on, fill, big };
  };

  // the closed pair leans a little and sways, so it reads as solid; the crosses face the camera
  const tiltX = 0.3 * (1 - flat);
  const tiltY = (-0.36 + 0.07 * Math.sin(t * 0.9)) * (1 - flat);
  const centre = world(CX, cy);
  const gap = 1.2;

  const months = t >= T.months.start - 0.05 && t < T.close.start + 0.3;
  const second = t >= T.save;
  const deal = second ? DEAL_2 : DEAL_1;
  const MS = second ? M.second : M.first;
  const reshuffle = second ? ramp(t, T.save, 0.5) : 1;
  const monthOn = months ? ramp(t, T.months.start, 0.4) * (1 - ramp(t, T.close.start - 0.15, 0.3)) : 0;
  const msize = 215 / PPU;
  const clash = second ? 0 : ramp(t, T.clash, 0.7);
  const stuckNow = !second && t >= T.no; // փտ_ : the third letter sits on the first cube's next face
  const stuckK = stuckNow ? easeInOut(clamp01((t - T.no) / 0.6)) : 0;

  return (
    <>
      <ThreeCanvas width={width} height={CANVAS.height} style={{ position: "absolute", top: CANVAS.top, left: 0 }} flat gl={{ antialias: true, alpha: true }} camera={{ fov: FOV, near: 0.5, far: 60 }}>
        <CameraRig pos={[0, 0, DIST]} look={[0, 0, 0]} fov={FOV} />
        {/* PaperLights plus a light from the camera, so the faces that carry the digits are white, not grey */}
        <PaperLights />
        <directionalLight position={[1.5, 2.5, 10]} intensity={1.1} />
        {dayOn > 0.01 ? (
          <group position={[lerp(centre[0], 0, flat), lerp(centre[1], 0, flat), 0]} rotation={[tiltX, tiltY, 0]} scale={dayOn}>
            {DAY.map((c, i) => {
              const p = poseAt(D, i, t);
              // while a cube turns it rises and steps aside (lift), so corners never cut into the other cube or the stand
              const spot: V3 = [((p.place - 0.5) * gap + Math.sign(p.place - 0.5) * p.lift * 0.5) * size, p.lift * size, p.z * size];
              const open = world(NET_X[i], NET_Y);
              const s = lerp(size, NET / PPU, flat);
              return (
                <group key={i} position={[lerp(spot[0], open[0], flat), lerp(spot[1], open[1], flat), lerp(spot[2], 0, flat)]} quaternion={p.q.clone().slerp(SHOW.F, flat)} scale={s}>
                  <Cube faces={SLOTS.map((_, k) => dayFace(i, k))} color={c.color} flat={flat} />
                </group>
              );
            })}
            {flat < 0.6 ? (
              <mesh position={[0, -0.62 * size, 0]} scale={[1, clamp01(1 - flat * 2), 1]}>
                <boxGeometry args={[2.5 * size, 0.2 * size, 1.25 * size]} />
                <meshStandardMaterial color="#D9B48F" roughness={0.9} />
              </mesh>
            ) : null}
          </group>
        ) : null}
        {monthOn > 0.01 ? (
          <group position={world(CX, 700)} rotation={[0.3, -0.3 + 0.06 * Math.sin(t * 0.9), 0]} scale={monthOn}>
            {deal.map((c, i) => {
              const p = poseAt(MS, i, t);
              // the broken month: the first cube shows փ and turns to let its next face, վ, be seen too
              const q = i === 0 && stuckNow ? p.q.clone().premultiply(turn(Y, -0.4 * clash)) : p.q.clone();
              const spin = turn(Y, (1 - reshuffle) * Math.PI * 2);
              return (
                <group key={i} position={[((p.place - 1) * 1.4 + Math.sign(p.place - 1) * p.lift * 0.5) * msize, p.lift * msize, p.z * msize]} quaternion={q.premultiply(spin)} scale={msize}>
                  <Cube color={c.color} flat={0} faces={c.faces.map((ch): Face => {
                    const red = stuckNow && i === 0 && (ch === "փ" || ch === "վ") && clash > 0.05;
                    const yellow = second && i === 0 && ch === "ս";
                    const blank = stuckNow && i === 2;
                    return { ch, on: blank ? 1 - stuckK : 1, edge: red ? BAD : undefined, fill: yellow ? PAPER.hi : red ? "#FBE3E3" : undefined };
                  })} />
                </group>
              );
            })}
            <mesh position={[0, -0.62 * msize, 0]}>
              <boxGeometry args={[4.1 * msize, 0.2 * msize, 1.25 * msize]} />
              <meshStandardMaterial color="#D9B48F" roughness={0.9} />
            </mesh>
          </group>
        ) : null}
      </ThreeCanvas>

      <Tray t={t} T={T} />
      {[["1", T.d11, -1], ["2", T.d22, 1]].map(([d, at, side]) => (
        <Pair key={d as string} a={d as string} b={d as string} x={CX + (side as number) * 130} y={1170} s={88} on={pop(t, at as number) * window01(t, T.doubles.start, T.zero.start, 0.25)} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Pair key={i} a="0" b={String(i + 1)} x={CX + (i - 4) * 100} y={1165} s={47} on={pop(t, T.nine - 0.9 + i * 0.1) * window01(t, T.zero.start, T.stuck.start, 0.25)} />
      ))}
      <Sheet t={t} T={T} />
      <MonthList t={t} T={T} />
      <Chip text="վ ?" x={Math.min(CX + 290, RAIL_X - 70)} y={520} size={44} on={pop(t, T.no + 0.5) * (stuckNow ? 1 : 0)} color={BAD} ink={BAD} />
      <Chip text={t < T.ours ? `${wayAt + 1} / 10` : "1 / 10"} x={CX} y={1080} size={60} on={pop(t, T.ways) * window01(t, T.ways, T.fold, 0.3)} />
    </>
  );
};

// the glyphs are drawn into textures, so the scene mounts only once the Armenian font is there
export const TwoCubes: React.FC<SceneProps> = ({ S }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("two_cubes: font for the glyph textures"));
  useEffect(() => {
    fontLoaded.then(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready ? <Scene S={S} /> : null;
};

export const cubeCues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: S.at("hook", "31-ը") + 0.4, name: "click" },
    { t: S.at("rules", "զրո") + 0.5, name: "click" },
    { t: T.unfold + 0.2, name: "whoosh" },
    { t: S.at("doubles", "1-ը"), name: "pluck1" },
    { t: S.at("doubles", "2-ը"), name: "pluck2" },
    { t: T.drops[5].at, name: "pluck3" },
    { t: T.out + 0.6, name: "thud" },
    { t: T.flip + 0.9, name: "chime" },
    { t: T.all + 0.4, name: "ding" },
    { t: T.clash + 0.4, name: "thud" },
    { t: T.mflip + 0.8, name: "chime" },
    { t: T.last + 0.7, name: "click" },
  ];
};
