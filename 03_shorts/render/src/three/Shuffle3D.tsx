// spotify_shuffle: why a music service made its shuffle less random (03_shorts/spotify_shuffle: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v2.
// A song is a small singer on a record; the four artists are four singers with five songs each. The music service is a jukebox with a face: its glass dome shuffles the singers.
//   hook       a listener squeezed on the sofa between three copies of the same singer; an engineer turns the shuffle button down; songs pass, nobody believes in the chance
//   complaint  the pink one, again, and again; a street full of placards; the jukebox at a press conference; two halves of one record: both partly right
//   quiz       twenty songs on the steps; one row put up by hand, one by the machine; which is it? three lamps go out
//   answer     the lower one, with its clumps; the brain as a detective on the upper row; 87 real shuffles on a shop's wall, one of them without a repeat
//   why        the pink one sings, the other 19 wait in the hall: one of five in every row; a spark jumps over the 19 joins, four of them join the same singer
//   brain      the party the brain expects; a tossed coin; two balconies, and people jump to the row that looks random to them; the brain in front of its board with the red strings
//   dither     2014: a new part for the jukebox, the idea out of a gallery; grey out of black and white discs, by chance and evenly
//   spread     four lanes, five singers in each at nearly equal steps, a die for the start; then all in one line
//   jobs       a stage in 2005;  today  five years of plain chance, a second button, three orders of which the one with the tired songs last is taken; the old one stays
//   takeaway   the stars are scattered, the figure in them is drawn by us
// Colours: pink, blue, yellow, violet = the four singers and nothing else. White frames = a repeat, a green tick = right. Red strings = the pattern the brain makes up. The jukebox is wood and cream.
// Every random order is made by a seeded generator below (Fisher-Yates); the quiz row is the first shuffle of Python's random.Random(509), as in FACTS.md row 6.
// Arranged by hand are only the row a person wrote (the script says so) and the seats of the hall, which are there to be counted.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, INKY, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, Folk } from "./parts/folk";
import { Cone } from "./parts/light";
import { BX, Built, CY, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { CoatFront, CoatSkirt, Glasses, Table } from "./parts/things";
import { Cuff, Hand, aimHand, handGeo, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Ararat, Sky, Street } from "./parts/winter";
import RAW from "../data/spotify_shuffle.json";

// ================================================================ the orders: chance comes from here, never from the hand
type Art = "A" | "B" | "C" | "D";
const SONGS = [..."AAAAABBBBBCCCCCDDDDD"] as Art[];
const shuffled = <X,>(a: X[], seed: string): X[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(random(`${seed}-${i}`) * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const pairsIn = (s: Art[]) => s.flatMap((a, i) => (i && s[i - 1] === a ? [i - 1] : []));
// Python's generator (MT19937, seeded like random.Random(n)) and its shuffle
const pyShuffle = <X,>(a: X[], seed: number): X[] => {
  const N = 624, s = new Uint32Array(N), x = [...a];
  s[0] = 19650218; for (let i = 1; i < N; i++) s[i] = (Math.imul(1812433253, s[i - 1] ^ (s[i - 1] >>> 30)) + i) >>> 0;
  let i = 1, p = N;
  const wrap = () => { if (++i >= N) { s[0] = s[N - 1]; i = 1; } };
  for (let k = N; k > 0; k--) { s[i] = ((s[i] ^ Math.imul(s[i - 1] ^ (s[i - 1] >>> 30), 1664525)) + seed) >>> 0; wrap(); }
  for (let k = N - 1; k > 0; k--) { s[i] = ((s[i] ^ Math.imul(s[i - 1] ^ (s[i - 1] >>> 30), 1566083941)) - i) >>> 0; wrap(); }
  s[0] = 0x80000000;
  const next = () => {
    if (p >= N) { for (let k = 0; k < N; k++) { const y = (s[k] & 0x80000000) | (s[(k + 1) % N] & 0x7fffffff); s[k] = s[(k + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); } p = 0; }
    let y = s[p++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18; return y >>> 0;
  };
  for (let q = x.length - 1; q > 0; q--) { const k = 32 - Math.clz32(q + 1); let r = next() >>> (32 - k); while (r > q) r = next() >>> (32 - k); [x[q], x[r]] = [x[r], x[q]]; }
  return x;
};
const CHANCE = pyShuffle(SONGS, 509); // DADCABACDDCCBDBAABBC, four repeats
const BYHAND = [..."ABCDBADCACBDACDBDCAB"] as Art[]; // written by a person, as the script says
const PAIRS = pairsIn(CHANCE);
const TRIES = Array.from({ length: 87 }, (_, i) => shuffled(SONGS, `shuffle-509-${i}`)); // the first 87 shuffles of one seed; exactly one of them (the 23rd) has no repeat
const CLEAN = TRIES.findIndex((s) => pairsIn(s).length === 0);
const TRIPLE = TRIES.find((s) => s.join("").includes("AAA")) as Art[]; // the first one with three pink songs in a row
const RUN0 = TRIPLE.join("").indexOf("AAA");
// SPOT14's rule: for every singer a random start inside the first step, then steps of 1/5 times 0.8 to 1.2
const LANES = (["A", "B", "C", "D"] as Art[]).map((a) => { let p = random(`spread-509-${a}-start`) / 5; return Array.from({ length: 5 }, (_, i) => { const q = p; p += 0.2 * (0.8 + 0.4 * random(`spread-509-${a}-${i}`)); return { a, p: q }; }); });
const MERGED = LANES.flat().sort((x, y) => x.p - y.p);
// eleven coins, ten joins: the first sequence of the generator in which the side changes exactly 5 (6) times of 10
const coins = (p: number): number[] => { for (let k = 0; ; k++) { let c = random(`coin-${p}-${k}-s`) < 0.5 ? 0 : 1; const o = [c]; for (let i = 1; i < 11; i++) { if (random(`coin-${p}-${k}-${i}`) < p) c = 1 - c; o.push(c); } if (o.filter((x, i) => i && x !== o[i - 1]).length === Math.round(p * 10)) return o; } };
const HALF = coins(0.5), SIXTY = coins(0.6);
// ten songs, two of them heard lately; three random orders; the one in which the first of the two comes latest wins
const TEN = [..."AAABBBCCDD"] as Art[];
const HEARD = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "heard-509").slice(0, 2);
const ORDERS = [0, 1, 2].map((k) => shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], `orders-509-${k}`));
const soonest = (o: number[]) => Math.min(...HEARD.map((h) => o.indexOf(h)));
const BEST = ORDERS.map(soonest).indexOf(Math.max(...ORDERS.map(soonest)));

// ================================================================ small tools
const COL: Record<Art, { c: string; d: string; l: string; skin: string }> = {
  A: { c: "#FF4F8B", d: "#D42A69", l: "#FFA3C5", skin: "#F7CBA6" }, B: { c: "#2C9DF0", d: "#1B6FBA", l: "#9BD3FB", skin: "#9C6A4A" },
  C: { c: "#FFC22B", d: "#DB9410", l: "#FFE28E", skin: "#FAD8BA" }, D: { c: "#8E5CF0", d: "#6437BF", l: "#C9B0FB", skin: "#E9B48C" },
};
const WOOD = "#8F5135", WOOD2 = "#5C3022", CREAM = "#FFF1DB", GOLD = "#E3B34C", GLOW = "#FF9E3D", STRING = "#D7263D", DARK = "#2B2530";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const ENGI: ToyLook = { top: "#F3EBDD", legs: "#3E5C86", hair: "#8A3F2A", style: "bun", logo: false, shoes: "#6B4A36" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const mod = (x: number, n: number) => ((x % n) + n) % n;
const r1 = (x: number) => Math.round(x * 10) / 10;

const times = (S: Timeline) => ({
  onP: S.at("hook", "դիտմամբ"), btn: S.at("hook", "կոճակն"), less: S.at("hook", "քիչ"), because: S.at("hook", "Որովհետև"), nope: S.at("hook", "չի"),
  comp: S.beat("complaint"), mix: S.at("complaint", "խառնում"), same: S.at("complaint", "նույն"), again: S.at("complaint", "երգերը"), row: S.at("complaint", "իրար"), users: S.at("complaint", "Օգտատերերը"), notR: S.at("complaint", "սա"), first: S.at("complaint", "Սփոթիֆայն"), saysR: S.at("complaint", "պատահական", 1), but: S.at("complaint", "Իսկ"), bothW: S.at("complaint", "երկուսն"), right: S.at("complaint", "ճիշտ"),
  quiz: S.beat("quiz"), four: S.at("quiz", "4"), five: S.at("quiz", "5-ական"), hand: S.at("quiz", "Մի"), mach: S.at("quiz", "մյուսը"), which: S.at("quiz", "Ո՞րն"), quizEnd: S.beat("quiz").end,
  ans: S.beat("answer"), low: S.at("answer", "ներքևինն"), clumps: S.at("answer", "կույտերով"), up: S.at("answer", "Վերևում"), sus: S.at("answer", "կասկածելի"), real: S.at("answer", "Իսկական"), n87: S.at("answer", "87"), one: S.at("answer", "1-ում"),
  why: S.beat("why"), plays: S.at("why", "հնչում"), rest: S.at("why", "Մնացած"), four2: S.at("why", "4-ը"), so: S.at("why", "Ուրեմն"), about: S.at("why", "մոտ"), whole: S.at("why", "Ամբողջ"), joins: S.at("why", "19", 1), avg: S.at("why", "միջինում"),
  brain: S.beat("brain"), even: S.at("brain", "հավասար"), coin: S.at("brain", "Մետաղադրամ"), flips: S.at("brain", "կողմը", 0), p50: S.at("brain", "50%-ում"), study: S.at("brain", "Իսկ"), most: S.at("brain", "ամենապատահականը"), p60: S.at("brain", "60%-ում"), sees: S.at("brain", "Կույտերում"), patt: S.at("brain", "նախշ", 0), none: S.at("brain", "նույնիսկ"),
  dith: S.beat("dither"), changed: S.at("dither", "փոխեց"), idea: S.at("dither", "Գաղափարը"), pics: S.at("dither", "նկարներից"), when: S.at("dither", "Երբ"), draw: S.at("dither", "նկարել"), evenly: S.at("dither", "հավասար"),
  spread: S.beat("spread"), each: S.at("spread", "Ամեն"), step: S.at("spread", "քայլով"), but2: S.at("spread", "բայց"), start: S.at("spread", "սկիզբը"), then: S.at("spread", "Հետո"), join: S.at("spread", "միացնում"),
  jobs: S.beat("jobs"), y05: S.at("jobs", "2005-ին"), steve: S.at("jobs", "Սթիվ"), newer: S.at("jobs", "նոր"), lessJ: S.at("jobs", "քիչ"), more: S.at("jobs", "ավելի", 1),
  today: S.beat("today"), wrote: S.at("today", "գրեց"), last5: S.at("today", "վերջին"), prem: S.at("today", "Պրեմիումի"), added: S.at("today", "ավելացրեց"), newM: S.at("today", "Նոր"), several: S.at("today", "քանի"), picks: S.at("today", "ընտրում"), heard: S.at("today", "վերջերս"), later: S.at("today", "ուշ"), std: S.at("today", "Իսկ"), pure: S.at("today", "զուտ"), withC: S.at("today", "կույտերով"),
  take: S.beat("takeaway"), chance: S.at("takeaway", "պատահականից"), pattern: S.at("takeaway", "նախշը"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ on the page
const RIM = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #1F3A48`), "0 6px 18px #14283290"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 80 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: 160, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1260 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RIM,
        background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
    </div>
  );
};
// a speech bubble at (x, y) whose tail points at (tx, ty)
const Say: React.FC<{ x: number; y: number; tx: number; ty: number; on: number; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, tx, ty, on, size = 56, bg = "#FFFFFF", children }) => {
  if (on <= 0.02) return null;
  const k = Math.min(on, 1.1), d = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / d, ny = (tx - x) / d, q = `${x + nx * 34},${y + ny * 34} ${lerp(x, tx, k)},${lerp(y, ty, k)} ${x - nx * 34},${y - ny * 34}`;
  return <><svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on * 2) }}><polygon points={q} fill={bg} stroke="#2E2933" strokeWidth={6} strokeLinejoin="round" /></svg><Tag x={x} y={y} on={on} size={size} bg={bg}>{children}</Tag></>;
};
// a white frame round what repeats (page coordinates from two 3D corners)
const Frame2: React.FC<{ a: V3; b: V3; view: View; on: number; c?: string; pad?: number }> = ({ a, b, view, on, c = "#FFFFFF", pad = 10 }) => {
  if (on <= 0.02) return null;
  const p = screenOf(a, view), q = screenOf(b, view), x0 = Math.min(p.x, q.x) - pad, x1 = Math.max(p.x, q.x) + pad, y0 = Math.min(p.y, q.y) - pad, y1 = Math.max(p.y, q.y) + pad;
  return <div style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, boxSizing: "border-box", border: `9px solid ${c}`, borderRadius: 26, transform: `scale(${Math.min(1.1, on)})`, opacity: clamp01(on * 1.6), boxShadow: "0 0 0 4px #1B2A3AB0, inset 0 0 0 4px #1B2A3AB0" }} />;
};

// ================================================================ shapes to melt
const ball = () => once("ss-ball", () => new THREE.SphereGeometry(1, 20, 14)), big = () => once("ss-big", () => new THREE.SphereGeometry(1, 34, 24));
const E = (at: V3, s: V3 | number, c: string, rot?: V3): Part => ({ g: ball(), c, at, s: typeof s === "number" ? [s, s, s] : s, rot });
const E2 = (at: V3, s: V3 | number, c: string, rot?: V3): Part => ({ ...E(at, s, c, rot), g: big() });
const limb = (a: V3, b: V3, r: number, r2: number, c: string): Part => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return { g: new THREE.CylinderGeometry(r2, r, L, 18), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] };
};
const caps = (a: V3, b: V3, r: number, r2: number, c: string): Part[] => [limb(a, b, r, r2, c), E(a, r, c), E(b, r2, c)];
const turned = (name: string, pts: [number, number][], n = 30) => once(`ss-l-${name}`, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), n));
const hoop = (R: number, r: number, arc = Math.PI * 2) => once(`ss-t-${R}|${r}|${arc.toFixed(2)}`, () => new THREE.TorusGeometry(R, r, 8, Math.max(12, Math.round(arc * 8)), arc));
const shell = (th: number) => once(`ss-c-${th}`, () => new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, th));

// ================================================================ the four singers: about 1.1 high on their record; the head turns at [0, 0.57, 0]
const discParts = (a: Art): Part[] => [{ g: CY(0.27, 0.03, 40), c: "#221E29", at: [0, 0.015, 0] }, { g: CY(0.235, 0.034, 40), c: "#3A3445", at: [0, 0.016, 0] }, { g: CY(0.215, 0.036, 40), c: "#221E29", at: [0, 0.0165, 0] }, { g: CY(0.12, 0.04, 30), c: COL[a].l, at: [0, 0.017, 0] }];
const SH: V3 = [0.13, 0.5, 0];
const armParts = (a: Art, w: number, o: V3): Part[] => {
  const c = COL[a], R = (p: V3): V3 => [o[0] + p[0] * Math.cos(w) - p[1] * Math.sin(w), o[1] + p[0] * Math.sin(w) + p[1] * Math.cos(w), o[2] + p[2]];
  return [...caps(R([0, 0, 0]), R([0.11, -0.025, 0.02]), 0.045, 0.04, a === "D" ? c.c : c.c), ...caps(R([0.11, -0.025, 0.02]), R([0.205, 0.02, 0.06]), 0.04, 0.034, c.c), E(R([0.228, 0.03, 0.068]), 0.04, c.skin), E(R([0.195, 0.015, 0.055]), 0.041, a === "A" ? "#FFFFFF" : c.d)];
};
const bodyParts = (a: Art): Part[] => {
  const c = COL[a], o: Part[] = [], T: V3 = [1, 1, 0.8];
  if (a === "D") {
    o.push({ g: turned("gown", [[0.0, 0.035], [0.2, 0.04], [0.205, 0.07], [0.16, 0.2], [0.115, 0.31], [0.135, 0.42], [0.12, 0.51], [0.06, 0.565], [0, 0.57]]), c: c.c, s: [1, 1, 0.86] }, { g: hoop(0.196, 0.014), c: GOLD, at: [0, 0.065, 0], rot: [Math.PI / 2, 0, 0], s: [1, 0.86, 1] }, { g: hoop(0.118, 0.016), c: GOLD, at: [0, 0.31, 0], rot: [Math.PI / 2, 0, 0], s: [1, 0.86, 1] });
    o.push(E([0, 0.445, 0.09], [0.05, 0.05, 0.022], GOLD), E([0, 0.445, 0.11], [0.022, 0.022, 0.012], "#FFF6DC"));
    o.push(...caps([-0.12, 0.5, 0], [-0.23, 0.42, 0.06], 0.045, 0.04, c.c), ...caps([-0.23, 0.42, 0.06], [-0.26, 0.54, 0.15], 0.04, 0.034, c.c), E([-0.263, 0.56, 0.165], 0.04, c.skin));
    return o;
  }
  const leg = a === "A" ? c.c : a === "B" ? "#3B4663" : "#3A3344";
  for (const q of [-1, 1]) o.push(limb([q * 0.055, 0.28, 0], [q * 0.066, 0.07, 0], 0.055, a === "A" ? 0.078 : 0.05, leg), E([q * 0.066, 0.062, 0.035], [0.054, 0.032, 0.088], a === "C" ? "#2A2530" : "#FFFFFF"));
  o.push({ g: turned("torso", [[0, 0.23], [0.12, 0.24], [0.135, 0.3], [0.125, 0.38], [0.145, 0.48], [0.11, 0.54], [0.05, 0.575], [0, 0.58]]), c: c.c, s: T });
  if (a === "A") o.push(E([0, 0.48, 0.085], [0.045, 0.085, 0.034], "#FFFFFF"), E([-0.07, 0.545, 0.062], [0.062, 0.024, 0.045], c.l, [0.3, -0.3, 0.75]), E([0.07, 0.545, 0.062], [0.062, 0.024, 0.045], c.l, [0.3, 0.3, -0.75]), { g: hoop(0.128, 0.016), c: GOLD, at: [0, 0.295, 0], rot: [Math.PI / 2, 0, 0], s: [1, 0.8, 1] }, E([0, 0.295, 0.112], [0.036, 0.026, 0.014], "#FFE7A6"));
  if (a === "B") o.push(E([0, 0.55, -0.055], [0.135, 0.055, 0.085], c.d), E([0, 0.32, 0.095], [0.075, 0.045, 0.025], c.d), { g: hoop(0.088, 0.012), c: GOLD, at: [0, 0.475, 0.052], rot: [1.15, 0, 0] }, E([0, 0.385, 0.122], [0.034, 0.034, 0.012], GOLD));
  if (a === "C") {
    o.push(E([0, 0.45, 0.085], [0.05, 0.12, 0.032], "#3A3344"), { g: hoop(0.128, 0.015), c: "#3A3344", at: [0, 0.29, 0], rot: [Math.PI / 2, 0, 0], s: [1, 0.8, 1] });
    // a guitar across the chest
    o.push(E([-0.055, 0.33, 0.145], [0.085, 0.075, 0.026], "#C9503F"), E([0.02, 0.365, 0.145], [0.06, 0.055, 0.025], "#C9503F"), E([-0.03, 0.342, 0.166], [0.04, 0.032, 0.01], "#FFF1DB"), limb([0.03, 0.37, 0.158], [0.27, 0.49, 0.14], 0.014, 0.012, "#5C3022"), E([0.29, 0.5, 0.138], [0.035, 0.022, 0.014], "#5C3022", [0, 0, 0.45]));
    o.push(...caps([-0.13, 0.5, 0], [-0.21, 0.385, 0.05], 0.045, 0.04, c.c), ...caps([-0.21, 0.385, 0.05], [-0.09, 0.35, 0.165], 0.04, 0.034, c.c), E([-0.07, 0.35, 0.18], 0.038, c.skin));
    return o;
  }
  o.push(...caps([-0.13, 0.5, 0], [-0.215, 0.41, 0.09], 0.045, 0.04, c.c), ...caps([-0.215, 0.41, 0.09], [-0.125, 0.53, 0.2], 0.04, 0.034, c.c), E([-0.11, 0.55, 0.215], 0.04, c.skin));
  o.push(limb([-0.115, 0.52, 0.215], [-0.075, 0.625, 0.245], 0.016, 0.018, "#3B3642"), E([-0.066, 0.65, 0.252], 0.035, "#AEB6C2"));
  return o;
};
const discGeo = (a: Art) => build(`ss-disc-${a}`, () => discParts(a));
const bodyGeo = (a: Art) => build(`ss-body-${a}`, () => bodyParts(a));
const armGeo = (a: Art) => build(`ss-arm-${a}`, () => armParts(a, 0, [0, 0, 0]));
const stillGeo = (a: Art) => build(`ss-still-${a}`, () => [...discParts(a), ...bodyParts(a), ...armParts(a, -0.95, SH)]);
const headGeo = (a: Art) => build(`ss-head-${a}`, () => {
  const c = COL[a], o: Part[] = [E2([0, 0.17, 0], [0.2, 0.19, 0.185], c.skin), E([-0.196, 0.155, 0], 0.036, c.skin), E([0.196, 0.155, 0], 0.036, c.skin), E([0, 0.15, 0.188], [0.024, 0.021, 0.022], c.skin)];
  const brow = a === "A" ? "#8E0F45" : a === "B" ? "#2A2028" : a === "C" ? "#6B4A2E" : c.d;
  for (const q of [-1, 1]) o.push(limb([q * 0.045, 0.25, 0.172], [q * 0.11, 0.262, 0.152], 0.0085, 0.0075, brow));
  if (a === "A") {
    const hr = "#B8175A", hl = "#D9487F"; // hair darker than the suit, so that it reads as hair
    o.push({ g: shell(1.42), c: hr, at: [0, 0.178, -0.006], rot: [-0.62, 0, 0], s: [0.212, 0.206, 0.2] });
    // one roll that rises over the forehead, leans to one side and curls back
    const key: [number, number, number, number][] = [[-0.03, 0.27, 0.07, 0.125], [-0.015, 0.325, 0.125, 0.118], [0.005, 0.385, 0.15, 0.106], [0.035, 0.435, 0.145, 0.088], [0.068, 0.468, 0.115, 0.066], [0.092, 0.478, 0.078, 0.044]];
    for (let k = 0; k <= 20; k++) { const u = (k / 20) * (key.length - 1), n = Math.min(key.length - 2, Math.floor(u)), f = u - n, q = key[n].map((v, m) => lerp(v, key[n + 1][m], f)); o.push(E2([q[0], q[1], q[2]], [q[3] * 1.42, q[3], q[3]], hr)); }
    // two lighter locks on its front
    for (const [dx, r] of [[-0.055, 0.02], [0.03, 0.017]]) for (let k = 2; k <= 15; k++) { const u = (k / 20) * (key.length - 1), n = Math.min(key.length - 2, Math.floor(u)), f = u - n, q = key[n].map((v, m) => lerp(v, key[n + 1][m], f)), a2 = lerp(0.1, 1.25, k / 15), w = Math.sqrt(1 - Math.min(0.9, (dx / (q[3] * 1.42)) ** 2)); o.push(E([q[0] + dx, q[1] + Math.sin(a2) * q[3] * w, q[2] + Math.cos(a2) * q[3] * w], [r, r, r * 0.6], hl)); }
    // the sides are combed back
    for (const q of [-1, 1]) o.push(E([q * 0.158, 0.262, 0.01], [0.05, 0.07, 0.15], hr, [0.3, 0, 0]), E([q * 0.188, 0.185, 0.045], [0.016, 0.05, 0.026], hr));
  }
  if (a === "B") {
    o.push({ g: shell(1.5), c: "#2A2028", at: [0, 0.172, -0.012], rot: [-0.42, 0, 0], s: [0.208, 0.198, 0.196] }, { g: shell(1.55), c: c.c, at: [0, 0.215, -0.008], rot: [-0.12, 0, 0], s: [0.218, 0.2, 0.213] }, E2([0.045, 0.245, 0.2], [0.15, 0.017, 0.14], c.d, [0.16, 0.22, 0]), E([0, 0.415, -0.01], 0.02, c.l), E([0.028, 0.325, 0.17], [0.05, 0.05, 0.02], "#FFFFFF", [-0.7, 0.2, 0]));
  }
  if (a === "C") {
    o.push({ g: shell(1.4), c: "#6B4A2E", at: [0, 0.176, -0.008], rot: [-0.45, 0, 0], s: [0.207, 0.198, 0.194] });
    const cone = once("ss-spike", () => new THREE.ConeGeometry(0.062, 0.24, 16));
    for (let i = 0; i < 7; i++) { const f = 0.62 - i * 0.44, y = 0.17 + 0.27 * Math.cos(f), z = 0.265 * Math.sin(f); o.push({ g: cone, c: i % 2 ? c.d : c.c, at: [0, y, z], rot: [f, 0, 0], s: [0.8, 1.05 - 0.05 * Math.abs(i - 2), 1.05] }); }
    o.push(E([-0.204, 0.115, 0.02], 0.014, GOLD), E([0.204, 0.115, 0.02], 0.014, GOLD));
  }
  if (a === "D") {
    o.push({ g: shell(1.45), c: c.d, at: [0, 0.174, -0.008], rot: [-0.45, 0, 0], s: [0.21, 0.2, 0.198] }, { g: shell(1.5), c: "#D5DAE3", at: [0, 0.225, -0.01], rot: [-0.18, 0, 0], s: [0.222, 0.2, 0.212] }, { g: hoop(0.212, 0.02), c: GOLD, at: [0, 0.243, -0.006], rot: [Math.PI / 2 - 0.18, 0, 0], s: [1.03, 0.98, 1] }, E([0, 0.42, -0.03], [0.022, 0.04, 0.022], GOLD));
    for (const q of [-1, 1]) {
      const h: V3[] = [[q * 0.19, 0.285, 0], [q * 0.285, 0.31, 0.01], [q * 0.34, 0.385, 0.015], [q * 0.345, 0.475, 0.01]], r = [0.048, 0.04, 0.027, 0.006];
      h.slice(1).forEach((p, k) => o.push(limb(h[k], p, r[k], r[k + 1], "#FFF3DA"), E(p, r[k + 1], "#FFF3DA")));
      for (let k = 0; k < 6; k++) o.push(E([q * (0.178 - 0.006 * k), 0.075 - 0.062 * k, 0.075 + 0.012 * k], [0.042 - 0.002 * k, 0.04, 0.04], k % 2 ? c.c : c.d));
      o.push(E([q * 0.146, -0.285, 0.145], [0.03, 0.024, 0.03], GOLD), E([q * 0.144, -0.325, 0.15], [0.03, 0.042, 0.03], c.c));
    }
  }
  return o;
});
type FaceK = "calm" | "sing" | "sing2" | "shut" | "worry" | "shock" | "tired" | "sly";
const faceGeo = (k: FaceK, a: Art) => build(`ss-face-${k}-${a}`, () => {
  const o: Part[] = [], w = "#FFFFFF", ink = "#241E28", lip = "#7A2230", tong = "#EF7F92", dark = a === "B";
  const smile = (R: number, arc: number, y: number, up = true, r = 0.0085): Part => ({ g: hoop(R, r, arc), c: ink, at: [0, y, 0.181], rot: [-0.12, 0, (up ? -1 : 1) * (Math.PI / 2) - arc / 2] });
  for (const q of [-1, 1]) {
    const x = q * 0.078, y = 0.185;
    if (k === "calm") o.push(E([x, y, 0.17], [0.025, 0.036, 0.015], ink, [0, q * 0.4, 0]), E([x + 0.008, y + 0.013, 0.185], 0.0085, w));
    if (k === "sing" || k === "sing2" || k === "shut") o.push({ g: hoop(0.03, 0.0085, 2.5), c: ink, at: [x, y - (k === "shut" ? -0.012 : 0.012), 0.169], rot: [0, q * 0.4, (k === "shut" ? -1 : 1) * (Math.PI / 2) - 1.25] });
    if (k === "worry" || k === "sly") o.push(E([x, y, 0.162], [0.038, 0.042, 0.02], w, [0, q * 0.4, 0]), E([x + 0.017, y + (k === "sly" ? 0.004 : 0.012), 0.177], [0.018, 0.021, 0.01], ink));
    if (k === "shock") o.push(E([x, y, 0.162], [0.043, 0.05, 0.02], w, [0, q * 0.4, 0]), E([x, y, 0.18], [0.015, 0.018, 0.009], ink));
    if (k === "tired") o.push(E([x, y - 0.006, 0.17], [0.027, 0.013, 0.013], ink, [0, q * 0.4, 0]), limb([x - 0.034, y + 0.008, 0.172 - q * -0.004], [x + 0.034, y + 0.008, 0.172 + q * -0.008], 0.007, 0.007, ink));
    if (k === "sly") o.push(limb([x - 0.036, y + 0.03, 0.176], [x + 0.036, y + 0.03, 0.172], 0.012, 0.012, COL[a].skin));
    o.push(E([q * 0.132, 0.122, 0.143], [0.03, 0.018, 0.012], dark ? "#C2705E" : "#F59AA5", [0, q * 0.7, 0]));
  }
  if (k === "calm" || k === "shut" || k === "sly") o.push(smile(0.045, k === "sly" ? 1.3 : 1.9, 0.125));
  if (k === "sing") o.push(E([0, 0.085, 0.158], [0.06, 0.062, 0.03], lip), E([0, 0.05, 0.17], [0.04, 0.024, 0.024], tong), { g: BX(0.07, 0.017, 0.014, 0.004), c: w, at: [0, 0.129, 0.174] });
  if (k === "sing2") o.push(E([0, 0.095, 0.162], [0.045, 0.036, 0.026], lip), E([0, 0.077, 0.172], [0.03, 0.014, 0.02], tong), { g: BX(0.055, 0.013, 0.014, 0.004), c: w, at: [0, 0.12, 0.178] });
  if (k === "worry") o.push(smile(0.03, 1.8, 0.075, false), E([0.155, 0.265, 0.12], [0.015, 0.024, 0.013], "#7CC8F0"));
  if (k === "shock") o.push(E([0, 0.09, 0.166], [0.022, 0.027, 0.018], lip));
  if (k === "tired") o.push(E([0, 0.09, 0.165], [0.034, 0.024, 0.02], lip), E([0.006, 0.066, 0.182], [0.019, 0.03, 0.011], tong), E([-0.15, 0.255, 0.12], [0.014, 0.022, 0.012], "#7CC8F0"), E([0.165, 0.2, 0.1], [0.012, 0.02, 0.012], "#7CC8F0"));
  return o;
});
type SingP = { a: Art; at?: V3; yaw?: number; s?: number; face?: FaceK; lean?: number; side?: number; nod?: number; tilt?: number; turn?: number; wave?: number; disc?: boolean; children?: React.ReactNode };
const SKINM = () => painted(0.58, { coat: 0.2, env: 0.5 });
const Singer: React.FC<SingP> = ({ a, at = [0, 0, 0], yaw = 0, s = 1, face = "calm", lean = 0, side = 0, nod = 0, tilt = 0, turn = 0, wave, disc = true, children }) => {
  if (s <= 0.02) return null;
  const pm = SKINM(), still = wave === undefined && !lean && !side && disc;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      {still ? <Built g={stillGeo(a)} mat={pm} /> : disc ? <Built g={discGeo(a)} mat={pm} /> : null}
      <group rotation={[lean, 0, side]}>
        {still ? null : <><Built g={bodyGeo(a)} mat={pm} /><Built g={armGeo(a)} mat={pm} at={SH} rot={[0, 0, wave ?? -0.95]} /></>}
        <group position={[0, 0.57, 0]} rotation={[nod, turn, tilt, "YXZ"]}><Built g={headGeo(a)} mat={pm} /><Built g={faceGeo(face, a)} mat={painted(0.35, { coat: 0.4 })} shadow={false} />{children}</group>
      </group>
    </group>
  );
};
const singing = (t: number, i: number): FaceK => (mod(t * 3.2 + i * 0.37, 1) < 0.62 ? "sing" : "sing2");
// a straight rod with round ends out of one stretched cylinder, for what changes its length in every frame
const Rod: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material; ends?: boolean }> = ({ a, b, r, mat, ends = true }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length();
  if (L < 1e-4) return null;
  return <><mesh position={A.clone().addScaledVector(D, 0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())} scale={[r, L, r]} geometry={once("ss-rod", () => new THREE.CylinderGeometry(1, 1, 1, 18))} material={mat} castShadow receiveShadow />{ends ? <><Ball at={a} r={r} mat={mat} /><Ball at={b} r={r} mat={mat} /></> : null}</>;
};
// a note of music
const noteGeo = () => build("ss-note", () => [E([0, 0, 0], [0.07, 0.052, 0.05], "#fff", [0, 0, 0.35]), limb([0.058, 0.01, 0], [0.058, 0.3, 0], 0.012, 0.012, "#fff"), limb([0.058, 0.3, 0], [0.15, 0.2, 0], 0.024, 0.014, "#fff")]);
const Notes: React.FC<{ t: number; from: V3; to: V3; n?: number; c: string; s?: number; seed?: string; per?: number }> = ({ t, from, to, n = 4, c, s = 1, seed = "n", per = 1.5 }) => <>{Array.from({ length: n }, (_, i) => {
  const u = mod(t / per + i / n + random(`${seed}${i}`) * 0.1, 1), k = Math.sin(Math.PI * Math.min(1, u * 1.05)), p = mix3(from, to, u);
  return <Built key={i} g={noteGeo()} mat={painted(0.3, { coat: 0.6, tint: c, emissive: c, glow: 0.25 })} at={[p[0] + 0.05 * Math.sin(u * 7 + i * 2), p[1] + 0.14 * Math.sin(u * 5 + i), p[2]]} rot={[0, 0, 0.3 * Math.sin(u * 9 + i)]} scale={Math.max(0.01, s * k)} shadow={false} />;
})}</>;

// ================================================================ the jukebox: 1.16 wide, 2.5 high, its feet at `at`; the button at [0, 0.86, 0.36]
const DOME: V3 = [0, 2.0, 0], DR = 0.46;
const jukeGeo = () => build("ss-juke", () => {
  const o: Part[] = [{ g: BX(1.26, 0.12, 0.74, 0.04), c: WOOD2, at: [0, 0.06, 0] }, { g: BX(1.16, 1.46, 0.62, 0.1), c: WOOD, at: [0, 0.83, 0] }, { g: BX(0.94, 0.5, 0.08, 0.07), c: CREAM, at: [0, 1.255, 0.3] }, { g: BX(0.94, 0.38, 0.07, 0.05), c: WOOD2, at: [0, 0.86, 0.3] }, { g: BX(0.68, 0.54, 0.04, 0.02), c: "#1E1512", at: [0, 0.39, 0.3] }];
  o.push({ g: BX(0.76, 0.05, 0.09, 0.02), c: GOLD, at: [0, 0.665, 0.31] }, { g: BX(0.76, 0.05, 0.09, 0.02), c: GOLD, at: [0, 0.135, 0.31] }, { g: BX(0.05, 0.54, 0.09, 0.02), c: GOLD, at: [-0.36, 0.4, 0.31] }, { g: BX(0.05, 0.54, 0.09, 0.02), c: GOLD, at: [0.36, 0.4, 0.31] });
  o.push({ g: CY(0.5, 0.09, 48), c: GOLD, at: [0, 1.6, 0], s: [1.05, 1, 0.66] }, { g: CY(0.42, 0.1, 48), c: WOOD2, at: [0, 1.65, 0], s: [1.05, 1, 0.8] }, { g: BX(0.88, 0.19, 0.08, 0.04), c: CREAM, at: [0, 1.6, 0.33] }, E([0, 2.46, 0], [0.12, 0.04, 0.12], GOLD), E([0, 2.52, 0], 0.045, GOLD));
  // the scale round the button: the further to the right, the more chance
  for (let i = 0; i < 9; i++) { const f = -1.15 + (2.3 * i) / 8, L = 0.022 + 0.0065 * i; o.push({ g: BX(0.02, 0.1, 0.02), c: i < 4 ? "#F6D9A8" : "#FF9E3D", at: [Math.sin(f) * (0.2 + L / 2), 0.86 + Math.cos(f) * (0.2 + L / 2) * 0.72, 0.34], rot: [0, 0, -f], s: [1, L * 11, 1] }); }
  for (const q of [-1, 1]) o.push({ g: BX(0.1, 0.08, 0.1, 0.02), c: GOLD, at: [q * 0.535, 0.13, 0.27] }, { g: BX(0.1, 0.08, 0.1, 0.02), c: GOLD, at: [q * 0.535, 1.5, 0.27] });
  return o;
});
const flapGeo = () => build("ss-flap", () => [{ g: BX(0.66, 0.5, 0.035, 0.015), c: "#B06A42", at: [0, 0.25, 0] }, ...[0, 1, 2, 3, 4].map((i): Part => ({ g: BX(0.56, 0.025, 0.02), c: CREAM, at: [0, 0.09 + i * 0.08, 0.022] })), E([0, 0.45, 0.03], [0.05, 0.02, 0.02], GOLD)]);
const miniGeo = (a: Art) => build(`ss-mini-${a}`, () => { const up = (p: Part): Part => ({ ...p, at: [(p.at ?? [0, 0, 0])[0], (p.at ?? [0, 0, 0])[1] - 0.5, (p.at ?? [0, 0, 0])[2]] }); const c = COL[a]; return [{ g: CY(0.27, 0.035, 20), c: "#221E29", at: [0, 0.015, 0] } as Part, { g: turned("mini", [[0, 0.03], [0.15, 0.04], [0.14, 0.3], [0.13, 0.5], [0, 0.57]], 14), c: c.c } as Part, E([0, 0.74, 0], [0.21, 0.2, 0.2], c.skin), E([0, 0.85, -0.03], [0.21, 0.15, 0.2], c.c), E([0, 0.96, 0.05], [0.14, 0.1, 0.12], c.l), E([-0.07, 0.75, 0.18], 0.03, DARK), E([0.07, 0.75, 0.18], 0.03, DARK)].map(up); });
// where song i of the dome lies when it rests, and where it flies when the dome turns
const REST: V3[] = Array.from({ length: 20 }, (_, i): V3 => { const [y, r, n, k] = i < 8 ? [-0.3, 0.23, 7, i] : i < 16 ? [-0.13, 0.29, 8, i - 8] : [0.03, 0.17, 4, i - 16]; return i === 7 ? [0, -0.31, 0] : [Math.cos((k / n) * 6.283 + i * 0.05) * r, y, Math.sin((k / n) * 6.283 + i * 0.05) * r]; });
const Dome: React.FC<{ songs: Art[]; spin: number; k: number }> = ({ songs, spin, k }) => {
  const by: Record<Art, THREE.Matrix4[]> = { A: [], B: [], C: [], D: [] };
  songs.forEach((a, i) => {
    const f = (n: string) => random(`dm${n}${i}`), w = spin * (1 + 0.5 * f("w")), fly = new THREE.Vector3(Math.sin(w * 5.2 + f("a") * 6.3), Math.sin(w * 6.4 + f("b") * 6.3), Math.cos(w * 4.6 + f("c") * 6.3));
    if (fly.length() > 1) fly.normalize();
    const p = mix3(REST[i], [fly.x * 0.33, fly.y * 0.33, fly.z * 0.33], k), q = new THREE.Quaternion().setFromEuler(new THREE.Euler((f("d") - 0.5) * 1.4 + k * w * 6 * (f("e") - 0.3), f("f") * 6.3 + k * w * 3, (f("g") - 0.5) * 1.6 + k * w * 5 * (f("h") - 0.5)));
    by[a].push(new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(0.2, 0.2, 0.2)));
  });
  return <group position={DOME}>{(["A", "B", "C", "D"] as Art[]).map((a) => <Many key={a} geo={miniGeo(a)} ms={by[a]} max={5} />)}</group>;
};
const Many: React.FC<{ geo: THREE.BufferGeometry; ms: THREE.Matrix4[]; max: number; mat?: THREE.Material; shadow?: boolean }> = ({ geo, ms, max, mat = SKINM(), shadow = true }) => {
  const mesh = React.useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, max); m.frustumCulled = false; return m; }, [geo, mat, max]), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < max; i++) mesh.setMatrixAt(i, ms[i] ?? zero);
  mesh.instanceMatrix.needsUpdate = true; mesh.castShadow = shadow; mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};
// two crossing arrows, the sign of shuffling on every player
const crossGeo = () => build("ss-cross", () => { const o: Part[] = [], z = 0; for (const q of [-1, 1]) { const p: V3[] = [[-0.08, q * 0.04, z], [-0.04, q * 0.04, z], [0.02, -q * 0.04, z], [0.055, -q * 0.04, z]]; p.slice(1).forEach((b, i) => o.push(limb(p[i], b, 0.0105, 0.0105, DARK), E(p[i], 0.0105, DARK))); o.push({ g: once("ss-tip", () => new THREE.ConeGeometry(0.026, 0.04, 14)), c: DARK, at: [0.072, -q * 0.04, z], rot: [0, 0, -Math.PI / 2] }); } return o; });
type JFace = { look?: [number, number]; lid?: number; brow?: number; worry?: number; smile?: number; open?: number; swirl?: number; sweat?: number };
type JukeP = { at?: V3; yaw?: number; s?: number; f?: JFace; dial?: number; press?: number; spin?: number; stir?: number; songs?: Art[]; door?: number; arms?: [V3, V3]; hand?: [HandPose, HandPose]; aim?: [V3 | null, V3 | null]; lit?: number; roll?: number; hop?: number; second?: number; aside?: number; children?: React.ReactNode };
const Juke: React.FC<JukeP> = ({ at = [0, 0, 0], yaw = 0, s = 1, f = {}, dial = 0.9, press = 0, spin = 0, stir = 0, songs = SONGS, door = 0, arms = [[-0.72, 0.42, 0.18], [0.72, 0.42, 0.18]], hand = ["open", "open"], aim = [null, null], lit = 0.6, roll = 0, hop = 0, second = 0, aside = 0, children }) => {
  const [lx, ly] = f.look ?? [0, 0], lid = f.lid ?? 0.12, sm = f.smile ?? 0.6, op = f.open ?? 0, ink = gloss(DARK), white = clay("#FFFFFF", { rough: 0.55 }), a = lerp(-1.05, 1.05, dial);
  return (
    <group position={[at[0], at[1] + hop, at[2]]} rotation={[0, yaw, roll]} scale={s} dispose={null}>
      <Built g={jukeGeo()} mat={painted(0.42, { coat: 0.35, env: 0.6 })} />
      {[-1, 1].map((q) => <Seg key={q} a={[q * 0.535, 0.2, 0.28]} b={[q * 0.535, 1.43, 0.28]} r={0.042} mat={clay("#FFC488", { emissive: GLOW, glow: r1(0.3 + 0.7 * lit), rough: 0.3 })} shadow={false} />)}
      <Words at={[0, 1.6, 0.374]} h={0.2} max={0.8}>Սփոթիֆայ</Words>
      <group position={[0, 0.14, 0.325]} rotation={[1.45 * door, 0, 0]}><Built g={flapGeo()} mat={painted(0.45, { coat: 0.3 })} /></group>
      {/* the button turns like a knob and can be pressed */}
      <group position={[-0.2 * Math.max(second > 0.02 ? second : 0, aside), 0.86, 0.35 - 0.022 * press]} rotation={[0, 0, -a]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(CREAM, { emissive: "#FFD79A", glow: r1(0.35 * press) })} castShadow receiveShadow><cylinderGeometry args={[0.14, 0.15, 0.075, 44]} /></mesh>
        <group position={[0, 0, 0.042]} rotation={[0, 0, a]} scale={1.05}><Built g={crossGeo()} shadow={false} /></group>
        <RBox at={[0, 0.155, 0.01]} size={[0.026, 0.06, 0.03]} r={0.01} mat={gloss(STRING)} />
      </group>
      {second > 0.02 ? <group position={[0.2, 0.86, 0.35]} scale={Math.min(1.1, second)}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(GOLD, { emissive: "#FFB02E", glow: 0.35 })} castShadow><cylinderGeometry args={[0.14, 0.15, 0.075, 44]} /></mesh><group position={[0, 0, 0.042]} scale={1.05}><Built g={crossGeo()} shadow={false} /></group></group> : null}
      {/* the face */}
      {[-1, 1].map((q) => (
        <group key={q} position={[q * 0.19, 1.31, 0.34]}>
          <Ball at={[0, 0, 0]} r={[0.098, 0.108, 0.045]} mat={gloss("#FFFFFF", { rough: 0.25 })} />
          {f.swirl ? <group position={[0, 0, 0.05]} rotation={[0, 0, -f.swirl * 9 * q]}>{[0.07, 0.042].map((R, i) => <mesh key={R} rotation={[0, 0, i * 2.4]} geometry={hoop(R, 0.009, 4.6)} material={ink} />)}<Ball at={[0, 0, 0]} r={0.013} mat={ink} shadow={false} /></group>
            : <><Ball at={[lx * 0.042, ly * 0.045, 0.034]} r={[0.05, 0.056, 0.02]} mat={ink} shadow={false} /><Ball at={[lx * 0.042 + 0.016, ly * 0.045 + 0.022, 0.053]} r={0.013} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /></>}
          {lid > 0.02 ? <group scale={[1.05, 1.05, 0.53]}><group rotation={[lerp(-0.95, 0.5, lid), 0, 0]}><mesh geometry={once("ss-jlid", () => new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2))} scale={[0.1, 0.11, 0.1]} material={clay("#E3A873", { rough: 0.6 })} /></group></group> : null}
          <Seg a={[-q * 0.075, 0.148 + 0.045 * (f.brow ?? 0) + 0.045 * (f.worry ?? 0), 0.02]} b={[q * 0.085, 0.15 + 0.045 * (f.brow ?? 0) - 0.045 * (f.worry ?? 0), 0.01]} r={0.016} mat={clay(WOOD2)} shadow={false} />
        </group>
      ))}
      {op > 0.05 ? <group position={[0, 1.105, 0.335]}><Ball at={[0, 0, 0]} r={[0.07 + 0.045 * op, 0.018 + 0.05 * op, 0.025]} mat={gloss("#7A2230")} shadow={false} /><Ball at={[0, -0.03 * op, 0.012]} r={[0.05, 0.022 * op + 0.004, 0.018]} mat={gloss("#EF7F92")} shadow={false} /></group>
        : Math.abs(sm) < 0.15 ? <Seg a={[-0.07, 1.105, 0.345]} b={[0.07, 1.105, 0.345]} r={0.013} mat={ink} shadow={false} /> : <mesh position={[0, 1.105 + (sm > 0 ? 0.055 : -0.075), 0.345]} rotation={[0, 0, (sm > 0 ? -1 : 1) * (Math.PI / 2) - 1.0]} geometry={hoop(0.09, 0.013, 2.0)} material={ink} />}
      {(f.sweat ?? 0) > 0 ? [0, 1, 2].map((i) => { const u = mod((f.sweat ?? 0) * 0.8 + i / 3, 1); return <Ball key={i} at={[[-0.42, 0.43, 0.36][i], 1.46 - 0.3 * u, 0.36]} r={[0.018, 0.028, 0.012]} mat={clay("#7CC8F0", { rough: 0.1 })} shadow={false} />; }) : null}
      {/* the dome */}
      <Dome songs={songs} spin={spin} k={stir} />
      <Ball at={DOME} r={DR} mat={clay("#D9F1FA", { opacity: 0.2, rough: 0.04, coat: 1, env: 1.5 })} shadow={false} />
      <mesh position={[-0.17, 2.17, 0.37]} rotation={[-0.4, -0.45, 0.9]} geometry={hoop(0.16, 0.012, 1.1)} material={clay("#FFFFFF", { opacity: 0.75, emissive: "#FFFFFF", glow: 0.5 })} />
      {/* arms with white gloves */}
      {arms.map((h, i) => { const q = i ? 1 : -1, sh: V3 = [q * 0.58, 1.0, 0.05], el: V3 = [(sh[0] + h[0]) / 2 + q * 0.13, (sh[1] + h[1]) / 2 - 0.1, (sh[2] + h[2]) / 2 + 0.02], d = new THREE.Vector3(h[0] - el[0], h[1] - el[1], h[2] - el[2]).normalize(), dir: V3 = [d.x, d.y, d.z], fing = aim[i] ?? dir;
        return <group key={i}><Rod a={sh} b={el} r={0.034} mat={clay("#3B3642", { rough: 0.5 })} /><Rod a={el} b={h} r={0.034} mat={clay("#3B3642", { rough: 0.5 })} /><mesh position={h} quaternion={aimHand(fing, aim[i] ? [0, 0.5, 0.9] : [q * 0.5, 0.4, -0.9])} scale={1.25} geometry={handGeo(hand[i], i ? -1 : 1)[0]} material={white} castShadow /><Cuff at={h} dir={dir} color="#FFFFFF" r={0.05} /></group>; })}
      {children}
    </group>
  );
};

// ================================================================ people with hands
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
const grinGeo = () => build("ss-grin", () => { const C = (r: number, h: number) => once(`ss-gh${r}`, () => new THREE.CylinderGeometry(r, r, h, 36, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2)); return [{ g: C(0.068, 0.016), c: "#2B2530", at: [0, 0.003, -0.004] }, { g: C(0.062, 0.02), c: "#7A2230" }, E([0, -0.043, 0.004], [0.034, 0.018, 0.012], "#EF7F92"), { g: BX(0.108, 0.017, 0.022, 0.004), c: "#FFFFFF", at: [0, -0.0085, 0.001] }]; });
const Grin: React.FC<{ k: number }> = ({ k }) => k < 0.08 ? null : <group position={[0, -0.062, 0.189]} rotation={[0.34, 0, 0]} scale={[lerp(0.8, 1, k), k, 1]}><Built g={grinGeo()} mat={painted(0.35, { coat: 0.4 })} shadow={false} /></group>;
type PeopleP = { grin?: number; at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const People: React.FC<PeopleP> = ({ look, pose: pose0, hands = [], grin = 0, onHead, children, ...p }) => {
  const pose = grin > 0.08 ? { ...pose0, face: { ...pose0.face, open: 0, smile: 1 } } : pose0, w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={pose} onHead={<><Grin k={clamp01(grin)} />{onHead}</>} {...p}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}
      {children}
    </EyePerson>
  );
};
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const world = (at: V3, yaw: number, p: V3): V3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return [at[0] + c * p[0] + s * p[2], at[1] + p[1], at[2] - s * p[0] + c * p[2]]; };
const Bib: React.FC = () => <><RBox at={[0, 0.27, 0.128]} size={[0.2, 0.22, 0.03]} r={0.014} mat={clay("#3E5C86")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.085, 0.36, 0.135]} b={[q * 0.1, 0.5, 0.05]} r={0.016} mat={clay("#3E5C86")} />)}<RBox at={[0, 0.27, 0.146]} size={[0.1, 0.075, 0.012]} r={0.006} mat={clay("#547AAE")} />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.08, 0.365, 0.147]} r={0.012} mat={metal(GOLD)} />)}</>;

// ================================================================ the living room in the evening
const DENW = "#2E5264";
const denGeo = () => build("ss-den", () => {
  const o: Part[] = [{ g: BX(14, 7, 0.1), c: DENW, at: [0, 3.4, -1.75] }, { g: BX(14, 0.95, 0.06), c: "#254555", at: [0, 0.48, -1.68] }, { g: BX(14, 0.05, 0.1, 0.015), c: "#3F6A7E", at: [0, 0.97, -1.66] }, { g: BX(14, 0.12, 0.1, 0.02), c: "#1E3946", at: [0, 0.06, -1.65] }, { g: BX(14, 0.1, 15.8), c: "#B77B52", at: [0, -0.05, 6.1] }];
  for (let i = 0; i < 18; i++) o.push({ g: BX(14, 0.004, 0.012), c: "#9C6440", at: [0, 0.001, -1.5 + i * 0.32] });
  for (let i = 0; i < 26; i++) o.push({ g: BX(0.012, 0.004, 0.31), c: "#9C6440", at: [-3.6 + random(`pk${i}`) * 7.2, 0.0012, -1.34 + (i % 13) * 0.32] });
  // the window: night, a moon, roofs
  o.push({ g: BX(1.3, 1.5, 0.06, 0.02), c: "#EADBC6", at: [-1.5, 2.12, -1.68] }, { g: BX(1.12, 1.32, 0.05), c: "#23315F", at: [-1.5, 2.12, -1.65] }, E([-1.8, 2.5, -1.615], [0.13, 0.13, 0.015], "#FFF1C4"));
  for (let i = 0; i < 6; i++) { const h = 0.3 + 0.35 * random(`rf${i}`); o.push({ g: BX(0.185, 1, 0.02), c: i % 2 ? "#3A4A80" : "#33417A", at: [-1.965 + i * 0.187, 1.46 + h / 2, -1.622], s: [1, h, 1] }); for (let k = 0; k < 3; k++) if (random(`wn${i}${k}`) > 0.4) o.push({ g: BX(0.045, 0.05, 0.01), c: "#FFD98A", at: [-1.965 + i * 0.187 + (k % 2 ? 0.035 : -0.035), 1.52 + k * 0.1, -1.607] }); }
  o.push({ g: BX(0.045, 1.32, 0.05), c: "#EADBC6", at: [-1.5, 2.12, -1.6] }, { g: BX(1.12, 0.045, 0.05), c: "#EADBC6", at: [-1.5, 2.15, -1.6] }, { g: BX(1.5, 0.07, 0.2, 0.02), c: "#EADBC6", at: [-1.5, 1.36, -1.6] });
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) o.push({ g: CY(0.07, 1.95, 12), c: i % 2 ? "#C96A4C" : "#D87B5C", at: [-1.5 + q * (0.68 + i * 0.1), 2.02, -1.56] });
  o.push(limb([-2.5, 3.02, -1.55], [-0.5, 3.02, -1.55], 0.02, 0.02, GOLD));
  // a shelf with records
  o.push({ g: BX(1.5, 0.05, 0.3, 0.015), c: "#A9704A", at: [0.62, 2.42, -1.52] });
  for (let i = 0; i < 22; i++) o.push({ g: BX(0.034, 0.32, 0.26), c: ["#E9DCC8", "#C96A4C", "#7FA6A0", "#D9A65B", "#93A7BC", "#B98A74"][Math.floor(random(`rc${i}`) * 6)], at: [-0.04 + i * 0.043, 2.605, -1.52], rot: [0, 0, i > 19 ? -0.16 : 0] });
  o.push({ g: CY(0.075, 0.2, 16, 0.055), c: "#D87B5C", at: [1.2, 2.545, -1.52] }); for (let i = 0; i < 8; i++) o.push(E([1.2 + 0.1 * Math.cos(i * 2.4), 2.72 + 0.05 * (i % 3), -1.52 + 0.08 * Math.sin(i * 2.4)], [0.06, 0.085, 0.05], i % 2 ? "#5E9A5B" : "#79B46E"));
  // rug
  o.push({ g: CY(1.75, 0.016, 60), c: "#E9D9BE", at: [0, 0.008, 0.45] }, { g: CY(1.6, 0.02, 60), c: "#C96A4C", at: [0, 0.008, 0.45] }, { g: CY(1.45, 0.024, 60), c: "#E9D9BE", at: [0, 0.008, 0.45] }, { g: CY(0.75, 0.028, 60), c: "#D9A65B", at: [0, 0.008, 0.45] }, { g: CY(0.62, 0.032, 60), c: "#E9D9BE", at: [0, 0.008, 0.45] });
  return o;
});
const sofaGeo = () => build("ss-sofa", () => { const c = "#E7D6BE", d = "#D8C3A6", o: Part[] = [{ g: BX(2.1, 0.26, 0.78, 0.08), c: d, at: [0, 0.23, -0.72] }, { g: BX(2.1, 0.76, 0.26, 0.11), c, at: [0, 0.68, -1.13] }]; for (const q of [-1, 1]) o.push({ g: BX(0.26, 0.62, 0.84, 0.11), c, at: [q * 1.1, 0.4, -0.74] }, { g: BX(0.98, 0.18, 0.72, 0.075), c, at: [q * 0.495, 0.41, -0.68] }, { g: CY(0.03, 0.1, 10), c: WOOD2, at: [q * 1.0, 0.05, -0.45] }); o.push({ g: BX(0.36, 0.34, 0.14, 0.06), c: "#C96A4C", at: [-0.82, 0.66, -0.9], rot: [-0.3, 0, 0.3] }); return o; });
const BULB: V3[] = Array.from({ length: 24 }, (_, i) => { const u = (i / 23) * 3, k = u - Math.floor(Math.min(u, 2.999)); return [-3.3 + (6.6 * i) / 23, 3.2 - 0.62 * k * (1 - k) * 1.6, -1.5]; });
const Den: React.FC<{ t: number; sofa?: boolean; party?: number }> = ({ t, sofa = true, party = 0 }) => {
  const on = (i: number) => (i + Math.floor(t * 2.5)) % 3 !== 0;
  return (
    <group dispose={null}>
      <Built g={denGeo()} mat={painted(0.8)} />{sofa ? <Built g={sofaGeo()} mat={painted(0.9)} /> : null}
      <Tube name="ss-wire" pts={BULB.map((p) => [p[0], p[1] + 0.05, p[2]] as V3)} r={0.008} mat={clay("#173240")} shadow={false} />
      <Swarm max={24} shadow={false} mat={clay("#FFF3CF", { emissive: "#FFD98A", glow: 1.2 })} pts={BULB.map((p, i) => ({ p, r: on(i) ? 0.047 : 0 }))} /><Swarm max={24} shadow={false} mat={clay("#E0A96A", { rough: 0.4 })} pts={BULB.map((p, i) => ({ p, r: on(i) ? 0 : 0.042 }))} />
      {/* a floor lamp */}
      <group position={[-1.78, 0, -1.0]}><Seg a={[0, 0.02, 0]} b={[0, 1.45, 0]} r={0.018} mat={metal(GOLD)} /><Ball at={[0, 0.02, 0]} r={[0.16, 0.03, 0.16]} mat={metal(GOLD)} /><mesh position={[0, 1.52, 0]} material={clay("#FFE3B0", { emissive: "#FFC56B", glow: 0.75, side: THREE.DoubleSide })}><cylinderGeometry args={[0.13, 0.24, 0.3, 36, 1, true]} /></mesh></group>
      {party > 0.02 ? Array.from({ length: 26 }, (_, i) => { const a = t * 0.35 + i * 2.4, x = mod(random(`ds${i}`) * 7 + t * 0.3, 7) - 3.5; return <mesh key={i} position={[x, 1.1 + 2.3 * random(`dy${i}`), -1.69]} rotation={[0, 0, a]} material={clay("#BFE3EE", { emissive: "#CFEFFA", glow: r1(0.5 * party), rough: 1 })}><circleGeometry args={[0.045, 14]} /></mesh>; }) : null}
    </group>
  );
};
const Home: React.FC<StudioProps & { t: number; sofa?: boolean; party?: number }> = ({ t, sofa, party, children, ...p }) => <Studio at={[0, 1, -0.2]} area={2.7} floor={false} bg={DENW} light={2.5} ambient={0.86} shade={0.78} keyColor="#FFE9CC" keyDir={[-2.8, 5.4, 5.0]} {...p}><Den t={t} sofa={sofa} party={party} />{children}</Studio>;

// ================================================================ hook
const EARS = (k = 1): ToyPose["arms"] => [{ to: [lerp(-0.2, -0.285, k), lerp(0.6, 1.135, k), lerp(0.3, 0.05, k)], pole: [-1, -0.55, 0.25] }, { to: [lerp(0.2, 0.285, k), lerp(0.6, 1.135, k), lerp(0.3, 0.05, k)], pole: [1, -0.55, 0.25] }];
const EARH: HandSpec[] = [{ i: 0, dir: [0.12, 1, -0.05], up: [-1, 0.1, 0.25], pose: "flat" }, { i: 1, dir: [-0.12, 1, -0.05], up: [1, 0.1, 0.25], pose: "flat" }];
const Meet: React.FC<ShotP> = ({ t }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, -0.6], h: 1.72, yaw: 0.12, pitch: 0.05 }, { at: 0, dur: 3.2, c: [0, 1.23, -0.6], h: 1.56, yaw: -0.07, pitch: 0.04 }]);
  const sway = (i: number) => 0.09 * Math.sin(t * 6.4 + i * 1.7), wince = Math.max(0, Math.sin(t * 3.2));
  const pose: ToyPose = { hip: -0.335, lean: -0.02, feet: [{ p: [-0.13, 0, 0.42] }, { p: [0.13, 0, 0.42] }], arms: EARS(), head: { roll: 0.06 * Math.sin(t * 3.1), pitch: 0.03 }, face: { smile: -1, brow: -0.55, worry: 0.75, blush: 0.8 } };
  return (
    <Home view={cam} t={t} party={1} at={[0, 1, -0.7]} area={1.7}>
      <People at={[0, 0, -0.7]} look={HERO} pose={pose} eyes={{ open: 0.92 - 0.3 * wince, yaw: 0, pitch: 0.02 }} hands={EARH} />
      <Singer a="A" at={[-0.66, 0.5, -0.66]} yaw={0.62} lean={0.16} side={-0.1 + sway(0) * 0.5} tilt={sway(0)} nod={-0.12} face={singing(t, 0)} wave={0.75 + 0.35 * Math.sin(t * 6.4)} />
      <Singer a="A" at={[0.66, 0.5, -0.66]} yaw={-0.62} lean={0.16} side={0.1 + sway(1) * 0.5} tilt={sway(1)} nod={-0.12} face={singing(t, 1)} wave={0.55 + 0.35 * Math.sin(t * 6.4 + 2)} />
      <Singer a="A" at={[0.0, 1.0, -1.1]} s={0.9} yaw={0} lean={0.24} side={sway(2) * 0.6} tilt={sway(2)} nod={0.05} face={singing(t, 2)} wave={0.95 + 0.35 * Math.sin(t * 6.4 + 4)} />
      <Notes t={t} from={[-0.86, 1.3, -0.5]} to={[-0.92, 1.95, -0.5]} n={2} c={COL.A.l} s={0.7} seed="a" /><Notes t={t} from={[0.86, 1.3, -0.5]} to={[0.92, 1.95, -0.5]} n={2} c={COL.A.l} s={0.7} seed="b" /><Notes t={t} from={[-0.3, 1.72, -0.7]} to={[-0.58, 1.98, -0.7]} n={3} c={COL.A.l} s={0.7} seed="c" per={2.2} /><Notes t={t} from={[0.3, 1.72, -0.7]} to={[0.6, 1.95, -0.7]} n={3} c={COL.A.l} s={0.7} seed="d" per={2.2} />
    </Home>
  );
};

// ---------------------------------------------------------------- the workshop
const WORKW = "#86A79C";
const workGeo = () => build("ss-work", () => {
  const o: Part[] = [{ g: BX(14, 7, 0.1), c: WORKW, at: [0, 3.4, -1.3] }, { g: BX(14, 0.1, 15.4), c: "#C39C73", at: [0, -0.05, 6.3] }, { g: BX(14, 0.14, 0.08, 0.02), c: "#6B8C82", at: [0, 0.07, -1.22] }, { g: BX(2.7, 1.5, 0.05, 0.02), c: "#D9BD94", at: [0.2, 2.35, -1.22] }];
  for (let i = 0; i < 9; i++) o.push({ g: BX(14, 0.004, 0.014), c: "#A9835C", at: [0, 0.001, -1.1 + i * 0.5] });
  for (let i = 0; i < 17; i++) for (let j = 0; j < 9; j++) o.push({ g: CY(0.012, 0.01, 8), c: "#A98C62", at: [-1.08 + i * 0.16, 1.71 + j * 0.16, -1.193], rot: [Math.PI / 2, 0, 0] });
  const st = "#AEB8C2", rd = "#C9503F";
  // hammer, screwdrivers, saw, spanners, a coil
  o.push(limb([-0.85, 1.9, -1.15], [-0.85, 2.4, -1.15], 0.025, 0.02, "#8A5A3A"), { g: BX(0.26, 0.09, 0.08, 0.02), c: st, at: [-0.85, 2.44, -1.15] });
  [0, 1, 2].forEach((i) => o.push(limb([-0.5 + i * 0.13, 2.2, -1.15], [-0.5 + i * 0.13, 2.42, -1.15], 0.03, 0.026, i % 2 ? "#3E5C86" : rd), limb([-0.5 + i * 0.13, 1.95, -1.15], [-0.5 + i * 0.13, 2.2, -1.15], 0.009, 0.009, st)));
  o.push({ g: BX(0.6, 0.16, 0.02), c: st, at: [0.88, 2.72, -1.15], rot: [0, 0, -0.12] }, { g: BX(0.16, 0.2, 0.05, 0.03), c: rd, at: [1.24, 2.67, -1.15], rot: [0, 0, -0.12] });
  [0, 1, 2, 3].forEach((i) => o.push(limb([0.72 + i * 0.14, 1.95, -1.15], [0.72 + i * 0.14, 2.28 - i * 0.04, -1.15], 0.017, 0.017, st), { g: hoop(0.034, 0.015, 4.6), c: st, at: [0.72 + i * 0.14, 2.32 - i * 0.04, -1.15], rot: [0, 0, 2.4] }));
  // the bench on the right with a radio's insides, records and a pot of brushes
  o.push({ g: BX(1.5, 0.08, 0.62, 0.02), c: "#A9704A", at: [1.75, 0.82, -0.85] }); for (const x of [1.1, 2.4]) o.push({ g: BX(0.08, 0.8, 0.5), c: "#8A5A3A", at: [x, 0.4, -0.85] });
  for (let i = 0; i < 5; i++) o.push({ g: CY(0.19, 0.022, 34), c: i % 2 ? "#3A3445" : "#221E29", at: [1.4 + 0.012 * (i % 3), 0.875 + i * 0.024, -0.82] }); o.push({ g: CY(0.06, 0.02, 20), c: "#C96A4C", at: [1.4, 0.99, -0.82] });
  o.push({ g: CY(0.07, 0.17, 18), c: rd, at: [1.85, 0.95, -0.95] }); [0, 1, 2].forEach((i) => o.push(limb([1.83 + i * 0.02, 1.0, -0.95], [1.79 + i * 0.06, 1.24, -0.95], 0.01, 0.01, "#8A5A3A")));
  // gears on the left wall
  for (const [x, y, r, c] of [[-1.62, 2.5, 0.26, "#D9A65B"], [-1.98, 2.16, 0.19, "#C98A54"], [-1.5, 2.03, 0.15, "#AEB8C2"]] as [number, number, number, string][]) { o.push({ g: CY(1, 0.06, 40), c, at: [x, y, -1.2], rot: [Math.PI / 2, 0, 0], s: [r, 1, r] }); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; o.push({ g: BX(0.05, 0.05, 0.06), c, at: [x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03, -1.2], rot: [0, 0, a], s: [1.1, 1, 1] }); } o.push({ g: CY(1, 0.07, 24), c: WORKW, at: [x, y, -1.2], rot: [Math.PI / 2, 0, 0], s: [r * 0.3, 1, r * 0.3] }); }
  return o;
});
const Work: React.FC<StudioProps & { t: number }> = ({ t, children, ...p }) => (
  <Studio at={[0, 1, 0]} area={2.3} floor={false} bg={WORKW} light={2.6} ambient={0.88} shade={0.8} keyColor="#FFF0D8" keyDir={[-2.6, 5.2, 5.0]} {...p}>
    <Built g={workGeo()} mat={painted(0.75)} />
    <group position={[0.55, 3.15, 0.1]} rotation={[0, 0, 0.05 * Math.sin(t * 1.3)]}><Seg a={[0, 0, 0]} b={[0, 1.4, 0]} r={0.01} mat={clay(DARK)} /><mesh position={[0, 0, 0]} material={clay("#C9503F", { side: THREE.DoubleSide })} castShadow><coneGeometry args={[0.28, 0.24, 36, 1, true]} /></mesh><Ball at={[0, -0.08, 0]} r={0.08} mat={clay("#FFF3CF", { emissive: "#FFE3A0", glow: 1.1 })} shadow={false} /></group>
    {children}
  </Studio>
);
const SPAN = 1.72; // the spanner stands this far round from the knob's red mark, so it is pulled down on the engineer's side
const spannerEnd = (dial: number, L: number): V3 => { const f = -lerp(-1.05, 1.05, dial) + SPAN; return [-Math.sin(f) * L, 0.86 + Math.cos(f) * L, 0.46]; };
const Spanner: React.FC<{ dial: number }> = ({ dial }) => <><Rod a={spannerEnd(dial, 0.13)} b={spannerEnd(dial, 0.62)} r={0.026} mat={metal("#C4CCD6")} /><mesh position={[0, 0.86, 0.45]} rotation={[0, 0, -lerp(-1.05, 1.05, dial) + SPAN + 0.6]} geometry={hoop(0.165, 0.028, 5.1)} material={metal("#C4CCD6")} castShadow /></>;
const Dial: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.btn + 0.05) / (T.less + 0.55 - T.btn)), dial = lerp(0.95, 0.1, k), done = smooth((t - T.less - 0.6) / 0.25), pull = Math.sin(Math.PI * k);
  const at: V3 = [lerp(-0.9, -0.84, k), 0, 0.62], yaw = 1.62, h1 = local(at, yaw, spannerEnd(dial, 0.57)), h2 = local(at, yaw, spannerEnd(dial, 0.42));
  const cam = shotAt(t, [{ at: 0, c: [-0.18, 1.06, 0.2], h: 1.95, yaw: 0.34, pitch: 0.05 }, { at: T.btn - 0.6, dur: 2.6, c: [-0.16, 0.98, 0.25], h: 1.6, yaw: 0.02, pitch: 0.04 }]);
  const pose: ToyPose = { hip: -0.03 - 0.16 * k, lean: 0.2 + 0.22 * k, feet: [{ p: [-0.13, 0, -0.16] }, { p: [0.12, 0, 0.14] }], arms: [{ to: [h1[0], h1[1], h1[2] - 0.05], pole: [-1, -0.6, -0.2] }, { to: [h2[0], h2[1], h2[2] - 0.05], pole: [1, -0.6, -0.2] }], head: { yaw: -0.8, pitch: -0.14 }, face: { smile: done > 0.5 ? 1 : 0.1, open: pull > 0.4 ? 0.25 : 0, brow: done > 0.5 ? 0.7 : -0.5, blush: 0.6 } };
  return (
    <Work view={cam} t={t}>
      <Juke dial={dial} f={{ look: [-0.55 + 0.35 * k, -0.75], lid: done > 0.5 ? 0.2 : 0.02, brow: done > 0.5 ? 0.2 : 0.9, worry: 0.6 * (1 - done), smile: done > 0.5 ? 0.7 : 0, open: 0.42 * pull }} arms={[[-0.76, 0.5 + 0.1 * pull, 0.2], [0.78, lerp(0.5, 0.72, pull), 0.24]]} roll={-0.03 * pull} stir={0.35 * pull} spin={t * 0.6} lit={0.6 + 0.4 * done} />
      <Spanner dial={dial} />
      <People at={at} yaw={yaw} look={ENGI} pose={pose} onTorso={<Bib />} grin={done} eyes={{ yaw: 0.05, pitch: -0.2 * (1 - done), each: [1, 1] }} hands={[{ i: 0, dir: [0.35, -0.1, 1], up: [-0.6, 0.6, 0.2], pose: "fist" }, { i: 1, dir: [-0.2, -0.1, 1], up: [0.6, 0.6, 0.2], pose: "fist" }]} />
    </Work>
  );
};

// ---------------------------------------------------------------- songs pass on a belt; nobody believes them
const Belt2: React.FC<{ y: number; z: number; w?: number; shift: number; x0?: number; x1?: number }> = ({ y, z, w = 0.42, shift, x0 = -3, x1 = 3 }) => (
  <group position={[(x0 + x1) / 2, y, z]}>
    <RBox at={[0, -0.05, 0]} size={[x1 - x0, 0.09, w + 0.06]} r={0.04} mat={clay("#C9A06F", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, -0.012, 0]} size={[x1 - x0 - 0.04, 0.03, w - 0.03]} r={0.012} mat={clay("#3B3642", { rough: 0.85 })} />
    <Copies geo={once("ss-slat", () => new THREE.BoxGeometry(0.018, 0.004, 1))} mat={clay("#5D5668", { rough: 0.8 })} shadow={false} items={Array.from({ length: Math.floor((x1 - x0) / 0.2) }, (_, i) => ({ p: [mod(i * 0.2 + shift, x1 - x0 - 0.1) - (x1 - x0 - 0.1) / 2, 0.0045, 0] as V3, s: [1, 1, w - 0.05] as V3 }))} />
    {Array.from({ length: Math.max(2, Math.round((x1 - x0) / 1.2)) }, (_, i) => <RBox key={i} at={[lerp(-(x1 - x0) / 2 + 0.2, (x1 - x0) / 2 - 0.2, i / (Math.max(2, Math.round((x1 - x0) / 1.2)) - 1)), -y / 2 - 0.04, 0]} size={[0.09, y - 0.08, w * 0.7]} r={0.02} mat={clay("#8A5A3A")} />)}
  </group>
);
const Passing: React.FC<ShotP> = ({ t, T }) => {
  const v = 0.62, x = (i: number) => (i - RUN0 - 1) * 0.44 - v * (t - T.nope + 0.9), no = ramp(t, T.nope - 0.1, 0.2), shake = no * 0.42 * Math.sin((t - T.nope) * 13), mid = Math.max(-0.5, Math.min(0.5, x(RUN0 + 1) * 0.7));
  const cam = shotAt(t, [{ at: 0, c: [0.3, 1.14, -0.1], h: 1.9, yaw: -0.32, pitch: 0.12 }, { at: T.because - 0.1, dur: 3.4, c: [0.06, 1.22, -0.2], h: 1.55, yaw: 0.12, pitch: 0.07 }]);
  const pose: ToyPose = { lean: 0.08, arms: [{ to: [-0.06, 1.36, 0.19], pole: [-1, -0.8, 0] }, { to: [-0.1, 1.06, 0.25], pole: [1, -0.6, 0] }], head: { yaw: shake + mid * 0.4 * (1 - no), roll: 0.1 * (1 - no), pitch: 0.1 * (1 - no) }, face: { smile: -0.5, brow: 0.2, worry: -0.35 } };
  return (
    <>
      <Home view={cam} t={t} sofa={false} party={0.6} at={[0, 1, -0.1]} area={1.9}>
        <People at={[-0.36, 0, -0.62]} look={HERO} pose={pose} eyes={{ yaw: no > 0.5 ? 0 : mid, pitch: no > 0.5 ? 0 : -0.35, open: 0.72, each: [1, no > 0.5 ? 1 : 0.55] }} hands={[{ i: 0, dir: [0.45, 0.9, 0.0], up: [-0.3, 0.1, 0.9], pose: "point" }, { i: 1, dir: [-1, 0.25, 0.1], up: [0, 0.4, 0.9], pose: "flat" }]} />
        <RBox at={[0.55, 0.41, -0.62]} size={[0.62, 0.82, 0.5]} r={0.05} mat={clay(WOOD)} /><Ball at={[0.55, 0.42, -0.37]} r={[0.2, 0.2, 0.03]} mat={clay("#3B3642")} />
        <BrainToy at={[0.55, 0.82, -0.6]} scale={0.88} yaw={-0.1 + shake} pose={{ arms: [[-0.52, -0.06, 0.12], [0.2, -0.05, 0.34]], face: { look: [no > 0.5 ? 0 : mid * 2, no > 0.5 ? 0 : -0.8], brow: -0.2, worry: -0.7, smile: -0.5 }, roll: 0.06 * Math.sin(t * 2) }} />
        <Belt2 y={0.52} z={0.12} shift={-v * t} />
        {TRIPLE.map((a, i) => Math.abs(x(i)) > 1.8 ? null : <Singer key={i} a={a} at={[x(i), 0.52, 0.12]} s={0.5} yaw={0.1} face={singing(t, i)} tilt={0.08 * Math.sin(t * 6 + i)} />)}
      </Home>
      <Tag x={540} y={236} on={lab(t, T.because + 0.75, T.nope + 1.2)} size={56} bg={no > 0.5 ? "#F9D2D2" : "#FFFFFF"}>{no > 0.5 ? "չի թվում" : "պատահակա՞ն"}</Tag>
    </>
  );
};

// ================================================================ complaint: the same singer again, and again
const Again: React.FC<ShotP> = ({ t, T }) => {
  const JP: V3 = [-0.42, 0, -0.62], JY = 0.26, press = bump(t, T.mix - 0.12, 0.5), go = smooth((t - T.mix - 0.45) / 0.55), yaw = lerp(-1.5, -0.62, go), at: V3 = [lerp(0.12, 0.92, go), 0, lerp(-0.06, 0.02, go)];
  const btn = world(JP, JY, [0, 0.86, 0.46]), reach = local(at, yaw, btn), door = smooth((t - T.same + 0.35) / 0.3), stir = ramp(t, T.mix, 0.25) * (1 - ramp(t, T.row, 0.6));
  const outs = [T.same - 0.05, T.again - 0.12, T.row - 0.18], spots: V3[] = [[-0.78, 0, 0.72], [-0.2, 0, 0.86], [0.38, 0, 0.72]], n = outs.filter((q) => t > q + 0.3).length;
  const cam = shotAt(t, [{ at: 0, c: [-0.22, 1.16, -0.2], h: 2.1, yaw: -0.12, pitch: 0.08 }, { at: T.comp.start, dur: 1.2, c: [-0.2, 1.12, -0.2], h: 1.8, yaw: -0.36 }, { at: T.same - 0.4, dur: 0.9, c: [0.04, 0.98, 0.1], h: 2.3, yaw: -0.08, pitch: 0.12 }, { at: T.row, dur: 1.5, c: [0.12, 1.02, 0.2], h: 2.05, yaw: -0.02 }]);
  const wp = walk((at[0] / 0.8), 0.6), moving = go > 0.02 && go < 0.98, clap = 0.05 * Math.abs(Math.sin(t * 11));
  const arms: ToyPose["arms"] = go < 0.3 ? [{ to: mix3([-0.2, 0.8, 0.2], [reach[0], reach[1], reach[2] - 0.08], smooth((t - T.mix + 0.55) / 0.4)), pole: [-1, -0.5, 0] }, { swing: 0.1, bend: 0.4 }]
    : n < 2 ? [{ to: [-0.05 - clap, 1.18, 0.34], pole: [-1, -0.7, 0] }, { to: [0.05 + clap, 1.18, 0.34], pole: [1, -0.7, 0] }] : n < 3 ? [{ to: [-0.27, 1.05, 0.26], pole: [-1, -0.7, 0] }, { to: [0.27, 1.05, 0.26], pole: [1, -0.7, 0] }] : [{ to: [-0.2, 1.6, 0.1], pole: [-1, 0.1, 0.2] }, { to: [0.2, 1.6, 0.1], pole: [1, 0.1, 0.2] }];
  const hands: HandSpec[] = go < 0.3 ? [{ i: 0, dir: [0, -0.25, 1], up: [0, 1, 0.2], pose: "flat" }] : n < 2 ? [{ i: 0, dir: [0.15, 0.9, 0.35], up: [-1, 0, 0.1], pose: "flat" }, { i: 1, dir: [-0.15, 0.9, 0.35], up: [1, 0, 0.1], pose: "flat" }] : n < 3 ? [{ i: 0, dir: [-0.5, 0.35, 0.8], up: [0, -1, 0.4], pose: "open" }, { i: 1, dir: [0.5, 0.35, 0.8], up: [0, -1, 0.4], pose: "open" }] : [{ i: 0, dir: [0.5, 0.8, -0.1], up: [-0.8, 0.5, 0.1], pose: "open" }, { i: 1, dir: [-0.5, 0.8, -0.1], up: [0.8, 0.5, 0.1], pose: "open" }];
  const pose: ToyPose = { ...(moving ? { feet: wp.feet, hip: wp.hip } : {}), lean: 0.3 * (1 - go), arms, head: { yaw: go < 0.3 ? 0.35 : 0.1, pitch: go < 0.3 ? 0.1 : 0.12 }, face: n < 2 ? { smile: 1, open: n === 1 ? 0.5 : 0, brow: 0.6 } : n < 3 ? { smile: -0.1, brow: 0.5, worry: 0.2 } : { smile: -1, open: 0.6, brow: 0.6, worry: 1 } };
  return (
    <Home view={cam} t={t} sofa={false} party={0.8} at={[0, 1, 0]} area={2.2}>
      <Juke at={JP} yaw={JY} press={press} stir={stir} spin={(t - T.mix) * 1.1} door={door} f={{ look: go < 0.3 ? [0.5, -0.3] : [0.35, -0.5], smile: 0.9, brow: 0.4, lid: 0.12, open: door > 0.5 ? 0.35 * Math.abs(Math.sin(t * 5)) : 0 }} hop={0.02 * stir * Math.abs(Math.sin(t * 12))} roll={0.02 * stir * Math.sin(t * 12)} songs={SONGS} />
      <People at={at} yaw={yaw} look={HERO} pose={pose} grin={n === 1 ? 1 : 0} eyes={{ yaw: go < 0.3 ? 0 : -0.25, pitch: -0.3, open: n > 2 ? 1 : 0.95 }} hands={hands} />
      {outs.map((q, i) => { const u = smooth((t - q) / 0.55), d = world(JP, JY, [0, 0.12, 0.35]); return t < q ? null : <Singer key={i} a="A" at={[lerp(d[0], spots[i][0], u), lerp(d[1], 0.03, u) + 0.32 * Math.sin(Math.PI * u) + 0.035 * Math.abs(Math.sin(t * 6.4 + i)) * (u >= 1 ? 1 : 0), lerp(d[2], spots[i][2], u)]} s={lerp(0.42, 0.74, u)} yaw={lerp(0.26 + 6.28 * (1 - u), [0.3, 0.05, 0.2][i], u)} side={0.07 * Math.sin(t * 6.4 + i)} tilt={0.1 * Math.sin(t * 6.4 + i)} wave={0.7 + 0.5 * Math.sin(t * 6.4 + i * 2)} face={u < 1 ? "calm" : singing(t, i)} />; })}
      {n > 0 ? <Notes t={t} from={[-0.2, 0.7, 0.9]} to={[0.62, 1.5, 0.4]} n={2 + n} c={COL.A.c} s={0.6} /> : null}
    </Home>
  );
};
// ---------------------------------------------------------------- the street: placards
const NOTC = "պատահական չէ";
const Placard: React.FC<{ at: V3; roll?: number; yaw?: number; pic?: boolean; s?: number; len?: number }> = ({ at, roll = 0, yaw = 0, pic, s = 1, len = 0.9 }) => (
  <group position={at} rotation={[0, yaw, roll]} scale={s}>
    <Seg a={[0, -len, -0.03]} b={[0, 0.1, -0.03]} r={0.02} mat={clay("#A9704A")} /><RBox at={[0, 0.2, 0]} size={[1.02, 0.42, 0.035]} r={0.014} mat={clay("#FFFDF6", { rough: 0.8 })} /><RBox at={[0, 0.2, -0.006]} size={[1.06, 0.46, 0.03]} r={0.014} mat={clay("#2E2933")} />
    {pic ? [-0.3, 0, 0.3].map((x) => <group key={x} position={[x, 0.08, 0.02]} scale={[0.36, 0.36, 0.12]}><Built g={headGeo("A")} mat={SKINM()} shadow={false} /><Built g={faceGeo("sing", "A")} mat={painted(0.35, { coat: 0.4 })} shadow={false} /></group>) : <Words at={[0, 0.2, 0.0195]} h={0.4} max={1.3}>{NOTC}</Words>}
  </group>
);
const LADY: ToyLook = { top: "#C96A4C", hair: "#8A5A35", style: "bob", logo: false, legs: "#5C5470" }, LAD: ToyLook = { top: "#6E8C5A", hair: "#2C2430", style: "short", logo: false, skin: "#EDB98F", legs: "#4B5568" };
const DAYSKY: [string, string, string] = ["#FFF0DA", "#CDE5F2", "#9CCAE8"];
const Protest: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 1.72, 1], h: 2.2, yaw: -0.45, pitch: 0.0 }, { at: T.users - 0.05, dur: 1.5, c: [0, 1.72, 1], h: 2.7, yaw: 0.0, pitch: 0.03 }, { at: T.notR, dur: 1.5, c: [0.02, 1.7, 1.2], h: 2.25, yaw: 0.14, pitch: 0.0 }]);
  const b = (i: number) => 0.07 * Math.abs(Math.sin(t * 5.4 + i * 1.3)), yell = 0.45 + 0.45 * Math.sin(t * 13), who = (x: number, i: number): ToyPose => ({ hip: 0.03 * Math.abs(Math.sin(t * 5.4 + i)) - 0.02, arms: x < 0 ? [{ to: [-0.2, 1.62 + b(i), 0.16], pole: [-1, -0.3, 0] }, { to: [0.2, 1.05, 0.3], pole: [1, -0.6, 0] }] : [{ to: [-0.2, 1.05, 0.3], pole: [-1, -0.6, 0] }, { to: [0.2, 1.62 + b(i), 0.16], pole: [1, -0.3, 0] }], face: { smile: -1, open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9 + i)), worry: -0.8, brow: -0.2 }, head: { roll: 0.06 * Math.sin(t * 5.4 + i) } });
  const crowd = Array.from({ length: 34 }, (_, i) => ({ x: -3.1 + (i % 9) * 0.76 + 0.3 * (random(`cx${i}`) - 0.5) + (i % 2) * 0.2, z: 0.75 - Math.floor(i / 9) * 0.62, s: 0.94 + 0.12 * random(`cs${i}`), id: i + 3 }));
  return (
    <Studio view={cam} at={[0, 1.2, 0.8]} area={3.6} floor={false} light={2.3} ambient={0.88} shade={0.7} keyDir={[-3.4, 6.5, 6]} keyColor="#FFF1DA">
      <Sky c={DAYSKY} /><group position={[1.6, 0, -0.9]}><Street snow={0} lit={0} parked={false} /></group>
      <Folk people={crowd} hop={(i) => b(i)} />
      {([[-1.45, 2.12, 0.55, 0.08], [1.5, 2.2, 0.3, -0.1], [-0.55, 2.62, -0.5, -0.05], [0.72, 2.66, -0.6, 0.07], [-2.1, 2.72, -0.8, 0.05], [2.2, 2.72, -0.8, -0.04]] as [number, number, number, number][]).map(([x, y, z, r], i) => <Placard key={i} at={[x, y + b(i * 2 + 1), z]} roll={r + 0.05 * Math.sin(t * 5.4 + i)} pic={i === 1 || i === 2} />)}
      <People at={[-0.86, 0, 1.55]} yaw={0.12} look={LADY} pose={who(-1, 1)} eyes={{ open: 0.85 }} hands={[{ i: 0, dir: [0.1, 0.8, 0.4], up: [-0.8, 0.1, 0.4], pose: "fist" }, { i: 1, dir: [-0.4, 0.9, 0.3], up: [0.3, 0.2, 1], pose: "fist" }]} />
      <People at={[0.86, 0, 1.55]} yaw={-0.12} look={LAD} pose={who(1, 2)} eyes={{ open: 0.85 }} hands={[{ i: 1, dir: [-0.1, 0.8, 0.4], up: [0.8, 0.1, 0.4], pose: "fist" }, { i: 0, dir: [0.4, 0.9, 0.3], up: [-0.3, 0.2, 1], pose: "fist" }]} />
      <People at={[0, 0, 1.75]} look={HERO} pose={{ hip: 0.03 * Math.abs(Math.sin(t * 5.4)), lean: 0.06, arms: [{ to: [-0.17, 1.42, 0.24], pole: [-1, -0.4, 0] }, { to: [0.17, 1.42, 0.24], pole: [1, -0.4, 0] }], head: { pitch: -0.08, roll: 0.05 * Math.sin(t * 5.4) }, face: { smile: -1, open: clamp01(yell), worry: -0.7, brow: 0.1, blush: 0.9 } }} eyes={{ open: 0.8 }}
        hands={[{ i: 0, dir: [0.35, 0.75, 0.35], up: [-1, 0.2, 0], pose: "flat" }, { i: 1, dir: [-0.35, 0.75, 0.35], up: [1, 0.2, 0], pose: "flat" }]} />
    </Studio>
  );
};
// ---------------------------------------------------------------- the press conference
const PRESSW = "#4E6E9A";
const pleat = (key: string, w: number, h: number, f = 8.5, d = 0.07) => once(`ss-pl-${key}`, () => { const g = new THREE.PlaneGeometry(w, h, Math.round(w * 34), 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, d * Math.sin(x * f) + d * 0.35 * Math.sin(x * f * 2.2 + 1)); } g.computeVertexNormals(); return g; });
const Hall: React.FC<{ c: string; floor: string; z?: number }> = ({ c, floor, z = -1.4 }) => <><mesh geometry={pleat("w", 12, 8)} position={[0, 3.9, z]} material={clay(c, { rough: 0.85 })} receiveShadow /><RBox at={[0, -0.05, 6.1]} size={[14, 0.1, 15.8]} r={0.02} mat={clay(floor, { rough: 0.7, coat: 0.15 })} /></>;
const Mics: React.FC<{ at: V3 }> = ({ at }) => <group position={at}>{[-0.26, -0.13, 0, 0.13, 0.26].map((x, i) => <group key={x}><Seg a={[x * 0.6, 0, 0]} b={[x, 0.2 + 0.03 * (i % 2), 0.06]} r={0.012} mat={clay("#3B3642")} /><Ball at={[x, 0.25 + 0.03 * (i % 2), 0.07]} r={[0.042, 0.05, 0.042]} mat={i % 2 ? clay("#6A6474", { rough: 0.9 }) : metal("#A9B2BE")} /><RBox at={[x, 0.17 + 0.03 * (i % 2), 0.075]} size={[0.075, 0.06, 0.05]} r={0.012} mat={clay(["#C9503F", "#F3E9D8", "#3E7C8A", "#F3E9D8", "#C9503F"][i])} /></group>)}</group>;
const Press: React.FC<ShotP> = ({ t, T }) => {
  const say = pop(t, T.saysR - 0.1), sh = smooth((t - T.saysR + 0.35) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0.25, 1.2, 0], h: 2.75, yaw: -0.38, pitch: 0.1 }, { at: T.first - 0.1, dur: 2.9, c: [0, 1.3, 0], h: 2.05, yaw: 0.1, pitch: 0.05 }]);
  const flash = Math.max(...[T.first + 0.35, T.first + 0.95, T.saysR + 0.15].map((a) => bump(t, a, 0.16)));
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.5} floor={false} bg={PRESSW} light={2.5 + 1.2 * flash} ambient={0.82} keyDir={[-1.8, 4.6, 5.6]}>
        <Hall c={PRESSW} floor="#6B5648" />
        <Juke at={[0, 0, -0.5]} f={{ look: [0.7 * Math.sin(t * 2.6), -0.3 - 0.2 * Math.sin(t * 1.7)], open: say > 0.3 ? 0.25 + 0.5 * Math.abs(Math.sin(t * 8)) : 0, smile: 0.3, worry: 0.7, brow: 0.5, sweat: Math.max(0.01, t - T.first), lid: 0.05 }} arms={[[lerp(-0.72, -0.9, sh), lerp(0.55, 1.18, sh), 0.42], [lerp(0.72, 0.9, sh), lerp(0.55, 1.18, sh), 0.42]]} hop={0.015 * Math.abs(Math.sin(t * 8)) * clamp01(say)} />
        <RBox at={[0, 0.37, 0.28]} size={[1.0, 0.74, 0.36]} r={0.05} mat={clay("#A9704A", { coat: 0.3 })} /><RBox at={[0, 0.76, 0.29]} size={[1.14, 0.07, 0.46]} r={0.03} mat={clay("#C98F62", { coat: 0.3 })} /><RBox at={[0, 0.4, 0.47]} size={[0.62, 0.42, 0.02]} r={0.01} mat={clay("#8F5B3B")} />
        <Mics at={[0, 0.76, 0.38]} />
        <Folk people={Array.from({ length: 7 }, (_, i) => ({ x: -1.8 + i * 0.6 + 0.1 * random(`px${i}`), z: 1.75 + 0.15 * (i % 2), y: -0.95, yaw: Math.PI, id: i + 40 }))} hop={(i) => 0.02 * Math.sin(t * 4 + i)} />
        {[-1.2, 0.62].map((x, i) => { const on = bump(t, [T.first + 0.35, T.first + 0.95][i], 0.16); return <group key={x} position={[x, 0.86, 1.62]}><RBox at={[0, 0, 0]} size={[0.24, 0.16, 0.12]} r={0.03} mat={clay("#2B2530")} /><RBox at={[0.05, 0.11, 0]} size={[0.1, 0.06, 0.06]} r={0.01} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: r1(2 * on) })} /></group>; })}
      </Studio>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: 0.22 * flash }} />
      <Say x={540} y={236} tx={556} ty={345} on={say} size={66}>պատահական է</Say>
    </>
  );
};
const halfGeo = (q: 1 | -1) => build(`ss-half${q}`, () => { const C = (r: number, h: number) => once(`ss-hc${r}|${h}|${q}`, () => new THREE.CylinderGeometry(r, r, h, 44, 1, false, q > 0 ? 0 : Math.PI, Math.PI).rotateX(Math.PI / 2)); return [{ g: C(0.46, 0.04), c: "#221E29" }, { g: C(0.41, 0.046), c: "#403A4C" }, { g: C(0.385, 0.05), c: "#221E29" }, { g: C(0.33, 0.054), c: "#403A4C" }, { g: C(0.31, 0.058), c: "#221E29" }, { g: C(0.19, 0.064), c: "#FFF1DB" }, { g: C(0.022, 0.07), c: "#2B2530" }, { g: BX(0.02, 0.9, 0.04), c: "#403A4C", at: [q * 0.004, 0, -0.002] }]; });
const Halves: React.FC<ShotP> = ({ t, T }) => {
  const j = smooth((t - T.bothW - 0.05) / 0.45), hit = bump(t, T.bothW + 0.42, 0.4), g = lerp(0.36, 0, j), Y = lerp(0.8, 1.22, smooth((t - T.but - 0.2) / 0.8)), Z = 0.42;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.22, 0.1], h: 2.7, yaw: 0.2, pitch: 0.05 }, { at: T.but, dur: 1.6, c: [0.05, 1.22, 0.2], h: 2.4, yaw: -0.02 }, { at: T.right - 0.3, dur: 1.0, c: [0.05, 1.26, 0.2], h: 2.1, yaw: -0.08 }]);
  const at: V3 = [-0.84, 0, 0.1], yaw = 0.72, a1 = local(at, yaw, [-g - 0.4, Y + 0.02, Z - 0.02]), a2 = local(at, yaw, [-g - 0.2, Y - 0.36, Z]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg={PRESSW} light={2.5} ambient={0.82} keyDir={[-1.8, 4.6, 5.6]}>
        <Hall c={PRESSW} floor="#6B5648" />
        <People at={at} yaw={yaw} look={HERO} pose={{ lean: 0.06, arms: [{ to: a1, pole: [-1, -0.6, 0] }, { to: a2, pole: [1, -1, 0] }], head: { yaw: -0.2, pitch: 0.02 }, face: { smile: j > 0.8 ? 1 : -0.3, open: hit > 0.3 ? 0.6 : 0, brow: j > 0.8 ? 0.8 : -0.2, worry: j > 0.8 ? 0 : -0.5 } }} grin={smooth((j - 0.8) / 0.2)} eyes={{ yaw: 0.25, pitch: -0.12, open: j > 0.8 ? 1 : 0.75 }} hands={[{ i: 0, dir: [0.7, 0.5, 0.5], up: [-0.5, 0.2, 0.8], pose: "open" }, { i: 1, dir: [-0.2, 0.4, 0.9], up: [0.2, -0.9, 0.4], pose: "open" }]} />
        <Juke at={[1.02, 0, -0.42]} yaw={-0.42} s={0.86} f={{ look: [-0.7, -0.05], smile: j > 0.8 ? 1 : -0.4, open: hit > 0.3 ? 0.6 : 0, brow: j > 0.8 ? 0.9 : 0, worry: j > 0.8 ? 0 : -0.5, lid: j > 0.8 ? 0 : 0.25 }} arms={[local([1.02, 0, -0.42], -0.42, [g + 0.4, Y - 0.1, Z - 0.04]).map((x) => x / 0.86) as V3, [0.72, 0.5, 0.2]]} />
        {([-1, 1] as const).map((q) => <group key={q} position={[q * g, Y + 0.02 * Math.sin(t * 3 + q) * (1 - j), Z]} rotation={[0, 0, q * -0.22 * (1 - j)]} scale={1 + 0.06 * hit}><Built g={halfGeo(q)} mat={painted(0.35, { coat: 0.5 })} />
          {q < 0 ? <Rod a={[-0.1, 0.0, 0.05]} b={[-0.012, -0.085, 0.05]} r={0.024} mat={clay("#2FA84F", { rough: 0.4 })} /> : <Rod a={[-0.012, -0.085, 0.05]} b={[0.13, 0.1, 0.05]} r={0.024} mat={clay("#2FA84F", { rough: 0.4 })} />}</group>)}
        <Folk people={Array.from({ length: 9 }, (_, i) => ({ x: -2.0 + i * 0.5 + 0.1 * random(`hx${i}`), z: 1.8 + 0.2 * (i % 2), y: -1.02, yaw: Math.PI, id: i + 52 }))} hop={(i) => 0.015 * Math.sin(t * 4 + i) + 0.13 * bump(t, T.bothW + 0.45 + 0.03 * i, 0.4) + (t > T.right ? 0.05 * Math.abs(Math.sin(t * 8 + i)) : 0)} />
        {[-1.35, 1.35].map((x) => <Cone key={x} at={[x, 0.02, -0.9]} r={0.7} h={4.4} k={0.75} dark />)}
        {[-1.05, 0.1, 1.2].map((x, i) => { const on = bump(t, T.bothW + 0.42 + i * 0.22, 0.18); return <group key={x} position={[x, 0.62, 1.7]}><RBox at={[0, 0, 0]} size={[0.24, 0.16, 0.12]} r={0.03} mat={clay("#2B2530")} /><RBox at={[0.05, 0.11, 0]} size={[0.1, 0.06, 0.06]} r={0.01} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: r1(2 * on) })} /></group>; })}
        {hit > 0.02 ? <Copies geo={once("ss-ray", () => new THREE.BoxGeometry(0.02, 0.12, 0.02))} mat={clay("#FFF3CF", { emissive: "#FFE9A0", glow: 0.9 })} shadow={false} items={[-1.1, -0.55, 0, 0.55, 1.1].map((f) => ({ p: [Math.sin(f) * (0.55 + 0.12 * hit), Y + Math.cos(f) * (0.55 + 0.12 * hit), Z] as V3, s: hit }))} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.bothW + 0.4)} size={54} bg="#FFFFFF">երկուսն էլ՝ մասամբ ճիշտ</Tag>
    </>
  );
};

// ================================================================ quiz: twenty songs on the steps of a small theatre
const THEA = "#2A5F68";
const Theatre: React.FC<StudioProps & { t: number; c?: string; bulbs?: boolean }> = ({ t, c = THEA, bulbs = true, children, ...p }) => (
  <Studio at={[0, 1, 0]} area={2.8} floor={false} bg={c} light={2.5} ambient={0.84} shade={0.78} keyDir={[-2.4, 5.8, 5.2]} {...p}>
    <Hall c={c} floor="#B98457" z={-2.5} />
    {bulbs ? <Swarm max={21} shadow={false} mat={clay("#FFF3CF", { emissive: "#FFD98A", glow: 1.1 })} pts={Array.from({ length: 21 }, (_, i) => ({ p: [-3.5 + i * 0.35, -0.06, 2.35] as V3, r: (i + Math.floor(t * 4)) % 2 ? 0.055 : 0.03 }))} /> : null}
    {children}
  </Studio>
);
const ROWS: Art[] = ["A", "B", "C", "D"];
const Choir: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 0.75, 0], h: 1.6, yaw: 0.5, pitch: 0.1 }, { at: T.quiz.start - 0.05, dur: 1.3, c: [0, 1.28, -0.5], h: 3.35, yaw: 0.0, pitch: 0.12 }, { at: T.five - 0.2, dur: 1.3, c: [0, 1.28, -0.5], h: 3.15, yaw: -0.16 }]);
  const y = (r: number) => 0.1 + r * 0.53, z = (r: number) => 0.35 - r * 0.52;
  return (
    <>
      <Theatre t={t} view={cam}>
        <BrainToy at={[-1.47, 0, 0.98]} scale={0.66} yaw={0.85} pose={{ hop: 0.04 * Math.abs(Math.sin(t * 5)), roll: 0.07 * Math.sin(t * 5), arms: [[-0.42, 0.24 - 0.16 * Math.sin(t * 5), 0.24], [0.42, 0.3 + 0.18 * Math.sin(t * 5), 0.26]], face: { look: [0.3, 0.5], smile: 1, brow: 0.7 } }}><Seg a={[0.42, 0.3 + 0.18 * Math.sin(t * 5), 0.26]} b={[0.5, 0.6 + 0.24 * Math.sin(t * 5), 0.4]} r={0.013} mat={clay("#FFF6E6")} /></BrainToy>
        {[-1.25, 1.25].map((x) => <Cone key={x} at={[x, 0.02, -1.9]} r={0.6} h={4.4} k={0.7} dark />)}
        {[0, 1, 2, 3].map((r) => <group key={r}><RBox at={[0, y(r) / 2, z(r)]} size={[3.3, y(r), 0.52]} r={0.02} mat={clay(r % 2 ? "#E3CFAF" : "#D8BF98", { rough: 0.6 })} /></group>)}
        {ROWS.map((a, r) => Array.from({ length: 5 }, (_, k) => {
          const up = pop(t, T.quiz.start - 0.12 + 0.035 * (k + r * 5)), hop = 0.16 * bump(t, T.four - 0.05 + r * 0.17, 0.3) + 0.13 * bump(t, T.five - 0.05 + k * 0.17, 0.28), row = bump(t, T.four - 0.05 + r * 0.17, 0.5);
          return <Singer key={`${a}${k}`} a={a} at={[(k - 2) * 0.6, y(r) + hop - 0.5 * (1 - clamp01(up)), z(r)]} s={0.78 * Math.min(1.05, up)} face={hop > 0.04 ? "sing" : mod(t * 0.7 + k * 0.31 + r * 0.17, 1) > 0.93 ? "shut" : "calm"} yaw={-(k - 2) * 0.09 + 0.5 * row} tilt={0.07 * Math.sin(t * 5 + k + r * 2)} />;
        }))}
      </Theatre>
      <Tag x={540} y={236} on={lab(t, T.quiz.start + 0.3, T.four - 0.12)} size={66}>20 երգ</Tag>
      <Tag x={540} y={236} on={lab(t, T.four, T.five - 0.12)} size={66}>4 երգիչ</Tag>
      <Tag x={540} y={236} on={pop(t, T.five)} size={66}>5-ական երգ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- one row by hand
const ByHand: React.FC<ShotP> = ({ t, T }) => {
  const TY = 0.74, x = (i: number) => -0.86 + i * 0.245, per = 0.62, n0 = 4, q = Math.max(0, (t - T.hand + 0.12) / per), n = n0 + Math.floor(q), u = q - Math.floor(q), hx = x(Math.min(7, n)), down = smooth((u - 0.15) / 0.55), away = smooth((u - 0.82) / 0.18);
  const held: V3 = [lerp(x(Math.max(0, n - 1)) + 0.5, hx, smooth(u / 0.5)), TY + 0.3 * (1 - down), 0.18], at: V3 = [0.12, 0, -0.5];
  const hand: V3 = [held[0], held[1] + 0.52 + 0.12 * away, held[2] - 0.02], h = local(at, 0, hand);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.14, 0], h: 1.95, yaw: 0.28, pitch: 0.16 }, { at: T.hand - 0.1, dur: 1.6, c: [0, 1.12, 0], h: 1.75, yaw: 0.05 }]);
  return (
    <>
      <Home view={cam} t={t} sofa={false} at={[0, 1, 0]} area={1.9}>
        <Table at={[0, 0, 0.1]} w={2.5} d={0.76} h={TY} color="#C98F62" />
        <People at={at} look={HERO} pose={{ lean: 0.2, arms: [{ to: [-0.34, 0.86, 0.36], pole: [-1, -0.4, 0] }, { to: [h[0], h[1] + 0.03, h[2] - 0.03], pole: [1, 0.2, -0.2] }], head: { pitch: 0.2, yaw: 0.12, roll: 0.12 }, face: { smile: 0.2, open: 0.12, brow: -0.6, worry: -0.4, blush: 0.6 } }} eyes={{ yaw: 0.15 + held[0] * 0.3, pitch: -0.35, open: 0.8 }}
          hands={[{ i: 0, dir: [0.2, -0.15, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: [-0.05, -1, 0.15], up: [0.2, 0.15, 1], pose: "open" }]} onHead={<><Seg a={[0.205, 0.06, -0.06]} b={[0.225, 0.1, 0.2]} r={0.013} mat={clay("#C9503F")} /><Ball at={[0.012, -0.108, 0.196]} r={[0.017, 0.013, 0.02]} mat={gloss("#EF7F92")} shadow={false} /></>} />
        {BYHAND.slice(0, Math.min(8, n)).map((a, i) => <Singer key={i} a={a} at={[x(i), TY, 0.18]} s={0.4} face={i === n - 1 && u < 0.3 ? "shock" : "calm"} yaw={0.05} tilt={0.05 * Math.sin(t * 4 + i)} />)}
        {n < 8 ? <Singer a={BYHAND[n]} at={held} s={0.4} face="shock" side={0.12 * Math.sin(t * 20) * (1 - down)} /> : null}
        <group position={[-0.78, TY + 0.17, -0.12]} rotation={[-0.25, 0.25, 0]}><RBox at={[0, 0, 0]} size={[0.44, 0.34, 0.02]} r={0.008} mat={clay("#FFFDF6")} />{BYHAND.slice(0, 15).map((a, i) => <Ball key={i} at={[-0.16 + (i % 5) * 0.08, 0.1 - Math.floor(i / 5) * 0.1, 0.012]} r={[0.026, 0.026, 0.008]} mat={clay(COL[a].c)} shadow={false} />)}</group>
      </Home>
      <Tag x={540} y={236} on={pop(t, T.hand + 0.3)} size={62}>մարդը</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the other by the machine
const ByMachine: React.FC<ShotP> = ({ t, T }) => {
  const JP: V3 = [-0.72, 0, -0.55], JY = 0.42, t0 = T.mach + 0.12, per = 0.17, D = world(JP, JY, [0, 0.42, 0.4]), L0: V3 = [0.12, 0.5, 0.42], v = 1.75, k = smooth((t - T.mach + 0.1) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 1.25, -0.1], h: 2.2, yaw: 0.3, pitch: 0.06 }, { at: T.mach, dur: 2.4, c: [0.05, 1.12, 0], h: 2.55, yaw: -0.1, pitch: 0.12 }]), sh = 0.012 * Math.sin(t * 47) * k;
  return (
    <>
      <Home view={cam} t={t} sofa={false} party={0.4} at={[0, 1, 0]} area={2.3}>
        <Juke at={[JP[0] + sh, 0, JP[2]]} yaw={JY} stir={k} spin={t * 1.5} door={1} f={{ swirl: t, lid: 0, brow: 0.7, open: 0.5 + 0.2 * Math.sin(t * 15) }} roll={0.025 * Math.sin(t * 23) * k} hop={0.025 * Math.abs(Math.sin(t * 19)) * k} lit={0.5 + 0.5 * Math.sin(t * 16)} songs={CHANCE.slice(Math.max(0, Math.min(20, Math.floor((t - t0) / per))))} arms={[[-0.85, 0.95 + 0.12 * Math.sin(t * 17), 0.2], [0.85, 0.95 + 0.12 * Math.cos(t * 17), 0.2]]} />
        <Belt2 y={0.5} z={0.42} shift={v * t} x0={-0.12} x1={3.4} />
        {CHANCE.map((a, i) => { const u = t - t0 - i * per; if (u < 0 || u > 2.3) return null; const f = clamp01(u / 0.4), p: V3 = f < 1 ? [lerp(D[0], L0[0], f), lerp(D[1], L0[1], f) + 0.55 * Math.sin(Math.PI * f), lerp(D[2], L0[2], f)] : [L0[0] + v * (u - 0.4), L0[1], L0[2]]; return p[0] > 2.1 ? null : <Singer key={i} a={a} at={p} s={lerp(0.3, 0.5, f)} yaw={f < 1 ? 12 * (1 - f) : 0.1} face={f < 1 ? "shock" : "calm"} side={f < 1 ? 1.2 * Math.sin(f * 6) * (1 - f) : 0.06 * Math.sin(t * 9 + i)} />; })}
      </Home>
      <Tag x={540} y={236} on={pop(t, T.mach + 0.3)} size={62}>համակարգիչը</Tag>
    </>
  );
};
// ---------------------------------------------------------------- both rows on their rails: ten above, round the bend, ten below
const RD = 0.345, RL = (9 * RD) / 2, LV = 0.71, SR = 0.52, TOPY = 1.62;
const onRail = (q: number, y0: number): V3 => { if (q <= 9) return [-RL + q * RD, y0 + LV, 0]; if (q >= 10) return [RL - (q - 10) * RD, y0, 0]; const a = (q - 9) * Math.PI; return [RL + (Math.sin(a) * LV) / 2, y0 + LV / 2 + (Math.cos(a) * LV) / 2, 0]; };
const railPts = (y0: number): V3[] => [[-RL - 0.2, y0 + LV, 0], [-RL * 0.5, y0 + LV, 0], [0, y0 + LV, 0], [RL * 0.6, y0 + LV, 0], [RL * 0.95, y0 + LV, 0], ...Array.from({ length: 9 }, (_, i) => onRail(9 + i / 8, y0)), [RL * 0.95, y0, 0], [RL * 0.6, y0, 0], [0, y0, 0], [-RL * 0.5, y0, 0], [-RL - 0.2, y0, 0]];
const RACKW = "#3D7079", RACKP = "#1D3C49";
type RowP = { seq: Art[]; y0: number; face?: (i: number) => FaceK; hop?: (i: number) => number; yaw?: (i: number) => number; side?: (i: number) => number; turn?: (i: number) => number; shift?: number; lit?: number };
const Row: React.FC<RowP> = ({ seq, y0, face, hop, yaw, side, turn, shift = 0, lit = 0 }) => (
  <group>
    <RBox at={[0.1, y0 + 0.56, -0.3]} size={[3.86, 1.46, 0.07]} r={0.03} mat={clay(lit > 0.05 ? mixC(RACKP, "#2F6172", lit) : RACKP, { rough: 0.7 })} />
    <RBox at={[0.1, y0 + 0.56, -0.34]} size={[3.96, 1.56, 0.06]} r={0.03} mat={clay(lit > 0.05 ? mixC("#C9A06F", "#FFD98A", lit) : "#C9A06F", { rough: 0.5, coat: 0.3, emissive: "#FFC56B", glow: r1(0.6 * lit) })} />
    <Tube name={`ss-rail${y0}`} pts={railPts(y0 - 0.03)} r={0.026} mat={gloss("#F3E3C6")} />
    {[-1.3, -0.45, 0.45, 1.3].map((x) => [y0, y0 + LV].map((y) => <Seg key={`${x}${y}`} a={[x, y - 0.04, -0.28]} b={[x, y - 0.04, 0]} r={0.016} mat={metal(GOLD)} />))}
    {seq.map((a, i) => { const q = i + shift, p = onRail(q, y0); return p[0] < -2.6 ? null : <Singer key={i} a={a} at={[p[0], p[1] + (hop?.(i) ?? 0), p[2]]} s={SR} face={face?.(i) ?? "calm"} yaw={yaw?.(i) ?? 0} side={side?.(i) ?? 0} turn={turn?.(i) ?? 0} />; })}
  </group>
);
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(clamp01(k) * 10) / 10).getHexString()}`;
const Racks: React.FC<Omit<StudioProps, "children"> & { children?: React.ReactNode; top?: Partial<RowP> | null; low?: Partial<RowP> | null }> = ({ top = {}, low = {}, children, ...p }) => (
  <Studio at={[0, 1.4, 0]} area={2.6} floor={false} bg={RACKW} light={2.6} ambient={0.88} shade={0.72} keyDir={[-2.2, 4.4, 6.4]} {...p}>
    <mesh geometry={pleat("rack", 12, 9, 5, 0.05)} position={[0, 3.4, -0.9]} material={clay(RACKW, { rough: 0.9 })} receiveShadow /><RBox at={[0, -0.3, 6.55]} size={[14, 0.1, 14.9]} r={0.02} mat={clay("#B98457", { rough: 0.6 })} />
    {[-1.86, 2.06].map((x) => <RBox key={x} at={[x, 1.35, -0.4]} size={[0.09, 3.3, 0.1]} r={0.03} mat={clay(WOOD)} />)}
    {top ? <Row seq={BYHAND} y0={TOPY} {...top} /> : null}{low ? <Row seq={CHANCE} y0={0} {...low} /> : null}
    {children}
  </Studio>
);
const RackLamps: React.FC<{ on: (i: number) => boolean }> = ({ on }) => <>{[0, 1, 2].map((i) => { const x = -0.16 + i * 0.26, l = on(i); return <group key={i} position={[x, 1.41, 0.02]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)}><cylinderGeometry args={[0.105, 0.115, 0.07, 32]} /></mesh><Ball at={[0, 0, 0.04]} r={[0.08, 0.08, 0.05]} mat={l ? clay("#FFF3CF", { emissive: "#FFD98A", glow: 1.3 }) : clay("#5A4A3C", { rough: 0.3 })} shadow={false} /></group>; })}</>;
const DETHAT = () => <group position={[0, 0.36, 0]} scale={1.3} rotation={[0.08, 0, 0.1]}><mesh geometry={shell(1.5)} scale={[0.27, 0.2, 0.25]} material={clay("#A9835C", { rough: 0.9 })} castShadow /><Ball at={[0, 0.0, 0.24]} r={[0.17, 0.02, 0.1]} rot={[0.25, 0, 0]} mat={clay("#8A6644", { rough: 0.9 })} /><Ball at={[0, 0.0, -0.22]} r={[0.17, 0.02, 0.1]} rot={[-0.25, 0, 0]} mat={clay("#8A6644", { rough: 0.9 })} /><Ball at={[0, 0.2, 0]} r={0.03} mat={clay("#8A6644")} />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.23, 0.05, 0]} r={[0.03, 0.1, 0.09]} mat={clay("#8A6644", { rough: 0.9 })} />)}</group>;
const Both: React.FC<ShotP> = ({ t, T }) => {
  const cd = t - T.quizEnd - 0.05, cam = shotAt(t, [{ at: 0, c: [-0.85, 2.36, 0], h: 1.75, yaw: 0.16, pitch: 0.03 }, { at: T.which - 0.1, dur: 0.85, c: [0.95, 2.36, 0], h: 1.75, yaw: -0.16 }, { at: T.which + 0.75, dur: 0.3, c: [0.95, 0.72, 0], h: 1.75, yaw: -0.16 }, { at: T.which + 1.05, dur: 0.75, c: [-0.5, 0.72, 0], h: 1.85, yaw: 0.12 }, { at: T.which + 1.75, dur: 0.6, c: [0.1, 1.62, 0], h: 3.95, yaw: 0, pitch: 0.04 }, { at: T.quizEnd + 0.4, dur: 2.7, c: [0.1, 1.62, 0], h: 3.84, yaw: 0.05 }]);
  const wave = (i: number, o: number) => 0.1 * bump(mod(t - T.which + 0.2 - i * 0.06 - o, 2.3), 0, 0.28);
  const bx = 0.75 + 0.55 * Math.sin((t - T.which) * 1.1), dir = Math.cos((t - T.which) * 1.1) > 0 ? 1 : -1, eyeY = Math.sin((t - T.which) * 1.9), hx = -0.66;
  return (
    <>
      <Racks view={cam} top={{ hop: (i) => wave(i, 0), face: (i) => (wave(i, 0) > 0.03 ? "sing" : "calm") }} low={{ hop: (i) => wave(i, 1.15), face: (i) => (wave(i, 1.15) > 0.03 ? "sing" : "calm") }}>
        <RackLamps on={(i) => cd < i + 1} />
        <People at={[hx, 1.72, -0.78]} look={HERO} pose={{ lean: 0.12, arms: [{ to: [-0.42, 1.27, 0.34], pole: [-1, 0.2, -0.4] }, { to: [0.13, 1.42 + 0.01 * Math.sin(t * 7), 0.2], pole: [1, -0.9, 0.1] }], head: { pitch: 0.16 + 0.05 * eyeY, yaw: 0.12 * Math.sin((t - T.which) * 0.95), roll: 0.1 * Math.sin((t - T.which) * 0.95) }, face: { smile: -0.25, brow: 0.35, worry: -0.45 } }} eyes={{ pitch: -0.3 - 0.12 * eyeY, yaw: 0.3 * Math.sin((t - T.which) * 2.3), each: [1, 0.72] }} hands={[{ i: 0, dir: [-0.1, -0.45, 1], up: [0, 1, 0.5], pose: "flat" }, { i: 1, dir: [-0.5, 0.85, 0.05], up: [0.3, 0.1, 0.9], pose: "point" }]} />
        <BrainToy at={[bx, 2.98, -0.3]} scale={0.52} yaw={dir * 0.7} pose={{ hop: 0.03 * Math.abs(Math.sin(t * 7)), arms: [[-0.3, -0.12, 0.3], [0.14, -0.1, 0.36]], face: { look: [dir * 0.6, -1], brow: 0.5, worry: -0.4, smile: -0.15 }, roll: 0.05 * Math.sin(t * 7) }} />
      </Racks>
      <Tag x={540} y={228} on={pop(t, T.which + 2.0)} size={62} bg="#FFD43B">Ո՞րն է պատահականը</Tag>
    </>
  );
};

// ================================================================ answer
const inPair = (i: number) => PAIRS.some((p) => p === i || p + 1 === i), pairDir = (i: number) => { const p = PAIRS.find((x) => x === i || x + 1 === i); if (p === undefined) return 0; const s = onRail(p + 1, 0)[0] - onRail(p, 0)[0]; return (p === i ? 1 : -1) * Math.sign(s); };
const PairFrames: React.FC<{ view: View; at: (k: number) => number; until?: number; t: number }> = ({ view, at, until = 1e9, t }) => <>{PAIRS.map((p, k) => { const a = onRail(p, 0), b = onRail(p + 1, 0), x0 = Math.min(a[0], b[0]) - 0.15, x1 = Math.max(a[0], b[0]) + 0.15; return <Frame2 key={p} a={[x0, a[1] - 0.05, 0.1]} b={[x1, a[1] + 0.63, 0.1]} view={view} on={pop(t, at(k)) * (1 - ramp(t, until, 0.2))} pad={4} />; })}</>;
const Lower: React.FC<ShotP> = ({ t, T }) => {
  const lit = smooth((t - T.ans.start + 0.05) / 0.3) * (0.75 + 0.25 * Math.sin(t * 9)), c0 = T.clumps - 0.12, hug = smooth((t - c0) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.6, 0], h: 3.88, yaw: 0.05, pitch: 0.04 }, { at: T.ans.start - 0.05, dur: 0.95, c: [0.1, 1.18, 0], h: 3.6, yaw: 0.0, pitch: 0.05 }, { at: c0 - 0.1, dur: 0.8, c: [0.12, 0.42, 0], h: 2.6, yaw: -0.08, pitch: 0.05 }]);
  return (
    <>
      <Racks view={cam} low={{ lit, hop: (i) => 0.09 * Math.abs(Math.sin(t * 7 + i)) * (1 - hug) * ramp(t, T.ans.start, 0.2) + (inPair(i) ? 0.06 * Math.abs(Math.sin(t * 8)) * hug : 0), yaw: (i) => pairDir(i) * 0.75 * hug, side: (i) => -pairDir(i) * 0.1 * hug, face: (i) => (hug > 0.4 ? (inPair(i) ? "shut" : "sly") : "sing") }} top={{ face: () => "worry", turn: () => 0 }} />
      <PairFrames view={cam} t={t} at={(k) => c0 + 0.1 + 0.13 * k} />
      <Tag x={540} y={236} on={lab(t, T.ans.start + 0.1, c0)} size={62} bg="#FFD43B">պատահականը</Tag>
      <Tag x={540} y={1046} on={pop(t, c0 + 0.05)} size={66} bg="#FFD43B">կույտեր</Tag>
    </>
  );
};
const Suspect: React.FC<ShotP> = ({ t, T }) => {
  const w = clamp01((t - T.up + 0.2) / (T.sus - T.up - 0.1)), bx = lerp(-1.75, 0.98, w), walkk = w < 1 ? 1 : 0, hit = pop(t, T.sus - 0.08), col = (bx + RL) / RD;
  const cam = shotAt(t, [{ at: 0, c: [-0.55, 2.5, 0], h: 2.1, yaw: 0.35, pitch: 0.05 }, { at: T.up - 0.1, dur: 3.6, c: [0.22, 2.42, 0], h: 2.75, yaw: -0.05, pitch: 0.03 }, { at: T.sus - 0.2, dur: 1.0, c: [0.5, 2.5, 0], h: 2.2, yaw: -0.16, pitch: 0.02 }]);
  const under = (i: number) => (i < 10 ? i : 19 - i) - col, near = (i: number) => Math.abs(under(i)) < 1.3;
  return (
    <>
      <Racks view={cam} low={{}} top={{ face: (i) => (near(i) ? "worry" : i % 3 ? "sly" : "calm"), hop: (i) => (near(i) ? 0.008 * Math.sin(t * 50 + i) : 0), turn: (i) => (near(i) ? -0.5 : 0.0) }}>
        <BrainToy at={[bx, 2.97, -0.12]} scale={0.6} yaw={0.55 - 0.55 * hit} pose={{ roll: walkk * 0.07 * Math.sin(t * 9), hop: walkk * 0.03 * Math.abs(Math.sin(t * 9)), arms: [[-0.46, -0.14, 0.1], hit > 0.3 ? [0.52, 0.34, 0.1] : [0.24, -0.02, 0.5]], face: { look: [0.5, -1], brow: hit > 0.3 ? 0.9 : -0.1, worry: hit > 0.3 ? 0 : -0.8, smile: hit > 0.3 ? 0.6 : -0.4, open: hit > 0.3 ? 0.5 : 0 } }}>
          <DETHAT />
          <group position={hit > 0.3 ? [0.52, 0.5, 0.12] : [0.18, 0.12, 0.52]} rotation={[0, 0, hit > 0.3 ? -0.3 : 0.25]}><mesh geometry={hoop(0.15, 0.02)} material={metal(GOLD)} castShadow /><mesh material={clay("#D9F1FA", { opacity: 0.4, rough: 0.05, coat: 1 })}><circleGeometry args={[0.145, 32]} /></mesh><Seg a={[0.03, -0.16, 0]} b={[0.07, -0.36, 0]} r={0.022} mat={clay(WOOD2)} />{hit > 0.3 ? null : <><Ball at={[-0.03, 0, -0.03]} r={[0.1, 0.12, 0.02]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0, -0.03, -0.012]} r={[0.055, 0.065, 0.015]} mat={gloss(DARK)} shadow={false} /></>}</group>
        </BrainToy>
      </Racks>
      <Tag x={540} y={236} on={lab(t, T.up + 0.75, T.sus - 0.12)} size={60}>0 կրկնություն</Tag>
      <Tag x={540} y={236} on={hit} size={72} bg="#FFD43B">կասկածելի է</Tag>
    </>
  );
};
// ---------------------------------------------------------------- 87 real shuffles as covers on a record shop's wall
const CV = 0.292, CC = 11, coverAt = (i: number): V3 => [-1.76 + (i % CC) * CV, 2.93 - Math.floor(i / CC) * CV, -0.93];
const drawCover = (g: CanvasRenderingContext2D, s: Art[], x: number, y: number, w: number) => { g.fillStyle = "#FFF6E6"; g.fillRect(x, y, w, w); const m = w * 0.09, c = (w - 2 * m) / 10, h = (w - 2 * m - w * 0.06) / 2; s.forEach((a, i) => { g.fillStyle = COL[a].c; g.fillRect(x + m + (i % 10) * c - 0.4, y + m + Math.floor(i / 10) * (h + w * 0.06), c + 0.8, h); }); };
const coverMat = (i: number, px = 100) => canvasMat(`ss-cv${i}|${px}`, px, px, (g) => drawCover(g, TRIES[i], 0, 0, px));
const shopGeo = () => build("ss-shop", () => { const o: Part[] = [{ g: BX(14, 8, 0.1), c: "#B5675A", at: [0, 3.6, -1.05] }, { g: BX(14, 0.1, 15.4), c: "#8A6A52", at: [0, -0.05, 6.3] }, { g: BX(3.44, 2.56, 0.04, 0.02), c: "#7A4038", at: [-0.3, 1.91, -0.99] }]; for (let r = 0; r < 8; r++) o.push({ g: BX(3.3, 0.018, 0.07, 0.006), c: "#E3B98C", at: [-0.3, 2.93 - r * CV - 0.143, -0.95] }); for (let i = 0; i < 7; i++) { const x = -2.55 + i * 0.75, c = ["#C96A4C", "#E9DCC8", "#7FA6A0", "#D9A65B", "#93A7BC", "#E9DCC8", "#C96A4C"][i]; o.push({ g: CY(0.3, 0.02, 40), c: "#221E29", at: [x, 3.62, -0.98], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.22, 0.024, 36), c: "#3A3445", at: [x, 3.62, -0.98], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.205, 0.028, 36), c: "#221E29", at: [x, 3.62, -0.98], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.11, 0.032, 26), c, at: [x, 3.62, -0.98], rot: [Math.PI / 2, 0, 0] }); }
  for (let i = 0; i < 3; i++) { const x = -1.3 + i * 1.05; o.push({ g: BX(0.96, 0.42, 0.5, 0.03), c: "#A9704A", at: [x, 0.24, -0.5] }); for (let k = 0; k < 13; k++) o.push({ g: BX(0.82, 0.36, 0.016), c: ["#E9DCC8", "#C96A4C", "#7FA6A0", "#D9A65B", "#93A7BC", "#B98A74"][(k * 5 + i) % 6], at: [x, 0.4 + 0.02 * random(`sh${i}${k}`), -0.7 + k * 0.032], rot: [-0.12, 0, 0] }); } return o; });
const Shop: React.FC<ShotP> = ({ t, T }) => {
  const n = Math.max(0, Math.min(87, Math.floor(((t - T.real - 0.15) / 2.35) * 87))), f = smooth((t - T.n87 - 0.45) / 0.65), ring = pop(t, T.n87 + 0.15), to: V3 = [-0.42, 1.72, 0.15], P = mix3(coverAt(CLEAN), to, f), s = lerp(0.27, 1.34, f);
  const cam = shotAt(t, [{ at: 0, c: [-0.6, 2.0, -0.6], h: 2.4, yaw: 0.35, pitch: 0.02 }, { at: T.real - 0.1, dur: 2.2, c: [0.06, 1.86, -0.6], h: 3.25, yaw: -0.04, pitch: 0.03 }, { at: T.n87 + 0.3, dur: 0.9, c: [0.02, 1.8, -0.3], h: 2.85, yaw: -0.08 }]);
  const at: V3 = [1.36, 0, -0.2], yaw = -0.75, pt = local(at, yaw, f > 0.05 ? [0.35, 1.75, 0.15] : [0.7, 1.9, -0.7]);
  return (
    <>
      <Studio view={cam} at={[0, 1.6, -0.4]} area={2.6} floor={false} bg="#B5675A" light={2.6} ambient={0.88} shade={0.75} keyDir={[-2.4, 4.4, 6]}>
        <Built g={shopGeo()} mat={painted(0.75)} />
        {TRIES.map((_, i) => { const k = i < n - 1 ? 1 : i < n ? 0.6 : 0; if (!k || (i === CLEAN && f > 0.01)) return null; const p = coverAt(i); return <group key={i} position={[p[0], p[1], p[2] + 0.25 * (1 - k)]}><mesh geometry={once("ss-cvb", () => new THREE.BoxGeometry(0.27, 0.27, 0.014))} material={clay("#FFF6E6")} castShadow receiveShadow /><mesh position={[0, 0, 0.009]} geometry={once("ss-cvp", () => new THREE.PlaneGeometry(0.262, 0.262))} material={coverMat(i)} /></group>; })}
        {f > 0.01 ? <group position={P} rotation={[0, 0.05 + 6.283 * f, 0]} scale={s}><RBox at={[0, 0, -0.012]} size={[1.04, 1.04, 0.02]} r={0.008} mat={clay("#FFFFFF")} /><mesh position={[0, 0, 0.002]} material={coverMat(CLEAN, 640)}><planeGeometry args={[1, 1]} /></mesh></group> : null}
        <People at={at} yaw={yaw} look={HERO} pose={{ arms: [{ to: pt, pole: [-1, -0.8, 0] }, { to: [0.2, 1.05, 0.22], pole: [1, -0.4, 0] }], lean: -0.04, head: { pitch: -0.12 - 0.05 * Math.sin(t * 2) }, face: { smile: f > 0.5 ? 1 : 0.1, open: f > 0.5 ? 0.6 : 0.2, brow: 0.8 } }} grin={smooth((f - 0.6) / 0.3)} eyes={{ pitch: 0.25 - 0.3 * f, yaw: -0.1 + 0.25 * Math.sin(t * 2.6) * (1 - f) }} hands={[{ i: 0, dir: [-0.1, 0.55, 0.85], up: [0, 0.8, -0.5], pose: "point" }, { i: 1, dir: [-0.6, 0.5, 0.5], up: [0.2, 0.3, 0.9], pose: "open" }]} />
      </Studio>
      <Frame2 a={[coverAt(CLEAN)[0] - 0.14, coverAt(CLEAN)[1] - 0.14, -0.92]} b={[coverAt(CLEAN)[0] + 0.14, coverAt(CLEAN)[1] + 0.14, -0.92]} view={cam} on={ring * (1 - ramp(f, 0.02, 0.1))} pad={5} />
      <Tag x={540} y={236} on={n > 0 ? 1 - ramp(t, T.n87 + 0.45, 0.2) : 0} size={62}>{n} խառնում</Tag>
      <Tag x={540} y={236} on={pop(t, T.n87 + 0.65)} size={66} bg="#FFD43B">մոտ 1-ը 87-ից</Tag>
    </>
  );
};

// ================================================================ why
const GIGW = "#3A2F55";
const Gig: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.plays + 0.75) / 0.25), sing = smooth((t - T.plays + 0.1) / 0.2), q = lab(t, T.why.start - 0.02, T.plays - 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.9, yaw: 0.2, pitch: 0.02 }, { at: T.plays - 0.7, dur: 1.3, c: [0, 1.05, 0], h: 2.15, yaw: -0.12, pitch: 0.0 }, { at: T.plays + 0.6, dur: 2.2, c: [0.02, 1.2, 0], h: 1.7, yaw: 0.1, pitch: -0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg={GIGW} light={lerp(0.5, 2.6, on)} ambient={lerp(0.45, 0.72, on)} shade={0.85} keyDir={[-1.2, 6, 4.4]}>
        <Hall c={GIGW} floor="#4C3D66" z={-1.8} /><RBox at={[0, 0.14, -0.35]} size={[2.6, 0.28, 1.9]} r={0.05} mat={clay("#6A5688", { coat: 0.3 })} />
        <Swarm max={13} shadow={false} mat={clay("#FFF3CF", { emissive: "#FFD98A", glow: 1.1 })} pts={Array.from({ length: 13 }, (_, i) => ({ p: [-1.2 + i * 0.2, 0.15, 0.61] as V3, r: on > 0.5 && (i + Math.floor(t * 6)) % 2 ? 0.045 : 0.025 }))} />
        {[-0.95, 0.95].map((x) => <group key={x} position={[x, 0.28, -0.85]}><RBox at={[0, 0.55, 0]} size={[0.56, 1.1, 0.42]} r={0.05} mat={clay("#2B2530")} />{[0.3, 0.76].map((y, i) => <group key={y}><mesh position={[0, y, 0.215]} geometry={hoop(i ? 0.13 : 0.2, 0.018)} material={metal("#9AA3AE")} /><Ball at={[0, y, 0.2]} r={[(i ? 0.12 : 0.185) * (1 + 0.05 * sing * Math.sin(t * 26)), (i ? 0.12 : 0.185) * (1 + 0.05 * sing * Math.sin(t * 26)), 0.04]} mat={clay("#4B4456")} /></group>)}</group>)}
        <Cone at={[0, 0.28, -0.1]} r={0.75} h={4.2} k={on} dark />
        <Singer a="A" at={[0, 0.29 + 0.05 * sing * Math.abs(Math.sin(t * 6.4)), -0.1]} s={1.28} face={sing > 0.5 ? singing(t, 0) : "shut"} lean={0.05} side={0.08 * sing * Math.sin(t * 3.2)} tilt={0.1 * Math.sin(t * 3.2)} nod={-0.08 * sing} yaw={0.12 * Math.sin(t * 1.6)} wave={sing > 0.1 ? 0.8 + 0.45 * Math.sin(t * 3.2) : -0.9} />
        {sing > 0.3 ? <><Notes t={t} from={[-0.2, 1.25, 0.2]} to={[-0.85, 2.0, 0.2]} n={4} c={COL.A.c} s={0.85} seed="g" /><Notes t={t} from={[0.2, 1.25, 0.2]} to={[0.85, 2.05, 0.2]} n={4} c={COL.A.c} s={0.85} seed="h" /></> : null}
        <Folk people={Array.from({ length: 9 }, (_, i) => ({ x: -1.9 + i * 0.48, z: 1.65 + 0.2 * (i % 2), y: -1.05, yaw: Math.PI, id: i + 70 }))} hop={(i) => 0.05 * sing * Math.abs(Math.sin(t * 6.4 + i))} />
        {[-1.15, 0.3, 1.35].map((x, i) => <Seg key={x} a={[x, 0.45, 1.55]} b={[x + 0.12 * Math.sin(t * 6.4 + i), 0.85, 1.5]} r={0.02} mat={clay("#FFF3CF", { emissive: "#FFE9A0", glow: r1(0.9 * on) })} shadow={false} />)}
      </Studio>
      <Tag x={540} y={236} on={q} size={84} bg="#FFD43B">ինչո՞ւ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the other nineteen wait in the hall: twenty seats, one empty, a pink one in every row
const OTHERS = shuffled(SONGS.filter((a) => a !== "A"), "seats-509");
const SEATS: (Art | null)[][] = (() => { let k = 0; return [0, 1, 2, 3].map((r) => { const p = Math.floor(random(`seat-509-${r}`) * 5), e = r === 3 ? (p + 2) % 5 : -1; return Array.from({ length: 5 }, (_, i) => (i === p ? "A" : i === e ? null : OTHERS[k++])) as (Art | null)[]; }); })();
const seatGeo = () => build("ss-seat", () => [{ g: BX(0.54, 0.16, 0.4, 0.06), c: "#B4533F", at: [0, 0.3, 0] }, { g: BX(0.54, 0.62, 0.12, 0.06), c: "#A34635", at: [0, 0.56, -0.24] }, { g: BX(0.08, 0.34, 0.4, 0.03), c: "#5C3022", at: [-0.29, 0.3, -0.02] }, { g: BX(0.08, 0.34, 0.4, 0.03), c: "#5C3022", at: [0.29, 0.3, -0.02] }, { g: BX(0.4, 0.22, 0.3), c: "#5C3022", at: [0, 0.12, -0.05] }]);
const Waiting: React.FC<ShotP> = ({ t, T }) => {
  const four = smooth((t - T.four2 + 0.05) / 0.25), one = t > T.about - 0.15, X = (i: number) => (i - 2) * 0.64, Y = (r: number) => r * 0.42, Z = (r: number) => 0.5 - r * 0.68;
  const cam = shotAt(t, [{ at: 0, c: [-0.4, 0.95, 0], h: 2.2, yaw: 0.45, pitch: 0.14 }, { at: T.rest - 0.1, dur: 1.6, c: [0, 1.18, -0.5], h: 3.25, yaw: 0.06, pitch: 0.17 }, { at: T.so, dur: 2.4, c: [0, 1.16, -0.5], h: 3.05, yaw: -0.12 }, { at: T.about - 0.2, dur: 1.2, c: [0, 1.16, -0.5], h: 3.2, yaw: 0, pitch: 0.2 }]);
  // the light looks for the next singer: a random walk over the seats that ends on a pink one
  const hops = Math.floor(Math.max(0, t - T.so) / 0.24), land = t > T.about - 0.55, pr = Math.floor(random(`look${hops}r`) * 4), pc = Math.floor(random(`look${hops}c`) * 5), lr = land ? 1 : pr, lc = land ? SEATS[1].indexOf("A") : pc, look = t > T.so - 0.05 && !one;
  let k = -1;
  return (
    <>
      <Studio view={cam} at={[0, 1, -0.4]} area={2.9} floor={false} bg="#2F4F5B" light={look ? 1.7 : 2.6} ambient={look ? 0.66 : 0.86} shade={0.8} keyDir={[-2, 5.6, 5]}>
        <Hall c="#2F4F5B" floor="#7E5B47" z={-2.6} />
        {SEATS.map((row, r) => <group key={r}><RBox at={[0, Y(r) / 2 + 0.02, Z(r) - 0.08]} size={[3.8, Y(r) + 0.06, 0.68]} r={0.015} mat={clay(r % 2 ? "#6E4F3E" : "#7E5B47")} />
          {one ? <RBox at={[0, Y(r) + 0.06, Z(r) + 0.24]} size={[3.5, 0.05, 0.06]} r={0.02} mat={clay("#FFF3CF", { emissive: "#FFD98A", glow: r1(1.2 * clamp01((t - T.about + 0.15 - r * 0.2) / 0.2)) })} shadow={false} /> : null}
          {row.map((a, i) => { if (a) k++; const pk = a === "A", up = pk ? four : 0, cnt = a ? 0.1 * bump(t, T.rest + 0.1 + k * 0.055, 0.22) : 0, wv = one ? 0.12 * bump(t, T.about - 0.15 + r * 0.2, 0.35) : 0; return (
            <group key={i} position={[X(i), Y(r) + 0.05, Z(r)]}><Built g={seatGeo()} mat={painted(0.75)} />
              {a ? <Singer a={a} at={[0, 0.38 + cnt + (pk ? 0.09 * up * Math.abs(Math.sin(t * 7 + r)) + wv : 0), 0]} s={0.62 + 0.06 * up + (pk && one ? 0.1 * smooth((t - T.about + 0.15 - r * 0.2) / 0.25) : 0)} face={pk && up > 0.5 ? "sing" : up < 0.5 && four > 0.5 ? "sly" : "calm"} wave={pk && up > 0.3 ? 0.9 + 0.5 * Math.sin(t * 9 + r) : undefined} turn={pk ? 0 : 0.18 * Math.sin(t * 1.4 + i + r)} /> : null}</group>
          ); })}</group>)}
        {look ? <Cone at={[X(lc), Y(lr) + 0.44, Z(lr)]} r={0.36} h={3.4} k={1} dark /> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.rest, T.four2 - 0.1)} size={66}>մնաց 19 երգ</Tag>
      <Tag x={540} y={236} on={lab(t, T.four2, T.so - 0.1)} size={66} bg={COL.A.l}>19-ից 4-ը</Tag>
      <Tag x={540} y={236} on={lab(t, T.so + 0.4, T.about - 0.2)} size={60}>հաջորդը՝ էլի՞ նա</Tag>
      <Tag x={540} y={236} on={pop(t, T.about)} size={72} bg="#FFD43B">մոտ 1-ը 5-ից</Tag>
    </>
  );
};
// ---------------------------------------------------------------- nineteen joins, four of them between two songs of one singer
const Joins: React.FC<ShotP> = ({ t, T }) => {
  const a = T.joins - 0.15, per = (T.avg - 0.25 - a) / 19, q = Math.max(0, (t - a) / per), j = Math.min(18, Math.floor(q)), u = clamp01(q - j), n = t < a ? 0 : Math.min(19, Math.floor(q) + 1), done = q >= 19, c0 = T.avg + 0.05, hug = smooth((t - c0) / 0.5);
  const A = onRail(j, 0), B = onRail(j + 1, 0), bend = j === 9, m = bend ? onRail(9 + u, 0) : mix3(A, B, u), spark: V3 = [m[0] + (bend ? 0.12 * Math.sin(Math.PI * u) : 0), m[1] + 0.62 + (bend ? 0 : 0.16 * Math.sin(Math.PI * u)), 0.08];
  const run = smooth((t - T.whole + 0.1) / 0.7) * (1 - smooth((t - T.avg + 0.35) / 0.6)), wide = smooth((t - T.avg + 0.35) / 0.6), rx = t < a ? -0.95 : 0.62 * m[0];
  const cam = shotAt(t, [{ at: 0, c: [lerp(0.1, rx, run), lerp(0.84, 0.8, run), 0], h: lerp(lerp(2.6, 1.95, run), 2.85, wide), yaw: lerp(-0.3, 0.1, wide) + 0.12 * run - 0.1 * run * m[0], pitch: 0.07 }]);
  return (
    <>
      <Racks view={cam} at={[0, 0.7, 0]} area={2.4} top={null} low={{ lit: 0.35, hop: (i) => 0.1 * bump(t, a + i * per, 0.2) + (inPair(i) ? 0.06 * hug * Math.abs(Math.sin(t * 8)) : 0), yaw: (i) => pairDir(i) * 0.75 * hug, side: (i) => -pairDir(i) * 0.1 * hug, face: (i) => (hug > 0.4 && inPair(i) ? "shut" : Math.abs(i - q) < 1.2 && !done ? "sing" : "calm") }}>
        {t > a && !done ? <Ball at={spark} r={0.06} mat={clay("#FFF6D8", { emissive: "#FFE08A", glow: 1.4 })} shadow={false} /> : null}
        <People at={[-0.1, 0, -0.68]} look={HERO} pose={{ lean: 0.1, arms: [{ to: [-0.46, 1.34, 0.26], pole: [-1, 0.2, -0.4] }, { to: [0.46, 1.34, 0.26], pole: [1, 0.2, -0.4] }], head: { pitch: 0.1, yaw: done ? 0.1 * Math.sin(t * 2) : (spark[0] + 0.1) * 0.35 }, face: { smile: done ? 1 : 0.1, open: done ? 0.45 : 0.2, brow: 0.8 } }} grin={done ? 1 : 0} eyes={{ yaw: done ? 0.3 * Math.sin(t * 2.4) : (spark[0] + 0.1) * 0.4, pitch: -0.36 }} hands={[{ i: 0, dir: [-0.15, -0.5, 1], up: [0, 1, 0.5], pose: "flat" }, { i: 1, dir: [0.15, -0.5, 1], up: [0, 1, 0.5], pose: "flat" }]} />
        <Swarm max={19} shadow={false} mat={clay("#FFF6D8", { emissive: "#FFE08A", glow: 0.9 })} pts={Array.from({ length: 19 }, (_, i) => { const p = mix3(onRail(i, 0), onRail(i + 1, 0), 0.5), b = i === 9; return { p: (b ? [RL + LV / 2 - 0.02, LV / 2, 0.06] : [p[0], p[1] + 0.025, 0.12]) as V3, r: q > i + 0.6 ? 0.03 : 0 }; })} />
      </Racks>
      <PairFrames view={cam} t={t} at={(k) => c0 + 0.22 * k} />
      <Tag x={540} y={236} on={n > 0 ? 1 - ramp(t, c0 - 0.05, 0.2) : 0} size={66}>{n} անցում</Tag>
      <Tag x={540} y={236} on={pop(t, c0 + 0.15)} size={66} bg="#FFD43B">միջինում՝ 4 անգամ</Tag>
    </>
  );
};

// ================================================================ brain: the party it expects
const GRID = Array.from({ length: 20 }, (_, n) => { const i = n % 5, j = Math.floor(n / 5); return { a: ROWS[(i + j * 2) % 4], p: [(i - 2) * 0.66, 0.06, 0.35 - j * 0.62] as V3 }; });
const SCATTER: V3[] = (() => { const o: V3[] = []; for (let k = 0; o.length < 20 && k < 4000; k++) { const x = -1.55 + 3.1 * random(`fx${k}`), z = -1.6 + 2.0 * random(`fz${k}`); if (o.every((q) => Math.hypot(q[0] - x, q[2] - z) > 0.3)) o.push([x, 0.06, z]); } return o; })();
const CLUBW = "#243A55";
const Party: React.FC<ShotP> = ({ t, T }) => {
  const k = (i: number) => smooth((t - T.even + 0.25 - 0.025 * i) / 0.65), all = k(19), blow = bump(t, T.even - 0.45, 0.6);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 0.75, 0.1], h: 2.5, yaw: 0.5, pitch: 0.2 }, { at: T.brain.start - 0.05, dur: 2.0, c: [0, 0.62, -0.1], h: 3.15, yaw: 0.1, pitch: 0.36 }, { at: T.even + 0.3, dur: 1.6, c: [0, 0.6, -0.1], h: 3.0, yaw: -0.14, pitch: 0.42 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, -0.4]} area={2.9} floor={false} bg={CLUBW} light={2.4} ambient={0.8} shade={0.75} keyDir={[-2.2, 5.8, 4]}>
        <mesh geometry={pleat("club", 12, 8, 6, 0.06)} position={[0, 3.9, -2.6]} material={clay(CLUBW, { rough: 0.9 })} receiveShadow />
        <RBox at={[0, -0.06, 5.35]} size={[14, 0.1, 17.3]} r={0.02} mat={clay("#1B2C42", { rough: 0.4, coat: 0.3 })} />
        <Copies geo={once("ss-tile", () => new THREE.BoxGeometry(0.4, 0.05, 0.4))} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.4 })} shadow={false} items={Array.from({ length: 63 }, (_, i) => { const x = i % 9, z = Math.floor(i / 9), on = (x + z + Math.floor(t * 2.5)) % 2; return { p: [(x - 4) * 0.42, 0.02, 0.75 - z * 0.42] as V3, c: on ? "#E9DCC4" : "#7C94A8" }; })} />
        <group position={[0.2, 3.0, -0.8]} rotation={[0, t * 0.8, 0]}><mesh geometry={once("ss-disco", () => new THREE.IcosahedronGeometry(0.3, 3).toNonIndexed())} material={metal("#DDE6EE", { rough: 0.12 })} /><Seg a={[0, 0.3, 0]} b={[0, 1.6, 0]} r={0.008} mat={clay(DARK)} /></group>
        {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[mod(random(`cl${i}`) * 7 + t * 0.4, 7) - 3.5, 0.9 + 2.6 * random(`cm${i}`), -2.48]} material={clay("#BFE3EE", { emissive: "#CFEFFA", glow: 0.55 })}><circleGeometry args={[0.05, 12]} /></mesh>)}
        {GRID.map((g, i) => { const u = k(i), p = mix3(SCATTER[i], g.p, u); return <Singer key={i} a={g.a} at={[p[0], p[1] + 0.16 * Math.sin(Math.PI * u) + 0.03 * Math.abs(Math.sin(t * 7 + i)), p[2]]} s={0.62} yaw={u > 0.95 ? 0 : (random(`fy${i}`) - 0.5) * 2 * (1 - u)} face={u > 0.95 ? "calm" : blow > 0.2 ? "shock" : singing(t, i)} tilt={0.07 * Math.sin(t * 7 + i)} />; })}
        <BrainToy at={[-1.12, 0.05, 1.06]} scale={0.95} yaw={0.7 - 0.4 * all} pose={{ hop: 0.05 * all * Math.abs(Math.sin(t * 5)), roll: 0.05 * Math.sin(t * 4), arms: [[-0.46, 0.05 + 0.2 * all, 0.2], [0.42, 0.26 + 0.12 * Math.sin(t * 6), 0.34]], face: { look: [0.5, 0], brow: all > 0.5 ? 0.6 : 0, worry: all > 0.5 ? 0 : -0.7, smile: all > 0.5 ? 1 : 0, open: blow > 0.1 ? 0.35 : 0 } }}>
          <group position={[0.42, 0.24 + 0.12 * Math.sin(t * 6), 0.34]} rotation={[0.3, 0, -0.9]}><RBox at={[0, 0.42, 0]} size={[0.07, 0.95, 0.02]} r={0.006} mat={clay("#E9C98F")} />{Array.from({ length: 13 }, (_, i) => <RBox key={i} at={[0.018, 0.0 + i * 0.07, 0.011]} size={[i % 2 ? 0.02 : 0.034, 0.008, 0.004]} r={0.001} mat={clay(DARK)} shadow={false} />)}</group>
        </BrainToy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.even)} size={58}>հավասար ցրվածություն</Tag>
    </>
  );
};
// ---------------------------------------------------------------- coins: letter and bird, as one says in Armenian (գիր, ղուշ)
const CR = 0.115;
const coinMat = (k: number) => canvasMat(`ss-coin${k}`, 256, 256, (g) => {
  const f = k ? ["#E4B044", "#F6D27C", "#9A6A14"] : ["#C3CBD6", "#E6EBF1", "#5F6B7C"];
  g.fillStyle = f[0]; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); g.fillStyle = f[1]; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = f[2];
  if (k) { g.font = "900 150px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Գ", 128, 136); return; }
  // a bird with its wing up
  g.beginPath(); g.ellipse(122, 146, 52, 32, -0.25, 0, 7); g.fill(); g.beginPath(); g.arc(172, 112, 22, 0, 7); g.fill(); g.beginPath(); g.moveTo(190, 104); g.lineTo(216, 114); g.lineTo(188, 122); g.fill(); g.beginPath(); g.moveTo(84, 142); g.lineTo(38, 160); g.lineTo(52, 182); g.lineTo(98, 168); g.fill(); g.beginPath(); g.moveTo(98, 140); g.quadraticCurveTo(86, 72, 118, 52); g.quadraticCurveTo(150, 92, 146, 142); g.fill();
});
const Coin: React.FC<{ at: V3; k: number; rot?: V3; s?: number }> = ({ at, k, rot = [0, 0, 0], s = 1 }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("ss-coin", () => new THREE.CylinderGeometry(CR, CR, 0.024, 40))} material={gloss(k ? "#D9A335" : "#B4BDC9")} castShadow receiveShadow />
    <mesh position={[0, 0, 0.0128]} geometry={once("ss-cf", () => new THREE.CircleGeometry(CR * 0.98, 40))} material={coinMat(k)} /><mesh position={[0, 0, -0.0128]} rotation={[0, Math.PI, 0]} geometry={once("ss-cf", () => new THREE.CircleGeometry(CR * 0.98, 40))} material={coinMat(1 - k)} /></group>
);
const CX = (i: number) => (i - 5) * 0.25;
const Flips: React.FC<{ row: number[]; y: number; z: number; view: View; on: (i: number) => number }> = ({ row, y, z, view, on }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{row.map((c, i) => { if (!i || c === row[i - 1]) return null; const k = clamp01(on(i)); if (k < 0.03) return null; const a = screenOf([CX(i - 1) + 0.03, y + CR + 0.02, z], view), b = screenOf([CX(i) - 0.03, y + CR + 0.02, z], view), h = 34 * k; const d = `M ${a.x} ${a.y} C ${a.x + 6} ${a.y - h} ${b.x - 6} ${b.y - h} ${b.x} ${b.y} M ${b.x - 15} ${b.y - 11} L ${b.x} ${b.y} L ${b.x + 5} ${b.y - 19}`; return <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#1D3C49" strokeWidth={15} opacity={k} /><path d={d} stroke="#FFFFFF" strokeWidth={8} opacity={k} /></g>; })}</svg>
);
const Toss: React.FC<ShotP> = ({ t, T }) => {
  const c1 = T.flips - 0.3, u = clamp01((t - T.coin + 0.15) / 1.0), up = 4 * u * (1 - u), one = t < c1, land = (i: number) => c1 + 0.08 + i * 0.075, i0 = Math.max(0, Math.min(10, Math.floor((t - c1) / 0.075)));
  const cam = one ? shotAt(t, [{ at: 0, c: [0.06, 1.58, 0], h: 1.3, yaw: 0.3, pitch: 0.02 }, { at: T.coin - 0.1, dur: 1.4, c: [0.05, 1.66, 0], h: 1.5, yaw: 0.1, pitch: -0.02 }]) : shotAt(t, [{ at: 0, c: [-0.05, 1.16, 0.05], h: 2.3, yaw: -0.92, pitch: 0.12 }, { at: c1, dur: 2.9, c: [0.0, 1.18, 0.05], h: 2.3, yaw: -0.6, pitch: 0.1 }]);
  const HY = 0.945, HZ = 0.32;
  return (
    <>
      <Home view={cam} t={t} sofa={false} at={[0, 1, 0]} area={2}>
        <People at={[0, 0, -0.42]} look={HERO} pose={one ? { arms: [{ swing: 0.1, bend: 0.5 }, { to: [0.17, 1.2 + 0.07 * bump(t, T.coin - 0.3, 0.3), 0.36], pole: [1, -0.8, 0] }], head: { pitch: -0.1 * up }, face: { smile: 0.7, open: 0.3 * up, brow: 0.6 } } : { lean: 0.16, arms: [{ to: [-0.42, 0.86, 0.3], pole: [-1, 0, -0.4] }, { to: [0.42, 0.86, 0.3], pole: [1, 0, -0.4] }], head: { pitch: 0.12, yaw: CX(i0) * 0.25 }, face: { smile: 0.5, brow: 0.7 } }} eyes={one ? { yaw: 0.12, pitch: 0.38 * up - 0.12 } : { yaw: CX(i0) * 0.35, pitch: -0.38 }}
          hands={one ? [{ i: 1, dir: [-0.35, 0.25, 0.9], up: [0, -1, 0.35], pose: "open" }] : [{ i: 0, dir: [-0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} />
        {one ? <Coin at={[0.14, 1.27 + 0.98 * up, 0.0]} k={1} rot={[u * 25, 0.2, 0]} s={1.05} /> : (
          <><Table at={[0, 0, 0.1]} w={3.0} d={0.8} h={0.74} color="#C98F62" /><RBox at={[0, 0.785, HZ]} size={[2.92, 0.09, 0.2]} r={0.02} mat={clay("#1D3C49", { coat: 0.3 })} /><RBox at={[0, 0.95, HZ - 0.075]} size={[2.92, 0.36, 0.03]} r={0.012} mat={clay("#2F6172")} />
            {HALF.map((k, i) => { const f = clamp01((t - land(i)) / 0.32), b = f < 1 ? 1 - f * f : 0.04 * bump(t, land(i) + 0.32, 0.2); return t < land(i) - 0.02 ? null : <Coin key={i} at={[CX(i), HY + b * 1.0, HZ]} k={k} rot={[f < 1 ? (1 - f) * 12 : 0, 0, 0]} />; })}</>
        )}
      </Home>
      {one ? null : <Flips row={HALF} y={HY} z={HZ} view={cam} on={(i) => (t - land(10) - 0.15 - i * 0.045) / 0.15} />}
      <Tag x={540} y={236} on={one ? 0 : lab(t, T.flips, T.p50 - 0.1)} size={60}>կողմը փոխվում է</Tag>
      <Tag x={540} y={236} on={pop(t, T.p50)} size={72} bg="#FFD43B">փոխվում է՝ 50%</Tag>
    </>
  );
};
const labGeo = () => build("ss-lab", () => { const o: Part[] = [{ g: BX(14, 8, 0.1), c: "#A9C9C6", at: [0, 3.8, -1.05] }, { g: BX(14, 0.1, 15.4), c: "#D9CDB8", at: [0, -0.05, 6.3] }, { g: BX(14, 0.14, 0.08), c: "#7FA5A2", at: [0, 0.07, -0.97] }, { g: BX(14, 0.5, 0.02), c: "#93B8B5", at: [0, 0.4, -0.99] }]; for (const [x, w] of [[-2.25, 0.5], [2.35, 0.5]]) { for (let r = 0; r < 3; r++) { o.push({ g: BX(0.7, 0.04, 0.26), c: "#FFFFFF", at: [x, 1.3 + r * 0.6, -0.86] }); for (let i = 0; i < 4; i++) o.push({ g: CY(0.05 + 0.012 * (i % 2), 0.2 + 0.06 * random(`lb${x}${r}${i}`), 14), c: ["#C96A4C", "#7FA6A0", "#E9DCC8", "#93A7BC"][(i + r) % 4], at: [x - 0.24 + i * 0.16 * (w / 0.5), 1.44 + r * 0.6, -0.86] }); } } return o; });
const BAL = [2.32, 1.02]; // the parapets' middles; people stand 0.17 lower behind them
const VOTERS = Array.from({ length: 13 }, (_, i) => { const up = i % 2 === 0; return { up, stays: i === 6, x0: -1.32 + (i >> 1) * (up ? 0.44 : 0.52), x1: -1.36 + i * 0.226, z0: -0.72 - 0.16 * ((i >> 1) % 2), z1: -0.66 - 0.2 * (i % 2), id: i + 210 }; });
const Study: React.FC<ShotP> = ({ t, T }) => {
  const ZB = -0.42, pick = pop(t, T.p60 - 0.05), lit = (r: number) => (r ? t > T.most + 0.25 : t > T.study + 0.6 && t < T.most - 0.1), grow = (i: number, a: number) => pop(t, a + i * 0.03);
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 2.3, -0.3], h: 2.0, yaw: 0.42, pitch: 0.04 }, { at: T.study - 0.1, dur: 1.9, c: [0, 1.62, -0.3], h: 3.35, yaw: 0.08, pitch: 0.05 }, { at: T.most + 0.2, dur: 2.6, c: [0, 1.52, -0.3], h: 3.15, yaw: -0.12, pitch: 0.05 }, { at: T.p60 - 0.35, dur: 1.0, c: [0, 1.58, -0.3], h: 3.02, yaw: -0.02, pitch: 0.04 }]);
  const jump = (v: (typeof VOTERS)[number], i: number) => (v.up && !v.stays ? smooth((t - T.most - 0.1 - i * 0.11) / 0.6) : 0), here = (v: (typeof VOTERS)[number], i: number): V3 => { const u = jump(v, i), slide = v.up ? u : smooth((t - T.most - 0.2) / 0.7), bounce = t > T.most + 1.6 && !v.stays ? 0.05 * Math.abs(Math.sin(t * 7 + i)) : 0.012 * Math.abs(Math.sin(t * 3 + i * 2)); return [lerp(v.x0, v.x1, slide), lerp(v.up ? BAL[0] : BAL[1], v.stays ? BAL[0] : BAL[1], u) - 0.17 + 0.55 * Math.sin(Math.PI * u) + bounce, lerp(v.z0, v.z1, slide) + 1.05 * Math.sin(Math.PI * u)]; };
  const crowd = VOTERS.filter((_, i) => i % 4 !== 2), stars: [number, ToyLook][] = [[2, LADY], [6, { top: "#5C7F96", hair: "#D9B26A", style: "curly", logo: false }], [10, LAD]];
  return (
    <>
      <Studio view={cam} at={[0, 1.5, -0.2]} area={2.8} floor={false} bg="#A9C9C6" light={2.5} ambient={0.88} shade={0.72} keyDir={[-2.2, 4.8, 5.8]}>
        <Built g={labGeo()} mat={painted(0.8)} />
        {([[HALF, BAL[0], T.study + 0.0], [SIXTY, BAL[1], T.study + 0.5]] as [number[], number, number][]).map(([row, y, a], r) => <group key={r}>
          <RBox at={[0, y - 0.27, -0.72]} size={[3.3, 0.1, 0.66]} r={0.03} mat={clay("#E7DCC8")} />{[-1.6, 1.6].map((x) => <RBox key={x} at={[x, y - 0.6, -0.7]} size={[0.09, 0.62, 0.5]} r={0.03} mat={clay("#C9BBA2")} />)}
          <RBox at={[0, y, ZB - 0.02]} size={[3.02, 0.4, 0.07]} r={0.025} mat={clay(lit(r) ? "#2F6172" : "#1D3C49")} /><RBox at={[0, y, ZB - 0.05]} size={[3.14, 0.5, 0.07]} r={0.03} mat={clay(lit(r) ? "#FFD98A" : "#C9A06F", { emissive: "#FFC56B", glow: lit(r) ? 0.6 : 0 })} />
          {row.map((k, i) => <Coin key={i} at={[CX(i), y - 0.02, ZB + 0.035]} k={k} s={Math.min(1.08, grow(i, a))} rot={[0, 6.28 * (1 - clamp01(grow(i, a))), 0]} />)}</group>)}
        <Folk people={crowd.map((v) => { const p = here(v, VOTERS.indexOf(v)); return { x: p[0], y: p[1], z: p[2], s: 0.5, id: v.id }; })} />
        {stars.map(([i, look]) => { const v = VOTERS[i], p = here(v, i), u = jump(v, i), glad = !v.stays && t > T.most + 1.5, air = Math.sin(Math.PI * u); return <People key={i} at={p} yaw={0.1 * (1 - i / 6)} scale={0.5} look={look} pose={{ hip: -0.12 * air, feet: [{ p: [-0.1, 0.16 * air, 0.1 * air] }, { p: [0.1, 0.05 * air, -0.12 * air] }], arms: glad || air > 0.1 ? [{ to: [-0.34, 1.62, 0.12], pole: [-1, -0.4, 0] }, { to: [0.34, 1.62, 0.12], pole: [1, -0.4, 0] }] : [{ to: [-0.02, 1.36, 0.2], pole: [-1, -0.8, 0] }, { to: [-0.05, 1.05, 0.24], pole: [1, -0.6, 0] }], head: { roll: 0.12 * Math.sin(t * 1.7 + i) }, face: { smile: v.stays && t > T.most + 1.2 ? -0.6 : 0, brow: 0.5, worry: v.stays ? 0.5 : -0.3, open: air > 0.2 ? 0.5 : 0 } }} grin={glad ? 1 : 0} eyes={{ pitch: glad ? 0 : -0.35, yaw: 0.3 * Math.sin(t * 1.9 + i) }} hands={glad || air > 0.1 ? [{ i: 0, dir: [-0.2, 1, 0.1], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0.1], up: [0, 0.1, -1], pose: "open" }] : [{ i: 0, dir: [0.5, 0.8, 0], up: [-0.3, 0.1, 0.9], pose: "fist" }, { i: 1, dir: [-1, 0.2, 0.1], up: [0, 0.4, 0.9], pose: "flat" }]} />; })}
        <People at={[1.16, -0.02, 0.35]} yaw={-0.5} scale={0.52} look={{ top: "#FFFFFF", hair: "#6B6470", style: "bun", logo: false, legs: "#4B5568" }} onTorso={<><CoatFront shirt="#C96A4C" /><group position={[0, -0.842, 0]}><CoatSkirt /></group></>} onHead={<Glasses />} pose={{ arms: [{ to: [-0.12, 1.08, 0.32], pole: [-1, -0.6, 0] }, { to: [0.08 + 0.03 * Math.sin(t * 11), 1.16, 0.36], pole: [1, -0.6, 0] }], head: { pitch: -0.12, yaw: 0.15 * Math.sin(t * 1.3) }, face: { smile: 0.5, brow: t > T.most ? 0.9 : 0.1 } }} eyes={{ pitch: 0.35, yaw: 0.2 }}
          hands={[{ i: 0, dir: [0.7, 0.5, 0.4], up: [-0.2, -0.8, 0.5], pose: "open" }, { i: 1, dir: [-0.7, 0.2, 0.3], up: [0, 0.6, 0.8], pose: "fist" }]}><group position={[0, 1.15, 0.38]} rotation={[-0.7, 0, 0]}><RBox at={[0, 0, 0]} size={[0.28, 0.36, 0.016]} r={0.006} mat={clay(WOOD)} /><RBox at={[0, -0.01, 0.01]} size={[0.24, 0.3, 0.006]} r={0.002} mat={clay("#FFFFFF")} /></group></People>
        <BrainToy at={[-1.12, 0, 0.4]} scale={0.72} yaw={0.45} pose={{ hop: t > T.most + 1.6 ? 0.06 * Math.abs(Math.sin(t * 7)) : 0, arms: t > T.most + 1.6 ? [[-0.5, 0.34, 0.1], [0.5, 0.38, 0.1]] : [[-0.5, -0.1, 0.1], [0.3, 0.02, 0.34]], face: { look: [0.3, 1], smile: t > T.most ? 1 : 0, brow: 0.6 } }} />
      </Studio>
      <Flips row={HALF} y={BAL[0] - 0.02} z={ZB + 0.035} view={cam} on={(i) => (t - T.study - 0.55 - i * 0.04) / 0.15} /><Flips row={SIXTY} y={BAL[1] - 0.02} z={ZB + 0.035} view={cam} on={(i) => (t - T.study - 1.05 - i * 0.04) / 0.15} />
      <Tag x={540} y={236} on={lab(t, T.study + 0.6, T.most - 0.1)} size={56}>իրականում՝ 50%</Tag>
      <Tag x={540} y={236} on={lab(t, T.most, T.p60 - 0.15)} size={50} bg="#FFFFFF">ամենապատահականը թվում է</Tag>
      <Tag x={540} y={236} on={pick} size={60} bg="#FFD43B">թվում է՝ մոտ 60%</Tag>
      <Tag x={872} y={326} on={pop(t, T.most + 0.3)} size={34}>սխեմա</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the board with the red strings
const PHOTOS: { p: V3; a: Art; r: number }[] = [["A", -1.18, 2.62, 0.08], ["C", -0.42, 2.78, -0.06], ["A", 0.38, 2.68, 0.05], ["B", 1.16, 2.72, -0.08], ["D", -0.98, 1.92, -0.05], ["A", -0.2, 2.06, 0.06], ["A", 0.62, 1.94, -0.07], ["C", 1.28, 2.0, 0.07], ["A", 1.2, 1.36, 0.05], ["B", -1.24, 1.26, 0.06]].map(([a, x, y, r]) => ({ a: a as Art, p: [x as number, y as number, -0.86] as V3, r: r as number }));
const WEB: [number, number][] = [[0, 2], [2, 6], [6, 5], [5, 0], [5, 2], [6, 8], [2, 8], [0, 6]];
const Board: React.FC<ShotP> = ({ t, T }) => {
  const a0 = T.sees + 0.15, fall = clamp01((t - T.none - 0.1) / 0.9), sad = smooth((t - T.none - 0.15) / 0.3), mad = 1 - sad, pin = (i: number): V3 => [PHOTOS[i].p[0], PHOTOS[i].p[1] + 0.2, -0.8];
  const cam = shotAt(t, [{ at: 0, c: [0.4, 1.8, -0.4], h: 2.2, yaw: -0.4, pitch: 0.0 }, { at: T.sees - 0.05, dur: 1.4, c: [0, 1.6, -0.4], h: 2.9, yaw: 0.06, pitch: 0.02 }, { at: T.none - 0.1, dur: 1.1, c: [0, 1.5, -0.1], h: 2.75, yaw: -0.05, pitch: 0.03 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.5, -0.2]} area={2.6} floor={false} bg="#3E4A3F" light={2.4} ambient={0.74} shade={0.85} keyColor="#FFE2B0" keyDir={[1.4 + 0.5 * Math.sin(t * 2), 5.4, 4.6]}>
        <RBox at={[0, 3.4, -1.1]} size={[14, 7, 0.1]} r={0.02} mat={clay("#3E4A3F", { rough: 0.95 })} /><RBox at={[0, -0.05, 6.25]} size={[14, 0.1, 15.5]} r={0.02} mat={clay("#6E5442")} />
        <RBox at={[0, 2.05, -0.98]} size={[3.3, 2.14, 0.1]} r={0.03} mat={clay(WOOD2)} /><RBox at={[0, 2.05, -0.95]} size={[3.14, 1.98, 0.08]} r={0.02} mat={clay("#C08F5F", { rough: 1 })} />
        {PHOTOS.map((q, i) => <group key={i} position={q.p} rotation={[0, 0, q.r]}><RBox at={[0, 0, 0]} size={[0.44, 0.5, 0.014]} r={0.005} mat={clay("#FFFDF6")} /><RBox at={[0, 0.03, 0.006]} size={[0.38, 0.38, 0.014]} r={0.004} mat={clay("#A9BEC4")} /><group position={[0, -0.16, 0.025]} scale={[0.72, 0.72, 0.22]}><Built g={headGeo(q.a)} mat={SKINM()} shadow={false} /><Built g={faceGeo(q.a === "A" ? "sing" : "calm", q.a)} mat={painted(0.35, { coat: 0.4 })} shadow={false} /></group></group>)}
        {([[-0.58, 1.38, 0.3, 0.24, 0.1], [0.42, 1.34, 0.26, 0.3, -0.12], [0.86, 2.4, 0.2, 0.2, 0.15]] as number[][]).map(([x, y, w, h, r], i) => <group key={i} position={[x, y, -0.88]} rotation={[0, 0, r]}><RBox at={[0, 0, 0]} size={[w, h, 0.012]} r={0.004} mat={clay("#FFF3C9")} />{[0, 1, 2].map((k) => <RBox key={k} at={[-0.02 * k, h * 0.28 - k * h * 0.26, 0.008]} size={[w * (0.72 - 0.12 * k), 0.014, 0.004]} r={0.001} mat={clay("#6E6676")} shadow={false} />)}</group>)}
        {WEB.map(([i, j], n) => { const k = smooth((t - a0 - n * 0.13) / 0.18); if (k <= 0.01) return null; const A = pin(i), B = pin(j), f = clamp01(fall * 1.5 - n * 0.05), L = Math.hypot(A[0] - B[0], A[1] - B[1]), hang: V3 = [A[0] + 0.05 * Math.sin(t * 6 + n), A[1] - L, A[2]], e = f <= 0 ? mix3(A, B, k) : mix3(B, hang, smooth(f)), drop = f >= 1 ? 3.2 * Math.pow(Math.max(0, fall - 0.72), 2) * 4 : 0; return <Rod key={n} a={[A[0], A[1] - drop, A[2]]} b={[e[0], e[1] - drop, e[2] + 0.02]} r={0.012} mat={clay(STRING, { rough: 0.7, emissive: STRING, glow: 0.2 })} />; })}
        {PHOTOS.map((q, i) => (q.a === "A" ? <Ball key={i} at={pin(i)} r={0.034} mat={gloss("#F3E9D8")} /> : null))}
        <group position={[-1.18, 4.6, -0.3]} rotation={[0, 0, 0.12 * Math.sin(t * 2)]}><Seg a={[0, 0, 0]} b={[0, -0.95, 0]} r={0.01} mat={clay(DARK)} /><mesh position={[0, -1.05, 0]} material={clay("#D9A65B", { side: THREE.DoubleSide })} castShadow><coneGeometry args={[0.3, 0.26, 36, 1, true]} /></mesh><Ball at={[0, -1.14, 0]} r={0.09} mat={clay("#FFF3CF", { emissive: "#FFE3A0", glow: 1.2 })} shadow={false} /></group>
        <RBox at={[0, 0.2, 0.32]} size={[1.5, 0.4, 0.6]} r={0.03} mat={clay("#8A5A3A")} />
        <BrainToy at={[0.02, 0.4, 0.34]} scale={1.05} yaw={0.16 * Math.sin(t * 5) * mad} pose={{ roll: 0.06 * Math.sin(t * 9) * mad, hop: 0.03 * Math.abs(Math.sin(t * 9)) * mad, arms: sad > 0.5 ? [[-0.44, -0.16, 0.14], [0.2, 0.36, 0.2]] : [[-0.62, 0.4 + 0.1 * Math.sin(t * 10), 0.05], [0.62, 0.42 + 0.1 * Math.sin(t * 10 + 1.6), 0.05]], face: sad > 0.5 ? { look: [-0.7, -0.1], worry: 0.8, brow: 0.6, smile: 0.35 } : { look: [0, 0.2], brow: 1.3, worry: -0.4, open: 0.7 + 0.25 * Math.sin(t * 14) } }}>
          {mad > 0.5 ? [-1, 1].map((q) => <group key={q} position={[q * 0.105, 0.07, 0.272]}><Ball at={[0, 0, 0]} r={[0.07, 0.078, 0.03]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0.012 * Math.sin(t * 17), 0, 0.027]} r={[0.02, 0.024, 0.01]} mat={gloss(DARK)} shadow={false} /></group>) : null}
          {[[-0.18, 0.44, 0.5], [0.02, 0.5, 0.05], [0.2, 0.44, -0.45]].map(([x, y, r], i) => <Seg key={i} a={[x, y - 0.12, 0]} b={[x - 0.1 * r + 0.012 * Math.sin(t * 20 + i), y + 0.05, 0]} r={0.013} r2={0.006} mat={clay("#D9708F")} />)}
        </BrainToy>
        <group position={[-0.62, 0.4, 0.42]}><mesh position={[0, 0.07, 0]} material={gloss("#F3E9D8")} castShadow><cylinderGeometry args={[0.06, 0.05, 0.14, 28]} /></mesh><mesh position={[-0.07, 0.07, 0]} geometry={hoop(0.035, 0.01)} material={gloss("#F3E9D8")} /></group>
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.patt, T.none + 0.05)} size={84} bg="#FFFFFF">նա՜խշ</Tag>
      <Tag x={540} y={236} on={pop(t, T.none + 0.3)} size={66} bg="#F9D2D2">նախշ չկա</Tag>
    </>
  );
};

// ================================================================ dither: 2014, a new part for the jukebox
const partMat = (even: boolean) => canvasMat(`ss-part${even ? 1 : 0}`, 336, 240, (g) => { g.fillStyle = even ? "#FFF6E6" : "#D9CDB8"; g.fillRect(0, 0, 336, 240); g.fillStyle = DARK; for (let i = 0; i < 24; i++) { const x = even ? 34 + (i % 6) * 54 : 22 + random(`pa${i}`) * 292, y = even ? 38 + Math.floor(i / 6) * 55 : 22 + random(`pb${i}`) * 196; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); } });
const Cartridge: React.FC<{ at: V3; rot?: V3; even: boolean }> = ({ at, rot, even }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.46, 0.34, 0.12]} r={0.025} mat={clay(even ? GOLD : "#6E6676", { rough: 0.4, coat: 0.4 })} /><mesh position={[0, 0, 0.0615]} material={partMat(even)}><planeGeometry args={[0.38, 0.27]} /></mesh>{[-1, 1].map((q) => <RBox key={q} at={[q * 0.17, -0.19, 0]} size={[0.06, 0.06, 0.05]} r={0.01} mat={metal("#C4CCD6")} />)}</group>;
const Swap: React.FC<ShotP> = ({ t, T }) => {
  const out = smooth((t - T.dith.start - 0.35) / 0.55), away = smooth((t - T.dith.start - 1.0) / 0.5), ins = smooth((t - T.changed + 0.25) / 0.55), ok = smooth((t - T.changed - 0.4) / 0.25);
  const old: V3 = [lerp(0.28, 1.15, away), lerp(lerp(0.42, 0.5, out), 0.21, away) + 0.35 * Math.sin(Math.PI * away), lerp(lerp(-0.1, 0.62, out), 0.6, away)], nw: V3 = [lerp(-0.42, 0.28, ins), lerp(0.78, 0.42, ins), lerp(0.66, 0.02, ins)];
  const at: V3 = [lerp(-0.72, -0.86, ok), 0, 0.42], yaw = lerp(1.25, 0.45, ok), reachp: V3 = [Math.min(nw[0], 0.02) - 0.2, nw[1] - 0.02, Math.max(nw[2], 0.42)], h = local(at, yaw, reachp);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0.1], h: 2.5, yaw: 0.35, pitch: 0.06 }, { at: T.dith.start, dur: 1.8, c: [0.0, 0.92, 0.2], h: 2.0, yaw: 0.05, pitch: 0.1 }, { at: T.changed + 0.2, dur: 1.0, c: [0.12, 1.12, 0.1], h: 2.2, yaw: -0.1, pitch: 0.05 }]);
  return (
    <>
      <Work view={cam} t={t}>
        <Juke at={[0.28, 0, -0.35]} yaw={0} door={1} dial={0.1} f={{ look: ok > 0.5 ? [0, 0.1] : [-0.5, -0.9], lid: ok > 0.5 ? 0 : 0.1, brow: ok > 0.5 ? 1 : 0.6, worry: ok > 0.5 ? 0 : 0.7, smile: ok > 0.5 ? 1 : -0.2, open: Math.max(0.5 * ok * (0.6 + 0.4 * Math.sin(t * 9)), 0.4 * bump(t, T.dith.start + 0.35, 0.6)) }} lit={ok > 0.5 ? 0.6 + 0.4 * Math.sin(t * 14) : 0.1} arms={[[-0.78, lerp(0.5, 1.3, ok), 0.2], [0.78, lerp(0.5, 1.3, ok), 0.2]]} hop={0.04 * ok * Math.abs(Math.sin(t * 8))} />
        <Cartridge even={false} at={old} rot={[0, 0, -1.5 * away]} /><Cartridge even at={nw} rot={[0, 0.5 * (1 - ins), 0]} />
        <People at={at} yaw={yaw} look={ENGI} onTorso={<Bib />} pose={{ hip: -0.34 * (1 - ok) + 0.03 * ok * Math.abs(Math.sin(t * 8)), lean: 0.24 - 0.22 * ok, feet: [{ p: [-0.14 + 0.03 * ok, 0, 0.22 * (1 - ok)] }, { p: [0.12, 0.02 * (1 - ok), -0.24 * (1 - ok)], pitch: 0.7 * (1 - ok) }], arms: ok > 0.5 ? [{ to: [-0.36, 1.66, 0.1], pole: [-1, -0.4, 0] }, { to: [0.36, 1.66, 0.1], pole: [1, -0.4, 0] }] : [{ to: [h[0] - 0.12, h[1], h[2]], pole: [-1, -0.7, 0] }, { to: [h[0] + 0.12, h[1], h[2]], pole: [1, -0.7, 0] }], head: { yaw: lerp(-0.5, -0.1, ok), pitch: 0.04 }, face: { smile: ok > 0.5 ? 1 : 0.3, brow: 0.5 } }} grin={ok} eyes={{ yaw: 0.2 * (1 - ok), pitch: -0.2 * (1 - ok) }} hands={ok > 0.5 ? [{ i: 0, dir: [-0.2, 1, 0], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0], up: [0, 0.1, -1], pose: "open" }] : [{ i: 0, dir: [0.1, 0.1, 1], up: [-1, 0.2, 0], pose: "open" }, { i: 1, dir: [-0.1, 0.1, 1], up: [1, 0.2, 0], pose: "open" }]} />
      </Work>
      <Tag x={540} y={236} on={lab(t, T.dith.start, T.changed - 0.1)} size={84} bg="#FFD43B">2014</Tag>
      <Tag x={540} y={236} on={pop(t, T.changed + 0.2)} size={62}>նոր ալգորիթմ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the gallery: grey out of black and white
// error diffusion after Floyd and Steinberg, there and back along the rows
const dither = (w: number, h: number, f: (x: number, y: number) => number): number[] => { const e = Array.from({ length: h + 1 }, () => new Float64Array(w + 2)), o = new Array(w * h).fill(0); for (let y = 0; y < h; y++) { const d = y % 2 ? -1 : 1; for (let q = 0; q < w; q++) { const x = d > 0 ? q : w - 1 - q, v = f(x, y) + e[y][x + 1], b = v > 0.5 ? 1 : 0, r = v - b; o[y * w + x] = b; if (x + 1 + d >= 0 && x + 1 + d < w + 2) e[y][x + 1 + d] += (r * 7) / 16; if (x + 1 - d >= 0 && x + 1 - d < w + 2) e[y + 1][x + 1 - d] += (r * 3) / 16; e[y + 1][x + 1] += (r * 5) / 16; if (x + 1 + d >= 0 && x + 1 + d < w + 2) e[y + 1][x + 1 + d] += r / 16; } } return o; };
const mountain = (x: number, y: number) => { const u = x / 96, v = y / 66, big2 = 0.2 + 1.5 * Math.abs(u - 0.62) + 0.03 * Math.sin(u * 40), small = 0.46 + 1.75 * Math.abs(u - 0.24) + 0.02 * Math.sin(u * 50), sun = Math.hypot((u - 0.22) * 1.45, v - 0.2) < 0.11; if (v > 0.86) return 0.32 + 0.12 * Math.sin(u * 22); if (v > big2) return v < big2 + 0.17 ? 0.97 : 0.28 + 0.75 * (v - big2) * (u > 0.62 ? 0.4 : 1); if (v > small) return v < small + 0.1 ? 0.95 : 0.36 + 0.5 * (v - small); return sun ? 1 : 0.5 + 0.38 * v; };
const pictureMat = () => canvasMat("ss-ararat", 1152, 792, (g) => { g.fillStyle = "#FBF7EF"; g.fillRect(0, 0, 1152, 792); g.fillStyle = "#1E1A24"; dither(96, 66, mountain).forEach((b, i) => { if (!b) { g.beginPath(); g.arc((i % 96) * 12 + 6, Math.floor(i / 96) * 12 + 6, 6.1, 0, 7); g.fill(); } }); });
const GALW = "#A4574C";
const galGeo = () => build("ss-gal", () => { const o: Part[] = [{ g: BX(14, 8, 0.1), c: GALW, at: [0, 3.8, -1.3] }, { g: BX(14, 0.1, 15.5), c: "#9A6E4B", at: [0, -0.05, 6.25] }, { g: BX(14, 0.24, 0.08, 0.02), c: "#7E3E36", at: [0, 0.12, -1.22] }, { g: BX(14, 0.05, 0.07), c: "#C98A6E", at: [0, 0.98, -1.22] }]; for (let i = 0; i < 12; i++) o.push({ g: BX(14, 0.004, 0.012), c: "#7F583A", at: [0, 0.001, -1.1 + i * 0.42] }); return o; });
const Goldframe: React.FC<{ at: V3; w: number; h: number; children?: React.ReactNode; yaw?: number }> = ({ at, w, h, children, yaw = 0 }) => <group position={at} rotation={[0, yaw, 0]}>{[[0, h / 2 + 0.06, w + 0.24, 0.13], [0, -h / 2 - 0.06, w + 0.24, 0.13], [-w / 2 - 0.06, 0, 0.13, h + 0.1], [w / 2 + 0.06, 0, 0.13, h + 0.1]].map(([x, y, a, b], i) => <RBox key={i} at={[x, y, 0.02]} size={[a, b, 0.09]} r={0.035} mat={metal(GOLD, { rough: 0.35 })} />)}{children}</group>;
const Gallery: React.FC<StudioProps> = ({ children, ...p }) => <Studio at={[0, 1.4, -0.3]} area={2.7} floor={false} bg={GALW} light={2.6} ambient={0.82} shade={0.78} keyColor="#FFF0D8" keyDir={[-1.6, 5.2, 5.2]} {...p}><Built g={galGeo()} mat={painted(0.8)} />{children}</Studio>;
const Bulb: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : <group position={at} scale={s}><Ball at={[0, 0.06, 0]} r={[0.095, 0.105, 0.095]} mat={clay("#FFF0B8", { emissive: "#FFD75A", glow: 1.2 })} shadow={false} /><mesh position={[0, -0.065, 0]} material={metal("#AEB6C2")}><cylinderGeometry args={[0.045, 0.04, 0.07, 20]} /></mesh></group>;
const Museum: React.FC<ShotP> = ({ t, T }) => {
  const idea = pop(t, T.pics - 0.05), at: V3 = [-0.98, 0, 0.0], yaw = 1.35, dive = smooth((t - T.pics - 0.5) / 0.9);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.5, -0.6], h: 2.6, yaw: 0.45, pitch: 0.02 }, { at: T.idea - 0.1, dur: 1.5, c: [-0.1, 1.55, -0.6], h: 2.35, yaw: 0.05, pitch: 0.02 }, { at: T.pics + 0.45, dur: 1.0, c: [0.42, 1.78, -1.1], h: 0.62, yaw: 0, pitch: 0.0 }]);
  return (
    <Gallery view={cam}>
      <Goldframe at={[0.28, 1.72, -1.2]} w={2.0} h={1.375}><mesh position={[0, 0, 0.03]} material={pictureMat()}><planeGeometry args={[2.0, 1.375]} /></mesh></Goldframe>
      <Goldframe at={[-1.75, 1.8, -1.2]} w={0.7} h={0.9}><RBox at={[0, 0, 0.015]} size={[0.7, 0.9, 0.03]} r={0.006} mat={clay("#C9B79A")} /><Ball at={[0, 0.05, 0.03]} r={[0.2, 0.26, 0.02]} mat={clay("#7E8C8A")} shadow={false} /></Goldframe>
      {[-0.6, 0.5, 1.6].map((x) => <group key={x} position={[x, 0, -0.55]}><Seg a={[0, 0.02, 0]} b={[0, 0.72, 0]} r={0.022} mat={metal(GOLD)} /><Ball at={[0, 0.76, 0]} r={0.045} mat={metal(GOLD)} /><Ball at={[0, 0.015, 0]} r={[0.12, 0.025, 0.12]} mat={metal(GOLD)} /></group>)}
      {[-0.05, 1.05].map((x, i) => <Tube key={x} name={`ss-rope${i}`} pts={[[x - 0.55, 0.68, -0.55], [x - 0.28, 0.5, -0.55], [x, 0.44, -0.55], [x + 0.28, 0.5, -0.55], [x + 0.55, 0.68, -0.55]]} r={0.022} mat={clay("#6E2F3A")} />)}
      {dive < 0.9 ? <People at={at} yaw={yaw} look={ENGI} onTorso={<Bib />} pose={{ lean: 0.12, arms: [{ swing: 0.05, bend: 0.4 }, { to: [-0.02, 1.5, 0.42], pole: [1, -0.8, 0] }], head: { yaw: lerp(0.15, -0.6, idea), pitch: -0.05 }, face: { smile: idea > 0.5 ? 1 : 0, open: idea > 0.5 ? 0.6 : 0.15, brow: 0.8 } }} eyes={{ yaw: 0.1, pitch: 0.05 }} hands={[{ i: 1, dir: [-0.3, 0.7, 0.6], up: [0.8, 0.2, 0.3], pose: "fist" }]}>
        <group position={[-0.05, 1.68, 0.5]} rotation={[0, 0.3, 0]}><mesh geometry={hoop(0.12, 0.016)} material={metal(GOLD)} castShadow /><mesh material={clay("#D9F1FA", { opacity: 0.35, rough: 0.05, coat: 1 })}><circleGeometry args={[0.116, 28]} /></mesh></group><Bulb at={[0, 2.02, 0.05]} s={idea} />
      </People> : null}
    </Gallery>
  );
};
const DW = 24, DHH = 18, DS = 0.1, BLACK = 0.42;
const NOISE = Array.from({ length: DW * DHH }, (_, i) => (random(`dot-509-${i}`) < BLACK ? 0 : 1)), EVENLY = dither(DW, DHH, () => 1 - BLACK);
const dotAt = (i: number): V3 => [((i % DW) - (DW - 1) / 2) * DS, ((DHH - 1) / 2 - Math.floor(i / DW)) * DS, 0];
// the three blackest 4 x 4 fields of the random picture, apart from each other
const BLOTS = (() => { const s: [number, number, number][] = []; for (let x = 0; x < DW - 3; x++) for (let y = 0; y < DHH - 3; y++) { let n = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) n += 1 - NOISE[(y + b) * DW + x + a]; s.push([n, x, y]); } s.sort((a, b) => b[0] - a[0]); const o: [number, number, number][] = []; for (const q of s) { if (o.every((p) => Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) > 8)) o.push(q); if (o.length === 3) break; } return o; })();
const flipGeo = () => build("ss-flip", () => [{ g: CY(0.045, 0.008, 20), c: "#17141C", at: [0, 0, 0.004], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.045, 0.008, 20), c: "#FFFFFF", at: [0, 0, -0.004], rot: [Math.PI / 2, 0, 0] }]);
const Dots: React.FC<ShotP> = ({ t, T }) => {
  const BY = 1.72, BZ = -1.12, bare = smooth((t - T.draw + 0.15) / 0.5), ev = T.evenly - 0.35, blot = lab(t, T.evenly - 1.35, ev - 0.02), flip = (i: number) => { const x = i % DW, a = smooth((t - T.draw - 0.1 - x * 0.02) / 0.3), b = smooth((t - ev - x * 0.035 - 0.006 * Math.floor(i / DW)) / 0.35); const from = lerp(Math.PI, NOISE[i] * Math.PI, a); return lerp(from, EVENLY[i] * Math.PI, b); };
  const cam = shotAt(t, [{ at: 0, c: [-0.15, 1.5, -0.6], h: 2.7, yaw: 0.3, pitch: 0.03 }, { at: T.when - 0.1, dur: 1.2, c: [-0.05, 1.52, -0.8], h: 2.6, yaw: 0.05, pitch: 0.02 }, { at: T.draw + 0.5, dur: 1.2, c: [0.06, 1.6, -0.9], h: 2.35, yaw: 0.0, pitch: 0.0 }, { at: ev, dur: 1.8, c: [0, 1.52, -0.8], h: 2.75, yaw: -0.08, pitch: 0.02 }]);
  const happy = t > T.evenly + 0.7;
  return (
    <>
      <Gallery view={cam}>
        <Goldframe at={[0.14, BY, BZ - 0.06]} w={DW * DS + 0.1} h={DHH * DS + 0.1}>
          <RBox at={[0, 0, 0]} size={[DW * DS + 0.1, DHH * DS + 0.1, 0.03]} r={0.008} mat={clay("#8D8791", { rough: 0.9 })} />
          <group position={[0, 0, 0.075]}><Copies geo={flipGeo()} mat={painted(0.5)} items={NOISE.map((_, i) => ({ p: dotAt(i), yaw: flip(i) }))} /></group>
          {bare < 0.99 ? <group position={[0, -bare * 0.02, 0.15 + 0.5 * bare]} rotation={[1.45 * bare, 0, 0]}><RBox at={[0, 0, 0]} size={[DW * DS + 0.06, DHH * DS + 0.06, 0.02]} r={0.006} mat={fadeGrey(1 - smooth((bare - 0.55) / 0.4))} /></group> : null}
        </Goldframe>
        <RBox at={[-0.92, 0.17, 0.3]} size={[0.8, 0.34, 0.6]} r={0.03} mat={clay("#8A5A3A")} /><BrainToy at={[-0.92, 0.34, 0.32]} scale={0.88} yaw={happy ? 0.25 : 0.75} pose={{ hop: happy ? 0.05 * Math.abs(Math.sin(t * 6)) : 0, roll: 0.05 * Math.sin(t * 3), arms: [[-0.5, happy ? 0.3 : -0.1, 0.2], [0.46, 0.34 + 0.1 * Math.sin(t * 9) * (happy ? 0 : 1), 0.3]], face: { look: happy ? [0, 0] : [0.8, 0.5], brow: 0.4, worry: happy ? 0 : -0.4, smile: happy ? 1 : 0, open: happy ? 0.4 : 0 } }}>
          <group position={[0.04, 0.36, 0]} rotation={[0, 0, -0.18]}><Ball at={[0, 0.03, 0]} r={[0.3, 0.075, 0.26]} mat={clay("#6E2F3A", { rough: 0.95 })} /><Seg a={[0, 0.09, 0]} b={[0.02, 0.16, 0]} r={0.014} mat={clay("#6E2F3A")} /></group>
          <group position={[0.46, 0.34 + 0.1 * Math.sin(t * 9) * (happy ? 0 : 1), 0.3]} rotation={[0.2, 0, -0.5]}><Seg a={[0, -0.12, 0]} b={[0, 0.3, 0]} r={0.016} mat={clay("#C98F62")} /><Ball at={[0, 0.37, 0]} r={[0.03, 0.075, 0.03]} mat={gloss(DARK)} /></group>
        </BrainToy>
        <RBox at={[0.92, 0.39, 0.3]} size={[0.95, 0.06, 0.5]} r={0.02} mat={clay("#C98F62", { coat: 0.3 })} />{[0.52, 1.32].map((x) => <RBox key={x} at={[x, 0.18, 0.3]} size={[0.06, 0.36, 0.42]} r={0.02} mat={clay("#8A5A3A")} />)}
        {[["#1E1A24", 0.72], ["#FFFFFF", 1.12]].map(([c, x]) => <group key={c as string} position={[x as number, 0.42, 0.3]}><mesh position={[0, 0.17, 0]} material={metal("#B9C2CC")} castShadow><cylinderGeometry args={[0.17, 0.14, 0.34, 32]} /></mesh><mesh position={[0, 0.335, 0]} material={gloss(c as string)}><cylinderGeometry args={[0.158, 0.158, 0.02, 32]} /></mesh><Ball at={[0.09, 0.27, 0.13]} r={[0.03, 0.08, 0.018]} mat={gloss(c as string)} /></group>)}
      </Gallery>
      {BLOTS.map(([, x, y], k) => { const a = dotAt(y * DW + x), b = dotAt((y + 3) * DW + x + 3); return <Frame2 key={k} a={[a[0] + 0.14 - 0.05, a[1] + BY + 0.05, BZ]} b={[b[0] + 0.14 + 0.05, b[1] + BY - 0.05, BZ]} view={cam} on={blot > 0.02 ? pop(t, T.evenly - 1.35 + 0.12 * k) * clamp01(blot) : 0} pad={2} c="#FFD43B" />; })}
      <Tag x={540} y={236} on={lab(t, T.when, T.draw - 0.1)} size={62}>մոխրագույն</Tag>
      <Tag x={540} y={236} on={lab(t, T.draw + 0.35, ev - 0.05)} size={58}>պատահական՝ կույտերով</Tag>
      <Tag x={540} y={236} on={pop(t, T.evenly)} size={62} bg="#FFD43B">հավասար ցրված</Tag>
    </>
  );
};
const fadeGrey = (a: number) => clay("#A7A4AA", { rough: 0.95, opacity: Math.round(clamp01(a) * 20) / 20 });

// ================================================================ spread: four lanes, nearly equal steps, a start by chance; then one line
const LX = 2.95, laneX = (p: number) => (p - 0.53) * LX, laneZ = (r: number) => 0.93 - r * 0.62;
const trackGeo = () => build("ss-track", () => {
  const o: Part[] = [{ g: BX(16, 0.1, 2.76), c: "#C8644A", at: [0, -0.05, 0] }, { g: BX(16, 0.08, 16.1), c: "#86B567", at: [0, -0.07, 5.95] }, { g: BX(16, 0.1, 1.2), c: "#97C276", at: [0, -0.06, -1.9] }];
  for (let i = 0; i < 5; i++) o.push({ g: BX(16, 0.006, 0.035), c: "#FFF6E8", at: [0, 0.003, 1.24 - i * 0.62] });
  o.push({ g: BX(0.05, 0.007, 2.5), c: "#FFF6E8", at: [laneX(0), 0.003, 0] });
  for (let r = 0; r < 4; r++) o.push({ g: BX(16, 0.34, 0.6), c: r % 2 ? "#D9CDB8" : "#C9BBA2", at: [0, 0.17 + r * 0.34, -2.75 - r * 0.6] });
  o.push({ g: BX(16, 0.5, 0.06), c: "#F3E9D8", at: [0, 0.25, -2.42] }); for (let i = 0; i < 16; i++) o.push({ g: BX(0.5, 0.3, 0.02), c: ["#C96A4C", "#E9DCC8", "#7FA6A0", "#D9A65B"][i % 4], at: [-7.5 + i, 0.25, -2.38] });
  return o;
});
const Die: React.FC<{ at: V3; rot: V3; s?: number }> = ({ at, rot, s = 1 }) => <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.32, 0.32, 0.32]} r={0.05} mat={gloss("#FFFDF6")} />{([[[0, 0, 0.161], [[0, 0]]], [[0, 0.161, 0], [[-0.08, -0.08], [0.08, 0.08], [0, 0]]], [[0.161, 0, 0], [[-0.08, -0.08], [0.08, 0.08], [-0.08, 0.08], [0.08, -0.08]]], [[-0.161, 0, 0], [[-0.08, 0], [0.08, 0]]]] as [V3, [number, number][]][]).map(([n, d], i) => d.map(([u, v], k) => <Ball key={`${i}${k}`} at={n[0] ? [n[0], u, v] : n[1] ? [u, n[1], v] : [u, v, n[2]]} r={n[0] ? [0.008, 0.032, 0.032] : n[1] ? [0.032, 0.008, 0.032] : [0.032, 0.032, 0.008]} mat={gloss(DARK)} shadow={false} />))}</group>;
const Lanes: React.FC<ShotP> = ({ t, T }) => {
  const jit = smooth((t - T.but2 - 0.15) / 0.7), st = smooth((t - T.start - 0.75) / 0.6), roll = clamp01((t - T.start + 0.25) / 1.0), jn = smooth((t - T.join - 0.1) / 0.8), sort = smooth((t - T.join + 0.75) / 0.95), arrows = smooth((t - T.step + 0.6) / 0.3) * (1 - smooth((t - T.start - 0.3) / 0.3));
  const place = (r: number, i: number) => { const L = LANES[r], eq = 0.1 + 0.2 * i, jt = 0.1 + L[i].p - L[0].p; return lerp(lerp(eq, jt, jit), L[i].p, st); };
  const cam = shotAt(t, [{ at: 0, c: [-0.7, 0.4, 0.3], h: 2.1, yaw: 0.55, pitch: 0.2 }, { at: T.each - 0.7, dur: 1.6, c: [0, 0.52, 0], h: 3.1, yaw: 0.14, pitch: 0.46 }, { at: T.step - 0.6, dur: 1.4, c: [0, 0.48, 0.3], h: 2.7, yaw: -0.14, pitch: 0.42 }, { at: T.start - 0.2, dur: 1.2, c: [-0.2, 0.46, 0.25], h: 2.95, yaw: 0.18, pitch: 0.44 }, { at: T.then, dur: 1.6, c: [0, 0.48, 0], h: 3.05, yaw: -0.12, pitch: 0.36 }, { at: T.join - 0.35, dur: 1.5, c: [0.5, 0.45, 0], h: 2.05, yaw: 0.98, pitch: 0.2 }]);
  const rank = new Map(MERGED.map((m, i) => [`${m.a}${m.p}`, i])), march = (r: number, i: number) => Math.abs(Math.sin(t * 7 + i * 1.57 + r));
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={3.1} floor={false} light={2.5} ambient={0.88} shade={0.75} keyDir={[-3, 6.2, 4.4]} keyColor="#FFF1DA">
        <Sky c={DAYSKY} /><Built g={trackGeo()} mat={painted(0.85)} />
        <Folk people={Array.from({ length: 60 }, (_, i) => ({ x: -5.2 + (i % 20) * 0.55 + 0.2 * random(`tx${i}`), z: -2.75 - Math.floor(i / 20) * 0.6, y: 0.05 + Math.floor(i / 20) * 0.34, s: 0.62, id: i + 90 }))} hop={(i) => 0.05 * Math.abs(Math.sin(t * 5 + i * 1.7))} />
        {LANES.map((L, r) => L.map((q, i) => {
          const go = smooth((t - T.each - 0.22 * r - 0.05 * (4 - i) + 0.1) / 0.75), wait: V3 = [-1.0 + 0.33 * i + 0.16 * r + 0.1 * random(`wt${r}${i}`), 0, 0.72 - r * 0.42 + 0.14 * random(`wu${r}${i}`)], lane: V3 = [laneX(place(r, i)), 0, laneZ(r)], k = rank.get(`${q.a}${q.p}`) as number, one: V3 = [lerp(lane[0], (k - 9.5) * 0.36, sort), 0, 0], P = mix3(mix3(wait, lane, go), one, jn);
          const moving = (go > 0.02 && go < 0.98) || (jn > 0.02 && sort < 0.98) || t > T.join + 1.2, hop = moving ? 0.09 * march(r, i) : 0.02 * march(r, i);
          return <Singer key={`${r}${i}`} a={q.a} at={[P[0], hop, P[2]]} s={0.56} yaw={sort > 0.6 ? lerp(0, 0.75, sort) : go > 0.02 && go < 0.98 ? 0.9 : 0.05} face={go < 0.1 ? "calm" : sort > 0.8 ? "sing" : "calm"} side={moving ? 0.08 * Math.sin(t * 7 + i * 1.57) : 0} wave={sort > 0.8 ? 0.7 + 0.3 * Math.sin(t * 7 + k) : undefined} />;
        }))}
        {arrows > 0.03 ? [0, 1, 2, 3].map((i) => { const a = laneX(place(0, i)) + 0.03, b = laneX(place(0, i + 1)) - 0.03, m = (a + b) / 2, h = ((b - a) / 2) * arrows, w = clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.45 }); return <group key={i} position={[0, 0.05, laneZ(0) + 0.33]}><Rod a={[m - h + 0.06, 0, 0]} b={[m + h - 0.06, 0, 0]} r={0.019} mat={w} />{[-1, 1].map((q) => <mesh key={q} position={[m + q * (h - 0.05), 0, 0]} rotation={[0, 0, -q * (Math.PI / 2)]} geometry={once("ss-ahead", () => new THREE.ConeGeometry(0.055, 0.11, 18))} material={w} castShadow />)}</group>; }) : null}
        {roll > 0.02 && jn < 0.5 ? <Die at={[lerp(-2.6, laneX(0) + 0.12, smooth(roll)), 0.17 + 0.42 * Math.abs(Math.cos(roll * Math.PI * 1.5)) * (1 - roll), 1.5]} rot={[0, 0.4 * roll, -(1 - smooth(roll)) * 7]} s={1.15} /> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.step - 0.55, T.but2 - 0.05)} size={62}>հավասար քայլ</Tag>
      <Tag x={540} y={236} on={lab(t, T.but2 + 0.15, T.start - 0.1)} size={62} bg="#FFD43B">քայլը՝ մի քիչ տարբեր</Tag>
      <Tag x={540} y={236} on={lab(t, T.start, T.then - 0.05)} size={62} bg="#FFD43B">սկիզբը՝ պատահական</Tag>
      <Tag x={540} y={236} on={pop(t, T.join + 0.6)} size={66}>մեկ երգացանկ</Tag>
    </>
  );
};

// ================================================================ jobs: a stage in 2005
const KEYW = "#1F2B47";
const JOBS: ToyLook = { top: "#2A2830", legs: "#5F7FAE", hair: "#5E5650", style: "bald", logo: false, shoes: "#E9E7E2" };
const Neck: React.FC = () => <mesh position={[0, 0.525, 0.004]} rotation={[Math.PI / 2, 0, 0]} geometry={hoop(0.062, 0.03)} material={clay("#2A2830", { rough: 0.9 })} castShadow />;
const RoundSpecs: React.FC = () => <>{[-1, 1].map((q) => <mesh key={q} position={[q * 0.081, 0.03, 0.208]} rotation={[0, q * 0.22, 0]} geometry={hoop(0.071, 0.0065)} material={metal("#B9C2CC")} />)}<Seg a={[-0.014, 0.038, 0.222]} b={[0.014, 0.038, 0.222]} r={0.005} mat={metal("#B9C2CC")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.15, 0.035, 0.19]} b={[q * 0.2, 0.03, 0.02]} r={0.005} mat={metal("#B9C2CC")} />)}
  {/* thin hair, far back, and a short grey beard */}<mesh geometry={shell(1.5)} material={clay("#5E5650", { rough: 0.95 })} position={[0, 0.0, -0.012]} rotation={[-0.98, 0, 0]} scale={[0.208, 0.218, 0.206]} castShadow />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.178, 0.02, 0.05]} r={[0.026, 0.075, 0.05]} mat={clay("#6E6660", { rough: 0.95 })} />)}{[-1, 0, 1].map((q) => <Ball key={q} at={[q * 0.055, -0.135 + 0.018 * Math.abs(q), 0.128 - 0.02 * Math.abs(q)]} r={[0.055, 0.035, 0.05]} mat={clay("#8C847E", { rough: 0.95 })} />)}</>;
const Meterdial: React.FC<{ at: V3; k: number; s?: number; label: string }> = ({ at, k, s = 1, label }) => { const f = lerp(1.15, -1.15, clamp01(k)); return s <= 0.02 ? null : (
  <group position={at} scale={s}>
    <mesh geometry={once("ss-dl", () => new THREE.CylinderGeometry(0.62, 0.62, 0.08, 56).rotateX(Math.PI / 2))} material={metal(GOLD, { rough: 0.35 })} castShadow /><mesh position={[0, 0, 0.015]} geometry={once("ss-dl2", () => new THREE.CylinderGeometry(0.56, 0.56, 0.08, 56).rotateX(Math.PI / 2))} material={clay("#FFF6E6", { rough: 0.6 })} />
    {Array.from({ length: 11 }, (_, i) => { const q = 1.15 - 0.23 * i, L = 0.05 + 0.011 * i; return <RBox key={i} at={[-Math.sin(q) * (0.5 - L / 2), Math.cos(q) * (0.5 - L / 2) - 0.02, 0.06]} size={[0.028, L, 0.012]} r={0.005} rot={[0, 0, q]} mat={clay(i < 4 ? "#C9BBA2" : i < 8 ? "#FFB765" : GLOW)} shadow={false} />; })}
    <Rod a={[0, -0.02, 0.09]} b={[-Math.sin(f) * 0.36, Math.cos(f) * 0.36 - 0.02, 0.09]} r={0.02} mat={gloss(STRING)} /><Ball at={[0, -0.02, 0.09]} r={0.05} mat={gloss(DARK)} />
    <Words at={[0, -0.27, 0.062]} h={0.21} max={1.26}>{label}</Words>
  </group>
); };
const Keynote: React.FC<ShotP> = ({ t, T }) => {
  const two = t > T.newer - 0.7, wk = clamp01((t - T.jobs.start + 0.05) / 1.35), x = lerp(-1.75, 0.0, wk), arr = smooth((wk - 0.86) / 0.14), wp = walk((x + 1.75) / 0.92, 0.92), less = smooth((t - T.lessJ + 0.35) / 0.6), more = smooth((t - T.more - 0.25) / 0.65);
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 1.3, 0], h: 2.6, yaw: 0.35, pitch: 0.02 }, { at: T.jobs.start, dur: 1.9, c: [0, 1.52, -0.3], h: 3.0, yaw: 0.0, pitch: 0.0 }, { at: T.steve - 0.1, dur: 1.4, c: [0.02, 1.5, 0], h: 1.7, yaw: -0.16, pitch: 0.02 }, { at: T.newer - 0.7, dur: 0.9, c: [0, 1.6, -0.2], h: 2.75, yaw: 0.05, pitch: 0.01 }, { at: T.more, dur: 1.6, c: [0.12, 1.68, -0.2], h: 2.5, yaw: -0.06 }]);
  const lh: V3 = [-0.36, lerp(1.32, 0.94, less), 0.2], rh: V3 = [0.36, lerp(1.02, 1.5, more), 0.2], pose: ToyPose = arr < 0.5 ? { ...wp, face: { smile: 0.6 } } : { arms: two ? [{ to: lh, pole: [-1, -0.7, 0] }, { to: rh, pole: [1, -0.7, 0] }] : [{ to: [-0.12, 1.12, 0.3], pole: [-1, -0.7, 0] }, { to: [0.13, 1.16 + 0.04 * Math.sin(t * 5), 0.3], pole: [1, -0.7, 0] }], head: { yaw: 0.18 * Math.sin(t * 1.4), roll: two ? lerp(-0.1 * less, 0.1, more) : 0, pitch: 0 }, face: { smile: more > 0.5 ? 1 : 0.4, open: 0.12 + 0.22 * Math.abs(Math.sin(t * 9)) * (t > T.steve && t < T.jobs.end ? 1 : 0), brow: more > 0.5 ? 0.9 : 0.2 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.3, -0.2]} area={2.7} floor={false} bg={KEYW} light={2.4} ambient={0.66} shade={0.85} keyDir={[-1.6, 5.4, 5.6]}>
        <Hall c={KEYW} floor="#39496E" z={-2.0} /><RBox at={[0, -0.02, 1.15]} size={[7, 0.1, 0.1]} r={0.03} mat={clay("#FFF3CF", { emissive: "#FFE3A0", glow: 0.8 })} shadow={false} />
        <RBox at={[0, 2.12, -1.62]} size={[3.5, 1.86, 0.08]} r={0.03} mat={clay("#111A30")} /><RBox at={[0, 2.12, -1.59]} size={[3.36, 1.72, 0.06]} r={0.02} mat={clay("#4E6E9A", { emissive: "#3E5F92", glow: 0.55 })} />
        {two ? null : <Words at={[0.0, 2.42, -1.55]} h={1.0} max={2.6} color="#FFFFFF">2005</Words>}
        <Meterdial at={[-0.86, 2.14, -1.5]} k={lerp(0.92, 0.16, less)} s={two ? 1.12 * pop(t, T.newer - 0.5) : 0} label="պատահական է" /><Meterdial at={[0.86, 2.14, -1.5]} k={lerp(0.3, 0.98, more)} s={two ? 1.12 * pop(t, T.newer - 0.25) : 0} label="թվում է" />
        <Cone at={[x, 0.03, 0]} r={0.7} h={4.4} k={0.8} dark />
        <People at={[x, 0, 0]} yaw={lerp(Math.PI / 2, 0.02, arr)} look={JOBS} pose={pose} onTorso={<Neck />} onHead={<RoundSpecs />} eyes={{ yaw: two ? lerp(-0.25 * less, 0.25, more) : 0.15 * Math.sin(t * 1.4), pitch: 0.03, iris: "#7A5A3C" }} grin={smooth((more - 0.7) / 0.3) * (t > T.more + 0.9 ? 1 : 0)}
          hands={arr < 0.5 ? [] : two ? [{ i: 0, dir: [-0.7, -0.15, 0.7], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: [0.7, 0.2, 0.7], up: [0, -1, 0.3], pose: "open" }] : [{ i: 0, dir: [0.7, 0.35, 0.5], up: [-0.4, 0.2, 0.8], pose: "open" }, { i: 1, dir: [-0.6, 0.5, 0.5], up: [0.4, 0.2, 0.8], pose: "open" }]} />
        <Folk people={Array.from({ length: 18 }, (_, i) => ({ x: -2.3 + (i % 9) * 0.56 + (i > 8 ? 0.28 : 0), z: 2.0 + Math.floor(i / 9) * 0.6, y: -1.12 - Math.floor(i / 9) * 0.1, yaw: Math.PI, id: i + 160 }))} hop={(i) => 0.02 * Math.sin(t * 3 + i * 2) + 0.05 * bump(t, T.more + 0.6 + 0.03 * i, 0.4)} />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.lessJ - 0.35, T.more - 0.15)} size={54}>ավելի քիչ պատահական է</Tag>
      <Tag x={540} y={236} on={pop(t, T.more + 0.1)} size={54} bg="#FFD43B">ավելի պատահական է թվում</Tag>
    </>
  );
};

// ================================================================ today
const Letter: React.FC<ShotP> = ({ t, T }) => {
  const wx = 0.16 * mod(t * 1.6, 1) - 0.04, wy = -0.02 * Math.floor(mod(t * 1.6, 4));
  const cam = shotAt(t, [{ at: 0, c: [0.2, 1.3, 0], h: 2.7, yaw: -0.4, pitch: 0.1 }, { at: T.today.start - 0.05, dur: 2.4, c: [0.02, 1.22, 0], h: 2.05, yaw: 0.05, pitch: 0.12 }]);
  const read = t > T.wrote - 0.2, up = smooth((t - T.wrote + 0.25) / 0.35);
  return (
    <>
      <Home view={cam} t={t} sofa={false} at={[0, 1, 0]} area={2}>
        <Juke at={[0, 0, -0.62]} f={{ look: read ? [0, 0] : [0.25 + wx, -0.95], lid: read ? 0.05 : 0.42, brow: read ? 0.8 : -0.2, smile: 0.7, open: read ? 0.3 + 0.3 * Math.abs(Math.sin(t * 8)) : 0 }} stir={0.12} spin={t * 0.3} arms={[[-0.44, lerp(1.0, 1.12, up), lerp(0.62, 0.5, up)], [lerp(0.24 + wx, 0.62, up), lerp(1.02 + wy, 1.12, up), lerp(0.72, 0.5, up)]]} hand={["open", read ? "open" : "fist"]}>
          {/* reading glasses */}{[-1, 1].map((q) => <mesh key={q} position={[q * 0.19, 1.29, 0.42]} geometry={hoop(0.125, 0.014)} material={gloss("#C9503F")} castShadow />)}<Seg a={[-0.07, 1.3, 0.43]} b={[0.07, 1.3, 0.43]} r={0.011} mat={gloss("#C9503F")} />
          {read ? null : <group position={[0.22 + wx, 1.0 + wy, 0.82]} rotation={[0.5, 0, -0.5]}><Seg a={[0, 0, 0]} b={[0, 0.34, 0]} r={0.02} mat={gloss("#C9503F")} /><Seg a={[0, -0.05, 0]} b={[0, 0, 0]} r={0.004} r2={0.018} mat={metal(GOLD)} /></group>}
        </Juke>
        <Table at={[0, 0, 0.16]} w={1.9} d={0.72} h={0.78} color="#C98F62" />
        <group position={[0.06, lerp(0.95, 1.06, up), lerp(0.2, 0.24, up)]} rotation={[lerp(-0.62, -0.12, up), 0, 0]}><RBox at={[0, 0, 0]} size={[0.78, 0.54, 0.014]} r={0.005} mat={clay("#FFFDF6")} />{[0, 1, 2, 3, 4].map((i) => { const k = clamp01((t - T.today.start - 0.1 - i * 0.36) / 0.36), L = (0.6 - 0.12 * (i % 2)) * k; return k <= 0.02 ? null : <RBox key={i} at={[-0.3 + L / 2, 0.17 - i * 0.082, 0.009]} size={[L, 0.02, 0.003]} r={0.001} mat={clay("#4A4456")} shadow={false} />; })}</group>
        <group position={[-0.72, 0.78, 0.2]}><mesh position={[0, 0.08, 0]} material={gloss("#7FA6A0")} castShadow><cylinderGeometry args={[0.065, 0.055, 0.16, 28]} /></mesh><mesh position={[-0.075, 0.08, 0]} geometry={hoop(0.038, 0.011)} material={gloss("#7FA6A0")} /></group>
      </Home>
      <Tag x={540} y={236} on={pop(t, T.today.start)} size={84} bg="#FFD43B">2025</Tag>
    </>
  );
};
const Five: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.9, 0.95, 0], h: 1.9, yaw: 0.6, pitch: 0.1 }, { at: T.last5 - 0.1, dur: 1.5, c: [0, 0.98, -0.1], h: 3.3, yaw: 0.02, pitch: 0.12 }, { at: T.last5 + 1.6, dur: 2.2, c: [0.05, 0.98, -0.1], h: 3.05, yaw: -0.16 }]);
  return (
    <>
      <Home view={cam} t={t} sofa={false} party={0.7} at={[0, 1, 0]} area={2.5}>
        <RBox at={[0, 0.2, -0.3]} size={[3.5, 0.4, 0.75]} r={0.03} mat={clay("#A9704A", { coat: 0.3 })} /><RBox at={[0, 0.415, -0.3]} size={[3.62, 0.05, 0.85]} r={0.02} mat={clay("#C98F62", { coat: 0.3 })} />
        {[0, 1, 2, 3, 4].map((i) => { const on = pop(t, T.last5 - 0.25 + i * 0.16), run = on > 0.6; return on < 0.03 ? null : <Juke key={i} at={[(i - 2) * 0.68, 0.44, -0.3]} s={0.49 * Math.min(1.06, on)} stir={run ? 1 : 0} spin={t * 1.1 + i * 3} f={{ look: [0.6 * Math.sin(t * 3 + i), 0.3], smile: 0.8, open: 0.25 + 0.25 * Math.sin(t * 8 + i), brow: 0.4 }} hop={0.02 * Math.abs(Math.sin(t * 9 + i))} roll={0.03 * Math.sin(t * 9 + i)} lit={0.5 + 0.5 * Math.sin(t * 8 + i)} arms={[[-0.76, 0.8 + 0.25 * Math.sin(t * 9 + i), 0.2], [0.76, 0.8 - 0.25 * Math.sin(t * 9 + i), 0.2]]} />; })}
        {TRIES[1].slice(0, 9).map((a, i) => { const u = mod(t * 0.35 + i / 9, 1); return <Singer key={i} a={a} at={[-2.1 + 4.2 * u, 0.02 + 0.1 * Math.abs(Math.sin(u * 40)), 0.62]} s={0.42} yaw={0.7} face={singing(t, i)} />; })}
      </Home>
      <Tag x={540} y={236} on={lab(t, T.last5, T.last5 + 1.6)} size={62}>վերջին 5 տարում</Tag>
      <Tag x={540} y={236} on={pop(t, T.last5 + 1.75)} size={58}>սովորական պատահական</Tag>
    </>
  );
};
const Second: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.added - 0.55), come = smooth((t - T.prem + 0.1) / 0.9), done = t > T.added - 0.1, bk = smooth((t - T.added) / 0.35), at: V3 = [lerp(0.98, 1.02, bk), 0, 0.32], yaw = lerp(-1.35, -0.45, bk), tgt: V3 = [lerp(0.62, 0.3, come), lerp(1.2, 0.86, come), lerp(0.75, 0.5, come)], h = local(at, yaw, tgt);
  const cam = shotAt(t, [{ at: 0, c: [0.3, 1.2, 0], h: 2.5, yaw: -0.45, pitch: 0.06 }, { at: T.prem - 0.2, dur: 1.5, c: [0.2, 1.1, 0.2], h: 1.8, yaw: -0.1, pitch: 0.05 }, { at: T.added, dur: 1.3, c: [0.06, 1.08, 0.2], h: 1.75, yaw: 0.12 }]);
  return (
    <>
      <Work view={cam} t={t}>
        <Juke dial={0.9} second={done ? Math.max(1, k) : 0} aside={come} f={{ look: done ? [0, 0] : [0.7, -0.7], smile: done ? 1 : 0.2, brow: 0.7, open: done ? 0.45 : 0.1, lid: done ? 0 : 0.05 }} lit={done ? 0.6 + 0.4 * Math.sin(t * 14) : 0.4} hop={done ? 0.03 * Math.abs(Math.sin(t * 8)) : 0} arms={[[-0.74, done ? 1.2 : 0.5, 0.2], [0.8, 0.45, 0.1]]} />
        {done ? null : <group position={[tgt[0] - 0.1, tgt[1], tgt[2] - 0.05]} rotation={[0, 0.4 * (1 - come), 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(GOLD, { emissive: "#FFB02E", glow: 0.35 })} castShadow><cylinderGeometry args={[0.14, 0.15, 0.075, 44]} /></mesh><group position={[0, 0, 0.042]} scale={1.05}><Built g={crossGeo()} shadow={false} /></group></group>}
        <People at={at} yaw={yaw} look={ENGI} onTorso={<Bib />} pose={{ lean: 0.16, arms: done ? [{ to: [-0.3, 1.3, 0.3], pole: [-1, -0.6, 0] }, { to: [0.3, 1.3, 0.3], pole: [1, -0.6, 0] }] : [{ to: [h[0] - 0.02, h[1], h[2] - 0.03], pole: [-1, -0.6, 0] }, { to: [h[0] + 0.14, h[1] - 0.04, h[2] - 0.05], pole: [1, -0.6, 0] }], head: { yaw: lerp(0.4, 0.2, bk), pitch: 0.05 }, face: { smile: 1, brow: 0.6 } }} grin={bk} eyes={{ yaw: done ? 0.1 : -0.3, pitch: done ? 0 : -0.25 }} hands={done ? [{ i: 0, dir: [0.75, 0.05, 0.7], up: [-0.7, 0.2, 0.7], pose: "thumb" }, { i: 1, dir: [-0.75, 0.05, 0.7], up: [0.7, 0.2, 0.7], pose: "thumb" }] : [{ i: 0, dir: [0.2, 0.1, 1], up: [-0.8, 0.4, 0], pose: "open" }, { i: 1, dir: [-0.3, 0.1, 1], up: [0.8, 0.4, 0], pose: "open" }]} />
        <Copies geo={once("ss-spark", () => new THREE.BoxGeometry(0.018, 0.075, 0.018))} mat={clay("#FFF3CF", { emissive: "#FFE9A0", glow: 1 })} shadow={false} items={Array.from({ length: 9 }, (_, i) => { const f = (i / 9) * 6.28, e = bump(t, T.added - 0.12, 0.45); return { p: [0.2 + Math.cos(f) * (0.2 + 0.12 * e), 0.86 + Math.sin(f) * (0.2 + 0.12 * e), 0.42] as V3, s: Math.max(0.001, e) }; })} />
      </Work>
      <Tag x={540} y={236} on={pop(t, T.prem + 0.35)} size={66} bg="#FFD43B">նոր եղանակ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- three orders of the same ten songs
const OY = (r: number) => (2 - r) * 0.87, OX = (i: number) => (i - 4.5) * 0.34;
const Pocket: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => <group scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#C9503F")} castShadow><cylinderGeometry args={[0.135, 0.135, 0.045, 32]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.006]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.11, 0.11, 0.045, 32]} /></mesh><Seg a={[0, 0, 0.034]} b={[0, 0.07, 0.034]} r={0.011} mat={clay(DARK)} shadow={false} /><Seg a={[0, 0, 0.036]} b={[0.07 * Math.sin(t * 2), 0.07 * Math.cos(t * 2), 0.036]} r={0.008} mat={clay(STRING)} shadow={false} /><Seg a={[0, 0.13, 0]} b={[0, 0.17, 0]} r={0.02} mat={gloss("#C9503F")} /></group>;
const Three: React.FC<ShotP> = ({ t, T }) => {
  const chosen = T.later - 1.15, scan = t > T.picks - 0.1 && t < chosen ? Math.floor((t - T.picks + 0.1) / 0.36) % 3 : -1, best = pop(t, chosen), dim = smooth((t - chosen) / 0.4), hd = pop(t, T.heard - 0.1);
  const cam = shotAt(t, [{ at: 0, c: [-0.4, 1.9, 0], h: 2.9, yaw: 0.4, pitch: 0.03 }, { at: T.newM - 0.1, dur: 1.5, c: [0.02, 1.5, 0], h: 3.62, yaw: 0.04, pitch: 0.03 }, { at: T.heard, dur: 1.8, c: [0.02, 1.5, 0], h: 3.5, yaw: -0.05 }, { at: chosen, dur: 1.0, c: [0.06, 1.72, 0], h: 3.1, yaw: -0.02 }]);
  const lookR = best > 0.3 ? BEST : scan >= 0 ? scan : Math.max(0, Math.min(2, Math.floor((t - T.several + 0.1) / 0.5))), hy = lerp(OY(Math.max(0, lookR)) + 0.42, OY(BEST) + 0.5, clamp01(best)), JS = 0.8, JY0 = 1.62, hand: V3 = [(2.02 - 0.05 * Math.sin(t * 6)) / JS, (hy - JY0) / JS, 1.05 / JS];
  const row = (r: number) => T.several - 0.1 + r * 0.5;
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={2.6} floor={false} bg="#31566B" light={2.6} ambient={0.88} shade={0.74} keyDir={[-2.2, 4.6, 6.2]}>
        <mesh geometry={pleat("three", 12, 9, 5, 0.05)} position={[0, 3.6, -0.9]} material={clay("#31566B", { rough: 0.9 })} receiveShadow /><RBox at={[0, -0.2, 6.55]} size={[14, 0.1, 14.9]} r={0.02} mat={clay("#B98457", { rough: 0.6 })} />
        <Juke at={[0, JY0, -0.85]} s={JS} second={1} f={{ look: best > 0.3 ? [0.1, -0.5] : [0.5 * Math.sin(t * 2.6), -0.75 - 0.12 * lookR], lid: best > 0.3 ? 0 : 0.12, brow: best > 0.3 ? 0.9 : 0.1, worry: best > 0.3 ? 0 : -0.4, smile: best > 0.3 ? 1 : 0, open: best > 0.3 ? 0.45 : 0 }} stir={ramp(t, T.newM, 0.3) * (1 - ramp(t, T.several + 1.4, 0.5))} spin={t * 1.2} arms={[[-1.94 / JS, (OY(0) + 0.5 - JY0) / JS + 0.03 * Math.sin(t * 3), 0.7], hand]} hand={["open", "point"]} aim={[[0.5, -0.6, 0.6], [-1, -0.04, 0.12]]} />
        {ORDERS.map((o, r) => { const me = r === BEST, hot = scan === r || (me && best > 0.2), d = me ? 0 : dim; return (
          <group key={r} position={[0, OY(r), -0.45 * d]}>
            <RBox at={[0, 0.35, -0.28]} size={[3.6, 0.78, 0.06]} r={0.03} mat={clay(d > 0.5 ? "#28404E" : "#1D3C49")} /><RBox at={[0, 0.35, -0.32]} size={[3.72, 0.89, 0.06]} r={0.04} mat={clay(hot ? "#FFD98A" : "#C9A06F", { emissive: "#FFC56B", glow: hot ? 0.7 : 0 })} /><RBox at={[0, -0.035, 0]} size={[3.6, 0.075, 0.42]} r={0.02} mat={clay(WOOD, { coat: 0.3 })} />
            {o.map((id, i) => { const u = smooth((t - row(r) - 0.02 * i) / 0.6), x = lerp(OX(id), OX(i), u), hh = HEARD.includes(id), sp = pop(t, T.newM - 0.2 + 0.05 * id + 0.12 * r); return <group key={id} position={[x, 0.18 * Math.sin(Math.PI * u) * (id % 2 ? 1 : 0.5), 0.12 * Math.sin(Math.PI * u) * (id % 2 ? 1 : -1)]}><Singer a={TEN[id]} s={0.5 * Math.min(1.05, sp)} face={hh ? "tired" : me && dim > 0.5 ? "sing" : "calm"} lean={hh ? 0.16 : 0} side={hh ? 0.04 * Math.sin(t * 5) : 0} />{hh ? <group position={[0.0, 0.66 + 0.015 * Math.sin(t * 4 + i), 0.06]}><Pocket t={t} s={sp > 0.5 ? 0.62 + 0.25 * bump(t, T.heard - 0.1, 0.5) + 0.12 * clamp01(hd) : 0.01} /></group> : null}</group>; })}
          </group>
        ); })}
        {/* how long until the first of the two comes: the longest way wins */}
        {ORDERS.map((o, r) => { const me = r === BEST, k = smooth((t - T.heard - 0.35 - 0.22 * r) / 0.45), x1 = OX(soonest(o)) - 0.05, x = lerp(OX(0) - 0.17, x1, k), w = clay("#FFFFFF", { emissive: "#FFFFFF", glow: me ? 0.55 : 0.2 }); return k <= 0.02 ? null : <group key={r} position={[0, OY(r) - 0.03, 0.27 - 0.45 * (me ? 0 : dim)]}><Rod a={[OX(0) - 0.17, 0, 0]} b={[x - 0.08, 0, 0]} r={0.022} mat={w} /><mesh position={[x - 0.05, 0, 0]} rotation={[0, 0, -Math.PI / 2]} geometry={once("ss-ah2", () => new THREE.ConeGeometry(0.07, 0.15, 22))} material={w} /></group>; })}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.several - 0.1, T.heard - 0.25)} size={58}>մի քանի հերթականություն</Tag>
      <Tag x={540} y={236} on={lab(t, T.heard - 0.05, chosen - 0.1)} size={62}>վերջերս լսածդ երգերը</Tag>
      <Tag x={540} y={236} on={pop(t, chosen + 0.1)} size={66} bg="#FFD43B">ավելի ուշ</Tag>
    </>
  );
};
const Dance: React.FC<ShotP> = ({ t, T }) => {
  const press = bump(t, T.std + 0.2, 0.45), JP: V3 = [0.98, 0, -0.85], JY = -0.35, ups = (i: number) => T.std + 0.55 + i * 0.16, clump = smooth((t - T.withC + 0.2) / 0.4), five = TRIPLE.slice(RUN0 - 1, RUN0 + 4), b = Math.abs(Math.sin(t * 5.6)), g = 5.6;
  const cam = shotAt(t, [{ at: 0, c: [0.7, 1.15, -0.3], h: 2.0, yaw: -0.35, pitch: 0.05 }, { at: T.std + 0.55, dur: 1.2, c: [0.1, 1.12, 0], h: 2.75, yaw: 0.06, pitch: 0.08 }, { at: T.withC - 0.3, dur: 1.2, c: [-0.02, 0.92, 0.2], h: 2.3, yaw: -0.06, pitch: 0.06 }]);
  const sx = (i: number) => lerp((i - 2) * 0.62, (i - 2) * 0.55, clump), tag = [sx(1) - 0.24, sx(3) + 0.24];
  return (
    <>
      <Home view={cam} t={t} sofa={false} party={1} at={[0, 1, 0]} area={2.4}>
        <Juke at={JP} yaw={JY} dial={1} press={press} stir={ramp(t, T.std + 0.25, 0.2) * (1 - 0.7 * ramp(t, T.pure, 0.5))} spin={t * 1.3} second={1} f={{ look: [-0.6, -0.2], smile: 1, open: 0.3 + 0.3 * Math.abs(Math.sin(t * g)), brow: 0.6 }} roll={0.03 * Math.sin(t * g)} hop={0.03 * b} arms={[[-0.76, 0.95 + 0.3 * Math.sin(t * g), 0.25], [0.76, 0.95 - 0.3 * Math.sin(t * g), 0.25]]} lit={0.5 + 0.5 * Math.sin(t * 11)} />
        <People at={[-0.12, 0, -0.25]} look={HERO} pose={{ hip: -0.05 + 0.05 * b, side: 0.09 * Math.sin(t * g), twist: 0.15 * Math.sin(t * g), feet: [{ p: [-0.14, 0.05 * Math.max(0, Math.sin(t * g)), 0] }, { p: [0.14, 0.05 * Math.max(0, -Math.sin(t * g)), 0] }], arms: [{ to: [-0.36, 1.55 + 0.12 * Math.sin(t * g), 0.12], pole: [-1, -0.5, 0] }, { to: [0.36, 1.55 - 0.12 * Math.sin(t * g), 0.12], pole: [1, -0.5, 0] }], head: { roll: -0.12 * Math.sin(t * g), pitch: 0.06 }, face: { smile: 1, open: 0.65, brow: 0.8, blush: 0.7 } }} grin={1} eyes={{ open: 0.95, pitch: -0.1, yaw: 0.12 * Math.sin(t * 2.8) }} hands={[{ i: 0, dir: [-0.25, 1, 0.1], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.25, 1, 0.1], up: [0, 0.1, -1], pose: "open" }]} />
        {five.map((a, i) => { const u = smooth((t - ups(i)) / 0.5), d = world(JP, JY, [0, 0.12, 0.45]), z = 0.72 + 0.06 * Math.abs(i - 2), mid = i > 0 && i < 4; return u <= 0.01 ? null : <Singer key={i} a={a} at={[lerp(d[0], sx(i), u), 0.03 + 0.4 * Math.sin(Math.PI * u) + 0.08 * Math.abs(Math.sin(t * g + (mid ? 0 : 1.2))), lerp(d[2], z, u)]} s={lerp(0.4, 0.8, u)} yaw={-(i - 2) * 0.12 + 6.28 * (1 - u)} side={0.1 * Math.sin(t * g + (mid ? 0 : 1))} tilt={0.12 * Math.sin(t * g + (mid ? 0 : 1))} wave={0.8 + 0.5 * Math.sin(t * g + (mid ? 0 : 2))} face={singing(t, mid ? 0 : i)} />; })}
        <Notes t={t} from={[-0.75, 1.15, -0.4]} to={[-1.05, 2.2, -0.5]} n={3} c={COL.A.l} seed="z" /><Notes t={t} from={[0.35, 1.7, -0.6]} to={[0.42, 2.35, -0.6]} n={2} c={COL.A.l} seed="y" />
      </Home>
      <Frame2 a={[tag[0], 0.02, 0.8]} b={[tag[1], 0.98, 0.8]} view={cam} on={pop(t, T.withC - 0.05)} pad={6} />
      <Tag x={540} y={236} on={lab(t, T.std + 0.2, T.pure - 0.1)} size={66} bg="#FFD43B">«Ստանդարտ»</Tag>
      <Tag x={540} y={236} on={lab(t, T.pure, T.withC - 0.15)} size={62}>զուտ պատահական</Tag>
      <Tag x={540} y={236} on={pop(t, T.withC)} size={62}>կույտերով հանդերձ</Tag>
    </>
  );
};

// ================================================================ takeaway: the stars are scattered, the figure is ours
const STARS = Array.from({ length: 400 }, (_, i) => ({ p: [-3.6 + 7.2 * random(`sx-509-${i}`), 1.9 + 5.4 * random(`sy-509-${i}`), -5] as V3, r: 0.012 + 0.028 * Math.pow(random(`sr-509-${i}`), 3) }));
// a note of music laid over them: for every corner the nearest free star
const NOTE2: [number, number][] = [[-0.72, 2.95], [-0.42, 2.7], [-0.02, 2.76], [0.16, 3.08], [-0.12, 3.34], [-0.52, 3.24], [0.18, 3.7], [0.2, 4.36], [0.72, 4.1], [0.98, 3.62]];
const FIG = (() => { const used = new Set<number>(); return NOTE2.map(([x, y]) => { let b = -1, d = 1e9; STARS.forEach((s, i) => { const q = Math.hypot(s.p[0] - x, s.p[1] - y); if (!used.has(i) && q < d) { d = q; b = i; } }); used.add(b); return b; }); })();
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 8], [8, 9]];
const Night: React.FC<ShotP> = ({ t, T }) => {
  const draw = t - T.pattern + 0.35, cam = shotAt(t, [{ at: 0, c: [0, 2.0, 0], h: 3.9, yaw: 0.1, pitch: -0.02 }, { at: T.take.start - 0.05, dur: 3.6, c: [0, 2.12, 0], h: 4.15, yaw: -0.05, pitch: -0.03 }]), got = clamp01(draw / 1.1);
  return (
    <Studio view={cam} at={[0, 0.8, 0]} area={2.6} floor={false} bg="#141D42" light={1.7} ambient={0.62} shade={0.8} keyColor="#CFE0FF" keyDir={[-3, 5, 4.2]}>
      <Sky c={["#46508F", "#243066", "#131A3E"]} /><Ararat at={[-6, -7.5, -60]} s={0.42} k={0.55} />
      <Swarm max={STARS.length} shadow={false} mat={clay("#FFF9E6", { emissive: "#FFF3CF", glow: 1.3 })} pts={STARS.map((s, i) => ({ p: s.p, r: Math.hypot(s.p[0] - 2.45, s.p[1] - 3.95) < 0.42 ? 0 : s.r * (1 + 0.25 * Math.sin(t * 3 + i * 1.7)) * (FIG.includes(i) ? 1 + 1.4 * got : 1) }))} />
      {EDGES.map(([a, b], i) => { const k = smooth((draw - i * 0.1) / 0.14); return k <= 0.01 ? null : <Rod key={i} a={STARS[FIG[a]].p} b={mix3(STARS[FIG[a]].p, STARS[FIG[b]].p, k)} r={0.022} mat={clay("#FF6A7C", { emissive: "#FF4560", glow: 0.9 })} ends={false} />; })}
      <group position={[2.45, 3.95, -5]}><Ball at={[0, 0, 0]} r={[0.36, 0.36, 0.05]} mat={clay("#FFF1C4", { emissive: "#FFE9A8", glow: 0.8 })} shadow={false} /></group>
      {/* the roof */}
      <group rotation={[0.0, 0, 0]}><RBox at={[0, -0.16, 0.1]} size={[7, 0.32, 1.7]} r={0.05} mat={clay("#A4574C", { rough: 0.9 })} />{Array.from({ length: 21 }, (_, i) => <RBox key={i} at={[-3.3 + i * 0.33, 0.02, 0.1]} size={[0.29, 0.06, 1.66]} r={0.028} mat={clay(i % 2 ? "#B5675A" : "#C2766A", { rough: 0.9 })} />)}<RBox at={[-2.05, 0.6, -0.45]} size={[0.5, 1.2, 0.45]} r={0.03} mat={clay("#8E4A40")} /><RBox at={[-2.05, 1.23, -0.45]} size={[0.62, 0.1, 0.56]} r={0.03} mat={clay("#C98A6E")} /></group>
      <People at={[-0.78, 0.05, 0.15]} yaw={0.62} look={HERO} pose={{ hip: -0.56, lean: -0.22, feet: [{ p: [-0.14, 0, 0.5] }, { p: [0.12, 0, 0.6] }], arms: [{ to: [-0.34, 0.12, -0.24], pole: [-1, 0.2, -0.6] }, { to: [0.34, 0.12, -0.24], pole: [1, 0.2, -0.6] }], head: { pitch: -0.34, yaw: 0.05 }, face: { smile: 1, open: got > 0.5 ? 0.45 : 0, brow: 0.7 } }} grin={smooth((got - 0.5) / 0.2)} eyes={{ pitch: 0.35, yaw: 0.1 }} hands={[{ i: 0, dir: [-0.6, -0.1, -0.7], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.6, -0.1, -0.7], up: [0, 1, 0], pose: "flat" }]} />
      <BrainToy at={[0.62, 0.05, 0.15]} scale={1.0} yaw={-0.6} pose={{ hop: 0.04 * got * Math.abs(Math.sin(t * 6)), roll: 0.05 * Math.sin(t * 3), arms: [[-0.5, 0.05, 0.1], [0.36, 0.52 + 0.06 * Math.sin(draw * 9) * clamp01(draw * 3) * (1 - got), 0.12]], face: { look: [-0.6, 1.2], smile: 1, brow: 0.6, open: got > 0.5 ? 0.4 : 0 } }}><Seg a={[0.36, 0.52, 0.12]} b={[0.3, 0.86, 0.05]} r={0.014} mat={clay("#E9C98F")} /><Ball at={[0.298, 0.88, 0.046]} r={0.03} mat={clay("#FF6A7C", { emissive: "#FF4560", glow: 1 })} shadow={false} /></BrainToy>
    </Studio>
  );
};

// ================================================================ the whole
const HOOK = "Ավելի քիչ պատահական՝|դիտմամբ", CLOSE = "Կույտերը պատահականից են,|նախշը՝ մեզնից";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [
    [-1, Meet], [T.btn - 0.68, Dial], [T.because - 0.1, Passing], [T.comp.start - 0.05, Again], [T.users - 0.1, Protest], [T.first - 0.1, Press], [T.but - 0.05, Halves],
    [T.quiz.start - 0.06, Choir], [T.hand - 0.1, ByHand], [T.mach - 0.06, ByMachine], [T.which - 0.1, Both], [T.ans.start - 0.05, Lower], [T.up - 0.1, Suspect], [T.real - 0.1, Shop],
    [T.why.start - 0.06, Gig], [T.rest - 0.08, Waiting], [T.whole - 0.1, Joins], [T.brain.start - 0.05, Party], [T.coin - 0.08, Toss], [T.study - 0.1, Study], [T.sees - 0.08, Board],
    [T.dith.start - 0.05, Swap], [T.idea - 0.06, Museum], [T.when - 0.08, Dots], [T.spread.start - 0.06, Lanes], [T.jobs.start - 0.06, Keynote],
    [T.today.start - 0.06, Letter], [T.last5 - 0.12, Five], [T.prem - 0.1, Second], [T.newM - 0.1, Three], [T.std - 0.08, Dance], [T.take.start - 0.06, Night], [end + 0.25, Meet]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? t - end - 0.25 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.because ? <NTitle text={HOOK} on={1 - ramp(t, T.because - 0.45, 0.3)} size={88} /> : null}
      {t > T.take.start && t < end + 0.3 ? <NTitle text={CLOSE} on={ramp(t, T.take.start + 0.15, 0.4) * (1 - ramp(t, end, 0.25))} size={84} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={88} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.less + 0.1, name: "click" }, { t: T.mix, name: "click" }, { t: T.same, name: "pluck1" }, { t: T.again, name: "pluck1" }, { t: T.row, name: "pluck1" }, { t: T.bothW + 0.42, name: "ding" }, { t: T.mach, name: "whoosh" },
    { t: T.quizEnd + 1.05, name: "tick" }, { t: T.quizEnd + 2.05, name: "tick" }, { t: T.quizEnd + 3.0, name: "tick" }, { t: T.clumps, name: "pop" }, { t: T.n87 + 0.6, name: "chime" }, { t: T.even, name: "swish" }, { t: T.evenly - 0.1, name: "swish" }, { t: T.added - 0.15, name: "ding" }, { t: T.pattern + 0.3, name: "chime" },
  ];
};
export const SPOTIFY_SHUFFLE: StudioDef = { id: "SpotifyShuffle3D", short: "spotify_shuffle", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "complaint", "quiz", "answer", "why", "brain", "dither", "spread", "jobs", "today", "takeaway"] };
