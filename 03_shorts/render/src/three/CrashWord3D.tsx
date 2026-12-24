// mem_crash_word: one word in the question changes what people say they saw of a car crash (03_shorts/mem_crash_word: script, FACTS.md; Loftus & Palmer 1974). 3D studio.
// The memory of the crash is a little model of the street under a glass dome, kept in a workshop inside the head; words are yellow plates that arrive through the ear.
//   hook        two cars meet at a crossing, a passer-by sees it; a policeman asks YOU: how fast, when they "smashed"?
//   word        the street was a film in a dark classroom; Loftus at the projector; a question machine: only the verb in the window turns, the film stays the same
//   speed       the average answers as columns with the nine people of each group on top: 51 and 66; two strips of film, equal; four staged crashes: real speeds differ, guesses do not
//   only_number a wall with one picture from 1974 and one from 2021 (no difference); in the head: does only the number flip, while the model stays under its dome?
//   glass       150 people; a school cut open, fifty on each floor; a week; "did you see broken glass?"; there was none; 6, 7 and 16 of 50 step forward
//   two_sources the workshop: the eyes are its windows, the ear is its letter pipe; both get built into one model
//   court       "in which part of the cheese shop": the question hangs a man into an empty shop, the witness remembers him beside the gorgonzola
//   known       a memory as evidence in a bag; no leading questions; still it can be wrong by itself (a car of another colour)
//   long_pointer a man who meets his doctor for the first time, again; the star in the mirror;  takeaway: the model comes apart and is put together again, with the word in it
// Colours: teal = what was really there (the film, true speeds), yellow = the word of the question, pink = what the word adds, lavender = people's answers.
// Nothing in the crash tells a speed (no skid marks, no numbers) and nothing breaks: lamps and windows stay whole. `crash(tau)` is the one crash of the whole Short.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, INKY, Key, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, Tube, W, clay, fade, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft } from "./parts/air";
import type { Puffy } from "./parts/air";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, HAIRS, SHIRTS, SKINS } from "./parts/folk";
import { ARCH, BX, Built, CY, SP, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Page, Words, canvasMat, withFont } from "./parts/paint";
import { Chair, CoatFront, CoatSkirt, Table } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Ararat, Sky } from "./parts/winter";
import RAW from "../data/mem_crash_word.json";

const YEL = "#FFD02E", PINK = "#F0487F", SEEN = "#1E9C8C", SAID = "#A892DB";
const RED = "#E4573D", BLUE = "#3E86C8", GREEN = "#6FAE4B";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const frac = (x: number) => ((x % 1) + 1) % 1;
const r10 = (k: number) => Math.round(k * 10) / 10;
const out3 = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
// falls from `h` above and bounces once
const drop = (t: number, a: number, h: number, d = 0.32) => { const u = (t - a) / d; return u < 0 ? h : u < 1 ? h * (1 - u * u) : u < 1.7 ? 0.09 * h * Math.sin((Math.PI * (u - 1)) / 0.7) : 0; };
const talk = (t: number, a: number, b: number) => (t > a && t < b ? 0.12 + 0.4 * Math.abs(Math.sin(t * 9.5)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);

const times = (S: Timeline) => ({
  ask: S.at("hook", "Ի՞նչ"), smash: S.at("hook", "ջախջախվեցին"), hookEnd: S.beat("hook").end,
  word: S.beat("word"), one: S.at("word", "այդ"), theWord: S.at("word", "բառը"), chg: S.at("word", "փոխեց"), avg: S.at("word", "միջին"), loft: S.at("word", "Հոգեբան"), name: S.at("word", "Էլիզաբեթ"), studs: S.at("word", "ուսանողներին"), films: S.at("word", "տեսագրություններ"), sameQ: S.at("word", "նույն"), q: S.at("word", "հարցը"), only: S.at("word", "Փոխվում"), verb: S.at("word", "բայը"), arm: S.at("word", "հայերեն"),
  v: [S.at("word", "հպվեցին"), S.at("word", "խփվեցին"), S.at("word", "բախվեցին"), S.at("word", "ջախջախվեցին")],
  speed: S.beat("speed"), said: S.at("speed", "միջինում"), n51: S.at("speed", "51"), sm2: S.at("speed", "ջախջախվեցին"), n66: S.at("speed", "66"), same: S.at("speed", "Տեսագրությունները"), eq: S.at("speed", "նույնն", 0), four: S.at("speed", "Իսկ"), staged: S.at("speed", "բեմադրված"), whose: S.at("speed", "որոնց"), real: S.at("speed", "իսկական"), diff: S.at("speed", "տարբեր"), guess: S.at("speed", "միջին", 1), almost: S.at("speed", "գրեթե"),
  num: S.beat("only_number"), one1: S.at("only_number", "մեկ"), y21: S.at("only_number", "2021"), rep: S.at("only_number", "կրկնություն"), none: S.at("only_number", "չգտավ"), maybe: S.at("only_number", "Եվ"), wd: S.at("only_number", "բառը"), flip: S.at("only_number", "փոխում"), numQ: S.at("only_number", "թի՞վը"), not: S.at("only_number", "ոչ"), mem: S.at("only_number", "հիշողությունը"), she: S.at("only_number", "Լոֆթուսը"),
  glass: S.beat("glass"), watch: S.at("glass", "դիտեց"), crashW: S.at("glass", "վթար"), g1: S.at("glass", "50-ին", 0), hit: S.at("glass", "խփվեցին", 0), g2: S.at("glass", "50-ին", 1), sm3: S.at("glass", "ջախջախվեցին", 0), g3: S.at("glass", "50-ին", 2), silent: S.at("glass", "չհարցրին"), week: S.at("glass", "Մեկ", 0), all: S.at("glass", "բոլորին"), broken: S.at("glass", "կոտրված"), saw: S.at("glass", "տեսե՞լ"), noGlass: S.at("glass", "Ապակի"), yes: S.at("glass", "Այո"), n6: S.at("glass", "6-ը"), hit2: S.at("glass", "խփվեցին", 1), n7: S.at("glass", "7-ը"), sm4: S.at("glass", "ջախջախվեցին", 1), n16: S.at("glass", "16-ը"), after: S.at("glass", "Մեկ", 1), rem: S.at("glass", "հիշողներն"), more: S.at("glass", "շատ"),
  two: S.beat("two_sources"), hyp: S.at("two_sources", "վարկածով"), src: S.at("two_sources", "երկու"), seen: S.at("two_sources", "այն", 0), sees: S.at("two_sources", "տեսել"), heard: S.at("two_sources", "այն", 1), hears: S.at("two_sources", "լսել"), time: S.at("two_sources", "Ժամանակի"), fuse: S.at("two_sources", "ձուլվել"), hard: S.at("two_sources", "դժվար"), which: S.at("two_sources", "որը"),
  court: S.beat("court"), gavel: S.at("court", "դատարանում"), book: S.at("court", "Դին"), cheese: S.at("court", "Պանրի"), part: S.at("court", "ո՞ր"), defd: S.at("court", "ամբաստանյալը"), claims: S.at("court", "հարցն"), puts: S.at("court", "պնդում"), there: S.at("court", "այնտեղ"), wit: S.at("court", "վկան"), sincere: S.at("court", "անկեղծորեն"), recall: S.at("court", "հիշել"), gorg: S.at("court", "գորգոնզոլայի"),
  known: S.beat("known"), notSo: S.at("known", "նշանակում"), believe: S.at("known", "հավատալ"), some: S.at("known", "Որոշ"), wmem: S.at("known", "հիշողությունը"), scene: S.at("known", "հանցանքի"), evid: S.at("known", "ապացույցի"), worth: S.at("known", "արժեքավոր"), right: S.at("known", "ճիշտ"), coll: S.at("known", "հավաքել"), dont: S.at("known", "չեն"), dirty: S.at("known", "աղտոտել"), lead: S.at("known", "հուշող"), but: S.at("known", "Բայց"), wrong: S.at("known", "սխալվել"),
  point: S.beat("long_pointer"), man: S.at("long_pointer", "մարդ"), op: S.at("long_pointer", "վիրահատությունից"), lost: S.at("long_pointer", "կորցրեց"), newE: S.at("long_pointer", "իրադարձություններ"), yet: S.at("long_pointer", "բայց"), day: S.at("long_pointer", "օրեցօր"), mirror: S.at("long_pointer", "հայելու"), star: S.at("long_pointer", "աստղ"), see: S.at("long_pointer", "տե՛ս"), long: S.at("long_pointer", "երկար"),
  take: S.beat("takeaway"), tape: S.at("takeaway", "տեսագրություն"), isnt: S.at("takeaway", "չէ"), recallV: S.at("takeaway", "Վերհիշելիս"), again: S.at("takeaway", "նորից"), built: S.at("takeaway", "հավաքվել"), qw: S.at("takeaway", "հարցի"), bw: S.at("takeaway", "բառն"), chg2: S.at("takeaway", "փոխել"), tell: S.at("takeaway", "պատմում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people with big eyes and real hands
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose; temp?: number };
type ManP = { at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Man: React.FC<ManP> = ({ look = HERO, pose, eyes, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return <EyePerson look={look} pose={pose} eyes={eyes} {...p}>{hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} temp={h.temp} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}{children}</EyePerson>;
};
const REST = (s: 1 | -1, sw = 0): NonNullable<ToyPose["arms"]>[0] => ({ swing: sw, out: 0.14, bend: 0.3 + 0.02 * s });
const QMARK: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number; roll?: number }> = ({ at, s, c = PINK, yaw = 0, roll = 0 }) => { const m = gloss(c, { emissive: c, glow: 0.25 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, roll]}><Tube name="cw-q" pts={QMARK} r={0.09} mat={m} /><Ball at={QMARK[0]} r={0.09} mat={m} /><Ball at={QMARK[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };
// a word of the question: a yellow plate, 0.34 high, its middle at the origin
const plateW = (s: string) => 0.24 + 0.168 * s.length;
const Plate: React.FC<{ w: string; at?: V3; rot?: V3; s?: number; c?: string; ink?: string; glow?: number }> = ({ w, at = [0, 0, 0], rot, s = 1, c = YEL, ink = "#2E2933", glow = 0.12 }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[r10(plateW(w) * 10) / 10, 0.34, 0.09]} r={0.045} mat={gloss(c, { emissive: c, glow: r10(glow) })} /><Words at={[0, 0, 0.048]} h={0.33} color={ink}>{w}</Words></group>
);
const X3: React.FC<{ at: V3; s: number; c?: string; rot?: V3 }> = ({ at, s, c = "#D7263D", rot }) => s <= 0.02 ? null : <group position={at} scale={s} rotation={rot}><Seg a={[-0.3, -0.3, 0]} b={[0.3, 0.3, 0]} r={0.075} mat={gloss(c)} /><Seg a={[-0.3, 0.3, 0]} b={[0.3, -0.3, 0]} r={0.075} mat={gloss(c)} /></group>;

// ================================================================ the crash: one function of its own time (0 = the film starts, the cars meet at HIT)
const HIT = 0.75, V = 3.1;
const crash = (tau: number) => {
  const u = tau - HIT, e = u < 0 ? 0 : 1 - Math.exp(-6.5 * u), nod = u < 0 ? 0 : Math.exp(-5 * u) * Math.sin(15 * u);
  return {
    a: { x: -3.0 + (u < 0 ? V * u : 0.27 * e), z: 1.0, yaw: 0.05 * e, nod: -0.075 * nod },
    b: { x: -0.98 + 0.36 * e, z: 0.42 + (u < 0 ? V * u : 0.16 * e), yaw: -Math.PI / 2 + 0.3 * e, nod: -0.05 * nod },
    u, hop: u > 0 && u < 0.4 ? Math.sin((Math.PI * u) / 0.4) : 0,
  };
};
const curve2 = (pts: [number, number][], n = 90) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal").getPoints(n).map((q) => new THREE.Vector2(q.x, q.y));
const slab = (key: string, pts: [number, number][], depth: number, bevel: number) => once(`cw-slab|${key}`, () => new THREE.ExtrudeGeometry(new THREE.Shape(curve2(pts)), { depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 1 }).translate(0, 0, -depth / 2 + bevel));
const BODY: [number, number][] = [[-1.26, 0.3], [-1.35, 0.5], [-1.33, 0.74], [-1.18, 0.86], [-0.6, 0.9], [0.4, 0.9], [0.95, 0.85], [1.27, 0.74], [1.36, 0.55], [1.3, 0.32], [0.6, 0.27], [-0.6, 0.27]];
const CABIN: [number, number][] = [[-1.0, 0.86], [-0.93, 1.05], [-0.76, 1.3], [-0.6, 1.36], [0.15, 1.36], [0.32, 1.3], [0.56, 1.05], [0.68, 0.86], [0, 0.8]];
const carGeo = (c: string) => build(`cw-car${c}`, (): Part[] => [
  { g: slab("body", BODY, 1.36, 0.13), c }, { g: BX(0.98, 0.11, 1.02, 0.05), c, at: [-0.23, 1.355, 0] },
  ...[-1, 1].flatMap((s): Part[] => [
    stick([0.66, 0.86, s * 0.52], [0.28, 1.33, s * 0.47], 0.045, 0.04, c), stick([-0.99, 0.86, s * 0.52], [-0.72, 1.33, s * 0.47], 0.06, 0.05, c), stick([-0.2, 0.86, s * 0.545], [-0.2, 1.33, s * 0.495], 0.035, 0.035, c),
    { g: CY(0.15, 0.09, 24), c: "#D9DEE5", at: [1.29, 0.62, s * 0.44], rot: [0, 0, Math.PI / 2] }, { g: BX(0.05, 0.13, 0.22, 0.02), c: "#C8323C", at: [-1.335, 0.66, s * 0.46] }, { g: BX(0.14, 0.035, 0.03, 0.01), c: "#D9DEE5", at: [-0.42, 0.78, s * 0.685] },
    { g: BX(0.1, 0.1, 0.13, 0.04), c, at: [0.5, 0.98, s * 0.66] }, { g: BX(0.012, 0.42, 0.01), c: hexMix(c, "#2B2530", 0.4), at: [-0.2, 0.62, s * 0.682] },
    ...[-0.82, 0.82].flatMap((x): Part[] => [{ g: CY(0.35, 0.1, 26), c: hexMix(c, "#2B2530", 0.6), at: [x, 0.34, s * 0.635], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.3, 0.24, 26), c: "#2F2C36", at: [x, 0.3, s * 0.6], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.17, 0.27, 20), c: "#E4E8ED", at: [x, 0.3, s * 0.6], rot: [Math.PI / 2, 0, 0] }, { g: SP(1), c: "#AAB3BE", at: [x, 0.3, s * 0.735], s: [0.06, 0.06, 0.02] }])]),
  { g: BX(0.13, 0.13, 1.3, 0.055), c: "#D9DEE5", at: [1.35, 0.4, 0] }, { g: BX(0.13, 0.13, 1.3, 0.055), c: "#D9DEE5", at: [-1.36, 0.4, 0] }, { g: BX(0.04, 0.13, 0.42, 0.015), c: "#3E4350", at: [1.35, 0.62, 0] }, { g: BX(0.02, 0.11, 0.38, 0.008), c: "#FFFFFF", at: [1.425, 0.4, 0] },
]);
// lamps and windows are pieces of their own: whole and shining, before the crash and after it
const glassGeo = () => build("cw-glass", (): Part[] => [{ g: slab("cabin", CABIN, 1.0, 0.07), c: "#A9D6EA" }]);
const lampGeo = () => build("cw-lamps", (): Part[] => [-1, 1].map((s) => ({ g: SP(1), c: "#FFF6D8", at: [1.325, 0.62, s * 0.44] as V3, s: [0.065, 0.125, 0.125] as V3 })));
const gleamGeo = () => build("cw-gleam", (): Part[] => [stick([0.585, 1.02, 0.05], [0.4, 1.27, 0.23], 0.02, 0.02, "#FFFFFF"), stick([0.6, 1.0, -0.08], [0.5, 1.13, 0.02], 0.014, 0.014, "#FFFFFF"), ...[-1, 1].map((s) => stick([0.22, 1.0, s * 0.5], [0.05, 1.22, s * 0.492], 0.014, 0.014, "#FFFFFF"))]);
const Auto: React.FC<{ c: string; shine?: number }> = ({ c, shine = 0 }) => <><Built g={carGeo(c)} mat={painted(0.32, { env: 0.75, coat: 0.6 })} /><Built g={glassGeo()} mat={painted(0.08, { env: 1.5, coat: 1 })} /><Built g={lampGeo()} mat={painted(0.1, { env: 1.2, coat: 1, emissive: "#FFE9A8", glow: 0.25 + r10(shine) })} shadow={false} /><Built g={gleamGeo()} mat={painted(0.3, { emissive: "#FFFFFF", glow: 0.5 + r10(shine) })} shadow={false} /></>;
const Cars: React.FC<{ tau: number; colB?: string; colA?: string; shine?: number; lift?: [V3, V3]; dust?: boolean }> = ({ tau, colA = BLUE, colB = RED, shine, lift, dust = true }) => {
  const k = crash(tau), pts: Puffy[] = [];
  if (dust && k.u > 0 && k.u < 0.75) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = k.u / 0.75, d = 0.25 + 0.8 * out3(q); pts.push({ p: [-1.3 + Math.cos(a) * d, 0.2 + 0.3 * q + 0.1 * (i % 3), 1.0 + Math.sin(a) * d], r: 0.16 + 0.34 * q, a: 0.5 * (1 - q) }); }
  const one = (c: typeof k.a, col: string, i: 0 | 1) => <group position={[c.x + (lift?.[i][0] ?? 0), (lift?.[i][1] ?? 0), c.z + (lift?.[i][2] ?? 0)]} rotation={[0, c.yaw, c.nod, "YXZ"]}><Auto c={col} shine={shine} /></group>;
  return <>{one(k.a, colA, 0)}{one(k.b, colB, 1)}{pts.length ? <Soft pts={pts} color="#FFF6EA" /> : null}</>;
};

// ================================================================ the crossing: roads along x and z, a cheese shop at the far corner; whole (`full`) or as a model on a square board
const RD = 2.1, EDGE = 6.2;
const groundGeo = (full: boolean) => build(`cw-ground${full}`, () => {
  const E = full ? 34 : EDGE, b = E - RD, m = RD + b / 2, p: Part[] = [{ g: BX(2 * E, 0.2, 2 * E), c: "#77738A", at: [0, -0.1, 0] }];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    p.push({ g: BX(b, 0.24, b, 0.05), c: "#F1E7DE", at: [sx * m, 0, sz * m] }, { g: BX(b - 0.24, 0.26, b - 0.24, 0.04), c: "#D9C2B4", at: [sx * (m + 0.12), 0.005, sz * (m + 0.12)] });
    if (sx < 0 && sz > 0) p.push({ g: BX(b - 1.1, 0.28, b - 1.1, 0.06), c: "#9CC46A", at: [sx * (m + 0.55), 0.02, sz * (m + 0.55)] });
  }
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let i = 0; i < 5; i++) p.push({ g: dx ? BX(0.75, 0.02, 0.24) : BX(0.24, 0.02, 0.75), c: "#F7F2EA", at: [dx * 2.75 + (dx ? 0 : (i - 2) * 0.78), 0.004, dz * 2.75 + (dz ? 0 : (i - 2) * 0.78)] });
    for (let i = 0; i < (full ? 12 : 1); i++) p.push({ g: dx ? BX(1.0, 0.02, 0.12) : BX(0.12, 0.02, 1.0), c: "#F7F2EA", at: [dx * (4.5 + i * 2.2), 0.004, dz * (4.5 + i * 2.2)] });
  }
  return p;
});
const FLH = 2.1, BASE = 0.32;
type HouseO = { shop?: boolean; roof?: string };
// a house of tuff; its near corner (large x, large z) at x1, z1; windows on the two sides one sees
const house = (id: string, x1: number, z1: number, w: number, d: number, floors: number, col: string, o: HouseO = {}): Part[] => {
  const Hh = BASE + floors * FLH + 0.2, trim = "#FBEEE2", p: Part[] = [];
  p.push({ g: BX(w, Hh, d, 0.06), c: col, at: [x1 - w / 2, Hh / 2, z1 - d / 2] }, { g: BX(w + 0.08, BASE, d + 0.08), c: "#93807D", at: [x1 - w / 2, BASE / 2 + 0.05, z1 - d / 2] }, { g: BX(w + 0.34, 0.2, d + 0.34, 0.06), c: trim, at: [x1 - w / 2, Hh, z1 - d / 2] }, { g: BX(w - 0.5, 0.36, d - 0.5, 0.05), c: o.roof ?? "#B4604E", at: [x1 - w / 2, Hh + 0.2, z1 - d / 2] });
  const put = (f: 0 | 1, u: number, y: number, W0: number, H0: number, t: number, c: string, out: number, r = 0.015) => p.push(f === 0 ? { g: BX(W0, H0, t, r), c, at: [x1 - u, y, z1 + out] } : { g: BX(t, H0, W0, r), c, at: [x1 + out, y, z1 - u] });
  for (const f of [0, 1] as const) {
    const L = f === 0 ? w : d, n = Math.max(1, Math.round(L / 1.55));
    for (let i = 0; i < 16; i++) put(f, 0.4 + (L - 0.8) * random(`${id}x${f}${i}`), BASE + 0.3 + Math.floor(random(`${id}y${f}${i}`) * ((Hh - BASE - 0.7) / 0.28)) * 0.28, 0.5, 0.26, 0.03, hexMix(col, i % 2 ? "#C77F72" : "#F6D3C4", 0.3 + 0.3 * random(`${id}c${i}`)), 0.004, 0);
    for (let q = 1; q < floors; q++) put(f, L / 2, BASE + q * FLH + 0.02, L + 0.08, 0.1, 0.12, trim, 0.02);
    for (let q = o.shop ? 1 : 0; q < floors; q++) for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * L) / n, y = BASE + q * FLH + 1.12;
      put(f, u, y + 0.03, 1.0, 1.2, 0.1, trim, 0.03); put(f, u, y, 0.8, 1.0, 0.06, "#A8CDE0", 0.065); put(f, u, y, 0.05, 1.0, 0.05, "#FFFFFF", 0.1); put(f, u, y + 0.18, 0.8, 0.05, 0.05, "#FFFFFF", 0.1); put(f, u, y - 0.6, 1.14, 0.09, 0.22, trim, 0.09);
    }
    if (o.shop) {
      put(f, L / 2 + (f ? 0.0 : 0.38), 1.2, f ? L - 0.7 : L - 1.5, 1.35, 0.1, "#7A4B34", 0.03); put(f, L / 2 + (f ? 0 : 0.38), 1.2, f ? L - 0.9 : L - 1.7, 1.15, 0.06, "#BFE0EA", 0.07);
      if (!f) { put(0, 0.62, 1.05, 0.86, 1.75, 0.1, "#7A4B34", 0.03); put(0, 0.62, 1.2, 0.6, 1.2, 0.06, "#BFE0EA", 0.07); }
      const m = 2 * Math.round(L / 0.62), s = (L + 0.1) / m;
      for (let i = 0; i < m; i++) p.push(f === 0 ? { g: BX(s, 0.05, 0.85), c: i % 2 ? "#FFFFFF" : "#5C9A6B", at: [x1 + 0.05 - (i + 0.5) * s, 2.18, z1 + 0.4], rot: [0.4, 0, 0] } : { g: BX(0.85, 0.05, s), c: i % 2 ? "#FFFFFF" : "#5C9A6B", at: [x1 + 0.4, 2.18, z1 + 0.05 - (i + 0.5) * s], rot: [0, 0, -0.4] });
      // wheels of cheese behind the glass
      for (let i = 0; i < 5; i++) { const u = 0.6 + ((L - 1.2) * (i + 0.5)) / 5 + (f ? 0 : 0.4), y = 0.85 + 0.1 * (i % 2), g = CY(0.17, 0.14, 18); p.push(f === 0 ? { g, c: i % 2 ? "#F6E3AE" : "#EFC98A", at: [x1 - u, y, z1 + 0.1], rot: [Math.PI / 2, 0, 0] } : { g, c: i % 2 ? "#F6E3AE" : "#EFC98A", at: [x1 + 0.1, y, z1 - u], rot: [0, 0, Math.PI / 2] }); }
    }
  }
  p.push({ g: BX(0.42, 0.8, 0.42), c: "#B9776A", at: [x1 - w * 0.7, Hh + 0.6, z1 - d * 0.6] }, { g: BX(0.54, 0.1, 0.54), c: trim, at: [x1 - w * 0.7, Hh + 1.02, z1 - d * 0.6] });
  return p;
};
const tree = (x: number, z: number, s: number, c: string): Part[] => [stick([x, 0.1, z], [x, 1.25 * s, z], 0.1 * s, 0.07 * s, "#8A5F3F"), ...[[0, 1.9, 0, 0.72], [0.42, 1.6, 0.15, 0.5], [-0.42, 1.65, -0.1, 0.52], [0.08, 1.55, 0.42, 0.48], [0, 2.4, -0.05, 0.48]].map(([a, b, d, r], i): Part => ({ g: SP(1), c: hexMix(c, "#FFFFFF", (i % 3) * 0.1), at: [x + a * s, b * s, z + d * s], s: [r * s, r * s, r * s] }))];
const lampPost = (x: number, z: number, d: number): Part[] => [{ g: CY(0.05, 3.0, 12), c: "#3F4A58", at: [x, 1.55, z] }, { g: CY(0.12, 0.3, 12, 0.07), c: "#3F4A58", at: [x, 0.25, z] }, { g: BX(0.6, 0.05, 0.05), c: "#3F4A58", at: [x + d * 0.26, 3.02, z] }, { g: CY(0.17, 0.12, 16, 0.07), c: "#3F4A58", at: [x + d * 0.5, 2.95, z] }, { g: SP(1), c: "#FFF3D0", at: [x + d * 0.5, 2.88, z], s: [0.12, 0.06, 0.12] }];
const shopGeo = () => build("cw-shop", () => house("s", -3.05, -3.05, 3.1, 3.1, 1, "#E6AE9E", { shop: true, roof: "#C98472" }));
const homeGeo = () => build("cw-home", () => house("h", 6.1, -3.05, 3.05, 3.1, 2, "#DB9583"));
const parkGeo = () => build("cw-park", () => [...tree(-4.9, 4.8, 1.0, "#5FA04A"), ...tree(-3.6, 5.4, 0.8, "#83B84E"), { g: BX(1.1, 0.08, 0.36, 0.02), c: "#B07848", at: [-3.6, 0.5, 3.75] }, { g: BX(1.1, 0.3, 0.06, 0.02), c: "#B07848", at: [-3.6, 0.78, 3.95] }, { g: BX(0.08, 0.4, 0.34), c: "#3F4A58", at: [-4.0, 0.3, 3.8] }, { g: BX(0.08, 0.4, 0.34), c: "#3F4A58", at: [-3.2, 0.3, 3.8] }]);
const lampsGeo = () => build("cw-lampsg", () => [...lampPost(2.45, -2.5, -1), ...tree(2.9, 4.4, 0.75, "#5FA04A")]);
const farGeo = () => build("cw-far", () => [
  ...house("f1", -7.6, -6.4, 5.2, 4, 1, "#EBBBA8"), ...house("f2", -13.4, -3.05, 5.2, 4, 2, "#D28D86"), ...house("f3", -19.4, -3.05, 5.2, 4, 3, "#E6AE9E"),
  ...tree(-3.6, -7.6, 0.85, "#5FA04A"), ...tree(-3.2, -10.6, 0.9, "#83B84E"), ...tree(-5.4, -13.5, 1.0, "#6FAE4B"), ...house("f8", -3.2, -19, 5.4, 5, 2, "#EBBBA8"),
  ...house("f6", 8.4, -6.8, 5.6, 4.6, 2, "#EBBBA8"), ...house("f7", 8.4, -11.8, 5.6, 5, 2, "#D28D86"), ...house("f9", 8.4, -17, 5.6, 5, 3, "#DB9583"),
  ...tree(-7.6, 5.2, 1.15, "#5FA04A"), ...tree(-9.6, 4.6, 1.0, "#83B84E"), ...tree(-11.8, 5.6, 1.2, "#5FA04A"), ...tree(-6.2, 8.2, 1.2, "#6FAE4B"),
]);
const BITC: V3[] = [[-4.6, 1.2, -4.6], [4.6, 2, -4.6], [-4.4, 1, 4.6], [3.4, 1.2, 1.0]];
// a loose piece of the model: k 0 at its place .. 1 flown apart
const Bit: React.FC<{ i: number; k: number; children: React.ReactNode }> = ({ i, k, children }) => {
  const c = BITC[i], q = smooth(k);
  return k <= 0.001 ? <>{children}</> : <group position={[c[0] * (1 + 0.45 * q), c[1] + q * (i === 3 ? 1.6 : 4.6 + 1.7 * random(`bh${i}`)), c[2] * (1 + 0.3 * q)]} rotation={[q * (2.4 - 1.3 * i), q * (1.6 + i), q * (1.2 - 0.9 * i)]}><group position={[-c[0], -c[1], -c[2]]}>{children}</group></group>;
};
type TownP = { cs?: number; tau: number; full?: boolean; colB?: string; burst?: number; shine?: number; children?: React.ReactNode; dust?: boolean };
const Town: React.FC<TownP> = ({ tau, full = false, colB, burst = 0, shine, children, dust = full, cs = full ? 1 : 1.25 }) => (
  <group>
    <Built g={groundGeo(full)} />
    <Bit i={0} k={burst}><Built g={shopGeo()} /><RBox at={[-4.55, 3.06, -3.0]} size={[1.9, 0.6, 0.1]} r={0.04} mat={clay("#5C9A6B")} /><Words at={[-4.55, 3.05, -2.945]} h={0.62} color="#FFFFFF">Պանիր</Words></Bit>
    <Bit i={1} k={burst}><Built g={homeGeo()} /></Bit>
    <Bit i={2} k={burst}><Built g={parkGeo()} /></Bit>
    <Bit i={3} k={burst}><Built g={lampsGeo()} /></Bit>
    <group position={[-1.5, 0, 1]} scale={cs}><group position={[1.5, 0, -1]}><Cars tau={tau} colB={colB} shine={shine} dust={dust} lift={burst > 0 ? [[-1.6 * smooth(burst), 3.4 * smooth(burst), 0.8 * smooth(burst)], [2.6 * smooth(burst), 7.2 * smooth(burst), 1.5 * smooth(burst)]] : undefined} /></group></group>
    {full ? <><Built g={farGeo()} /><Sky c={["#FFF1E0", "#D3E9F5", "#9CCBEA"]} /><Ararat at={[-25, -1.5, -58]} s={0.5} yaw={0.38} /></> : null}
    {children}
  </group>
);
const STREET: Partial<StudioProps> = { floor: false, bg: "#CFE8F3", ambient: 0.8, shade: 0.8, area: 8.5, at: [-1.5, 0, 0], keyDir: [6, 9.5, 5.5], light: 2.5 };

// ================================================================ the crash as a film: the street drawn into a texture, for screens, strips and photographs
const FA = 1.42;
const film = (id: string) => once(`cw-film|${id}`, () => { const rt = new THREE.WebGLRenderTarget(852, 600, { type: THREE.HalfFloatType, samples: 4 }); return { rt, mat: new THREE.MeshBasicMaterial({ map: rt.texture }) }; });
const Film: React.FC<{ id?: string; tau: number; near?: boolean }> = ({ id = "a", tau, near }) => {
  const gl = useThree((s) => s.gl), main = useThree((s) => s.scene);
  const { sc, cam } = useMemo(() => {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(28, FA, 0.1, 300), y = 0.42, p = 0.2, d = near ? 11 : 14.5, L = new THREE.Vector3(-1.9, 1.15, 0.1);
    s.background = new THREE.Color("#CFE8F3");
    c.position.set(L.x + d * Math.sin(y) * Math.cos(p), L.y + d * Math.sin(p), L.z + d * Math.cos(y) * Math.cos(p)); c.lookAt(L); c.updateMatrixWorld();
    return { sc: s, cam: c };
  }, [near]);
  useFrame(() => {
    sc.environment = main.environment; sc.environmentIntensity = 0.42;
    const old = gl.getRenderTarget();
    gl.setRenderTarget(film(id).rt); gl.clear(); gl.render(sc, cam); gl.setRenderTarget(old);
  }, -1);
  return <>{createPortal(<><hemisphereLight args={["#ffffff", "#f0dcc4", 0.95]} /><Key at={[-1.5, 0, 0]} area={8.5} k={2.5} dir={[6, 9.5, 5.5]} shade={0.8} /><Town tau={tau} full><Witness tau={tau} /></Town></>, sc)}</>;
};
// a picture of the film, w wide, facing +z, with a frame
const Shown: React.FC<{ id?: string; at?: V3; w: number; rot?: V3; frame?: string; b?: number }> = ({ id = "a", at = [0, 0, 0], w, rot, frame = "#26242F", b = 0.06 }) => (
  <group position={at} rotation={rot}><RBox at={[0, 0, -0.035]} size={[r10((w + 2 * b) * 10) / 10, r10((w / FA + 2 * b) * 10) / 10, 0.06]} r={0.025} mat={clay(frame, { rough: 0.7 })} /><mesh position={[0, 0, 0.001]} scale={[w, w / FA, 1]} material={film(id).mat}><planeGeometry args={[1, 1]} /></mesh></group>
);

// ================================================================ hook
// the passer-by at the corner, in front of the cheese shop: startled, hands to the cheeks
const Witness: React.FC<{ tau: number; k?: number }> = ({ tau, k }) => {
  const u = tau - HIT, s = k ?? smooth((u + 0.12) / 0.16), h = u > 0 && u < 0.32 ? 0.11 * Math.sin((Math.PI * u) / 0.32) : 0;
  const pose: ToyPose = { lean: -0.05 * s + 0.05, head: { pitch: 0.1 - 0.03 * s }, arms: [{ to: [lerp(-0.26, -0.2, s), lerp(0.86, 1.47, s), lerp(0.1, 0.2, s)], pole: [-1, -0.7, 0] }, { to: [lerp(0.26, 0.2, s), lerp(0.86, 1.47, s), lerp(0.1, 0.2, s)], pole: [1, -0.7, 0] }], face: { open: 0.95 * s, smile: 0.4, brow: 0.9 * s, worry: 0.6 * s, blush: 0.4 } };
  return <Man at={[-3.95, 0.13 + h, -2.38]} yaw={0.5} scale={1.36} pose={pose} eyes={{ yaw: 0.16, pitch: -0.2, open: 0.9 + 0.35 * s }} hands={[{ i: 0, dir: [0.1, 1, 0.05], up: [-1, 0, 0.2], pose: "flat" }, { i: 1, dir: [-0.1, 1, 0.05], up: [1, 0, 0.2], pose: "flat" }]} />;
};
const Cop: React.FC<{ at: V3; yaw: number; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; children?: React.ReactNode }> = (p) => (
  <Man {...p} look={{ top: "#34507F", legs: "#26334F", hair: "#2C2430", style: "short", logo: false, shoes: "#2B2530" }} onHead={<CopHead />} onTorso={<><Ball at={[-0.085, 0.36, 0.128]} r={[0.03, 0.034, 0.012]} mat={metal("#E3B34C")} /><RBox at={[0, 0.02, 0.0]} size={[0.345, 0.055, 0.262]} r={0.02} mat={clay("#2B2530")} />{[0.1, 0.2, 0.3].map((y) => <Ball key={y} at={[0.0, y, 0.137]} r={0.012} mat={metal("#E3B34C")} />)}{[-1, 1].map((s) => <RBox key={s} at={[s * 0.15, 0.475, 0]} size={[0.11, 0.03, 0.09]} r={0.012} mat={clay("#E3B34C")} rot={[0, 0, -s * 0.35]} />)}</>} />
);
const CopHead: React.FC = () => (
  <><group position={[0, 0.115, -0.01]} rotation={[-0.1, 0, 0]}><Lathe at={[0, 0, 0]} name="cw-cap" pts={[[0.2, 0], [0.214, 0.0], [0.212, 0.06], [0.25, 0.115], [0.245, 0.145], [0.1, 0.168], [0, 0.17]]} mat={clay("#34507F", { rough: 0.7 })} /><mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#C8323C")}><torusGeometry args={[0.213, 0.016, 10, 48]} /></mesh><Ball at={[0, 0.0, 0.17]} r={[0.17, 0.016, 0.12]} rot={[0.28, 0, 0]} mat={gloss("#22202B")} /><Ball at={[0, 0.085, 0.225]} r={[0.032, 0.036, 0.014]} mat={metal("#E3B34C")} /></group>
    {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.012, -0.052, 0.203]} b={[q * 0.075, -0.062, 0.188]} r={0.022} r2={0.017} mat={clay("#2C2430")} shadow={false} /><Seg a={[q * 0.075, -0.062, 0.188]} b={[q * 0.115, -0.04, 0.162]} r={0.017} r2={0.006} mat={clay("#2C2430")} shadow={false} /></group>)}</>
);
const HOOKCAM = { c: [-2.35, 1.46, 0.2] as V3, h: 4.5, yaw: 0.42, pitch: 0.16 };
const Meet: React.FC<ShotP> = ({ t }) => {
  const cam = shotAt(t, [{ at: 0, ...HOOKCAM }, { at: 0, dur: 1.5, c: [-2.3, 1.4, 0.3], h: 4.0, yaw: 0.36, pitch: 0.16 }]);
  return <Studio view={cam} {...STREET}><Town tau={t} full><Witness tau={t} k={0.86 + 0.14 * smooth((t - HIT + 0.12) / 0.16)} /></Town></Studio>;
};
// the policeman turns to the viewer with his pad: how fast?
const Pad: React.FC<{ at: V3; rot?: V3; t: number }> = ({ at, rot, t }) => (
  <group position={at} rotation={rot}><RBox at={[0, 0, -0.012]} size={[0.44, 0.54, 0.024]} r={0.012} mat={clay("#7A4B34")} /><RBox at={[0, -0.015, 0.006]} size={[0.39, 0.46, 0.014]} r={0.005} mat={clay("#FFFFFF", { rough: 0.8 })} /><RBox at={[0, 0.25, 0.01]} size={[0.16, 0.05, 0.03]} r={0.012} mat={metal()} />
    <Words at={[0, 0.04 + 0.006 * Math.sin(t * 6), 0.0145]} h={0.34} color={SAID}>?</Words><Words at={[0, -0.15, 0.0145]} h={0.115}>կմ/ժ</Words></group>
);
const AskYou: React.FC<ShotP> = ({ t, T }) => {
  const up = out3((t - T.ask + 0.1) / 0.4), near = smooth((t - T.hookEnd + 0.1) / 1.3), w = pop(t, T.smash - 0.05), tap = Math.max(0, Math.sin(t * 7.5)) * near;
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.44, 2.3], h: 1.95, yaw: 0.26, pitch: 0.09 }, { at: T.ask - 0.1, dur: 2.6, c: [-0.05, 1.42, 2.4], h: 1.78, yaw: 0.16 }, { at: T.hookEnd - 0.15, dur: 1.7, c: [0.26, 1.42, 2.9], h: 1.12, yaw: 0.1, pitch: 0.06 }]);
  const py = lerp(0.85, 1.07, up);
  const pose: ToyPose = { lean: 0.1 + 0.05 * near, side: -0.03, head: { yaw: -0.1, pitch: -0.04, roll: 0.1 * up + 0.04 * Math.sin(t * 2) }, face: { open: talk(t, T.ask, T.hookEnd), smile: 0.1, brow: 0.5 + 0.5 * near, worry: -0.3 },
    arms: [{ to: [-0.05, py - 0.06, 0.38], pole: [-1, -0.5, 0] }, { to: [0.34 - 0.02 * tap, py + 0.16 - 0.03 * tap, 0.36], pole: [1, -0.6, 0] }] };
  return (
    <Studio view={cam} {...STREET} at={[-0.8, 0, 1]} area={6.5}>
      <Town tau={t} full><Witness tau={t} k={1 - 0.65 * smooth((t - 2) / 0.6)} /></Town>
      <Cop at={[0.42, 0, 2.75]} yaw={0.12} pose={pose} eyes={{ yaw: -0.02, pitch: 0.0 + 0.0 * near, open: 0.95 }} hands={[{ i: 0, dir: [0.9, 0.15, 0.4], up: [0.2, -0.2, -1], pose: "open" }, { i: 1, dir: [-0.75, 0.2, 0.5], up: [0.3, 0.9, 0.2], pose: "fist" }]}>
        <Pad at={[0.1, py + 0.09, 0.5]} rot={[-0.12, -0.02, 0.05]} t={t} />
        <group position={[0.24 - 0.02 * tap, py + 0.2 - 0.03 * tap, 0.5]} rotation={[0.5, 0, 0.95]}><Seg a={[0, -0.02, 0]} b={[0, -0.22, 0]} r={0.014} mat={gloss("#E08A2C")} /><Seg a={[0, -0.02, 0]} b={[0, 0.02, 0]} r={0.013} r2={0.003} mat={clay("#2B2530")} /></group>
      </Cop>
      <Plate w="ջախջախվեցին" at={[lerp(0.2, -0.26, clamp01(w)), lerp(1.5, 2.0, clamp01(w)) + 0.02 * Math.sin(t * 3), 3.0]} rot={[0, 0.12, 0.05]} s={0.5 * w * (1 - near)} glow={0.2} />
    </Studio>
  );
};
// ================================================================ word: a dark classroom, Loftus and her projector, the question machine
const LOFT: ToyLook = { top: "#C06A45", legs: "#5A4A5E", hair: "#3B2A22", style: "bob", logo: false, shoes: "#5A3A2C" };
const LongHair: React.FC = () => <><Ball at={[0, -0.13, -0.1]} r={[0.215, 0.24, 0.12]} mat={clay("#3B2A22", { rough: 0.75 })} />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.19, 0.0, -0.02]} b={[s * 0.185, -0.27, -0.0]} r={0.06} r2={0.045} mat={clay("#3B2A22", { rough: 0.75 })} />)}</>;
const Collar: React.FC = () => <><mesh position={[0, 0.52, 0.0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#C06A45", { rough: 0.85 })} castShadow><torusGeometry args={[0.062, 0.03, 12, 32]} /></mesh><RBox at={[0, 0.17, 0.128]} size={[0.085, 0.13, 0.012]} r={0.005} mat={clay("#A65535", { rough: 0.85 })} /></>;
const Loftus: React.FC<Omit<ManP, "look" | "onHead" | "onTorso">> = (p) => <Man {...p} look={LOFT} onHead={<LongHair />} onTorso={<><Collar /><Lathe at={[0, -0.36, 0]} name="cw-skirt" pts={[[0.255, 0], [0.25, 0.02], [0.2, 0.24], [0.168, 0.38], [0.12, 0.42]]} scale={[1, 1, 0.86]} mat={clay("#5A4A5E", { rough: 0.85, side: THREE.DoubleSide })} /></>} />;
const KIDS: ToyLook[] = [
  { top: "#5B8DC9", hair: "#8A5A35", style: "bob", logo: false }, { top: "#6E9B57", hair: "#2C2430", style: "short", skin: "#C98F66", logo: false }, { top: "#D98A4E", hair: "#6B3A2E", style: "bun", logo: false },
  { top: "#7C8AA5", hair: "#2C2430", style: "curly", skin: "#EDB98F", logo: false }, { top: "#5FA3A8", hair: "#B98A4E", style: "short", logo: false }, { top: "#A6705A", hair: "#4A3428", style: "bob", skin: "#9A6B4C", logo: false },
];
const DK = { wall: "#4C5480", low: "#38395C", floor: "#3C3D60" };
const darkGeo = () => build("cw-dark", (): Part[] => [
  { g: BX(16, 7, 0.1), c: DK.wall, at: [0, 3.2, -0.05] }, { g: BX(16, 1.25, 0.08), c: DK.low, at: [0, 0.6, 0.03] }, { g: BX(16, 0.08, 0.14), c: "#7A5B4A", at: [0, 1.24, 0.05] }, { g: BX(16, 0.12, 12), c: DK.floor, at: [0, -0.06, 6] },
  { g: BX(5.4, 0.6, 1.5, 0.03), c: "#7A5B4A", at: [0, 0.3, 0.8] }, { g: BX(5.5, 0.05, 1.56, 0.02), c: "#95705A", at: [0, 0.6, 0.82] },
  ...[-1, 1].flatMap((s): Part[] => [...Array.from({ length: 6 }, (_, i): Part => ({ g: CY(0.13, 4.6, 12), c: i % 2 ? "#2F4F6B" : "#355A78", at: [s * (2.55 + i * 0.2), 2.6, 0.18] })), { g: BX(1.5, 0.12, 0.12, 0.03), c: "#7A5B4A", at: [s * 3.05, 4.92, 0.2] }]),
  { g: BX(3.9, 0.16, 0.16, 0.04), c: "#2B2C44", at: [0, 4.86, 0.12] },
]);
const DARKLIGHT: Partial<StudioProps> = { floor: false, bg: DK.wall, ambient: 0.62, shade: 0.8, light: 1.9, keyColor: "#E6ECFF", keyDir: [-2.5, 6, 7] };
const add = (c: string, o: number) => once(`cw-add|${c}|${o}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
// the light of the projector: from the lens to the four corners of the screen
const Throw: React.FC<{ from: V3; c: V3; w: number; h: number; o?: number; col?: string }> = ({ from, c, w, h, o = 0.075, col = "#DCE8FF" }) => {
  const key = [from, c, [w, h]].flat().map((x) => x.toFixed(2)).join();
  const g = once(`cw-throw|${key}`, () => { const q: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + (a * w) / 2, c[1] + (b * h) / 2, c[2]]), p: number[] = []; for (let i = 0; i < 4; i++) p.push(...from, ...q[i], ...q[(i + 1) % 4]); const x = new THREE.BufferGeometry(); x.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return x; });
  return <mesh geometry={g} material={add(col, o)} renderOrder={8} />;
};
const reelGeo = () => build("cw-reel", (): Part[] => [{ g: CY(0.24, 0.02, 40), c: "#C9CFD8", at: [0, 0.03, 0] }, { g: CY(0.24, 0.02, 40), c: "#C9CFD8", at: [0, -0.03, 0] }, { g: CY(0.19, 0.045, 36), c: "#2B2530" }, { g: CY(0.05, 0.1, 20), c: "#8A919C" }, ...[0, 1, 2, 3, 4].flatMap((i): Part[] => { const a = (i * Math.PI * 2) / 5; return [1, -1].map((s) => ({ g: CY(0.045, 0.012, 18), c: "#3B3642", at: [0.14 * Math.cos(a), s * 0.041, 0.14 * Math.sin(a)] as V3 })); })]);
const projGeo = () => build("cw-proj", (): Part[] => [{ g: BX(0.3, 0.36, 0.5, 0.04), c: "#7E8AA0", at: [0, 0.2, 0] }, { g: BX(0.06, 0.24, 0.4, 0.02), c: "#5D6880", at: [0.17, 0.2, 0] }, { g: CY(0.075, 0.16, 24), c: "#2B2530", at: [0, 0.24, 0.32], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.055, 0.05, 24), c: "#FFFBEA", at: [0, 0.24, 0.4], rot: [Math.PI / 2, 0, 0] }, stick([0, 0.34, 0.12], [0, 0.66, 0.24], 0.022, 0.022, "#5D6880"), stick([0, 0.34, -0.12], [0, 0.6, -0.3], 0.022, 0.022, "#5D6880"), { g: SP(1), c: "#E4573D", at: [0.205, 0.26, 0.1], s: [0.02, 0.03, 0.03] }, { g: SP(1), c: "#E9E4DA", at: [0.205, 0.26, 0.0], s: [0.02, 0.03, 0.03] }]);
// a film projector on a cart; it looks along +z, its lens at y 1.24
const Projector: React.FC<{ at: V3; yaw?: number; t: number; cans?: number }> = ({ at, yaw = 0, t, cans = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <Built g={build("cw-cart", (): Part[] => [{ g: BX(0.62, 0.05, 0.72, 0.02), c: "#B78A5E", at: [0, 0.97, 0] }, { g: BX(0.62, 0.05, 0.72, 0.02), c: "#B78A5E", at: [0, 0.42, 0] }, ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z): Part[] => [{ g: CY(0.02, 0.95, 10), c: "#8A919C", at: [x * 0.27, 0.5, z * 0.32] }, { g: SP(1), c: "#2B2530", at: [x * 0.27, 0.05, z * 0.32], s: [0.045, 0.05, 0.045] }]))])} />
    {Array.from({ length: cans }, (_, i) => <mesh key={i} position={[0.02 * Math.sin(i * 2.3), 0.475 + i * 0.062, 0.02 * Math.cos(i * 1.7)]} geometry={CY(0.24, 0.056, 36)} material={metal(i % 2 ? "#C9CFD8" : "#AEB6C2")} castShadow receiveShadow />)}
    <group position={[0, 1.0, 0]}><Built g={projGeo()} mat={painted(0.45, { env: 0.8, coat: 0.3 })} />
      <group position={[0, 0.68, 0.24]} rotation={[0, 0, Math.PI / 2]}><group rotation={[0, t * 3, 0]}><Built g={reelGeo()} mat={painted(0.35, { env: 0.9 })} /></group></group>
      <group position={[0, 0.62, -0.3]} rotation={[0, 0, Math.PI / 2]}><group rotation={[0, t * 2.4, 0]}><Built g={reelGeo()} mat={painted(0.35, { env: 0.9 })} /></group></group>
    </group>
  </group>
);
const SITBACK = (l = 0): ToyPose => ({ hip: -0.335, lean: 0.06 + l, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.14, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.14, 0.62, 0.3], pole: [1, -0.4, -0.3] }] });
// the average answer: a dial without numbers
const DialBoard: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  const a = lerp(2.1, 1.15, k);
  return (
    <group position={at}>
      <RBox at={[0, 0.03, 0]} size={[1.16, 0.1, 0.26]} r={0.03} mat={clay("#2B2C44")} />
      <mesh position={[0, 0.07, 0]} geometry={ARCH(0.56, 0.12)} material={clay("#2B2C44")} castShadow />
      <mesh position={[0, 0.09, 0.066]} material={clay("#FFF9EE", { rough: 0.8 })}><circleGeometry args={[0.5, 48, 0, Math.PI]} /></mesh>
      {k > 0.02 ? <mesh position={[0, 0.09, 0.07]} material={clay(PINK, { rough: 0.7 })}><ringGeometry args={[0.22, 0.42, 32, 1, a, 2.1 - a]} /></mesh> : null}
      {Array.from({ length: 11 }, (_, i) => { const q = (i / 10) * Math.PI; return <RBox key={i} at={[0.45 * Math.cos(q), 0.09 + 0.45 * Math.sin(q), 0.072]} size={[0.06, 0.014, 0.006]} r={0.002} rot={[0, 0, q]} mat={clay("#2E2933")} shadow={false} />; })}
      <Seg a={[0, 0.1, 0.1]} b={[0.4 * Math.cos(a), 0.1 + 0.4 * Math.sin(a), 0.1]} r={0.02} r2={0.008} mat={gloss("#2E2933")} /><Ball at={[0, 0.1, 0.1]} r={0.05} mat={gloss("#2E2933")} />
    </group>
  );
};
const SCR: { c: V3; w: number } = { c: [0, 3.4, 0.1], w: 3.3 };
const Reveal: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.word.start - 0.3, k = smooth((t - T.theWord + 0.05) / 0.4), y = 1.62 + drop(t, T.theWord - 0.35, 3.2, 0.4), hit = bump(t, T.theWord + 0.05, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0, 3.2, 0], h: 1.05, yaw: 0, pitch: 0.02 }, { at: s0 + 0.1, dur: 1.55, c: [0.05, 2.36, 0], h: 5.0, yaw: -0.1, pitch: 0.1 }, { at: T.chg, dur: 2.2, c: [0.0, 1.98, 0.2], h: 4.1, yaw: 0.02, pitch: 0.09 }]);
  const v: View = { ...cam, look: [cam.look[0], cam.look[1] + 0.03 * hit * Math.sin(t * 60), cam.look[2]] };
  return (
    <>
      <Studio view={v} {...DARKLIGHT} at={[0, 1.2, 1.4]} area={4.6}>
        <Film tau={(t - s0) % 3.4} /><Built g={darkGeo()} /><Shown at={SCR.c} w={SCR.w} />
        <RBox at={[0, 1.2, 0.85]} size={[3.3, 0.07, 0.66]} r={0.02} mat={clay("#B78A5E")} />{[-1.5, 1.5].map((x) => <RBox key={x} at={[x, 0.9, 0.85]} size={[0.08, 0.6, 0.56]} r={0.02} mat={clay("#95705A")} />)}
        <DialBoard at={[-0.85, 1.24, 0.95]} k={smooth((t - T.chg + 0.1) / 0.55) + 0.05 * bump(t, T.chg + 0.4, 0.5)} />
        <Plate w="ջախջախվեցին" at={[0.74, y - 0.2, 1.0]} rot={[0, -0.04, 0.03 * (1 - k)]} s={t < T.theWord - 0.3 ? 0 : 0.78} glow={0.2 + 0.3 * hit} />
        {[[-1.95, 2.6, 0], [-1.0, 2.75, 1], [1.55, 2.7, 2], [2.4, 2.55, 4], [-1.6, 3.9, 3], [2.0, 3.95, 5]].map(([x, z, i]) => <group key={i} position={[x, -0.25, z]} rotation={[0, Math.PI + (x > 0 ? 0.12 : -0.12), 0]}><Chair at={[0, 0, 0]} color="#6E7494" /><Toy look={KIDS[i]} pose={{ ...SITBACK(), head: { yaw: 0.05 * Math.sin(t + i), roll: 0.04 * Math.sin(t * 1.3 + i) }, hip: -0.335 + 0.03 * hit }} /></group>)}
        <Projector at={[0.35, -0.25, 4.3]} yaw={Math.PI} t={t} /><Throw from={[0.35, 0.99, 3.85]} c={[0, 3.4, 0.16]} w={3.3} h={2.32} o={0.06 + 0.01 * Math.round(Math.sin(t * 23))} />
      </Studio>
      <Tag p={[-0.85, 1.92, 1.0]} view={cam} dy={-22} on={pop(t, T.avg - 0.05)} size={42}>միջին պատասխան</Tag>
    </>
  );
};
// the same room from the screen's side: faces in the light of the film, all startled at one moment
const Threads: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.72, 1.42, -1.1], h: 2.1, yaw: 0.62, pitch: 0.08 }, { at: T.loft - 0.1, dur: 2.2, c: [0.86, 1.46, -1.1], h: 1.55, yaw: 0.24, pitch: 0.05 }]), k = smooth((t - T.name) / 0.6);
  return (
    <>
      <Studio view={cam} {...DARKLIGHT} light={2.1 + 0.15 * Math.sin(t * 31)} at={[0.6, 1, -1]} area={2.6} keyDir={[1.6, 4.2, 6]}>
        <ClassBack /><Projector at={[0.32, 0, -1.15]} t={t} cans={7} /><Beam0 t={t} />
        <Loftus at={[1.12, 0, -1.3]} yaw={0.1} pose={{ lean: 0.06, twist: 0.05, head: { yaw: lerp(-0.6, 0.12, k), pitch: lerp(0.12, -0.02, k), roll: 0.05 * Math.sin(t * 2) }, face: { smile: 0.8, brow: 0.3 + 0.4 * k }, arms: [{ to: [-0.4, 1.24 + 0.05 * Math.sin(t * 7) * (1 - k), 0.16], pole: [-1, -0.7, 0] }, { to: [0.18, 1.0, 0.3], pole: [1, -0.6, 0] }] }} eyes={{ yaw: lerp(-0.3, 0.08, k), pitch: lerp(-0.15, 0, k) }} hands={[{ i: 0, dir: [-0.9, 0.25, 0.2], up: [0, 1, 0.3] }, { i: 1, dir: [-0.7, 0.05, 0.7], up: [0, 1, 0.2] }]} />
      </Studio>
      <Tag p={[1.12, 1.0, -1.0]} view={cam} dy={60} on={pop(t, T.name - 0.1)} size={48}>Էլիզաբեթ Լոֆթուս</Tag>
    </>
  );
};
const backGeo = () => build("cw-back", (): Part[] => [{ g: BX(16, 7, 0.1), c: DK.wall, at: [0, 3.2, 0] }, { g: BX(16, 1.25, 0.08), c: DK.low, at: [0, 0.6, 0.06] }, { g: BX(16, 0.08, 0.14), c: "#7A5B4A", at: [0, 1.24, 0.08] }, { g: BX(16, 0.12, 14.5), c: DK.floor, at: [0, -0.06, 6.75] }, { g: BX(1.0, 2.1, 0.08, 0.02), c: "#7A5B4A", at: [-2.0, 1.05, 0.08] }, { g: BX(0.7, 0.75, 0.06), c: "#2B2C44", at: [-2.0, 1.55, 0.11] }, { g: SP(0.045), c: "#E3B34C", at: [-1.62, 1.0, 0.16] }, { g: BX(1.5, 0.95, 0.05, 0.02), c: "#7A5B4A", at: [2.0, 2.05, 0.07] }, { g: BX(1.38, 0.83, 0.05), c: "#6FA7B5", at: [2.0, 2.05, 0.085] }, ...[[1.7, 2.15, 0.28, 0.2], [2.15, 2.2, 0.3, 0.16], [2.25, 1.92, 0.16, 0.2], [1.75, 1.88, 0.12, 0.17]].map(([x, y, a, b]): Part => ({ g: SP(1), c: "#D9C68E", at: [x, y, 0.1], s: [a, b, 0.02] }))]);
const ClassBack: React.FC = () => <group position={[0, 0, -3.1]}><Built g={backGeo()} /></group>;
const Beam0: React.FC<{ t: number }> = ({ t }) => <mesh position={[0.32, 1.24, 1.75]} rotation={[-Math.PI / 2, 0, 0]} geometry={once("cw-cone", () => new THREE.CylinderGeometry(1.15, 0.06, 5, 40, 1, true).rotateX(Math.PI))} material={add("#DCE8FF", 0.05 + 0.012 * Math.round(Math.sin(t * 27)))} renderOrder={8} />;
const Faces: React.FC<ShotP> = ({ t, T }) => {
  const tau = t - (T.films - HIT + 0.25), u = tau - HIT, j = u > -0.05 ? clamp01((u + 0.05) / 0.12) * (1 - smooth((u - 0.75) / 0.5)) : 0, k = smooth((t - T.studs + 0.35) / 1.2), lit = 1.75 + 0.22 * Math.sin(t * 31) * Math.sin(t * 7.3);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.15, 0.3], h: 3.0, yaw: -0.22, pitch: 0.1 }, { at: T.studs - 0.15, dur: 1.3, c: [0.02, 1.06, 0.5], h: 2.5, yaw: 0.05, pitch: 0.08 }, { at: T.films, dur: 1.4, c: [0, 1.1, 0.6], h: 2.15, yaw: -0.06 }]);
  const lo: ToyPose = { lean: 0.06, head: { yaw: lerp(-0.5, -0.15, k), pitch: 0.12 - 0.05 * k, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 0.7, brow: 0.3, open: 0 }, arms: [{ to: [-0.36, 1.22 + 0.03 * Math.sin(t * 6) * (1 - k), 0.22], pole: [-1, -0.7, 0] }, { to: k > 0.5 ? [0.2, 1.0, 0.3] : [-0.16, 1.1, 0.4], pole: [1, -0.6, 0] }] };
  const kid = (look: ToyLook, x: number, z: number, i: number, eyes = true) => {
    const q = clamp01(j * 1.4 - 0.12 * (i % 3)), pose: ToyPose = { ...SITBACK(-0.16 * q), head: { pitch: -0.05, yaw: -0.1 * x + 0.06 * Math.sin(t * 1.4 + i * 2), roll: 0.05 * Math.sin(t * 1.1 + i) }, face: { smile: 0.5, open: 0.9 * q, brow: 0.1 + 0.8 * q, eyes: 1 }, arms: q > 0.05 ? (i % 3 === 0 ? [{ to: [-0.2, lerp(0.62, 1.13, q), 0.24], pole: [-1, -0.7, 0] }, { to: [0.2, lerp(0.62, 1.13, q), 0.24], pole: [1, -0.7, 0] }] : i % 3 === 1 ? [{ to: [-0.36, lerp(0.62, 1.2, q), 0.2], pole: [-1, -0.6, 0] }, { to: [0.36, lerp(0.62, 1.2, q), 0.2], pole: [1, -0.6, 0] }] : [{ to: [-0.06, lerp(0.62, 1.06, q), 0.27], pole: [-1, -0.7, 0] }, { to: [0.2, 0.62, 0.3], pole: [1, -0.6, 0] }]) : SITBACK().arms };
    const hands: HandSpec[] = [{ i: 0, dir: q > 0.3 ? [0.2, 1, 0.3] : [0.2, -0.2, 1], up: q > 0.3 ? [0, 0.3, -1] : [0, 1, 0.2], pose: "open" }, { i: 1, dir: q > 0.3 && i % 3 < 2 ? [-0.2, 1, 0.3] : [-0.2, -0.2, 1], up: q > 0.3 && i % 3 < 2 ? [0, 0.3, -1] : [0, 1, 0.2], pose: "open" }];
    if (q > 0.3 && i % 3 === 0) { hands[0] = { i: 0, dir: [0.1, 1, 0.05], up: [-1, 0, 0.2], pose: "flat" }; hands[1] = { i: 1, dir: [-0.1, 1, 0.05], up: [1, 0, 0.2], pose: "flat" }; }
    if (q > 0.3 && i % 3 === 2) hands[0] = { i: 0, dir: [0.7, 0.8, 0], up: [0, 0, 1], pose: "flat" };
    return <group key={i} position={[x, 0.05 * bump(u, 0, 0.3), z]}><Chair at={[0, 0, 0]} color="#6E7494" />{eyes ? <Man look={look} pose={pose} eyes={{ pitch: 0.12, open: 0.92 + 0.3 * q }} hands={hands} /> : <Toy look={look} pose={pose} />}</group>;
  };
  return (
    <>
      <Studio view={cam} {...DARKLIGHT} light={lit + 0.3} at={[0, 1, 0]} area={3.2} keyDir={[1.2, 4.2, 7]}>
        <ClassBack />
        <Projector at={[0.32, 0, -1.15]} t={t} cans={7} />
        <Beam0 t={t} />
        <Loftus at={[1.12, 0, -1.3]} yaw={-0.12} pose={lo} eyes={{ yaw: k > 0.5 ? 0.12 : -0.35, pitch: k > 0.5 ? 0.05 : -0.2 }} hands={[{ i: 0, dir: [-0.8, 0.3, 0.3], up: [0, 1, 0.2] }, { i: 1, dir: [-0.5, 0, 0.8], up: [0, 1, 0.2] }]} />
        {kid(HERO, -0.36, 0.95, 0)}{kid(KIDS[1], 0.42, 1.0, 1)}{kid(KIDS[0], -1.08, 0.72, 2)}{kid(KIDS[2], 1.12, 0.68, 3)}{kid(KIDS[4], -0.72, -0.25, 4, false)}{kid(KIDS[3], -1.5, -0.3, 5, false)}
      </Studio>
    </>
  );
};
// the question machine: everything stands still but the verb in the window
const REELW = ["contacted", "հպվեցին", "խփվեցին", "բախվեցին", "ջախջախվեցին"];
const boardGeo = () => build("cw-board", (): Part[] => {
  const c = "#FFF6E6", f = "#7A3E2F";
  return [{ g: BX(3.5, 0.95, 0.1, 0.02), c, at: [0, 0.42, 0] }, { g: BX(3.5, 0.2, 0.1, 0.02), c, at: [0, -0.76, 0] }, { g: BX(0.36, 0.62, 0.1, 0.02), c, at: [-1.57, -0.36, 0] }, { g: BX(1.02, 0.62, 0.1, 0.02), c, at: [1.24, -0.36, 0] },
    { g: BX(3.3, 0.7, 0.06), c: "#241F2E", at: [0, -0.36, -0.75] }, ...[[0, 0.94, 3.76, 0.14], [0, -0.92, 3.76, 0.14], [-1.81, 0, 0.14, 1.98], [1.81, 0, 0.14, 1.98]].map(([x, y, w, h]): Part => ({ g: BX(w, h, 0.9, 0.05), c: f, at: [x, y, -0.32] })),
    ...[[-0.33, -0.045, 2.16, 0.05], [-0.33, -0.675, 2.16, 0.05], [-1.39, -0.36, 0.05, 0.68], [0.73, -0.36, 0.05, 0.68]].map(([x, y, w, h]): Part => ({ g: BX(w, h, 0.09, 0.02), c: "#E0A93A", at: [x, y, 0.04] })),
    ...[-1.2, 1.2].map((x): Part => ({ g: BX(0.3, 0.75, 0.6, 0.03), c: f, at: [x, -1.32, -0.32] }))];
});
const Machine: React.FC<{ p: number; at: V3; pull: number; t: number; rot?: V3; s?: number }> = ({ p, at, pull, t, rot, s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <Built g={boardGeo()} /><Words at={[0, 0.62, 0.052]} h={0.31}>Ի՞նչ արագությամբ էին</Words><Words at={[0, 0.27, 0.052]} h={0.31}>գնում մեքենաները, երբ</Words><Words at={[1.24, -0.38, 0.052]} h={0.31}>իրար</Words>
    {REELW.map((w, i) => { const a = (i - p) * 1.15; return Math.abs(a) > 1.4 ? null : <group key={w} position={[-0.33, -0.36, -0.42]} rotation={[-a, 0, 0]}><group position={[0, 0, 0.4]}><RBox at={[0, 0, 0]} size={[2.0, 0.42, 0.05]} r={0.02} mat={gloss(YEL, { emissive: YEL, glow: 0.18 })} /><Words at={[0, 0, 0.028]} h={0.325}>{w}</Words></group></group>; })}
    {Array.from({ length: 22 }, (_, i) => { const top = i < 11, x = -1.65 + 0.33 * (top ? i : i - 11), on = (i + Math.floor(Math.max(0, t) * 5)) % 3 === 0; return <Ball key={i} at={[x, top ? 0.94 : -0.92, 0.14]} r={0.036} mat={clay("#FFF0C4", { emissive: "#FFE3A0", glow: on ? 1.2 : 0.3 })} shadow={false} />; })}
    <mesh position={[1.92, -0.2, -0.2]} rotation={[0, 0, Math.PI / 2]} geometry={CY(0.12, 0.12, 24)} material={metal()} castShadow />
    <group position={[2.0, -0.2, -0.2]} rotation={[pull * 1.25, 0, 0]}><Seg a={[0, 0, 0]} b={[0, 0.62, 0]} r={0.032} mat={metal()} /><Ball at={[0, 0.68, 0]} r={0.095} mat={gloss("#3E86C8")} /></group>
  </group>
);
const MACH: V3 = [-0.42, 1.56, 1.1];
const Question: React.FC<ShotP> = ({ t, T }) => {
  let p = 0.0, cur = -1, pull = 0, jolt = 0;
  T.v.forEach((a, i) => { p += smooth((t - a + 0.12) / 0.32); if (t > a - 0.45) cur = i; pull = Math.max(pull, bump(t, a - 0.42, 0.62)); jolt = Math.max(jolt, (0.12 + 0.3 * i) * Math.exp(-7 * Math.max(0, t - a - 0.15)) * (t > a + 0.15 ? 1 : 0)); });
  if (t < T.v[0] - 0.3) { p += 0.32 * Math.sin((t - T.only) * 9) * during(t, T.only, T.arm - 0.2, 0.2); pull = Math.max(pull, 0.35 * bump(t, T.only - 0.2, 0.8)); }
  const tau = cur >= 0 ? Math.min(2.4, t - (T.v[cur] - 0.45)) : frac((t - T.sameQ + 0.4) / 2.5) * 2.5, near = smooth((t - T.arm + 0.3) / 1.2);
  const cam = shotAt(t, [{ at: 0, c: [0.15, 2.3, 0.6], h: 4.3, yaw: 0.26, pitch: 0.05 }, { at: T.sameQ - 0.2, dur: 3, c: [0.1, 2.28, 0.6], h: 3.9, yaw: 0.06 }, { at: T.arm - 0.3, dur: 1.2, c: [-0.02, 2.36, 0.8], h: 3.4, yaw: -0.05, pitch: 0.04 }, { at: T.v[3] - 0.1, dur: 1.2, c: [-0.1, 2.26, 0.8], h: 3.2, yaw: 0.02 }]);
  const j = jolt * Math.sin(t * 55), hy = lerp(1.5, 1.12, pull), face = cur < 0 ? 0 : cur;
  const pose: ToyPose = { lean: 0.05 + 0.16 * pull, head: { yaw: -0.35, pitch: 0.02 + 0.06 * pull }, face: { smile: 0.8, brow: 0.2 + 0.25 * face, open: talk(t, T.sameQ, T.only - 0.2) }, arms: [{ to: [-0.34, hy - 0.12, 0.3], pole: [-1, -0.5, -0.2] }, { to: [0.18, 0.98, 0.26], pole: [1, -0.6, -0.2] }] };
  return (
    <>
      <Studio view={cam} {...DARKLIGHT} at={[0, 1.6, 0.8]} area={3.8} light={2.2}>
        <Film tau={tau} /><Built g={darkGeo()} /><Shown at={[-0.38, 3.42, 0.12]} w={2.45} />
        <Machine at={[MACH[0], MACH[1] + 0.05 * Math.abs(j), MACH[2]]} rot={[0, 0, 0.03 * j]} p={p} pull={pull} t={t} s={0.88} />
        <Loftus at={[1.78, 0.62, 0.62]} yaw={-0.4} scale={0.98} pose={pose} eyes={{ yaw: -0.3, pitch: -0.05 }} hands={[{ i: 0, dir: [0.1, 0.4, 0.8], up: [0, 1, -0.3], pose: "fist" }, { i: 1, dir: [-0.6, -0.1, 0.7], up: [0, 1, 0] }]}><RBox at={[0.05, 1.05, 0.36]} size={[0.3, 0.38, 0.02]} r={0.008} rot={[-0.5, 0, 0.1]} mat={clay("#E9DCC8")} /></Loftus>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.only) * (1 - ramp(t, T.arm - 0.15, 0.2))} size={50} bg="#FFE58A">փոխվում է միայն բայը</Tag>
      <Tag x={540} y={236} on={near * pop(t, T.arm)} size={46}>անգլերեն բայերի թարգմանություն</Tag>
    </>
  );
};

// ================================================================ speed: columns of answers in the yard of the university
const KM = 0.046, KM2 = 0.042;
const yardGeo = () => build("cw-yard", (): Part[] => [
  { g: BX(90, 0.2, 60), c: "#A9CC78", at: [0, -0.12, -10] }, { g: BX(16, 0.2, 17.35, 0.05), c: "#E2CDB8", at: [0, -0.1, 5.325] }, ...Array.from({ length: 15 }, (_, i): Part => ({ g: BX(0.03, 0.01, 7.4), c: "#CBB29C", at: [-7 + i, 0.002, 0.4] })), ...Array.from({ length: 7 }, (_, i): Part => ({ g: BX(16, 0.01, 0.03), c: "#CBB29C", at: [0, 0.002, -2.8 + i] })),
  ...house("u1", 6.2, -9, 12.4, 4, 3, "#EBBBA8"), ...house("u2", 2.2, -8.4, 4.4, 4, 4, "#E6AE9E"), ...tree(-5.0, -4.6, 1.5, "#5FA04A"), ...tree(-3.2, -5.6, 1.2, "#83B84E"), ...tree(4.6, -4.8, 1.5, "#6FAE4B"), ...tree(6.6, -5.6, 1.3, "#5FA04A"), ...tree(-7.4, -5.4, 1.4, "#6FAE4B"), ...tree(3.1, -6.0, 1.0, "#83B84E"),
]);
const Yard: React.FC<{ t: number }> = ({ t }) => <><Built g={yardGeo()} /><Sky c={["#FFF1E0", "#D3E9F5", "#9CCBEA"]} /><Ararat at={[-20, -1, -58]} s={0.62} yaw={0.2} />{[[-3.2, 7.4, -12, 1], [3.4, 8.6, -14, 1.3], [0.4, 9.8, -16, 0.9]].map(([x, y, z, s], i) => <group key={i} position={[x + 0.12 * (t % 60), y, z]} scale={s}>{[[0, 0, 0.6], [0.6, -0.1, 0.42], [-0.6, -0.08, 0.45], [0.2, 0.25, 0.4]].map(([a, b, r], j) => <Ball key={j} at={[a, b, 0]} r={[r * 1.3, r * 0.75, r * 0.7]} mat={clay("#FFFFFF", { rough: 0.9 })} shadow={false} />)}</group>)}</>;
const YARD: Partial<StudioProps> = { floor: false, bg: "#CFE8F3", ambient: 0.8, shade: 0.82, light: 2.5, keyDir: [4.5, 7.5, 6] };
const Block: React.FC<{ at: V3; w: number; h: number; d: number; c: string }> = ({ at, w, h, d, c }) => h <= 0.004 ? null : <mesh position={[at[0], at[1] + h / 2, at[2]]} scale={[w, h, d]} geometry={BX(1, 1, 1)} material={clay(c, { rough: 0.6 })} castShadow receiveShadow />;
type Pawn = { p: V3; s: number; yaw?: number; id: number; c?: string };
// simple people at any height: body, head, hair, two eyes, each in one draw
const Crowd: React.FC<{ people: Pawn[] }> = ({ people }) => {
  const mk = (dy: number, c: (p: Pawn) => string) => people.map((q) => ({ p: [q.p[0], q.p[1] + dy * q.s, q.p[2]] as V3, s: q.s, yaw: q.yaw ?? 0, c: c(q) }));
  const pick = (a: string[], q: Pawn, tag: string) => a[Math.floor(random(`${tag}${q.id}`) * a.length)], white = clay("#FFFFFF", { rough: 0.7 }), tops = SHIRTS.filter((c) => !["#F2C230", "#E4738F", "#F2A541", "#8A6FC2"].includes(c)).concat(["#D98A4E", "#7C8AA5"]);
  return (
    <>
      <Copies geo={once("cw-pawn", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.15, 0.01], [0.17, 0.1], [0.15, 0.5], [0.2, 0.95], [0.18, 1.18], [0.08, 1.28], [0, 1.29]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(20), 18))} mat={white} items={mk(0, (q) => q.c ?? pick(tops, q, "cws"))} />
      <Copies geo={once("cw-ph", () => new THREE.SphereGeometry(0.2, 18, 14))} mat={white} items={mk(1.45, (q) => pick(SKINS, q, "cwk"))} />
      <Copies geo={once("cw-pc", () => new THREE.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, 1.35).rotateX(-0.65))} mat={white} items={mk(1.46, (q) => pick(HAIRS, q, "cwh"))} />
      <Copies geo={once("cw-pe", () => { const g = new THREE.SphereGeometry(0.033, 8, 6), a = g.clone().translate(-0.07, 0.02, 0.182).toNonIndexed(), b = g.clone().translate(0.07, 0.02, 0.182).toNonIndexed(), m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], 3)); return m; })} mat={clay("#2B2530", { rough: 0.3 })} items={mk(1.45, () => "#FFFFFF")} shadow={false} />
    </>
  );
};
const NINE: [number, number][] = [[-0.55, 0.12], [0.55, 0.12], [-0.48, -0.2], [0, -0.16], [0.48, -0.2], [-0.26, -0.44], [0.26, -0.44], [0.0, -0.5]];
const Lift: React.FC<{ x: number; v: number; base: number; look: ToyLook; t: number; id: number; say: number; wob?: number; happy?: number }> = ({ x, v, base, look, t, id, say, wob = 0, happy = 0 }) => {
  const h = v * KM, b = Math.min(h, base * KM);
  return (
    <group position={[x, 0, 0]}>
      <RBox at={[0, 0.05, 0]} size={[1.78, 0.12, 1.42]} r={0.03} mat={clay("#8C82A8")} /><Block at={[0, 0.08, 0]} w={1.56} h={b} d={1.2} c={SAID} /><Block at={[0, 0.08 + b, 0]} w={1.56} h={h - b} d={1.2} c={PINK} />
      <group position={[0, 0.08 + h, 0]} rotation={[0, 0, 0.012 * wob * Math.sin(t * 21)]}><RBox at={[0, 0.04, 0]} size={[1.72, 0.09, 1.36]} r={0.03} mat={clay("#F4EFE6")} />
        <Crowd people={NINE.map(([a, z], i) => ({ p: [a, 0.085 + 0.03 * Math.abs(Math.sin(t * 5 + i * 1.7)) * clamp01(say * 3), z], s: 0.56, id: id + i, yaw: 0.2 * Math.sin(t * 1.2 + i) }))} />
        <Man at={[0, 0.085, 0.36]} scale={0.66} look={look} pose={{ lean: -0.04 * wob, head: { pitch: 0.05 + 0.22 * wob, roll: 0.08 * Math.sin(t * 2.2) }, face: { open: Math.max(say, 0.55 * wob), smile: 0.6 + 0.3 * happy, brow: 0.2 + 0.7 * wob, worry: 0.7 * wob }, arms: wob > 0.3 ? [{ to: [-0.42, 1.25 + 0.05 * Math.sin(t * 13), 0.12], pole: [-0.4, -1, 0] }, { to: [0.42, 1.25 + 0.05 * Math.cos(t * 13), 0.12], pole: [0.4, -1, 0] }] : [{ to: [-0.22, 1.08 + 0.1 * say, 0.33], pole: [-1, -0.6, 0] }, { to: [0.22, 1.08 + 0.06 * say, 0.33], pole: [1, -0.6, 0] }] }} eyes={{ pitch: -0.3 * wob, open: 0.95 + 0.25 * wob }} hands={wob > 0.3 ? [{ i: 0, dir: [-1, 0.2, 0.1], up: [0, 1, 0] }, { i: 1, dir: [1, 0.2, 0.1], up: [0, 1, 0] }] : [{ i: 0, dir: [-0.2, 0.2, 1], up: [0.9, 0.5, 0] }, { i: 1, dir: [0.2, 0.2, 1], up: [-0.9, 0.5, 0] }]} />
      </group>
    </group>
  );
};
const LX = 1.12;
const Lifts: React.FC<ShotP> = ({ t, T }) => {
  const a = 51 * smooth((t - T.said + 0.4) / (T.n51 - T.said + 0.6)), g2 = (t - T.sm2 - 0.7) / (T.n66 - T.sm2 - 0.35), b = 66 * smooth(g2), wob = during(t, T.sm2 + 1.5, T.n66 + 0.8, 0.25);
  const y1 = 0.34 + drop(t, T.speed.start - 0.1, 3), y2 = 0.34 + drop(t, T.sm2 - 0.1, 3.4), line = smooth((t - T.sm2 - 0.3) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.95, 1.4, 0], h: 3.5, yaw: 0.2, pitch: 0.06 }, { at: T.speed.start, dur: 4.3, c: [-0.95, 1.78, 0], h: 3.8, yaw: 0.05 }, { at: T.sm2 - 0.4, dur: 1.0, c: [0.55, 1.75, 0], h: 4.3, yaw: -0.2, pitch: 0.05 }, { at: T.n66 - 0.5, dur: 1.4, c: [0.02, 2.12, 0], h: 4.75, yaw: 0, pitch: 0.05 }]);
  return (
    <>
      <Studio view={cam} {...YARD} at={[0, 1.2, 0]} area={5}>
        <Yard t={t} />
        <Lift x={-LX} v={a} base={51} look={KIDS[0]} t={t} id={100} say={talk(t, T.said - 0.3, T.n51 + 1.1)} happy={1} wob={0.3 * during(t, T.said, T.n51, 0.3)} />
        <Lift x={LX} v={b} base={51} look={KIDS[1]} t={t} id={200} say={talk(t, T.n66, T.n66 + 0.9)} wob={wob} />
        <Plate w="հպվեցին" at={[-LX, y1, 0.86]} s={t < T.speed.start - 0.08 ? 0 : 0.88} /><Plate w="ջախջախվեցին" at={[LX, y2, 0.86]} s={t < T.sm2 - 0.08 ? 0 : 0.88} />
        {line > 0.02 ? Array.from({ length: 11 }, (_, i) => i / 10 > line ? null : <RBox key={i} at={[-LX + 0.7 + i * 0.235, 0.08 + 51 * KM, 0.645]} size={[0.14, 0.035, 0.03]} r={0.012} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.3 })} shadow={false} />) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.said - 0.1)} size={50}>միջին պատասխան</Tag>
      <Tag p={[-LX, 0.08 + 51 * KM - 0.42, 0.62]} view={cam} on={pop(t, T.n51 - 0.05)} size={62}>51 կմ/ժ</Tag>
      <Tag p={[LX, 0.08 + 51 * KM - 0.42, 0.62]} view={cam} on={pop(t, T.n66 - 0.05)} size={66} bg="#FFD3E0" line={PINK}>66 կմ/ժ</Tag>
    </>
  );
};
// both groups saw one and the same film
const TAUS = [0.35, 0.66, 0.84, 1.9];
const stripGeo = () => build("cw-strip", (): Part[] => [{ g: BX(5.2, 0.92, 0.02), c: "#2A2734" }, ...Array.from({ length: 26 }, (_, i) => [-1, 1].map((s): Part => ({ g: BX(0.1, 0.07, 0.024, 0.008), c: "#F5F8FF", at: [-2.5 + i * 0.2, s * 0.39, 0] }))).flat()]);
const Strip: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Built g={stripGeo()} />{[-2, -1, 0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.43 + i * 0.86, 0, 0.014]} scale={[0.8, 0.8 / FA, 1]} material={film(`s${((i % 4) + 4) % 4}`).mat}><planeGeometry args={[1, 1]} /></mesh>)}</group>;
const SameFilm: React.FC<ShotP> = ({ t, T }) => {
  const a = out3((t - T.same + 0.25) / 0.6), b = out3((t - T.same + 0.05) / 0.6), e = pop(t, T.eq - 0.1), hop = 0.02 * Math.sin(t * 2.6);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.5, 0], h: 3.2, yaw: -0.18, pitch: 0.03 }, { at: T.same - 0.2, dur: 2.2, c: [0, 1.42, 0], h: 2.9, yaw: 0.08 }]);
  return (
    <Studio view={cam} {...DARKLIGHT} at={[0, 1.5, 0]} area={3} light={2.2}>
      {TAUS.map((x, i) => <Film key={i} id={`s${i}`} tau={x} near />)}
      <group position={[0, 0, -2.4]}><Built g={darkGeo()} /></group>
      <Loftus at={[0.0, 1.13 + hop, -0.52]} pose={{ lean: 0.24, head: { pitch: 0.1, yaw: 0.12 * Math.sin(t * 2.4) }, face: { smile: 0.8, brow: 0.6 }, arms: [{ to: [-0.5, 1.2, 0.2], pole: [-0.6, -0.6, -0.5] }, { to: [0.5, 1.2, 0.2], pole: [0.6, -0.6, -0.5] }] }} eyes={{ pitch: -0.42, yaw: 0.22 * Math.sin(t * 2.4) }} />
      <RBox at={[0, 1.28, -0.12]} size={[3.5, 2.25, 0.18]} r={0.05} mat={clay("#5D6880")} /><RBox at={[0, 1.28, -0.045]} size={[3.3, 2.06, 0.06]} r={0.02} mat={clay("#EEF6FF", { emissive: "#DDEBFF", glow: 0.75 })} />
      {[-1.4, 1.4].map((x) => <RBox key={x} at={[x, 0.08, -0.1]} size={[0.14, 0.4, 0.4]} r={0.03} mat={clay("#454E66")} />)}
      <Strip at={[lerp(-4.6, 0, a), 1.79, 0.03]} /><Strip at={[lerp(4.6, 0, b), 0.77, 0.03]} />
      <Plate w="հպվեցին" at={[-1.0, 2.36, 0.12]} s={0.8 * pop(t, T.same - 0.05)} rot={[0, 0, 0.03]} /><Plate w="ջախջախվեցին" at={[0.62, 0.22, 0.14]} s={0.8 * pop(t, T.same + 0.2)} rot={[0, 0, -0.02]} />
      {e > 0.02 ? <group position={[0, 1.28, 0.2]} scale={1.7 * e}>{[-0.075, 0.075].map((y) => <RBox key={y} at={[0, y, 0]} size={[0.44, 0.085, 0.07]} r={0.03} mat={gloss(SEEN, { emissive: SEEN, glow: 0.25 })} />)}</group> : null}
    </Studio>
  );
};
// a film set: the crash is staged
const clapGeo = () => build("cw-clap", (): Part[] => [{ g: BX(0.9, 0.62, 0.05, 0.015), c: "#2B2C3C", at: [0, -0.34, 0] }, { g: BX(0.9, 0.11, 0.055, 0.01), c: "#FFFFFF", at: [0, 0.03, 0] }, ...[0, 1, 2, 3].map((i): Part => ({ g: BX(0.11, 0.112, 0.058), c: "#2B2C3C", at: [-0.34 + i * 0.225, 0.03, 0] })), { g: BX(0.82, 0.012, 0.055), c: "#FFFFFF", at: [0, -0.14, 0] }]);
const clapTop = () => build("cw-clapt", (): Part[] => [{ g: BX(0.9, 0.11, 0.055, 0.01), c: "#FFFFFF", at: [0.45, 0, 0] }, ...[0, 1, 2, 3].map((i): Part => ({ g: BX(0.11, 0.112, 0.058), c: "#2B2C3C", at: [0.11 + i * 0.225, 0, 0] }))]);
const movieCam = () => build("cw-mcam", (): Part[] => [{ g: BX(0.3, 0.34, 0.6, 0.03), c: "#3E4256", at: [0, 1.35, 0] }, { g: CY(0.1, 0.24, 24), c: "#22202B", at: [0, 1.36, -0.4], rot: [Math.PI / 2, 0, 0] }, { g: BX(0.3, 0.2, 0.02), c: "#22202B", at: [0, 1.46, -0.52] }, { g: CY(0.2, 0.09, 32), c: "#5D6880", at: [0, 1.68, 0.14], rot: [0, 0, Math.PI / 2] }, { g: CY(0.2, 0.09, 32), c: "#5D6880", at: [0, 1.68, -0.24], rot: [0, 0, Math.PI / 2] }, ...[0, 1, 2].map((i) => stick([0, 1.2, 0], [0.42 * Math.cos(i * 2.1 + 0.5), 0.02, 0.42 * Math.sin(i * 2.1 + 0.5)], 0.03, 0.02, "#8A919C"))]);
const SetShot: React.FC<ShotP> = ({ t, T }) => {
  const shut = 1 - 0.75 * (1 - smooth((t - T.staged + 0.02) / 0.1)), low = smooth((t - T.staged - 0.2) / 0.45), tau = t - T.staged - 0.2;
  const cam = shotAt(t, [{ at: 0, c: [-0.32, 1.12, -0.45], h: 2.75, yaw: 0.62, pitch: 0.15 }, { at: T.four, dur: 2.2, c: [-0.36, 1.0, -0.45], h: 2.3, yaw: 0.78, pitch: 0.2 }]);
  return (
    <>
      <Studio view={cam} {...DARKLIGHT} at={[0, 0.8, 0]} area={3} light={2.4} keyDir={[-2, 6, 5]}>
        <group position={[0, 0, -3]}><Built g={darkGeo()} /></group>
        <RBox at={[-0.15, 0.3, -0.6]} size={[3.5, 0.6, 3.0]} r={0.04} mat={clay("#5F557A")} />
        <group position={[0.12, 0.62, -0.72]} scale={0.24}><Town tau={tau} dust /></group>
        {[[-1.75, -1.7, 0.35], [1.75, -1.9, -0.35]].map(([x, z, a], i) => <group key={i}><Seg a={[x, 0, z]} b={[x, 2.75, z]} r={0.03} mat={metal("#8A919C")} /><group position={[x, 2.8, z]} rotation={[0.75, 0, a * 1.5]}><mesh material={clay("#2B2C3C")} castShadow><cylinderGeometry args={[0.1, 0.22, 0.34, 28]} /></mesh><mesh position={[0, -0.175, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF6DC", { emissive: "#FFF0C0", glow: 1.5 })}><circleGeometry args={[0.2, 28]} /></mesh></group></group>)}
        <group position={[1.62, 0, 0.62]} rotation={[0, 1.05, 0]} scale={1.05}><Built g={movieCam()} mat={painted(0.5, { env: 0.7 })} /></group>
        <Man at={[-0.2, 0, 1.12]} yaw={0.95} look={KIDS[4]} pose={{ lean: 0.05, head: { yaw: 0.2, roll: -0.06 }, face: { open: shut > 0.9 ? 0.2 : 0.8, smile: 0.7, brow: 0.6 }, arms: [{ to: [-0.24, 1.2 - 0.22 * low, 0.4], pole: [-1, -0.7, 0] }, { to: [0.24, 1.18 - 0.22 * low, 0.4], pole: [1, -0.7, 0] }] }} eyes={{ yaw: -0.1 }} hands={[{ i: 0, dir: [0.6, 0.5, 0.5], up: [-0.3, 0.2, -1] }, { i: 1, dir: [-0.6, 0.5, 0.5], up: [0.3, 0.2, -1] }]}>
          <group position={[0, 1.44 - 0.24 * low, 0.5]} rotation={[-0.1, 0.1, 0]} scale={0.8}><Built g={clapGeo()} /><group position={[-0.45, 0.09, 0]} rotation={[0, 0, 0.6 * (1 - shut) / 0.75]}><group position={[0, 0.05, 0]}><Built g={clapTop()} /></group></group><Words at={[0, -0.38, 0.03]} h={0.5} color="#FFFFFF">4</Words></group>
        </Man>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.staged)} size={50}>4 բեմադրված վթար</Tag>
    </>
  );
};
// true speeds (teal, a little crash on top) beside the average guesses (lavender, a student on top): first uneven, then almost level
const REAL4 = [32, 48, 64, 64], SAID4 = [61, 58, 64, 58];
const FourPairs: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.15, 1.6, 0], h: 4.2, yaw: 0.3, pitch: 0.08 }, { at: T.whose, dur: 3, c: [0, 1.68, 0], h: 4.15, yaw: 0.05 }, { at: T.guess - 0.2, dur: 1.4, c: [0, 1.85, 0], h: 4.25, yaw: -0.06, pitch: 0.05 }, { at: T.almost, dur: 2.5, c: [0, 1.95, 0], h: 4.0, yaw: 0.03, pitch: 0.05 }]);
  const band = smooth((t - T.almost + 0.1) / 0.5), W4 = 0.43;
  return (
    <>
      <Studio view={cam} {...YARD} at={[0, 1.2, 0]} area={4.6}>
        <Yard t={t} /><RBox at={[0, 0.05, 0]} size={[4.55, 0.12, 0.95]} r={0.03} mat={clay("#F4EFE6")} />
        {REAL4.map((v, i) => {
          const x = (i - 1.5) * 1.09, a = v * KM2 * out3((t - T.real + 0.1 - 0.28 * i) / 0.55), g = SAID4[i] * KM2 * out3((t - T.guess + 0.05 - 0.2 * i) / 0.55), tau = (t - T.whose + 0.2) * (v / 40) - 0.4 * i, nod = band > 0.3 ? Math.sin(t * 5 + i) : 0;
          return (
            <group key={i}>
              <Block at={[x - 0.24, 0.1, 0]} w={W4} h={a} d={0.62} c={SEEN} /><group position={[x - 0.24, 0.1 + a, 0]}><RBox at={[0, 0.025, 0]} size={[0.5, 0.05, 0.7]} r={0.015} mat={clay("#77738A")} /><group position={[0.0, 0.05, 0]} scale={0.135} rotation={[0, 0.25, 0]}><group position={[1.65, 0, -0.75]}><Cars tau={frac(Math.max(0, tau) / 3) * 3} dust={false} /></group></group></group>
              {a > 0.6 ? <Words at={[x - 0.24, 0.1 + a - 0.26, 0.315]} h={0.36} color="#FFFFFF">{String(v)}</Words> : null}
              {g > 0.01 ? <><Block at={[x + 0.24, 0.1, 0]} w={W4} h={g} d={0.62} c={SAID} /><RBox at={[x + 0.24, 0.12 + g, 0]} size={[0.5, 0.05, 0.7]} r={0.015} mat={clay("#F4EFE6")} />
                <Man at={[x + 0.24, 0.145 + g, 0.0]} scale={0.5} look={[KIDS[2], KIDS[1], HERO, KIDS[0]][i]} pose={{ head: { yaw: 0.45 * Math.sin(t * 1.7 + i * 2), roll: 0.08 * nod }, face: { smile: 0.7, brow: 0.4, open: talk(t, T.guess, T.guess + 1.2) }, arms: [REST(-1, 0.1 * nod), { to: [0.24, 1.12, 0.3], pole: [1, -0.7, 0] }] }} eyes={{ yaw: 0.3 * Math.sin(t * 1.7 + i * 2) }} /></> : null}
              {g > 1 ? <Words at={[x + 0.24, 0.1 + g - 0.26, 0.315]} h={0.36} color="#FFFFFF">{String(SAID4[i])}</Words> : null}
            </group>
          );
        })}
        {band > 0.02 ? <RBox at={[-2.2 + 2.2 * band, 0.1 + 61 * KM2, 0.345]} size={[r10(44 * band) / 10 + 0.01, 0.03, 0.02]} r={0.008} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} /> : null}
      </Studio>
      <Tag x={540} y={232} on={pop(t, T.real - 0.15)} size={46} bg="#BFE6DE" line={SEEN}>իսկական արագություն, կմ/ժ</Tag>
      <Tag x={540} y={318} on={pop(t, T.guess - 0.1)} size={46} bg="#E3DAF7" line="#7D66B8">միջին գնահատական, կմ/ժ</Tag>
    </>
  );
};

// ================================================================ only_number: one picture on a long wall, then a second; and a look into the head
const wallGeo = () => build("cw-gwall", (): Part[] => [{ g: BX(18, 7, 0.1), c: "#8FAF9C", at: [0, 3, -0.05] }, { g: BX(18, 1.0, 0.06), c: "#F2E8DA", at: [0, 0.5, 0.03] }, { g: BX(18, 0.07, 0.1), c: "#D9C7B0", at: [0, 1.0, 0.05] }, ...Array.from({ length: 18 }, (_, i): Part => ({ g: BX(0.03, 0.86, 0.02), c: "#D9C7B0", at: [-8.5 + i, 0.5, 0.065] })), { g: BX(18, 0.12, 14.1), c: "#B98A62", at: [0, -0.06, 6.95] }, ...Array.from({ length: 12 }, (_, i): Part => ({ g: BX(18, 0.004, 0.02), c: "#8F6644", at: [0, 0.003, 0.3 + i * 0.55] })), { g: BX(18, 0.16, 0.2, 0.05), c: "#F2E8DA", at: [0, 4.6, 0.08] }]);
const picGeo = () => build("cw-pic", (): Part[] => [{ g: BX(1.62, 1.62, 0.05), c: "#FFF9EE", at: [0, 0, 0] }, ...[[0, 0.84, 1.84, 0.12], [0, -0.84, 1.84, 0.12], [-0.86, 0, 0.12, 1.8], [0.86, 0, 0.12, 1.8]].map(([x, y, w, h]): Part => ({ g: BX(w, h, 0.11, 0.03), c: "#B07A3E", at: [x, y, 0.02] })), { g: BX(1.4, 0.03, 0.03), c: "#6E6676", at: [0, -0.52, 0.03] }]);
const Pic: React.FC<{ at: V3; roll?: number; b: number; year: string; s?: number }> = ({ at, roll = 0, b, year, s = 1 }) => {
  const K = 0.0165;
  return <group position={at} rotation={[0, 0, roll]} scale={s}><Built g={picGeo()} /><Words at={[0, -0.66, 0.03]} h={0.26}>{year}</Words>{[0, 1].map((i) => { const v = i ? b : 51, lo = Math.min(51, v); return <group key={i} position={[-0.33 + 0.66 * i, -0.5, 0.05]}><RBox at={[0, (lo * K) / 2, 0]} size={[0.42, r10(lo * K * 10) / 10, 0.07]} r={0.012} mat={clay(SAID)} />{v > 52 ? <RBox at={[0, lo * K + ((v - lo) * K) / 2, 0]} size={[0.42, r10((v - lo) * K * 10) / 10, 0.07]} r={0.012} mat={clay(PINK)} /> : null}<RBox at={[0, 0.07, 0.045]} size={[0.36, 0.1, 0.03]} r={0.012} mat={gloss(YEL)} /></group>; })}</group>;
};
const RES: ToyLook[] = [{ top: "#4E79A8", hair: "#2C2430", style: "short", skin: "#C98F66", logo: false, legs: "#3E4256" }, { top: "#8AA05A", hair: "#8A5A35", style: "bun", logo: false, legs: "#5A4A5E" }, { top: "#D98A4E", hair: "#2C2430", style: "bob", skin: "#EDB98F", logo: false, legs: "#3E4256" }];
const Gallery: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.y21 + 0.1) / 0.9), up = smooth((t - T.y21 - 0.95) / 0.75), done = smooth((t - T.none + 0.35) / 0.4), py = lerp(1.2, 2.62, up), px = lerp(3.6, 1.02, k), fix = up >= 1 ? 0.05 * Math.exp(-4 * (t - T.y21 - 1.7)) * Math.sin(16 * (t - T.y21)) : 0.04 * Math.sin(t * 9) * (1 - up);
  const cam = shotAt(t, [{ at: 0, c: [-1.02, 2.3, 0], h: 2.7, yaw: 0.1, pitch: 0.03 }, { at: T.num.start, dur: 1.4, c: [-0.9, 2.05, 0], h: 3.6, yaw: 0.0 }, { at: T.y21 - 0.15, dur: 1.3, c: [0.05, 1.98, 0], h: 4.15, yaw: -0.12, pitch: 0.04 }, { at: T.none - 0.6, dur: 1.4, c: [0.02, 2.0, 0], h: 3.75, yaw: 0.04 }]);
  const turn = lerp(Math.PI, 0.35, done), step = Math.sin((t - T.y21) * 15);
  return (
    <>
      <Studio view={cam} {...YARD} bg="#8FAF9C" at={[0, 1.5, 0.6]} area={3.6} keyDir={[-2.8, 5.5, 6]}>
        <Built g={wallGeo()} />
        <Seg a={[-1.02, 3.75, 0.05]} b={[-1.02, 3.45, 0.05]} r={0.012} mat={metal()} /><Pic at={[-1.02, 2.62, 0.1]} b={66} year="1974" roll={0.012 * Math.sin(t * 2)} />
        <Pic at={[px, py, lerp(0.62, 0.1, up)]} b={51} year="2021" roll={fix} />
        <Man at={[px, 0, lerp(1.12, 0.92, up)]} yaw={turn} look={RES[0]} pose={{ ...(k < 1 ? { feet: [{ p: [-0.1 + 0.07 * step, 0.07 * Math.max(0, step), 0] }, { p: [0.1 + 0.07 * step, 0.07 * Math.max(0, -step), 0] }] } : {}), head: { pitch: -0.2 * up * (1 - done), roll: 0.12 * done }, face: { smile: done > 0.5 ? -0.3 : 0.5, brow: 0.8 * done, worry: 0.6 * done, open: 0 }, arms: done > 0.5 ? [{ to: [-0.4, 1.08, 0.24], pole: [-0.5, -1, 0] }, { to: [0.4, 1.08, 0.24], pole: [0.5, -1, 0] }] : [{ to: [-0.3, Math.min(1.7, py - 0.36), 0.3], pole: [-1, -0.4, 0] }, { to: [0.3, Math.min(1.7, py - 0.36), 0.3], pole: [1, -0.4, 0] }] }} hands={done > 0.5 ? [{ i: 0, dir: [-0.8, 0.15, 0.6], up: [0.3, -1, 0.2] }, { i: 1, dir: [0.8, 0.15, 0.6], up: [-0.3, -1, 0.2] }] : [{ i: 0, dir: [0, 1, 0.3], up: [0, 0.3, -1] }, { i: 1, dir: [0, 1, 0.3], up: [0, 0.3, -1] }]} />
        <Man at={[-0.1, 0, 1.05]} yaw={lerp(2.75, 0.3, done)} look={RES[1]} pose={{ head: { pitch: -0.18 * (1 - done), yaw: lerp(-0.3 + 0.6 * k, 0.4, done) }, face: { smile: 0.1, brow: 0.6 }, arms: [{ to: [-0.02, 1.33, 0.22], pole: [-1, -0.8, 0] }, { to: [-0.08, 1.02, 0.24], pole: [1, -0.6, 0] }] }} hands={[{ i: 0, dir: [0.25, 1, 0], up: [0, 0, 1], pose: "fist" }, { i: 1, dir: [-1, 0, 0.2], up: [0, 1, 0.3] }]} eyes={{ yaw: 0.3 * done }} />
        <Man at={[-1.95, 0, 1.15]} yaw={lerp(2.3, 0.5, done)} look={RES[2]} pose={{ head: { pitch: -0.15 * (1 - done), yaw: 0.45 * k }, face: { smile: 0.1, brow: 0.7, open: 0.25 * done }, arms: [REST(-1), { to: [0.12, 1.02, 0.3], pole: [1, -0.6, 0] }] }} hands={[{ i: 1, dir: [-0.8, 0.1, 0.4], up: [0, 1, 0.2] }]} />
      </Studio>
      <Tag p={[-1.02, 3.72, 0.1]} view={cam} dy={-14} on={pop(t, T.one1 - 0.1)} size={54}>մեկ փորձ</Tag>
      <Tag x={540} y={236} on={pop(t, T.none - 0.55)} size={46} bg="#E3DAF7" line="#7D66B8">2021՝ տարբերություն չգտան</Tag>
    </>
  );
};
// ================================================================ the workshop inside the head, seen from behind: two windows are the eyes, a brass pipe comes from the ear
const LID = "#F7CBA6";
const curlsGeo = () => build("cw-curls", (): Part[] => {
  const out: Part[] = [], hair = "#4A3428";
  const ball = (x: number, y: number, z: number, r: number, i: number) => out.push({ g: SP(1), c: hexMix(hair, "#6B4B39", (i % 3) * 0.3), at: [x, y, z], s: [r, r, r * 0.9] });
  for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI, x = -2.75 * Math.cos(a); ball(x, 3.25 + 0.95 * Math.sin(a), 0.75, 0.42 + 0.06 * (i % 2), i); ball(x * 0.86, 3.35 + 1.25 * Math.sin(a), 0.2, 0.5, i + 1); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ball(s * 2.72, 2.85 - i * 0.42, 0.75 - 0.02 * i, 0.37 - 0.02 * i, i); ball(s * 2.95, 2.9 - i * 0.4, 0.2, 0.4 - 0.03 * i, i + 2); }
  return out;
});
const atticGeo = () => build("cw-attic", (): Part[] => {
  const wall = "#5C73A0", skin = LID, wood = "#C08E5E", p: Part[] = [
    { g: BX(4.9, 3.7, 0.1), c: wall, at: [0, 1.75, -1.5] }, { g: BX(0.1, 3.7, 2.4), c: "#506995", at: [-2.42, 1.75, -0.35] }, { g: BX(0.1, 3.7, 2.4), c: "#506995", at: [2.42, 1.75, -0.35] }, { g: BX(4.9, 0.1, 2.4), c: "#E7D6C2", at: [0, 3.6, -0.35] },
    { g: BX(4.9, 0.14, 2.5), c: "#B98A62", at: [0, -0.07, -0.3] }, ...Array.from({ length: 7 }, (_, i): Part => ({ g: BX(4.8, 0.004, 0.02), c: "#8F6644", at: [0, 0.003, -1.3 + i * 0.34] })), { g: BX(4.9, 0.5, 0.06), c: "#E7D6C2", at: [0, 0.25, -1.43] }, { g: BX(4.9, 0.06, 0.1), c: "#CDB89F", at: [0, 0.52, -1.42] },
    // the head round it: skin at the cut, ears, neck
    ...[-1, 1].flatMap((s): Part[] => [{ g: BX(0.3, 3.9, 0.5, 0.12), c: skin, at: [s * 2.6, 1.7, 0.72] }, { g: SP(1), c: skin, at: [s * 3.02, 1.35, 0.55], s: [0.26, 0.48, 0.3] }, { g: SP(1), c: "#E9AE86", at: [s * 3.1, 1.35, 0.72], s: [0.13, 0.3, 0.16] }]),
    { g: BX(5.4, 0.34, 0.5, 0.12), c: skin, at: [0, -0.25, 0.72] }, { g: CY(1.1, 1.4, 40), c: skin, at: [0, -1.0, 0.1] },
  ];
  for (const [x, y, w] of [[-1.72, 2.35, 1.1], [1.72, 2.55, 1.1], [-1.72, 1.55, 1.1]]) p.push({ g: BX(w, 0.06, 0.42, 0.02), c: wood, at: [x, y, -1.22] }, { g: BX(0.05, 0.16, 0.3), c: "#8F6644", at: [x - w * 0.36, y - 0.09, -1.26] }, { g: BX(0.05, 0.16, 0.3), c: "#8F6644", at: [x + w * 0.36, y - 0.09, -1.26] });
  return p;
});
// other memories on the shelves, each under its own little dome: a cake, a hill with a house, a ball, a heart
const domeGeo = () => once("cw-dome", () => new THREE.LatheGeometry([[1, 0], [1, 0.45], [0.96, 0.68], [0.82, 0.9], [0.55, 1.07], [0.25, 1.14], [0, 1.155]].map(([x, y]) => new THREE.Vector2(x, y)), 56));
const glassMat = () => once("cw-domem", () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide,
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
  fragmentShader: "varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, normalize(vV))), 2.2); float s = pow(max(0.0, dot(reflect(-normalize(vec3(-0.45, 0.75, 0.6)), n), normalize(vV))), 60.0); gl_FragColor = vec4(mix(vec3(0.78, 0.92, 1.0), vec3(1.0), f), 0.07 + 0.62 * f + 0.8 * s); }" }));
const Dome: React.FC<{ r: number; h?: number; at?: V3 }> = ({ r, h = r, at = [0, 0, 0] }) => <group position={at}><mesh geometry={domeGeo()} scale={[r, h, r]} material={glassMat()} renderOrder={6} /><mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#D9B25A")}><torusGeometry args={[r, 0.016 * Math.sqrt(r), 10, 56]} /></mesh><Ball at={[0, h * 1.155 + 0.03 * Math.sqrt(r), 0]} r={0.045 * Math.sqrt(r)} mat={metal("#D9B25A")} /></group>;
const tinyGeo = () => build("cw-tiny", (): Part[] => {
  const p: Part[] = [], at = (x: number, y: number, z: number, q: Part[]) => q.forEach((k) => p.push({ ...k, at: [x + (k.at?.[0] ?? 0), y + (k.at?.[1] ?? 0), z + (k.at?.[2] ?? 0)] })), base: Part = { g: CY(0.2, 0.05, 32), c: "#7A4B34", at: [0, 0.025, 0] };
  at(-2.0, 2.38, -1.2, [base, { g: CY(0.12, 0.1, 24), c: "#F7EDE0", at: [0, 0.1, 0] }, { g: CY(0.08, 0.07, 24), c: "#C9825A", at: [0, 0.18, 0] }, ...[0, 1, 2].map((i): Part => ({ g: CY(0.008, 0.08, 8), c: "#5B8DC9", at: [0.04 * Math.cos(i * 2.1), 0.25, 0.04 * Math.sin(i * 2.1)] }))]);
  at(-1.45, 2.38, -1.2, [base, { g: SP(1), c: "#8DBB5E", at: [0, 0.05, 0], s: [0.15, 0.09, 0.13] }, { g: BX(0.08, 0.07, 0.07), c: "#F1E7DE", at: [0.0, 0.16, 0] }, { g: CY(0.07, 0.06, 4, 0.004), c: "#B4604E", at: [0, 0.22, 0], rot: [0, 0.78, 0] }]);
  at(1.45, 2.58, -1.2, [base, { g: CY(0.15, 0.24, 28, 0.004), c: "#8FA6C0", at: [0, 0.17, 0] }, { g: CY(0.055, 0.09, 24, 0.002), c: "#FFFFFF", at: [0, 0.248, 0] }]);
  at(2.0, 2.58, -1.2, [base, { g: SP(1), c: "#E2703A", at: [0, 0.16, 0], s: [0.11, 0.11, 0.11] }]);
  at(-1.95, 1.58, -1.2, [base, stick([0, 0.05, 0], [0, 0.18, 0], 0.015, 0.012, "#8A5F3F"), { g: SP(1), c: "#6FAE4B", at: [0, 0.23, 0], s: [0.1, 0.1, 0.1] }]);
  at(-1.45, 1.58, -1.2, [base, { g: BX(0.16, 0.05, 0.08, 0.02), c: "#5B8DC9", at: [0, 0.12, 0] }, stick([0, 0.12, 0], [0, 0.3, 0], 0.007, 0.007, "#8A5F3F"), { g: BX(0.09, 0.11, 0.006), c: "#FFFFFF", at: [0.05, 0.22, 0] }]);
  return p;
});
const PIPE: V3[] = [[2.75, 1.45, -0.55], [2.2, 1.6, -0.55], [1.85, 2.05, -0.5], [1.5, 2.35, -0.3], [1.2, 2.3, -0.05], [1.1, 2.02, 0.08]];
type AtticP = { t: number; lids?: number; seen?: boolean; ring?: number; pipe?: number; spin?: number; children?: React.ReactNode; shell?: boolean };
const Attic: React.FC<AtticP> = ({ t, lids = 1, seen, ring = 0, pipe = 0, spin, children, shell = true }) => {
  const hand = spin ?? t * 0.1, brass = metal("#D9A94A", { rough: 0.25 });
  return (
    <group>
      <Built g={atticGeo()} />{shell ? <Built g={curlsGeo()} mat={painted(0.8)} /> : null}<Built g={tinyGeo()} />
      {[[-2.0, 2.38], [-1.45, 2.38], [1.45, 2.58], [2.0, 2.58], [-1.95, 1.58], [-1.45, 1.58]].map(([x, y]) => <Dome key={x + y} r={0.19} h={0.3} at={[x, y + 0.05, -1.2]} />)}
      {/* the eyes: windows with lids */}
      {[-0.62, 0.62].map((x, i) => (
        <group key={x} position={[x, 2.42, -1.44]}>
          <mesh material={seen ? film("eye").mat : clay("#DDF0FA", { emissive: "#CFE9F7", glow: 0.8 })} position={[0, 0, 0.012]} geometry={eyeDisc(i)} />
          <mesh material={clay("#FFFFFF", { rough: 0.4, emissive: SEEN, glow: r10(ring) })} castShadow><torusGeometry args={[0.49, 0.06, 16, 60]} /></mesh>
          {seen ? null : <><Seg a={[0, -0.45, 0.03]} b={[0, 0.45, 0.03]} r={0.018} mat={clay("#FFFFFF")} /><Seg a={[-0.45, 0, 0.03]} b={[0.45, 0, 0.03]} r={0.018} mat={clay("#FFFFFF")} /></>}
          <group rotation={[lerp(1.62, -0.62, clamp01(lids)), 0, 0]}><mesh geometry={once("cw-lid", () => new THREE.SphereGeometry(0.53, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(LID, { rough: 0.55 })} scale={[1, 1, 0.62]} castShadow /></group>
        </group>
      ))}
      {/* the ear: a letter pipe */}
      <group position={[0.02 * pipe * Math.sin(t * 50), 0.02 * pipe * Math.cos(t * 43), 0]}><Tube name="cw-pipe" pts={PIPE} r={0.13} mat={brass} /><group position={[1.1, 1.98, 0.09]} rotation={[-0.18, 0, 0.08]}><mesh geometry={once("cw-bell", () => new THREE.LatheGeometry([[0.13, 0.12], [0.14, 0.02], [0.18, -0.08], [0.27, -0.16], [0.29, -0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 40))} material={metal("#D9A94A", { rough: 0.25, side: THREE.DoubleSide })} castShadow /><mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}><torusGeometry args={[0.285, 0.018, 12, 44]} /></mesh></group></group>
      {/* a clock */}
      <group position={[1.72, 1.72, -1.4]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#7A4B34")} castShadow><cylinderGeometry args={[0.27, 0.27, 0.07, 44]} /></mesh><mesh position={[0, 0, 0.04]} material={clay("#FFF9EE")}><circleGeometry args={[0.23, 44]} /></mesh>{Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[0.19 * Math.sin(i * 0.5236), 0.19 * Math.cos(i * 0.5236), 0.045]} r={i % 3 ? 0.009 : 0.016} mat={clay("#2E2933")} shadow={false} />)}<Seg a={[0, 0, 0.05]} b={[0.11 * Math.sin(hand / 12), 0.11 * Math.cos(hand / 12), 0.05]} r={0.012} mat={clay("#2E2933")} shadow={false} /><Seg a={[0, 0, 0.055]} b={[0.17 * Math.sin(hand), 0.17 * Math.cos(hand), 0.055]} r={0.009} mat={clay("#2E2933")} shadow={false} /></group>
      {children}
    </group>
  );
};
// what an eye sees through its window: a round piece of the film's texture
const eyeDisc = (i: number) => once(`cw-eyed${i}`, () => { const g = new THREE.CircleGeometry(0.46, 48), P = g.attributes.position, U = g.attributes.uv; for (let k = 0; k < P.count; k++) U.setXY(k, 0.5 + (i ? 0.02 : -0.02) + (P.getX(k) / 0.92) * 0.66, 0.44 + (P.getY(k) / 0.92) * 0.94); return g; });
const ATTIC: Partial<StudioProps> = { floor: false, bg: "#D8E6EC", ambient: 0.78, shade: 0.8, light: 2.4, keyDir: [-2.4, 4.6, 7] };
// the memory of the crash: the street on a round board; MS its scale
const MS = 0.1;
const Model: React.FC<{ at?: V3; s?: number; tau?: number; colB?: string; burst?: number; dome?: number; yaw?: number; tint?: number; shards?: number; q?: number; ring?: number; t?: number; shine?: number; cs?: number }> = ({ at = [0, 0, 0], s = 1, tau = 9, colB, burst, dome = 1, yaw = -0.42, tint = 0, shards = 0, q = 0, ring = 0, t = 0, shine, cs = 1.25 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <Lathe at={[0, 0, 0]} name="cw-mbase" pts={[[0, 0], [0.9, 0], [0.94, 0.02], [0.94, 0.07], [0.9, 0.095], [0, 0.095]]} mat={clay("#7A4B34", { rough: 0.5, coat: 0.3 })} />
    {ring > 0.02 ? <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(SEEN, { emissive: SEEN, glow: r10(0.3 + 0.7 * ring) })}><torusGeometry args={[0.955, 0.03 * clamp01(ring), 12, 72]} /></mesh> : null}
    <group position={[0, 0.115, 0]} scale={MS}><Town tau={tau} colB={colB} burst={burst} shine={shine} dust={false} cs={cs} />
      {tint > 0.02 ? <mesh position={[-1.4, 0.16, 0.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[tint, tint, 1]} material={fade(YEL, 0.72, { rough: 0.25 })}><circleGeometry args={[3.3, 56]} /></mesh> : null}
      <group position={[-1.5, 0, 1]} scale={cs / 1.25}><group position={[1.5, 0, -1]}>{shards > 0.02 ? <Shards s={shards} /> : null}</group></group>{q > 0.02 ? <group rotation={[0, -yaw, 0]}><QMark at={[-1.1, 2.6 + 0.12 * Math.sin(t * 3), 2.2]} s={1.36 * cs * q} /></group> : null}
    </group>
    {dome > 0.02 ? <Dome r={0.9} h={0.62} at={[0, 0.09 + 1.5 * (1 - dome) * (1 - dome), 0]} /> : null}
  </group>
);
// pieces of glass that nobody mentioned: only their pink outline
const SHARDS: [number, number, number, number][] = [[-3.3, 2.9, 0.62, 0.3], [-1.75, 3.3, 0.5, 1.2], [-0.2, 3.0, 0.66, 2.0], [1.5, 1.9, 0.52, 0.6], [1.25, 3.7, 0.44, 1.7]];
const TRI: [number, number][] = [[-0.55, -0.5], [0.62, -0.32], [0.18, 0.72]];
const triGeo = () => once("cw-tri", () => new THREE.ShapeGeometry(new THREE.Shape(TRI.map(([a, b]) => new THREE.Vector2(a, b)))));
const triMat = () => once("cw-trim", () => new THREE.MeshBasicMaterial({ color: PINK, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
const Shards: React.FC<{ s: number }> = ({ s }) => <>{SHARDS.map(([x, z, r, a], i) => { const k = clamp01(s * 1.6 - i * 0.1); return k <= 0.02 ? null : <group key={i} position={[x, 0.4 + 0.5 * (1 - k), z]} rotation={[-1.1, 0.25 * (i % 3 - 1), a]} scale={r * 1.5 * k}>{TRI.map((p, j) => { const n = TRI[(j + 1) % 3]; return [0, 1, 2].map((m) => { const f = (u: number): V3 => [lerp(p[0], n[0], u), lerp(p[1], n[1], u), 0]; return <Seg key={`${j}${m}`} a={f(m / 3 + 0.05)} b={f(m / 3 + 0.23)} r={0.06} mat={gloss(PINK, { emissive: PINK, glow: 0.35 })} shadow={false} />; }); })}<mesh geometry={triGeo()} material={triMat()} /></group>; })}</>;
const benchGeo = () => build("cw-bench", (): Part[] => [{ g: BX(4.0, 0.09, 1.25, 0.03), c: "#C99A68", at: [0, 0.66, 0.15] }, ...[-1.8, 1.8].flatMap((x) => [-0.3, 0.6].map((z): Part => ({ g: BX(0.12, 0.62, 0.12, 0.02), c: "#95673F", at: [x, 0.31, z] }))), { g: BX(3.4, 0.1, 0.06), c: "#95673F", at: [0, 0.55, 0.68] }, { g: BX(0.9, 0.58, 0.5, 0.03), c: "#95673F", at: [0.36, 0.29, -0.78] }]);
const TOP = 0.705;
const MODELAT: V3 = [-0.92, TOP, 0.16];
const BRAINAT: V3 = [0.36, 0.58, -0.72];
// a counter whose number flips
const Counter: React.FC<{ at: V3; n: number; pink?: boolean; tilt?: number }> = ({ at, n, pink, tilt = 0 }) => (
  <group position={at} rotation={[-0.08, -0.12, 0]}><RBox at={[0, 0.26, 0]} size={[0.86, 0.5, 0.26]} r={0.05} mat={clay("#3E4A66")} /><RBox at={[-0.12, 0.27, 0.12]} size={[0.5, 0.36, 0.04]} r={0.015} mat={clay("#1F2233")} /><group position={[-0.12, 0.27, 0.142]} rotation={[tilt, 0, 0]}><Words at={[0, 0, 0.004]} h={0.42} color={pink ? "#FF8FB3" : "#FFFFFF"}>{String(n)}</Words></group><Words at={[0.29, 0.2, 0.131]} h={0.13} color="#FFFFFF">կմ/ժ</Words></group>
);
const NumberOnly: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.flip + 0.1) / 0.75), n = Math.round(lerp(51, 66, f)), fall = clamp01((t - T.maybe - 0.05) / 0.45), mem = smooth((t - T.not + 0.15) / 0.5), q = pop(t, T.numQ - 0.05) * (1 - ramp(t, T.mem + 0.2, 0.3));
  const py = lerp(1.75, TOP + 0.76, fall * fall), sq = bump(t, T.maybe + 0.5, 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.75, 0], h: 6.0, yaw: 0.05, pitch: 0.06 }, { at: T.maybe - 0.15, dur: 1.15, c: [0.45, 1.35, 0.1], h: 2.75, yaw: -0.1, pitch: 0.12 }, { at: T.not - 0.15, dur: 0.8, c: [-0.5, 1.2, 0.1], h: 2.05, yaw: 0.1, pitch: 0.18 }]);
  return (
    <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3.6}>
      <Attic t={t} lids={0.9 - 0.9 * bump(t, T.maybe + 0.9, 0.2)} pipe={during(t, T.maybe - 0.2, T.maybe + 0.15, 0.1)}>
        <Built g={benchGeo()} /><Model at={MODELAT} t={t} ring={mem * (0.7 + 0.3 * Math.sin(t * 6))} />
        <BrainToy at={BRAINAT} scale={1.08} pose={{ hop: 0.05 * sq, roll: 0.07 * Math.sin(t * 2.3), arms: mem > 0.5 ? [[-0.78, 0.0, 0.62], [-0.02, -0.05, 0.75]] : [[-0.5, 0.18 + 0.1 * f, 0.25], [0.52, 0.12, 0.4]], face: { look: mem > 0.5 ? [-1, -0.6] : [0.9, -0.5], brow: 0.5 + 0.5 * q, worry: 0.7 * f * (1 - mem), smile: mem > 0.5 ? 1 : 0.1, open: sq > 0.1 ? 0.8 : 0, eyes: bump(t, T.numQ + 0.1, 0.16) > 0.2 ? 0.1 : 1 } }} />
        <Counter at={[1.32, TOP + 0.03 * sq, 0.2]} n={n} pink={n > 51} tilt={0.9 * Math.sin(Math.PI * 7 * f) * (f > 0 && f < 1 ? 1 : 0)} />
        {t > T.maybe - 0.05 ? <Plate w="ջախջախվեցին" at={[1.26, py - 0.03 * sq, 0.22]} rot={[-0.05, -0.12, 0.02]} s={0.56 * clamp01((t - T.maybe + 0.05) / 0.12)} glow={0.25} /> : null}
        <QMark at={[0.74, TOP + 1.2, 0.3]} s={0.42 * q} roll={-0.12} />
      </Attic>
    </Studio>
  );
};
// Loftus on her way across the yard to the second experiment
const papersGeo = () => build("cw-papers", (): Part[] => Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.3, 0.018, 0.4), c: i % 2 ? "#FFFFFF" : "#EFE6D8", at: [0.01 * Math.sin(i * 2), i * 0.02, 0.01 * Math.cos(i * 3)], rot: [0, 0.05 * Math.sin(i * 1.7), 0] })));
const Walks: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.she, x = -1.0 + 0.95 * u, w = walk(u * 1.15), wink = bump(t, T.she + 0.62, 0.42);
  const cam = shotAt(t, [{ at: 0, c: [-1.1, 1.32, 0], h: 1.8, yaw: 0.28, pitch: 0.03 }, { at: T.she - 0.1, dur: 1.6, c: [0.45, 1.4, 0], h: 1.6, yaw: 0.02 }]);
  return (
    <>
      <Studio view={cam} {...YARD} at={[0, 1, 0]} area={3.4}>
        <Yard t={t} /><group position={[2.6, 0, -6.5]} rotation={[0, -0.2, 0]}><School signs={[0, 0, 0]} /></group>
        <Loftus at={[x, 0, 0.1]} yaw={0.95} pose={{ hip: w.hip, feet: w.feet, twist: w.twist, lean: 0.05, head: { yaw: -0.75, pitch: -0.02, roll: 0.08 }, face: { smile: 1, brow: 0.8, open: 0 }, arms: [{ to: [-0.15, 1.0, 0.33], pole: [-1, -0.6, 0] }, { to: [0.15, 1.0, 0.33], pole: [1, -0.6, 0] }] }} eyes={{ yaw: -0.28, each: [1 - wink, 1] }} hands={[{ i: 0, dir: [0.5, -0.05, 0.8], up: [0, -1, 0] }, { i: 1, dir: [-0.5, -0.05, 0.8], up: [0, -1, 0] }]}><group position={[0, 1.03, 0.44]} rotation={[0.1, 0, 0]}><Built g={papersGeo()} /></group></Loftus>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.she + 0.05)} size={54}>փորձ 2</Tag>
    </>
  );
};

// ================================================================ glass: 150 people
const Hall150: React.FC<ShotP> = ({ t, T }) => {
  const tau = t - (T.crashW - HIT - 0.05), u = tau - HIT;
  const cam = shotAt(t, [{ at: 0, c: [0, 2.3, 0], h: 7.4, yaw: 0.18, pitch: 0.38 }, { at: T.glass.start - 0.1, dur: 3.2, c: [0, 2.3, -0.6], h: 6.0, yaw: -0.05, pitch: 0.33 }]);
  const people = useMemo(() => Array.from({ length: 150 }, (_, i): Pawn => { const r = Math.floor(i / 15), c = i % 15; return { p: [(c - 7) * 0.52 + (r % 2 ? 0.13 : -0.13), -0.75 + r * 0.05, -1.9 + r * 0.66], s: 0.74, id: 300 + i, yaw: Math.PI - (c - 7) * 0.03 }; }), []);
  return (
    <>
      <Studio view={cam} {...DARKLIGHT} at={[0, 1, 0.6]} area={5.4}>
        <Film tau={Math.max(0, tau)} /><group position={[0, -0.75, -3.6]} scale={1.28}><Built g={darkGeo()} /></group><Shown at={[0, 3.75, -3.35]} w={4.9} />
        {Array.from({ length: 10 }, (_, r) => <RBox key={r} at={[0, -0.95 + r * 0.05, -1.9 + r * 0.66]} size={[9, 0.4, 0.66]} r={0.02} mat={clay(r % 2 ? "#45476E" : "#4E5079")} />)}
        <Crowd people={people.map((q, i) => ({ ...q, p: [q.p[0], q.p[1] + 0.2 * bump(u, 0.05 + 0.1 * random(`hp${i}`), 0.32), q.p[2]] }))} />
        <Throw from={[0.2, 4.6, 5.2]} c={[0, 3.75, -3.3]} w={4.9} h={3.45} o={0.06 + 0.01 * Math.round(Math.sin(t * 23))} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.glass.start + 0.05)} size={58}>150 ուսանող</Tag>
    </>
  );
};
// a school cut open: fifty people on every floor; the sign over each floor is the word they heard
const FH = 1.96, FW = 5.1;
const schoolGeo = () => build("cw-school", (): Part[] => {
  const p: Part[] = [], tuff = "#E6AE9E", trim = "#FBEEE2", walls = ["#BFD3D9", "#C6D8C4", "#CBD0E6"];
  for (let f = 0; f < 3; f++) {
    const y = f * FH;
    p.push({ g: BX(FW, 1.62, 0.1), c: walls[f], at: [0, y + 0.8, -1.3] }, { g: BX(0.24, FH, 3.1), c: tuff, at: [-FW / 2 - 0.12, y + FH / 2, 0.2] }, { g: BX(0.24, FH, 3.1), c: tuff, at: [FW / 2 + 0.12, y + FH / 2, 0.2] }, { g: BX(FW + 0.48, 0.36, 3.2, 0.03), c: tuff, at: [0, y + 1.78, 0.25] }, { g: BX(FW + 0.6, 0.05, 3.3, 0.02), c: trim, at: [0, y + 1.6, 0.27] }, { g: BX(FW, 0.02, 3), c: "#C79A6E", at: [0, y + 0.01, 0.25] },
      { g: BX(1.5, 0.5, 0.05, 0.015), c: "#7A5B4A", at: [0.4, y + 1.24, -1.23] }, { g: BX(1.4, 0.41, 0.05), c: "#3F6B5A", at: [0.4, y + 1.24, -1.22] });
    for (const x of [-1.75, 2.0]) p.push({ g: BX(0.62, 0.62, 0.05), c: "#FFFFFF", at: [x, y + 1.18, -1.24] }, { g: BX(0.52, 0.52, 0.05), c: "#A8D4EA", at: [x, y + 1.18, -1.23] }, { g: BX(0.03, 0.52, 0.06), c: "#FFFFFF", at: [x, y + 1.18, -1.22] });
    for (let r = 0; r < 5; r++) p.push({ g: BX(FW - 0.1, 0.02 + r * 0.16, 0.36), c: r % 2 ? "#B78A5E" : "#A97C52", at: [0, y + (0.02 + r * 0.16) / 2 + 0.01, 0.82 - r * 0.38] });
  }
  const H3 = 3 * FH;
  p.push({ g: BX(FW + 0.9, 0.16, 3.5, 0.05), c: trim, at: [0, H3 + 0.06, 0.25] }, { g: BX(FW + 0.2, 0.4, 2.8, 0.05), c: "#B4604E", at: [0, H3 + 0.3, 0.1] }, { g: BX(1.5, 0.75, 0.6, 0.04), c: tuff, at: [0, H3 + 0.62, 1.0] }, { g: BX(1.7, 0.1, 0.8, 0.03), c: trim, at: [0, H3 + 1.02, 1.0] }, stick([0, H3 + 1.0, 0.7], [0, H3 + 2.1, 0.7], 0.03, 0.025, "#8A919C"), { g: BX(FW + 1.6, 0.14, 4.6, 0.04), c: "#D9C2B4", at: [0, -0.07, 0.7] });
  return p;
});
const YESN = [16, 7, 6]; // by floor from below: smashed, hit, not asked
const SIGNS = ["ջախջախվեցին", "խփվեցին", "չհարցրին"]; // the third group was not asked about the speed
const YESSET = YESN.map((n, f) => { const a = Array.from({ length: 50 }, (_, i) => i).sort((x, y) => random(`ys${f}${x}`) - random(`ys${f}${y}`)).slice(0, n).sort((x, y) => (x % 10) - (y % 10)); return a; });
const shardGeo = () => once("cw-shardg", () => new THREE.ExtrudeGeometry(new THREE.Shape([[-0.4, -0.5], [0.42, -0.3], [0.3, 0.2], [0.02, 0.62], [-0.3, 0.15]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.05));
// yes: for each floor how far its yes-sayers have come forward (0..1 each)
const School: React.FC<{ signs?: number[]; yes?: number[]; t?: number; nod?: number }> = ({ signs = [1, 1, 1], yes = [0, 0, 0], t = 0, nod = 0 }) => (
  <group>
    <Built g={schoolGeo()} />
    <Puff name="cw-flag" pts={[[0, 0], [0.8, 0.0], [0.8, 0.42], [0, 0.42]]} at={[0.02, 3 * FH + 1.62, 0.69]} depth={0.012} bevel={0.006} smooth={false} mat={clay("#5B8DC9")} />
    {[0, 1, 2].map((f) => {
      const Y = YESSET[f], people: Pawn[] = [], ice: { p: V3; s: number; yaw: number }[] = [];
      for (let i = 0; i < 50; i++) {
        const r = Math.floor(i / 10), c = i % 10, j = Y.indexOf(i), k = j < 0 ? 0 : clamp01((yes[f] * (YESN[f] + 4) - j) / 4), e = smooth(k), a: V3 = [(c - 4.5) * 0.485 + (r % 2 ? 0.1 : -0.1), f * FH + 0.03 + r * 0.16, 0.8 - r * 0.38], b: V3 = [-2.26 + Math.max(0, j) * 0.299, f * FH + 0.03, 1.68];
        const x = lerp(a[0], b[0], e), z = lerp(a[2], b[2], e), y = lerp(a[1], b[1], e) + 0.35 * Math.sin(Math.PI * e) + 0.02 * nod * Math.max(0, Math.sin(t * 6 + i)) * (k >= 1 ? 1 : 0);
        people.push({ p: [x, y, z], s: 0.5, id: 500 + f * 50 + i, yaw: 0.12 * Math.sin(t * 0.9 + i), c: k > 0.45 ? PINK : yes[f] > 0 ? hexMix("#B9C2D0", "#9AA6BA", (i % 4) / 3) : undefined });
        if (j >= 0) ice.push({ p: [x, y + 1.05 + 0.02 * Math.sin(t * 4 + j), z + 0.02], s: 0.21 * smooth((k - 0.6) / 0.4) + 0.0001, yaw: 0.5 * Math.sin(t * 1.5 + j) });
      }
      const sw = signs[f], w = SIGNS[f];
      return <group key={f}><Crowd people={people} /><Copies geo={shardGeo()} mat={gloss(PINK, { emissive: PINK, glow: 0.35 })} items={ice} shadow={false} />{sw > 0.02 ? <group position={[-FW / 2 + 0.3 + plateW(w) / 2, f * FH + 1.79, 1.9]}><group><Plate w={w} s={Math.min(1.05, sw)} c={f === 2 ? "#D5D9E2" : YEL} glow={0.15} /></group></group> : null}</group>;
    })}
  </group>
);
const midY = (f: number) => f * FH + 0.95;
const Asked: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 3.0, 0], h: 6.7, yaw: 0.3, pitch: 0.06 }, { at: T.g1 - 0.15, dur: 1.0, c: [0, midY(1) + 0.25, 0], h: 4.5, yaw: 0.1, pitch: 0.08 }, { at: T.g2 - 0.15, dur: 0.7, c: [0, midY(0) + 0.35, 0], h: 4.35, yaw: -0.08, pitch: 0.1 }, { at: T.g3 - 0.2, dur: 0.9, c: [0, midY(2) + 0.3, 0], h: 4.5, yaw: 0.08, pitch: 0.04 }, { at: T.silent + 0.35, dur: 1.1, c: [0, 3.15, 0], h: 6.4, yaw: 0, pitch: 0.05 }]);
  const tag = (a: number, b: number, f: number) => <Tag p={[1.72, f * FH + 1.79, 1.95]} view={cam} on={pop(t, a) * (1 - ramp(t, b, 0.25))} size={50}>50</Tag>;
  return (
    <>
      <Studio view={cam} {...YARD} at={[0, 3, 0.5]} area={5.4}><Yard t={t} /><School t={t} signs={[pop(t, T.sm3 - 0.05), pop(t, T.hit - 0.05), pop(t, T.silent - 0.6)]} /></Studio>
      {tag(T.g1, T.week - 0.3, 1)}{tag(T.g2, T.week - 0.3, 0)}{tag(T.g3, T.week - 0.3, 2)}
    </>
  );
};
// a week goes off the wall; then she asks everybody, also the viewer
const Week: React.FC<ShotP> = ({ t, T }) => {
  const n = 7, dt = 0.16, a0 = T.week + 0.02, tear = Math.min(n, Math.max(0, (t - a0) / dt)), turn = smooth((t - T.all + 0.05) / 0.55), up = smooth((t - T.all - 0.25) / 0.5), near = smooth((t - T.broken + 0.5) / 0.9);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.62, 0.1], h: 2.35, yaw: -0.12, pitch: 0.03 }, { at: T.week, dur: 1.2, c: [-0.22, 1.6, 0.1], h: 2.2, yaw: 0.02 }, { at: T.all + 0.1, dur: 1.4, c: [0.5, 1.4, 0.5], h: 1.5, yaw: 0.06, pitch: 0.04 }, { at: T.saw, dur: 1.3, c: [0.5, 1.4, 0.5], h: 1.36, yaw: 0.0 }]);
  const cur = Math.floor(tear), pull = cur < n ? frac(tear) : 0;
  const pose: ToyPose = { lean: 0.04 + 0.07 * near, head: { yaw: lerp(-0.7, 0, turn), roll: 0.09 * near * Math.sin(t * 1.7), pitch: 0.02 }, face: { smile: 0.35, brow: 0.2 + 0.8 * near, open: talk(t, T.broken, T.saw + 0.6) }, arms: up > 0.05 ? [{ to: [-0.42, lerp(0.85, 1.06, up), 0.33], pole: [-1, -0.5, 0] }, { to: [0.42, lerp(0.85, 1.06, up), 0.33], pole: [1, -0.5, 0] }] : [{ to: [-0.44, 1.42 - 0.3 * pull, 0.06], pole: [-0.4, -1, 0.2] }, REST(1)] };
  return (
    <Studio view={cam} {...YARD} bg="#9DB8C9" at={[0, 1.4, 0.3]} area={2.6} keyDir={[-2.6, 4.6, 6]}>
      <Built g={build("cw-office", (): Part[] => [{ g: BX(14, 6, 0.1), c: "#9DB8C9", at: [0, 2.6, -0.4] }, { g: BX(14, 0.9, 0.06), c: "#EFE3D3", at: [0, 0.45, -0.33] }, { g: BX(14, 0.07, 0.1), c: "#D3BFA6", at: [0, 0.92, -0.31] }, { g: BX(14, 0.1, 14.5), c: "#B98A62", at: [0, -0.05, 6.75] }, { g: BX(1.5, 0.05, 0.3, 0.015), c: "#B07848", at: [1.75, 2.05, -0.2] }, ...["#C06A45", "#5B8DC9", "#6FAE4B", "#7C8AA5", "#E7D6C2", "#C06A45", "#3F6B5A"].map((c, i): Part => ({ g: BX(0.09 + 0.02 * (i % 3), 0.36 + 0.05 * (i % 2), 0.24, 0.01), c, at: [1.2 + i * 0.13, 2.27 + 0.025 * (i % 2), -0.2] })), { g: CY(0.12, 0.2, 24, 0.14), c: "#C9765A", at: [2.25, 2.18, -0.2] }, ...[0, 1, 2, 3, 4].map((i) => stick([2.25, 2.26, -0.2], [2.25 + 0.2 * Math.cos(i * 1.3), 2.62 + 0.05 * (i % 2), -0.2 + 0.1 * Math.sin(i * 1.3)], 0.012, 0.045, i % 2 ? "#5FA04A" : "#83B84E"))])} />
      <Page n={String(Math.min(8, cur + 1 + (cur < n ? 1 : 0)))} at={[-0.62, 1.72, -0.24]} s={0.98} band="#7A5B4A" rings />
      {cur < n ? <group position={[-0.62, 2.26, -0.2]} rotation={[-1.5 * pull * pull, 0, 0.12 * pull]}><Page n={String(cur + 1)} at={[0, -0.54, 0.02]} s={0.98} band="#7A5B4A" /></group> : null}
      {Array.from({ length: n }, (_, i) => { const u = (t - a0 - (i + 1) * dt) / 0.85; if (u <= 0 || u >= 1) return null; return <Page key={i} n={String(i + 1)} at={[-0.7 - 0.9 * u + 0.25 * Math.sin(i * 2), 1.8 - 1.7 * u * u + 0.4 * u, 0.1 + 1.1 * u]} rot={[-1.4 * u, 0.8 * Math.sin(i * 3) * u, 1.6 * u * (i % 2 ? 1 : -1)]} s={0.96} band="#7A5B4A" />; })}
      <Loftus at={[0.5, 0, 0.12]} yaw={lerp(-0.4, 0, turn)} pose={pose} eyes={{ yaw: lerp(-0.4, 0, turn), pitch: 0, open: 0.95 + 0.15 * near, }} hands={up > 0.05 ? [{ i: 0, dir: [0.7, 0.3, 0.3], up: [-0.2, 0.2, -1] }, { i: 1, dir: [-0.7, 0.3, 0.3], up: [0.2, 0.2, -1] }] : [{ i: 0, dir: [-0.8, 0.3, 0.1], up: [0, 0.2, 1], pose: "open" }]}>
        {up > 0.05 ? <group position={[0, lerp(0.75, 1.02, up), 0.47]} rotation={[-0.08, 0, 0.012 * Math.sin(t * 3)]} scale={0.94}><RBox at={[0, 0, 0]} size={[1.2, 0.44, 0.025]} r={0.01} mat={clay("#FFFFFF", { rough: 0.8 })} /><RBox at={[0, 0, -0.006]} size={[1.26, 0.5, 0.02]} r={0.01} mat={clay("#3E4A66")} /><Words at={[0, 0.085, 0.0135]} h={0.155}>Կոտրված ապակի</Words><Words at={[0, -0.09, 0.0135]} h={0.155}>տեսե՞լ եք</Words></group> : null}
      </Loftus>
    </Studio>
  );
};
// back at the crossing, close: every lamp and window is whole, nothing lies on the road
const Loupe: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot, s = 1 }) => <group position={at} rotation={rot} scale={s}><mesh material={metal("#D9B25A")} castShadow><torusGeometry args={[0.13, 0.018, 12, 44]} /></mesh><mesh material={fade("#DDF3FF", 0.32, { rough: 0.03, coat: 1, env: 1.6 })}><circleGeometry args={[0.125, 40]} /></mesh><Seg a={[0, -0.15, 0]} b={[0, -0.36, 0]} r={0.022} mat={clay("#7A4B34")} /></group>;
const Whole: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.noGlass, sh = Math.sin(t * 7) * 0.28, gl = bump(t, T.noGlass + 0.25, 0.8);
  const cam = shotAt(t, [{ at: 0, c: [-1.2, 0.95, 1.3], h: 2.9, yaw: 0.62, pitch: 0.2 }, { at: T.noGlass - 0.1, dur: 1.7, c: [-0.95, 0.9, 1.4], h: 2.55, yaw: 0.38, pitch: 0.17 }]);
  return (
    <>
      <Studio view={cam} {...STREET} at={[-1, 0, 1]} area={6}>
        <Town tau={9} full shine={0.9 * gl} dust={false} />
        <Man at={[0.62, 0, 1.75]} yaw={-0.75} scale={1.05} pose={{ hip: -0.36, lean: 0.36, feet: [{ p: [-0.13, 0, 0.16] }, { p: [0.13, 0, -0.14], pitch: 0.5 }], head: { pitch: -0.12, yaw: 0.45 + sh }, face: { smile: 0.3, brow: 0.9, open: 0 }, arms: [{ to: [-0.12, 0.78, 0.66], pole: [-1, -0.2, 0] }, { to: [0.2, 0.5, 0.42], pole: [1, -0.1, 0] }] }} eyes={{ pitch: -0.1, yaw: 0.3 - 0.1 * Math.sin(u * 3) }} hands={[{ i: 0, dir: [0.1, 0.3, 1], up: [-0.8, 0.5, 0], pose: "fist" }, { i: 1, dir: [0, -0.5, 1], up: [0, 1, 0.4] }]}><Loupe at={[-0.1, 1.02, 0.86]} rot={[-0.1, 1.05, 0]} s={1.05} /></Man>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.noGlass - 0.05)} size={58} bg="#BFE6DE" line={SEEN}>ապակի չկար</Tag>
    </>
  );
};
const Answers: React.FC<ShotP> = ({ t, T }) => {
  const y: number[] = [ramp(t, T.n16 - 0.85, 1.15, (x) => x), ramp(t, T.n7 - 0.65, 0.8, (x) => x), ramp(t, T.n6 - 0.65, 0.75, (x) => x)];
  const cam = shotAt(t, [{ at: 0, c: [0, midY(2) + 0.35, 0], h: 4.4, yaw: -0.16, pitch: 0.06 }, { at: T.yes - 0.1, dur: 1.6, c: [0, midY(2) + 0.2, 0], h: 4.4, yaw: 0.05, pitch: 0.06 }, { at: T.hit2 - 0.35, dur: 0.9, c: [0, midY(1) + 0.25, 0], h: 4.35, yaw: 0.1, pitch: 0.08 }, { at: T.sm4 - 0.35, dur: 0.9, c: [0, midY(0) + 0.4, 0], h: 4.35, yaw: -0.06, pitch: 0.1 }, { at: T.after - 0.25, dur: 1.2, c: [0, 3.05, 0], h: 6.15, yaw: 0.0, pitch: 0.05 }, { at: T.rem, dur: 3.2, c: [0, 2.75, 0], h: 5.7, yaw: -0.05, pitch: 0.06 }]);
  const wide = ramp(t, T.after - 0.1, 0.7), tag = (a: number, f: number, s: string, hot = false) => <Tag p={[1.55, f * FH + 1.79, 1.95]} view={cam} on={pop(t, a)} size={lerp(58, 48, wide)} bg={hot ? "#FFD3E0" : "#FFFFFF"} line={hot ? PINK : undefined}>{s}</Tag>;
  return (
    <>
      <Studio view={cam} {...YARD} at={[0, 3, 0.5]} area={5.4}><Yard t={t} /><School t={t} yes={y} nod={wide} /></Studio>
      {tag(T.n6 - 0.05, 2, "6-ը 50-ից")}{tag(T.n7 - 0.05, 1, "7-ը 50-ից")}{tag(T.n16 - 0.05, 0, "16-ը 50-ից", true)}
      <Tag x={540} y={236} on={pop(t, T.yes) * (1 - ramp(t, T.n6 - 0.3, 0.2))} size={64} bg="#FFD3E0" line={PINK}>«այո»</Tag>
    </>
  );
};
// ================================================================ two_sources: what the eyes brought and what the ear brought later become one model
const Hyp: React.FC<{ on?: number }> = ({ on = 1 }) => <Tag x={540} y={236} on={on} size={52}>վարկած</Tag>;
const EnterHead: React.FC<ShotP> = ({ t, T }) => {
  const open = 0.08 + 0.92 * smooth((t - T.src + 0.15) / 0.5), up = smooth((t - T.hyp) / 0.5), rat = during(t, T.src + 0.2, T.seen, 0.15);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.85, 0], h: 6.0, yaw: 0.1, pitch: 0.05 }, { at: T.two.start - 0.1, dur: 2.6, c: [0.1, 1.5, 0], h: 3.7, yaw: -0.06, pitch: 0.09 }, { at: T.src - 0.3, dur: 1.4, c: [0.35, 1.72, 0], h: 3.2, yaw: 0.05, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3.6}>
        <Attic t={t} lids={open} pipe={rat}><Built g={benchGeo()} /><Model at={MODELAT} t={t} dome={1 - smooth((t - T.src + 0.4) / 0.6)} />
          <BrainToy at={BRAINAT} scale={1.08} pose={{ hop: 0.02 * Math.sin(t * 3), roll: 0.05 * Math.sin(t * 1.9), arms: [[-0.52, 0.05 + 0.32 * up, 0.3], [0.55, 0.05 + 0.32 * up, 0.3]], face: { eyes: 0.15 + 0.85 * smooth((t - T.two.start - 0.5) / 0.4), look: [0.8 * Math.sin(t * 2.6) * up, 0.7 * up], brow: 0.6 * up, smile: 0.7, open: 0 } }} />
        </Attic>
      </Studio>
      <Hyp on={pop(t, T.hyp - 0.15)} />
    </>
  );
};
const Seen: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.seen - 0.35, k = smooth((t - T.seen + 0.1) / 0.35), tau = t - s0;
  const cam = shotAt(t, [{ at: 0, c: [-0.32, 1.62, 0], h: 2.95, yaw: 0.2, pitch: 0.1 }, { at: s0, dur: 1.8, c: [-0.36, 1.5, 0], h: 2.6, yaw: 0.04, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3.2}>
        <Film id="eye" tau={tau} near />
        <Attic t={t} lids={1} seen shell={false} ring={k * 0.6}><Built g={benchGeo()} /><Model at={MODELAT} t={t} tau={tau} dome={0} ring={k} />
          {[-0.62, 0.62].map((x) => <Throw key={x} from={[x, 2.42, -1.38]} c={[MODELAT[0], 0.98, 0.2]} w={1.5} h={0.4} o={0.1} col="#7FF0DC" />)}
          <BrainToy at={[0.62, 0.55, -0.78]} yaw={-0.35} scale={1.08} pose={{ hop: 0.06 * bump(tau, HIT, 0.3), arms: [[-0.6, 0.02, 0.45], [0.5, 0.3, 0.35]], face: { look: [-1, -0.4], brow: 0.8, smile: 0.6, open: tau > HIT ? 0.55 * (1 - clamp01((tau - 1.1) / 0.4)) : 0.1 } }} />
        </Attic>
      </Studio>
      <Hyp /><Tag p={[0.0, 2.42, -1.2]} view={cam} dy={170} on={pop(t, T.sees - 0.1)} size={50} bg="#BFE6DE" line={SEEN}>տեսածը</Tag>
    </>
  );
};
const Heard: React.FC<ShotP> = ({ t, T }) => {
  const a = T.heard + 0.12, y = TOP + 0.13 + drop(t, a, 1.0, 0.36), out = clamp01((t - a + 0.15) / 0.2), jolt = Math.exp(-5 * Math.max(0, t - a - 0.36)) * (t > a + 0.36 ? 1 : 0), rat = during(t, T.heard - 0.3, a + 0.1, 0.08);
  const cam = shotAt(t, [{ at: 0, c: [0.75, 1.62, 0], h: 2.35, yaw: -0.2, pitch: 0.1 }, { at: T.heard - 0.1, dur: 1.4, c: [0.72, 1.3, 0.1], h: 2.05, yaw: -0.02, pitch: 0.14 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0.5, 1, 0]} area={3.2}>
        <Attic t={t} lids={1} shell={false} pipe={rat}><Built g={benchGeo()} /><Model at={MODELAT} t={t} dome={0} />
          <Plate w="ջախջախվեցին" at={[1.0, y, 0.42]} rot={[lerp(0.9, -0.22, clamp01((t - a) / 0.36)), -0.1, lerp(1.2, 0.0, clamp01((t - a) / 0.36)) + 0.06 * jolt * Math.sin(t * 40)]} s={0.72 * out} glow={0.3} />
          <BrainToy at={[0.35, 0.55, -0.78]} yaw={0.25} scale={1.08} pose={{ hop: 0.14 * bump(t, a + 0.36, 0.35), roll: -0.1 * jolt, arms: jolt > 0.15 ? [[-0.55, 0.5, 0.2], [0.55, 0.52, 0.2]] : [[-0.5, 0.05, 0.3], [0.56, 0.1, 0.5]], face: { look: [0.9, t < a ? 0.9 : -0.6], brow: 1, smile: 0.3, open: jolt > 0.15 ? 0.9 : 0.15 } }} />
        </Attic>
      </Studio>
      <Hyp /><Tag p={[1.12, 1.36, 0.4]} view={cam} on={pop(t, T.hears - 0.15)} size={50} bg="#FFE58A">հետո լսածը</Tag>
    </>
  );
};
const Fuse: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.time + 0.05) / 0.75), melt = smooth((t - T.fuse + 0.45) / 0.55), sh = clamp01((t - T.fuse - 0.1) / 0.6), q = pop(t, T.fuse + 0.4);
  const p: V3 = [lerp(1.0, MODELAT[0], go), lerp(TOP + 0.13, TOP + 0.56, Math.sin((Math.PI / 2) * go)) - 0.36 * melt, lerp(0.42, 0.3, go)];
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.45, 0], h: 2.85, yaw: -0.08, pitch: 0.12 }, { at: T.time - 0.1, dur: 1.3, c: [-0.9, 1.36, 0], h: 1.95, yaw: 0.08, pitch: 0.16 }, { at: T.fuse - 0.2, dur: 1.0, c: [-1.02, 0.95, 0.25], h: 1.02, yaw: 0.16, pitch: 0.34 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3}>
        <Attic t={t} lids={0.45} shell={false} spin={(t - T.time) * 14}><Built g={benchGeo()} />
          <Model at={MODELAT} t={t} dome={0} tint={melt} shards={sh} q={q} />
          {melt < 0.97 ? <Plate w="ջախջախվեցին" at={p} rot={[-0.25 - 1.1 * melt, 0, 0.05 * Math.sin(t * 3)]} s={lerp(0.72, 0.46, go) * (1 - 0.55 * melt)} glow={0.3} /> : null}
          <BrainToy at={[lerp(0.36, MODELAT[0] + 0.02, go), 0.58 + 0.14 * go + 0.16 * Math.sin(Math.PI * go), lerp(-0.75, -0.98, go)]} scale={1.08} pose={{ hop: 0.02 * Math.abs(Math.sin(t * 7)), roll: 0.05 * Math.sin(t * 4), arms: [[-0.58, lerp(0.1, 0.04, go) - 0.08 * melt, 0.55], [0.58, lerp(0.1, 0.04, go) - 0.08 * melt, 0.55]], face: { look: [0.1, -1], brow: 0.5, smile: 1, open: 0 } }} />
        </Attic>
      </Studio>
      <Hyp />
    </>
  );
};
// which piece came from where? the brain cannot tell
const WhichOne: React.FC<ShotP> = ({ t, T }) => {
  const s = Math.sin((t - T.hard) * 3.4), side = s > 0 ? 1 : -1, shrug = smooth((t - T.which) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 2.1, yaw: 0.12, pitch: 0.06 }, { at: T.hard - 0.1, dur: 2.4, c: [0, 1.22, 0], h: 1.7, yaw: -0.06, pitch: 0.05 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3}>
        <Attic t={t} lids={0.7} shell={false}><Built g={benchGeo()} />
          <BrainToy at={[0, 0.42, 0.05]} scale={1.1} pose={{ roll: 0.1 * s, hop: 0.03 * shrug, arms: [[-0.62, 0.12 + 0.1 * Math.max(0, -s) + 0.16 * shrug, 0.24], [0.62, 0.12 + 0.1 * Math.max(0, s) + 0.16 * shrug, 0.24]], face: { look: [side * Math.min(1, Math.abs(s) * 1.6) * (1 - shrug), 0.1], brow: 0.8, worry: 0.9, smile: -0.5 } }} />
          <group position={[-0.69, 1.2 + 0.11 * Math.max(0, -s) + 0.18 * shrug, 0.34]} rotation={[0.15, -0.5 + 0.3 * Math.sin(t * 2), 0]} scale={0.17}><Auto c={RED} /></group>
          <group position={[0.68, 1.36 + 0.11 * Math.max(0, s) + 0.18 * shrug, 0.34]} rotation={[0, 0.4 * Math.sin(t * 2.2), 0.2]} scale={0.24}><ShardOne /></group>
        </Attic>
      </Studio>
      <Hyp /><Tag p={[0, 2.0, 0.1]} view={cam} on={shrug} size={56} bg="#FFD3E0" line={PINK}>որը որտեղի՞ց է</Tag>
    </>
  );
};
const ShardOne: React.FC = () => <group scale={0.9}>{TRI.map((p, j) => { const n = TRI[(j + 1) % 3]; return [0, 1, 2].map((m) => { const f = (u: number): V3 => [lerp(p[0], n[0], u), lerp(p[1], n[1], u), 0]; return <Seg key={`${j}${m}`} a={f(m / 3 + 0.05)} b={f(m / 3 + 0.25)} r={0.055} mat={gloss(PINK, { emissive: PINK, glow: 0.35 })} />; }); })}<mesh geometry={triGeo()} material={triMat()} /></group>;

// ================================================================ court: the cheese shop example
const courtGeo = () => build("cw-court", (): Part[] => {
  const w = "#A8724E", d = "#7F5238", l = "#C08C62", p: Part[] = [{ g: BX(14, 7, 0.1), c: "#E9DAC6", at: [0, 3.2, -2.65] }, { g: BX(14, 2.5, 0.08), c: w, at: [0, 1.25, -2.58] }, { g: BX(14, 0.12, 0.16), c: d, at: [0, 2.52, -2.54] }, { g: BX(14, 0.12, 16.8), c: "#8C6A55", at: [0, -0.06, 5.6] }, { g: BX(2.6, 0.02, 6), c: "#3F5E8C", at: [0.1, 0.005, 1.6] }];
  for (let i = -5; i < 6; i++) p.push({ g: BX(0.9, 1.9, 0.04, 0.01), c: l, at: [i * 1.1, 1.3, -2.53] }, { g: BX(0.66, 1.62, 0.05, 0.01), c: w, at: [i * 1.1, 1.3, -2.52] });
  p.push({ g: BX(3.3, 0.36, 1.7, 0.03), c: d, at: [0, 0.18, -1.75] }, { g: BX(2.7, 1.1, 0.5, 0.03), c: w, at: [0, 0.88, -1.15] }, { g: BX(2.86, 0.09, 0.66, 0.03), c: d, at: [0, 1.46, -1.13] }, ...[-0.88, 0, 0.88].map((x): Part => ({ g: BX(0.74, 0.72, 0.05, 0.015), c: l, at: [x, 0.88, -0.9] })));
  // scales of justice on the wall
  p.push({ g: CY(0.62, 0.06, 48), c: d, at: [0, 3.55, -2.55], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.55, 0.07, 48), c: "#F3E3C4", at: [0, 3.55, -2.54], rot: [Math.PI / 2, 0, 0] }, stick([0, 3.2, -2.47], [0, 3.92, -2.47], 0.022, 0.022, "#C9962F"), stick([-0.34, 3.8, -2.47], [0.34, 3.8, -2.47], 0.018, 0.018, "#C9962F"), { g: BX(0.3, 0.04, 0.05, 0.01), c: "#C9962F", at: [0, 3.2, -2.47] });
  for (const s of [-1, 1]) p.push(stick([s * 0.34, 3.8, -2.47], [s * 0.45, 3.5, -2.47], 0.008, 0.008, "#C9962F"), stick([s * 0.34, 3.8, -2.47], [s * 0.23, 3.5, -2.47], 0.008, 0.008, "#C9962F"), { g: SP(1), c: "#C9962F", at: [s * 0.34, 3.48, -2.47], s: [0.13, 0.045, 0.05] });
  for (const s of [-1, 1]) p.push({ g: BX(1.1, 2.3, 0.06, 0.02), c: "#FFFFFF", at: [s * 2.35, 4.15, -2.58] }, { g: BX(0.95, 2.14, 0.06), c: "#BFDFF0", at: [s * 2.35, 4.15, -2.56] }, { g: BX(0.05, 2.14, 0.08), c: "#FFFFFF", at: [s * 2.35, 4.15, -2.55] }, { g: BX(0.95, 0.05, 0.08), c: "#FFFFFF", at: [s * 2.35, 4.35, -2.55] });
  return p;
});
const stallGeo = () => build("cw-stall", (): Part[] => [{ g: BX(1.1, 0.95, 0.07, 0.02), c: "#A8724E", at: [0, 0.48, 0.42] }, { g: BX(0.07, 0.95, 0.85, 0.02), c: "#A8724E", at: [-0.52, 0.48, 0.02] }, { g: BX(0.07, 0.95, 0.85, 0.02), c: "#A8724E", at: [0.52, 0.48, 0.02] }, { g: BX(1.24, 0.08, 0.2, 0.025), c: "#7F5238", at: [0, 0.98, 0.42] }, { g: BX(0.13, 0.08, 0.9, 0.025), c: "#7F5238", at: [-0.53, 0.98, 0.0] }, { g: BX(0.13, 0.08, 0.9, 0.025), c: "#7F5238", at: [0.53, 0.98, 0.0] }, { g: BX(0.8, 0.6, 0.04, 0.015), c: "#C08C62", at: [0, 0.5, 0.46] }]);
const Judge: React.FC<{ hit: number; face?: ToyPose["face"]; yaw?: number }> = ({ hit, face = {}, yaw = 0 }) => (
  <Man at={[0, 0.42, -1.72]} yaw={yaw} look={{ top: "#2F2B3A", legs: "#2F2B3A", hair: "#C9CCD4", style: "bun", logo: false }} pose={{ lean: 0.05, head: { pitch: 0.12 }, face: { smile: 0.1, brow: 0.2, ...face }, arms: [{ to: [-0.34, lerp(1.14, 1.5, hit), 0.34], pole: [-1, -0.4, 0] }, { to: [0.24, 1.12, 0.38], pole: [1, -0.4, 0] }] }} eyes={{ pitch: -0.12 }} onTorso={<><RBox at={[0, 0.36, 0.13]} size={[0.13, 0.22, 0.03]} r={0.02} mat={clay("#FFFFFF")} /><Seg a={[-0.13, 0.5, 0.06]} b={[0.13, 0.5, 0.06]} r={0.035} mat={clay("#FFFFFF")} /></>}
    hands={[{ i: 0, dir: [0.2, 0.5, 0.9], up: [-0.6, 0.6, 0], pose: "fist" }, { i: 1, dir: [-0.5, -0.1, 0.9], up: [0, 1, 0] }]}>
    <group position={[-0.32, lerp(1.17, 1.56, hit), 0.44]} rotation={[lerp(1.45, 0.45, hit), 0, 0.1]}><Seg a={[0, -0.06, 0]} b={[0, 0.3, 0]} r={0.018} mat={clay("#B5773F")} /><group position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]}><mesh geometry={CY(0.07, 0.2, 28)} material={clay("#8C5330", { rough: 0.4, coat: 0.4 })} castShadow />{[-0.07, 0.07].map((y) => <mesh key={y} position={[0, y, 0]} geometry={CY(0.075, 0.025, 28)} material={metal("#D9B25A")} />)}</group></group>
  </Man>
);
const LAWYER: ToyLook = { top: "#3D4A6B", legs: "#2F3954", hair: "#22202B", style: "short", logo: false, shoes: "#2B2530" };
const Suit: React.FC = () => <><RBox at={[0, 0.37, 0.124]} size={[0.11, 0.24, 0.03]} r={0.02} mat={clay("#FFFFFF")} /><Seg a={[0, 0.45, 0.145]} b={[0, 0.25, 0.15]} r={0.014} r2={0.026} mat={clay("#D98A4E")} />{[-1, 1].map((s) => <RBox key={s} at={[s * 0.075, 0.38, 0.13]} size={[0.045, 0.24, 0.025]} r={0.01} rot={[0, 0, s * 0.3]} mat={clay("#2F3954")} />)}</>;
const wedgeGeo = () => build("cw-wedge", (): Part[] => [{ g: once("cw-wg", () => new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.32, 0.0], [0.27, 0.19]].map(([x, y]) => new THREE.Vector2(x - 0.16, y - 0.05))), { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }).translate(0, 0, -0.065)), c: "#F2C766" }, ...[[0.0, 0.0, 0.03], [0.07, 0.04, 0.035], [0.04, -0.03, 0.02], [-0.06, -0.025, 0.018]].map(([x, y, r]): Part => ({ g: SP(1), c: "#CF9E45", at: [x, y, 0.075], s: [r, r, 0.012] }))]);
const COURT: Partial<StudioProps> = { floor: false, bg: "#E9DAC6", ambient: 0.74, shade: 0.8, light: 2.4, keyDir: [-2.8, 6, 6.5] };
const WITX = 1.5;
const Witness2: React.FC<{ pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; yaw?: number; children?: React.ReactNode }> = (p) => <group position={[WITX, 0, 0.1]}><Built g={stallGeo()} /><Man at={[0, 0.1, 0.0]} {...p} /></group>;
const RAILH: HandSpec[] = [{ i: 0, dir: [0.2, -0.15, 1], up: [0, 1, 0.15] }, { i: 1, dir: [-0.2, -0.15, 1], up: [0, 1, 0.15] }];
const RAILA: NonNullable<ToyPose["arms"]> = [{ to: [-0.2, 0.96, 0.33], pole: [-1, -0.4, 0] }, { to: [0.2, 0.96, 0.33], pole: [1, -0.4, 0] }];
const Court: React.FC<ShotP> = ({ t, T }) => {
  const g = T.gavel + 0.2, hit = t < g ? smooth((t - g + 0.6) / 0.35) * (1 - clamp01((t - g + 0.09) / 0.09)) : 0.5 * bump(t, g + 0.12, 0.34), jump = bump(t, g, 0.28);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.75, -0.3], h: 5.2, yaw: 0.3, pitch: 0.1 }, { at: T.court.start, dur: 2.3, c: [0.1, 1.7, -0.3], h: 4.1, yaw: 0.06, pitch: 0.07 }, { at: T.gavel - 0.3, dur: 1.2, c: [0.1, 1.72, -0.5], h: 3.1, yaw: -0.05 }]);
  return (
    <Studio view={cam} {...COURT} at={[0, 1.2, -0.4]} area={4}>
      <Built g={courtGeo()} /><Crowd people={[-2.3, -1.45, -0.6, 0.35, 1.2, 2.1].map((x, i) => ({ p: [x, -0.42 + 0.05 * (i % 2), 2.3 + 0.12 * (i % 3)], s: 0.86, id: 900 + i, yaw: Math.PI + 0.12 * Math.sin(t * 1.1 + i * 2) }))} /><RBox at={[0, 0.55, 1.75]} size={[7, 0.1, 0.12]} r={0.03} mat={clay("#7F5238")} />{[-2.6, -1.3, 0, 1.3, 2.6].map((x) => <RBox key={x} at={[x, 0.27, 1.75]} size={[0.1, 0.54, 0.1]} r={0.02} mat={clay("#A8724E")} />)}<Judge hit={hit} face={{ open: bump(t, g + 0.1, 0.5) * 0.6, brow: 0.5 }} />
      <Witness2 yaw={-0.5} pose={{ head: { yaw: -0.25, pitch: 0.02 }, face: { smile: 0.2, brow: 0.5, worry: 0.5, open: 0.5 * jump }, arms: RAILA, hip: 0.05 * jump }} eyes={{ yaw: -0.25 }} hands={RAILH} />
      <Man at={[-1.35, 0, 0.35]} yaw={0.55 + 0.25 * Math.sin(t * 1.1)} look={LAWYER} onTorso={<Suit />} pose={{ lean: 0.03, head: { yaw: 0.25 }, face: { smile: 0.5, brow: 0.5 }, arms: [{ to: [-0.1, 0.94, 0.3], pole: [-1, -0.5, 0] }, { to: [0.12, 1.0 + 0.05 * Math.sin(t * 2), 0.35], pole: [1, -0.6, 0] }] }} hands={[{ i: 0, dir: [0.8, 0, 0.5], up: [0, 1, 0.3] }, { i: 1, dir: [-0.5, 0.2, 0.8], up: [0, 1, 0] }]} />
    </Studio>
  );
};
const AskCheese: React.FC<ShotP> = ({ t, T }) => {
  const lean = smooth((t - T.cheese + 0.3) / 0.5), wag = Math.sin(t * 5);
  const cam = shotAt(t, [{ at: 0, c: [0.5, 1.7, 0.3], h: 2.9, yaw: -0.3, pitch: 0.05 }, { at: T.book - 0.1, dur: 2.0, c: [0.62, 1.72, 0.3], h: 2.55, yaw: -0.08 }, { at: T.part - 0.2, dur: 2, c: [0.62, 1.75, 0.3], h: 2.35, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} {...COURT} at={[0.4, 1.4, 0]} area={3.2}>
        <Built g={courtGeo()} /><Judge hit={0} face={{ brow: 0.7 }} yaw={0.35} />
        <Man at={[lerp(-0.35, 0.05, lean), 0, 0.62]} yaw={1.0} look={LAWYER} onTorso={<Suit />} pose={{ lean: 0.08 + 0.2 * lean, head: { yaw: 0.05, pitch: -0.1 * lean, roll: 0.06 * wag }, face: { open: talk(t, T.cheese, T.claims - 0.2), smile: 0.8, brow: 0.7 }, arms: [{ to: [-0.22, 1.08 + 0.04 * wag, 0.42], pole: [-1, -0.6, 0] }, { to: [0.16, 0.92, 0.18], pole: [1, -0.5, -0.4] }], feet: [{ p: [-0.1, 0, 0.16] }, { p: [0.1, 0, -0.14], pitch: 0.2 }] }} eyes={{ yaw: 0.05 }} hands={[{ i: 0, dir: [0.25, 0.35, 1], up: [0, -1, 0.4], pose: "open" }, { i: 1, dir: [-0.6, 0, 0.6], up: [0.4, 1, 0] }]}>
          <group position={[-0.19, 1.17 + 0.04 * wag, 0.56]} rotation={[0, -0.95, 0.05]} scale={1.35 * pop(t, T.cheese - 0.3)}><Built g={wedgeGeo()} mat={painted(0.5, { coat: 0.2 })} /></group>
        </Man>
        <Witness2 yaw={-0.75} pose={{ lean: -0.08 * lean, head: { yaw: -0.1, pitch: -0.02 }, face: { smile: -0.1, brow: 0.9, worry: 0.5 }, arms: RAILA }} eyes={{ yaw: -0.2, pitch: -0.08, open: 1.1 }} hands={RAILH} />
        <Plate w="Պանրի խանութի" c="#FFFFFF" at={[0.66, 2.9, 0.6]} s={0.7 * pop(t, T.cheese - 0.05)} glow={0.05} /><Plate w="ո՞ր մասում" at={[0.66, 2.63, 0.64]} s={(0.8 + 0.05 * bump(t, T.part + 0.3, 0.4)) * pop(t, T.part - 0.08)} glow={0.25} /><Plate w="էր ամբաստանյալը" c="#FFFFFF" at={[0.66, 2.36, 0.6]} s={0.7 * pop(t, T.defd - 0.25)} glow={0.05} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.book)} size={48}>հորինված օրինակ</Tag>
    </>
  );
};
// inside the cheese shop: nobody there, until the question hangs somebody into it
const storeGeo = () => build("cw-store", (): Part[] => {
  const p: Part[] = [{ g: BX(9, 6, 0.1), c: "#BCD8CC", at: [0, 2.8, -1.45] }, { g: BX(9, 1.1, 0.06), c: "#F4EADB", at: [0, 0.55, -1.37] }, { g: BX(9, 0.08, 0.1), c: "#8C5F42", at: [0, 1.12, -1.35] }];
  for (let i = 0; i < 14; i++) for (let j = 0; j < 26; j++) p.push({ g: BX(0.5, 0.06, 0.5), c: (i + j) % 2 ? "#F6EEE2" : "#7FA597", at: [-3.25 + i * 0.5, -0.03, -1.2 + j * 0.5] });
  const cols = ["#F2E2B4", "#EFC98A", "#F7EFD9", "#E0A35C", "#D9824E"];
  for (const y of [1.55, 2.2, 2.85]) { p.push({ g: BX(4.6, 0.07, 0.5, 0.02), c: "#A06B45", at: [0, y, -1.12] }); for (let i = 0; i < 8; i++) { const r = 0.15 + 0.07 * random(`cr${y}${i}`), h = 0.12 + 0.14 * random(`ch${y}${i}`), x = -2.0 + i * 0.57, c = cols[Math.floor(random(`cc${y}${i}`) * 5)]; if (random(`cs${y}${i}`) > 0.3) { p.push({ g: CY(Math.round(r * 50) / 50, Math.round(h * 50) / 50, 26), c, at: [x, y + 0.035 + h / 2, -1.1] }); if (h < 0.18) p.push({ g: CY(Math.round(r * 45) / 50, 0.12, 26), c: cols[(i + 2) % 5], at: [x, y + 0.035 + h + 0.06, -1.1] }); } else p.push({ g: CY(Math.round(r * 50) / 50, 0.12, 26), c, at: [x, y + 0.035 + r, -1.12], rot: [1.35, 0, 0] }); } }
  p.push({ g: BX(1.7, 0.86, 0.6, 0.03), c: "#A06B45", at: [-1.45, 0.43, -0.75] }, { g: BX(1.8, 0.07, 0.7, 0.02), c: "#F4EADB", at: [-1.45, 0.89, -0.75] }, { g: CY(0.2, 0.16, 28), c: "#E0A35C", at: [-1.9, 1.0, -0.7] }, { g: CY(0.15, 0.12, 28), c: "#F7EFD9", at: [-1.45, 0.98, -0.65] }, { g: BX(0.34, 0.3, 0.26, 0.03), c: "#5D6880", at: [-0.95, 1.07, -0.75] }, { g: BX(0.36, 0.03, 0.28), c: "#C9CFD8", at: [-0.95, 1.25, -0.75] });
  // the stand of the gorgonzola
  p.push({ g: BX(0.95, 0.62, 0.8, 0.03), c: "#8C5F42", at: [0.95, 0.31, 0.1] }, { g: BX(1.05, 0.06, 0.9, 0.02), c: "#F4EADB", at: [0.95, 0.65, 0.1] }, { g: CY(0.38, 0.32, 44), c: "#F3ECD6", at: [0.95, 0.84, 0.05] }, { g: CY(0.385, 0.05, 44), c: "#C9B58C", at: [0.95, 0.72, 0.05] });
  for (let i = 0; i < 34; i++) { const a = random(`ga${i}`) * Math.PI * 2, top = i % 3 === 0, r = top ? 0.34 * Math.sqrt(random(`gr${i}`)) : 0.378, q = 0.02 + 0.028 * random(`gs${i}`); p.push({ g: SP(1), c: i % 2 ? "#5F86B5" : "#7FA08E", at: [0.95 + r * Math.cos(a), top ? 1.0 : 0.76 + 0.2 * random(`gy${i}`), 0.05 + r * Math.sin(a)], s: top ? [q * 1.5, 0.008, q] : [q * 0.6, q, q * 0.6] }); }
  return p;
});
const Store: React.FC<{ t: number; sign?: number }> = ({ t, sign = 1 }) => (
  <><Built g={storeGeo()} />
    {sign > 0.02 ? <group position={[1.12, 1.0, 0.0]} scale={sign}><Seg a={[0, 0, 0]} b={[0, 0.34, 0]} r={0.012} mat={clay("#8C5F42")} /><RBox at={[0, 0.44, 0]} size={[0.86, 0.22, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><Words at={[0, 0.44, 0.017]} h={0.16}>գորգոնզոլա</Words></group> : null}
    {/* a mouse lives here */}
    <group position={[0.18, 0, 0.62]} rotation={[0, 0.5 + 0.2 * Math.sin(t * 2), 0]} scale={1.1}><Ball at={[0, 0.075, 0]} r={[0.075, 0.07, 0.1]} mat={clay("#A9A3AE", { rough: 0.9 })} /><Ball at={[0, 0.115, 0.095]} r={[0.05, 0.048, 0.06]} mat={clay("#A9A3AE", { rough: 0.9 })} /><Ball at={[0, 0.105, 0.155]} r={0.011} mat={gloss("#2B2530")} />{[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[s * 0.042, 0.165, 0.075]} r={[0.034, 0.036, 0.012]} mat={clay("#D8B3B8")} /><Ball at={[s * 0.022, 0.13, 0.142]} r={0.009} mat={gloss("#2B2530")} shadow={false} /></React.Fragment>)}<Seg a={[0, 0.03, -0.09]} b={[0.09 * Math.sin(t * 3), 0.04, -0.24]} r={0.009} mat={clay("#D8B3B8")} /></group>
  </>
);
// the accused: pink through and through while only the question says he was there; k 1 = as if one had seen him
const Accused: React.FC<{ at: V3; yaw?: number; k: number; pose: ToyPose; hands?: HandSpec[]; eyes?: EyesP; scale?: number }> = ({ k, ...p }) => {
  const m = (c: string, q = PINK) => hexMix(q, c, k), P2 = "#F48DB0";
  return <Man {...p} look={{ skin: m("#F7CBA6", "#FFB3CB"), top: m("#6F7F58"), legs: m("#4A4458", "#D83A6D"), hair: m("#6B4A34", "#D83A6D"), shoes: m("#5A3A2C", P2), style: "short", logo: false }} onHead={<group position={[0, 0.13, -0.01]} rotation={[-0.08, 0, 0]}><mesh geometry={CY(0.31, 0.025, 40)} material={clay(m("#5B4A3C", "#D83A6D"), { rough: 0.85 })} castShadow /><mesh position={[0, 0.09, 0]} geometry={CY(0.21, 0.18, 36, 0.18)} material={clay(m("#5B4A3C", "#D83A6D"), { rough: 0.85 })} castShadow /><mesh position={[0, 0.035, 0]} geometry={CY(0.214, 0.045, 36, 0.21)} material={clay(m("#C06A45", P2))} /></group>} />;
};
const ShopEmpty: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.claims - 0.25) / (T.there - T.claims - 0.15)), y = lerp(2.6, 0, u * u * (3 - 2 * u)), land = t > T.there + 0.1, off = smooth((t - T.there - 0.25) / 0.5), sw = 0.16 * Math.sin((t - T.claims) * 4.2) * (1 - u), sq = bump(t, T.there + 0.08, 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.45, 0], h: 3.6, yaw: 0.22, pitch: 0.06 }, { at: T.claims - 0.1, dur: 2.4, c: [0.05, 1.5, 0], h: 3.0, yaw: -0.05, pitch: 0.06 }]);
  const px = -0.42, py = y + 2.35 + 0.3 * off;
  return (
    <>
      <Studio view={cam} {...COURT} bg="#BCD8CC" at={[0, 1.3, 0]} area={3.2}>
        <Store t={t} />
        <group position={[px, py, 0.25]} rotation={[0, 0, sw]}><Plate w="ո՞ր մասում" s={1.05} glow={0.25} />{[-0.5, 0.5].map((x) => <Seg key={x} a={[x, 0.15, 0]} b={[x, 4, 0]} r={0.014} mat={clay("#8C5F42")} />)}{off < 0.3 ? [-1, 1].map((s) => <Seg key={s} a={[s * 0.45, -0.16, 0]} b={[s * 0.16, -0.98, 0.0]} r={0.012} mat={clay("#8C5F42")} />) : null}</group>
        <Accused at={[px - 0.6 * sw, y - 0.02 * sq, 0.25]} k={0} pose={{ hip: -0.06 * sq, feet: land ? undefined : [{ p: [-0.12, 0.03 + 0.05 * Math.sin(t * 9), 0.05], pitch: 0.5 }, { p: [0.12, 0.03 - 0.05 * Math.sin(t * 9), 0.05], pitch: 0.5 }], head: { yaw: 0.35 * Math.sin(t * 3), pitch: 0.05 }, face: { open: land ? 0.15 : 0.7, brow: 1, worry: 0.7, smile: -0.2 }, arms: land ? [{ to: [-0.4, 1.06, 0.2], pole: [-0.5, -1, 0] }, { to: [0.4, 1.06, 0.2], pole: [0.5, -1, 0] }] : [{ to: [-0.43, 1.12 + 0.05 * Math.sin(t * 11), 0.1], pole: [-0.5, -1, 0] }, { to: [0.43, 1.12 + 0.05 * Math.cos(t * 11), 0.1], pole: [0.5, -1, 0] }] }} eyes={{ yaw: 0.3 * Math.sin(t * 3), pitch: land ? 0 : -0.25, open: 1.1 }} />
      </Studio>
    </>
  );
};
const Cloud: React.FC<{ at: V3; s?: number; t: number; tail?: V3[] }> = ({ at, s = 1, t, tail = [] }) => s <= 0.02 ? null : (
  <><group position={at} scale={s}>{Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * Math.PI * 2; return <Ball key={i} at={[1.0 * Math.cos(a), 0.66 * Math.sin(a), -0.12]} r={[0.33 + 0.05 * (i % 2) + 0.012 * Math.sin(t * 2 + i), 0.31, 0.12]} mat={clay("#FFFFFF", { rough: 0.8, emissive: "#FFFFFF", glow: 0.1 })} shadow={false} />; })}<Ball at={[0, 0, -0.14]} r={[1.05, 0.72, 0.12]} mat={clay("#F4F8FD", { rough: 0.8, emissive: "#FFFFFF", glow: 0.1 })} shadow={false} /></group>{tail.map((p, i) => <Ball key={i} at={p} r={s * (0.09 - 0.022 * i)} mat={clay("#FFFFFF", { rough: 0.8, emissive: "#FFFFFF", glow: 0.1 })} />)}</>
);
const Vow: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.sincere) / 1.1), c = pop(t, T.wit - 0.1), nod = 0.09 * Math.sin((t - T.sincere) * 7) * during(t, T.sincere, T.recall + 0.4, 0.2);
  const cam = shotAt(t, [{ at: 0, c: [0.95, 1.72, 0], h: 2.7, yaw: 0.2, pitch: 0.05 }, { at: T.wit, dur: 3, c: [0.85, 1.82, 0], h: 2.45, yaw: -0.04, pitch: 0.04 }]);
  return (
    <>
      <Studio view={cam} {...COURT} at={[0.6, 1.5, 0]} area={3}>
        <Built g={courtGeo()} />
        <Witness2 yaw={-0.15} pose={{ head: { pitch: 0.02 + nod, roll: -0.08 }, face: { smile: 0.9, brow: 0.6, worry: 0.6 * k, open: talk(t, T.recall - 0.1, T.gorg), blush: 0.7 }, arms: [{ to: [0.05, 1.17, 0.24], pole: [-1, -0.7, 0] }, { to: [0.2, 0.96, 0.33], pole: [1, -0.4, 0] }] }} eyes={{ yaw: -0.18, pitch: 0.14, open: 1.05 }} hands={[{ i: 0, dir: [0.9, 0.35, -0.05], up: [0, 0.1, 1], pose: "flat" }, RAILH[1]]} />
        <Cloud at={[0.42, 2.52, 0.1]} s={0.72 * c} t={t} tail={[[1.12, 2.12, 0.15], [1.26, 1.98, 0.18]]} />
        {c > 0.3 ? <group position={[0.42, 2.14, 0.2]} scale={0.42 * c}><RBox at={[0.62, 0.3, 0]} size={[0.8, 0.6, 0.4]} r={0.03} mat={clay("#8C5F42")} /><mesh position={[0.62, 0.76, 0]} geometry={CY(0.36, 0.3, 40)} material={clay("#F3ECD6")} castShadow />{Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[0.62 + 0.35 * Math.cos(i * 0.36 + 0.1), 0.68 + 0.05 * (i % 4), 0.35 * Math.sin(i * 0.36 + 0.1)]} r={[0.03, 0.035, 0.02]} mat={clay(i % 2 ? "#5F86B5" : "#7FA08E")} shadow={false} />)}<Accused at={[lerp(-0.75, -0.2, k), 0, 0]} k={r10(k)} yaw={0.2} pose={{ face: { smile: 0.4 }, arms: [REST(-1), REST(1)] }} /></group> : null}
      </Studio>
    </>
  );
};
const Gorgonzola: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.62, 1.15, 0], h: 2.4, yaw: -0.2, pitch: 0.08 }, { at: T.gorg - 0.15, dur: 1.6, c: [0.66, 1.17, 0], h: 1.95, yaw: 0.05, pitch: 0.07 }]);
  const wisps: Puffy[] = Array.from({ length: 12 }, (_, i) => { const u = frac(t * 0.35 + i / 12); return { p: [0.6 + 0.09 * Math.sin(i * 2.2 + u * 5), 1.06 + 0.8 * u, 0.12 + 0.1 * Math.cos(i * 3)], r: 0.09 + 0.12 * u, a: 0.42 * Math.sin(Math.PI * u) }; });
  return (
    <>
      <Studio view={cam} {...COURT} bg="#BCD8CC" at={[0.5, 1, 0]} area={2.6}>
        <Store t={t} sign={pop(t, T.gorg - 0.1)} /><Soft pts={wisps} color="#A9C79A" />
        <Accused at={[0.22, 0, 0.12]} yaw={0.3} k={1} pose={{ lean: 0.12, head: { yaw: 0.45, pitch: 0.12, roll: -0.08 }, face: { smile: 0.8, brow: 0.8, blush: 0.5 }, arms: [REST(-1), { to: [0.36, 1.0, 0.24], pole: [0.8, -0.8, 0] }] }} eyes={{ yaw: 0.45, pitch: -0.25 }} hands={[{ i: 1, dir: [0.9, 0.1, 0.3], up: [0, -1, 0.1] }]} />
      </Studio>
    </>
  );
};

// ================================================================ known: a memory is treated as evidence
const Believe: React.FC<ShotP> = ({ t, T }) => {
  const a = T.notSo + 0.12, u = Math.max(0, t - a), ok = smooth((t - a - 0.25) / 0.5), y = 2.52 + 0.02 * Math.sin(t * 4) - 6.5 * u * u;
  const cam = shotAt(t, [{ at: 0, c: [1.2, 1.88, -0.2], h: 2.5, yaw: -0.22, pitch: 0.05 }, { at: T.known.start, dur: 3, c: [1.12, 1.72, -0.2], h: 2.2, yaw: 0.02, pitch: 0.05 }]);
  return (
    <Studio view={cam} {...COURT} at={[0.8, 1.5, 0]} area={3}>
      <Built g={courtGeo()} /><group position={[0.45, 0, 0]}><Judge hit={0} yaw={0.45} face={{ smile: 0.2 + 0.7 * ok, brow: 0.6 }} /></group>
      <Witness2 yaw={-0.12} pose={{ lean: -0.03, head: { pitch: lerp(-0.22, 0.03, ok), roll: 0.05 * Math.sin(t * 2), yaw: -0.12 * ok }, face: { smile: lerp(-0.8, 1, ok), brow: 0.8, worry: 1 - ok, open: ok > 0.5 ? 0 : 0.2 }, arms: ok > 0.5 ? [{ to: [-0.02, 1.14, 0.24], pole: [-1, -0.7, 0] }, { to: [0.2, 0.96, 0.33], pole: [1, -0.4, 0] }] : RAILA }} eyes={{ pitch: lerp(0.38, 0.02, ok), yaw: -0.12 * ok }} hands={ok > 0.5 ? [{ i: 0, dir: [0.9, 0.35, -0.05], up: [0, 0.1, 1], pose: "flat" }, RAILH[1]] : RAILH} />
      {y > -1 ? <X3 at={[WITX + 0.35 * u, y, 0.3 + 0.8 * u]} s={0.95} rot={[1.4 * u, 0, -3.2 * u]} /> : null}
    </Studio>
  );
};
const FOREN: ToyLook = { top: "#EAF1F8", legs: "#EAF1F8", shoes: "#7FA6CE", hair: "#7A5A44", style: "bald", logo: false, sleeve: "#EAF1F8" };
const Hood: React.FC = () => <><mesh geometry={once("cw-hood", () => new THREE.SphereGeometry(0.236, 36, 22, 0, Math.PI * 2, 0, 1.5).rotateX(-0.62))} material={clay("#EAF1F8", { rough: 0.85 })} castShadow /><Ball at={[0, -0.05, -0.05]} r={[0.225, 0.22, 0.2]} mat={clay("#EAF1F8", { rough: 0.85 })} /></>;
const Forensic: React.FC<Omit<ManP, "look" | "onHead">> = (p) => <Man {...p} look={FOREN} onHead={<Hood />} onTorso={<Seg a={[0, 0.02, 0.135]} b={[0, 0.48, 0.125]} r={0.009} mat={clay("#9FB3C9")} shadow={false} />} />;
const BagBox: React.FC<{ at: V3; zip?: number; w?: number; h?: number; label?: boolean }> = ({ at, zip = 0, w = 1.02, h = 1.0, label = true }) => (
  <group position={at}><mesh position={[0, h / 2, 0]} geometry={once(`cw-bag${w}${h}`, () => new THREE.BoxGeometry(w, h, 0.9).translate(0, 0, 0))} material={once("cw-bagm", () => new THREE.MeshPhysicalMaterial({ color: "#E9F6FF", transparent: true, opacity: 0.2, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }))} renderOrder={7} />
    <Built g={build(`cw-bage${w}${h}`, () => [...[-1, 1].flatMap((x) => [-1, 1].map((z) => stick([x * w / 2, 0, z * 0.45], [x * w / 2, h, z * 0.45], 0.007, 0.007, "#FFFFFF"))), ...[-1, 1].flatMap((z) => [stick([-w / 2, 0.005, z * 0.45], [w / 2, 0.005, z * 0.45], 0.007, 0.007, "#FFFFFF"), stick([-w / 2, h, z * 0.45], [w / 2, h, z * 0.45], 0.007, 0.007, "#FFFFFF")])])} mat={painted(0.3, { emissive: "#FFFFFF", glow: 0.25 })} shadow={false} />
    <RBox at={[0, h + 0.03, 0]} size={[w + 0.04, 0.05, 0.12]} r={0.02} mat={clay("#5B8DC9")} /><RBox at={[lerp(-w / 2 + 0.05, w / 2 - 0.05, zip), h + 0.035, 0.07]} size={[0.09, 0.085, 0.05]} r={0.015} mat={gloss("#E4573D")} />
    {label ? <><RBox at={[0, h - 0.1, 0.455]} size={[0.62, 0.15, 0.012]} r={0.005} mat={clay("#FFFFFF")} /><Words at={[0, h - 0.1, 0.463]} h={0.13}>ապացույց</Words></> : null}</group>
);
const tapeGeo = () => build("cw-tape", (): Part[] => [...[-4.2, 2.6].map((x): Part => ({ g: CY(0.045, 1.15, 14), c: "#E8EDF3", at: [x, 0.57, 0] })), ...[-4.2, 2.6].map((x): Part => ({ g: CY(0.16, 0.06, 20), c: "#5D6880", at: [x, 0.03, 0] })), ...Array.from({ length: 24 }, (_, i): Part => ({ g: BX(0.29, 0.13, 0.012), c: i % 2 ? "#FFFFFF" : "#D7403A", at: [-4.05 + i * 0.283, 0.98 - 0.1 * Math.sin((i / 23) * Math.PI), 0], rot: [0, 0, 0] }))]);
const tentGeo = () => build("cw-tent", (): Part[] => [{ g: BX(0.24, 0.3, 0.015), c: "#5B8DC9", at: [0, 0.14, 0.05], rot: [-0.32, 0, 0] }, { g: BX(0.24, 0.3, 0.015), c: "#4A79B3", at: [0, 0.14, -0.05], rot: [0.32, 0, 0] }]);
// he hands his memory over: into the bag it goes, like any other piece of evidence
const SPOT: V3 = [4.0, 0.13, 2.6], SPOTYAW = 0.98;
const CrimeScene: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.scene + 0.15) / 0.95), dn = smooth((t - T.evid + 0.5) / 0.55), jar: V3 = [lerp(-0.36, 0.2, k), lerp(1.04, 1.34, Math.sin((Math.PI / 2) * k)) - 0.82 * dn, 0.24], glow = 0.35 + 0.65 * during(t, T.wmem - 0.3, T.evid, 0.3);
  const w0 = (x: number, y: number, z: number): V3 => [SPOT[0] + x * Math.cos(SPOTYAW) + z * Math.sin(SPOTYAW), SPOT[1] + y, SPOT[2] - x * Math.sin(SPOTYAW) + z * Math.cos(SPOTYAW)];
  const cam = shotAt(t, [{ at: 0, c: w0(-0.35, 1.2, 0), h: 2.2, yaw: SPOTYAW + 0.22, pitch: 0.1 }, { at: T.some, dur: 2.0, c: w0(-0.2, 1.18, 0), h: 1.95, yaw: SPOTYAW + 0.06, pitch: 0.1 }, { at: T.scene - 0.3, dur: 1.6, c: w0(0.06, 1.1, 0), h: 2.35, yaw: SPOTYAW - 0.1, pitch: 0.1 }]);
  const hx = lerp(-0.86, -0.42, k), hy = 1.2, off = smooth((t - T.evid + 0.6) / 0.25), c = Math.cos(hy), n = Math.sin(hy);
  const grip = (x: number, z: number): V3 => { const dx = jar[0] + x - hx, dz = jar[2] + z; return [dx * c - dz * n, jar[1] + 0.0, Math.min(0.47, dx * n + dz * c)]; };
  const L = grip(-0.2, 0.3), R = grip(-0.2, -0.28), stepping = k > 0.02 && k < 0.98 ? walk(hx * 1.7) : null;
  return (
    <Studio view={cam} {...STREET} at={[1.2, 0, 2.2]} area={6.5}>
      <Town tau={9} full dust={false} />
      <group position={w0(-0.2, -0.13, -2.0)} rotation={[0, SPOTYAW, 0]}><Built g={tapeGeo()} at={[0.8, 0, 0]} /></group>
      <group position={SPOT} rotation={[0, SPOTYAW, 0]}>
        {[[-1.25, 0.5, "1"], [1.35, 0.45, "2"]].map(([x, z, m]) => <group key={m as string} position={[x as number, 0, z as number]}><Built g={tentGeo()} /><Words at={[0, 0.15, 0.063]} rot={[-0.32, 0, 0]} h={0.26} color="#FFFFFF">{m as string}</Words></group>)}
        <Man at={[hx, 0, 0]} yaw={hy} pose={{ ...(stepping ? { feet: stepping.feet, hip: stepping.hip } : {}), lean: 0.08 * k, head: { yaw: -0.35, pitch: 0.08 }, face: { smile: 0.5, brow: 0.7, worry: 0.5, open: talk(t, T.some + 0.3, T.scene) * 0.5 }, arms: off < 0.5 ? [{ to: L, pole: [-1, -0.7, 0] }, { to: R, pole: [1, -0.7, 0] }] : [{ to: [-0.12, 1.12, 0.26], pole: [-1, -0.7, 0] }, { to: [0.12, 1.1, 0.26], pole: [1, -0.7, 0] }] }} eyes={{ yaw: -0.05, pitch: -0.12 }} hands={[{ i: 0, dir: [0.3, 0.1, 1], up: [-0.8, -0.5, 0] }, { i: 1, dir: [-0.3, 0.1, 1], up: [0.8, -0.5, 0] }]} />
        <Forensic at={[0.84, 0, 0.0]} yaw={-1.0} pose={{ lean: 0.1 + 0.06 * dn, head: { yaw: 0.3, pitch: 0.08 + 0.1 * dn }, face: { smile: 0.8, brow: 0.5 }, arms: [{ to: [-0.24, 1.14, 0.44], pole: [-1, -0.6, 0] }, { to: [0.22, 1.14, 0.44], pole: [1, -0.6, 0] }] }} eyes={{ pitch: -0.12, yaw: 0.05 }} hands={[{ i: 0, dir: [0.25, -0.15, 1], up: [0, 1, 0.3], temp: -1 }, { i: 1, dir: [-0.25, -0.15, 1], up: [0, 1, 0.3], temp: -1 }]} />
        <group position={jar}><group scale={0.42}><Model t={t} ring={glow} yaw={-0.35} /></group></group>
        <BagBox at={[0.22, 0.44, 0.24]} w={0.94} h={0.66} zip={0} />
      </group>
    </Studio>
  );
};
const labGeo = () => build("cw-lab", (): Part[] => [
  { g: BX(10, 6, 0.1), c: "#A9C4D6", at: [0, 2.6, -1.4] }, { g: BX(10, 0.1, 15.6), c: "#D5DCE4", at: [0, -0.05, 6.2] }, { g: BX(10, 0.95, 0.5), c: "#F1F5F9", at: [0, 0.47, -1.1] }, { g: BX(10, 0.06, 0.6), c: "#6D7F95", at: [0, 0.97, -1.08] }, ...Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.95, 0.7, 0.04, 0.02), c: "#DCE5EE", at: [-4 + i, 0.48, -0.85] })),
  { g: BX(3.0, 0.06, 0.4, 0.015), c: "#6D7F95", at: [-0.9, 2.15, -1.18] }, ...Array.from({ length: 11 }, (_, i): Part => ({ g: CY(0.07 + 0.02 * (i % 3), 0.2 + 0.07 * (i % 4), 20, i % 2 ? 0.035 : 0.07), c: ["#6FB2C9", "#E08A5C", "#8DBB5E", "#7C8AA5", "#C9D6E2"][i % 5], at: [-2.2 + i * 0.26, 2.29 + 0.035 * (i % 4), -1.18] })),
  { g: BX(0.7, 0.42, 0.4, 0.04), c: "#DCE5EE", at: [-1.7, 1.2, -1.05] }, { g: BX(0.36, 0.26, 0.41), c: "#3E4A66", at: [-1.78, 1.22, -1.04] }, { g: CY(0.03, 0.42, 14), c: "#E08A5C", at: [-1.44, 1.24, -0.84], rot: [Math.PI / 2, 0, 0] },
  { g: BX(1.3, 0.85, 0.05, 0.02), c: "#FFFFFF", at: [1.75, 2.35, -1.33] }, { g: BX(1.2, 0.75, 0.05), c: "#4F6B8C", at: [1.75, 2.35, -1.32] }, ...[0, 1, 2, 3].map((i): Part => ({ g: SP(1), c: "#CFE0F0", at: [1.35 + i * 0.27, 2.36 + 0.04 * (i % 2), -1.29], s: [0.09, 0.14 - 0.01 * i, 0.012] })),
]);
const LAB: Partial<StudioProps> = { floor: false, bg: "#A9C4D6", ambient: 0.74, shade: 0.8, light: 2.4, keyDir: [-2.6, 5.4, 6] };
const NoHints: React.FC<ShotP> = ({ t, T }) => {
  const zip = smooth((t - T.right + 0.1) / 0.75), in1 = smooth((t - T.coll - 0.1) / 0.7), stop = smooth((t - T.dirty + 0.12) / 0.2), back = smooth((t - T.lead - 0.35) / 0.7), k = in1 * (1 - 0.35 * back);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 1.4, 0], h: 2.3, yaw: 0.22, pitch: 0.08 }, { at: T.worth, dur: 1.6, c: [-0.3, 1.32, 0], h: 2.05, yaw: 0.05, pitch: 0.1 }, { at: T.coll - 0.1, dur: 0.8, c: [0.24, 1.36, 0], h: 2.5, yaw: -0.08, pitch: 0.08 }]);
  const lx = lerp(2.3, 1.08, k), zx = lerp(-0.86, 0.04, zip);
  return (
    <>
      <Studio view={cam} {...LAB} at={[0, 1.2, 0]} area={3}>
        <Built g={labGeo()} /><Table at={[0.1, 0, 0.42]} w={3.4} d={1.0} color="#EFF3F7" />
        <Forensic at={[-0.42, 0, -0.42]} yaw={0.12 * stop} pose={{ lean: 0.1, head: { yaw: 0.75 * smooth((t - T.dont + 0.15) / 0.25), pitch: 0.14 * (1 - stop) }, face: { smile: stop > 0.4 ? -0.4 : 0.7, brow: stop > 0.4 ? -0.6 : 0.4, worry: 0, open: 0.5 * bump(t, T.dirty + 0.1, 0.5) }, arms: [{ to: [Math.min(-0.05, zx + 0.42 - 0.02), 1.3, 0.42], pole: [-1, -0.2, -0.4] }, { to: stop > 0.02 ? [lerp(0.26, 0.5, stop), lerp(1.3, 1.42, stop), lerp(0.4, 0.32, stop)] : [0.3, 1.2, 0.42], pole: [1, -0.6, -0.2] }] }} eyes={{ yaw: 0.5 * smooth((t - T.dont + 0.15) / 0.25), pitch: -0.16 * (1 - stop) }} hands={[{ i: 0, dir: [0.25, -0.35, 1], up: [0, 1, 0.3], temp: -1, pose: "point" }, { i: 1, dir: stop > 0.3 ? [0.15, 1, 0.2] : [-0.2, -0.3, 1], up: stop > 0.3 ? [-1, 0.1, -0.1] : [0, 1, 0.3], temp: -1, pose: stop > 0.3 ? "flat" : "open" }]} />
        <group position={[-0.42, 0.765, 0.42]}><group scale={0.42}><Model t={t} ring={0.4 * bump(t, T.coll, 0.9)} /></group><BagBox at={[0, 0, 0]} w={0.96} h={0.6} zip={zip} /></group>
        <Man at={[lx, 0, 0.25]} yaw={-0.75} look={LAWYER} onTorso={<Suit />} pose={{ lean: 0.18 * k, head: { yaw: -0.1, roll: 0.1, pitch: 0.02 }, face: { smile: back > 0.3 ? -0.5 : 1, brow: back > 0.3 ? 0.9 : 0.2, worry: 0.8 * back, open: 0 }, arms: [{ to: [-0.24, 1.2, 0.43], pole: [-1, -0.6, 0] }, { to: [0.1, 1.16, 0.45], pole: [1, -0.7, 0] }] }} eyes={{ yaw: -0.3 }} hands={[{ i: 0, dir: [-0.1, 0.2, 1], up: [-0.4, 0.4, -0.8] }, { i: 1, dir: [-0.4, 0.2, 1], up: [0.4, 0.4, -0.8] }]} />
        {in1 > 0.02 ? <Plate w="ո՞ր մասում" at={[lx - 0.4, 1.23 + 0.02 * Math.sin(t * 6), 0.7]} rot={[0, -0.2, 0.12 - 0.3 * back]} s={0.6} glow={0.25} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.right - 0.1)} size={48}>վաղ, առանց հուշող հարցերի</Tag>
    </>
  );
};
// a clean bag, and yet: in the film the car was red
const StillWrong: React.FC<ShotP> = ({ t, T }) => {
  const oh = smooth((t - T.wrong + 0.75) / 0.35), look = Math.sin((t - T.but) * 3.4) > 0 ? -1 : 1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.26, 0.2], h: 2.05, yaw: 0.16, pitch: 0.12 }, { at: T.but - 0.1, dur: 2.4, c: [0, 1.27, 0.2], h: 1.72, yaw: -0.02, pitch: 0.13 }]);
  const p = [[-0.475, 0.92, 0.66], [0.565, 1.02, 0.53]] as V3[];
  return (
    <>
      <Studio view={cam} {...LAB} at={[0, 1.1, 0.2]} area={2.6}>
        <Film id="ph" tau={2.5} near /><Built g={labGeo()} /><Table at={[0, 0, 0.45]} w={3.2} d={1.0} color="#6D87A6" />
        <group position={[-0.5, 0.765, 0.45]}><group scale={0.5}><Model t={t} colB={GREEN} yaw={-0.3} /></group><BagBox at={[0, 0, 0]} w={1.0} h={0.72} zip={1} label={false} /></group>
        <group position={[0.52, 1.1, 0.4]} rotation={[-0.12, -0.1, 0]}><Shown id="ph" w={0.84} frame={SEEN} b={0.05} /><Seg a={[0, -0.2, -0.05]} b={[0, -0.34, -0.22]} r={0.014} mat={metal()} /></group>
        <Man at={[0.02, 0.06, -0.42]} pose={{ lean: 0.12, head: { yaw: 0.3 * look * (1 - oh), pitch: 0.16 * (1 - oh), roll: 0.05 * look }, face: { smile: -0.3, brow: 0.9, worry: oh, open: 0.75 * oh }, arms: oh > 0.3 ? [{ to: [-0.2, 1.47, 0.24], pole: [-1, -0.7, 0] }, { to: [0.2, 1.47, 0.24], pole: [1, -0.7, 0] }] : [{ to: [-0.26, 1.0, 0.36], pole: [-1, -0.5, 0] }, { to: [0.26, 1.0, 0.36], pole: [1, -0.5, 0] }] }} eyes={{ yaw: 0.35 * look * (1 - oh), pitch: -0.3 * (1 - oh), open: 1 + 0.2 * oh }} hands={oh > 0.3 ? [{ i: 0, dir: [0.1, 1, 0.05], up: [-1, 0, 0.2], pose: "flat" }, { i: 1, dir: [-0.1, 1, 0.05], up: [1, 0, 0.2], pose: "flat" }] : RAILH} />
      </Studio>
      <Rings pts={p} view={cam} on={pop(t, T.wrong - 0.9)} />
      <Tag x={540} y={236} on={pop(t, T.wrong - 0.7)} size={50}>սխալ դեռ հնարավոր է</Tag>
    </>
  );
};
const Rings: React.FC<{ pts: V3[]; view: View; on: number }> = ({ pts, view, on }) => on <= 0.02 ? null : <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on) }}>{pts.map((p, i) => { const s = screenOf(p, view); return <ellipse key={i} cx={s.x} cy={s.y} rx={76 * on} ry={58 * on} fill="none" stroke="#FFFFFF" strokeWidth={18} />; })}{pts.map((p, i) => { const s = screenOf(p, view); return <ellipse key={i} cx={s.x} cy={s.y} rx={76 * on} ry={58 * on} fill="none" stroke={PINK} strokeWidth={10} />; })}</svg>;

// ================================================================ long_pointer: the man without new memories, and the star in the mirror
const wardGeo = () => build("cw-ward", (): Part[] => [
  { g: BX(12, 6, 0.1), c: "#BFD0E4", at: [0, 2.7, -1.3] }, { g: BX(12, 1.1, 0.06), c: "#9DB6D2", at: [0, 0.55, -1.23] }, { g: BX(12, 0.07, 0.1), c: "#FFFFFF", at: [0, 1.12, -1.21] }, { g: BX(12, 0.1, 15.5), c: "#D8CFC4", at: [0, -0.05, 6.25] },
  { g: BX(1.5, 1.3, 0.08, 0.02), c: "#FFFFFF", at: [-0.2, 2.5, -1.24] }, { g: BX(1.34, 1.14, 0.08), c: "#D7EEF9", at: [-0.2, 2.5, -1.22] }, { g: BX(0.05, 1.14, 0.1), c: "#FFFFFF", at: [-0.2, 2.5, -1.2] }, { g: SP(1), c: "#8DBB5E", at: [-0.6, 2.12, -1.175], s: [0.24, 0.18, 0.01] }, { g: SP(1), c: "#6FAE4B", at: [0.15, 2.1, -1.17], s: [0.22, 0.2, 0.01] },
  { g: BX(0.95, 0.16, 2.0, 0.05), c: "#FFFFFF", at: [-1.75, 0.6, -0.1] }, { g: BX(0.97, 0.12, 1.3, 0.05), c: "#6F9BC9", at: [-1.75, 0.68, 0.25] }, { g: BX(0.7, 0.16, 0.42, 0.07), c: "#F7F9FC", at: [-1.75, 0.76, -0.8] }, { g: BX(1.0, 0.7, 0.06, 0.02), c: "#AEB9C7", at: [-1.75, 0.85, -1.1] }, ...[-1, 1].flatMap((s): Part[] => [-0.95, 0.85].map((z) => ({ g: CY(0.03, 0.55, 10), c: "#8A919C", at: [-1.75 + s * 0.42, 0.27, z] as V3 }))),
  { g: BX(1.1, 2.25, 0.08, 0.02), c: "#FFFFFF", at: [2.0, 1.12, -1.22] }, { g: BX(0.94, 2.1, 0.08), c: "#8FAFD2", at: [2.0, 1.06, -1.2] }, { g: SP(0.045), c: "#C9CFD8", at: [1.62, 1.05, -1.13] }, { g: BX(0.5, 0.4, 0.09), c: "#E6F3FB", at: [2.0, 1.65, -1.18] },
]);
const Bandage: React.FC = () => <><mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]} scale={[1, 1, 1.9]} material={clay("#FFFFFF", { rough: 0.9 })} castShadow><torusGeometry args={[0.214, 0.026, 12, 48]} /></mesh><Seg a={[-0.2, 0.09, 0.05]} b={[-0.05, 0.225, 0.05]} r={0.03} mat={clay("#FFFFFF", { rough: 0.9 })} /></>;
const PATIENT: ToyLook = { top: "#8FB9DC", legs: "#8FB9DC", shoes: "#5D6880", hair: "#5A4334", style: "short", logo: false };
const Doc: React.FC<Omit<ManP, "look">> = (p) => <Man {...p} look={{ top: "#FFFFFF", legs: "#3E4A66", hair: "#8A5A35", style: "bob", logo: false }} onTorso={<><CoatFront shirt="#C06A45" /><group position={[0, -0.842, 0]}><CoatSkirt /></group></>} />;
const Again: React.FC<ShotP> = ({ t, T }) => {
  const p0 = T.point.start, a = T.lost - 0.25, b = T.newE + 0.35, go = smooth((t - a) / 0.85), come = smooth((t - b) / 0.85), x = 0.43 + 2.3 * go * (1 - come), moving = (t > a && t < a + 0.8) || (t > b && t < b + 0.8);
  const yaw = t < a + 0.05 || t > b - 0.15 ? -Math.PI / 2 : Math.PI / 2, shake = (t < a || t > b + 0.7) ? 0.045 * Math.sin(t * 13) : 0, held = t < a || t > b + 0.7, w = walk(x * 1.25), joy = held ? 1 : 0, blank = during(t, a + 0.35, b + 0.25, 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.45, 0], h: 3.1, yaw: 0.2, pitch: 0.05 }, { at: p0, dur: 2.4, c: [0.02, 1.5, 0], h: 2.65, yaw: 0.02, pitch: 0.05 }, { at: b, dur: 1.6, c: [0.02, 1.5, 0], h: 2.35, yaw: -0.08 }]);
  const mem = pop(t, T.op - 0.1) * (1 - ramp(t, a + 0.75, 0.3)), burst = clamp01((t - a - 0.8) / 0.6);
  return (
    <>
      <Studio view={cam} {...LAB} bg="#BFD0E4" at={[0, 1.2, 0]} area={3.2}>
        <Built g={wardGeo()} />
        <Page n={t > b + 0.1 ? "2" : "1"} at={[1.05, 2.5, -1.2]} s={0.5} band="#5B8DC9" rings />
        <Man at={[-0.43, 0, 0]} yaw={Math.PI / 2} look={PATIENT} onHead={<Bandage />} pose={{ lean: 0.05 * joy, head: { yaw: -0.5 * blank - 0.25, pitch: 0.02, roll: 0.1 * blank }, face: { smile: blank > 0.4 ? -0.1 : 1, brow: 0.3 + 0.6 * joy, open: held ? talk(t, p0, p0 + 1.3) + talk(t, b + 0.7, b + 2.2) : 0, blush: 0.5 * joy + 0.2 }, arms: [held ? { to: [-0.02, 1.02 + shake, 0.42], pole: [-1, -0.8, 0] } : { to: [-0.16, 0.92, 0.2], pole: [-1, -0.8, 0] }, REST(1)] }} eyes={{ yaw: -0.2 - 0.3 * blank * Math.sin(t * 3), pitch: 0.1 * blank, open: blank > 0.4 && Math.sin(t * 5) > 0.92 ? 0.1 : 1 }} hands={[{ i: 0, dir: [0.15, 0.05, 1], up: [-1, 0.3, 0], pose: "open" }]} />
        <Doc at={[x, 0, 0]} yaw={yaw} pose={{ ...(moving ? { hip: w.hip, feet: w.feet } : {}), head: { yaw: held ? 0.25 : 0, pitch: 0.02 }, face: { smile: 0.8, brow: t > b ? 0.9 : 0.3, worry: t > b + 0.7 ? 0.6 : 0 }, arms: [held ? { to: [-0.02, 1.02 + shake, 0.42], pole: [-1, -0.8, 0] } : REST(-1, 0.2 * Math.sin(x * 8)), REST(1)] }} eyes={{ yaw: held ? 0.2 : 0 }} hands={[{ i: 0, dir: [0.15, 0.05, 1], up: [-1, 0.3, 0], pose: "open" }]} />
        {/* the new memory: her face over his head; it does not stay */}
        <Cloud at={[-0.62, 2.52, 0]} s={0.42 * mem} t={t} tail={mem > 0.3 ? [[-0.5, 2.12, 0.02], [-0.46, 2.0, 0.02]] : []} />
        {mem > 0.2 ? <group position={[-0.62, 2.48, 0.05]} scale={0.85 * mem}><Ball at={[0, 0, 0]} r={0.2} mat={clay("#F7CBA6")} /><Ball at={[0, 0.05, -0.04]} r={[0.225, 0.2, 0.2]} mat={clay("#8A5A35", { rough: 0.8 })} />{[-1, 1].map((s) => <React.Fragment key={s}><Seg a={[s * 0.18, 0.05, 0]} b={[s * 0.17, -0.16, 0]} r={0.055} mat={clay("#8A5A35", { rough: 0.8 })} /><Ball at={[s * 0.07, 0.0, 0.19]} r={0.02} mat={gloss("#2B2530")} shadow={false} /></React.Fragment>)}<Seg a={[-0.04, -0.085, 0.185]} b={[0.04, -0.085, 0.185]} r={0.009} mat={gloss("#2B2530")} shadow={false} /></group> : null}
        {burst > 0.01 && burst < 1 ? <Copies geo={SP(1)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.2 })} shadow={false} items={Array.from({ length: 22 }, (_, i) => { const q = i * 2.4, d = 0.15 + (0.45 + 0.35 * random(`bb${i}`)) * out3(burst); return { p: [-0.62 + d * Math.cos(q), 2.5 + d * 0.8 * Math.sin(q) - 0.3 * burst * burst, 0.1] as V3, s: 0.05 * (1 - burst) }; })} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, p0 + 0.1)} size={46}>նկարազարդում</Tag>
    </>
  );
};
// a five-pointed star between two outlines, drawn better every day
const starPts = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; return [q * Math.cos(a), q * Math.sin(a)]; });
const starMat = (wob: number, mirror = false) => canvasMat(`cw-star${wob}${mirror}`, 512, 512, (g) => {
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 512); g.translate(256, 276); if (mirror) g.scale(1, -1);
  g.lineJoin = "round"; g.strokeStyle = "#9AA6B8"; g.lineWidth = 7;
  for (const r of [228, 172]) { g.beginPath(); starPts(r).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); }
  g.strokeStyle = "#2F6FC0"; g.lineWidth = 13; g.lineCap = "round"; g.beginPath();
  const P = starPts(200), n = 26;
  for (let i = 0; i <= 10; i++) { const [a, b] = P[i % 10], [c, d] = P[(i + 1) % 10]; if (i === 10) break; for (let k = 0; k < n; k++) { const u = k / n, L = Math.hypot(c - a, d - b), o = wob * (34 * Math.sin(k * 0.9 + i * 2.1) + 26 * Math.sin(k * 2.3 + i) + 30 * (random(`sw${i}${Math.floor(k / 3)}`) - 0.5)); const x = lerp(a, c, u) + (-(d - b) / L) * o, y = lerp(b, d, u) + ((c - a) / L) * o; if (i === 0 && k === 0) g.moveTo(x, y); else g.lineTo(x, y); } }
  g.closePath(); g.stroke();
});
const WOB = [0.72, 0.3, 0.04];
const studyGeo = () => build("cw-study", (): Part[] => [{ g: BX(12, 6, 0.1), c: "#C9B8D9", at: [0, 2.7, -1.1] }, { g: BX(12, 0.95, 0.06), c: "#F3EADF", at: [0, 0.47, -1.03] }, { g: BX(12, 0.07, 0.1), c: "#D3C2AE", at: [0, 0.96, -1.01] }, { g: BX(12, 0.1, 15.3), c: "#A97C52", at: [0, -0.05, 6.35] }, { g: BX(2.6, 0.07, 1.0, 0.02), c: "#D9A877", at: [0, 0.74, 0.1] }, ...[-1.15, 1.15].flatMap((x) => [-0.3, 0.5].map((z): Part => ({ g: BX(0.07, 0.72, 0.07), c: "#8C5F42", at: [x, 0.36, z] }))), { g: CY(0.07, 0.17, 20), c: "#5B8DC9", at: [0.95, 0.86, -0.2] }, stick([0.95, 0.85, -0.2], [0.99, 1.1, -0.18], 0.012, 0.012, "#E08A5C"), stick([0.94, 0.85, -0.2], [0.9, 1.08, -0.2], 0.012, 0.012, "#6FAE4B")]);
const Star: React.FC<ShotP> = ({ t, T }) => {
  const d = [T.day - 0.1, T.day + 0.85, T.mirror + 0.55], cur = t > d[2] ? 2 : t > d[1] ? 1 : 0, a = t * 5.2, pt = [0.13 * Math.cos(a), 0.11 * Math.sin(a * 0.8)], wow = smooth((t - d[2] - 0.35) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.42, 0], h: 3.0, yaw: -0.22, pitch: 0.1 }, { at: T.yet, dur: 3.4, c: [0.02, 1.58, 0], h: 2.45, yaw: 0.05, pitch: 0.08 }]);
  return (
    <Studio view={cam} {...LAB} bg="#C9B8D9" at={[0, 1.2, 0.1]} area={3}>
      <Built g={studyGeo()} />
      {[0, 1, 2].map((i) => { const s = pop(t, d[i]); return s <= 0.02 ? null : <group key={i} position={[-0.95 + i * 0.95, 2.42, -1.0]} rotation={[0, 0, 0.03 * (1 - i)]} scale={s}><RBox at={[0, 0, 0]} size={[0.86, 1.0, 0.02]} r={0.006} mat={clay("#FFFFFF", { rough: 0.9 })} /><mesh position={[0, 0.06, 0.013]} scale={[0.76, 0.76, 1]} material={starMat(WOB[i])}><planeGeometry args={[1, 1]} /></mesh><Words at={[0, -0.39, 0.014]} h={0.17}>{`օր ${i + 1}`}</Words><Ball at={[0, 0.46, 0.02]} r={0.028} mat={gloss("#E4573D")} /></group>; })}
      {/* the mirror shows the sheet; a board hides it from his eyes */}
      <group position={[-0.78, 0.78, 0.05]} rotation={[0, 0.85, 0]}><RBox at={[0, 0.42, 0]} size={[0.8, 0.8, 0.05]} r={0.03} mat={clay("#8C5F42")} /><mesh position={[0, 0.42, 0.03]} material={clay("#DCEBF5", { rough: 0.05, metal: 0.3, env: 1.4 })}><planeGeometry args={[0.7, 0.7]} /></mesh><mesh position={[0, 0.4, 0.034]} scale={[0.6, 0.6, 1]} material={starMat(WOB[cur], true)}><planeGeometry args={[1, 1]} /></mesh><RBox at={[0, 0.02, 0]} size={[0.5, 0.05, 0.3]} r={0.02} mat={clay("#8C5F42")} /></group>
      <mesh position={[0.05, 0.779, 0.2]} rotation={[-Math.PI / 2, 0, 0.1]} material={starMat(WOB[cur])}><planeGeometry args={[0.5, 0.5]} /></mesh>
      <group position={[0.12, 0.78, 0.14]}><RBox at={[0.1, 0.36, -0.02]} size={[0.5, 0.025, 0.5]} r={0.01} rot={[0, 0, -0.16]} mat={clay("#E9DCC8")} />{[-0.24, 0.24].map((z) => <Seg key={z} a={[0.3, 0, z - 0.02]} b={[0.32, 0.33, z - 0.02]} r={0.014} mat={metal()} />)}</group>
      <Chair at={[0.98, 0, 0.1]} yaw={-Math.PI / 2} color="#5B8DC9" />
      <Man at={[0.98, 0, 0.12]} yaw={-Math.PI / 2 + 0.25} look={PATIENT} onHead={<Bandage />} pose={{ hip: -0.335, lean: 0.14 - 0.12 * wow, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], head: { yaw: 0.0 + 0.55 * wow, pitch: 0.08 - 0.1 * wow }, face: { smile: 0.2 + 0.8 * wow, brow: 0.2 + 0.8 * wow, open: 0.6 * wow }, arms: [{ to: [-0.12, 0.86, 0.36], pole: [-1, -0.4, 0] }, { to: [0.1 + pt[1] * 0.5, 0.88, 0.44 + pt[0] * 0.2], pole: [1, -0.4, 0] }] }} eyes={{ pitch: 0.02, yaw: 0.05 }} hands={[{ i: 0, dir: [0.2, -0.1, 1], up: [0, 1, 0.1] }, { i: 1, dir: [0, -0.3, 1], up: [0.4, 1, 0.2], pose: "fist" }]} />
    </Studio>
  );
};
const LongVideo: React.FC<ShotP> = ({ t, T }) => {
  const dn = out3((t - T.see + 0.25) / 0.45), s = pop(t, T.long - 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.7, 0], h: 3.7, yaw: 0.12, pitch: 0.05 }, { at: T.see - 0.1, dur: 2.4, c: [0, 1.62, 0.2], h: 3.0, yaw: -0.03, pitch: 0.05 }]);
  return (
    <>
      <Studio view={cam} {...ATTIC} at={[0, 1.2, 0]} area={3.4}>
        <Attic t={t} lids={0.6} shell={false}>
          <group position={[0, lerp(4.4, 2.1, dn), 0.56]}><RBox at={[0, 0.94, 0]} size={[3.1, 0.12, 0.14]} r={0.05} mat={clay("#3E4A66")} /><RBox at={[0, 0, 0]} size={[2.9, 1.76, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.012]} size={[2.72, 1.58, 0.03]} r={0.01} mat={clay("#4B3F7A")} /><RBox at={[0, -0.92, 0]} size={[3.0, 0.06, 0.06]} r={0.02} mat={clay("#3E4A66")} />
            <Words at={[0, 0.52, 0.03]} h={0.34} color="#FFFFFF">Ապուշ ուղեղը</Words><Words at={[0, -0.55, 0.03]} h={0.27} color="#FFE58A">#2 Հիշողություն</Words>
            <group scale={0.9 + 0.1 * s + 0.04 * Math.sin(t * 6)} position={[0, -0.02, 0.05]}><mesh rotation={[Math.PI / 2, 0, 0]} geometry={CY(0.3, 0.06, 44)} material={gloss(PINK, { emissive: PINK, glow: 0.2 })} castShadow /><mesh position={[0.03, 0, 0.045]} material={clay("#FFFFFF")} geometry={once("cw-play", () => { const g = new THREE.ShapeGeometry(new THREE.Shape([[-0.1, -0.15], [0.16, 0], [-0.1, 0.15]].map(([a, b]) => new THREE.Vector2(a, b)))); return g; })} /></group></group>
          <BrainToy at={[-0.7, 0.1, 0.95]} yaw={0.3} scale={1.05} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 5)) * s, arms: [[-0.52, 0.1, 0.2], [0.52, 0.5 + 0.05 * Math.sin(t * 6), 0.1]], face: { look: [0.5, 0.8 * (1 - s)], smile: 1, brow: 0.7, open: 0.4 * s } }} />
          <group position={[0.8, 0.1, 0.95]}><Lathe at={[0, 0, 0]} name="cw-pop" pts={[[0, 0], [0.17, 0], [0.24, 0.5], [0, 0.5]]} mat={clay("#E4573D")} />{[0, 1, 2, 3, 4, 5].map((i) => <Seg key={i} a={[0.172 * Math.sin(i * 1.05), 0.02, 0.172 * Math.cos(i * 1.05)]} b={[0.238 * Math.sin(i * 1.05), 0.48, 0.238 * Math.cos(i * 1.05)]} r={0.03} mat={clay("#FFFFFF")} shadow={false} />)}<Copies geo={SP(1)} mat={clay("#FFF3D4", { rough: 0.9 })} items={Array.from({ length: 24 }, (_, i) => ({ p: [0.2 * Math.sqrt(i / 24) * Math.cos(i * 2.4), 0.53 + 0.1 * (1 - i / 24), 0.2 * Math.sqrt(i / 24) * Math.sin(i * 2.4)] as V3, s: 0.055 }))} /></group>
        </Attic>
      </Studio>
      <Tag x={540} y={250} on={s} size={58} bg={YEL}>▶ երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway
const camcGeo = () => build("cw-camc", (): Part[] => [{ g: BX(0.62, 0.36, 0.3, 0.04), c: "#4F5B78", at: [0, 0.2, 0] }, { g: CY(0.11, 0.2, 28), c: "#2B2C3C", at: [0.4, 0.2, 0], rot: [0, 0, Math.PI / 2] }, { g: CY(0.085, 0.03, 28), c: "#9CCBEA", at: [0.505, 0.2, 0], rot: [0, 0, Math.PI / 2] }, { g: CY(0.17, 0.1, 32), c: "#6D7B9C", at: [-0.16, 0.5, 0], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.17, 0.1, 32), c: "#6D7B9C", at: [0.17, 0.5, 0], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.05, 0.12, 20), c: "#2B2C3C", at: [-0.16, 0.5, 0], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.05, 0.12, 20), c: "#2B2C3C", at: [0.17, 0.5, 0], rot: [Math.PI / 2, 0, 0] }, { g: SP(1), c: "#E4573D", at: [-0.22, 0.3, 0.155], s: [0.03, 0.03, 0.015] }]);
const NotTape: React.FC<ShotP> = ({ t, T }) => {
  const x = pop(t, T.isnt - 0.08), f = Math.max(0, t - T.isnt - 0.42), cam = shotAt(t, [{ at: 0, c: [0.15, 1.35, 0], h: 2.6, yaw: 0.2, pitch: 0.1 }, { at: T.take.start, dur: 2.4, c: [0.12, 1.3, 0], h: 2.2, yaw: -0.05, pitch: 0.1 }]);
  const no = 0.35 * Math.sin((t - T.isnt) * 13) * during(t, T.isnt - 0.05, T.isnt + 0.8, 0.12);
  return (
    <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3}>
      <Attic t={t} lids={0.95} shell={false}><Built g={benchGeo()} /><Model at={[-0.98, TOP, 0.1]} t={t} s={0.92} />
        <BrainToy at={[0.12, 0.4, -0.75]} yaw={no} scale={1.08} pose={{ arms: [[-0.5, 0.1, 0.3], [0.6, lerp(0.02, 0.2, x), 0.42]], face: { look: [0.8 * (1 - x), -0.3], smile: x > 0.5 ? 0.3 : 0.8, brow: 0.6, open: 0 } }} />
        <group position={[1.0 + 0.55 * f, TOP - 5.5 * f * f + (f > 0 ? 0.6 * f : 0), 0.3 + 0.3 * f]} rotation={[0.8 * f, -0.5, -3.4 * f]}><group rotation={[0, 0, 0]}><Built g={camcGeo()} mat={painted(0.4, { env: 0.8, coat: 0.4 })} /><X3 at={[0.02, 0.34, 0.24]} s={0.85 * x} /></group></group>
      </Attic>
    </Studio>
  );
};
const Rebuild: React.FC<ShotP> = ({ t, T }) => {
  const b = smooth((t - T.recallV + 0.15) / 1.0) * (1 - smooth((t - T.again + 0.1) / 1.15)), done = bump(t, T.again + 1.05, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.38, 0], h: 2.55, yaw: 0.25, pitch: 0.14 }, { at: T.recallV - 0.1, dur: 3.4, c: [-0.05, 1.34, 0], h: 2.2, yaw: -0.2, pitch: 0.16 }]);
  const w = Math.sin(t * 6);
  return (
    <Studio view={cam} {...ATTIC} at={[0, 1, 0]} area={3}>
      <Attic t={t} lids={0.3 + 0.6 * (1 - b)} shell={false}><Built g={benchGeo()} />
        <Model at={[0, TOP, 0.22]} t={t} burst={b} dome={0} yaw={-0.42 + 0.5 * b} s={1.12} ring={done} />
        <BrainToy at={[0, 0.66, -0.98]} scale={1.08} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 6)), roll: 0.07 * w, arms: [[-0.56, 0.38 + 0.13 * w, 0.2], [0.56, 0.38 - 0.13 * w, 0.2]], face: { look: [0.6 * w, 0.1], smile: 0.9, brow: 0.6, eyes: b > 0.5 ? 0.12 : 1, open: 0.3 * done } }} />
      </Attic>
    </Studio>
  );
};
// at the crossing again: he tells it, and the word is in the story
const Tell: React.FC<ShotP> = ({ t, T }) => {
  const c = pop(t, T.qw - 0.3), wd = smooth((t - T.bw + 0.15) / 0.5), sh = clamp01((t - T.chg2) / 0.7), big = smooth((t - T.chg2 + 0.1) / 0.5), q = pop(t, T.chg2 + 0.55), amp = Math.sin(t * 6);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 2.0, 2.4], h: 3.2, yaw: 0.3, pitch: 0.06 }, { at: T.qw - 0.4, dur: 3.0, c: [0.0, 2.06, 2.4], h: 2.55, yaw: 0.06, pitch: 0.05 }]);
  return (
    <Studio view={cam} {...STREET} at={[-0.5, 0, 1.6]} area={6}>
      <Town tau={9} full dust={false} />
      <Man at={[-0.74, 0, 2.75]} yaw={0.5} pose={{ lean: 0.04, head: { yaw: 0.1, pitch: -0.03, roll: 0.05 * amp }, face: { open: talk(t, T.qw, T.end + 0.2), smile: 0.8, brow: 0.5 + 0.4 * big }, arms: [{ to: [lerp(-0.28, -0.46, big), 1.2 + 0.09 * big + 0.03 * amp, 0.24 - 0.08 * big], pole: [-0.5, -1, 0] }, { to: [lerp(0.28, 0.46, big), 1.2 + 0.09 * big - 0.03 * amp, 0.24 - 0.08 * big], pole: [0.5, -1, 0] }] }} eyes={{ yaw: 0.18 }} hands={[{ i: 0, dir: [-0.5, 0.7, 0.6], up: [-0.5, 0.1, -1] }, { i: 1, dir: [0.5, 0.7, 0.6], up: [0.5, 0.1, -1] }]} />
      <Man at={[0.74, 0, 2.75]} yaw={-0.5} look={KIDS[2]} pose={{ lean: -0.05 * big, head: { yaw: -0.1, roll: -0.06 }, face: { open: 0.7 * big, smile: 0.4, brow: 0.3 + 0.7 * big }, arms: [{ to: [-0.16, lerp(0.98, 1.42, big), 0.24], pole: [-1, -0.7, 0] }, { to: [0.1, 1.0, 0.28], pole: [1, -0.6, 0] }] }} eyes={{ yaw: -0.18, open: 1 + 0.2 * big }} hands={[{ i: 0, dir: big > 0.4 ? [0.2, 1, 0] : [0.8, 0, 0.5], up: big > 0.4 ? [-1, 0, 0.2] : [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.8, 0, 0.4], up: [0, 1, 0.2] }]} />
      <Cloud at={[0.0, 2.5, 2.35]} s={0.93 * c} t={t} tail={[[-0.62, 1.93, 2.7], [-0.68, 1.85, 2.74]]} />
      {c > 0.3 ? <group position={[0.02, 2.26, 2.75]} rotation={[0.5, 0, 0]} scale={c}><Model t={t} s={0.98} dome={0} tint={wd} shards={sh} q={q} cs={1.75} yaw={-0.3} /></group> : null}
      {wd < 0.98 && t > T.bw - 0.2 ? <Plate w="ջախջախվեցին" at={[lerp(1.9, -0.05, wd), lerp(3.0, 2.45, wd), 3.5]} rot={[-0.3 * wd, 0, -0.1 * (1 - wd)]} s={0.6 * (1 - 0.6 * smooth((wd - 0.6) / 0.4))} glow={0.3} /> : null}
    </Studio>
  );
};
const Q1 = "Ի՞նչ արագությամբ էին գնում,", Q2: [string, string, string] = ["երբ ", "ջախջախվեցին", " իրար"], CLOSE: [string, string] = ["Հիշողությունդ", "տեսագրություն չէ"];
// the title of the hook: the whole question, only its verb on the marker
const HookTitle: React.FC<{ on: number; beat?: number }> = ({ on, beat = 0 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 166, textAlign: "center", opacity: clamp01(on * 1.5), fontFamily: FONT, fontWeight: 900, color: "#2E2933", lineHeight: 1.2, whiteSpace: "nowrap", textShadow: "0 0 14px #FFF7EE, 0 0 14px #FFF7EE, 0 0 6px #FFF7EE" }}>
    <div style={{ fontSize: 54 }}>{Q1}</div>
    <div style={{ fontSize: 66, marginTop: 6 }}>{Q2[0]}<span style={{ background: YEL, borderRadius: 14, padding: "0 16px 4px", display: "inline-block", transform: `scale(${1 + 0.03 * beat})`, textShadow: "none" }}>{Q2[1]}</span>{Q2[2]}</div>
  </div>
);
const CloseTitle: React.FC<{ on: number }> = ({ on }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 160, textAlign: "center", opacity: clamp01(on * 1.5), fontFamily: FONT, fontWeight: 900, color: "#2E2933", lineHeight: 1.2, whiteSpace: "nowrap" }}>
    {CLOSE.map((l, i) => <div key={l} style={{ marginTop: i ? 8 : 0 }}><span style={{ fontSize: i ? 76 : 64, background: i ? YEL : "#FFF7EE", borderRadius: 16, padding: "0 22px 5px", display: "inline-block" }}>{l}</span></div>)}
  </div>
);
const Scene: React.FC<{ S: Timeline }> = withFont(({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Meet], [T.ask - 0.05, AskYou],
    [T.word.start - 0.2, Reveal], [T.loft - 0.12, Threads], [T.studs - 0.12, Faces], [T.sameQ - 0.12, Question],
    [T.speed.start - 0.06, Lifts], [T.same - 0.12, SameFilm], [T.four - 0.06, SetShot], [T.whose - 0.06, FourPairs],
    [T.num.start - 0.08, Gallery], [T.maybe - 0.12, NumberOnly], [T.she - 0.1, Walks],
    [T.glass.start - 0.05, Hall150], [T.g1 - 0.1, Asked], [T.week - 0.12, Week], [T.noGlass - 0.08, Whole], [T.yes - 0.12, Answers],
    [T.two.start - 0.1, EnterHead], [T.seen - 0.1, Seen], [T.heard - 0.1, Heard], [T.time - 0.08, Fuse], [T.hard - 0.08, WhichOne],
    [T.court.start - 0.06, Court], [T.book - 0.08, AskCheese], [T.claims - 0.06, ShopEmpty], [T.wit - 0.1, Vow], [T.gorg - 0.12, Gorgonzola],
    [T.known.start - 0.06, Believe], [T.some - 0.1, CrimeScene], [T.worth - 0.1, NoHints], [T.but - 0.08, StillWrong],
    [T.point.start - 0.06, Again], [T.yet - 0.08, Star], [T.see - 0.1, LongVideo],
    [T.take.start - 0.08, NotTape], [T.recallV - 0.1, Rebuild], [T.qw - 0.18, Tell], [end + 0.25, Meet]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.word.start ? <HookTitle on={1 - ramp(t, T.word.start - 0.35, 0.3)} beat={bump(t, T.smash, 0.7)} /> : null}
      {t > T.isnt - 0.2 && t < end + 0.3 ? <CloseTitle on={ramp(t, T.isnt - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <HookTitle on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
});
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: HIT, name: "thud" }, { t: T.theWord, name: "click" }, { t: T.v[0], name: "pluck1" }, { t: T.v[1], name: "pluck2" }, { t: T.v[2], name: "pluck3" }, { t: T.v[3], name: "pluck4" },
    { t: T.n66, name: "ding" }, { t: T.staged, name: "click" }, { t: T.week + 0.1, name: "swish" }, { t: T.n16 + 0.2, name: "chime" }, { t: T.heard + 0.45, name: "pop" },
    { t: T.gavel + 0.2, name: "thud" }, { t: T.coll, name: "click" }, { t: T.again + 1.0, name: "chime" },
  ];
};
export const MEM_CRASH_WORD: StudioDef = { id: "MemCrashWord3D", short: "mem_crash_word", raw: RAW, Scene, cues, ownTitle: ["hook", "word", "speed", "only_number", "glass", "two_sources", "court", "known", "long_pointer", "takeaway"] };
