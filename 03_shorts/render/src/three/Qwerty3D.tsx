// qwerty: was the QWERTY layout made to slow typists down? (03_shorts/qwerty: script, PLAN.md with the facts). 3D studio (DECISIONS #77, #81); replaces the
// all-Manim v5. The star is an old typewriter that works: a key goes down, its bar swings out of the basket and strikes, the letter stands on the paper, the
// carriage moves on.
//   hook       a snail in a typist's collar and bun, at night, under a lamp; the machine types QWERTY; the bored typist turns into that snail; the stamp
//              «առասպել», a key throws the small snail off, the light goes on and the keys fly about
//   sholes     a workshop: Sholes and two friends put the machine together; its keys keep changing places; the first, piano-like keyboard in two rows
//   jam        inside the basket: T and H swing up together and jam, move apart, pass each other; a question mark; two historians argue until their beards are long
//   telegraph  two researchers lift a cloth off a Morse key; an operator turns dots into text; the keys change for him; Z and S E are the same dots, so Z moves in
//   remington  a belt with rifles and sewing machines, then typewriters; almost today's keys
//   standard   four makers put their machines together; the top row is handed from machine to machine; the same hands on four machines
//   stuck      the letters of English as columns on the keys, QWERTY against Dvorak; an office where one person switches, and switches back
//   armenian   the keys turn to Armenian letters under Ararat
//   takeaway   the neat story is a gift box with a bow: wrong; the whole family of machines with the same row
// Colours: yellow = QWERTY, pink = the myth, the jam, a doubt, teal = the telegraph and Dvorak, blue = alphabetical order.
// Schematic (tagged «սխեմա»): the layouts between the first one and QWERTY, the order in the basket, "almost QWERTY". Column heights are Norvig's letter
// frequencies to scale; the middle-row shares are their sums (32.46 and 70.36%).
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, W, clay, curveAt, gloss, metal, screenOf, shotAt } from "./studio";
import type { StudioProps, ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Inst, Soft, vapour } from "./parts/air";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, Folk } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { ARCH, BX, Built, CY, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { palm } from "./parts/person";
import { Belt, Chair, Clock, Glasses } from "./parts/things";
import { Cuff, Hand, POSES, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Ararat, Sky } from "./parts/winter";
import RAW from "../data/qwerty.json";

const YEL = "#FFD43B", MYTH = "#E5397F", TELE = "#1E9C8C", ABC = "#5B8DEF", GOLD = "#D9A93F", CREAM = "#FFF6E6", INK = "#2E2933", BODY = "#3F3A63", WOOD = "#B98A5E";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const r20 = (x: number) => Math.round(x * 20) / 20;

const times = (S: Timeline) => ({
  keys: S.at("hook", "ստեղնաշարի"), qw: S.at("hook", "քվերթի"), typist: S.at("hook", "մեքենագրողներին"), slow: S.at("hook", "դանդաղեցնեն"), myth0: S.at("hook", "Սա"), myth: S.at("hook", "առասպել"), real: S.at("hook", "Իրական"), much: S.at("hook", "շատ"), mixed: S.at("hook", "խառն"),
  sholes: S.beat("sholes"), name: S.at("sholes", "Քրիստոֆեր"), pals: S.at("sholes", "ընկերների"), machine: S.at("sholes", "գրամեքենա"), board: S.at("sholes", "Ստեղնաշարը"), years: S.at("sholes", "տարիների"), many: S.at("sholes", "բազմիցս"), changed: S.at("sholes", "փոխվեց"), first: S.at("sholes", "Առաջին"), letters: S.at("sholes", "տառերը"), alpha: S.at("sholes", "այբբենական"),
  jam: S.beat("jam"), often: S.at("jam", "հաճախակի"), used: S.at("jam", "օգտագործվող"), apart: S.at("jam", "հեռացրին"), metalW: S.at("jam", "մետաղե"), noJam: S.at("jam", "չխճճվեն"), maybe: S.at("jam", "Գուցե"), but: S.at("jam", "բայց"), hist: S.at("jam", "պատմաբանները"), today: S.at("jam", "օրս"),
  tele: S.beat("telegraph"), other: S.at("telegraph", "այլ", 0), showed: S.at("telegraph", "ցույց"), early: S.at("telegraph", "Առաջին"), oper: S.at("telegraph", "հեռագրիչներն"), which: S.at("telegraph", "որոնք"), msgs: S.at("telegraph", "հաղորդագրություններն"), text: S.at("telegraph", "տեքստի"), board2: S.at("telegraph", "Ստեղնաշարը"), needs: S.at("telegraph", "կարիքներով"),
  eg: S.at("telegraph", "Օրինակ"), oneL: S.at("telegraph", "մի"), confused: S.at("telegraph", "շփոթվում"), two: S.at("telegraph", "երկու", 0), pair: S.at("telegraph", "զույգի"), put: S.at("telegraph", "դրեցին"), beside: S.at("telegraph", "կողքին"), teleEnd: S.beat("telegraph").end,
  rem: S.beat("remington"), remW: S.at("remington", "Ռեմինգթոնը"), arms: S.at("remington", "զենք"), sew: S.at("remington", "կարի"), comp: S.at("remington", "ընկերությունը"), then: S.at("remington", "Այդ"), almost: S.at("remington", "գրեթե"),
  std: S.beat("standard"), united: S.at("standard", "միավորվեցին"), qw2: S.at("standard", "քվերթին"), stdW: S.at("standard", "ստանդարտ"), next: S.at("standard", "Հետո"), tty: S.at("standard", "հեռատիպերին"), pc: S.at("standard", "համակարգիչներին"), phone: S.at("standard", "հեռախոսներին"), every: S.at("standard", "Ամեն"), inh: S.at("standard", "ժառանգեց"), people: S.at("standard", "մարդիկ"), relearn: S.at("standard", "վերասովորել"),
  stuck: S.beat("stuck"), best: S.at("stuck", "լավագույն", 0), notBest: S.at("stuck", "չէ։"), dvorak: S.at("stuck", "Դվորակի"), oftenL: S.at("stuck", "ամենից"), middle: S.at("stuck", "միջին"), fingers: S.at("stuck", "մատներն"), less: S.at("stuck", "քիչ"), so: S.at("stuck", "Ուրեմն"), why: S.at("stuck", "ինչո՞ւ"), firstS: S.at("stuck", "առաջինը"), noGain: S.at("stuck", "ձեռնտու"), again: S.at("stuck", "նորից"), around: S.at("stuck", "շուրջդ"), old: S.at("stuck", "հինն"), thus: S.at("stuck", "Այդպես"), stay: S.at("stuck", "մնում"),
  arm: S.beat("armenian"), us: S.at("armenian", "մեզ"), armW: S.at("armenian", "հայերեն"), lettersA: S.at("armenian", "տառերը"), a: S.at("armenian", "Ա"), s: S.at("armenian", "Ս"),
  take: S.beat("takeaway"), inv: S.at("takeaway", "հորինեցին"), wrong: S.at("takeaway", "սխալ"), realT: S.at("takeaway", "Իսկ"), everyT: S.at("takeaway", "ամեն"), inhT: S.at("takeaway", "ժառանգեց"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ layouts: letter -> [column, row] in key widths, row 0 on top
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], LET = ROWS.join("").split(""), OFF = [0, 0.25, 0.75];
type Lay = Record<string, [number, number]>;
const SLOTS = ROWS.flatMap((r, j) => r.split("").map((_, i) => [i - 4.5 + OFF[j], j] as [number, number]));
const MODERN: Lay = Object.fromEntries(LET.map((c, i) => [c, SLOTS[i]]));
const mixed = (seed: number): Lay => { const p = SLOTS.map((s, i) => ({ s, k: random(`lay${seed}|${i}`) })).sort((a, b) => a.k - b.k); return Object.fromEntries(LET.map((c, i) => [c, p[i].s])); };
const swap = (l: Lay, a: string, b: string): Lay => ({ ...l, [a]: l[b], [b]: l[a] });
const NEAR = swap(MODERN, "R", "M"), TELE0 = swap(NEAR, "Z", "N"); // "almost like this"; before Z moves in next to S and E (both schematic)
const DVO: Lay = Object.fromEntries((([["PYFGCRL", 3, 0], ["AOEUIDHTNS", 0, 1], ["QJKXBMWVZ", 1, 2]]) as [string, number, number][]).flatMap(([s, x, j]) => s.split("").map((c, i) => [c, [i + x - 4.5 + [0, 0.12, 0.3][j], j] as [number, number]])));
const L1 = mixed(509), L2 = mixed(511), L3 = mixed(517);
// a keyboard that changes at given times: where the key is now and how high it hops
const flow = (t: number, c: string, seq: [number, Lay][], dur = 0.55): { x: number; r: number; up: number } => {
  let i = 0;
  while (i + 1 < seq.length && t >= seq[i + 1][0]) i++;
  const b = seq[i][1][c];
  if (i === 0) return { x: b[0], r: b[1], up: 0 };
  const a = seq[i - 1][1][c], u = clamp01((t - seq[i][0] - 0.22 * random(`fl${c}${i}`)) / dur), e = smooth(u), far = Math.hypot(a[0] - b[0], a[1] - b[1]);
  return { x: lerp(a[0], b[0], e), r: lerp(a[1], b[1], e), up: far < 0.01 ? 0 : Math.sin(Math.PI * u) * (0.8 + 0.9 * random(`fh${c}${i}`)) };
};

// ================================================================ letters painted on things
const glyphMat = (c: string, col: string, small = "") => canvasMat(`qg|${c}|${col}|${small}`, 128, 128, (g) => {
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.font = "900 98px NotoArm"; g.fillText(c, small ? 56 : 64, small ? 58 : 70, 118);
  if (small) { g.font = "800 38px NotoArm"; g.fillStyle = "#8D8494"; g.fillText(small, 103, 104); }
});
const plane = () => once("qw-plane", () => new THREE.PlaneGeometry(1, 1));
const Glyph: React.FC<{ c: string; at: V3; s: number; rot?: V3; col?: string; small?: string; sx?: number }> = ({ c, at, s, rot, col = INK, small, sx = 1 }) => <mesh position={at} rotation={rot} scale={[s * sx, s, 1]} geometry={plane()} material={glyphMat(c, col, small)} receiveShadow />;
const inkOn = (fill: string) => (fill === TELE || fill === MYTH || fill === ABC ? "#FFFFFF" : INK);

// ================================================================ the typewriter. Its own units: 1.46 wide, front to +z, stands on y 0
type Stroke = { t: number; c: string };
const typed = (s: string, t0: number, dt: number): Stroke[] => s.split("").map((c, i) => ({ t: t0 + i * dt, c }));
const strikeK = (x: number) => (x < 0 ? 0 : x < 0.1 ? Math.pow(x / 0.1, 1.5) : x < 0.15 ? 1 : 1 - smooth((x - 0.15) / 0.2));
const downK = (x: number) => (x < -0.07 ? 0 : x < 0 ? (x + 0.07) / 0.07 : x < 0.1 ? 1 : 1 - smooth((x - 0.1) / 0.12));
const KP = 0.127, TAU = 0.5;
const keyAt = (x: number, r: number, up = 0): V3 => [x * KP, 0.43 - 0.078 * r + up * 0.13, 0.605 + 0.138 * r];
const PP: V3 = [0, 0.8, -0.245], SEG0: V3 = [0, 0.524, -0.0135], BR = 0.15, BH = 0.36, BL = Math.hypot(BR, BH), AX: V3 = [0, 0.766, -0.643], FW: V3 = [0, 0.643, 0.766]; // print point; middle, radius and axis of the ring the bars turn on
const A0 = -0.87, A1 = Math.atan2(BH, -BR);
const bar = (u: number, k: number) => {
  const th = lerp(3.02, 0.12, u), rad = new THREE.Vector3(Math.cos(th), Math.sin(th) * FW[1], Math.sin(th) * FW[2]), P = rad.clone().multiplyScalar(BR).add(new THREE.Vector3(...SEG0)), a = lerp(A0, A1, k);
  const d = rad.multiplyScalar(Math.cos(a)).addScaledVector(new THREE.Vector3(...AX), Math.sin(a)).normalize();
  return { P, d, head: P.clone().addScaledVector(d, BL) };
};
const cap = () => once("qw-cap", () => new THREE.CylinderGeometry(0.054, 0.054, 0.022, 32).rotateX(TAU)), rim = () => once("qw-rim", () => new THREE.TorusGeometry(0.055, 0.0085, 10, 34).rotateX(Math.PI / 2 + TAU)), stem = () => once("qw-stem", () => new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8).translate(0, -0.1, 0));
const rod1 = () => once("qw-rod", () => new THREE.CylinderGeometry(1, 1, 1, 10)), slug1 = () => once("qw-slug", () => new THREE.BoxGeometry(1, 1, 1));
const SIDE: [number, number][] = [[1.05, 0.03], [1.06, 0.17], [0.86, 0.26], [0.58, 0.42], [0.44, 0.58], [0.2, 0.7], [-0.1, 0.72], [-0.42, 0.66], [-0.5, 0.5], [-0.5, 0.03]];
const COL = once("qw-dirs", () => new THREE.Vector3(0, 1, 0));
export type TwP = {
  at?: V3; yaw?: number; s?: number; t: number; lines?: Stroke[][]; cw?: number; fs?: number; paper?: number; body?: string; order?: string; labels?: number; held?: Record<string, number>; spot?: Record<string, number>; hot?: Record<string, string>;
  pos?: (c: string) => { x: number; r: number; up: number }; fill?: (c: string) => string | undefined; stage?: number; spools?: boolean; press?: (c: string) => number; shake?: number; center?: boolean; glow?: number; nudge?: Record<string, V3>; toss?: (c: string) => V3; plain?: boolean;
};
// lines: what is typed and when, one list for each line; order: the letters in the basket from left to right; held: bars that hang at k; spot: a letter's place in
// the basket (0-1) when it is on its way; hot: a colour for some bars; stage 0-1: the machine being put together; toss: keys thrown about
const Typewriter: React.FC<TwP> = ({ at = [0, 0, 0], yaw = 0, s = 1, t, lines = [], cw = 0.115, fs = 0.17, paper = 0.62, body = BODY, order = LET.join(""), labels = 0, held = {}, spot = {}, hot = {}, pos = (c) => ({ x: MODERN[c][0], r: MODERN[c][1], up: 0 }), fill = () => undefined, stage = 9, spools = true, press = () => 0, shake = 0, center, glow = 0, nudge = {}, toss, plain }) => {
  const all = lines.flat(), dn = (c: string) => Math.max(press(c), ...all.filter((q) => q.c === c).map((q) => downK(t - q.t)), 0), st = (c: string) => Math.max(held[c] ?? 0, ...all.filter((q) => q.c === c).map((q) => strikeK(t - q.t)), 0);
  const p = (k0: number, d = 0.22) => { const k = smooth((stage - k0) / d); return { position: [0, 0.7 * (1 - k), 0] as V3, scale: Math.max(0.001, 0.4 + 0.6 * k) * (k > 0.01 ? 1 : 0.001) }; };
  let li = 0;
  while (li + 1 < lines.length && t >= lines[li + 1][0].t - 0.3) li++;
  const cur = lines[li] ?? [], n = cur.reduce((a, q) => a + smooth((t - q.t - 0.13) / 0.12), 0), last = cur.length ? cur[cur.length - 1].t : 0;
  const cx0 = cur.length ? -(n - (cur.length - 1) / 2) * cw : 0, ret = li > 0 ? smooth((t - (lines[li][0].t - 0.3)) / 0.24) : 1, endOf = (l: Stroke[]) => -(l.length - (l.length - 1) / 2) * cw;
  const cx = center && t > last ? lerp(cx0, 0, smooth((t - last - 0.25) / 0.5)) : li > 0 ? lerp(endOf(lines[li - 1]), cx0, ret) : cx0, feed = (j: number) => { let f = 0; for (let i = j + 1; i <= li; i++) f += i === li ? ret : 1; return f * fs * 1.08; };
  const L = order.split(""), bars = L.map((c, i) => ({ c, u: spot[c] ?? i / (L.length - 1), k: st(c) })).map((b) => ({ ...b, ...bar(b.u, b.k) }));
  const cold = bars.filter((b) => !hot[b.c]), Y = COL, q0 = new THREE.Quaternion();
  const shaft = (b: (typeof bars)[number]) => new THREE.Matrix4().compose(b.P.clone().addScaledVector(b.d, BL / 2), q0.clone().setFromUnitVectors(Y, b.d), new THREE.Vector3(0.0075, BL, 0.0075));
  const head = (b: (typeof bars)[number]) => new THREE.Matrix4().compose(b.head, q0.clone().setFromUnitVectors(Y, b.d), new THREE.Vector3(0.022, 0.07, 0.034));
  const steel = metal("#CFD5DC", { rough: 0.25 }), dark = gloss(body), gold = metal(GOLD, { rough: 0.3 });
  const keys = LET.map((c, i) => { const f = pos(c), w = toss?.(c), q = keyAt(f.x, f.r, f.up), g = smooth((stage - 0.72 - 0.2 * (i / 26)) / 0.12); return { c, f: fill(c) ?? CREAM, p: [q[0] + (w?.[0] ?? 0), q[1] - 0.045 * dn(c) + (w?.[1] ?? 0) + 0.5 * (1 - g), q[2] + (w?.[2] ?? 0)] as V3, g: g > 0.02 ? 1 : 0.001 }; });
  return (
    <group position={[at[0] + shake * 0.012 * Math.sin(t * 60), at[1], at[2]]} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      <group {...p(-0.3)}>
        <RBox at={[0, 0.06, 0.28]} size={[1.44, 0.1, 1.52]} r={0.045} mat={dark} />
        {[-0.6, 0.6].map((x) => [-0.35, 0.92].map((z) => <Ball key={`${x}${z}`} at={[x, 0.012, z]} r={[0.05, 0.02, 0.05]} mat={clay("#2B2733")} />))}
      </group>
      <group {...p(0.05)}>
        {[-0.65, 0.73].map((x, i) => <group key={x} position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><Puff name="qw-side" pts={SIDE} depth={0.05} bevel={0.016} smooth={false} mat={dark} />{plain ? null : <Tube name="qw-pin" pts={[[0.98, 0.1, 0], [0.84, 0.2, 0], [0.55, 0.36, 0], [0.4, 0.52, 0], [0.18, 0.63, 0], [-0.1, 0.65, 0], [-0.38, 0.6, 0], [-0.44, 0.46, 0], [-0.44, 0.1, 0]].map(([a, b]) => [a, b, i ? -0.002 : 0.083] as V3)} r={0.006} mat={gold} shadow={false} />}</group>)}
        <RBox at={[0, 0.3, -0.42]} size={[1.34, 0.52, 0.16]} r={0.03} mat={dark} />
        <RBox at={[0, 0.215, 0.78]} size={[1.32, 0.05, 0.56]} r={0.02} rot={[0.5, 0, 0]} mat={gloss("#2C2942")} />
        <RBox at={[0, 0.28, 0.16]} size={[1.3, 0.04, 0.78]} r={0.02} mat={gloss("#2C2942")} />
        <RBox at={[0, 0.17, 1.02]} size={[0.72, 0.045, 0.075]} r={0.022} rot={[0.3, 0, 0]} mat={gloss("#1F1C2C")} />
      </group>
      <group {...p(0.28)}>
        <mesh position={SEG0} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...AX)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI))} material={gold} castShadow><torusGeometry args={[BR, 0.02, 12, 44, Math.PI]} /></mesh>
        <Inst geo={rod1()} mat={steel} ms={cold.map(shaft)} shadow /><Inst geo={slug1()} mat={steel} ms={cold.map(head)} shadow />
        {bars.filter((b) => hot[b.c]).map((b) => <React.Fragment key={b.c}><Inst geo={rod1()} mat={gloss(hot[b.c], { emissive: hot[b.c], glow: 0.25 })} ms={[shaft(b), head(b)]} shadow /></React.Fragment>)}
        {labels > 0.02 ? bars.map((b) => { const f = hot[b.c] ?? CREAM, q = (hot[b.c] ? 1.35 : 1.1) * labels, u = nudge[b.c] ?? [0, 0, 0]; return <group key={b.c} position={[b.head.x + u[0], b.head.y + 0.012 + u[1], b.head.z + 0.012]} rotation={[-0.72, 0, u[2]]} scale={q}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(f)} castShadow><cylinderGeometry args={[0.044, 0.044, 0.02, 30]} /></mesh><Glyph c={b.c} at={[0, 0, 0.0115]} s={0.07} col={inkOn(f)} /></group>; }) : null}
      </group>
      <group {...p(0.5)}>
        <RBox at={[0, 0.69, -0.36]} size={[1.3, 0.06, 0.13]} r={0.02} mat={steel} />
        {spools ? [-1, 1].map((q) => <group key={q} position={[q * 0.47, 0.725, -0.06]}><mesh material={gloss("#2B2733")} castShadow><cylinderGeometry args={[0.12, 0.12, 0.045, 36]} /></mesh><mesh position={[0, 0.026, 0]} material={steel}><cylinderGeometry args={[0.1, 0.1, 0.012, 36]} /></mesh><mesh position={[0, 0.036, 0]} material={gold}><cylinderGeometry args={[0.03, 0.03, 0.016, 20]} /></mesh><Seg a={[-q * 0.1, 0, -0.03]} b={[-q * 0.44, 0.045, -0.165]} r={0.008} mat={clay("#2B2733")} shadow={false} /></group>) : null}
        <group position={[cx, 0, 0]}>
          <mesh position={[0, 0.8, -0.335]} rotation={[0, 0, Math.PI / 2]} material={clay("#26232E", { rough: 0.5 })} castShadow><cylinderGeometry args={[0.083, 0.083, 1.14, 40]} /></mesh>
          {[-1, 1].map((q) => <group key={q}><mesh position={[q * 0.62, 0.8, -0.335]} rotation={[0, 0, Math.PI / 2]} material={gold} castShadow><cylinderGeometry args={[0.065, 0.065, 0.075, 28]} /></mesh><mesh position={[q * 0.58, 0.8, -0.335]} rotation={[0, 0, Math.PI / 2]} material={steel}><cylinderGeometry args={[0.1, 0.1, 0.02, 32]} /></mesh></group>)}
          <Tube name="qw-lever" pts={[[-0.57, 0.86, -0.3], [-0.6, 0.93, -0.24], [-0.68, 0.96, -0.12], [-0.72, 0.94, -0.02]]} r={0.014} mat={steel} />
          {paper > 0.02 ? (
            <group position={PP} rotation={[-0.26, 0, 0]}>
              <RBox at={[0, paper / 2 - 0.1, -0.004]} size={[0.92, paper + 0.2, 0.008]} r={0.003} mat={clay("#FFFDF7", { rough: 0.9 })} />
              {lines.map((ln, j) => ln.map((q, i) => (q.c !== " " && t >= q.t + 0.09 ? <Glyph key={`${j}|${i}`} c={q.c} at={[(i - (ln.length - 1) / 2) * cw, fs * 0.38 + feed(j), 0.0035]} s={fs * (1 + 0.25 * bump(t, q.t + 0.09, 0.2))} /> : null)))}
            </group>
          ) : null}
        </group>
      </group>
      {stage > 0.72 ? <>
        <Copies geo={stem()} mat={steel} items={keys.map((q) => ({ p: q.p, s: q.g }))} /><Copies geo={cap()} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} items={keys.map((q) => ({ p: q.p, s: q.g, c: q.f }))} /><Copies geo={rim()} mat={metal("#D8C08A", { rough: 0.25 })} items={keys.map((q) => ({ p: q.p, s: q.g }))} />
        {glow > 0.05 ? keys.filter((q) => q.f === YEL).map((q) => <mesh key={`g${q.c}`} position={[q.p[0], q.p[1] + 0.0008, q.p[2] + 0.0008]} geometry={cap()} material={gloss(YEL, { emissive: "#FFC21A", glow: Math.round(glow * 10) / 11 })} />) : null}
        {keys.map((q) => q.g > 0.5 ? <Glyph key={q.c} c={q.c} at={[q.p[0], q.p[1] + 0.0125 * Math.cos(TAU), q.p[2] + 0.0125 * Math.sin(TAU)]} rot={[-(Math.PI / 2 - TAU), 0, 0]} s={0.086} col={inkOn(q.f)} /> : null)}
      </> : null}
    </group>
  );
};

// ================================================================ people of 1870 and of today
Object.assign(POSES, { tickA: { curl: [0.3, 0.85, 0.3, 0.85], spread: 0.12, thumb: [0.85, 0.5, -0.3] }, tickB: { curl: [0.85, 0.3, 0.85, 0.3], spread: 0.12, thumb: [0.75, 0.3, -0.45] } });
const wiggle = (t: number, v = 7) => ((Math.floor(Math.max(0, t) * v) % 2) ? "tickA" : "tickB");
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: string };
type PeopleP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const People: React.FC<PeopleP> = ({ look, pose, eyes = {}, hands = [], children, ...p }) => {
  const now = useT(), id = random(`${look.top}${look.hair}${p.at?.[0] ?? 0}`), shut = ((now + 3.4 * id) % 3.4) < 0.13 ? 0.06 : 1;
  pose = { ...pose, hip: (pose.hip ?? 0) + 0.0035 * Math.sin(now * 2.1 + 6 * id) };
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={pose} {...p} eyes={{ ...eyes, open: (eyes.open ?? 1) * shut }}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={(h.pose ?? "open") as HandPose} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const Fore: React.FC<{ at: V3; dir: V3; up: V3; pose: string; th?: number; s?: number; color: string; len?: number }> = ({ at, dir, up, pose, th = 1, s = 2, color, len = 0.4 }) => (
  <group position={at} quaternion={aimHand(dir, up)} scale={s}>
    <Hand at={[0, 0, 0]} q={new THREE.Quaternion()} th={th} pose={pose as HandPose} />
    <group position={[0, 0, -0.03]}><Cuff at={[0, 0, 0]} dir={[0, 0, 1]} color={color} /></group>
    <Seg a={[0, 0, -0.04]} b={[0, 0, -len]} r={0.045} r2={0.056} mat={clay(color, { rough: 0.8 })} />
  </group>
);
const Moustache: React.FC<{ c?: string; k?: number }> = ({ c = "#2C2430", k = 1 }) => <>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.012, -0.056, 0.203]} b={[s * 0.07 * k, -0.068, 0.186]} r={0.018} r2={0.013} mat={clay(c, { rough: 0.8 })} /><Seg a={[s * 0.07 * k, -0.068, 0.186]} b={[s * 0.108 * k, -0.04, 0.17]} r={0.013} r2={0.005} mat={clay(c, { rough: 0.8 })} /></group>)}</>;
const BEARD: [number, number][] = [[-0.165, 0], [-0.09, -0.02], [0, -0.028], [0.09, -0.02], [0.165, 0], [0.155, -0.11], [0.1, -0.21], [0.03, -0.27], [-0.03, -0.27], [-0.1, -0.21], [-0.155, -0.11]];
const Beard: React.FC<{ c: string; k?: number }> = ({ c, k = 1 }) => <group position={[0, -0.045, 0.075]} rotation={[0.1, 0, 0]} scale={[1, k, 1]}><Puff name="qw-beard" pts={BEARD} depth={0.06} bevel={0.04} mat={clay(c, { rough: 0.9 })} /></group>;
const Shirt: React.FC<{ tie?: string }> = ({ tie = "#7B3342" }) => (
  <>
    <Puff name="qw-shirt" pts={[[-0.075, 0.12], [0.075, 0.12], [0.045, 0.02], [0, -0.075], [-0.045, 0.02]]} at={[0, 0.385, 0.108]} depth={0.014} bevel={0.01} mat={clay("#FBF7EF", { rough: 0.8 })} />
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.034, 0.475, 0.128]} r={[0.036, 0.022, 0.017]} rot={[0, 0, q * 0.3]} mat={clay(tie)} />)}<Ball at={[0, 0.475, 0.135]} r={[0.014, 0.015, 0.014]} mat={clay(tie)} />
    {[0.26, 0.19, 0.12].map((y) => <Ball key={y} at={[0, y, 0.136]} r={[0.0105, 0.0105, 0.006]} mat={metal(GOLD)} shadow={false} />)}
  </>
);
const Quiff: React.FC<{ c: string }> = ({ c }) => <>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.188, 0.055, 0.015]} r={[0.03, 0.085, 0.055]} mat={clay(c, { rough: 0.75 })} />)}{[[-0.1, 0.19, 0.1, 0.085, -0.1], [0.0, 0.225, 0.105, 0.1, 0.15], [0.1, 0.2, 0.09, 0.08, 0.5]].map(([x, y, z, q, r], i) => <Ball key={i} at={[x, y, z]} r={[q, 0.062, 0.095]} rot={[0.3, 0, r]} mat={clay(c, { rough: 0.75 })} />)}</>;
const TopHat: React.FC<{ c?: string; h?: number }> = ({ c = "#2F2C3A", h = 0.26 }) => <group position={[0, 0.13, -0.02]} rotation={[-0.08, 0, 0]}><mesh material={clay(c, { rough: 0.6 })} castShadow><cylinderGeometry args={[0.29, 0.29, 0.018, 48]} /></mesh><mesh position={[0, h / 2, 0]} material={clay(c, { rough: 0.6 })} castShadow><cylinderGeometry args={[0.2, 0.185, h, 44]} /></mesh><mesh position={[0, 0.035, 0]} material={clay("#8B7AA8")}><cylinderGeometry args={[0.19, 0.19, 0.05, 44]} /></mesh></group>;
const Bowler: React.FC<{ c?: string }> = ({ c = "#4A3B34" }) => <group position={[0, 0.115, -0.02]} rotation={[-0.1, 0, 0]}><mesh material={clay(c, { rough: 0.7 })} castShadow scale={[1, 1, 1.05]}><cylinderGeometry args={[0.275, 0.275, 0.018, 44]} /></mesh><mesh geometry={once("qw-bowl", () => new THREE.SphereGeometry(0.212, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(c, { rough: 0.7 })} castShadow /></group>;
const Visor: React.FC = () => <group position={[0, 0.1, 0]} rotation={[-0.06, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#2F6B52")}><torusGeometry args={[0.198, 0.02, 10, 48]} /></mesh><mesh position={[0, 0.004, 0.1]} rotation={[0.16, 0, 0]} material={clay("#3E9A72", { opacity: 0.85, rough: 0.2, coat: 0.6 })} castShadow><cylinderGeometry args={[0.24, 0.25, 0.012, 40, 1, false, -1.25, 2.5]} /></mesh></group>;
const SHOLES: ToyLook = { top: "#7A5B45", sleeve: "#F1ECE2", hair: "#BDB6B0", style: "curly", legs: "#54483F", shoes: "#3B322D", logo: false };
const PAL1: ToyLook = { top: "#6B8A62", sleeve: "#E6EDEF", hair: "#B5602F", style: "short", legs: "#4A5578", shoes: "#3B322D", logo: false };
const PAL2: ToyLook = { top: "#7C6A93", sleeve: "#EFE6EF", hair: "#3A2C28", style: "short", legs: "#4F5B4B", shoes: "#3B322D", logo: false, skin: "#EDB98F" };
const OPER: ToyLook = { top: "#4A6A8E", sleeve: "#E9EDF4", hair: "#2C2430", style: "short", legs: "#3F4660", shoes: "#2F2A30", logo: false };
const TYPIST: ToyLook = { top: "#8A6FC2", hair: "#8A4B2E", style: "bun", legs: "#5A4B7C", shoes: "#3B322D", logo: false };
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };

// dressed: the typist's hair, collar and glasses on a snail
const Snail: React.FC<{ at: V3; t: number; s?: number; spin?: number; right?: boolean; dressed?: boolean; nod?: number }> = ({ at, t, s = 1, spin = 0, right, dressed, nod = 0 }) => (
  <group position={at} rotation={[0, 0, spin]} scale={[right ? s : -s, s, s]}>
    <Seg a={[-0.14, 0.018, 0]} b={[0.1 + 0.012 * Math.sin(t * 3), 0.022, 0]} r={0.027} mat={clay("#EBC08F")} />
    <group position={[0.1, 0.03, 0]} rotation={[0, 0, -nod]}><group position={[-0.1, -0.03, 0]}><Seg a={[0.1, 0.025, 0]} b={[0.148, 0.1, 0]} r={0.03} mat={clay("#EBC08F")} />
    {dressed ? <><mesh position={[0.122, 0.058, 0]} rotation={[Math.PI / 2 - 0.1, -0.5, 0]} material={clay("#8A6FC2", { rough: 0.85 })} castShadow><torusGeometry args={[0.031, 0.012, 12, 32]} /></mesh><Ball at={[0.133, 0.124, 0]} r={[0.036, 0.02, 0.037]} rot={[0, 0, -0.5]} mat={clay("#8A4B2E", { rough: 0.8 })} /><Ball at={[0.112, 0.15, 0]} r={0.022} mat={clay("#8A4B2E", { rough: 0.8 })} />{[-1, 1].map((q) => <Ball key={q} at={[0.13, 0.105, q * 0.03]} r={[0.018, 0.022, 0.012]} mat={clay("#8A4B2E", { rough: 0.8 })} />)}</> : null}
    {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[0.152, 0.115, q * 0.014]} b={[0.17 + 0.006 * Math.sin(t * 2.2 + q), 0.185, q * 0.036]} r={0.0065} mat={clay("#EBC08F")} /><Ball at={[0.172 + 0.006 * Math.sin(t * 2.2 + q), 0.197, q * 0.037]} r={0.027} mat={gloss("#FFFFFF")} /><Ball at={[0.19 + 0.006 * Math.sin(t * 2.2 + q), 0.198, q * 0.044]} r={0.0155} mat={gloss("#17141C")} />{dressed ? <mesh position={[0.172 + 0.006 * Math.sin(t * 2.2 + q), 0.197, q * 0.037]} rotation={[0, 0, -0.42]} geometry={once("qw-lid", () => new THREE.SphereGeometry(0.0305, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay("#E3AE78", { rough: 0.6 })} castShadow /> : null}</React.Fragment>)}
    <Seg a={[0.168, 0.088, 0.018]} b={[0.17, 0.092, -0.018]} r={0.004} mat={clay("#8A5A35")} shadow={false} />{[-1, 1].map((q) => <Ball key={q} at={[0.16, 0.098, q * 0.024]} r={[0.008, 0.007, 0.007]} mat={clay("#F0A08A")} shadow={false} />)}</group></group>
    <Ball at={[-0.025, 0.12, 0]} r={[0.1, 0.1, 0.06]} mat={gloss("#D2745A")} />
    {[1, -1].map((z) => <Tube key={z} name={`qw-spiral${z}`} pts={Array.from({ length: 22 }, (_, i) => { const a = i * 0.55, r = 0.008 + 0.0039 * i; return [-0.025 + r * Math.cos(a), 0.12 + r * Math.sin(a), z * (0.057 - 0.0009 * i)] as V3; })} r={0.009} mat={clay("#8A4B2A")} />)}
  </group>
);

// ================================================================ rooms
const roomGeo = (wall: string, low: string, rail: string) => build(`qw-room${wall}${low}`, () => {
  const o: Part[] = [{ g: BX(10, 5.6, 0.1), c: wall, at: [0, 2.8, -1.7] }, { g: BX(10, 1.0, 0.06), c: low, at: [0, 0.5, -1.62] }, { g: BX(10, 0.07, 0.1, 0.02), c: rail, at: [0, 1.03, -1.6] }, { g: BX(10, 0.1, 15.8), c: "#D9B98F", at: [0, -0.05, 6.1] }];
  for (let i = 0; i < 21; i++) o.push({ g: BX(0.36, 0.72, 0.02), c: rail, at: [-4.4 + 0.44 * i, 0.5, -1.592] }, { g: BX(0.3, 0.66, 0.02), c: low, at: [-4.4 + 0.44 * i, 0.5, -1.585] });
  for (let i = 0; i < 8; i++) o.push({ g: BX(10, 0.004, 0.012), c: "#C5A277", at: [0, 0.001, -1.4 + 0.5 * i] });
  return o;
});
const benchGeo = (w: number, d: number) => build(`qw-bench${w}|${d}`, () => {
  const o: Part[] = [{ g: BX(w, 0.07, d, 0.02), c: WOOD, at: [0, 0.705, 0] }, { g: BX(w - 0.16, 0.12, d - 0.12), c: "#A4774C", at: [0, 0.62, 0] }];
  for (const x of [-1, 1]) for (const z of [-1, 1]) o.push({ g: BX(0.09, 0.62, 0.09, 0.015), c: "#96693F", at: [x * (w / 2 - 0.12), 0.31, z * (d / 2 - 0.1)] });
  for (let i = 0; i < 3; i++) o.push({ g: BX(w - 0.02, 0.003, 0.008), c: "#9E7347", at: [0, 0.741, -d / 3 + (i * d) / 3] });
  return o;
});
const Bench: React.FC<{ at?: V3; w?: number; d?: number }> = ({ at, w = 2.5, d = 0.95 }) => <Built g={benchGeo(w, d)} at={at} mat={painted(0.55, { coat: 0.2 })} />;
const TOP = 0.742; // the height of a bench
const toolsGeo = () => build("qw-tools", () => {
  const o: Part[] = [{ g: BX(2.0, 0.05, 0.22, 0.01), c: "#8A5A3A", at: [0.2, 2.02, -1.5] }, ...[-0.7, 1.1].map((x): Part => ({ g: BX(0.04, 0.16, 0.18), c: "#7A4C2B", at: [x, 1.92, -1.53] }))];
  // hammers and pliers on hooks, wheels, tins and books on the shelf
  for (const [x, a] of [[-0.42, 0.1], [-0.2, -0.08]] as const) o.push({ g: BX(0.03, 0.3, 0.025, 0.008), c: "#A4774C", at: [x, 1.72, -1.6], rot: [0, 0, a] }, { g: BX(0.15, 0.06, 0.05, 0.012), c: "#7E8894", at: [x - 0.15 * a, 1.86, -1.6], rot: [0, 0, a] });
  for (const [x, y, r, n] of [[1.72, 1.62, 0.17, 12], [1.46, 1.88, 0.1, 9]] as const) { o.push({ g: CY(r, 0.04, 28), c: GOLD, at: [x, y, -1.62], rot: [Math.PI / 2, 0, 0] }, { g: CY(r * 0.3, 0.06, 16), c: "#8D6A24", at: [x, y, -1.61], rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.push({ g: BX(0.035, 0.05, 0.04), c: GOLD, at: [x + Math.cos(a) * (r + 0.015), y + Math.sin(a) * (r + 0.015), -1.62], rot: [0, 0, a - Math.PI / 2] }); } }
  ["#5F93AE", "#C9654B", "#8DAA74", "#E0B565", "#7E6BA6"].forEach((c, i) => o.push({ g: CY(0.055 + 0.012 * (i % 2), 0.16 + 0.04 * (i % 3), 18), c, at: [-0.62 + 0.17 * i, 2.13 + 0.02 * (i % 3), -1.5] }));
  ["#A2434F", "#3E7C8A", "#D9A93F", "#4E5F4A", "#7B3342", "#3F4A6B"].forEach((c, i) => o.push({ g: BX(0.05, 0.22 + 0.03 * (i % 3), 0.16, 0.008), c, at: [0.52 + 0.065 * i, 2.16 + 0.015 * (i % 3), -1.5], rot: [0, 0, i === 5 ? -0.22 : 0] }));
  return o;
});
// what lies about on a bench: papers, ink, spare keys, a screwdriver, a pencil
const messGeo = () => build("qw-mess", () => {
  const o: Part[] = [{ g: BX(0.3, 0.012, 0.22, 0.004), c: "#FFFDF7", at: [0, 0.006, 0], rot: [0, 0.3, 0] }, { g: BX(0.3, 0.012, 0.22, 0.004), c: "#F4EBDC", at: [0.03, 0.018, 0.02], rot: [0, -0.12, 0] }, { g: CY(0.045, 0.07, 20, 0.04), c: "#2F3D5C", at: [-0.23, 0.035, 0.05] }, { g: CY(0.026, 0.03, 16), c: "#D9A93F", at: [-0.23, 0.085, 0.05] }];
  for (const [x, z, a] of [[0.24, 0.12, 0], [0.31, 0.02, 1], [0.2, -0.13, 2], [0.36, 0.14, 3]] as const) o.push({ g: CY(0.034, 0.02, 24), c: "#FFF6E6", at: [x, 0.012 + 0.002 * a, z] }, { g: CY(0.038, 0.012, 24), c: "#D8B96A", at: [x, 0.007 + 0.002 * a, z] });
  o.push({ g: BX(0.02, 0.02, 0.2, 0.006), c: "#E0B565", at: [-0.05, 0.034, 0.03], rot: [0, 0.9, 0] }, stick([-0.36, 0.022, -0.1], [-0.22, 0.022, -0.16], 0.02, 0.018, "#C9503F"), stick([-0.22, 0.022, -0.16], [-0.1, 0.02, -0.21], 0.007, 0.007, "#C5CCD4"));
  return o;
});
const Mess: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => <Built g={messGeo()} at={at} rot={[0, yaw, 0]} scale={s} mat={painted(0.5, { coat: 0.25 })} />;
export const Cup: React.FC<{ at: V3; t: number; c?: string; s?: number }> = ({ at, t, c = "#C9503F", s = 1 }) => <><group position={at} scale={s}><Lathe at={[0, 0, 0]} name="qw-cup" pts={[[0, 0], [0.045, 0], [0.056, 0.02], [0.058, 0.11], [0.05, 0.112], [0.047, 0.09], [0, 0.088]]} mat={gloss(c)} /><mesh position={[0.068, 0.058, 0]} material={gloss(c)}><torusGeometry args={[0.03, 0.009, 10, 24]} /></mesh></group><Soft pts={vapour(t, 6, `cup${at[0]}`, [at[0], at[1] + 0.15 * s, at[2]], [0.04, 0.02, 0.03], 0.28 * s, 0.045 * s, 0.7)} color="#FFFFFF" /></>;
// a slanted beam of window light, brighter at the top; and the dust in it
const beamMat = (k: number, c = "#FFE7A8") => once(`qw-beam${k}${c}`, () => { const v = document.createElement("canvas"); v.width = 64; v.height = 128; const g = v.getContext("2d") as CanvasRenderingContext2D, a = g.createLinearGradient(0, 0, 0, 128), b = g.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, "#FFFFFF"); a.addColorStop(1, "#000000"); g.fillStyle = a; g.fillRect(0, 0, 64, 128); b.addColorStop(0, "#000000"); b.addColorStop(0.18, "#FFFFFF"); b.addColorStop(0.82, "#FFFFFF"); b.addColorStop(1, "#000000"); g.globalCompositeOperation = "multiply"; g.fillStyle = b; g.fillRect(0, 0, 64, 128); return new THREE.MeshBasicMaterial({ color: c, alphaMap: new THREE.CanvasTexture(v), transparent: true, opacity: k, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }); });
const beamGeo = (w: number, dx: number, len: number, w2: number) => once(`qw-bg${w}|${dx}|${len}|${w2}`, () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, w, 0, 0, dx + w2, -len, 0, dx, -len, 0], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); return g; });
export const Beam: React.FC<{ at: V3; w?: number; dx?: number; len?: number; k?: number; c?: string }> = ({ at, w = 0.4, dx = 1.5, len = 2.3, k = 0.3, c }) => k < 0.03 ? null : <mesh position={at} geometry={beamGeo(w, dx, len, w * 1.5)} material={beamMat(r20(k), c)} renderOrder={4} />;
export const Motes: React.FC<{ t: number; box: [V3, V3]; n?: number }> = ({ t, box: [a, b], n = 26 }) => <Swarm max={n} shadow={false} mat={clay("#FFF6DC", { emissive: "#FFE9B0", glow: 0.8 })} pts={Array.from({ length: n }, (_, i) => { const u = (((random(`mo${i}`) + t * 0.025 * (0.6 + random(`mv${i}`))) % 1) + 1) % 1; return { p: [lerp(a[0], b[0], random(`mx${i}`)) + 0.07 * Math.sin(t * 0.5 + i), lerp(a[1], b[1], u), lerp(a[2], b[2], random(`mz${i}`))] as V3, r: 0.0032 + 0.0036 * random(`mr${i}`) * Math.sin(Math.PI * u) }; })} />;
// the window: a bright garden by day, moon and stars by night
export const Casement: React.FC<{ at: V3; day?: number; t: number; s?: number }> = ({ at, day = 1, t, s = 1 }) => (
  <group position={at} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.98, 1.16, 0.03]} r={0.01} mat={clay(hexMix("#27346F", "#BFE5F7", day), { emissive: hexMix("#2E418F", "#BFE5F7", day), glow: 0.55 })} shadow={false} />
    {day > 0.5 ? <>{[[-0.27, -0.36, 0.2], [0.03, -0.41, 0.17], [0.27, -0.37, 0.2]].map(([x, y, r], i) => <Ball key={i} at={[x, y, 0.0]} r={[r, r * 0.9, 0.03]} mat={clay(["#7DB862", "#5FA04A", "#94C56E"][i], { rough: 0.9 })} shadow={false} />)}{[0, 1].map((i) => <group key={i} position={[-0.25 + 0.42 * i + 0.03 * Math.sin(t * 0.4 + i), 0.3 - 0.16 * i, 0.012]}><Ball at={[0, 0, 0]} r={[0.12, 0.05, 0.012]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} /><Ball at={[0.08, 0.03, 0]} r={[0.07, 0.05, 0.012]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} /></group>)}</>
      : <><Ball at={[0.19, 0.26, 0.02]} r={[0.13, 0.13, 0.02]} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 0.9 })} shadow={false} /><Ball at={[0.14, 0.3, 0.032]} r={[0.1, 0.1, 0.012]} mat={clay("#27346F", { emissive: "#2E418F", glow: 0.55 })} shadow={false} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={Array.from({ length: 18 }, (_, i) => ({ p: [(random(`wx${i}`) - 0.5) * 0.86, (random(`wy${i}`) - 0.5) * 1.0, 0.02] as V3, r: 0.004 + 0.004 * Math.abs(Math.sin(t * 1.3 + i * 2)) }))} /></>}
    {[[0, 0.6, 1.1, 0.07], [0, -0.6, 1.18, 0.08], [-0.51, 0, 0.07, 1.2], [0.51, 0, 0.07, 1.2], [0, 0, 0.04, 1.16], [0, 0.12, 1.0, 0.04]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, 0.07]} r={0.012} mat={clay("#EFE7D6")} />)}
  </group>
);
// a drawing of the machine, white on blue
const Blueprint: React.FC<{ at: V3; s?: number; rot?: number }> = ({ at, s = 1, rot = 0 }) => <group position={at} rotation={[0, 0, rot]} scale={s}><RBox at={[0, 0, 0]} size={[0.66, 0.5, 0.012]} r={0.004} mat={clay("#2F5F8F", { rough: 0.9 })} /><mesh position={[0, 0, 0.008]} scale={[0.64, 0.48, 1]} geometry={plane()} material={canvasMat("qw-blue", 640, 480, (g) => { g.strokeStyle = "#DCEBF7"; g.lineWidth = 6; g.lineCap = "round"; g.strokeRect(24, 24, 592, 432); g.beginPath(); g.moveTo(130, 380); g.lineTo(170, 210); g.lineTo(470, 210); g.lineTo(510, 380); g.closePath(); g.stroke(); g.beginPath(); g.roundRect(120, 150, 400, 40, 20); g.stroke(); g.strokeRect(220, 60, 200, 90); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.12 + 0.095 * i); g.beginPath(); g.moveTo(320 + 26 * Math.cos(a), 222 + 10 * Math.sin(a)); g.lineTo(320 + 110 * Math.cos(a), 222 + 62 * Math.sin(a)); g.stroke(); } for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { g.beginPath(); g.arc(200 + 30 * i + 15 * r, 304 + 26 * r, 9, 0, 7); g.stroke(); } g.lineWidth = 3; g.beginPath(); g.moveTo(80, 210); g.lineTo(80, 380); g.moveTo(68, 210); g.lineTo(92, 210); g.moveTo(68, 380); g.lineTo(92, 380); g.moveTo(130, 420); g.lineTo(510, 420); g.moveTo(130, 408); g.lineTo(130, 432); g.moveTo(510, 408); g.lineTo(510, 432); g.stroke(); })} />{[-0.3, 0.3].map((x) => <Ball key={x} at={[x, 0.22, 0.012]} r={0.014} mat={gloss("#E05B4C")} shadow={false} />)}</group>;
export const Pendulum: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at}><RBox at={[0, -0.12, 0]} size={[0.3, 0.74, 0.12]} r={0.03} mat={clay("#7A4C2B", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, -0.27, 0.05]} size={[0.2, 0.36, 0.04]} r={0.015} mat={clay("#3A2A22")} /><mesh position={[0, 0.1, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF9EC")}><cylinderGeometry args={[0.115, 0.115, 0.03, 40]} /></mesh><Seg a={[0, 0.1, 0.082]} b={[0.045, 0.14, 0.082]} r={0.007} mat={clay(INK)} shadow={false} /><Seg a={[0, 0.1, 0.084]} b={[0.02 * Math.cos(t * 0.4) + 0.0, 0.1 + 0.085, 0.084]} r={0.005} mat={clay(INK)} shadow={false} /><group position={[0, -0.1, 0.078]} rotation={[0, 0, 0.3 * Math.sin(t * 3.2)]}><Seg a={[0, 0, 0]} b={[0, -0.24, 0]} r={0.006} mat={metal(GOLD)} /><Ball at={[0, -0.26, 0]} r={[0.036, 0.036, 0.012]} mat={metal(GOLD)} /></group></group>;
// a lamp on a jointed arm, its warm pool of light and the cone one can see at night
const DeskLamp: React.FC<{ at: V3; head: V3; aim: V3; on: number; flip?: number }> = ({ at, head, aim, on }) => {
  const mid: V3 = [lerp(at[0], head[0], 0.2), lerp(at[1], head[1], 0.62), lerp(at[2], head[2], 0.3)], d = new THREE.Vector3(...aim).sub(new THREE.Vector3(...head)), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()), brass = metal("#D8A94A", { rough: 0.3 }), k = Math.round(on * 10) / 10;
  const tgt = once("qw-lamptgt", () => new THREE.Object3D()); tgt.position.set(...aim); tgt.updateMatrixWorld();
  return (
    <>
      <Lathe at={at} name="qw-lampb" pts={[[0, 0], [0.13, 0], [0.13, 0.02], [0.05, 0.04], [0.02, 0.07], [0, 0.08]]} mat={brass} /><Seg a={[at[0], at[1] + 0.03, at[2]]} b={mid} r={0.014} mat={brass} /><Ball at={mid} r={0.028} mat={brass} /><Seg a={mid} b={head} r={0.014} mat={brass} />
      <group position={head} quaternion={q}><mesh position={[0, -0.05, 0]} material={clay("#2E8A66", { rough: 0.25, coat: 0.9, side: THREE.DoubleSide, emissive: "#2E8A66", glow: 0.35 * k })} castShadow={false}><cylinderGeometry args={[0.045, 0.15, 0.17, 40, 1, true]} /></mesh><Ball at={[0, 0.03, 0]} r={[0.048, 0.03, 0.048]} mat={brass} /><Ball at={[0, -0.07, 0]} r={0.045} mat={clay("#FFF6DC", { emissive: "#FFE2A0", glow: 1.5 * k })} shadow={false} />
        {on > 0.05 ? <mesh position={[0, -0.12 - L * 0.42, 0]} geometry={once("qw-cone", () => new THREE.CylinderGeometry(0.15, 0.46, 0.84, 48, 1, true))} scale={[1, L, 1]} material={beamMat(r20(0.34 * on), "#FFD27A")} renderOrder={5} /> : null}</group>
      {on > 0.03 ? <><primitive object={tgt} /><spotLight position={head} target={tgt} intensity={7.5 * on} angle={0.66} penumbra={0.75} color="#FFCF86" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02} /></> : null}
    </>
  );
};
// the cat of the house, sitting; look turns its head
export const Cat: React.FC<{ at: V3; t: number; yaw?: number; s?: number; look?: number; up?: number; c?: string }> = ({ at, t, yaw = 0, s = 1, look = 0, up = 0, c = "#F0A04B" }) => {
  const f = clay(c, { rough: 0.9 }), w = clay("#FFF3E2", { rough: 0.9 }), ink = gloss("#2B2530"), bl = ((t + 1.7) % 4.1) < 0.14;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <Ball at={[0, 0.13, -0.02]} r={[0.105, 0.14, 0.115]} mat={f} /><Ball at={[0, 0.2, 0.02]} r={[0.078, 0.1, 0.075]} mat={f} /><Ball at={[0, 0.16, 0.075]} r={[0.055, 0.085, 0.03]} mat={w} />{[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.04, 0.14, 0.07]} b={[q * 0.045, 0.02, 0.09]} r={0.022} mat={f} /><Ball at={[q * 0.045, 0.018, 0.105]} r={[0.026, 0.018, 0.034]} mat={w} /><Ball at={[q * 0.085, 0.05, 0.02]} r={[0.045, 0.055, 0.075]} mat={f} /></group>)}
      <Tube name={`qw-tail${Math.floor(((t * 1.1) % 1 + 1) % 1 * 6)}`} pts={[[0.06, 0.03, -0.1], [0.17, 0.03, -0.1], [0.23, 0.07 + 0.03 * (Math.floor(((t * 1.1) % 1 + 1) % 1 * 6) % 3), -0.04], [0.21, 0.13 + 0.02 * (Math.floor(((t * 1.1) % 1 + 1) % 1 * 6) % 3), 0.02]]} r={0.021} mat={f} />
      <group position={[0, 0.315, 0.035]} rotation={[-up, look, 0.05 * Math.sin(t * 1.3)]}><Ball at={[0, 0, 0]} r={[0.098, 0.086, 0.084]} mat={f} />{[-0.035, 0, 0.035].map((x) => <Seg key={x} a={[x, 0.07, 0.035]} b={[x * 0.9, 0.045, 0.074]} r={0.008} mat={clay("#C9742A")} shadow={false} />)}<Ball at={[0, -0.026, 0.062]} r={[0.047, 0.033, 0.033]} mat={w} /><Ball at={[0, -0.01, 0.096]} r={[0.012, 0.009, 0.008]} mat={gloss("#E5798D")} />
        {[-1, 1].map((e) => <group key={e}><mesh position={[e * 0.058, 0.083, 0]} rotation={[0, 0, -e * 0.3]} material={f} castShadow><coneGeometry args={[0.035, 0.075, 16]} /></mesh>{bl ? <Seg a={[e * 0.022, 0.016, 0.082]} b={[e * 0.056, 0.016, 0.073]} r={0.005} mat={ink} shadow={false} /> : <><Ball at={[e * 0.037, 0.018, 0.07]} r={0.024} mat={clay("#D9F28A", { emissive: "#B9DA5A", glow: 0.25 })} shadow={false} /><Ball at={[e * 0.037, 0.018, 0.086]} r={[0.009, 0.017, 0.01]} mat={ink} shadow={false} /></>}</group>)}</group>
    </group>
  );
};
const WALL = { wall: "#8FBAB9", low: "#5E8E92", rail: "#A9CBC8" };
type LoftP = { tools?: boolean; day?: number; win?: number | null; print?: number | null; clock?: number | null; beam?: number };
const Loft: React.FC<LoftP> = ({ tools = true, day = 1, win = -1.45, print = 1.02, clock = null, beam = 0.3 }) => {
  const t = useT();
  return (
    <><Built g={roomGeo(WALL.wall, WALL.low, WALL.rail)} />{tools ? <Built g={toolsGeo()} /> : null}
      {win === null ? null : <><Casement at={[win, 1.78, -1.62]} day={day} t={t} />{[0, 1].map((i) => <Beam key={i} at={[win - 0.46 + 0.49 * i, 2.28, -0.98 + 0.2 * i]} w={0.42} dx={win < 0 ? 1.35 : -1.7} k={beam * day} />)}{day > 0.5 ? <Motes t={t} box={[[win - 0.2, 0.7, -0.9], [win + (win < 0 ? 1.7 : -1.7), 2.2, -0.2]]} /> : null}</>}
      {print === null ? null : <Blueprint at={[print, 1.52, -1.62]} rot={0.03} />}{clock === null ? null : <Pendulum at={[clock, 1.75, -1.58]} t={t} />}</>
  );
};
// every shot gets light from the window's side and darker corners, under the labels
export const Grade: React.FC<{ night?: number; from?: number }> = ({ night = 0, from = 18 }) => <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(75% 52% at ${from}% 20%, rgba(255,240,196,${(0.36 * (1 - night)).toFixed(3)}) 0%, rgba(255,240,196,0) 70%), radial-gradient(78% 58% at 50% 52%, rgba(44,26,66,0) 52%, rgba(44,26,66,${lerp(0.26, 0.42, night).toFixed(3)}) 100%)` }} />;
const Set: React.FC<StudioProps & { night?: number; from?: number }> = ({ night = 0, from, children, ...p }) => <><Studio {...p}>{children}</Studio><Grade night={night} from={from} /></>;
const Shop: React.FC<StudioProps & { night?: number; from?: number }> = ({ children, night = 0, ...p }) => <Set at={[0, 1, 0]} area={2.2} floor={false} bg={WALL.wall} light={lerp(2.5, 0.75, night)} ambient={lerp(0.8, 0.3, night)} shade={0.78} keyColor={night > 0.5 ? "#A9B8FF" : "#FFF0D8"} keyDir={[-2.8, 5.6, 5.2]} night={night} {...p}>{children}</Set>;
// books, floor to ceiling
export const booksGeo = (tone: string[]) => build(`qw-books${tone[0]}`, () => {
  const o: Part[] = [{ g: BX(7, 3.4, 0.05), c: "#6B4529", at: [0, 1.7, -1.62] }];
  for (let r = 0; r < 7; r++) { const y = 0.1 + r * 0.46; o.push({ g: BX(7, 0.05, 0.34, 0.01), c: "#8A5A3A", at: [0, y, -1.45] }); let x = -2.6; for (let i = 0; x < 2.6; i++) { const w = 0.055 + 0.05 * random(`qb${r}${i}`), h = 0.26 + 0.12 * random(`qh${r}${i}`), tilt = random(`qt${r}${i}`) > 0.9 ? 0.16 : 0; if (random(`qg${r}${i}`) > 0.09) o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c: tone[Math.floor(random(`qc${r}${i}`) * tone.length)], at: [x + w / 2, y + 0.025 + h / 2, -1.44], rot: [0, 0, tilt] }); x += w + 0.008 + (tilt ? 0.06 : 0); } }
  for (const x of [-2.1, -0.7, 0.7, 2.1]) o.push({ g: BX(0.07, 3.4, 0.36, 0.01), c: "#8A5A3A", at: [x, 1.7, -1.45] });
  o.push({ g: BX(10, 0.1, 15.8), c: "#B98A5E", at: [0, -0.05, 6.1] }, { g: BX(3.4, 0.012, 2.2, 0.004), c: "#A2434F", at: [0, 0.006, 0.4] }, { g: BX(3.1, 0.014, 1.9, 0.004), c: "#C26A6A", at: [0, 0.008, 0.4] }, { g: BX(2.9, 0.016, 1.7, 0.004), c: "#A2434F", at: [0, 0.009, 0.4] });
  return o;
});
export const pileGeo = (n: number) => build(`qw-pile${n}`, () => Array.from({ length: n }, (_, i): Part => ({ g: BX(0.3 - 0.02 * (i % 3), 0.05, 0.22, 0.008), c: ["#3E7C8A", "#D9A93F", "#7B3342", "#4E5F4A", "#7E6BA6"][i % 5], at: [0.012 * ((i * 7) % 5) - 0.02, 0.028 + 0.052 * i, 0], rot: [0, 0.3 * Math.sin(i * 2.3), 0] })));

// ================================================================ hook
const TS = 0.62, HAND_Z = 0.12;
const QW = (t0: number, dt = 0.24) => typed("QWERTY", t0, dt);
const Front: React.FC<ShotP> = ({ t, T }) => {
  // frame 0 has five letters on the paper and the Y on its way; from «քվերթի» the word is typed again, a line further
  const first = QW(-1.18), again = QW(T.qw - 0.12, 0.27), th = T.myth + 0.12, off = clamp01((t - th) / 0.75), jum = smooth((t - T.much + 0.35) / 0.45) * (1 - smooth((t - T.mixed - 0.45) / 0.5));
  const day = smooth((t - T.real + 0.3) / 0.35), night = 1 - day;
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 1.22, 0.12], h: 1.26, yaw: -0.2, pitch: 0.28 }, { at: 0, dur: 3.3, c: [-0.03, 1.19, 0.14], h: 1.1, yaw: 0.04, pitch: 0.32 }, { at: T.myth0 - 0.3, c: [0, 1.2, 0.12], h: 1.26, yaw: 0.16, pitch: 0.3 }, { at: T.myth0 - 0.2, dur: 1.6, c: [0, 1.21, 0.12], h: 1.3, yaw: 0.06 }, { at: T.real, dur: 2.2, c: [0, 1.26, 0.12], h: 1.5, yaw: -0.12, pitch: 0.24 }]);
  const sx = 0.34 - 0.03 * Math.min(t, 3.4) - 0.06 * smooth((t - T.myth0) / 1), k0 = keyAt(3.2, 1);
  const S0: V3 = [lerp(sx, 1.15, off), TOP + TS * (k0[1] + 0.03) + 1.05 * off - 0.75 * off * off, HAND_Z + TS * k0[2] + 0.02 + 0.5 * off];
  const lit = (c: string) => ("QWERTY".includes(c) && (t < 0.9 || t > T.qw - 0.15) ? YEL : undefined);
  const toss = (c: string): V3 => { const a = random(`ta${c}`) * Math.PI * 2 + t * (1.2 + random(`tw${c}`)), R = 0.35 + 0.42 * random(`tr${c}`); return [jum * R * Math.cos(a), jum * (0.55 + 0.32 * Math.sin(a * 1.3) + 0.2 * random(`ty${c}`)), jum * 0.35 * Math.sin(a)]; };
  return (
    <>
      <Shop view={cam} night={night} at={[0, 1.05, 0.1]} area={1.5}>
        <Loft tools={false} day={day} win={0.98} print={-0.86} beam={0.34} /><Bench /><Mess at={[0.74, TOP, 0.12]} yaw={-0.4} s={1.1} /><Cup at={[-0.66, TOP, 0.42]} t={t} /><DeskLamp at={[-0.7, TOP, -0.12]} head={[-0.5, 1.62, 0.1]} aim={[0.02, 1.0, 0.26]} on={lerp(1, 0.25, day)} />
        <Typewriter at={[0, TOP, HAND_Z]} s={TS} t={t} glow={night} lines={t < T.qw - 0.4 ? [first] : [first, again]} cw={0.128} fs={0.2} paper={0.68} center fill={lit} press={(c) => (t > 0.4 && t < T.qw - 0.2 ? 0.8 * Math.max(0, Math.sin((t - 0.4) * 9 - MODERN[c][0] * 0.7)) * (random(`w${c}`) > 0.3 ? 1 : 0.5) : 0) + (c === "K" ? Math.max(0, 1 - Math.abs(t - th + 0.12) / 0.12) : 0)} toss={jum > 0.01 ? toss : undefined} shake={bump(t, T.myth - 0.02, 0.35)} />
        {off < 1 ? <Snail at={S0} t={t} s={1.12} spin={-off * 9} /> : null}
      </Shop>
      <Stamp x={540} y={296} on={ramp(t, T.myth - 0.1, 0.18) * (1 - ramp(t, T.real + 0.35, 0.3))} color={MYTH} size={86} rot={-7}>առասպել</Stamp>
    </>
  );
};
// a desk seen from the side: somebody types, the machine's keys turned to them
const DESK: V3 = [0.5, 0, 0], SAT: V3 = [-0.55, 0, 0], TWS = 0.42, TWX = 0.17;
const seatPose = (hl: V3, hr: V3, o: ToyPose = {}): ToyPose => ({ hip: -0.335, lean: 0.06, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: hl, pole: [-1, -0.6, -0.3] }, { to: hr, pole: [1, -0.6, -0.3] }], ...o });
const Slow: React.FC<ShotP> = ({ t, T }) => {
  const intro = t < 1, u = intro ? t : t - T.typist, sn = intro ? -9 : T.slow + 0.02, snail = t > sn, one = intro ? 0.35 + 0.65 * Math.sin(Math.PI * clamp01((t + 0.35) / 1.1)) : snail ? bump(t, sn + 0.45, 1.5) : bump(t, T.typist - 0.05, 0.7), yawn = smooth((t - T.typist - 0.1) / 0.3), k = r20(0.75 * one), pf = intro ? 0 : clamp01((t - sn + 0.12) / 0.5);
  const pose = seatPose([-0.09, 0.985 - 0.02 * one, 0.4], [0.1, 1.02 - 0.075 * one, 0.42], { head: { pitch: 0.1 - 0.22 * yawn, yaw: -0.5 + 0.06 * Math.sin(t), roll: -0.1 }, face: { smile: -0.2, brow: -0.3 + 0.6 * yawn, open: 0.95 * yawn } });
  const cam = intro ? shotAt(t, [{ at: 0, c: [-0.32, 1.14, 0], h: 1.24, yaw: 0.46, pitch: 0.11 }, { at: 0, dur: 0.8, c: [-0.28, 1.14, 0], h: 1.16, yaw: 0.4 }]) : shotAt(t, [{ at: 0, c: [-0.1, 1.09, 0], h: 1.72, yaw: 0.72, pitch: 0.12 }, { at: T.typist - 0.2, dur: 0.9, c: [-0.14, 1.1, 0], h: 1.58, yaw: 0.62 }, { at: T.slow - 0.1, dur: 1.3, c: [-0.2, 1.12, 0], h: 1.46, yaw: 0.42, pitch: 0.14 }]);
  return (
    <Shop view={cam} at={[0, 1, 0]} night={1}>
      <Loft tools={false} day={0} win={-0.22} print={null} /><Bench at={DESK} w={1.75} d={0.95} /><Chair at={[SAT[0] - 0.03, 0, 0]} yaw={Math.PI / 2} color="#B0708A" />
      <Clock at={[-1.22, 1.62, -1.52]} r={0.23} min={(u * 16 + 60) % 60} /><DeskLamp at={[0.52, TOP, -0.3]} head={[0.2, 1.55, -0.12]} aim={[-0.12, 0.95, 0.04]} on={1} /><Cup at={[0.62, TOP, 0.28]} t={t} c="#5B8DEF" /><Built g={pileGeo(5)} at={[1.0, TOP, -0.1]} />
      <Typewriter at={[TWX, TOP, 0]} yaw={-Math.PI / 2} s={TWS} t={t} held={{ G: k }} press={(c) => (c === "G" ? one : 0)} paper={0.45} />
      {snail ? <><Built g={pileGeo(6)} at={[-0.76, 0.445, 0]} scale={[1.35, 1, 1.5]} /><Snail at={[-0.8, 0.76, 0.02]} t={t} s={3.35 * Math.min(1.06, pop(t, sn - 0.12))} right dressed nod={0.3 * one} /></> : <People at={SAT} yaw={Math.PI / 2} look={TYPIST} pose={pose} eyes={{ open: lerp(0.52, 0.14, yawn), pitch: -0.15, yaw: 0.1 }} hands={[{ i: 0, dir: [0.05, -0.25, 1], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.05, -0.45, 1], up: [0, 1, 0.3], pose: "tickA" }]} />}
      <Soft color="#E9E2F4" pts={Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, r = 0.1 + 0.55 * Math.sqrt(pf) * (0.5 + 0.6 * random(`sf${i}`)); return { p: [-0.5 + Math.cos(a) * r, 0.95 + Math.sin(a) * r, 0.25] as V3, r: 0.16 + 0.2 * pf, a: pf <= 0 ? 0 : 0.95 * (1 - pf) }; })} />
    </Shop>
  );
};

// ================================================================ sholes: the workshop
const Hammer: React.FC<{ at: V3; a: number }> = ({ at, a }) => <group position={at} rotation={[a, 0, 0]}><RBox at={[0, 0, 0.09]} size={[0.026, 0.026, 0.3]} r={0.01} mat={clay("#A4774C")} /><RBox at={[0, 0, 0.24]} size={[0.05, 0.15, 0.055]} r={0.014} mat={metal("#AEB6C0")} /></group>;
const Trio: React.FC<{ t: number; mood?: "work" | "puzzled" | "proud"; pals?: number; k?: number; beat?: number; z?: number; who?: "pals" | "oper" }> = ({ t, mood = "work", pals = 1, k = 0, beat = 0, z = -0.62, who = "pals" }) => {
  const hit = mood === "work" ? Math.abs(Math.sin(t * 5.2)) : 0, scr = mood === "puzzled";
  const sp: ToyPose = mood === "work" ? { lean: 0.1, arms: [{ to: [-0.24, 0.92, 0.32], pole: [-1, -0.5, 0] }, { to: [0.33, 1.05 + 0.2 * hit, 0.32], pole: [1, -0.4, 0] }], head: { yaw: 0.3, pitch: 0.16 }, face: { smile: 0.4, brow: 0.2 } }
    : scr ? { side: -0.04, arms: [{ to: [-0.3, 1.5 + 0.015 * Math.sin(t * 11), 0.06], pole: [-1, 0.1, 0.2] }, { to: [0.22, 0.86, 0.3], pole: [1, -0.4, 0] }], head: { yaw: 0.28, pitch: 0.2, roll: -0.1 }, face: { smile: k > 0.5 ? 0.6 : -0.35, worry: 0.3, brow: 0.5 } }
      : { arms: [{ to: [-0.3, 1.2, 0.3], pole: [-1, -0.5, 0] }, { to: [0.32, 1.22, 0.3], pole: [1, -0.5, 0] }], head: { yaw: 0.2, pitch: 0.12 }, face: { smile: 1, brow: 0.6 } };
  const w = palm(sp, 1, [-0.1, 0.35, 1], 0.07);
  return (
    <>
      <People at={[-0.64, 0, z]} yaw={0.42} look={SHOLES} pose={sp} eyes={{ pitch: -0.32, yaw: 0.25 }} onTorso={<Shirt />} onHead={<><Moustache c="#A8A19B" /><Beard c="#C3BDB7" /></>}
        hands={mood === "work" ? [{ i: 0, dir: [0.4, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.4, 0.4, 1], up: [0.7, 0.5, 0], pose: "fist" }] : scr ? [{ i: 0, dir: [0.75, 0.7, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [-0.2, 0.1, 1], up: [0, 1, 0], pose: "open" }] : [{ i: 0, dir: [-0.3, 0.7, 0.8], up: [0, -0.7, 0.6], pose: "open" }, { i: 1, dir: [0.3, 0.7, 0.8], up: [0, -0.7, 0.6], pose: "open" }]}>
        {mood === "work" ? <Hammer at={w} a={-0.9 + 0.9 * (1 - hit)} /> : null}
      </People>
      {pals > 0.02 ? <>
        <People at={[0.66, -0.9 * (1 - pals), z]} yaw={-0.42} look={who === "oper" ? OPER : PAL1} eyes={{ pitch: -0.3, yaw: -0.25 }} onTorso={<Shirt tie={who === "oper" ? "#2F6B52" : "#7B3342"} />} onHead={who === "oper" ? <><Moustache c="#2C2430" k={0.8} /><Visor /></> : <><Quiff c="#B5602F" /><Moustache c="#B5602F" k={1.15} /></>}
          pose={{ lean: 0.08, arms: [{ to: who === "oper" ? [-0.32, 1.02 + 0.03 * Math.sin(t * 6), 0.36] : [-0.3, 1.0 + 0.04 * Math.sin(t * 8), 0.33], pole: [-1, -0.4, 0] }, { to: [0.25, 0.9, 0.3], pole: [1, -0.5, 0] }], head: { yaw: -0.3 + 0.05 * Math.sin(t * 2), pitch: 0.16 + 0.06 * beat }, face: { smile: mood === "puzzled" && k < 0.5 ? 0.0 : 0.8, brow: 0.4 } }}
          hands={[{ i: 0, dir: [-0.2, -0.1, 1], up: [-0.3, 0.9, 0], pose: who === "oper" ? "point" : "fist" }, { i: 1, dir: [0.1, 0, 1], up: [0, 1, 0], pose: "flat" }]}>{who === "pals" ? <group position={palm({ lean: 0.08, arms: [{ to: [-0.3, 1.0 + 0.04 * Math.sin(t * 8), 0.33], pole: [-1, -0.4, 0] }, {}] }, 0, [-0.2, -0.1, 1], 0.06)} rotation={[0.5, 0.2, 0]}><Seg a={[0, 0, -0.03]} b={[0, 0, 0.07]} r={0.018} mat={gloss("#C9503F")} /><Seg a={[0, 0, 0.08]} b={[0, 0, 0.21]} r={0.007} mat={metal()} /></group> : null}</People>
        {who === "pals" ? <People at={[0.02, -0.9 * (1 - pals), z - 0.32]} look={PAL2} eyes={{ pitch: -0.36, yaw: 0.2 * Math.sin(t * 1.6) }} onTorso={<Shirt tie="#C9503F" />} onHead={<><Bowler /><Moustache c="#3A2C28" k={0.75} /></>} pose={{ arms: [{ swing: 0.1, bend: 0.3 }, { swing: 0.1, bend: 0.3 }], head: { pitch: 0.12, roll: 0.05 * Math.sin(t * 2.3) }, face: { smile: 0.7, brow: 0.5 } }} /> : null}
      </> : null}
    </>
  );
};
const Workshop: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.25, -0.2], h: 1.55, yaw: 0.14, pitch: 0.1 }, { at: T.pals - 0.35, dur: 1.0, c: [0.0, 1.17, -0.15], h: 1.95, yaw: -0.05, pitch: 0.14 }, { at: T.machine, dur: 1.8, c: [0, 1.14, -0.1], h: 1.8, yaw: 0.08, pitch: 0.17 }]);
  const stage = lerp(0.12, 0.3, smooth((t - T.sholes.start) / 2)) + 1.0 * clamp01((t - T.machine + 0.1) / 1.35);
  return (
    <>
      <Shop view={cam}><Loft win={-1.3} print={1.02} /><Bench w={2.7} /><Mess at={[0.86, TOP, 0.24]} /><Cat at={[-0.72, TOP, 0.3]} yaw={0.75} t={t} look={0.2 * Math.sin(t * 1.7)} up={0.1} /><Typewriter at={[0.02, TOP, 0.0]} s={0.52} t={t} stage={stage} paper={0} /><Trio t={t} pals={pop(t, T.pals - 0.15)} /></Shop>
      <Tag x={540} y={236} on={pop(t, T.name - 0.1) * (1 - ramp(t, T.board - 0.25, 0.2))} size={60}>Քրիստոֆեր Շոուլզ</Tag>
    </>
  );
};
const Changes: React.FC<ShotP> = ({ t, T }) => {
  const seq: [number, Lay][] = [[0, L3], [T.board + 0.1, L1], [T.years + 0.25, L2], [T.many, mixed(523)], [T.changed, mixed(529)]], k = t - T.changed > 0.6 ? 1 : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.6, yaw: -0.16, pitch: 0.3 }, { at: T.board - 0.1, dur: 3.2, c: [0, 1.16, 0.06], h: 1.36, yaw: 0.12, pitch: 0.36 }]);
  return (
    <>
      <Shop view={cam}><Loft win={-1.2} /><Bench w={2.7} /><Cat at={[-0.62, TOP, 0.32]} yaw={0.9} t={t} look={0.35 * Math.sin(t * 5)} up={0.12 + 0.12 * Math.sin(t * 4)} s={0.95} /><Cup at={[0.66, TOP, 0.36]} t={t} /><Typewriter at={[0, TOP, 0.02]} s={0.6} t={t} paper={0} pos={(c) => flow(t, c, seq)} /><Trio t={t} mood="puzzled" k={k} /></Shop>
      <Tag x={540} y={236} on={pop(t, T.many - 0.1)} size={56}>բազմիցս փոխվեց</Tag>
      <Tag x={852} y={1066} on={pop(t, T.board + 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};
// the first keyboard: two rows like a piano's, A-M in front and N-Z behind
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const Piano: React.FC<{ at: V3; s?: number; down: (i: number) => number }> = ({ at, s = 1, down }) => (
  <group position={at} rotation={[0.42, 0, 0]} scale={s}>
    <RBox at={[0, -0.03, 0]} size={[1.52, 0.08, 0.86]} r={0.03} mat={gloss("#8A5A35")} /><RBox at={[0, 0.13, -0.42]} size={[1.52, 0.34, 0.14]} r={0.04} mat={gloss("#8A5A35")} />
    {[-1, 1].map((q) => <RBox key={q} at={[q * 0.72, 0.06, 0]} size={[0.1, 0.2, 0.84]} r={0.035} mat={gloss("#7A4C2B")} />)}
    <RBox at={[0, 0.13, -0.345]} size={[1.3, 0.05, 0.02]} r={0.008} mat={metal(GOLD)} />
    {ALPHA.map((c, i) => {
      const up = i > 12, k = down(i), x = ((i % 13) - 6) * 0.099, y = (up ? 0.115 : 0.045) - 0.026 * k, z = up ? -0.19 : 0.14, fill = k > 0.25 ? ABC : up ? "#4A3A44" : "#FFF9EE";
      return <group key={c} position={[x, y, z]} rotation={[0.05 * k, 0, 0]}><RBox at={[0, 0, 0]} size={[0.09, 0.06, up ? 0.28 : 0.42]} r={0.014} mat={gloss(fill)} /><Glyph c={c} at={[0, 0.0312, up ? 0.06 : 0.11]} rot={[-Math.PI / 2, 0, 0]} s={0.092} col={fill === "#FFF9EE" ? INK : "#FFFFFF"} /></group>;
    })}
  </group>
);
const First: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.letters - 0.35, i = (t - t0) / 0.088, warm = t < t0 - 0.05 ? bump(t, T.first + 0.1, 0.5) : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.75, yaw: 0.18, pitch: 0.34 }, { at: T.first - 0.1, dur: 3.6, c: [0, 1.12, 0.06], h: 1.5, yaw: -0.08, pitch: 0.42 }]);
  const col = ((Math.max(0, Math.min(25.99, i)) % 13) - 6) * 0.099, row = i > 13 ? 1 : 0, away = smooth((i - 26) / 6), hx = t < t0 ? -0.62 : col, inn = smooth((t - T.first) / 0.6) * (1 - smooth((i - 7) / 4)) * (1 - away);
  return (
    <>
      <Shop view={cam}><Loft win={-1.2} /><Bench w={2.7} /><Cat at={[0.92, TOP, 0.2]} yaw={-0.8} t={t} look={-0.3 * Math.sin(t * 3)} up={0.05} s={0.95} /><Piano at={[0, 0.94, 0.04]} s={0.92} down={(j) => Math.max(clamp01(1 - Math.abs(i - j - 0.3) / 1.5), warm * (j === 0 ? 1 : 0))} /><Trio t={t} mood="proud" />
        {inn > 0.02 ? <Fore at={[hx * 0.92 - 0.12, 1.08 + 0.03 * Math.sin(i * 6) + (row ? 0.06 : 0) + 0.3 * (1 - inn), 0.46 - (row ? 0.27 : 0) + 0.5 * (1 - inn)]} dir={[0.62, -0.12, -0.78]} up={[0.1, 1, 0.1]} pose={wiggle(t, 9)} th={-1} s={1.2} color="#7A5B45" len={1.9} /> : null}
      </Shop>
      <Tag x={540} y={236} on={pop(t, T.letters - 0.1)} size={56} bg="#D6E3FB">գրեթե այբբենական</Tag>
      <Tag x={852} y={1066} on={pop(t, T.first + 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};

// ================================================================ jam: inside the basket
const Burst: React.FC<{ x: number; y: number; k: number; r?: number; color?: string; n?: number }> = ({ x, y, k, r = 70, color = MYTH, n = 9 }) => k <= 0 || k >= 1 ? null : (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - k * k }}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3, q = r * (0.7 + 0.8 * smooth(k * 1.6)); return <line key={i} x1={x + Math.cos(a) * q} y1={y + Math.sin(a) * q} x2={x + Math.cos(a) * (q + r * 0.55)} y2={y + Math.sin(a) * (q + r * 0.55)} stroke={color} strokeWidth={13} strokeLinecap="round" />; })}</svg>
);
const SOFTP = "#F9B4CF", ORDER = "SNIRTHOEA";
const Basket: React.FC<ShotP> = ({ t, T }) => {
  const hitAt = T.used + 0.22, jam = smooth((t - hitAt + 0.09) / 0.09) * (1 - smooth((t - T.apart + 0.05) / 0.3)), e = smooth((t - T.apart - 0.2) / 0.85), wob = jam > 0.9 ? 0.012 * Math.sin(t * 34) : 0;
  const pairs: Stroke[] = [{ t: T.often + 0.1, c: "T" }, { t: T.often + 0.5, c: "H" }, { t: T.often + 1.05, c: "T" }, { t: T.often + 1.3, c: "H" }], free: Stroke[] = [{ t: T.metalW + 0.02, c: "T" }, { t: T.metalW + 0.42, c: "H" }, { t: T.noJam - 0.05, c: "T" }, { t: T.noJam + 0.3, c: "H" }];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0.04], h: 1.25, yaw: -0.2, pitch: 0.42 }, { at: T.jam.start, dur: 1.5, c: [0, 1.08, 0.08], h: 0.8, yaw: 0, pitch: 0.7 }, { at: T.used - 0.3, dur: 0.6, c: [0, 1.12, 0.03], h: 0.7, yaw: 0.05, pitch: 0.64 }, { at: T.apart, dur: 1.3, c: [0, 1.08, 0.08], h: 0.8, yaw: -0.05, pitch: 0.7 }]);
  const pt = screenOf([0, TOP + TS * 0.8, HAND_Z + TS * PP[2] + 0.02], cam), c = jam > 0.5 ? MYTH : SOFTP;
  return (
    <>
      <Shop view={cam} at={[0, 1, 0.1]} area={1.1}>
        <Loft tools={false} win={-0.95} print={0.8} /><Bench />
        <Typewriter at={[0, TOP, HAND_Z]} s={TS} t={t} order={ORDER} labels={1} spools={false} paper={0.68} fs={0.15} cw={0.115} lines={[t < T.apart ? pairs : free]} hot={{ T: c, H: c }} fill={(q) => (q === "T" || q === "H" ? c : undefined)} shake={bump(t, hitAt, 0.4)}
          held={jam > 0.01 ? { T: 0.9 * jam + wob, H: 0.87 * jam - wob } : {}} press={(q) => ((q === "T" || q === "H") ? jam : 0)} spot={{ T: lerp(4, 1, e) / 8, N: lerp(1, 4, e) / 8, H: lerp(5, 7, e) / 8, E: lerp(7, 5, e) / 8 }} nudge={{ T: [-0.052 * jam, 0.02 * jam, 0.35 * jam], H: [0.052 * jam, -0.012 * jam, -0.35 * jam] }} />
      </Shop>
      <Burst x={pt.x} y={pt.y} k={(t - hitAt) / 0.55} />
      <Tag x={540} y={236} on={pop(t, T.jam.start + 0.1)} size={56} bg="#FBD9E6">ասում են</Tag>
      <Tag x={852} y={1066} on={pop(t, T.often - 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};
const Question: React.FC<{ at: V3; s: number; yaw?: number; c?: string }> = ({ at, s, yaw = 0, c = MYTH }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, yaw, 0]} scale={s}><Tube name="qw-q" pts={[[-0.13, 0.15, 0], [-0.11, 0.27, 0], [0, 0.335, 0], [0.115, 0.28, 0], [0.13, 0.17, 0], [0.06, 0.06, 0], [0.0, -0.02, 0], [0, -0.1, 0]]} r={0.044} mat={gloss(c)} /><Ball at={[-0.13, 0.15, 0]} r={0.044} mat={gloss(c)} /><Ball at={[0, -0.1, 0]} r={0.044} mat={gloss(c)} /><Ball at={[0, -0.235, 0]} r={0.056} mat={gloss(c)} /></group>
);
const HIST1: ToyLook = { top: "#6C7A9C", hair: "#E4E0DB", style: "bald", legs: "#3F4660", shoes: "#3B322D", logo: false }, HIST2: ToyLook = { top: "#9A6B4C", hair: "#8D8691", style: "short", legs: "#4F4552", shoes: "#3B322D", logo: false, skin: "#EDB98F" };
const Argue: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.maybe - 0.05), k = lerp(0.22, 2.5, smooth((t - T.hist) / 2.5)), inn = smooth((t - T.but + 0.35) / 0.5), say = (i: number) => (t > T.but && Math.floor(Math.max(0, t - T.but) / 0.62) % 2 === i ? 1 : 0), ex = [say(0), say(1)];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.27, 0], h: 1.62, yaw: 0.14, pitch: 0.14 }, { at: T.but - 0.5, dur: 0.9, c: [0, 1.2, 0], h: 1.95, yaw: -0.06, pitch: 0.12 }, { at: T.but + 0.5, dur: 3, c: [0, 1.2, 0], h: 1.8, yaw: 0.06 }]);
  const one = (i: 0 | 1) => {
    const s = i ? 1 : -1, v = ex[i], pose: ToyPose = { lean: 0.05 + 0.07 * v, arms: i ? [{ to: [-0.26, lerp(1.0, 1.32, v) + 0.02 * Math.sin(t * 15) * v, 0.38], pole: [-1, -0.5, 0] }, { to: [0.24, 1.02, 0.28], pole: [1, -0.5, 0] }] : [{ to: [-0.24, 1.02, 0.28], pole: [-1, -0.5, 0] }, { to: [0.26, lerp(1.0, 1.32, v) + 0.02 * Math.sin(t * 15) * v, 0.38], pole: [1, -0.5, 0] }], head: { pitch: 0.02 - 0.06 * v, yaw: s * 0.12 }, face: { smile: v ? 0 : -0.5, open: v * (0.35 + 0.3 * Math.sin(t * 17)), brow: v ? 0.5 : -0.6, worry: v ? 0 : -0.35 } };
    return <People key={i} at={[s * lerp(1.7, 0.72, inn), 0, -0.12]} yaw={-s * 0.95} look={i ? HIST2 : HIST1} pose={pose} eyes={{ yaw: -s * 0.05, pitch: 0 }} onTorso={<Shirt tie={i ? "#2F6B52" : "#7B3342"} />} onHead={<><Glasses />{i ? <Quiff c="#8D8691" /> : [-1, 1].map((q) => [0, 1, 2].map((j) => <Ball key={`${q}${j}`} at={[q * (0.185 - 0.02 * j), 0.03 + 0.03 * j, -0.03 - 0.055 * j]} r={0.06} mat={clay("#E4E0DB", { rough: 0.9 })} />)).concat([0, 1, 2].map((j) => <Ball key={`t${j}`} at={[-0.05 + 0.05 * j, 0.2 + 0.012 * (j % 2), 0.055]} r={[0.036, 0.028, 0.05]} mat={clay("#E4E0DB", { rough: 0.9 })} />))}<Moustache c={i ? "#8D8691" : "#D9D4CE"} /><Beard c={i ? "#8D8691" : "#E4E0DB"} k={k} /></>}
      hands={[{ i: i ? 0 : 1, dir: [i ? 0.2 : -0.2, 0.5, 1], up: [i ? -1 : 1, 0.3, 0], pose: v ? "point" : "open" }, { i: i ? 1 : 0, dir: [i ? -0.5 : 0.5, 0.2, 1], up: [0, -1, 0.3], pose: "open" }]}>
      <group position={palm(pose, i ? 1 : 0, [i ? -0.5 : 0.5, 0.2, 1], 0.09)} rotation={[-0.5, 0, 0]}><RBox at={[0, 0.045, 0]} size={[0.2, 0.05, 0.26]} r={0.012} mat={clay(i ? "#C9503F" : "#3E7C8A")} /><RBox at={[0.004, 0.045, 0.004]} size={[0.196, 0.036, 0.262]} r={0.006} mat={clay("#FFF9EE")} /></group>
    </People>;
  };
  return (
    <>
      <Shop view={cam} from={80}><Built g={booksGeo(["#7B3342", "#3E5F7C", "#C99A4B", "#4E6A54", "#8A5A3A", "#D9C6A0", "#5E4B72"])} />{[0, 1].map((i) => <Beam key={i} at={[1.5 + 0.4 * i, 2.7, -0.95]} w={0.34} dx={-1.6} len={2.6} k={0.26} />)}<Motes t={t} box={[[-0.8, 0.6, -0.9], [1.4, 2.3, 0.1]]} n={34} /><Built g={pileGeo(9)} at={[-1.02, 0, 0.42]} scale={1.25} /><Built g={pileGeo(6)} at={[1.06, 0, 0.46]} scale={1.25} /><Bench at={[0, 0, 0.02]} w={1.05} d={0.8} /><Typewriter at={[0, TOP, -0.02]} s={0.5} t={t} paper={0.4} fill={(c) => (c === "T" || c === "H" ? SOFTP : undefined)} /><Question at={[0, 1.62 + 0.02 * Math.sin(t * 2.4), -0.05]} s={0.92 * q} yaw={0.35 * Math.sin(t * 1.5)} />{inn > 0.01 ? <>{one(0)}{one(1)}</> : null}</Shop>
      <Tag x={540} y={236} on={pop(t, T.maybe)} size={56} bg="#FBD9E6">{t < T.but ? "գուցե" : "դեռ վիճում են"}</Tag>
    </>
  );
};

// ================================================================ telegraph
const MorseKey: React.FC<{ at: V3; s?: number; k: number; yaw?: number }> = ({ at, s = 1, k, yaw = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <RBox at={[0, 0.025, 0]} size={[0.56, 0.05, 0.26]} r={0.018} mat={gloss("#A4693F")} />
    <RBox at={[-0.03, 0.085, 0]} size={[0.05, 0.09, 0.16]} r={0.012} mat={metal(GOLD)} />
    <group position={[-0.03, 0.125, 0]} rotation={[0, 0, 0.05 - 0.11 * k]}><Seg a={[-0.2, 0, 0]} b={[0.2, 0, 0]} r={0.014} mat={metal("#E2B85A", { rough: 0.2 })} /><Lathe at={[0.2, 0.005, 0]} name="qw-knob" pts={[[0, 0], [0.018, 0], [0.018, 0.02], [0.05, 0.032], [0.052, 0.044], [0, 0.05]]} mat={gloss("#26232E")} /><Seg a={[-0.17, 0.02, 0]} b={[-0.17, -0.05, 0]} r={0.01} mat={metal()} /></group>
    {[-0.09, 0.09].map((z) => <Ball key={z} at={[-0.24, 0.06, z]} r={0.02} mat={metal(GOLD)} />)}<Ball at={[0.17, 0.055, 0]} r={0.016} mat={metal()} />
  </group>
);
const Sounder: React.FC<{ at: V3; k: number; yaw?: number; s?: number }> = ({ at, k, yaw = 0, s = 1 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}><RBox at={[0, 0.02, 0]} size={[0.36, 0.04, 0.24]} r={0.014} mat={gloss("#A4693F")} />{[-0.055, 0.055].map((z) => <mesh key={z} position={[-0.06, 0.1, z]} material={clay("#2F6B52", { rough: 0.4 })} castShadow><cylinderGeometry args={[0.042, 0.042, 0.12, 24]} /></mesh>)}<group position={[0, 0.17, 0]} rotation={[0, 0, -0.06 + 0.1 * k]}><RBox at={[0.02, 0.01, 0]} size={[0.3, 0.022, 0.05]} r={0.008} mat={metal("#E2B85A", { rough: 0.2 })} /></group><RBox at={[0.12, 0.1, 0]} size={[0.03, 0.14, 0.1]} r={0.008} mat={metal(GOLD)} /></group>
);
const CODE = ". - . . - . - - . . . - . . - . . - - .".split(" ");
// dots and dashes on their way along a path; one leaves every `per` seconds
const Dots: React.FC<{ t: number; path: V3[]; from: number; to: number; per?: number; dur?: number; r?: number }> = ({ t, path, from, to, per = 0.24, dur = 1.2, r = 0.03 }) => (
  <>{Array.from({ length: Math.ceil(dur / per) + 2 }, (_, j) => {
    const n = Math.floor((t - from) / per) - j, t0 = from + n * per, u = (t - t0) / dur;
    if (n < 0 || t0 > to || u < 0 || u >= 1) return null;
    const p = curveAt(path, u), q = curveAt(path, Math.min(1, u + 0.02)), d = q.sub(p).normalize().multiplyScalar(CODE[n % CODE.length] === "-" ? r * 1.7 : 0.0001), k = Math.min(1, u / 0.1, (1 - u) / 0.12), m = gloss(TELE, { emissive: TELE, glow: 0.35 });
    return k < 0.05 ? null : <Seg key={n} a={p.clone().sub(d)} b={p.clone().add(d).add(new THREE.Vector3(0, 0.0002, 0))} r={Math.round(r * k * 200) / 200 + 0.0005} mat={m} />;
  })}</>
);
const tapK = (t: number, per = 0.24) => { const u = (((t / per) % 1) + 1) % 1; return u < 0.45 ? 1 : 0; };
const JP1: ToyLook = { top: "#4F79A8", hair: "#221E26", style: "short", legs: "#3F4660", logo: false, skin: "#F6D2AE" }, JP2: ToyLook = { top: "#C7785E", hair: "#221E26", style: "bob", legs: "#4F4552", logo: false, skin: "#F8D9BC" };
const paperTitle = () => canvasMat("qw-paper", 900, 560, (g) => { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 92px NotoArm"; g.fillText("On the Prehistory", 450, 100, 840); g.fillText("of QWERTY", 450, 205, 840); g.fillStyle = "#6E6676"; g.font = "750 58px NotoArm"; g.fillText("Koichi & Motoko Yasuoka", 450, 310, 820); g.fillStyle = "#CFC9D4"; for (const [y, w] of [[400, 760], [450, 700], [500, 740]]) g.fillRect(450 - w / 2, y, w, 16); });
// a round window: a cherry tree in bloom, petals in the wind
const Sakura: React.FC<{ t: number; at: V3 }> = ({ t, at }) => (
  <group position={at}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#6B4529", { rough: 0.5, coat: 0.3 })} castShadow><cylinderGeometry args={[0.86, 0.86, 0.1, 64]} /></mesh><mesh position={[0, 0, 0.055]} material={clay("#BFE3F4", { emissive: "#BFE3F4", glow: 0.5 })}><circleGeometry args={[0.78, 64]} /></mesh>
    <Tube name="qw-bough" pts={[[-0.72, -0.3, 0.08], [-0.4, -0.05, 0.09], [-0.05, 0.12, 0.09], [0.35, 0.34, 0.08]]} r={0.026} mat={clay("#6B4A3E")} /><Tube name="qw-bough2" pts={[[-0.36, -0.02, 0.09], [-0.25, 0.25, 0.09], [-0.1, 0.5, 0.08]]} r={0.018} mat={clay("#6B4A3E")} />
    <Swarm max={42} mat={clay("#F8B7CC", { rough: 0.9, emissive: "#F8B7CC", glow: 0.15 })} pts={Array.from({ length: 42 }, (_, i) => { const u = random(`sk${i}`), a = i * 2.4, r = 0.17 * random(`sj${i}`), two = i % 3 === 0; const c: [number, number] = two ? [lerp(-0.36, -0.1, u), lerp(0.02, 0.5, u)] : [lerp(-0.6, 0.38, u), lerp(-0.18, 0.36, u)]; return { p: [c[0] + r * Math.cos(a) + 0.006 * Math.sin(t * 2 + i), c[1] + r * Math.sin(a), 0.1] as V3, r: 0.045 + 0.03 * random(`sz${i}`) }; })} />
    <Swarm max={9} shadow={false} mat={clay("#F49CBB", { rough: 0.8 })} pts={Array.from({ length: 9 }, (_, i) => { const u = (((random(`sp${i}`) + t * 0.13) % 1) + 1) % 1; return { p: [-0.5 + 1.0 * random(`sq${i}`) + 0.12 * Math.sin(t * 1.4 + i * 2), 0.5 - 1.05 * u, 0.13] as V3, r: 0.02 * Math.sin(Math.PI * u) }; })} />
  </group>
);
const Reveal: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.showed + 0.25) / 0.65), up = pop(t, T.other - 0.35), tug = bump(t, T.other - 0.1, 0.5), CL = "#A2334F";
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, -0.1], h: 2.15, yaw: -0.14, pitch: 0.1 }, { at: T.tele.start, dur: 3.6, c: [0, 1.2, -0.05], h: 1.95, yaw: 0.08, pitch: 0.13 }]);
  const pose = (i: 0 | 1): ToyPose => ({ lean: 0.05, arms: i ? [{ to: [-0.3, lerp(0.98, 1.35, f), 0.3], pole: [-1, -0.4, 0] }, { swing: 0.1, bend: 0.4 }] : [{ swing: 0.1, bend: 0.4 }, { to: [0.3, lerp(0.98, 1.35, f), 0.3], pole: [1, -0.4, 0] }], head: { yaw: i ? -0.15 : 0.15, pitch: lerp(0.1, -0.03, f) }, face: { smile: f > 0.4 ? 1 : 0.5, brow: 0.5 } });
  return (
    <Set view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg="#8A5A3A" light={2.5} ambient={0.82} shade={0.76} keyDir={[-2.6, 5.6, 5.4]} keyColor="#FFF0D8">
      <Built g={booksGeo(["#5B86A8", "#8FB3C4", "#E3DCCB", "#C7785E", "#3E5F7C", "#D9A93F", "#A9BFA8"])} /><Sakura t={t} at={[0, 2.0, -1.24]} /><Motes t={t} box={[[-1.1, 0.6, -0.8], [1.1, 2.2, 0.2]]} n={30} />
      <group position={[0, 1.76, -0.62]} scale={[1, up > 0.03 ? Math.min(1.05, up) : 0.0001, 1]} visible={up > 0.03}><RBox at={[0, 0, -0.02]} size={[1.02, 0.66, 0.035]} r={0.012} mat={clay("#8FAFC6")} /><RBox at={[0, 0, 0]} size={[0.96, 0.6, 0.02]} r={0.006} mat={clay("#FFFFFF", { rough: 0.9 })} /><mesh position={[0, 0, 0.0115]} scale={[0.93, 0.58, 1]} geometry={plane()} material={paperTitle()} /></group>
      <Lathe at={[0, 0, 0]} name="qw-ped" pts={[[0, 0], [0.31, 0], [0.31, 0.04], [0.24, 0.07], [0.22, 0.12], [0.22, 0.62], [0.26, 0.68], [0.34, 0.7], [0.34, 0.76], [0, 0.76]]} mat={clay("#F4EFE6", { rough: 0.5 })} />
      <MorseKey at={[0, 0.76, 0.02]} s={1.15} yaw={-0.25} k={f > 0.7 ? tapK(t) : 0} />
      {f < 0.98 ? <group position={[0.75 * f, 0.76 + 1.1 * f - 0.4 * f * f, 0.05 + 0.2 * f]} rotation={[0.3 * f, 0, -1.7 * f]} scale={[1.14 + 0.05 * tug, (1 - 0.35 * f) * (1.05 + 0.12 * tug), 1.14]}><Lathe at={[0, 0, 0]} name="qw-cloth" pts={[[0, 0.22], [0.12, 0.215], [0.24, 0.17], [0.31, 0.08], [0.35, -0.06], [0.4, -0.2], [0.385, -0.2], [0.33, -0.06]]} mat={clay(CL, { rough: 0.85, side: THREE.DoubleSide })} />{Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; return <Seg key={i} a={[0.3 * Math.cos(a), 0.09, 0.3 * Math.sin(a)]} b={[0.395 * Math.cos(a), -0.185, 0.395 * Math.sin(a)]} r={0.02} r2={0.032} mat={clay(CL, { rough: 0.85 })} />; })}</group> : null}
      <Dots t={t} from={T.showed + 0.4} to={99} path={[[0.2, 0.95, 0.05], [0.1, 1.2, 0.2], [-0.1, 1.38, 0.15], [0.05, 1.5, 0]]} dur={0.9} />
      <People at={[-0.74, 0, 0]} yaw={0.55} look={JP1} pose={pose(0)} eyes={{ pitch: lerp(-0.25, -0.12, f), yaw: 0.2 }} onHead={<Glasses />} hands={[{ i: 1, dir: [0.3, lerp(-0.1, 0.7, f), 0.8], up: [0, 1, -0.4 * f], pose: f > 0.1 ? "open" : "fist" }]} />
      <People at={[0.74, 0, 0]} yaw={-0.55} look={JP2} pose={pose(1)} eyes={{ pitch: lerp(-0.25, -0.12, f), yaw: -0.2 }} hands={[{ i: 0, dir: [-0.3, lerp(-0.1, 0.7, f), 0.8], up: [0, 1, -0.4 * f], pose: f > 0.1 ? "open" : "fist" }]} />
    </Set>
  );
};
const WIN: V3 = [1.45, 1.72, -1.6];
const viewGeo = () => build("qw-window", () => {
  const o: Part[] = [{ g: BX(1.16, 1.12, 0.06, 0.02), c: "#F6F1E6", at: [0, 0, 0] }, { g: BX(1.0, 0.96, 0.02), c: "#BFE0F2", at: [0, 0, 0.03] }, { g: BX(1.0, 0.3, 0.02), c: "#9CC46A", at: [0, -0.33, 0.034] }];
  for (const [x, h] of [[0.28, 0.6], [-0.1, 0.42], [-0.32, 0.3]] as const) o.push({ g: BX(0.03 * (h + 0.4), h, 0.02), c: "#7A5638", at: [x, -0.32 + h / 2, 0.04] }, { g: BX(0.3 * h, 0.03 * (h + 0.4), 0.02), c: "#7A5638", at: [x, -0.32 + h * 0.88, 0.045] });
  o.push({ g: BX(0.035, 0.98, 0.05), c: "#F6F1E6", at: [0, 0, 0.05] }, { g: BX(1.0, 0.035, 0.05), c: "#F6F1E6", at: [0, 0.12, 0.05] }, { g: BX(1.26, 0.06, 0.16, 0.02), c: "#F6F1E6", at: [0, -0.58, 0.05] });
  return o;
});
// pigeonholes with telegrams, a map of the lines
const officeGeo = () => build("qw-office", () => {
  const o: Part[] = [{ g: BX(1.06, 0.92, 0.24, 0.02), c: "#7A4C2B", at: [-0.62, 1.72, -1.52] }];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = -1.02 + 0.2 * i, y = 1.4 + 0.215 * r; o.push({ g: BX(0.17, 0.18, 0.02), c: "#4A2E1C", at: [x, y, -1.395] }); if (random(`pg${r}${i}`) > 0.3) o.push({ g: BX(0.13, 0.05 + 0.02 * (i % 3), 0.03), c: ["#FFF6E6", "#F3E0B5", "#E9D6D0"][i % 3], at: [x, y - 0.055, -1.385], rot: [0, 0, 0.1 * (random(`pr${r}${i}`) - 0.5)] }); }
  o.push({ g: BX(0.6, 0.46, 0.03, 0.01), c: "#8A5A3A", at: [-1.62, 1.72, -1.62] });
  return o;
});
// the lines of the telegraph on an old sheet
const LineMap: React.FC = () => <mesh position={[-1.62, 1.72, -1.6]} scale={[0.54, 0.4, 1]} geometry={plane()} material={canvasMat("qw-map", 540, 400, (g) => { g.fillStyle = "#F0E0BD"; g.fillRect(0, 0, 540, 400); g.fillStyle = "#DCC79A"; g.beginPath(); g.ellipse(210, 190, 170, 120, 0.2, 0, 7); g.ellipse(390, 250, 110, 90, -0.3, 0, 7); g.fill(); const c: [number, number][] = [[90, 150], [180, 110], [250, 200], [160, 260], [340, 160], [430, 230], [360, 310], [470, 130]]; g.strokeStyle = TELE; g.lineWidth = 7; g.beginPath(); for (const [a, b] of [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [4, 7], [3, 0]]) { g.moveTo(c[a][0], c[a][1]); g.lineTo(c[b][0], c[b][1]); } g.stroke(); g.fillStyle = "#8A3B2E"; for (const [x, y] of c) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } })} />;
const WIRE: V3[] = [[1.73, 1.92, -1.55], [1.62, 1.62, -1.1], [1.38, 1.15, -0.55], [1.14, 0.95, -0.24], [1.02, 0.8, -0.2]];
const Operator: React.FC<ShotP> = ({ t, T }) => {
  const go = T.oper - 0.1, on = t > go ? 1 : 0, b = Math.sin(t * 21), hl = 0.965 + 0.022 * b * on, hr = 0.965 - 0.022 * b * on;
  const pose = seatPose([-0.09, hl, 0.4], [0.09, hr, 0.41], { head: { pitch: 0.04, yaw: -0.42, roll: 0.06 * Math.sin(t * 2.2) }, face: { smile: 0.6, brow: 0.4 } });
  const cam = shotAt(t, [{ at: 0, c: [-0.08, 1.1, 0], h: 1.15, yaw: 0.36, pitch: 0.14 }, { at: T.early + 0.5, dur: 1.9, c: [0.36, 1.18, -0.2], h: 1.95, yaw: 0.42, pitch: 0.1 }, { at: T.which, dur: 1.6, c: [0.3, 1.18, -0.15], h: 1.85, yaw: 0.3 }]);
  const strokes = Array.from({ length: 24 }, (_, i) => ({ t: go + i * 0.16, c: "THEREISNEWSFROMNEWYORKTODAY"[i] }));
  return (
    <Shop view={cam} at={[0.4, 1, -0.2]}>
      <Loft tools={false} win={null} print={null} clock={0.62} /><Built g={officeGeo()} /><LineMap /><Built g={viewGeo()} at={WIN} />{[0, 1].map((i) => <Beam key={i} at={[1.1 + 0.48 * i, 2.2, -0.9 + 0.2 * i]} w={0.4} dx={-1.5} len={2.2} k={0.26} />)}<Motes t={t} box={[[-0.6, 0.8, -0.9], [1.5, 2.2, 0]]} /><Cup at={[1.2, TOP, 0.24]} t={t} c="#D9A93F" /><Bench at={DESK} w={1.75} d={0.95} /><Chair at={[SAT[0] - 0.03, 0, 0]} yaw={Math.PI / 2} color="#7A8E6B" />
      <Tube name="qw-wire" pts={WIRE} r={0.009} mat={clay("#3B3642")} /><Sounder at={[0.98, TOP, -0.16]} yaw={0.4} k={on ? tapK(t) : 0} />
      <Dots t={t} from={go - 0.6} to={99} path={WIRE} dur={0.8} /><Dots t={t} from={go} to={99} path={[[0.98, 0.98, -0.12], [0.7, 1.42, 0.06], [0.2, 1.62, 0.12], [-0.28, 1.36, 0.12]]} dur={1.1} r={0.026} />
      <Typewriter at={[TWX, TOP, 0]} yaw={-Math.PI / 2} s={TWS} t={t} lines={[strokes.map((q) => ({ ...q }))]} cw={0.02} fs={0.001} paper={0.35 + 0.5 * clamp01((t - go) / 4)} />
      <People at={SAT} yaw={Math.PI / 2} look={OPER} pose={pose} eyes={{ open: 0.95, pitch: -0.05, yaw: 0.1 }} onTorso={<Shirt tie="#2F6B52" />} onHead={<><Moustache c="#2C2430" k={0.8} /><Visor /></>} hands={[{ i: 0, dir: [0.05, -0.35, 1], up: [0, 1, 0.2], pose: on ? wiggle(t, 12) : "open" }, { i: 1, dir: [-0.05, -0.35, 1], up: [0, 1, 0.2], pose: on ? wiggle(t + 0.08, 12) : "open" }]} />
    </Shop>
  );
};
const Text: React.FC<ShotP> = ({ t, T }) => {
  const a = typed("SEND MORE", T.msgs + 0.02, 0.135), b = typed("COFFEE", T.msgs + 1.52, 0.135), end = T.msgs + 2.4, busy = t < end ? 1 : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0.14], h: 1.3, yaw: 0.16, pitch: 0.34 }, { at: T.msgs - 0.3, dur: 3.2, c: [0, 1.25, 0.12], h: 1.12, yaw: -0.06, pitch: 0.3 }]);
  const hand = (i: 0 | 1) => { const s = i ? 1 : -1, y = 1.075 + 0.018 * Math.sin(t * 23 + i * 2) * busy; return <Fore key={i} at={[s * 0.24, y - 0.05, 0.76]} dir={[-s * 0.42, 0.16, -0.9]} up={[0, 1, 0.15]} pose={busy ? wiggle(t + i * 0.05, 14) : "open"} th={i ? -1 : 1} s={1.08} color="#E9EDF4" len={1.4} />; };
  return (
    <Shop view={cam}>
      <Loft tools={false} win={1.0} print={null} clock={-0.72} /><Bench /><Cup at={[-0.68, TOP, 0.2]} t={t} c="#D9A93F" /><Sounder at={[0.72, TOP, 0.2]} yaw={-0.4} k={busy ? tapK(t) : 0} s={1.05} /><Typewriter at={[0, TOP, HAND_Z]} s={TS} t={t} lines={[a, b]} cw={0.093} fs={0.142} paper={0.62} center />{hand(0)}{hand(1)}
      <Dots t={t} from={T.msgs - 0.7} to={end - 0.6} per={0.16} path={[[0.78, 1.78, -0.3], [0.62, 1.62, 0.1], [0.42, 1.32, 0.5], [0.2, 1.12, 0.64]]} dur={0.75} r={0.021} />
    </Shop>
  );
};
const Needs: React.FC<ShotP> = ({ t, T }) => {
  const seq: [number, Lay][] = [[0, mixed(531)], [T.board2 + 0.25, mixed(537)], [T.board2 + 1.1, TELE0]];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.6, yaw: 0.14, pitch: 0.3 }, { at: T.board2 - 0.1, dur: 2.6, c: [0.04, 1.17, 0.05], h: 1.4, yaw: -0.1, pitch: 0.34 }]);
  return (
    <>
      <Shop view={cam}><Loft win={-1.2} /><Bench w={2.7} /><Cat at={[-0.64, TOP, 0.32]} yaw={0.9} t={t} look={0.3 * Math.sin(t * 4)} up={0.12} s={0.95} /><Sounder at={[0.72, TOP, 0.3]} yaw={-0.3} k={tapK(t, 0.4)} /><Typewriter at={[0, TOP, 0.02]} s={0.6} t={t} paper={0} pos={(c) => flow(t, c, seq)} /><Trio t={t} mood={t > T.needs ? "proud" : "work"} who="oper" beat={bump(t, T.needs, 0.5)} /></Shop>
      <Tag x={852} y={1066} on={pop(t, T.board2 + 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};
// a flat keyboard: p the width of one key, the keys look to +z of the group; up lifts a key, col puts it on a column
type BoardP = { at: V3; rot?: V3; p?: number; pos: (c: string) => { x: number; r: number; up: number }; fill?: (c: string) => string; col?: (c: string) => number; press?: (c: string) => number; face?: (c: string) => { c: string; small?: string; sx: number }; frame?: string };
const kcap = () => once("qw-kcap", () => new RoundedBoxGeometry(0.88, 0.88, 0.42, 3, 0.13)), kcol = () => once("qw-kcol", () => new THREE.BoxGeometry(0.76, 0.76, 1).translate(0, 0, -0.5));
const Board: React.FC<BoardP> = ({ at, rot = [-0.8, 0, 0], p = 0.15, pos, fill = () => CREAM, col = () => 0, press = () => 0, face = (c): { c: string; small?: string; sx: number } => ({ c, sx: 1 }), frame = "#5A5472" }) => {
  const ks = LET.map((c) => { const f = pos(c), h = col(c); return { c, f: fill(c), h, sx: face(c).sx, q: [f.x * p, (1 - f.r) * p, 0.12 * p + h + f.up * p * 0.9 - 0.2 * p * press(c)] as V3 }; });
  return (
    <group position={at} rotation={rot} dispose={null}>
      <RBox at={[0, 0, -0.3 * p]} size={[10.7 * p, 3.7 * p, 0.42 * p]} r={0.12 * p} mat={gloss(frame)} />
      <RBox at={[0, 0, -0.08 * p]} size={[10.3 * p, 3.3 * p, 0.1 * p]} r={0.04 * p} mat={clay("#3B3650", { rough: 0.6 })} />
      {ks.some((k) => k.h > 0.004) ? <Copies geo={kcol()} mat={clay("#FFFFFF", { rough: 0.6 })} items={ks.map((k) => ({ p: k.q, s: [p, p, Math.max(0.002, k.h)] as V3, c: k.f === CREAM ? "#E6DCCB" : k.f }))} /> : null}
      <Copies geo={kcap()} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.35 })} items={ks.map((k) => ({ p: k.q, s: [p * Math.max(0.03, k.sx), p, p] as V3, c: k.f }))} />
      {ks.map((k) => { const g = face(k.c); return <Glyph key={k.c} c={g.c} small={g.small} at={[k.q[0], k.q[1], k.q[2] + 0.2125 * p]} s={0.72 * p} sx={Math.max(0.03, g.sx)} col={inkOn(k.f)} />; })}
    </group>
  );
};
const still = (l: Lay) => (c: string) => ({ x: l[c][0], r: l[c][1], up: 0 });
const Tile: React.FC<{ c: string; at: V3; s?: number; fill?: string; on?: number }> = ({ c, at, s = 0.17, fill = CREAM, on = 1 }) => on <= 0.02 ? null : <group position={at} scale={s * on}><RBox at={[0, 0, 0]} size={[1, 1, 0.35]} r={0.16} mat={clay(fill, { rough: 0.4, coat: 0.35 })} /><Glyph c={c} at={[0, 0, 0.18]} s={0.82} col={inkOn(fill)} /></group>;
const SameDots: React.FC<ShotP> = ({ t, T }) => {
  const DX = [-0.23, -0.07, 0.09, 0.4], Y = [1.62, 1.31], X0 = -0.12, lift = smooth((t - T.two + 0.25) / 0.45) * (1 - smooth((t - T.pair - 0.25) / 0.4)), tl = T.pair - 0.1;
  const seq: [number, Lay][] = [[0, TELE0], [T.put - 0.25, NEAR]], lit = (c: string) => ((c === "S" || c === "E") && t > tl) || (c === "Z" && t > T.oneL) ? TELE : CREAM, joy = smooth((t - T.beside) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 1.95, yaw: 0.1, pitch: 0.12 }, { at: T.eg - 0.1, dur: 3, c: [0, 1.1, 0], h: 1.82, yaw: -0.04 }, { at: T.put - 0.7, dur: 1.0, c: [0.0, 1.07, 0.15], h: 1.62, yaw: 0.02, pitch: 0.22 }]);
  const row = (j: number, t0: number, dy = 0) => DX.map((x, i) => { const k = pop(t, t0 + i * 0.12); return k > 0.02 ? <Ball key={`${j}${i}`} at={[X0 + x, Y[j] + dy, -0.2 + (j ? 0.012 : 0)]} r={[0.06 * k, 0.06 * k, 0.035 * k]} mat={gloss(j && dy > 0.02 ? "#5CC4B4" : TELE, { emissive: TELE, glow: 0.3 })} /> : null; });
  const pose: ToyPose = { arms: joy > 0.5 ? [{ to: [-0.32, 1.25, 0.32], pole: [-1, -0.4, 0] }, { swing: 0, bend: 0.3 }] : [{ to: [-0.12, 1.42, 0.24], pole: [-1, -0.7, 0] }, { to: [0.05, 1.0, 0.24], pole: [1, -0.5, 0] }], head: { yaw: -0.35, roll: 0.12 - 0.12 * joy }, face: { smile: lerp(-0.2, 1, joy), brow: 0.6, worry: 0.3 * (1 - joy) } };
  return (
    <>
      <Shop view={cam}>
        <Loft tools={false} win={null} print={null} clock={1.36} /><Built g={officeGeo()} /><LineMap /><Beam at={[-1.6, 2.6, -0.8]} w={0.5} dx={1.5} len={2.4} k={0.24} /><Motes t={t} box={[[-1.2, 0.9, -0.2], [1.2, 2.2, 0.3]]} />
        <RBox at={[X0 - 0.1, 1.465, -0.32]} size={[1.52, 0.78, 0.07]} r={0.025} mat={clay("#A4774C", { rough: 0.5, coat: 0.2 })} /><RBox at={[X0 - 0.1, 1.465, -0.29]} size={[1.4, 0.66, 0.05]} r={0.012} mat={clay("#2F4A49", { rough: 0.9 })} />
        {[-0.72, 0.55].map((x) => <Seg key={x} a={[X0 + x, 1.1, -0.36]} b={[X0 + x * 1.05, 0.02, -0.5]} r={0.03} mat={clay("#A4774C")} />)}
        <Tile c="Z" at={[X0 - 0.62, Y[0], -0.22]} on={pop(t, T.oneL - 0.1)} fill={TELE} s={0.2} />{row(0, T.oneL + 0.25)}
        <Tile c="S" at={[X0 - 0.7, Y[1], -0.22]} on={pop(t, T.confused - 0.1)} fill={t > tl ? TELE : CREAM} s={0.19} /><Tile c="E" at={[X0 - 0.5, Y[1], -0.22]} on={pop(t, T.confused)} fill={t > tl ? TELE : CREAM} s={0.19} />{row(1, T.confused + 0.12, lift * (Y[0] - Y[1]))}
        <Bench at={[0, 0, 0.36]} w={2.6} d={0.9} /><Board at={[0, 0.955, 0.42]} rot={[-0.72, 0, 0]} p={0.148} pos={(c) => { const f = flow(t, c, seq, 0.8); return c === "Z" ? { ...f, up: f.up * 1.5 + 0.5 * bump(t, T.oneL, 0.5) } : { ...f, up: f.up + (("SE".includes(c)) ? 0.4 * bump(t, T.beside + 0.1 * "SE".indexOf(c), 0.4) : 0) }; }} fill={lit} />
        <People at={[0.9, 0, -0.12]} yaw={-0.4} look={OPER} pose={pose} eyes={{ yaw: -0.4, pitch: joy > 0.5 ? -0.3 : 0.05 }} onTorso={<Shirt tie="#2F6B52" />} onHead={<><Moustache c="#2C2430" k={0.8} /><Visor /></>} hands={joy > 0.5 ? [{ i: 0, dir: [-0.2, 0.6, 0.8], up: [0, -0.6, 0.7], pose: "open" }] : [{ i: 0, dir: [0.3, 1, -0.1], up: [-0.4, 0, 1], pose: "point" }]} />
      </Shop>
      <Tag x={540} y={236} on={pop(t, T.eg + 0.3)} size={52} bg="#BFE6DF">ամերիկյան Մորզեի կոդ</Tag>
      <Tag x={852} y={1066} on={pop(t, T.put)} size={38}>սխեմա</Tag>
    </>
  );
};

// ================================================================ remington: a factory belt
const facGeo = () => build("qw-factory", () => {
  const o: Part[] = [{ g: BX(12, 6, 0.1), c: "#7C93A8", at: [0, 3, -1.9] }, { g: BX(12, 0.1, 16), c: "#B9A48C", at: [0, -0.05, 6] }];
  for (let r = 0; r < 24; r++) for (let i = 0; i < 9; i++) if (random(`fb${r}${i}`) > 0.55) o.push({ g: BX(0.42, 0.18, 0.02), c: random(`fc${r}${i}`) > 0.5 ? "#6F879D" : "#8AA0B3", at: [-2.3 + i * 0.55 + (r % 2) * 0.27, 0.1 + r * 0.22, -1.845] });
  for (const x of [-1.5, 0, 1.5]) { o.push({ g: BX(0.96, 1.1, 0.06), c: "#E9EEF1", at: [x, 1.95, -1.83] }, { g: ARCH(0.48, 0.06), c: "#E9EEF1", at: [x, 2.5, -1.83] }, { g: BX(0.82, 1.06, 0.06), c: "#CFE9F5", at: [x, 1.96, -1.82] }, { g: ARCH(0.41, 0.06), c: "#CFE9F5", at: [x, 2.5, -1.82] });
    for (const d of [-0.2, 0.2]) o.push({ g: BX(0.03, 1.4, 0.05), c: "#E9EEF1", at: [x + d, 2.1, -1.8] }); for (const y of [1.7, 2.1, 2.5]) o.push({ g: BX(0.84, 0.03, 0.05), c: "#E9EEF1", at: [x, y, -1.8] }); }
  o.push({ g: BX(12, 0.1, 0.12), c: "#6F8294", at: [0, 3.05, -1.7] });
  return o;
});
const Cog: React.FC<{ at: V3; r: number; a: number; c?: string }> = ({ at, r, a, c = GOLD }) => { const n = Math.round(r * 44); return <group position={at} rotation={[0, 0, a]}><Built g={build(`qw-cog${r}${c}`, () => [{ g: CY(r, 0.07, 36), c, rot: [Math.PI / 2, 0, 0] }, { g: CY(r * 0.72, 0.09, 36), c: "#B98A2E", rot: [Math.PI / 2, 0, 0] }, { g: CY(r * 0.25, 0.12, 20), c, rot: [Math.PI / 2, 0, 0] }, ...Array.from({ length: n }, (_, i): Part => { const q = (i / n) * Math.PI * 2; return { g: BX(0.06, 0.07, 0.07), c, at: [Math.cos(q) * (r + 0.025), Math.sin(q) * (r + 0.025), 0], rot: [0, 0, q - Math.PI / 2] }; })])} /></group>; };
// the hall itself: light in shafts from the high windows, steam, a line of workers at the back, turning wheels
const Mill: React.FC<{ t: number; crew?: boolean }> = ({ t, crew = true }) => (
  <>
    <Built g={facGeo()} /><Cog at={[-0.75, 2.62, -1.62]} r={0.34} a={t * 0.7} /><Cog at={[-0.18, 2.78, -1.62]} r={0.2} a={-t * 1.19 + 0.2} c="#C7785E" />
    {[-1.9, -0.4, 1.1].map((x, i) => <Beam key={x} at={[x, 2.9, -1.15 + 0.05 * i]} w={0.7} dx={1.15} len={2.9} k={0.2} />)}<Motes t={t} box={[[-1.4, 0.8, -1.0], [1.5, 2.6, 0.1]]} n={34} />
    {crew ? [-1.32, 0.02, 1.34].map((x, i) => { const u = Math.abs(Math.sin(t * 4.2 + i * 1.3)); return <group key={x}><Toy at={[x, 0, -1.5]} look={{ top: ["#C7785E", "#6B8A62", "#D9A93F"][i], legs: "#4A5578", hair: ["#2C2430", "#8A5A35", "#4A3428"][i], skin: ["#EDB98F", "#F7CBA6", "#C98F66"][i], style: "short", logo: false }} pose={{ lean: 0.12, arms: [{ to: [-0.18, 0.98, 0.32], pole: [-1, -0.4, 0] }, { to: [0.2, 1.02 + 0.34 * u, 0.3], pole: [1, -0.3, 0] }], head: { pitch: 0.18, yaw: 0.2 * Math.sin(t * 0.9 + i * 2) }, face: { smile: 0.5, brow: 0.1 } }} onHead={<group position={[0, 0.12, 0]}><Ball at={[0, 0.03, -0.02]} r={[0.226, 0.08, 0.228]} mat={clay(["#5E6B7E", "#7A5B45", "#4F5B4B"][i], { rough: 0.95 })} /><Ball at={[0, 0.0, 0.16]} r={[0.16, 0.02, 0.11]} mat={clay(["#4F5B6D", "#6B4F3B", "#434D40"][i], { rough: 0.95 })} /></group>}><group position={[0.2, 1.02 + 0.34 * u, 0.36]} rotation={[lerp(0.5, -0.7, u), 0, 0]}><RBox at={[0, 0, 0.09]} size={[0.026, 0.026, 0.26]} r={0.01} mat={clay("#A4774C")} /><RBox at={[0, 0, 0.22]} size={[0.05, 0.14, 0.055]} r={0.014} mat={metal("#AEB6C0")} /></group></Toy></group>; }) : null}<RBox at={[0, 0.72, -1.2]} size={[4, 0.06, 0.3]} r={0.015} mat={clay("#7E93A6")} />
    <Soft pts={[...vapour(t, 8, "mla", [-1.15, 1.0, -0.95], [0.2, 0.1, 0.1], 1.1, 0.16, 0.5), ...vapour(t, 8, "mlb", [1.3, 0.9, -0.95], [0.2, 0.1, 0.1], 1.2, 0.16, 0.5)]} color="#FFFFFF" />
  </>
);
const rifleGeo = () => build("qw-rifle", () => [
  stick([-0.05, 0.2, 0], [0.72, 0.225, 0], 0.017, 0.015, "#4A505C"), stick([-0.05, 0.168, 0], [0.42, 0.185, 0], 0.024, 0.02, "#A4693F"), { g: BX(0.2, 0.075, 0.05, 0.015), c: "#5B6270", at: [-0.12, 0.19, 0], rot: [0, 0, 0.03] }, { g: BX(0.2, 0.07, 0.05, 0.02), c: "#A4693F", at: [-0.28, 0.155, 0], rot: [0, 0, 0.3] }, { g: BX(0.36, 0.13, 0.055, 0.025), c: "#A4693F", at: [-0.52, 0.1, 0], rot: [0, 0, 0.16] }, { g: BX(0.025, 0.15, 0.06, 0.008), c: "#D9A93F", at: [-0.7, 0.072, 0], rot: [0, 0, 0.16] },
  { g: new THREE.TorusGeometry(0.036, 0.007, 8, 20), c: "#D9A93F", at: [-0.17, 0.135, 0] }, { g: BX(0.014, 0.05, 0.02), c: "#4A505C", at: [-0.09, 0.245, 0], rot: [0, 0, -0.5] }, { g: BX(0.012, 0.03, 0.012), c: "#4A505C", at: [0.7, 0.25, 0] },
  ...[-0.42, 0.34].flatMap((x): Part[] => [{ g: BX(0.07, 0.1, 0.22, 0.012), c: "#D9B98F", at: [x, 0.05, 0] }, { g: BX(0.07, x < 0 ? 0.05 : 0.1, 0.05, 0.012), c: "#D9B98F", at: [x, x < 0 ? 0.1 : 0.12, -0.06] }]),
]);
const sewGeo = () => build("qw-sew", () => [
  { g: BX(0.68, 0.06, 0.32, 0.02), c: "#A4693F", at: [0, 0.03, 0] }, { g: BX(0.6, 0.03, 0.24, 0.012), c: "#2F2C3A", at: [0, 0.075, 0] }, { g: BX(0.13, 0.34, 0.13, 0.04), c: "#2F2C3A", at: [0.2, 0.25, 0] }, { g: BX(0.52, 0.12, 0.12, 0.05), c: "#2F2C3A", at: [0.0, 0.4, 0] }, { g: BX(0.09, 0.2, 0.11, 0.03), c: "#2F2C3A", at: [-0.22, 0.31, 0] },
  stick([-0.22, 0.22, 0], [-0.22, 0.1, 0], 0.008, 0.005, "#D5DAE0"), { g: BX(0.06, 0.012, 0.06), c: "#D5DAE0", at: [-0.22, 0.1, 0] }, { g: CY(0.1, 0.035, 28), c: "#D9A93F", at: [0.3, 0.39, 0], rot: [0, 0, Math.PI / 2] }, { g: CY(0.03, 0.06, 16), c: "#2F2C3A", at: [0.32, 0.39, 0], rot: [0, 0, Math.PI / 2] }, { g: CY(0.03, 0.08, 14), c: "#8A6FC2", at: [0.04, 0.5, 0] }, { g: BX(0.3, 0.012, 0.005), c: "#D9A93F", at: [0, 0.42, 0.062] }, { g: BX(0.3, 0.012, 0.005), c: "#D9A93F", at: [0, 0.38, 0.062] },
  { g: BX(0.34, 0.008, 0.28), c: "#C7785E", at: [-0.28, 0.095, 0.02] },
]);
// a small typewriter in one mesh, for belts and tables
const miniGeo = (c: string) => build(`qw-mini${c}`, () => {
  const o: Part[] = [{ g: BX(1.44, 0.1, 1.5, 0.04), c, at: [0, 0.06, 0.28] }, { g: BX(1.36, 0.5, 0.75, 0.05), c, at: [0, 0.34, -0.12] }, { g: BX(1.36, 0.1, 0.72, 0.03), c, at: [0, 0.24, 0.62], rot: [0.42, 0, 0] }, { g: CY(0.085, 1.14, 24), c: "#26232E", at: [0, 0.8, -0.33], rot: [0, 0, Math.PI / 2] }, { g: BX(0.92, 0.6, 0.012), c: "#FFFDF7", at: [0, 1.06, -0.32], rot: [-0.26, 0, 0] }, { g: BX(0.9, 0.03, 0.5, 0.01), c: "#26232E", at: [0, 0.6, 0.02] }];
  for (const q of [-1, 1]) o.push({ g: CY(0.065, 0.09, 18), c: "#D9A93F", at: [q * 0.62, 0.8, -0.33], rot: [0, 0, Math.PI / 2] }, { g: BX(0.07, 0.62, 1.36, 0.03), c, at: [q * 0.69, 0.36, 0.2] });
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * (i / 8)); o.push(stick([0.1 * Math.cos(a), 0.63, 0.02 + 0.06 * Math.sin(a)], [0.4 * Math.cos(a), 0.625, 0.02 + 0.22 * Math.sin(a)], 0.012, 0.012, "#CFD5DC")); }
  ROWS.forEach((r, j) => r.split("").forEach((_, i) => o.push({ g: CY(0.05, 0.03, 16), c: "#FFF6E6", at: [(i - 4.5 + OFF[j]) * 0.128, 0.42 - 0.08 * j, 0.52 + 0.17 * j], rot: [0.5, 0, 0] })));
  return o;
});
const Mini: React.FC<{ at: V3; s?: number; c?: string; yaw?: number }> = ({ at, s = 0.42, c = BODY, yaw = 0 }) => s <= 0.02 ? null : <Built g={miniGeo(c)} at={at} rot={[0, yaw, 0]} scale={s} mat={painted(0.35, { coat: 0.5, env: 0.7 })} />;
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const BOSS: ToyLook = { top: "#3F4A6B", hair: "#8A5A35", style: "short", legs: "#2F354F", shoes: "#2B2733", logo: false };
const Coat: React.FC<{ tie?: string }> = ({ tie = "#A2334F" }) => <>{[-1, 1].map((q) => <RBox key={q} at={[q * 0.05, 0.385, 0.128]} size={[0.05, 0.2, 0.018]} r={0.008} rot={[-0.06, q * 0.2, -q * 0.3]} mat={clay("#FFFFFF", { rough: 0.7 })} />)}<Ball at={[0, 0.45, 0.135]} r={[0.026, 0.024, 0.02]} mat={gloss(tie)} /><Lathe at={[0, 0.27, 0.146]} name="qw-tie" pts={[[0, 0], [0.026, 0.03], [0.014, 0.17], [0, 0.17]]} scale={[1, 1, 0.45]} mat={gloss(tie)} />{[0.2, 0.12].map((y) => <Ball key={y} at={[0.035, y, 0.138]} r={[0.011, 0.011, 0.006]} mat={metal(GOLD)} shadow={false} />)}</>;
const BT = 0.8;
const Factory: React.FC<ShotP> = ({ t, T }) => {
  const go = T.remW + 0.35, v = 1.02, run = Math.max(0, t - go) * v * smooth((t - go) / 0.5), shake = Math.sin(t * 13) * (t < go ? 1 : 0), wave = smooth((t - go) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, -0.1], h: 1.75, yaw: 0.12, pitch: 0.12 }, { at: T.rem.start, dur: 1.8, c: [0, 1.24, -0.1], h: 1.9, yaw: 0 }, { at: go, dur: 1.6, c: [0.05, 1.2, 0], h: 2.05, yaw: -0.14, pitch: 0.18 }]);
  const A: V3 = [-0.56, 0, -0.62], B: V3 = [0.56, 0, -0.62], G: V3 = [0, 1.3 + 0.03 * shake, -0.38];
  const pose = (i: 0 | 1): ToyPose => { const at = i ? B : A, yaw = i ? -0.8 : 0.8, g = local(at, yaw, G), far: V3 = i ? [-0.3, 1.24, 0.34] : [0.24, 0.95, 0.3], h = mix3(g, far, wave); return { lean: 0.05, arms: i ? [{ to: h, pole: [-1, -0.6, 0] }, { to: [0.27, 1.0, 0.22], pole: [1, -0.4, -0.4] }] : [{ swing: 0.05, bend: 0.35 }, { to: h, pole: [1, -0.6, 0] }], head: { yaw: i ? -0.1 : 0.1, pitch: 0.05 + 0.1 * wave }, face: { smile: 1, brow: 0.5 } }; };
  const items: [number, React.ReactNode][] = [[-0.62, <Mini key="a" at={[0, 0, -0.05]} s={0.44} c="#8A5A35" />], [0.98, <Built key="r" g={rifleGeo()} at={[0, 0, 0.05]} mat={painted(0.45, { coat: 0.3 })} />], [1.95, <Built key="s" g={sewGeo()} at={[0, 0, 0]} mat={painted(0.35, { coat: 0.5 })} />], [2.95, <Mini key="b" at={[0, 0, -0.05]} s={0.44} />], [3.8, <Mini key="c" at={[0, 0, -0.05]} s={0.44} />], [4.65, <Mini key="d" at={[0, 0, -0.05]} s={0.44} />], [5.5, <Mini key="e" at={[0, 0, -0.05]} s={0.44} />]];
  return (
    <>
      <Set view={cam} at={[0, 1, -0.2]} area={2.3} floor={false} bg="#9FB2C2" light={2.5} ambient={0.85} shade={0.75} keyDir={[-2.6, 5.6, 5.2]}>
        <Mill t={t} /><RBox at={[-1.0, 0.22, 0.95]} size={[0.62, 0.46, 0.5]} r={0.02} rot={[0, 0.3, 0]} mat={clay("#B98A5E", { rough: 0.7 })} />{[0.12, 0.32].map((y) => <RBox key={y} at={[-1.0, y, 0.95]} size={[0.64, 0.05, 0.52]} r={0.01} rot={[0, 0.3, 0]} mat={clay("#96693F")} />)}
        <group position={[0, BT, 0]}><Belt z={0} shift={-run} w={0.78} len={6} /></group><RBox at={[0, BT - 0.2, 0]} size={[6, 0.16, 0.6]} r={0.03} mat={clay("#5E7186")} />{[-1.3, 0, 1.3].map((x) => <RBox key={x} at={[x, 0.33, 0]} size={[0.12, 0.66, 0.5]} r={0.02} mat={clay("#5E7186")} />)}
        {items.map(([x, n], i) => { const q = x - run; return q < -1.9 || q > 2.1 ? null : <group key={i} position={[q, BT, 0]}>{n}</group>; })}
        <People at={A} yaw={0.8} look={SHOLES} pose={pose(0)} eyes={{ yaw: 0.15, pitch: -0.12 * wave }} onTorso={<Shirt />} onHead={<><Moustache c="#A8A19B" /><Beard c="#C3BDB7" /></>} hands={[{ i: 1, dir: [0.1, 0.1, 1], up: [0.8, 0.5, 0], pose: "open" }]} />
        <People at={B} yaw={-0.8} look={BOSS} pose={pose(1)} eyes={{ yaw: -0.15, pitch: -0.12 * wave }} onTorso={<Coat />} onHead={<><Moustache c="#8A5A35" k={1.3} /><TopHat /></>} hands={[{ i: 0, dir: wave > 0.5 ? [-0.6, 0.2, 0.8] : [-0.1, 0.1, 1], up: wave > 0.5 ? [0, -0.8, 0.4] : [-0.8, 0.5, 0], pose: "open" }]} />
      </Set>
      <Tag x={540} y={236} on={pop(t, T.remW - 0.1)} size={64}>Ռեմինգթոն</Tag>
    </>
  );
};
const Almost: React.FC<ShotP> = ({ t, T }) => {
  const go = T.then + 0.35, n = "QWETY".split(""), up = 0.5 * bump(t, T.almost, 0.5) + 0.3 * bump(t, T.almost + 0.55, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0.05], h: 1.5, yaw: -0.14, pitch: 0.32 }, { at: T.then - 0.1, dur: 2.6, c: [0, 1.17, 0.12], h: 1.2, yaw: 0.08, pitch: 0.4 }]);
  const pose: ToyPose = { lean: 0.22, arms: [{ to: [-0.27, 0.96, 0.4], pole: [-1, -0.4, 0] }, { to: [0.27, 0.96, 0.4], pole: [1, -0.4, 0] }], head: { pitch: 0.16, roll: 0.06 * Math.sin(t * 2) }, face: { smile: 0.8, brow: 0.7 } };
  return (
    <>
      <Set view={cam} at={[0, 1, 0]} area={1.7} floor={false} bg="#9FB2C2" light={2.5} ambient={0.85} shade={0.75} keyDir={[-2.6, 5.6, 5.2]}>
        <Mill t={t} crew={false} /><Bench w={2.7} /><Mess at={[0.82, TOP, 0.16]} />
        <Typewriter at={[0, TOP, 0.05]} s={TS} t={t} paper={0} pos={(c) => ({ x: NEAR[c][0], r: NEAR[c][1], up: c === "M" || c === "R" ? up : 0 })} fill={(c) => (c === "M" || c === "R") && t > T.almost - 0.05 ? SOFTP : n.includes(c) && t > go + 0.12 * n.indexOf(c) ? YEL : undefined} />
        <People at={[0.02, 0, -0.78]} look={BOSS} pose={pose} eyes={{ pitch: -0.42, yaw: 0.2 * Math.sin(t * 1.7) }} onTorso={<Coat />} onHead={<><Moustache c="#8A5A35" k={1.3} /><TopHat h={0.2} /></>} hands={[{ i: 0, dir: [0.1, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.1, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} />
      </Set>
      <Tag x={540} y={236} on={pop(t, T.almost - 0.15)} size={60} bg={YEL}>գրեթե QWERTY</Tag>
      <Tag x={852} y={1066} on={pop(t, T.then + 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};

// ================================================================ standard: four makers, then the family of machines
const MAKERS: { c: string; look: ToyLook; m: string; h: number }[] = [
  { c: "#A2434F", look: { ...BOSS, top: "#6B4A5E" }, m: "#8A5A35", h: 0.16 }, { c: "#3E7C6B", look: { ...BOSS, top: "#3F4A6B", hair: "#2C2430" }, m: "#2C2430", h: 0.3 },
  { c: "#4F6FA8", look: { ...BOSS, top: "#4E5F4A", hair: "#C9C3BC", skin: "#EDB98F" }, m: "#C9C3BC", h: 0.22 }, { c: "#B9803A", look: { ...BOSS, top: "#5B4A3E", hair: "#B5602F" }, m: "#B5602F", h: 0.34 }];
const clubGeo = () => build("qw-club", () => [{ g: BX(0.92, 0.72, 0.05, 0.02), c: "#D9A93F", at: [0, 2.0, -1.6] }, { g: BX(0.84, 0.64, 0.05, 0.01), c: "#4A3F63", at: [0, 2.0, -1.585] }, ...[-0.68, 0.68].flatMap((x): Part[] => [{ g: BX(0.05, 0.2, 0.05, 0.01), c: "#D9A93F", at: [x, 1.86, -1.57] }, { g: CY(0.07, 0.13, 20, 0.05), c: "#FFE7B0", at: [x, 2.02, -1.54] }]), { g: BX(3.6, 0.012, 2.4, 0.004), c: "#7B3342", at: [0, 0.006, 0.3] }, { g: BX(3.3, 0.014, 2.1, 0.004), c: "#A2434F", at: [0, 0.008, 0.3] }]);
const Makers: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.united + 0.1) / 0.6), big = pop(t, T.united + 0.42), cheer = smooth((t - T.stdW + 0.1) / 0.35), lit = (c: string) => { const i = "QWERTY".indexOf(c); return i >= 0 && t > T.qw2 + 0.09 * i ? YEL : undefined; };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.16, -0.1], h: 2.35, yaw: -0.12, pitch: 0.2 }, { at: T.std.start, dur: 2.4, c: [0, 1.14, -0.05], h: 2.2, yaw: 0.05, pitch: 0.22 }, { at: T.qw2 - 0.4, dur: 1.4, c: [0, 1.17, 0], h: 1.8, yaw: 0.0, pitch: 0.24 }]);
  return (
    <>
      <Set view={cam} at={[0, 1, -0.1]} area={2.3} floor={false} bg="#C9C3DA" light={2.5} ambient={0.85} shade={0.75} keyDir={[-2.6, 5.6, 5.2]}>
        <Built g={roomGeo("#A99CC4", "#7D6FA0", "#C2B7DA")} /><Built g={clubGeo()} />{[-1, 1].map((q) => <group key={q}><Casement at={[q * 1.3, 1.95, -1.62]} t={t} s={1.05} />{[0, 1, 2].map((i) => <Seg key={i} a={[q * (1.3 + 0.58 - 0.07 * i), 2.62, -1.5]} b={[q * (1.3 + 0.62 - 0.05 * i), 1.05, -1.5]} r={0.055} mat={clay("#A2334F", { rough: 0.9 })} />)}</group>)}<Beam at={[-1.75, 2.45, -0.9]} w={0.8} dx={1.3} len={2.5} k={0.26} /><Motes t={t} box={[[-1.2, 0.9, -0.5], [1.2, 2.3, 0.3]]} /><Blueprint at={[0, 2.0, -1.55]} s={1.15} />
        <Bench w={2.9} d={1.0} at={[0, 0, 0.12]} /><Soft color="#FFF9EE" pts={Array.from({ length: 18 }, (_, i) => { const u = clamp01((t - T.united - 0.42) / 0.9), a = i * 2.4, r = 0.12 + 0.62 * Math.sqrt(u) * (0.5 + 0.6 * random(`pf${i}`)); return { p: [Math.cos(a) * r, TOP + 0.24 + 0.45 * Math.sin(a) * r + 0.25 * u, 0.3] as V3, r: 0.14 + 0.2 * u, a: u <= 0 ? 0 : 0.95 * (1 - u) }; })} />
        {MAKERS.map((m, i) => {
          const x = -1.02 + 0.68 * i, s = x < 0 ? 1 : -1, hop = 0.05 * Math.abs(Math.sin(t * 7 + i)) * cheer, inner = x < 0 ? 1 : 0, g = local([x, 0, -0.6], 0.25 * s, [s * -0.07, 1.42 + 0.05 * i, -0.3]);
          const near = Math.abs(x) < 0.5, h: V3 = near ? mix3([s * 0.24, 1.0, 0.34], [g[0], 1.24, 0.36], u * (1 - cheer)) : [s * 0.26, lerp(1.0, 1.12, u), 0.34], upA: V3 = [s * 0.2, 1.72, 0.12];
          const a: V3 = mix3(h, upA, cheer), o: V3 = [-s * 0.27, 0.98, 0.3], pose: ToyPose = { hip: hop, arms: inner ? [{ to: o, pole: [-1, -0.4, 0] }, { to: a, pole: [1, -0.4, 0] }] : [{ to: a, pole: [-1, -0.4, 0] }, { to: o, pole: [1, -0.4, 0] }], head: { yaw: 0.25 * s * u, pitch: 0.08 * (1 - cheer) }, face: { smile: lerp(0.2, 1, u), brow: 0.4 } };
          return <People key={i} at={[x, 0, -0.6 - (near ? 0 : 0.05)]} yaw={0.25 * s} look={m.look} pose={pose} eyes={{ pitch: lerp(-0.25, -0.05, cheer), yaw: 0.2 * s * u }} onTorso={<Coat tie={m.c} />} onHead={<><Moustache c={m.m} k={1.25} /><TopHat h={m.h} /></>} hands={[{ i: inner as 0 | 1, dir: cheer > 0.5 ? [0, 1, 0.1] : [s * 0.2, 0.2, 1], up: cheer > 0.5 ? [0, 0, -1] : [0, 1, 0], pose: cheer > 0.5 ? "fist" : "open" }]} />;
        })}
        {u < 0.98 ? MAKERS.map((m, i) => <Mini key={i} at={[(-1.02 + 0.68 * i) * (1 - u), TOP + 0.24 * Math.sin(Math.PI * u), 0.12]} s={0.36 * (1 - 0.35 * u)} c={m.c} yaw={0.6 * u} />) : null}
        {big > 0.02 ? <Typewriter at={[0, TOP, 0.12]} s={0.58 * big} t={t} paper={0} fill={lit} press={(c) => ("QWERTY".includes(c) ? bump(t, T.qw2 + 0.09 * "QWERTY".indexOf(c), 0.25) : 0)} /> : null}
      </Set>
      <Stamp x={540} y={250} on={ramp(t, T.stdW - 0.08, 0.2)} color="#9A6B00" size={76} rot={-5}>ստանդարտ</Stamp>
    </>
  );
};
// six big keys in a row: what is handed on
const Strip: React.FC<{ at: V3; rot?: V3; s?: number; plate?: boolean }> = ({ at, rot, s = 1, plate = true }) => (
  <group position={at} rotation={rot} scale={s}>{plate ? <RBox at={[0, 0, -0.03]} size={[0.89, 0.19, 0.04]} r={0.018} mat={gloss("#33304A")} /> : null}{"QWERTY".split("").map((c, i) => <group key={c} position={[(i - 2.5) * 0.141, 0, 0.012]}><RBox at={[0, 0, 0]} size={[0.128, 0.13, 0.045]} r={0.02} mat={gloss(YEL)} /><Glyph c={c} at={[0, 0, 0.0235]} s={0.115} /></group>)}</group>
);
const Mug: React.FC<{ at: V3; s?: number; look?: [number, number]; happy?: number; old?: boolean; blink?: number }> = ({ at, s = 1, look = [0, 0], happy = 1, old, blink = 0 }) => (
  <group position={at} scale={s}>
    {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.1, 0.03, 0]} r={[0.062, Math.max(0.008, 0.07 * (1 - blink)), 0.03]} mat={gloss("#FFFFFF")} shadow={false} />{blink < 0.6 ? <Ball at={[q * 0.1 + 0.022 * look[0], 0.03 + 0.024 * look[1], 0.022]} r={[0.03, 0.034, 0.014]} mat={gloss("#17141C")} shadow={false} /> : null}<Ball at={[q * 0.19, -0.05, -0.006]} r={[0.034, 0.02, 0.01]} mat={clay("#F7A8B8")} shadow={false} /></group>)}
    <Tube name={happy > 0.5 ? "qw-smile" : "qw-flat"} pts={happy > 0.5 ? [[-0.07, -0.06, 0.004], [0, -0.1, 0.008], [0.07, -0.06, 0.004]] : [[-0.05, -0.085, 0.004], [0, -0.08, 0.006], [0.05, -0.085, 0.004]]} r={0.011} mat={gloss("#17141C")} shadow={false} />
    {old ? <>{[-1, 1].map((q) => <Seg key={q} a={[q * 0.012, -0.035, 0.03]} b={[q * 0.12, -0.05, 0.015]} r={0.024} r2={0.009} mat={clay("#E4E0DB")} />)}{[-1, 1].map((q) => <Seg key={`b${q}`} a={[q * 0.05, 0.125, 0.01]} b={[q * 0.15, 0.13, 0.005]} r={0.014} mat={clay("#E4E0DB")} />)}</> : null}
  </group>
);
type Kind = "tw" | "tty" | "pc" | "ph";
const KINDS: Kind[] = ["tw", "tty", "pc", "ph"], NAMES = { tw: "գրամեքենա", tty: "հեռատիպ", pc: "համակարգիչ", ph: "հեռախոս" };
const STRIP: Record<Kind, { at: V3; rot: V3; s: number }> = { tw: { at: [0, 0.2, 0.44], rot: [-0.6, 0, 0], s: 0.95 }, tty: { at: [0, 0.22, 0.4], rot: [-0.5, 0, 0], s: 0.95 }, pc: { at: [0, 0.075, 0.44], rot: [-0.75, 0, 0], s: 0.98 }, ph: { at: [0, 0.2, 0.1], rot: [0, 0, 0], s: 0.7 } };
const twGeo = () => build("qw-g-tw", () => [{ g: BX(1.0, 0.12, 0.96, 0.05), c: BODY, at: [0, 0.06, 0.1] }, { g: BX(0.98, 0.46, 0.5, 0.08), c: BODY, at: [0, 0.36, -0.1] }, { g: BX(0.98, 0.12, 0.46, 0.05), c: BODY, at: [0, 0.18, 0.34], rot: [0.62, 0, 0] }, { g: CY(0.075, 1.0, 24), c: "#26232E", at: [0, 0.64, -0.1], rot: [0, 0, Math.PI / 2] }, { g: BX(0.6, 0.42, 0.012), c: "#FFFDF7", at: [0, 0.86, -0.14], rot: [-0.2, 0, 0] }, ...[-1, 1].map((q): Part => ({ g: CY(0.06, 0.08, 18), c: "#D9A93F", at: [q * 0.53, 0.64, -0.1], rot: [0, 0, Math.PI / 2] })), ...[0, 1, 2].map((i): Part => ({ g: BX(0.42 - 0.1 * (i % 2), 0.018, 0.004), c: "#B9B2C2", at: [0, 0.82 + 0.07 * i, -0.122 - 0.014 * i], rot: [-0.2, 0, 0] }))]);
const ttyGeo = () => build("qw-g-tty", () => [{ g: BX(1.02, 0.62, 0.62, 0.12), c: "#6F9A86", at: [0, 0.38, -0.05] }, { g: BX(1.02, 0.16, 0.5, 0.06), c: "#5C8573", at: [0, 0.14, 0.24], rot: [0.5, 0, 0] }, { g: BX(0.8, 0.12, 0.4, 0.05), c: "#5C8573", at: [0, 0.72, -0.08] }, { g: CY(0.13, 0.6, 28), c: "#FFFDF7", at: [0, 0.86, -0.14], rot: [0, 0, Math.PI / 2] }, { g: CY(0.03, 0.72, 14), c: "#3B3642", at: [0, 0.86, -0.14], rot: [0, 0, Math.PI / 2] }, { g: BX(0.6, 0.34, 0.01), c: "#FFFDF7", at: [0, 0.93, 0.02], rot: [-0.35, 0, 0] }, { g: BX(0.44, 0.02, 0.006), c: "#B9B2C2", at: [0, 0.97, 0.012], rot: [-0.35, 0, 0] }, { g: BX(0.36, 0.02, 0.006), c: "#B9B2C2", at: [-0.04, 0.9, 0.038], rot: [-0.35, 0, 0] }, { g: CY(0.035, 0.03, 16), c: "#E05B4C", at: [0.42, 0.6, 0.27], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.035, 0.03, 16), c: "#FFD98A", at: [0.42, 0.48, 0.27], rot: [Math.PI / 2, 0, 0] }]);
const pcGeo = () => build("qw-g-pc", () => [{ g: BX(0.92, 0.72, 0.5, 0.08), c: "#EADFC8", at: [0, 0.62, -0.16] }, { g: BX(0.6, 0.5, 0.3, 0.1), c: "#D9CDB4", at: [0, 0.62, -0.5] }, { g: BX(0.76, 0.54, 0.03, 0.012), c: "#3B4A48", at: [0, 0.65, 0.09] }, { g: BX(0.7, 0.48, 0.03, 0.012), c: "#8FD6B4", at: [0, 0.65, 0.098] }, { g: BX(0.4, 0.1, 0.36, 0.03), c: "#D9CDB4", at: [0, 0.23, -0.14] }, { g: BX(0.96, 0.18, 0.62, 0.04), c: "#EADFC8", at: [0, 0.09, -0.14] }, { g: BX(1.02, 0.07, 0.36, 0.03), c: "#D9CDB4", at: [0, 0.04, 0.44], rot: [0.12, 0, 0] }, { g: BX(0.1, 0.02, 0.01), c: "#5C8573", at: [0.36, 0.31, 0.095] }]);
const phGeo = () => build("qw-g-ph", () => [{ g: BX(0.72, 1.12, 0.1, 0.045), c: "#33304A", at: [0, 0.6, 0.03] }, { g: BX(0.65, 1.02, 0.02, 0.009), c: "#CFE3F7", at: [0, 0.6, 0.078] }, { g: BX(0.65, 0.3, 0.02, 0.009), c: "#A9BDD6", at: [0, 0.2, 0.081] }, { g: BX(0.16, 0.025, 0.02), c: "#33304A", at: [0, 1.085, 0.082] }, { g: BX(0.5, 0.06, 0.4, 0.025), c: "#8F87AE", at: [0, 0.03, -0.02] }]);
const GEO = { tw: twGeo, tty: ttyGeo, pc: pcGeo, ph: phGeo };
const Gadget: React.FC<{ k: Kind; at: V3; s?: number; strip?: boolean; happy?: number; look?: [number, number]; hop?: number; t: number; yaw?: number; face?: boolean }> = ({ k, at, s = 1, strip = true, happy = 1, look = [0, 0], hop = 0, t, yaw = 0, face = true }) => {
  const st = STRIP[k], blink = ((t + KINDS.indexOf(k) * 0.9) % 3.1) < 0.12 ? 1 : 0, f: Record<Kind, [V3, number]> = { tw: [[0, 0.4, 0.155], 0.98], tty: [[0, 0.48, 0.262], 0.98], pc: [[0, 0.67, 0.118], 1.2], ph: [[0, 0.72, 0.094], 1.15] };
  return (
    <group position={[at[0], at[1] + 0.09 * hop, at[2]]} rotation={[0, yaw, 0.03 * Math.sin(t * 9) * hop]} scale={[s, s * (1 + 0.04 * hop), s]}>
      <Built g={GEO[k]()} mat={painted(0.38, { coat: 0.45, env: 0.7 })} />{face ? <Mug at={f[k][0]} s={f[k][1]} look={look} happy={happy} old={k === "tw"} blink={blink} /> : null}
      {k === "tw" ? <group position={[0.02, 0.655, -0.1]} rotation={[0.04, 0, -0.08]} scale={0.8}><Bowler c="#7A5B45" /></group> : null}
      {strip ? <Strip at={st.at} rot={st.rot} s={st.s} /> : null}
    </group>
  );
};
const PLACE: Record<Kind, V3> = { tw: [-0.64, 1.32, 0], tty: [0.64, 1.32, 0], pc: [0.64, 0.06, 0], ph: [-0.64, 0.06, 0] };
const trinketGeo = () => build("qw-trinket", () => {
  const o: Part[] = [];
  const books = (x: number, y: number, n: number, k: number) => { for (let i = 0; i < n; i++) o.push({ g: BX(0.05, 0.26 + 0.05 * ((i + k) % 3), 0.2, 0.008), c: ["#A2434F", "#D9A93F", "#3E7C6B", "#E3DCCB", "#C7785E"][(i + k) % 5], at: [x + 0.056 * i, y + 0.14 + 0.025 * ((i + k) % 3), -0.45] }); };
  books(-1.27, 1.325, 3, 0); books(1.12, 1.325, 3, 2); books(-0.24, 1.325, 3, 1); books(1.14, 0.065, 3, 3); books(-1.27, 0.065, 4, 2); books(-0.24, 0.065, 3, 4);
  // a small plant
  o.push({ g: CY(0.07, 0.12, 20, 0.085), c: "#D9775A", at: [0.17, 1.385, -0.35] }); for (let i = 0; i < 7; i++) { const a = i * 0.9; o.push({ g: new THREE.SphereGeometry(1, 12, 10), c: i % 2 ? "#5FA04A" : "#7DB862", at: [0.17 + 0.07 * Math.cos(a), 1.53 + 0.03 * (i % 3), -0.35 + 0.06 * Math.sin(a)], s: [0.03, 0.085, 0.02], rot: [0, a, -0.5 * Math.cos(a)] }); }
  o.push({ g: CY(0.06, 0.1, 20, 0.07), c: "#8A6FC2", at: [-0.2, 0.115, 0.3] }, { g: new THREE.SphereGeometry(0.085, 18, 14), c: "#6FA857", at: [-0.2, 0.22, 0.3], s: [1, 1.2, 1] }, { g: new THREE.SphereGeometry(0.03, 12, 10), c: "#F0708A", at: [-0.2, 0.335, 0.3] });
  return o;
});
const Shelves: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <><RBox at={[0, 1.4, -0.75]} size={[9, 7, 0.1]} mat={clay("#B4CFE0", { rough: 0.95 })} />{[1.29, 0.03].map((y) => <RBox key={y} at={[0, y, 0.0]} size={[2.75, 0.07, 1.35]} r={0.025} mat={clay(WOOD, { rough: 0.5, coat: 0.2 })} />)}{[-1.34, 1.34].map((x) => <RBox key={x} at={[x, 1.25, -0.05]} size={[0.07, 2.6, 1.25]} r={0.025} mat={clay("#A4774C", { rough: 0.5, coat: 0.2 })} />)}<RBox at={[0, 2.53, -0.05]} size={[2.75, 0.07, 1.25]} r={0.025} mat={clay("#A4774C", { rough: 0.5, coat: 0.2 })} /><RBox at={[0, 1.25, -0.64]} size={[2.7, 2.6, 0.04]} r={0.01} mat={clay("#7FA3B8", { rough: 0.95 })} /><RBox at={[0, 1.25, -0.05]} size={[0.05, 2.5, 1.2]} r={0.02} mat={clay("#A4774C", { rough: 0.5, coat: 0.2 })} /><Built g={trinketGeo()} />
    {[[-0.66, 2.44], [0.66, 2.44], [-0.66, 1.2], [0.66, 1.2]].map(([x, y], i) => <group key={i}><RBox at={[x, y, 0.28]} size={[1.1, 0.02, 0.05]} r={0.008} mat={clay("#FFF1C9", { emissive: "#FFDF94", glow: 1.3 })} shadow={false} /><pointLight position={[x, y - 0.12, 0.3]} intensity={0.75} distance={1.7} color="#FFD694" /></group>)}<Motes t={t} box={[[-1.3, 0.1, 0.3], [1.3, 2.5, 0.8]]} />{children}</>
);
const flyAt = (i: number, u: number): { at: V3; s: number; rot: V3 } => { const a = KINDS[i], b = KINDS[i + 1], A = PLACE[a], B = PLACE[b], p = STRIP[a], q = STRIP[b], e = smooth(u), z = Math.sin(Math.PI * u); return { at: [lerp(A[0] + p.at[0], B[0] + q.at[0], e), lerp(A[1] + p.at[1], B[1] + q.at[1], e) + (i === 1 ? 0 : 0.28 * z), lerp(p.at[2], q.at[2], e) + 0.4 * z], s: lerp(p.s, q.s, e) * (1 + 0.15 * z), rot: [lerp(p.rot[0], q.rot[0], e), 0, 0] }; };
const Family: React.FC<{ t: number; hand: [number, number, number]; view: ReturnType<typeof shotAt>; hop?: (i: number) => number; dur?: number }> = ({ t, hand, view, hop = () => 0, dur = 0.62 }) => {
  const got = (i: number) => i === 0 || t >= hand[i - 1] + dur, fly = hand.map((h, i) => ({ i, u: (t - h) / dur })).find((f) => f.u > 0 && f.u < 1), eye: [number, number][] = [[1, 0], [0, -1], [-1, 0], [0, 0.6]];
  return (
    <Set view={view} at={[0, 1.2, 0]} area={2.4} floor={false} bg="#B4CFE0" light={2.5} ambient={0.88} shade={0.7} keyDir={[-2.4, 5.0, 6.4]}>
      <Shelves t={t}>{KINDS.map((k, i) => <Gadget key={k} k={k} at={PLACE[k]} t={t} strip={got(i)} happy={got(i) ? 1 : 0} look={i < 3 && t > hand[i] - 0.5 && t < hand[i] + dur + 0.3 ? eye[i] : got(i) ? [0, 0] : i === 1 ? [-1, 0] : i === 2 ? [0, 1] : [1, 0]} hop={(i > 0 ? bump(t, hand[i - 1] + dur, 0.45) : 0) + hop(i)} />)}
        {fly ? (() => { const f = flyAt(fly.i, fly.u); return <Strip at={f.at} rot={f.rot} s={f.s} />; })() : null}</Shelves>
    </Set>
  );
};
const Heirs: React.FC<ShotP> = ({ t, T }) => {
  const c = (k: Kind): V3 => [PLACE[k][0] * 0.94, PLACE[k][1] + 0.46, 0.1], hand: [number, number, number] = [T.tty - 0.25, T.pc - 0.25, T.phone + 0.1];
  const cam = shotAt(t, [{ at: 0, c: c("tw"), h: 1.45, yaw: 0.1, pitch: 0.12 }, { at: T.tty - 0.35, dur: 0.8, c: c("tty"), h: 1.45, yaw: -0.08, pitch: 0.12 }, { at: T.pc - 0.35, dur: 0.8, c: c("pc"), h: 1.45, yaw: -0.06, pitch: 0.18 }, { at: T.phone, dur: 0.75, c: c("ph"), h: 1.5, yaw: 0.08, pitch: 0.16 }, { at: T.every - 0.15, dur: 0.8, c: [0, 1.26, 0], h: 2.75, yaw: 0, pitch: 0.1 }]);
  const k: Kind = t < T.tty ? "tw" : t < T.pc ? "tty" : t < T.phone + 0.3 ? "pc" : "ph", w = [T.next, T.tty, T.pc, T.phone + 0.3][KINDS.indexOf(k)];
  return <><Family t={t} hand={hand} view={cam} hop={(i) => bump(t, T.every + 0.12 * i, 0.5)} /><Tag x={540} y={236} on={pop(t, w - 0.05) * (1 - ramp(t, T.every - 0.2, 0.2))} size={60}>{NAMES[k]}</Tag></>;
};
// the same hands and the same keys while the machine behind them changes
const Hands: React.FC<{ t: number; y: number; z: number; busy: number; s?: number; color?: string; v?: number; x?: number; tilt?: number }> = ({ t, y, z, busy, s = 2.1, color = "#8A6FC2", v = 9, x = 0.33, tilt = 0.1 }) => <>{[0, 1].map((i) => { const q = i ? 1 : -1; return <Fore key={i} at={[q * (x + 0.06), y + 0.022 * Math.sin(t * v * 1.6 + i * 2) * busy, z]} dir={[-q * 0.36, tilt, -0.9]} up={[0, 1, 0.1]} pose={busy > 0.3 ? wiggle(t + i * 0.06, v) : "open"} th={i ? -1 : 1} s={s} color={color} len={1.3} />; })}</>;
const Era: React.FC<{ k: Kind; t: number }> = ({ k, t }) => k === "tw" ? <Loft tools={false} win={-1.25} print={0.9} clock={0.15} /> : k === "tty" ? (
  <><Built g={roomGeo("#A9B98F", "#7C8F66", "#C2CEA9")} />{[-0.85, 0.02, 0.89].map((x, i) => <group key={x} position={[x, 2.05, -1.6]} scale={0.8}><Clock at={[0, 0, 0]} r={0.27} min={(t * 6 + 20 * i) % 60} /></group>)}<Beam at={[-1.7, 2.6, -0.8]} w={0.6} dx={1.4} k={0.26} /></>
) : k === "pc" ? (
  <><Built g={roomGeo("#B79FCB", "#8E76A8", "#D0BFDF")} /><RBox at={[-0.85, 1.95, -1.61]} size={[0.62, 0.62, 0.03]} r={0.03} mat={clay("#3B4A78")} /><RBox at={[-0.85, 2.09, -1.59]} size={[0.36, 0.24, 0.02]} r={0.01} mat={clay("#E9EDF4")} /><RBox at={[-0.85, 1.76, -1.59]} size={[0.44, 0.2, 0.02]} r={0.01} mat={clay("#FFFDF7")} />{[0, 1, 2].map((j) => <RBox key={j} at={[0.72 + 0.27 * j, 1.92, -1.6]} size={[0.24, 0.62, 0.02]} r={0.01} mat={clay(["#F2A541", "#E4738F", "#58B7A8"][j])} />)}<Beam at={[-1.7, 2.6, -0.8]} w={0.6} dx={1.4} k={0.22} c="#FFC9E6" /></>
) : (
  <><Built g={roomGeo("#9CC7DA", "#6FA3BC", "#BFDDE9")} /><Casement at={[-0.95, 1.85, -1.62]} t={t} s={1.05} /><Casement at={[0.95, 1.85, -1.62]} t={t} s={1.05} /><Beam at={[-1.4, 2.4, -0.8]} w={0.8} dx={1.3} k={0.28} /></>
);
const Same: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.inh - 0.3, T.inh + 1.0, T.people - 0.05, T.relearn - 0.75], i = Math.max(0, at.filter((a) => t >= a).length - 1), k = KINDS[i], g = i === 0 ? 1 : pop(t, at[i] - 0.02);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.1], h: 1.95, yaw: 0.05, pitch: 0.34 }, { at: at[0], dur: 4.8, c: [0, 0.96, 0.1], h: 1.8, yaw: -0.05, pitch: 0.36 }]);
  return (
    <>
      <Shop view={cam} at={[0, 0.9, 0]}><Era k={k} t={t} /><Bench w={3.2} d={1.5} at={[0, 0, 0.3]} /><Cup at={[-0.86, TOP, 0.05]} t={t} c={["#D9A93F", "#C9503F", "#5B8DEF", "#7FB069"][i]} s={1.2} />
        <Gadget k={k} at={[0, TOP, -0.52]} s={(k === "ph" ? 0.84 : 0.98) * Math.max(0.05, g)} t={t} strip={false} look={[0, -1]} />
        <Board at={[0, TOP + 0.13, 0.46]} rot={[-1.12, 0, 0]} p={0.135} pos={still(MODERN)} fill={(c) => ("QWERTY".includes(c) ? YEL : CREAM)} press={(c) => Math.max(0, Math.sin(t * 9 + random(`sp${c}`) * 40) - 0.6) * 2} /><Hands t={t} y={TOP + 0.34} z={0.95} busy={1} s={1.6} x={0.4} /></Shop>
      <Tag x={540} y={236} on={pop(t, T.inh - 0.05)} size={56} bg={YEL}>ժառանգեց նախորդից</Tag>
    </>
  );
};

// ================================================================ stuck: how often each letter comes, on both layouts (Norvig, %)
const FREQ: Record<string, number> = { E: 12.49, T: 9.28, A: 8.04, O: 7.64, I: 7.57, N: 7.23, S: 6.51, R: 6.28, H: 5.05, L: 4.07, D: 3.82, C: 3.34, U: 2.73, M: 2.51, F: 2.4, P: 2.14, G: 1.87, W: 1.68, Y: 1.66, B: 1.48, V: 1.05, K: 0.54, X: 0.23, J: 0.16, Q: 0.12, Z: 0.09 };
const HOMEQ = "ASDFGHJKL", HOMED = "AOEUIDHTNS";
const Columns: React.FC<ShotP> = ({ t, T }) => {
  const dv = t > T.dvorak - 0.25, g = smooth((t - T.best - 0.1) / 0.8) * (1 - smooth((t - T.dvorak + 0.65) / 0.35)), order = LET.slice().sort((a, b) => FREQ[b] - FREQ[a]);
  const g2 = (c: string) => smooth((t - T.oftenL + 0.2 - 0.045 * order.indexOf(c)) / 0.55), seq: [number, Lay][] = [[0, MODERN], [T.dvorak - 0.25, DVO]], home = smooth((t - T.middle + 0.1) / 0.35), q = Math.round(32 * smooth((t - T.best - 0.3) / 0.7)), d = Math.round(70 * smooth((t - T.middle + 0.15) / 0.8));
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.1], h: 2.0, yaw: 0.5, pitch: 0.62 }, { at: T.stuck.start, dur: 3, c: [0, 1.0, 0.05], h: 1.85, yaw: 0.22, pitch: 0.6 }, { at: T.dvorak - 0.3, dur: 1.6, c: [0, 1.0, 0.05], h: 1.85, yaw: -0.1, pitch: 0.72 }, { at: T.oftenL, dur: 2.6, c: [0, 1.04, 0.05], h: 1.8, yaw: -0.38, pitch: 0.52 }]);
  return (
    <>
      <Shop view={cam} at={[0, 0.9, 0.1]} area={1.7}><Loft tools={false} win={-1.1} print={0.85} /><Bench w={3.4} d={1.7} at={[0, 0, 0.1]} />
        <Board at={[0, TOP + 0.075, 0.1]} rot={[-Math.PI / 2, 0, 0]} p={0.162} pos={(c) => flow(t, c, seq, 0.75)} col={(c) => 0.043 * FREQ[c] * (dv ? g2(c) : g)} fill={(c) => (dv ? (HOMED.includes(c) && home > 0.05 + 0.08 * HOMED.indexOf(c) ? TELE : CREAM) : HOMEQ.includes(c) && t > T.best ? YEL : CREAM)} /></Shop>
      <Tag x={540} y={236} on={dv ? pop(t, T.dvorak - 0.1) : 1} size={66} bg={dv ? "#BFE6DF" : YEL}>{dv ? "Դվորակ" : "QWERTY"}</Tag>
      <Tag x={540} y={345} on={dv ? pop(t, T.oftenL + 0.1) : pop(t, T.stuck.start + 0.25)} size={36}>սյունը՝ տառի հաճախությունը</Tag>
      <Tag x={540} y={1045} on={dv ? pop(t, T.middle - 0.1) : pop(t, T.best) * (1 - ramp(t, T.dvorak - 0.55, 0.2))} size={58} bg={dv ? "#BFE6DF" : "#FFE68A"}>միջին շարքում՝ {dv ? d : q}%</Tag>
    </>
  );
};
const Rest: React.FC<ShotP> = ({ t, T }) => {
  const txt = "THENTHESEANOTESIDEA", i = Math.floor(Math.max(0, t - T.fingers + 0.1) / 0.13), c0 = txt[i % txt.length], cam = shotAt(t, [{ at: 0, c: [0, 0.92, 0.2], h: 1.7, yaw: -0.16, pitch: 0.72 }, { at: T.fingers - 0.3, dur: 2.6, c: [0, 0.92, 0.2], h: 1.55, yaw: 0.06, pitch: 0.76 }]);
  return (
    <>
      <Shop view={cam} at={[0, 0.9, 0.1]} area={1.7}><Loft tools={false} win={-1.1} print={0.85} /><Bench w={3.4} d={1.9} at={[0, 0, 0.2]} />
        <Board at={[0, TOP + 0.075, 0.02]} rot={[-Math.PI / 2 + 0.16, 0, 0]} p={0.15} pos={still(DVO)} fill={(c) => (HOMED.includes(c) ? TELE : CREAM)} press={(c) => (c === c0 ? 1 : 0)} /><Hands t={t} y={TOP + 0.29} z={0.42} busy={1} s={1.75} v={7.5} color={INKY.teal} x={0.4} tilt={-0.08} /></Shop>
      <Tag x={540} y={236} on={pop(t, T.fingers)} size={43} bg="#BFE6DF">մատներն ավելի քիչ են շարժվում</Tag>
    </>
  );
};
// an office: every desk has a QWERTY sign; one person changes theirs
const deskGeo = (c: string) => build(`qw-desk${c}`, () => [{ g: BX(0.92, 0.05, 0.5, 0.015), c: "#F4EFE6", at: [0, 0.94, 0] }, { g: BX(0.86, 0.62, 0.04, 0.01), c, at: [0, 0.6, 0.2] }, ...[-0.4, 0.4].map((x): Part => ({ g: BX(0.05, 0.92, 0.4), c: "#8FA3B8", at: [x, 0.46, 0] }))]);
const Sign: React.FC<{ at: V3; flip: number; s?: number }> = ({ at, flip, s = 1 }) => { const a = Math.PI * flip, dvo = flip > 0.5; return <group position={at} scale={s}><group rotation={[a, 0, 0]}><RBox at={[0, 0, 0]} size={[0.74, 0.22, 0.035]} r={0.015} mat={clay(dvo ? TELE : YEL, { rough: 0.5, coat: 0.3 })} /></group><group rotation={[dvo ? a - Math.PI : a, 0, 0]}><Words at={[0, 0, 0.0195]} h={0.19} max={0.66} color={dvo ? "#FFFFFF" : INK}>{dvo ? "Դվորակ" : "QWERTY"}</Words></group></group>; };
const slabGeo = (c: string) => build(`qw-slab${c}`, () => [{ g: BX(0.5, 0.03, 0.2, 0.01), c: "#5A5472" }, ...[0, 1, 2].flatMap((r) => Array.from({ length: 9 - r }, (_, i): Part => ({ g: BX(0.042, 0.024, 0.048), c, at: [(i - (8 - r) / 2) * 0.052, 0.02, -0.06 + 0.06 * r] })))]);
const CREW: { x: number; look: ToyLook }[] = [{ x: -1.06, look: { top: "#C7785E", hair: "#8A4B2E", style: "bob", logo: false } }, { x: 1.06, look: { top: "#6C7A9C", hair: "#2C2430", style: "short", logo: false, skin: "#C98F66" } }];
const BACK = [[-1.55, -1.5], [-0.52, -1.5], [0.52, -1.5], [1.55, -1.5], [-2.0, -2.9], [-1.0, -2.9], [0, -2.9], [1.0, -2.9], [2.0, -2.9]] as [number, number][];
// tall windows on a town, plants
const townGeo = () => build("qw-town", () => {
  const o: Part[] = [];
  for (const x of [-2.4, 0, 2.4]) { o.push({ g: BX(2.0, 1.7, 0.04, 0.02), c: "#FFFFFF", at: [x, 2.7, -4.13] }, { g: BX(1.86, 1.56, 0.04), c: "#BFE3F6", at: [x, 2.7, -4.12] }); for (let i = 0; i < 6; i++) { const h = 0.35 + 0.6 * random(`tw${x}${i}`); o.push({ g: BX(0.28, h, 0.02), c: ["#E6AE9E", "#D9C6A0", "#A9BFD6", "#C99B8D"][i % 4], at: [x - 0.77 + 0.31 * i, 1.92 + h / 2, -4.095] }); for (let j = 0; j < Math.floor(h / 0.16); j++) o.push({ g: BX(0.05, 0.07, 0.01), c: "#FFF6DC", at: [x - 0.83 + 0.31 * i, 2.0 + 0.16 * j, -4.08] }, { g: BX(0.05, 0.07, 0.01), c: "#7A93B0", at: [x - 0.71 + 0.31 * i, 2.0 + 0.16 * j, -4.08] }); } o.push({ g: BX(0.04, 1.6, 0.05), c: "#FFFFFF", at: [x, 2.7, -4.07] }); }
  for (const x of [-1.2, 1.2]) { o.push({ g: CY(0.16, 0.34, 24, 0.2), c: "#D9775A", at: [x, 0.17, -3.8] }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.2 + 0.05 * (i % 3); o.push(stick([x, 0.3, -3.8], [x + Math.cos(a) * r, 1.0 + 0.1 * (i % 4), -3.8 + Math.sin(a) * r], 0.012, 0.012, "#5E8A4A"), { g: new THREE.SphereGeometry(1, 12, 10), c: i % 2 ? "#5FA04A" : "#7DB862", at: [x + Math.cos(a) * r * 1.3, 1.1 + 0.1 * (i % 4), -3.8 + Math.sin(a) * r], s: [0.13, 0.2, 0.05], rot: [0, a, -0.6 * Math.cos(a)] }); } }
  return o;
});
const Office: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.firstS + 0.1) / 0.45) * (1 - smooth((t - T.stay + 0.15) / 0.45)), learn = t > T.again - 0.15 && t < T.stay ? 1 : 0, stare = smooth((t - T.firstS - 0.3) / 0.4) * (1 - smooth((t - T.stay - 0.3) / 0.4)), pulse = (i: number) => 1 + 0.16 * bump(t, T.around + 0.09 * i, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0], h: 2.25, yaw: 0.12, pitch: 0.12 }, { at: T.so - 0.1, dur: 2.4, c: [0, 1.32, 0], h: 2.1, yaw: -0.05 }, { at: T.firstS, dur: 1.2, c: [0, 1.4, 0.05], h: 1.65, yaw: 0.04, pitch: 0.14 }, { at: T.around - 0.35, dur: 1.4, c: [0, 1.35, -1.2], h: 3.7, yaw: 0.1, pitch: 0.34 }, { at: T.thus - 0.2, dur: 1.2, c: [0, 1.32, -0.3], h: 2.5, yaw: -0.04, pitch: 0.2 }]);
  const wrongW = "D.NNR", n = learn ? Math.floor(Math.max(0, t - T.again) / 0.24) : 0, good = "HELLO", txt = learn ? wrongW.slice(0, Math.min(5, n)) : on > 0.3 ? "" : good.slice(0, t < T.firstS ? Math.min(5, Math.floor(Math.max(0, t - T.so) / 0.16)) : Math.min(5, Math.floor(Math.max(0, t - T.stay - 0.3) / 0.12)));
  const busy = 1 - (on > 0.02 && !learn ? 1 : 0), slow = learn, ty = (i: number) => 1.045 + 0.02 * Math.sin(t * (slow ? 6 : 19) + i * 2) * busy;
  const pose: ToyPose = { lean: 0.08, arms: slow ? [{ to: [-0.27, 1.02, 0.28], pole: [-1, -0.5, 0] }, { to: [0.04 + 0.05 * Math.sin(t * 2.6), 1.06 + 0.035 * Math.sin(t * 9), 0.36], pole: [1, -0.5, 0] }] : [{ to: [-0.13, ty(0), 0.34], pole: [-1, -0.5, 0] }, { to: [0.13, ty(1), 0.34], pole: [1, -0.5, 0] }], head: { pitch: slow ? 0.22 : 0.06, yaw: t > T.around && t < T.thus ? 0.35 * Math.sin((t - T.around) * 3) : 0 }, face: { smile: slow ? -0.7 : on > 0.3 ? 1 : 0.4, brow: slow ? 0.3 : 0.4, worry: slow ? 0.6 : 0, sweat: slow ? t * 0.9 : 0 } };
  const mate = (i: 0 | 1): ToyPose => { const s = i ? -1 : 1, y = 1.045 + 0.02 * Math.sin(t * 17 + i * 3) * (1 - stare); return { lean: 0.06, arms: [{ to: [-0.12, y, 0.34], pole: [-1, -0.5, 0] }, { to: [0.12, 2.09 - y, 0.34], pole: [1, -0.5, 0] }], head: { yaw: 0.75 * s * stare, pitch: 0.06 }, face: { smile: lerp(0.6, -0.2, stare), brow: 0.7 * stare } }; };
  const flat = (i: 0 | 1, p = "flat"): HandSpec => ({ i, dir: [i ? -0.1 : 0.1, -0.12, 1], up: [0, 1, 0], pose: p });
  return (
    <>
      <Set view={cam} at={[0, 1, -0.9]} area={3.6} floor={false} bg="#D3DEE8" light={2.5} ambient={0.88} shade={0.7} keyDir={[-2.6, 6, 5]}>
        <RBox at={[0, -0.05, 4.25]} size={[14, 0.1, 19.5]} mat={clay("#C5D0DB", { rough: 0.9 })} /><RBox at={[0, 2.5, -4.2]} size={[14, 6, 0.1]} mat={clay("#D3DEE8", { rough: 0.95 })} /><Built g={townGeo()} />{[-1.9, 0, 1.9].map((x) => [0.4, -1.2, -2.7].map((z) => <group key={`${x}${z}`} position={[x * (0.55 - 0.12 * z), 3.0, z]}><Seg a={[0, 0.1, 0]} b={[0, 1.5, 0]} r={0.008} mat={clay("#5A5472")} shadow={false} /><mesh material={clay("#F2A541", { rough: 0.4, coat: 0.4, side: THREE.DoubleSide })}><cylinderGeometry args={[0.05, 0.2, 0.16, 32, 1, true]} /></mesh><Ball at={[0, -0.05, 0]} r={0.055} mat={clay("#FFF6DC", { emissive: "#FFE2A0", glow: 1.3 })} shadow={false} /></group>))}<Beam at={[-3.2, 3.4, -2.2]} w={1.3} dx={1.9} len={3.4} k={0.22} />
        <Folk people={BACK.map(([x, z], i) => ({ x, z: z - 0.34, id: i + 3, yaw: Math.atan2(-x, 2.4 - z * 0.2) * 0.9 * stare }))} hop={(i) => 0.012 * Math.sin(t * 11 + i * 2)} />
        {BACK.map(([x, z], i) => <group key={i} position={[x, 0, z]}><Built g={deskGeo("#C2CEDC")} /><Built g={slabGeo(YEL)} at={[0, 0.98, 0.0]} rot={[0.12, 0, 0]} /><Sign at={[0, 0.68, 0.24]} flip={0} s={pulse(i)} /></group>)}
        {CREW.map((c, i) => <group key={i} position={[c.x, 0, 0]}><Built g={deskGeo("#C2CEDC")} /><Built g={slabGeo(YEL)} at={[0, 0.98, 0.04]} rot={[0.12, 0, 0]} /><Sign at={[0, 0.68, 0.24]} flip={0} s={pulse(i + 2)} /><People at={[0, 0, -0.42]} look={c.look} pose={mate(i as 0 | 1)} eyes={{ yaw: (i ? -0.35 : 0.35) * stare, pitch: -0.15 }} hands={[flat(0), flat(1)]} /></group>)}
        <Built g={deskGeo("#AFC0D3")} /><group position={[0, 0.98 + 0.34 * Math.sin(Math.PI * on), 0.04]} rotation={[0.12 + 0.5 * Math.sin(Math.PI * on), 0, 0]}><Built g={slabGeo(on > 0.5 ? TELE : YEL)} /></group><Sign at={[0, 0.68, 0.24]} flip={on} s={on > 0.02 && on < 0.98 ? 1.1 : pulse(4)} />
        <People at={[0, 0, -0.42]} look={HERO} pose={pose} eyes={{ pitch: slow ? -0.35 : -0.15, yaw: 0.15 * Math.sin(t * 1.3) }} hands={slow ? [flat(0), { i: 1, dir: [-0.05, -0.5, 1], up: [0, 1, 0.2], pose: "point" }] : [flat(0, busy ? wiggle(t, 10) : "open"), flat(1, busy ? wiggle(t + 0.06, 10) : "open")]} />
        <group position={[0, 2.08, -0.62]}><RBox at={[0, 0, -0.02]} size={[1.08, 0.42, 0.05]} r={0.02} mat={clay("#33304A")} /><RBox at={[0, 0, 0.0]} size={[1.0, 0.34, 0.04]} r={0.012} mat={clay("#FFFFFF", { rough: 0.6 })} />{txt.split("").map((c, i) => <Glyph key={i} c={c} at={[(i - 2) * 0.17, 0, 0.022]} s={0.24} col={learn ? MYTH : INK} />)}{(t * 2) % 1 < 0.5 && txt.length < 5 ? <RBox at={[(txt.length - 2) * 0.17 - 0.06, 0, 0.022]} size={[0.014, 0.22, 0.004]} r={0.001} mat={clay(INK)} shadow={false} /> : null}</group>
      </Set>
      <Tag x={540} y={236} on={pop(t, T.why - 0.1) * (1 - ramp(t, T.again - 0.25, 0.2))} size={58}>ինչո՞ւ չենք փոխում</Tag>
      <Tag x={540} y={236} on={pop(t, T.again - 0.05) * (1 - ramp(t, T.around - 0.25, 0.2))} size={54} bg="#FBD9E6">նորից սովորել տպել</Tag>
      <Tag x={540} y={236} on={pop(t, T.thus)} size={48} bg={YEL}>լավագույնը չէ, բայց մնում է</Tag>
    </>
  );
};

// ================================================================ armenian: the letter keys of Windows' Armenian Phonetic layout (kbdarmph)
const ARM: Record<string, string> = { Q: "Ք", W: "Ո", E: "Ե", R: "Ռ", T: "Տ", Y: "Ը", U: "Ւ", I: "Ի", O: "Օ", P: "Պ", A: "Ա", S: "Ս", D: "Դ", F: "Ֆ", G: "Գ", H: "Հ", J: "Յ", K: "Կ", L: "Լ", Z: "Զ", X: "Ղ", C: "Ց", V: "Վ", B: "Բ", N: "Ն", M: "Մ" };
// a vineyard down to the horizon, poplars, a village
const vineGeo = () => build("qw-vine", () => {
  const o: Part[] = [], S = new THREE.SphereGeometry(1, 10, 8);
  for (let r = 0; r < 13; r++) { const x0 = -7.8 + 1.3 * r; for (let i = 0; i < 16; i++) { const u = i / 15, z = lerp(-4.5, -26, Math.pow(u, 1.3)), k = 0.32 + 0.06 * random(`vi${r}${i}`); o.push({ g: S, c: ["#5F9A4A", "#76B058", "#6BA550"][(i + r) % 3], at: [x0 * (1 + 0.012 * -z) + 0.05 * random(`vj${r}${i}`), -0.36, z], s: [k * 0.9, k * 0.75, k * 1.7] }); } }
  for (let i = 0; i < 9; i++) { const x = -9 + 2.3 * i + random(`po${i}`); if (x > -1.6 && x < 4.2) continue; o.push({ g: S, c: i % 2 ? "#4F8A4A" : "#5E9A52", at: [x, 0.9, -28 - 2 * (i % 3)], s: [0.42, 1.6 + 0.4 * random(`pp${i}`), 0.42] }); }
  for (const [x, c] of [[-4.2, "#E6AE9E"], [-3.1, "#EBC9A8"], [4.6, "#DB9583"], [5.6, "#EBC9A8"]] as const) o.push({ g: BX(0.9, 0.7, 0.8), c, at: [x, -0.2, -27] }, { g: new THREE.ConeGeometry(0.74, 0.5, 4), c: "#B4604E", at: [x, 0.4, -27], rot: [0, Math.PI / 4, 0] });
  return o;
});
// a branch with apricots over the picture, swallows far away
const Orchard: React.FC<{ t: number }> = ({ t }) => {
  const sw = 0.03 * Math.sin(t * 1.1);
  return (
    <>
      <group position={[-1.35, 2.42, 0.5]} rotation={[0, 0, sw]}><Tube name="qw-apr" pts={[[0, 0.1, 0], [0.35, 0.02, 0], [0.75, -0.08, 0.02], [1.1, -0.28, 0]]} r={0.022} mat={clay("#7A5638")} />{Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = 0.12 + 1.0 * u, y = 0.06 - 0.33 * u * u; return <Ball key={i} at={[x, y + (i % 2 ? 0.07 : -0.07), 0.03 * (i % 3)]} r={[0.085, 0.045, 0.02]} rot={[0.3, 0, (i % 2 ? 0.9 : -0.8) + 2 * sw]} mat={clay(i % 3 ? "#6FA857" : "#8BC065", { rough: 0.7 })} />; })}{[[0.38, -0.12], [0.52, -0.16], [0.88, -0.26], [0.74, -0.2]].map(([x, y], i) => <group key={i} position={[x, y, 0.05]}><Ball at={[0, 0, 0]} r={0.062} mat={clay("#F5A23A", { rough: 0.45, coat: 0.2 })} /><Ball at={[0.02, 0.01, 0.045]} r={[0.025, 0.03, 0.018]} mat={clay("#EE7F4A", { rough: 0.5 })} shadow={false} /></group>)}</group>
      {[0, 1, 2].map((i) => { const x = -6 + (((t * 1.1 + i * 3.7) % 12) + 12) % 12, y = 5.2 + 0.5 * i + 0.2 * Math.sin(t * 1.5 + i), f = 0.35 * Math.sin(t * 9 + i * 2); return <group key={i} position={[x, y, -14]}>{[-1, 1].map((q) => <Seg key={q} a={[0, 0, 0]} b={[q * 0.24, 0.1 + 0.16 * f, 0]} r={0.025} r2={0.008} mat={clay("#3F4A6B")} shadow={false} />)}</group>; })}
    </>
  );
};
const Armenian: React.FC<ShotP> = ({ t, T }) => {
  const inn = smooth((t - T.arm.start) / 0.9), turn = (c: string) => clamp01((t - T.lettersA + 0.75 - 0.055 * (MODERN[c][0] + 4.5) - 0.08 * MODERN[c][1]) / 0.42), hot = (c: string) => (c === "A" && t > T.a - 0.08) || (c === "S" && t > T.s - 0.08), pp = (c: string) => (c === "A" ? pop(t, T.a - 0.08) : c === "S" ? pop(t, T.s - 0.08) : 0);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.28, 0.1], h: 2.05, yaw: 0.12, pitch: 0.12 }, { at: T.arm.start, dur: 3, c: [0, 1.22, 0.15], h: 1.8, yaw: -0.05, pitch: 0.18 }, { at: T.lettersA - 0.6, dur: 1.6, c: [0, 1.07, 0.3], h: 1.6, yaw: 0.02, pitch: 0.24 }, { at: T.a - 0.5, dur: 1.0, c: [-0.22, 1.02, 0.35], h: 1.18, yaw: 0.0 }]);
  const pose: ToyPose = { arms: [{ to: [-0.33, lerp(1.4, 1.02, inn), 0.32], pole: [-1, -0.4, 0] }, { to: [0.33, lerp(1.4, 1.02, inn), 0.32], pole: [1, -0.4, 0] }], head: { pitch: 0.14, roll: 0.05 * Math.sin(t * 1.8) }, face: { smile: 1, brow: 0.6 } };
  return (
    <>
      <Set view={cam} at={[0, 0.9, 0.2]} area={2} floor={false} bg="#CFE6F4" light={2.5} ambient={0.9} shade={0.7} keyDir={[-2.8, 5.6, 5]}>
        <Sky c={["#F2F6F2", "#CFE8F5", "#8EC5E6"]} /><Ararat at={[0.4, -3.4, -92]} s={0.31} /><mesh position={[0, -0.6, -22]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#A9C98A", { rough: 1 })}><planeGeometry args={[140, 40]} /></mesh><Built g={vineGeo()} />
        {[-3.4, -2.1, 2.3, 3.6, -5, 5.2].map((x, i) => <group key={x} position={[x, -0.5, -5 - (i % 3)]}><Seg a={[0, 0, 0]} b={[0, 0.9, 0]} r={0.09} mat={clay("#8A5F3F")} /><Ball at={[0, 1.35, 0]} r={[0.62, 0.72, 0.6]} mat={clay(i % 2 ? "#6FA857" : "#86BC64", { rough: 0.9 })} /></group>)}
        <Orchard t={t} /><Bench w={2.9} d={1.3} at={[0, 0, 0.35]} /><Cup at={[0.98, TOP, 0.12]} t={t} c="#FFFFFF" s={0.8} /><Lathe at={[0.84, TOP, -0.12]} name="qw-jezve" pts={[[0, 0], [0.07, 0], [0.085, 0.04], [0.06, 0.1], [0.07, 0.14], [0.062, 0.14], [0.05, 0.1], [0, 0.09]]} mat={metal("#C98A3A", { rough: 0.3 })} /><Seg a={[0.77, TOP + 0.11, -0.1]} b={[0.56, TOP + 0.19, 0.0]} r={0.012} mat={clay("#6B4529")} />{[[-0.98, 0.1], [-0.84, -0.02], [-1.06, -0.1]].map(([x, z], i) => <group key={i} position={[x, TOP + 0.07, z]}><Ball at={[0, 0, 0]} r={0.075} mat={gloss(i === 1 ? "#F2A02E" : "#C9303F")} />{i === 1 ? null : <mesh position={[0, 0.08, 0]} material={gloss("#A8283A")}><coneGeometry args={[0.022, 0.035, 6, 1, true]} /></mesh>}</group>)}<People at={[0, 0, -0.52]} look={HERO} pose={pose} eyes={{ pitch: -0.42, yaw: 0.2 * Math.sin(t * 1.4) }} hands={[{ i: 0, dir: [0.2, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.2, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} />
        <Board at={[lerp(-2.6, 0, inn), TOP + 0.21, 0.46]} rot={[-0.92, 0, 0]} p={0.16} pos={(c) => ({ x: MODERN[c][0], r: MODERN[c][1], up: 0.5 * pp(c) + 0.7 * Math.sin(Math.PI * turn(c)) })} fill={(c) => (hot(c) ? YEL : CREAM)} face={(c) => { const k = turn(c); return k < 0.5 ? { c, sx: Math.cos(Math.PI * k) } : { c: ARM[c], small: c, sx: -Math.cos(Math.PI * k) }; }} />
      </Set>
      <Tag x={540} y={236} on={pop(t, T.armW - 0.1)} size={42}>հայերեն հնչյունային դասավորություն</Tag>
    </>
  );
};

// ================================================================ takeaway: the neat story comes in a gift box
const Gift: React.FC<ShotP> = ({ t, T }) => {
  const hit = T.wrong + 0.12, o = smooth((t - hit) / 0.4), fall = clamp01((t - hit) / 0.8), paperC = "#F7BCD2", bow = "#FFFFFF", W0 = 1.1, H0 = 0.62, D0 = 0.62;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 1.75, yaw: -0.3, pitch: 0.16 }, { at: T.take.start, dur: 3.4, c: [0, 1.12, 0], h: 1.55, yaw: 0.12, pitch: 0.18 }]);
  const wall = (at: V3, size: V3, ax: "x" | "z", s: number) => <group position={at} rotation={ax === "x" ? [s * 1.5 * o, 0, 0] : [0, 0, -s * 1.5 * o]}><RBox at={[0, H0 / 2, 0]} size={size} r={0.012} mat={clay(paperC, { rough: 0.6 })} />{ax === "x" && s > 0 ? <><RBox at={[0, H0 * 0.44, size[2] / 2 + 0.004]} size={[0.94, 0.4, 0.012]} r={0.004} mat={clay("#FFFDF7", { rough: 0.9 })} /><mesh position={[0, H0 * 0.44, size[2] / 2 + 0.0115]} scale={[0.92, 0.38, 1]} geometry={plane()} material={canvasMat("qw-gift", 920, 380, (g) => { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 128px NotoArm"; g.fillText("«որ", 460, 110, 860); g.fillText("դանդաղեցնեն»", 460, 262, 860); })} /></> : null}</group>;
  return (
    <>
      <Shop view={cam} at={[0, 1, 0]} area={1.8}><Loft tools={false} win={-1.0} print={0.85} /><Bench w={2.7} /><Soft color="#FFF9EE" pts={Array.from({ length: 14 }, (_, i) => { const u = clamp01((t - hit) / 0.9), a = i * 2.4, r = 0.3 + 0.6 * Math.sqrt(u); return { p: [Math.cos(a) * r, TOP + 0.1 + 0.3 * Math.abs(Math.sin(a)) * r, 0.35] as V3, r: 0.1 + 0.2 * u, a: u <= 0 ? 0 : 0.8 * (1 - u) }; })} />
        <group position={[0, TOP, 0]} rotation={[0, 0.02 * Math.sin(t * 3), 0]}>
          {wall([0, 0.01, D0 / 2], [W0, H0, 0.03], "x", 1)}{wall([0, 0.01, -D0 / 2], [W0, H0, 0.03], "x", -1)}{wall([W0 / 2, 0.01, 0], [0.03, H0, D0], "z", 1)}{wall([-W0 / 2, 0.01, 0], [0.03, H0, D0], "z", -1)}
          <group position={[1.5 * o, H0 + 0.03 + 1.6 * fall - 2.2 * fall * fall, 0.4 * o]} rotation={[0, 0, -2.6 * o]}><RBox at={[0, 0, 0]} size={[W0 + 0.08, 0.1, D0 + 0.08]} r={0.02} mat={clay("#F29DBE", { rough: 0.6 })} /><RBox at={[0, 0.002, 0]} size={[0.13, 0.106, D0 + 0.086]} r={0.01} mat={clay(bow)} /><RBox at={[0, 0.002, 0]} size={[W0 + 0.086, 0.106, 0.13]} r={0.01} mat={clay(bow)} />
            {[-1, 1].map((q) => <group key={q} position={[q * 0.13, 0.13, 0]} rotation={[0, 0, q * 0.45]}><mesh material={clay(bow, { rough: 0.6 })} castShadow scale={[1.3, 0.85, 1]}><torusGeometry args={[0.09, 0.034, 14, 32]} /></mesh></group>)}<Ball at={[0, 0.09, 0]} r={[0.06, 0.05, 0.055]} mat={clay("#F4EFF4")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.03, 0.08, 0.02]} b={[q * 0.2, 0.06, 0.16]} r={0.026} r2={0.036} mat={clay(bow)} />)}</group>
          {o > 0.05 ? <Snail at={[0.05 + 0.1 * Math.max(0, t - hit - 0.6), 0.03, 0.05]} t={t} s={1.5} right /> : null}
        </group></Shop>
      <Stamp x={540} y={300} on={ramp(t, T.wrong - 0.08, 0.2)} color={MYTH} size={92} rot={-8}>սխալ</Stamp>
    </>
  );
};
const Line: React.FC<ShotP> = ({ t, T }) => {
  const h0 = T.everyT + 0.15, cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0], h: 2.7, yaw: 0.1, pitch: 0.1 }, { at: T.realT, dur: 5, c: [0, 1.34, 0], h: 2.75, yaw: -0.06, pitch: 0.12 }]);
  return <Family t={t} hand={[h0, h0 + 0.75, h0 + 1.5]} view={cam} dur={0.6} hop={(i) => bump(t, T.end - 0.75 + 0.1 * i, 0.5)} />;
};

// the title on a dark wall: its first line white
const NTitle: React.FC<{ text: string; on: number }> = ({ text, on }) => on <= 0.01 ? null : <div style={{ position: "absolute", left: 60, width: 960, top: 158, textAlign: "center", opacity: clamp01(on * 1.6) }}>{text.split("|").map((l, i) => <div key={i} style={{ marginTop: i ? 6 : 0 }}><span style={{ fontFamily: FONT, fontSize: i ? 80 : 118, letterSpacing: i ? 0 : 6, fontWeight: 900, lineHeight: 1.18, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i ? INK : "#FFFFFF", textShadow: i ? "none" : "0 4px 22px #0B1030, 0 0 6px #0B1030", background: i ? "#FFD43B" : "transparent" }}>{l}</span></div>)}</div>;
const HOOK = "QWERTY|«որ դանդաղեցնեն»", CLOSE = "Ամեն նոր մեքենա ժառանգեց|նախորդի ստեղնաշարը";
const Scene: React.FC<{ S: Timeline }> = withFont(({ S }: { S: Timeline }) => {
  const t = useT(), T = times(S), end = T.end + 0.5;
  const plan: [number, React.FC<ShotP>][] = [[-1, Slow], [T.keys - 0.06, Front], [T.typist - 0.15, Slow], [T.myth0 - 0.12, Front], [T.sholes.start - 0.08, Workshop], [T.board - 0.1, Changes], [T.first - 0.15, First], [T.jam.start - 0.08, Basket], [T.maybe - 0.15, Argue], [T.tele.start - 0.05, Reveal], [T.early - 0.12, Operator], [T.msgs - 0.15, Text], [T.board2 - 0.12, Needs], [T.eg - 0.12, SameDots],
    [T.rem.start - 0.1, Factory], [T.then - 0.12, Almost], [T.std.start - 0.02, Makers], [T.next - 0.1, Heirs], [T.inh - 0.12, Same], [T.stuck.start - 0.05, Columns], [T.fingers - 0.2, Rest], [T.so - 0.1, Office], [T.arm.start - 0.02, Armenian], [T.take.start - 0.08, Gift], [T.realT - 0.12, Line], [end + 0.25, Slow]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.13))), i = plan.filter(([c]) => t >= c).length - 1, Sh = plan[i][1];
  return (
    <>
      <Sh t={i === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.myth ? <NTitle text={HOOK} on={1 - ramp(t, T.myth - 0.2, 0.2)} /> : null}
      {t > T.realT ? <Title text={CLOSE} on={ramp(t, T.realT + 0.5, 0.4) * (1 - ramp(t, end, 0.25))} size={74} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
});
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.myth, name: "thud" }, { t: T.much - 0.1, name: "swish" }, { t: T.changed, name: "click" }, { t: T.letters + 1.9, name: "ding" }, { t: T.used + 0.2, name: "thud" }, { t: T.maybe, name: "pop" }, { t: T.showed - 0.1, name: "whoosh" }, { t: T.put + 0.55, name: "chime" }, { t: T.stdW, name: "ding" },
    { t: T.tty + 0.35, name: "pluck1" }, { t: T.pc + 0.35, name: "pluck2" }, { t: T.phone + 0.7, name: "pluck3" }, { t: T.dvorak, name: "swish" }, { t: T.middle + 0.7, name: "chime" }, { t: T.firstS, name: "pop" }, { t: T.stay, name: "thud" }, { t: T.a, name: "pluck1" }, { t: T.s, name: "pluck2" }, { t: T.wrong, name: "thud" },
  ];
};
export const QWERTY: StudioDef = { id: "Qwerty3D", short: "qwerty", raw: RAW, Scene, cues, ownTitle: ["hook", "sholes", "jam", "telegraph", "remington", "standard", "stuck", "armenian", "takeaway"] };
