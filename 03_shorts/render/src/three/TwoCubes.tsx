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
import { CANVAS_BOTTOM, CANVAS_TOP, CameraRig, PAPER, PaperLights, clamp01, window01 } from "./kit3";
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
// the month cubes: 18 letters on 18 faces (faces in slot order L F R T B K). Read as printed, ս on the first cube and ո on
// the second, four months cannot be shown (հոկ needs ո and կ, both on the second cube); with the ս face also read as ո
// (and the ո face as ս) all twelve can. tools/non_essential/two_cubes_check.py checks both.
const MONTHS = ["հնվ", "փտվ", "մրտ", "ապր", "մյս", "հնս", "հլս", "օգս", "սեպ", "հոկ", "նոյ", "դեկ"];
const FAIL_AS_PRINTED = ["մյս", "հնս", "սեպ", "հոկ"];
const MCUBES: CubeDef[] = [["ն", "ս", "ե", "մ", "ա", "փ"], ["վ", "կ", "ո", "ր", "գ", "լ"], ["յ", "հ", "պ", "տ", "դ", "օ"]].map((f) => ({ faces: f, color: GREY }));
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

// ---- the page layout ------------------------------------------------------------------------------------------------
// closed cubes: centre height and size in px (the hook, the problem, the swap); they shrink over the month sheet
const CLOSED = { size: 290, cy: 650 };
const GAP = 1.2;
const placeX = (place: number) => CX + (place - 0.5) * GAP * CLOSED.size;
// open crosses (the pink cube is on the left whenever they are open)
const NET = 122; // px per face
const NET_X = [CX - 203, CX + 203];
const NET_Y = 628; // the middle row
const ROW_Y = 1010; // the digits 0-9
const rowX = (d: number) => CX + (d - 4.5) * 84;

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
    h01: S.at("hook", "1-ից"),
    six: S.at("hook", "6"),
    ten: S.at("hook", "10"),
    problem: S.beat("problem"),
    p05: S.at("problem", "զրո"),
    leftNeeds: S.at("problem", "Ձախ"),
    rightNeeds: S.at("problem", "աջը"),
    all10: S.at("problem", "բոլոր"),
    insight: S.beat("insight"),
    swap: S.at("insight", "տեղերով"),
    open: S.at("insight", "12"),
    doubles: S.beat("doubles"),
    d11: S.at("doubles", "11-ից"),
    d22: S.at("doubles", "22-ից"),
    zero: S.beat("zero"),
    nine: S.at("zero", "տարբեր"),
    sixFaces: S.at("zero", "ընդամենը"),
    stuck: S.beat("stuck"),
    out: S.at("stuck", "Մեկը"),
    sheet: S.at("stuck", "Եթե"),
    lost: [S.at("stuck", "9-ը,"), S.at("stuck", "19-ը"), S.at("stuck", "29-ը")],
    left28: S.at("stuck", "28-ը"),
    trick: S.beat("trick"),
    flip: S.at("trick", "շրջիր"),
    all: S.at("trick", "բոլոր"),
    months: S.beat("months"),
    letters: S.at("months", "18", 0),
    faces: S.at("months", "18", 1),
    no: S.at("months", "որևէ"),
    clash: S.at("months", "հայտնվում"),
    mflip: S.at("months", "շրջիր"),
    close: S.beat("close"),
    ways: S.at("close", "10"),
    fold: S.at("close", "Իսկ"),
    last: S.at("close", "գլխիվայր"),
    end: S.beat("close").end,
    drops,
  };
};
type Times = ReturnType<typeof times>;

// the payoff after the trick: four dates in the pause, one of them with the turned 6 and two with a swap
const SHOWCASE = ["09", "25", "30", "29"];
const showcaseAt = (T: Times) => {
  const t0 = T.all + 0.9;
  const step = (T.months.start - 0.7 - t0) / (SHOWCASE.length - 1);
  return SHOWCASE.map((d, i) => ({ d, at: t0 + i * step }));
};

// The cubes never change places before the swap beat (the swap is the first discovery), and the hook starts with the
// teal cube on the left so that the swap ends with the pink one there, as the crosses need.
const daySteps = (T: Times): Step[] => steps(DAY, [
  { at: 0, show: "25", first: 1 },
  { at: T.h01, show: "01" },
  { at: T.p05, show: "05", dur: 0.6 },
  { at: T.insight.start, show: "13", dur: 0.6 },
  { at: T.swap, show: "31", dur: 1.3, first: 0 }, // a pure swap: 13 becomes 31 without turning either cube
  { at: T.trick.start - 0.3, show: "16", dur: 0.1 }, // the crosses are open: nothing moves on screen
  { at: T.flip, show: "19", dur: 1.0 },
  ...showcaseAt(T).map(({ d, at }) => ({ at, show: d, dur: 0.55 })),
  { at: T.fold - 0.2, show: "06", dur: 0.1 },
  { at: T.last, show: "09", dur: 0.8 },
  { at: T.end + 0.5, show: "31", dur: 0.8 },
]);
// the month cubes keep their places all beat: հնվ and դեկ, then հսկ (the ս where ո is needed), then the half turn
const monthSteps = (T: Times): Step[] => steps(MCUBES, [
  { at: T.months.start, show: "հնվ", first: 2 },
  { at: T.letters + 0.4, show: "դեկ", dur: 0.6 },
  { at: T.no, show: "հսկ", dur: 0.6 },
  { at: T.mflip, show: "հոկ", dur: 0.9 },
]);

// ---- page labels --------------------------------------------------------------------------------------------------------
const Chip: React.FC<{ text: string; x: number; y: number; w?: number; h?: number; on: number; color?: string; fill?: string; dashed?: boolean; size?: number; ink?: string; bold?: boolean }> = ({ text, x, y, w, h, on, color = PAPER.ink, fill = "#FFFFFF", dashed, size = 40, ink = PAPER.ink, bold }) =>
  on <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%, -50%) scale(${Math.min(on, 1.12)})`, opacity: clamp01(on * 2), display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", padding: w ? 0 : "8px 24px", fontFamily: FONT, fontSize: size, fontWeight: 800, lineHeight: 1.15, color: ink, background: fill, border: `${bold ? 7 : 4}px ${dashed ? "dashed" : "solid"} ${color}`, borderRadius: 16, whiteSpace: "nowrap" }}>{text}</div>
  );
// a date as the two cubes would show it: a small pink and a small teal square
const Pair: React.FC<{ a: string; b: string; x: number; y: number; s: number; on: number }> = ({ a, b, x, y, s, on }) => (
  <>
    <Chip text={a} x={x - s / 2 - 1} y={y} w={s} h={s} size={s * 0.66} on={on} color={PAPER.pink} />
    <Chip text={b} x={x + s / 2 + 1} y={y} w={s} h={s} size={s * 0.66} on={on} color={PAPER.teal} />
  </>
);

// the digits 0-9 under the cubes, from the hook to the stuck beat. In the problem beat 0-5 go to the right cube's six
// faces and 6-9 have no room; from the swap on, a digit leaves the row when its last copy is on a face.
const Row: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = ramp(t, T.ten, 0.4);
  if (on <= 0 || t >= T.trick.start) return null;
  const problem = t >= T.all10 && t < T.insight.start + 0.3;
  return (
    <>
      {Array.from({ length: 10 }, (_, d) => {
        const mine = T.drops.filter((x) => DAY[x.cube].faces[x.slot] === String(d));
        const gone = d === 9 ? ramp(t, T.sheet, 0.3) : ramp(t, Math.max(...mine.map((x) => x.at)), 0.3);
        const used = problem && d <= 5 ? ramp(t, T.all10 + d * 0.12, 0.25) : 0;
        const noRoom = (problem && d >= 6 && t >= T.all10 + 0.9) || (d === 9 && t >= T.out);
        return (
          <Chip key={d} text={String(d)} x={rowX(d)} y={ROW_Y} w={72} h={80} size={52} on={on * (1 - gone)} color={noRoom ? BAD : PAPER.ink} ink={noRoom ? BAD : PAPER.ink} fill={used > 0.5 ? "#EFE9E2" : "#FFFFFF"} />
        );
      })}
    </>
  );
};

// the problem beat: the left digit needs only 0-3, the right one all ten, but the right cube has six faces
const Needs: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const out = 1 - ramp(t, T.insight.start, 0.3);
  if (t < T.six || out <= 0) return null;
  const left = ramp(t, T.leftNeeds, 0.35) * out;
  const right = ramp(t, T.rightNeeds, 0.35) * out;
  return (
    <>
      <Chip text="6 նիստ" x={placeX(1)} y={938} size={34} on={ramp(t, T.six, 0.35) * out} color={PAPER.pink} />
      {[0, 1, 2, 3].map((d) => <Chip key={d} text={String(d)} x={placeX(0) + (d - 1.5) * 72} y={1150} w={64} h={64} size={40} on={left} color={PAPER.teal} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Chip key={k} text={t >= T.all10 + k * 0.12 ? String(k) : ""} x={placeX(1) + ((k % 3) - 1) * 76} y={1112 + Math.floor(k / 3) * 76} w={68} h={68} size={42} on={right} color={PAPER.pink} />
      ))}
    </>
  );
};

// the month sheet: a day is filled when the cubes can show it; 9, 19, 29 only with the turned 6. During the payoff the
// date the cubes show is outlined.
const Sheet: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = window01(t, T.sheet, T.months.start, 0.35) * ramp(t, T.sheet, 0.4);
  if (on <= 0) return null;
  const shows = showcaseAt(T).filter((s) => t >= s.at).pop();
  const cell = (d: number) => {
    const i = [9, 19, 29].indexOf(d);
    const lost = i >= 0 && t >= T.lost[i] && t < T.all;
    const back = i >= 0 && t >= T.all;
    const now = shows !== undefined && Number(shows.d) === d;
    return (
      <Chip key={d} text={String(d)} x={CX + (((d - 1) % 11) - 5) * 78} y={1006 + Math.floor((d - 1) / 11) * 64} w={72} h={58} size={32} on={on * (now ? 1.1 : 1)}
        color={now ? PAPER.ink : back ? PAPER.ink : lost ? BAD : PAPER.dim} ink={lost ? BAD : PAPER.ink} dashed={lost} bold={now} fill={back ? PAPER.hi : lost ? PAPER.bg : "#FFFFFF"} />
    );
  };
  const done = t >= T.all + 0.5;
  return (
    <>
      {Array.from({ length: 31 }, (_, i) => cell(i + 1))}
      <Chip text={done ? "28 + 3 = 31 օր" : "31 − 3 = 28 օր"} x={CX} y={1220} size={46} on={ramp(t, T.left28, 0.3) * on} color={done ? PAPER.ink : BAD} fill={done ? PAPER.hi : "#FFFFFF"} />
    </>
  );
};

const MonthList: React.FC<{ t: number; T: Times }> = ({ t, T }) => {
  const on = window01(t, T.months.start + 0.3, T.close.start + 0.3, 0.35);
  if (on <= 0) return null;
  const fixed = t >= T.mflip + 0.9;
  return (
    <>
      {MONTHS.map((m, i) => {
        const fails = FAIL_AS_PRINTED.includes(m);
        const bad = fails && t >= T.no && !fixed;
        return <Chip key={m} text={m} x={CX + ((i % 6) - 2.5) * 136} y={1030 + Math.floor(i / 6) * 78} w={124} h={66} size={40} on={on} color={bad ? BAD : fails && fixed ? PAPER.ink : PAPER.dim} ink={bad ? BAD : PAPER.ink} dashed={bad} fill={fails && fixed ? PAPER.hi : "#FFFFFF"} />;
      })}
      <Chip text={fixed ? "12 ամիս 12-ից" : t >= T.no ? "8 ամիս 12-ից" : t >= T.faces ? "18 տառ, 18 նիստ" : "18 տառ"} x={CX} y={1212} size={44} on={ramp(t, T.letters, 0.3) * on} fill={fixed ? PAPER.hi : "#FFFFFF"} color={t >= T.no && !fixed ? BAD : PAPER.ink} />
    </>
  );
};

const tint = (k: number, to: string) => (k <= 0 ? undefined : `#${new THREE.Color("#FFFDF9").lerp(new THREE.Color(to), clamp01(k)).getHexString()}`);

const Scene: React.FC<SceneProps> = ({ S }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const T = times(S);
  const D = daySteps(T);
  const M = monthSteps(T);

  // flat: 1 while the day cubes lie open as crosses (from the swap beat to the trick, and in the closing)
  const flat = Math.max(
    easeInOut(clamp01((t - T.open) / 1.1)) * (1 - easeInOut(clamp01((t - T.trick.start + 0.1) / 1.0))),
    easeInOut(clamp01((t - T.close.start) / 0.9)) * (1 - easeInOut(clamp01((t - T.fold) / 0.9))),
  );
  const dayOn = t < T.months.start ? 1 - ramp(t, T.months.start - 0.3, 0.3) : ramp(t, T.close.start - 0.1, 0.35);
  const small = window01(t, T.sheet, T.close.start - 0.4, 0.3);
  const endK = ramp(t, T.end + 0.4, 0.7);
  const size = lerp(lerp(CLOSED.size, 260, small), 230, endK) / PPU;
  const cy = lerp(lerp(CLOSED.cy, 690, small), 600, endK);

  const dayFace = (cube: number, slot: number): Face => {
    const drop = T.drops.find((x) => x.cube === cube && x.slot === slot);
    let on = 1;
    if (t >= T.open && t < T.trick.start && drop) on = t < drop.at ? 1 - ramp(t, T.open, 0.35) : Math.min(1.12, pop(t, drop.at + 0.02));
    let ch = DAY[cube].faces[slot];
    let fill: string | undefined;
    if (slot >= 3 && t >= T.close.start && t < T.fold) {
      ch = "?";
      fill = "#F4EEE6";
    }
    if (ch === "6") {
      const glow = t >= T.close.start ? ramp(t, T.fold, 0.3) * (1 - ramp(t, T.end + 0.5, 0.6)) : t >= T.trick.start ? ramp(t, T.flip, 0.5) : 0;
      fill = tint(glow, PAPER.hi) ?? fill;
    }
    // one pulse each: the teal cross's six faces ("only 6 faces"), then the six faces still free
    const six = cube === 1 ? Math.sin(Math.PI * clamp01((t - T.sixFaces - slot * 0.08) / 0.4)) : 0;
    const free = slot >= 3 ? Math.sin(Math.PI * clamp01((t - T.stuck.start - 0.1 - (slot - 3 + cube * 3) * 0.08) / 0.4)) : 0;
    return { ch, on, fill, big: 1 + 0.1 * Math.max(six, free) };
  };

  // the closed pair leans a little, so it reads as solid; the crosses face the camera
  const tiltX = 0.3 * (1 - flat);
  const tiltY = (-0.36 + 0.04 * Math.sin(t * 0.8)) * (1 - flat);
  const centre = world(CX, cy);

  const monthOn = t >= T.months.start - 0.05 && t < T.close.start + 0.3 ? ramp(t, T.months.start, 0.4) * (1 - ramp(t, T.close.start - 0.15, 0.3)) : 0;
  const msize = 215 / PPU;
  const clash = easeInOut(window01(t, T.clash, T.mflip, 0.5));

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
              const spot: V3 = [((p.place - 0.5) * GAP + Math.sign(p.place - 0.5) * p.lift * 0.5) * size, p.lift * size, p.z * size];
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
          <group position={world(CX, 700)} rotation={[0.3, -0.3 + 0.04 * Math.sin(t * 0.8), 0]} scale={monthOn}>
            {MCUBES.map((c, i) => {
              const p = poseAt(M, i, t);
              // the clash: the cube showing կ turns to let its other face, ո, be seen too
              const q = i === 1 ? p.q.clone().premultiply(turn(Y, -0.45 * clash)) : p.q.clone();
              return (
                <group key={i} position={[(p.place - 1) * 1.4 * msize, p.lift * msize, p.z * msize]} quaternion={q} scale={msize}>
                  <Cube color={c.color} flat={0} faces={c.faces.map((ch): Face => {
                    const red = i === 1 && (ch === "կ" || ch === "ո") && clash > 0.05;
                    const wrong = i === 0 && ch === "ս" ? (t >= T.mflip ? 0 : ramp(t, T.no + 0.4, 0.4)) : 0;
                    const turned = i === 0 && ch === "ս" ? ramp(t, T.mflip, 0.5) : 0;
                    return { ch, on: 1, edge: red ? BAD : undefined, fill: turned > 0 ? tint(turned, PAPER.hi) : red ? "#FBE3E3" : tint(wrong, "#FBE3E3") };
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

      <Needs t={t} T={T} />
      <Row t={t} T={T} />
      {[["1", T.d11, -1], ["2", T.d22, 1]].map(([d, at, side]) => (
        <Pair key={d as string} a={d as string} b={d as string} x={CX + (side as number) * 130} y={1170} s={88} on={ramp(t, at as number, 0.3) * window01(t, T.doubles.start, T.zero.start, 0.25)} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Pair key={i} a="0" b={String(i + 1)} x={CX + (i - 4) * 100} y={1165} s={47} on={ramp(t, T.nine - 0.9, 0.4) * window01(t, T.zero.start, T.stuck.start, 0.25)} />
      ))}
      <Sheet t={t} T={T} />
      <MonthList t={t} T={T} />
      <Chip text="10 ձև" x={CX} y={1080} size={60} on={ramp(t, T.ways, 0.3) * window01(t, T.ways, T.fold, 0.3)} />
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
    { t: T.ten + 0.1, name: "pop" },
    { t: T.all10 + 0.9, name: "thud" },
    { t: T.swap + 0.5, name: "whoosh" },
    { t: T.open + 0.2, name: "swish" },
    { t: S.at("doubles", "1-ը"), name: "pluck1" },
    { t: S.at("doubles", "2-ը"), name: "pluck2" },
    { t: T.drops[5].at, name: "pluck3" },
    { t: T.out + 0.3, name: "thud" },
    { t: T.flip + 0.9, name: "chime" },
    { t: T.all + 0.4, name: "ding" },
    { t: T.clash + 0.4, name: "thud" },
    { t: T.mflip + 0.8, name: "chime" },
    { t: T.last + 0.7, name: "click" },
  ];
};
